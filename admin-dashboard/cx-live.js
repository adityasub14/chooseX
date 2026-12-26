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

  var STATUS_TO_UI = { draft: 'draft', scheduled: 'draft', active: 'on', paused: 'pause', closed: 'pause', finalized: 'final', archived: 'final' };
  var KINDS = { person: 1, company: 1, project: 1, product: 1 };
  var PAL = [X.C.blue, X.C.violet, X.C.orange, X.C.amber, X.C.green, '#1fb8a6', '#e0527a', '#8fb4ff'];

  var M = {
    id: {
      err: {
        WEIGHTS_NOT_100: 'Total bobot kriteria harus tepat 100%',
        CRITERIA_LOCKED: 'Kriteria terkunci karena sesi sudah ditutup',
        CRITERIA_LOCKED_SCORES_EXIST: 'Kriteria terkunci karena nilai pertama sudah masuk',
        TRANSITION_NOT_ALLOWED: 'Perpindahan status ini tidak diizinkan',
        QUORUM_NOT_MET: 'Belum semua penilaian masuk, hasil belum bisa difinalkan',
        TOP_TIE_UNRESOLVED: 'Posisi teratas masih seri, pakai aturan kriteria berbobot tertinggi di Pengaturan lalu finalkan lagi',
        REASON_REQUIRED: 'Perubahan ini butuh alasan minimal 5 karakter',
        FORBIDDEN: 'Akun ini tidak punya izin untuk tindakan tersebut',
        SETTINGS_INVALID: 'Ada isian pengaturan yang tidak diterima server',
        CRITERION_NOT_IN_SESSION: 'Kriteria sudah diubah admin lain, buka lagi untuk melihat versi terbaru',
        NETWORK: 'Koneksi terputus, perubahan belum tersimpan',
        EMAIL_INVALID: 'Format email belum benar',
        SESSION_NOT_FOUND: 'Sesi tidak ditemukan',
        other: 'Server menolak perubahan, data dimuat ulang'
      },
      saving: 'Menyimpan ke server', saved: 'Tersimpan di server', loadFail: 'Data gagal dimuat dari server',
      noOrg: 'Akun ini belum punya ruang kerja admin',
      note: 'Data langsung dari server dan diperbarui otomatis saat ada nilai masuk',
      ago: function (t) { return t === 'now' ? 'Baru saja' : t; }, today: 'Hari ini', yest: 'Kemarin',
      acts: { inv: 'mengundang penilai', status: 'mengubah status sesi', crit: 'mengubah kriteria', obj: 'memperbarui kandidat', code: 'membuat kode sesi', join: 'bergabung ke sesi', excl: 'mengecualikan penilaian', tie: 'menyelesaikan seri', set: 'mengubah pengaturan organisasi', other: 'memperbarui sesi' },
      staff: 'Admin'
    },
    en: {
      err: {
        WEIGHTS_NOT_100: 'Criteria weights must total exactly 100%',
        CRITERIA_LOCKED: 'Criteria are locked because the session is closed',
        CRITERIA_LOCKED_SCORES_EXIST: 'Criteria are locked because the first score is in',
        TRANSITION_NOT_ALLOWED: 'This status change is not allowed',
        QUORUM_NOT_MET: 'Not every evaluation is in yet, results cannot be finalized',
        TOP_TIE_UNRESOLVED: 'The top position is still tied, switch to the highest-weight criterion rule in Settings, then finalize again',
        REASON_REQUIRED: 'This change needs a reason of at least 5 characters',
        FORBIDDEN: 'This account is not allowed to do that',
        SETTINGS_INVALID: 'The server did not accept one of the settings',
        CRITERION_NOT_IN_SESSION: 'Another admin changed these criteria, open them again to see the latest version',
        NETWORK: 'Connection lost, changes were not saved',
        EMAIL_INVALID: 'That email does not look right',
        SESSION_NOT_FOUND: 'Session not found',
        other: 'The server rejected the change, data was reloaded'
      },
      saving: 'Saving to server', saved: 'Saved on the server', loadFail: 'Could not load data from the server',
      noOrg: 'This account has no admin workspace yet',
      note: 'Live data from the server, updated automatically as scores arrive',
      ago: function (t) { return t === 'now' ? 'Just now' : t; }, today: 'Today', yest: 'Yesterday',
      acts: { inv: 'invited an evaluator', status: 'changed a session status', crit: 'changed the criteria', obj: 'updated a candidate', code: 'created a session code', join: 'joined a session', excl: 'excluded an evaluation', tie: 'resolved a tie', set: 'changed the organization settings', other: 'updated a session' },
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

  var S = { sb: null, org: null, data: null, snap: null, busy: false, again: false, applying: false, chan: null, photos: {} };

  var initials = function (n) { return X.initials(n || '?'); };

  /* ---------- Muat data dari server ---------- */
  function focusSession(d) {
    var ss = d.sessions;
    return ss.find(function (s) { return s.status === 'active' && s.criteria.length; }) ||
           ss.find(function (s) { return s.criteria.length; }) || null;
  }

  async function signedUrls(paths) {
    var need = paths.filter(function (p) { return p && !S.photos[p]; });
    if (!need.length) return;
    var r = await S.sb.storage.from('object-photos').createSignedUrls(need, 3600);
    (r.data || []).forEach(function (x) { if (x.signedUrl) S.photos[x.path] = x.signedUrl; });
  }

  async function load() {
    var d = await CXDB.rpc('cx_dashboard', { p_org: S.org });
    await signedUrls(d.objects.map(function (o) { return o.photo_path; })).catch(function () {});
    apply(d);
  }

  function apply(d) {
    S.applying = true;
    S.data = d;
    var byId = {};
    d.sessions.forEach(function (s) { byId[s.id] = s; });

    /* Sesi */
    var sesi = d.sessions.map(function (s) {
      var o = X.mkS({ n: s.title, k: X.T.id['c_' + s.category] ? s.category : 'comp', s: STATUS_TO_UI[s.status] || 'draft',
        due: s.due_date || '', t0: s.target_count || 0, j: s.evaluator_title || '' });
      o._id = s.id; o._st = s.status; o._tie = s.tie_rule; o._lock = !!s.criteria_locked;
      o._vis = (window.CXpages && CXpages.VIS[s.visibility]) || 'live';
      o._crit = { ids: s.criteria.map(function (c) { return c.id; }), N: s.criteria.map(function (c) { return c.name; }),
        W: s.criteria.map(function (c) { return Number(c.weight); }), C: s.criteria.map(function (c, i) { return PAL[i % PAL.length]; }) };
      Object.defineProperty(o, 't', { configurable: true, get: function () {
        var n = 0; d.objects.forEach(function (x) { if (x.session_id === s.id) n += x.assigned; }); return n || this.t0 || 0; } });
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
      var c = X.mkC({ id: ++cid, n: o.name, t: KINDS[o.kind] ? o.kind : 'project', s: s.title || '', cr: cr, a: o.done,
        img: o.photo_path && S.photos[o.photo_path] ? S.photos[o.photo_path] : '' });
      c._id = o.id; c._sid = o.session_id; c._img = c.img; c._rank = it ? it.rank : null;
      var sc = it && it.score != null && it.done > 0 ? Number(it.score) : null;
      Object.defineProperty(c, 'sc', { configurable: true, get: function () { return sc; } });
      return c;
    });
    X.cands.splice.apply(X.cands, [0, X.cands.length].concat(cands));

    /* Penilai */
    var idx = {}; d.sessions.forEach(function (s, i) { idx[s.id] = i; });
    var evs = d.evaluators.map(function (e) {
      var o = X.mkE({ n: e.name, e: e.email, ss: (e.sessions || []).map(function (id) { return idx[id]; }).filter(function (i) { return i != null; }), st: e.status, d: e.done || 0 });
      o._uid = e.user_id; o._known = true; return o;
    });
    X.evs.splice.apply(X.evs, [0, X.evs.length].concat(evs));

    /* Aktivitas terbaru dari audit trail */
    var verb = function (a) {
      if (a.action === 'settings') return 'set';
      if (a.action === 'submit' || a.action === 'revise') return 'done';
      if (a.action === 'finalize') return 'fin';
      if (a.action === 'reopen') return 'reopen';
      if (a.action === 'invite') return 'inv';
      if (a.action === 'accept_invite') return 'join';
      if (a.action === 'create_code') return 'code';
      if (a.action === 'exclude') return 'excl';
      if (a.action === 'status') return 'status';
      if (a.entity === 'sessions' && a.action === 'insert') return 'newd';
      if (a.entity === 'criteria') return 'crit';
      if (a.entity === 'evaluation_objects') return 'obj';
      if (a.entity === 'tie_resolutions') return 'tie';
      return 'other';
    };
    var acts = d.activity.filter(function (a) { return a.session || a.action === 'settings'; }).map(function (a) { return [initials(a.actor), a.actor, verb(a), a.session || d.org.name, a.at]; });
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
        var av = u.querySelector('.avatar'), b = u.querySelector('b'), sm = u.querySelector('small');
        if (av) av.textContent = initials(nm);
        if (b) b.textContent = nm;
        if (sm) sm.textContent = m('staff');
      }
    }
    if (d.org) { TZ = d.org.timezone || ''; if (window.CXpages) CXpages.setOrg(d.org); X.T.id.team = d.org.name; X.T.en.team = d.org.name; }
    var today = new Date().toDateString(), nToday = d.activity.filter(function (a) { return new Date(a.at).toDateString() === today; }).length;
    var nb = document.querySelector('#notif .count'); if (nb) { nb.textContent = nToday; nb.hidden = !nToday; }
    X.T.id.notifA = 'Notifikasi, ' + nToday + ' aktivitas hari ini'; X.T.en.notifA = 'Notifications, ' + nToday + ' activities today';

    S.snap = snapshot();
    S.loaded = true;
    X.drawAll();
    S.applying = false;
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
    var target = { on: 'active', pause: 'paused', draft: 'draft', final: 'finalized' }[to];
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
    /* Foto sudah dipotong persegi 256 px dan di-encode ulang lewat canvas, sehingga metadata EXIF ikut hilang */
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
        ops.push(async function () {
          var tpl = focusCrit.map(function (c) { return { name: c.name, weight: Number(c.weight) }; });
          await CXDB.rpc('cx_create_session', { p_org: S.org, p_title: x.n, p_category: x.k, p_evaluator_title: x.j || null,
            p_target: x.t0 || null, p_due: x.due || null, p_criteria: tpl.length ? tpl : baseCrit() });
        });
        return;
      }
      var old = snap.sesi.find(function (o) { return o.id === x._id; });
      if (old && old.s !== x.s) ops.push(function () { return setStatus(x, x.s); });
    });

    /* Kandidat baru dan foto */
    X.cands.forEach(function (c) {
      if (!c._id) {
        ops.push(async function () {
          var s = sessionByName(c.s); if (!s) throw new Error('SESSION_NOT_FOUND');
          var r = await S.sb.from('evaluation_objects').insert({ session_id: s._id, org_id: S.org, name: c.n, kind: c.t }).select('id').single();
          if (r.error) CXDB.fail(r.error);
          if (c.img && c.img.indexOf('data:') === 0) await uploadPhoto(r.data.id, s._id, c.img);
        });
        return;
      }
      var old = snap.cands.find(function (o) { return o.id === c._id; });
      if (old && old.img !== c.img && c.img && c.img.indexOf('data:') === 0) ops.push(function () { return uploadPhoto(c._id, c._sid, c.img); });
    });

    if (!ops.length) return false;
    for (var i = 0; i < ops.length; i++) await ops[i]();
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

  /* Undangan penilai: satu token per sesi, digabung dalam satu tautan. Token asli hanya ada saat dibuat,
     jadi mengundang ulang selalu membuat tautan baru dan mematikan tautan lama */
  async function invite(o) {
    while (S.busy) await new Promise(function (r) { setTimeout(r, 120); });
    S.busy = true;
    var tokens = [];
    try {
      for (var i = 0; i < o.sessions.length; i++) {
        var r = await CXDB.rpc('cx_invite', { p_session: o.sessions[i], p_email: o.email, p_name: o.name, p_role: 'evaluator', p_days: 7 });
        tokens.push(r.token);
      }
    } finally {
      try { await load(); } catch (e) {}
      S.busy = false;
      if (S.again) { S.again = false; setTimeout(sync, 0); }
    }
    return { tokens: tokens, link: new URL('../auth/?invite=' + tokens.join(',') + '#daftar', location.href).href };
  }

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
      .subscribe(function (st) { if (st === 'SUBSCRIBED') soon(); });
  }

  /* ---------- Mulai ---------- */
  async function boot() {
    try {
      S.sb = await CXDB.ready();
      var ses = await CXDB.session();
      if (!ses) { var h = location.hash.slice(1); location.replace('../auth/' + (h && h !== 'beranda' ? '?next=' + encodeURIComponent(h) : '')); return; }
      S.sb.auth.onAuthStateChange(function (ev) { if (ev === 'SIGNED_OUT') location.replace('../auth/'); });
      var b = await CXDB.rpc('cx_bootstrap', {});
      if (!b.org_id) { location.replace('../penilai/'); return; }
      S.org = b.org_id;
      await load();
      subscribe();
    } catch (e) {
      X.toast({ type: 'error', title: m('loadFail'), desc: msg(e), ms: 0, action: { label: X.L('retry'), run: boot } });
    }
  }

  /* Keluar = akhiri sesi Supabase */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.out');
    if (!a || !S.sb) return;
    e.preventDefault();
    S.sb.auth.signOut().finally(function () { location.href = '../index.html'; });
  });

  window.CXlive = { loaded: function () { return !!S.loaded; }, sync: function () { sync(); }, load: load, code: code, known: known, invite: invite, inviteEmail: inviteEmail, saveCrit: saveCrit, saveSettings: saveSettings, setVis: setVis, focus: function () { return S.focus; }, wall: inTz, msg: msg };
  boot();
})();
