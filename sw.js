const CACHE_NAME = 'certus-v6';
const ASSETS = [
  './',
  './index.html',
  './chaves.json',
  './manifest.json',
  './favicon.png',
  './preview.png',
  './logo.png'
];

// Instala o novo cache e força a atualização imediata
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});

// Ativa o novo Service Worker e DELETA os caches antigos
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Intercepta as requisições
self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((res) => res || fetch(e.request))
  );
});
