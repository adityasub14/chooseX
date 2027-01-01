/* chooseX: lapisan data live untuk dasbor admin
   Aktif hanya bila lib/cx-config.js sudah diisi. Tanpa itu dasbor tetap memakai data contoh
   Cara kerja:
   - load() mengambil ringkasan dari RPC cx_dashboard lalu mengisi window.CX (sesi, cands, evs, W, acts)
   - sync() dipanggil setiap kali dasbor menggambar ulang, membandingkan data dengan salinan terakhir
     dari server, lalu mengirim perubahan lewat RPC (server tetap memvalidasi semuanya)
   - Realtime: berlangganan perubahan tabel sessions milik organisasi, lalu memuat ulang ringkasan */
(function () {
  'use strict';
  var X = window.CX;
  if (!X || !X.live || !window.CXDB) return;

  var STATUS_TO_UI = { draft: 'draft', scheduled: 'draft', active: 'on', paused: 'pause', closed: 'closed', finalized: 'final', archived: 'final' };
  var KINDS = { person: 1, company: 1, project: 1, product: 1, other: 1 };
  var PAL = [X.C.blue, X.C.violet, X.C.orange, X.C.amber, X.C.green, '#1fb8a6', '#e0527a', '#8fb4ff'];

  var M = {
    id: {
      err: {
        WEIGHTS_NOT_100: 'Total bobot kriteria harus tepat 100%',
        CRITERIA_LOCKED: 'Kriteria terkunci karena sesi sudah ditutup',
        CRITERIA_LOCKED_SCORES_EXIST: 'Kriteria terkunci karena nilai pertama sudah masuk',
        TRANSITION_NOT_ALLOWED: 'Perpindahan status ini tidak diizinkan',
        QUORUM_NOT_MET: 'Belum semua penilaian masuk, hasil belum bisa difinalkan',
        TOP_TIE_UNRESOLVED: 'Posisi teratas masih seri, tentukan urutannya dulu',
        REASON_REQUIRED: 'Perubahan ini butuh alasan minimal 5 karakter',
        FORBIDDEN: 'Akun ini tidak punya izin untuk tindakan tersebut',
        SETTINGS_INVALID: 'Ada isian pengaturan yang tidak diterima server',
        CRITERION_NOT_IN_SESSION: 'Kriteria sudah diubah admin lain, buka lagi untuk melihat versi terbaru',
        NETWORK: 'Koneksi terputus, perubahan belum tersimpan',
        EMAIL_INVALID: 'Format email belum benar',
        SESSION_NOT_FOUND: 'Sesi tidak ditemukan',
        SESSION_HAS_SCORES: 'Sesi ini sudah punya penilaian, jadi tidak bisa dihapus',
        SESSION_LOCKED: 'Sesi sudah final dan terkunci',
        NOT_FINAL: 'Finalkan sesi dulu sebelum membagikan hasilnya',
        SESSION_NOT_CLOSED: 'Sesi harus ditutup dulu',
        NOT_EXCLUDED: 'Penilaian ini sudah dihitung',
        NOT_FOUND: 'Data ini sudah tidak ada',
        OWNER_ONLY: 'Hanya pemilik ruang kerja yang bisa melakukan ini',
        ALREADY_ADMIN: 'Email ini sudah menjadi admin',
        SCHEDULE_PAST: 'Pilih waktu yang belum lewat',
        INVALID_CREDENTIALS: 'Kata sandi sekarang belum cocok',
        SAME_PASSWORD: 'Kata sandi baru harus berbeda dari yang sekarang',
        WEAK_PASSWORD: 'Kata sandi ini mudah ditebak, pilih yang lain',
        RATE_LIMIT: 'Terlalu banyak percobaan, tunggu sebentar lalu coba lagi',
        HAS_EVAL: 'Penilai ini sudah mulai menilai, jadi tugasnya tidak bisa dilepas',
        GONE: 'Data ini sudah berubah atau terkunci, tampilan dimuat ulang',
        other: 'Server menolak perubahan, data dimuat ulang'
      },
      saving: 'Menyimpan ke server', saved: 'Tersimpan di server', loadFail: 'Data gagal dimuat dari server',
      noOrg: 'Akun ini belum punya ruang kerja admin',
      note: 'Data langsung dari server dan diperbarui otomatis saat ada nilai masuk',
      ago: function (t) { return t === 'now' ? 'Baru saja' : t; }, today: 'Hari ini', yest: 'Kemarin',
      acts: { inv: 'mengundang penilai', pub: 'membuka tautan publik hasil', unpub: 'mematikan tautan publik hasil', status: 'mengubah status sesi', crit: 'mengubah kriteria', obj: 'memperbarui kandidat', code: 'membuat kode sesi', join: 'bergabung ke sesi', excl: 'mengecualikan penilaian', tie: 'menyelesaikan seri', set: 'mengubah pengaturan organisasi', dels: 'menghapus sesi', uninv: 'membatalkan undangan', rest: 'memulihkan penilaian', asg: 'mengubah tugas penilai', memb: 'mengubah anggota sesi', other: 'memperbarui sesi' },
      staff: 'Admin'
    },
    en: {
      err: {
        WEIGHTS_NOT_100: 'Criteria weights must total exactly 100%',
        CRITERIA_LOCKED: 'Criteria are locked because the session is closed',
        CRITERIA_LOCKED_SCORES_EXIST: 'Criteria are locked because the first score is in',
        TRANSITION_NOT_ALLOWED: 'This status change is not allowed',
        QUORUM_NOT_MET: 'Not every evaluation is in yet, results cannot be finalized',
        TOP_TIE_UNRESOLVED: 'The top position is still tied, decide the order first',
        REASON_REQUIRED: 'This change needs a reason of at least 5 characters',
        FORBIDDEN: 'This account is not allowed to do that',
        SETTINGS_INVALID: 'The server did not accept one of the settings',
        CRITERION_NOT_IN_SESSION: 'Another admin changed these criteria, open them again to see the latest version',
        NETWORK: 'Connection lost, changes were not saved',
        EMAIL_INVALID: 'That email does not look right',
        SESSION_NOT_FOUND: 'Session not found',
        SESSION_HAS_SCORES: 'This session already has evaluations, so it cannot be deleted',
        SESSION_LOCKED: 'The session is final and locked',
        NOT_FINAL: 'Finalize the session before sharing its results',
        SESSION_NOT_CLOSED: 'The session must be closed first',
        NOT_EXCLUDED: 'This evaluation is already counted',
        NOT_FOUND: 'This record no longer exists',
        OWNER_ONLY: 'Only the workspace owner can do this',
        ALREADY_ADMIN: 'This email is already an admin',
        SCHEDULE_PAST: 'Pick a time that has not passed',
        INVALID_CREDENTIALS: 'Your current password does not match',
        SAME_PASSWORD: 'The new password must differ from the current one',
        WEAK_PASSWORD: 'This password is easy to guess, choose another',
        RATE_LIMIT: 'Too many attempts, wait a moment and try again',
        HAS_EVAL: 'This evaluator has started scoring, so the task cannot be removed',
        GONE: 'This record has changed or is locked, the view was reloaded',
        other: 'The server rejected the change, data was reloaded'
      },
      saving: 'Saving to server', saved: 'Saved on the server', loadFail: 'Could not load data from the server',
      noOrg: 'This account has no admin workspace yet',
      note: 'Live data from the server, updated automatically as scores arrive',
      ago: function (t) { return t === 'now' ? 'Just now' : t; }, today: 'Today', yest: 'Yesterday',
      acts: { inv: 'invited an evaluator', pub: 'turned on the public results link', unpub: 'turned off the public results link', status: 'changed a session status', crit: 'changed the criteria', obj: 'updated a candidate', code: 'created a session code', join: 'joined a session', excl: 'excluded an evaluation', tie: 'resolved a tie', set: 'changed the organization settings', dels: 'deleted a session', uninv: 'cancelled an invitation', rest: 'restored an evaluation', asg: 'changed evaluator tasks', memb: 'changed the session members', other: 'updated a session' },
      staff: 'Admin'
    }
  };
  var m = function (k) { return M[X.lang === 'en' ? 'en' : 'id'][k]; };
  var msg = function (e) { var c = e && e.message ? e.message : String(e); var t = m('err'); return t[c] || t.other; };

  /* Jam di riwayat memakai zona waktu organisasi, bukan zona waktu perangkat */
  var TZ = '';
  var inTz = function (d) { try { return TZ ? new Date(d.toLocaleString('en-US', { timeZone: TZ })) : d; } catch (e) { return d; } };

  /* Kamus dasbor diperluas untuk mode live */
  ['id', 'en'].forEach(function (l) {
    var T = X.T[l], D = M[l];
    T.note = D.note;
    Object.keys(D.acts).forEach(function (k) { T.acts[k] = D.acts[k]; });
    T.ago = function (t) {
      if (t === 'now') return D.ago('now');
      var d = new Date(t); if (isNaN(d)) return String(t);
      d = inTz(d);
      var hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
      var a = inTz(new Date()); a.setHours(0, 0, 0, 0);
      var b = new Date(d); b.setHours(0, 0, 0, 0);
      var diff = Math.round((a - b) / 864e5);
      return (diff === 0 ? D.today : diff === 1 ? D.yest : X.fS(d)) + ', ' + hm;
    };
  });

  /* Kriteria awal untuk sesi pertama, saat belum ada sesi lain yang bisa dijadikan contoh.
     Sengaja netral supaya cocok untuk orang, perusahaan, proyek, maupun produk. Namanya bisa diganti di dialog kriteria */
  var BASE = { id: ['Kualitas', 'Manfaat', 'Kesesuaian', 'Kelayakan', 'Penyajian'], en: ['Quality', 'Benefit', 'Relevance', 'Feasibility', 'Presentation'], W: [30, 25, 20, 15, 10] };
  var baseCrit = function () { return BASE[X.lang === 'en' ? 'en' : 'id'].map(function (n, i) { return { name: n, weight: BASE.W[i] }; }); };

  var S = { seq: 0, v: 1, ex: null, sb: null, org: null, data: null, snap: null, busy: false, again: false, applying: false, chan: null, photos: {}, photoAt: {} };

  var initials = function (n) { return X.initials(n || '?'); };

  /* ---------- Muat data dari server ---------- */
  function focusSession(d) {
    var ss = d.sessions;
    return ss.find(function (s) { return s.status === 'active' && s.criteria.length; }) ||
           ss.find(function (s) { return s.criteria.length; }) || null;
  }

  async function signedUrls(paths, bucket) {
    var need = paths.filter(function (p) { return p && !(S.photos[p] && Date.now() - S.photoAt[p] < 45 * 6e4); });
    if (!need.length) return;
    var r = await S.sb.storage.from(bucket || 'object-photos').createSignedUrls(need, 3600);
    (r.data || []).forEach(function (x) { if (x.signedUrl) { S.photos[x.path] = x.signedUrl; S.photoAt[x.path] = Date.now(); } });
  }

  /* Foto penilai diunggah pemiliknya dari aplikasi penilai, dasbor hanya menampilkannya */
  async function judgePhotos(ex, ids) {
    var l = []; for (var i = 0; i < ids.length; i += 100) l = l.concat(await q(S.sb.from('profiles').select('id,photo_path').in('id', ids.slice(i, i + 100)).not('photo_path', 'is', null)));
    ex.pic = {}; l.forEach(function (p) { ex.pic[p.id] = p.photo_path; });
    await signedUrls(l.map(function (p) { return p.photo_path; }), 'profile-photos');
  }
  /* Data isian peserta dan penilai. Aturan akses di database hanya membukanya untuk admin */
  async function details(ex, ids) {
    ex.dc = {}; ex.de = {};
    (await all(function () { return S.sb.from('object_details').select('object_id,data').eq('org_id', S.org).order('object_id'); })).forEach(function (x) { ex.dc[x.object_id] = x.data; });
    for (var i = 0; i < ids.length; i += 100) (await q(S.sb.from('profile_details').select('user_id,data').in('user_id', ids.slice(i, i + 100)))).forEach(function (x) { ex.de[x.user_id] = x.data; });
  }
  /* Berkas foto yang sudah diganti atau pesertanya dihapus tidak dibiarkan tertinggal di penyimpanan */
  async function sweep() {
    if (S.v < 4) return;
    var l = await CXDB.rpc('cx_photo_trash', { p_org: S.org }); if (!l || !l.length) return;
    var r = await S.sb.storage.from('object-photos').remove(l);
    if (!r.error) await CXDB.rpc('cx_photo_trash', { p_org: S.org, p_done: l });
  }

  /* Muatan yang sudah didahului muatan atau kiriman lain diabaikan, supaya data lama tidak menimpa yang baru */
  async function load() {
    var no = ++S.seq;
    var d = await CXDB.rpc('cx_dashboard', { p_org: S.org });
    var r = await Promise.all([extra().catch(function () { return null; }), signedUrls(d.objects.map(function (o) { return o.photo_path; })).catch(function () {})]);
    var ex = r[0], ids = d.evaluators.map(function (e) { return e.user_id; }).filter(Boolean);
    if (ex && S.v >= 4 && ids.length) await judgePhotos(ex, ids).catch(function () {});
    if (ex && S.v >= 5) await details(ex, ids).catch(function () {});
    if (no !== S.seq) return;
    apply(d, ex || { ses: {}, obj: {}, exc: {}, staff: [], admins: [], ars: [] });
  }

  /* Hasil kueri tabel langsung. Aturan akses di database tetap berlaku */
  async function q(p) { var r = await p; if (r.error) CXDB.fail(r.error); return r.data || []; }
  /* PostgREST membatasi 1000 baris per permintaan, jadi daftar panjang diambil bertahap */
  async function all(mk) { var out = [], l; do { l = await q(mk().range(out.length, out.length + 999)); out = out.concat(l); } while (l.length === 1000); return out; }
  var by = function (l, k) { var o = {}; l.forEach(function (x) { o[x[k]] = x; }); return o; };
  async function people(ids) {
    ids = Array.from(new Set(ids.filter(Boolean))); if (!ids.length) return {};
    var o = by(await q(S.sb.from('profiles').select('id,full_name,email').in('id', ids)), 'id');
    Object.keys(o).forEach(function (k) { o[k].n = o[k].full_name || o[k].email; });
    /* Profil orang yang sudah dikeluarkan tidak bisa dibaca lagi, namanya diambil dari undangannya */
    var gone = ids.filter(function (i) { return !o[i]; });
    if (gone.length) (await q(S.sb.from('invitations').select('accepted_by,email,full_name').in('accepted_by', gone))).forEach(function (i) { o[i.accepted_by] = { email: i.email, n: i.full_name || i.email }; });
    return o;
  }

  /* Rincian yang tidak ada di ringkasan dasbor: aturan sesi, deskripsi, penilaian yang dikecualikan, penonton dan presenter */
  async function extra() {
    var sb = S.sb, org = S.org;
    var r = await Promise.all([
      all(function () { return sb.from('sessions').select('id,title,category,status,starts_at,revision_policy,quorum_pct,drop_extremes').eq('org_id', org).order('id'); }),
      all(function () { return sb.from('evaluation_objects').select('id,description').eq('org_id', org).order('id'); }),
      all(function () { return sb.from('evaluations').select('id,object_id,assignment_id').eq('org_id', org).eq('status', 'excluded').order('id'); }),
      q(sb.from('session_members').select('session_id,user_id,role').eq('org_id', org).in('role', ['viewer', 'presenter'])),
      q(sb.from('invitations').select('session_id,email,full_name,role,status,expires_at').eq('org_id', org).in('role', ['viewer', 'presenter']).in('status', ['sent', 'opened', 'expired'])),
      CXDB.rpc('cx_version', {}).catch(function () { return 1; }),
      q(sb.from('organization_members').select('user_id,role,created_at').eq('org_id', org).order('created_at')),
      q(sb.from('invitations').select('session_id,email,full_name,status,expires_at').eq('org_id', org).eq('role', 'admin').in('status', ['sent', 'opened', 'expired']))
    ]);
    S.v = Number(r[5]) || 1;
    var pub = S.v >= 7 ? by(await q(sb.from('public_results').select('session_id,token').eq('org_id', org)), 'session_id') : {};
    var gab = S.v >= 8 ? (await q(sb.from('combined_results').select('parts,token').eq('org_id', org)))[0] || null : null;
    var exc = {};
    if (r[2].length) {
      var cf = by(await q(sb.from('assignments').select('id').eq('org_id', org).eq('conflict', true)), 'id');
      r[2].forEach(function (e) { if (!cf[e.assignment_id]) exc[e.object_id] = (exc[e.object_id] || 0) + 1; });
    }
    var pp = await people(r[3].concat(r[6]).map(function (x) { return x.user_id; })), st = {}, on = {};
    var put = function (mail, name, role, st1, sid, uid) {
      var k = mail + role + st1; (st[k] = st[k] || { n: name || mail, e: mail, role: role, st: st1, uid: uid, sids: [] }).sids.push(sid); };
    r[3].forEach(function (x) { var p = pp[x.user_id]; if (!p) return; on[p.email.toLowerCase() + x.session_id] = 1; put(p.email, p.n, x.role, 'acc', x.session_id, x.user_id); });
    r[4].forEach(function (i) { if (!on[i.email + i.session_id]) put(i.email, i.full_name, i.role, i.status === 'expired' || new Date(i.expires_at) < new Date() ? 'exp' : 'sent', i.session_id); });
    var adm = r[6].filter(function (x) { return pp[x.user_id]; }).map(function (x) { var p = pp[x.user_id]; return { n: p.n, e: p.email, role: x.role, st: 'acc', _uid: x.user_id, me: x.user_id === S.uid }; });
    r[7].filter(function (i) { return !i.session_id; }).forEach(function (i) {
      if (!adm.some(function (a) { return a.e.toLowerCase() === i.email; })) adm.push({ n: i.full_name || i.email, e: i.email, role: 'admin', st: i.status === 'expired' || new Date(i.expires_at) < new Date() ? 'exp' : 'sent' }); });
    var ars = r[0].filter(function (x) { return x.status === 'archived'; }).map(function (x) { return { id: x.id, n: x.title, k: X.T.id['c_' + x.category] ? x.category : 'comp' }; });
    return { pub: pub, gab: gab, admins: adm, ars: ars, ses: by(r[0], 'id'), obj: by(r[1], 'id'), exc: exc, staff: Object.keys(st).map(function (k) { return st[k]; }) };
  }

  function apply(d, ex) {
    S.applying = true;
    var late = pending();
    S.data = d;
    var byId = {};
    d.sessions.forEach(function (s) { byId[s.id] = s; });

    /* Penilai yang undangannya belum diterima belum punya tugas di server. Selama sesi berjalan mereka tetap dihitung,
       supaya kemajuan tidak terlihat penuh padahal masih ada yang ditunggu */
    var wait = function (s) { return !s || /^(closed|finalized|archived)$/.test(s.status) ? 0 : d.evaluators.filter(function (e) { return e.status === 'sent' && (e.sessions || []).indexOf(s.id) >= 0; }).length; };

    /* Dasbor memasangkan peserta dengan sesinya lewat nama, jadi nama kembar (misalnya sesi yang dikembalikan dari arsip) diberi nomor */
    var used = {};
    d.sessions.forEach(function (s) { var n = s.title, k = 2; while (used[n.toLowerCase()]) n = s.title + ' (' + k++ + ')'; used[n.toLowerCase()] = 1; s.title = n; });

    /* Sesi */
    var sesi = d.sessions.map(function (s) {
      var o = X.mkS({ n: s.title, k: X.T.id['c_' + s.category] ? s.category : 'comp', s: STATUS_TO_UI[s.status] || 'draft',
        due: s.due_date || '', t0: s.target_count || 0, j: s.evaluator_title || '' });
      o._id = s.id; o._st = s.status; o._tie = s.tie_rule; o._lock = !!s.criteria_locked; o._pub = ((ex.pub || {})[s.id] || {}).token || '';
      o._vis = (window.CXpages && CXpages.VIS[s.visibility]) || 'live';
      o._crit = { ids: s.criteria.map(function (c) { return c.id; }), N: s.criteria.map(function (c) { return c.name; }),
        W: s.criteria.map(function (c) { return Number(c.weight); }), C: s.criteria.map(function (c, i) { return PAL[i % PAL.length]; }) };
      var xs = ex.ses[s.id] || {}, its = s.result && s.result.items || [];
      o.at = s.status === 'scheduled' && xs.starts_at || '';
      o.rev = xs.revision_policy; o.drop = !!xs.drop_extremes; o.quo = xs.quorum_pct != null ? Number(xs.quorum_pct) : 100;
      o._ready = its.length > 0 && its.every(function (i) { return i.quorum_ok; });
      Object.defineProperty(o, 't', { configurable: true, get: function () {
        var n = 0, w = wait(s); d.objects.forEach(function (x) { if (x.session_id === s.id) n += Math.max(0, x.assigned - (ex.exc[x.id] || 0)) + w; }); return n || this.t0 || 0; } });
      Object.defineProperty(o, 'd', { configurable: true, get: function () {
        var n = 0; d.objects.forEach(function (x) { if (x.session_id === s.id) n += x.done; }); return n; } });
      return o;
    });
    X.sesi.splice.apply(X.sesi, [0, X.sesi.length].concat(sesi));

    /* Bobot dan nama kriteria mengikuti sesi fokus (sesi aktif pertama) */
    var f = focusSession(d);
    S.focus = f ? f.id : null;
    var crit = f ? f.criteria : [];
    X.W.splice.apply(X.W, [0, X.W.length].concat(crit.map(function (c) { return Number(c.weight); })));
    X.WC.splice.apply(X.WC, [0, X.WC.length].concat(crit.map(function (c, i) { return PAL[i % PAL.length]; })));
    X.T.id.w = crit.map(function (c) { return c.name; });
    X.T.en.w = X.T.id.w.slice();

    /* Kandidat: skor dan rata-rata per kriteria dihitung server */
    var cid = 0;
    var cands = d.objects.map(function (o) {
      var s = byId[o.session_id] || {}, res = s.result && s.result.items ? s.result.items : [];
      var it = res.find(function (x) { return x.object_id === o.id; }) || null;
      var cr = null;
      if (it && it.done > 0 && s.criteria) cr = s.criteria.map(function (c) { var v = it.criteria[c.id]; return v == null ? 0 : Math.round(Number(v)); });
      var c = X.mkC({ id: ++cid, n: o.name, t: KINDS[o.kind] ? o.kind : 'project', s: s.title || '', cr: cr, a: it ? it.done : o.done,
        img: o.photo_path && S.photos[o.photo_path] ? S.photos[o.photo_path] : '' });
      c.tot = Math.max(0, o.assigned - (ex.exc[o.id] || 0)) + wait(s); c.desc = (ex.obj[o.id] || {}).description || ''; c._dec = !!(it && it.tie_resolved);
      c.dt = (ex.dc || {})[o.id] || {}; c._id = o.id; c._sid = o.session_id; c._img = c.img; c._rank = it ? it.rank : null;
      var sc = it && it.score != null && it.done > 0 ? Number(it.score) : null;
      Object.defineProperty(c, 'sc', { configurable: true, get: function () { return sc; } });
      return c;
    });
    X.cands.splice.apply(X.cands, [0, X.cands.length].concat(cands));

    /* Penilai */
    var idx = {}; d.sessions.forEach(function (s, i) { idx[s.id] = i; });
    var evs = d.evaluators.map(function (e) {
      var o = X.mkE({ n: e.name, e: e.email, ss: (e.sessions || []).map(function (id) { return idx[id]; }).filter(function (i) { return i != null; }), st: e.status, d: e.done || 0 });
      o._uid = e.user_id; o._known = true; o.img = S.photos[(ex.pic || {})[e.user_id]] || ''; o.dt = (ex.de || {})[e.user_id] || {}; return o;
    });
    X.evs.splice.apply(X.evs, [0, X.evs.length].concat(evs));

    X.staff.splice.apply(X.staff, [0, X.staff.length].concat(ex.staff.map(function (p) {
      return { n: p.n, e: p.e, role: p.role, st: p.st, _uid: p.uid, ss: p.sids.map(function (i) { return idx[i]; }).filter(function (i) { return i != null; }) };
    }).filter(function (p) { return p.ss.length; })));

    /* Susunan gabungan yang belum sempat terkirim tidak ditimpa isi server yang lebih lama */
    if (!gabT && !gabN) X.gab = ex.gab;
    X.admins.splice.apply(X.admins, [0, X.admins.length].concat(ex.admins));
    X.arsip.splice.apply(X.arsip, [0, X.arsip.length].concat(ex.ars));

    /* Aktivitas terbaru dari audit trail */
    var verb = function (a) {
      if (a.action === 'settings') return 'set';
      if (a.action === 'submit' || a.action === 'revise') return 'done';
      if (a.action === 'finalize') return 'fin';
      if (a.action === 'reopen') return 'reopen';
      if (a.action === 'invite') return 'inv';
      if (a.action === 'accept_invite') return 'join';
      if (a.action === 'create_code') return 'code';
      if (a.entity === 'public_results') return a.action === 'public_on' ? 'pub' : 'unpub';
      if (a.action === 'exclude') return 'excl';
      if (a.action === 'status') return 'status';
      if (a.action === 'delete_session') return 'dels';
      if (a.action === 'revoke_invite') return 'uninv';
      if (a.action === 'restore') return 'rest';
      if (a.entity === 'assignments') return 'asg';
      if (a.entity === 'session_members') return 'memb';
      if (a.entity === 'sessions' && a.action === 'insert') return 'newd';
      if (a.entity === 'criteria') return 'crit';
      if (a.entity === 'evaluation_objects') return 'obj';
      if (a.entity === 'tie_resolutions') return 'tie';
      return 'other';
    };
    var acts = d.activity.filter(function (a) { return (a.session || a.action === 'settings') && !(a.action === 'insert' && (a.entity === 'assignments' || a.entity === 'session_members')); }).map(function (a) { return [initials(a.actor), a.actor, verb(a), a.session || d.org.name, a.at]; });
    X.acts.splice.apply(X.acts, [0, X.acts.length].concat(acts));

    /* Grafik skor masuk 20 hari terakhir */
    var days = { final: {}, draf: {}, revisi: {}, tertunda: {}, ditolak: {} };
    var t0 = new Date(); t0.setHours(0, 0, 0, 0);
    (d.daily || []).forEach(function (r) {
      var p = String(r.day).split('-').map(Number), dd = new Date(p[0], p[1] - 1, p[2]);
      var k = 19 - Math.round((t0 - dd) / 864e5);
      if (k >= 0 && k <= 19 && days[r.status]) days[r.status][k] = (days[r.status][k] || 0) + Number(r.n);
    });
    X.setDays(days);

    /* Identitas pengguna di header */
    if (d.me) {
      var u = document.querySelector('.user');
      if (u) {
        var nm = d.me.full_name || d.me.email;
        X.me = { name: d.me.full_name || '', email: d.me.email, pw: S.pw };
        var av = u.querySelector('.avatar'), b = u.querySelector('b'), sm = u.querySelector('small');
        if (av) av.textContent = initials(nm);
        if (b) b.textContent = nm;
        if (sm) sm.textContent = m('staff');
      }
    }
    if (d.org) { TZ = d.org.timezone || ''; if (window.CXpages) CXpages.setOrg(d.org); X.T.id.team = d.org.name; X.T.en.team = d.org.name; }

    S.snap = snapshot();
    keep(late, cid);
    S.loaded = true;
    X.drawAll();
    S.applying = false;
    if (window.CXpages) CXpages.audReset();
  }

  /* Yang diubah admin selagi kiriman sebelumnya masih berjalan belum ikut terkirim. Perubahan itu dibawa ke data yang baru dimuat,
     lalu dikirim di giliran berikutnya. Tanpa ini peserta yang ditambahkan cepat-cepat akan hilang */
  function pending() {
    var o = { s: [], c: [], st: {}, img: {} }, snap = S.snap;
    if (!snap) return o;
    X.sesi.forEach(function (x) {
      if (!x._id) { if (!x._try) o.s.push(x); return; }
      var old = snap.sesi.find(function (z) { return z.id === x._id; });
      if (old && old.s !== x.s && x._ts !== x.s) o.st[x._id] = x.s;
    });
    X.cands.forEach(function (c) {
      if (!c._id) { if (!c._try) o.c.push(c); return; }
      var old = snap.cands.find(function (z) { return z.id === c._id; });
      if (old && old.img !== c.img && c.img && c.img.indexOf('data:') === 0 && c._ti !== c.img) o.img[c._id] = c.img;
    });
    return o;
  }
  function keep(o, cid) {
    o.s.forEach(function (x) { X.sesi.push(x); });
    o.c.forEach(function (c) { if (X.sesi.some(function (x) { return x.n === c.s; })) { c.id = ++cid; X.cands.push(c); } });
    X.sesi.forEach(function (x) { if (x._id && o.st[x._id]) x.s = o.st[x._id]; });
    X.cands.forEach(function (c) { if (c._id && o.img[c._id]) c.img = o.img[c._id]; });
  }

  function snapshot() {
    return {
      sesi: X.sesi.map(function (x) { return { id: x._id, s: x.s }; }),
      cands: X.cands.map(function (c) { return { id: c._id, img: c.img }; })
    };
  }

  /* ---------- Kirim perubahan ke server ---------- */
  function sessionByName(n) { return X.sesi.find(function (x) { return x.n === n && x._id; }); }

  async function setStatus(x, to) {
    var target = { on: 'active', pause: 'paused', draft: 'draft', closed: 'closed', final: 'finalized' }[to];
    var cur = x._st;
    if (!target || cur === target) return;
    if (target === 'draft' && cur === 'active') throw new Error('TRANSITION_NOT_ALLOWED');
    await CXDB.rpc('cx_set_status', { p_session: x._id, p_to: target, p_reason: null });
  }

  function dataUrlToBlob(u) {
    var p = u.split(','), mime = (p[0].match(/:(.*?);/) || [])[1] || 'image/jpeg', bin = atob(p[1]), a = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    return new Blob([a], { type: mime });
  }

  async function uploadPhoto(objId, sid, dataUrl) {
    /* Foto sudah dipotong persegi dan di-encode ulang lewat canvas, sehingga metadata EXIF ikut hilang */
    var path = S.org + '/' + sid + '/' + objId + '.jpg';
    var blob = dataUrlToBlob(dataUrl);
    var up = await S.sb.storage.from('object-photos').upload(path, blob, { upsert: true, contentType: 'image/jpeg', cacheControl: '60' });
    if (up.error) CXDB.fail(up.error);
    var r = await S.sb.from('evaluation_objects').update({ photo_path: path }).eq('id', objId);
    if (r.error) CXDB.fail(r.error);
    delete S.photos[path];
  }

  async function push() {
    var snap = S.snap, ops = [];
    if (!snap) return false;
    var focusCrit = (S.data.sessions.find(function (s) { return s.id === S.focus; }) || { criteria: [] }).criteria;

    /* Sesi baru dan perubahan status */
    X.sesi.forEach(function (x) {
      if (!x._id) {
        x._try = true;
        ops.push(async function () {
          var tpl = x._tpl || focusCrit.map(function (c) { return { name: c.name, weight: Number(c.weight) }; });
          /* Id dari server langsung dipakai, supaya kandidat hasil duplikat bisa disimpan dalam kiriman yang sama */
          x._id = await CXDB.rpc('cx_create_session', { p_org: S.org, p_title: x.n, p_category: x.k, p_evaluator_title: x.j || null,
            p_target: x.t0 || null, p_due: x.due || null, p_criteria: tpl.length ? tpl : baseCrit() });
          if (x.drop) await CXDB.rpc('cx_set_drop', { p_session: x._id, p_drop: true });
        });
        return;
      }
      var old = snap.sesi.find(function (o) { return o.id === x._id; });
      if (old && old.s !== x.s) { var to = x._ts = x.s; ops.push(function () { return setStatus(x, to); }); }
    });

    /* Kandidat baru tanpa foto dikirim sekaligus, supaya impor ribuan baris tetap cepat */
    var bulk = X.cands.filter(function (c) { return !c._id && !(c.img && c.img.indexOf('data:') === 0); });
    bulk.forEach(function (c) { c._try = true; });
    /* Urutan tampil mengikuti urutan di layar, baik peserta itu punya foto maupun tidak */
    var pos = new Map(), cnt = {};
    X.cands.forEach(function (c) { pos.set(c, cnt[c.s] = (cnt[c.s] || 0)); cnt[c.s]++; });
    if (bulk.length) ops.push(async function () {
      var rows = bulk.map(function (c) { var s = sessionByName(c.s); if (!s) throw new Error('SESSION_NOT_FOUND');
        return { session_id: s._id, org_id: S.org, name: c.n, kind: c.t, description: c.desc || '', sort_order: pos.get(c) }; });
      for (var i = 0; i < rows.length; i += 200) await q(S.sb.from('evaluation_objects').insert(rows.slice(i, i + 200)).select('id'));
    });

    /* Kandidat baru dengan foto dan perubahan foto */
    X.cands.forEach(function (c) {
      if (!c._id) {
        c._try = true;
        if (bulk.indexOf(c) < 0) ops.push(async function () {
          var s = sessionByName(c.s); if (!s) throw new Error('SESSION_NOT_FOUND');
          var r = await S.sb.from('evaluation_objects').insert({ session_id: s._id, org_id: S.org, name: c.n, kind: c.t, description: c.desc || '', sort_order: pos.get(c) }).select('id').single();
          if (r.error) CXDB.fail(r.error);
          if (c.img && c.img.indexOf('data:') === 0) await uploadPhoto(r.data.id, s._id, c.img);
        });
        return;
      }
      var old = snap.cands.find(function (o) { return o.id === c._id; });
      if (old && old.img !== c.img && c.img && c.img.indexOf('data:') === 0) { var im = c._ti = c.img; ops.push(function () { return uploadPhoto(c._id, c._sid, im); }); }
    });

    if (!ops.length) return false;
    S.seq++;
    S.pushing = true;
    try { for (var i = 0; i < ops.length; i++) await ops[i](); } finally { S.pushing = false; }
    return true;
  }

  async function sync() {
    if (S.applying || !S.snap) return;
    if (S.busy) { S.again = true; return; }
    S.busy = true;
    try {
      var changed = await push();
      if (changed) await load();
    } catch (e) {
      X.toast({ type: 'error', title: msg(e), desc: '' });
      try { await load(); } catch (_) {}
    } finally {
      S.busy = false;
      if (S.again) { S.again = false; setTimeout(sync, 0); }
    }
  }

  /* Kriteria satu sesi: nama, bobot, dan urutan dikirim sekaligus. Server menolak bila nilai sudah masuk */
  async function saveCrit(sid, rows) {
    await CXDB.rpc('cx_set_criteria', { p_session: sid, p_criteria: rows.map(function (r) { return r.id ? { id: r.id, name: r.n, weight: r.w } : { name: r.n, weight: r.w }; }) });
    await load();
  }
  async function saveSettings(o) { await CXDB.rpc('cx_save_settings', Object.assign({ p_org: S.org }, o)); await load(); }
  async function setVis(sid, v) { await CXDB.rpc('cx_set_visibility', { p_session: sid, p_visibility: v }); await load(); }

  /* Hasil gabungan: satu susunan per ruang kerja, jadi semua admin melihat sesi dan bobot yang sama.
     Perubahan dikirim setelah jeda singkat, dan dikirim saat itu juga sebelum tautannya dinyalakan */
  var gabT = 0, gabN = 0;
  async function pushGab() {
    clearTimeout(gabT); gabT = 0; var p = X.gab.parts; gabN++;
    try { await CXDB.rpc('cx_combined_set', { p_org: S.org, p_parts: p }); } finally { gabN--; }
  }
  function setGab(parts) {
    X.gab = { parts: parts, token: X.gab && X.gab.token || null }; clearTimeout(gabT);
    gabT = setTimeout(function () { pushGab().catch(function (e) { X.toast({ type: 'error', title: msg(e), desc: '' }); }); }, 600);
  }
  async function setGabPublic(on) { await pushGab(); X.gab.token = await CXDB.rpc('cx_combined_public', { p_org: S.org, p_on: on }) || null; }

  async function setPublic(sid, on) { await CXDB.rpc('cx_public_set', { p_session: sid, p_on: on }); await load(); }

  /* Undangan: satu token per sesi, digabung dalam satu tautan. Token asli hanya ada saat dibuat,
     jadi mengundang ulang selalu membuat tautan baru dan mematikan tautan lama */
  async function invite(o) {
    while (S.busy) await new Promise(function (r) { setTimeout(r, 120); });
    S.busy = true;
    var tokens = [];
    try {
      for (var i = 0; i < o.sessions.length; i++) {
        var r = await CXDB.rpc('cx_invite', { p_session: o.sessions[i], p_email: o.email, p_name: o.name, p_role: o.role || 'evaluator', p_days: 7 });
        tokens.push(r.token);
      }
    } finally {
      /* quiet: undangan massal memuat ulang sekali saja di akhir */
      if (!o.quiet) try { await load(); } catch (e) {}
      S.busy = false;
      if (S.again) { S.again = false; setTimeout(sync, 0); }
    }
    return { tokens: tokens, link: new URL('../auth/?invite=' + tokens.join(',') + '#daftar', location.href).href };
  }

  async function inviteAdmin(o) {
    var r = await CXDB.rpc('cx_invite_admin', { p_org: S.org, p_email: o.email, p_name: o.name });
    try { await load(); } catch (e) {}
    return { tokens: [r.token], link: new URL('../auth/?invite=' + r.token + '#daftar', location.href).href };
  }

  /* ---------- Akun ---------- */
  function authOk(r) {
    if (!r.error) return r;
    var c = r.error.code || '', s = r.error.message || '';
    if (c === 'same_password' || /different from the old/i.test(s)) throw new Error('SAME_PASSWORD');
    if (c === 'weak_password') throw new Error('WEAK_PASSWORD');
    CXDB.fail(r.error);
  }
  var ACC = {
    name: async function (n) {
      var l = await q(S.sb.from('profiles').update({ full_name: n }).eq('id', S.uid).select('id'));
      if (!l.length) throw new Error('FORBIDDEN');
      authOk(await S.sb.auth.updateUser({ data: { full_name: n } }));
      await load();
    },
    /* Kata sandi sekarang diperiksa dulu, supaya laptop yang tertinggal terbuka tidak bisa dipakai mengganti kata sandi */
    password: async function (old, now) {
      authOk(await S.sb.auth.signInWithPassword({ email: X.me.email, password: old }));
      authOk(await S.sb.auth.updateUser({ password: now }));
    },
    others: async function () { authOk(await S.sb.auth.signOut({ scope: 'others' })); }
  };
  function useOrg(id) { try { localStorage.setItem('choosex-org', id); } catch (e) {} location.reload(); }

  /* Email dikirim Edge Function invite-email, kunci layanan email hanya ada di server */
  async function inviteEmail(tokens) {
    var r;
    try { r = await S.sb.functions.invoke('invite-email', { body: { tokens: tokens, lang: X.lang === 'en' ? 'en' : 'id' } }); }
    catch (e) { return 'NETWORK'; }
    if (!r.error) return '';
    try { return (await r.error.context.json()).code || 'EMAIL_FAILED'; } catch (e) { return 'EMAIL_FAILED'; }
  }

  /* Kode yang masih berlaku dan pernah dibuka di browser ini, kosong bila belum ada */
  function known(x) {
    try { var c = JSON.parse(localStorage.getItem('choosex-code-' + x._id)); return c && new Date(c.expires_at) > new Date() ? c.code : ''; } catch (e) { return ''; }
  }

  /* Kode sesi: kode asli hanya ada saat dibuat, disimpan di browser admin agar dialog bisa dibuka lagi */
  async function code(x, fresh) {
    var key = 'choosex-code-' + x._id, c = null;
    try { c = JSON.parse(localStorage.getItem(key)); } catch (e) {}
    if (!fresh && c && new Date(c.expires_at) > new Date()) return { code: c.code, exp: new Date(c.expires_at), vis: 'live' };
    var hrs = 24; try { hrs = (JSON.parse(localStorage.getItem('choosex-settings')) || {}).exp || 24; } catch (e) {}
    var r = await CXDB.rpc('cx_create_code', { p_session: x._id, p_hours: hrs });
    try { localStorage.setItem(key, JSON.stringify(r)); } catch (e) {}
    return { code: r.code, exp: new Date(r.expires_at), vis: 'live' };
  }

  /* ---------- Realtime ---------- */
  var timer = null;
  function soon() { clearTimeout(timer); timer = setTimeout(function () { if (!S.busy) load().catch(function () {}); }, 350); }

  function subscribe() {
    S.chan = S.sb.channel('cx-org-' + S.org)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sessions', filter: 'org_id=eq.' + S.org }, soon)
      .subscribe(function (st) { S.rt = st === 'SUBSCRIBED'; if (S.rt) soon(); });
  }

  /* ---------- Mulai ---------- */
  async function boot() {
    try {
      S.sb = await CXDB.ready();
      var ses = await CXDB.session();
      if (!ses) { var h = location.hash.slice(1); location.replace('../auth/' + (h && h !== 'beranda' ? '?next=' + encodeURIComponent(h) : '')); return; }
      S.sb.auth.onAuthStateChange(function (ev) { if (ev === 'SIGNED_OUT') location.replace('../auth/'); });
      var b = await CXDB.rpc('cx_bootstrap', {});
      if (!b.org_id) { location.replace((b.sessions || []).some(function (s) { return s.role === 'evaluator'; }) || !(b.sessions || []).length ? '../penilai/' : '../hasil/'); return; }
      /* Admin yang punya lebih dari satu ruang kerja kembali ke yang terakhir dipilih */
      var pick = ''; try { pick = localStorage.getItem('choosex-org') || ''; } catch (e) {}
      var orgs = b.orgs || [], cur = orgs.find(function (o) { return o.id === pick; }) || orgs.find(function (o) { return o.id === b.org_id; });
      S.uid = b.user_id; S.org = cur ? cur.id : b.org_id;
      S.pw = !(ses.user && ses.user.app_metadata && ses.user.app_metadata.providers) || ses.user.app_metadata.providers.indexOf('email') >= 0;
      X.orgs = orgs; X.orgId = S.org; X.role = cur ? cur.role : b.org_role;
      await load();
      subscribe();
      sweep().catch(function () {});
      setInterval(function () { if (!document.hidden) soon(); }, 40 * 6e4);
      /* Jaringan yang memblokir websocket tetap mendapat pembaruan, hanya lebih lambat */
      setInterval(function () { if (!S.rt && !document.hidden && navigator.onLine !== false) soon(); }, 2e4);
    } catch (e) {
      X.toast({ type: 'error', title: m('loadFail'), desc: msg(e), ms: 0, action: { label: X.L('retry'), run: boot } });
    }
  }

  /* Menutup halaman selagi menyimpan bisa membuang perubahan, jadi browser bertanya dulu */
  addEventListener('beforeunload', function (e) { if (S.pushing || S.again) { e.preventDefault(); e.returnValue = ''; } });

  /* Keluar = akhiri sesi Supabase */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.out');
    if (!a || !S.sb) return;
    e.preventDefault();
    S.sb.auth.signOut().finally(function () { location.href = '../index.html'; });
  });

  /* ---------- Tindakan dari kelola.js ---------- */
  /* Setiap tindakan menunggu sinkron yang sedang jalan, lalu memuat ulang data dari server, berhasil maupun gagal */
  function act(fn) {
    return async function () {
      while (S.busy) await new Promise(function (r) { setTimeout(r, 120); });
      S.busy = true;
      try { return await fn.apply(null, arguments); }
      finally {
        try { await load(); } catch (e) {}
        S.busy = false;
        if (S.again) { S.again = false; setTimeout(sync, 0); }
      }
    };
  }
  /* Baris yang ditolak aturan akses tidak memunculkan galat, hasilnya hanya kosong */
  async function must(p) { var l = await q(p); if (!l.length) throw new Error('GONE'); return l; }
  var fk = function (e) { if (/foreign key/i.test(String(e.cause && e.cause.message || e.message))) throw new Error('HAS_EVAL'); throw e; };
  var st = function (x, to, why) { return CXDB.rpc('cx_set_status', { p_session: x._id, p_to: to, p_reason: why || null }); };

  var OPS = {
    can: function (k) { return S.v >= Number(k.slice(1)); },
    schedule: act(function (x, at) { return CXDB.rpc('cx_schedule', { p_session: x._id, p_at: at }); }),
    archive: act(function (x) { return CXDB.rpc('cx_archive_session', { p_session: x._id, p_archive: true }); }),
    restoreS: act(function (a) { return CXDB.rpc('cx_archive_session', { p_session: a.id, p_archive: false }); }),
    delAdmin: act(async function (p) {
      if (p.st !== 'acc') return CXDB.rpc('cx_revoke_admin_invite', { p_org: S.org, p_email: p.e });
      await CXDB.rpc('cx_remove_admin', { p_org: S.org, p_user: p._uid });
      if (p.me) { try { localStorage.removeItem('choosex-org'); } catch (e) {} location.reload(); }
    }),
    session: act(async function (x, f) {
      await must(S.sb.from('sessions').update({ title: f.n, category: f.k, due_date: f.due || null, evaluator_title: f.j, revision_policy: f.rev, quorum_pct: f.quo }).eq('id', x._id).select('id'));
      if (!!x.drop !== f.drop) await CXDB.rpc('cx_set_drop', { p_session: x._id, p_drop: f.drop });
    }),
    status: act(function (x, to, why) { return st(x, { on: 'active', closed: 'closed', pause: 'paused' }[to], why); }),
    delSession: act(function (x) { return CXDB.rpc('cx_delete_session', { p_session: x._id }); }),
    cand: act(function (c, f) { return must(S.sb.from('evaluation_objects').update({ name: f.n, kind: f.t, description: f.desc }).eq('id', c._id).select('id')); }),
    delCand: act(async function (c) { await must(S.sb.from('evaluation_objects').delete().eq('id', c._id).select('id')); }),
    detail: async function (c) {
      var r = await Promise.all([
        q(S.sb.from('assignments').select('id,evaluator_id,conflict').eq('object_id', c._id)),
        q(S.sb.from('evaluations').select('id,assignment_id,status,weighted_score,excluded_reason' + (S.v >= 3 ? ',note' : '')).eq('object_id', c._id))]);
      var pp = await people(r[0].map(function (a) { return a.evaluator_id; })), ev = by(r[1], 'assignment_id'), ids = r[1].filter(function (e) { return e.status !== 'draft'; }).map(function (e) { return e.id; }), sc = {};
      if (ids.length) (await q(S.sb.from('criterion_scores').select('evaluation_id,criterion_id,value').in('evaluation_id', ids))).forEach(function (s) { (sc[s.evaluation_id] = sc[s.evaluation_id] || {})[s.criterion_id] = Number(s.value); });
      var s0 = X.sesi.find(function (x) { return x._id === c._sid; }), cr = s0 && s0._crit ? s0._crit.ids : [];
      /* Penilaian yang dibuang aturan nilai tertinggi dan terendah. Urutannya sama dengan cx_recompute di server */
      var used = r[0].filter(function (a) { return !a.conflict && ev[a.id] && /^(submitted|locked)$/.test(ev[a.id].status); }).map(function (a) { return ev[a.id]; })
        .sort(function (a, b) { return a.weighted_score - b.weighted_score || (a.id < b.id ? -1 : 1); }), trim = s0 && s0.drop && used.length > 2;
      return r[0].map(function (a) {
        var e = ev[a.id], v = e && sc[e.id];
        return { id: e && e.id, n: (pp[a.evaluator_id] || {}).n || '', st: a.conflict ? 'conf' : e ? e.status : 'none', v: v ? cr.map(function (k) { return v[k]; }) : null,
          sc: e && e.status !== 'draft' && e.weighted_score != null ? Math.round(Number(e.weighted_score) * 100) / 100 : null, why: e && e.excluded_reason || '', note: e && e.status !== 'draft' && e.note || '', cut: !trim || !e ? '' : e === used[0] ? 'lo' : e === used[used.length - 1] ? 'hi' : '' };
      }).sort(function (a, b) { return a.n.localeCompare(b.n); });
    },
    reopen: act(function (c, r, why) { return CXDB.rpc('cx_reopen_evaluation', { p_evaluation: r.id, p_reason: why }); }),
    exclude: act(function (c, r, why) { return CXDB.rpc('cx_exclude_evaluation', { p_evaluation: r.id, p_reason: why }); }),
    restore: act(function (c, r) { return CXDB.rpc('cx_restore_evaluation', { p_evaluation: r.id }); }),
    tasks: async function (e, i) {
      var x = X.sesi[i], r = await Promise.all([
        q(S.sb.from('assignments').select('id,object_id,conflict').eq('session_id', x._id).eq('evaluator_id', e._uid)),
        q(S.sb.from('evaluations').select('id,object_id').eq('session_id', x._id).eq('evaluator_id', e._uid))]);
      var a = by(r[0], 'object_id'), ev = by(r[1], 'object_id');
      return X.cands.filter(function (c) { return c._sid === x._id; }).map(function (c) { var o = a[c._id]; return { c: c, aid: o && o.id, st: !o ? 'off' : o.conflict ? 'conflict' : 'on', has: !!ev[c._id] }; });
    },
    setTasks: act(async function (e, i, l) {
      var x = X.sesi[i], T = function () { return S.sb.from('assignments'); }, pick = function (f) { return l.filter(f); };
      var off = pick(function (o) { return o.to === 'off'; }), add = pick(function (o) { return o.to !== 'off' && !o.aid; }), on = pick(function (o) { return o.to === 'on' && o.aid; }), cf = pick(function (o) { return o.to === 'conflict' && o.aid; });
      var ids = function (k) { return k.map(function (o) { return o.aid; }); };
      if (off.length) await must(T().delete().in('id', ids(off)).select('id')).catch(fk);
      if (add.length) await must(T().insert(add.map(function (o) { return { session_id: x._id, org_id: S.org, evaluator_id: e._uid, object_id: o.c._id, conflict: o.to === 'conflict' }; })).select('id'));
      if (on.length) await must(T().update({ conflict: false }).in('id', ids(on)).select('id'));
      if (cf.length) await must(T().update({ conflict: true }).in('id', ids(cf)).select('id'));
    }),
    kick: act(async function (e, i) {
      var sid = X.sesi[i]._id;
      await q(S.sb.from('assignments').delete().eq('session_id', sid).eq('evaluator_id', e._uid).select('id')).catch(fk);
      await must(S.sb.from('session_members').delete().eq('session_id', sid).eq('user_id', e._uid).select('user_id'));
    }),
    /* Kemajuan tiap penilai di satu sesi, untuk melihat siapa yang masih ditunggu */
    missing: async function (x) {
      var r = await Promise.all([
        all(function () { return S.sb.from('assignments').select('id,evaluator_id').eq('session_id', x._id).eq('conflict', false).order('id'); }),
        all(function () { return S.sb.from('evaluations').select('id,assignment_id,status').eq('session_id', x._id).in('status', ['submitted', 'locked', 'excluded']).order('id'); })]);
      var ev = by(r[1], 'assignment_id'), o = {}, i = X.sesi.indexOf(x);
      r[0].forEach(function (a) { var e = ev[a.id], p = o[a.evaluator_id] = o[a.evaluator_id] || { d: 0, t: 0 }; if (e && e.status === 'excluded') return; p.t++; if (e) p.d++; });
      return X.evs.filter(function (e) { return e.ss.indexOf(i) >= 0; }).map(function (e) { var p = o[e._uid] || { d: 0, t: 0 }; return { n: e.n, e: e.e, tel: (e.dt && e.dt.kontak) || '', st: e.st, d: p.d, t: p.t }; });
    },
    order: act(async function (x, l) { for (var i = 0; i < l.length; i++) await must(S.sb.from('evaluation_objects').update({ sort_order: i }).eq('id', l[i]._id).select('id')); }),
    revoke: act(function (p, i) { return CXDB.rpc('cx_revoke_invite', { p_session: X.sesi[i]._id, p_email: p.e }); }),
    unstaff: act(function (p, i) { return must(S.sb.from('session_members').delete().eq('session_id', X.sesi[i]._id).eq('user_id', p._uid).select('user_id')); }),
    tie: act(async function (x, gs, why) {
      if (x._st !== 'closed') await st(x, 'closed');
      for (var i = 0; i < gs.length; i++) await CXDB.rpc('cx_resolve_tie', { p_session: x._id, p_position: gs[i].pos, p_object_ids: gs[i].l.map(function (o) { return o.c._id; }), p_reason: why });
    })
  };

  /* ---------- Audit ---------- */
  async function audit(before, sid) {
    var p = S.sb.from('audit_logs').select('id,session_id,actor_id,action,entity,entity_id,before,after,created_at').eq('org_id', S.org);
    if (sid) p = p.eq('session_id', sid);
    if (before) p = p.lt('id', before);
    return q(p.order('id', { ascending: false }).limit(200));
  }
  /* Kalimat audit dalam dua bahasa: [Indonesia, Inggris] */
  var F = { title: ['Nama', 'Name'], name: ['Nama', 'Name'], category: ['Kategori', 'Category'], due_date: ['Tenggat', 'Deadline'], starts_at: ['Waktu buka', 'Opening time'], evaluator_title: ['Sebutan', 'Title'], visibility: ['Visibilitas', 'Visibility'], tie_rule: ['Aturan seri', 'Tie rule'],
    revision_policy: ['Perubahan nilai', 'Score changes'], quorum_pct: ['Kuorum', 'Quorum'], drop_extremes: ['Buang nilai tertinggi dan terendah', 'Drop highest and lowest'], kind: ['Jenis', 'Type'], weight: ['Bobot', 'Weight'], description: ['Deskripsi', 'Description'], photo_path: ['Foto', 'Photo'], timezone: ['Zona waktu', 'Time zone'],
    score_max: ['Skor maksimum', 'Maximum score'], decimals: ['Desimal', 'Decimals'], code_hours: ['Masa berlaku kode', 'Code validity'] };
  var V = { draft: ['Draf', 'Draft'], scheduled: ['Terjadwal', 'Scheduled'], active: ['Aktif', 'Active'], paused: ['Dijeda', 'Paused'], closed: ['Ditutup', 'Closed'], finalized: ['Final', 'Final'], archived: ['Diarsipkan', 'Archived'],
    'private': ['Privat', 'Private'], live: ['Langsung', 'Live'], final_only: ['Final saja', 'Final only'], shared: ['Peringkat bersama', 'Shared rank'], criteria: ['Kriteria tertinggi', 'Highest criterion'], manual: ['Keputusan admin', 'Admin decision'],
    until_closed: ['Sampai ditutup', 'Until closed'], admin_approval: ['Dibuka admin', 'Reopened by admin'], none: ['Tidak boleh', 'Not allowed'], evaluator: ['Penilai', 'Evaluator'], viewer: ['Penonton', 'Viewer'], presenter: ['Presenter', 'Presenter'], admin: ['Admin', 'Admin'] };
  function val(k, v, l) {
    if (v == null || v === '') return l ? 'Empty' : 'Kosong';
    if (k === 'category') return X.T[l ? 'en' : 'id']['c_' + v] || String(v);
    if (k === 'kind') return X.T[l ? 'en' : 'id']['t_' + v] || String(v);
    if (k === 'starts_at') return X.fS(inTz(new Date(v))) + ' ' + inTz(new Date(v)).toTimeString().slice(0, 5);
    if (k === 'weight' || k === 'quorum_pct') return String(Number(v)).replace('.', ',') + '%';
    if (k === 'drop_extremes') return v ? (l ? 'Yes' : 'Ya') : (l ? 'No' : 'Tidak');
    return V[v] && k !== 'name' && k !== 'title' ? V[v][l] : String(v);
  }
  function diff(b, a, keys, l) {
    return keys.filter(function (k) { return String((b || {})[k] == null ? '' : b[k]) !== String((a || {})[k] == null ? '' : a[k]); })
      .map(function (k) { return k === 'description' || k === 'photo_path' ? F[k][l] : F[k][l] + ' ' + val(k, (b || {})[k], l) + ' \u2192 ' + val(k, (a || {})[k], l); }).join(', ');
  }
  var two = function (f) { return { id: f(0), en: f(1) }; }, W2 = function (a, b) { return { id: a, en: b }; };

  /* Satu tindakan bisa menulis banyak baris dalam satu transaksi, jadi baris berwaktu sama dari orang yang sama digabung */
  async function auditRows(raw, hm) {
    var evIds = Array.from(new Set(raw.filter(function (r) { return r.entity === 'evaluations'; }).map(function (r) { return r.entity_id; })));
    var evs = {};
    for (var i = 0; i < evIds.length; i += 100) Object.assign(evs, by(await q(S.sb.from('evaluations').select('id,object_id,evaluator_id').in('id', evIds.slice(i, i + 100))), 'id'));
    var pid = []; raw.forEach(function (r) { pid.push(r.actor_id); var o = r.after || r.before || {}; if (r.entity === 'assignments') pid.push(o.evaluator_id); if (r.entity === 'session_members') pid.push(o.user_id); });
    Object.keys(evs).forEach(function (k) { pid.push(evs[k].evaluator_id); });
    var pp = await people(pid), who = function (id) { return (pp[id] || {}).n || '?'; };
    var obj = {}; X.cands.forEach(function (c) { obj[c._id] = c.n; });
    var ses = {}; X.sesi.forEach(function (x) { ses[x._id] = x.n; });
    var gs = [], cur = null;
    raw.forEach(function (r) { var k = r.created_at + r.actor_id + r.session_id; if (!cur || cur.k !== k) gs.push(cur = { k: k, l: [] }); cur.l.push(r); });
    var d0 = inTz(new Date()); d0.setHours(0, 0, 0, 0);
    var out = [];
    gs.forEach(function (g) {
      var l = g.l.slice().reverse(), main = [];
      var by1 = function (f) { return l.filter(f); };
      var ent = function (e, a) { return by1(function (r) { return r.entity === e && (!a || r.action === a); }); };
      var add = function (kind, t, det) { main.push([kind, t, det || W2('', '')]); };
      var why = function (r) { return r.after && r.after.reason ? W2('Alasan: ' + r.after.reason, 'Reason: ' + r.after.reason) : W2('', ''); };
      var names = function (rs, f) { var n = rs.map(f); return n.slice(0, 6).join(', ') + (n.length > 6 ? ' +' + (n.length - 6) : ''); };
      var made = by1(function (r) { return r.entity === 'sessions' && (r.action === 'insert' || r.action === 'delete_session'); }).length;
      by1(function (r) { return !/^(evaluation_objects|criteria|assignments|session_members|tie_resolutions)$/.test(r.entity); }).forEach(function (r) {
        var b = r.before || {}, a = r.after || {}, e = evs[r.entity_id], on = e && obj[e.object_id], of = e && r.actor_id !== e.evaluator_id ? who(e.evaluator_id) : '';
        var ev = function (kind, i1, e1, det) { add(kind, W2(i1 + (on ? ' ' + on : '') + (of ? ' oleh ' + of : ''), e1 + (on ? ' ' + on : '') + (of ? ' by ' + of : '')), det); };
        if (r.entity === 'sessions') {
          if (r.action === 'insert') add('session', W2('membuat sesi baru', 'created a new session'));
          else if (r.action === 'delete_session') add('session', W2('menghapus sesi', 'deleted a session'), W2(b.title || '', b.title || ''));
          else if (r.action === 'finalize') add('final', W2('memfinalkan hasil sesi', 'finalized the session results'));
          else if (r.action === 'status') { var re = b.status === 'finalized' && a.status === 'closed'; add(re ? 'final' : 'session', re ? W2('membuka ulang hasil sesi', 'reopened the session results') : W2('mengubah status sesi', 'changed the session status'),
            two(function (n) { return val('s', b.status, n) + ' \u2192 ' + val('s', a.status, n) + (a.reason ? (n ? ', Reason: ' : ', Alasan: ') + a.reason : ''); })); }
          else if (r.action === 'update') { var dd = two(function (n) { return diff(b, a, ['title', 'category', 'due_date', 'starts_at', 'evaluator_title', 'visibility', 'tie_rule', 'revision_policy', 'quorum_pct', 'drop_extremes'], n); }); if (dd.id) add('session', W2('mengubah detail sesi', 'edited the session details'), dd); }
        }
        else if (r.action === 'submit') ev('submit', 'mengajukan penilaian', 'submitted the evaluation for');
        else if (r.action === 'revise') ev('score', 'mengubah nilai', 'changed the scores for');
        else if (r.action === 'reopen') ev('final', 'membuka ulang penilaian', 'reopened the evaluation of', why(r));
        else if (r.action === 'exclude') ev('final', 'mengecualikan penilaian', 'excluded the evaluation of', why(r));
        else if (r.action === 'restore') ev('final', 'memulihkan penilaian', 'restored the evaluation of');
        else if (r.action === 'invite') add('perm', W2('mengundang ' + a.email, 'invited ' + a.email), two(function (n) { return val('role', a.role, n); }));
        else if (r.action === 'revoke_invite') add('perm', W2('membatalkan undangan ' + a.email, 'cancelled the invitation for ' + a.email));
        else if (r.action === 'remove_admin') add('perm', W2('mengeluarkan ' + b.email, 'removed ' + b.email), W2('Admin', 'Admin'));
        else if (r.action === 'note') ev('score', 'mengubah catatan', 'changed the note for');
        else if (r.action === 'accept_invite') add('perm', W2('menerima undangan', 'accepted the invitation'));
        else if (r.action === 'create_code') add('perm', W2('membuat kode sesi', 'created a session code'));
        else if (r.action === 'public_on') add('perm', W2('membuka tautan publik hasil', 'turned on the public results link'));
        else if (r.action === 'public_off') add('perm', W2('mematikan tautan publik hasil', 'turned off the public results link'));
        else if (r.action === 'revoke_code') add('perm', W2('mencabut kode sesi', 'revoked the session code'));
        else if (r.action === 'create') add('session', W2('membuat ruang kerja', 'created the workspace'), W2(a.name || '', a.name || ''));
        else if (r.action === 'settings') { var f = function (o) { return Object.assign({ name: o.name, timezone: o.timezone, evaluator_title: o.evaluator_title }, o.settings || {}); };
          add('session', W2('mengubah pengaturan organisasi', 'changed the organization settings'), two(function (n) { return diff(f(b), f(a), ['name', 'timezone', 'evaluator_title', 'score_max', 'decimals', 'tie_rule', 'visibility', 'code_hours'], n); })); }
      });
      if (!made) {
        var cr = ent('criteria');
        if (cr.length) { var cd = two(function (n) { return cr.map(function (r) { var b = r.before, a = r.after;
            return !b ? (n ? 'Added ' : 'Tambah ') + a.name + ' ' + val('weight', a.weight, n) : !a ? (n ? 'Removed ' : 'Hapus ') + b.name
              : (b.name !== a.name ? b.name + ' \u2192 ' + a.name + ' ' : Number(b.weight) !== Number(a.weight) ? a.name + ' ' : '') + (Number(b.weight) !== Number(a.weight) ? val('weight', b.weight, n) + ' \u2192 ' + val('weight', a.weight, n) : ''); }).filter(Boolean).map(function (z) { return z.trim(); }).join(', '); });
          if (cd.id) add('session', W2('mengubah kriteria', 'changed the criteria'), cd); }
        var oi = ent('evaluation_objects', 'insert'), od = ent('evaluation_objects', 'delete'), nm = function (r) { return (r.after || r.before).name; };
        if (oi.length === 1) add('session', W2('menambahkan kandidat ' + nm(oi[0]), 'added candidate ' + nm(oi[0])));
        else if (oi.length) add('session', W2('menambahkan ' + oi.length + ' kandidat', 'added ' + oi.length + ' candidates'), W2(names(oi, nm), names(oi, nm)));
        if (od.length) add('session', W2('menghapus kandidat ' + names(od, nm), 'deleted candidate ' + names(od, nm)));
        ent('evaluation_objects', 'update').forEach(function (r) { var dd = two(function (n) { return diff(r.before, r.after, ['name', 'kind', 'description', 'photo_path'], n); }); if (dd.id) add('session', W2('mengubah kandidat ' + r.after.name, 'edited candidate ' + r.after.name), dd); });
        ent('session_members', 'delete').forEach(function (r) { var n = who(r.before.user_id); add('perm', W2('mengeluarkan ' + n, 'removed ' + n), two(function (k) { return val('role', r.before.role, k); })); });
        ent('tie_resolutions').forEach(function (r) { if (r.after) add('final', W2('menentukan urutan nilai seri', 'decided the order of tied scores'), why(r)); });
        /* Penugasan otomatis tidak ditampilkan, hanya yang diubah admin */
        if (!main.length && !l.some(function (r) { return r.entity === 'session_members'; })) {
          var as = ent('assignments'), ppl = {};
          as.forEach(function (r) { var o = r.after || r.before; (ppl[o.evaluator_id] = ppl[o.evaluator_id] || []).push(r); });
          Object.keys(ppl).forEach(function (id) { var n = who(id); add('perm', W2('mengubah tugas ' + n, 'changed the tasks of ' + n), two(function (k) { return ppl[id].map(function (r) { var o = r.after || r.before;
            return (obj[o.object_id] || '?') + ': ' + (r.action === 'delete' ? (k ? 'Not assigned' : 'Tidak ditugaskan') : o.conflict ? (k ? 'Conflict of interest' : 'Konflik kepentingan') : (k ? 'Evaluates' : 'Menilai')); }).join(', '); })); });
        }
      }
      var r0 = g.l[0], at = inTz(new Date(r0.created_at)), day = new Date(at); day.setHours(0, 0, 0, 0);
      var actor = r0.actor_id ? who(r0.actor_id) : 'chooseX', kd = Math.round((d0 - day) / 864e5);
      main.forEach(function (x) { out.push([kd, hm(at), initials(actor), actor, x[0], ses[r0.session_id] || '', x[1], x[2]]); });
    });
    return out;
  }

  window.CXlive = { ops: OPS, audit: audit, auditRows: auditRows, loaded: function () { return !!S.loaded; }, sync: function () { sync(); }, load: load, code: code, known: known, invite: invite, inviteAdmin: inviteAdmin, account: ACC, useOrg: useOrg, inviteEmail: inviteEmail, photoLinks: function (id) { return CXDB.rpc('cx_photo_links', { p_session: id }); }, saveCrit: saveCrit, saveSettings: saveSettings, setVis: setVis, setPublic: setPublic, setGab: setGab, setGabPublic: setGabPublic, focus: function () { return S.focus; }, wall: inTz, msg: msg };
  boot();
})();
