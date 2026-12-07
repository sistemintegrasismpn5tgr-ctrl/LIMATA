/* ===== Menu (muncul sesuai peran) ===== */
const SEMUA = PERAN;
const MENU = [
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
  { sep: 'Bidang' },
  { k: 'b-tu', t: 'Tata Usaha', r: ['TU', 'Kepala Sekolah', 'Admin Sistem'] },
  { k: 'b-kurikulum', t: 'Kurikulum', r: ['Kurikulum', 'Guru', 'Wali Kelas', 'Kepala Sekolah', 'Admin Sistem'] },
  { k: 'b-kesiswaan', t: 'Kesiswaan & BK', r: ['Kesiswaan', 'OSIS', 'BK', 'Wali Kelas', 'Kepala Sekolah', 'Admin Sistem'] },
  { k: 'b-sarpras', t: 'Sarpras, Lab & Perpus', r: ['Sarpras', 'Lab IPA', 'Lab Komputer', 'Perpustakaan', 'Kepala Sekolah', 'Admin Sistem'] },
  { k: 'b-humas', t: 'Humas', r: ['Humas', 'Petugas Kas', 'Pemeriksa Kas', 'Kepala Sekolah', 'Admin Sistem'] },
  { k: 'b-bos', t: 'BOS', r: ['Bendahara', 'Kepala Sekolah', 'Admin Sistem'] },
  { sep: 'Pimpinan & sistem' },
  { k: 'admin-center', t: 'Admin Control Center', r: ['Admin Sistem'] },
  { k: 'setuju', t: 'Persetujuan Peran', r: ['Kepala Sekolah', 'Admin Sistem'] },
  { k: 'log', t: 'Log Aktivitas', r: ['Kepala Sekolah', 'Admin Sistem'] },
  { k: 'atur', t: 'Pengaturan Sekolah', r: ['Admin Sistem', 'Kepala Sekolah', 'Kurikulum'] },
  { k: 'akun', t: 'Akun Saya', r: SEMUA }
];
const VIEWS = {};
let cur = 'beranda';
const boleh = k => k === 'beranda' || isAdmin() || MENU.some(m => m.k === k && has(...m.r));
function startApp() {
  $('#login').hidden = true; $('#app').hidden = false;
  let html = '<a href="#beranda" data-k="beranda">Beranda</a>', sep = '';
  MENU.forEach(m => { if (m.sep) { sep = m.sep; return; } if (!isAdmin() && !has(...m.r)) return; if (sep) { html += `<div class="sep">${sep}</div>`; sep = ''; } html += `<a href="#${m.k}" data-k="${m.k}">${m.t}</a>`; });
  $('#nav').innerHTML = html;
  $('#who').innerHTML = `<b>${esc(S.nama)}</b><br><span class="mut">${esc(S.peran.join(' · '))}</span><br><span class="mut small">TP ${esc(tpAktif())} ${esc(cfg('sem'))}</span>${adminAsli() ? `<label class="f" style="margin-top:8px">Lihat sebagai<select id="asSel"><option value="">Admin Sistem (semua menu)</option>${PERAN.filter(r => r !== 'Admin Sistem').map(r => `<option ${S.as === r ? 'selected' : ''}>${r}</option>`).join('')}</select></label>` : ''}`;
  $('#asSel') && ($('#asSel').onchange = e => { S.as = e.target.value; location.hash = 'beranda'; startApp(); toast(S.as ? 'Pratinjau: tampilan untuk peran ' + S.as : 'Kembali ke tampilan Admin Sistem'); });
  $('#asBar') && $('#asBar').remove();
  if (S.as) { const bar = document.createElement('div'); bar.id = 'asBar'; bar.className = 'note warn'; bar.style.margin = '0'; bar.innerHTML = `Pratinjau: Ibu/Bapak sedang melihat LIMATA sebagai <b>${esc(S.as)}</b>. Simulasi menu dan tampilan; penyimpanan dan tindakan server diblokir. <button class="btn sm" id="asOff">Kembali ke Admin Sistem</button>`; $('main').prepend(bar); $('#asOff').onclick = () => { S.as = ''; startApp(); }; }
  setSync(); updUndo(); render(); if (!S.as && pending()) scheduleFlush(500);
}
let RENDERING = false;
function render() {
  if (RENDERING) return; RENDERING = true;
  try {
    const fa = document.activeElement; if (fa && fa !== document.body && $('#view').contains(fa)) fa.blur();
    cur = location.hash.slice(1) || 'beranda'; if (!VIEWS[cur] || !boleh(cur)) cur = 'beranda';
    $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.k === cur));
    const h = new Date().getHours(), salam = h < 11 ? 'pagi' : h < 15 ? 'siang' : h < 18 ? 'sore' : 'malam';
    $('#hello').innerHTML = `Selamat ${salam}, <span class="name">${esc(S.nama)}</span>`;
    $('#sub').textContent = `Tahun pelajaran ${tpAktif()} · ${cfg('sem') ? 'Semester ' + cfg('sem') + ' · ' : ''}${tglID(todayISO())}`;
    try { VIEWS[cur]($('#view')); } catch (e) { console.error(e); $('#view').innerHTML = `<div class="sheet"><h2>Terjadi kesalahan</h2><p class="mut">${esc(e.message)}</p></div>`; }
  } finally { RENDERING = false; }
}
window.addEventListener('hashchange', () => S.d && render());
const viewOnly = t => `<div class="note small" style="margin-bottom:12px">Peran Anda dapat melihat data ini. Penambahan, impor, dan perubahan dilakukan oleh <b>${esc((TULIS[t] || []).join(' / '))}</b>.</div>`;

/* ===== Beranda ===== */
const anggotaTP = (tp = tpAktif()) => live('anggota').filter(a => a.tp === tp);
const siswaAktif = () => live('siswa').filter(s => (s.status || 'Aktif') === 'Aktif');
VIEWS.beranda = el => {
  const sa = siswaAktif(), terpasang = new Set(anggotaTP().map(a => a.siswaId)), belum = sa.filter(s => !terpasang.has(s.id)).length;
  const peg = (S.d.users || []).filter(u => u.aktif !== '0'), akun = peg.filter(u => peranOf(u).length);
  const rb = live('rombel').filter(r => r.tp === tpAktif());
  const tunggu = live('pengajuan').filter(q => q.status === 'Menunggu');
  const tiles = MENU.filter(m => m.k && m.k.startsWith('b-') && (isAdmin() || has(...m.r))).map(m => { const b = BIDANG[m.k]; return `<a class="card tile ${b.c}" href="#${m.k}"><small>${esc(b.tahap)}</small><b style="font-size:1.25rem">${esc(m.t)}</b><span class="small">${esc(b.ringkas)}</span></a>`; }).join('');
  el.innerHTML = `<div class="sheet"><span class="pill">Data induk · TP ${esc(tpAktif())}</span>
   <div class="cards" style="margin-bottom:12px"><a class="card tile c-lilac" href="#siswa"><small>Siswa aktif</small><b>${sa.length.toLocaleString('id-ID')}</b><small>${live('siswa').length - sa.length} mutasi/lulus/keluar</small></a>
   <a class="card tile c-blue" href="#rombel"><small>Rombel ${esc(tpAktif())}</small><b>${rb.length}</b><small>${belum ? belum + ' siswa belum punya rombel' : 'semua siswa sudah ditempatkan'}</small></a>
   <a class="card tile c-mint" href="#${boleh('pegawai') ? 'pegawai' : 'beranda'}"><small>Pegawai aktif</small><b>${peg.length}</b><small>${akun.length} punya akun LIMATA</small></a>
   <a class="card tile c-peach" href="#mapel"><small>Mata pelajaran</small><b>${live('mapel').length}</b></a></div>
   ${tunggu.length && has('Kepala Sekolah') ? `<div class="note warn">Ada <b>${tunggu.length}</b> pengajuan peran menunggu persetujuan Bapak/Ibu. <a href="#setuju">Buka Persetujuan Peran</a></div>` : ''}
   ${tunggu.length && isAdmin() && !has('Kepala Sekolah') ? `<div class="note">${tunggu.length} pengajuan peran sensitif sedang menunggu persetujuan Kepala Sekolah.</div>` : ''}
   ${!live('siswa').length && can('siswa') ? '<div class="note">Mulai dengan mengimpor data siswa dari Excel di menu <a href="#siswa">Siswa</a>.</div>' : ''}
   ${!peg.length && isAdmin() ? '<div class="note">Mulai dengan menambahkan pegawai dan memberi peran di menu <a href="#pegawai">Pegawai & Akun</a>.</div>' : ''}</div>
   ${tiles ? `<div class="sheet"><span class="pill">Bidang Anda</span><div class="cards">${tiles}</div><p class="small mut" style="margin-top:12px">Semua bidang memakai data induk yang sama: siswa, pegawai, rombel, dan mapel cukup diisi sekali.</p></div>` : ''}`;
};

/* ===== Peta bidang (alur dari Peta Alur LIMATA; dibangun bertahap) ===== */
const BIDANG = {
  'b-tu': { tahap: 'Tahap 1 · data induk sudah jalan', c: 'c-lilac', ringkas: 'Sumber data siswa & pegawai, surat, arsip', pakai: ['Siswa (data induk)', 'Pegawai (data induk)'],
    alur: ['Kelola data induk siswa dan pegawai, termasuk impor Excel dengan preview dan batal batch.', 'Mutasi siswa: status berubah (Mutasi/Lulus/Keluar), riwayat tetap tersimpan.', 'Register surat masuk dan keluar: arah, nomor, tanggal, pihak, perihal.', 'Disposisi surat dan penomoran otomatis.', 'Arsip dokumen pegawai dan siswa.', 'Siswa lulus diteruskan ke Humas sebagai alumni.'] },
  'b-kurikulum': { tahap: 'Tahap 2 · pembagian tugas & ABK sudah jalan', c: 'c-blue', ringkas: 'Tugas mengajar, jadwal, jurnal, nilai, ujian', pakai: ['Siswa & rombel', 'Pegawai (guru)', 'Mapel'],
    alur: ['Pembagian tugas: guru + rombel + mapel.', 'Jadwal pelajaran per hari dan JP, dengan cek bentrok guru/rombel.', 'Guru mengisi jurnal, presensi per pertemuan (H/S/I/A), dan nilai per penilaian.', 'Wali kelas melihat nilai semua mapel dan rekap presensi kelasnya.', 'Ujian: peserta per rombel, nomor ujian otomatis, ruang & kapasitas, kursi campur dua rombel.', 'Cetak perlengkapan ujian (UJN-03 s.d. UJN-23): jadwal, pengawas, daftar hadir, denah, kartu, nomor meja, label, serah terima, kejadian khusus, susulan.', 'Rapor, supervisi, kalender akademik.'] },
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
   ${k === 'b-tu' ? '<div class="btns" style="margin-top:16px"><a class="btn pri" href="#siswa">Data siswa</a><a class="btn" href="#pegawai">Pegawai & Akun</a></div>' : k === 'b-kurikulum' ? '<div class="btns" style="margin-top:16px"><a class="btn pri" href="#tugas">Pembagian Tugas</a><a class="btn" href="#abk">Analisis Beban Kerja</a></div><p class="small mut" style="margin-top:10px">Jadwal, jurnal, nilai, dan ujian dibangun berikutnya.</p>' : '<p class="small mut" style="margin-top:14px">Menu isian bidang ini dibangun pada tahap berikutnya di atas data induk yang sama.</p>'}</div>`;
});

/* Admin Control Center — simulasi menu, bukan impersonasi. */
const ADMIN_BIDANG = [
 ['Kepala Sekolah','Monitoring dan persetujuan'],['TU','Data induk, surat, arsip'],['Kurikulum','Pembagian tugas, jadwal, ujian, rapor'],['Kesiswaan','Rombel, mutasi, prestasi'],['Sarpras','Inventaris dan pemeliharaan'],['Humas','Kemitraan dan keuangan internal'],['Guru','Jurnal, presensi, nilai'],['Wali Kelas','Administrasi kelas'],['BK','Struktur layanan, tanpa catatan kasus rahasia'],['OSIS','Kegiatan dan prestasi'],['Lab IPA','Alat dan praktikum'],['Lab Komputer','PC dan pemeliharaan'],['Perpustakaan','Katalog dan peminjaman'],['Bendahara','Anggaran dan SPJ'],['Petugas Kas','Pencatatan kas'],['Pemeriksa Kas','Pemeriksaan kas']
];
VIEWS['admin-center'] = el => {
 if (!adminAsli() || S.as) { el.textContent = 'Akses khusus administrator.'; return; }
 el.innerHTML = '<div class="sheet"><span class="pill">Admin Control Center</span><h2 style="margin:10px 0">Pratinjau seluruh bidang</h2><p class="mut">Pilih peran untuk melihat menu. Mode ini tidak mengubah akun atau mengizinkan penyimpanan.</p><div class="cards" id="adminRoles"></div><p class="note small">BK: catatan kasus rahasia tidak termasuk. Modul yang belum dibangun tetap berupa peta pengembangan.</p></div>';
 const target = el.querySelector('#adminRoles');
 ADMIN_BIDANG.forEach(([role,desc]) => {
  const btn=document.createElement('button'); btn.type='button'; btn.className='card tile c-lilac'; btn.style.textAlign='left';
  const title=document.createElement('b'); title.textContent=role; const detail=document.createElement('small'); detail.textContent=desc;
  const count=document.createElement('small'); count.textContent=MENU.filter(m=>m.k && m.r.includes(role)).length+' menu tersedia';
  btn.append(title,detail,count); btn.onclick=()=>{ S.as=role; location.hash='beranda'; startApp(); }; target.append(btn);
 });
};
