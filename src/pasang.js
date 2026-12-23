/* ===== Pasang sebagai aplikasi (PWA) ===== */
if ('serviceWorker' in navigator && location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname)) navigator.serviceWorker?.register('sw.js').catch(() => { });
{
  const terpasang = matchMedia('(display-mode: standalone)').matches || navigator.standalone, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const b = document.createElement('button'); b.type = 'button'; b.id = 'pasangBtn'; b.className = 'btn'; b.textContent = 'Pasang aplikasi LIMATA'; b.style.cssText = 'width:100%;justify-content:center'; b.hidden = !(ios && !terpasang);
  $('#loginMsg').after(b); let tawaran = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); tawaran = e; b.hidden = false; });
  addEventListener('appinstalled', () => { b.hidden = true; });
  b.onclick = async () => { if (tawaran) { tawaran.prompt(); await tawaran.userChoice; tawaran = null; b.hidden = true; } else toast('Di Safari: ketuk Bagikan, lalu Tambahkan ke Layar Utama'); };
}
