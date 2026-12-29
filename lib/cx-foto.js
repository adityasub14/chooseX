/* chooseX: pembaca foto bersama untuk dasbor, aplikasi penilai, dan halaman unggah foto peserta
   Foto dipotong persegi lalu disusun ulang lewat canvas, jadi lokasi dan data kamera di dalam berkasnya ikut hilang */
(function () {
  'use strict';
  var KEY = (window.CXDB ? CXDB.ns : 'choosex-demo-') + 'foto';
  function read(file, size) {
    return new Promise(function (ok, no) {
      if (!file) return no(new Error('NONE'));
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return no(new Error('TYPE'));
      if (file.size > 12 * 1024 * 1024) return no(new Error('SIZE'));
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var w = im.naturalWidth, h = im.naturalHeight, z = Math.min(w, h), n = Math.min(size || 640, Math.max(z, 256));
        var cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = cv.height = n;
        g.fillStyle = '#0d1526'; g.fillRect(0, 0, n, n);
        /* Wajah di foto tegak biasanya ada di bagian atas, jadi potongannya digeser ke atas */
        g.drawImage(im, (w - z) / 2, (h - z) * (h > w ? .2 : .5), z, z, 0, 0, n, n);
        URL.revokeObjectURL(url); ok(cv.toDataURL('image/jpeg', .84));
      };
      im.onerror = function () { URL.revokeObjectURL(url); no(new Error('READ')); };
      im.src = url;
    });
  }
  function blob(u) {
    var b = atob(u.split(',')[1]), a = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    return new Blob([a], { type: 'image/jpeg' });
  }
  /* Simulasi: foto yang diunggah di browser ini, dibaca dasbor lewat kunci yang sama. c = kandidat, e = penilai */
  function all() { var o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} return o && o.c && o.e ? o : { c: {}, e: {} }; }
  function put(kind, id, img) { var o = all(); o[kind][id] = { img: img, at: Date.now() }; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { throw new Error('FULL'); } }
  window.CXFoto = { read: read, blob: blob, all: all, put: put, KEY: KEY };
})();
