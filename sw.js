/* Service Worker — الترجمة والتواصل دي زاد 🇩🇿 */
const CACHE_VERSION = 'dz-translate-v1';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/apple-touch-icon.png',
  './assets/favicon-32.png'
];
// طلبات لا يجوز تخزينها إطلاقًا (ترجمة حية / OCR)
const NEVER_CACHE = ['mymemory.translated.net', 'api.mymemory', 'translate'];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_VERSION).then(cache => cache.addAll(APP_SHELL))
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // خدمات الترجمة والـOCR يجب أن تذهب للشبكة دائمًا
  if (NEVER_CACHE.some(h => url.hostname.includes(h) || url.pathname.includes(h))) {
    event.respondWith(fetch(request));
    return;
  }

  // نفس النطاق: Cache First مع تحديث في الخلفية
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then(cached => {
        const network = fetch(request).then(response => {
          if (response && response.ok) {
            const clone = response.clone();
            caches.open(CACHE_VERSION).then(cache => cache.put(request, clone));
          }
          return response;
        }).catch(() => cached);
        return cached || network;
      })
    );
    return;
  }

  // CDN (Tailwind / الخطوط / Tesseract): Stale While Revalidate
  const cdnHosts = ['cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net'];
  if (cdnHosts.some(h => url.hostname === h)) {
    event.respondWith(
      caches.match(request).then(cached => {
        const network = fetch(request).then(response => {
          if (response && (response.ok || response.type === 'opaque')) {
            const clone = response.clone();
            caches.open(CACHE_VERSION).then(cache => cache.put(request, clone));
          }
          return response;
        }).catch(() => cached);
        return cached || network;
      })
    );
  }
});
