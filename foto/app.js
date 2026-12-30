/* chooseX: peserta melengkapi datanya sendiri tanpa akun
   Token ada di belakang tanda pagar, jadi tidak ikut terkirim ke server halaman atau tercatat di log
   Server hanya mengizinkan token ini membaca dan mengubah data satu peserta, lihat cx_photo_* dan cx_data_* di database */
(function () {
'use strict';
var view = document.getElementById('view'), key = decodeURIComponent(location.hash.slice(1));
var T = {
id: { title: 'Kelengkapan Data', lang: 'Bahasa', load: 'Memuat', badT: 'Tautan tidak berlaku', badP: 'Minta tautan baru ke penyelenggara', retry: 'Coba lagi', fail: 'Data belum bisa dimuat, periksa koneksi lalu coba lagi' },
en: { title: 'Your Details', lang: 'Language', load: 'Loading', badT: 'This link does not work', badP: 'Ask the organiser for a new link', retry: 'Try again', fail: 'Your details could not be loaded, check your connection and try again' }
};
var lang = 'id'; try { if (localStorage.getItem('choosex-lang') === 'en') lang = 'en'; } catch (e) {}
var t = function (k) { return T[lang][k]; };

/* Simulasi membaca acara dari dasbor simulasi di browser yang sama */
var demo = {
  open: async function () {
    var d = JSON.parse(JSON.parse(localStorage.getItem(CXDB.ns + 'data')).d), c = d.cands.find(function (x) { return String(x.id) === key; });
    if (!c) throw new Error('LINK_INVALID');
    var r = CXFoto.all().c[key], img = r && r.at > (c.fa || 0) ? r.img : c.img;
    var x = CXLengkap.demo('c', key);
    return { kind: 'c', name: c.n, place: c.s, img: img || '', since: x.since, d: x };
  },
  save: async function (k, v) { CXLengkap.demoPut('c', key, k, v); },
  photo: async function (img) { CXFoto.put('c', key, img); }
};
var live = {
  open: async function () {
    if (!/^[0-9a-f]{48}$/.test(key)) throw new Error('LINK_INVALID');
    var o, only = false;
    try { o = await CXDB.rpc('cx_data_open', { p_token: key }); }
    /* Database yang belum diperbarui hanya mengenal foto */
    catch (e) { if (!e.cause || e.cause.code !== 'PGRST202') throw e; only = true; o = await CXDB.rpc('cx_photo_open', { p_token: key }); }
    return { kind: 'c', name: o.name, place: o.session + ', ' + o.org, img: '', hasFoto: o.has_photo, since: o.since, only: only, d: { v: o.data || {}, at: o.stamp || {} } };
  },
  save: function (k, v) { return CXDB.rpc('cx_data_save', { p_token: key, p_key: k, p_value: v }); },
  photo: async function (img) {
    if (!img) return CXDB.rpc('cx_photo_remove', { p_token: key });
    var path = await CXDB.rpc('cx_photo_begin', { p_token: key }), sb = await CXDB.ready();
    var r = await sb.storage.from('object-photos').upload(path, CXFoto.blob(img), { contentType: 'image/jpeg' }); if (r.error) CXDB.fail(r.error);
    await CXDB.rpc('cx_photo_done', { p_token: key });
  }
};
var src = CXDB.live ? live : demo, st = 'load', ui = CXLengkap.create(view, src, { lang: function () { return lang; } });

function draw() {
  document.documentElement.lang = lang; document.title = 'chooseX - ' + t('title');
  document.querySelector('.seg').setAttribute('aria-label', t('lang'));
  document.querySelectorAll('[data-l]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.l === lang)); });
  if (st === 'load') view.innerHTML = '<p class="note" role="status">' + t('load') + '</p>';
  else if (st === 'bad') view.innerHTML = '<h1>' + t('badT') + '</h1><p class="sub">' + t('badP') + '</p>';
  else if (st === 'fail') view.innerHTML = '<p class="msg bad" role="alert">' + t('fail') + '</p><button type="button" class="btn" data-a="open">' + t('retry') + '</button>';
  else ui.draw();
}
async function open() {
  st = 'load'; draw();
  try { var o = await src.open(); st = 'form'; ui.set(o); }
  catch (e) { st = CXDB.live && e.message !== 'LINK_INVALID' ? 'fail' : 'bad'; }
  draw();
}
view.addEventListener('click', function (e) { if (e.target.closest('[data-a=open]')) open(); });
document.querySelectorAll('[data-l]').forEach(function (b) { b.addEventListener('click', function () { lang = b.dataset.l; try { localStorage.setItem('choosex-lang', lang); } catch (e) {} draw(); }); });
addEventListener('hashchange', function () { location.reload(); });
open();
})();
