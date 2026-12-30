/* chooseX: satu-satunya sumber harga dan ajakan uji coba di situs, dipakai halaman depan, halaman daftar, dan Panduan
   Setelah tanggal UNTIL lewat (waktu Jakarta) ajakan uji coba hilang sendiri, yang tampil tinggal harganya
   Tempatnya: <div data-harga="kartu"></div> untuk kartu ajakan, <p data-harga="baris"></p> untuk satu baris,
   <a data-harga="tombol"></a> untuk tulisan tombolnya saja
   Tombol kedua di kartu: menulis ke tim, atau dasbor contoh kalau ditambah data-kedua="contoh" */
(function () {
  'use strict';
  var PRICE = 'Rp49.999', UNTIL = Date.parse('2027-02-01T00:00:00+07:00');
  var ROOT = document.currentScript.src.replace(/lib\/cx-harga\.js.*$/, '');
  var T = {
    id: { h: 'Sesi pertamamu siap dalam hitungan menit', open: 'Undang tim dan cobain semua fitur sampai 31 Januari 2027', line: 'Uji coba semua fitur sampai 31 Januari 2027',
      then: 'Setelah itu ', price: 'Harga ', per: ' untuk 2\u00a0acara, jumlah sesinya bebas', go: 'Start free trial', buy: 'Mulai Sekarang', ask: 'Tanya tim kami', demo: 'Buka dasbor contoh', card: 'Tanpa kartu kredit' },
    en: { h: 'Your first session is ready in minutes', open: 'Invite your team and try every feature until 31 January 2027', line: 'Try every feature until 31 January 2027',
      then: 'After that ', price: 'Price ', per: ' for 2\u00a0events, with as many sessions as you like in each', go: 'Start free trial', buy: 'Get Started', ask: 'Talk to our team', demo: 'Open the sample dashboard', card: 'No credit card required' }
  };
  var promo = function () { return Date.now() < UNTIL; };
  var lang = function () { try { return localStorage.getItem('choosex-lang') === 'en' ? 'en' : 'id'; } catch (e) { return 'id'; } };
  var K = '[data-harga=kartu]', css = document.createElement('style');
  css.textContent =
    K + '{position:relative;box-sizing:border-box;width:100%;max-width:720px;margin:0 auto;padding:46px 28px 40px;text-align:center;border-radius:26px;border:1px solid #232a38;background:#10141d}' +
    K + ' h2{margin:0;font:500 24px/1.25 Oswald,"Arial Narrow",sans-serif;letter-spacing:0;text-transform:none;color:#f2f5fb;text-wrap:balance}' +
    K + ' p{max-width:460px;margin:12px auto 0;font:400 13.5px/1.6 Inter,system-ui,sans-serif;color:#aab4c6;text-wrap:balance}' +
    K + ' .aj-b{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:22px}' +
    K + ' .aj-b a{display:inline-flex;align-items:center;justify-content:center;gap:11px;min-height:44px;padding:0 20px;box-sizing:border-box;border-radius:14px;border:1px solid #2a3242;background:#0a0d14;color:#eef2fa;font:500 14px Oswald,"Arial Narrow",sans-serif;letter-spacing:.02em;text-decoration:none;transition:background .2s,border-color .2s}' +
    K + ' .aj-b a:hover{background:#151b27;border-color:#3a4660}' +
    K + ' .aj-b .aj-go{background:#2f6bff;border-color:#2f6bff;color:#fff}' + K + ' .aj-b .aj-go:hover{background:#3f78ff;border-color:#3f78ff}' +
    K + ' .aj-b a:focus-visible{outline:2px solid #8fb4ff;outline-offset:3px}' +
    K + ' svg{width:15px;height:12px;transition:transform .2s}' + K + ' .aj-go:hover svg{transform:translateX(3px)}' +
    K + ' .aj-n{display:flex;align-items:center;justify-content:center;gap:14px;margin-top:26px;font:400 12.5px Inter,system-ui,sans-serif;color:#94a0b6}' +
    K + ' .aj-o{display:flex}' + K + ' .aj-o i{width:22px;height:22px;box-sizing:border-box;border-radius:50%;margin-left:-5px;box-shadow:0 0 0 2px #10141d,inset 0 0 3px rgba(255,255,255,.75)}' +
    K + ' .aj-o i:first-child{margin-left:0}' +
    K + ' .aj-o i:nth-child(1){background:radial-gradient(circle at 32% 26%,#e6f6ff,#6fb6ff 34%,#2b45c9 72%,#8fe0ff)}' +
    K + ' .aj-o i:nth-child(2){background:radial-gradient(circle at 34% 28%,#f3dcff,#c07af0 36%,#7a3fd0 70%,#a9c6ff)}' +
    K + ' .aj-o i:nth-child(3){background:radial-gradient(circle at 64% 26%,#d9fff0,#f2c39a 38%,#ec9a78 68%,#b6f2dc)}' +
    K + ' .aj-o i:nth-child(4){background:radial-gradient(circle at 68% 26%,#c8ecf6,#dd9187 40%,#b9585c 72%,#a5dcf2)}' +
    '@media (max-width:760px){' + K + '{padding:34px 18px 30px;border-radius:22px}' + K + ' h2{font-size:20px}' + K + ' p{font-size:13px}}' +
    '@media (max-width:420px){' + K + ' .aj-b{flex-direction:column}}' +
    '.aj-l{display:block;text-wrap:balance}[data-harga=baris]{font-size:12.5px;color:#a9b8d8;margin:10px 0 0}[data-harga=baris] b{color:#fff;font-weight:600}';
  document.head.appendChild(css);
  var L = function (s) { return '<span class="aj-l">' + s + '</span>'; };
  function card(t, p, demo) {
    return '<h2>' + t.h + '</h2><p>' + (p ? L(t.open) + L(t.then + PRICE + t.per) : t.price + PRICE + t.per) + '</p>' +
      '<div class="aj-b"><a class="aj-go" href="' + ROOT + 'auth/index.html#daftar">' + (p ? t.go : t.buy) +
      '<svg viewBox="0 0 15 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 6h13M9.5 1.5 14 6l-4.5 4.5"/></svg></a>' +
      (demo ? '<a href="' + ROOT + 'admin-dashboard/index.html?demo=duta">' + t.demo + '</a>' : '<a href="mailto:team@gunungkebun.com">' + t.ask + '</a>') + '</div>' +
      (p ? '<div class="aj-n"><span class="aj-o" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' + t.card + '</div>' : '');
  }
  function draw() {
    var t = T[lang()], p = promo();
    document.querySelectorAll('[data-harga]').forEach(function (n) {
      var k = n.dataset.harga;
      if (k === 'tombol') n.textContent = p ? t.go : t.buy;
      else if (k === 'kartu') n.innerHTML = card(t, p, n.dataset.kedua === 'contoh');
      else n.innerHTML = p ? L('<b>' + t.line + '</b>') + L(t.then + PRICE + t.per) : t.price + '<b>' + PRICE + '</b>' + t.per;
    });
  }
  window.CXHARGA = { promo: promo, price: PRICE, draw: draw };
  draw();
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-l]')) setTimeout(draw, 0); });
})();
