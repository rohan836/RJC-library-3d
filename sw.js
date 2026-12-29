/* R. J. Chavre School Library — Offline-First PWA Service Worker */
const CACHE_NAME = 'rjc-library-20261230r26';
const PRECACHE_URLS = [
  './',
  './index.html',
  './library_kiosk.html',
  './rj_chavre_library_3d.html',
  './manifest.json',
  './assets/rjc_logo.png',
  './assets/apple-touch-icon.png',
  './assets/hero_readers.jpg',
  './assets/hero_wallpaper_sketch.jpg',
  './assets/hero_books_doodle.jpg',
  './assets/rjc_crest_sketch.jpg',
  './assets/icon.svg',
  './catalog_rjc.js',
  './vendor/qrcode.min.js',
  './vendor/jsQR.min.js',
  './vendor/xlsx.full.min.js',
  './vendor/three/build/three.module.js',
  './vendor/three/examples/jsm/controls/OrbitControls.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return; // Always hit live API

  // Immutable vendor libs & catalog: cache-first / stale-while-revalidate for instant reloads
  if (url.pathname.startsWith('/vendor/') || url.pathname === '/catalog_rjc.js' || url.pathname === '/catalog_rjc.json') {
    event.respondWith(
      caches.match(req).then((cached) => {
        const fetchPromise = fetch(req)
          .then((res) => {
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(req, copy));
            }
            return res;
          })
          .catch(() => cached);
        return cached || fetchPromise;
      })
    );
    return;
  }

  // HTML & other same-origin files: network-first so updates land immediately, cache fallback offline
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((c) => c || caches.match('./library_kiosk.html')))
  );
});
