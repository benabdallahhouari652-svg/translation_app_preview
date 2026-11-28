/* Service Worker — الترجمة والتواصل دي زاد 🇩🇿 (v2) */
const CACHE_VERSION = 'dz-translate-v4';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/apple-touch-icon.png',
  './assets/favicon-32.png'
];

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

  // MyMemory (النداء الوحيد GET للترجمة) — شبكة دائمًا، لا تُخزَّن
  if (url.hostname === 'mymemory.translated.net') return;

  if (url.origin === self.location.origin) {
    // الصفحة الرئيسية: Network First حتى تصل التحديثات فورًا، مع احتياطي دون اتصال
    if (request.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('index.html')) {
      event.respondWith(
        fetch(request)
          .then(res => {
            if (res && res.ok) {
              const clone = res.clone();
              caches.open(CACHE_VERSION).then(cache => cache.put(request, clone));
            }
            return res;
          })
          .catch(() => caches.match(request).then(c => c || caches.match('./index.html')))
      );
      return;
    }
    // بقية الأصول المحلية: Cache First مع تحديث في الخلفية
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
  const cdnHosts = ['cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net', 'cdnjs.cloudflare.com', 'unpkg.com'];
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
