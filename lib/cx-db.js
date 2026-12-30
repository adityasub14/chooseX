/* chooseX: penghubung Supabase bersama untuk halaman auth dan dasbor
   - CXDB.live bernilai true bila cx-config.js sudah diisi (tambahkan ?demo ke URL untuk memaksa mode demo)
   - CXDB.demo bernilai true bila ?demo ada di URL, CXDB.ns adalah awalan kunci localStorage supaya isian simulasi tidak bercampur dengan akun asli
   - CXDB.q adalah potongan URL simulasi yang harus ikut di setiap tautan antarhalaman simulasi
   - CXDB.ready() memuat supabase-js sekali lalu mengembalikan client
   - CXDB.rpc(nama, argumen) memanggil fungsi database dan melempar Error dengan kode yang rapi */
(function () {
  var cfg = window.CX_CONFIG || {};
  var forceDemo = /[?&]demo(=|&|$)/.test(location.search);
  /* Skenario simulasi, ?demo=duta berisi contoh Seleksi Duta Mahasiswa dan menyimpan datanya terpisah */
  var scn = /[?&]demo=duta(&|$)/.test(location.search) ? 'duta' : '';
  var live = !forceDemo && !!(cfg.supabaseUrl && cfg.supabaseAnonKey);
  /* supabase-js 2.120.1 disajikan dari situs sendiri, jadi tidak bergantung pada server lain. Dicari dari letak berkas ini */
  var SDK = new URL('supabase.js', document.currentScript.src).href;
  var clientP = null;

  function loadSdk() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve();
    return new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.src = SDK; s.async = true;
      s.onload = function () { ok(); };
      s.onerror = function () { no(new Error('SDK_LOAD_FAILED')); };
      document.head.appendChild(s);
    });
  }

  function ready() {
    if (!live) return Promise.reject(new Error('DEMO_MODE'));
    if (!clientP) {
      clientP = loadSdk().then(function () {
        return window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
          auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'choosex-auth' }
        });
      });
      clientP.catch(function () { clientP = null; });
    }
    return clientP;
  }

  /* Ubah error Supabase/Postgres menjadi kode pendek, misalnya WEIGHTS_NOT_100 atau INVALID_CREDENTIALS */
  function code(err) {
    if (!err) return 'UNKNOWN';
    var m = String(err.message || err.msg || err.error_description || err);
    if (/^[A-Z0-9_]{4,}$/.test(m)) return m;
    if (/invalid login credentials/i.test(m)) return 'INVALID_CREDENTIALS';
    if (/email not confirmed/i.test(m)) return 'EMAIL_NOT_CONFIRMED';
    if (/already registered|already exists/i.test(m)) return 'EMAIL_EXISTS';
    if (/rate limit|too many|security purposes/i.test(m) || err.status === 429) return 'RATE_LIMIT';
    if (/expired|invalid.*(otp|token)|token.*invalid/i.test(m)) return 'CODE_INVALID';
    if (/signups not allowed|user not found|signup.*disabled/i.test(m)) return 'NO_ACCOUNT';
    if (/provider is not enabled|unsupported provider/i.test(m)) return 'PROVIDER_OFF';
    if (/failed to fetch|network|load failed/i.test(m)) return 'NETWORK';
    if (/row-level security|permission denied/i.test(m)) return 'FORBIDDEN';
    return m.slice(0, 80);
  }

  function fail(err) { var e = new Error(code(err)); e.cause = err; throw e; }

  async function rpc(fn, args) {
    var sb = await ready();
    var r = await sb.rpc(fn, args || {});
    if (r.error) fail(r.error);
    return r.data;
  }

  async function session() {
    var sb = await ready();
    var r = await sb.auth.getSession();
    return r.data ? r.data.session : null;
  }

  window.CXDB = { live: live, demo: forceDemo, scn: scn, q: scn ? 'demo=' + scn : 'demo', ns: live ? 'choosex-' : 'choosex-' + (scn || 'demo') + '-', ready: ready, rpc: rpc, session: session, code: code, fail: fail };
})();
