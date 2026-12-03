// Offline mode: keep a copy of the calculator, serve it at once, refresh it in the background.
// shortcut: stale-while-revalidate, so a deploy shows on the second visit; bump CACHE to force it sooner.
const CACHE = 'pggp-v1';
const FILES = [
  './', 'css/site.css', 'js/app.js', 'js/calc.js', 'js/settings.js', 'js/vendor/chart.umd.min.js',
  'data/lines.json', 'data/lines/general-hydroponics.json', 'manifest.webmanifest',
  'icons/favicon.svg', 'icons/icon-192.png', 'icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  event.respondWith(caches.open(CACHE).then(async (cache) => {
    const cached = await cache.match(request, { ignoreSearch: true });
    const fresh = fetch(request).then((res) => {
      if (res.ok) cache.put(request, res.clone());
      return res;
    });
    if (cached) {
      event.waitUntil(fresh.catch(() => {}));
      return cached;
    }
    return fresh;
  }));
});
