-- =====================================================================
-- chooseX : skema database Supabase (Postgres 15+)
-- Jalankan sekali di Supabase > SQL Editor pada project baru.
-- Aman dijalankan ulang untuk fungsi dan kebijakan (create or replace /
-- drop policy if exists); tabel dibuat dengan "if not exists".
--
-- Prinsip:
--  * Setiap baris data sesi menyimpan org_id dan session_id, sehingga
--    Row Level Security bisa mengisolasi data per organisasi dan sesi.
--  * Klien tidak pernah menulis nilai, status sesi, atau hasil secara
--    langsung. Semua lewat fungsi RPC (security definer) yang memvalidasi,
--    menghitung skor di server, dan mencatat audit trail.
--  * Kanal realtime hanya membawa baris "sessions" (nomor versi hasil),
--    bukan nilai mentah. Klien mengambil ulang ringkasan sesuai perannya.
-- =====================================================================

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------
-- Tabel
-- ---------------------------------------------------------------------

create table if not exists public.organizations (
  id               uuid primary key default gen_random_uuid(),
  name             text not null check (char_length(name) between 2 and 120),
  evaluator_title  text not null default 'Penilai' check (char_length(evaluator_title) between 2 and 40),
  timezone         text not null default 'Asia/Jakarta',
  settings         jsonb not null default '{}'::jsonb,
  created_at       timestamptz not null default now()
);

create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null default '',
  email       text not null default '',
  status      text not null default 'active' check (status in ('active','suspended')),
  created_at  timestamptz not null default now()
);

create table if not exists public.organization_members (
  org_id      uuid not null references public.organizations (id) on delete cascade,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  role        text not null check (role in ('owner','admin')),
  created_at  timestamptz not null default now(),
  primary key (org_id, user_id)
);

create table if not exists public.sessions (
  id               uuid primary key default gen_random_uuid(),
  org_id           uuid not null references public.organizations (id) on delete cascade,
  title            text not null check (char_length(title) between 3 and 160),
  category         text not null default 'comp',
  status           text not null default 'draft'
                   check (status in ('draft','scheduled','active','paused','closed','finalized','archived')),
  starts_at        timestamptz,
  due_date         date,
  evaluator_title  text,
  visibility       text not null default 'live' check (visibility in ('private','live','final_only')),
  revision_policy  text not null default 'until_closed' check (revision_policy in ('none','until_closed','admin_approval')),
  tie_rule         text not null default 'criteria' check (tie_rule in ('shared','criteria','manual')),
  quorum_pct       numeric(5,2) not null default 100 check (quorum_pct > 0 and quorum_pct <= 100),
  target_count     int check (target_count between 1 and 999),
  result_version   bigint not null default 0,
  created_by       uuid references public.profiles (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index if not exists sessions_org_idx on public.sessions (org_id);

create table if not exists public.session_members (
  session_id  uuid not null references public.sessions (id) on delete cascade,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  org_id      uuid not null references public.organizations (id) on delete cascade,
  role        text not null check (role in ('admin','evaluator','viewer','presenter')),
  created_at  timestamptz not null default now(),
  primary key (session_id, user_id)
);
create index if not exists session_members_user_idx on public.session_members (user_id);

create table if not exists public.session_codes (
  id          uuid primary key default gen_random_uuid(),
  session_id  uuid not null references public.sessions (id) on delete cascade,
  org_id      uuid not null references public.organizations (id) on delete cascade,
  code_hash   text not null unique,
  expires_at  timestamptz not null,
  revoked_at  timestamptz,
  created_by  uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now()
);

create table if not exists public.invitations (
  id           uuid primary key default gen_random_uuid(),
  session_id   uuid not null references public.sessions (id) on delete cascade,
  org_id       uuid not null references public.organizations (id) on delete cascade,
  email        text not null,
  full_name    text not null default '',
  role         text not null default 'evaluator' check (role in ('admin','evaluator','viewer','presenter')),
  token_hash   text not null unique,
  status       text not null default 'sent' check (status in ('sent','opened','accepted','expired','revoked')),
  expires_at   timestamptz not null,
  invited_by   uuid references public.profiles (id) on delete set null,
  accepted_by  uuid references public.profiles (id) on delete set null,
  created_at   timestamptz not null default now()
);
create index if not exists invitations_session_idx on public.invitations (session_id);

create table if not exists public.evaluation_objects (
  id           uuid primary key default gen_random_uuid(),
  session_id   uuid not null references public.sessions (id) on delete cascade,
  org_id       uuid not null references public.organizations (id) on delete cascade,
  name         text not null check (char_length(name) between 2 and 160),
  kind         text not null default 'person' check (kind in ('person','company','project','product','other')),
  description  text not null default '',
  sort_order   int not null default 0,
  photo_path   text,
  created_at   timestamptz not null default now()
);
create index if not exists objects_session_idx on public.evaluation_objects (session_id);

create table if not exists public.object_media (
  id           uuid primary key default gen_random_uuid(),
  object_id    uuid not null references public.evaluation_objects (id) on delete cascade,
  session_id   uuid not null references public.sessions (id) on delete cascade,
  org_id       uuid not null references public.organizations (id) on delete cascade,
  storage_path text not null,
  mime         text not null check (mime in ('image/jpeg','image/png','image/webp')),
  size_bytes   int not null check (size_bytes > 0 and size_bytes <= 5242880),
  width        int,
  height       int,
  uploaded_by  uuid references public.profiles (id) on delete set null,
  created_at   timestamptz not null default now()
);

create table if not exists public.criteria (
  id            uuid primary key default gen_random_uuid(),
  session_id    uuid not null references public.sessions (id) on delete cascade,
  org_id        uuid not null references public.organizations (id) on delete cascade,
  name          text not null check (char_length(name) between 2 and 80),
  weight        numeric(5,2) not null check (weight >= 0 and weight <= 100),
  scale_min     numeric(10,4) not null default 0,
  scale_max     numeric(10,4) not null default 100,
  scale_step    numeric(10,4) not null default 1 check (scale_step > 0),
  tie_priority  int,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now(),
  check (scale_max > scale_min)
);
create index if not exists criteria_session_idx on public.criteria (session_id);

create table if not exists public.assignments (
  id             uuid primary key default gen_random_uuid(),
  session_id     uuid not null references public.sessions (id) on delete cascade,
  org_id         uuid not null references public.organizations (id) on delete cascade,
  evaluator_id   uuid not null references public.profiles (id) on delete cascade,
  object_id      uuid not null references public.evaluation_objects (id) on delete cascade,
  conflict       boolean not null default false,
  conflict_note  text not null default '',
  created_at     timestamptz not null default now(),
  unique (session_id, evaluator_id, object_id)
);
create index if not exists assignments_eval_idx on public.assignments (evaluator_id);

create table if not exists public.evaluations (
  id               uuid primary key default gen_random_uuid(),
  assignment_id    uuid not null unique references public.assignments (id),
  session_id       uuid not null references public.sessions (id) on delete cascade,
  org_id           uuid not null references public.organizations (id) on delete cascade,
  object_id        uuid not null references public.evaluation_objects (id) on delete cascade,
  evaluator_id     uuid not null references public.profiles (id) on delete cascade,
  status           text not null default 'draft' check (status in ('draft','submitted','locked','excluded')),
  version          int not null default 1,
  weighted_score   numeric(12,6),
  idempotency_key  uuid unique,
  excluded_reason  text,
  submitted_at     timestamptz,
  updated_at       timestamptz not null default now()
);
create index if not exists evaluations_session_idx on public.evaluations (session_id);

create table if not exists public.criterion_scores (
  evaluation_id  uuid not null references public.evaluations (id) on delete cascade,
  criterion_id   uuid not null references public.criteria (id),
  session_id     uuid not null references public.sessions (id) on delete cascade,
  org_id         uuid not null references public.organizations (id) on delete cascade,
  value          numeric(10,4) not null,
  updated_at     timestamptz not null default now(),
  primary key (evaluation_id, criterion_id)
);

create table if not exists public.evaluation_revisions (
  id             uuid primary key default gen_random_uuid(),
  evaluation_id  uuid not null references public.evaluations (id) on delete cascade,
  session_id     uuid not null references public.sessions (id) on delete cascade,
  org_id         uuid not null references public.organizations (id) on delete cascade,
  old_status     text not null,
  old_version    int not null,
  old_scores     jsonb not null,
  old_weighted   numeric(12,6),
  reason         text not null,
  approved_by    uuid references public.profiles (id) on delete set null,
  created_at     timestamptz not null default now()
);

create table if not exists public.result_snapshots (
  id          uuid primary key default gen_random_uuid(),
  session_id  uuid not null references public.sessions (id) on delete cascade,
  org_id      uuid not null references public.organizations (id) on delete cascade,
  version     bigint not null,
  status      text not null check (status in ('incomplete','provisional','complete','final')),
  results     jsonb not null,
  created_at  timestamptz not null default now(),
  unique (session_id, version)
);

create table if not exists public.tie_resolutions (
  id           uuid primary key default gen_random_uuid(),
  session_id   uuid not null references public.sessions (id) on delete cascade,
  org_id       uuid not null references public.organizations (id) on delete cascade,
  position     int not null check (position >= 1),
  object_ids   uuid[] not null,
  reason       text not null check (char_length(reason) >= 5),
  resolved_by  uuid references public.profiles (id) on delete set null,
  created_at   timestamptz not null default now(),
  unique (session_id, position)
);

create table if not exists public.audit_logs (
  id          bigserial primary key,
  org_id      uuid references public.organizations (id) on delete cascade,
  session_id  uuid references public.sessions (id) on delete cascade,
  actor_id    uuid references public.profiles (id) on delete set null,
  action      text not null,
  entity      text not null,
  entity_id   text,
  before      jsonb,
  after       jsonb,
  ip          inet,
  created_at  timestamptz not null default now()
);
create index if not exists audit_org_idx on public.audit_logs (org_id, created_at desc);

-- ---------------------------------------------------------------------
-- Fungsi bantu otorisasi (dipakai di RLS dan RPC)
-- ---------------------------------------------------------------------

create or replace function public.cx_uid() returns uuid
language sql stable as $$ select auth.uid() $$;

create or replace function public.is_org_admin(p_org uuid) returns boolean
language sql stable security definer set search_path = public, extensions as $$
  select exists (select 1 from organization_members m where m.org_id = p_org and m.user_id = auth.uid())
$$;

create or replace function public.is_org_member(p_org uuid) returns boolean
language sql stable security definer set search_path = public, extensions as $$
  select exists (select 1 from organization_members m where m.org_id = p_org and m.user_id = auth.uid())
      or exists (select 1 from session_members s where s.org_id = p_org and s.user_id = auth.uid())
$$;

create or replace function public.session_role(p_session uuid) returns text
language sql stable security definer set search_path = public, extensions as $$
  select coalesce(
    (select 'admin' from sessions s join organization_members m on m.org_id = s.org_id
      where s.id = p_session and m.user_id = auth.uid() limit 1),
    (select role from session_members where session_id = p_session and user_id = auth.uid()))
$$;

create or replace function public.is_session_admin(p_session uuid) returns boolean
language sql stable as $$ select coalesce(public.session_role(p_session) = 'admin', false) $$;

-- private: hanya admin dan presenter. live: penonton melihat hasil sementara, penilai menunggu final
-- supaya penilaiannya tidak terpengaruh. final_only: semua anggota sesi setelah finalisasi.
create or replace function public.can_view_results(p_session uuid, p_status text) returns boolean
language sql stable security definer set search_path = public, extensions as $$
  select case
    when public.session_role(p_session) is null then false
    when public.session_role(p_session) = 'admin' then true
    else (select case s.visibility
                   when 'private'    then public.session_role(p_session) = 'presenter'
                   when 'live'       then public.session_role(p_session) in ('presenter','viewer') or p_status = 'final'
                   when 'final_only' then p_status = 'final'
                 end
            from sessions s where s.id = p_session)
  end
$$;

-- Ambil org_id sesi sambil memastikan pemanggil adalah admin sesi
create or replace function public.cx_require_admin(p_session uuid) returns uuid
language plpgsql stable security definer set search_path = public, extensions as $$
declare v_org uuid;
begin
  if auth.uid() is null then raise exception 'NOT_AUTHENTICATED' using errcode = '28000'; end if;
  select org_id into v_org from sessions where id = p_session;
  if v_org is null then raise exception 'SESSION_NOT_FOUND' using errcode = 'P0002'; end if;
  if not public.is_session_admin(p_session) then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  return v_org;
end $$;

create or replace function public.cx_audit(p_org uuid, p_session uuid, p_action text, p_entity text,
                                           p_entity_id text, p_before jsonb, p_after jsonb) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare v_ip inet;
begin
  begin
    v_ip := nullif(split_part(current_setting('request.headers', true)::json->>'x-forwarded-for', ',', 1), '')::inet;
  exception when others then v_ip := null; end;
  if p_org is not null and not exists (select 1 from organizations where id = p_org) then p_org := null; end if;
  if p_session is not null and not exists (select 1 from sessions where id = p_session) then p_session := null; end if;
  if p_org is null and p_session is null then return; end if;
  insert into audit_logs (org_id, session_id, actor_id, action, entity, entity_id, before, after, ip)
  values (p_org, p_session, auth.uid(), p_action, p_entity, p_entity_id, p_before, p_after, v_ip);
end $$;

-- ---------------------------------------------------------------------
-- Trigger: profil otomatis saat pengguna mendaftar
-- ---------------------------------------------------------------------

create or replace function public.cx_handle_new_user() returns trigger
language plpgsql security definer set search_path = public, extensions as $$
begin
  insert into profiles (id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), coalesce(new.email, ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists cx_on_auth_user_created on auth.users;
create trigger cx_on_auth_user_created after insert on auth.users
  for each row execute function public.cx_handle_new_user();

-- ---------------------------------------------------------------------
-- Trigger penjaga konfigurasi
-- ---------------------------------------------------------------------

-- Kriteria, skala, dan bobot terkunci sejak nilai pertama masuk,
-- dan tidak bisa diubah sama sekali setelah sesi Closed.
create or replace function public.cx_guard_criteria() returns trigger
language plpgsql security definer set search_path = public, extensions as $$
declare v_session uuid := coalesce(new.session_id, old.session_id); v_status text;
begin
  select status into v_status from sessions where id = v_session;
  if v_status is null then return coalesce(new, old); end if;
  if v_status in ('closed','finalized','archived') then
    raise exception 'CRITERIA_LOCKED' using errcode = 'P0001';
  end if;
  if exists (select 1 from criterion_scores where session_id = v_session) then
    raise exception 'CRITERIA_LOCKED_SCORES_EXIST' using errcode = 'P0001';
  end if;
  if tg_op = 'UPDATE' and (new.session_id <> old.session_id or new.org_id <> old.org_id) then
    raise exception 'IMMUTABLE_COLUMN' using errcode = 'P0001';
  end if;
  if tg_op = 'INSERT' then
    new.org_id := (select org_id from sessions where id = new.session_id);
  end if;
  return coalesce(new, old);
end $$;

drop trigger if exists cx_guard_criteria on public.criteria;
create trigger cx_guard_criteria before insert or update or delete on public.criteria
  for each row execute function public.cx_guard_criteria();

-- org_id selalu diambil dari sesi, bukan dari klien
create or replace function public.cx_fill_org() returns trigger
language plpgsql security definer set search_path = public, extensions as $$
begin
  if tg_op = 'UPDATE' and (new.session_id <> old.session_id or new.org_id <> old.org_id) then
    raise exception 'IMMUTABLE_COLUMN' using errcode = 'P0001';
  end if;
  new.org_id := (select org_id from sessions where id = new.session_id);
  return new;
end $$;

do $$ declare t text; begin
  foreach t in array array['evaluation_objects','assignments','object_media','session_members'] loop
    execute format('drop trigger if exists cx_fill_org on public.%I', t);
    execute format('create trigger cx_fill_org before insert or update on public.%I for each row execute function public.cx_fill_org()', t);
  end loop;
end $$;

-- Perubahan apa pun pada isi sesi menyentuh sessions.updated_at, sehingga
-- dasbor yang berlangganan realtime tahu harus mengambil ulang data.
create or replace function public.cx_touch_session() returns trigger
language plpgsql security definer set search_path = public, extensions as $$
begin
  update sessions set updated_at = now() where id = coalesce(new.session_id, old.session_id);
  return null;
end $$;

do $$ declare t text; begin
  foreach t in array array['evaluation_objects','criteria','assignments','session_members','invitations','evaluations'] loop
    execute format('drop trigger if exists cx_touch_session on public.%I', t);
    execute format('create trigger cx_touch_session after insert or update or delete on public.%I for each row execute function public.cx_touch_session()', t);
  end loop;
end $$;

-- Penugasan otomatis: setiap penilai sesi menilai setiap kandidat di sesi itu.
-- Admin tetap bisa menghapus penugasan atau menandai konflik kepentingan.
create or replace function public.cx_auto_assign() returns trigger
language plpgsql security definer set search_path = public, extensions as $$
begin
  if tg_table_name = 'session_members' then
    if new.role = 'evaluator' then
      insert into assignments (session_id, org_id, evaluator_id, object_id)
      select new.session_id, new.org_id, new.user_id, o.id from evaluation_objects o where o.session_id = new.session_id
      on conflict (session_id, evaluator_id, object_id) do nothing;
    end if;
  else
    insert into assignments (session_id, org_id, evaluator_id, object_id)
    select new.session_id, new.org_id, m.user_id, new.id from session_members m
    where m.session_id = new.session_id and m.role = 'evaluator'
    on conflict (session_id, evaluator_id, object_id) do nothing;
  end if;
  return null;
end $$;

drop trigger if exists cx_auto_assign on public.session_members;
create trigger cx_auto_assign after insert or update of role on public.session_members
  for each row execute function public.cx_auto_assign();
drop trigger if exists cx_auto_assign on public.evaluation_objects;
create trigger cx_auto_assign after insert on public.evaluation_objects
  for each row execute function public.cx_auto_assign();

-- Audit perubahan konfigurasi yang ditulis langsung lewat tabel
create or replace function public.cx_audit_row() returns trigger
language plpgsql security definer set search_path = public, extensions as $$
declare v_row jsonb := to_jsonb(coalesce(new, old));
begin
  perform public.cx_audit((v_row->>'org_id')::uuid,
    case when tg_table_name = 'sessions' then (v_row->>'id')::uuid else (v_row->>'session_id')::uuid end,
    lower(tg_op), tg_table_name, v_row->>'id',
    case when tg_op <> 'INSERT' then to_jsonb(old) end,
    case when tg_op <> 'DELETE' then to_jsonb(new) end);
  return null;
end $$;

do $$ declare t text; begin
  foreach t in array array['evaluation_objects','criteria','assignments','session_members','tie_resolutions'] loop
    execute format('drop trigger if exists cx_audit_row on public.%I', t);
    execute format('create trigger cx_audit_row after insert or update or delete on public.%I for each row execute function public.cx_audit_row()', t);
  end loop;
end $$;

-- Ubahan sesi lewat tabel (judul, tenggat, visibilitas) juga diaudit,
-- kecuali sentuhan updated_at dan versi hasil yang sering terjadi.
create or replace function public.cx_audit_session() returns trigger
language plpgsql security definer set search_path = public, extensions as $$
begin
  if tg_op = 'UPDATE' and (to_jsonb(new) - 'updated_at' - 'result_version' - 'status') = (to_jsonb(old) - 'updated_at' - 'result_version' - 'status') then
    return null;
  end if;
  perform public.cx_audit(coalesce(new.org_id, old.org_id), coalesce(new.id, old.id), lower(tg_op), 'sessions',
    coalesce(new.id, old.id)::text,
    case when tg_op <> 'INSERT' then to_jsonb(old) end,
    case when tg_op <> 'DELETE' then to_jsonb(new) end);
  return null;
end $$;

drop trigger if exists cx_audit_session on public.sessions;
create trigger cx_audit_session after insert or update or delete on public.sessions
  for each row execute function public.cx_audit_session();

-- ---------------------------------------------------------------------
-- Scoring engine (murni, tanpa efek samping, bisa diuji terpisah)
-- ---------------------------------------------------------------------

-- Normalisasi min-max ke 0..100
create or replace function public.cx_normalize(p_value numeric, p_min numeric, p_max numeric) returns numeric
language sql immutable as $$
  select round((p_value - p_min) / (p_max - p_min) * 100, 6)
$$;

-- Skor tertimbang satu evaluasi: sum(bobot% x nilai normal) / 100, 6 desimal
create or replace function public.cx_weighted_score(p_evaluation uuid) returns numeric
language sql stable security definer set search_path = public, extensions as $$
  select round(sum(c.weight * public.cx_normalize(cs.value, c.scale_min, c.scale_max)) / 100, 6)
  from criterion_scores cs join criteria c on c.id = cs.criterion_id
  where cs.evaluation_id = p_evaluation
$$;

-- Validasi isi nilai terhadap kriteria sesi. p_require_all = true saat kirim.
create or replace function public.cx_validate_scores(p_session uuid, p_scores jsonb, p_require_all boolean) returns void
language plpgsql stable security definer set search_path = public, extensions as $$
declare r record; v numeric; n_all int; n_given int;
begin
  if jsonb_typeof(p_scores) <> 'object' then raise exception 'SCORES_INVALID' using errcode = '22023'; end if;
  for r in select key, value from jsonb_each(p_scores) loop
    if not exists (select 1 from criteria where id::text = r.key and session_id = p_session) then
      raise exception 'CRITERION_NOT_IN_SESSION' using errcode = '22023';
    end if;
    if jsonb_typeof(r.value) <> 'number' then raise exception 'SCORE_NOT_NUMBER' using errcode = '22023'; end if;
    v := (r.value #>> '{}')::numeric;
    perform 1 from criteria c where c.id::text = r.key
      and v between c.scale_min and c.scale_max
      and mod(v - c.scale_min, c.scale_step) = 0;
    if not found then raise exception 'SCORE_OUT_OF_RANGE' using errcode = '22023'; end if;
  end loop;
  if p_require_all then
    select count(*) into n_all from criteria where session_id = p_session;
    select count(*) into n_given from jsonb_object_keys(p_scores);
    if n_all = 0 or n_given <> n_all then raise exception 'SCORES_INCOMPLETE' using errcode = '22023'; end if;
  end if;
end $$;

-- Hitung ulang hasil sesi, simpan snapshot baru, naikkan versi hasil.
create or replace function public.cx_recompute(p_session uuid) returns bigint
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_s sessions%rowtype; v_version bigint; v_status text; v_results jsonb;
  v_all_complete boolean; v_top_tie boolean;
begin
  select * into v_s from sessions where id = p_session for update;

  with crit as (
    select id, weight, tie_priority from criteria where session_id = p_session
  ),
  elig as (   -- evaluasi yang memenuhi syarat: terkirim/terkunci, tidak dikecualikan, tanpa konflik
    select e.* from evaluations e join assignments a on a.id = e.assignment_id
    where e.session_id = p_session and e.status in ('submitted','locked') and not a.conflict
  ),
  need as (   -- penugasan yang dihitung untuk kuorum
    select a.object_id, count(*) as n from assignments a
    where a.session_id = p_session and not a.conflict
      and not exists (select 1 from evaluations e where e.assignment_id = a.id and e.status = 'excluded')
    group by a.object_id
  ),
  per_obj as (
    select o.id, o.name, o.sort_order,
           coalesce(n.n, 0) as assigned,
           count(el.id) as done,
           round(avg(el.weighted_score), 6) as score6
    from evaluation_objects o
    left join need n on n.object_id = o.id
    left join elig el on el.object_id = o.id
    where o.session_id = p_session
    group by o.id, o.name, o.sort_order, n.n
  ),
  per_crit as ( -- rata-rata nilai normal per kriteria (untuk tie-breaker dan grafik)
    select el.object_id, cs.criterion_id,
           round(avg(public.cx_normalize(cs.value, c.scale_min, c.scale_max)), 6) as avg_norm
    from elig el join criterion_scores cs on cs.evaluation_id = el.id
    join criteria c on c.id = cs.criterion_id
    group by el.object_id, cs.criterion_id
  ),
  scored as (
    select p.*, round(p.score6, 2) as score2,
           (p.assigned > 0 and p.done * 100 >= ceil(p.assigned * v_s.quorum_pct)) as quorum_ok,
           (select jsonb_object_agg(pc.criterion_id, pc.avg_norm) from per_crit pc where pc.object_id = p.id) as crit,
           (select array_agg(coalesce(pc.avg_norm, 0) order by c.tie_priority nulls last, c.weight desc)
              from crit c left join per_crit pc on pc.criterion_id = c.id and pc.object_id = p.id) as tiekey
    from per_obj p
  ),
  ranked as (
    select s.*,
      case when s.score2 is null then null
           else rank() over (order by s.score2 desc nulls last) end as rank_shared,
      case when s.score2 is null then null
           else rank() over (order by s.score2 desc nulls last,
                  case when v_s.tie_rule = 'criteria' then s.tiekey end desc nulls last) end as rank_tb
    from scored s
  )
  select jsonb_agg(jsonb_build_object(
           'object_id', r.id, 'name', r.name,
           'score', r.score2, 'score_raw', r.score6,
           'rank', case when v_s.tie_rule = 'criteria' then r.rank_tb else r.rank_shared end,
           'assigned', r.assigned, 'done', r.done, 'quorum_ok', r.quorum_ok,
           'criteria', coalesce(r.crit, '{}'::jsonb))
         order by r.score2 desc nulls last, r.tiekey desc nulls last, r.name),
         coalesce(bool_and(r.quorum_ok), false)
    into v_results, v_all_complete
  from ranked r;

  v_results := coalesce(v_results, '[]'::jsonb);

  -- Terapkan keputusan seri manual
  if exists (select 1 from tie_resolutions where session_id = p_session) then
    v_results := (
      select jsonb_agg(
        case when tr.object_ids is not null
             then x.elem || jsonb_build_object('rank', tr.position + array_position(tr.object_ids, (x.elem->>'object_id')::uuid) - 1, 'tie_resolved', true)
             else x.elem end
        order by x.ord)
      from jsonb_array_elements(v_results) with ordinality as x(elem, ord)
      left join tie_resolutions tr on tr.session_id = p_session
        and (x.elem->>'object_id')::uuid = any (tr.object_ids));
    v_results := (select jsonb_agg(t.e order by (t.e->>'rank')::int nulls last, t.o)
                  from jsonb_array_elements(v_results) with ordinality as t(e, o));
  end if;

  select count(*) > 1 into v_top_tie
  from jsonb_array_elements(v_results) e where (e->>'rank')::int = 1;

  v_status := case
    when v_s.status = 'finalized' or v_s.status = 'archived' then 'final'
    when v_s.status = 'closed' and v_all_complete then 'complete'
    when v_s.status in ('active','paused','closed') then 'provisional'
    else 'incomplete' end;

  v_version := v_s.result_version + 1;
  insert into result_snapshots (session_id, org_id, version, status, results)
  values (p_session, v_s.org_id, v_version,
          v_status, jsonb_build_object('items', v_results, 'top_tie', v_top_tie, 'complete', v_all_complete));
  update sessions set result_version = v_version, updated_at = now() where id = p_session;
  return v_version;
end $$;

-- ---------------------------------------------------------------------
-- RPC untuk klien
-- ---------------------------------------------------------------------

-- Dipanggil setelah masuk. Membuat ruang kerja untuk admin baru.
create or replace function public.cx_bootstrap(p_org_name text default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare v_uid uuid := auth.uid(); v_org uuid; v_meta jsonb; v_name text;
begin
  if v_uid is null then raise exception 'NOT_AUTHENTICATED' using errcode = '28000'; end if;
  select raw_user_meta_data into v_meta from auth.users where id = v_uid;
  insert into profiles (id, full_name, email)
  select v_uid, coalesce(v_meta->>'full_name', ''), coalesce(email, '') from auth.users where id = v_uid
  on conflict (id) do nothing;

  select org_id into v_org from organization_members where user_id = v_uid order by created_at limit 1;
  if v_org is null and coalesce(v_meta->>'role', 'admin') = 'admin' then
    select coalesce(nullif(trim(p_org_name), ''), nullif(full_name, ''), 'Ruang kerja') into v_name from profiles where id = v_uid;
    insert into organizations (name) values (left(v_name, 120)) returning id into v_org;
    insert into organization_members (org_id, user_id, role) values (v_org, v_uid, 'owner');
    perform public.cx_audit(v_org, null, 'create', 'organizations', v_org::text, null, jsonb_build_object('name', v_name));
  end if;

  return jsonb_build_object(
    'user_id', v_uid,
    'org_id', v_org,
    'org_role', (select role from organization_members where org_id = v_org and user_id = v_uid),
    'profile', (select to_jsonb(p) from profiles p where p.id = v_uid),
    'sessions', (select coalesce(jsonb_agg(jsonb_build_object('session_id', session_id, 'role', role)), '[]'::jsonb)
                 from session_members where user_id = v_uid));
end $$;

create or replace function public.cx_create_session(p_org uuid, p_title text, p_category text,
  p_evaluator_title text, p_target int, p_due date, p_criteria jsonb default null) returns uuid
language plpgsql security definer set search_path = public, extensions as $$
declare v_id uuid; v_set jsonb;
begin
  if not public.is_org_admin(p_org) then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  select settings into v_set from organizations where id = p_org;
  insert into sessions (org_id, title, category, evaluator_title, target_count, due_date, created_by, visibility, tie_rule)
  values (p_org, trim(p_title), coalesce(p_category, 'comp'), nullif(trim(p_evaluator_title), ''), p_target, p_due, auth.uid(),
          coalesce(v_set->>'visibility', 'live'), coalesce(v_set->>'tie_rule', 'criteria'))
  returning id into v_id;
  if p_criteria is not null and jsonb_array_length(p_criteria) > 0 then
    perform public.cx_set_criteria(v_id, p_criteria);
  end if;
  return v_id;
end $$;

-- Perpindahan status sesi sesuai tabel siklus hidup
create or replace function public.cx_set_status(p_session uuid, p_to text, p_reason text default null) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare v_org uuid; v_from text; v_ok boolean; v_snap result_snapshots%rowtype; v_wsum numeric;
begin
  v_org := public.cx_require_admin(p_session);
  select status into v_from from sessions where id = p_session for update;
  v_ok := (v_from, p_to) in (
    ('draft','scheduled'), ('draft','active'),
    ('scheduled','active'), ('scheduled','draft'),
    ('active','paused'), ('active','closed'),
    ('paused','active'), ('paused','closed'),
    ('closed','finalized'), ('closed','active'),
    ('active','finalized'), ('paused','finalized'),  -- tutup + finalisasi dalam satu transaksi
    ('finalized','archived'), ('finalized','closed'));
  if not v_ok then
    raise exception 'TRANSITION_NOT_ALLOWED' using errcode = 'P0001';
  end if;

  if p_to in ('scheduled','active') then
    select coalesce(sum(weight), 0) into v_wsum from criteria where session_id = p_session;
    if v_wsum <> 100 then raise exception 'WEIGHTS_NOT_100' using errcode = 'P0001'; end if;
  end if;
  if (v_from, p_to) in (('closed','active'), ('finalized','closed')) and coalesce(char_length(trim(p_reason)), 0) < 5 then
    raise exception 'REASON_REQUIRED' using errcode = 'P0001';
  end if;
  if p_to = 'finalized' then
    perform public.cx_recompute(p_session);
    select * into v_snap from result_snapshots where session_id = p_session order by version desc limit 1;
    if not coalesce((v_snap.results->>'complete')::boolean, false) then
      raise exception 'QUORUM_NOT_MET' using errcode = 'P0001';
    end if;
    if coalesce((v_snap.results->>'top_tie')::boolean, false) then
      raise exception 'TOP_TIE_UNRESOLVED' using errcode = 'P0001';
    end if;
    update evaluations set status = 'locked', updated_at = now()
      where session_id = p_session and status = 'submitted';
  end if;
  if (v_from, p_to) = ('finalized','closed') then
    update evaluations set status = 'submitted', updated_at = now()
      where session_id = p_session and status = 'locked';
  end if;

  update sessions set status = p_to, updated_at = now() where id = p_session;
  perform public.cx_audit(v_org, p_session, case when p_to = 'finalized' then 'finalize' else 'status' end,
    'sessions', p_session::text, jsonb_build_object('status', v_from),
    jsonb_build_object('status', p_to, 'reason', p_reason));
  perform public.cx_recompute(p_session);
  return p_to;
end $$;

-- Ganti seluruh bobot kriteria dalam satu transaksi. p_weights: [{"id":uuid,"weight":35}, ...]
-- Kriteria baru boleh tanpa id: {"name":"...", "weight":20, "min":0, "max":100, "step":1}
create or replace function public.cx_set_criteria(p_session uuid, p_criteria jsonb) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare v_org uuid; v_sum numeric; r jsonb; i int := 0; v_keep uuid[] := '{}'; v_new uuid; v_max numeric;
begin
  v_org := public.cx_require_admin(p_session);
  -- Skala kriteria baru mengikuti kriteria lain di sesi ini, lalu pengaturan organisasi
  select coalesce((select max(scale_max) from criteria where session_id = p_session),
                  (select (settings->>'score_max')::numeric from organizations where id = v_org), 100) into v_max;
  select coalesce(sum((e->>'weight')::numeric), 0) into v_sum from jsonb_array_elements(p_criteria) e;
  if v_sum <> 100 then raise exception 'WEIGHTS_NOT_100' using errcode = 'P0001'; end if;
  for r in select * from jsonb_array_elements(p_criteria) loop
    i := i + 1;
    if r ? 'id' and (r->>'id') is not null then
      update criteria set weight = (r->>'weight')::numeric,
        name = coalesce(trim(r->>'name'), name), sort_order = i,
        tie_priority = coalesce((r->>'tie_priority')::int, tie_priority)
      where id = (r->>'id')::uuid and session_id = p_session;
      if not found then raise exception 'CRITERION_NOT_IN_SESSION' using errcode = '22023'; end if;
      v_keep := v_keep || (r->>'id')::uuid;
    else
      insert into criteria (session_id, org_id, name, weight, scale_min, scale_max, scale_step, sort_order)
      values (p_session, v_org, trim(r->>'name'), (r->>'weight')::numeric,
              coalesce((r->>'min')::numeric, 0), coalesce((r->>'max')::numeric, v_max),
              coalesce((r->>'step')::numeric, 1), i)
      returning id into v_new;
      v_keep := v_keep || v_new;
    end if;
  end loop;
  delete from criteria where session_id = p_session and not (id = any (v_keep));
end $$;

-- Simpan pengaturan organisasi. Nilai null berarti tidak diubah.
-- p_settings hanya menerima kunci: score_max, decimals, tie_rule, visibility, code_hours.
-- Aturan seri langsung berlaku untuk semua sesi yang belum final, sisanya untuk sesi baru.
create or replace function public.cx_save_settings(p_org uuid, p_name text default null, p_timezone text default null,
  p_evaluator_title text default null, p_settings jsonb default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare o organizations%rowtype; n organizations%rowtype; v_set jsonb; v_key text; v_s record;
begin
  if not public.is_org_admin(p_org) then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  select * into o from organizations where id = p_org for update;
  if p_timezone is not null and not exists (select 1 from pg_timezone_names where name = p_timezone) then
    raise exception 'SETTINGS_INVALID' using errcode = '22023';
  end if;
  if p_settings is not null then
    if jsonb_typeof(p_settings) <> 'object' then raise exception 'SETTINGS_INVALID' using errcode = '22023'; end if;
    for v_key in select jsonb_object_keys(p_settings) loop
      if not coalesce(case v_key
        when 'score_max'  then jsonb_typeof(p_settings->v_key) = 'number' and (p_settings->>v_key) ~ '^[0-9]{2,4}$' and (p_settings->>v_key)::int between 10 and 1000
        when 'decimals'   then jsonb_typeof(p_settings->v_key) = 'number' and (p_settings->>v_key) ~ '^[0-3]$'
        when 'code_hours' then jsonb_typeof(p_settings->v_key) = 'number' and (p_settings->>v_key) ~ '^[0-9]{1,3}$' and (p_settings->>v_key)::int between 1 and 168
        when 'tie_rule'   then p_settings->>v_key in ('shared','criteria','manual')
        when 'visibility' then p_settings->>v_key in ('private','live','final_only')
      end, false) then
        raise exception 'SETTINGS_INVALID' using errcode = '22023';
      end if;
    end loop;
  end if;
  v_set := o.settings || coalesce(p_settings, '{}'::jsonb);
  update organizations set name = coalesce(nullif(trim(p_name), ''), name), timezone = coalesce(p_timezone, timezone),
    evaluator_title = coalesce(nullif(trim(p_evaluator_title), ''), evaluator_title), settings = v_set
  where id = p_org returning * into n;
  if to_jsonb(n) <> to_jsonb(o) then
    perform public.cx_audit(p_org, null, 'settings', 'organizations', p_org::text, to_jsonb(o), to_jsonb(n));
  end if;
  if p_settings ? 'tie_rule' then
    for v_s in select id from sessions where org_id = p_org and status not in ('finalized','archived')
                 and tie_rule <> p_settings->>'tie_rule' loop
      update sessions set tie_rule = p_settings->>'tie_rule', updated_at = now() where id = v_s.id;
      perform public.cx_recompute(v_s.id);
    end loop;
  end if;
  return jsonb_build_object('name', n.name, 'timezone', n.timezone, 'evaluator_title', n.evaluator_title, 'settings', n.settings);
end $$;

-- Ganti siapa yang boleh melihat hasil satu sesi. Boleh juga setelah final, dan selalu tercatat di audit.
create or replace function public.cx_set_visibility(p_session uuid, p_visibility text) returns text
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform public.cx_require_admin(p_session);
  if p_visibility is null or p_visibility not in ('private','live','final_only') then
    raise exception 'SETTINGS_INVALID' using errcode = '22023';
  end if;
  update sessions set visibility = p_visibility, updated_at = now() where id = p_session and visibility <> p_visibility;
  return p_visibility;
end $$;

-- Simpan draf (boleh belum lengkap). Tidak pernah ikut dihitung.
create or replace function public.cx_save_draft(p_assignment uuid, p_scores jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a assignments%rowtype; v_status text; e evaluations%rowtype; r record;
begin
  select * into a from assignments where id = p_assignment;
  if a.id is null or a.evaluator_id <> auth.uid() then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  if a.conflict then raise exception 'CONFLICT_OF_INTEREST' using errcode = 'P0001'; end if;
  select status into v_status from sessions where id = a.session_id;
  if v_status <> 'active' then raise exception 'SESSION_NOT_ACTIVE' using errcode = 'P0001'; end if;
  perform public.cx_validate_scores(a.session_id, p_scores, false);

  insert into evaluations (assignment_id, session_id, org_id, object_id, evaluator_id, status)
  values (a.id, a.session_id, a.org_id, a.object_id, a.evaluator_id, 'draft')
  on conflict (assignment_id) do nothing;
  select * into e from evaluations where assignment_id = a.id for update;
  if e.status <> 'draft' then raise exception 'EVALUATION_ALREADY_SUBMITTED' using errcode = 'P0001'; end if;

  for r in select key, value from jsonb_each(p_scores) loop
    insert into criterion_scores (evaluation_id, criterion_id, session_id, org_id, value)
    values (e.id, r.key::uuid, a.session_id, a.org_id, (r.value #>> '{}')::numeric)
    on conflict (evaluation_id, criterion_id) do update set value = excluded.value, updated_at = now();
  end loop;
  -- Draf selalu dikirim utuh, jadi nilai yang dikosongkan penilai ikut dihapus
  delete from criterion_scores where evaluation_id = e.id and not (p_scores ? criterion_id::text);
  update evaluations set updated_at = now() where id = e.id;
  return jsonb_build_object('evaluation_id', e.id, 'status', 'draft', 'saved_at', now());
end $$;

-- Kirim evaluasi. Idempoten: kunci yang sama mengembalikan hasil yang sama.
-- Kiriman ulang dengan kunci baru = revisi, hanya jika kebijakan revisi mengizinkan.
create or replace function public.cx_submit_evaluation(p_assignment uuid, p_scores jsonb, p_idempotency_key uuid,
                                                      p_reason text default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a assignments%rowtype; s sessions%rowtype; e evaluations%rowtype; r record; v_old jsonb; v_score numeric;
begin
  if p_idempotency_key is null then raise exception 'IDEMPOTENCY_KEY_REQUIRED' using errcode = '22023'; end if;
  select * into e from evaluations where idempotency_key = p_idempotency_key;
  if e.id is not null then
    if e.evaluator_id <> auth.uid() then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
    return jsonb_build_object('evaluation_id', e.id, 'status', e.status, 'version', e.version, 'duplicate', true);
  end if;

  select * into a from assignments where id = p_assignment;
  if a.id is null or a.evaluator_id <> auth.uid() then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  if a.conflict then raise exception 'CONFLICT_OF_INTEREST' using errcode = 'P0001'; end if;
  select * into s from sessions where id = a.session_id for update;
  if s.status <> 'active' then raise exception 'SESSION_NOT_ACTIVE' using errcode = 'P0001'; end if;
  perform public.cx_validate_scores(a.session_id, p_scores, true);

  insert into evaluations (assignment_id, session_id, org_id, object_id, evaluator_id, status)
  values (a.id, a.session_id, a.org_id, a.object_id, a.evaluator_id, 'draft')
  on conflict (assignment_id) do nothing;
  select * into e from evaluations where assignment_id = a.id for update;

  if e.status in ('locked','excluded') then raise exception 'EVALUATION_LOCKED' using errcode = 'P0001'; end if;
  if e.status = 'submitted' then
    if s.revision_policy <> 'until_closed' then raise exception 'REVISION_NOT_ALLOWED' using errcode = 'P0001'; end if;
    select coalesce(jsonb_object_agg(criterion_id, value), '{}'::jsonb) into v_old from criterion_scores where evaluation_id = e.id;
    insert into evaluation_revisions (evaluation_id, session_id, org_id, old_status, old_version, old_scores, old_weighted, reason)
    values (e.id, e.session_id, e.org_id, e.status, e.version, v_old, e.weighted_score, coalesce(nullif(trim(p_reason), ''), 'Revisi oleh penilai'));
  end if;

  delete from criterion_scores where evaluation_id = e.id;
  for r in select key, value from jsonb_each(p_scores) loop
    insert into criterion_scores (evaluation_id, criterion_id, session_id, org_id, value)
    values (e.id, r.key::uuid, a.session_id, a.org_id, (r.value #>> '{}')::numeric);
  end loop;
  v_score := public.cx_weighted_score(e.id);

  update evaluations set status = 'submitted', weighted_score = v_score,
    version = case when e.status = 'submitted' then e.version + 1 else e.version end,
    idempotency_key = p_idempotency_key, submitted_at = now(), updated_at = now()
  where id = e.id returning * into e;

  perform public.cx_audit(e.org_id, e.session_id, case when e.version > 1 then 'revise' else 'submit' end,
    'evaluations', e.id::text, case when v_old is not null then jsonb_build_object('scores', v_old) end,
    jsonb_build_object('version', e.version));
  perform public.cx_recompute(e.session_id);
  return jsonb_build_object('evaluation_id', e.id, 'status', e.status, 'version', e.version, 'duplicate', false);
end $$;

-- Admin membuka ulang evaluasi yang sudah dikirim (kembali ke draf) dengan alasan
create or replace function public.cx_reopen_evaluation(p_evaluation uuid, p_reason text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare e evaluations%rowtype; v_old jsonb; v_status text;
begin
  select * into e from evaluations where id = p_evaluation for update;
  if e.id is null then raise exception 'NOT_FOUND' using errcode = 'P0002'; end if;
  perform public.cx_require_admin(e.session_id);
  select status into v_status from sessions where id = e.session_id;
  if v_status not in ('active','paused','closed') then raise exception 'SESSION_LOCKED' using errcode = 'P0001'; end if;
  if coalesce(char_length(trim(p_reason)), 0) < 5 then raise exception 'REASON_REQUIRED' using errcode = 'P0001'; end if;
  if e.status not in ('submitted','locked') then raise exception 'NOT_SUBMITTED' using errcode = 'P0001'; end if;
  select coalesce(jsonb_object_agg(criterion_id, value), '{}'::jsonb) into v_old from criterion_scores where evaluation_id = e.id;
  insert into evaluation_revisions (evaluation_id, session_id, org_id, old_status, old_version, old_scores, old_weighted, reason, approved_by)
  values (e.id, e.session_id, e.org_id, e.status, e.version, v_old, e.weighted_score, p_reason, auth.uid());
  update evaluations set status = 'draft', version = version + 1, idempotency_key = null, updated_at = now() where id = e.id;
  perform public.cx_audit(e.org_id, e.session_id, 'reopen', 'evaluations', e.id::text,
    jsonb_build_object('status', e.status), jsonb_build_object('status', 'draft', 'reason', p_reason));
  perform public.cx_recompute(e.session_id);
end $$;

-- Kecualikan evaluasi dari perhitungan (riwayat tetap utuh)
create or replace function public.cx_exclude_evaluation(p_evaluation uuid, p_reason text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare e evaluations%rowtype;
begin
  select * into e from evaluations where id = p_evaluation for update;
  if e.id is null then raise exception 'NOT_FOUND' using errcode = 'P0002'; end if;
  perform public.cx_require_admin(e.session_id);
  if coalesce(char_length(trim(p_reason)), 0) < 5 then raise exception 'REASON_REQUIRED' using errcode = 'P0001'; end if;
  if (select status from sessions where id = e.session_id) in ('finalized','archived') then
    raise exception 'SESSION_LOCKED' using errcode = 'P0001';
  end if;
  update evaluations set status = 'excluded', excluded_reason = p_reason, updated_at = now() where id = e.id;
  perform public.cx_audit(e.org_id, e.session_id, 'exclude', 'evaluations', e.id::text,
    jsonb_build_object('status', e.status), jsonb_build_object('status', 'excluded', 'reason', p_reason));
  perform public.cx_recompute(e.session_id);
end $$;

-- Penyelesaian seri manual (hanya saat sesi Closed)
create or replace function public.cx_resolve_tie(p_session uuid, p_position int, p_object_ids uuid[], p_reason text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare v_org uuid;
begin
  v_org := public.cx_require_admin(p_session);
  if (select status from sessions where id = p_session) <> 'closed' then raise exception 'SESSION_NOT_CLOSED' using errcode = 'P0001'; end if;
  if coalesce(char_length(trim(p_reason)), 0) < 5 then raise exception 'REASON_REQUIRED' using errcode = 'P0001'; end if;
  if (select count(*) from evaluation_objects where session_id = p_session and id = any (p_object_ids)) <> cardinality(p_object_ids) then
    raise exception 'OBJECT_NOT_IN_SESSION' using errcode = '22023';
  end if;
  insert into tie_resolutions (session_id, org_id, position, object_ids, reason, resolved_by)
  values (p_session, v_org, p_position, p_object_ids, p_reason, auth.uid())
  on conflict (session_id, position) do update set object_ids = excluded.object_ids, reason = excluded.reason,
    resolved_by = excluded.resolved_by, created_at = now();
  perform public.cx_recompute(p_session);
end $$;

-- Kode sesi: disimpan sebagai hash, kode asli hanya dikembalikan sekali
create or replace function public.cx_create_code(p_session uuid, p_hours int default 24) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare v_org uuid; v_code text; v_alpha text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; i int; v_exp timestamptz;
begin
  v_org := public.cx_require_admin(p_session);
  if p_hours not between 1 and 720 then raise exception 'INVALID_EXPIRY' using errcode = '22023'; end if;
  update session_codes set revoked_at = now() where session_id = p_session and revoked_at is null;
  -- Format sama dengan aplikasi penilai: CX- diikuti 6 karakter tanpa huruf atau angka yang mirip
  v_code := 'CX-';
  for i in 1..6 loop
    v_code := v_code || substr(v_alpha, 1 + (get_byte(gen_random_bytes(1), 0) % length(v_alpha)), 1);
  end loop;
  v_exp := now() + make_interval(hours => p_hours);
  insert into session_codes (session_id, org_id, code_hash, expires_at, created_by)
  values (p_session, v_org, encode(digest(v_code, 'sha256'), 'hex'), v_exp, auth.uid());
  perform public.cx_audit(v_org, p_session, 'create_code', 'session_codes', null, null, jsonb_build_object('expires_at', v_exp));
  return jsonb_build_object('code', v_code, 'expires_at', v_exp);
end $$;

create or replace function public.cx_revoke_codes(p_session uuid) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare v_org uuid;
begin
  v_org := public.cx_require_admin(p_session);
  update session_codes set revoked_at = now() where session_id = p_session and revoked_at is null;
  perform public.cx_audit(v_org, p_session, 'revoke_code', 'session_codes', null, null, null);
end $$;

-- Kode hanya membuka halaman sesi; akses tetap butuh login + keanggotaan
create or replace function public.cx_lookup_code(p_code text) returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
declare c session_codes%rowtype; v_title text;
begin
  if auth.uid() is null then raise exception 'NOT_AUTHENTICATED' using errcode = '28000'; end if;
  select * into c from session_codes where code_hash = encode(digest(upper(trim(p_code)), 'sha256'), 'hex');
  if c.id is null or c.revoked_at is not null or c.expires_at < now() then
    raise exception 'CODE_INVALID' using errcode = 'P0001';
  end if;
  select title into v_title from sessions where id = c.session_id;
  return jsonb_build_object('session_id', c.session_id, 'title', v_title,
    'member', public.session_role(c.session_id) is not null);
end $$;

-- Undangan: token acak, disimpan sebagai hash. Kembalikan token untuk tautan.
create or replace function public.cx_invite(p_session uuid, p_email text, p_name text default '',
                                            p_role text default 'evaluator', p_days int default 7) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare v_org uuid; v_token text; v_id uuid; v_email text := lower(trim(p_email));
begin
  v_org := public.cx_require_admin(p_session);
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$' then raise exception 'EMAIL_INVALID' using errcode = '22023'; end if;
  if p_role not in ('admin','evaluator','viewer','presenter') then raise exception 'ROLE_INVALID' using errcode = '22023'; end if;
  update invitations set status = 'revoked' where session_id = p_session and email = v_email and status in ('sent','opened');
  v_token := encode(gen_random_bytes(24), 'hex');
  insert into invitations (session_id, org_id, email, full_name, role, token_hash, expires_at, invited_by)
  values (p_session, v_org, v_email, coalesce(p_name, ''), p_role, encode(digest(v_token, 'sha256'), 'hex'),
          now() + make_interval(days => greatest(1, least(p_days, 30))), auth.uid())
  returning id into v_id;
  perform public.cx_audit(v_org, p_session, 'invite', 'invitations', v_id::text, null,
    jsonb_build_object('email', v_email, 'role', p_role));
  return jsonb_build_object('invitation_id', v_id, 'token', v_token);
end $$;

-- Terima undangan: email akun harus sama dengan email undangan
create or replace function public.cx_accept_invite(p_token text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare i invitations%rowtype; v_email text;
begin
  if auth.uid() is null then raise exception 'NOT_AUTHENTICATED' using errcode = '28000'; end if;
  select * into i from invitations where token_hash = encode(digest(p_token, 'sha256'), 'hex') for update;
  if i.id is null or i.status not in ('sent','opened') then raise exception 'INVITE_INVALID' using errcode = 'P0001'; end if;
  if i.expires_at < now() then
    update invitations set status = 'expired' where id = i.id;
    raise exception 'INVITE_EXPIRED' using errcode = 'P0001';
  end if;
  select lower(email) into v_email from auth.users where id = auth.uid();
  if v_email <> i.email then raise exception 'INVITE_EMAIL_MISMATCH' using errcode = '42501'; end if;
  insert into session_members (session_id, user_id, org_id, role) values (i.session_id, auth.uid(), i.org_id, i.role)
  on conflict (session_id, user_id) do update set role = excluded.role;
  update invitations set status = 'accepted', accepted_by = auth.uid() where id = i.id;
  perform public.cx_audit(i.org_id, i.session_id, 'accept_invite', 'invitations', i.id::text, null, null);
  return jsonb_build_object('session_id', i.session_id, 'role', i.role);
end $$;

-- Ringkasan untuk dasbor admin dalam satu panggilan.
-- Nilai per penilai tidak dikirim: hanya agregat per kandidat dan progres.
create or replace function public.cx_dashboard(p_org uuid) returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not public.is_org_admin(p_org) then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  return jsonb_build_object(
    'org', (select jsonb_build_object('id', id, 'name', name, 'evaluator_title', evaluator_title, 'timezone', timezone, 'settings', settings)
            from organizations where id = p_org),
    'me', (select jsonb_build_object('id', id, 'full_name', full_name, 'email', email) from profiles where id = auth.uid()),
    'sessions', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', s.id, 'title', s.title, 'category', s.category, 'status', s.status, 'due_date', s.due_date,
        'evaluator_title', s.evaluator_title, 'visibility', s.visibility, 'tie_rule', s.tie_rule,
        'target_count', s.target_count, 'result_version', s.result_version, 'created_at', s.created_at,
        'criteria', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'weight', c.weight,
                       'min', c.scale_min, 'max', c.scale_max, 'step', c.scale_step) order by c.sort_order, c.created_at), '[]'::jsonb)
                     from criteria c where c.session_id = s.id),
        'criteria_locked', s.status in ('closed','finalized','archived')
                           or exists (select 1 from criterion_scores cs where cs.session_id = s.id),
        'result', (select jsonb_build_object('version', r.version, 'status', r.status, 'items', r.results->'items', 'top_tie', r.results->'top_tie')
                   from result_snapshots r where r.session_id = s.id order by r.version desc limit 1)
      ) order by s.created_at), '[]'::jsonb) from sessions s where s.org_id = p_org and s.status <> 'archived'),
    'objects', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', o.id, 'session_id', o.session_id, 'name', o.name, 'kind', o.kind, 'photo_path', o.photo_path,
        'assigned', (select count(*) from assignments a where a.object_id = o.id and not a.conflict),
        'done', (select count(*) from evaluations e where e.object_id = o.id and e.status in ('submitted','locked'))
      ) order by o.sort_order, o.created_at), '[]'::jsonb)
      from evaluation_objects o join sessions s on s.id = o.session_id where s.org_id = p_org and s.status <> 'archived'),
    'evaluators', (select coalesce(jsonb_agg(x order by x->>'name'), '[]'::jsonb) from (
        select jsonb_build_object('user_id', p.id, 'name', coalesce(nullif(p.full_name, ''), p.email), 'email', p.email, 'status', 'acc',
          'sessions', (select jsonb_agg(sm2.session_id) from session_members sm2 join sessions s2 on s2.id = sm2.session_id
                       where sm2.user_id = p.id and sm2.role = 'evaluator' and s2.org_id = p_org),
          'done', (select count(*) from evaluations e join sessions s3 on s3.id = e.session_id
                   where e.evaluator_id = p.id and s3.org_id = p_org and e.status in ('submitted','locked'))) as x
        from profiles p
        where exists (select 1 from session_members sm join sessions s on s.id = sm.session_id
                      where sm.user_id = p.id and sm.role = 'evaluator' and s.org_id = p_org)
        union all
        select jsonb_build_object('user_id', null, 'name', coalesce(nullif(i.full_name, ''), i.email), 'email', i.email,
          'status', case when i.status = 'expired' or i.expires_at < now() then 'exp' else 'sent' end,
          'sessions', jsonb_agg(i.session_id), 'done', 0)
        from invitations i
        where i.org_id = p_org and i.role = 'evaluator' and i.status in ('sent','opened','expired')
          and not exists (select 1 from profiles p2 join session_members sm on sm.user_id = p2.id
                          where lower(p2.email) = i.email and sm.session_id = i.session_id)
        group by i.email, i.full_name, i.status, i.expires_at < now()) q),
    'activity', (select coalesce(jsonb_agg(jsonb_build_object('action', a.action, 'entity', a.entity, 'at', a.created_at,
                    'actor', coalesce(nullif(p.full_name, ''), p.email, 'Sistem'), 'session', s.title) order by a.created_at desc), '[]'::jsonb)
                 from (select * from audit_logs where org_id = p_org order by created_at desc limit 30) a
                 left join profiles p on p.id = a.actor_id left join sessions s on s.id = a.session_id),
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('day', d.day, 'status', d.st, 'n', d.n)), '[]'::jsonb) from (
                select date_trunc('day', created_at)::date as day,
                       case action when 'submit' then 'final' when 'revise' then 'revisi' when 'reopen' then 'revisi'
                                   when 'status_rejected' then 'ditolak' end as st, count(*) as n
                from audit_logs where org_id = p_org and created_at > now() - interval '84 days'
                  and action in ('submit','revise','reopen','status_rejected')
                group by 1, 2) d)
  );
end $$;

-- Hasil untuk presenter/viewer, difilter sesuai kebijakan visibilitas
create or replace function public.cx_results(p_session uuid) returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
declare r result_snapshots%rowtype; s sessions%rowtype;
begin
  select * into s from sessions where id = p_session;
  select * into r from result_snapshots where session_id = p_session order by version desc limit 1;
  if s.id is null or not public.can_view_results(p_session, coalesce(r.status, 'incomplete')) then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;
  return jsonb_build_object('session', jsonb_build_object('id', s.id, 'title', s.title, 'status', s.status),
    'version', r.version, 'status', r.status, 'updated_at', r.created_at,
    'items', (select coalesce(jsonb_agg(e - 'score_raw'), '[]'::jsonb) from jsonb_array_elements(r.results->'items') e),
    'top_tie', r.results->'top_tie');
end $$;

-- Penugasan milik penilai yang sedang masuk (untuk aplikasi penilai)
create or replace function public.cx_my_assignments() returns jsonb
language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'assignment_id', a.id, 'session_id', s.id, 'session_title', s.title, 'session_status', s.status, 'session_due', s.due_date,
    'evaluator_title', coalesce(s.evaluator_title, o2.evaluator_title),
    'object', jsonb_build_object('id', o.id, 'name', o.name, 'kind', o.kind, 'description', o.description, 'photo_path', o.photo_path),
    'conflict', a.conflict,
    'evaluation', (select jsonb_build_object('id', e.id, 'status', e.status, 'version', e.version,
                     'scores', (select jsonb_object_agg(criterion_id, value) from criterion_scores where evaluation_id = e.id))
                   from evaluations e where e.assignment_id = a.id),
    'criteria', (select jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'weight', c.weight, 'min', c.scale_min,
                   'max', c.scale_max, 'step', c.scale_step) order by c.sort_order) from criteria c where c.session_id = s.id)
  ) order by s.title, o.sort_order), '[]'::jsonb)
  from assignments a join sessions s on s.id = a.session_id join evaluation_objects o on o.id = a.object_id
  join organizations o2 on o2.id = s.org_id
  where a.evaluator_id = auth.uid() and s.status in ('scheduled','active','paused','closed','finalized')
$$;

-- ---------------------------------------------------------------------
-- Hak akses dasar dan Row Level Security
-- ---------------------------------------------------------------------

do $$ declare t text; begin
  foreach t in array array['organizations','profiles','organization_members','sessions','session_members','session_codes',
    'invitations','evaluation_objects','object_media','criteria','assignments','evaluations','criterion_scores',
    'evaluation_revisions','result_snapshots','tie_resolutions','audit_logs'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

-- Hanya baca untuk semua tabel; tulis langsung hanya di tabel konfigurasi
grant select on all tables in schema public to authenticated;
grant insert, update, delete on public.evaluation_objects, public.criteria, public.assignments,
  public.session_members, public.object_media to authenticated;
grant update (title, category, due_date, starts_at, evaluator_title, revision_policy,
              quorum_pct, target_count) on public.sessions to authenticated;
-- Pengaturan organisasi, aturan seri, dan visibilitas hanya lewat cx_save_settings dan cx_set_visibility.
grant update (full_name) on public.profiles to authenticated;
-- Tabel nilai, kode, undangan, snapshot, dan audit tidak bisa ditulis langsung oleh klien.

revoke execute on function public.cx_recompute(uuid) from public, anon, authenticated;
revoke execute on function public.cx_audit(uuid, uuid, text, text, text, jsonb, jsonb) from public, anon, authenticated;
revoke execute on function public.cx_handle_new_user() from public, anon, authenticated;
revoke execute on function public.cx_weighted_score(uuid) from public, anon, authenticated;
revoke execute on function public.cx_validate_scores(uuid, jsonb, boolean) from public, anon, authenticated;
do $$ declare f text; begin
  foreach f in array array['cx_bootstrap(text)','cx_create_session(uuid,text,text,text,int,date,jsonb)','cx_set_status(uuid,text,text)',
    'cx_set_criteria(uuid,jsonb)','cx_save_settings(uuid,text,text,text,jsonb)','cx_set_visibility(uuid,text)','cx_save_draft(uuid,jsonb)','cx_submit_evaluation(uuid,jsonb,uuid,text)',
    'cx_reopen_evaluation(uuid,text)','cx_exclude_evaluation(uuid,text)','cx_resolve_tie(uuid,int,uuid[],text)',
    'cx_create_code(uuid,int)','cx_revoke_codes(uuid)','cx_lookup_code(text)','cx_invite(uuid,text,text,text,int)',
    'cx_accept_invite(text)','cx_dashboard(uuid)','cx_results(uuid)','cx_my_assignments()'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

-- Fungsi bantu: tidak ada yang perlu dipanggil tanpa masuk (anon).
-- Fungsi trigger dan cx_require_admin hanya berjalan dari dalam database.
do $$ declare f text; begin
  foreach f in array array['cx_guard_criteria()','cx_fill_org()','cx_touch_session()','cx_auto_assign()',
    'cx_audit_row()','cx_audit_session()','cx_require_admin(uuid)'] loop
    execute format('revoke execute on function public.%s from public, anon, authenticated', f);
  end loop;
  -- Dipakai langsung oleh kebijakan RLS, jadi pengguna yang sudah masuk tetap harus bisa menjalankannya
  foreach f in array array['is_org_admin(uuid)','is_org_member(uuid)','session_role(uuid)','can_view_results(uuid,text)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

-- Kebijakan
drop policy if exists org_select on public.organizations;
create policy org_select on public.organizations for select to authenticated using (public.is_org_member(id));
drop policy if exists org_update on public.organizations;
create policy org_update on public.organizations for update to authenticated
  using (public.is_org_admin(id)) with check (public.is_org_admin(id));

drop policy if exists profile_select on public.profiles;
create policy profile_select on public.profiles for select to authenticated using (
  id = auth.uid()
  or exists (select 1 from session_members sm join sessions s on s.id = sm.session_id
             where sm.user_id = profiles.id and public.is_org_admin(s.org_id))
  or exists (select 1 from organization_members om where om.user_id = profiles.id and public.is_org_admin(om.org_id)));
drop policy if exists profile_update on public.profiles;
create policy profile_update on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists orgm_select on public.organization_members;
create policy orgm_select on public.organization_members for select to authenticated using (public.is_org_admin(org_id));

drop policy if exists sessions_select on public.sessions;
create policy sessions_select on public.sessions for select to authenticated using (public.session_role(id) is not null);
drop policy if exists sessions_update on public.sessions;
create policy sessions_update on public.sessions for update to authenticated
  using (public.is_session_admin(id) and status not in ('finalized','archived'))
  with check (public.is_session_admin(id));

drop policy if exists sm_select on public.session_members;
create policy sm_select on public.session_members for select to authenticated
  using (user_id = auth.uid() or public.is_session_admin(session_id));
drop policy if exists sm_write on public.session_members;
create policy sm_write on public.session_members for all to authenticated
  using (public.is_session_admin(session_id)) with check (public.is_session_admin(session_id));

drop policy if exists codes_select on public.session_codes;
create policy codes_select on public.session_codes for select to authenticated using (public.is_session_admin(session_id));
drop policy if exists inv_select on public.invitations;
create policy inv_select on public.invitations for select to authenticated using (public.is_session_admin(session_id));

drop policy if exists obj_select on public.evaluation_objects;
create policy obj_select on public.evaluation_objects for select to authenticated using (public.session_role(session_id) is not null);
drop policy if exists obj_write on public.evaluation_objects;
create policy obj_write on public.evaluation_objects for all to authenticated
  using (public.is_session_admin(session_id)
         and (select status from public.sessions where id = session_id) not in ('finalized','archived'))
  with check (public.is_session_admin(session_id)
         and (select status from public.sessions where id = session_id) not in ('finalized','archived'));

drop policy if exists media_select on public.object_media;
create policy media_select on public.object_media for select to authenticated using (public.session_role(session_id) is not null);
drop policy if exists media_write on public.object_media;
create policy media_write on public.object_media for all to authenticated
  using (public.is_session_admin(session_id)) with check (public.is_session_admin(session_id));

drop policy if exists crit_select on public.criteria;
create policy crit_select on public.criteria for select to authenticated using (public.session_role(session_id) is not null);
drop policy if exists crit_write on public.criteria;
create policy crit_write on public.criteria for all to authenticated
  using (public.is_session_admin(session_id)) with check (public.is_session_admin(session_id));

drop policy if exists asg_select on public.assignments;
create policy asg_select on public.assignments for select to authenticated
  using (evaluator_id = auth.uid() or public.is_session_admin(session_id));
drop policy if exists asg_write on public.assignments;
create policy asg_write on public.assignments for all to authenticated
  using (public.is_session_admin(session_id)
         and (select status from public.sessions where id = session_id) not in ('finalized','archived'))
  with check (public.is_session_admin(session_id)
         and (select status from public.sessions where id = session_id) not in ('finalized','archived')
         and exists (select 1 from public.evaluation_objects o where o.id = object_id and o.session_id = assignments.session_id)
         and exists (select 1 from public.session_members m where m.session_id = assignments.session_id
                     and m.user_id = evaluator_id and m.role = 'evaluator'));

-- Nilai: penilai melihat miliknya sendiri, admin sesi melihat semua. Viewer dan presenter tidak pernah.
drop policy if exists ev_select on public.evaluations;
create policy ev_select on public.evaluations for select to authenticated
  using (evaluator_id = auth.uid() or public.is_session_admin(session_id));
drop policy if exists cs_select on public.criterion_scores;
create policy cs_select on public.criterion_scores for select to authenticated
  using (public.is_session_admin(session_id)
         or exists (select 1 from public.evaluations e where e.id = evaluation_id and e.evaluator_id = auth.uid()));
drop policy if exists rev_select on public.evaluation_revisions;
create policy rev_select on public.evaluation_revisions for select to authenticated using (public.is_session_admin(session_id));

drop policy if exists snap_select on public.result_snapshots;
create policy snap_select on public.result_snapshots for select to authenticated
  using (public.can_view_results(session_id, status));

drop policy if exists tie_select on public.tie_resolutions;
create policy tie_select on public.tie_resolutions for select to authenticated using (public.session_role(session_id) is not null);

drop policy if exists audit_select on public.audit_logs;
create policy audit_select on public.audit_logs for select to authenticated using (public.is_org_admin(org_id));

-- ---------------------------------------------------------------------
-- Storage: foto profil kandidat (privat, URL bertanda tangan)
-- Path: <org_id>/<session_id>/<object_id>.jpg
-- ---------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('object-photos', 'object-photos', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.cx_storage_session(p_name text) returns uuid
language sql immutable as $$
  select case when split_part(p_name, '/', 2) ~ '^[0-9a-f-]{36}$' then split_part(p_name, '/', 2)::uuid end
$$;

drop policy if exists cx_photos_read on storage.objects;
create policy cx_photos_read on storage.objects for select to authenticated
  using (bucket_id = 'object-photos' and public.session_role(public.cx_storage_session(name)) is not null);
drop policy if exists cx_photos_insert on storage.objects;
create policy cx_photos_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'object-photos' and public.is_session_admin(public.cx_storage_session(name)));
drop policy if exists cx_photos_update on storage.objects;
create policy cx_photos_update on storage.objects for update to authenticated
  using (bucket_id = 'object-photos' and public.is_session_admin(public.cx_storage_session(name)));
drop policy if exists cx_photos_delete on storage.objects;
create policy cx_photos_delete on storage.objects for delete to authenticated
  using (bucket_id = 'object-photos' and public.is_session_admin(public.cx_storage_session(name)));

-- ---------------------------------------------------------------------
-- Realtime: hanya tabel sessions (membawa result_version dan updated_at)
-- RLS berlaku untuk realtime, jadi setiap klien hanya menerima sesinya.
-- ---------------------------------------------------------------------

do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime'
                 and schemaname = 'public' and tablename = 'sessions') then
    execute 'alter publication supabase_realtime add table public.sessions';
  end if;
end $$;
