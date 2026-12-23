/* ===== LIMATA sebagai aplikasi (PWA): pasang, luring, dan pemberitahuan versi baru ===== */
if ('serviceWorker' in navigator && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) {
  const adaVersi = !!navigator.serviceWorker.controller; let cek = Date.now();
  navigator.serviceWorker.register('sw.js').then(reg => {
    /* aplikasi yang dibiarkan terbuka berhari-hari tetap tahu ada versi baru */
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - cek > 30 * 60000) { cek = Date.now(); reg.update().catch(() => { }); } });
  }).catch(() => { });
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!adaVersi || $('#versiBaru')) return;
    const b = document.createElement('div'); b.id = 'versiBaru'; b.className = 'note'; b.setAttribute('role', 'status');
    b.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));max-width:460px;margin:auto;z-index:90;display:flex;gap:10px;align-items:center;justify-content:space-between;box-shadow:0 6px 24px #0003';
    b.innerHTML = '<span>LIMATA sudah diperbarui.</span><button class="btn sm pri">Muat ulang</button>';
    b.querySelector('button').onclick = async () => { if (S.d && pending()) { try { await flush(); } catch (e) { } if (pending()) return toast('Masih ada catatan yang belum terkirim. Tunggu sampai tersimpan.'); } location.reload(); };
    document.body.append(b);
  });
}
{
  const terpasang = matchMedia('(display-mode: standalone)').matches || navigator.standalone, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const b = document.createElement('button'); b.type = 'button'; b.id = 'pasangBtn'; b.className = 'btn'; b.textContent = 'Pasang aplikasi LIMATA'; b.style.cssText = 'width:100%;justify-content:center'; b.hidden = !(ios && !terpasang);
  $('#loginMsg').after(b); let tawaran = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); tawaran = e; b.hidden = false; });
  addEventListener('appinstalled', () => { b.hidden = true; });
  b.onclick = async () => { if (tawaran) { tawaran.prompt(); await tawaran.userChoice; tawaran = null; b.hidden = true; } else toast('Di Safari: ketuk Bagikan, lalu Tambahkan ke Layar Utama'); };
}
