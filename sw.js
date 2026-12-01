/* 有途 · 离线缓存。更新时改 VERSION。 */
const VERSION = 'youtu-v1.0.0';
const SHELL = ['./', 'index.html', 'app.css', 'art.js', 'app.js', 'trips.js', 'more.js', 'world.json', 'cities.json', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION && k !== 'youtu-packs' && k !== 'youtu-fonts').map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') { e.respondWith(cacheFirst('youtu-fonts', req)); return; }
  if (url.origin !== location.origin) return;
  if (/\/map-[A-Z]{3}\.json$/.test(url.pathname)) { e.respondWith(cacheFirst('youtu-packs', req)); return; }
  if (req.mode === 'navigate') { e.respondWith(caches.match('index.html').then((r) => r || fetch(req))); return; }
  e.respondWith(cacheFirst(VERSION, req));
});
async function cacheFirst(name, req) {
  const hit = await caches.match(req, { ignoreSearch: true }); if (hit) return hit;
  const res = await fetch(req);
  if (res && (res.ok || res.type === 'opaque')) { const c = await caches.open(name); c.put(req, res.clone()); }
  return res;
}
