// Offline mode: always load fresh when online, and keep a copy of the calculator for when there is no signal.
// Each release's new VERSION renames the cache.
const VERSION = '1.7.0'; // the site's release, from CHANGELOG.md (tests/version.test.js checks they match)
const CACHE = `pggp-${VERSION}`;
const FILES = [
  './', 'css/site.css', 'js/app.js', 'js/calc.js', 'js/settings.js',
  'data/lines.json', 'data/media.json', 'data/extras.json', 'data/lines/general-hydroponics.json', 'data/lines/canna-coco.json', 'data/lines/canna-aqua.json', 'data/lines/heavy-16.json', 'data/lines/house-and-garden.json', 'data/lines/botanicare-pure-blend-pro.json', 'data/lines/emerald-harvest-2-part.json', 'data/lines/emerald-harvest-3-part.json', 'data/lines/gh-flora-6-part.json', 'data/lines/gh-flora-3-part.json', 'data/watering.json', 'manifest.webmanifest',
  'icons/favicon.svg', 'icons/icon-192.png', 'icons/apple-touch-icon.png',
  'icons/icon-calendar.png', 'icons/icon-watering-can.png', 'icons/icon-water-drop.png', 'icons/icon-topup.png', 'icons/icon-beaker.png',
  'icons/icon-npk.png', 'icons/icon-chart.png', 'icons/icon-ingredients.png', 'icons/icon-sparkle.png',
  'icons/icon-notebook.png', 'icons/icon-rockwool.png', 'icons/icon-party.png', 'icons/divider-stars.png',
  'icons/sticker-moon.png', 'icons/tape-lavender.png', 'icons/tape-teal.png', 'icons/tape-pink.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  // Network first, so a page load gets the files of one deploy together (no-cache skips the browser's own cache).
  // If the network fails or hangs for 3 s (one bar in the grow room), use the saved copy instead.
  const fresh = fetch(request, { cache: 'no-cache' }).then(async (res) => {
    if (res.ok) await (await caches.open(CACHE)).put(request, res.clone());
    return res;
  });
  event.waitUntil(fresh.catch(() => {}));
  const saved = () => caches.open(CACHE).then((cache) => cache.match(request, { ignoreSearch: true }));
  const slow = new Promise((resolve) => setTimeout(resolve, 3000)).then(saved);
  event.respondWith(Promise.race([fresh.catch(saved), slow.then((hit) => hit || fresh)]).then((res) => res || fresh));
});
