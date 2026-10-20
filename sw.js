/* Offline cache: cache-first for app shell, network update in background. */
const CACHE = 'vpg-v1';
const ASSETS = ['./', 'index.html', 'styles.css', 'js/data.js', 'js/app.js', 'manifest.webmanifest', 'assets/hm-logo.svg', 'assets/icon-192.png', 'assets/icon-512.png', 'assets/fonts/fraunces-latin.woff2', 'assets/fonts/manrope-latin.woff2'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => {
    const net = fetch(req).then((res) => { if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; }).catch(() => hit || caches.match('index.html'));
    return hit || net;
  }));
});
