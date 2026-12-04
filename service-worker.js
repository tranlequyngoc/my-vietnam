/* Service Worker — My VIETNAM 2.0 (K1 Offline Explorer)
   Chiến lược: cache-first cho tài nguyên tĩnh; network-first cho điều hướng HTML.
   Bản demo cache lõi + gói offline do người dùng chọn tải. */
const CACHE_NAME = 'myvietnam-v2-' + '20261204c';
const CORE_ASSETS = [
  './index.html',
  './manifest.webmanifest',
  './css/style.css?v=12',
  './css/features.css?v=45',
  './css/home-2026.css?v=21',
  './css/design-2026.css?v=6',
  './css/auth.css?v=2',
  './img/icon.svg',
  './img/logo-mark.png',
  './img/icon-192.png',
  './img/icon-512.png',
  './img/apple-touch-icon.png',
  './img/favicon-32.png',
  './img/photo-fallback.svg',
  './video/hero-intro.mp4',
  './js/map-data.js?v=8',
  './js/data-core.js?v=8',
  './js/data-more.js?v=8',
  './js/data-34.js?v=8',
  './js/data-34b.js?v=8',
  './js/data-34c.js?v=8',
  './js/data-34d.js?v=8',
  './js/data-hue.js?v=1',
  './js/data-demo.js?v=1',
  './js/data-schema.js?v=2',
  './js/data-confidence.js?v=1',
  './js/photos.js?v=9',
  './js/audio.js?v=8',
  './js/music.js?v=14',
  './js/app.js?v=39',
  './js/auth.js?v=2',
  './js/img-fallback.js?v=1',
  './js/chat.js?v=20',
  './js/qr.js?v=12',
  './js/passport2.js?v=14',
  './js/story-data.js?v=14',
  './js/story-34-content.js?v=1',
  './js/story-34-merge.js?v=1',
  './js/story.js?v=14',
  './js/discovery.js?v=14',
  './js/photo-spots.js?v=12',
  './js/photospot.js?v=13',
  './js/timeline-data.js?v=1',
  './js/timetravel.js?v=1',
  './js/smart-budget.js?v=2',
  './js/journey-creator.js?v=2',
  './js/map-studio.js?v=2',
  './js/local-voice.js?v=1',
  './js/pwa.js?v=2',
  './js/compare.js?v=1',
  './js/topics.js?v=1',
  './js/dashboard.js?v=4',
  './js/i18n.js?v=6',
  './js/rich-guide.js?v=9',
  './js/cms-public.js?v=2',
  './js/knowledge-graph.js?v=1',
  './js/feasibility.js?v=1',
  './js/insights.js?v=1',
  './js/ai-intelligence.js?v=3',
  './js/reviews.js?v=2',
  './js/home-2026.js?v=6',
  './js/intro-video.js?v=8',
  './js/admin-gate.js?v=3',
  './js/unit-photos.js?v=1',
  './js/data-guides/manifest.js?v=5',
  './js/data-guides/hue.js?v=5',
  './js/data-guides/da-nang.js?v=5',
  './js/data-guides/quang-tri.js?v=5'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // API/admin: không cache, luôn lấy dữ liệu mới từ server
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/admin/')) return;
  // Điều hướng: network-first, fallback cache
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE_NAME).then((c) => c.put('./index.html', copy)); return res; })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./index.html')))
    );
    return;
  }
  // Tài nguyên: cache-first
  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(req, copy)); return res; }).catch(() => cached))
  );
});
