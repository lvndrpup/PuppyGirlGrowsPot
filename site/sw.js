// Offline mode: keep a copy of the calculator, serve it at once, refresh it in the background.
// shortcut: stale-while-revalidate, so a deploy shows on the second visit; each release's new VERSION renames the cache.
const VERSION = '1.1.0'; // the site's release, from CHANGELOG.md (tests/version.test.js checks they match)
const CACHE = `pggp-${VERSION}`;
const FILES = [
  './', 'css/site.css', 'js/app.js', 'js/calc.js', 'js/settings.js',
  'data/lines.json', 'data/media.json', 'data/extras.json', 'data/lines/general-hydroponics.json', 'data/lines/canna-coco.json', 'manifest.webmanifest',
  'icons/favicon.svg', 'icons/icon-192.png', 'icons/apple-touch-icon.png',
  'icons/icon-calendar.png', 'icons/icon-bucket.png', 'icons/icon-water-tap.png', 'icons/icon-beaker.png',
  'icons/icon-npk.png', 'icons/icon-chart.png', 'icons/icon-ingredients.png', 'icons/icon-sparkle.png',
  'icons/icon-notebook.png',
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
