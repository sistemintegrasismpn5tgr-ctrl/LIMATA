/* LIMATA sebagai aplikasi: hanya tampilan yang disimpan di perangkat.
   Data sekolah (Apps Script) tidak pernah lewat atau disimpan di sini.
   VERSI diisi build.sh dari isi index.html. */
const VERSI = 'dfc2a23863cd';
const CACHE = 'limata-' + VERSI, XLSX_URL = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
const KERANGKA = ['./', 'manifest.json', 'assets/icon-192.png', 'assets/logo-smpn5.png', 'assets/logo-kota.png', 'assets/kop.png', 'assets/sekolah.webp'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(async c => {
  await c.addAll(KERANGKA.map(u => new Request(u, { cache: 'reload' })));
  await c.add(XLSX_URL).catch(() => { });
}).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('limata-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), buka = e.request.mode === 'navigate';
  if (e.request.method !== 'GET' || (u.origin !== location.origin && u.href !== XLSX_URL)) return;
  const kunci = buka ? u.origin + u.pathname : e.request;
  const jaringan = fetch(e.request).then(r => {
    if (r.ok) { const s = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(kunci, s)).catch(() => { })); }
    return r;
  });
  e.waitUntil(jaringan.catch(() => { }));
  /* Versi jaringan didahulukan; bila sinyal lambat lebih dari 5 detik atau putus, pakai salinan di perangkat. */
  e.respondWith((async () => {
    const lambat = new Promise(ok => setTimeout(async () => { const s = await caches.match(kunci); if (s) ok(s); }, 5000));
    try { return await Promise.race([jaringan, lambat]); } catch (err) { return (await caches.match(kunci)) || (buka && await caches.match('./')) || Response.error(); }
  })());
});
