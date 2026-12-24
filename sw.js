const CACHE = 'tinhtam-v18';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=18',
  './data.js',
  './sutras.js',
  './phapcu.js',
  './vankhan.js',
  './tinhdo.js?v=4',
  './lunar.js',
  './lake.js?v=9',
  './app.js?v=18',
  './favicon.svg',
  './icon-192.png',
  './icon-512.png',
  './buddha-1.jpg',
  './buddha-2.jpg',
  './buddha-3.jpg',
  './buddha-4.jpg',
  './buddha-5.jpg'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
