/* شخبطة — تخزين الملفات ليعمل وضع «جهاز واحد» بلا إنترنت. يجلب أحدث نسخة من النت أولًا، ويستخدم المخزنة عند انقطاع الإنترنت. */
const CACHE = 'shakhbata-v3';
const FILES = ['./', './index.html', './css/style.css', './js/config.js', './js/words.js', './js/engine.js', './js/net.js', './js/board.js', './js/sound.js', './js/i18n.js', './js/app.js', './vendor/peerjs.min.js', './vendor/qrcode.js', './icon.svg', './manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.concat(['./js/practice.js']))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => fetch(e.request).then(r => { if (r && r.ok) c.put(e.request, r.clone()); return r; })
    .catch(() => c.match(e.request, { ignoreSearch: true }))));
});
