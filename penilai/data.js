/* chooseX: sumber data aplikasi penilai
   app.js hanya berbicara lewat window.CXPData, bentuk datanya sama dengan fungsi cx_* di database Supabase
     me()                                 profil penilai
     lookup(kode)                         cx_lookup_code         {session_id,title,member}
     assignments()                        cx_my_assignments      daftar tugas berikut kriteria dan nilai terakhir
     saveDraft(id, nilai)                 cx_save_draft          {status,saved_at}
     submit(id, nilai, kunci)             cx_submit_evaluation   {status,version,duplicate}
   Kegagalan dilempar sebagai Error dengan kode pendek, misalnya NETWORK, CODE_INVALID, SESSION_NOT_ACTIVE
   Isi berkas ini masih data contoh dan sama dengan data contoh di dasbor admin */
(function () {
  'use strict';
  var KEY = 'choosex-penilai-demo';
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var fail = function (code) { throw new Error(code); };
  var lang = function () { try { return localStorage.getItem('choosex-lang') === 'en' ? 'en' : 'id'; } catch (e) { return 'id'; } };

  var ACC = [
    { id: 'citra', name: 'Citra Wulandari', email: 'citraw@contoh.id', ss: [0, 1], joined: [] },
    { id: 'laras', name: 'Laras Ayuningtyas', email: 'larasa@contoh.id', ss: [3, 4], joined: ['s3', 's4'] }
  ];
  /* Tenggat contoh dihitung dari hari ini, sama dengan data contoh dasbor */
  var dueIn = function (n) { var d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA'); };
  var SES = [
    { t: 'Seleksi Vendor Logistik', s: 'active', due: dueIn(2) },
    { t: 'Rekrutmen Analis Data', s: 'active', due: dueIn(3) },
    { t: 'Promosi Supervisor Area', s: 'active', due: dueIn(6) },
    { t: 'Audit Layanan Cabang', s: 'active', due: dueIn(8) },
    { t: 'Kompetisi Inovasi Produk', s: 'finalized', due: dueIn(-4) }
  ];
  var OBJ = [
    ['PT Sinar Logistik', 'company', 0], ['Lintas Kargo Nusantara', 'company', 0],
    ['Raka Wijaya', 'person', 1], ['Maya Anindita', 'person', 1],
    ['Bagas Prasetyo', 'person', 2], ['Salsa Ramadhani', 'person', 2],
    ['Cabang Bandung Timur', 'project', 3], ['Cabang Surabaya Barat', 'project', 3],
    ['Tas Daur Ulang Nusa', 'product', 4], ['Aplikasi Antre Puskesmas', 'project', 4], ['Panel Surya Lipat', 'product', 4]
  ];
  var CRIT = {
    id: ['Kualitas layanan', 'Harga penawaran', 'Pengalaman', 'Legalitas', 'Keberlanjutan'],
    en: ['Service quality', 'Bid price', 'Experience', 'Legal compliance', 'Sustainability']
  };
  var W = [35, 25, 20, 12, 8];
  /* Nilai yang sudah pernah dikirim akun contoh */
  var SEED = {
    'laras-6': { status: 'submitted', v: [70, 78, 76, 78, 80] },
    'laras-8': { status: 'locked', v: [92, 90, 84, 85, 82] },
    'laras-9': { status: 'locked', v: [86, 84, 88, 82, 84] },
    'laras-10': { status: 'locked', v: [85, 83, 86, 87, 90] }
  };

  /* Kode sesi dihitung dengan rumus yang sama seperti di dasbor, jadi kode di dialog Kode & QR bisa langsung dipakai */
  var ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  function codeOf(title) {
    var h = 2166136261, out = 'CX-';
    for (var c of title) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    for (var i = 0; i < 6; i++) {
      h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
      out += ABC[Math.floor((((h ^= h >>> 16) >>> 0) / 4294967296) * ABC.length)];
    }
    return out;
  }

  /* Server contoh, disimpan di browser ini */
  function load() {
    try { var d = JSON.parse(localStorage.getItem(KEY)); if (d && d.ev) return d; } catch (e) {}
    var ev = {};
    Object.keys(SEED).forEach(function (k) {
      var sc = {}; SEED[k].v.forEach(function (v, i) { sc['c' + i] = v; });
      ev[k] = { status: SEED[k].status, version: 1, scores: sc, keys: [] };
    });
    return { acc: 'citra', ev: ev };
  }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  function acc() { var d = load(); return ACC.find(function (a) { return a.id === d.acc; }) || ACC[0]; }
  async function net(ms) { await wait(ms); if (navigator.onLine === false) fail('NETWORK'); }

  function owned(id) {
    var a = acc(), i = +id.split('-')[1];
    if (id.split('-')[0] !== a.id || !OBJ[i] || a.ss.indexOf(OBJ[i][2]) < 0) fail('FORBIDDEN');
    if (SES[OBJ[i][2]].s !== 'active') fail('SESSION_NOT_ACTIVE');
  }
  function check(scores, all) {
    Object.keys(scores).forEach(function (k) {
      var v = scores[k];
      if (!/^c[0-4]$/.test(k) || typeof v !== 'number' || !isFinite(v) || v < 0 || v > 100 || v % 1) fail('SCORE_OUT_OF_RANGE');
    });
    if (all && Object.keys(scores).length !== W.length) fail('SCORES_INCOMPLETE');
  }
  function title() {
    try {
      var t = JSON.parse(localStorage.getItem('choosex-demo-title'));
      return t === 'custom' ? JSON.parse(localStorage.getItem('choosex-demo-titleCustom')) || '' : t || '';
    } catch (e) { return ''; }
  }

  window.CXPData = {
    demo: {
      accounts: ACC.map(function (a) { return { id: a.id, name: a.name, email: a.email }; }),
      codes: function () { return acc().ss.map(function (i) { return { code: codeOf(SES[i].t), title: SES[i].t }; }); },
      use: function (id) { var d = load(); d.acc = id; save(d); },
      reset: function () { var id = load().acc; localStorage.removeItem(KEY); var d = load(); d.acc = id; save(d); }
    },
    me: function () { var a = acc(); return { id: a.id, name: a.name, email: a.email, joined: a.joined.slice() }; },
    lookup: async function (code) {
      await net(600);
      var i = SES.findIndex(function (s) { return codeOf(s.t) === code; });
      if (i < 0) fail('CODE_INVALID');
      return { session_id: 's' + i, title: SES[i].t, member: acc().ss.indexOf(i) >= 0 };
    },
    assignments: async function () {
      await net(500);
      var a = acc(), d = load(), names = CRIT[lang()], out = [];
      OBJ.forEach(function (o, i) {
        if (a.ss.indexOf(o[2]) < 0) return;
        var s = SES[o[2]], e = d.ev[a.id + '-' + i];
        out.push({
          assignment_id: a.id + '-' + i, session_id: 's' + o[2], session_title: s.t, session_status: s.s, session_due: s.due,
          evaluator_title: title(), conflict: false,
          object: { id: 'o' + i, name: o[0], kind: o[1], description: '', photo_path: null },
          evaluation: e ? { status: e.status, version: e.version, scores: Object.assign({}, e.scores) } : null,
          criteria: names.map(function (n, k) { return { id: 'c' + k, name: n, weight: W[k], min: 0, max: 100, step: 1 }; })
        });
      });
      return out;
    },
    saveDraft: async function (id, scores) {
      await net(450);
      owned(id); check(scores, false);
      var d = load(), e = d.ev[id];
      if (e && e.status !== 'draft') fail('EVALUATION_ALREADY_SUBMITTED');
      d.ev[id] = { status: 'draft', version: 1, scores: Object.assign({}, scores), keys: [] };
      save(d);
      return { status: 'draft', saved_at: new Date().toISOString() };
    },
    submit: async function (id, scores, key) {
      await net(800);
      var d = load(), e = d.ev[id];
      if (e && e.keys.indexOf(key) >= 0) return { status: e.status, version: e.version, duplicate: true };
      owned(id); check(scores, true);
      if (e && e.status === 'locked') fail('EVALUATION_LOCKED');
      d.ev[id] = {
        status: 'submitted', version: e && e.status === 'submitted' ? e.version + 1 : 1,
        scores: Object.assign({}, scores), keys: (e ? e.keys : []).concat(key)
      };
      save(d);
      return { status: 'submitted', version: d.ev[id].version, duplicate: false };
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

  window.CXPData = {
    live: true,
    demo: null,
    me: function () { return { id: user.id, name: meta.full_name || user.email, email: user.email || '', joined: [] }; },
    lookup: function (code) { return call('cx_lookup_code', { p_code: code }); },
    /* Draf tanpa nilai dikirim server sebagai null, aplikasi mengharapkan objek kosong */
    assignments: async function () {
      var list = (await call('cx_my_assignments', {})) || [];
      list.forEach(function (a) { a.criteria = a.criteria || []; if (a.evaluation) a.evaluation.scores = a.evaluation.scores || {}; });
      return list;
    },
    saveDraft: function (id, scores) { return call('cx_save_draft', { p_assignment: id, p_scores: scores }); },
    submit: function (id, scores, key) { return call('cx_submit_evaluation', { p_assignment: id, p_scores: scores, p_idempotency_key: key }); }
  };

  /* Keluar dari dialog Akun = akhiri sesi Supabase juga */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('#dAcc a[href="../index.html"]');
    if (!a) return;
    e.preventDefault();
    CXDB.ready().then(function (sb) { return sb.auth.signOut(); }).catch(function () {}).then(function () { location.href = '../index.html'; });
  });
})();
