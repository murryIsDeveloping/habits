// Network first (so updates you push show up), saved copy when offline or slow.
const PREFIX = 'goodday-';
const CACHE = PREFIX + 'v4';
const FILES = ['./', 'index.html', 'styles.css', 'art.css', 'data.js', 'core.js', 'art.js', 'fx.js', 'workouts.js', 'guides.js', 'sections.js', 'app.js', 'manifest.webmanifest',
  'fonts/fredoka.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // Only touch this app's caches: other sites on the same github.io address share the storage.
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const saved = () => caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true }));
  const network = fetch(req).then(res => {
    if (res.ok) {
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(req, copy)));
    }
    return res;
  });
  const slow = new Promise(r => setTimeout(r, 2500)).then(saved);
  e.respondWith(
    Promise.race([network, slow.then(r => r || network)])
      .catch(() => saved().then(r => r || Response.error()))
  );
});
