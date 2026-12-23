/* ===== Menu (muncul sesuai peran) ===== */
const SEMUA = PERAN;
const MENU = [
  { k: 'kepsek', t: 'Dasbor Kepala Sekolah', r: ['Kepala Sekolah', 'Admin Sistem'] },
  { sep: 'Data induk' },
  { k: 'siswa', t: 'Siswa', r: SEMUA },
  { k: 'guru', t: 'Guru, Tendik & DUK', r: ['Kurikulum', 'TU', 'Kepala Sekolah', 'Admin Sistem'] },
  { k: 'pegawai', t: 'Pegawai & Akun', r: ['Admin Sistem', 'TU', 'Kepala Sekolah'] },
  { k: 'rombel', t: 'Rombel & Penempatan', r: SEMUA },
  { k: 'mapel', t: 'Mata Pelajaran', r: SEMUA },
  { sep: 'Kurikulum' },
  { k: 'tugas', t: 'Pembagian Tugas', r: ['Kurikulum', 'Kepala Sekolah', 'Admin Sistem', 'Guru', 'TU'] },
  { k: 'tt', t: 'Tugas Tambahan', r: ['Kurikulum', 'Kepala Sekolah', 'Admin Sistem', 'TU', 'Guru'] },
  { k: 'sk', t: 'SK Pembagian Tugas', r: ['Kurikulum', 'Kepala Sekolah', 'Admin Sistem', 'TU'] },
  { k: 'abk', t: 'Analisis Beban Kerja', r: ['Kurikulum', 'Kepala Sekolah', 'Admin Sistem', 'TU'] },
  { k: 'jadwal', t: 'Jadwal Pelajaran', r: SEMUA },
  { k: 'perangkat', t: 'Perangkat Pembelajaran', r: ['Kurikulum', 'Kepala Sekolah', 'Admin Sistem', 'Guru'] },
  { k: 'skenario', t: 'Cadangan & Skenario', r: ['Kurikulum', 'Kepala Sekolah', 'Admin Sistem'] },
  { k: 'jurnal', t: 'Konfirmasi Kehadiran & Jurnal', r: ['Guru', 'Kurikulum', 'Wali Kelas', 'Kepala Sekolah', 'Admin Sistem'] },
  { k: 'nilai', t: 'Nilai & Leger', r: ['Guru', 'Kurikulum', 'Wali Kelas', 'Kepala Sekolah', 'Admin Sistem'] },
  { k: 'supervisi', t: 'Supervisi Akademik', r: ['Kurikulum', 'Kepala Sekolah', 'Admin Sistem', 'Guru'] },
  { k: 'ujian', t: 'Ujian / Asesmen', r: ['Kurikulum', 'Kepala Sekolah', 'Admin Sistem', 'Guru'] },
  { k: 'kokurikuler', t: 'Kokurikuler', r: ['Kurikulum', 'Guru', 'Wali Kelas', 'Kepala Sekolah', 'Admin Sistem'] },
  { k: 'lapwali', t: 'Laporan Wali Kelas (Rapat)', r: ['Kurikulum', 'Kepala Sekolah', 'Wali Kelas', 'Kesiswaan', 'BK', 'TU', 'Admin Sistem'] },
  { k: 'lw-tindak', t: 'Tindak Lanjut Rapat Wali Kelas', r: ['Kurikulum','Kepala Sekolah','Admin Sistem','Kesiswaan','BK','Sarpras','Humas','TU'] },
  { k: 'kalender', t: 'Kalender Akademik', r: SEMUA },
  { sep: 'Kesiswaan & BK' },
  { k: 'piket', t: 'Dasbor Guru Piket', r: ['Guru', 'Kurikulum', 'Kesiswaan', 'Kepala Sekolah', 'Admin Sistem', 'Wali Kelas', 'BK', 'TU'] },
  { k: 'kesiswaan', t: 'Tata Tertib & Prestasi', r: ['Kesiswaan', 'Kurikulum', 'OSIS', 'BK', 'Wali Kelas', 'Guru', 'Kepala Sekolah', 'Admin Sistem'] },
  { k: 'ekskul', t: 'Ekstrakurikuler & OSIS', r: ['Kesiswaan', 'OSIS', 'Guru', 'Kepala Sekolah', 'Admin Sistem'] },
  { k: 'bk', t: 'Layanan BK (rahasia)', r: ['BK', 'Kepala Sekolah', 'Admin Sistem'] },
  { k: 'bk-terusan', t: 'Laporan administratif BK', r: ['BK','TU','Kesiswaan','Kurikulum','Kepala Sekolah'], kunci: true },
  { sep: 'Sarana & layanan' },
  { k: 'sarpras', t: 'Sarpras, Lab & Perpustakaan', r: ['Sarpras', 'Lab IPA', 'Lab Komputer', 'Perpustakaan', 'Guru', 'Kepala Sekolah', 'Admin Sistem'] },
  { sep: 'Humas' },
  { k: 'humas-sop', t: 'SOP Digital Humas', r: ['Humas','Kepala Sekolah'], kunci: 1 },
  { k: 'humas-laporan', t: 'Laporan Kegiatan Humas', r: ['Humas','Kepala Sekolah'], kunci: 1 },
  { k: 'humas-center', t: 'Humas Control Center', r: ['Humas','Kepala Sekolah'], kunci: 1 },
  { k: 'humas-layanan', t: 'Aspirasi & Survei', r: ['Humas','Kepala Sekolah'], kunci: 1 },
  { k: 'humas-admin', t: 'Administrasi Humas', r: ['Humas','Kepala Sekolah'], kunci: 1 },
  { k: 'humas-publikasi', t: 'Publikasi & Dokumentasi', r: ['Humas','Kepala Sekolah'], kunci: 1 },
  { k: 'surat-humas', t: 'Persuratan Humas', r: ['Humas','TU','Kepala Sekolah'], kunci: 1 },
  { k: 'kas', t: 'Kas Humas (input)', r: ['Humas', 'Petugas Kas', 'Pemeriksa Kas', 'Kepala Sekolah'], kunci: 1 },
  { k: 'kaslap', t: 'Laporan & Grafik Kas', r: ['Humas','Petugas Kas','Pemeriksa Kas','Kepala Sekolah'], kunci: 1 },
  { sep: 'Bidang' },
  { k: 'surat-tu', t: 'Register Surat TU', r: ['TU', 'Kepala Sekolah', 'Admin Sistem'] },
  { sep: 'Tata Usaha' },
  { k: 'tu-dash', t: 'Dasbor Koordinator TU', r: ['TU', 'Kepala Sekolah', 'Admin Sistem'] },
  { k: 'kepeg', t: 'Kepegawaian', r: ['TU', 'Kepala Sekolah'] },
  { k: 'gaji', t: 'Gaji & Insentif (rahasia)', r: ['TU', 'Bendahara', 'Kepala Sekolah'], kunci: 1 },
  { k: 'tu-siswa', t: 'Administrasi Kesiswaan TU', r: ['TU', 'Kepala Sekolah'] },
  { k: 'dapodik-op', t: 'Operator Dapodik', r: ['TU', 'Kepala Sekolah', 'Admin Sistem'] },
  { k: 'persuratan', t: 'Persuratan & Pengarsipan', r: ['TU', 'Kepala Sekolah', 'Admin Sistem'] },
  { k: 'template', t: 'Template Dokumen', r: ['TU', 'Kepala Sekolah', 'Kurikulum', 'Admin Sistem'] },
  { k: 'kepeg-saya', t: 'Kepegawaian Saya (cuti, rekap)', r: SEMUA },
  { k: 'dokumen', t: 'Document Center', r: SEMUA },
  { k: 'alur', t: 'Pengajuan & Persetujuan', r: SEMUA },
  { k: 'tu', t: 'Layanan TU (nomor, disposisi, mutasi)', r: SEMUA },
  { k: 'rapat', t: 'Rapat & Daftar Hadir', r: SEMUA },
  { k: 'b-tu', t: 'Tata Usaha', r: ['TU', 'Kepala Sekolah', 'Admin Sistem'] },
  { k: 'b-kurikulum', t: 'Kurikulum', r: ['Kurikulum', 'Guru', 'Wali Kelas', 'Kepala Sekolah', 'Admin Sistem'] },
  { k: 'b-kesiswaan', t: 'Kesiswaan & BK', r: ['Kesiswaan', 'OSIS', 'BK', 'Wali Kelas', 'Kepala Sekolah', 'Admin Sistem'] },
  { k: 'b-sarpras', t: 'Sarpras, Lab & Perpus', r: ['Sarpras', 'Lab IPA', 'Lab Komputer', 'Perpustakaan', 'Kepala Sekolah', 'Admin Sistem'] },
  { k: 'b-humas', t: 'Humas', r: ['Humas', 'Petugas Kas', 'Pemeriksa Kas', 'Kepala Sekolah', 'Admin Sistem'] },
  { k: 'b-bos', t: 'BOS', r: ['Bendahara', 'Kepala Sekolah', 'Admin Sistem'] },
  { sep: 'Pimpinan & sistem' },
  { k: 'sistem', t: 'Tahun Pelajaran & Pemeliharaan', r: ['Admin Sistem', 'Kesiswaan', 'Kurikulum', 'TU', 'Kepala Sekolah'] },
  { k: 'menu-atur', t: 'Menu & Hak Akses', r: ['Admin Sistem', 'Kepala Sekolah'] },
  { k: 'admin-center', t: 'Admin Control Center', r: ['Admin Sistem'] },
  { k: 'development', t: 'LIMATA Development Center', r: ['Admin Sistem'], kunci: 1 },
  { k: 'setuju', t: 'Persetujuan Peran', r: ['Kepala Sekolah', 'Admin Sistem'] },
  { k: 'log', t: 'Log Aktivitas', r: ['Kepala Sekolah', 'Admin Sistem'] },
  { k: 'atur', t: 'Pengaturan Sekolah', r: ['Admin Sistem', 'Kepala Sekolah', 'Kurikulum'] },
  { k: 'akun', t: 'Akun Saya', r: SEMUA }
];
const VIEWS = {};
let cur = 'beranda';
/* Dynamic Menu Builder: config 'menuAtur' = { sembunyi:[k], label:{k:teks}, peran:{k:[peran]}, urut:{k:angka} }.
   Hanya mengatur tampilan menu; hak baca/tulis data tetap diperiksa server. Menu terkunci (kunci) tidak bisa dibuka untuk peran lain. */
const menuAtur = () => { try { return JSON.parse(cfg('menuAtur') || '{}') || {}; } catch (e) { return {}; } };
const rMenu = m => { const o = (menuAtur().peran || {})[m.k]; return Array.isArray(o) && o.length && !m.kunci ? o : m.r; };
const UJI_MENU = ['piket', 'kesiswaan', 'lapwali', 'lw-tindak', 'bk', 'bk-terusan'];
const ujiCoba = () => !!(menuAtur().uji || {}).aktif;
function sesuaiTugasTU(k) {
  if(!has('TU') || has('Kepala Sekolah') || isAdmin()) return true;
  const bidang={pegawai:'kepegawaian',kepeg:'kepegawaian',gaji:'kepegawaian','tu-siswa':'kesiswaan','dapodik-op':'dapodik',persuratan:'persuratan','surat-tu':'persuratan','surat-humas':'persuratan',lapwali:'kesiswaan'}[k];
  if(!bidang || bisaSub(bidang))return true;
  return (k==='gaji'&&has('Bendahara')) || (k==='surat-humas'&&has('Humas')) ||
    (k==='lapwali'&&has('Wali Kelas','Kurikulum','BK','Kesiswaan'));
}
const lihatMenu = m => { if(!sesuaiTugasTU(m.k))return false; const A = menuAtur(); if ((A.sembunyi || []).includes(m.k) && !isAdmin()) return false; if (ujiCoba() && !isAdmin() && !has('Kepala Sekolah', 'Kurikulum') && !((A.uji || {}).menu || UJI_MENU).includes(m.k)) return false; if(m.k==='b-bos' && has('TU') && (bisaSub('bos') || bisaSub('bop')))return true; const r = rMenu(m); return m.kunci ? has(...r) : isAdmin() || has(...r); };
const judulMenu = m => (menuAtur().label || {})[m.k] || m.t;
function menuTampil() { const U = menuAtur().urut || {}, out = []; let blok = []; const flush = () => { blok.map((m, i) => [m, U[m.k] ?? i]).sort((a, b) => a[1] - b[1]).forEach(x => out.push(x[0])); blok = []; };
  MENU.forEach(m => { if (m.sep) { flush(); out.push(m); } else blok.push(m); }); flush(); return out; }
const boleh = k => k === 'beranda' || MENU.some(m => m.k === k && lihatMenu(m));

/* Admin: navigasi ringkas per bidang. Hak akses tetap memakai lihatMenu(). */
const ADMIN_NAV_GROUPS = ['Data induk', 'Kurikulum', 'Kesiswaan & BK', 'Sarana & layanan', 'Humas', 'Tata Usaha', 'BOS & BOP', 'Pimpinan & sistem'];
const ADMIN_NAV_MOVE = { 'bk-terusan': 'Kesiswaan & BK', 'surat-tu': 'Tata Usaha', 'b-tu': 'Tata Usaha', 'b-kurikulum': 'Kurikulum', 'b-kesiswaan': 'Kesiswaan & BK', 'b-sarpras': 'Sarana & layanan', 'b-humas': 'Humas', 'b-bos': 'BOS & BOP' };
function adminMenuGroups() {
  const groups = new Map(ADMIN_NAV_GROUPS.map(g => [g, []])); const direct = []; let sep = '';
  menuTampil().forEach(m => {
    if (m.sep) { sep = m.sep; return; }
    if (!lihatMenu(m)) return;
    if (m.k === 'kepsek' || m.k === 'akun') { direct.push(m); return; }
    const g = ADMIN_NAV_MOVE[m.k] || (sep === 'Bidang' ? 'Tata Usaha' : sep) || 'Pimpinan & sistem';
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(m);
  });
  return { groups, direct };
}

/* Aset raster 3D yang disetujui, 16 tile WebP. Ikon bidang menjadi fallback submenu hingga aset khusus disetujui. */
const ADMIN_GROUP_ART = {'Data induk':2,'Kurikulum':3,'Kesiswaan & BK':4,'Sarana & layanan':5,'Humas':6,'Tata Usaha':7,'BOS & BOP':8,'Pimpinan & sistem':9};
const ADMIN_LINK_ART = {beranda:0,kepsek:1,akun:10,pegawai:10,guru:10,siswa:4,rombel:4,kepeg:10,'kepeg-saya':10,dokumen:2,alur:7,rapat:7,lapwali:7,'lw-tindak':7,kas:8,kaslap:8,gaji:8,'b-bos':8,'b-kurikulum':3,'b-kesiswaan':4,'b-sarpras':5,'b-humas':6,'b-tu':7,log:1,development:9,atur:9,'admin-center':9};
function adminArt(n) { return Number.isInteger(n) && n >= 0 && n < 16 ? `<span class="limata-nav-art art-${n}" aria-hidden="true"></span>` : ''; }

function adminNavHtml(mobile = false) {
  const { groups, direct } = adminMenuGroups();
  const link = (m, label) => `<a href="#${m.k}" data-k="${m.k}"${mobile ? ' data-mh="1"' : ''}>${adminArt(ADMIN_LINK_ART[m.k] ?? ADMIN_GROUP_ART[label] ?? 7)}<span class="admin-nav-label">${esc(judulMenu(m))}</span></a>`;
  const current = location.hash.slice(1) || 'beranda';
  return `<a href="#beranda" data-k="beranda"${mobile ? ' data-mh="1"' : ''}>${adminArt(0)}<span class="admin-nav-label">Beranda</span></a>`
    + direct.filter(m => m.k !== 'akun').map(m=>link(m)).join('')
    + [...groups].filter(([, list]) => list.length).map(([label, list]) =>
      `<details class="admin-nav-group" name="${mobile ? 'admin-menu-hp' : 'admin-menu-side'}"${list.some(m => m.k === current) ? ' open' : ''}><summary>${adminArt(ADMIN_GROUP_ART[label])}<span class="admin-nav-label">${esc(label)}</span></summary><div class="admin-nav-children">${list.map(m=>link(m,label)).join('')}</div></details>`).join('')
    + direct.filter(m => m.k === 'akun').map(m=>link(m)).join('');
}
let navActiveRoute = null;
function syncAdminNav(route) {
  const nav = $('#nav');
  if (!nav.classList.contains('admin-nav')) return;
  const active = [...nav.querySelectorAll('a[data-k]')].find(a => a.dataset.k === route);
  const group = active && active.closest('.admin-nav-group');
  nav.querySelectorAll('.admin-nav-group').forEach(d => d.classList.toggle('active-group', d === group));
  if (route !== navActiveRoute) {
    nav.querySelectorAll('.admin-nav-group').forEach(d => { d.open = d === group; });
    navActiveRoute = route;
  }
}

const menuAkun = $('#akunMenu'), layarKecil = window.matchMedia('(max-width:860px)');
function posisiAkun(){
  menuAkun.open=false;
  if(layarKecil.matches) $('#mobileHead').append(menuAkun);
  else $('.top .btns').before(menuAkun);
}
layarKecil.addEventListener('change',posisiAkun);
document.addEventListener('click',e=>{
  if(menuAkun.open && !menuAkun.contains(e.target)) menuAkun.open=false;
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menuAkun.open){menuAkun.open=false;$('#akunToggle').focus();}
});
menuAkun.addEventListener('focusout',e=>{
  if(e.relatedTarget && !menuAkun.contains(e.relatedTarget)) menuAkun.open=false;
});
function pasangMenuAkun(){
  posisiAkun();
  if(!S.peran.includes(S.fokus)) S.fokus='';
  const aktif = S.as ? 'Pratinjau · '+S.as : peranAktif().join(' · ');
  $('#akunNama').textContent=S.nama;
  $('#akunPeran').textContent=aktif;
  $('#akunInisial').textContent=S.nama.trim().split(/\s+/).slice(0,2).map(k=>k[0]).join('').toUpperCase();
  $('#akunToggle').setAttribute('aria-label','Menu akun, '+S.nama+', '+aktif);
  $('#who').innerHTML = `<b>${esc(S.nama)}</b><br><span class="mut">${esc(aktif)}</span><br><span class="mut small">TP ${esc(tpAktif())} ${esc(cfg('sem'))}</span>${adminAsli() ? `<label class="f" style="margin-top:8px">Pratinjau admin<select id="asSel"><option value="">Admin Sistem (semua menu)</option>${PERAN.filter(r => r !== 'Admin Sistem').map(r => `<option ${S.as === r ? 'selected' : ''}>${r}</option>`).join('')}</select></label>` : ''}`;
  document.getElementById('fokusWrap31')?.remove();
  if(!S.as && S.peran.length>1){
    $('#akunPilih').insertAdjacentHTML('afterbegin',`<label id="fokusWrap31" class="f">Ganti peran<select id="fokus31"><option value="">Semua peran saya</option>${S.peran.map(r=>`<option ${r===S.fokus?'selected':''}>${esc(r)}</option>`).join('')}</select></label>`);
    $('#fokus31').onchange=e=>{
      if((e.target.value && !S.peran.includes(e.target.value)) || pending() || flushing || !rsLeave()){e.target.value=S.fokus||'';toast('Selesaikan penyimpanan terlebih dahulu.');return;}
      S.fokus=e.target.value;location.hash='beranda';startApp();$('#akunToggle').focus();
    };
  }
  $('#asSel') && ($('#asSel').onchange = e => { if(!rsLeave()){e.target.value=S.as;return;} S.as = e.target.value; location.hash = 'beranda'; startApp(); toast(S.as ? 'Pratinjau: tampilan untuk peran ' + S.as : 'Kembali ke tampilan Admin Sistem'); });
}
function startApp() {
  document.body.classList.toggle('kurikulum-jp',has('Kurikulum'));
  $('#login').hidden = true; $('#app').hidden = false;
  pasangMenuAkun();
  $('#nav').classList.toggle('admin-nav', (isAdmin() || has('Kurikulum')) && !pengurusOsis()); navActiveRoute = null;
  if (pengurusOsis()) { $('#nav').innerHTML = '<a href="#osis-catat" data-k="osis-catat" class="on">Catatan OSIS</a>'; location.hash = 'osis-catat'; setSync(); updUndo(); render(); if (pending()) scheduleFlush(500); return; }
  let html = '<a href="#beranda" data-k="beranda">Beranda</a>', sep = '';
  menuTampil().forEach(m => { if (m.sep) { sep = m.sep; return; } if (!lihatMenu(m)) return; if (sep) { html += `<div class="sep">${sep}</div>`; sep = ''; } html += `<a href="#${m.k}" data-k="${m.k}">${esc(judulMenu(m))}</a>`; });
  $('#nav').innerHTML = (isAdmin() || has('Kurikulum')) ? adminNavHtml() : html;
  pasangCari(); $('#cariMenu').value=''; $('#cariHasil').hidden=true; pasangLonceng();
  $('#asBar') && $('#asBar').remove();
  if (S.as) { const bar = document.createElement('div'); bar.id = 'asBar'; bar.className = 'note warn'; bar.style.margin = '0'; bar.innerHTML = `Pratinjau: Ibu/Bapak sedang melihat LIMATA sebagai <b>${esc(S.as)}</b>. Simulasi menu dan tampilan; penyimpanan dan tindakan server diblokir. <button class="btn sm" id="asOff">Kembali ke Admin Sistem</button>`; $('main').prepend(bar); $('#asOff').onclick = () => { S.as = ''; startApp(); }; }
  setSync(); updUndo(); render(); if (!S.as && pending()) scheduleFlush(500);
}
let RENDERING = false;
let tLonceng = null;
function render() {
  if(rsPending()&&cur==='nilai'){
    if(location.hash==='#nilai'&&LS.get('nlTab','')==='rapor')return;
    if(!rsLeave()){
      history.replaceState(null,'','#nilai');LS.set('nlTab','rapor');return;
    }
  }
  if (RENDERING) return; RENDERING = true; clearTimeout(tLonceng); tLonceng = setTimeout(() => { try { perbaruiLonceng(); } catch (e) { } }, 900);
  try {
    const fa = document.activeElement; if (fa && fa !== document.body && $('#view').contains(fa)) fa.blur();
    cur = location.hash === '#wali' ? 'beranda' : location.hash.slice(1) || 'beranda'; if (!VIEWS[cur] || !boleh(cur)) cur = 'beranda'; if (pengurusOsis()) cur = 'osis-catat';
    $$('#nav a').forEach(a => { const on = a.dataset.k === cur; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    syncAdminNav(cur);
    const h = new Date().getHours(), salam = h < 11 ? 'pagi' : h < 15 ? 'siang' : h < 18 ? 'sore' : 'malam';
    $('#hello').innerHTML = `Selamat ${salam}, <span class="name">${esc(S.nama)}</span>`;
    $('#sub').textContent = `Tahun pelajaran ${tpAktif()} · ${cfg('sem') ? 'Semester ' + cfg('sem') + ' · ' : ''}${tglID(todayISO())}`;
    try { VIEWS[cur]($('#view')); if(['lapwali','kesiswaan','bk'].includes(cur))plLintas($('#view')); } catch (e) { console.error(e); $('#view').innerHTML = `<div class="sheet"><h2>Terjadi kesalahan</h2><p class="mut">${esc(e.message)}</p></div>`; }
  } finally { RENDERING = false; }
}
window.addEventListener('hashchange', () => S.d && render());
const viewOnly = t => `<div class="note small" style="margin-bottom:12px">Peran Anda dapat melihat data ini. Penambahan, impor, dan perubahan dilakukan oleh <b>${esc((TULIS[t] || []).join(' / '))}</b>.</div>`;

/* ===== Beranda ===== */
const anggotaTP = (tp = tpAktif()) => live('anggota').filter(a => a.tp === tp);
const siswaAktif = () => live('siswa').filter(s => (s.status || 'Aktif') === 'Aktif');
function berandaHariIni() {
  if (!S.d || !('presensi' in S.d)) return '';
  const t = todayISO(), h = hariDari(t), libur = hariLibur(t), piketSaya = !libur && petugasPiket(h).includes(S.id), ajar = libur ? [] : jadwalPada(t).filter(x => x.guruId === S.id && x.hari === h).sort((a, b) => a.jam - b.jam), ganti = libur ? [] : pgHari(t).filter(x => x.penggantiId === S.id);
  const rbN = Object.fromEntries(rombelTP().map(r => [r.id, r.nama])), P = presHari(t), G = agHari(t), lihatSemua = isAdmin() || has('Kepala Sekolah', 'Kurikulum', 'Kesiswaan');
  const bag = [];
  if (piketSaya) bag.push(`<div class="note warn">Hari ini Bapak/Ibu bertugas <b>piket</b>. <a href="#piket">Buka Dasbor Guru Piket</a> untuk mencatat kehadiran siswa dan guru.</div>`);
  if (ganti.length) bag.push(`<div class="note">Hari ini Bapak/Ibu menjadi <b>guru pengganti</b>: ${ganti.sort((a, b) => a.jam - b.jam).map(x => `jam ${x.jam} kelas ${esc(rbN[x.rombelId] || '?')} (${esc(mapelOf(x.mapelId).kode || '')}, menggantikan ${esc(userName(x.guruId))})${x.ket ? ' – ' + esc(x.ket) : ''}`).join('; ')}.</div>`);
  const dsp = 'disposisi' in S.d ? live('disposisi').filter(d => String(d.kepada).split(',').includes(S.id) && d.status !== 'Selesai') : [];
  if (dsp.length) bag.push(`<div class="note">Ada <b>${dsp.length}</b> disposisi surat untuk Bapak/Ibu yang belum selesai. <a href="#tu">Buka</a></div>`);
  if ('kalender' in S.d) { const sp = isoLokal(new Date(Date.now() + 7 * 864e5)), ag = agendaKalender(t, sp).filter(k => (k.selesai || k.mulai) >= t && k.mulai <= sp).sort((a, b) => a.mulai.localeCompare(b.mulai)); if (ag.length) bag.push(`<p class="small">Agenda 7 hari ke depan: ${ag.map(k => `<b>${esc(tgl2(k.mulai))}</b> ${esc(labelAgenda(k))}`).join(' · ')} <a href="#kalender">Kalender</a></p>`); }

  if ('rapat' in S.d) live('rapat').filter(r => r.tanggal === t).forEach(r => { const ikut = pesertaRapat(r).some(g => g.id === S.id), h = hadirRapat(r.id)[S.id]; if (ikut && !(h && h.status)) bag.push(`<div class="note">Hari ini ada rapat <b>${esc(r.acara)}</b> pukul ${esc(r.mulai)} di ${esc(r.tempat)}. <a href="#rapat">Isi kehadiran</a></div>`); });
  if (ajar.length) bag.push(`<p class="small">Jadwal mengajar Anda hari ini (${esc(h)}): ${ajar.map(x => `<b>${x.jam}</b> ${esc(rbN[x.rombelId] || '')} ${esc(kodeMapel(x.mapelId))}`).join(' · ')}</p>`);
  if (lihatSemua && (P.length || G.length)) bag.push(`<p class="small">Hari ini: ${G.length} guru tidak hadir · ${ST_SIS.map(([k, l]) => `${P.filter(x => x.status === k).length} ${l.toLowerCase()}`).join(', ')}. <a href="#piket">Rincian</a></p>`);
  return bag.join('');
}
// Beranda satu akun dengan tugas mengajar dan kelas binaan.
function berandaWali(el) {
  const tabel = ['rombel','siswa','presensi','pulang','kalender','konfirmasiJP','presMapel'];
  if (tabel.map(k => S.d[k]).some(rows => BELUM.has(rows))) {
    el.innerHTML = '<p class="note">Memuat kelas binaan…</p>'; return;
  }
  const kelas = rombelTP().filter(r => r.waliId === S.id);
  if (!kelas.length) {
    el.innerHTML = '<div class="sheet">Belum ada kelas binaan yang ditetapkan untuk tahun pelajaran ini.</div>';
    return;
  }
  el.innerHTML = `<section class="sheet wkPanel">
    <div class="row"><label class="f">Kelas binaan<select id="wkKelas">${kelas.map(r => `<option value="${esc(r.id)}">${esc(r.nama)}</option>`).join('')}</select></label>
    <label class="f">Tanggal<input type="date" id="wkTanggal" value="${todayISO()}"></label></div>
    <button class="btn pri" id="waliOpen" style="margin-top:14px">Kendali kelas · Nilai dan pembinaan</button>
    <div id="wkPantau" aria-live="polite"></div>
    ${boleh('lapwali') ? '<a class="btn" href="#lapwali">Laporan wali kelas untuk rapat →</a>' : ''}
  </section>`;
  const pilih = $('#wkKelas'), tanggal = $('#wkTanggal'), box = $('#wkPantau');
  $('#waliOpen').onclick = waliOpen;
  function tampil() {
    const r = kelas.find(k => k.id === pilih.value), t = tanggal.value;
    if (!r || !t) { box.textContent = 'Pilih kelas dan tanggal.'; return; }
    if (!['siswa','presensi'].every(k => k in S.d)) {
      box.textContent = 'Data kelas atau presensi belum tersedia.'; return;
    }
    const siswa = siswaAktif().filter(s => s.kelas === r.nama).sort(urutNama);
    const nama = new Map(siswa.map(s => [s.id, s.nama]));
    const catatan = new Map(presHari(t).filter(p => nama.has(p.siswaId) && p.kelas === r.nama && p.status).map(p => [p.siswaId,p.status]));
    const pulang = plHari(t).filter(p => p.jenis === 'sekolah' || (p.rid === r.id && (!p.sid || nama.has(p.sid))));
    const keluar = jpRekap().filter(x => x.tanggal === t && x.rombelId === r.id && x.status === 'X' && nama.has(x.siswaId));
    const libur = hariLibur(t);
    box.innerHTML = `<h2>Kelas ${esc(r.nama)} · ${siswa.length} siswa</h2>
      <p class="small mut">${esc(tglID(t))}${libur ? ' · ' + esc(libur.nama) : ''}</p>
      <h3>Presensi harian</h3>
      <div class="wkAngka">${ST_SIS.map(([kode,label]) => `<div><b>${[...catatan.values()].filter(k => k === kode).length}</b>${label}</div>`).join('')}</div>
      ${!catatan.size ? '<p class="mut small">Belum ada catatan presensi khusus pada tanggal ini.</p>' : ''}
      ${keluar.length ? '<h3>Tidak di kelas saat pelajaran</h3>' + keluar.map(x => `<p>${esc(nama.get(x.siswaId))} · JP ${esc(x.jam)}</p>`).join('') : ''}
      <h3>Pulang cepat</h3>
      ${!('pulang' in S.d) ? '<p>Data belum tersedia.</p>' : pulang.length ? pulang.map(p => `<p>${esc(p.sid ? nama.get(p.sid) : p.jenis === 'sekolah' ? 'Seluruh sekolah' : 'Kelas ' + r.nama)} · ${esc(p.waktu)} WIB</p>`).join('') : '<p class="mut small">Belum ada izin siswa atau perubahan jam pulang.</p>'}
      <details ${catatan.size ? 'open' : ''}><summary>Daftar siswa · ${siswa.length}</summary>
      <table><thead><tr><th>Nama siswa</th><th>Catatan</th></tr></thead><tbody>${siswa.map(s => `<tr><td>${esc(s.nama)}</td><td>${catatan.has(s.id) ? esc(stNama(catatan.get(s.id))) : '—'}</td></tr>`).join('')}</tbody></table></details>`;
  }
  pilih.onchange = tanggal.onchange = tampil;
  tampil();
}
VIEWS.beranda = el => {
  if (S.as || !has('Wali Kelas')) return berandaUmum(el);
  const guru = has('Guru'), wali = location.hash === '#wali' || S.fokus === 'Wali Kelas' || S.peran.length === 1;
  el.innerHTML = `<nav class="wkTabs" aria-label="Tugas saya">
    ${S.peran.length > 1 && S.fokus !== 'Wali Kelas' ? `<a href="#beranda" ${!wali ? 'aria-current="page"' : ''}>${guru && !has('Kurikulum') ? 'Guru Mapel' : 'Beranda'}</a>` : ''}
    <a href="#wali" ${wali ? 'aria-current="page"' : ''}>Wali Kelas</a></nav><div id="wkIsi"></div>`;
  if (wali) berandaWali($('#wkIsi')); else berandaUmum($('#wkIsi'));
};
function berandaUmum(el) {
  el.innerHTML='<div id="aksi34" class="sheet"></div><div id="isi34"></div>';
  const prioritas={
    'Admin Sistem':['pegawai','setuju','log'], 'Kepala Sekolah':['kepsek','setuju','lapwali'],
    Kurikulum:['jadwal','tugas','tt'], Guru:['jurnal','nilai','jadwal'], 'Wali Kelas':['lapwali'],
    BK:['bk','bk-terusan'], Kesiswaan:['kesiswaan','piket','ekskul'], Sarpras:['sarpras','lw-tindak'],
    Humas:['humas-center','surat-humas','kaslap'], OSIS:['ekskul','kesiswaan'],
    Perpustakaan:['sarpras'], 'Lab IPA':['sarpras'], 'Lab Komputer':['sarpras'],
    Bendahara:['b-bos','gaji'], 'Petugas Kas':['kas','kaslap'], 'Pemeriksa Kas':['kaslap','kas'],
    TU:['tu-dash','surat-tu','kepeg','tu-siswa','dapodik-op','persuratan','b-bos']
  };
  const keys=peranAktif().flatMap(r=>prioritas[r]||[]);
  if(has('Guru') && petugasPiket(hariDari(todayISO())).includes(S.id))keys.unshift('piket');
  const links=uniq(keys).filter(k=>boleh(k)&&VIEWS[k]);
  const bidang=has('TU')?SUB_TU.filter(([k])=>subTU().includes(k)).map(x=>x[1]):[];
  const tunggu=has('Kepala Sekolah','Admin Sistem')?live('pengajuan').filter(a=>a.status==='Menunggu').length:0;
  $('#aksi34').innerHTML=`<strong>${esc(peranAktif().join(' · '))}</strong>
    ${bidang.length?'<p class="mut small">'+esc(bidang.join(' · '))+'</p>':''}
    <div class="btns" style="margin-top:10px">${links.map(k=>`<a class="btn sm" href="#${k}">${esc(judulMenu(MENU.find(m=>m.k===k)))}${k==='setuju' && tunggu?' ('+tunggu+')':''}</a>`).join('')}</div>`;
  $('#aksi34').hidden=!links.length;
  isiBeranda34($('#isi34'));
}
function isiBeranda34(el) {
  if(has('Kurikulum') && boleh('jurnal') && 'konfirmasiJP' in S.d){
    el.innerHTML='<div id="jpDash"></div><div id="jpMine"></div><div class="sheet" id="jpNotice"></div>';
    jpDashboard($('#jpDash'));
    if(jpSlots(todayISO()).some(x=>x.guru===S.id))jpGuru($('#jpMine'));
    $('#jpNotice').innerHTML=berandaHariIni();
    return;
  }
  const sa = siswaAktif(), terpasang = new Set(anggotaTP().map(a => a.siswaId)), belum = sa.filter(s => !terpasang.has(s.id)).length;
  const peg = (S.d.users || []).filter(u => u.aktif !== '0'), akun = peg.filter(u => peranOf(u).length);
  const rb = live('rombel').filter(r => r.tp === tpAktif());
  const tunggu = live('pengajuan').filter(q => q.status === 'Menunggu');
  const tiles = MENU.filter(m => m.k && m.k.startsWith('b-') && boleh(m.k)).map(m => { const b = BIDANG[m.k]; return `<a class="card tile ${b.c}" href="#${m.k}"><small>${esc(b.tahap)}</small><b style="font-size:1.25rem">${esc(m.t)}</b><span class="small">${esc(b.ringkas)}</span></a>`; }).join('');
  el.innerHTML = `<div class="sheet"><span class="pill">Data induk · TP ${esc(tpAktif())}</span>
   <div class="cards" style="margin-bottom:12px"><a class="card tile c-lilac" href="#siswa"><small>Siswa aktif</small><b>${sa.length.toLocaleString('id-ID')}</b><small>${live('siswa').length - sa.length} mutasi/lulus/keluar</small></a>
   <a class="card tile c-blue" href="#rombel"><small>Rombel ${esc(tpAktif())}</small><b>${rb.length}</b><small>${belum ? belum + ' siswa belum punya rombel' : 'semua siswa sudah ditempatkan'}</small></a>
   <a class="card tile c-mint" href="#${boleh('pegawai') ? 'pegawai' : 'beranda'}"><small>Pegawai aktif</small><b>${peg.length}</b><small>${akun.length} punya akun LIMATA</small></a>
   <a class="card tile c-peach" href="#mapel"><small>Mata pelajaran</small><b>${live('mapel').length}</b></a></div>
   ${berandaHariIni()}
   ${tunggu.length && has('Kepala Sekolah') ? `<div class="note warn">Ada <b>${tunggu.length}</b> pengajuan peran menunggu persetujuan Bapak/Ibu. <a href="#setuju">Buka Persetujuan Peran</a></div>` : ''}
   ${tunggu.length && isAdmin() && !has('Kepala Sekolah') ? `<div class="note">${tunggu.length} pengajuan peran sensitif sedang menunggu persetujuan Kepala Sekolah.</div>` : ''}
   ${!live('siswa').length && can('siswa') ? '<div class="note">Mulai dengan mengimpor data siswa dari Excel di menu <a href="#siswa">Siswa</a>.</div>' : ''}
   ${!peg.length && isAdmin() ? '<div class="note">Mulai dengan menambahkan pegawai dan memberi peran di menu <a href="#pegawai">Pegawai & Akun</a>.</div>' : ''}</div>
   ${tiles ? `<div class="sheet"><span class="pill">Bidang Anda</span><div class="cards">${tiles}</div><p class="small mut" style="margin-top:12px">Semua bidang memakai data induk yang sama: siswa, pegawai, rombel, dan mapel cukup diisi sekali.</p></div>` : ''}`;
  el.querySelectorAll('a.tile').forEach(a=>{
    if(!boleh(a.hash.slice(1)))a.remove();
  });
  if(has('Guru','Wali Kelas') && boleh('jurnal') && 'konfirmasiJP' in S.d){
    const box=document.createElement('div');el.prepend(box);jpGuru(box);
  }
}

/* ===== Peta bidang (alur dari Peta Alur LIMATA; dibangun bertahap) ===== */
const BIDANG = {
  'b-tu': { tahap: 'Tahap 1 · data induk sudah jalan', c: 'c-lilac', ringkas: 'Sumber data siswa & pegawai, surat, arsip', pakai: ['Siswa (data induk)', 'Pegawai (data induk)'],
    alur: ['Kelola data induk siswa dan pegawai, termasuk impor Excel dengan preview dan batal batch.', 'Mutasi siswa: status berubah (Mutasi/Lulus/Keluar), riwayat tetap tersimpan.', 'Register surat masuk dan keluar: arah, nomor, tanggal, pihak, perihal.', 'Disposisi surat dan penomoran otomatis.', 'Arsip dokumen pegawai dan siswa.', 'Siswa lulus diteruskan ke Humas sebagai alumni.'] },
  'b-kurikulum': { tahap: 'Tahap 2 · pembagian tugas & ABK sudah jalan', c: 'c-blue', ringkas: 'Tugas mengajar, jadwal, jurnal, nilai, ujian', pakai: ['Siswa & rombel', 'Pegawai (guru)', 'Mapel'],
    alur: ['Pembagian tugas: guru + rombel + mapel.', 'Jadwal pelajaran per hari dan JP, dengan cek bentrok guru/rombel.', 'Guru mengonfirmasi presensi per pertemuan, jurnal opsional (H/S/I/A), dan nilai per penilaian.', 'Wali kelas melihat nilai semua mapel dan rekap presensi kelasnya.', 'Ujian: peserta per rombel, nomor ujian otomatis, ruang & kapasitas, kursi campur dua rombel.', 'Cetak perlengkapan ujian (UJN-03 s.d. UJN-23): jadwal, pengawas, daftar hadir, denah, kartu, nomor meja, label, serah terima, kejadian khusus, susulan.', 'Rapor, supervisi, kalender akademik.'] },
  'b-kesiswaan': { tahap: 'Tahap 3', c: 'c-pink', ringkas: 'Prestasi, pelanggaran, OSIS, ekskul, BK', pakai: ['Siswa & rombel', 'Wali kelas'],
    alur: ['Kesiswaan/OSIS mencatat pelanggaran atau prestasi (status Draft).', 'Kesiswaan memverifikasi catatan orang lain; pembuat tidak memverifikasi sendiri.', 'Kepala Sekolah melihat yang sudah terverifikasi; prestasi diteruskan ke Humas dan rapor.', 'BK mencatat konseling secara rahasia; hanya guru BK yang bersangkutan yang melihat.', 'Ekstrakurikuler, MPLS, pembinaan, komunikasi orang tua.', 'Sambungan ke aplikasi OSIS LIMATA yang sudah berjalan.'] },
  'b-sarpras': { tahap: 'Tahap 4', c: 'c-mint', ringkas: 'Aset, ruang, kerusakan, lab, perpustakaan', pakai: ['Pegawai penanggung jawab', 'Siswa peminjam', 'Jadwal (Kurikulum)'],
    alur: ['Sarpras mendaftarkan aset: kode, nama, unit, lokasi, kondisi.', 'Unit melaporkan kerusakan; Sarpras memperbarui kondisi (Baik/Rusak ringan/Rusak berat).', 'Ruang dipakai Kurikulum untuk jadwal dan ujian.', 'Perpustakaan: judul & eksemplar, peminjaman, pengembalian, kunjungan.', 'Lab IPA: alat, bahan, stok, keselamatan, jadwal & jurnal praktikum.', 'Lab Komputer: aset PC, denah, alokasi siswa, pemeliharaan.'] },
  'b-humas': { tahap: 'Tahap 5', c: 'c-peach', ringkas: '4 dana, buku kas, kemitraan, alumni', pakai: ['Prestasi (Kesiswaan)', 'Siswa lulus (TU)', 'Kalender'],
    alur: ['Empat dana terpisah: Amal Selasa, Pemerataan Sertifikasi, Komisi dan Kompensasi, Dana Sosial. Tidak ada pemotongan otomatis.', 'Saldo awal sekali per dana; transaksi dicatat sebagai draft.', 'Pemeriksa Kas memverifikasi; hanya transaksi terverifikasi yang dihitung.', 'Laporan per periode per dana dengan saldo berjalan.', 'Impor Excel lama: pilih sheet, petakan kolom, preview, draft, verifikasi.', 'Register: Kemitraan, MoU, Buku Tamu, Publikasi, Dokumentasi, Program Kerja.'] },
  'b-bos': { tahap: 'Tahap 6', c: 'c-lilac', ringkas: 'Pagu, realisasi, verifikasi Kepala Sekolah', pakai: ['Pegawai (Bendahara)'],
    alur: ['Bendahara membuat pagu anggaran per tahun.', 'Realisasi dicatat sebagai draft.', 'Kepala Sekolah memverifikasi; ditolak bila melebihi pagu atau diverifikasi pembuatnya.', 'Rekap pagu dan realisasi. Tidak menggantikan ARKAS/SIPLah.'] }
};
Object.keys(BIDANG).forEach(k => VIEWS[k] = el => {
  const b = BIDANG[k], m = MENU.find(x => x.k === k);
  el.innerHTML = `<div class="sheet"><span class="pill">${esc(m.t)}</span>
   <p><span class="tag ${/sudah jalan/.test(b.tahap) ? 'ok' : 'wait'}">${esc(b.tahap)}</span></p>
   <h3 style="margin:10px 0 4px">Alur bidang ini</h3>${b.alur.map((a, i) => `<div class="step"><b class="no">${i + 1}</b><span>${esc(a)}</span></div>`).join('')}
   <h3 style="margin:16px 0 6px">Data induk yang dipakai (sudah siap)</h3><div class="chips">${b.pakai.map(p => `<span class="tag ok">${esc(p)}</span>`).join('')}</div>
   ${k === 'b-tu' ? '<div class="btns" style="margin-top:16px"><a class="btn pri" href="#surat-tu">Register Surat TU</a><a class="btn" href="#siswa">Data siswa</a><a class="btn" href="#pegawai">Pegawai & Akun</a></div>' : k === 'b-kurikulum' ? '<div class="btns" style="margin-top:16px"><a class="btn pri" href="#tugas">Pembagian Tugas</a><a class="btn" href="#abk">Analisis Beban Kerja</a></div><p class="small mut" style="margin-top:10px">Jadwal, jurnal, nilai, dan ujian dibangun berikutnya.</p>' : '<p class="small mut" style="margin-top:14px">Menu isian bidang ini dibangun pada tahap berikutnya di atas data induk yang sama.</p>'}</div>`;
});

/* Admin Control Center — simulasi menu, bukan impersonasi. */
const ADMIN_BIDANG = [
 ['Kepala Sekolah','Monitoring dan persetujuan'],['TU','Data induk, surat, arsip'],['Kurikulum','Pembagian tugas, jadwal, ujian, rapor'],['Kesiswaan','Rombel, mutasi, prestasi'],['Sarpras','Inventaris dan pemeliharaan'],['Humas','Kemitraan dan keuangan internal'],['Guru','Jurnal, presensi, nilai'],['Wali Kelas','Administrasi kelas'],['BK','Struktur layanan, tanpa catatan kasus rahasia'],['OSIS','Kegiatan dan prestasi'],['Lab IPA','Alat dan praktikum'],['Lab Komputer','PC dan pemeliharaan'],['Perpustakaan','Katalog dan peminjaman'],['Bendahara','Anggaran dan SPJ'],['Petugas Kas','Pencatatan kas'],['Pemeriksa Kas','Pemeriksaan kas']
];
VIEWS['admin-center'] = el => {
 if (!adminAsli() || S.as) { el.textContent = 'Akses khusus administrator.'; return; }
 el.innerHTML = '<div class="sheet"><span class="pill">Admin Control Center</span><h2 style="margin:10px 0">Pratinjau seluruh bidang</h2><p class="mut">Pilih peran untuk melihat menu. Mode ini tidak mengubah akun atau mengizinkan penyimpanan.</p><div class="cards" id="adminRoles"></div><p class="note small">BK: catatan kasus rahasia tidak termasuk. Modul yang belum dibangun tetap berupa peta pengembangan.</p></div>';
 const target = el.querySelector('#adminRoles');
 const summary=document.createElement('div'); summary.className='cards'; summary.style.margin='12px 0';
 [['Siswa aktif',live('siswa').filter(x=>!x.status||x.status==='Aktif').length],['Akun aktif',(S.d.users||[]).filter(x=>x.aktif!=='0'&&x.peran).length],['Peran tersedia',ADMIN_BIDANG.length],['Pengajuan menunggu',(S.d.pengajuan||[]).filter(x=>x.status==='Menunggu').length]].forEach(([label,n])=>{const c=document.createElement('div');c.className='card';const t=document.createElement('small');t.textContent=label;const v=document.createElement('h2');v.textContent=n;c.append(t,v);summary.append(c);});
 target.before(summary);
 const links=document.createElement('div');links.className='btns';links.style.margin='12px 0';
 [['Pegawai & Akun','pegawai'],['Persetujuan Peran','setuju'],['Pemeliharaan & Backup','sistem'],['Log Aktivitas','log'],['Development Center','development']].forEach(([label,key])=>{const a=document.createElement('a');a.className='btn';a.href='#'+key;a.textContent=label;links.append(a);});target.before(links);
 const search=document.createElement('input');search.type='search';search.placeholder='Cari bidang atau peran…';search.setAttribute('aria-label','Cari bidang atau peran');search.style.margin='8px 0';target.before(search);
 search.oninput=()=>{const q=search.value.trim().toLowerCase();Array.from(target.children).forEach(c=>{c.hidden=!c.textContent.toLowerCase().includes(q);c.style.display=c.hidden?'none':'';});};
 ADMIN_BIDANG.forEach(([role,desc]) => {
  const btn=document.createElement('button'); btn.type='button'; btn.className='card tile c-lilac'; btn.style.textAlign='left';
  const title=document.createElement('b'); title.textContent=role; const detail=document.createElement('small'); detail.textContent=desc;
  const count=document.createElement('small'); count.textContent=MENU.filter(m=>m.k && m.r.includes(role)).length+' menu tersedia';
  btn.append(title,detail,count); btn.onclick=()=>{ S.as=role; location.hash='beranda'; startApp(); }; target.append(btn);
 });
};

/* Register surat TU — simpan eksplisit dengan konfirmasi server */
VIEWS['surat-tu'] = el => {
 const ready=Array.isArray(S.d.suratTU), w=!S.as && (isAdmin()||has('TU'));
 el.innerHTML='<div class="sheet"><span class="pill">Tata Usaha</span><h2 style="margin:10px 0">Register Surat Masuk & Keluar</h2><p class="small mut">Catat nomor surat resmi yang sudah diterbitkan atau diterima. Modul ini belum menerbitkan nomor otomatis.</p><div id="suratBody"></div></div>';
 const body=el.querySelector('#suratBody');
 if(!ready&&!S.as){body.textContent='Backend belum diperbarui. Terapkan Code.gs versi baru terlebih dahulu.';return;}
 body.innerHTML='<div class="row"><label class="f">Arah<select id="surArah"><option value="">Semua</option><option>Masuk</option><option>Keluar</option></select></label><label class="f">Cari<input id="surCari" placeholder="Nomor, pihak, perihal"></label></div><div class="btns" style="margin:10px 0">'+(w?'<button class="btn pri" id="surAdd">+ Catat surat</button>':'')+'<button class="btn" id="surPrint">Cetak register</button></div><div id="surRows"></div>';
 const rows=()=>live('suratTU').filter(r=>(!$('#surArah').value||r.arah===$('#surArah').value)&&normH([r.nomor,r.pihak,r.perihal,r.tanggal].join(' ')).includes(normH($('#surCari').value))).sort((a,b)=>String(b.tanggal).localeCompare(String(a.tanggal)));
 const table=(data,edit)=>'<table class="t"><thead><tr><th>Tanggal</th><th>Arah</th><th>Nomor</th><th>Pengirim / tujuan</th><th>Perihal</th><th>Status</th>'+(edit?'<th>Aksi</th>':'')+'</tr></thead><tbody>'+data.map(r=>'<tr>'+['tanggal','arah','nomor','pihak','perihal','status'].map(k=>'<td>'+esc(r[k])+'</td>').join('')+(edit?'<td><button class="btn sm" data-suredit="'+esc(r.id)+'">Ubah</button></td>':'')+'</tr>').join('')+'</tbody></table>';
 const draw=()=>{$('#surRows').innerHTML=rows().length?'<div class="scroll">'+table(rows(),w)+'</div>':'<p class="mut">Belum ada surat sesuai filter.</p>';};
 $('#surArah').onchange=draw;$('#surCari').oninput=draw;
 const form=r=>{
  const old=r||{},fields=[['tanggal','Tanggal','date'],['nomor','Nomor surat','text'],['pihak','Pengirim / tujuan','text'],['perihal','Perihal','text']];
  dialog('<h2>'+ (r?'Ubah surat':'Catat surat')+'</h2><form id="surForm"><label class="f">Arah<select name="arah">'+['Masuk','Keluar'].map(a=>'<option'+(old.arah===a?' selected':'')+'>'+a+'</option>').join('')+'</select></label>'+fields.map(([k,l,t])=>'<label class="f">'+l+'<input required name="'+k+'" type="'+t+'" maxlength="'+(k==='perihal'?500:150)+'" value="'+esc(old[k]||(k==='tanggal'?todayISO():''))+'"></label>').join('')+'<label class="f">Status<select name="status">'+['Tercatat','Diproses','Selesai'].map(a=>'<option'+(old.status===a?' selected':'')+'>'+a+'</option>').join('')+'</select></label><p id="surError" class="small"></p><button class="btn pri" type="submit">Simpan</button> <button class="btn" type="button" id="surCancel">Batal</button></form>',close=>{
   $('#surCancel').onclick=close;$('#surForm').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,btn=f.querySelector('[type=submit]');btn.disabled=true;try{
    const row=Object.assign({id:old.id||uid('sur')},Object.fromEntries(new FormData(f)));
    const res=await api('simpanSuratTU',{surat:row});if(!res.ok)throw Error(res.error);
    const list=S.d.suratTU,at=list.findIndex(x=>x.id===row.id);if(at<0)list.push(row);else list[at]=row;close();draw();toast('Surat tersimpan');
   }catch(err){$('#surError').textContent=err.message;}finally{btn.disabled=false;}};
  });
 };
 if(w){$('#surAdd').onclick=()=>form();$('#surRows').onclick=e=>{const b=e.target.closest('[data-suredit]');if(b){const r=rows().find(x=>x.id===b.dataset.suredit);if(r)form(r);}};}
 $('#surPrint').onclick=()=>{const data=rows(),pages=[];for(let n=0;n<data.length;n+=15)pages.push(halaman('<p class="jd">REGISTER SURAT TU</p><p class="jd">'+esc(cfg('sekolah'))+'</p><p>Halaman '+(n/15+1)+'</p>'+table(data.slice(n,n+15),false)));if(!pages.length){toast('Belum ada surat untuk dicetak.');return;}pratinjau('Register surat TU',pages);};
 draw();
};

/* ===== Development Center: acuan awal, bukan bukti kelulusan UAT ===== */
const DEV_BASELINE = [["ADM","Admin Sistem","admin-center","Akun, peran, pratinjau, log, konfigurasi","Dynamic Menu Builder; matriks akses detail; restore; audit 17 peran"],["KS","Kepala Sekolah","kepsek","Dasbor monitoring, persetujuan peran, disposisi","Rencana strategis; KPI; persetujuan lintas bidang; evaluasi program"],["TU","Tata Usaha","tu","Data induk, surat, penomoran, disposisi, mutasi, alumni","Arsip digital; layanan permohonan; dokumen resmi berversi; riwayat legalisasi"],["KUR","Kurikulum","b-kurikulum","Pembagian tugas, jadwal, ABK, jurnal, nilai, supervisi, ujian","Uji bentrok; versi jadwal; rapor final; seluruh paket UJN-01–25; remedial"],["KES","Kesiswaan","kesiswaan","Tata tertib, prestasi, rombel, ekskul","MPLS; profil siswa; tindak lanjut; mutasi terverifikasi; distribusi kelas"],["SAR","Sarpras","sarpras","Inventaris, pinjam, kerusakan","Identitas aset individual; KIB/KIR; stok opname; perawatan; pengadaan"],["HUM","Humas","b-humas","Kas empat dana, impor, laporan","Kemitraan, MoU, tamu, publikasi, alumni, program, LPJ, rekonsiliasi, koreksi"],["BOS","Bendahara","b-bos","Peta alur BOS","Pagu, realisasi, BKU, SPJ, verifikasi, rekonsiliasi, tutup periode"],["KAS","Petugas Kas","kas","Pencatatan dan impor Draft","Uji impor historis; bukti; koreksi; pemisahan dana"],["PRK","Pemeriksa Kas","kas","Verifikasi terpisah, kunci transaksi","Uji persetujuan, rekonsiliasi dan LPJ"],["GR","Guru","jurnal","Jadwal, jurnal, presensi, buku nilai, perangkat","Uji penugasan; tindak lanjut; remedial; penguncian nilai"],["WK","Wali Kelas","nilai","Leger, rekap presensi, rapor pelengkap","Profil siswa; komunikasi orang tua; rekonsiliasi hadir; serah terima"],["BK","BK","bk","Catatan konselor, statistik, surat panggilan","Rujukan; tindak lanjut; verifikasi kepemilikan catatan lama; uji kerahasiaan"],["OS","OSIS","ekskul","Program kerja, kegiatan, pencatatan prestasi/tatib","Pembatasan data per tugas; verifikasi; integrasi aplikasi OSIS"],["PER","Perpustakaan","sarpras","Koleksi, pinjam, kunjungan","Judul vs eksemplar; barcode; stok opname; laporan layanan"],["IPA","Lab IPA","sarpras","Inventaris dan jurnal penggunaan","Stok bahan, kedaluwarsa, SDS, K3, praktikum dan jadwal ruang"],["KOM","Lab Komputer","sarpras","Inventaris dan jurnal penggunaan","Profil PC, denah, alokasi siswa, perawatan, lisensi dan kesiapan ujian"]];
const DEV_GATES = ["Uji akses baca/tulis setiap peran di server","Uji alur data induk hingga laporan lintas bidang","Uji simpan gagal, konflik, dan penggunaan serentak","Uji perlindungan BK, kas dan biodata siswa","Backup terpisah dan simulasi pemulihan","Uji cetak F4/A4 dan ekspor","Uji HP, tablet, laptop","Panduan pengguna dan SOP disetujui","Uji penerimaan pengguna dengan data simulasi","Persetujuan sekolah untuk launching"];
VIEWS.development = el => {
  if(!adminAsli()||S.as){el.textContent='Akses khusus administrator.';return;}
  el.innerHTML='<div class="sheet"><span class="pill">LIMATA Development Center</span><h2 style="margin:10px 0">Master kendali pengembangan</h2><p class="note">Berkembang boleh, berkurang jangan. Daftar ini adalah acuan awal berdasarkan kode dan rancangan; keberadaan menu bukan bukti fitur lulus pengujian.</p><div class="cards"><div class="card"><small>Peran</small><h2>'+PERAN.length+'</h2></div><div class="card"><small>Menu terdaftar</small><h2>'+MENU.filter(m=>m.k).length+'</h2></div><div class="card"><small>Kriteria launching</small><h2>'+DEV_GATES.length+'</h2></div></div><div class="row" style="margin:12px 0"><label class="f">Cari bidang atau fitur<input id="devQ" type="search" placeholder="Contoh: BOS, SOP, nilai"></label><button class="btn" id="devX">Unduh matriks Excel</button><a class="btn" href="#admin-center">Admin Control Center</a></div><div class="scroll"><table><thead><tr><th>Bidang</th><th>Fondasi ditemukan</th><th>Target / verifikasi tersisa</th><th>Menu</th></tr></thead><tbody id="devRows"></tbody></table></div><h3 style="margin-top:16px">Gerbang kesiapan launching</h3><p class="small mut">Belum dinyatakan lulus sampai ada bukti pengujian. Pemeriksaan ini tidak mengubah data sekolah.</p>'+DEV_GATES.map((g,i)=>'<div class="step"><b class="no">'+(i+1)+'</b><span>'+esc(g)+'</span></div>').join('')+'<h3 style="margin-top:16px">Target lintas bidang</h3><p>Student, Employee &amp; Asset Digital Profile · Smart Scheduler · Smart Workflow · Smart Notification · Smart Print · Document Center · SOP Center · Dynamic Menu Builder.</p></div>';
  const draw=()=>{const q=normH($('#devQ').value);$('#devRows').innerHTML=DEV_BASELINE.filter(r=>normH(r.join(' ')).includes(q)).map(([id,n,key,done,next])=>'<tr><td><b>'+esc(n)+'</b></td><td>'+esc(done)+'</td><td>'+esc(next)+'</td><td>'+(boleh(key)?'<a class="btn sm" href="#'+esc(key)+'">Buka</a>':'<span class="mut small">Peran khusus</span>')+'</td></tr>').join('');};
  $('#devQ').oninput=draw;draw();$('#devX').onclick=()=>{const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Kode','Peran','Menu','Fondasi ditemukan','Target / verifikasi tersisa'],...DEV_BASELINE]),'Matriks bidang');XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Kriteria','Status'],...DEV_GATES.map(g=>[g,'Belum diverifikasi'])]),'Gerbang launching');saveFile('LIMATA Matriks Pengembangan.xlsx',xlsxBlob(wb));};
};

/* Draft surat Humas — persetujuan bukan penerbitan nomor resmi. */
VIEWS['surat-humas']=el=>{
 if(S.as||!has('Humas','TU','Kepala Sekolah')){el.textContent='Akses khusus Humas, TU dan Kepala Sekolah.';return;}
 if(!Array.isArray(S.d.suratHumas)){el.textContent='Backend persuratan belum tersedia.';return;}
 const L=live('suratHumas').sort((a,b)=>String(b.tanggal).localeCompare(a.tanggal)),jenis=['Undangan','Pemberitahuan','Permohonan','Ucapan','Kerja sama','Surat tugas','Lainnya'];
 el.innerHTML='<div class="sheet"><span class="pill">Persuratan Humas</span><p class="small mut">Draft → pemeriksaan TU → persetujuan Kepala Sekolah. Nomor resmi tetap diterbitkan TU melalui register. Tidak mengirim atau menandatangani surat secara otomatis.</p>'+(has('Humas')?'<button class="btn pri" id="shAdd">+ Draft surat</button>':'')+'<div class="scroll" style="margin-top:12px"><table><thead><tr><th>Tanggal</th><th>Jenis</th><th>Tujuan / perihal</th><th>Status</th><th>Aksi</th></tr></thead><tbody>'+L.map((r,i)=>'<tr><td>'+esc(r.tanggal)+'</td><td>'+esc(r.jenis)+'</td><td>'+esc(r.pihak)+'<div class="small">'+esc(r.perihal)+'</div></td><td>'+esc(r.status)+'</td><td><button class="btn sm" data-sh="'+i+'">Buka</button></td></tr>').join('')+'</tbody></table></div></div>';
 const form=r=>{
  const o=r||{id:uid('sh'),jenis:jenis[0],tanggal:todayISO(),status:'Draft'},edit=has('Humas')&&['Draft','Revisi'].includes(o.status),review=has('TU')&&o.status==='Diajukan',approve=has('Kepala Sekolah')&&o.status==='Diperiksa TU';
  const actions=edit?(r?['Draft','Diajukan']:['Draft']):review?['Diperiksa TU','Revisi']:approve?['Disetujui','Revisi']:[];
  dialog('<h2>'+esc(o.jenis)+'</h2><form id="shF"><label class="f">Jenis<select name="jenis" '+(edit?'':'disabled')+'>'+optHtml(jenis,o.jenis)+'</select></label>'+[['tanggal','Tanggal','date'],['pihak','Tujuan','text'],['perihal','Perihal','text']].map(([k,l,t])=>'<label class="f">'+l+'<input required name="'+k+'" type="'+t+'" '+(edit?'':'readonly')+' value="'+esc(o[k]||'')+'"></label>').join('')+'<label class="f">Isi surat<textarea name="isi" rows="9" required '+(edit?'':'readonly')+'>'+esc(o.isi||'')+'</textarea></label><p class="small mut">Status: '+esc(o.status)+' · '+esc(o.catatan||'')+'</p>'+(actions.length?'<label class="f">Tindakan<select name="status">'+optHtml(actions,actions[0])+'</select></label><label class="f">Catatan pemeriksaan<input name="catatan" value=""></label><button type="submit" class="btn pri">Simpan</button> ':'')+(r?'<button type="button" class="btn" id="shPrint">Pratinjau draft</button>':'')+'<p id="shErr" class="small"></p></form>',close=>{
   $('#shF').onsubmit=async e=>{e.preventDefault();if(!actions.length)return;const f=e.currentTarget,b=f.querySelector('[type=submit]');b.disabled=true;try{const out=await api('simpanSuratHumas',{surat:{...o,...Object.fromEntries(new FormData(f))}});if(!out.ok)throw Error(out.error);const list=S.d.suratHumas,i=list.findIndex(x=>x.id===out.surat.id);if(i<0)list.push(out.surat);else list[i]=out.surat;close();render();toast('Surat tersimpan');}catch(err){$('#shErr').textContent=err.message;}finally{b.disabled=false;}};
   if($('#shPrint'))$('#shPrint').onclick=()=>{close();pratinjau('Draft surat Humas',[halaman(kopImg()+'<p class="jd">DRAFT SURAT — BELUM DITERBITKAN</p><p>Tanggal: '+esc(o.tanggal)+'</p><p>Perihal: '+esc(o.perihal)+'</p><p>Kepada: '+esc(o.pihak)+'</p><div style="white-space:pre-wrap">'+esc(o.isi)+'</div><p>Nomor resmi dan tanda tangan: menunggu penerbitan TU.</p>')]);};
  });
 };
 if($('#shAdd'))$('#shAdd').onclick=()=>form(null);el.querySelectorAll('[data-sh]').forEach(b=>b.onclick=()=>form(L[Number(b.dataset.sh)]));
};

VIEWS['humas-admin']=el=>{
 if(S.as||!has('Humas','Kepala Sekolah')){el.textContent='Akses khusus Humas dan Kepala Sekolah.';return;}
 if(!Array.isArray(S.d.adminHumas)){el.textContent='Backend administrasi belum tersedia.';return;}
 const states={'Kemitraan':['Usulan','Penjajakan','Aktif','Evaluasi','Berakhir'],'Buku tamu':['Datang','Selesai'],'Program kerja':['Rencana','Berjalan','Selesai','Evaluasi'],'Orang tua & komite':['Rencana','Dilaksanakan','Tindak lanjut','Selesai'],'Agenda Humas':['Rencana','Terjadwal','Selesai','Dibatalkan'],'Alumni':['Rencana','Dilaksanakan','Evaluasi','Selesai'],'Keprotokolan':['Rencana','Persiapan','Dilaksanakan','Evaluasi'],'MoU & PKS':['Draft','Ditinjau','Ditandatangani','Evaluasi','Berakhir'],'Dokumen Humas':['Draft','Berlaku','Arsip']},types=Object.keys(states),saved=LS.get('haJenis','Kemitraan'),jenis=types.includes(saved)?saved:types[0],w=has('Humas'),L=live('adminHumas').filter(r=>r.jenis===jenis).sort((a,b)=>String(b.tanggal).localeCompare(a.tanggal));
 el.innerHTML='<div class="sheet"><span class="pill">Administrasi Humas</span><div class="chips" id="haTabs">'+types.map(k=>'<button class="chip '+(k===jenis?'on':'')+'" data-ha="'+esc(k)+'">'+esc(k)+'</button>').join('')+'</div><p class="small mut">'+(jenis==='Kemitraan'?'Register kerja sama, bukan pengesahan MoU/PKS.':jenis==='Buku tamu'?'Catat kunjungan tanpa NIK atau data pribadi yang tidak diperlukan.':jenis==='Alumni'?'Catatan kegiatan alumni; tidak menyalin biodata, NISN atau kontak dari TU.':jenis==='Orang tua & komite'?'Catatan pertemuan dan tindak lanjut umum; jangan masukkan masalah pribadi siswa.':jenis==='Agenda Humas'?'Agenda internal Humas; belum memesan ruangan atau memeriksa bentrok jadwal.':jenis==='MoU & PKS'?'Register dokumen kerja sama yang telah ditinjau atau ditandatangani secara manual; bukan pengesahan otomatis.':jenis==='Dokumen Humas'?'Register dokumen, versi dan lokasi arsip; bukan penyimpanan berkas.':jenis==='Keprotokolan'?'Rencana acara resmi, susunan acara dan evaluasi.':'Rencana dan evaluasi program Humas.')+'</p>'+(w?'<button class="btn pri" id="haAdd">+ Catatan</button>':'')+' <button class="btn" id="haX">Unduh Excel</button><label class="f">Cari<input id="haQ" type="search"></label><div id="haList"></div></div>';
 const draw=()=>{$('#haList').innerHTML='<div class="scroll"><table><thead><tr><th>Tanggal</th><th>Nama / instansi</th><th>Tujuan</th><th>Akhir</th><th>Status</th><th>Aksi</th></tr></thead><tbody>'+L.map((r,i)=>({r,i})).filter(({r})=>normH([r.nama,r.instansi,r.tujuan,r.status].join(' ')).includes(normH($('#haQ').value))).map(({r,i})=>'<tr><td>'+esc(r.tanggal)+'</td><td>'+esc(r.nama)+'<div class="small mut">'+esc(r.instansi)+'</div></td><td>'+esc(r.tujuan)+'</td><td>'+esc(r.akhir||'')+'</td><td>'+esc(r.status)+(jenis==='Kemitraan'&&r.akhir&&r.akhir<todayISO()&&r.status!=='Berakhir'?' · lewat masa berlaku':'')+'</td><td><button class="btn sm" data-har="'+i+'">Buka</button></td></tr>').join('')+'</tbody></table></div>';el.querySelectorAll('[data-har]').forEach(b=>b.onclick=()=>form(L[Number(b.dataset.har)]));};
 const form=r=>{const o=r||{id:uid('ha'),jenis,tanggal:todayISO(),status:states[jenis][0]};dialog('<h2>'+esc(jenis)+'</h2><form id="haF">'+[['tanggal','Tanggal','date'],['nama',jenis==='Buku tamu'?'Nama tamu':jenis==='Kemitraan'?'Nama mitra':jenis==='Orang tua & komite'?'Nama pertemuan':jenis==='Agenda Humas'?'Nama agenda':jenis==='Alumni'?'Nama kegiatan alumni':jenis==='MoU & PKS'?'Judul perjanjian':jenis==='Dokumen Humas'?'Judul dokumen':jenis==='Keprotokolan'?'Nama acara':'Nama program','text'],['instansi','Instansi / pihak','text'],['akhir','Tanggal akhir / masa berlaku','date']].map(([k,l,t])=>'<label class="f">'+l+'<input name="'+k+'" type="'+t+'" '+(['tanggal','nama'].includes(k)?'required':'')+' '+(w?'':'readonly')+' value="'+esc(o[k]||'')+'"></label>').join('')+'<label class="f">Tujuan<textarea name="tujuan" required '+(w?'':'readonly')+'>'+esc(o.tujuan||'')+'</textarea></label><label class="f">Status<select name="status" '+(w?'':'disabled')+'>'+optHtml(states[jenis],o.status)+'</select></label><label class="f">Catatan / tindak lanjut<textarea name="catatan" '+(w?'':'readonly')+'>'+esc(o.catatan||'')+'</textarea></label>'+(w?'<button type="submit" class="btn pri">Simpan</button>':'')+'<p id="haErr" class="small"></p></form>',close=>{$('#haF').onsubmit=async e=>{e.preventDefault();if(!w)return;const f=e.currentTarget,b=f.querySelector('[type=submit]');b.disabled=true;try{const res=await api('simpanAdminHumas',{row:{...o,...Object.fromEntries(new FormData(f))}});if(!res.ok)throw Error(res.error);const list=S.d.adminHumas,i=list.findIndex(x=>x.id===res.row.id);if(i<0)list.push(res.row);else list[i]=res.row;close();render();}catch(err){$('#haErr').textContent=err.message;}finally{b.disabled=false;}};});};
 $('#haTabs').onclick=e=>{const b=e.target.closest('[data-ha]');if(b){LS.set('haJenis',b.dataset.ha);render();}};$('#haQ').oninput=draw;if(w)$('#haAdd').onclick=()=>form(null);$('#haX').onclick=()=>{const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Tanggal','Nama','Instansi','Tujuan','Akhir','Status','Catatan'],...L.map(r=>[r.tanggal,r.nama,r.instansi,r.tujuan,r.akhir,r.status,r.catatan])]),jenis);saveFile(jenis+' Humas.xlsx',xlsxBlob(wb));};draw();
};

/* Kalender konten, persetujuan dan arsip tautan; tidak mempublikasikan otomatis. */
VIEWS['humas-publikasi']=el=>{
 if(S.as||!has('Humas','Kepala Sekolah')){el.textContent='Akses khusus Humas dan Kepala Sekolah.';return;}
 if(!Array.isArray(S.d.publikasiHumas)){el.textContent='Backend publikasi belum tersedia.';return;}
 const kanal=['Website','Media sosial','Majalah sekolah','Pengumuman','Dokumentasi internal'],izin=['Belum diperiksa','Tidak memuat identitas pribadi','Izin penggunaan telah diperiksa'],L=live('publikasiHumas').sort((a,b)=>String(a.tanggal).localeCompare(b.tanggal));
 el.innerHTML='<div class="sheet"><span class="pill">Publikasi &amp; Dokumentasi</span><p class="small mut">Kalender konten dan arsip tautan. Periksa izin foto, video dan identitas pribadi. Persetujuan tidak mengunggah konten; penerbitan dilakukan manual.</p>'+(has('Humas')?'<button class="btn pri" id="hpAdd">+ Konten</button>':'')+' <label class="f">Bulan<input type="month" id="hpMonth"></label><label class="f">Status<select id="hpStatus"><option value="">Semua</option>'+optHtml(['Draft','Diajukan','Revisi','Disetujui','Terbit'],'')+'</select></label><div id="hpList"></div></div>';
 const draw=()=>{const m=$('#hpMonth').value,s=$('#hpStatus').value;$('#hpList').innerHTML='<div class="scroll"><table><thead><tr><th>Tanggal rencana</th><th>Judul</th><th>Kanal</th><th>Status</th><th>Aksi</th></tr></thead><tbody>'+L.map((r,i)=>({r,i})).filter(({r})=>(!m||r.tanggal.startsWith(m))&&(!s||r.status===s)).map(({r,i})=>'<tr><td>'+esc(r.tanggal)+'</td><td>'+esc(r.judul)+'</td><td>'+esc(r.kanal)+'</td><td>'+esc(r.status)+'</td><td><button class="btn sm" data-hp="'+i+'">Buka</button></td></tr>').join('')+'</tbody></table></div>';el.querySelectorAll('[data-hp]').forEach(b=>b.onclick=()=>form(L[Number(b.dataset.hp)]));};
 const form=r=>{
 const o=r||{id:uid('hp'),tanggal:todayISO(),kanal:kanal[0],izin:izin[0],status:'Draft'},edit=has('Humas')&&['Draft','Revisi'].includes(o.status),review=has('Kepala Sekolah')&&o.status==='Diajukan',publish=has('Humas')&&o.status==='Disetujui',actions=edit?(r?['Draft','Diajukan']:['Draft']):review?['Disetujui','Revisi']:publish?['Terbit']:[];
 dialog('<h2>Konten Humas</h2><form id="hpF"><label class="f">Judul<input required name="judul" '+(edit?'':'readonly')+' value="'+esc(o.judul||'')+'"></label><label class="f">Tanggal rencana<input required type="date" name="tanggal" '+(edit?'':'readonly')+' value="'+esc(o.tanggal)+'"></label><label class="f">Kanal<select name="kanal" '+(edit?'':'disabled')+'>'+optHtml(kanal,o.kanal)+'</select></label><label class="f">Naskah / deskripsi dokumentasi<textarea required rows="8" name="isi" '+(edit?'':'readonly')+'>'+esc(o.isi||'')+'</textarea></label><label class="f">Pemeriksaan izin dan privasi<select name="izin" '+(edit?'':'disabled')+'>'+optHtml(izin,o.izin)+'</select></label><label class="f">Tautan HTTPS dokumentasi / publikasi<input name="tautan" '+(edit||publish?'':'readonly')+' value="'+esc(o.tautan||'')+'"></label><p class="small mut">Status: '+esc(o.status)+' · '+esc(o.catatan||'')+'</p>'+(actions.length?'<label class="f">Tindakan<select name="status">'+optHtml(actions,actions[0])+'</select></label>'+(review?'<label class="f">Catatan pemeriksaan<input name="catatan"></label>':'')+'<button class="btn pri" type="submit">Simpan</button>':'')+'<p id="hpErr" class="small"></p></form>',close=>{
 $('#hpF').onsubmit=async e=>{e.preventDefault();if(!actions.length)return;const f=e.currentTarget,b=f.querySelector('[type=submit]');b.disabled=true;try{const out=await api('simpanPublikasiHumas',{row:{...o,...Object.fromEntries(new FormData(f))}});if(!out.ok)throw Error(out.error);const list=S.d.publikasiHumas,i=list.findIndex(x=>x.id===out.row.id);if(i<0)list.push(out.row);else list[i]=out.row;close();render();}catch(err){$('#hpErr').textContent=err.message;}finally{b.disabled=false;}};
 });
 };
 $('#hpMonth').onchange=draw;$('#hpStatus').onchange=draw;if($('#hpAdd'))$('#hpAdd').onclick=()=>form(null);draw();
};

function ringkasLayananLokal(rows){
 const a=rows.filter(x=>x.hapus!=='1'),survei=a.filter(x=>x.jenis==='Survei'&&['1','2','3','4','5'].includes(String(x.nilai)));
 return {pengaduan:a.filter(x=>x.jenis==='Pengaduan').length,aspirasi:a.filter(x=>x.jenis==='Aspirasi').length,terbuka:a.filter(x=>x.jenis!=='Survei'&&x.status!=='Selesai').length,survei:survei.length,rata:survei.length>=5?survei.reduce((n,x)=>n+Number(x.nilai),0)/survei.length:null};
}
VIEWS['humas-layanan']=el=>{
 if(S.as||!has('Humas','Kepala Sekolah')){el.textContent='Akses terbatas.';return;}
 if(!S.d.layananHumasRingkas){el.textContent='Backend layanan belum tersedia.';return;}
 const w=has('Humas'),L=w?live('layananHumas'):[],R=w?ringkasLayananLokal(L):S.d.layananHumasRingkas;
 el.innerHTML='<div class="sheet"><span class="pill">Aspirasi &amp; survei pelayanan</span><p class="small mut">Catatan internal Humas tanpa nama pelapor, NIK, kontak, maupun isi kasus BK. Kepala Sekolah melihat rekap saja. Rata-rata survei tampil mulai lima respons.</p><div class="grid2">'+[['Pengaduan',R.pengaduan],['Aspirasi',R.aspirasi],['Belum selesai',R.terbuka],['Respons survei',R.survei],['Rata-rata (1–5)',R.rata==null?'Belum cukup data':R.rata.toFixed(2)]].map(([k,n])=>'<div class="stat"><b>'+esc(n)+'</b><span>'+esc(k)+'</span></div>').join('')+'</div>'+(w?'<button class="btn pri" id="hlAdd">+ Catatan layanan</button><div id="hlList" class="scroll"></div>':'')+'</div>';
 if(!w)return;
 $('#hlList').innerHTML='<table><thead><tr><th>Tanggal</th><th>Jenis</th><th>Topik</th><th>Status</th><th>Nilai</th><th>Aksi</th></tr></thead><tbody>'+L.map((r,i)=>'<tr><td>'+esc(r.tanggal)+'</td><td>'+esc(r.jenis)+'</td><td>'+esc(r.topik)+'</td><td>'+esc(r.status)+'</td><td>'+esc(r.nilai||'')+'</td><td><button class="btn sm" data-hl="'+i+'">Buka</button></td></tr>').join('')+'</tbody></table>';
 const form=r=>{const o=r||{id:uid('hl'),jenis:'Pengaduan',tanggal:todayISO(),status:'Diterima'},locked=r&&r.status==='Selesai';
 dialog('<h2>Catatan layanan</h2><form id="hlF"><label class="f">Jenis<select name="jenis" '+(r?'disabled':'')+'>'+optHtml(['Pengaduan','Aspirasi','Survei'],o.jenis)+'</select></label><label class="f">Tanggal<input type="date" required name="tanggal" value="'+esc(o.tanggal)+'"></label><label class="f">Topik layanan<input required name="topik" value="'+esc(o.topik||'')+'"></label><label class="f">Uraian umum<textarea name="uraian">'+esc(o.uraian||'')+'</textarea></label><div id="hlFields"></div>'+(locked?'':'<button class="btn pri" type="submit">Simpan</button>')+'<p id="hlErr" class="small"></p></form>',close=>{
 const f=$('#hlF'),fields=$('#hlFields');const refresh=()=>{const j=f.elements.jenis.value;fields.innerHTML=j==='Survei'?'<label class="f">Nilai kepuasan<select name="nilai">'+optHtml(['1','2','3','4','5'],o.nilai||'3')+'</select></label>':'<label class="f">Status<select name="status">'+optHtml(r?['Diterima','Ditindaklanjuti','Selesai']:['Diterima'],o.status)+'</select></label><label class="f">Tindak lanjut<textarea name="tindak">'+esc(o.tindak||'')+'</textarea></label>';};f.elements.jenis.onchange=refresh;refresh();
 f.onsubmit=async e=>{e.preventDefault();if(locked)return;const data={...o,...Object.fromEntries(new FormData(f))};if(data.jenis==='Survei')data.status='Tercatat';const b=f.querySelector('[type=submit]');b.disabled=true;try{const out=await api('simpanLayananHumas',{row:data});if(!out.ok)throw Error(out.error);const list=S.d.layananHumas,i=list.findIndex(x=>x.id===out.row.id);if(i<0)list.push(out.row);else list[i]=out.row;close();render();}catch(err){$('#hlErr').textContent=err.message;}finally{b.disabled=false;}};
 });};
 $('#hlAdd').onclick=()=>form(null);el.querySelectorAll('[data-hl]').forEach(b=>b.onclick=()=>form(L[Number(b.dataset.hl)]));
};
VIEWS['humas-center']=el=>{
 if(S.as||!has('Humas','Kepala Sekolah')){el.textContent='Akses terbatas.';return;}
 const A=live('adminHumas'),P=live('publikasiHumas'),Srt=live('suratHumas'),L=has('Humas')?ringkasLayananLokal(live('layananHumas')):S.d.layananHumasRingkas||{};
 const stats=[['Program kerja',A.filter(x=>x.jenis==='Program kerja').length],['Kemitraan aktif',A.filter(x=>x.jenis==='Kemitraan'&&x.status==='Aktif').length],['Surat menunggu proses',Srt.filter(x=>['Diajukan','Diperiksa TU','Revisi'].includes(x.status)).length],['Konten menunggu persetujuan',P.filter(x=>x.status==='Diajukan').length],['Layanan belum selesai',L.terbuka??'—']];
 const links=[['humas-sop','SOP Digital'],['humas-laporan','Laporan kegiatan'],['humas-admin','Administrasi Humas'],['surat-humas','Persuratan'],['humas-publikasi','Publikasi & dokumentasi'],['humas-layanan','Aspirasi & survei'],['kaslap','Laporan kas & diagram'],['kas','Pencatatan kas'],['rapat','Rapat & notulen'],['kalender','Kalender akademik']];
 el.innerHTML='<div class="sheet"><span class="pill">Humas Control Center</span><div class="grid2" style="margin-top:12px">'+stats.map(([k,n])=>'<div class="stat"><b>'+esc(n)+'</b><span>'+esc(k)+'</span></div>').join('')+'</div><h3>Menu terintegrasi</h3><div class="btns">'+links.filter(([k])=>boleh(k)).map(([k,n])=>'<a class="btn" href="#'+k+'">'+esc(n)+'</a>').join('')+'</div><h3>Agenda mendatang</h3><div class="scroll"><table><thead><tr><th>Tanggal</th><th>Agenda</th><th>Status</th></tr></thead><tbody>'+A.filter(x=>['Agenda Humas','Keprotokolan'].includes(x.jenis)&&x.tanggal>=todayISO()&&!['Dibatalkan','Selesai','Evaluasi'].includes(x.status)).sort((a,b)=>a.tanggal.localeCompare(b.tanggal)).slice(0,30).map(x=>'<tr><td>'+esc(x.tanggal)+'</td><td>'+esc(x.nama)+'</td><td>'+esc(x.status)+'</td></tr>').join('')+'</tbody></table></div><button class="btn" id="hcX">Unduh rekap kegiatan Excel</button></div>';
 $('#hcX').onclick=()=>{const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Jenis','Tanggal','Nama kegiatan','Status','Tindak lanjut'],...A.filter(x=>['Program kerja','Agenda Humas','Keprotokolan','Alumni','Orang tua & komite'].includes(x.jenis)).map(x=>[x.jenis,x.tanggal,x.nama,x.status,x.catatan])]),'Rekap kegiatan');saveFile('Rekap Kegiatan Humas.xlsx',xlsxBlob(wb));};
};

VIEWS['humas-sop']=el=>{
 if(S.as||!has('Humas','Kepala Sekolah')){el.textContent='Akses terbatas.';return;}
 if(!Array.isArray(S.d.sopHumas)){el.textContent='Backend SOP belum tersedia.';return;}
 const L=live('sopHumas').sort((a,b)=>String(a.kode).localeCompare(b.kode)||Number(b.versi)-Number(a.versi));
 el.innerHTML='<div class="sheet"><span class="pill">SOP Digital Humas</span><p class="small mut">Draft → pengajuan → persetujuan Kepala Sekolah. Buat versi baru untuk perubahan SOP yang disetujui; versi lama tetap tersimpan. Arsipkan versi lama setelah pengganti disetujui.</p>'+(has('Humas')?'<button class="btn pri" id="hsAdd">+ SOP / versi baru</button>':'')+'<div class="scroll"><table><thead><tr><th>Kode</th><th>Judul</th><th>Versi</th><th>Status</th><th>Aksi</th></tr></thead><tbody>'+L.map((x,i)=>'<tr><td>'+esc(x.kode)+'</td><td>'+esc(x.judul)+'</td><td>'+esc(x.versi)+'</td><td>'+esc(x.status)+'</td><td><button class="btn sm" data-hs="'+i+'">Buka</button></td></tr>').join('')+'</tbody></table></div></div>';
 const form=r=>{const o=r||{id:uid('hs'),versi:'1',status:'Draft'},edit=has('Humas')&&['Draft','Revisi'].includes(o.status),review=has('Kepala Sekolah')&&o.status==='Diajukan',archive=has('Kepala Sekolah')&&o.status==='Disetujui',actions=edit?(r?['Draft','Diajukan']:['Draft']):review?['Disetujui','Revisi']:archive?['Arsip']:[];
 dialog('<h2>SOP Humas</h2><form id="hsF">'+[['kode','Kode SOP'],['judul','Judul'],['versi','Versi (angka)'],['penanggung','Penanggung jawab']].map(([k,l])=>'<label class="f">'+l+'<input name="'+k+'" required '+(edit?'':'readonly')+' value="'+esc(o[k]||'')+'"></label>').join('')+[['tujuan','Tujuan dan ruang lingkup'],['langkah','Prosedur / langkah kerja']].map(([k,l])=>'<label class="f">'+l+'<textarea required rows="6" name="'+k+'" '+(edit?'':'readonly')+'>'+esc(o[k]||'')+'</textarea></label>').join('')+'<p>Status: '+esc(o.status)+' · '+esc(o.catatan||'')+'</p>'+(actions.length?'<label class="f">Tindakan<select name="status">'+optHtml(actions,actions[0])+'</select></label>'+(review?'<label class="f">Catatan pemeriksaan<input name="catatan"></label>':'')+'<button class="btn pri" type="submit">Simpan</button>':'')+(r?'<button class="btn" type="button" id="hsPrint">Cetak SOP</button>':'')+'<p class="small" id="hsErr"></p></form>',close=>{
 $('#hsF').onsubmit=async e=>{e.preventDefault();if(!actions.length)return;const f=e.currentTarget,b=f.querySelector('[type=submit]');b.disabled=true;try{const out=await api('simpanSopHumas',{row:{...o,...Object.fromEntries(new FormData(f))}});if(!out.ok)throw Error(out.error);const list=S.d.sopHumas,i=list.findIndex(x=>x.id===out.row.id);if(i<0)list.push(out.row);else list[i]=out.row;close();render();}catch(err){$('#hsErr').textContent=err.message;}finally{b.disabled=false;}};
 if($('#hsPrint'))$('#hsPrint').onclick=()=>{close();pratinjau('SOP '+o.kode,[halaman(kopImg()+'<p class="jd">STANDAR OPERASIONAL PROSEDUR</p><p class="jd">'+esc(o.judul)+'</p><p>Kode: '+esc(o.kode)+' · Versi: '+esc(o.versi)+' · Status: '+esc(o.status)+'</p><h3>Tujuan dan ruang lingkup</h3><div style="white-space:pre-wrap">'+esc(o.tujuan)+'</div><h3>Prosedur</h3><div style="white-space:pre-wrap">'+esc(o.langkah)+'</div><p>Penanggung jawab: '+esc(o.penanggung)+'</p><p>Dokumen sistem — tidak menggantikan tanda tangan resmi.</p>')]);};
 });};
 if($('#hsAdd'))$('#hsAdd').onclick=()=>form(null);el.querySelectorAll('[data-hs]').forEach(b=>b.onclick=()=>form(L[Number(b.dataset.hs)]));
};
function humasLaporanRows(A,a,b){
 const jenis=['Program kerja','Agenda Humas','Keprotokolan','Alumni','Orang tua & komite'];
 return A.filter(x=>x.hapus!=='1'&&jenis.includes(x.jenis)&&x.tanggal>=a&&x.tanggal<=b).sort((x,y)=>String(x.tanggal).localeCompare(y.tanggal));
}
VIEWS['humas-laporan']=el=>{
 if(S.as||!has('Humas','Kepala Sekolah')){el.textContent='Akses terbatas.';return;}
 const A=live('adminHumas'),today=todayISO(),H=['Tanggal','Jenis','Kegiatan','Status','Evaluasi / tindak lanjut'];
 el.innerHTML='<div class="sheet"><span class="pill">Laporan Kegiatan Humas</span><p class="small mut">Rekap menurut tanggal mulai kegiatan; berdasarkan catatan yang telah tersimpan, bukan bukti pelaksanaan yang sudah disahkan. Pengolahan dilakukan di perangkat pengguna.</p><div class="row"><label class="f">Dari<input id="hrA" type="date" value="'+today.slice(0,7)+'-01"></label><label class="f">Sampai<input id="hrB" type="date" value="'+today+'"></label><button class="btn" id="hrX">Excel</button><button class="btn pri" id="hrP">Cetak F4</button></div><div id="hrRows"></div></div>';
 const data=()=>humasLaporanRows(A,$('#hrA').value,$('#hrB').value),valid=()=>!!$('#hrA').value&&!!$('#hrB').value&&$('#hrA').value<=$('#hrB').value,rows=L=>L.map(x=>[x.tanggal,x.jenis,x.nama,x.status,x.catatan||'']),table=L=>'<table><thead><tr>'+H.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows(L).map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 const draw=()=>{const ok=valid(),L=ok?data():[];$('#hrX').disabled=$('#hrP').disabled=!ok;$('#hrRows').innerHTML=ok?'<p>'+L.length+' kegiatan · '+L.filter(x=>x.status==='Selesai').length+' berstatus Selesai</p><div class="scroll">'+table(L.slice(0,100))+'</div>'+(L.length>100?'<p class="small mut">Pratinjau 100 baris; ekspor memuat seluruh hasil.</p>':''):'<p class="note">Rentang tanggal tidak valid.</p>';};
 $('#hrA').onchange=$('#hrB').onchange=draw;
 $('#hrX').onclick=()=>{if(!valid())return;const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['LAPORAN KEGIATAN HUMAS',$('#hrA').value,$('#hrB').value],H,...rows(data())]),'Laporan');saveFile('Laporan Kegiatan Humas.xlsx',xlsxBlob(wb));};
 $('#hrP').onclick=()=>{if(!valid())return;const L=data(),a=$('#hrA').value,b=$('#hrB').value,pages=[];for(let i=0;i<Math.max(L.length,1);i+=8)pages.push(halaman(kopImg()+'<p class="jd">LAPORAN KEGIATAN HUMAS</p><p>Periode: '+esc(a)+' – '+esc(b)+'</p>'+table(L.slice(i,i+8))));pratinjau('Laporan Humas',pages);};draw();
};
