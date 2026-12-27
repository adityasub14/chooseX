/* chooseX: satu-satunya sumber harga di situs, dipakai halaman depan, halaman daftar, dan Panduan
   Setelah tanggal UNTIL lewat (waktu Jakarta) kata gratis dan coretan hilang sendiri, yang tampil tinggal harganya
   Tempatnya: <div data-harga="kartu"></div> untuk harga besar, <p data-harga="baris"></p> untuk satu baris */
(function () {
  'use strict';
  var PRICE = 'Rp49.999', UNTIL = Date.parse('2027-02-01T00:00:00+07:00');
  var T = {
    id: { was: 'Harga normal', free: 'Gratis', till: 'sampai 31 Januari 2027', price: 'Harga', per: 'untuk 2 acara, jumlah sesi di tiap acara bebas' },
    en: { was: 'Regular price', free: 'Free', till: 'until 31 January 2027', price: 'Price', per: 'for 2 events, with as many sessions as you like in each' }
  };
  var promo = function () { return Date.now() < UNTIL; };
  var lang = function () { try { return localStorage.getItem('choosex-lang') === 'en' ? 'en' : 'id'; } catch (e) { return 'id'; } };
  var css = document.createElement('style');
  css.textContent =
    '[data-harga] s{color:#94a0b6;text-decoration-color:#ff6b7a;text-decoration-thickness:2px}' +
    '[data-harga] .hv{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}' +
    '[data-harga=kartu]{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:center;gap:4px 14px;margin:22px auto 0;font-family:Oswald,"Arial Narrow",sans-serif;font-weight:500}' +
    '[data-harga=kartu] s{font-size:20px}[data-harga=kartu] b{font-size:36px;line-height:1.15;font-weight:500;color:#fff}' +
    '[data-harga=kartu] small{flex-basis:100%;text-align:center;font:500 13px Inter,system-ui,sans-serif;color:#a9c3ff}' +
    '[data-harga=baris]{font-size:12.5px;color:#a9b8d8;margin:10px 0 0}[data-harga=baris] b{color:#fff;font-weight:600}';
  document.head.appendChild(css);
  function draw() {
    var t = T[lang()], p = promo();
    document.querySelectorAll('[data-harga]').forEach(function (n) {
      var was = '<span class="hv">' + t.was + ' </span><s>' + PRICE + '</s> ';
      n.innerHTML = n.dataset.harga === 'kartu'
        ? (p ? was + '<b>' + t.free + '</b><small>' + t.till + '</small>' : '<b>' + PRICE + '</b>') + '<small>' + (p ? PRICE + ' ' : '') + t.per + '</small>'
        : (p ? was + '<b>' + t.free + '</b> ' + t.till : t.price + ' <b>' + PRICE + '</b>') + (p ? '<br>' + PRICE : '') + ' ' + t.per;
    });
  }
  window.CXHARGA = { promo: promo, price: PRICE, draw: draw };
  draw();
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-l]')) setTimeout(draw, 0); });
})();
