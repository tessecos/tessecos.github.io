const CACHE_NAME = 'burn-notes-v21';
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './css/styles.css',
  './js/parchment.js',
  './js/audio.js',
  './js/burner.js',
  './js/app.js',
  './assets/sfx/match-pick.mp3',
  './assets/sfx/match-scrape.mp3',
  './assets/sfx/match-flare.mp3',
  './assets/sfx/paper-catch.mp3',
  './assets/sfx/paper-rustle.mp3',
  './assets/sfx/pen-write.mp3',
  './assets/sfx/fire-loop.mp3',
  './assets/sfx/match-loop.wav',
  './manifest.webmanifest',
  '/assets/share.js',
  './icons/icon.svg',
  './icons/favicon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() =>
        caches
          .match(event.request, { ignoreSearch: true })
          .then((cached) => cached || caches.match('./index.html', { ignoreSearch: true }))
      )
  );
});
