/* LIMATA sebagai aplikasi: hanya kerangka tampilan yang disimpan di perangkat.
   Data sekolah (Apps Script) tidak pernah lewat atau disimpan di sini. */
const CACHE = 'limata-v2';
const KERANGKA = ['./', 'perpustakaan.html', 'manifest.json', 'assets/icon-192.png', 'assets/logo-smpn5.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(KERANGKA)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('limata-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && u.host !== 'cdnjs.cloudflare.com')) return;
  const kunci = e.request.mode === 'navigate' ? u.origin + u.pathname : e.request;
  /* Jaringan dulu supaya versi terbaru selalu dipakai; salinan hanya saat luring. */
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok || r.type === 'opaque') { const s = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(kunci, s)).catch(() => {})); }
    return r;
  }).catch(async () => (await caches.match(kunci)) || Response.error()));
});
