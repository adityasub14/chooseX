/* chooseX: alur kelengkapan data, dipakai peserta (foto/), panelis (penilai/), dan dibaca dasbor
   kind c = peserta, e = panelis. Data berbentuk {v:{asal:'...'}, at:{asal:'waktu', foto:'waktu'}}
   Aturan isi yang sama juga diperiksa server, lihat cx_detail_clean di database */
(function () {
'use strict';
var KEY = (window.CXDB ? CXDB.ns : 'choosex-demo-') + 'lengkap';
var FIELDS = { c: ['foto', 'asal', 'kontak', 'profil'], e: ['foto', 'keahlian', 'instansi', 'kontak'] };
var MAX = { asal: 120, keahlian: 120, instansi: 120, kontak: 20, profil: 500 };
var T = {
id: {
  reg: 'Terdaftar', foto: 'Foto', asal: 'Asal', kontak: 'Kontak', profil: 'Profil', keahlian: 'Keahlian', instansi: 'Instansi',
  lb: { asal: 'Asal sekolah, kampus, atau instansi', kontak: 'Nomor WhatsApp', profil: 'Profil singkat', keahlian: 'Keahlian atau jabatan', instansi: 'Nama instansi' },
  head: { foto: 'Foto belum ada', asal: 'Asal belum diisi', kontak: 'Kontak belum diisi', profil: 'Profil belum diisi', keahlian: 'Keahlian belum diisi', instansi: 'Instansi belum diisi' },
  full: 'Data lengkap', of: function (a, b) { return a + ' dari ' + b; }, filled: 'data terisi', upd: 'Pembaruan', data: 'Data kamu', left: function (n) { return n ? n + ' belum diisi' : 'Semua terisi'; },
  none: 'Belum diisi', noFoto: 'Belum ada foto', hasFoto: 'Sudah terkirim', fill: 'Isi', edit: 'Ubah', save: 'Simpan', busy: 'Menyimpan', close: 'Tutup', pick: 'Pilih foto', other: 'Ganti foto', del: 'Hapus foto',
  next: function (n) { return n === 'Foto' ? 'Unggah foto' : 'Isi ' + n.toLowerCase(); }, evFoto: 'Foto terkirim', ev: function (n) { return n + ' disimpan'; }, steps: 'Tahap kelengkapan data', done: 'sudah', wait: 'belum', now: 'berikutnya',
  see: { c: 'Dilihat penyelenggara, penilai, dan penonton hasil', e: 'Dilihat penyelenggara' }, priv: { c: 'Selain foto, datamu hanya dilihat penyelenggara', e: 'Datamu hanya dilihat penyelenggara' }, privL: 'Kebijakan privasi',
  ok: 'Tersimpan', gone: 'Dihapus',
  err: { PHONE: 'Isi nomor WhatsApp dengan 8 sampai 15 angka', SHORT: 'Isi minimal 2 karakter', TYPE: 'Gunakan foto JPG, PNG, atau WebP', SIZE: 'Ukuran foto maksimal 12 MB', READ: 'Foto tidak bisa dibaca, coba foto lain', FULL: 'Ruang simpan browser penuh', LINK_INVALID: 'Tautan ini sudah tidak berlaku, minta yang baru ke penyelenggara', LINK_LIMIT: 'Data sudah terlalu sering diganti lewat tautan ini', other: 'Belum tersimpan, periksa koneksi lalu coba lagi' }
},
en: {
  reg: 'Registered', foto: 'Photo', asal: 'Origin', kontak: 'Contact', profil: 'Profile', keahlian: 'Expertise', instansi: 'Institution',
  lb: { asal: 'School, campus, or institution', kontak: 'WhatsApp number', profil: 'Short profile', keahlian: 'Expertise or position', instansi: 'Institution name' },
  head: { foto: 'No photo yet', asal: 'Origin is missing', kontak: 'Contact is missing', profil: 'Profile is missing', keahlian: 'Expertise is missing', instansi: 'Institution is missing' },
  full: 'Everything is complete', of: function (a, b) { return a + ' of ' + b; }, filled: 'details filled', upd: 'Updates', data: 'Your details', left: function (n) { return n ? n + ' missing' : 'All filled'; },
  none: 'Not filled yet', noFoto: 'No photo yet', hasFoto: 'Sent', fill: 'Add', edit: 'Edit', save: 'Save', busy: 'Saving', close: 'Close', pick: 'Choose photo', other: 'Change photo', del: 'Remove photo',
  next: function (n) { return n === 'Photo' ? 'Upload photo' : 'Add ' + n.toLowerCase(); }, evFoto: 'Photo sent', ev: function (n) { return n + ' saved'; }, steps: 'Progress of your details', done: 'done', wait: 'missing', now: 'next',
  see: { c: 'Seen by organisers, evaluators, and result viewers', e: 'Seen by the organiser' }, priv: { c: 'Apart from the photo, only the organiser sees your details', e: 'Only the organiser sees your details' }, privL: 'Privacy policy',
  ok: 'Saved', gone: 'Removed',
  err: { PHONE: 'Enter a WhatsApp number with 8 to 15 digits', SHORT: 'Enter at least 2 characters', TYPE: 'Use a JPG, PNG, or WebP photo', SIZE: 'The photo must be 12 MB or smaller', READ: 'This photo could not be read, try another one', FULL: 'Browser storage is full', LINK_INVALID: 'This link no longer works, ask the organiser for a new one', LINK_LIMIT: 'The details were changed too many times with this link', other: 'Not saved yet, check your connection and try again' }
}};
var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
var langNow = function () { try { return localStorage.getItem('choosex-lang') === 'en' ? 'en' : 'id'; } catch (e) { return 'id'; } };
var err = function (l, e) { return T[l].err[e && e.message] || T[l].err.other; };

/* Isi kosong berarti dihapus. Nomor disimpan sebagai angka saja supaya bisa langsung dipakai untuk WhatsApp */
function clean(k, v) {
  v = String(v).trim();
  if (k !== 'profil') v = v.replace(/\s+/g, ' ');
  if (!v) return '';
  if (k === 'kontak') { var p = v.replace(/[\s().-]/g, ''); if (!/^\+?\d{8,15}$/.test(p)) throw new Error('PHONE'); return p; }
  if (v.length < 2) throw new Error('SHORT');
  return v.slice(0, MAX[k]);
}
var wa = function (p) { return 'https://wa.me/' + p.replace(/^\+/, '').replace(/^0/, '62'); };
var count = function (kind, v, img) { return FIELDS[kind].filter(function (f) { return f === 'foto' ? !!img : !!(v && v[f]); }).length; };

/* ---------- Simulasi ---------- */
function all() { var o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} return o && o.c && o.e ? o : { c: {}, e: {} }; }
function demo(kind, id) {
  var o = all(), r = o[kind][id] || (o[kind][id] = { v: {}, at: {} }), f = window.CXFoto && CXFoto.all()[kind][id];
  /* Waktu terdaftar di simulasi adalah saat halamannya pertama kali dibuka */
  if (!r.since) { r.since = new Date().toISOString(); try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  r.at = Object.assign({}, r.at); if (f && f.img) r.at.foto = new Date(f.at).toISOString();
  return r;
}
function demoPut(kind, id, k, v) {
  v = clean(k, v); var o = all(), r = o[kind][id] || (o[kind][id] = { v: {}, at: {} });
  if (v) { r.v[k] = v; r.at[k] = new Date().toISOString(); } else { delete r.v[k]; delete r.at[k]; }
  try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { throw new Error('FULL'); }
}

/* ---------- Kartu alur ----------
   o: kind, name, place, img, hasFoto, since, d:{v,at}, only (server lama hanya mendukung foto)
   act: save(kunci, isi), photo(gambar) */
function create(host, act, opt) {
  opt = opt || {};
  var o = null, open = null, busy = false, msg = null, prev = '', draft = null;
  var fields = function () { return o.only ? ['foto'] : FIELDS[o.kind]; };
  var has = function (f) { return f === 'foto' ? !!(o.img || o.hasFoto) : !!o.d.v[f]; };
  var first = function () { return fields().find(function (f) { return !has(f); }) || null; };
  function when(iso, l) {
    var d = new Date(iso), p = function (n) { return String(n).padStart(2, '0'); };
    if (d.toDateString() === new Date().toDateString()) return p(d.getHours()) + ':' + p(d.getMinutes());
    return new Intl.DateTimeFormat(l === 'en' ? 'en-GB' : 'id-ID', { day: 'numeric', month: 'short' }).format(d).replace(/\./g, '');
  }
  function track(t, fs, cur) {
    var st = ['reg'].concat(fs), n = st.length - 1, at = cur ? st.indexOf(cur) : n;
    return '<ol class="lk-tr" aria-label="' + t.steps + '" style="--p:' + at / n + '">' + st.map(function (f, i) {
      var ok = f === 'reg' || has(f), c = i === at;
      return '<li class="' + (ok ? 'ok' : '') + (c ? ' cur' : '') + '"' + (c && cur ? ' aria-current="step"' : '') + ' style="--x:' + i / n + '"><span>' + t[f] + '</span><i class="lk-sr">' + (c && cur ? t.now : ok ? t.done : t.wait) + '</i></li>';
    }).join('') + '</ol>';
  }
  function updates(t, l) {
    var ev = fields().filter(function (f) { return has(f) && o.d.at[f]; }).map(function (f) { return { at: o.d.at[f], n: f === 'foto' ? t.evFoto : t.ev(t[f]), p: f === 'foto' ? t.see[o.kind] : o.d.v[f] }; });
    ev.sort(function (a, b) { return new Date(b.at) - new Date(a.at); });
    ev.push({ at: o.since, n: t.reg, p: o.place });
    return '<section><h2>' + t.upd + '</h2><ul class="lk-up">' + ev.map(function (e) {
      return '<li><time>' + (e.at ? when(e.at, l) : '') + '</time><div><b>' + esc(e.n) + '</b>' + (e.p ? '<p>' + esc(e.p) + '</p>' : '') + '</div></li>'; }).join('') + '</ul></section>';
  }
  function form(t, f) {
    var e = '<p class="lk-err" id="lkE" role="alert">' + (msg && msg.bad ? esc(msg.t) : '') + '</p>', dis = busy ? ' disabled' : '';
    if (f === 'foto') return '<div class="lk-form">' + (prev || o.img ? '<img class="lk-prev" src="' + esc(prev || o.img) + '" alt="' + esc(o.name) + '">' : '') + e +
      '<div class="lk-act">' + (has(f) ? '<button type="button" class="lk-btn gh" data-k="del"' + dis + '>' + t.del + '</button>' : '') +
      '<label class="lk-btn"><span>' + (busy ? t.busy : has(f) ? t.other : t.pick) + '</span><input type="file" accept="image/jpeg,image/png,image/webp"' + dis + '></label></div></div>';
    var v = esc(draft != null ? draft : o.d.v[f] || ''), a = ' id="lkI" maxlength="' + MAX[f] + '" aria-describedby="lkE"';
    return '<form class="lk-form" novalidate><label for="lkI">' + t.lb[f] + '</label>' +
      (f === 'profil' ? '<textarea rows="4"' + a + '>' + v + '</textarea>' : '<input' + a + (f === 'kontak' ? ' type="tel" inputmode="tel" autocomplete="tel"' : f === 'keahlian' ? ' autocomplete="organization-title"' : ' autocomplete="organization"') + ' value="' + v + '">') + e +
      '<div class="lk-act"><button class="lk-btn"' + dis + '>' + (busy ? t.busy : t.save) + '</button></div></form>';
  }
  function draw() {
    if (!o) return;
    var l = opt.lang ? opt.lang() : langNow(), t = T[l], fs = fields(), cur = first(), n = fs.filter(has).length;
    var box = host.querySelector('#lkI'); if (box && open && draft == null && !busy) draft = box.value;
    host.innerHTML = '<article class="lk"><header class="lk-hd"><div><h1 tabindex="-1">' + (cur ? t.head[cur] : t.full) + '</h1><p>' + esc(o.name) + '</p></div><div class="r"><b>' + t.of(n, fs.length) + '</b><p>' + t.filled + '</p></div>' + track(t, fs, cur) + '</header>' +
      '<div class="lk-bd">' + updates(t, l) +
      '<section><div class="lk-sh"><h2>' + t.data + '</h2><span>' + t.left(fs.length - n) + '</span></div><ul class="lk-ls">' + fs.map(function (f) {
        var ok = has(f), on = open === f, sub = f === 'foto' ? t[ok ? 'hasFoto' : 'noFoto'] : ok ? o.d.v[f] : t.none;
        return '<li class="' + (on ? 'on' : '') + '"><button type="button" class="lk-it" data-f="' + f + '" aria-expanded="' + on + '"><span class="lk-th' + (ok ? ' ok' : '') + '" aria-hidden="true">' + (f === 'foto' && o.img ? '<img src="' + esc(o.img) + '" alt="">' : t[f][0]) + '</span><span class="lk-tx"><b>' + t[f] + '</b><small>' + esc(sub) + '</small></span><em>' + (on ? t.close : ok ? t.edit : t.fill) + '</em></button>' + (on ? form(t, f) : '') + '</li>';
      }).join('') + '</ul></section>' +
      '<p class="lk-pv">' + (o.only ? t.see[o.kind] : t.priv[o.kind]) + ', <a href="../privasi/index.html">' + t.privL.toLowerCase() + '</a></p></div>' +
      '<footer class="lk-ft"' + (msg && !msg.bad || cur && !open ? '' : ' hidden') + '><p role="status">' + (msg && !msg.bad ? esc(msg.t) : '') + '</p>' + (cur && !open ? '<button type="button" class="lk-btn" data-k="next">' + t.next(t[cur]) + '</button>' : '') + '</footer></article>';
  }
  function show(f, focus) {
    open = f; msg = focus === 'keep' ? msg : null; prev = ''; draft = null; draw();
    var n = f && (host.querySelector('#lkI') || host.querySelector('.lk-form input')) || host.querySelector('[data-k=next]') || host.querySelector('h1');
    if (n) { n.focus({ preventScroll: true }); if (f) n.closest('li').scrollIntoView({ block: 'nearest' }); }
  }
  async function run(f, fn, ok) {
    if (busy) return; var was = has(f), l = opt.lang ? opt.lang() : langNow(), who = o;
    busy = true; msg = null; draw();
    try { await fn(); } catch (e) { busy = false; prev = ''; if (o !== who) return; msg = { bad: true, t: err(l, e) }; draw(); var i = host.querySelector('#lkI'); if (i) { i.setAttribute('aria-invalid', 'true'); i.focus(); } return; }
    busy = false; if (o !== who) return; msg = { t: T[l][ok] };
    if (opt.changed) opt.changed(o);
    /* Isian yang baru pertama kali diisi langsung diteruskan ke isian kosong berikutnya */
    show(!was && has(f) ? first() : null, 'keep');
  }
  var stamp = function (f, on) { if (on) o.d.at[f] = new Date().toISOString(); else delete o.d.at[f]; };
  host.addEventListener('click', function (e) {
    var it = e.target.closest('[data-f]'), k = e.target.closest('[data-k]'); if (busy) return;
    if (it) { var f = it.dataset.f; if (open === f) { show(null); var b = host.querySelector('[data-f="' + f + '"]'); if (b) b.focus({ preventScroll: true }); } else show(f); }
    else if (k && k.dataset.k === 'next') show(first());
    else if (k && k.dataset.k === 'del') run('foto', async function () { await act.photo(''); o.img = ''; o.hasFoto = false; stamp('foto', false); }, 'gone');
  });
  host.addEventListener('submit', function (e) {
    if (!e.target.matches('.lk-form')) return; e.preventDefault();
    var f = open; draft = host.querySelector('#lkI').value; var raw = draft;
    run(f, async function () { var v = clean(f, raw); await act.save(f, v); if (v) o.d.v[f] = v; else delete o.d.v[f]; stamp(f, v); }, raw.trim() ? 'ok' : 'gone');
  });
  host.addEventListener('change', async function (e) {
    if (e.target.type !== 'file' || !e.target.closest('.lk-form') || busy) return;
    var file = e.target.files[0], l = opt.lang ? opt.lang() : langNow(), img;
    try { img = await CXFoto.read(file, window.CXDB && CXDB.live ? 640 : 360); } catch (x) { if (x.message !== 'NONE') { msg = { bad: true, t: err(l, x) }; draw(); } return; }
    prev = img;
    run('foto', async function () { await act.photo(img); o.img = img; o.hasFoto = true; stamp('foto', true); }, 'ok');
  });
  return {
    set: function (x) { o = x; open = null; msg = null; draft = null; prev = ''; busy = false; draw(); },
    draw: draw, get: function () { return o; }, editing: function () { return !!open || busy; }
  };
}
window.CXLengkap = { KEY: KEY, FIELDS: FIELDS, T: T, clean: clean, count: count, wa: wa, all: all, demo: demo, demoPut: demoPut, create: create };
})();
