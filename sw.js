// Service worker: lưu app vào máy để mở nhanh và dùng được khi mất mạng.
// Mỗi lần cập nhật app, tăng VERSION để máy tải bản mới.
const VERSION = 'v1.14.0';
const CACHE = `english-trader-${VERSION}`;
const FILES = [
  './', './index.html', './manifest.webmanifest', './css/style.css',
  './js/app.js', './js/logic.js', './js/data.js', './js/world.js', './js/explain.js', './js/ielts-words.js', './js/travel.js', './js/shop.js', './js/ipa.js', './js/phrasebank.js', './js/readings.js', './js/translations.js', './js/translate.js', './js/grammar.js', './js/grammar-logic.js', './js/ielts.js', './js/ielts-logic.js', './js/word-groups.js', './js/stories.js', './js/teach.js', './js/reflex.js', './js/store.js', './js/speech.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Có mạng: lấy bản mới nhất rồi cập nhật cache. Mất mạng: dùng bản đã lưu.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return res; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
