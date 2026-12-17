const CACHE_NAME = 'certus-v7';
const ASSETS = [
  './',
  './index.html',
  './chaves.json',
  './manifest.json',
  './favicon.png',
  './preview.png',
  './logo.png',
  './vendor/jszip.min.js',
  './vendor/pdf.min.mjs',
  './vendor/pdf.worker.min.mjs'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Network-first: correções e mudanças no diretório de chaves chegam sem trocar o cache à mão.
// Offline, usa a última cópia guardada.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res.ok) {
        const copia = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(e.request, copia));
      }
      return res;
    }).catch(() => caches.match(e.request))
  );
});
