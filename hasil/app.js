/* chooseX: halaman hasil untuk penonton dan presenter
   Live: sesi dan izin ditentukan server lewat cx_results, halaman ini hanya menampilkan. Diperbarui lewat realtime tabel sessions
   Demo: membaca salinan yang ditulis dasbor simulasi (kunci hasil) */
(function () {
  'use strict';
  /* Tautan publik: hasil/#p=TOKEN dibuka tanpa masuk. Server hanya menjawab bila sesinya final dan tautannya masih aktif */
  var PUB = (/^#p=(.+)$/.exec(location.hash) || [])[1] || '';
  var LIVE = CXDB.live, view = document.getElementById('view'), out = document.getElementById('out'), foot = document.getElementById('foot'), del = document.getElementById('del');
  var T = {
    id: { t: 'Hasil', gab: 'Hasil Gabungan', load: 'Memuat hasil', prov: 'Sementara', fin: 'Final', prog: function (a, b) { return a + ' dari ' + b + ' penilaian masuk'; }, upd: 'Diperbarui', full: 'Layar penuh', out: 'Keluar', ses: 'Sesi',
      wait: 'Belum dinilai', by: function (a, b) { return a + ' dari ' + b + ' penilai'; }, shared: 'Peringkat bersama', tieD: 'Seri, urutan diputuskan penyelenggara', tieC: 'Seri, dipisah kriteria berbobot tertinggi',
      no: 'Belum ada sesi untuk akun ini', noP: 'Minta penyelenggara mengundang email kamu', lock: 'Hasil belum dibuka', lockP: 'Penyelenggara membukanya setelah sesi selesai', none: 'Belum ada kandidat di sesi ini', fail: 'Hasil gagal dimuat', again: 'Coba lagi', toEv: 'Buka aplikasi penilai', del: 'Hapus akun', pLock: 'Hasil sedang ditinjau', pLockP: 'Penyelenggara membuka lagi hasil ini untuk diperiksa', pNo: 'Tautan ini tidak berlaku', pNoP: 'Minta tautan baru ke penyelenggara' },
    en: { t: 'Results', gab: 'Combined Results', load: 'Loading results', prov: 'Provisional', fin: 'Final', prog: function (a, b) { return a + ' of ' + b + ' evaluations received'; }, upd: 'Updated', full: 'Full screen', out: 'Log out', ses: 'Session',
      wait: 'Not scored yet', by: function (a, b) { return a + ' of ' + b + ' evaluators'; }, shared: 'Shared rank', tieD: 'Tied, order decided by the organiser', tieC: 'Tied, separated by the highest-weight criterion',
      no: 'No sessions for this account yet', noP: 'Ask the organiser to invite your email', lock: 'Results are not open yet', lockP: 'The organiser opens them once the session is done', none: 'No candidates in this session yet', fail: 'Results could not be loaded', again: 'Try again', toEv: 'Open the evaluator app', del: 'Delete account', pLock: 'Results are under review', pLockP: 'The organiser reopened these results to check them', pNo: 'This link is not valid', pNoP: 'Ask the organiser for a new link' }
  };
  var lang = 'id'; try { if (localStorage.getItem('choosex-lang') === 'en') lang = 'en'; } catch (e) {}
  var S = { st: 'load', list: [], cur: null, r: null, open: {}, ev: false }, sb = null, photos = {}, phAt = Date.now();
  var t = function (k) { return T[lang][k]; };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var num = function (v, d) { return Number(v).toFixed(d).replace('.', ','); };
  var ini = function (n) { return n.split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); };
  var hue = function (n) { var h = 0; for (var i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) >>> 0; return 'hsl(' + (205 + h % 70) + ' 55% 42%)'; };

  /* ---------- Data ---------- */
  async function rows(p) { var r = await p; if (r.error) CXDB.fail(r.error); return r.data || []; }
  var live = {
    async list() {
      sb = await CXDB.ready();
      var ses = await CXDB.session(); if (!ses) { location.replace('../auth/?next=hasil'); return null; }
      var r = await Promise.all([rows(sb.from('sessions').select('id,title,status,org_id').in('status', ['active', 'paused', 'closed', 'finalized', 'archived']).order('created_at', { ascending: false })),
        rows(sb.from('organizations').select('id,name,settings')), rows(sb.from('session_members').select('role').eq('user_id', ses.user.id).eq('role', 'evaluator').limit(1))]);
      S.ev = r[2].length > 0;
      return r[0].map(function (s) { var o = r[1].find(function (x) { return x.id === s.org_id; }) || {}, d = (o.settings || {}).decimals; return { id: s.id, title: s.title, org: o.name || '', dec: d == null ? 2 : d }; });
    },
    async result(s) {
      var r;
      try { r = await CXDB.rpc('cx_results', { p_session: s.id }); } catch (e) { if (e.message === 'FORBIDDEN') return { lock: true }; throw e; }
      var x = await Promise.all([rows(sb.from('criteria').select('id,name,weight').eq('session_id', s.id).order('sort_order')), rows(sb.from('evaluation_objects').select('id,photo_path').eq('session_id', s.id))]);
      if (Date.now() - phAt > 45 * 6e4) { photos = {}; phAt = Date.now(); }
      var ph = {}; x[1].forEach(function (o) { ph[o.id] = o.photo_path; });
      var need = x[1].map(function (o) { return o.photo_path; }).filter(function (p) { return p && !photos[p]; });
      if (need.length) { var u = await sb.storage.from('object-photos').createSignedUrls(need, 3600).catch(function () { return {}; }); (u.data || []).forEach(function (z) { if (z.signedUrl) photos[z.path] = z.signedUrl; }); }
      return { fin: r.session.status === 'finalized' || r.session.status === 'archived', at: r.updated_at, crit: x[0].map(function (c) { return { id: c.id, n: c.name, w: Number(c.weight) }; }),
        items: (r.items || []).map(function (i) { return { id: i.object_id, n: i.name, score: i.score, rank: i.rank, dec: !!i.tie_resolved, done: i.done, tot: i.assigned, img: photos[ph[i.object_id]] || '', cr: x[0].map(function (c) { return i.criteria[c.id]; }) }; }) };
    }
  };
  var read = function () { try { return JSON.parse(localStorage.getItem(CXDB.ns + 'hasil')); } catch (e) { return null; } };
  var demo = {
    /* Dasbor simulasi yang belum pernah dibuka dimuat sekali di belakang layar supaya datanya selalu satu sumber */
    async list() {
      var d = read();
      if (!d) { var f = document.createElement('iframe'); f.hidden = true; f.src = '../admin-dashboard/index.html?' + CXDB.q; document.body.appendChild(f);
        for (var i = 0; i < 60 && !(d = read()); i++) await new Promise(function (r) { setTimeout(r, 200); });
        f.remove(); if (!d) throw new Error('NETWORK'); }
      return d.sessions.filter(function (s) { return s.status !== 'draft'; }).map(function (s) { return { id: s.title, title: s.title, org: d.org, dec: d.dec }; });
    },
    async result(s, all) {
      var d = read(), x = d && (s.gab ? d.gab : d.sessions.find(function (o) { return o.title === s.id; })); if (!x) return { lock: true };
      var im = {}; try { JSON.parse(JSON.parse(localStorage.getItem(CXDB.ns + 'data')).d).cands.forEach(function (c) { if (s.gab ? c.img : c.s === s.id) im[c.n] = c.img; }); } catch (e) {}
      var fin = x.status === 'final'; if (!all && (x.vis === 'priv' || x.vis === 'final' && !fin)) return { lock: true };
      return { fin: fin, at: d.at, crit: x.crit.map(function (c) { return { id: c.id, n: c.name[lang] || c.name.id, w: c.w }; }),
        items: x.items.map(function (i) { return { id: i.name, n: i.name, score: i.score, rank: i.rank, dec: !!i.dec, done: i.done, tot: i.assigned, cr: i.cr || [], img: im[i.name] || '' }; }) };
    }
  };
  var pub = { data: null,
    async list() {
      if (!LIVE) { await demo.list(); if (PUB === '*') { var g = read().gab; return g ? [{ id: '*', gab: 1, org: read().org, dec: read().dec }] : []; }
        var x = read().sessions.find(function (o) { return o.title === decodeURIComponent(PUB) && o.pub; }); return x ? [{ id: x.title, title: x.title, org: read().org, dec: read().dec }] : []; }
      var d = await CXDB.rpc('cx_public_results', { p_token: PUB });
      /* Token hasil gabungan disimpan terpisah, database lama belum mengenalnya */
      if (!d) d = await CXDB.rpc('cx_combined_view', { p_token: PUB }).catch(function (e) { if (e.cause && e.cause.code === 'PGRST202') return null; throw e; });
      pub.data = d;
      return d ? [{ id: 'p', gab: d.combined, title: d.title || '', org: d.org || '', dec: d.decimals == null ? 2 : d.decimals }] : [];
    },
    async result(s) {
      if (!LIVE) { var y = s.gab ? read().gab : read().sessions.find(function (o) { return o.title === s.id; }); return y && y.status === 'final' ? demo.result(s, true) : { lock: true }; }
      var d = pub.data; if (!d.open) return { lock: true };
      return { fin: true, at: d.updated_at, crit: d.criteria.map(function (c) { return { id: c.id, n: c.name, w: Number(c.weight) }; }),
        items: d.items.map(function (i, k) { return { id: String(k), n: i.name, score: i.score, rank: i.rank, dec: !!i.tie_resolved, done: i.done, tot: i.assigned, img: '', cr: d.criteria.map(function (c) { return (i.criteria || {})[c.id]; }) }; }) };
    } };
  var src = PUB ? pub : LIVE ? live : demo;

  /* ---------- Tampilan ---------- */
  function item(i, r, dec) {
    var same = r.items.filter(function (x) { return x.rank != null && x.rank === i.rank; }).length > 1, has = i.score != null;
    /* Skor sama dengan peringkat berbeda dijelaskan, supaya penonton tidak mengira hitungannya salah */
    var tie = has && !same && r.items.some(function (x) { return x !== i && x.score != null && Number(x.score).toFixed(2) === Number(i.score).toFixed(2); });
    var row = '<span class="n">' + (has ? i.rank : '') + '</span><span class="pp" style="background:' + hue(i.n) + '">' + (i.img ? '<img src="' + esc(i.img) + '" alt="">' : esc(ini(i.n))) + '</span>' +
      '<span class="who"><b>' + esc(i.n) + '</b><small>' + (same ? t('shared') + ', ' : tie ? t(i.dec ? 'tieD' : 'tieC') + ', ' : '') + t('by')(i.done, i.tot) + '</small>' + (has ? '<span class="bar" aria-hidden="true"><i style="width:' + Math.max(0, Math.min(100, i.score)) + '%"></i></span>' : '') + '</span>' +
      (has ? '<span class="s">' + num(i.score, dec) + '</span>' : '<span class="s no">' + t('wait') + '</span>');
    return '<li' + (i.rank === 1 ? ' class="lead"' : '') + '>' + (has && r.crit.length ? '<details data-id="' + esc(i.id) + '"' + (S.open[i.id] ? ' open' : '') + '><summary class="row">' + row + '</summary><dl>' +
      r.crit.map(function (c, k) { var v = Number(i.cr[k]) || 0; return '<dt>' + esc(c.n) + ' ' + String(c.w).replace('.', ',') + '%</dt><dd class="bar"><i style="width:' + Math.max(0, Math.min(100, v)) + '%"></i></dd><dd>' + num(v, v % 1 ? 1 : 0) + '</dd>'; }).join('') + '</dl></details>' : '<div class="row">' + row + '</div>') + '</li>';
  }
  var empty = function (a, b, btn) { return '<div class="empty"><b>' + t(a) + '</b>' + (b ? '<p>' + t(b) + '</p>' : '') + (btn || '') + '</div>'; };
  function draw() {
    document.documentElement.lang = lang; document.title = 'chooseX - ' + t('t');
    document.querySelectorAll('[data-l]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.l === lang)); });
    out.textContent = t('out'); out.hidden = !LIVE || !!PUB; foot.hidden = out.hidden; del.textContent = t('del');
    if (S.st === 'load') { view.innerHTML = empty('load'); return; }
    if (S.st === 'fail') { view.innerHTML = empty('fail', '', '<button type="button" class="btn" data-again>' + t('again') + '</button>'); return; }
    if (!S.cur && PUB) { view.innerHTML = empty('pNo', 'pNoP'); return; }
    if (!S.cur) { view.innerHTML = empty('no', S.ev ? '' : 'noP', S.ev ? '<a class="btn" href="../penilai/">' + t('toEv') + '</a>' : ''); return; }
    var r = S.r, s = S.cur, f = document.activeElement && document.activeElement.id === 'pick', h = '';
    if (S.list.length > 1) h += '<select id="pick" aria-label="' + t('ses') + '">' + S.list.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x === s ? ' selected' : '') + '>' + esc(x.title) + '</option>'; }).join('') + '</select>';
    h += '<div class="head"><div><small>' + esc(s.org) + '</small><h1>' + esc(s.gab ? t('gab') : s.title) + '</h1></div>' + (r && !r.lock && document.fullscreenEnabled ? '<button type="button" class="ghost" data-full>' + t('full') + '</button>' : '') + '</div>';
    if (!r) h += '<div class="meta">' + t('load') + '</div>';
    else if (r.lock) h += '<div class="meta"></div>' + empty(PUB ? 'pLock' : 'lock', PUB ? 'pLockP' : 'lockP');
    else {
      var a = 0, b = 0; r.items.forEach(function (i) { a += i.done; b += i.tot; });
      h += '<div class="meta"><span class="tag' + (r.fin ? ' fin' : '') + '">' + t(r.fin ? 'fin' : 'prov') + '</span><span>' + t('prog')(a, b) + '</span><span class="pbar" aria-hidden="true"><i style="width:' + (b ? a / b * 100 : 0) + '%"></i></span>' +
        (r.at ? '<span>' + t('upd') + ' ' + new Date(r.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + '</span>' : '') + '</div>' +
        (r.items.length ? '<ol>' + r.items.map(function (i) { return item(i, r, s.dec); }).join('') + '</ol>' : empty('none'));
    }
    view.innerHTML = h; if (f) document.getElementById('pick').focus();
  }

  /* ---------- Alur ---------- */
  var no = 0;
  async function show() {
    var s = S.cur, n = ++no; if (!s) return draw();
    try { var r = await src.result(s); if (n !== no) return; S.r = r; S.st = 'ok'; } catch (e) { if (n !== no) return; if (!S.r) S.st = 'fail'; }
    draw();
  }
  async function start() {
    try {
      var l = await src.list(); if (!l) return;
      var want = S.cur ? S.cur.id : decodeURIComponent(location.hash.slice(1));
      S.list = l; S.cur = l.find(function (x) { return x.id === want; }) || l[0] || null; S.st = 'ok';
    } catch (e) { if (!S.r) { S.st = 'fail'; } draw(); return; }
    draw(); await show();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.l) { lang = b.dataset.l; try { localStorage.setItem('choosex-lang', lang); } catch (x) {} LIVE ? draw() : show(); }
    else if ('again' in b.dataset) { S.st = 'load'; draw(); start(); }
    else if ('full' in b.dataset) document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    else if (b === del) CXHapus.open(lang);
    else if (b === out) (sb ? sb.auth.signOut() : Promise.resolve()).finally(function () { location.href = '../index.html'; });
  });
  view.addEventListener('change', function (e) {
    if (e.target.id !== 'pick') return;
    S.cur = S.list.find(function (x) { return x.id === e.target.value; }); S.r = null; S.open = {}; history.replaceState(null, '', location.search + '#' + encodeURIComponent(S.cur.id)); draw(); show();
  });
  view.addEventListener('toggle', function (e) { if (e.target.dataset && e.target.dataset.id) S.open[e.target.dataset.id] = e.target.open; }, true);
  addEventListener('storage', function (e) { if (!LIVE && e.key === CXDB.ns + 'hasil' && S.st === 'ok') start(); });
  draw();
  start().then(function () {
    addEventListener('hashchange', function () { if (PUB || /^#p=/.test(location.hash)) location.reload(); });
    if (PUB) document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });
    if (!LIVE || !sb) return;
    var rt = false, tm = 0, soon = function () { clearTimeout(tm); tm = setTimeout(start, 400); };
    sb.channel('cx-hasil').on('postgres_changes', { event: '*', schema: 'public', table: 'sessions' }, soon).subscribe(function (st) { rt = st === 'SUBSCRIBED'; });
    setInterval(function () { if (!rt && !document.hidden) soon(); }, 2e4);
    addEventListener('online', soon); document.addEventListener('visibilitychange', function () { if (!document.hidden) soon(); });
  });
})();
