const CACHE_NAME = 'stride-cache-v2.1';

// Lista exactă cu fișierele aplicației tale care formează interfața
const urlsToCache = [
  './',
  './index.html',
  './main.css',
  './manifest.json',
  './app.js',
  './api.js',
  './notification.js',
  './tasks.js',
  './token.js',
  './ui.js',
  './icons/stride-icon-192.png',
  './icons/stride-icon-512.png',
  './icons/play.png',
  './icons/pause.png'
];

// FAZA 1: Când instalezi aplicația, salvează fișierele în cache și activează imediat noul Service Worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Fișierele au fost salvate în cache pentru modul offline!');
        return cache.addAll(urlsToCache);
      })
      .then(() => self.skipWaiting())
  );
});

// FAZA 2: La activare, șterge cache-urile vechi și preia controlul paginilor deschise
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter((name) => name !== CACHE_NAME)
            .map((name) => caches.delete(name))
        )
      )
      .then(() => self.clients.claim())
  );
});

// FAZA 3: Încearcă rețeaua prima dată (network-first) și revino la cache doar dacă ești offline
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (!event.request.url.startsWith(self.location.origin)) return;

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.ok) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      })
      .catch(() => caches.match(event.request))
  );
});