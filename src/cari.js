/* ===== CARI MENU: ketik apa yang dicari, langsung tahu letaknya & bisa dibuka ===== */
/* [menu, kunci tab (LS), nilai tab, nama bagian, kata kunci tambahan] */
const CARI_BAGIAN = [
  ['siswa', 'siswaTab', 'data', 'Data Siswa', 'tambah siswa impor excel nisn nis biodata peserta didik dapodik sinkron bandingkan'],
  ['siswa', 'siswaTab', 'rpel', 'Cover & Rapor Pelengkap', 'impor wali kelas data rapor pelengkap identitas cover sampul'],
  ['siswa', 'siswaTab', 'daftar', 'Daftar Nama & Absensi', 'absen kelas daftar nama cetak blanko presensi'],
  ['siswa', 'siswaTab', 'rekap', 'Rekap siswa', 'jumlah siswa laki perempuan agama rekap'],
  ['guru', 'gTab', 'guru', 'Data Guru', 'pegawai nip nuptk pangkat golongan'],
  ['guru', 'gTab', 'tendik', 'Data Tendik', 'tenaga kependidikan staf tu ob security satpam'],
  ['guru', 'gTab', 'duk', 'DUK', 'daftar urut kepangkatan'],
  ['pegawai', null, null, 'Pegawai & Akun', 'pin akun login peran reset pin tambah pegawai'],
  ['rombel', null, null, 'Rombel & Penempatan', 'kelas wali kelas penempatan siswa rombongan belajar'],
  ['tt', 'ttTab', 'input', 'Input Tugas Tambahan', 'wakasek wali kelas pembina'],
  ['tt', 'ttTab', 'kelola', 'Kepanitiaan, POKJA & Tim', 'panitia tim pokja sk panitia'],
  ['tt', 'ttTab', 'rekap', 'Rekap per Guru', 'jam tugas tambahan'],
  ['tt', 'ttTab', 'kinerja', 'Penilaian Kinerja', 'nilai kinerja tugas tambahan skp'],
  ['tt', 'ttTab', 'grafik', 'Grafik & Efektivitas', 'grafik kinerja'],
  ['tt', 'ttTab', 'piket', 'Jadwal Piket', 'guru piket jadwal piket'],
  ['tt', 'ttTab', 'tu', 'Tugas TU', 'tugas tata usaha'],
  ['sk', null, null, 'SK Pembagian Tugas', 'surat keputusan lampiran sk mengajar'],
  ['abk', null, null, 'Analisis Beban Kerja', 'abk jam mengajar 24 jam beban'],
  ['jadwal', 'jdTab', 'kelas', 'Jadwal per kelas', 'jadwal pelajaran roster'],
  ['jadwal', 'jdTab', 'guru', 'Jadwal per guru', 'jadwal mengajar saya'],
  ['jadwal', 'jdTab', 'susun', 'Susun jadwal otomatis', 'buat jadwal otomatis generate'],
  ['jadwal', 'jdTab', 'laporan', 'Laporan Kurikulum', 'beban aktual pengganti konfirmasi JP perangkat supervisi'],
  ['jadwal', 'jdTab', 'cek', 'Bentrok & kekurangan', 'jadwal bentrok tabrakan'],
  ['jadwal', 'jdTab', 'waktu', 'Waktu pelajaran', 'jam pelajaran istirahat bel'],
  ['jadwal', 'jdTab', 'cetak', 'Cetak jadwal & Excel', 'print jadwal'],
  ['perangkat', null, null, 'Perangkat Pembelajaran', 'modul ajar atp cp prota promes rpp kumpul perangkat'],
  ['skenario', null, null, 'Cadangan & Skenario', 'skenario cadangan simulasi'],
  ['jurnal', 'jrTab', 'konfirmasi', 'Konfirmasi kehadiran', 'presensi absen siswa per jam mapel kelas'],
  ['jurnal', 'jrTab', 'isi', 'Jurnal opsional', 'agenda mengajar jurnal kelas'],
  ['jurnal', 'jrTab', 'riwayat', 'Riwayat jurnal saya', 'jurnal lama'],
  ['jurnal', 'jrTab', 'pantau', 'Pantauan kelas', 'guru pengganti konfirmasi kelas jadwal'],
  ['jurnal', 'jrTab', 'wali', 'Rekap kehadiran kelas', 'rekap absen wali kelas'],
  ['nilai', 'nlTab', 'buku', 'Buku nilai', 'input nilai sumatif formatif rapor'],
  ['nilai', 'nlTab', 'leger', 'Leger kelas', 'leger rapor ranking peringkat'],
  ['nilai', 'nlTab', 'atur', 'Bobot & KKTP', 'kktp kkm bobot sts sas'],
  ['supervisi', null, null, 'Supervisi Akademik', 'supervisi kelas observasi guru instrumen'],
  ['ujian', null, null, 'Ujian / Asesmen', 'asts asas sts sas pts pas ujian jadwal ujian ruang pengawas kartu peserta denah'],
  ['kokurikuler', null, null, 'Kokurikuler', 'p5 projek tema kokurikuler'],
  ['kalender', null, null, 'Kalender Akademik', 'hari libur agenda kalender pendidikan'],
  ['piket', 'pkTab', 'siswa', 'Kehadiran siswa (piket)', 'siswa terlambat sakit izin alpa dispensasi'],
  ['piket', 'pkTab', 'guru', 'Guru tidak hadir & pengganti', 'guru izin sakit dinas luar tanpa keterangan guru pengganti tugas pengganti jam kosong'],
  ['piket', 'pkTab', 'rekap', 'Rekap & laporan piket', 'laporan harian piket'],
  ['kesiswaan', 'ksTab', 'catat', 'Catat pelanggaran', 'tata tertib tatib poin pelanggaran atribut'],
  ['kesiswaan', 'ksTab', 'riwayat', 'Riwayat & verifikasi pelanggaran', 'verifikasi pelanggaran'],
  ['kesiswaan', 'ksTab', 'siswa', 'Rekap pelanggaran per siswa', 'surat panggilan orang tua poin siswa'],
  ['kesiswaan', 'ksTab', 'kelas', 'Rekap pelanggaran per kelas', 'rekap kelas'],
  ['kesiswaan', 'ksTab', 'prestasi', 'Prestasi siswa', 'juara lomba prestasi'],
  ['kesiswaan', 'ksTab', 'atur', 'Jenis & poin pelanggaran', 'atur poin'],
  ['ekskul', 'ekTab', 'eks', 'Ekstrakurikuler', 'ekskul pramuka anggota presensi ekskul pembina'],
  ['ekskul', 'ekTab', 'osis', 'Program kerja OSIS', 'proker osis'],
  ['bk', null, null, 'Layanan BK', 'konseling bimbingan konseling catatan bk rahasia'],
  ['sarpras', 'spT', 'aset', 'Inventaris / aset', 'barang inventaris aset kondisi'],
  ['sarpras', 'spT', 'pinjam', 'Peminjaman barang & buku', 'pinjam kembali buku perpustakaan'],
  ['sarpras', 'spT', 'rusak', 'Laporan kerusakan', 'rusak perbaikan lapor kerusakan'],
  ['sarpras', 'spT', 'kunjung', 'Kunjungan perpustakaan', 'pengunjung perpus'],
  ['sarpras', 'spT', 'prekap', 'Rekap & laporan perpustakaan', 'laporan perpus'],
  ['sarpras', 'spT', 'jurnal', 'Jurnal penggunaan lab', 'lab ipa lab komputer praktikum'],
  ['kas', 'kasTab', 'input', 'Catat transaksi kas', 'pemasukan pengeluaran sumbangan sertifikasi kompensasi lsm ob security gaji kegiatan'],
  ['kas', 'kasTab', 'amal', 'Amal Selasa per kelas', 'infak amal selasa'],
  ['kas', 'kasTab', 'daftar', 'Daftar & verifikasi kas', 'verifikasi kas'],
  ['kas', 'kasTab', 'data', 'Backup & impor Excel kas', 'laporan terdahulu upload excel kas'],
  ['kas', 'kasTab', 'ref', 'Dana & kategori kas', 'kategori kas'],
  ['kaslap', null, null, 'Laporan & Grafik Kas', 'grafik pemasukan pengeluaran laporan keuangan humas'],
  ['tu-dash', null, null, 'Dasbor Koordinator TU', 'subbidang penugasan tata usaha bos bop'],
  ['kepeg', 'kpTab', 'hadir', 'Daftar hadir manual pegawai', 'absen pegawai rekap kehadiran bulanan tahunan'],
  ['kepeg', 'kpTab', 'cuti', 'Cuti & izin pegawai', 'cuti tahunan izin sakit'],
  ['kepeg', 'kpTab', 'proses', 'KGB, kenaikan pangkat, pensiun, mutasi', 'kgb naik pangkat pensiun mutasi pegawai'],
  ['kepeg', 'kpTab', 'skumptk', 'SKUMPTK', 'tunjangan keluarga'],
  ['kepeg', 'kpTab', 'pr', 'Personal record pegawai', 'biodata riwayat pegawai'],
  ['kepeg', 'kpTab', 'dokumen', 'Dokumen & lembar pembatas pegawai', 'checklist berkas map'],
  ['kepeg', 'kpTab', 'surat', 'Surat tugas & keterangan pegawai', 'st surat tugas'],
  ['kepeg', 'kpTab', 'tenggat', 'Monitoring tenggat kepegawaian', 'pengingat'],
  ['gaji', 'gjTab', 'bulan', 'Gaji bulanan', 'laporan gaji slip'],
  ['gaji', 'gjTab', 'insentif', 'Insentif & SPJ', 'spj tanda terima honor'],
  ['tu-siswa', 'tsTab', 'induk', 'Buku induk siswa', 'induk'],
  ['tu-siswa', 'tsTab', 'klapper', 'Buku klapper', 'klaper indeks'],
  ['tu-siswa', 'tsTab', 'nominatif', 'Daftar nominatif', 'nominatif'],
  ['tu-siswa', 'tsTab', 'ijazah', 'Ijazah & penyerahan', 'register ijazah'],
  ['tu-siswa', 'tsTab', 'legal', 'Legalisasi dokumen', 'legalisir'],
  ['tu-siswa', 'tsTab', 'surat', 'Surat keterangan siswa (aktif, pindah, lulus)', 'skl suket'],
  ['dapodik-op', null, null, 'Operator Dapodik', 'cek data nisn nip ganda perbaikan'],
  ['persuratan', null, null, 'Persuratan & pengarsipan', 'nomor surat register arsip'],
  ['template', null, null, 'Template dokumen', 'format surat kop draf'],
  ['menu-atur', 'maTab', 'menu', 'Penyusun menu', 'atur menu sembunyikan urutan nama menu'],
  ['menu-atur', 'maTab', 'matriks', 'Matriks hak akses', 'izin peran akses rbac'],
  ['lapwali', null, null, 'Laporan wali kelas & presentasi rapat', 'rapat dinas akhir semester ppt presentasi kondisi kelas angkatan'],
  ['alur', 'alTab', 'masuk', 'Pengajuan & persetujuan (Smart Workflow)', 'ajukan verifikasi setujui revisi pengadaan izin kegiatan permohonan'],
  ['dokumen', null, null, 'Document Center', 'arsip digital pdf scan unggah berkas drive'],
  ['kepeg-saya', null, null, 'Kepegawaian saya', 'ajukan cuti rekap hadir slip'],
  ['surat-tu', null, null, 'Register Surat TU', 'agenda surat masuk keluar buku agenda'],
  ['tu', 'tuTab', 'nomor', 'Nomor surat keluar', 'nomor surat otomatis'],
  ['tu', 'tuTab', 'disposisi', 'Disposisi surat masuk', 'disposisi'],
  ['tu', 'tuTab', 'mutasi', 'Mutasi siswa', 'pindah sekolah siswa masuk keluar'],
  ['tu', 'tuTab', 'suket', 'Surat keterangan siswa', 'surat keterangan aktif pindah'],
  ['tu', 'tuTab', 'alumni', 'Alumni', 'lulusan'],
  ['rapat', null, null, 'Rapat & Daftar Hadir', 'daftar hadir rapat blanko notulen kode hadir'],
  ['sistem', 'syTab', 'naik', 'Kenaikan kelas & TP baru', 'naik kelas lulus tahun pelajaran baru'],
  ['sistem', 'syTab', 'backup', 'Backup data', 'cadangkan unduh semua data'],
  ['sistem', 'syTab', 'arsip', 'Arsip data lama', 'arsip'],
  ['sistem', 'syTab', 'aman', 'Keamanan & riwayat masuk', 'login gagal riwayat masuk'],
  ['log', null, null, 'Log Aktivitas', 'riwayat perubahan siapa mengubah'],
  ['atur', null, null, 'Pengaturan Sekolah', 'kop surat logo nama kepala sekolah nip semester tahun pelajaran'],
  ['akun', null, null, 'Akun Saya', 'ganti pin ubah pin'],
  ['kepsek', null, null, 'Dasbor Kepala Sekolah', 'ringkasan pimpinan'],
  ['setuju', null, null, 'Persetujuan Peran', 'pengajuan peran setujui']
];
const normCari = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ');
/* tiap kata dicocokkan dengan awal kata ("eko" tidak cocok dengan "sekolah"); angka boleh di tengah (NISN/NIP) */
function cocokKata(teks, w) { const n = normCari(teks), tk = n.split(/\s+/); return w.every(a => tk.some(t => t.startsWith(a)) || (/^\d{3,}$/.test(a) && n.replace(/ /g, '').includes(a))); }
function hasilCari(q) {
  const w = normCari(q).split(/\s+/).filter(Boolean); if (!w.length) return [];
  const kel = {}; let sep = ''; MENU.forEach(m => { if (m.sep) sep = m.sep; else kel[m.k] = sep; });
  const L = MENU.filter(m => m.k && lihatMenu(m) && VIEWS[m.k]).map(m => ({ k: m.k, menu: m.t, kel: kel[m.k], bagian: '', teks: m.t }));
  CARI_BAGIAN.forEach(([k, key, val, bag, kata]) => { if(k==='jadwal'&&val==='laporan'&&!isAdmin()&&!has('Kurikulum','Kepala Sekolah'))return; const m = MENU.find(x => x.k === k); if (!m || !lihatMenu(m) || !VIEWS[k]) return; L.push({ k, key, val, menu: m.t, kel: kel[k], bagian: bag === m.t ? '' : bag, teks: bag + ' ' + kata }); });
  return L.map(x => { const t = normCari(x.teks + ' ' + x.menu), judul = normCari(x.bagian || x.menu);
    if (!cocokKata(t, w)) return null;
    return Object.assign(x, { skor: (judul.startsWith(w[0]) ? 3 : 0) + (judul.includes(w.join(' ')) ? 2 : 0) + (x.bagian ? 0 : 1) }); })
    .filter(Boolean).sort((a, b) => b.skor - a.skor).filter((x, i, A) => A.findIndex(y => y.k === x.k && (y.val || '') === (x.val || '')) === i).slice(0, 8);
}
/* cari orang: siswa (nama/NISN/NIS) & guru/tendik (nama/NIP) */
function cariOrang(q) {
  const w = normCari(q).split(/\s+/).filter(Boolean); if (!w.length || normCari(q).replace(/ /g, '').length < 2) return [];
  const cocok = t => cocokKata(t, w);
  const sis = siswaAktifAll().filter(s => cocok(`${s.nama} ${s.nisn || ''} ${s.nis || ''} ${s.kelas || ''}`)).sort(urutNama).slice(0, 8)
    .map(s => ({ tipe: 'siswa', id: s.id, judul: s.nama, ket: `Siswa · kelas ${s.kelas || '–'}${s.nisn ? ' · NISN ' + s.nisn : ''}` }));
  const peg = ['Guru', 'Tendik'].flatMap(j => pegawaiP(j).map(g => Object.assign({}, g, { _j: j }))).filter(g => cocok(`${g.nama} ${g.nip || ''}`)).sort(urutNama).slice(0, 8)
    .map(g => ({ tipe: 'pegawai', id: g.id, jenis: g._j, judul: g.nama, ket: `${g._j === 'Guru' ? 'Guru' : 'Tendik'}${g.nip ? ' · NIP ' + g.nip : ''}${g.status ? ' · ' + g.status : ''}` }));
  return [...sis, ...peg];
}
function infoSiswa(id) {
  const s = live('siswa').find(x => x.id === id); if (!s) return; const wk = s.kelas ? waliOf(s.kelas) : null, bisaPiket = MENU.some(m => m.k === 'piket' && lihatMenu(m));
  const baris = [['Kelas', s.kelas], ['NISN', s.nisn], ['NIS', s.nis], ['L/P', s.jk], ['Agama', s.agama], ['Tempat, tgl lahir', [s.tempatLahir, s.tglLahir ? tglID(s.tglLahir) : ''].filter(Boolean).join(', ')], ['Wali kelas', wk && wk.nama], ['Orang tua', s.ortu], ['HP orang tua', s.hpOrtu]].filter(b => b[1]);
  dialog(`<h2>${esc(s.nama)}</h2><table class="small" style="width:100%">${baris.map(([a, b]) => `<tr><td class="mut" style="width:38%">${a}</td><td><b>${esc(b)}</b></td></tr>`).join('')}</table>
   <div class="btns" style="justify-content:flex-end;margin-top:12px">${bisaPiket && s.kelas ? '<button class="btn" id="isP">Buka di Dasbor Piket</button>' : ''}<button class="btn pri" id="isX">Tutup</button></div>`, close => {
    $('#isX').onclick = close;
    $('#isP') && ($('#isP').onclick = () => { close(); LS.set('pkTab', 'siswa'); LS.set('pkK', s.kelas); LS.set('pkSorot', s.id); if (location.hash.slice(1) === 'piket') render(); else location.hash = 'piket'; });
  });
}
function bukaOrang(x) { const i = $('#cariMenu'); if (i) { i.value = ''; i.blur(); } $('#cariHasil') && ($('#cariHasil').hidden = true); if (x.tipe === 'siswa') profilSiswa(x.id); else profilPegawai(x.id); }
function bukaHasil(x) { if (x.key) LS.set(x.key, x.val); const i = $('#cariMenu'); if (i) { i.value = ''; i.blur(); } $('#cariHasil') && ($('#cariHasil').hidden = true); if (location.hash.slice(1) === x.k) render(); else location.hash = x.k; }
function pasangCari() {
  if ($('#cariMenu')) return;
  const box = document.createElement('div'); box.className = 'cari';
  box.innerHTML = `<div class="cari-baris"><input id="cariMenu" type="search" placeholder="Cari menu, siswa, guru…" autocomplete="off" aria-label="Cari menu, siswa, atau guru"><button type="button" class="btn sm menu-hp" id="menuHp" aria-label="Semua menu">☰ Menu</button></div><div id="cariHasil" class="cari-hasil" hidden></div>`;
  $('#nav').before(box);
  const inp = $('#cariMenu'), out = $('#cariHasil'); let H = [], pil = 0;
  const tampil = () => { const q = inp.value.trim(); if (!q) { out.hidden = true; return; } const M = hasilCari(q), O = cariOrang(q); H = [...M, ...O]; pil = 0;
    const btn = (x, i) => x.tipe ? `<button type="button" data-i="${i}" class="${i === pil ? 'on' : ''}"><b>${esc(x.judul)}</b><span>${esc(x.ket)}</span></button>`
      : `<button type="button" data-i="${i}" class="${i === pil ? 'on' : ''}"><b>${esc(x.bagian || x.menu)}</b><span>${esc(x.kel ? x.kel + ' › ' : '')}${esc(x.menu)}${x.bagian ? ' › ' + esc(x.bagian) : ''}</span></button>`;
    const grup = (lbl, a, b) => b > a ? `<div class="cari-grup">${lbl}</div>` + H.slice(a, b).map((x, j) => btn(x, a + j)).join('') : '';
    const nS = O.filter(x => x.tipe === 'siswa').length;
    out.innerHTML = H.length ? grup('Menu', 0, M.length) + grup('Siswa', M.length, M.length + nS) + grup('Guru & Tendik', M.length + nS, H.length)
      : `<div class="kosong">Tidak ketemu "${esc(q)}". Coba nama, NISN/NIP, atau kata lain (mis. <i>surat</i>, <i>nilai</i>, <i>absen</i>), atau menu itu memang bukan untuk peran Anda.</div>`; out.hidden = false; };
  const tandai = () => out.querySelectorAll('[data-i]').forEach(b => b.classList.toggle('on', +b.dataset.i === pil));
  inp.oninput = tampil; inp.onfocus = () => inp.value.trim() && tampil();
  inp.onkeydown = e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!H.length) return; pil = (pil + (e.key === 'ArrowDown' ? 1 : H.length - 1)) % H.length; tandai(); }
    else if (e.key === 'Enter') { e.preventDefault(); H[pil] && (H[pil].tipe ? bukaOrang(H[pil]) : bukaHasil(H[pil])); } else if (e.key === 'Escape') { inp.value = ''; out.hidden = true; inp.blur(); } };
  out.onmousedown = e => e.preventDefault();
  out.onclick = e => { const b = e.target.closest('[data-i]'); if (b) { const x = H[+b.dataset.i]; x.tipe ? bukaOrang(x) : bukaHasil(x); } };
  inp.addEventListener('blur', () => setTimeout(() => { out.hidden = true; }, 150));
}
document.addEventListener('keydown', e => { if ($('#app') && $('#app').hidden) return; const t = e.target, ketik = t && (/INPUT|TEXTAREA|SELECT/.test(t.tagName) || t.isContentEditable);
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' || (e.key === '/' && !ketik)) { const i = $('#cariMenu'); if (i) { e.preventDefault(); i.focus(); i.select(); } } });

/* kolom ketik-untuk-mencari di atas sebuah dropdown nama: menyaring pilihan & memilih yang pertama cocok */
function cariSelect(sel, ph) {
  if (!sel || sel.dataset.cari) return; sel.dataset.cari = '1';
  const semua = [...sel.options].map(o => ({ v: o.value, t: o.textContent, g: o.parentElement.tagName === 'OPTGROUP' ? o.parentElement.label : '' }));
  const inp = document.createElement('input'); inp.type = 'search'; inp.placeholder = ph || 'ketik nama…'; inp.autocomplete = 'off'; inp.style.cssText = 'margin-bottom:4px;min-height:34px';
  sel.before(inp);
  const isi = q => { const w = normCari(q).split(/\s+/).filter(Boolean), L = semua.filter(o => !o.v || !w.length || cocokKata(o.t, w)).filter(o => o.v || !w.length), cur = sel.value;
    const grp = {}; L.forEach(o => (grp[o.g] = grp[o.g] || []).push(o));
    sel.innerHTML = Object.keys(grp).map(g => { const h = grp[g].map(o => `<option value="${esc(o.v)}">${esc(o.t)}</option>`).join(''); return g ? `<optgroup label="${esc(g)}">${h}</optgroup>` : h; }).join('') || '<option value="">— tidak ketemu —</option>';
    if (L.some(o => o.v === cur) && !w.length) sel.value = cur; else if (w.length && L[0]) sel.value = L[0].v;
  };
  inp.oninput = () => isi(inp.value);
  inp.onkeydown = e => { if (e.key === 'Escape') { inp.value = ''; isi(''); } if (e.key === 'Enter') { e.preventDefault(); sel.focus(); } };
}

/* HP/tablet: daftar semua menu per kelompok dalam satu layar (menu samping berubah jadi strip mendatar) */
function bukaMenuHp() {
  if (isAdmin()||has('Kurikulum')) { dialog(`<h2>${isAdmin()?'Menu Admin':'Menu Kurikulum'}</h2><div class="admin-menu-dialog"><input type="search" data-jp-search placeholder="Cari menu…" aria-label="Cari menu">${adminNavHtml(true)}</div>`, close => { jpMenu($('.admin-menu-dialog')); $$('[data-mh]').forEach(a => a.onclick = () => close()); }); return; }
  let sep = '', html = ''; menuTampil().forEach(m => { if (m.sep) { sep = m.sep; return; } if (!lihatMenu(m)) return; if (sep) { html += `<div class="sep" style="margin:10px 0 4px">${esc(sep)}</div>`; sep = ''; } html += `<a class="notif-i" href="#${m.k}" data-mh="1"><b>${esc(judulMenu(m))}</b></a>`; });
  dialog(`<h2>Semua menu</h2><a class="notif-i" href="#beranda" data-mh="1"><b>Beranda</b></a>${html}`, close => { $$('[data-mh]').forEach(a => a.onclick = () => close()); }); }
document.addEventListener('click', e => { if (e.target && e.target.id === 'menuHp') bukaMenuHp(); });
