// A versão vem da URL de registro (sw.js?v=X.Y.Z), definida pela constante APP_VERSION do index.html.
// Mudar o APP_VERSION basta para trocar o service worker, renovar o cache e disparar o aviso de atualização.
const VERSAO = new URL(self.location.href).searchParams.get('v') || 'dev';
const CACHE_NAME = `certus-${VERSAO}`;

// O diretório de chaves (chaves.json) NUNCA é guardado em cache: sem conexão, a validação deve
// informar "diretório indisponível" em vez de usar uma cópia antiga (que poderia aceitar uma chave já revogada).
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './favicon.png',
  './preview.png',
  './logo.png',
  './vendor/jszip.min.js',
  './vendor/pdf-lib.min.js',
  './vendor/pdf.min.mjs',
  './vendor/pdf.worker.min.mjs',
  './vendor/fonts/inter-latin-wght-normal.woff2'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  // Tolerante: se um arquivo da lista não existir, os demais continuam sendo guardados.
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(ASSETS.map((url) => cache.add(url))).then((resultados) => {
        resultados.forEach((r, i) => { if (r.status === 'rejected') console.warn('Certus SW: não foi possível guardar', ASSETS[i]); });
      })
    )
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => caches.open(CACHE_NAME)).then((c) => c.delete('./chaves.json')).then(() => self.clients.claim())
  );
});

// Network-first para os arquivos do app: correções chegam sem trocar o cache à mão; offline, usa a última cópia.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/chaves.json')) return; // sempre direto da rede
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
