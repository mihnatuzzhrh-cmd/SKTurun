// Simpan berkas aplikasi supaya bisa dibuka tanpa internet.
const VERSI = 'skturun-v1';
const INTI = ['./', 'index.html', 'styles.css', 'config.js', 'bank.js', 'art.js', 'logic.js', 'app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png', 'fonts/archivo-latin-500-normal.woff2', 'fonts/archivo-latin-600-normal.woff2', 'fonts/archivo-latin-700-normal.woff2', 'fonts/archivo-latin-900-normal.woff2', 'fonts/courier-prime-latin-400-normal.woff2', 'fonts/courier-prime-latin-700-normal.woff2'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => c.addAll(INTI)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('skturun-') && k !== VERSI).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Ambil dari internet dulu supaya perubahan langsung terpakai; kalau offline, pakai simpanan.
// Soal dari Google tidak disimpan di sini.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r && r.ok) { const cp = r.clone(); caches.open(VERSI).then(c => c.put(e.request, cp)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
