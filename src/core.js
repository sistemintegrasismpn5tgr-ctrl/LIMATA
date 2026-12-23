/* ===== Pengaturan pemasangan ===== */
const API_URL = "https://script.google.com/macros/s/AKfycbyjDbKtLZWbWlflTFFSPLelkoUSbEcvv1mQwvFEJSvf83aPF9E-ECyJLUW-c7sxfddxMQ/exec"; // tempel URL Apps Script (berakhiran /exec) di sini setelah server dipasang

/* ===== Utilitas ===== */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uniq = a => [...new Set(a)];
const uid = p => (p || 'r') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const LS = { get(k, d) { try { const v = localStorage.getItem('lm_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('lm_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
const pad = n => String(n).padStart(2, '0');
const todayISO = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const tglID = iso => { if (!iso) return '–'; const d = new Date(String(iso).slice(0, 10) + 'T00:00:00'); return isNaN(d) ? iso : d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); };
const normH = h => String(h ?? '').toLowerCase().replace(/\s+/g, ' ').trim();
function normKelas(k) { if (k == null) return ''; let s = String(k).toUpperCase().replace(/KELAS|KLS/g, '').trim(); const m = s.match(/^(IX|VIII|VII|7|8|9)\s*[-./\s]?\s*([A-Z])?(?![A-Z])/); if (!m) return s.replace(/\s+/g, ''); return ({ VII: 7, VIII: 8, IX: 9 }[m[1]] || +m[1]) + (m[2] || ''); }
const sortKelas = (a, b) => String(a).localeCompare(String(b), 'id', { numeric: true });
function normJK(v) { const s = String(v ?? '').trim().toUpperCase(); if (/^(L|LK|LAKI)/.test(s)) return 'L'; if (/^(P|PR|PEREMPUAN|W)/.test(s)) return 'P'; return ''; }
function normAgama(v) { const s = String(v ?? '').toLowerCase(); if (/islam/.test(s)) return 'Islam'; if (/katolik|khatolik|katholik/.test(s)) return 'Katolik'; if (/kristen|protestan/.test(s)) return 'Kristen'; if (/hindu/.test(s)) return 'Hindu'; if (/buddha|budha/.test(s)) return 'Buddha'; if (/kong ?hu ?cu/.test(s)) return 'Konghucu'; return s ? String(v).trim() : ''; }
function normTgl(v) { const s = String(v ?? '').trim(); if (!s) return ''; let y, mo, d, m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) [, y, mo, d] = m; else { m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/); if (!m) return null; [, d, mo, y] = m; if (y.length === 2) y = (+y > 50 ? '19' : '20') + y; } const iso = `${y}-${pad(mo)}-${pad(d)}`, dt = new Date(iso + 'T00:00:00'); return isNaN(dt) || dt.getMonth() + 1 !== +mo || dt.getDate() !== +d ? null : iso; }

/* ===== Peran ===== */
const PERAN = ['Admin Sistem', 'Kepala Sekolah', 'TU', 'Kurikulum', 'Kesiswaan', 'Sarpras', 'Humas', 'Bendahara', 'Petugas Kas', 'Pemeriksa Kas', 'Guru', 'Wali Kelas', 'BK', 'OSIS', 'Perpustakaan', 'Lab IPA', 'Lab Komputer'];
const SENSITIF = ['BK', 'Bendahara', 'Petugas Kas', 'Pemeriksa Kas'];
const TULIS = { lapWali: ['Kurikulum', 'Kepala Sekolah', 'Wali Kelas', 'Admin Sistem'], alur: PERAN, pegRiwayat: PERAN, hadirPeg: ['TU', 'Kepala Sekolah'], gaji: ['TU', 'Bendahara', 'Kepala Sekolah'], siswaAdm: ['TU', 'Kepala Sekolah'], dapodikCek: ['TU', 'Kepala Sekolah'], template: ['TU', 'Kepala Sekolah', 'Kurikulum'], rawatAset: ['Sarpras','Lab IPA','Lab Komputer','Perpustakaan'], ruangAset: ['Sarpras','Lab IPA','Lab Komputer','Perpustakaan'], siswa: ['TU', 'Kesiswaan'], rombel: ['Kurikulum', 'Kesiswaan'], anggota: ['Kurikulum', 'Kesiswaan'], mapel: ['Kurikulum'], tugas: ['Kurikulum'], tambahan: ['Kurikulum'], jenisTambahan: ['Kurikulum'], profil: ['TU', 'Kurikulum'], tt: ['Kurikulum'], tu: ['TU', 'Kurikulum'], jadwal: ['Kurikulum'], tatib: ['Kesiswaan', 'OSIS', 'Wali Kelas', 'BK', 'Guru', 'Pengurus OSIS'], prestasi: ['Kesiswaan', 'OSIS', 'Wali Kelas'], bk: ['BK'], aset: ['Sarpras', 'Lab IPA', 'Lab Komputer', 'Perpustakaan'], pinjam: ['Sarpras', 'Lab IPA', 'Lab Komputer', 'Perpustakaan'], kerusakan: ['Sarpras', 'Lab IPA', 'Lab Komputer', 'Perpustakaan', 'Guru', 'Wali Kelas', 'TU', 'Kurikulum', 'Kesiswaan', 'Humas', 'OSIS', 'BK', 'Kepala Sekolah'], kunjungan: ['Perpustakaan'], kas: ['Humas', 'Petugas Kas', 'Pemeriksa Kas', 'Kepala Sekolah'], disposisi: ['Kepala Sekolah', 'TU', 'Guru', 'Kurikulum', 'Kesiswaan', 'Sarpras', 'Humas', 'BK', 'Wali Kelas', 'OSIS', 'Perpustakaan', 'Lab IPA', 'Lab Komputer', 'Bendahara'], mutasi: ['TU', 'Kesiswaan'], jurnalLab: ['Lab IPA', 'Lab Komputer', 'Guru'], jurnal: ['Guru', 'Kurikulum', 'Wali Kelas'], presMapel: ['Guru', 'Kurikulum', 'Wali Kelas'], supervisi: ['Kurikulum', 'Kepala Sekolah'], kalender: ['Kurikulum', 'Kepala Sekolah', 'TU', 'Kesiswaan'], ujian: ['Kurikulum'], ekskul: ['Kesiswaan', 'OSIS', 'Kurikulum'], anggotaEks: ['Kesiswaan', 'OSIS', 'Guru'], presEks: ['Kesiswaan', 'OSIS', 'Guru'], proker: ['Kesiswaan', 'OSIS'], kokTema: ['Kurikulum'], kokNilai: ['Kurikulum', 'Guru', 'Wali Kelas'], nilai: ['Guru', 'Kurikulum', 'Wali Kelas'], rapat: ['Kepala Sekolah', 'Kurikulum', 'Kesiswaan', 'TU', 'Humas', 'Sarpras'], hadirRapat: ['Kepala Sekolah', 'Kurikulum', 'Kesiswaan', 'TU', 'Humas', 'Sarpras'], presensi: ['Guru', 'Kurikulum', 'Kesiswaan', 'Kepala Sekolah', 'Wali Kelas', 'TU', 'BK'], absenGuru: ['Guru', 'Kurikulum', 'Kesiswaan', 'Kepala Sekolah', 'Wali Kelas', 'TU', 'BK'], pengganti: ['Guru', 'Kurikulum', 'Kesiswaan', 'Kepala Sekolah', 'Wali Kelas', 'TU', 'BK'], skenario: ['Kurikulum'], perangkat: ['Kurikulum', 'Kepala Sekolah'], pk: ['Kurikulum', 'Kepala Sekolah'], rpel: ['TU', 'Kesiswaan', 'Kurikulum', 'Wali Kelas'], config: ['Admin Sistem', 'Kepala Sekolah', 'Kurikulum'] };

/* ===== Keadaan ===== */
const S = { url: API_URL || LS.get('url', ''), user: '', pin: '', tok: '', id: '', nama: '', peran: [], d: null, as: '' };
const peranAktif = () => S.as ? [S.as] : S.fokus && S.peran.includes(S.fokus) ? [S.fokus] : S.peran;
const has = (...r) => r.some(x => peranAktif().includes(x));
const adminAsli = () => S.peran.includes('Admin Sistem');
const can = t => !S.as && (t==='bk' ? has('BK') : t==='kas' ? has('Humas','Petugas Kas','Pemeriksa Kas','Kepala Sekolah') : isAdmin() || has(...(TULIS[t] || [])));
const isAdmin = () => has('Admin Sistem');
const CFG_DEF = { sekolah: 'UPT Satuan Pendidikan SMP Negeri 5 Tangerang', kop1: 'PEMERINTAH KOTA TANGERANG', kop2: 'DINAS PENDIDIKAN', alamat: 'Jalan Daan Mogot Nomor 82, Tanah Tinggi, Tangerang 15111', npsn: '20606754', nss: '201026403020', telepon: '(021) 5523230', email: 'smp5kotatangerang@gmail.com', kota: 'Tangerang' };
const cfg = k => { const v = ((S.d && S.d.config) || []).find(c => c.id === k)?.value; return v != null && v !== '' ? v : (CFG_DEF[k] || ''); };
const tpAktif = () => cfg('tp') || '2026/2027';
const live = t => ((S.d && S.d[t]) || []).filter(r => r.hapus !== '1');
const peranOf = u => String(u.peran || '').split(',').map(x => x.trim()).filter(x => PERAN.includes(x));
const userName = id => ((S.d.users || []).find(u => u.id === id) || {}).nama || '';

/* ===== Server ===== */
async function api(action, body = {}, signal) {
  if (S.as) return {ok:false,error:'Mode pratinjau: tindakan server diblokir.'};
  if (!S.url) throw new Error('Alamat server belum diisi');
  const r = await fetch(S.url, { signal, method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action, user: S.user, pin: S.pin, tok: S.pin ? undefined : S.tok || undefined, dev: LS.get('dev', []) }, body)), redirect: 'follow' });
  if (!r.ok) throw new Error('Server menjawab ' + r.status);
  return r.json();
}

/* ===== Antrean simpan otomatis (aman saat sinyal hilang) ===== */
let Q = {}, flushing = false, flushT = null;
const qKey = () => 'queue_' + (S.id || 'x');
const nilai35=r=>!r||r.hapus==='1'?'':JSON.stringify([r.status||'',r.jam||'',r.ket||'']);
function bentrok35(id,terbaru){
  const lokal=Q.presensi[id];
  if(!lokal)return;
  $('#beda35')?.remove();
  const b=document.createElement('div');b.id='beda35';b.className='note warn';b.setAttribute('role','alert');
  const status=r=>nilai35(r)?[stNama(r.status),r.jam,r.ket].filter(Boolean).join(' · '):'Tanpa catatan';
  b.innerHTML=`<b>Presensi berubah · ${esc(sNama(lokal.siswaId))} · ${esc(lokal.tanggal)}</b>
    <p>Di server · ${esc(status(terbaru))}</p><p>Di perangkat ini · ${esc(status(lokal))}</p>
    <div class="btns"><button class="btn" id="ikut35">Pakai data server</button>${terbaru&&!pkEditHarian(lokal.tanggal,lokal.kelas,terbaru)?'':'<button class="btn" id="tetap35">Kirim catatan saya</button>'}</div>${terbaru&&!pkEditHarian(lokal.tanggal,lokal.kelas,terbaru)?'<p class="small">Sudah dicatat '+esc(terbaru.pencatat||'petugas lain')+'. Koreksi melalui wali kelas.</p>':''}`;
  $('#view').before(b);
  function pilih(kirim){
    b.remove();
    if(Q.presensi[id]!==lokal){scheduleFlush(100);return;}
    if(kirim)lokal.dasar35=nilai35(terbaru);
    else {
      delete Q.presensi[id];
      S.d.presensi=S.d.presensi.filter(x=>x.id!==id);
      if(terbaru)S.d.presensi.push(terbaru);
      UNDO.length=0;updUndo();render();
    }
    LS.set(qKey(),Q);setSync();scheduleFlush(100);
  }
  $('#ikut35').onclick=()=>pilih(false);if($('#tetap35'))$('#tetap35').onclick=()=>pilih(true);
  setSync('err');$('#sync').textContent='Periksa konflik presensi';
}
/* sidik ringkas isi buku nilai: server menolak simpanan yang berangkat dari versi lama */
const sidikNilai = r => { if (!r || r.hapus === '1') return ''; const s = typeof r.data === 'object' && r.data ? JSON.stringify(r.data) : String(r.data || ''); let h = 5381; for (let i = 0; i < s.length; i++) h = (Math.imul(h, 33) ^ s.charCodeAt(i)) >>> 0; return s.length + '.' + h; };
/* Penolakan server tidak dikirim ulang terus-menerus; pengguna memilih mengubah, mencoba lagi, atau membuangnya. */
let TOLAK = {};
const NAMA_TBL = { nilai: 'Buku nilai', presensi: 'Presensi harian', jurnal: 'Jurnal', pinjam: 'Peminjaman', tatib: 'Tata tertib', kas: 'Kas', absenGuru: 'Absensi guru', pengganti: 'Guru pengganti', tt: 'Tugas tambahan', config: 'Pengaturan' };
function panelTolak() {
  $('#tolakB')?.remove(); const T = Object.keys(TOLAK).filter(t => Object.keys(Q[t] || {}).length); if (!T.length || !$('#view')) return;
  const b = document.createElement('div'); b.id = 'tolakB'; b.className = 'note warn'; b.setAttribute('role', 'alert');
  b.innerHTML = `<b>Perubahan belum diterima server</b>${T.map(t => `<p>${esc(NAMA_TBL[t] || t)} (${Object.keys(Q[t]).length} catatan): ${esc(TOLAK[t])}</p><div class="btns"><button class="btn sm" data-tul="${esc(t)}">Coba kirim lagi</button><button class="btn sm" data-tbu="${esc(t)}">Pakai data server</button></div>`).join('')}`;
  $('#view').before(b);
  b.querySelectorAll('[data-tul]').forEach(x => x.onclick = () => { delete TOLAK[x.dataset.tul]; panelTolak(); scheduleFlush(50); });
  b.querySelectorAll('[data-tbu]').forEach(x => x.onclick = async () => { const t = x.dataset.tbu; if (!await ask('Pakai data server?', 'Perubahan Anda pada bagian ini yang belum diterima akan dibuang.', 'Pakai data server')) return;
    try { const r = await api('getAll', { tabel: [t] }); if (!r.ok) throw Error(r.error); if (!Array.isArray(r.data[t])) throw Error('Data tidak tersedia'); delete Q[t]; delete TOLAK[t]; LS.set(qKey(), Q); S.d[t] = r.data[t]; UNDO.length = 0; updUndo(); panelTolak(); setSync(); render(); scheduleFlush(50); } catch (e) { toast('Gagal memuat data server: ' + e.message); } });
}
function jadwalSnapshot(r){return !r||r.hapus==='1'?'':JSON.stringify([String(r.tp||''),String(r.sem||''),String(r.rombelId||''),String(r.hari||''),String(r.jam||''),String(r.guruId||''),String(r.mapelId||'')]);}
function upsertLocal(t, rows, { undoLabel } = {}) {
  if (S.as) { toast('Mode pratinjau: perubahan tidak disimpan.'); return; }
  const list = S.d[t] = S.d[t] || [], prev = [];
  if(t==='presensi')rows=rows.map(r=>({...r,dasar35:Q[t]?.[r.id]?.dasar35 ?? nilai35(list.find(x=>x.id===r.id))}));
  if(t==='nilai')rows=rows.map(r=>({...r,dasarN:Q[t]?.[r.id]?.dasarN ?? sidikNilai(list.find(x=>x.id===r.id))}));
  if (TOLAK[t]) { delete TOLAK[t]; panelTolak(); }
  if(t==='jadwal')rows=rows.map(r=>{
    const old=Q.jadwal?.[r.id],local=list.find(x=>x.id===r.id);
    return {...r,_jadwalBase:old?old._jadwalBase:jadwalSnapshot(local),...(old?._jadwalTolak?{_jadwalTolak:old._jadwalTolak}:{})};
  });
  rows.forEach(r => { const i = list.findIndex(x => x.id === r.id); if (i >= 0) { prev.push(JSON.parse(JSON.stringify(list[i]))); list[i] = r; } else { prev.push({ id: r.id, __new: true }); list.push(r); } });
  if (undoLabel) pushUndo(undoLabel, () => { const back = prev.map(p => p.__new ? Object.assign({}, rows.find(r => r.id === p.id), { hapus: '1' }) : p); upsertLocal(t, back); });
  Q[t] = Q[t] || {}; rows.forEach(r => Q[t][r.id] = r); if (!LS.set(qKey(), Q)) toast('Antrean tidak dapat disimpan di perangkat. Jangan tutup halaman sebelum sinkronisasi.'); setSync(); scheduleFlush(600);
}
function scheduleFlush(ms) { clearTimeout(flushT); flushT = setTimeout(flush, ms); }
const pending = () => Object.values(Q).reduce((s, o) => s + Object.keys(o).length, 0);
function dapatDikirim(t) {
  const rows=Object.values(Q[t]||{});
  return rows.length>0 && !TOLAK[t] && (t!=='jadwal'||!rows.some(b=>b._jadwalTolak));
}
async function flush() {
  if (S.as || flushing) return; const ts = Object.keys(Q).filter(dapatDikirim); if (!ts.length) { setSync(); return; }
  const antrean=Q, sesi=S.id;
  flushing = true; setSync('busy'); let ditolak = '';
  try {
    for (const t of ts) {
      if(!dapatDikirim(t))continue;
      const batch = Object.values(Q[t]).slice(0, t === 'jadwal' ? 3000 : 300);
      const r = await api('upsert', { table: t, rows: batch });
      if(Q!==antrean||S.id!==sesi||S.as)return;
      if(t==='presensi'&&r.bentrok){bentrok35(r.bentrok,r.terbaru);return;}
      if (!r.ok) { /* data lain tetap dikirim */
        ditolak = r.error || 'Server menolak perubahan'; toast((t==='jadwal'?'Jadwal belum tersimpan: ':'Belum tersimpan: ') + ditolak);
        if(t==='jadwal'){batch.forEach(b=>{if(Q[t][b.id])Q[t][b.id]._jadwalTolak=ditolak;});LS.set(qKey(),Q);}
        else if (!/lock|timeout|timed out|sibuk|exceeded|service|layanan/i.test(ditolak)) TOLAK[t] = ditolak;
        continue;
      }
      if (r.n !== batch.length) throw Error('Konfirmasi jumlah baris tidak cocok');
      batch.forEach(b => {
        if (Q[t][b.id] === b) delete Q[t][b.id];
        else if(t==='presensi'&&Q[t][b.id])Q[t][b.id].dasar35=nilai35(b);
        else if(t==='nilai'&&Q[t][b.id])Q[t][b.id].dasarN=sidikNilai(b);
        else if(t==='jadwal'&&Q[t][b.id])Q[t][b.id]._jadwalBase=jadwalSnapshot(b);
      });
      LS.set(qKey(), Q);
    }
    if (Object.keys(TOLAK).length) panelTolak();
    if (ditolak) throw Error(ditolak);
    $('#beda35')?.remove();
    setSync();
    if(Object.keys(Q).some(dapatDikirim))scheduleFlush(300);
  } catch (e) { setSync('err'); scheduleFlush(8000); }
  finally { flushing = false; }
}
function setSync(st) { const el = $('#sync'), n = pending(); if (!el) return; if(Object.values(Q.jadwal||{}).some(b=>b._jadwalTolak)&&st!=='busy'){el.className='sync err';el.textContent='Jadwal ditolak · buka Jadwal Pelajaran';} else if (Object.keys(TOLAK).length && st !== 'busy') { el.className = 'sync err'; el.textContent = 'Ditolak server · lihat catatan di atas'; } else if (st === 'busy') { el.className = 'sync busy'; el.textContent = 'Menyimpan…'; } else if (st === 'err' || (n && !navigator.onLine)) { el.className = 'sync err'; el.textContent = `Belum terkirim (${n}) · akan dicoba lagi`; } else if (n) { el.className = 'sync busy'; el.textContent = `Menunggu kirim (${n})`; } else { el.className = 'sync'; el.textContent = 'Tersimpan ✓'; } }
window.addEventListener('online', () => scheduleFlush(200));
window.addEventListener('beforeunload', e => { if (pending()||rsPending()) { e.preventDefault(); e.returnValue = ''; } });

/* ===== Urungkan, notifikasi, dialog ===== */
const UNDO = [];
function pushUndo(label, fn) { UNDO.push({ label, fn }); if (UNDO.length > 50) UNDO.shift(); updUndo(); }
function updUndo() { const b = $('#undoBtn'), u = UNDO[UNDO.length - 1]; if (!b) return; b.disabled = !u; b.title = u ? 'Urungkan: ' + u.label : ''; }
function doUndo() { if (S.as) { toast('Keluar dari pratinjau untuk mengurungkan perubahan.'); return; } const u = UNDO.pop(); updUndo(); if (!u) return; u.fn(); render(); toast('Dibatalkan: ' + u.label); }
let toastT;
function toast(msg, undo) { $('#toastMsg').textContent = msg; $('#toastBtn').hidden = !undo || !UNDO.length; $('#toast').classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => $('#toast').classList.remove('show'), undo ? 7000 : 4200); }
function dialog(html, bind) { $('#dlgBody').innerHTML = html; $('#dlgBody').style.maxWidth = html.includes('data-wide') ? '920px' : ''; $('#dlg').classList.add('show'); const close = () => { $('#dlg').classList.remove('show'); }; bind && bind(close); return close; }
function ask(title, msg, yes = 'Ya, lanjutkan') { return new Promise(res => dialog(`<h2>${esc(title)}</h2><p class="mut">${esc(msg)}</p><div class="btns" style="justify-content:flex-end"><button class="btn" id="dNo">Batal</button><button class="btn pri" id="dYes">${esc(yes)}</button></div>`, close => { $('#dNo').onclick = () => { close(); res(false); }; $('#dYes').onclick = () => { close(); res(true); }; })); }
async function saveFile(name, blob) {
  try { if (window.claude && claude.use) { const d = await claude.use('downloads'); if (d) { await d.save({ filename: name, data: blob }); toast('Berkas disiapkan: ' + name); return; } } }
  catch (e) { if (e && e.code === 'declined') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
const xlsxBlob = wb => new Blob([XLSX.write(wb, { type: 'array', bookType: 'xlsx' })]);

/* tombol Lihat/Sembunyikan PIN */
document.addEventListener('click', e => { const b = e.target.closest('.pw .eye'); if (!b) return; const i = b.parentNode.querySelector('input'); const show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.textContent = show ? 'Sembunyikan' : 'Lihat'; i.focus(); });

/* ===== Masuk ===== */
const ADMIN_UTAMA = 'Admin Sistem (PIN utama)';
function loadNama() { if (!S.url) $('#lUrl').hidden = false; const u = LS.get('auth', {}).user; $('#iUser').value = u && !/^osis:/i.test(u) ? u : ''; }
/* tanda perangkat: bukti pernah berhasil masuk di sini, supaya PIN salah dari orang lain tidak mengunci perangkat ini */
const simpanDev = d => { if (d) LS.set('dev', [d, ...LS.get('dev', []).filter(x => x !== d)].slice(0, 20)); };
/* ===== Lazy loading per modul: saat masuk hanya data inti; tabel lain diambil otomatis saat pertama dipakai menu ===== */
const BELUM = new WeakSet(); let ANTRI_MUAT = new Set(), tMuat = null, MUAT_JALAN = 0;
function terapkanQ(t) { const L = S.d[t]; if (!Q[t] || !Array.isArray(L)) return; for (const id in Q[t]) { const row = Q[t][id], i = L.findIndex(x => x.id === id); if (i >= 0) L[i] = row; else L.push(row); } }
function bungkusData(raw, tersedia) {
  S.tersedia = new Set(tersedia || []); S.raw = raw;
  return new Proxy(raw, {
    get(o, k) { if (typeof k === 'string' && !(k in o) && S.tersedia.has(k)) { o[k] = []; BELUM.add(o[k]); antriMuat(k); } return o[k]; },
    has(o, k) { return k in o || S.tersedia.has(k); }
  });
}
function antriMuat(t) { ANTRI_MUAT.add(t); clearTimeout(tMuat); tMuat = setTimeout(muatAntrian, 20); }
function gabungMuat(data, T) { T.forEach(t => { const srv = data[t] || [], lokal = (S.raw && S.raw[t]) || [], ada = new Set(srv.map(x => x.id)); S.d[t] = srv.concat(lokal.filter(x => !ada.has(x.id))); terapkanQ(t); }); }
/* untuk backup/ekspor lengkap: pastikan semua tabel yang boleh dibaca sudah dimuat (batch per 25 tabel) */
async function muatSemua() { if (!S.raw) return; const T = [...(S.tersedia || [])].filter(t => !(t in S.raw) || BELUM.has(S.raw[t]));
  for (let i = 0; i < T.length; i += 25) { const b = T.slice(i, i + 25), r = await api('getAll', { tabel: b }); if (!r.ok) throw Error(r.error); gabungMuat(r.data, b); } }
const sedangMuat = () => MUAT_JALAN > 0 || ANTRI_MUAT.size > 0;
async function muatAntrian() {
  const T = [...ANTRI_MUAT]; ANTRI_MUAT = new Set(); if (!T.length || S.as) return; MUAT_JALAN++; const sy = $('#sync'), lama = sy && sy.textContent; if (sy) sy.textContent = 'Memuat…';
  try { const r = await api('getAll', { tabel: T }); if (!r.ok) throw Error(r.error);
    gabungMuat(r.data, T);
  } catch (e) { T.forEach(t => { const L = S.d[t]; if (L && BELUM.has(L)) delete S.d[t]; }); toast('Gagal memuat data: ' + (e.message || e)); }
  finally { MUAT_JALAN--; if (sy && sy.textContent === 'Memuat…') sy.textContent = lama || ''; }
  if (!ANTRI_MUAT.size && typeof render === 'function' && S.d) { const a = document.activeElement, ketik = a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && !$('#dlg.show'); if (!ketik) render(); else setTimeout(() => { if (!sedangMuat()) render(); }, 1200); }
}
async function doLogin(user, pin, masuk, ingat) {
  S.user = user; S.pin = pin;
  const r = await api('getAll', Object.assign({ inti: 1 }, masuk ? { masuk: true, ingat: !!ingat, perangkat: navigator.userAgent } : {}));
  if (!r.ok) throw Object.assign(new Error(r.error), { wajibGanti: !!r.wajibGanti });
  simpanDev(r.dev); if (r.tok) S.tok = r.tok;
  Object.assign(S, { id: r.id, nama: r.nama, peran: r.peran, d: r.sebagian ? bungkusData(r.data, r.tersedia) : r.data });
  if (!r.sebagian) S.tersedia = new Set();
  Q = LS.get(qKey(), {}); for (const t in Q) { if (!r.sebagian || t in r.data) { S.d[t] = S.d[t] || []; terapkanQ(t); } }
  return r;
}
async function reloadData() { if(S.as)throw Error('Keluar dari pratinjau dahulu'); await flush(); if(pending())throw Error('Masih ada perubahan belum tersimpan'); await doLogin(S.user, S.pin); startApp(); }
$('#fLogin').onsubmit = async e => {
  e.preventDefault(); const url = $('#iUrl').value.trim(); if (url) { S.url = url; LS.set('url', url); }
  const osis = !$('#lNis').hidden, user = osis ? ($('#iNis').value.replace(/\s/g, '') ? 'osis:' + $('#iNis').value.replace(/\s/g, '') : '') : $('#iUser').value, pin = $('#iPin').value.trim(); $('#loginMsg').textContent = '';
  if (!S.url) { $('#loginMsg').textContent = 'Isi alamat server.'; return; }
  if (!user || !pin) { $('#loginMsg').textContent = !user ? (osis ? 'Isi NIS/NISN.' : 'Isi nama atau NIP Anda.') : 'Isi PIN.'; return; }
  try { $('#loginMsg').textContent = 'Memuat…'; const ingat = !osis && $('#iRem').checked; try { await doLogin(user, pin, true, ingat); } catch (er) { if (!er.wajibGanti) throw er; $('#loginMsg').textContent = ''; if (!await gantiPinWajib()) { S.pin = ''; $('#iPin').value = ''; $('#loginMsg').textContent = 'PIN belum diganti, jadi data belum dibuka.'; return; } await doLogin(user, S.pin, true, ingat); }
    if (!osis) { LS.set('auth', { user: S.nama }); LS.set('ingat', ingat && S.tok ? { user: S.nama, tok: S.tok } : {}); } $('#iPin').value=''; startApp(); jagaDiam(!ingat); }
  catch (er) { $('#loginMsg').textContent = /Terlalu/.test(er.message) ? er.message : /PIN|Nama/.test(er.message) ? ($('#lNis').hidden ? 'Nama' : 'NIS/NISN') + ' atau PIN salah. Setelah 5 kali salah, akun dikunci 15 menit.' : pesanJaringan(er); }
};
/* Tanpa internet, layar masuk tetap terbuka sebagai aplikasi; data baru dimuat setelah tersambung. */
function pesanJaringan(e) { return !navigator.onLine || /failed to fetch|networkerror|load failed/i.test(e.message) ? 'Tidak ada sambungan internet. Periksa jaringan, lalu coba lagi. Catatan yang belum terkirim tetap aman di perangkat ini.' : 'Gagal: ' + e.message; }
/* PIN bawaan / PIN sementara: wajib diganti sebelum data dibuka */
function gantiPinWajib() { return new Promise(res => dialog(`<h2>Buat PIN baru</h2><p class="mut">PIN yang dipakai masih PIN bawaan atau PIN sementara. Buat PIN sendiri dulu, baru data terbuka.</p>
  <form id="gwF" class="row" style="flex-direction:column;align-items:stretch"><label class="f">PIN baru (6–8 angka)<input id="gw1" type="password" inputmode="numeric" autocomplete="new-password"></label><label class="f">Ulangi PIN baru<input id="gw2" type="password" inputmode="numeric" autocomplete="new-password"></label><p id="gwM" class="small" style="color:var(--bad);margin:0;min-height:1.2em"></p>
  <div class="btns" style="justify-content:flex-end"><button type="button" class="btn" id="gwX">Batal</button><button class="btn pri">Simpan dan masuk</button></div></form>`, close => {
    const luar = e => { if (e.target.id === 'dlg') selesai(false); }, selesai = v => { $('#dlg').removeEventListener('click', luar); close(); res(v); }; $('#dlg').addEventListener('click', luar);
    $('#gwX').onclick = () => selesai(false);
    $('#gwF').onsubmit = async e => { e.preventDefault(); const a = $('#gw1').value.trim(), m = t => $('#gwM').textContent = t; if (!/^\d{6,8}$/.test(a)) return m('PIN harus 6–8 angka.'); if (a !== $('#gw2').value.trim()) return m('Ulangan PIN tidak sama.');
      try { m('Menyimpan…'); const r = await api('gantiPin', { baru: a }); if (!r.ok) throw Error(r.error); S.pin = a; simpanDev(r.dev); if (r.tok) S.tok = r.tok; selesai(true); } catch (er) { m('Gagal: ' + er.message); } };
  })); }
$('#osisMasuk').onclick = e => { e.preventDefault(); const jadi = $('#lNis').hidden; $('#lNis').hidden = !jadi; $('#lUser').hidden = jadi; e.target.textContent = jadi ? 'Masuk sebagai guru / pegawai' : 'Masuk sebagai pengurus OSIS'; $('#lRem').hidden = jadi; $('#loginMsg').textContent = ''; };
$('#outBtn').onclick = async () => { if (pending() && !await ask('Masih ada data belum terkirim', 'Data yang belum terkirim tetap tersimpan di perangkat ini dan dikirim saat Anda masuk lagi.', 'Keluar')) return; if (LS.get('ingat', {}).tok && !await ask('Keluar dari perangkat ini?', 'Perangkat ini tidak akan mengingat Anda lagi. Masuk berikutnya memakai nama dan PIN.', 'Keluar')) return; LS.set('ingat', {}); if (!/^osis:/i.test(S.user) && LS.get('auth', {}).user) LS.set('auth', { user: S.nama }); location.reload(); };
$('#reloadBtn').onclick = async () => { if(rsPending())return toast('Simpan rapor atau gunakan Muat kelas sebelum menyegarkan data.');try { await reloadData(); toast('Data terbaru dimuat'); } catch (e) { toast('Gagal memuat: ' + e.message); } };
$('#undoBtn').onclick = doUndo; $('#toastBtn').onclick = doUndo;
$('#dlg').addEventListener('click', e => { if (e.target.id === 'dlg' && !$('#awalForm') && !$('#pinOk')) $('#dlg').classList.remove('show'); });

/* keluar otomatis setelah 30 menit tidak ada aktivitas untuk seluruh akun */
function jagaDiam(aktif) { if (!aktif) return; let t = Date.now(); ['click', 'keydown', 'touchstart', 'scroll'].forEach(ev => addEventListener(ev, () => t = Date.now(), { passive: true }));
  setInterval(async () => { if (Date.now() - t > 30 * 60000) { try { await flush(); } catch (e) { } if (!pending() || LS.set(qKey(), Q)) { S.pin=''; S.d=null; location.reload(); } else { toast('Antrean belum aman disimpan. Segera selesaikan sinkronisasi sebelum meninggalkan perangkat.'); } } }, 60000); }
