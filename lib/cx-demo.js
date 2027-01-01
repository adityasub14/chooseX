/* chooseX: bilah simulasi untuk dasbor, aplikasi penilai, dan halaman hasil
   Hanya tampil bila URL memuat ?demo, isinya penanda data contoh, pindah peran, dan tautan daftar
   Mode ini tidak pernah memuat Supabase, lihat CXDB.demo di cx-db.js */
(function () {
  'use strict';
  if (!window.CXDB || !CXDB.demo) return;
  var T = {
    id: { bar: 'Bilah simulasi', a: 'Simulasi', org: 'Penyelenggara', ev: 'Penilai', vw: 'Penonton', reg: 'Daftar', re: 'Ulangi', sure: 'Yakin ulangi', duta: 'Contoh Duta Mahasiswa' },
    en: { bar: 'Simulation bar', a: 'Simulation', org: 'Organiser', ev: 'Evaluator', vw: 'Viewer', reg: 'Sign up', re: 'Restart', sure: 'Confirm restart', duta: 'Student ambassador sample' }
  };
  var at = /\/penilai\//.test(location.pathname) ? 1 : /\/hasil\//.test(location.pathname) ? 2 : 0;
  var css = document.createElement('style');
  css.textContent =
    '.cxsim{position:sticky;top:0;z-index:31;box-sizing:border-box;height:40px;display:flex;align-items:center;gap:12px;padding:0 20px;background:#10275f;border-bottom:1px solid rgba(143,180,255,.35);color:#fff;font-size:12px;font-weight:500;white-space:nowrap}' +
    '.cxsim p{margin:0 auto 0 0;color:#dbe6ff}.cxsim a{color:#cfe0ff;text-decoration:none}' +
    '.cxsim div{display:flex;padding:3px;border-radius:10px;background:rgba(0,0,0,.28)}' +
    '.cxsim div a{padding:5px 11px;border-radius:7px}.cxsim div a:hover{color:#fff}.cxsim div a[aria-current]{background:#2f6bff;color:#fff}' +
    '.cxsim .reg{padding:7px 13px;border-radius:9px;background:#fff;color:#0a1022;font-weight:600}' +
    '.cxsim .re{border:0;background:none;color:#cfe0ff;font:inherit;padding:6px 4px;cursor:pointer}.cxsim .re:hover{color:#fff}' +
    '.cxsim a:focus-visible,.cxsim .re:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
    'html.cx-sim header{top:40px}html.cx-sim aside{top:40px;height:auto}html.cx-sim #net{top:calc(108px + env(safe-area-inset-top))}' +
    '@media (max-width:620px){.cxsim p{display:none}.cxsim .re{margin-left:auto}.cxsim .re+.reg{margin:0}.cxsim{padding:0 12px;gap:8px}.cxsim div a{padding:5px 8px}.cxsim .reg{padding:7px 10px}}' +
    '@media print{.cxsim{display:none}}';
  document.head.appendChild(css);
  document.documentElement.classList.add('cx-sim');

  var bar = document.createElement('div');
  bar.className = 'cxsim'; bar.setAttribute('role', 'region');
  bar.innerHTML = '<p><span></span></p><div><a href="../admin-dashboard/index.html?' + CXDB.q + '"></a><a href="../penilai/index.html?' + CXDB.q + '"></a><a href="../hasil/index.html?' + CXDB.q + '"></a></div><button type="button" class="re"></button><a class="reg" href="../auth/index.html#daftar"></a>';
  var s = bar.querySelectorAll('span'), a = bar.querySelectorAll('a');
  var re = bar.querySelector('.re'), rt = 0;
  a[at].setAttribute('aria-current', 'page');
  document.body.insertBefore(bar, document.body.firstChild);
  function text() {
    var l = 'id'; try { if (localStorage.getItem('choosex-lang') === 'en') l = 'en'; } catch (e) {}
    var t = T[l];
    bar.setAttribute('aria-label', t.bar);
    s[0].textContent = CXDB.scn === 'duta' ? t.duta : t.a; re.textContent = t.re; delete re.dataset.ask; clearTimeout(rt);
    a[0].textContent = t.org; a[1].textContent = t.ev; a[2].textContent = t.vw; a[3].textContent = t.reg;
  }
  text();
  /* Ulangi: tekan dua kali, lalu semua isian simulasi ini dikosongkan. Data akun asli memakai awalan kunci lain */
  re.addEventListener('click', function () {
    var l = document.documentElement.lang === 'en' ? 'en' : 'id';
    if (re.textContent !== T[l].sure) { re.textContent = T[l].sure; re.dataset.ask = '1'; clearTimeout(rt); rt = setTimeout(text, 4000); return; }
    try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(CXDB.ns) === 0) localStorage.removeItem(k); }); } catch (e) {}
    window.CXRESET = true; location.reload();
  });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-l]')) setTimeout(text, 0); });
})();
