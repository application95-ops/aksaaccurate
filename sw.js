// Naikkan angka versi setiap kali file di repo diubah
const CACHE = 'aksa-v2';
const FILES = ['./', 'index.html', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => (k.startsWith('kasirku-') || k.startsWith('aksa-')) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Jaringan dulu, cache dipakai saat offline. Hanya file repo ini; Apps Script tidak disentuh.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) {
      const salinan = res.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, salinan)));
    }
    return res;
  }).catch(() => caches.match(e.request).then(r => r || Response.error())));
});
