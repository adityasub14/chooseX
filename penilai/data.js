/* chooseX: sumber data aplikasi penilai
   app.js hanya berbicara lewat window.CXPData, bentuk datanya sama dengan fungsi cx_* di database Supabase
     me()                                 profil penilai
     lookup(kode)                         cx_lookup_code         {session_id,title,member}
     assignments()                        cx_my_assignments      daftar tugas berikut kriteria dan nilai terakhir
     saveDraft(id, nilai)                 cx_save_draft          {status,saved_at}
     submit(id, nilai, kunci)             cx_submit_evaluation   {status,version,duplicate}
     photo(), setPhoto(gambar)           foto penilai, gambar kosong berarti dihapus. photo() memberi null bila server belum mendukung
     details(), saveDetail(kunci, isi)   kelengkapan data penilai {v,at,since}. details() memberi null bila server belum mendukung
     saveNote(id, catatan)                cx_set_note            catatan untuk penyelenggara, dikirim sebelum nilainya
   Kegagalan dilempar sebagai Error dengan kode pendek, misalnya NETWORK, CODE_INVALID, SESSION_NOT_ACTIVE
   Mode demo membaca acara yang tersimpan dari dasbor simulasi di browser yang sama */
(function () {
  'use strict';
  if (window.CXDB && CXDB.live) return;
  var NS = window.CXDB ? CXDB.ns : 'choosex-demo-', DATA = NS + 'data', KEY = NS + 'nilai';
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var fail = function (code) { throw new Error(code); };
  var lang = function () { try { return localStorage.getItem('choosex-lang') === 'en' ? 'en' : 'id'; } catch (e) { return 'id'; } };
  var get = function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  var STATUS = { draft: 'scheduled', on: 'active', pause: 'paused', closed: 'closed', final: 'finalized' };

  /* Sesi, kandidat, dan penilai dibaca dari simulasi dasbor, jadi acara yang dibuat pengunjung langsung bisa dinilai di sini */
  /* Sesi terjadwal yang waktunya sudah lewat dianggap aktif walau dasbor simulasinya sedang tidak dibuka */
  function data() { var o = get(DATA), d; try { d = o && JSON.parse(o.d); } catch (e) { return null; } if (d) d.sesi.forEach(function (s) { if (s.s === 'draft' && s.at && new Date(s.at) <= new Date()) s.s = 'on'; }); return d; }
  function box() { var b = get(KEY); return b && b.ev ? b : { ev: {} }; }
  function save(b) { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch (e) {} }
  var slug = function (m) { return m.replace(/[^a-z0-9]/gi, '_'); };
  function acc() { var d = data(), b = box(); return d.evs.find(function (e) { return e.e === b.acc; }) || d.evs.find(function (e) { return e.e === d.me; }) || d.evs[0] || { n: 'Penilai', e: 'penilai@contoh.id', ss: [], st: 'acc' }; }
  /* Foto yang baru diunggah belum tentu sudah dibaca dasbor simulasi, jadi yang terbaru dipakai */
  var pick = function (k, id, o) { var r = CXFoto.all()[k][id]; return r && r.at > (o.fa || 0) ? r.img : o.img || ''; };
  var mine = function (a) { return pick('e', a.e, a); };
  async function net(ms) { await wait(ms); if (navigator.onLine === false) fail('NETWORK'); }

  /* Penilaian yang berlaku: kiriman dari sini, kecuali admin di dasbor sudah membuka ulang atau mengecualikannya */
  function current(b, id, c, mail, st) {
    var n = b.ev[id], s = (c.evals || []).find(function (v) { return v.e === mail; }), r = null;
    if (n && !(s && s.key === n.status + n.version + JSON.stringify(n.scores) + (n.note || ''))) r = Object.assign({}, n);
    else if (n) r = Object.assign({}, n, { status: s.st });
    else if (s) { r = { status: s.st, version: 1, scores: {}, keys: [], note: s.note || '' }; s.v.forEach(function (v, k) { if (typeof v === 'number') r.scores['c' + k] = v; }); }
    if (r && r.status === 'submitted' && st === 'final') r.status = 'locked';
    return r;
  }
  function tasks() {
    var d = data(), a = acc(), b = box(), out = [];
    d.cands.forEach(function (c) {
      var i = d.sesi.findIndex(function (s) { return s.n === c.s; }), off = c.off && c.off[a.e];
      if (i < 0 || a.ss.indexOf(i) < 0 || off === 'off') return;
      var id = slug(a.e) + '-' + c.id;
      out.push({ id: id, i: i, s: d.sesi[i], c: c, conflict: off === 'conflict', e: current(b, id, c, a.e, d.sesi[i].s) });
    });
    return out;
  }
  function owned(id) {
    var t = tasks().find(function (x) { return x.id === id; });
    if (!t || t.conflict) fail('FORBIDDEN');
    if (t.s.s !== 'on') fail('SESSION_NOT_ACTIVE');
    return t;
  }
  function check(t, scores, all) {
    Object.keys(scores).forEach(function (k) {
      var v = scores[k], i = +k.slice(1);
      if (!/^c\d+$/.test(k) || i >= t.s.W.length || typeof v !== 'number' || !isFinite(v) || v < 0 || v > 100 || v % 1) fail('SCORE_OUT_OF_RANGE');
    });
    if (all && Object.keys(scores).length !== t.s.W.length) fail('SCORES_INCOMPLETE');
  }
  function title() { var t = get(NS + 'title'); return t === 'custom' ? get(NS + 'titleCustom') || '' : t || ''; }

  window.CXPData = {
    /* Dasbor simulasi yang belum pernah dibuka dimuat sekali di belakang layar supaya datanya selalu satu sumber */
    ready: async function () {
      var o = get(DATA);
      var mark = function () { var b = box(), e = acc().e; if (b.acc !== e) { b.acc = e; save(b); } };
      if (o && data() && Date.now() - o.at < 7 * 864e5) return mark();
      try { localStorage.removeItem(DATA); } catch (e) {}
      var f = document.createElement('iframe'); f.hidden = true; f.src = '../admin-dashboard/index.html?' + (window.CXDB ? CXDB.q : 'demo');
      document.body.appendChild(f);
      for (var i = 0; i < 100 && !data(); i++) await wait(100);
      f.remove();
      if (!data()) fail('NETWORK');
      mark();
    },
    /* Penilai yang sudah menerima undangan langsung melihat semua sesinya, yang belum masuk lewat kode */
    auto: function () { return acc().st === 'acc'; },
    demo: {
      get accounts() { return data().evs.map(function (a) { return { id: a.e, name: a.n, email: a.e, img: mine(a) }; }); },
      codes: function () { var d = data(); return acc().ss.filter(function (i) { return d.sesi[i] && d.sesi[i].s !== 'draft'; }).slice(0, 4).map(function (i) { return { code: d.sesi[i].code, title: d.sesi[i].n }; }); },
      use: function (id) { var b = box(); b.acc = id; save(b); },
      reset: function () { var b = box(), p = slug(acc().e) + '-'; Object.keys(b.ev).forEach(function (k) { if (k.indexOf(p) === 0) delete b.ev[k]; }); save(b); }
    },
    me: function () { var a = acc(); return { id: a.e, name: a.n, email: a.e, joined: a.st === 'acc' ? a.ss.map(function (i) { return 's' + i; }) : [] }; },
    photo: async function () { return mine(acc()); },
    setPhoto: async function (img) { await net(500); CXFoto.put('e', acc().e, img); return img; },
    details: async function () { return CXLengkap.demo('e', acc().e); },
    saveDetail: async function (k, v) { await net(300); CXLengkap.demoPut('e', acc().e, k, v); },
    lookup: async function (code) {
      await net(600);
      var d = data(), i = d.sesi.findIndex(function (s) { return s.code === code; });
      if (i < 0) fail('CODE_INVALID');
      return { session_id: 's' + i, title: d.sesi[i].n, member: acc().ss.indexOf(i) >= 0 };
    },
    assignments: async function () {
      await net(500);
      var l = lang(), tt = title();
      return tasks().map(function (t) {
        return {
          assignment_id: t.id, session_id: 's' + t.i, session_title: t.s.n, session_status: STATUS[t.s.s], session_due: t.s.due || null, session_starts: t.s.s === 'draft' && t.s.at || null, can_note: true,
          evaluator_title: tt, conflict: t.conflict, can_revise: t.s.rev !== 'admin_approval',
          object: { id: 'o' + t.c.id, name: t.c.n, kind: t.c.t, description: t.c.desc || '', img: pick('c', t.c.id, t.c) },
          evaluation: t.e ? { status: t.e.status, version: t.e.version, note: t.e.note || '', scores: Object.assign({}, t.e.scores) } : null,
          criteria: t.s.W.map(function (w, k) { return { id: 'c' + k, name: t.s.nm[l][k], weight: w, min: 0, max: 100, step: 1 }; })
        };
      });
    },
    saveDraft: async function (id, scores) {
      await net(450);
      var t = owned(id); check(t, scores, false);
      if (t.e && t.e.status !== 'draft') fail('EVALUATION_ALREADY_SUBMITTED');
      var b = box(); b.acc = acc().e;
      b.ev[id] = { status: 'draft', version: t.e ? t.e.version : 1, scores: Object.assign({}, scores), keys: t.e && t.e.keys || [], note: t.e && t.e.note || '' };
      save(b);
      return { status: 'draft', saved_at: new Date().toISOString() };
    },
    saveNote: async function (id, note) {
      var t = owned(id), b = box(), e = b.ev[id] || t.e || { status: 'draft', version: 1, scores: {}, keys: [] };
      if (e.status === 'locked') fail('EVALUATION_LOCKED');
      b.acc = acc().e; b.ev[id] = Object.assign({}, e, { note: note }); save(b);
    },
    submit: async function (id, scores, key) {
      await net(800);
      var b = box(), o = b.ev[id];
      if (o && o.keys.indexOf(key) >= 0) return { status: o.status, version: o.version, duplicate: true };
      var t = owned(id); check(t, scores, true);
      if (t.e && t.e.status === 'locked') fail('EVALUATION_LOCKED');
      b.acc = acc().e;
      b.ev[id] = { status: 'submitted', version: o || t.e ? (o || t.e).version + 1 : 1, scores: Object.assign({}, scores), keys: (o ? o.keys : []).concat(key), note: (o || t.e || {}).note || '' };
      save(b);
      return { status: 'submitted', version: b.ev[id].version, duplicate: false };
    }
  };
})();

/* Mode live: bila lib/cx-config.js sudah berisi URL dan kunci Supabase, data contoh di atas diganti
   dengan pemanggilan fungsi cx_* di server. Bentuk hasilnya sama, jadi app.js tidak perlu tahu bedanya */
(function () {
  'use strict';
  if (!window.CXDB || !CXDB.live) return;
  var ses = null;
  try { ses = JSON.parse(localStorage.getItem('choosex-auth')); } catch (e) {}
  var user = ses && (ses.user || (ses.currentSession && ses.currentSession.user));
  /* Kode sesi dari QR ikut dibawa ke halaman masuk supaya tidak hilang */
  var kode = (/^CX-[A-Z0-9]{6}$/i.exec(new URLSearchParams(location.search).get('kode') || '') || [''])[0];
  var toLogin = function () { location.replace('../auth/?next=penilai' + (kode ? '&kode=' + kode : '')); };
  if (!user) { toLogin(); user = { id: 'guest', email: '', user_metadata: {} }; }
  var meta = user.user_metadata || {};

  async function call(fn, args) {
    try { return await CXDB.rpc(fn, args); }
    catch (e) { if (e.message === 'NOT_AUTHENTICATED' || /jwt/i.test(e.message)) toLogin(); throw e; }
  }

  /* Tautan foto hanya berlaku satu jam, jadi diminta lagi sebelum habis. Tanpa foto, inisial yang tampil */
  var urls = {};
  async function photos(list) {
    var now = Date.now(), need = Array.from(new Set(list.map(function (a) { return a.object.photo_path; }))).filter(function (p) { return p && !(urls[p] && now - urls[p].at < 45 * 6e4); });
    if (need.length) try {
      var sb = await CXDB.ready(), late = new Promise(function (ok) { setTimeout(ok, 4000, {}); });
      var r = await Promise.race([sb.storage.from('object-photos').createSignedUrls(need, 3600), late]);
      (r.data || []).forEach(function (x) { if (x.signedUrl) urls[x.path] = { u: x.signedUrl, at: now }; });
    } catch (e) {}
    list.forEach(function (a) { var x = urls[a.object.photo_path]; a.object.img = x ? x.u : ''; });
  }

  var path = '';
  window.CXPData = {
    live: true,
    demo: null,
    me: function () { return { id: user.id, name: meta.full_name || user.email, email: user.email || '', joined: [] }; },
    photo: async function () {
      var sb = await CXDB.ready(), r = await sb.from('profiles').select('photo_path').eq('id', user.id).maybeSingle();
      if (r.error) return null;
      path = r.data && r.data.photo_path || '';
      if (!path) return '';
      r = await sb.storage.from('profile-photos').createSignedUrl(path, 3600);
      return r.data ? r.data.signedUrl : '';
    },
    /* Berkas baru diunggah dulu, lalu profil diarahkan ke sana, baru berkas lama dihapus. Foto lama tetap tampil bila salah satunya gagal */
    setPhoto: async function (img) {
      var sb = await CXDB.ready(), B = sb.storage.from('profile-photos'), old = path, now = null, r;
      if (img) {
        now = user.id + '/' + Array.from(crypto.getRandomValues(new Uint8Array(12)), function (b) { return b.toString(16).padStart(2, '0'); }).join('') + '.jpg';
        r = await B.upload(now, CXFoto.blob(img), { contentType: 'image/jpeg' }); if (r.error) CXDB.fail(r.error);
      }
      r = await sb.from('profiles').update({ photo_path: now }).eq('id', user.id).select('id');
      if (r.error || !r.data.length) { if (now) B.remove([now]).catch(function () {}); if (r.error) CXDB.fail(r.error); throw new Error('other'); }
      path = now || ''; if (old) B.remove([old]).catch(function () {});
      return img;
    },
    details: async function () {
      try { var r = await CXDB.rpc('cx_my_details', {}); return { v: r.data || {}, at: r.stamp || {}, since: r.since }; }
      catch (e) { if (e.cause && e.cause.code === 'PGRST202') return null; throw e; }
    },
    saveDetail: function (k, v) { return call('cx_my_detail_save', { p_key: k, p_value: v }); },
    lookup: function (code) { return call('cx_lookup_code', { p_code: code }); },
    /* Undangan yang ditujukan ke email akun ini diterima tanpa harus membuka tautannya, misalnya saat penilai memindai QR */
    claim: async function () { try { return Number(await CXDB.rpc('cx_claim_invites', {})) || 0; } catch (e) { return 0; } },
    /* Sesi yang sudah diikuti tetapi belum punya tugas yang bisa dibuka: masih draf atau belum ada kandidatnya */
    waiting: async function (have) {
      try {
        var sb = await CXDB.ready(), r = await sb.from('session_members').select('sessions(id,title,status,evaluator_title)').eq('user_id', user.id).eq('role', 'evaluator');
        return (r.data || []).map(function (x) { return x.sessions; }).filter(function (s) { return s && /^(draft|scheduled|active|paused)$/.test(s.status) && have.indexOf(s.id) < 0; });
      } catch (e) { return []; }
    },
    /* Draf tanpa nilai dikirim server sebagai null, aplikasi mengharapkan objek kosong */
    assignments: async function () {
      var list = (await call('cx_my_assignments', {})) || [];
      list.forEach(function (a) { a.criteria = a.criteria || []; if (a.evaluation) a.evaluation.scores = a.evaluation.scores || {}; });
      /* Sesi yang perubahan nilainya hanya lewat admin tidak menawarkan tombol ubah. Bila gagal dibaca, server tetap yang memutuskan */
      var ids = Array.from(new Set(list.map(function (a) { return a.session_id; })));
      await Promise.all([photos(list), ids.length ? CXDB.ready().then(function (sb) { return sb.from('sessions').select('id,revision_policy').in('id', ids); }).then(function (r) {
        (r.data || []).forEach(function (s) { list.forEach(function (a) { if (a.session_id === s.id) a.can_revise = s.revision_policy === 'until_closed'; }); });
      }).catch(function () {}) : null]);
      return list;
    },
    saveDraft: function (id, scores) { return call('cx_save_draft', { p_assignment: id, p_scores: scores }); },
    submit: function (id, scores, key) { return call('cx_submit_evaluation', { p_assignment: id, p_scores: scores, p_idempotency_key: key }); },
    saveNote: function (id, note) { return call('cx_set_note', { p_assignment: id, p_note: note }); },
    setName: async function (n) {
      var sb = await CXDB.ready(), r = await sb.from('profiles').update({ full_name: n }).eq('id', user.id).select('id');
      if (r.error) CXDB.fail(r.error); if (!r.data.length) throw new Error('other');
      r = await sb.auth.updateUser({ data: { full_name: n } }); if (r.error) CXDB.fail(r.error);
      meta.full_name = n;
    }
  };

  /* Keluar dari dialog Akun = akhiri sesi Supabase juga */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('#dAcc a[href="../index.html"]');
    if (!a) return;
    e.preventDefault();
    CXDB.ready().then(function (sb) { return sb.auth.signOut(); }).catch(function () {}).then(function () { location.href = '../index.html'; });
  });
})();

/* Aplikasi dimulai setelah sumber datanya siap */
(function () {
  var go = function () { var s = document.createElement('script'); s.src = 'app.js'; document.body.appendChild(s); };
  if (!CXPData.ready) return go();
  CXPData.ready().then(go, function () { document.getElementById('view').textContent = 'Simulasi gagal dimuat, muat ulang halaman ini'; });
})();
