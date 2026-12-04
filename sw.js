/*
  Service worker: guarda la app en el teléfono para que abra sin señal.
  Cada vez que se publique un cambio, sube el número de CACHE para que los
  teléfonos descarguen la versión nueva la próxima vez que abran con internet.
*/
const CACHE = 'levantamiento-1.2.0';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './listas.js',
  './manifest.webmanifest',
  './vendor/jszip.min.js',
  './fonts/outfit-400.woff2',
  './fonts/outfit-500.woff2',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('levantamiento-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('./index.html').then((r) => r || fetch(req)));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((r) => r || fetch(req)));
});
