/* chooseX: peserta mengunggah fotonya sendiri tanpa akun
   Token ada di belakang tanda pagar, jadi tidak ikut terkirim ke server halaman atau tercatat di log
   Server hanya mengizinkan token ini membaca nama peserta dan mengganti satu foto, lihat cx_photo_* di database */
(function () {
'use strict';
var view = document.getElementById('view'), key = decodeURIComponent(location.hash.slice(1));
var T = {
id: { title: 'Unggah Foto', lang: 'Bahasa', pick: 'Pilih foto', other: 'Pilih foto lain', send: 'Kirim foto', again: 'Ganti foto', del: 'Hapus foto', busy: 'Mengirim', load: 'Memuat',
  ok: 'Foto terkirim, terima kasih', gone: 'Foto dihapus', has: 'Kamu sudah mengirim foto, pilih foto baru untuk menggantinya', by: function (s, o) { return s + ', ' + o; },
  note: 'Foto ini dilihat penyelenggara, penilai, dan penonton hasil', priv: 'Kebijakan privasi', badT: 'Tautan tidak berlaku', badP: 'Minta tautan baru ke penyelenggara', retry: 'Coba lagi',
  err: { TYPE: 'Gunakan foto JPG, PNG, atau WebP', SIZE: 'Ukuran foto maksimal 12 MB', READ: 'Foto tidak bisa dibaca, coba foto lain', FULL: 'Ruang simpan browser penuh', LINK_INVALID: 'Tautan ini sudah tidak berlaku, minta yang baru ke penyelenggara', LINK_LIMIT: 'Foto sudah terlalu sering diganti lewat tautan ini', other: 'Foto belum terkirim, periksa koneksi lalu coba lagi' } },
en: { title: 'Upload Photo', lang: 'Language', pick: 'Choose photo', other: 'Choose another', send: 'Send photo', again: 'Change photo', del: 'Remove photo', busy: 'Sending', load: 'Loading',
  ok: 'Photo sent, thank you', gone: 'Photo removed', has: 'You already sent a photo, choose a new one to replace it', by: function (s, o) { return s + ', ' + o; },
  note: 'Organisers, evaluators, and result viewers will see this photo', priv: 'Privacy policy', badT: 'This link does not work', badP: 'Ask the organiser for a new link', retry: 'Try again',
  err: { TYPE: 'Use a JPG, PNG, or WebP photo', SIZE: 'The photo must be 12 MB or smaller', READ: 'This photo could not be read, try another one', FULL: 'Browser storage is full', LINK_INVALID: 'This link no longer works, ask the organiser for a new one', LINK_LIMIT: 'The photo was changed too many times with this link', other: 'The photo was not sent, check your connection and try again' } }
};
var lang = 'id'; try { if (localStorage.getItem('choosex-lang') === 'en') lang = 'en'; } catch (e) {}
var t = function (k) { return T[lang][k]; };
var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
var ini = function (n) { return n.replace(/^(PT|CV)\s+/i, '').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); };

/* Simulasi membaca acara dari dasbor simulasi di browser yang sama */
var demo = {
  open: async function () {
    var d = JSON.parse(JSON.parse(localStorage.getItem(CXDB.ns + 'data')).d), c = d.cands.find(function (x) { return String(x.id) === key; });
    if (!c) throw new Error('LINK_INVALID');
    var r = CXFoto.all().c[key], img = r && r.at > (c.fa || 0) ? r.img : c.img;
    return { name: c.n, session: c.s, org: 'chooseX', has_photo: !!img, img: img };
  },
  send: async function (img) { CXFoto.put('c', key, img); },
  del: async function () { CXFoto.put('c', key, ''); }
};
var live = {
  open: function () { if (!/^[0-9a-f]{48}$/.test(key)) throw new Error('LINK_INVALID'); return CXDB.rpc('cx_photo_open', { p_token: key }); },
  send: async function (img) {
    var path = await CXDB.rpc('cx_photo_begin', { p_token: key }), sb = await CXDB.ready();
    var r = await sb.storage.from('object-photos').upload(path, CXFoto.blob(img), { contentType: 'image/jpeg' }); if (r.error) CXDB.fail(r.error);
    await CXDB.rpc('cx_photo_done', { p_token: key });
  },
  del: function () { return CXDB.rpc('cx_photo_remove', { p_token: key }); }
};
var src = CXDB.live ? live : demo;
/* st: load, form, bad (tautan salah), fail (jaringan) */
var S = { st: 'load', o: null, img: '', sent: '', busy: false, msg: '', bad: false };

function draw() {
  document.documentElement.lang = lang; document.title = 'chooseX - ' + t('title');
  document.querySelector('.seg').setAttribute('aria-label', t('lang'));
  document.querySelectorAll('[data-l]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.l === lang)); });
  if (S.st === 'load') { view.innerHTML = '<p class="note" role="status">' + t('load') + '</p>'; return; }
  if (S.st === 'bad') { view.innerHTML = '<h1>' + t('badT') + '</h1><p class="sub">' + t('badP') + '</p>'; return; }
  if (S.st === 'fail') { view.innerHTML = '<p class="msg bad">' + t('err').other + '</p><button type="button" class="btn" data-a="open">' + t('retry') + '</button>'; return; }
  var o = S.o, img = S.img || S.sent, m = S.msg ? (S.bad ? t('err')[S.msg] || t('err').other : t(S.msg)) : o.has_photo && !img ? t('has') : '';
  view.innerHTML = '<div class="pic"><span aria-hidden="true">' + esc(ini(o.name)) + '</span>' + (img ? '<img src="' + esc(img) + '" alt="' + esc(o.name) + '">' : '') + '</div>' +
    '<h1>' + esc(o.name) + '</h1><p class="sub">' + esc(CXDB.live ? t('by')(o.session, o.org) : o.session) + '</p>' + (m ? '<p class="msg' + (S.bad ? ' bad' : '') + '" role="status">' + m + '</p>' : '') +
    '<div class="btns"><label class="pick' + (S.img ? ' ghost' : '') + '"><span>' + t(S.img ? 'other' : o.has_photo ? 'again' : 'pick') + '</span><input type="file" accept="image/jpeg,image/png,image/webp"' + (S.busy ? ' disabled' : '') + '></label>' +
    (S.img ? '<button type="button" class="btn" data-a="send"' + (S.busy ? ' disabled' : '') + '>' + t(S.busy ? 'busy' : 'send') + '</button>' : '') + '</div>' +
    (o.has_photo && !S.img ? '<button type="button" class="del" data-a="del"' + (S.busy ? ' disabled' : '') + '>' + t('del') + '</button>' : '') +
    '<p class="note">' + t('note') + ', <a href="../privasi/index.html">' + t('priv').toLowerCase() + '</a></p>';
}
async function open() {
  S.st = 'load'; draw();
  try { S.o = await src.open(); S.sent = S.o.img || ''; S.st = 'form'; }
  catch (e) { S.st = CXDB.live && e.message !== 'LINK_INVALID' ? 'fail' : 'bad'; }
  draw();
}
async function run(fn, ok) {
  if (S.busy) return; S.busy = true; S.msg = ''; draw();
  try { await fn(); S.msg = ok; S.bad = false; } catch (e) { S.msg = e.message; S.bad = true; }
  S.busy = false; draw();
}
view.addEventListener('change', async function (e) {
  if (e.target.type !== 'file') return;
  try { S.img = await CXFoto.read(e.target.files[0], CXDB.live ? 640 : 360); S.msg = ''; }
  catch (x) { if (x.message === 'NONE') return; S.msg = x.message; S.bad = true; }
  draw();
});
view.addEventListener('click', function (e) {
  var b = e.target.closest('[data-a]'); if (!b) return; var a = b.dataset.a;
  if (a === 'open') open();
  else if (a === 'send') run(async function () { await src.send(S.img); S.sent = S.img; S.img = ''; S.o.has_photo = true; }, 'ok');
  else if (a === 'del') run(async function () { await src.del(); S.sent = ''; S.o.has_photo = false; }, 'gone');
});
document.querySelectorAll('[data-l]').forEach(function (b) { b.addEventListener('click', function () { lang = b.dataset.l; try { localStorage.setItem('choosex-lang', lang); } catch (e) {} draw(); }); });
addEventListener('hashchange', function () { location.reload(); });
open();
})();
