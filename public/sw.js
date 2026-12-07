const CACHE_NAME = 'sabeellock-offline-v6';

const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/data/quran_verses.json',
  '/data/full_quran.json',
  '/fonts/Amiri-Regular.ttf',
  '/donate/upi-qr.jpg',
  '/wallpapers/abstract-bronze-astrolabe.jpg',
  '/wallpapers/abstract-celadon-arch.jpg',
  '/wallpapers/abstract-crimson-arabesque.jpg',
  '/wallpapers/abstract-emerald.jpg',
  '/wallpapers/abstract-lapis-zellige.jpg',
  '/wallpapers/abstract-mother-of-pearl.jpg',
  '/wallpapers/amoled-aurora.jpg',
  '/wallpapers/amoled-brass-arabesque.jpg',
  '/wallpapers/amoled-crescent.jpg',
  '/wallpapers/amoled-emerald-crescent.jpg',
  '/wallpapers/amoled-kaaba-night.jpg',
  '/wallpapers/amoled-madinah-domes.jpg',
  '/wallpapers/minimal-arch.jpg',
  '/wallpapers/minimal-courtyard.jpg',
  '/wallpapers/minimal-dome.jpg',
  '/wallpapers/minimal-geometry.jpg',
  '/wallpapers/minimal-lantern.jpg',
  '/wallpapers/minimal-mihrab.jpg',
  '/wallpapers/nature-cedar-stars.jpg',
  '/wallpapers/nature-cypress-mist.jpg',
  '/wallpapers/nature-dunes.jpg',
  '/wallpapers/nature-fajr-oasis.jpg',
  '/wallpapers/nature-golden-horizon.jpg',
  '/wallpapers/nature-night-olive.jpg',
  '/wallpapers/typo-broken-heart.jpg',
  '/wallpapers/typo-dua.jpg',
  '/wallpapers/typo-ease.jpg',
  '/wallpapers/typo-enough.jpg',
  '/wallpapers/typo-future.jpg',
  '/wallpapers/typo-gratitude.jpg',
  '/wallpapers/typo-light.jpg',
  '/wallpapers/typo-mercy.jpg',
  '/wallpapers/typo-near.jpg',
  '/wallpapers/typo-patience.jpg',
  '/wallpapers/typo-peace.jpg',
  '/wallpapers/typo-tawakkul.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept Vite dev server modules or localhost HMR requests
  if (
    url.pathname.startsWith('/@') ||
    url.pathname.startsWith('/src/') ||
    url.pathname.startsWith('/node_modules/')
  ) {
    return;
  }

  // Navigation requests: network first with offline fallback to cached index.html
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', clone));
          return response;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Static assets: cache first, then network and store
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      });
    })
  );
});
