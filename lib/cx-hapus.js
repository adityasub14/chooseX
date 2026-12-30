/* chooseX: hapus akun sendiri, dipakai dasbor, aplikasi penilai, dan halaman hasil (mode live saja)
   Server yang menghapus lewat cx_delete_account. Sebelum itu kata sandi diperiksa dan foto di penyimpanan dibersihkan,
   karena sesudah akunnya hilang tidak ada lagi yang berhak menghapus berkasnya */
(function () {
  'use strict';
  var MAIL = 'team@gunungkebun.com';
  var T = {
    id: { t: 'Hapus Akun', x: 'Tutup', load: 'Memuat', b: 'Hapus akun saya', busy: 'Menghapus', em: 'Tulis email akunmu', pw: 'Kata sandi', last: 'Penghapusan tidak bisa dibatalkan',
      org: function (n, s) { return 'Ruang kerja ' + n + ' ikut terhapus' + (s ? ', termasuk ' + s + ' sesi beserta peserta, nilai, dan hasilnya' : ''); },
      heir: function (n, h) { return 'Ruang kerja ' + n + ' dipindahkan ke ' + h; }, sc: 'Nilai yang sudah kamu kirim tetap dihitung, tanpa nama dan emailmu', me: 'Nama, email, foto, dan data isianmu dihapus',
      eEm: 'Email belum sama dengan akun ini', ePw: 'Isi kata sandi dulu', off: 'Belum bisa dihapus dari sini, tulis ke ' + MAIL + ' dari email akunmu',
      err: { INVALID_CREDENTIALS: 'Kata sandi belum cocok', RATE_LIMIT: 'Terlalu banyak percobaan, tunggu sebentar lalu coba lagi', NETWORK: 'Koneksi terputus, akunmu belum dihapus', other: 'Akun belum terhapus, coba lagi' } },
    en: { t: 'Delete Account', x: 'Close', load: 'Loading', b: 'Delete my account', busy: 'Deleting', em: 'Type your account email', pw: 'Password', last: 'This cannot be undone',
      org: function (n, s) { return 'The workspace ' + n + ' is deleted too' + (s ? ', including ' + s + (s === 1 ? ' session' : ' sessions') + ' with the participants, scores, and results' : ''); },
      heir: function (n, h) { return 'The workspace ' + n + ' moves to ' + h; }, sc: 'Scores you already submitted still count, without your name and email', me: 'Your name, email, photo, and details are deleted',
      eEm: 'This does not match the account email', ePw: 'Enter your password first', off: 'It cannot be deleted from here yet, write to ' + MAIL + ' from your account email',
      err: { INVALID_CREDENTIALS: 'That password does not match', RATE_LIMIT: 'Too many attempts, wait a moment and try again', NETWORK: 'Connection lost, your account was not deleted', other: 'The account was not deleted, try again' } }
  };
  var CSS = 'dialog.cxh{width:min(440px,calc(100% - 28px));max-height:calc(100dvh - 24px);margin:auto;padding:22px;overflow:auto;border:1px solid #2a3446;border-radius:18px;background:#0f1420;color:#eef2fa;font:13px/1.5 Inter,system-ui,sans-serif}' +
    'dialog.cxh::backdrop{background:rgba(3,5,10,.74)}.cxh .top{display:flex;align-items:center;justify-content:space-between;gap:12px}.cxh h2{margin:0;font:500 18px/1.2 Oswald,"Arial Narrow",Inter,sans-serif}' +
    '.cxh .cl{width:38px;height:38px;border:0;border-radius:10px;background:none;color:#b8c2d6;font-size:20px;cursor:pointer}.cxh .cl:hover{background:#171d2a}' +
    '.cxh p{margin:8px 0 0;color:#c3cad8;overflow-wrap:anywhere}.cxh p.big{color:#ffc9c9}.cxh form{display:grid;gap:12px;margin-top:16px}.cxh label{display:grid;gap:5px;font-size:12px;color:#94a0b6}' +
    '.cxh input{width:100%;min-height:44px;padding:0 12px;border:1px solid #2a3446;border-radius:10px;background:#171d2a;color:#eef2fa;font:14px Inter,system-ui,sans-serif}@media(hover:none){.cxh input{font-size:16px}}' +
    '.cxh .err{margin:0;color:#ff9aa4}.cxh .err:empty{display:none}.cxh .go{min-height:46px;border:0;border-radius:11px;background:#c93545;color:#fff;font:600 13.5px Inter,system-ui,sans-serif;cursor:pointer}.cxh .go[disabled]{opacity:.6;cursor:default}' +
    '.cxh :focus-visible{outline:2px solid #8fb4ff;outline-offset:2px}';
  var dlg = null;

  async function wipe(sb, uid, info) {
    /* Foto yang gagal dihapus tidak boleh menahan penghapusan akun */
    try {
      for (var i = 0; i < info.orgs.length; i++) {
        if (info.orgs[i].heir) continue;
        var n = 0, r;
        do {
          r = await sb.from('evaluation_objects').select('photo_path').eq('org_id', info.orgs[i].id).not('photo_path', 'is', null).order('id').range(n, n + 99);
          var l = (r.data || []).map(function (x) { return x.photo_path; });
          if (l.length) await sb.storage.from('object-photos').remove(l);
          n += l.length;
        } while (l.length === 100);
      }
      var B = sb.storage.from('profile-photos'), f = await B.list(uid);
      if (f.data && f.data.length) await B.remove(f.data.map(function (x) { return uid + '/' + x.name; }));
    } catch (e) {}
  }

  async function open(lang) {
    var L = T[lang === 'en' ? 'en' : 'id'], busy = false;
    if (!dlg) {
      var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
      dlg = document.createElement('dialog'); dlg.className = 'cxh'; dlg.setAttribute('aria-labelledby', 'cxhT'); document.body.appendChild(dlg);
    }
    dlg.oncancel = function (e) { if (busy) e.preventDefault(); };
    dlg.innerHTML = '<div class="top"><h2 id="cxhT">' + L.t + '</h2><button type="button" class="cl" aria-label="' + L.x + '">×</button></div><div class="in"><p>' + L.load + '</p></div>';
    dlg.querySelector('.cl').onclick = function () { if (!busy) dlg.close(); };
    if (!dlg.open) dlg.showModal();
    var box = dlg.querySelector('.in'), para = function (t, c) { var p = document.createElement('p'); p.textContent = t; if (c) p.className = c; box.appendChild(p); };
    var sb, user, info;
    try { sb = await CXDB.ready(); user = (await CXDB.session()).user; info = await CXDB.rpc('cx_account_check', {}); }
    catch (e) { box.textContent = ''; para(e.cause && e.cause.code === 'PGRST202' ? L.off : L.err[e.message] || L.err.other); return; }
    box.textContent = '';
    para(L.me);
    info.orgs.forEach(function (o) { para(o.heir ? L.heir(o.name, o.heir) : L.org(o.name, o.sessions), o.heir ? '' : 'big'); });
    if (info.scored) para(L.sc);
    para(L.last, 'big');
    var f = document.createElement('form'); f.noValidate = true;
    f.innerHTML = '<label>' + L.em + '<input type="email" name="em" autocomplete="off" autocapitalize="off"></label><label>' + L.pw + '<input type="password" name="pw" autocomplete="current-password"></label><p class="err" role="alert"></p><button class="go">' + L.b + '</button>';
    box.appendChild(f);
    var err = f.querySelector('.err'), go = f.querySelector('.go');
    f.oninput = function () { err.textContent = ''; };
    f.onsubmit = async function (ev) {
      ev.preventDefault(); if (busy) return;
      var em = f.em.value.trim().toLowerCase(), pw = f.pw.value;
      if (em !== String(user.email).toLowerCase()) { err.textContent = L.eEm; f.em.focus(); return; }
      if (!pw) { err.textContent = L.ePw; f.pw.focus(); return; }
      busy = true; go.disabled = true; go.textContent = L.busy;
      try {
        var r = await sb.auth.signInWithPassword({ email: user.email, password: pw }); if (r.error) CXDB.fail(r.error);
        await wipe(sb, user.id, info);
        await CXDB.rpc('cx_delete_account', { p_email: em });
      } catch (e) { busy = false; go.disabled = false; go.textContent = L.b; err.textContent = L.err[e.message] || L.err.other; return; }
      /* Sisa data di browser ini ikut dibuang, kecuali pilihan bahasa dan isi mode simulasi */
      try { Object.keys(localStorage).forEach(function (k) { if (/^choosex-/.test(k) && !/^choosex-(lang$|demo|duta)/.test(k)) localStorage.removeItem(k); }); } catch (e) {}
      location.replace('../index.html');
    };
    f.em.focus();
  }
  window.CXHapus = { open: open };
})();
