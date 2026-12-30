/* chooseX: membuat aplikasi penilai tetap bisa dibuka tanpa internet
   Berkas selalu diambil dari jaringan dulu, salinan di ponsel dipakai saat luring atau jaringan terlalu lambat
   Nilai tidak pernah lewat sini, semuanya diurus app.js */
const CACHE = 'choosex-penilai-10';
const SHELL = ['./', 'app.css', 'app.js', 'data.js', 'jsqr.js', '../lib/cx-config.js', '../lib/cx-db.js', '../lib/cx-demo.js', '../lib/cx-foto.js', '../lib/cx-lengkap.js', '../lib/cx-lengkap.css', '../assets/fonts/oswald-latin-500-normal.woff2'].map(p => new URL(p, self.location).href);

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('choosex-penilai-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

async function networkFirst(req, key, event) {
  const cache = await caches.open(CACHE);
  const net = fetch(key, { cache: 'no-cache' }).then(async r => { if (r.ok) await cache.put(key, r.clone()); return r; });
  event.waitUntil(net.catch(() => {}));
  const slow = new Promise(ok => setTimeout(ok, 3000));
  const first = await Promise.race([net.catch(() => null), slow]);
  if (first && first.ok) return first;
  return (await cache.match(key)) || net;
}
async function cacheFirst(req) {
  const cache = await caches.open(CACHE), hit = await cache.match(req);
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok || r.type === 'opaque') cache.put(req, r.clone());
  return r;
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return e.respondWith(cacheFirst(e.request));
  if (u.hostname === 'cdn.jsdelivr.net' && u.pathname.indexOf('/npm/@supabase/supabase-js@') === 0) return e.respondWith(cacheFirst(e.request));
  if (e.request.mode === 'navigate' && u.href.split(/[?#]/)[0].replace(/index\.html$/, '') === SHELL[0]) return e.respondWith(networkFirst(e.request, SHELL[0], e));
  const key = u.origin + u.pathname;
  if (SHELL.includes(key)) e.respondWith(networkFirst(e.request, key, e));
});
