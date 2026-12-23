/**
 * BACKEND LIMATA — Sistem Informasi Terintegrasi SMP Negeri 5 Tangerang
 * Tahap 1: data induk (siswa, pegawai, rombel, mapel) + akun & peran per bidang.
 * Tahap 3–4: kesiswaan (tata tertib, prestasi), BK rahasia, sarpras/lab/perpustakaan.
 * Tahap 2 (sebagian): pembagian tugas, analisis beban kerja, jadwal pelajaran, perangkat pembelajaran, cadangan/skenario.
 * Admin Sistem dapat mengakses dan mengubah semua data; semua tindakan tercatat di log.
 *
 * Pemasangan (sekali):
 * 1. Buat Google Sheet baru "Database LIMATA SMPN 5 Tangerang".
 * 2. Ekstensi > Apps Script. Hapus isinya, tempel seluruh file ini, simpan.
 * 3. Terapkan > Penerapan baru > Aplikasi web (Jalankan sebagai: Saya, Akses: Siapa saja).
 * 4. Salin URL berakhiran /exec ke API_URL di src/core.js (atau isi di layar masuk).
 * Setelah kode diubah: Terapkan > Kelola penerapan > Edit > Versi baru (URL tetap).
 * PIN Admin Sistem awal dibuat acak oleh fungsi setup() dan tampil sekali di Log eksekusi.
 */

const JEJAK = ['inputOleh', 'inputPada', 'ubahOleh', 'ubahPada'];
const TABLES = {
  /* Tata Usaha: kepegawaian, administrasi kesiswaan TU, Dapodik, persuratan, template (data induk tetap users/profil/siswa) */
  pegRiwayat: ['id','pegawaiId','jenis','tanggal','data','status','hapus'],
  hadirPeg: ['id','bulan','pegawaiId','H','DL','S','I','A','ket','hapus'],
  gaji: ['id','periode','jenis','pegawaiId','data','status','alasan','riwayat','hapus'],
  siswaAdm: ['id','siswaId','jenis','tanggal','data','status','hapus'],
  dapodikCek: ['id','status','catatan','oleh','waktu','hapus'],
  template: ['id','kode','nama','versi','data','status','riwayat','hapus'],
  suratMeta: ['id','kategori','klasifikasi','modul','refId','templateId','hapus'],
  /* Document Center: metadata di Sheet, berkas di Google Drive akun sekolah (privat; dibuka lewat server sesuai hak akses) */
  /* Smart Workflow: pengajuan → verifikasi → persetujuan → (koreksi) → arsip */
  /* Laporan wali kelas untuk rapat (impor Google Form / isi langsung) + catatan rapat per kelas */
  lapWali: ['id','tp','sem','kelas','data','catatan','hapus'],
  lwTindak: ['id','tp','sem','kelas','bidang','keputusan','pj','target','status','hasil','versi','hapus'],
  spKebutuhan: ['id','tp','sem','kelas','item','sumber','barang','jumlah','satuan','prioritas','penanganan','status','catatan','versi','hapus'],
  spRealisasi: ['id','kebutuhanId','tp','sem','kelas','barang','jumlah','satuan','estimasi','biaya','tanggal','bukti','hasil','hapus'],
  spDistribusi: ['id','asetId','mode','lokasi','tanggal','penerima','catatan','status','sebelum','sesudah','hapus'],
  spKib: ['id','kelompok','register','tglPerolehan','nilai','dokumen','ket','hapus'],
  spLabel: ['id','asetId','label','serial','ket','hapus'],
  spOpname: ['id','asetId','tp','sem','tanggal','lokasi','nama','kode','sistem','baik','ringan','berat','catatan','status','review','hapus'],
  akunOsis: ['id','siswaId','jabatan','pinHash','aktif','hapus'],
  alur: ['id','jenis','judul','isi','pengaju','pengajuNama','tahap','status','langkah','catatan','riwayat','refDok','tanggal','hapus'],
  dokumen: ['id','induk','versi','judul','kategori','klasifikasi','modul','refId','akses','pemilik','fileId','nama','mime','ukuran','tanggal','ket','hapus'],
  publikasiHumas: ['id','judul','tanggal','kanal','isi','tautan','izin','status','pembuatId','peninjauId','catatan','hapus'],
  layananHumas: ['id','jenis','tanggal','topik','uraian','status','tindak','nilai','pencatatId','hapus'],
  sopHumas: ['id','kode','judul','versi','tujuan','langkah','penanggung','status','pembuatId','peninjauId','catatan','hapus'],
  adminHumas: ['id','jenis','tanggal','nama','instansi','tujuan','akhir','status','catatan','pencatatId','hapus'],
  suratHumas: ['id','jenis','tanggal','pihak','perihal','isi','status','pembuatId','pembuat','catatan','hapus'],
  suratTU: ['id','arah','tanggal','nomor','pihak','perihal','status','hapus'],
  siswa:     ['id', 'nis', 'nisn', 'nama', 'jk', 'agama', 'tempatLahir', 'tglLahir', 'ortu', 'hpOrtu', 'alamat', 'kelas', 'status', 'batch', 'hapus'],
  rombel:    ['id', 'nama', 'tp', 'waliId', 'hapus'],
  ksAgenda: ['id','tp','jenis','sumber','judul','tanggal','lokasi','pj','target','anggaran','izin','status','peserta','biaya','hasil','lanjut','lpj','versi','hapus'],
  ksMpls: ['id','tp','jenis','judul','tanggal','jam','lokasi','pj','anggota','status','hasil','versi','hapus'],
  ksBina: ['id','tp','siswaId','kelas','kategori','tanggal','tindakan','target','pj','status','hasil','oleh','versi','hapus'],
  anggota:   ['id', 'siswaId', 'rombelId', 'tp', 'hapus'],
  mapel:     ['id', 'kode', 'nama', 'kelompok', 'hapus', 'jp7', 'jp8', 'jp9'],
  tugas:     ['id', 'tp', 'sem', 'guruId', 'mapelId', 'rombelId', 'jp', 'hapus'],
  tambahan:  ['id', 'tp', 'sem', 'guruId', 'jenisId', 'ket', 'hapus'],
  jenisTambahan: ['id', 'nama', 'jp', 'utama', 'urut', 'hapus'],
  profil:    ['id', 'data', 'hapus'],
  tt:        ['id', 'tp', 'sem', 'guruId', 'kategori', 'jenis', 'peran', 'jam', 'ket', 'berperan', 'nilai', 'kelasId', 'hapus'],
  tu:        ['id', 'urut', 'nama', 'nip', 'jabatan', 'tugas', 'fungsi', 'ket', 'hapus'],
  pk:        ['id', 'tp', 'sem', 'guruId', 'skor', 'hapus'],
  jadwal:    ['id', 'tp', 'sem', 'hari', 'jam', 'rombelId', 'guruId', 'mapelId', 'hapus'],
  versiJadwal: ['id','tp','sem','no','mulai','urut','jumlah','data','pada','oleh'],
  skenario:  ['id', 'sid', 'tp', 'sem', 'nama', 'ket', 'urut', 'data', 'hapus'],
  perangkat: ['id', 'tp', 'sem', 'guruId', 'items', 'catatan', 'hapus'],
  tatib:     ['id', 'tp', 'tanggal', 'jam', 'siswaId', 'kelas', 'jenis', 'poin', 'ket', 'pencatat', 'status', 'verifikator', 'hapus'],
  prestasi:  ['id', 'tp', 'tanggal', 'siswaId', 'kelas', 'lomba', 'bidang', 'tingkat', 'juara', 'penyelenggara', 'ket', 'pencatat', 'status', 'verifikator', 'hapus'],
  bk:        ['id', 'tp', 'tanggal', 'siswaId', 'kelas', 'layanan', 'masalah', 'tindak', 'status', 'konselor', 'hapus'],
  bkKasus: ['id','tp','tanggal','kategori','judul','siswa','kronologi','status','hasil','konselor','versi','hapus'],
  bkTahap: ['id','kasusId','tanggal','jenis','uraian','hasil','target','konselor','hapus'],
  bkBukti: ['id','kasusId','tanggal','judul','nama','mime','fileId','konselor','hapus'],
  bkTerusan: ['id','kasusId','tp','siswaId','nama','kelas','jenis','tujuan','tanggal','nomor','ringkasan','tindakan','buktiPersetujuan','status','konselor','review','hasilTerima','ttdRef','versi','hapus'],
  bkProgram: ['id','tp','jenis','judul','tanggal','sasaran','rencana','hasil','status','konselor','versi','hapus'],
  rawatAset: ['id','unit','asetId','rencana','jenis','status','tanggalSelesai','hasil','hapus'],
  ruangAset: ['id','unit','kode','nama','gedung','lantai','kapasitas','pjId','ket','hapus'],
  aset:      ['id', 'unit', 'kode', 'nama', 'kategori', 'lokasi', 'jumlah', 'baik', 'rusakRingan', 'rusakBerat', 'tahun', 'sumber', 'ket', 'hapus'],
  pinjam:    ['id', 'unit', 'asetId', 'peminjamJenis', 'peminjamId', 'peminjamNama', 'kelas', 'jumlah', 'tglPinjam', 'tglKembali', 'tglDikembalikan', 'status', 'ket', 'hapus'],
  kerusakan: ['id', 'unit', 'asetId', 'tanggal', 'pelapor', 'uraian', 'tingkat', 'status', 'tindak', 'hapus'],
  kunjungan: ['id', 'tanggal', 'siswaId', 'kelas', 'keperluan', 'hapus'],
  presensi:  ['id', 'tanggal', 'siswaId', 'kelas', 'status', 'jam', 'ket', 'pencatat', 'hapus'],
  pulang: ['id','tp','sem','tanggal','jenis','rid','sid','waktu','ket','oleh','versi','hapus'],
  absenGuru: ['id', 'tanggal', 'guruId', 'status', 'ket', 'pencatat', 'hapus'],
  pengganti: ['id', 'tanggal', 'hari', 'jam', 'rombelId', 'mapelId', 'guruId', 'tugas', 'penggantiId', 'ket', 'hapus'],
  kas:       ['id', 'tanggal', 'dana', 'arah', 'kategori', 'uraian', 'kelas', 'jumlah', 'bukti', 'pencatat', 'status', 'pemeriksa', 'batch', 'hapus'],
  disposisi: ['id', 'suratId', 'ringkas', 'tanggal', 'kepada', 'instruksi', 'batas', 'status', 'oleh', 'catatan', 'hapus'],
  mutasi:    ['id', 'siswaId', 'jenis', 'tanggal', 'kelas', 'sekolah', 'alasan', 'nomorSurat', 'hapus'],
  jurnalLab: ['id', 'unit', 'tanggal', 'jam', 'kelas', 'guruId', 'kegiatan', 'alat', 'catatan', 'hapus'],
  jurnal:    ['id', 'tanggal', 'jam', 'rombelId', 'mapelId', 'guruId', 'materi', 'catatan', 'hapus'],
  konfirmasiJP: ['id','tanggal','jam','rombelId','mapelId','guruId','absen','versi','hapus'],
  presMapel: ['id', 'jurnalId', 'tanggal', 'siswaId', 'rombelId', 'mapelId', 'status', 'hapus'],
  supervisi: ['id', 'tp', 'sem', 'guruId', 'tanggal', 'jenis', 'supervisor', 'skor', 'nilai', 'catatan', 'tindak', 'status', 'hapus'],
  kalender:  ['id', 'mulai', 'selesai', 'jenis', 'nama', 'ket', 'hapus'],
  ujian:     ['id', 'tp', 'sem', 'nama', 'mulai', 'selesai', 'data', 'hapus'],
  ekskul:    ['id', 'nama', 'pembinaId', 'hari', 'tempat', 'jenis', 'hapus'],
  anggotaEks: ['id', 'ekskulId', 'siswaId', 'tp', 'nilai', 'ket', 'hapus'],
  presEks:   ['id', 'ekskulId', 'tanggal', 'hadir', 'kegiatan', 'hapus'],
  proker:    ['id', 'tp', 'nama', 'sekbid', 'waktu', 'pj', 'anggaran', 'status', 'ket', 'hapus'],
  kokTema:   ['id', 'tp', 'sem', 'tema', 'judul', 'jenjang', 'fasilitator', 'mulai', 'selesai', 'dimensi', 'hapus'],
  kokNilai:  ['id', 'temaId', 'siswaId', 'data', 'catatan', 'hapus'],
  nilai:     ['id', 'tp', 'sem', 'rombelId', 'mapelId', 'guruId', 'data', 'hapus'],
  rapat:     ['id', 'tanggal', 'mulai', 'selesai', 'tempat', 'acara', 'pimpinan', 'peserta', 'notulen', 'hapus'],
  hadirRapat: ['id', 'rapatId', 'userId', 'status', 'waktu', 'oleh', 'hapus'],
  raporSemester: ['id','tp','sem','rombelId','siswaId','data','versi','hapus'],
  rpel:      ['id', 'status', 'anakKe', 'alamatSiswa', 'telp', 'asal', 'ayah', 'ibu', 'alamatOrtu', 'telpOrtu', 'kerjaAyah', 'kerjaIbu', 'wali', 'alamatWali', 'telpWali', 'kerjaWali', 'hapus'],
  pengajuan: ['id', 'userId', 'peran', 'alasan', 'status', 'pengaju', 'pemutus', 'hapus'],
  config:    ['id', 'value'],
  log:       ['id', 'waktu', 'oleh', 'aksi', 'ket']
};
const USERS = ['id', 'nama', 'nip', 'jabatan', 'jenis', 'peran', 'pinHash', 'aktif', 'batch'];
const TZ = 'Asia/Jakarta';
const SHEET_ID = ''; // opsional: isi ID Google Sheet bila skrip tidak dibuat dari dalam Sheet

const PERAN = ['Admin Sistem', 'Kepala Sekolah', 'TU', 'Kurikulum', 'Kesiswaan', 'Sarpras', 'Humas', 'Bendahara', 'Petugas Kas', 'Pemeriksa Kas',
  'Guru', 'Wali Kelas', 'BK', 'OSIS', 'Perpustakaan', 'Lab IPA', 'Lab Komputer'];
/** Peran sensitif: hanya aktif setelah disetujui Kepala Sekolah. */
const SENSITIF = ['BK', 'Bendahara', 'Petugas Kas', 'Pemeriksa Kas'];
/** Siapa boleh menulis tabel apa. */
const TULIS = {
  pegRiwayat: PERAN,
  alur: PERAN,
  lapWali: ['Kurikulum', 'Kepala Sekolah', 'Wali Kelas', 'Admin Sistem'],
  hadirPeg: ['TU', 'Kepala Sekolah'],
  gaji: ['TU', 'Bendahara', 'Kepala Sekolah'],
  siswaAdm: ['TU', 'Kepala Sekolah'],
  dapodikCek: ['TU', 'Kepala Sekolah'],
  template: ['TU', 'Kepala Sekolah', 'Kurikulum'],
  siswa: ['TU', 'Kesiswaan'],
  rombel: ['Kurikulum', 'Kesiswaan'],
  anggota: ['Kurikulum', 'Kesiswaan'],
  mapel: ['Kurikulum'],
  tugas: ['Kurikulum'],
  tambahan: ['Kurikulum'],
  jenisTambahan: ['Kurikulum'],
  profil: ['TU', 'Kurikulum'],
  tt: ['Kurikulum'],
  tu: ['TU', 'Kurikulum'],
  pk: ['Kurikulum', 'Kepala Sekolah'],
  jadwal: ['Kurikulum'],
  skenario: ['Kurikulum'],
  perangkat: ['Kurikulum', 'Kepala Sekolah'],
  tatib: ['Kesiswaan', 'OSIS', 'Wali Kelas', 'BK', 'Guru', 'Pengurus OSIS'],
  prestasi: ['Kesiswaan', 'OSIS', 'Wali Kelas'],
  bk: ['BK'],
  rawatAset: ['Sarpras','Lab IPA','Lab Komputer','Perpustakaan'],
  ruangAset: ['Sarpras','Lab IPA','Lab Komputer','Perpustakaan'],
  aset: ['Sarpras', 'Lab IPA', 'Lab Komputer', 'Perpustakaan'],
  pinjam: ['Sarpras', 'Lab IPA', 'Lab Komputer', 'Perpustakaan'],
  kerusakan: ['Sarpras', 'Lab IPA', 'Lab Komputer', 'Perpustakaan', 'Guru', 'Wali Kelas', 'TU', 'Kurikulum', 'Kesiswaan', 'Humas', 'OSIS', 'BK', 'Kepala Sekolah'],
  kunjungan: ['Perpustakaan'],
  presensi: ['Guru', 'Kurikulum', 'Kesiswaan', 'Kepala Sekolah', 'Wali Kelas', 'TU', 'BK'],
  absenGuru: ['Guru', 'Kurikulum', 'Kesiswaan', 'Kepala Sekolah', 'Wali Kelas', 'TU', 'BK'],
  pengganti: ['Guru', 'Kurikulum', 'Kesiswaan', 'Kepala Sekolah', 'Wali Kelas', 'TU', 'BK'],
  kas: ['Humas', 'Petugas Kas', 'Pemeriksa Kas', 'Kepala Sekolah'],
  disposisi: ['Kepala Sekolah', 'TU', 'Guru', 'Kurikulum', 'Kesiswaan', 'Sarpras', 'Humas', 'BK', 'Wali Kelas', 'OSIS', 'Perpustakaan', 'Lab IPA', 'Lab Komputer', 'Bendahara'],
  mutasi: ['TU', 'Kesiswaan'],
  jurnalLab: ['Lab IPA', 'Lab Komputer', 'Guru'],
  jurnal: ['Guru', 'Kurikulum', 'Wali Kelas'],
  presMapel: ['Guru', 'Kurikulum', 'Wali Kelas'],
  supervisi: ['Kurikulum', 'Kepala Sekolah'],
  kalender: ['Kurikulum', 'Kepala Sekolah', 'TU', 'Kesiswaan'],
  ujian: ['Kurikulum'],
  ekskul: ['Kesiswaan', 'OSIS', 'Kurikulum'],
  anggotaEks: ['Kesiswaan', 'OSIS', 'Guru'],
  presEks: ['Kesiswaan', 'OSIS', 'Guru'],
  proker: ['Kesiswaan', 'OSIS'],
  kokTema: ['Kurikulum'],
  kokNilai: ['Kurikulum', 'Guru', 'Wali Kelas'],
  nilai: ['Guru', 'Kurikulum', 'Wali Kelas'],
  rapat: ['Kepala Sekolah', 'Kurikulum', 'Kesiswaan', 'TU', 'Humas', 'Sarpras'],
  hadirRapat: ['Kepala Sekolah', 'Kurikulum', 'Kesiswaan', 'TU', 'Humas', 'Sarpras'],
  rpel: ['TU', 'Kesiswaan', 'Kurikulum', 'Wali Kelas'],
  config: ['Admin Sistem', 'Kepala Sekolah', 'Kurikulum']
};

function ss_() { return SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet(); }
function kolom_(t) { return t === 'users' ? USERS.concat(JEJAK) : TABLES[t].concat(t === 'log' || t === 'config' ? [] : JEJAK); }

function setup() {
  Object.keys(TABLES).concat(['users']).forEach(function (n) { sheet_(n); });
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('PIN_ADMIN')) { const pin = pinAcak_(); props.setProperty('PIN_ADMIN', pin); Logger.log('PIN Admin Sistem awal (catat, lalu ganti di Akun Saya): ' + pin); }
  /* Aktivasi Document Center: memanggil Drive langsung agar izin Google Drive diminta saat setup dijalankan pemilik akun */
  try { DriveApp.getRootFolder(); folderDok_('Backup'); } catch (e) { Logger.log('Drive belum diizinkan: ' + e.message); }
}

function doGet() { return out_({ok:false,error:'Gunakan POST untuk permintaan terautentikasi'}); }
function doPost(e) {
  let p = {};
  try { p = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: 'Data tidak valid' }); }
  return handle_(p);
}

function handle_(p) {
  MEMO_ = {};
  try {
    const auth = withLock_(function () { return masuk_(p); });
    if (!auth.user) return out_({ ok: false, error: auth.error });
    const siapa = auth.user;
    if (siapa.wajibGanti && p.action !== 'gantiPin') return out_({ ok: false, wajibGanti: true, error: 'Ganti PIN dulu sebelum membuka data.' });
    if (p.action === 'getAll' && p.masuk) catat_(siapa.nama, 'masuk', String(p.perangkat || '').slice(0, 120));
    const punya = function (r) { return siapa.peran.indexOf(r) >= 0; };
    const admin = punya('Admin Sistem');
    if (siapa.osis) {
      if (p.action === 'getAll') return out_({ ok: true, id: siapa.id, nama: siapa.nama, peran: siapa.peran, data: dataOsis_(siapa), tersedia: ['siswa', 'rombel', 'anggota', 'tatib', 'config'], sebagian: true, dev: p.masuk ? siapa.dev : undefined });
      if (p.action !== 'upsert' || p.table !== 'tatib') throw new Error('Akun pengurus OSIS hanya untuk mencatat atribut & keterlambatan');
    }
    switch (p.action) {
      case 'akunOsis': { const r = kelolaAkunOsis_(p, siapa); catat_(siapa.nama, 'akun pengurus OSIS ' + p.op, r.row.id); return out_({ ok: true, row: r.row, pin: r.pin, kode:r.kode }); }
      case 'simpanPublikasiHumas': {
        const row=withLock_(function(){const o=validasiPublikasiHumas_(p.row,siapa);upsert_('publikasiHumas',[o],siapa.nama);return o;});
        catat_(siapa.nama,'publikasi Humas',row.id+' '+row.status);return out_({ok:true,row:row});
      }
      case 'simpanLayananHumas': {
        const row=withLock_(function(){const o=validasiLayananHumas_(p.row,siapa);upsert_('layananHumas',[o],siapa.nama);return o;});
        catat_(siapa.nama,'ubah layanan Humas',row.id);return out_({ok:true,row:row});
      }
      case 'simpanSopHumas': {
        const row=withLock_(function(){const o=validasiSopHumas_(p.row,siapa);upsert_('sopHumas',[o],siapa.nama);return o;});
        catat_(siapa.nama,'SOP Humas',row.id+' '+row.status);return out_({ok:true,row:row});
      }
      case 'simpanAdminHumas': {
        const row=withLock_(function(){const o=validasiAdminHumas_(p.row,siapa);upsert_('adminHumas',[o],siapa.nama);return o;});
        catat_(siapa.nama,'administrasi Humas',row.id);return out_({ok:true,row:row});
      }
      case 'simpanSuratHumas': {
        const row=withLock_(function(){const o=validasiSuratHumas_(p.surat,siapa);upsert_('suratHumas',[o],siapa.nama);return o;});
        catat_(siapa.nama,'surat Humas',row.id+' '+row.status);return out_({ok:true,surat:row});
      }
      case 'ambilNomorSurat': {
        const row = nomorSurat_(p, siapa); catat_(siapa.nama, 'nomor surat', row.nomor);
        return out_({ ok: true, surat: row });
      }
      case 'simpanSuratTU': {
        if (!admin && !(punya('TU') && subTU_(siapa).includes('persuratan'))) throw new Error('Hanya TU persuratan atau Admin Sistem');
        const row = validSuratTU_(p.surat);
        withLock_(function () {
          const lama = baca_('suratTU');
          if (lama.some(function(x){return x.id !== row.id && x.hapus !== '1' && x.arah === row.arah && x.nomor.toLowerCase() === row.nomor.toLowerCase() && x.pihak.toLowerCase() === row.pihak.toLowerCase() && x.tanggal.slice(0,4) === row.tanggal.slice(0,4);})) throw new Error('Nomor surat, pihak dan tahun sudah tercatat');
          upsert_('suratTU',[row],siapa.nama);
        });
        catat_(siapa.nama,'simpan register surat TU',row.id);
        return out_({ok:true});
      }
      case 'getAll': {
        /* lazy loading: inti saat masuk, tabel modul diminta saat dibuka (p.tabel). Tanpa parameter = semua (kompatibel). */
        const pilih = Array.isArray(p.tabel) ? p.tabel.filter(function (t) { return typeof t === 'string' && t.length < 40; }).slice(0, 80) : p.inti ? INTI_ : null;
        prefetch_((pilih || Object.keys(TABLES)).concat(['users', 'config', 'tugas', 'rombel', 'anggota']));
        const data = ambil_(siapa, pilih);
        return out_({ ok: true, id: siapa.id, nama: siapa.nama, peran: siapa.peran, data: data, dev: p.masuk ? siapa.dev : undefined, tok: p.masuk ? siapa.tok : undefined, tersedia: pilih ? daftarAmbil_ : null, sebagian: !!pilih });
      }
      case 'upsert': {
        const t = p.table, rows = p.rows || [];
        if (!TULIS[t]) throw new Error('Tabel tidak boleh diubah dari aplikasi');
        if (t === 'kas' && !TULIS.kas.some(punya)) throw new Error('Kas Humas hanya diubah oleh Humas, Petugas Kas, Pemeriksa Kas, atau Kepala Sekolah');
        if (t === 'bk' && !punya('BK')) throw new Error('Catatan BK hanya bisa diubah oleh Guru BK');
        if (!admin && !TULIS[t].some(punya)) throw new Error('Peran Anda belum berwenang mengubah ' + t + '. Diperlukan: ' + TULIS[t].join(' / '));
        if (!Array.isArray(rows) || !rows.length || rows.some(function(r){return !r || typeof r.id !== 'string' || !r.id.trim() || r.id.length > 250;})) throw new Error('Baris atau ID tidak valid');
        if (t==='jadwal' && rows.some(r=>r.hapus!=='1'&&!jpSah_(r.hari,r.jam))) throw Error('JP tidak valid. Senin–Kamis 1–9, Jumat 1–5.');
        if (rows.length > 3000) throw new Error('Terlalu banyak baris sekaligus');
        if(t==='presensi' && rows.some(r=>Object.hasOwnProperty.call(r,'dasar35'))){
          const hasil=withLock_(()=>{
            cekPiketJP_(t,rows,siapa);
            const nilai=r=>!r||r.hapus==='1'?'':JSON.stringify([r.status||'',r.jam||'',r.ket||'']);
            const lama=new Map(bacaSheet_(t).map(r=>[r.id,r]));
            const tulis=[];
            for(const r of rows){
              const saatIni=lama.get(r.id);
              if(nilai(saatIni)===nilai(r))continue;
              if(r.dasar35!==nilai(saatIni))return {ok:false,bentrok:r.id,terbaru:saatIni||null,error:'Presensi sudah berubah di perangkat lain.'};
              tulis.push(bersih_(r));
            }
            if(tulis.length)upsert_(t,tulis,siapa.nama);
            return {ok:true,n:rows.length};
          });
          if(hasil.ok)catat_(siapa.nama,'ubah presensi',rows.length+' baris');
          return out_(hasil);
        }
        const n = withLock_(function () { if(['presensi','pengganti','absenGuru'].includes(t)) cekPiketJP_(t,rows,siapa); if(t==='jadwal') validasiJadwalInduk_(rows); if(t==='tt')validasiPiketManual_(rows); if(t==='config')for(const x of rows)if(x.id.startsWith('jadwalBatas|')){const a=lwTindakPeriode_();if(x.id!==jbKunci(a.tp,a.sem))throw Error('Batasan hanya untuk semester aktif.');const b=jbNormal(JSON.parse(x.value));jbLockedRows(baca_('jadwal').filter(z=>z.tp===a.tp&&z.sem===a.sem),b);} return upsert_(t, t === 'lapWali' ? validasiLapWali_(rows, siapa) : t === 'alur' ? validasiAlur_(rows, siapa) : ['pegRiwayat','hadirPeg','gaji','siswaAdm','dapodikCek','template'].includes(t) ? validasiTU_(t, rows, siapa) : t === 'bk' ? validasiBK_(rows, siapa) : t === 'nilai' ? validasiNilai_(rows, siapa) : t === 'kas' ? validasiKas_(rows, siapa) : t === 'rpel' ? validasiRpel_(rows,siapa) : ['tatib','prestasi'].includes(t) ? validasiKesiswaan_(t,rows,siapa) : t === 'rawatAset' ? validasiRawat_(rows,siapa) : t === 'ruangAset' ? validasiRuang_(rows,siapa) : ['aset','pinjam','kerusakan'].includes(t) ? validasiSarpras_(t,rows,siapa) : MILIK_.includes(t) ? validasiMilik_(t, rows, siapa) : rows.map(bersih_), siapa.nama); });
        catat_(siapa.nama, 'ubah ' + t, n + ' baris');
        return out_({ ok: true, n: n });
      }
      case 'simpanPiketJadwal': {
        if(!admin&&!punya('Kurikulum'))throw Error('Hanya Kurikulum/Admin.');
        const n=withLock_(function(){return jbSimpanPiket_(p,siapa.nama);});
        catat_(siapa.nama,'simpan jadwal piket',n+' perubahan');
        return out_({ok:true,n});
      }
      case 'simpanPegawai': {
        if (!admin && !(punya('TU') && subTU_(siapa).includes('kepegawaian'))) throw new Error('Hanya Admin Sistem atau TU kepegawaian');
        const hasil = withLock_(function () { return simpanPegawai_(p.pegawai || [], siapa, admin, p.batch || ''); });
        return out_({ ok: true, pin: hasil.pin, diajukan: hasil.diajukan });
      }
      case 'imporPegawai': {
        if (!admin) throw new Error('Hanya Admin Sistem');
        const peta = withLock_(function () { return imporPegawai_(p.pegawai || [], siapa.nama); });
        return out_({ ok: true, peta: peta });
      }
      case 'batalBatchPegawai': {
        if (!admin && !(punya('TU') && subTU_(siapa).includes('kepegawaian'))) throw new Error('Hanya Admin Sistem atau TU kepegawaian');
        const n = withLock_(function () { return batalPegawai_(String(p.batch || ''), siapa.nama); });
        return out_({ ok: true, n: n });
      }
      case 'resetSemuaPin': {
        if (!punya('Admin Sistem')) throw new Error('Hanya Admin Sistem');
        if (p.konfirmasi !== 'SETEL ULANG') throw new Error('Konfirmasi tidak sesuai');
        const n = withLock_(function () { return resetSemuaPin_(); });
        catat_(siapa.nama, 'setel ulang semua PIN pegawai ke PIN standar', n + ' akun');
        return out_({ ok: true, n: n });
      }
      case 'akunTugas': {
        if(!admin) throw Error('Hanya Admin Sistem');
        return out_(withLock_(()=>akunTugas_(p,siapa)));
      }
      case 'terbitKartu': {
        if(!admin)throw Error('Hanya Admin Sistem');
        return out_(withLock_(()=>{
          delete MEMO_.users;
          const daftar=baca_('users'), calon=calonKartu_(daftar,siapa.id);
          if(!p.pilih)return {ok:true,calon};
          if(!Array.isArray(p.pilih)||!p.pilih.length||new Set(p.pilih.map(x=>x.id)).size!==p.pilih.length)throw Error('Pilihan tidak valid');
          const pin=[], rows=p.pilih.map(x=>{
            if(!calon.some(c=>c.id===x.id && c.nama===x.nama && c.peran===x.peran))throw Error('Penugasan berubah. Periksa kembali.');
            const u=daftar.find(a=>a.id===x.id);
            beriPinAwal_(u,pin);return u;
          });
          upsert_('users',rows,siapa.nama);
          catat_(siapa.nama,'terbit kartu akses',rows.length+' pegawai');
          return {ok:true,pin};
        }));
      }
      case 'resetPin': {
        if (!admin && !punya('Kepala Sekolah')) throw new Error('Hanya Admin Sistem atau Kepala Sekolah');
        const pin = withLock_(function () { return resetPin_(p.id, siapa); });
        catat_(siapa.nama, 'buat PIN baru', p.id);
        return out_({ ok: true, pin: pin });
      }
      case 'gantiPin': {
        const baru = String(p.baru || '');
        if (!pinLayak_(baru)) throw new Error('PIN harus 6–8 angka dan bukan kombinasi mudah ditebak');
        if (baru === String(p.pin)) throw new Error('PIN baru harus berbeda dari PIN lama');
        if (baru === PIN_STANDAR_) throw new Error('PIN baru tidak boleh ' + PIN_STANDAR_);
        const pr = PropertiesService.getScriptProperties();
        if (siapa.utama) { pr.setProperty('PIN_ADMIN', baru); catat_(siapa.nama, 'ganti PIN utama', ''); return out_({ ok: true, dev: tokenPerangkat_('admin', hash_('admin', baru)), tok: tokenIngat_('admin', hash_('admin', baru)) }); }
        if (siapa.osis) throw new Error('PIN pengurus OSIS dibuat ulang oleh pembina');
        const h = hash_(siapa.id, baru);
        withLock_(function () {
          const u = baca_('users').filter(function (x) { return x.id === siapa.id; })[0];
          u.pinHash = h; upsert_('users', [u], siapa.nama); pr.deleteProperty('wajibGanti_' + siapa.id);
        });
        catat_(siapa.nama, 'ganti PIN sendiri', '');
        return out_({ ok: true, dev: tokenPerangkat_(siapa.id, h), tok: tokenIngat_(siapa.id, h) });
      }
      case 'putusPengajuan': {
        if (!punya('Kepala Sekolah')) throw new Error('Hanya Kepala Sekolah');
        const r = withLock_(function () { return putus_(p.id, p.setuju === true, siapa, admin); });
        return out_({ ok: true, status: r.status, pin: r.pin });
      }
      case 'batalPengajuan': {
        if (!admin) throw new Error('Hanya Admin Sistem');
        withLock_(function () {
          const q = baca_('pengajuan').filter(function (x) { return x.id === p.id && x.status === 'Menunggu'; })[0];
          if (!q) throw new Error('Pengajuan tidak ditemukan atau sudah diputuskan');
          q.status = 'Dibatalkan'; q.pemutus = siapa.nama; upsert_('pengajuan', [q], siapa.nama);
        });
        catat_(siapa.nama, 'batalkan pengajuan peran', p.id);
        return out_({ ok: true });
      }
      case 'lwTindakList': {
        if (!lwTindakAkses_(siapa)) throw new Error('Akses tindak lanjut rapat ditolak');
        const periode=lwTindakPeriode_();
        return out_({ok:true,tp:periode.tp,sem:periode.sem,kelas:lwTindakKelas_(periode),rows:lwTindakBaca_(siapa).filter(r=>r.tp===periode.tp&&r.sem===periode.sem)});
      }
      case 'lwTindakSimpan': {
        if (!lwTindakAkses_(siapa)) throw new Error('Akses tindak lanjut rapat ditolak');
        const row=withLock_(function(){const o=lwTindakValidasi_(p.row||{},siapa);upsert_('lwTindak',[o],siapa.nama);return o;});
        catat_(siapa.nama,'tindak lanjut rapat',row.id+' · '+row.bidang+' · '+row.status);
        return out_({ok:true,row});
      }
      case 'ksMplsSimpan': {
        if(!ksBagiTulis_(siapa))throw Error('Hanya pengelola Kesiswaan/Kurikulum');
        const row=withLock_(()=>{const x=ksMplsValidasi_(p.row||{});upsert_('ksMpls',[x],siapa.nama);return x;});catat_(siapa.nama,'administrasi MPLS',row.id);return out_({ok:true,row});
      }
      case 'pulangSimpan':return out_(withLock_(()=>pulangSimpan_(p,siapa)));
      case 'terbitJadwal':
        if(!admin&&!punya('Kurikulum'))throw Error('Hanya Kurikulum atau Admin dapat menerbitkan jadwal.');
        return out_(withLock_(()=>terbitJadwal_(p,siapa)));
      case 'statusRaporKur':
        if(!admin&&!punya('Kurikulum')&&!punya('Kepala Sekolah'))throw Error('Akses rekap terbatas.');
        return out_(statusRaporKur_(p));
      case 'pantauJP': {
        if (!['Kurikulum','Kepala Sekolah','Admin Sistem'].some(punya)) throw Error('Pantauan kelas terbatas untuk pimpinan dan kurikulum.');
        const tanggal=Utilities.formatDate(new Date(),TZ,'yyyy-MM-dd');
        if(p.tanggal!==tanggal) throw Error('Tanggal sekolah berubah. Buka kembali hari ini.');
        const tabel=['absenGuru','pengganti','konfirmasiJP'];
        prefetch_(['config',...tabel]);
        const {tp,sem}=lwTindakPeriode_();
        if(p.tp!==tp||p.sem!==sem) throw Error('Periode berubah. Muat ulang aplikasi.');
        const data={};
        for(const k of tabel) data[k]=baca_(k).filter(x=>x.tanggal===tanggal&&x.hapus!=='1');
        if(p.pulang)data.pulang=pulangBaca_(siapa).filter(r=>r.tanggal===tanggal);
        return out_({ok:true,id:siapa.id,tanggal,data});
      }
      case 'konfirmasiJP': {
        const rows = withLock_(() => simpanJP_(p, siapa));
        catat_(siapa.nama, 'Konfirmasi kehadiran', rows.map(x=>x.id).join(', '));
        return out_({ok:true,rows});
      }
      case 'raporBaca': return out_(raporSemester_(p,siapa,false));
      case 'raporSimpan': {
        const result=withLock_(()=>raporSemester_(p,siapa,true));
        catat_(siapa.nama,'simpan rapor semester',result.count+' siswa');
        return out_(result);
      }
      case 'waliKendali': return out_({ok:true,data:waliKendali_(siapa)});
      case 'ksAgendaIzin': {
        const row=withLock_(()=>ksAgendaIzin_(p,siapa));
        catat_(siapa.nama,'izin agenda kesiswaan',row.id);return out_({ok:true,row});
      }
      case 'ksAgendaSimpan': {
        const row=withLock_(()=>{const x=ksAgendaValidasi_(p.row||{},siapa);upsert_('ksAgenda',[x],siapa.nama);return x;});
        catat_(siapa.nama,'agenda kesiswaan '+row.status,row.id);return out_({ok:true,row});
      }
      case 'ksBinaSimpan': {
        const row=withLock_(()=>{const x=ksBinaValidasi_(p.row||{},siapa);upsert_('ksBina',[x],siapa.nama);return x;});catat_(siapa.nama,'tindak lanjut pembinaan',row.id);return out_({ok:true,row});
      }
      case 'bkBerkasData': {
        if(!punya('BK'))throw Error('Hanya guru BK');
        return out_(Object.assign({ok:true},bkBerkasData_(siapa)));
      }
      case 'bkKasusSimpan': {
        const row=withLock_(()=>{const x=bkKasusValidasi_(p.row||{},siapa);upsert_('bkKasus',[x],siapa.nama);return x;});
        catat_(siapa.nama,'berkas BK','perubahan berkas');return out_({ok:true,row});
      }
      case 'bkTahapSimpan': {
        const row=withLock_(()=>{const x=bkTahapValidasi_(p.row||{},siapa);upsert_('bkTahap',[x],siapa.nama);return x;});return out_({ok:true,row});
      }
      case 'bkBuktiUnggah': {
        const row=dokCoba_(()=>bkBuktiUnggah_(p,siapa));return out_({ok:true,row:bkBuktiAman_(row)});
      }
      case 'bkBuktiBuka': {
        const x=baca_('bkBukti').find(r=>r.id===p.id&&r.hapus!=='1');if(!x)throw Error('Berkas tidak tersedia');
        bkKasusMilik_(x.kasusId,siapa);
        if(!bkPemilik_(x,siapa))throw Error('Berkas tidak tersedia');
        const blob=dokCoba_(()=>{
          const folder=bkFolderPrivat_(false),f=drive_().getFileById(x.fileId);
          bkPrivatDrive_(f);
          const parents=f.getParents();
          if(!parents.hasNext()||parents.next().getId()!==folder.getId()||parents.hasNext())
            throw Error('Berkas di luar folder privat BK.');
          return f.getBlob();
        });return out_({ok:true,nama:x.nama,mime:x.mime,data:Utilities.base64Encode(blob.getBytes())});
      }
      case 'bkTerusanData': {
        if(!bkTerusanAkses_(siapa))throw Error('Akses laporan BK ditolak');
        return out_({ok:true,rows:bkTerusanBaca_(siapa)});
      }
      case 'bkTerusanSimpan': {
        const row=withLock_(()=>{const x=bkTerusanValidasi_(p.row||{},siapa);upsert_('bkTerusan',[x],siapa.nama);return x;});
        catat_(siapa.nama,'disposisi BK','status administratif');return out_({ok:true,row:bkTerusanAman_(row,siapa)});
      }
      case 'bkProgramSimpan': {
        const row=withLock_(()=>{const x=bkProgramValidasi_(p.row||{},siapa);upsert_('bkProgram',[x],siapa.nama);return x;});return out_({ok:true,row});
      }
      case 'ksBagiData': {
        if(!ksBagiAkses_(siapa))throw Error('Akses pembagian kelas ditolak');
        return out_(Object.assign({ok:true},ksBagiData_(String(p.tp||''))));
      }
      case 'ksBagiTerap': {
        if(!ksBagiTulis_(siapa))throw Error('Hanya Kesiswaan, Kurikulum atau Admin');
        const r=withLock_(()=>ksBagiTerap_(p,siapa));catat_(siapa.nama,'penempatan rombel otomatis',r.tp+' · '+r.jumlah+' siswa');return out_(Object.assign({ok:true},r));
      }
      case 'spFinalData': {
        if(!spKebutuhanAkses_(siapa))throw Error('Akses laporan sarpras ditolak');
        return out_(Object.assign({ok:true},spFinalData_()));
      }
      case 'spDistribusiSimpan': {
        if(!spKebutuhanTulis_(siapa))throw Error('Hanya Sarpras atau Admin');
        const row=withLock_(()=>spDistribusiSimpan_(p,siapa));catat_(siapa.nama,'distribusi sarpras',row.id);return out_({ok:true,row});
      }
      case 'spLabelSimpan': {
        if(!spKebutuhanTulis_(siapa))throw Error('Hanya Sarpras atau Admin');
        const row=withLock_(()=>{const x=spLabelValidasi_(p);upsert_('spLabel',[x],siapa.nama);return x;});
        catat_(siapa.nama,'identitas aset',row.id);return out_({ok:true,row});
      }
      case 'spKibSimpan': {
        if(!spKebutuhanTulis_(siapa))throw Error('Hanya Sarpras atau Admin');
        const row=withLock_(()=>{const x=spKibValidasi_(p);upsert_('spKib',[x],siapa.nama);return x;});return out_({ok:true,row});
      }
      case 'spOpnameSimpan': {
        if(!spKebutuhanTulis_(siapa))throw Error('Hanya Sarpras atau Admin');
        const row=withLock_(()=>{const x=spOpnameValidasi_(p);upsert_('spOpname',[x],siapa.nama);return x;});return out_({ok:true,row});
      }
      case 'spOpnameReview': {
        if(!punya('Kepala Sekolah'))throw Error('Review stok opname hanya oleh Kepala Sekolah');
        const row=withLock_(()=>{const x=spOpnameReview_(p,siapa);upsert_('spOpname',[x],siapa.nama);return x;});return out_({ok:true,row});
      }
      case 'spAjukanAnggaran': {
        if(!spKebutuhanTulis_(siapa))throw new Error('Hanya Sarpras atau Admin dapat mengajukan');
        const row=withLock_(function(){const o=spAjukanAnggaran_(p,siapa);upsert_('alur',[o],siapa.nama);return o;});
        catat_(siapa.nama,'pengajuan sarpras',row.id);return out_({ok:true,row});
      }
      case 'spCatatRealisasi': {
        if(!spKebutuhanTulis_(siapa))throw new Error('Hanya Sarpras atau Admin dapat mencatat realisasi');
        const row=withLock_(function(){const o=spCatatRealisasi_(p);upsert_('spRealisasi',[o],siapa.nama);return o;});
        catat_(siapa.nama,'realisasi sarpras',row.id);return out_({ok:true,row});
      }
      case 'spKebutuhanList': {
        if(!spKebutuhanAkses_(siapa))throw new Error('Akses verifikasi sarpras ditolak');
        return out_(Object.assign({ok:true},spKebutuhanData_()));
      }
      case 'spKebutuhanSimpan': {
        if(!spKebutuhanTulis_(siapa))throw new Error('Hanya Sarpras atau Admin yang dapat memverifikasi');
        const row=withLock_(function(){const o=spKebutuhanValidasi_(p.row||{});upsert_('spKebutuhan',[o],siapa.nama);return o;});
        catat_(siapa.nama,'verifikasi kebutuhan kelas',row.kelas+' · '+row.item+' · '+row.status);
        return out_({ok:true,row});
      }
      case 'lapWaliSarpras': {
        if (!admin && !['Sarpras','Kurikulum','Kepala Sekolah'].some(punya)) throw new Error('Akses rekap sarpras tidak diizinkan');
        const conf=baca_('config'), val=k=>String((conf.find(c=>c.id===k)||{}).value||'');
        const tp=val('tp'),sem=val('sem');
        const kelas=baca_('rombel').filter(r=>r.tp===tp&&String(r.hapus)!=='1').map(r=>r.nama).filter(Boolean);
        const laporan=baca_('lapWali').filter(r=>r.tp===tp&&r.sem===sem&&String(r.hapus)!=='1').map(r=>{
          let d={};try{d=JSON.parse(r.data||'{}')||{};}catch(e){}
          const kondisi={};['Meja siswa','Kursi siswa','Meja kursi guru','Papan tulis','Lampu','Kipas angin','Pintu jendela','Alat kebersihan'].forEach(k=>{const x=(d.kondisiSarana||{})[k];if(x!=null)kondisi[k]=String(x);});
          return {kelas:r.kelas,kondisiSarana:kondisi,kebutuhanSarpras:String(d.kebutuhanSarpras||'')};
        });
        return out_({ok:true,tp,sem,kelas,laporan});
      }
      case 'lapWaliTarik': {
        if (!admin && !['Kurikulum', 'Kepala Sekolah'].some(punya)) throw new Error('Hanya Kurikulum, Kepala Sekolah atau Admin Sistem');
        const url = String((baca_('config').filter(function (c) { return c.id === 'lwFormSheet'; })[0] || {}).value || ''), m = url.match(/[-\w]{25,}/);
        if (!m) throw new Error('Link spreadsheet jawaban Google Form belum diisi');
        let ssF; try { ssF = SpreadsheetApp.openById(m[0]); } catch (e) { throw new Error('LIMATA tidak dapat membuka spreadsheet jawaban. Pastikan link benar dan spreadsheet dibagikan sebagai Pelihat kepada akun pemilik deployment Apps Script LIMATA.'); }
        const sh = ssF.getSheets()[0], aoa = sh.getLastRow() ? sh.getDataRange().getDisplayValues() : [];
        return out_({ ok: true, aoa: aoa, nama: ssF.getName() });
      }
      case 'kesehatan': {
        if (!admin && !punya('Kepala Sekolah')) throw new Error('Hanya Admin Sistem atau Kepala Sekolah');
        const ss = ss_(), sheets = ss.getSheets(), tabel = sheets.map(function (sh) { return { nama: sh.getName(), baris: Math.max(0, sh.getLastRow() - 1), kolom: sh.getLastColumn(), sel: sh.getMaxRows() * sh.getMaxColumns() }; });
        const sel = tabel.reduce(function (s, x) { return s + x.sel; }, 0), c = cache_(); let cacheOk = false; try { if (c) { c.put('cek', '1', 30); cacheOk = c.get('cek') === '1'; } } catch (e) { }
        const pr = PropertiesService.getScriptProperties().getProperties(), kunci = Object.keys(pr).filter(function (k) { return /^gagal_/.test(k) && hitungGagal_(pr[k]).n >= 5; }).length;
        const log = baca_('log'), hari = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'), log24 = log.filter(function (x) { return String(x.waktu).slice(0, 10) === hari; });
        return out_({ ok: true, waktu: waktu_(), sel: sel, batasSel: 10000000, tabel: tabel, cache: cacheOk, akunTerkunci: kunci, aksiHariIni: log24.length, masukHariIni: log24.filter(function (x) { return x.aksi === 'masuk'; }).length, logBaris: log.length, versiData: CACHE_V, docAktif: dokAktif_() });
      }
      case 'backupServer': {
        if (!admin) throw new Error('Hanya Admin Sistem');
        const hasil = dokCoba_(function () { const ss = ss_(), nama = 'LIMATA Backup ' + Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH.mm'), f = drive_().getFileById(ss.getId()).makeCopy(nama, folderDok_('Backup')); return { nama: nama, id: f.getId() }; });
        catat_(siapa.nama, 'backup server', hasil.nama); return out_({ ok: true, nama: hasil.nama });
      }
      case 'unggahDokumen': { const row = dokCoba_(function () { return unggahDok_(p, siapa); }); catat_(siapa.nama, 'unggah dokumen', row.judul + ' v' + row.versi); delete row.fileId; return out_({ ok: true, dok: row }); }
      case 'bukaDokumen': {
        const x = baca_('dokumen').filter(function (r) { return r.id === p.id && r.hapus !== '1'; })[0];
        if (!x || !bolehDok_(x, siapa)) throw new Error('Dokumen tidak ditemukan atau Anda tidak berhak membukanya');
        const blob = dokCoba_(function () { return drive_().getFileById(x.fileId).getBlob(); }); catat_(siapa.nama, 'buka dokumen', x.judul);
        return out_({ ok: true, nama: x.nama, mime: x.mime, data: Utilities.base64Encode(blob.getBytes()) });
      }
      case 'ubahDokumen': {
        const r = withLock_(function () { const x = baca_('dokumen').filter(function (r) { return r.id === p.id; })[0]; if (!x) throw new Error('Dokumen tidak ditemukan');
          if (!(x.pemilik === siapa.id || admin || siapa.peran.indexOf('Kepala Sekolah') >= 0 || subTU_(siapa).indexOf('persuratan') >= 0)) throw new Error('Hanya pengunggah, TU persuratan, atau Kepala Sekolah');
          const o = Object.assign({}, x, { judul: teks_(p.judul == null ? x.judul : p.judul, 200, 'Judul'), kategori: KAT_DOK.indexOf(p.kategori) >= 0 ? p.kategori : x.kategori, klasifikasi: teks_(p.klasifikasi == null ? x.klasifikasi : p.klasifikasi, 60), akses: aksesDok_(p.akses == null ? x.akses : p.akses), ket: teks_(p.ket == null ? x.ket : p.ket, 1000), hapus: p.hapus === '1' ? '1' : '' });
          upsert_('dokumen', [o], siapa.nama); return o; });
        catat_(siapa.nama, p.hapus === '1' ? 'hapus dokumen' : 'ubah dokumen', r.judul); delete r.fileId; return out_({ ok: true, dok: r });
      }
      case 'kodeRapat': {
        if (!admin && !TULIS.rapat.some(punya)) throw new Error('Hanya petugas rapat');
        const r = baca_('rapat').filter(function (x) { return x.id === p.rapatId && x.hapus !== '1'; })[0];
        if (!r) throw new Error('Rapat tidak ditemukan');
        const k = kodeRapat_(r.id, 0), detik = 60 - Math.floor(Date.now() / 1000) % 60;
        return out_({ ok: true, kode: k, sisa: detik });
      }
      case 'hadirSendiri': {
        const r = baca_('rapat').filter(function (x) { return x.id === p.rapatId && x.hapus !== '1'; })[0];
        if (!r) throw new Error('Rapat tidak ditemukan');
        if (r.tanggal !== Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd')) throw new Error('Kehadiran hanya bisa diisi pada hari rapat');
        if (!pesertaRapat_(r, siapa)) throw new Error('Anda tidak terdaftar sebagai peserta rapat ini');
        const kode = String(p.kode || '').replace(/\D/g, '');
        if (!kode || (kode !== kodeRapat_(r.id, 0) && kode !== kodeRapat_(r.id, -1))) throw new Error('Kode hadir salah atau sudah kedaluwarsa. Lihat kode terbaru di layar ruang rapat.');
        const row = { id: r.id + '|' + siapa.id, rapatId: r.id, userId: siapa.id, status: 'Hadir', waktu: Utilities.formatDate(new Date(), TZ, 'HH:mm'), oleh: 'mandiri (kode)', hapus: '' };
        withLock_(function () {
          const ada = baca_('hadirRapat').filter(function (x) { return x.id === row.id && x.hapus !== '1' && x.status; })[0];
          if (ada) throw new Error('Kehadiran Anda sudah tercatat: ' + ada.status);
          upsert_('hadirRapat', [row], siapa.nama);
        });
        catat_(siapa.nama, 'hadir rapat (kode)', r.id);
        return out_({ ok: true, row: row });
      }
      case 'arsipkan': {
        if (!admin) throw new Error('Hanya Admin Sistem');
        const hasil = withLock_(function () { return arsipkan_(String(p.batas || ''), siapa.nama); });
        return out_({ ok: true, hasil: hasil });
      }
      case 'bacaArsip': {
        if (!admin && !punya('Kepala Sekolah')) throw new Error('Hanya Admin Sistem atau Kepala Sekolah');
        if (!ARSIP[p.table]) throw new Error('Tabel tidak diarsipkan');
        const sh = ss_().getSheetByName(p.table + '_arsip'); if (!sh || sh.getLastRow() < 2) return out_({ ok: true, rows: [] });
        const head = kolom_(p.table), v = sh.getRange(2, 1, sh.getLastRow() - 1, head.length).getDisplayValues();
        return out_({ ok: true, rows: v.filter(function (r) { return r[0]; }).map(function (r) { const o = {}; head.forEach(function (h, i) { o[h] = r[i]; }); return o; }) });
      }
      case 'log': {
        if (!admin && !punya('Kepala Sekolah')) throw new Error('Hanya Admin Sistem atau Kepala Sekolah');
        /* pagination & pencarian di server: hanya halaman yang diminta yang dikirim */
        const jml = Math.min(500, Math.max(10, +p.jumlah || 500)), mulai = Math.max(0, +p.mulai || 0), w = String(p.cari || '').toLowerCase().split(/\s+/).filter(Boolean);
        let L = baca_('log').reverse(); if (p.aksi) L = L.filter(function (x) { return x.aksi === p.aksi; });
        if (w.length) L = L.filter(function (x) { const s = (x.waktu + ' ' + x.oleh + ' ' + x.aksi + ' ' + x.ket).toLowerCase(); return w.every(function (a) { return s.indexOf(a) >= 0; }); });
        return out_({ ok: true, total: L.length, mulai: mulai, log: L.slice(mulai, mulai + jml) });
      }
      default:
        throw new Error('Aksi tidak dikenal');
    }
  } catch (err) {
    return out_({ ok: false, error: String(err.message || err) });
  }
}

/* ===== Akun & peran ===== */
function norm_(s) { return String(s || '').trim().toLowerCase().replace(/\s+/g, ' '); }
function hash_(id, pin) {
  const b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'limata|' + id + '|' + String(pin));
  return b.map(function (x) { return ('0' + (x & 255).toString(16)).slice(-2); }).join('');
}
function pinAcak_() {
  for(let i=0;i<100;i++){
    const n=parseInt(Utilities.getUuid().slice(0,8),16);
    if(n>=Math.floor(4294967296/900000)*900000)continue;
    const pin=String(100000+n%900000);
    if(pinLayak_(pin))return pin;
  }
  throw Error('Pembuatan PIN gagal. Ulangi.');
}
/** Penerbitan PIN pertama: acak, sekali tampil, wajib diganti sebelum data terbuka. */
function beriPinAwal_(u, pins) {
  const pin = pinAcak_();
  u.pinHash = hash_(u.id, pin); wajibGanti_(u.id);
  pins.push({ id: u.id, nama: u.nama, pin: pin });
  return pin;
}
function identitasUnik_(daftar,u){
  const nip=String(u.nip||'').replace(/\s/g,'');
  return !!u.id && !!norm_(u.nama) && daftar.filter(a=>a.id===u.id || norm_(a.nama)===norm_(u.nama) ||
    (/^\d{18}$/.test(nip) && String(a.nip||'').replace(/\s/g,'')===nip)).length===1;
}
function calonKartu_(daftar,id){
  // PIN Guru BK dan Kepala Sekolah tidak diterbitkan oleh Admin.
  return daftar.filter(u=>u.id!==id && !u.pinHash && u.aktif!=='0' && peranOf_(u).length && !peranOf_(u).some(r=>r==='BK'||r==='Kepala Sekolah') && identitasUnik_(daftar,u))
    .map(({id,nama,peran})=>({id,nama,peran}));
}
function akunTugas_(p,siapa){
  delete MEMO_.users;
  const {tp,sem}=lwTindakPeriode_();
  if(!tp||!sem)throw Error('Pilih tahun pelajaran dan semester terlebih dahulu');
  const kelas=baca_('rombel').filter(x=>x.tp===tp && x.hapus!=='1');
  const ids=new Set(kelas.map(x=>x.id));
  const guru=new Set(baca_('tugas').filter(t=>t.tp===tp && t.sem===sem && t.hapus!=='1' && ids.has(t.rombelId) && Number(t.jp)>0).map(t=>t.guruId));
  const tunggu=new Set(baca_('pengajuan').filter(q=>q.status==='Menunggu').map(q=>q.userId));
  const calon=[], pegawai=new Map();
  const daftar=baca_('users');
  daftar.forEach(u=>{
    if(!identitasUnik_(daftar,u)||!u.nama||u.aktif==='0'||u.peran||u.pinHash||tunggu.has(u.id)||u.id===siapa.id)return;
    const wali=kelas.filter(k=>k.waliId===u.id).map(k=>k.nama);
    const peran=[];
    if(guru.has(u.id))peran.push('Guru');
    if(wali.length)peran.push('Wali Kelas');
    if(!peran.length)return;
    calon.push({id:u.id,nama:u.nama,peran:peran.join(', '),kelas:wali.join(', ')});
    pegawai.set(u.id,u);
  });
  if(p.pilih===undefined)return {ok:true,tp,sem,calon};
  const pilih=p.pilih;
  if(p.tp!==tp || p.sem!==sem || !Array.isArray(pilih)||!pilih.length||new Set(pilih.map(x=>x.id)).size!==pilih.length)throw Error('Periksa pilihan dan periode');
  const pin=[],rows=pilih.map(x=>{
    const c=calon.find(y=>y.id===x.id);
    if(!c||c.nama!==x.nama||c.peran!==x.peran||c.kelas!==x.kelas)throw Error('Data berubah. Buka ulang pratinjau.');
    const u=pegawai.get(c.id);
    u.peran=c.peran;
    beriPinAwal_(u,pin);
    return u;
  });
  upsert_('users',rows,siapa.nama);
  catat_(siapa.nama,'buat akun dari penugasan',tp+' '+sem+' · '+rows.length);
  return {ok:true,pin};
}
function peranOf_(u) { return String(u.peran || '').split(',').map(function (x) { return x.trim(); }).filter(function (x) { return PERAN.indexOf(x) >= 0; }); }

/* ----- Masuk: nama diketik sendiri (nama lengkap, nama tanpa gelar, atau NIP). Daftar nama tidak lagi dibuka tanpa login. ----- */
const GELAR_ = 'pd|pdi|pd\\.?i|ag|si|kom|sos|psi|hum|kes|or|sn|st|stat|farm|ikom|pt|p|e|h|t|m|ak|mm|ap|ip|sc|a|ed|li|s';
function kunciNama_(s) {
  let x = norm_(s).split(',')[0].trim();
  x = x.replace(/^((prof|dr|drs|dra|ir|h|hj|kh)\.\s*|(drs|dra|hj)\s+)+/, '');
  x = x.replace(new RegExp('(\\s+(s|m|a|d)\\.\\s*(' + GELAR_ + ')\\.?)+$'), '');
  return x.replace(/[.'’`]/g, '').replace(/\s+/g, ' ').trim();
}
function rapat_(s) { return norm_(s).replace(/[^a-z0-9]/g, ''); }
function namaPengguna_(nama) { return rapat_(kunciNama_(nama)); }
const PIN_STANDAR_ = '123456';
/** Semua akun pegawai yang punya peran: PIN = 123456 dan wajib diganti saat pertama masuk. Perangkat yang diingat ikut keluar. */
function resetSemuaPin_() {
  const L = baca_('users').filter(function (u) { return u.aktif !== '0' && peranOf_(u).length; });
  L.forEach(function (u) { u.pinHash = hash_(u.id, PIN_STANDAR_); wajibGanti_(u.id); });
  if (L.length) upsert_('users', L, 'Admin Sistem');
  return L.length;
}
function calonAkun_(user) {
  const nama = String(user || '').trim(); if (!nama || nama.length > 200) return [];
  if (/^osis:/i.test(nama)) return calonOsis_(nama.slice(5));
  const semua = baca_('users').filter(function (x) { return x.aktif !== '0' && x.pinHash && peranOf_(x).length; }), n = norm_(nama), nip = nama.replace(/[\s.]/g, '');
  let L = semua.filter(function (x) { return norm_(x.id) === n; }); /* ID pegawai pada kartu */
  if (!L.length) L = semua.filter(function (x) { return norm_(x.nama) === n; });
  if (!L.length && /^\d{8,20}$/.test(nip)) L = semua.filter(function (x) { return String(x.nip || '').replace(/\D/g, '') === nip; });
  if (!L.length) { const k = kunciNama_(nama); if (k.length >= 3) L = semua.filter(function (x) { return kunciNama_(x.nama) === k; }); }
  /* nama pengguna: nama lengkap tanpa gelar, huruf kecil, tanpa spasi (mis. dewisatu) */
  if (!L.length) { const r = rapat_(nama); if (r.length >= 3) L = semua.filter(function (x) { return namaPengguna_(x.nama) === r || rapat_(x.nama) === r; }); }
  const calon = L.map(function (u) { return { id: u.id, hash: u.pinHash, user: { id: u.id, nama: u.nama, peran: peranOf_(u) } }; });
  if (!calon.length && ['admin sistem (pin utama)', 'admin sistem', 'admin'].indexOf(n) >= 0) {
    const pin = PropertiesService.getScriptProperties().getProperty('PIN_ADMIN') || '123456';
    calon.push({ id: 'admin', hash: hash_('admin', pin), user: { id: 'admin', nama: 'Admin Sistem', peran: ['Admin Sistem'], utama: true, wajibGanti: pin === '123456' } });
  }
  return calon;
}
/* Penghitung PIN salah melekat pada AKUN, bukan pada tulisan nama/NIS.
   Perangkat yang pernah berhasil masuk punya penghitung sendiri, jadi orang lain tidak bisa mengunci pemilik akun di perangkatnya. */
function tokenPerangkat_(id, hash) {
  const pr = PropertiesService.getScriptProperties(); let r = pr.getProperty('RAHASIA_PERANGKAT');
  if (!r) { r = Utilities.getUuid() + Utilities.getUuid(); pr.setProperty('RAHASIA_PERANGKAT', r); }
  return hash_('perangkat|' + r + '|' + id, hash).slice(0, 40);
}
/* Tanda "ingat saya": diberikan hanya kepada perangkat yang meminta, berubah (otomatis tidak berlaku) begitu PIN diganti atau dibuat ulang. */
function tokenIngat_(id, hash) { return 'i' + tokenPerangkat_('ingat|' + id, hash) + tokenPerangkat_('ingat2|' + id, hash); }
const PESAN_KUNCI_ = 'Terlalu banyak PIN salah. Coba lagi 15 menit lagi.', PESAN_SALAH_ = 'Nama atau PIN salah';
function masuk_(p) {
  const pin = String(p.pin || ''), calon = calonAkun_(p.user), dev = (Array.isArray(p.dev) ? p.dev : []).slice(0, 20).map(String);
  if (!calon.length) return { error: gagalTanpaAkun_(p.user) ? PESAN_KUNCI_ : PESAN_SALAH_ };
  calon.forEach(function (c) { c.dev = tokenPerangkat_(c.id, c.hash); c.kunci = 'gagal_' + c.id + (dev.indexOf(c.dev) >= 0 ? '_k' : ''); });
  const buka = calon.filter(function (c) { return !terkunci_(c.kunci); });
  if (!buka.length) return { error: PESAN_KUNCI_ };
  const tok = String(p.tok || ''), c = pin ? buka.filter(function (x) { return x.hash === hash_(x.id, pin); })[0] : /^i[0-9a-f]{80}$/.test(tok) ? buka.filter(function (x) { return !x.user.osis && tokenIngat_(x.id, x.hash) === tok; })[0] : null;
  if (!c) { buka.forEach(function (x) { gagalMasuk_(x.kunci); }); return { error: PESAN_SALAH_ }; }
  gagalMasuk_(c.kunci, true);
  const user = Object.assign({ dev: c.dev }, c.user);
  if (!user.utama && !user.osis && PropertiesService.getScriptProperties().getProperty('wajibGanti_' + c.id) === '1') user.wajibGanti = true;
  if ((p.ingat === true || tok) && !user.wajibGanti && !user.osis) user.tok = tokenIngat_(c.id, c.hash);
  return { user: user };
}

/* ===== Akun pengurus OSIS (siswa): login NIS/NISN + PIN; tidak tampil di daftar nama ===== */
const OSIS_JENIS_ = ['Terlambat datang', 'Kaos kaki tidak sesuai', 'Sepatu tidak sesuai', 'Tidak memakai gesper', 'Tidak memakai topi (upacara)', 'Tidak memakai kacu', 'Memakai aksesoris', 'Kerudung tidak sesuai aturan'];
function osisJenis_() { let o = {}; try { o = JSON.parse(String((baca_('config').filter(function (c) { return c.id === 'osisJenis'; })[0] || {}).value || '[]')); } catch (e) { } return Array.isArray(o) && o.length ? o.map(String) : OSIS_JENIS_; }
function calonOsis_(no) {
  no = String(no || '').replace(/\s/g, ''); if (!no) return [];
  const sis = {}; baca_('siswa').forEach(function (x) { if (x.hapus !== '1' && (String(x.nis) === no || String(x.nisn) === no)) sis[x.id] = x; });
  return baca_('akunOsis').filter(function (x) { return sis[x.siswaId] && x.pinHash && x.hapus !== '1' && x.aktif !== '0'; }).map(function (a) {
    return { id: a.id, hash: a.pinHash, user: { id: a.id, nama: sis[a.siswaId].nama + ' (OSIS)', peran: ['Pengurus OSIS'], siswaId: a.siswaId, osis: true } }; });
}
function dataOsis_(siapa) {
  const tp = String((baca_('config').filter(function (c) { return c.id === 'tp'; })[0] || {}).value || ''), batas = Utilities.formatDate(new Date(Date.now() - 14 * 864e5), TZ, 'yyyy-MM-dd');
  const izin = ['tp', 'sem', 'tatib', 'osisJenis', 'namaSekolah'];
  return {
    siswa: baca_('siswa').filter(function (x) { return x.hapus !== '1' && (!x.status || /aktif/i.test(x.status)); }).map(function (x) { return { id: x.id, nama: x.nama, kelas: x.kelas, jk: x.jk, hapus: '' }; }),
    rombel: baca_('rombel').filter(function (x) { return x.hapus !== '1' && x.tp === tp; }).map(function (x) { return { id: x.id, nama: x.nama, tp: x.tp, hapus: '' }; }),
    anggota: [],
    tatib: baca_('tatib').filter(function (x) { return x.pencatat === siapa.nama && String(x.tanggal) >= batas; }),
    config: baca_('config').filter(function (c) { return izin.indexOf(c.id) >= 0; })
  };
}
function kelolaAkunOsis_(p, siapa) {
  const pn = siapa.peran; if (!['OSIS', 'Kesiswaan', 'Admin Sistem'].some(function (r) { return pn.indexOf(r) >= 0; })) throw new Error('Hanya Pembina OSIS, Kesiswaan, atau Admin');
  if (p.op === 'jenis') { const v = (Array.isArray(p.jenis) ? p.jenis : []).map(String).filter(function (x) { return x.trim() && x.length < 120; }).slice(0, 60); if (!v.length) throw new Error('Pilih minimal satu jenis');
    withLock_(function () { upsert_('config', [{ id: 'osisJenis', value: JSON.stringify(v) }], siapa.nama); }); return { row: { id: 'osisJenis' }, pin: '' }; }
  return withLock_(function () {
    const L = baca_('akunOsis'); let a = L.filter(function (x) { return x.id === p.id; })[0], pin = '';
    if (p.op === 'buat') {
      const m = baca_('siswa').filter(function (x) { return x.id === p.siswaId && x.hapus !== '1'; })[0]; if (!m) throw new Error('Siswa tidak ditemukan');
      if (!m.nis && !m.nisn) throw new Error('Siswa belum punya NIS/NISN untuk login');
      a = L.filter(function (x) { return x.siswaId === m.id && x.hapus !== '1'; })[0] || { id: 'os' + Utilities.getUuid().slice(0, 8), siswaId: m.id, hapus: '' };
      a.jabatan = String(p.jabatan || a.jabatan || 'Pengurus').slice(0, 60); a.aktif = '1'; pin = pinAcak_(); a.pinHash = hash_(a.id, pin);
    } else {
      if (!a) throw new Error('Akun tidak ditemukan');
      if (p.op === 'reset') { pin = pinAcak_(); a.pinHash = hash_(a.id, pin); a.aktif = '1'; }
      else if (p.op === 'aktif') a.aktif = p.aktif ? '1' : '0';
      else if (p.op === 'hapus') { a.hapus = '1'; a.aktif = '0'; }
      else if (p.op === 'jabatan') a.jabatan = String(p.jabatan || '').slice(0, 60);
      else throw new Error('Perintah tidak dikenal');
    }
    upsert_('akunOsis', [a], siapa.nama);
    const o = Object.assign({}, a); delete o.pinHash; return { row: o, pin: pin };
  });
}

/** Simpan/perbarui pegawai. Peran sensitif dan peran untuk diri sendiri diajukan ke Kepala Sekolah. */
function simpanPegawai_(list, siapa, admin, batch) {
  const ada = baca_('users'), pins = [], diajukan = [];
  const antre = baca_('pengajuan').filter(function (q) { return q.status === 'Menunggu'; });
  list.forEach(function (g) {
    const nama = String(g.nama || '').trim(); if (!nama) return;
    let u = g.id ? ada.filter(function (x) { return x.id === g.id; })[0] : ada.filter(function (x) { return norm_(x.nama) === norm_(nama); })[0];
    const baru = !u;
    if (baru) { u = { id: 'p' + Utilities.getUuid().slice(0, 8), nama: nama, nip: '', jabatan: '', jenis: '', peran: '', pinHash: '', aktif: '1', batch: batch }; ada.push(u); }
    ['nama', 'nip', 'jabatan', 'jenis'].forEach(function (k) { if (g[k] != null && (k !== 'nama' || nama)) u[k] = String(g[k]).trim(); });
    if (g.aktif != null) {
      if (!admin) throw new Error('Mengaktifkan/menonaktifkan akun hanya oleh Admin Sistem');
      if (u.id === siapa.id && String(g.aktif) === '0') throw new Error('Tidak bisa menonaktifkan akun sendiri');
      if (String(g.aktif) === '0') cegahKsTerakhir_(ada, u);
      u.aktif = String(g.aktif);
    }
    if (g.peran != null) {
      if (!admin) throw new Error('Peran hanya diatur oleh Admin Sistem');
      const mau = String(g.peran).split(',').map(function (x) { return x.trim(); }).filter(function (x) { return PERAN.indexOf(x) >= 0; });
      const lama = peranOf_(u), langsung = [];
      mau.forEach(function (r) {
        if (lama.indexOf(r) >= 0) { langsung.push(r); return; }
        if (SENSITIF.indexOf(r) >= 0 || u.id === siapa.id || (r === 'Kepala Sekolah' && ksAktif_(ada).some(function (x) { return x.id !== u.id; }))) {
          if (!antre.some(function (q) { return q.userId === u.id && q.peran === r; })) {
            const q = { id: 'q' + Utilities.getUuid().slice(0, 8), userId: u.id, peran: r, alasan: String(g.alasan || ''), status: 'Menunggu', pengaju: siapa.nama, pemutus: '' };
            upsert_('pengajuan', [q], siapa.nama); antre.push(q); diajukan.push(u.nama + ' → ' + r);
          }
        } else langsung.push(r);
      });
      if (lama.indexOf('Admin Sistem') >= 0 && langsung.indexOf('Admin Sistem') < 0 && jumlahAdmin_(ada) <= 1) throw new Error('Tidak bisa mencabut Admin Sistem terakhir');
      if (langsung.indexOf('Kepala Sekolah') < 0) cegahKsTerakhir_(ada, u);
      u.peran = langsung.join(', ');
    }
    if (!u.pinHash && peranOf_(u).indexOf('BK') < 0 && (peranOf_(u).length || antre.some(function(q) { return q.userId === u.id; }))) beriPinAwal_(u, pins);
    upsert_('users', [u], siapa.nama);
  });
  catat_(siapa.nama, 'simpan pegawai/akun', list.length + ' orang' + (diajukan.length ? '; diajukan: ' + diajukan.join('; ') : ''));
  return { pin: pins, diajukan: diajukan };
}
/** Impor pegawai dari sistem lain: cocokkan nama, pertahankan peran & PIN; kembalikan peta idLama -> idLIMATA. */
function imporPegawai_(list, oleh) {
  const ada = baca_('users'), peta = {}, simpan = [];
  list.forEach(function (g) {
    const nama = String(g.nama || '').trim(); if (!nama) return;
    let u = ada.filter(function (x) { return norm_(x.nama) === norm_(nama); })[0];
    if (!u) { u = { id: 'p' + Utilities.getUuid().slice(0, 8), nama: nama, nip: '', jabatan: '', jenis: '', peran: '', pinHash: '', aktif: '1', batch: 'wakasek' }; ada.push(u); }
    ['nip', 'jabatan', 'jenis'].forEach(function (k) { if (g[k] && !u[k]) u[k] = String(g[k]).trim(); });
    peta[g.idLama || nama] = u.id; simpan.push(u);
  });
  if (simpan.length) upsert_('users', simpan, oleh);
  catat_(oleh, 'impor pegawai dari Sistem Wakasek', simpan.length + ' orang');
  return peta;
}
/* Akun Kepala Sekolah & BK dijaga: Admin Sistem tidak bisa mengambil alih akunnya untuk membuka data rahasia. */
function ksAktif_(ada) { return ada.filter(function (u) { return u.aktif !== '0' && peranOf_(u).indexOf('Kepala Sekolah') >= 0; }); }
function cegahKsTerakhir_(ada, u) {
  const L = ksAktif_(ada); if (L.length === 1 && L[0].id === u.id) throw new Error('Ini satu-satunya akun Kepala Sekolah. Ajukan Kepala Sekolah baru dulu dan minta disetujui, atau jalankan lepasKepsek di Apps Script.');
}
function wajibGanti_(id) { PropertiesService.getScriptProperties().setProperty('wajibGanti_' + id, '1'); }
/** Dari editor Apps Script (pemilik akun sekolah): Kepala Sekolah lupa PIN. PIN sementara tampil di Log eksekusi. */
function resetPinKepsek() {
  withLock_(function () { ksAktif_(baca_('users')).forEach(function (u) { const pin = pinAcak_(); u.pinHash = hash_(u.id, pin); upsert_('users', [u], 'Pemilik skrip'); wajibGanti_(u.id); Logger.log(u.nama + ' — PIN sementara: ' + pin); }); });
  catat_('Pemilik skrip', 'buat PIN baru Kepala Sekolah', 'dari editor Apps Script');
}
/** Dari editor Apps Script: lepas peran Kepala Sekolah lama saat pergantian dan pejabat lama tidak bisa menyetujui. Setelah itu Admin memberi peran ke akun yang baru. */
function lepasKepsek() {
  withLock_(function () { const L = ksAktif_(baca_('users')); L.forEach(function (u) { u.peran = peranOf_(u).filter(function (r) { return r !== 'Kepala Sekolah'; }).join(', '); }); if (L.length) upsert_('users', L, 'Pemilik skrip'); });
  catat_('Pemilik skrip', 'lepas peran Kepala Sekolah', 'dari editor Apps Script');
}
function jumlahAdmin_(ada) { return ada.filter(function (u) { return u.aktif !== '0' && peranOf_(u).indexOf('Admin Sistem') >= 0; }).length; }
function batalPegawai_(batch, oleh) {
  if (!batch) throw new Error('Batch kosong');
  const ada = baca_('users'), us = ada.filter(function (u) { return u.batch === batch && u.aktif !== '0'; });
  if (us.some(function (u) { return peranOf_(u).indexOf('Kepala Sekolah') >= 0; })) throw new Error('Impor ini memuat akun Kepala Sekolah, jadi tidak bisa dibatalkan sekaligus');
  us.forEach(function (u) { u.aktif = '0'; u.peran = ''; u.pinHash = ''; });
  upsert_('users', us, oleh); catat_(oleh, 'batalkan impor pegawai', batch + ' (' + us.length + ')');
  return us.length;
}
function resetPin_(id, siapa) {
  const u = baca_('users').filter(function (x) { return x.id === id; })[0];
  if (!u) throw new Error('Pegawai tidak ditemukan');
  const p = peranOf_(u), ks = siapa.peran.indexOf('Kepala Sekolah') >= 0;
  if (!p.length) throw new Error('Beri peran dulu sebelum membuat PIN');
  if (u.id === siapa.id) throw new Error('Ganti PIN sendiri lewat menu Akun Saya');
  if (p.indexOf('Kepala Sekolah') >= 0 && !ks) throw new Error('PIN Kepala Sekolah tidak bisa dibuat ulang oleh Admin. Jalankan resetPinKepsek di Apps Script akun sekolah.');
  if (p.indexOf('BK') >= 0 && !ks) throw new Error('PIN Guru BK dibuat ulang oleh Kepala Sekolah');
  if (p.indexOf('BK') < 0 && p.indexOf('Kepala Sekolah') < 0 && siapa.peran.indexOf('Admin Sistem') < 0) throw new Error('PIN akun ini dibuat ulang oleh Admin Sistem');
  if (u.aktif === '0') throw new Error('Akun nonaktif');
  const pin = pinAcak_(); u.pinHash = hash_(u.id, pin); upsert_('users', [u], siapa.nama);
  wajibGanti_(u.id); gagalMasuk_('gagal_' + u.id, true);
  return pin;
}
function putus_(id, setuju, siapa, admin) {
  const q = baca_('pengajuan').filter(function (x) { return x.id === id && x.status === 'Menunggu'; })[0];
  if (!q) throw new Error('Pengajuan tidak ditemukan atau sudah diputuskan');
  if (q.userId === siapa.id || norm_(q.pengaju) === norm_(siapa.nama)) throw new Error('Pengajuan ini harus diputuskan Kepala Sekolah lain (Anda pengaju atau pemilik akun)');
  q.status = setuju ? 'Disetujui' : 'Ditolak'; q.pemutus = siapa.nama;
  upsert_('pengajuan', [q], siapa.nama);
  let pin = '';
  if (setuju) {
    const u = baca_('users').filter(function (x) { return x.id === q.userId; })[0];
    const r = peranOf_(u); if (r.indexOf(q.peran) < 0) r.push(q.peran);
    u.peran = r.join(', ');
    /* BK & Kepala Sekolah: PIN lama mungkin diketahui Admin, jadi penyetuju mendapat PIN sementara untuk diserahkan langsung */
    if (q.peran === 'BK' || q.peran === 'Kepala Sekolah') { pin = pinAcak_(); u.pinHash = hash_(u.id, pin); wajibGanti_(u.id); }
    upsert_('users', [u], siapa.nama);
  }
  catat_(siapa.nama, (setuju ? 'setujui' : 'tolak') + ' peran ' + q.peran, q.userId);
  return { status: q.status, pin: pin ? [{ id: q.userId, nama: (baca_('users').filter(function (x) { return x.id === q.userId; })[0] || {}).nama, pin: pin }] : [] };
}

/** Data yang dikirim ke aplikasi, disesuaikan peran. */
/** Data per peran. pilih: daftar tabel (lazy loading per modul); kosong = semua (kompatibel). Hanya tabel diminta yang dibaca. */
function ambil_(siapa, pilih) {
  const punya = function (r) { return siapa.peran.indexOf(r) >= 0; };
  const tugasNilai=baca_('tugas'), rombelNilai=baca_('rombel'), anggotaPrivasi=baca_('anggota');
  const sub = subTU_(siapa), kepeg = sub.indexOf('kepegawaian') >= 0, ks = punya('Kepala Sekolah');
  const F = {
    /* TU: riwayat & kehadiran pegawai — petugas kepegawaian/KS semua, pegawai lain hanya miliknya */
    pegRiwayat: function () { return baca_('pegRiwayat').filter(function (r) { return kepeg || ks || r.pegawaiId === siapa.id; }); },
    hadirPeg: function () { return baca_('hadirPeg').filter(function (r) { return kepeg || ks || r.pegawaiId === siapa.id; }); },
    /* gaji & insentif rahasia: KS, Bendahara, TU kepegawaian; pegawai hanya miliknya yang sudah final; Admin tidak otomatis */
    gaji: function () { return baca_('gaji').filter(function (r) { return bolehGaji_(siapa) || (r.pegawaiId === siapa.id && (r.status === 'Final' || r.status === 'Arsip')); }); },
    siswaAdm: function () { return sub.indexOf('kesiswaan') >= 0 || ks || punya('Kesiswaan') ? baca_('siswaAdm') : []; },
    dapodikCek: function () { return sub.indexOf('dapodik') >= 0 || ks || punya('Admin Sistem') ? baca_('dapodikCek') : []; },
    template: function () { return baca_('template'); },
    akunOsis: function () { return ['OSIS', 'Kesiswaan', 'Admin Sistem'].some(punya) ? baca_('akunOsis').map(function (x) { const o = Object.assign({}, x); delete o.pinHash; return o; }) : []; },
    lwTindak: function () { return lwTindakBaca_(siapa); },
    spKebutuhan: function () { return spKebutuhanAkses_(siapa)?baca_('spKebutuhan').filter(r=>r.hapus!=='1'):[]; },
    spRealisasi: function () { return (spKebutuhanAkses_(siapa)||punya('Bendahara'))?baca_('spRealisasi').filter(r=>r.hapus!=='1'):[]; },
    spDistribusi: function () { return spKebutuhanAkses_(siapa)?baca_('spDistribusi').filter(r=>r.hapus!=='1'):[]; },
    spKib: function () { return spKebutuhanAkses_(siapa)?baca_('spKib').filter(r=>r.hapus!=='1'):[]; },
    spLabel: function () { return spKebutuhanAkses_(siapa)?baca_('spLabel').filter(r=>r.hapus!=='1'):[]; },
    spOpname: function () { return spKebutuhanAkses_(siapa)?baca_('spOpname').filter(r=>r.hapus!=='1'):[]; },
    lapWali: function () { const semua = sub.includes('kesiswaan') || ['Kurikulum', 'Kepala Sekolah', 'Kesiswaan', 'BK', 'Admin Sistem'].some(punya); return baca_('lapWali').filter(function (x) { return semua || rombelNilai.some(function (r) { return r.nama === x.kelas && r.waliId === siapa.id; }); }); },
    alur: function () { return baca_('alur').filter(function (x) { return x.pengaju === siapa.id || punya('Kepala Sekolah') || punya('Admin Sistem') || langkahAlur_(x).some(function (l) { return punya(l.peran); }); }); },
    dokumen: function () { return baca_('dokumen').filter(function (x) { return bolehDok_(x, siapa); }).map(function (x) { const o = Object.assign({}, x); delete o.fileId; return o; }); },
    suratMeta: function () { return sub.includes('persuratan') || ks || punya('Admin Sistem') || punya('Humas') ? baca_('suratMeta') : []; },
    publikasiHumas: function () { return punya('Humas') || punya('Kepala Sekolah') ? baca_('publikasiHumas') : []; },
    layananHumas: function () { return punya('Humas') ? baca_('layananHumas') : []; },
    layananHumasRingkas: function () { return punya('Humas') || punya('Kepala Sekolah') ? ringkasLayananHumas_(baca_('layananHumas')) : null; },
    sopHumas: function () { return punya('Humas') || punya('Kepala Sekolah') ? baca_('sopHumas') : []; },
    adminHumas: function () { return punya('Humas') || punya('Kepala Sekolah') ? baca_('adminHumas') : []; },
    suratHumas: function () { return punya('Humas') || sub.includes('persuratan') || punya('Kepala Sekolah') ? baca_('suratHumas') : []; },
    suratTU: function () { return punya('Admin Sistem') || sub.includes('persuratan') || punya('Kepala Sekolah') ? baca_('suratTU') : []; },
    config: function () { return baca_('config'); },
    siswa: function () { return baca_('siswa').map(function(r){return siswaAman_(r,siapa,rombelNilai,anggotaPrivasi);}); },
    rombel: function () { return baca_('rombel'); },
    ksAgenda: function () {return ksAgendaAkses_(siapa,false)?baca_('ksAgenda').filter(r=>r.hapus!=='1'):[];},
    ksMpls: function () {return ksBagiAkses_(siapa)?baca_('ksMpls').filter(r=>r.hapus!=='1'):[];},
    ksBina: function () {return baca_('ksBina').filter(r=>r.hapus!=='1'&&ksBinaAkses_(r,siapa,false));},
    anggota: function () { return baca_('anggota'); },
    mapel: function () { return baca_('mapel'); },
    tugas: function () { return baca_('tugas'); },
    tambahan: function () { return baca_('tambahan'); },
    jenisTambahan: function () { return baca_('jenisTambahan'); },
    profil: function () { return profilAman_(baca_('profil'), siapa); },
    tt: function () { return baca_('tt'); },
    tu: function () { return baca_('tu'); },
    pk: function () { return baca_('pk'); },
    jadwal: function () { return baca_('jadwal'); },
    versiJadwal: function () { const {tp,sem}=lwTindakPeriode_();return baca_('versiJadwal').filter(x=>x.tp===tp&&x.sem===sem); },
    skenario: function () { return punya('Admin Sistem') || punya('Kurikulum') || punya('Kepala Sekolah') ? baca_('skenario') : []; },
    perangkat: function () { return baca_('perangkat').filter(x=>punya('Admin Sistem')||punya('Kurikulum')||punya('Kepala Sekolah')||x.guruId===siapa.id); },
    tatib: function () { return baca_('tatib'); },
    prestasi: function () { return baca_('prestasi'); },
    rawatAset: function () { return baca_('rawatAset'); },
    ruangAset: function () { return baca_('ruangAset'); },
    aset: function () { return baca_('aset'); },
    pinjam: function () { return baca_('pinjam'); },
    kerusakan: function () { return baca_('kerusakan'); },
    kunjungan: function () { return baca_('kunjungan'); },
    presensi: function () { return baca_('presensi'); },
    pulang: function () {return pulangBaca_(siapa);},
    absenGuru: function () { return baca_('absenGuru'); },
    pengganti: function () { return baca_('pengganti'); },
    /* keuangan Humas: hanya peran kas & Kepala Sekolah (Admin Sistem tidak otomatis bisa membaca) */
    disposisi: function () { return baca_('disposisi').filter(function (d) { return punya('Admin Sistem') || punya('Kepala Sekolah') || sub.includes('persuratan') || String(d.kepada).split(',').indexOf(siapa.id) >= 0; }); },
    mutasi: function () { return baca_('mutasi').filter(function (r) { return aksesBiodata_(r.siswaId, siapa, rombelNilai, anggotaPrivasi); }); },
    jurnalLab: function () { return baca_('jurnalLab'); },
    konfirmasiJP: function () {
      const semua = ['Admin Sistem','Kurikulum','Kepala Sekolah','BK','Kesiswaan'].some(punya);
      const {tp,sem}=lwTindakPeriode_();
      const piket=new Set(baca_('tt').filter(a=>a.hapus!=='1'&&a.tp===tp&&a.sem===sem&&a.guruId===siapa.id&&a.kategori==='Piket Harian').map(a=>a.jenis));
      const hariIni=piket.size?Utilities.formatDate(new Date(),TZ,'yyyy-MM-dd'):'';
      const bertugas=piket.has('Piket Hari '+['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'][new Date(hariIni+'T00:00:00Z').getUTCDay()]);
      const wali = new Set(rombelNilai.filter(r=>r.waliId===siapa.id).map(r=>r.id));
      return baca_('konfirmasiJP').filter(x=>semua || x.guruId===siapa.id || wali.has(x.rombelId) || (bertugas&&x.tanggal===hariIni));
    },
    jurnal: function () { return baca_('jurnal'); },
 presMapel: function () { return baca_('presMapel'); },
    supervisi: function () { return punya('Admin Sistem') || punya('Kurikulum') || punya('Kepala Sekolah') ? baca_('supervisi') : baca_('supervisi').filter(function (x) { return x.guruId === siapa.id; }); },
    kalender: function () { return baca_('kalender'); },
 ujian: function () { return baca_('ujian'); },
 ekskul: function () { return baca_('ekskul'); },
 anggotaEks: function () { return baca_('anggotaEks'); },
 presEks: function () { return baca_('presEks'); },
 proker: function () { return baca_('proker'); },
    kokTema: function () { return baca_('kokTema'); },
 kokNilai: function () { return baca_('kokNilai'); },
 nilai: function () { return baca_('nilai').filter(function(r){return aksesNilai_(r,siapa,false,tugasNilai,rombelNilai);}); },
    rapat: function () { return baca_('rapat'); },
 hadirRapat: function () { return baca_('hadirRapat'); },
    kas: function () { return punya('Humas') || punya('Petugas Kas') || punya('Pemeriksa Kas') || punya('Kepala Sekolah') ? baca_('kas') : []; },
    /* BK: konselor pemilik saja; pimpinan dan admin hanya agregat tanpa identitas. */
    bk: function () { return punya('BK') ? baca_('bk').filter(function(r){return milikBK_(r, siapa);}) : []; },
    bkRingkas: function () { if(!punya('Admin Sistem')&&!punya('Kepala Sekolah'))return [];const L=ringkasBK_(baca_('bk')),M=new Map(L.map(r=>[r.tp,r]));baca_('bkKasus').filter(r=>r.hapus!=='1').forEach(r=>{if(!M.has(r.tp))M.set(r.tp,{tp:r.tp,total:0,selesai:0});const a=M.get(r.tp);a.kasus=(a.kasus||0)+1;a.kasusSelesai=(a.kasusSelesai||0)+(r.status==='Selesai'?1:0);});return [...M.values()]; },
    rpel: function () { return baca_('rpel').filter(function(r){return aksesBiodata_(r.id,siapa,rombelNilai,anggotaPrivasi);}); },
    users: function () { return baca_('users').map(function (u) { return { id: u.id, nama: u.nama, nip: u.nip, jabatan: u.jabatan, jenis: u.jenis, peran: u.peran, aktif: u.aktif, adaPin: u.pinHash ? '1' : '', batch: u.batch, inputPada: u.inputPada }; }); },
    pengajuan: function () { return baca_('pengajuan').filter(function (q) { return punya('Admin Sistem') || punya('Kepala Sekolah') || q.userId === siapa.id; }); }
  };
  const d = {}; daftarAmbil_ = Object.keys(F);
  (Array.isArray(pilih) && pilih.length ? pilih : Object.keys(F)).forEach(function (t) { if (F[t]) d[t] = F[t](); });
  return d;
}
var daftarAmbil_ = [];
const INTI_ = ['pulang','versiJadwal','config', 'users', 'profil', 'rombel', 'anggota', 'mapel', 'tugas', 'kalender', 'siswa', 'pengajuan'];

/* ===== Tata Usaha: subbidang, validasi, gaji ===== */
const SUB_TU = ['kepegawaian', 'kesiswaan', 'dapodik', 'bos', 'bop', 'persuratan'];
function cfgJson_(id) { const r = baca_('config').filter(function (c) { return c.id === id; })[0]; try { return r ? JSON.parse(r.value || '{}') : {}; } catch (e) { return {}; } }
/** Subbidang TU milik pengguna. Kepala Sekolah dan koordinator mendapat semua bidang. Staf TU wajib memiliki penugasan. */
function subTU_(siapa) {
  const punya = function (r) { return siapa.peran.indexOf(r) >= 0; };
  if (punya('Kepala Sekolah')) return SUB_TU.slice();
  if (!punya('TU')) return punya('Admin Sistem') ? ['dapodik'] : [];
  const c = cfgJson_('subTU'), map = c.tugas || {};
  if (siapa.id && c.koordinator === siapa.id) return SUB_TU.slice();
  return (map[siapa.id] || []).filter(function (x) { return SUB_TU.indexOf(x) >= 0; });
}
function bolehGaji_(siapa) { return siapa.peran.indexOf('Kepala Sekolah') >= 0 || siapa.peran.indexOf('Bendahara') >= 0 || subTU_(siapa).indexOf('kepegawaian') >= 0; }
function teks_(v, maks, label) { const s = String(v == null ? '' : v).trim(); if (s.length > maks) throw new Error((label || 'Isian') + ' terlalu panjang'); return s; }
function jsonTeks_(v, maks) { const s = typeof v === 'string' ? v : JSON.stringify(v || {}); if (s.length > (maks || 20000)) throw new Error('Data terlalu besar'); try { JSON.parse(s || '{}'); } catch (e) { throw new Error('Data JSON tidak valid'); } return s; }
const JENIS_PEG = ['pangkat', 'jabatan', 'pendidikan', 'pelatihan', 'keluarga', 'dokumen', 'cuti', 'izin', 'kgb', 'kp', 'mutasi', 'pensiun', 'surat', 'skumptk'];
const ST_GAJI = ['Draf', 'Verifikasi', 'Final', 'Arsip'];
function validasiTU_(t, rows, siapa) {
  const punya = function (r) { return siapa.peran.indexOf(r) >= 0; }, sub = subTU_(siapa), ks = punya('Kepala Sekolah');
  const lamaMap = {}; baca_(t).forEach(function (r) { lamaMap[r.id] = r; });
  return rows.map(function (o) {
    o = bersih_(o); const lama = lamaMap[o.id];
    if (t === 'pegRiwayat') {
      if (JENIS_PEG.indexOf(o.jenis) < 0) throw new Error('Jenis riwayat pegawai tidak dikenal');
      o.pegawaiId = teks_(o.pegawaiId, 80); o.tanggal = teks_(o.tanggal, 10); o.status = teks_(o.status, 40); o.data = jsonTeks_(o.data, 20000);
      if (!(ks || sub.indexOf('kepegawaian') >= 0)) {
        /* pegawai biasa: hanya mengajukan cuti/izin miliknya sendiri, belum diputuskan */
        if (o.pegawaiId !== siapa.id || ['cuti', 'izin'].indexOf(o.jenis) < 0) throw new Error('Riwayat kepegawaian hanya diubah petugas kepegawaian TU');
        if (lama && (lama.pegawaiId !== siapa.id || lama.status !== 'Diajukan')) throw new Error('Pengajuan yang sudah diproses tidak bisa diubah');
        if (o.status !== 'Diajukan') throw new Error('Status pengajuan tidak valid');
      }
      return o;
    }
    if (t === 'hadirPeg') {
      if (!(ks || sub.indexOf('kepegawaian') >= 0)) throw new Error('Rekap kehadiran pegawai hanya oleh petugas kepegawaian');
      if (!/^\d{4}-\d{2}$/.test(o.bulan || '')) throw new Error('Bulan tidak valid');
      ['H', 'DL', 'S', 'I', 'A'].forEach(function (k) { const n = String(o[k] || '').trim(); if (n && !(/^\d{1,2}$/.test(n) && +n <= 31)) throw new Error('Angka rekap tidak valid'); o[k] = n; });
      o.ket = teks_(o.ket, 20000); return o;
    }
    if (t === 'gaji') {
      if (!bolehGaji_(siapa)) throw new Error('Data gaji hanya untuk Kepala Sekolah, Bendahara, dan petugas kepegawaian');
      if (!/^\d{4}-\d{2}$|^\d{4}$|^komponen$/.test(o.periode || '')) throw new Error('Periode tidak valid');
      if (['gaji', 'insentif', 'komponen', 'spj'].indexOf(o.jenis) < 0) throw new Error('Jenis data gaji tidak valid');
      if (ST_GAJI.indexOf(o.status) < 0) throw new Error('Status tidak valid');
      o.data = jsonTeks_(o.data, 30000); o.alasan = teks_(o.alasan, 500, 'Alasan');
      const st0 = lama ? lama.status : 'Draf';
      if (lama && (st0 === 'Final' || st0 === 'Arsip')) {
        if (o.hapus === '1') throw new Error('Data final tidak dapat dihapus; buat koreksi');
        const ubahIsi = lama.data !== o.data || lama.pegawaiId !== o.pegawaiId;
        if (ubahIsi || o.status === 'Draf') { if (!o.alasan) throw new Error('Koreksi data final wajib disertai alasan'); if (!ks && !punya('Bendahara')) throw new Error('Koreksi data final oleh Kepala Sekolah atau Bendahara'); }
      }
      if ((o.status === 'Final' || o.status === 'Arsip') && st0 !== o.status && !ks) throw new Error('Finalisasi oleh Kepala Sekolah');
      let riw = []; try { riw = JSON.parse(lama && lama.riwayat || '[]'); } catch (e) { }
      if (!lama || st0 !== o.status || (lama && lama.data !== o.data)) riw.push({ w: waktu_(), o: siapa.nama, s: o.status, a: o.alasan || '' });
      o.riwayat = JSON.stringify(riw.slice(-50)); return o;
    }
    if (t === 'siswaAdm') { if (!(ks || sub.indexOf('kesiswaan') >= 0)) throw new Error('Administrasi kesiswaan TU hanya oleh petugasnya'); o.data = jsonTeks_(o.data, 20000); o.jenis = teks_(o.jenis, 40); o.tanggal = teks_(o.tanggal, 10); o.status = teks_(o.status, 40); return o; }
    if (t === 'dapodikCek') { if (!(ks || sub.indexOf('dapodik') >= 0)) throw new Error('Hanya operator Dapodik'); o.status = teks_(o.status, 30); o.catatan = teks_(o.catatan, 1000); o.oleh = siapa.nama; o.waktu = waktu_(); return o; }
    if (t === 'template') {
      if (!(ks || punya('Kurikulum') || sub.length)) throw new Error('Pengelola template hanya TU/KS/Kurikulum');
      o.data = jsonTeks_(o.data, 40000); o.nama = teks_(o.nama, 150); o.kode = teks_(o.kode, 60);
      let riw = []; try { riw = JSON.parse(lama && lama.riwayat || '[]'); } catch (e) { }
      if (!lama || lama.data !== o.data || lama.status !== o.status) riw.push({ w: waktu_(), o: siapa.nama, v: o.versi, s: o.status });
      o.riwayat = JSON.stringify(riw.slice(-30)); return o;
    }
    return o;
  });
}
/* ===== Laporan wali kelas ===== */

/* Tindak lanjut rapat: baris terpisah, hanya keputusan yang dipilih dan disetujui untuk diteruskan. */
const LW_TINDAK_BIDANG_=['Kurikulum','Kesiswaan','BK','Sarpras','Humas','TU','Kepala Sekolah'];
const LW_TINDAK_STATUS_=['Belum ditindaklanjuti','Dalam proses','Selesai'];
function lwTindakKelola_(s){return ['Admin Sistem','Kurikulum','Kepala Sekolah'].some(r=>s.peran.includes(r));}
function lwTindakAkses_(s){return lwTindakKelola_(s)||LW_TINDAK_BIDANG_.some(r=>s.peran.includes(r));}
function lwTindakPeriode_(){const c=baca_('config'),v=k=>String((c.find(x=>x.id===k)||{}).value||'');return {tp:v('tp'),sem:v('sem')};}
function lwTindakKelas_(p){return [...new Set(baca_('rombel').filter(r=>r.tp===p.tp&&r.hapus!=='1').map(r=>r.nama).concat(baca_('lapWali').filter(r=>r.tp===p.tp&&r.sem===p.sem&&r.hapus!=='1').map(r=>r.kelas)))].filter(Boolean);}
function lwTindakBaca_(s){return lwTindakAkses_(s)?baca_('lwTindak').filter(r=>r.hapus!=='1'&&(lwTindakKelola_(s)||s.peran.includes(r.bidang))):[];}
function lwTindakValidasi_(p,s){
  const kelola=lwTindakKelola_(s), periode=lwTindakPeriode_(), id=teks_(p.id,80,'ID'), lama=baca_('lwTindak').find(r=>r.id===id);
  if(!/^lwt[a-z0-9]+$/i.test(id)||!periode.tp||!periode.sem)throw new Error('ID atau periode tidak valid');
  if(lama){
    if(lama.hapus==='1'||lama.tp!==periode.tp||lama.sem!==periode.sem)throw new Error('Tindak lanjut tidak aktif pada periode ini');
    if(String(p.versi)!==String(lama.versi))throw new Error('Data telah berubah. Muat ulang laporan sebelum menyimpan.');
    if(!kelola&&!s.peran.includes(lama.bidang))throw new Error('Bukan bidang Anda');
  }else if(!kelola)throw new Error('Hanya pengelola rapat yang dapat meneruskan keputusan');
  const status=teks_(p.status,40,'Status'), hasil=teks_(p.hasil,5000,'Hasil tindak lanjut');
  if(!LW_TINDAK_STATUS_.includes(status))throw new Error('Status tidak valid');
  if(status==='Selesai'&&!hasil)throw new Error('Isi hasil tindak lanjut sebelum menandai selesai');
  if(lama&&!kelola){return Object.assign({},lama,{status,hasil,versi:String(Number(lama.versi||0)+1)});}
  if(!lama&&status!=='Belum ditindaklanjuti')throw new Error('Keputusan baru harus berstatus belum ditindaklanjuti');
  const kelas=teks_(p.kelas,20,'Kelas'),bidang=teks_(p.bidang,30,'Bidang'),keputusan=teks_(p.keputusan,5000,'Keputusan'),pj=teks_(p.pj,150,'Penanggung jawab'),target=teks_(p.target,10,'Target');
  if(!LW_TINDAK_BIDANG_.includes(bidang)||!lwTindakKelas_(periode).includes(kelas)||!keputusan||!pj)throw new Error('Kelas, bidang, keputusan dan penanggung jawab wajib valid');
  if(target){const d=new Date(target+'T00:00:00Z');if(!/^\d{4}-\d{2}-\d{2}$/.test(target)||isNaN(d.getTime())||d.toISOString().slice(0,10)!==target)throw new Error('Target tanggal tidak valid');}
  if(lama&&(lama.bidang!==bidang||lama.kelas!==kelas))throw new Error('Kelas dan tujuan tidak dapat diubah setelah diteruskan');
  const hapus=p.hapus==='1'?'1':'';
  if(hapus&&(!lama||lama.status!=='Belum ditindaklanjuti'))throw new Error('Hanya keputusan belum ditindaklanjuti yang dapat dibatalkan');
  return {id,tp:periode.tp,sem:periode.sem,kelas,bidang,keputusan,pj,target,status,hasil,versi:String(lama?Number(lama.versi||0)+1:1),hapus};
}


/* Verifikasi kebutuhan kelas: catatan terpisah dari jawaban wali kelas. Tidak mengubah inventaris atau menyetujui anggaran. */
const SP_K_ITEM_=['Meja siswa','Kursi siswa','Meja kursi guru','Papan tulis','Lampu','Kipas angin','Pintu jendela','Alat kebersihan'];
const SP_K_STATUS_=['Terverifikasi','Tidak diperlukan','Dalam penanganan','Selesai'];
const SP_K_PRI_=['Mendesak','Penting','Rutin'];
const SP_K_TANGAN_=['Perbaikan','Penggantian','Pengadaan','Penataan / redistribusi','Tidak diperlukan'];
function spKebutuhanTulis_(s){return ['Admin Sistem','Sarpras'].some(r=>s.peran.includes(r));}
function spKebutuhanAkses_(s){return spKebutuhanTulis_(s)||['Kepala Sekolah','Kurikulum'].some(r=>s.peran.includes(r));}
function spKebutuhanSumber_(p,rows){
  const out=new Map();
  rows.filter(r=>r.tp===p.tp&&r.sem===p.sem&&r.hapus!=='1').forEach(r=>{
    let d={};try{d=JSON.parse(r.data||'{}')||{};}catch(e){}
    const add=(kode,item,sumber)=>{const id=[p.tp,p.sem,r.kelas,kode].join('|');out.set(id,{id,tp:p.tp,sem:p.sem,kelas:r.kelas,item,sumber});};
    SP_K_ITEM_.forEach((item,i)=>{const s=String((d.kondisiSarana||{})[item]||'').trim();if(/^(perlu perbaikan|tidak ada)$/i.test(s))add('s'+i,item,s);});
    const extra=String(d.kebutuhanSarpras||'').trim();if(extra&&!/^(tidak ada|nihil|tidak|tdk ada|tidak perlu|tidak ada kebutuhan|[-–—]+)\.?$/i.test(extra))add('tambahan','Kebutuhan tambahan',extra);
  });return [...out.values()];
}
function spKebutuhanData_(){
  const p=lwTindakPeriode_(), sumber=spKebutuhanSumber_(p,baca_('lapWali')), lama=baca_('spKebutuhan').filter(r=>r.tp===p.tp&&r.sem===p.sem&&r.hapus!=='1');
  const A=baca_('alur').filter(r=>spAlurId_(r.id)), R=baca_('spRealisasi').filter(r=>r.hapus!=='1');
  const map=new Map(lama.map(r=>[r.id,r])), aktif=sumber.map(s=>{const l=map.get(s.id), list=spAlurUntuk_(s.id,A), a=list.find(spAlurAktif_)||list[0], real=R.find(r=>r.kebutuhanId===s.id);return {...s,verifikasi:l||null,berubah:!!l&&l.sumber!==s.sumber,pengajuan:a?{id:a.id,status:a.status,tahap:a.tahap,estimasi:spAlurMeta_(a).estimasi,catatan:a.catatan}:null,realisasi:real||null};});
  const ids=new Set(sumber.map(r=>r.id));return {tp:p.tp,sem:p.sem,rows:aktif,riwayat:lama.filter(r=>!ids.has(r.id))};
}
function spKebutuhanValidasi_(p){
  const data=spKebutuhanData_(), s=data.rows.find(r=>r.id===p.id);
  if(!s)throw new Error('Kebutuhan tidak lagi tercantum pada laporan aktif. Muat ulang.');
  const lama=s.verifikasi;
  if(spAlurUntuk_(s.id).some(spAlurAktif_)||baca_('spRealisasi').some(r=>r.kebutuhanId===s.id&&r.hapus!=='1'))throw Error('Verifikasi terkunci karena ada pengajuan aktif atau realisasi');
  if(String(p.versi||'')!==String(lama?lama.versi:''))throw new Error('Data berubah. Muat ulang sebelum menyimpan.');
  if(String(p.sumber||'')!==s.sumber)throw new Error('Jawaban wali kelas berubah. Periksa kembali.');
  const status=teks_(p.status,40,'Status'),prioritas=teks_(p.prioritas,20,'Prioritas'),penanganan=teks_(p.penanganan,40,'Penanganan'),barang=teks_(p.barang,500,'Barang'),jumlah=teks_(p.jumlah,10,'Jumlah'),satuan=teks_(p.satuan,30,'Satuan'),catatan=teks_(p.catatan,3000,'Catatan');
  if(!SP_K_STATUS_.includes(status)||!SP_K_TANGAN_.includes(penanganan)||!barang)throw new Error('Isi barang, status dan penanganan yang valid');
  if(status==='Tidak diperlukan'){if(penanganan!=='Tidak diperlukan'||!catatan)throw new Error('Isi alasan kebutuhan tidak diperlukan');}
  else if(penanganan==='Tidak diperlukan'||!SP_K_PRI_.includes(prioritas))throw new Error('Isi prioritas dan penanganan');
  if(jumlah&&(!/^[1-9]\d{0,6}$/.test(jumlah)||!satuan))throw new Error('Jumlah harus bilangan bulat positif dengan satuan');
  if(status==='Selesai'&&!catatan)throw new Error('Isi hasil pelaksanaan sebelum menandai selesai');
  if(!lama&&['Dalam penanganan','Selesai'].includes(status))throw new Error('Verifikasi dahulu sebelum penanganan');
  if(s.berubah&&['Dalam penanganan','Selesai'].includes(status))throw new Error('Sumber berubah. Verifikasi kembali dahulu');
  return {id:s.id,tp:s.tp,sem:s.sem,kelas:s.kelas,item:s.item,sumber:s.sumber,barang,jumlah,satuan:jumlah?satuan:'',prioritas:status==='Tidak diperlukan'?'':prioritas,penanganan,status,catatan,versi:String(lama?Number(lama.versi||0)+1:1),hapus:''};
}


/* Pengajuan terhubung ke kebutuhan: alur baku, snapshot verifikasi, satu realisasi akhir per pengajuan. */
const SP_ALUR_JENIS_='Pengadaan / perbaikan barang';
const SP_ALUR_LANGKAH_=[{peran:'Sarpras',aksi:'Verifikasi kebutuhan'},{peran:'Bendahara',aksi:'Verifikasi anggaran'},{peran:'Kepala Sekolah',aksi:'Persetujuan'}];
function spAlurId_(id){return String(id||'').startsWith('spk|');}
function spAlurMeta_(r){
  if(!spAlurId_(r.id))return null;
  const m=String(r.id).match(/^spk\|(.+)\|a([1-9]\d*)$/),v=String(r.isi||'').match(/^Versi verifikasi: ([1-9]\d*)\nEstimasi biaya \(Rp\): (\d+)\n/);
  return m&&v?{kebutuhanId:m[1],attempt:Number(m[2]),versi:v[1],estimasi:v[2]}:null;
}
function spAlurUntuk_(id,A){return (A||baca_('alur')).filter(r=>r.hapus!=='1'&&spAlurMeta_(r)?.kebutuhanId===id).sort((a,b)=>spAlurMeta_(b).attempt-spAlurMeta_(a).attempt);}
function spAlurAktif_(r){return r&&['Diajukan','Disetujui'].includes(r.status);}
function spRupiah_(v){const s=String(v??'').trim();if(!/^\d{1,13}$/.test(s)||!Number.isSafeInteger(Number(s)))throw Error('Nominal rupiah harus bilangan bulat tidak negatif');return String(Number(s));}
function spSumberCocok_(a){
  const m=spAlurMeta_(a);if(!m)throw Error('Referensi kebutuhan tidak valid');
  const d=spKebutuhanData_(),s=d.rows.find(x=>x.id===m.kebutuhanId),v=s?.verifikasi;
  if(!v||s.berubah||String(v.versi)!==m.versi||v.status!=='Terverifikasi')throw Error('Verifikasi kebutuhan berubah atau tidak aktif. Minta revisi sebelum melanjutkan.');
  return v;
}
function spAjukanAnggaran_(p,siapa){
  const d=spKebutuhanData_(),s=d.rows.find(x=>x.id===p.id),v=s?.verifikasi;
  if(!v||s.berubah||v.status!=='Terverifikasi'||String(v.versi)!==String(p.versi)||!v.jumlah||!v.satuan)throw Error('Verifikasi aktif dan jumlah barang wajib lengkap');
  if(!['Pengadaan','Penggantian','Perbaikan','Penataan / redistribusi'].includes(v.penanganan))throw Error('Penanganan tidak valid');
  const A=spAlurUntuk_(s.id);if(A.some(spAlurAktif_)||baca_('spRealisasi').some(r=>r.kebutuhanId===s.id&&r.hapus!=='1'))throw Error('Kebutuhan sudah memiliki pengajuan aktif atau realisasi');
  const biaya=spRupiah_(p.estimasi),alasan=teks_(p.alasan,1000,'Dasar estimasi');if(!alasan)throw Error('Isi dasar estimasi / penanganan');
  const id='spk|'+s.id+'|a'+((A[0]?spAlurMeta_(A[0]).attempt:0)+1),judul=teks_('Kelas '+v.kelas+' – '+v.barang.slice(0,150),200,'Judul');
  const isi='Versi verifikasi: '+v.versi+'\nEstimasi biaya (Rp): '+biaya+'\nKelas: '+v.kelas+'\nBarang: '+v.barang+'\nJumlah: '+v.jumlah+' '+v.satuan+'\nPrioritas: '+v.prioritas+'\nPenanganan: '+v.penanganan+'\nDasar estimasi: '+alasan;
  return {id,jenis:SP_ALUR_JENIS_,judul,isi,pengaju:siapa.id,pengajuNama:siapa.nama,tahap:'0',status:'Diajukan',langkah:JSON.stringify(SP_ALUR_LANGKAH_),catatan:'',riwayat:JSON.stringify([{w:waktu_(),o:siapa.nama,a:'Diajukan dari verifikasi sarpras',c:''}]),refDok:'',tanggal:waktu_().slice(0,10),hapus:''};
}
function spValidasiAlur_(o,lama,siapa){
  if(!lama||lama.hapus==='1'||!spAlurMeta_(lama))throw Error('Pengajuan terkait kebutuhan hanya dibuat dari Sarpras');
  if(o.hapus==='1'||o.lewati==='1')throw Error('Pengajuan terkait tidak dapat dihapus atau melewati verifikasi');
  const r={...lama},th=Number(lama.tahap),cat=teks_(o.catatan,1000,'Catatan'),ke=o.status,roles=siapa.peran;
  if(baca_('spRealisasi').some(x=>x.id===lama.id&&x.hapus!=='1'))throw Error('Pengajuan telah direalisasikan; riwayat dikunci');
  let aksi='';
  if(lama.status==='Disetujui'&&ke==='Revisi'&&roles.includes('Kepala Sekolah')&&cat){r.status='Revisi';r.tahap='0';aksi='Koreksi persetujuan';}
  else{
    const step=SP_ALUR_LANGKAH_[th];if(lama.status!=='Diajukan'||!step||!roles.includes(step.peran))throw Error('Tahap tidak dapat diproses oleh peran ini');
    if(['Revisi','Ditolak'].includes(ke)){if(!cat)throw Error('Alasan wajib diisi');r.status=ke;aksi=ke+' ('+step.aksi+')';}
    else{const next=th+1,akhir=next===SP_ALUR_LANGKAH_.length;if(String(o.tahap)!==String(next)||ke!==(akhir?'Disetujui':'Diajukan'))throw Error('Tahapan persetujuan tidak valid');spSumberCocok_(lama);r.tahap=String(next);r.status=ke;aksi=step.aksi+': disetujui';}
  }
  let riw=[];try{riw=JSON.parse(lama.riwayat||'[]')}catch(e){}riw.push({w:waktu_(),o:siapa.nama,a:aksi,c:cat});r.riwayat=JSON.stringify(riw);r.catatan=cat;return r;
}
function spCatatRealisasi_(p){
  const a=baca_('alur').find(x=>x.id===p.alurId&&x.hapus!=='1'),m=a&&spAlurMeta_(a);
  if(!m||a.status!=='Disetujui'||Number(a.tahap)!==SP_ALUR_LANGKAH_.length)throw Error('Pengajuan belum disetujui lengkap');
  if(baca_('spRealisasi').some(r=>r.kebutuhanId===m.kebutuhanId&&r.hapus!=='1'))throw Error('Realisasi sudah dicatat');
  const v=spSumberCocok_(a),biaya=spRupiah_(p.biaya),tanggal=teks_(p.tanggal,10,'Tanggal'),bukti=teks_(p.bukti,200,'Referensi bukti'),hasil=teks_(p.hasil,3000,'Hasil pelaksanaan');
  if(Number(biaya)>Number(m.estimasi))throw Error('Realisasi melebihi anggaran disetujui; revisi pengajuan diperlukan');
  const dt=new Date(tanggal+'T00:00:00Z');if(!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)||isNaN(dt.getTime())||dt.toISOString().slice(0,10)!==tanggal||tanggal>waktu_().slice(0,10)||tanggal<a.tanggal||!hasil)throw Error('Isi tanggal pelaksanaan yang valid dan hasil pelaksanaan');
  if(Number(biaya)>0&&!bukti)throw Error('Isi referensi bukti transaksi / dokumen');
  if(String(p.jumlah)!==String(v.jumlah))throw Error('Realisasi akhir hanya untuk jumlah penuh sesuai persetujuan');
  return {id:a.id,kebutuhanId:v.id,tp:v.tp,sem:v.sem,kelas:v.kelas,barang:v.barang,jumlah:v.jumlah,satuan:v.satuan,estimasi:m.estimasi,biaya,tanggal,bukti,hasil,hapus:''};
}


/* Penutupan alur Sarpras: ledger distribusi, KIB internal dan audit fisik. */
const SPF_KIB_=['A – Tanah','B – Peralatan dan mesin','C – Gedung dan bangunan','D – Jalan, irigasi dan jaringan','E – Aset tetap lainnya','F – Konstruksi dalam pengerjaan','Non-KIB / perlu klasifikasi'];
const SPF_ASET_FIELDS_=['id','unit','kode','nama','kategori','lokasi','jumlah','baik','rusakRingan','rusakBerat','tahun','sumber','ket','hapus'];
function spfSnapshot_(a){return a?Object.fromEntries(SPF_ASET_FIELDS_.map(k=>[k,String(a[k]??'')])):null;}
function spfSama_(a,b){return JSON.stringify(spfSnapshot_(a))===JSON.stringify(spfSnapshot_(b));}
function spfAset_(){return baca_('aset').filter(a=>a.unit==='Sarpras'&&a.hapus!=='1');}
function spfAngka_(v){const x=String(v??'');if(!/^\d{1,7}$/.test(x))throw Error('Jumlah harus bilangan bulat 0–9999999');return Number(x);}
function spfTanggal_(v){const s=String(v||'');if(!tanggalSah_(s)||s>waktu_().slice(0,10))throw Error('Tanggal tidak valid atau di masa depan');return s;}
function spFinalData_(){
 const p=lwTindakPeriode_(),A=spfAset_(),R=baca_('spRealisasi').filter(r=>r.hapus!=='1'),D=baca_('spDistribusi').filter(r=>r.hapus!=='1'),K=baca_('spKib').filter(r=>r.hapus!=='1'),O=baca_('spOpname').filter(r=>r.hapus!=='1'),V=spKebutuhanData_();
 return {...p,aset:A,label:baca_('spLabel').filter(r=>r.hapus!=='1'),ruang:baca_('ruangAset').filter(r=>r.unit==='Sarpras'&&r.hapus!=='1'),realisasi:R,distribusi:D,kib:K,opname:O,kebutuhan:V.rows};
}
function spDistribusiSimpan_(p,s){
 const r=baca_('spRealisasi').find(x=>x.id===p.id&&x.hapus!=='1');if(!r)throw Error('Realisasi tidak ditemukan');
 const old=baca_('spDistribusi').find(x=>x.id===r.id);
 if(old&&old.status==='Tercatat')throw Error('Distribusi telah tercatat');
 let row=old,before,after;
 if(old){if(old.status!=='Menunggu sinkronisasi')throw Error('Status distribusi tidak valid');before=JSON.parse(old.sebelum||'null');after=JSON.parse(old.sesudah||'null');}
 else{
   const mode=teks_(p.mode,30),lokasi=teks_(p.lokasi,160,'Lokasi'),tanggal=spfTanggal_(p.tanggal),penerima=teks_(p.penerima,150),catatan=teks_(p.catatan,2000);
   const ruang=baca_('ruangAset').some(x=>x.unit==='Sarpras'&&x.hapus!=='1'&&x.nama===lokasi);
   if(!lokasi||!ruang||!penerima||!catatan||tanggal<r.tanggal)throw Error('Pilih ruangan terdaftar, tanggal, penerima dan catatan');
   const a=spfAset_().find(x=>x.id===p.asetId), n=spfAngka_(r.jumlah);if(n<1)throw Error('Jumlah realisasi tidak valid');
   const req=baca_('spKebutuhan').find(x=>x.id===r.kebutuhanId);if(!req)throw Error('Referensi verifikasi tidak tersedia');
   if(mode==='Barang baru'){
     if(!['Pengadaan','Penggantian'].includes(req.penanganan))throw Error('Barang baru hanya untuk pengadaan/penggantian');
     const kode=teks_(p.kode,80),kategori=teks_(p.kategori,80);if(!kode||!kategori)throw Error('Kode dan kategori wajib');
     before=null;after=spfSnapshot_({id:'spa|'+r.id,unit:'Sarpras',kode,nama:r.barang,kategori,lokasi,jumlah:n,baik:n,rusakRingan:0,rusakBerat:0,tahun:tanggal.slice(0,4),sumber:teks_(p.sumberDana,100),ket:'Realisasi '+r.id,hapus:''});
   }else{
     if(!a)throw Error('Pilih aset yang sudah terdaftar');before=spfSnapshot_(a);after={...before};
     if(mode==='Perbaikan'){
       if(req.penanganan!=='Perbaikan'||a.lokasi!==lokasi)throw Error('Perbaikan harus pada aset di lokasi yang sama');
       const ringan=spfAngka_(p.ringan),berat=spfAngka_(p.berat);
       if(ringan+berat!==n||ringan>Number(a.rusakRingan||0)||berat>Number(a.rusakBerat||0))throw Error('Jumlah pulih tidak sesuai kondisi atau jumlah realisasi');
       after.baik=String(Number(a.baik||0)+n);after.rusakRingan=String(Number(a.rusakRingan||0)-ringan);after.rusakBerat=String(Number(a.rusakBerat||0)-berat);
     }else if(mode==='Pindah lokasi'){
       if(req.penanganan!=='Penataan / redistribusi'||n!==Number(a.jumlah)||a.lokasi===lokasi)throw Error('Pindah lokasi hanya untuk seluruh baris aset; pecah baris secara terkontrol dahulu jika sebagian');
       if(baca_('pinjam').some(x=>x.asetId===a.id&&x.hapus!=='1'&&x.status!=='Kembali'))throw Error('Aset masih dipinjam');
       after.lokasi=lokasi;
     }else if(mode==='Sudah tercatat'){
       if(a.lokasi!==lokasi||Number(a.jumlah)<n)throw Error('Aset yang ditautkan harus di lokasi tujuan dan jumlah mencukupi');
       if(baca_('spDistribusi').some(x=>x.asetId===a.id&&x.status==='Tercatat'&&x.mode==='Sudah tercatat'&&x.hapus!=='1'))throw Error('Aset telah ditautkan pada realisasi lain; periksa untuk menghindari hitung ganda');
     }else throw Error('Mode distribusi tidak valid');
   }
   if(baca_('spDistribusi').some(x=>x.asetId===after.id&&x.status==='Menunggu sinkronisasi'&&x.id!==r.id))throw Error('Aset memiliki sinkronisasi tertunda');
   if(!before&&baca_('aset').some(a=>a.id===after.id))throw Error('ID aset hasil realisasi sudah ada; periksa inventaris dahulu');
   if(mode!=='Sudah tercatat')validasiSarpras_('aset',[after],s);
   row={id:r.id,asetId:after.id,mode,lokasi,tanggal,penerima,catatan,status:'Menunggu sinkronisasi',sebelum:JSON.stringify(before),sesudah:JSON.stringify(after),hapus:''};
   upsert_('spDistribusi',[row],s.nama);
 }
 const now=baca_('aset').find(x=>x.id===row.asetId)||null;
 if(!spfSama_(now,after)){
   if(!spfSama_(now,before))throw Error('Aset berubah sejak distribusi dibuat. Perlu rekonsiliasi admin; tidak ditimpa.');
   if(row.mode!=='Sudah tercatat'){validasiSarpras_('aset',[after],s);upsert_('aset',[after],s.nama);}
 }
 row={...row,status:'Tercatat'};upsert_('spDistribusi',[row],s.nama);return row;
}
function spLabelValidasi_(p){
 const a=spfAset_().find(x=>x.id===p.asetId),id=teks_(p.id,80),label=teks_(p.label,100),serial=teks_(p.serial,150),ket=teks_(p.ket,1000);
 const L=baca_('spLabel'),old=L.find(x=>x.id===id),hapus=p.hapus==='1'?'1':'';
 if(!a||!/^spl[a-z0-9]+$/i.test(id)||!label||old&&(old.asetId!==a.id||old.hapus==='1'))throw Error('Identitas aset tidak valid');
 if(L.some(x=>x.id!==id&&String(x.label||'').toLowerCase()===label.toLowerCase()))throw Error('Kode label pernah digunakan; pilih kode unik');
 if(hapus&&(!old||!ket))throw Error('Penonaktifan label memerlukan alasan');
 if(!hapus&&L.filter(x=>x.id!==id&&x.asetId===a.id&&x.hapus!=='1').length>=Number(a.jumlah))throw Error('Jumlah label melebihi jumlah inventaris');
 return {id,asetId:a.id,label,serial,ket,hapus};
}
function spKibValidasi_(p){
 const a=spfAset_().find(x=>x.id===p.id);if(!a)throw Error('Aset tidak ditemukan');
 const kelompok=teks_(p.kelompok,100),register=teks_(p.register,100),tglPerolehan=String(p.tglPerolehan||''),nilai=String(p.nilai??'').trim(),dokumen=teks_(p.dokumen,200),ket=teks_(p.ket,1500);
 if(!SPF_KIB_.includes(kelompok))throw Error('Pilih kelompok KIB');if(tglPerolehan)spfTanggal_(tglPerolehan);
 if(nilai)spRupiah_(nilai);
 if(register&&baca_('spKib').some(x=>x.id!==a.id&&x.hapus!=='1'&&String(x.register||'').toLowerCase()===register.toLowerCase()))throw Error('Nomor register sudah digunakan');
 return {id:a.id,kelompok,register,tglPerolehan,nilai,dokumen,ket,hapus:''};
}
function spOpnameValidasi_(p){
 const a=spfAset_().find(x=>x.id===p.asetId),periode=lwTindakPeriode_();if(!a||!periode.tp||!periode.sem)throw Error('Aset atau periode tidak valid');
 const id=teks_(p.id,80);if(!/^spo[a-z0-9]+$/i.test(id)||baca_('spOpname').some(x=>x.id===id))throw Error('ID pemeriksaan sudah ada');
 const sistem=spfSnapshot_(a),tanggal=spfTanggal_(p.tanggal),baik=spfAngka_(p.baik),ringan=spfAngka_(p.ringan),berat=spfAngka_(p.berat),catatan=teks_(p.catatan,2000);
 if(String(p.snapshot)!==JSON.stringify(sistem))throw Error('Inventaris berubah sejak dibuka. Muat ulang.');
 const cocok=baik+ringan+berat===Number(a.jumlah)&&baik===Number(a.baik||0)&&ringan===Number(a.rusakRingan||0)&&berat===Number(a.rusakBerat||0);
 if(!cocok&&!catatan)throw Error('Selisih memerlukan penjelasan');
 return {id,asetId:a.id,tp:periode.tp,sem:periode.sem,tanggal,lokasi:a.lokasi,nama:a.nama,kode:a.kode,sistem:JSON.stringify(sistem),baik:String(baik),ringan:String(ringan),berat:String(berat),catatan,status:cocok?'Sesuai':'Perlu rekonsiliasi',review:'',hapus:''};
}
function spOpnameReview_(p,s){
 const x=baca_('spOpname').find(r=>r.id===p.id&&r.hapus!=='1');if(!x||x.status==='Direkonsiliasi'||(x.review&&x.status!=='Ditinjau – selisih terbuka'))throw Error('Pemeriksaan tidak ditemukan atau sudah final');
 const catatan=teks_(p.catatan,2000);if(!catatan)throw Error('Isi catatan keputusan');
 if(p.status==='Direkonsiliasi'){
   const a=spfAset_().find(r=>r.id===x.asetId);
   if(!a||a.lokasi!==x.lokasi||Number(a.jumlah)!==Number(x.baik)+Number(x.ringan)+Number(x.berat)||Number(a.baik||0)!==Number(x.baik)||Number(a.rusakRingan||0)!==Number(x.ringan)||Number(a.rusakBerat||0)!==Number(x.berat))throw Error('Inventaris belum sesuai hasil pemeriksaan; koreksi melalui inventaris setelah otorisasi sekolah');
 }else if(p.status!=='Ditinjau – selisih terbuka')throw Error('Status review tidak valid');
 let riw=[];try{const v=JSON.parse(x.review||'[]');riw=Array.isArray(v)?v:[v];}catch(e){}riw.push({oleh:s.nama,waktu:waktu_(),catatan,status:p.status});return {...x,status:p.status,review:JSON.stringify(riw)};
}


/* Penempatan rombel: hanya siswa aktif yang belum ditempatkan. Tidak mengacak rombel yang sudah ditetapkan. */
function ksBagiAkses_(s){return ['Admin Sistem','Kurikulum','Kesiswaan','Kepala Sekolah'].some(r=>s.peran.includes(r));}
function ksBagiTulis_(s){return ['Admin Sistem','Kurikulum','Kesiswaan'].some(r=>s.peran.includes(r));}
function ksBagiData_(tp){
 const aktif=lwTindakPeriode_().tp;
 if(!/^\d{4}\/\d{4}$/.test(tp)||Number(tp.slice(5))!==Number(tp.slice(0,4))+1||tp<aktif)throw Error('Pilih tahun pelajaran aktif atau mendatang');
 const rombel=baca_('rombel').filter(r=>r.tp===tp&&r.hapus!=='1').map(r=>({id:r.id,nama:r.nama}));
 const siswa=baca_('siswa').filter(s=>s.hapus!=='1'&&(s.status||'Aktif')==='Aktif').map(s=>({id:s.id,nis:s.nis,nama:s.nama,jk:s.jk,kelas:s.kelas}));
 const anggota=baca_('anggota').filter(r=>r.tp===tp&&r.hapus!=='1').map(r=>({id:r.id,siswaId:r.siswaId,rombelId:r.rombelId}));
 return {tp,aktif,rombel,siswa,anggota};
}
function ksBagiValidasi_(p){
 const d=ksBagiData_(String(p.tp||'')),A=p.rows,T=p.tujuan,kap=Number(p.kapasitas);
 if(!Array.isArray(A)||!A.length||A.length>2000||!Array.isArray(T)||!T.length||T.length>60||!Number.isInteger(kap)||kap<1||kap>100)throw Error('Data penempatan atau kapasitas tidak valid');
 const tujuan=new Set(T);if(tujuan.size!==T.length||T.some(id=>!d.rombel.some(r=>r.id===id)))throw Error('Rombel tujuan tidak sah');
 const siswa=new Map(d.siswa.map(s=>[s.id,s])),rombel=new Map(d.rombel.map(r=>[r.id,r])),assigned=new Map(),counts=new Map(T.map(id=>[id,0]));
 d.anggota.forEach(r=>{if(!assigned.has(r.siswaId))assigned.set(r.siswaId,[]);assigned.get(r.siswaId).push(r);if(tujuan.has(r.rombelId))counts.set(r.rombelId,counts.get(r.rombelId)+1);});
 const seen=new Set(),baru=[],kelas=[];
 for(const x of A){
   if(!x||!siswa.has(x.siswaId)||!tujuan.has(x.rombelId)||seen.has(x.siswaId))throw Error('Siswa/rombel tidak sah atau ganda');seen.add(x.siswaId);
   const existing=assigned.get(x.siswaId)||[];
   if(existing.length>1||existing.some(r=>r.rombelId!==x.rombelId))throw Error('Siswa sudah punya rombel berbeda; tidak ditimpa');
   if(!existing.length){counts.set(x.rombelId,counts.get(x.rombelId)+1);baru.push({id:x.siswaId+'|'+d.tp,siswaId:x.siswaId,rombelId:x.rombelId,tp:d.tp,hapus:''});}
   kelas.push({siswaId:x.siswaId,nama:rombel.get(x.rombelId).nama});
 }
 if([...counts.values()].some(n=>n>kap))throw Error('Kapasitas salah satu rombel terlampaui');
 const posisi=new Map(d.anggota.map(x=>[x.siswaId,x.rombelId]));A.forEach(x=>posisi.set(x.siswaId,x.rombelId));
 const pairs=p.pisah||[];if(!Array.isArray(pairs)||pairs.length>2000)throw Error('Daftar pemisahan tidak valid');
 for(const pair of pairs){if(!Array.isArray(pair)||pair.length!==2||pair[0]===pair[1]||!siswa.has(pair[0])||!siswa.has(pair[1]))throw Error('Pasangan pemisahan tidak valid');if(posisi.has(pair[0])&&posisi.get(pair[0])===posisi.get(pair[1]))throw Error('Kriteria pemisahan belum terpenuhi');}
 const kunci=p.kunci||[];if(!Array.isArray(kunci)||kunci.length>2000)throw Error('Kunci penempatan tidak valid');
 for(const x of kunci){if(!x||!seen.has(x.siswaId)||!tujuan.has(x.rombelId)||posisi.get(x.siswaId)!==x.rombelId)throw Error('Penempatan yang dikunci belum terpenuhi');}
 return {d,baru,kelas};
}
function ksBagiTerap_(p,s){
 const v=ksBagiValidasi_(p);
 if(v.baru.length)upsert_('anggota',v.baru,s.nama);
 if(v.d.tp===v.d.aktif){const M=new Map(v.kelas.map(x=>[x.siswaId,x.nama])),rows=baca_('siswa').filter(x=>M.has(x.id)&&x.kelas!==M.get(x.id)).map(x=>({...x,kelas:M.get(x.id)}));if(rows.length)upsert_('siswa',rows,s.nama);}
 return {jumlah:v.kelas.length,baru:v.baru.length,tp:v.d.tp};
}


/* Administrasi MPLS dan pembinaan non-rahasia. Tidak memuat isi konseling BK. */
const KS_MPLS_ST_=['Direncanakan','Berjalan','Selesai'];
function ksMplsValidasi_(p){
 const tp=lwTindakPeriode_().tp,id=teks_(p.id,80),jenis=teks_(p.jenis,20),judul=teks_(p.judul,180),pj=teks_(p.pj,150),lokasi=teks_(p.lokasi,150),tanggal=String(p.tanggal||''),jam=teks_(p.jam,30),status=teks_(p.status,30),hasil=teks_(p.hasil,3000);
 const L=baca_('ksMpls'),old=L.find(r=>r.id===id);if(!tp||!/^mpl[a-z0-9]+$/i.test(id)||!['Kelompok','Kegiatan'].includes(jenis)||!judul||!pj||!KS_MPLS_ST_.includes(status))throw Error('Isian MPLS belum lengkap');
 if(old&&(old.tp!==tp||old.jenis!==jenis||old.hapus==='1'||String(old.versi)!==String(p.versi)))throw Error('Data MPLS berubah atau bukan periode aktif');
 if(!old&&status!=='Direncanakan')throw Error('Mulai dari rencana');
 if(status==='Selesai'&&!hasil)throw Error('Isi evaluasi / hasil');
 if(jenis==='Kegiatan'&&(!tanggalSah_(tanggal)||!jam||!lokasi))throw Error('Tanggal, jam dan lokasi kegiatan wajib diisi');
 const ids=jenis==='Kelompok'?p.anggota:[];if(!Array.isArray(ids)||ids.length>200||new Set(ids).size!==ids.length)throw Error('Anggota kelompok tidak valid');
 if(jenis==='Kelompok'){
  const S=baca_('siswa').filter(s=>s.hapus!=='1'&&(s.status||'Aktif')==='Aktif'&&/^7(?:\D|$)|^VII(?:\D|$)/i.test(String(s.kelas||'').trim()));
  if(ids.some(id=>!S.some(s=>s.id===id)))throw Error('Kelompok MPLS hanya untuk siswa aktif kelas VII');
  const occupied=new Set();L.filter(r=>r.id!==id&&r.tp===tp&&r.jenis==='Kelompok'&&r.hapus!=='1').forEach(r=>{try{JSON.parse(r.anggota||'[]').forEach(id=>occupied.add(id));}catch(e){}});
  if(ids.some(id=>occupied.has(id)))throw Error('Siswa sudah masuk kelompok MPLS lain');
 }
 return {id,tp,jenis,judul,tanggal:jenis==='Kegiatan'?tanggal:'',jam:jenis==='Kegiatan'?jam:'',lokasi,pj,anggota:JSON.stringify(ids),status,hasil,versi:String(old?Number(old.versi)+1:1),hapus:''};
}
const KS_BINA_KAT_=['Kehadiran','Kedisiplinan','Belajar','Komunikasi orang tua','Pendampingan umum','Rujukan BK','Lainnya'];
const KS_BINA_ST_=['Direncanakan','Dalam proses','Selesai'];
function ksBinaAkses_(r,s,tulis){
 const roles=s.peran||[];
 if(roles.some(x=>['Admin Sistem','Kesiswaan','Kurikulum'].includes(x)))return true;
 if(!tulis&&roles.includes('Kepala Sekolah'))return true;
 if(!tulis&&roles.includes('BK'))return true;
 if(!roles.includes('Wali Kelas'))return false;
 return baca_('rombel').some(x=>x.tp===r.tp&&x.nama===r.kelas&&x.waliId===s.id&&x.hapus!=='1')&&(!tulis||!r.oleh||r.oleh===s.id);
}
function ksBinaValidasi_(p,s){
 const tp=lwTindakPeriode_().tp,id=teks_(p.id,80),siswa=baca_('siswa').find(x=>x.id===p.siswaId&&x.hapus!=='1'&&(x.status||'Aktif')==='Aktif'),old=baca_('ksBina').find(x=>x.id===id);
 if(!siswa||!tp||!/^kbn[a-z0-9]+$/i.test(id))throw Error('Siswa atau ID tidak valid');
 const kelas=old?old.kelas:siswa.kelas;if(!kelas||!ksBinaAkses_({tp,kelas,oleh:old?.oleh},s,true))throw Error('Bukan lingkup pembinaan Anda');
 if(old&&(old.tp!==tp||old.siswaId!==siswa.id||old.hapus==='1'||String(old.versi)!==String(p.versi)))throw Error('Data pembinaan berubah atau tidak aktif');
 const kategori=teks_(p.kategori,40),tanggal=String(p.tanggal||''),target=String(p.target||''),tindakan=teks_(p.tindakan,1500),pj=teks_(p.pj,150),status=teks_(p.status,30),hasil=teks_(p.hasil,1500);
 if(!KS_BINA_KAT_.includes(kategori)||!KS_BINA_ST_.includes(status)||!tanggalSah_(tanggal)||tanggal>waktu_().slice(0,10)||!tindakan||!pj||target&&(!tanggalSah_(target)||target<tanggal))throw Error('Isian pembinaan tidak lengkap atau tidak valid');
 if(!old&&status!=='Direncanakan')throw Error('Mulai dari rencana pembinaan');if(status==='Selesai'&&!hasil)throw Error('Isi hasil pembinaan');
 return {id,tp,siswaId:siswa.id,kelas,kategori,tanggal,tindakan,target,pj,status,hasil,oleh:old?.oleh||s.id,versi:String(old?Number(old.versi)+1:1),hapus:''};
}


/* BK: berkas privat tidak berada di getAll, tidak masuk cache klien umum.
   Disposisi administratif dibuat manual; bukan salinan isi konseling. */
const BKC_STATUS_=['Terbuka','Dalam penanganan','Pemantauan','Selesai'];
const BKC_PERAN_=['Siswa terkait','Pelapor','Saksi','Siswa terdampak','Siswa diduga terlibat'];
const BKC_TAHAP_=['Klarifikasi','Konseling','Mediasi','Pertemuan orang tua','Home visit','Konferensi kasus','Rujukan','Pemantauan','Penyelesaian'];
const BKD_JENIS_=['Laporan tindak lanjut','Surat peringatan (SP)','SP 1','SP 2','SP 3','Keputusan Kepala Sekolah','Pernyataan orang tua – permohonan mutasi','Pernyataan orang tua – pengunduran diri sukarela','Berita acara penyelesaian'];
function bkNomorWajib_(jenis){return ['Surat peringatan (SP)','SP 1','SP 2','SP 3','Keputusan Kepala Sekolah'].includes(jenis);}
const BKD_TUJUAN_=['TU','Kesiswaan','Kurikulum','Kepala Sekolah'];
function bkPemilik_(r,s){return !!r&&s.peran.includes('BK')&&r.konselor===s.id;}
function bkKasusMilik_(id,s){const x=baca_('bkKasus').find(r=>r.id===id&&r.hapus!=='1');if(!bkPemilik_(x,s))throw Error('Berkas kasus tidak tersedia atau bukan milik konselor');return x;}
function bkBuktiAman_(r){const o={...r};delete o.fileId;return o;}
function bkBerkasData_(s){
 if(!s.peran.includes('BK'))throw Error('Hanya guru BK');
 const kasus=baca_('bkKasus').filter(r=>r.hapus!=='1'&&bkPemilik_(r,s)),ids=new Set(kasus.map(r=>r.id));
 return {kasus,tahap:baca_('bkTahap').filter(r=>r.hapus!=='1'&&ids.has(r.kasusId)),bukti:baca_('bkBukti').filter(r=>r.hapus!=='1'&&ids.has(r.kasusId)&&bkPemilik_(r,s)).map(bkBuktiAman_),program:baca_('bkProgram').filter(r=>r.hapus!=='1'&&bkPemilik_(r,s))};
}
function bkTanggal_(v,future=false){const t=String(v||'');if(!tanggalSah_(t)||!future&&t>waktu_().slice(0,10))throw Error('Tanggal tidak valid');return t;}
function bkId_(v,prefix){const id=teks_(v,80);if(!new RegExp('^'+prefix+'[a-z0-9]+$','i').test(id))throw Error('ID tidak valid');return id;}
function bkVersi_(p,old){if(old&&String(old.versi)!==String(p.versi)||!old&&p.versi)throw Error('Data berubah. Muat ulang sebelum menyimpan.');return String(old?Number(old.versi)+1:1);}
function bkKasusValidasi_(p,s){
 if(!s.peran.includes('BK'))throw Error('Hanya guru BK');
 const id=bkId_(p.id,'bkc'),old=baca_('bkKasus').find(r=>r.id===id),tp=old?old.tp:lwTindakPeriode_().tp,versi=bkVersi_(p,old);
 if(old&&(!bkPemilik_(old,s)||old.hapus==='1'))throw Error('Berkas bukan milik konselor');
 const judul=teks_(p.judul,200),kategori=teks_(p.kategori,80),kronologi=teks_(p.kronologi,10000),hasil=teks_(p.hasil,6000),status=String(p.status||''),tanggal=bkTanggal_(p.tanggal);
 if(!tp||!judul||!kategori||!kronologi||!BKC_STATUS_.includes(status)||!Array.isArray(p.siswa)||!p.siswa.length||p.siswa.length>100)throw Error('Isi identitas, kronologi dan siswa terlibat');
 const S=baca_('siswa'),seen=new Set(),previous=old?JSON.parse(old.siswa||'[]'):[];
 const siswa=p.siswa.map(x=>{const a=S.find(y=>y.id===x.id&&y.hapus!=='1'),prior=previous.find(y=>y.id===x.id);if((!a&&!prior)||seen.has(x.id)||!BKC_PERAN_.includes(x.peran))throw Error('Siswa atau peran tidak sah/ganda');seen.add(x.id);return {id:x.id,nama:prior?.nama||a.nama,kelas:prior?.kelas||a.kelas,peran:x.peran};});
 if(old&&tanggal!==old.tanggal&&baca_('bkTahap').some(r=>r.kasusId===id&&r.hapus!=='1'&&r.tanggal<tanggal))throw Error('Tanggal kasus tidak boleh melewati catatan penanganan');
 if(old&&baca_('bkTerusan').some(r=>r.kasusId===id&&r.hapus!=='1'&&!seen.has(r.siswaId)))throw Error('Siswa sudah memiliki dokumen administratif; identitas tidak boleh dihapus dari berkas');
 if(!old&&status!=='Terbuka')throw Error('Kasus baru dimulai dari Terbuka');
 if(status==='Selesai'&&(!hasil||!baca_('bkTahap').some(r=>r.kasusId===id&&r.jenis==='Penyelesaian'&&r.hapus!=='1')))throw Error('Catat tahapan penyelesaian dan hasil akhir sebelum menutup kasus');
 return {id,tp,tanggal,kategori,judul,siswa:JSON.stringify(siswa),kronologi,status,hasil,konselor:s.id,versi,hapus:''};
}
function bkTahapValidasi_(p,s){
 const c=bkKasusMilik_(p.kasusId,s),id=bkId_(p.id,'bkt'),tanggal=bkTanggal_(p.tanggal),jenis=String(p.jenis||''),uraian=teks_(p.uraian,6000),hasil=teks_(p.hasil,4000),target=String(p.target||'');
 if(baca_('bkTahap').some(r=>r.id===id)||tanggal<c.tanggal||!BKC_TAHAP_.includes(jenis)||!uraian||!hasil||target&&(!tanggalSah_(target)||target<tanggal))throw Error('Tahapan tidak valid atau sudah tercatat');
 return {id,kasusId:c.id,tanggal,jenis,uraian,hasil,target,konselor:s.id,hapus:''};
}
function bkPrivatDrive_(obj){
 const owner=obj.getOwner(),email=owner&&owner.getEmail();
 if(!email||obj.getSharingAccess()!==drive_().Access.PRIVATE||obj.getEditors().concat(obj.getViewers()).some(u=>u.getEmail()!==email))throw Error('Folder/berkas BK tidak privat. Periksa setelan berbagi.');
}
function bkFolderPrivat_(buat=true){
 const props=PropertiesService.getScriptProperties(),id=props.getProperty('bkFolderPrivat');let f;
 if(!id&&!buat)throw Error('Folder privat BK belum dikonfigurasi.');
 if(id){f=drive_().getFolderById(id);}else{f=drive_().createFolder('LIMATA – BK Rahasia (akses pemilik)');bkPrivatDrive_(f);props.setProperty('bkFolderPrivat',f.getId());}
 bkPrivatDrive_(f);return f;
}
function bkBuktiUnggah_(p,s){
 const c=bkKasusMilik_(p.kasusId,s),id=bkId_(p.id,'bkb'),judul=teks_(p.judul,180),mime=String(p.mime||''),nama=teks_(p.nama,150).replace(/[\/:*?"<>|]/g,'_'),data=String(p.data||'');
 if(!judul||!nama||!MIME_DOK.includes(mime)||!data||data.length>5500000)throw Error('Bukti harus berupa PDF/gambar/dokumen maksimal 4 MB');
 return withLock_(()=>{const old=baca_('bkBukti').find(r=>r.id===id);if(old){if(old.kasusId!==c.id||!bkPemilik_(old,s))throw Error('ID bukti sudah digunakan');return old;}
 const bytes=Utilities.base64Decode(data);if(bytes.length>4*1024*1024)throw Error('Bukti melebihi 4 MB');
 const folder=bkFolderPrivat_(),file=folder.createFile(Utilities.newBlob(bytes,mime,id+'-'+nama));bkPrivatDrive_(file);
 const row={id,kasusId:c.id,tanggal:waktu_().slice(0,10),judul,nama,mime,fileId:file.getId(),konselor:s.id,hapus:''};upsert_('bkBukti',[row],s.nama);return row;});
}
function bkTerusanAkses_(s){return s.peran.some(r=>['BK','Kesiswaan','Kurikulum','Kepala Sekolah'].includes(r))||s.peran.includes('TU')&&subTU_(s).includes('kesiswaan');}
function bkTerusanTujuan_(r,s){return r.tujuan==='TU'?s.peran.includes('TU')&&subTU_(s).includes('kesiswaan'):s.peran.includes(r.tujuan);}
function bkTerusanAman_(r,s){const o={...r};if(!bkPemilik_(r,s)){delete o.kasusId;delete o.konselor;delete o.buktiPersetujuan;delete o.inputOleh;delete o.ubahOleh;if(!s.peran.includes('Kepala Sekolah')){try{const v=JSON.parse(o.review||'{}');o.review=JSON.stringify({keputusan:v.keputusan,tanggal:v.tanggal});}catch(e){o.review='';}}}return o;}
function bkTerusanBaca_(s){
 return baca_('bkTerusan').filter(r=>r.hapus!=='1'&&(bkPemilik_(r,s)||(s.peran.includes('Kepala Sekolah')&&r.status!=='Draf')||(['Diteruskan','Diterima','Ditindaklanjuti'].includes(r.status)&&bkTerusanTujuan_(r,s)))).map(r=>bkTerusanAman_(r,s));
}
function bkTerusanValidasi_(p,s){
 const id=bkId_(p.id,'bkd'),old=baca_('bkTerusan').find(r=>r.id===id),versi=bkVersi_(p,old),status=String(p.status||'');
 if(old&&old.hapus==='1')throw Error('Dokumen tidak aktif');
 if(old&&!bkPemilik_(old,s)){
   if(s.peran.includes('Kepala Sekolah')&&old.status==='Diajukan'&&['Disetujui','Revisi','Ditolak'].includes(status)){
     const catatan=teks_(p.review,2000);if(!catatan)throw Error('Catatan keputusan wajib diisi');
     if(status==='Disetujui'&&bkNomorWajib_(old.jenis)&&!old.nomor)throw Error('Nomor dokumen wajib sebelum persetujuan');
     return {...old,status,review:JSON.stringify({oleh:s.nama,tanggal:waktu_(),keputusan:status,catatan}),versi};
   }
   if(bkTerusanTujuan_(old,s)&&((old.status==='Diteruskan'&&status==='Diterima')||(old.status==='Diterima'&&status==='Ditindaklanjuti'))){
     const hasilTerima=teks_(p.hasilTerima,2000);if(!hasilTerima)throw Error('Isi konfirmasi atau hasil tindak lanjut');
     return {...old,status,hasilTerima:[old.hasilTerima,status+' · '+waktu_()+' · '+s.nama+'\n'+hasilTerima].filter(Boolean).join('\n\n').slice(-4500),versi};
   }
   throw Error('Tidak berwenang memproses dokumen');
 }
 if(old&&old.status==='Disetujui'&&status==='Diteruskan'){const ttdRef=teks_(p.ttdRef,300,'Referensi validasi');if((bkNomorWajib_(old.jenis)||old.jenis.startsWith('Pernyataan orang tua'))&&!ttdRef)throw Error('Catat referensi dokumen bertanda tangan sebelum meneruskan');return {...old,status,ttdRef,versi};}
 if(old&&!['Draf','Revisi'].includes(old.status))throw Error('Dokumen sudah diproses; tidak boleh ditimpa');
 if(!['Draf','Diajukan'].includes(status))throw Error('Status awal tidak sah');
 const c=bkKasusMilik_(old?old.kasusId:p.kasusId,s),sid=old?old.siswaId:p.siswaId,anak=JSON.parse(c.siswa||'[]').find(x=>x.id===sid);
 const jenis=String(p.jenis||''),tujuan=String(p.tujuan||''),tanggal=bkTanggal_(p.tanggal),nomor=teks_(p.nomor,120),ringkasan=teks_(p.ringkasan,3000),tindakan=teks_(p.tindakan,3000),buktiPersetujuan=teks_(p.buktiPersetujuan,500);
 if(!anak||!BKD_JENIS_.includes(jenis)||!BKD_TUJUAN_.includes(tujuan)||!ringkasan||!tindakan||tanggal<c.tanggal)throw Error('Isian dokumen administratif belum lengkap');
 if(status==='Diajukan'&&jenis.startsWith('Pernyataan orang tua')&&!buktiPersetujuan)throw Error('Pernyataan hanya diproses atas permohonan sukarela; isi referensi pernyataan orang tua yang telah ditandatangani');
 if(status==='Diajukan'&&bkNomorWajib_(jenis)&&!nomor)throw Error('Isi nomor dokumen resmi yang sudah dialokasikan TU');
 if(status==='Diajukan'&&/^(SP [123]|Surat peringatan \(SP\))$/.test(jenis)&&p.klarifikasiSah!==true)throw Error('Konfirmasi bahwa klarifikasi dan dasar tata tertib telah diperiksa');
 if(status==='Diajukan'&&/^(SP [123]|Surat peringatan \(SP\))$/.test(jenis)&&['Saksi','Pelapor','Siswa terdampak','Siswa diduga terlibat'].includes(anak.peran))throw Error('SP tidak dapat diajukan atas dasar peran saksi, pelapor, siswa terdampak atau dugaan. Periksa fakta terlebih dahulu.');
 return {id,kasusId:c.id,tp:c.tp,siswaId:sid,nama:anak.nama,kelas:anak.kelas,jenis,tujuan,tanggal,nomor,ringkasan,tindakan,buktiPersetujuan,status,konselor:s.id,review:old?.review||'',hasilTerima:'',ttdRef:'',versi,hapus:''};
}
function bkProgramValidasi_(p,s){
 if(!s.peran.includes('BK'))throw Error('Hanya guru BK');const id=bkId_(p.id,'bkp'),old=baca_('bkProgram').find(r=>r.id===id),versi=bkVersi_(p,old),tp=lwTindakPeriode_().tp;
 if(old&&(!bkPemilik_(old,s)||old.tp!==tp))throw Error('Program bukan milik Anda atau periode berbeda');
 const jenis=String(p.jenis||''),judul=teks_(p.judul,180),tanggal=bkTanggal_(p.tanggal,true),sasaran=teks_(p.sasaran,200),rencana=teks_(p.rencana,3000),hasil=teks_(p.hasil,3000),status=String(p.status||'');
 if(!tp||!['Program tahunan','Program semester','Jadwal layanan','Home visit','Pertemuan orang tua'].includes(jenis)||!judul||!sasaran||!rencana||!['Direncanakan','Berjalan','Selesai'].includes(status)||status==='Selesai'&&!hasil)throw Error('Program belum lengkap');
 return {id,tp,jenis,judul,tanggal,sasaran,rencana,hasil,status,konselor:s.id,versi,hapus:''};
}

function validasiLapWali_(rows, siapa) {
  const punya = function (r) { return siapa.peran.indexOf(r) >= 0; }, penuh = punya('Kurikulum') || punya('Kepala Sekolah') || punya('Admin Sistem'), lamaMap = {};
  baca_('lapWali').forEach(function (r) { lamaMap[r.id] = r; });
  const tp = (baca_('config').filter(function (c) { return c.id === 'tp'; })[0] || {}).value || '';
  const rombel = baca_('rombel').filter(function (r) { return r.tp === tp && r.waliId === siapa.id; }).map(function (r) { return r.nama; });
  return rows.map(function (o) {
    o = bersih_(o); o.kelas = teks_(o.kelas, 20, 'Kelas'); o.data = jsonTeks_(o.data, 40000); o.catatan = teks_(o.catatan, 5000, 'Catatan rapat');
    if (!penuh) { const lama = lamaMap[o.id];
      if (o.hapus === '1' || (lama && lama.hapus === '1')) throw new Error('Hapus/pulihkan laporan hanya oleh pengelola rapat');
      if (rombel.indexOf(o.kelas) < 0 || (lama && rombel.indexOf(lama.kelas) < 0)) throw new Error('Wali kelas hanya mengisi laporan kelasnya sendiri');
      o.catatan = lama ? lama.catatan : ''; }
    return o;
  });
}

/* ===== Smart Workflow ===== */
const ALUR_DEF = {
  'Pengadaan / perbaikan barang': [{ peran: 'Sarpras', aksi: 'Verifikasi kebutuhan' }, { peran: 'Bendahara', aksi: 'Verifikasi anggaran' }, { peran: 'Kepala Sekolah', aksi: 'Persetujuan' }],
  'Izin kegiatan siswa': [{ peran: 'Kesiswaan', aksi: 'Verifikasi' }, { peran: 'Kepala Sekolah', aksi: 'Persetujuan' }],
  'Permohonan surat': [{ peran: 'TU', aksi: 'Verifikasi & penyiapan' }, { peran: 'Kepala Sekolah', aksi: 'Persetujuan' }],
  'Usulan program / kegiatan': [{ peran: 'Kurikulum', aksi: 'Verifikasi' }, { peran: 'Kepala Sekolah', aksi: 'Persetujuan' }],
  'Perbaikan data': [{ peran: 'TU', aksi: 'Verifikasi & perbaikan' }]
};
function jenisAlur_() { const c = cfgJson_('alurJenis'); const o = {}; Object.keys(ALUR_DEF).forEach(function (k) { o[k] = ALUR_DEF[k]; }); Object.keys(c || {}).forEach(function (k) { if (Array.isArray(c[k]) && c[k].length) o[k] = c[k].filter(function (l) { return l && PERAN.indexOf(l.peran) >= 0; }); else if (c[k] === null) delete o[k]; }); return o; }
function langkahAlur_(x) { try { const L = JSON.parse(x.langkah || '[]'); return Array.isArray(L) ? L : []; } catch (e) { return []; } }
const ST_ALUR = ['Diajukan', 'Revisi', 'Disetujui', 'Ditolak', 'Arsip'];
/** Transisi dihitung server dari status lama → status diminta; tahap & riwayat diisi server. */
function validasiAlur_(rows, siapa) {
  const punya = function (r) { return siapa.peran.indexOf(r) >= 0; }, lamaMap = {}, J = jenisAlur_(); baca_('alur').forEach(function (r) { lamaMap[r.id] = r; });
  return rows.map(function (o) {
    o = bersih_(o); const lama = lamaMap[o.id];
    if(spAlurId_(o.id))return spValidasiAlur_(o,lama,siapa);
    const catatan = teks_(o.catatan, 1000, 'Catatan');
    let riw = []; try { riw = JSON.parse(lama && lama.riwayat || '[]'); } catch (e) { }
    const log = function (aksi) { riw.push({ w: waktu_(), o: siapa.nama, a: aksi, c: catatan }); };
    if (!lama) {
      if (!J[o.jenis]) throw new Error('Jenis pengajuan tidak dikenal');
      if (o.hapus === '1') throw new Error('Tidak valid');
      const r = { id: o.id, jenis: o.jenis, judul: teks_(o.judul, 200, 'Judul'), isi: teks_(o.isi, 5000, 'Uraian'), pengaju: siapa.id, pengajuNama: siapa.nama, tahap: '0', status: 'Diajukan', langkah: JSON.stringify(J[o.jenis]), catatan: '', refDok: teks_(o.refDok, 200), tanggal: waktu_().slice(0, 10), hapus: '' };
      if (!r.judul) throw new Error('Judul wajib diisi'); riw = []; log('Diajukan'); r.riwayat = JSON.stringify(riw); return r;
    }
    const L = langkahAlur_(lama), th = +lama.tahap || 0, r = Object.assign({}, lama), milik = lama.pengaju === siapa.id, ks = punya('Kepala Sekolah');
    if (o.hapus === '1') { if (!(milik && ['Diajukan', 'Revisi'].indexOf(lama.status) >= 0 && th === 0) && !punya('Admin Sistem')) throw new Error('Pengajuan yang sudah diproses tidak bisa dihapus; arsipkan saja'); r.hapus = '1'; log('Dihapus'); r.riwayat = JSON.stringify(riw); return r; }
    const ke = o.status;
    if (ke === lama.status && o.tahap === lama.tahap) {
      /* ubah isi: hanya pengaju saat Revisi / belum diproses */
      if (!milik || !(lama.status === 'Revisi' || (lama.status === 'Diajukan' && th === 0))) throw new Error('Isi pengajuan hanya bisa diubah pengaju saat revisi');
      r.judul = teks_(o.judul, 200, 'Judul'); r.isi = teks_(o.isi, 5000, 'Uraian'); r.refDok = teks_(o.refDok, 200); log('Diubah'); r.riwayat = JSON.stringify(riw); return r;
    }
    if (ke === 'Diajukan' && lama.status === 'Revisi') { if (!milik) throw new Error('Hanya pengaju yang mengajukan ulang'); r.judul = teks_(o.judul, 200); r.isi = teks_(o.isi, 5000); r.tahap = '0'; r.status = 'Diajukan'; r.catatan = catatan; log('Diajukan ulang'); r.riwayat = JSON.stringify(riw); return r; }
    if (ke === 'Arsip') { if (['Disetujui', 'Ditolak'].indexOf(lama.status) < 0) throw new Error('Hanya pengajuan yang selesai yang bisa diarsipkan'); if (!(milik || ks || punya('Admin Sistem'))) throw new Error('Tidak berhak mengarsipkan'); r.status = 'Arsip'; log('Diarsipkan'); r.riwayat = JSON.stringify(riw); return r; }
    if (lama.status === 'Disetujui' && ke === 'Revisi') { const akhir = L[L.length - 1]; if (!(ks || (akhir && punya(akhir.peran)))) throw new Error('Koreksi hanya oleh pemberi persetujuan'); if (!catatan) throw new Error('Koreksi wajib disertai alasan'); r.status = 'Revisi'; r.tahap = '0'; r.catatan = catatan; log('Koreksi: dibuka kembali'); r.riwayat = JSON.stringify(riw); return r; }
    if (lama.status !== 'Diajukan') throw new Error('Pengajuan tidak dalam tahap proses');
    const step = L[th]; if (!step) throw new Error('Tahap tidak valid');
    if (!punya(step.peran) && !(ks && step.peran !== 'Kepala Sekolah' && o.lewati === '1')) throw new Error('Tahap ini menunggu ' + step.peran);
    if (ke === 'Revisi' || ke === 'Ditolak') { if (!catatan) throw new Error('Alasan wajib diisi'); r.status = ke; r.catatan = catatan; log((ke === 'Revisi' ? 'Minta revisi' : 'Ditolak') + ' (' + step.aksi + ')'); r.riwayat = JSON.stringify(riw); return r; }
    if (ke === 'Disetujui' || o.tahap === String(th + 1)) { log(step.aksi + ': disetujui'); r.catatan = catatan; if (th + 1 >= L.length) { r.status = 'Disetujui'; r.tahap = String(L.length); } else { r.status = 'Diajukan'; r.tahap = String(th + 1); } r.riwayat = JSON.stringify(riw); return r; }
    throw new Error('Perubahan status tidak valid');
  });
}

/* ===== Document Center =====
   Akses Google Drive sengaja dipanggil tidak langsung agar izin Drive tidak langsung diwajibkan pada seluruh aplikasi.
   Aktivasi sekali oleh pemilik skrip (lihat DEVELOPMENT_PROGRESS.md): sampai diaktifkan, hanya fitur dokumen yang menolak. */
function dokAktif_() { try { drive_().getRootFolder(); return true; } catch (e) { return false; } }
function drive_() { const d = globalThis['Drive' + 'App']; if (!d) throw new Error('Document Center belum diaktifkan'); return d; }
function dokCoba_(f) { try { return f(); } catch (e) { if (/permission|izin|authoriz|otoris|Drive|tidak memiliki/i.test(String(e && e.message))) throw new Error('Document Center belum diaktifkan: pemilik akun sekolah perlu memberi izin Google Drive satu kali (lihat panduan Admin).'); throw e; } }
const KAT_DOK = ['Kepegawaian', 'Kesiswaan', 'Kurikulum', 'Persuratan', 'Keuangan', 'Sarpras', 'Humas', 'Rapat & notulen', 'SK & peraturan', 'SOP & panduan', 'Lainnya'];
const MIME_DOK = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
/* akses: 'semua' | 'pribadi' | 'peran:TU,Kepala Sekolah' */
function aksesDok_(a) { a = String(a || 'pribadi'); if (a === 'semua' || a === 'pribadi') return a; if (/^peran:/.test(a)) { const L = a.slice(6).split(',').map(function (x) { return x.trim(); }).filter(function (x) { return PERAN.indexOf(x) >= 0; }); return L.length ? 'peran:' + L.join(',') : 'pribadi'; } return 'pribadi'; }
function bolehDok_(x, siapa) {
  const punya = function (r) { return siapa.peran.indexOf(r) >= 0; };
  if (x.pemilik === siapa.id || (x.modul === 'pegawai' && x.refId === siapa.id)) return true;
  if (x.kategori === 'Keuangan' && !(punya('Kepala Sekolah') || punya('Bendahara'))) return x.akses === 'semua';
  if (x.akses === 'semua') return true;
  if (/^peran:/.test(x.akses)) return x.akses.slice(6).split(',').some(punya) || punya('Kepala Sekolah');
  return false; /* pribadi: hanya pengunggah & pegawai ybs. (Admin tidak otomatis) */
}
function folderDok_(kategori) {
  const pr = PropertiesService.getScriptProperties(); let id = pr.getProperty('dokFolder'), root = null;
  try { root = id ? drive_().getFolderById(id) : null; } catch (e) { root = null; }
  if (!root) { root = drive_().createFolder('LIMATA – Document Center'); pr.setProperty('dokFolder', root.getId()); }
  const it = root.getFoldersByName(kategori); return it.hasNext() ? it.next() : root.createFolder(kategori);
}
function unggahDok_(p, siapa) {
  const mime = String(p.mime || ''); if (MIME_DOK.indexOf(mime) < 0) throw new Error('Jenis berkas belum didukung (PDF, JPG, PNG, WEBP, DOCX, XLSX)');
  const b64 = String(p.data || ''); if (!b64 || b64.length > 11500000) throw new Error('Ukuran berkas maksimal 8 MB');
  const kategori = KAT_DOK.indexOf(p.kategori) >= 0 ? p.kategori : 'Lainnya', judul = teks_(p.judul, 200, 'Judul'); if (!judul) throw new Error('Judul dokumen wajib diisi');
  const nama = teks_(p.nama, 150, 'Nama berkas').replace(/[\/:*?"<>|]/g, '_') || 'dokumen';
  const bytes = Utilities.base64Decode(b64), blob = Utilities.newBlob(bytes, mime, nama);
  const ada = p.induk ? baca_('dokumen').filter(function (r) { return (r.induk || r.id) === p.induk && r.hapus !== '1'; }) : [];
  if (p.induk && !ada.length) throw new Error('Dokumen induk tidak ditemukan');
  if (ada.length && !ada.some(function (r) { return bolehDok_(r, siapa); })) throw new Error('Tidak berhak menambah versi dokumen ini');
  const file = folderDok_(kategori).createFile(blob);
  const id = 'dok' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const row = { id: id, induk: p.induk || id, versi: String(ada.reduce(function (m, r) { return Math.max(m, +r.versi || 1); }, 0) + 1), judul: judul, kategori: kategori, klasifikasi: teks_(p.klasifikasi, 60), modul: teks_(p.modul, 40), refId: teks_(p.refId, 120), akses: aksesDok_(p.akses), pemilik: siapa.id, fileId: file.getId(), nama: nama, mime: mime, ukuran: String(bytes.length), tanggal: Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'), ket: teks_(p.ket, 1000), hapus: '' };
  withLock_(function () { upsert_('dokumen', [row], siapa.nama); });
  return row;
}

/** Penomoran surat terpusat: dihitung & dicatat di server di bawah kunci, mencegah nomor ganda saat diakses bersamaan. */
function nomorSurat_(p, siapa) {
  const sub = subTU_(siapa);
  if (!(siapa.peran.indexOf('Admin Sistem') >= 0 || sub.indexOf('persuratan') >= 0)) throw new Error('Penomoran surat oleh TU');
  const tgl = /^\d{4}-\d{2}-\d{2}$/.test(p.tanggal || '') ? p.tanggal : Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'), th = tgl.slice(0, 4);
  const pihak = teks_(p.pihak, 150, 'Tujuan'), perihal = teks_(p.perihal, 500, 'Perihal'), kode = teks_(p.kode, 40, 'Kode').split('–')[0].trim();
  if (!pihak || !perihal || !kode) throw new Error('Tujuan, perihal, dan kode klasifikasi wajib diisi');
  const kategori = ['pegawai', 'siswa', 'umum', 'humas'].indexOf(p.kategori) >= 0 ? p.kategori : 'umum';
  const fmt = (cfgJson_('nomorSurat').format) || '{kode}/{urut}/SMPN5/{tahun}', ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  return withLock_(function () {
    const keluar = baca_('suratTU').filter(function (x) { return x.arah === 'Keluar' && x.hapus !== '1' && String(x.tanggal).slice(0, 4) === th; });
    const urut = keluar.reduce(function (m, x) { const a = String(x.nomor).match(/\/(\d{1,4})\//); return a ? Math.max(m, +a[1]) : m; }, 0) + 1;
    const nomor = fmt.replace('{kode}', kode).replace('{urut}', ('00' + urut).slice(-3)).replace('{tahun}', th).replace('{bulan}', ROM[+tgl.slice(5, 7) - 1]);
    const id = 'sur' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const row = { id: id, arah: 'Keluar', tanggal: tgl, nomor: nomor, pihak: pihak, perihal: perihal, status: 'Selesai' };
    upsert_('suratTU', [row], siapa.nama);
    upsert_('suratMeta', [{ id: id, kategori: kategori, klasifikasi: kode, modul: teks_(p.modul, 40), refId: teks_(p.refId, 120), templateId: teks_(p.templateId, 80), hapus: '' }], siapa.nama);
    return row;
  });
}

/* ===== Penyimpanan Sheet ===== */
function bersih_(o) { const r = {}; Object.keys(o || {}).forEach(function (k) { if (JEJAK.indexOf(k) < 0) r[k] = o[k]; }); return r; }
function catat_(oleh, aksi, ket) {
  try { withLock_(function () { upsertRaw_('log', [{ id: 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), waktu: waktu_(), oleh: oleh, aksi: aksi, ket: String(ket || '').slice(0, 500) }]); }); } catch (e) { }
}
function sheet_(t) {
  const ss = ss_(), head = kolom_(t);
  let sh = ss.getSheetByName(t);
  if (!sh) sh = ss.insertSheet(t);
  const now = sh.getLastColumn() ? sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), head.length)).getDisplayValues()[0] : [];
  if (head.join('|') !== now.slice(0, head.length).join('|')) {
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange(1, 1, sh.getMaxRows(), head.length).setNumberFormat('@');
  }
  return sh;
}
/* ===== Optimalisasi kuota gratis: memo per permintaan + CacheService lintas permintaan =====
   Cache menyimpan baris mentah (sebelum disaring per peran) di server saja; penyaringan hak akses tetap di ambil_.
   Setiap penulisan membersihkan cache tabelnya. TTL pendek agar suntingan langsung di Sheet tetap terbaca. */
var MEMO_ = {};
const CACHE_TTL = 600, CACHE_POTONG = 90000, CACHE_V = 'tb3:';
function cache_() { try { return CacheService.getScriptCache(); } catch (e) { return null; } }
function hapusCache_(t) { delete MEMO_[t]; const c = cache_(); if (!c) return; try { c.put('vr:' + t, String(Date.now()) + Math.random(), 21600); c.remove(CACHE_V + t); } catch (e) { } }
function bacaSheet_(t) {
  const sh = sheet_(t), last = sh.getLastRow();
  if (last < 2) return [];
  const head = kolom_(t), vals = sh.getRange(2, 1, last - 1, head.length).getDisplayValues();
  return vals.filter(function (r) { return r[0]; }).map(function (r) { const o = {}; head.forEach(function (h, i) { o[h] = r[i]; }); return o; });
}
/** Muat banyak tabel dari cache dalam 2 panggilan (meta lalu potongan). Yang tidak ada di cache dibaca dari Sheet & disimpan. */
function prefetch_(tabel) {
  const c = cache_(), perlu = tabel.filter(function (t) { return !MEMO_[t] && (TABLES[t] || t === 'users'); }); if (!perlu.length) return;
  let meta = {}; if (c) { try { meta = c.getAll(perlu.map(function (t) { return CACHE_V + t; })); } catch (e) { meta = {}; } }
  const kunci = []; perlu.forEach(function (t) { const m = meta[CACHE_V + t]; if (m) for (let i = 0; i < +m; i++) kunci.push(CACHE_V + t + ':' + i); });
  let pot = {}; if (c && kunci.length) { try { pot = c.getAll(kunci); } catch (e) { pot = {}; } }
  perlu.forEach(function (t) { const m = +meta[CACHE_V + t] || 0; if (!m) return; let s = ''; for (let i = 0; i < m; i++) { const p = pot[CACHE_V + t + ':' + i]; if (p == null) return; s += p; } try { MEMO_[t] = JSON.parse(s); } catch (e) { } });
}
function simpanCache_(t, rows) {
  const c = cache_(); if (!c) return; const s = JSON.stringify(rows); if (s.length > 4000000) return;
  const o = {}; let n = 0; for (let i = 0; i < s.length; i += CACHE_POTONG) o[CACHE_V + t + ':' + (n++)] = s.slice(i, i + CACHE_POTONG);
  try { c.putAll(o, CACHE_TTL); c.put(CACHE_V + t, String(n), CACHE_TTL); } catch (e) { }
}
function baca_(t) {
  if (!MEMO_[t]) { prefetch_([t]); if (!MEMO_[t]) { const c = cache_(); let v0 = null; try { v0 = c ? c.get('vr:' + t) : null; } catch (e) { }
    MEMO_[t] = bacaSheet_(t); let v1 = null; try { v1 = c ? c.get('vr:' + t) : null; } catch (e) { }
    if (v0 === v1) { simpanCache_(t, MEMO_[t]); try { if (c && c.get('vr:' + t) !== v0) c.remove(CACHE_V + t); } catch (e) { } } } }
  return MEMO_[t].map(function (o) { return Object.assign({}, o); });
}
function keBaris_(t, o) { return kolom_(t).map(function (h) { const v = o[h]; if (v === undefined || v === null) return ''; const s = typeof v === 'object' ? JSON.stringify(v) : String(v); return /^[=+@]/.test(s) || /^-[^\d]/.test(s) ? "'" + s : s; }); }
/* kode hadir rapat: 4 angka, berganti tiap menit; rahasia per rapat hanya ada di server */
function kodeRapat_(id, geser) {
  const pr = PropertiesService.getScriptProperties(), key = 'rapat_' + id;
  let rh = pr.getProperty(key); if (!rh) { rh = Utilities.getUuid(); pr.setProperty(key, rh); }
  const m = Math.floor(Date.now() / 60000) + (geser || 0);
  const b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, rh + '|' + m);
  const n = (((b[0] & 255) << 16) | ((b[1] & 255) << 8) | (b[2] & 255)) % 10000;
  return ('000' + n).slice(-4);
}
function pesertaRapat_(r, siapa) {
  if (siapa.utama) return false;
  const p = r.peserta || 'semua', u = baca_('users').filter(function (x) { return x.id === siapa.id; })[0] || {};
  if (p === 'semua') return true;
  if (p === 'guru') return (u.jenis || 'Guru') === 'Guru';
  if (p === 'tendik') return u.jenis === 'Tendik';
  try { return JSON.parse(p).indexOf(siapa.id) >= 0; } catch (e) { return false; }
}
function waktu_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm'); }
/* Tulis dulu sampai benar-benar tersimpan, baru cache dibersihkan lagi: pembaca yang datang di tengah penulisan tidak meninggalkan data lama. */
function tuntas_(t) { if (SpreadsheetApp.flush) SpreadsheetApp.flush(); hapusCache_(t); }
function upsertRaw_(t, rows) { hapusCache_(t); const sh = sheet_(t); sh.getRange(sh.getLastRow() + 1, 1, rows.length, kolom_(t).length).setValues(rows.map(function (o) { return keBaris_(t, o); })); tuntas_(t); }
function upsert_(t, rows, oleh) {
  hapusCache_(t);
  const sh = sheet_(t), head = kolom_(t), last = sh.getLastRow();
  const lama = last >= 2 ? sh.getRange(2, 1, last - 1, head.length).getDisplayValues() : [];
  const idx = {}; lama.forEach(function (r, i) { if (r[0]) idx[r[0]] = { baris: i + 2, data: r }; });
  const iIn = head.indexOf('inputOleh'), now = waktu_(), baru = [];
  rows.forEach(function (o) {
    if (!o || !o.id) return;
    o = Object.assign({}, o);
    const ada = idx[o.id];
    if (iIn >= 0) {
      if (ada && ada.baris > 0) { o.inputOleh = ada.data[iIn] || oleh; o.inputPada = ada.data[iIn + 1] || now; o.ubahOleh = oleh; o.ubahPada = now; }
      else { o.inputOleh = oleh; o.inputPada = now; o.ubahOleh = ''; o.ubahPada = ''; }
    }
    if (ada && ada.baris > 0) sh.getRange(ada.baris, 1, 1, head.length).setValues([keBaris_(t, o)]);
    else if (ada) baru[ada.i] = keBaris_(t, o);
    else { idx[o.id] = { baris: -1, i: baru.length }; baru.push(keBaris_(t, o)); }
  });
  if (baru.length) sh.getRange(sh.getLastRow() + 1, 1, baru.length, head.length).setValues(baru);
  tuntas_(t);
  return rows.length;
}
/* Boleh dipanggil bersarang: hanya lapisan terluar yang mengambil & melepas kunci. Data dibaca ulang setelah kunci didapat. */
var KUNCI_ = 0;
function withLock_(fn) {
  if (KUNCI_ > 0) return fn();
  const lock = LockService.getScriptLock(); lock.waitLock(25000); KUNCI_ = 1; MEMO_ = {};
  try { return fn(); } finally { KUNCI_ = 0; lock.releaseLock(); }
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ===== Arsip data lama: baris bertanggal sebelum batas dipindah ke lembar <tabel>_arsip ===== */
const ARSIP = { konfirmasiJP:'tanggal', presensi: 'tanggal', absenGuru: 'tanggal', pengganti: 'tanggal', jurnal: 'tanggal', presMapel: 'tanggal', tatib: 'tanggal', kunjungan: 'tanggal', jurnalLab: 'tanggal', presEks: 'tanggal', log: 'waktu' };
function arsipkan_(batas, oleh) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(batas)) throw new Error('Tanggal batas tidak valid');
  const hasil = {};
  Object.keys(ARSIP).forEach(function (t) {
    const sh = sheet_(t), head = kolom_(t), last = sh.getLastRow(); if (last < 2) return;
    const k = head.indexOf(ARSIP[t]), v = sh.getRange(2, 1, last - 1, head.length).getDisplayValues();
    const lama = v.filter(function (r) { return r[0] && String(r[k]).slice(0, 10) < batas; }), tetap = v.filter(function (r) { return r[0] && !(String(r[k]).slice(0, 10) < batas); });
    if (!lama.length) return;
    hapusCache_(t);
    let ar = ss_().getSheetByName(t + '_arsip'); if (!ar) { ar = ss_().insertSheet(t + '_arsip'); ar.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold'); }
    ar.getRange(ar.getLastRow() + 1, 1, lama.length, head.length).setValues(lama);
    if (SpreadsheetApp.flush) SpreadsheetApp.flush();
    /* sekali tulis (sisa baris dikosongkan) supaya data aktif tidak pernah kosong bila proses terputus */
    const kosong = head.map(function () { return ''; });
    sh.getRange(2, 1, last - 1, head.length).setValues(tetap.concat(Array.from({ length: last - 1 - tetap.length }, function () { return kosong; })));
    tuntas_(t);
    hasil[t] = lama.length;
  });
  catat_(oleh, 'arsipkan data sebelum ' + batas, JSON.stringify(hasil));
  return hasil;
}
/* ===== Kunci sementara setelah 5 kali PIN salah ===== */
function hitungGagal_(s) { let o = {}; try { o = JSON.parse(s || '{}') || {}; } catch (e) { } return o.t && Date.now() - o.t < 15 * 60000 ? o : { n: 0, t: 0 }; }
function gagalMasuk_(k, berhasil) {
  const pr = PropertiesService.getScriptProperties(), ada = pr.getProperty(k);
  if (berhasil) { if (ada != null) pr.deleteProperty(k); return; }
  if (ada == null) { /* catatan kedaluwarsa dibersihkan sekalian */
    const semua = pr.getProperties(); Object.keys(semua).forEach(function (x) { if (/^gagal_/.test(x) && !hitungGagal_(semua[x]).n) pr.deleteProperty(x); }); }
  const o = hitungGagal_(ada); if (!o.t) o.t = Date.now();
  o.n++; pr.setProperty(k, JSON.stringify(o));
}
function terkunci_(k) { return hitungGagal_(PropertiesService.getScriptProperties().getProperty(k)).n >= 5; }
/** Nama yang tidak dikenal: dihitung di cache saja (hilang sendiri), dengan pesan yang sama. */
function gagalTanpaAkun_(user) {
  const c = cache_(); if (!c) return false;
  try { const k = 'gx:' + hash_('x', norm_(String(user || '')).replace(/^osis:(.*)$/, function (m, s) { return 'osis:' + s.replace(/\s/g, ''); })).slice(0, 40), n = +(c.get(k) || 0); if (n >= 5) return true; c.put(k, String(n + 1), 900); } catch (e) { }
  return false;
}

/** Uji cepat dari editor Apps Script. */
function uji() {
  const pin = PropertiesService.getScriptProperties().getProperty('PIN_ADMIN') || '';
  const r = JSON.parse(handle_({ action: 'getAll', pin: pin, user: 'Admin Sistem (PIN utama)' }).getContent());
  Logger.log(JSON.stringify({ ok: r.ok, error: r.error, tabel: Object.keys(r.data || {}).map(function (k) { return k + ':' + (r.data[k] || []).length; }) }));
}

function validSuratTU_(p) {
  p=p||{}; const r={};
  ['id','arah','tanggal','nomor','pihak','perihal','status'].forEach(function(k){
    if(typeof p[k]!=='string') throw new Error('Isian surat tidak valid: '+k);
    r[k]=p[k].trim();
    if(!r[k]||r[k].length> (k==='perihal'?500:150)) throw new Error('Isian wajib atau terlalu panjang: '+k);
    if(/^[=+@-]/.test(r[k])) throw new Error('Awal isian tidak diperbolehkan: '+k);
  });
  if(!/^sur[a-z0-9]+$/.test(r.id)) throw new Error('ID surat tidak valid');
  if(['Masuk','Keluar'].indexOf(r.arah)<0 || ['Tercatat','Diproses','Selesai'].indexOf(r.status)<0) throw new Error('Arah/status tidak valid');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(r.tanggal)) throw new Error('Tanggal tidak valid');
  const d=new Date(r.tanggal+'T00:00:00Z');
  if(isNaN(d.getTime())||d.toISOString().slice(0,10)!==r.tanggal) throw new Error('Tanggal tidak valid');
  r.hapus='0';return r;
}

function milikBK_(r, siapa) {
  if (!siapa || siapa.peran.indexOf('BK') < 0) return false;
  if (r.konselor === siapa.id) return true;
  if (!r.konselor || r.konselor !== siapa.nama) return false;
  // Catatan lama menggunakan nama; jangan membuka jika nama pegawai tidak unik.
  const cocok = baca_('users').filter(function(u){return u.nama===r.konselor;});
  return cocok.length===1 && cocok[0].id===siapa.id;
}
/* ===== Kepemilikan catatan: server menolak perubahan atas catatan orang lain ===== */
const MILIK_ = ['jurnal', 'presMapel', 'kokNilai', 'anggotaEks', 'presEks', 'jurnalLab', 'disposisi'];
/** Berhak atas satu jam pelajaran: 'jadwal' (guru di jadwal), 'pengganti' (guru pengganti hari itu), atau ''. */
function hakSlot_(tanggal, rombelId, jam, siapa) {
  if (baca_('pengganti').some(function (x) { return x.hapus !== '1' && x.tanggal === tanggal && x.rombelId === rombelId && +x.jam === +jam && x.penggantiId === siapa.id; })) return 'pengganti';
  const d = new Date(tanggal + 'T00:00:00Z'); if (isNaN(d.getTime())) return '';
  const hari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][d.getUTCDay()], per = lwTindakPeriode_();
  return baca_('jadwal').some(function (x) { return x.hapus !== '1' && x.tp === per.tp && x.sem === per.sem && x.hari === hari && +x.jam === +jam && x.rombelId === rombelId && x.guruId === siapa.id; }) ? 'jadwal' : '';
}
function validasiMilik_(t, rows, siapa) {
  const p = siapa.peran, punya = function (r) { return p.indexOf(r) >= 0; }, admin = punya('Admin Sistem');
  const penuh = { jurnal: ['Kurikulum'], presMapel: ['Kurikulum'], kokNilai: ['Kurikulum'], anggotaEks: ['Kesiswaan', 'OSIS'], presEks: ['Kesiswaan', 'OSIS'], jurnalLab: [], disposisi: ['Kepala Sekolah'] }[t];
  if (admin || penuh.some(punya)) return rows.map(bersih_);
  const peta = {}; baca_(t).forEach(function (x) { peta[x.id] = x; });
  const tolak = function (apa) { throw new Error(apa + ' ini bukan milik Anda, jadi tidak bisa diubah'); };
  return rows.map(function (r) {
    const o = bersih_(r), lama = peta[o.id];
    if (t === 'jurnal') {
      if (!tanggalSah_(String(o.tanggal || '')) || o.id !== [o.tanggal, o.rombelId, o.jam].join('|')) throw new Error('Identitas jurnal tidak valid');
      const hak = hakSlot_(o.tanggal, o.rombelId, o.jam, siapa), aktif = lama && lama.hapus !== '1';
      if (aktif && lama.guruId !== siapa.id && !hak) tolak('Jurnal');
      o.guruId = aktif && hak === 'pengganti' ? lama.guruId : siapa.id; return o;
    }
    if (t === 'presMapel') {
      const jid = String(o.jurnalId || ''), s = jid.split('|');
      if (o.id !== jid + '|' + o.siswaId || s.length !== 3 || s[0] !== o.tanggal || s[1] !== o.rombelId || !tanggalSah_(s[0])) throw new Error('Identitas presensi tidak valid');
      if (!baca_('jurnal').some(function (j) { return j.id === jid && j.guruId === siapa.id; }) && !hakSlot_(s[0], s[1], s[2], siapa)) tolak('Presensi mapel');
      return o;
    }
    if (t === 'kokNilai') {
      const tema = baca_('kokTema').filter(function (x) { return x.id === o.temaId; })[0], m = baca_('siswa').filter(function (x) { return x.id === o.siswaId; })[0];
      if (!tema || !m || o.id !== o.temaId + '|' + o.siswaId) throw new Error('Identitas nilai kokurikuler tidak valid');
      let fas = {}; try { fas = JSON.parse(tema.fasilitator || '{}') || {}; } catch (e) { }
      if (fas[m.kelas] !== siapa.id && !baca_('rombel').some(function (x) { return x.hapus !== '1' && x.tp === tema.tp && x.nama === m.kelas && x.waliId === siapa.id; })) tolak('Nilai kokurikuler');
      return o;
    }
    if (t === 'anggotaEks' || t === 'presEks') {
      if (lama && lama.ekskulId !== o.ekskulId) throw new Error('Ekskul pada catatan tidak boleh diganti');
      if (!baca_('ekskul').some(function (x) { return x.id === o.ekskulId && x.pembinaId === siapa.id; })) tolak('Data ekskul');
      return o;
    }
    if (t === 'jurnalLab') {
      if (lama && lama.unit !== o.unit) throw new Error('Unit lab tidak boleh diganti');
      if (['Lab IPA', 'Lab Komputer'].indexOf(o.unit) < 0) throw new Error('Unit lab tidak valid');
      if (punya(o.unit)) return o;
      if (!punya('Guru') || (lama && lama.guruId !== siapa.id && lama.inputOleh !== siapa.nama)) tolak('Jurnal lab');
      return o;
    }
    /* disposisi: penerima hanya mengisi status & catatan tindak lanjut */
    if (!lama || lama.hapus === '1') throw new Error('Disposisi dibuat oleh Kepala Sekolah');
    if (String(lama.kepada).split(',').indexOf(siapa.id) < 0 || o.hapus === '1') tolak('Disposisi');
    if (['Baru', 'Dikerjakan', 'Selesai'].indexOf(o.status) < 0) throw new Error('Status disposisi tidak valid');
    return Object.assign(bersih_(lama), { status: o.status, catatan: teks_(o.catatan, 2000, 'Catatan') });
  });
}
/** Data pribadi pegawai (HP, NUPTK, tempat/tanggal lahir) hanya untuk pengelola & pemiliknya. Urutan usia tetap dikirim agar susunan DUK di daftar hadir tidak berubah. */
function profilAman_(rows, siapa) {
  if (['Admin Sistem', 'TU', 'Kurikulum', 'Kepala Sekolah'].some(function (r) { return siapa.peran.indexOf(r) >= 0; })) return rows;
  const D = rows.map(function (r) { let d = {}; try { d = JSON.parse(r.data || '{}') || {}; } catch (e) { } return d; });
  const tgl = Array.from(new Set(D.map(function (d) { return String(d.tglLahir || ''); }).filter(Boolean))).sort();
  return rows.map(function (r, i) {
    const d = Object.assign({}, D[i]), l = String(d.tglLahir || '');
    if (l) d.urutLahir = ('000' + tgl.indexOf(l)).slice(-4);
    if (r.id !== siapa.id) ['hp', 'nuptk', 'tempatLahir', 'tglLahir'].forEach(function (k) { delete d[k]; });
    return Object.assign({}, r, { data: JSON.stringify(d) });
  });
}

function ringkasBK_(rows) {
  const m = Object.create(null);
  rows.forEach(function(r){if(r.hapus==='1')return; const tp=String(r.tp||''); if(!m[tp])m[tp]={tp:tp,total:0,selesai:0}; m[tp].total++; if(r.status==='Selesai')m[tp].selesai++;});
  return Object.keys(m).map(function(tp){return m[tp];});
}
function validasiBK_(rows, siapa) {
  if(siapa.peran.indexOf('BK')<0)throw new Error('Hanya Guru BK');
  const lama=baca_('bk'), ids=new Set();
  return rows.map(function(r){
    if(ids.has(r.id))throw new Error('ID BK ganda'); ids.add(r.id);
    const x=lama.find(function(a){return a.id===r.id;});
    if(x&&!milikBK_(x,siapa))throw new Error('Catatan milik konselor lain');
    const o=bersih_(r); o.konselor=siapa.id; return o;
  });
}

/* Otorisasi nilai mengikuti penugasan, bukan guruId dari permintaan. */
function aksesNilai_(r, siapa, tulis, tugas, rombel) {
  const p=siapa.peran||[];
  if(p.includes('Admin Sistem')||p.includes('Kurikulum'))return true;
  if(!tulis&&p.includes('Kepala Sekolah'))return true;
  if(!tulis&&p.includes('Wali Kelas')&&(rombel||baca_('rombel')).some(function(x){return x.hapus!=='1'&&x.id===r.rombelId&&x.tp===r.tp&&x.waliId===siapa.id;}))return true;
  return p.includes('Guru')&&(tugas||baca_('tugas')).some(function(x){return x.hapus!=='1'&&x.tp===r.tp&&x.sem===r.sem&&x.rombelId===r.rombelId&&x.mapelId===r.mapelId&&x.guruId===siapa.id;});
}
/* Sama dengan sidikNilai di src/core.js */
function sidikNilai_(r){if(!r||r.hapus==='1')return '';const s=String(r.data||'');let h=5381;for(let i=0;i<s.length;i++)h=(Math.imul(h,33)^s.charCodeAt(i))>>>0;return s.length+'.'+h;}
function validasiNilai_(rows, siapa) {
  const tugas=baca_('tugas'), rombel=baca_('rombel'), lama=baca_('nilai'), anggota=baca_('anggota'), ids=new Set();
  return rows.map(function(r){
    if(ids.has(r.id))throw Error('ID nilai ganda');ids.add(r.id);
    if(!r.tp||!r.sem||!r.rombelId||!r.mapelId||r.id!==[r.tp,r.sem,r.rombelId,r.mapelId].join('|'))throw Error('Identitas buku nilai tidak valid');
    if(!aksesNilai_(r,siapa,true,tugas,rombel))throw Error('Tidak berwenang mengubah buku nilai kelas/mapel ini');
    const old=lama.find(function(x){return x.id===r.id;});
    if(typeof r.dasarN==='string'&&r.dasarN!==sidikNilai_(old)&&!(old&&old.hapus!=='1'&&old.data===(typeof r.data==='string'?r.data:JSON.stringify(r.data))))throw Error('Buku nilai ini sudah diubah dari perangkat lain. Pakai data server, lalu ulangi perubahan Anda.');
    if(old&&(!aksesNilai_(old,siapa,true,tugas,rombel)||['tp','sem','rombelId','mapelId'].some(function(k){return old[k]!==r[k];})))throw Error('Identitas buku nilai tidak boleh berubah');
    const penugasan=tugas.filter(function(x){return x.hapus!=='1'&&x.tp===r.tp&&x.sem===r.sem&&x.rombelId===r.rombelId&&x.mapelId===r.mapelId;});
    if(!penugasan.length)throw Error('Pembagian tugas belum tersedia');
    let d;try{d=JSON.parse(r.data);}catch(e){throw Error('Format nilai tidak valid');}
    if(!d||!Array.isArray(d.kol)||!d.kol.length||d.kol.length>100||d.kol.some(function(k){return !k||typeof k.n!=='string'||!k.n.trim()||!['SLM','STS','SAS'].includes(k.j);}))throw Error('Kolom penilaian tidak valid');
    const allowed=new Set(anggota.filter(function(a){return a.tp===r.tp&&a.rombelId===r.rombelId&&a.hapus!=='1';}).map(function(a){return a.siswaId;}));
    // Pertahankan nilai historis siswa yang pernah tercantum; perubahan baru hanya untuk anggota kelas.
    let prev={};try{prev=JSON.parse(old&&old.data||'{}')||{};}catch(e){}
    ['v','desk'].forEach(function(k){
      if(!d[k]||typeof d[k]!=='object'||Array.isArray(d[k]))throw Error('Isi nilai tidak valid');
      Object.keys(d[k]).forEach(function(sid){
        if(!allowed.has(sid)&&JSON.stringify(d[k][sid])!==JSON.stringify((prev[k]||{})[sid]))throw Error('Siswa bukan anggota rombel');
        if(k==='v'&&(!Array.isArray(d.v[sid])||d.v[sid].some(function(x){return x!==null&&x!==''&&(typeof x!=='number'||!Number.isFinite(x)||x<0||x>100);})))throw Error('Nilai harus 0–100 atau kosong');
        if(k==='desk'&&typeof d.desk[sid]!=='string')throw Error('Deskripsi tidak valid');
      });
    });
    const o=bersih_(r);o.guruId=penugasan.some(function(x){return x.guruId===r.guruId;})?r.guruId:penugasan[0].guruId;return o;
  });
}

/* Buku kas: persetujuan terpisah dan transaksi terverifikasi tidak diubah. */
function validasiKas_(rows, siapa) {
  const peran=siapa.peran||[], bisa=peran.some(function(p){return ['Humas','Petugas Kas','Pemeriksa Kas','Kepala Sekolah'].includes(p);});
  if(!bisa)throw Error('Tidak memiliki akses kas');
  const periksa=peran.includes('Pemeriksa Kas')||peran.includes('Kepala Sekolah');
  const fields=['tanggal','dana','arah','kategori','uraian','kelas','jumlah','bukti','batch'];
  const lama=baca_('kas'), ids=new Set();
  return rows.map(function(r){
    if(ids.has(r.id))throw Error('ID transaksi ganda');ids.add(r.id);
    const old=lama.find(function(x){return x.id===r.id;});
    const o=bersih_(r), status=String(o.status||'Draft');
    if(!['Draft','Terverifikasi','Ditolak'].includes(status))throw Error('Status transaksi tidak valid');
    if(old&&old.status==='Terverifikasi'){
      if(fields.concat(['status','hapus','pencatat','pemeriksa']).some(function(f){return String(old[f]||'')!==String(o[f]||'');}))throw Error('Transaksi terverifikasi terkunci; gunakan prosedur koreksi terpisah');
      return bersih_(old);
    }
    if(old&&old.hapus==='1')throw Error('Transaksi yang dihapus tidak dapat dibuka kembali; buat transaksi baru');
    const milik=old&&(old.pencatat===siapa.nama||old.pencatat===siapa.id);
    if(!old){
      if(status!=='Draft'||o.hapus==='1')throw Error('Transaksi baru harus Draft');
      o.pencatat=siapa.nama;o.pemeriksa='';
    }else if(status==='Terverifikasi'||status==='Ditolak'){
      if(!periksa||milik||!old.pencatat)throw Error('Pemeriksa harus berbeda dari pencatat');
      if(!['Draft','Ditolak'].includes(old.status||'Draft')||o.hapus==='1'||fields.some(function(f){return String(old[f]||'')!==String(o[f]||'');}))throw Error('Verifikasi tidak boleh sekaligus mengubah transaksi');
      o.pencatat=old.pencatat;o.pemeriksa=siapa.nama;
    }else{
      if(!milik)throw Error('Hanya pencatat yang dapat mengubah Draft');
      o.pencatat=old.pencatat;o.pemeriksa='';o.batch=old.batch||'';
    }
    o.status=status;
    if(o.hapus==='1')return o;
    const j=Number(o.jumlah), t=String(o.tanggal||'');
    if(!Number.isSafeInteger(j)||j<=0||!String(o.dana||'').trim()||!['Masuk','Keluar','Saldo awal'].includes(o.arah)||!/^\d{4}-\d{2}-\d{2}$/.test(t)||!Number.isFinite(Date.parse(t))||new Date(t).toISOString().slice(0,10)!==t)throw Error('Tanggal, dana, jenis, atau jumlah transaksi tidak valid');
    if(o.arah==='Saldo awal'&&lama.some(function(x){return x.id!==o.id&&x.hapus!=='1'&&x.status!=='Ditolak'&&x.arah==='Saldo awal'&&x.dana===o.dana;}))throw Error('Saldo awal dana sudah tercatat');
    if(o.arah==='Saldo awal'&&rows.some(function(x){return x.id!==o.id&&x.hapus!=='1'&&x.status!=='Ditolak'&&x.arah==='Saldo awal'&&x.dana===o.dana;}))throw Error('Saldo awal ganda dalam impor');
    return o;
  });
}

function pinLayak_(p) {
  return /^\d{6,8}$/.test(p) && !/^(\d)\1+$/.test(p) && !'01234567890123456789'.includes(p) && !'98765432109876543210'.includes(p) && !['121212','123123','112233','123321','654321','000000'].includes(p);
}

/* Biodata lengkap hanya untuk petugas terkait, wali kelas hanya rombel binaan. */
function aksesBiodata_(sid,siapa,rombel,anggota){
  const p=siapa.peran||[];
  if(p.some(function(x){return ['Admin Sistem','TU','Kesiswaan','Kurikulum','Kepala Sekolah'].includes(x);}))return true;
  if(!p.includes('Wali Kelas'))return false;
  const rs=rombel||baca_('rombel'), as=anggota||baca_('anggota');
  return as.some(function(a){return a.hapus!=='1'&&a.siswaId===sid&&rs.some(function(r){return r.hapus!=='1'&&r.id===a.rombelId&&r.tp===a.tp&&r.waliId===siapa.id;});});
}
function siswaAman_(r,siapa,rombel,anggota){
  if(aksesBiodata_(r.id,siapa,rombel,anggota))return r;
  const o={};
  ['id','nama','jk','kelas','status','hapus'].forEach(function(k){o[k]=r[k];});
  // NIS dan NISN dibutuhkan untuk daftar hadir resmi guru; bukan untuk OSIS atau layanan lain.
  if((siapa.peran||[]).includes('Guru')){o.nis=r.nis;o.nisn=r.nisn;}
  return o;
}
function validasiRpel_(rows,siapa){
  const rs=baca_('rombel'),as=baca_('anggota');
  if(!siapa.peran.some(function(p){return ['Admin Sistem','TU','Kesiswaan','Kurikulum','Wali Kelas'].includes(p);}))throw Error('Tidak berwenang mengubah rapor pelengkap');
  return rows.map(function(r){if(!aksesBiodata_(r.id,siapa,rs,as))throw Error('Siswa bukan rombel binaan');return bersih_(r);});
}

function tanggalSah_(s){return /^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;}
function samaBidang_(a,b,fields){return fields.every(function(k){return String(a[k]??'')===String(b[k]??'');});}
function validasiKesiswaan_(t,rows,siapa){
 const p=siapa.peran, osis=!!siapa.osis, jOsis=osis?osisJenis_():[], hari=osis?Utilities.formatDate(new Date(),TZ,'yyyy-MM-dd'):'', verif=!osis&&(p.includes('Kesiswaan')||p.includes('Admin Sistem')), lama=baca_(t), siswa=baca_('siswa'), rombel=baca_('rombel'), anggota=baca_('anggota'), ids=new Set();
 const fields=t==='tatib'?['tp','tanggal','jam','siswaId','kelas','jenis','poin','ket']:['tp','tanggal','siswaId','kelas','lomba','bidang','tingkat','juara','penyelenggara','ket'];
 return rows.map(function(r){
  if(ids.has(r.id))throw Error('ID catatan ganda');ids.add(r.id);
  const o=bersih_(r), old=lama.find(x=>x.id===o.id), status=o.status||'Draft', milik=old&&old.pencatat===siapa.nama;
  if(!['Draft','Terverifikasi','Ditolak'].includes(status))throw Error('Status tidak valid');
  if(old){
   if(!verif&&!milik)throw Error('Catatan bukan milik Anda');
   if(old.status==='Terverifikasi'&&!verif)throw Error('Catatan terverifikasi hanya ditangani Kesiswaan');
   if(!samaBidang_(old,o,fields))throw Error('Isi catatan tidak boleh ditimpa; buat koreksi melalui catatan baru');
   if(status!==(old.status||'Draft')&&(!verif||milik))throw Error('Verifikasi harus oleh petugas lain');
   o.pencatat=old.pencatat;o.verifikator=status!==(old.status||'Draft')?siapa.nama:(old.verifikator||'');
   return o;
  }
  if(o.hapus==='1'||status==='Ditolak'||(status==='Terverifikasi'&&!verif))throw Error('Status awal tidak valid');
  const m=siswa.find(x=>x.id===o.siswaId&&x.hapus!=='1');
  if(!m||!o.tp||!tanggalSah_(o.tanggal))throw Error('Siswa, tahun pelajaran atau tanggal tidak valid');
  const kelas=rombel.filter(x=>x.tp===o.tp&&x.hapus!=='1'&&x.nama===o.kelas);
  if(m.kelas!==o.kelas&&!anggota.some(x=>x.siswaId===m.id&&x.tp===o.tp&&x.hapus!=='1'&&kelas.some(z=>z.id===x.rombelId)))throw Error('Kelas tidak sesuai data siswa');
  if(!verif&&p.includes('Wali Kelas')&&!p.some(x=>['Guru','BK','OSIS'].includes(x))&&!kelas.some(x=>x.waliId===siapa.id))throw Error('Bukan kelas binaan');
  if(osis&&(t!=='tatib'||jOsis.indexOf(String(o.jenis))<0||Number(o.poin)>10||o.tanggal!==hari||status!=='Draft'))throw Error('Pengurus OSIS hanya mencatat atribut/keterlambatan hari ini; pembina yang memverifikasi');
  if(t==='tatib'&&(!String(o.jenis||'').trim()||!Number.isSafeInteger(Number(o.poin))||Number(o.poin)<0||Number(o.poin)>1000))throw Error('Jenis atau poin tidak valid');
  if(t==='prestasi'&&!String(o.lomba||'').trim())throw Error('Nama lomba wajib diisi');
  o.pencatat=siapa.nama;o.verifikator=status==='Terverifikasi'?siapa.nama:'';o.status=status;return o;
 });
}
function validasiSarpras_(t,rows,siapa){
 const units=['Sarpras','Lab IPA','Lab Komputer','Perpustakaan'],p=siapa.peran, kelola=u=>p.includes('Admin Sistem')||p.includes(u), lama=baca_(t), aset=t==='aset'?lama:baca_('aset'), pinjam=t==='pinjam'?lama:baca_('pinjam'), ids=new Set();
 const merged=new Map(lama.map(x=>[x.id,x]));
 rows.forEach(r=>{if(ids.has(r.id))throw Error('ID ganda');ids.add(r.id);merged.set(r.id,r);});
 const aktif=x=>x.hapus!=='1', integer=x=>/^\d+$/.test(String(x??''))&&Number.isSafeInteger(Number(x));
 const beban=id=>Array.from((t==='pinjam'?merged:new Map(pinjam.map(x=>[x.id,x]))).values()).filter(x=>aktif(x)&&x.asetId===id&&x.status!=='Kembali').reduce((n,x)=>n+Number(x.jumlah||0),0);
 return rows.map(function(r){
  const o=bersih_(r),old=lama.find(x=>x.id===o.id);
  if(!units.includes(o.unit)||old&&old.unit!==o.unit)throw Error('Unit tidak valid atau tidak boleh dipindah');
  if(t!=='kerusakan'&&!kelola(o.unit))throw Error('Tidak berwenang pada unit ini');
  if(t==='aset'){
   const tertunda=baca_('spDistribusi').find(x=>x.asetId===o.id&&x.status==='Menunggu sinkronisasi'&&x.hapus!=='1');
   if(tertunda&&!spfSama_(o,JSON.parse(tertunda.sesudah||'null')))throw Error('Aset sedang menunggu sinkronisasi distribusi');
   if(o.unit==='Sarpras'){const label=baca_('spLabel').filter(x=>x.asetId===o.id&&x.hapus!=='1').length;if(label&&(o.hapus==='1'||Number(o.jumlah)<label))throw Error('Masih ada label fisik aktif; rekonsiliasi label dahulu');}
   if(o.hapus==='1'){if(beban(o.id)>0)throw Error('Barang masih dipinjam');if(baca_('rawatAset').some(x=>x.asetId===o.id&&x.hapus!=='1'&&x.status!=='Selesai'))throw Error('Masih ada jadwal pemeliharaan terbuka');return o;}
   if(!String(o.nama||'').trim()||!integer(o.jumlah)||!['baik','rusakRingan','rusakBerat'].every(k=>integer(o[k]||'0')))throw Error('Nama atau jumlah barang tidak valid');
   if(Number(o.baik||0)+Number(o.rusakRingan||0)+Number(o.rusakBerat||0)>Number(o.jumlah))throw Error('Kondisi melebihi jumlah barang');
   if(beban(o.id)>Number(o.baik||0))throw Error('Stok baik lebih kecil daripada pinjaman aktif');
   if(o.kode&&Array.from(merged.values()).some(x=>x.id!==o.id&&aktif(x)&&x.unit===o.unit&&String(x.kode||'').trim().toLowerCase()===String(o.kode).trim().toLowerCase()))throw Error('Kode aset ganda dalam unit');
  }else if(t==='pinjam'){
   const a=aset.find(x=>x.id===o.asetId&&aktif(x)&&x.unit===o.unit);
   if(!a||!integer(o.jumlah)||Number(o.jumlah)<1||!['Dipinjam','Kembali'].includes(o.status)||!o.peminjamId||!tanggalSah_(o.tglPinjam)||!tanggalSah_(o.tglKembali)||o.tglKembali<o.tglPinjam)throw Error('Data pinjaman tidak valid');
   if(old&&!samaBidang_(old,o,['asetId','peminjamId','jumlah','tglPinjam','tglKembali']))throw Error('Identitas pinjaman tidak boleh diubah');
   if(o.status==='Kembali'&&(!tanggalSah_(o.tglDikembalikan)||o.tglDikembalikan<o.tglPinjam))throw Error('Tanggal kembali tidak valid');
   if(beban(a.id)>Number(a.baik||0))throw Error('Jumlah melebihi stok tersedia');
  }else{
   if(o.asetId&&!aset.some(x=>x.id===o.asetId&&aktif(x)&&x.unit===o.unit))throw Error('Aset tidak sesuai unit');
   if(!['Dilaporkan','Diproses','Selesai'].includes(o.status)||!tanggalSah_(o.tanggal))throw Error('Status atau tanggal laporan tidak valid');
   if(old){if(!kelola(o.unit))throw Error('Tindak lanjut hanya pengelola unit');if(!samaBidang_(old,o,['asetId','tanggal','uraian','tingkat']))throw Error('Isi laporan asli tidak boleh ditimpa');o.pelapor=old.pelapor;}
   else{if(o.status!=='Dilaporkan'||o.hapus==='1'||(!o.asetId&&!String(o.uraian||'').trim()))throw Error('Laporan awal tidak valid');o.pelapor=siapa.nama;o.tindak='';}
   if(o.status==='Selesai'&&!String(o.tindak||'').trim())throw Error('Isi tindak lanjut sebelum menyelesaikan laporan');
  }
  return o;
 });
}

function validasiRuang_(rows,siapa){
 const units=['Sarpras','Lab IPA','Lab Komputer','Perpustakaan'], lama=baca_('ruangAset'), aset=baca_('aset'), merged=new Map(lama.map(x=>[x.id,x])), ids=new Set();
 const norm=s=>String(s||'').trim().toLowerCase();
 rows.forEach(r=>{if(ids.has(r.id))throw Error('ID ruangan ganda');ids.add(r.id);merged.set(r.id,r);});
 return rows.map(r=>{
  const o=bersih_(r),old=lama.find(x=>x.id===o.id);
  if(!units.includes(o.unit)||!siapa.peran.some(p=>p==='Admin Sistem'||p===o.unit)||old&&old.unit!==o.unit)throw Error('Tidak berwenang pada unit ruangan');
  if(old&&(o.hapus==='1'||norm(old.nama)!==norm(o.nama))&&aset.some(a=>a.hapus!=='1'&&a.unit===old.unit&&norm(a.lokasi)===norm(old.nama)))throw Error('Ruangan masih terkait inventaris; pindahkan lokasi barang terlebih dahulu');
  if(o.hapus==='1')return o;
  o.kode=String(o.kode||'').trim();o.nama=String(o.nama||'').trim();
  if(!o.kode||!o.nama||o.kode.length>80||o.nama.length>160)throw Error('Kode dan nama ruangan wajib diisi');
  if(o.kapasitas!==''&&o.kapasitas!=null&&(!/^\d+$/.test(String(o.kapasitas))||!Number.isSafeInteger(Number(o.kapasitas))))throw Error('Kapasitas harus bilangan bulat nonnegatif');
  if(Array.from(merged.values()).some(x=>x.id!==o.id&&x.hapus!=='1'&&x.unit===o.unit&&(norm(x.kode)===norm(o.kode)||norm(x.nama)===norm(o.nama))))throw Error('Kode atau nama ruangan sudah digunakan dalam unit');
  return o;
 });
}

function validasiRawat_(rows,siapa){
 const lama=baca_('rawatAset'),aset=baca_('aset'),ids=new Set(),units=['Sarpras','Lab IPA','Lab Komputer','Perpustakaan'];
 return rows.map(r=>{
  const o=bersih_(r),old=lama.find(x=>x.id===o.id);
  if(ids.has(o.id))throw Error('ID pemeliharaan ganda');ids.add(o.id);
  if(!units.includes(o.unit)||!siapa.peran.some(p=>p==='Admin Sistem'||p===o.unit))throw Error('Tidak berwenang pada unit ini');
  if(old&&!samaBidang_(old,o,['unit','asetId','rencana','jenis']))throw Error('Identitas rencana tidak boleh ditimpa');
  if(old&&old.status==='Selesai'&&(!samaBidang_(old,o,['status','tanggalSelesai','hasil','hapus'])))throw Error('Riwayat selesai dikunci');
  if(!aset.some(a=>a.id===o.asetId&&a.unit===o.unit&&(a.hapus!=='1'||old)))throw Error('Aset tidak ditemukan');
  if(!tanggalSah_(o.rencana)||!String(o.jenis||'').trim()||!['Direncanakan','Diproses','Selesai'].includes(o.status))throw Error('Rencana tidak valid');
  if(!old&&(o.status!=='Direncanakan'||o.hapus==='1'))throw Error('Jadwal baru harus direncanakan');
  if(o.status==='Selesai'&&(!tanggalSah_(o.tanggalSelesai)||!String(o.hasil||'').trim()))throw Error('Tanggal dan hasil pemeliharaan wajib diisi');
  if(o.status!=='Selesai'){o.tanggalSelesai='';o.hasil='';}
  return o;
 });
}

function validasiSuratHumas_(r,siapa){
 const p=siapa.peran,old=baca_('suratHumas').find(x=>x.id===r.id), hum=p.includes('Humas'),tu=p.includes('TU')&&subTU_(siapa).includes('persuratan'),ks=p.includes('Kepala Sekolah');
 if(!hum&&!tu&&!ks)throw Error('Akses surat Humas ditolak');
 const o={};['id','jenis','tanggal','pihak','perihal','isi','status','catatan'].forEach(k=>o[k]=String(r[k]??'').trim());
 if(!o.id||o.id.length>200||!['Undangan','Pemberitahuan','Permohonan','Ucapan','Kerja sama','Surat tugas','Lainnya'].includes(o.jenis)||!tanggalSah_(o.tanggal)||!o.pihak||!o.perihal||!o.isi||o.isi.length>12000||o.pihak.length>250||o.perihal.length>500||o.catatan.length>1000)throw Error('Data surat tidak lengkap atau terlalu panjang');
 if(!old){if(!hum||o.status!=='Draft')throw Error('Surat baru harus Draft Humas');o.pembuatId=siapa.id;o.pembuat=siapa.nama;o.catatan='';}
 else{
  o.pembuatId=old.pembuatId;o.pembuat=old.pembuat;
  const dari=old.status,ke=o.status,edit=hum&&['Draft','Revisi'].includes(dari)&&['Draft','Diajukan'].includes(ke);
  if(!edit&&!samaBidang_(old,o,['jenis','tanggal','pihak','perihal','isi']))throw Error('Isi surat tidak dapat diubah pada tahap ini');
  const review=tu&&dari==='Diajukan'&&['Diperiksa TU','Revisi'].includes(ke);
  const approve=ks&&dari==='Diperiksa TU'&&['Disetujui','Revisi'].includes(ke);
  if(!edit&&!review&&!approve)throw Error('Peralihan status tidak diizinkan');
  if((review||approve)&&old.pembuatId===siapa.id)throw Error('Pemeriksa tidak boleh menyetujui surat sendiri');
  if(ke==='Revisi'&&!o.catatan)throw Error('Isi alasan revisi');
  if(edit)o.catatan=old.catatan||'';
 }
 o.hapus='';return o;
}

function validasiAdminHumas_(r,siapa){
 if(!siapa.peran.includes('Humas'))throw Error('Hanya Humas berwenang mencatat');
 const o={},old=baca_('adminHumas').find(x=>x.id===r.id);
 ['id','jenis','tanggal','nama','instansi','tujuan','akhir','status','catatan'].forEach(k=>o[k]=String(r[k]??'').trim());
 const states={'Kemitraan':['Usulan','Penjajakan','Aktif','Evaluasi','Berakhir'],'Buku tamu':['Datang','Selesai'],'Program kerja':['Rencana','Berjalan','Selesai','Evaluasi'],'Orang tua & komite':['Rencana','Dilaksanakan','Tindak lanjut','Selesai'],'Agenda Humas':['Rencana','Terjadwal','Selesai','Dibatalkan'],'Alumni':['Rencana','Dilaksanakan','Evaluasi','Selesai'],'Keprotokolan':['Rencana','Persiapan','Dilaksanakan','Evaluasi'],'MoU & PKS':['Draft','Ditinjau','Ditandatangani','Evaluasi','Berakhir'],'Dokumen Humas':['Draft','Berlaku','Arsip']};
 if(!o.id||o.id.length>200||!Object.prototype.hasOwnProperty.call(states,o.jenis)||!states[o.jenis].includes(o.status)||!tanggalSah_(o.tanggal)||!o.nama||!o.tujuan||o.nama.length>200||o.instansi.length>200||o.tujuan.length>1000||o.catatan.length>2000)throw Error('Data administrasi tidak valid');
 if(o.akhir&&(!tanggalSah_(o.akhir)||o.akhir<o.tanggal))throw Error('Tanggal akhir tidak valid');
 if(old&&old.jenis!==o.jenis)throw Error('Jenis catatan tidak dapat diubah');
 o.pencatatId=old?old.pencatatId:siapa.id;o.hapus='';return o;
}

function validasiPublikasiHumas_(r,siapa){
 const hum=siapa.peran.includes('Humas'),ks=siapa.peran.includes('Kepala Sekolah');
 if(!hum&&!ks)throw Error('Akses publikasi ditolak');
 if(!r||typeof r.id!=='string')throw Error('ID tidak valid');
 const old=baca_('publikasiHumas').find(x=>x.id===r.id),o={};
 ['id','judul','tanggal','kanal','isi','tautan','izin','status','catatan'].forEach(k=>o[k]=String(r[k]??'').trim());
 if(!o.id||o.id.length>200||!o.judul||o.judul.length>200||!tanggalSah_(o.tanggal)||!['Website','Media sosial','Majalah sekolah','Pengumuman','Dokumentasi internal'].includes(o.kanal)||!o.isi||o.isi.length>10000||o.catatan.length>1000||o.tautan.length>1000||o.tautan&&!/^https:\/\/[^\s]+$/i.test(o.tautan)||!['Belum diperiksa','Tidak memuat identitas pribadi','Izin penggunaan telah diperiksa'].includes(o.izin))throw Error('Data publikasi tidak valid');
 if(!old){if(!hum||o.status!=='Draft')throw Error('Publikasi baru harus Draft Humas');o.pembuatId=siapa.id;o.peninjauId='';o.catatan='';}
 else{
 const edit=hum&&['Draft','Revisi'].includes(old.status)&&['Draft','Diajukan'].includes(o.status);
 const review=ks&&old.status==='Diajukan'&&['Disetujui','Revisi'].includes(o.status);
 const publish=hum&&old.status==='Disetujui'&&o.status==='Terbit';
 if(!edit&&!review&&!publish)throw Error('Peralihan status tidak diizinkan');
 if(!edit&&!samaBidang_(old,o,['judul','tanggal','kanal','isi','izin']))throw Error('Isi yang diperiksa tidak boleh diganti');
 if(!edit&&!publish&&o.tautan!==String(old.tautan||''))throw Error('Tautan tidak boleh diganti pada tahap ini');
 if(review&&old.pembuatId===siapa.id)throw Error('Tidak boleh menyetujui konten sendiri');
 if(o.status==='Revisi'&&!o.catatan)throw Error('Isi alasan revisi');
 if(['Diajukan','Disetujui','Terbit'].includes(o.status)&&o.izin==='Belum diperiksa')throw Error('Periksa izin dan privasi sebelum pengajuan');
 if(publish&&o.kanal!=='Dokumentasi internal'&&!o.tautan)throw Error('Isi tautan publikasi yang sudah diterbitkan manual');
 o.pembuatId=old.pembuatId;o.peninjauId=review?siapa.id:edit?'':old.peninjauId||'';if(!review)o.catatan=old.catatan||'';
 }
 o.hapus='';return o;
}

function ringkasLayananHumas_(rows){
 const a=rows.filter(x=>x.hapus!=='1'),survei=a.filter(x=>x.jenis==='Survei'&&['1','2','3','4','5'].includes(String(x.nilai)));
 return {pengaduan:a.filter(x=>x.jenis==='Pengaduan').length,aspirasi:a.filter(x=>x.jenis==='Aspirasi').length,terbuka:a.filter(x=>x.jenis!=='Survei'&&x.status!=='Selesai').length,survei:survei.length,rata:survei.length>=5?survei.reduce((n,x)=>n+Number(x.nilai),0)/survei.length:null};
}
function validasiLayananHumas_(r,siapa){
 if(!siapa.peran.includes('Humas'))throw Error('Hanya Humas berwenang');
 if(!r||typeof r.id!=='string')throw Error('ID tidak valid');
 const old=baca_('layananHumas').find(x=>x.id===r.id),o={};
 ['id','jenis','tanggal','topik','uraian','status','tindak','nilai'].forEach(k=>o[k]=String(r[k]??'').trim());
 if(!o.id||o.id.length>200||!['Pengaduan','Aspirasi','Survei'].includes(o.jenis)||!tanggalSah_(o.tanggal)||!o.topik||o.topik.length>200||o.uraian.length>2000||o.tindak.length>2000)throw Error('Data layanan tidak valid');
 if(old&&old.jenis!==o.jenis)throw Error('Jenis catatan tidak boleh diubah');
 if(o.jenis==='Survei'){
  if(!['1','2','3','4','5'].includes(o.nilai)||o.status!=='Tercatat')throw Error('Nilai survei harus 1 sampai 5');
  o.tindak='';
 }else{
  o.nilai='';
  if(!o.uraian||!['Diterima','Ditindaklanjuti','Selesai'].includes(o.status))throw Error('Isi uraian dan status');
  if(!old&&o.status!=='Diterima')throw Error('Catatan baru harus Diterima');
  if(o.status==='Selesai'&&!o.tindak)throw Error('Isi hasil tindak lanjut');
  if(old&&old.status==='Selesai'&&!samaBidang_(old,o,['tanggal','topik','uraian','status','tindak']))throw Error('Catatan selesai dikunci');
 }
 o.pencatatId=old?old.pencatatId:siapa.id;o.hapus='';return o;
}

function validasiSopHumas_(r,siapa){
 const hum=siapa.peran.includes('Humas'),ks=siapa.peran.includes('Kepala Sekolah');
 if(!hum&&!ks||!r||typeof r.id!=='string')throw Error('Akses SOP ditolak');
 const L=baca_('sopHumas'),old=L.find(x=>x.id===r.id),o={};
 const fields=['kode','judul','versi','tujuan','langkah','penanggung'];
 ['id',...fields,'status','catatan'].forEach(k=>o[k]=String(r[k]??'').trim());
 if(!o.id||o.id.length>200||fields.some(k=>!o[k])||!/^\d{1,4}$/.test(o.versi)||Number(o.versi)<1||o.kode.length>80||o.judul.length>200||o.tujuan.length>2000||o.langkah.length>12000||o.penanggung.length>300||o.catatan.length>1000)throw Error('Data SOP tidak lengkap');
 if(L.some(x=>x.id!==o.id&&x.hapus!=='1'&&String(x.kode).toLowerCase()===o.kode.toLowerCase()&&Number(x.versi)===Number(o.versi)))throw Error('Kode dan versi sudah digunakan');
 if(!old){if(!hum||o.status!=='Draft')throw Error('SOP baru harus Draft');o.pembuatId=siapa.id;o.peninjauId='';o.catatan='';}
 else {
 const edit=hum&&['Draft','Revisi'].includes(old.status)&&['Draft','Diajukan'].includes(o.status);
 const review=ks&&old.status==='Diajukan'&&['Disetujui','Revisi'].includes(o.status);
 const archive=ks&&old.status==='Disetujui'&&o.status==='Arsip';
 if(!edit&&!review&&!archive)throw Error('Peralihan SOP ditolak');
 if(!edit&&!samaBidang_(old,o,fields))throw Error('Isi SOP yang diperiksa tidak boleh diganti');
 if(review&&old.pembuatId===siapa.id)throw Error('Tidak boleh menyetujui SOP sendiri');
 if(o.status==='Revisi'&&!o.catatan)throw Error('Alasan revisi wajib');
 o.pembuatId=old.pembuatId;o.peninjauId=review?siapa.id:edit?'':old.peninjauId||'';
 if(!review)o.catatan=old.catatan||'';
 }
 o.hapus='';return o;
}
// Proyeksi khusus wali kelas. Jangan sertakan isi atau status berkas konseling.
function waliKendali_(s){
 if(!s.peran.includes('Wali Kelas'))throw Error('Hanya untuk wali kelas.');
 const {tp,sem}=lwTindakPeriode_(),today=waktu_().slice(0,10);
 if(!tp||!sem)throw Error('Lengkapi tahun pelajaran dan semester aktif.');
 const rows=t=>baca_(t).filter(x=>x.hapus!=='1');
 const kelas=rows('rombel').filter(r=>r.tp===tp&&r.waliId===s.id&&r.nama).map(r=>({id:r.id,nama:r.nama}));
 if(!kelas.length)return {kelas,tp,sem,today};
 const names=new Set(kelas.map(r=>r.nama)),ids=new Set(kelas.map(r=>r.id));
 const siswa=rows('siswa').filter(x=>names.has(x.kelas)&&(x.status||'Aktif')==='Aktif')
    .map(({id,nama,kelas,nis})=>({id,nama,kelas,nis}));
 const group=new Map(siswa.map(x=>[x.id,x.kelas]));
 const own=x=>group.has(x.siswaId)&&group.get(x.siswaId)===x.kelas;
 const events=t=>rows(t).filter(x=>own(x)&&x.tp===tp&&x.status==='Terverifikasi');
 const tatib=events('tatib').map(({siswaId,tanggal,jenis})=>({siswaId,tanggal,jenis}));
 const prestasi=events('prestasi').map(({siswaId,tanggal,lomba,juara})=>({siswaId,tanggal,lomba,juara}));
 const bina=rows('ksBina').filter(x=>own(x)&&x.tp===tp).map(({id,siswaId,tanggal,kategori,tindakan,status,target,hasil,pj,oleh,versi})=>
   ({id,siswaId,tanggal,kategori,tindakan,status,target,hasil,pj,oleh,versi}));
 const presensi=rows('presensi').filter(x=>own(x)&&x.tanggal===today).map(({siswaId,status})=>({siswaId,status}));
 const subjects=new Map(rows('mapel').map(m=>[m.id,m.nama]));
 const nilai=[];
 for(const x of rows('nilai')){
   if(!ids.has(x.rombelId)||x.tp!==tp||x.sem!==sem)continue;
   const d=JSON.parse(x.data||'{}'),v={},k=kelas.find(r=>r.id===x.rombelId);
   for(const a of siswa)if(a.kelas===k.nama&&Array.isArray(d.v?.[a.id]))v[a.id]=d.v[a.id];
   nilai.push({rid:k.id,nama:subjects.get(x.mapelId)||x.mapelId,v,kol:(d.kol?.length?d.kol.map(c=>c.j):['SLM','SLM','STS','SAS']).map(j=>({j}))});
 }
 return {kelas,tp,sem,today,siswa,presensi,tatib,prestasi,bina,nilai};
}

function ksAgendaAkses_(s,tulis){
 return s.peran.some(p=>['Admin Sistem','Kesiswaan'].includes(p)||(!tulis&&p==='Kepala Sekolah'));
}
function ksAgendaValidasi_(p,s){
 if(!ksAgendaAkses_(s,true))throw Error('Pengelolaan oleh Kesiswaan.');
 const {tp}=lwTindakPeriode_(),id=teks_(p.id,80),all=baca_('ksAgenda'),old=all.find(x=>x.id===id);
 if(!tp||!/^kag[a-z0-9]+$/i.test(id)||old&&(old.tp!==tp||old.hapus==='1'))throw Error('Agenda tidak aktif.');
 if(String(old?.versi||'')!==String(p.versi||''))throw Error('Agenda berubah. Muat ulang.');
 const x={id,tp,versi:String(Number(old?.versi||0)+1),hapus:''};
 for(const k of ['jenis','sumber','judul','tanggal','lokasi','pj','izin','status','hasil','lanjut','lpj'])
   x[k]=teks_(p[k],['hasil','lanjut'].includes(k)?1500:200);
 const flow={Rencana:['Rencana','Berjalan','Batal'],Berjalan:['Berjalan','Selesai','Batal'],Selesai:['Selesai'],Batal:['Batal']};
 if(!(old?flow[old.status]:['Rencana']).includes(x.status))throw Error('Periksa urutan status agenda.');
 if(!['OSIS','Ekskul','Kesiswaan'].includes(x.jenis)||!x.judul||!x.pj||!x.lokasi||!tanggalSah_(x.tanggal))throw Error('Lengkapi jenis, judul, tanggal, lokasi dan penanggung jawab.');
 const year=Number(tp.slice(0,4));
 if(x.tanggal<year+'-07-01'||x.tanggal>(year+1)+'-06-30')throw Error('Tanggal di luar tahun pelajaran aktif.');
 for(const k of ['target','anggaran','peserta','biaya']){
   x[k]=teks_(p[k],14);
   if(x[k]&&!/^\d+$/.test(x[k]))throw Error('Jumlah dan biaya harus bilangan bulat nonnegatif.');
 }
 if(!Number(x.target)||!x.anggaran)throw Error('Isi target peserta dan anggaran, termasuk 0 jika tanpa biaya.');
 const running=['Berjalan','Selesai'].includes(x.status);
 if(old&&old.status!=='Rencana'&&['jenis','sumber','judul','tanggal','lokasi','pj','target','anggaran','izin'].some(k=>x[k]!==String(old[k]??'')))throw Error('Rencana sudah dikunci.');
 if(!old||old.status==='Rencana'){
   if(x.jenis==='Kesiswaan')x.sumber='';
   else if(!baca_(x.jenis==='OSIS'?'proker':'ekskul').some(r=>r.id===x.sumber&&r.hapus!=='1'&&(x.jenis!=='OSIS'||r.tp===tp&&r.status!=='Batal')))throw Error('Pilih program atau ekskul aktif.');
 }
 if(x.izin&&x.status!=='Batal'){
   const izin=baca_('alur').find(a=>a.id===x.izin&&a.jenis==='Izin kegiatan siswa'&&a.hapus!=='1');
   if(!izin||running&&izin.status!=='Disetujui')throw Error('Periksa persetujuan izin kegiatan siswa.');
   if(all.some(a=>a.id!==id&&a.izin===x.izin&&a.hapus!=='1'&&a.status!=='Batal'))throw Error('Izin sudah terhubung ke agenda lain.');
 }
 if(running&&(!x.izin||x.tanggal>waktu_().slice(0,10)))throw Error('Perlu izin disetujui dan tanggal pelaksanaan sudah tiba.');
 if(x.status==='Selesai'&&(!x.peserta||!x.biaya||!x.hasil||!x.lanjut||!x.lpj))throw Error('Lengkapi realisasi, evaluasi, tindak lanjut dan referensi LPJ.');
 if(x.status==='Batal'&&!x.hasil)throw Error('Isi alasan pembatalan.');
 return x;
}

function ksAgendaIzin_(p,s){
 if(!ksAgendaAkses_(s,true))throw Error('Pengelolaan oleh Kesiswaan.');
 const x=baca_('ksAgenda').find(r=>r.id===p.id&&r.hapus!=='1');
 if(!x||x.tp!==lwTindakPeriode_().tp||x.izin||x.status!=='Rencana'||String(x.versi)!==String(p.versi))
   throw Error('Rencana berubah atau sudah memiliki izin. Muat ulang.');
 // Kunci stabil mencegah pengajuan ganda jika penulisan tabel kedua perlu diulang.
 const id='izin-'+x.id+'-'+x.versi,jenis='Izin kegiatan siswa';
 const prev=baca_('alur').find(r=>r.id===id);
 if(prev){
   if(prev.hapus==='1'||prev.jenis!==jenis||prev.pengaju!==s.id)throw Error('Periksa pengajuan terdahulu.');
 }else{
   const rows=validasiAlur_([{id,jenis,judul:p.judul,isi:p.isi,refDok:p.refDok}],s);
   upsert_('alur',rows,s.nama);
 }
 const row={...x,izin:id,versi:String(Number(x.versi)+1)};
 upsert_('ksAgenda',[row],s.nama);return row;
}

// Rapor cetak disimpan terpisah dari buku nilai dan biodata.
function raporSemester_(p,s,save){
 const {tp,sem}=lwTindakPeriode_(),rid=String(p.rid||'');
 if(!tp||!sem||p.tp!==tp||p.sem!==sem)throw Error('Periode berubah. Muat ulang data.');
 const r=baca_('rombel').find(x=>x.id===rid&&x.tp===tp&&x.hapus!=='1');
 const has=k=>s.peran.includes(k);
 if(!r||!(has('Kurikulum')||has('Admin Sistem')||has('Wali Kelas')&&r.waliId===s.id||!save&&has('Kepala Sekolah')))throw Error('Rapor di luar kewenangan Anda.');
 const students=baca_('siswa').filter(x=>x.hapus!=='1'&&(x.status||'Aktif')==='Aktif'&&x.kelas===r.nama)
   .map(({id,nama,nis,nisn})=>({id,nama,nis,nisn}));
 const ids=new Set(students.map(x=>x.id));
 const prior=baca_('raporSemester').filter(x=>x.tp===tp&&x.sem===sem&&x.rombelId===rid&&x.hapus!=='1');
 const version=String(prior.find(x=>!x.siswaId)?.versi||'');
 if(!save)return {ok:true,students,version,rows:prior.filter(x=>!x.siswaId||ids.has(x.siswaId)).map(x=>({sid:x.siswaId,data:JSON.parse(x.data)}))};
 if(version!==p.version)throw Error('Rapor kelas telah diubah pengguna lain. Unduh salinan sebelum memuat ulang.');
 if(!Array.isArray(p.rows)||p.rows.length>students.length)throw Error('Jumlah rapor tidak valid.');
 const next=String(Number(version)+1),seen=new Set();
 function record(sid,fields){
   const data=JSON.stringify(fields);
   if(data.length>45000)throw Error('Isi rapor terlalu panjang.');
   return {id:'rs|'+[tp,sem,rid,sid].map(encodeURIComponent).join('|'),tp,sem,rombelId:rid,siswaId:sid,data,versi:next,hapus:''};
 }
 function pick(obj,keys,n){
   const out={};for(const k of keys)out[k]=teks_(obj[k],n,k);
   return out;
 }
 const meta=pick(p.meta,['sekolah','alamat','fase','kota','tanggal','wali','nip','kepsek','nipKS'],240);
 if(meta.tanggal&&!tanggalSah_(meta.tanggal))throw Error('Tanggal rapor tidak valid.');
 const rows=p.rows.map(({sid,data})=>{
   if(!ids.has(sid)||seen.has(sid))throw Error('Siswa ganda atau di luar kelas.');
   seen.add(sid);
   const o=pick(data,['koku','catatan','tanggapan'],2400);
   for(const k of ['sakit','izin','alpa']){
     o[k]=teks_(data[k],3);
     if(o[k]&&!/^\d+$/.test(o[k]))throw Error('Jumlah hari tidak valid.');
   }
   if(!Array.isArray(data.mapel)||!data.mapel.length||data.mapel.length>40||!Array.isArray(data.eks)||data.eks.length>15)throw Error('Periksa daftar mapel atau ekskul.');
   const names=new Set();
   o.mapel=data.mapel.map(m=>{
     const nama=teks_(m.nama,160),nilai=teks_(m.nilai,6);
     if(!nama||names.has(nama.toLowerCase()))throw Error('Nama mapel kosong atau ganda.');
     names.add(nama.toLowerCase());
     if(nilai&&(!/^\d{1,3}(\.\d{1,2})?$/.test(nilai)||Number(nilai)>100))throw Error('Nilai harus 0–100.');
     return {nama,nilai,capaian:teks_(m.capaian,3000)};
   });
   o.eks=data.eks.map(x=>pick(x,['nama','ket'],800));
   return record(sid,o);
 });
 rows.push(record('',meta));
 upsert_('raporSemester',rows,s.nama);
 return {ok:true,version:next,count:seen.size};
}

// Satu baris per JP. Seluruh blok diverifikasi sebelum ada penulisan.
function simpanJP_(p,s) {
  const {tp,sem}=lwTindakPeriode_(), t=p.tanggal, rid=p.rid;
  const aktif=k=>baca_(k).filter(x=>x.hapus!=='1');
  if(!s.peran.some(k=>['Guru','Wali Kelas','Kurikulum'].includes(k))) throw Error('Peran tidak sesuai.');
  if(!tp||!sem||p.tp!==tp||p.sem!==sem||t!==Utilities.formatDate(new Date(),TZ,'yyyy-MM-dd')) throw Error('Konfirmasi hanya untuk jadwal hari ini.');
  const hari=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'][new Date(t+'T00:00:00Z').getUTCDay()];
  if(liburRI_(t)||aktif('kalender').some(k=>k.jenis==='Libur'&&k.mulai<=t&&(k.selesai||k.mulai)>=t)) throw Error('Hari libur.');
  const r=aktif('rombel').find(x=>x.tp===tp&&x.id===rid);
  if(!r||!r.nama||!Array.isArray(p.jam)||!p.jam.length||p.jam.length>30) throw Error('Kelas atau jam tidak valid.');
  const jadwal=jadwalTanggal_(t,tp,sem).filter(x=>x.hari===hari&&x.rombelId===rid);
  const pg=aktif('pengganti').filter(x=>x.tanggal===t&&x.rombelId===rid);
  const absenGuru=new Set(aktif('absenGuru').filter(x=>x.tanggal===t).map(x=>x.guruId));
  const lama=new Map(aktif('konfirmasiJP').map(x=>[x.id,x]));
  const ids=aktif('siswa').filter(x=>(x.status||'Aktif')==='Aktif'&&x.kelas===r.nama).map(x=>x.id).sort();
  const harian=new Map(aktif('presensi').filter(x=>x.tanggal===t).map(x=>[x.siswaId,x.status]));
  const izin=baca_('pulang').filter(r=>r.tp===tp&&r.sem===sem&&r.tanggal===t);
  const izinAwal=plIzin_(izin,t,rid,p.jam[0]);
  if(p.jam.some(j=>JSON.stringify(plIzin_(izin,t,rid,j))!==JSON.stringify(izinAwal)))throw Error('Izin pulang berubah. Muat ulang data.');
  const dasar=ids.map(id=>[id,['S','I','A','D'].includes(harian.get(id))?harian.get(id):izinAwal.includes(id)?'I':harian.get(id)||'']);
  if(!ids.length||JSON.stringify(dasar)!==JSON.stringify(p.dasar)) throw Error('Data siswa atau presensi berubah. Muat ulang dahulu.');
  const absen=new Map(dasar.filter(([,v])=>['S','I','A','D'].includes(v)));
  if(!Array.isArray(p.ubah)||p.ubah.length>ids.length) throw Error('Perubahan tidak valid.');
  for(const [id,v] of p.ubah){
    if(!ids.includes(id)||!['H','S','I','D','X','A'].includes(v)) throw Error('Siswa atau status tidak valid.');
    if(v==='H') absen.delete(id); else absen.set(id,v);
  }
  let asal;
  const rows=p.jam.map((j,i)=>{
    if(!Number.isInteger(j)||!jpSah_(hari,j)||(i&&j!==p.jam[i-1]+1)) throw Error('Jam harus berurutan.');
    const x=jadwal.find(a=>+a.jam===j);
    if(!x||!x.mapelId||x.mapelId!==p.mid||(i&&asal!==x.guruId)) throw Error('Jadwal berubah.');
    asal=x.guruId;
    const g=pg.find(a=>+a.jam===j&&a.guruId===asal&&a.mapelId===x.mapelId);
    if((g?.penggantiId||asal)!==s.id||absenGuru.has(s.id)) throw Error('Bukan jadwal mengajar Anda.');
    const id=[t,rid,j].join('|'), old=lama.get(id);
    if((old?.versi||'')!==p.versi?.[i]) throw Error('Konfirmasi berubah. Muat ulang dahulu.');
    return {id,tanggal:t,jam:String(j),rombelId:rid,mapelId:x.mapelId,guruId:s.id,absen:JSON.stringify([...absen]),versi:String(+(old?.versi||0)+1),hapus:''};
  });
  upsert_('konfirmasiJP',rows,s.nama);
  return rows;
}

function cekPiketJP_(t,rows,s){
  if(t==='pengganti')validasiPenggantiKur_(rows);
  const pengelola=s.peran.some(k=>['Admin Sistem','Kurikulum','Kesiswaan','Kepala Sekolah'].includes(k));
  if(t!=='presensi'&&pengelola)return;
  const {tp,sem}=lwTindakPeriode_();
  const tugas=baca_('tt').filter(a=>a.hapus!=='1'&&a.tp===tp&&a.sem===sem&&a.guruId===s.id&&a.kategori==='Piket Harian');
  const kelas=new Set(baca_('rombel').filter(a=>a.hapus!=='1'&&a.tp===tp&&a.waliId===s.id).map(a=>a.nama));
  const siswa=new Map(baca_('siswa').filter(a=>a.hapus!=='1').map(a=>[a.id,a.kelas]));
  const lama=t==='presensi'?new Map(baca_('presensi').map(x=>[x.id,x])):new Map(), seen=new Set();
  for(const a of rows){
    const hari=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'][new Date(a.tanggal+'T00:00:00Z').getUTCDay()];
    const piket=tugas.some(x=>x.jenis==='Piket Hari '+hari);
    const wali=t==='presensi'&&s.peran.includes('Wali Kelas')&&kelas.has(siswa.get(a.siswaId))&&siswa.get(a.siswaId)===a.kelas;
    const id=t==='presensi'?a.siswaId:t==='pengganti'?a.rombelId+'|'+a.jam:a.guruId;
    if(!/^\d{4}-\d\d-\d\d$/.test(a.tanggal)||a.id!==a.tanggal+'|'+id||(!pengelola&&!wali&&!piket))throw Error('Di luar tugas piket atau kelas binaan.');
    if(t==='presensi'){
      if(!tanggalSah_(a.tanggal)||!siswa.has(a.siswaId)||siswa.get(a.siswaId)!==a.kelas||seen.has(a.id))throw Error('Siswa, kelas, tanggal atau ID presensi tidak valid.');
      seen.add(a.id);
      if(a.hapus!=='1'&&!['A','S','I','D','T'].includes(a.status))throw Error('Status harian tidak valid.');
      const old=lama.get(a.id);
      // Petugas piket hanya melengkapi catatan kosong atau memperbaiki catatannya sendiri.
      // Wali kelas berwenang mengoreksi kelas binaan; pengelola berwenang untuk koreksi resmi.
      if(!pengelola&&!wali&&old&&old.hapus!=='1'&&
        (old.pencatat!==s.nama||(old.ubahOleh||old.inputOleh)!==s.nama))
        throw Error('Presensi sudah dicatat petugas lain atau wali kelas. Muat ulang; koordinasikan koreksi dengan wali kelas.');
      if(!pengelola&&!wali&&a.hapus==='1'&&(!old||old.hapus==='1'))throw Error('Tidak ada catatan piket yang dapat dibatalkan.');
      a.pencatat=s.nama; // identitas dari autentikasi, bukan input klien
    }
  }
}

// Dipanggil dalam kunci penulisan piket, termasuk saat dua petugas bekerja bersamaan.

// Validasi satu permintaan utuh, di dalam kunci penulisan. Konflik lama di luar slot
// yang diubah tetap dapat dibenahi bertahap; tidak membuat konflik baru.

// BEGIN JADWAL BATAS
// Fungsi murni bersama Apps Script dan browser. Tidak mengakses data siswa.
function jbNormal(raw){
  if(raw==null)raw={};
  if(typeof raw!=='object'||Array.isArray(raw))throw Error('Format batasan jadwal tidak valid.');
  const min=raw.minKosong==null?1:Number(raw.minKosong);
  if(!Number.isInteger(min)||min<0||min>12)throw Error('Minimal JP kosong harus 0–12.');
  const batas=(v,label)=>{const n=v==null?0:Number(v);if(!Number.isInteger(n)||n<0||n>12)throw Error(label+' harus 0–12.');return n;};
  const maxHarian=batas(raw.maxHarian,'Maksimal JP harian'),maxUrut=batas(raw.maxUrut,'Maksimal JP berturut-turut');
  const daftar=raw.guru==null?[]:raw.guru;
  if(!Array.isArray(daftar)||daftar.length>500)throw Error('Daftar guru tidak valid.');
  const ids=new Set(),guru=daftar.map(r=>{
    if(!r||typeof r.id!=='string'||!r.id||r.id.length>100||ids.has(r.id)||!Array.isArray(r.slot)||r.slot.length>60)throw Error('Batasan guru tidak valid atau ganda.');
    ids.add(r.id);const seen=new Set();
    const slot=r.slot.map(a=>{
      if(!Array.isArray(a)||a.length!==3||!['Senin','Selasa','Rabu','Kamis','Jumat'].includes(a[0])||!Number.isInteger(a[1])||a[1]<1||a[1]>12||!['wajib','preferensi'].includes(a[2]))throw Error('Batasan hari/JP tidak valid.');
      const k=a[0]+'|'+a[1];if(seen.has(k))throw Error('Slot batasan ganda.');seen.add(k);return a.slice();
    });
    return {id:r.id,slot,maxHarian:batas(r.maxHarian,'Maksimal JP harian guru'),maxUrut:batas(r.maxUrut,'Maksimal JP berturut-turut guru')};
  });
  const locks=raw.kunci==null?[]:raw.kunci;
  if(!Array.isArray(locks)||locks.length>1500)throw Error('Daftar slot terkunci tidak valid.');
  const ls=new Set(),kunci=locks.map(x=>{
    if(!Array.isArray(x)||x.length!==5||typeof x[0]!=='string'||!x[0]||!['Senin','Selasa','Rabu','Kamis','Jumat'].includes(x[1])||!Number.isInteger(x[2])||x[2]<1||x[2]>12||x.slice(3).some(v=>typeof v!=='string'||!v)||x.some(v=>String(v).length>150))throw Error('Slot terkunci tidak valid.');
    const k=x.slice(0,3).join('|');if(ls.has(k))throw Error('Slot terkunci ganda.');ls.add(k);return x.slice();
  });
  const rata=raw.rata==null?2:Number(raw.rata),jeda=raw.jeda==null?2:Number(raw.jeda);
  if(![0,1,2,3].includes(rata)||![0,1,2,3].includes(jeda))throw Error('Prioritas pemerataan dan jeda harus 0–3.');
  const ex=raw.piketKecuali??[];
  if(!Array.isArray(ex)||ex.length>500||ex.some(x=>typeof x!=='string'||!x||x.length>150))throw Error('Daftar pengecualian piket tidak valid.');
  return {minKosong:min,maxHarian,maxUrut,guru,kunci,rata,jeda,piketKecuali:[...new Set(ex)]};
}
function jbKunci(tp,sem){return 'jadwalBatas|'+tp+'|'+sem;}
function jbModel(raw,hari){
  const r=jbNormal(raw),m=new Map(),gmap=new Map(r.guru.map(g=>[g.id,g]));
  const piket=new Set((raw?.piketAktif||[]).map(x=>x.id+'|'+x.h));r.piketAktif=raw?.piketAktif||[];
  for(const g of r.guru)for(const a of g.slot)m.set([g.id,a[0],a[1]].join('|'),a[2]);
  return {r,hari,mode:(g,h,j)=>m.get([g,h,j].join('|'))||'',cap:(h,g)=>Math.min(Math.max(0,hari[h]||0),r.maxHarian||Infinity,gmap.get(g)?.maxHarian||Infinity,piket.has(g+'|'+h)?5:Infinity),urut:g=>Math.min(r.maxUrut||Infinity,gmap.get(g)?.maxUrut||Infinity)};
}
function jbAudit(rows,raw,hari){
  const M=jbModel(raw,hari),count=new Map(),slots=new Map(),hard=[],soft=[];
  for(const x of rows){
    if(x.hapus==='1')continue;
    const g=x.guruId,h=x.hari,j=Number(x.jam),k=g+'|'+h;
    count.set(k,(count.get(k)||0)+1);const seq=slots.get(k)||[];seq.push(j);slots.set(k,seq);
    if(!hari[h]||j<1||j>hari[h])hard.push({g,h,j,jenis:'JP di luar waktu aktif'});
    else if(M.mode(g,h,j)==='wajib')hard.push({g,h,j,jenis:'Wajib kosong'});
    else if(M.mode(g,h,j)==='preferensi')soft.push({g,h,j,jenis:'Diusahakan kosong'});
  }
  for(const [k,n] of count){const [g,h]=k.split('|');
    if(n>Math.max(0,(hari[h]||0)-M.r.minKosong))soft.push({g,h,jenis:'Minimal JP kosong belum terpenuhi'});
    if(n>M.cap(h,g))hard.push({g,h,jenis:'Melebihi batas JP harian'});
    if(jbRun(slots.get(k))>M.urut(g))hard.push({g,h,jenis:'Melebihi batas JP berturut-turut'});
  }
  return {hard,soft};
}
function jbRun(js){let best=0,n=0,prev=-99;for(const j of [...new Set(js)].sort((a,b)=>a-b)){n=j===prev+1?n+1:1;best=Math.max(best,n);prev=j;}return best;}
function jbSlotKey(r){return [r.rombelId,r.hari,Number(r.jam)].join('|');}
function jbLockMap(raw){return new Map(jbNormal(raw).kunci.map(a=>[a.slice(0,3).join('|'),a.slice(3).join('|')]));}
function jbLockedRows(rows,raw){
  const m=jbLockMap(raw),found=new Set(),out=[];
  for(const x of rows){const k=jbSlotKey(x);if(x.hapus==='1'||!m.has(k))continue;
    if(found.has(k)||m.get(k)!==[x.guruId,x.mapelId].join('|'))throw Error('Isi jadwal terkunci tidak sesuai. Periksa kunci terlebih dahulu.');
    found.add(k);out.push(x);
  }
  if(found.size!==m.size)throw Error('Ada slot terkunci yang hilang. Periksa kunci terlebih dahulu.');
  return out;
}
// Pola pertemuan wajib pada alokasi mingguan 3–6 JP per kelas, guru, mapel.
function jbPola(n){return ({3:[3],4:[2,2],5:[3,2],6:[3,3]})[Number(n)]||null;}
// Pertemuan lama yang utuh dapat dipertahankan. Pertemuan parsial tidak
// dianggap selesai; penyusun meminta perbaikan/penyusunan ulang.
function jbSisaPola(n,rows){
  const pola=jbPola(n);if(!pola)return null;
  const per=new Map();
  for(const x of rows){if(x.hapus==='1')continue;const a=per.get(x.hari)||[];a.push(Number(x.jam));per.set(x.hari,a);}
  const sisa=pola.slice();
  for(const a of per.values()){
    a.sort((a,b)=>a-b);
    const i=sisa.indexOf(a.length);
    if(i<0||a.some((j,k)=>!Number.isInteger(j)||j!==a[0]+k))return {ok:false,sisa:[],hari:[...per.keys()]};
    sisa.splice(i,1);
  }
  return {ok:true,sisa,hari:[...per.keys()]};
}
function jbPolaAudit(rows,T){
  const group=new Map();
  for(const x of rows){if(x.hapus==='1')continue;const k=[x.rombelId,x.guruId,x.mapelId].join('|');if(!jbPola(T[k]))continue;const a=group.get(k)||[];a.push(x);group.set(k,a);}
  return Object.entries(T).filter(([k,n])=>jbPola(n)).map(([k,n])=>{const p=jbSisaPola(n,group.get(k)||[]);return {k,n,pola:jbPola(n),ok:p.ok,sisa:p.sisa,complete:p.ok&&!p.sisa.length};});
}
// Ukuran kualitas berdasarkan nomor JP, tidak menghitung istirahat atau waktu sebelum/sesudah mengajar.
function jbJeda(seq){const a=[...new Set(seq)].sort((a,b)=>a-b);return a.length?a.at(-1)-a[0]+1-a.length:0;}
function jbKualitas(rows,raw,hari){
  const M=jbModel(raw,hari),by=new Map();
  for(const x of rows){if(x.hapus==='1')continue;const d=by.get(x.guruId)||new Map(),s=d.get(x.hari)||[];s.push(Number(x.jam));d.set(x.hari,s);by.set(x.guruId,d);}
  let rata=0,jeda=0,jedaMax=0,bebanMax=0;
  const guru=[];
  for(const [g,d] of by){
    const harian=Object.keys(hari).filter(h=>hari[h]>0).map(h=>{
      const seq=[...new Set(d.get(h)||[])],n=seq.length;
      // Hari yang sama sekali tidak tersedia tidak dihitung dalam pemerataan.
      const tersedia=Array.from({length:hari[h]},(_,i)=>i+1).some(j=>M.mode(g,h,j)!=='wajib')&&M.cap(h,g)>0;
      return {h,n,jeda:jbJeda(seq),tersedia};
    });
    const aktif=harian.filter(x=>x.tersedia),total=harian.reduce((s,x)=>s+x.n,0),avg=aktif.length?total/aktif.length:0;
    const variance=aktif.reduce((s,x)=>s+(x.n-avg)**2,0);
    const gaps=harian.reduce((s,x)=>s+x.jeda,0);
    const peak=Math.max(0,...harian.map(x=>x.n)),gapPeak=Math.max(0,...harian.map(x=>x.jeda));
    rata+=variance;jeda+=gaps;jedaMax=Math.max(jedaMax,gapPeak);bebanMax=Math.max(bebanMax,peak);
    guru.push({g,total,harian,variance,gaps,peak,gapPeak});
  }
  return {rata:Math.round(rata*100)/100,jeda,jedaMax,bebanMax,skor:Math.round((M.r.rata*rata+M.r.jeda*jeda*3)*100)/100,guru};
}
function jbBanding(a,b){return a.gagal-b.gagal||a.penalti-b.penalti||a.kualitas.skor-b.kualitas.skor;}
function jbAlternatif(list,candidate,limit=3){
  const sig=candidate.add.map(x=>[x.r,x.h,x.j,x.g,x.m].join('|')).sort().join(';');
  if(list.some(x=>x.sig===sig))return list;
  return [...list,{...candidate,sig}].sort(jbBanding).slice(0,limit);
}

// Perbaikan lokal setelah greedy: pindahkan blok utuh, bukan menghapus JP.
// Setiap percobaan yang gagal dipulihkan. Baris tetap/terkunci tidak dapat digeser.
function jbRepair(candidate,tetap,T,raw,hari,maxH,deadline){
  if(!candidate.gagal)return candidate;
  const M=jbModel(raw,hari),H=Object.keys(hari).filter(h=>hari[h]>0),cells=new Map(),teachers=new Map(),blocks=[],trail=[];
  const ck=(r,h,j)=>[r,h,j].join('|'),gk=(g,h,j)=>[g,h,j].join('|'),tk=b=>[b.r,b.g,b.m].join('|');
  const apply=(b,pos)=>{
    if(b.pos)for(let d=0;d<b.len;d++){cells.delete(ck(b.r,b.pos.h,b.pos.j+d));teachers.delete(gk(b.g,b.pos.h,b.pos.j+d));}
    b.pos=pos;
    if(pos)for(let d=0;d<b.len;d++){cells.set(ck(b.r,pos.h,pos.j+d),b);teachers.set(gk(b.g,pos.h,pos.j+d),b);}
  };
  const set=(b,pos)=>{trail.push([b,b.pos]);apply(b,pos);};
  const rollback=n=>{while(trail.length>n){const [b,pos]=trail.pop();apply(b,pos);}};
  for(const x of tetap){const b={r:x.rombelId,g:x.guruId,m:x.mapelId,len:1,fixed:true,pos:null};blocks.push(b);apply(b,{h:x.hari,j:+x.jam});}
  const grouped=new Map();
  for(const x of candidate.add){const k=[x.r,x.g,x.m,x.h].join('|'),arr=grouped.get(k)||[];arr.push(x);grouped.set(k,arr);}
  for(const a of grouped.values()){
    a.sort((x,y)=>x.j-y.j);let b;
    for(const x of a){if(b&&x.j===b.pos.j+b.len){const pos=b.pos;apply(b,null);b.len++;apply(b,pos);}else{b={r:x.r,g:x.g,m:x.m,len:1,pos:null};blocks.push(b);apply(b,{h:x.h,j:x.j});}}
  }
  const hardSlot=(b,h,j)=>{for(let d=0;d<b.len;d++)if(M.mode(b.g,h,j+d)==='wajib')return false;return true;};
  const can=(b,h,j)=>{
    if(!hardSlot(b,h,j))return false;
    const seq=[];let same=0;
    for(let n=1;n<=hari[h];n++){
      if(teachers.has(gk(b.g,h,n)))seq.push(n);
      const x=cells.get(ck(b.r,h,n));if(x?.m===b.m)same++;
    }
    if(jbPola(T[tk(b)])?same>0:same+b.len>maxH)return false;
    if(seq.length+b.len>M.cap(h,b.g))return false;
    for(let d=0;d<b.len;d++){if(cells.has(ck(b.r,h,j+d))||teachers.has(gk(b.g,h,j+d)))return false;seq.push(j+d);}
    return jbRun(seq)<=M.urut(b.g);
  };
  function options(b,depth,forbid){
    const out=[];
    for(const h of H)for(let j=1;j+b.len-1<=hari[h];j++){
      if(!hardSlot(b,h,j))continue;
      const hit=new Set();let pref=0;
      for(let d=0;d<b.len;d++){
        const c=cells.get(ck(b.r,h,j+d)),g=teachers.get(gk(b.g,h,j+d));if(c)hit.add(c);if(g)hit.add(g);
        if(M.mode(b.g,h,j+d)==='preferensi')pref++;
      }
      if(jbPola(T[tk(b)]))for(let n=1;n<=hari[h];n++){const x=cells.get(ck(b.r,h,n));if(x?.m===b.m)hit.add(x);}
      if(hit.size>(depth>0?2:0)||[...hit].some(x=>x.fixed||forbid.has(x)))continue;
      if(!hit.size&&!can(b,h,j))continue;
      out.push({h,j,hit:[...hit],score:hit.size*100+pref*30+Math.random()*4});
    }
    return out.sort((a,b)=>a.score-b.score);
  }
  function place(b,depth,forbid){
    if(Date.now()>=deadline)return false;
    const opts=options(b,depth,forbid);
    for(const o of opts.slice(0,depth>0?22:40)){
      if(Date.now()>=deadline)return false;
      const mark=trail.length;
      for(const x of o.hit)set(x,null);
      if(!can(b,o.h,o.j)){rollback(mark);continue;}
      set(b,{h:o.h,j:o.j});
      const f=new Set(forbid);f.add(b);let ok=true;
      for(const x of o.hit.sort((a,b)=>b.len-a.len)){
        if(!place(x,depth-1,f)){ok=false;break;}f.add(x);
      }
      if(ok)return true;
      rollback(mark);
    }
    return false;
  }
  const missing=[];
  for(const [k,n] of Object.entries(T)){
    const [r,g,m]=k.split('|'),have=blocks.filter(b=>tk(b)===k&&b.pos);
    const rows=have.flatMap(b=>Array.from({length:b.len},(_,d)=>({hari:b.pos.h,jam:b.pos.j+d})));
    const p=jbSisaPola(n,rows);
    const left=p?(p.ok?p.sisa:[]):Array(Math.max(0,n-rows.length)).fill(1);
    for(const len of left)missing.push({r,g,m,len,pos:null});
  }
  // Dahulukan blok panjang. Coba rantai relokasi lebih dalam hanya untuk sisa blok.
  missing.sort((a,b)=>b.len-a.len);
  for(let pass=0;pass<3&&Date.now()<deadline;pass++){
    for(const b of missing){if(b.pos||Date.now()>=deadline)continue;const mark=trail.length;
      if(place(b,pass+1,new Set())){blocks.push(b);trail.length=0;}else rollback(mark);
    }
  }
  const add=blocks.filter(b=>!b.fixed&&b.pos).flatMap(b=>Array.from({length:b.len},(_,d)=>({r:b.r,g:b.g,m:b.m,h:b.pos.h,j:b.pos.j+d})));
  const hasil=tetap.concat(add.map(x=>({rombelId:x.r,guruId:x.g,mapelId:x.m,hari:x.h,jam:x.j})));
  const audit=jbAudit(hasil,raw,hari);
  if(audit.hard.length||jbPolaAudit(hasil,T).some(x=>!x.ok))return candidate;
  const gagal=candidate.gagal+candidate.add.length-add.length;
  if(gagal<0)return candidate;
  const next={...candidate,add,gagal,penalti:audit.soft.length,kualitas:jbKualitas(hasil,raw,hari),diperbaiki:candidate.gagal-gagal};
  return jbBanding(next,candidate)<0?next:candidate;
}

/* Jadwal padat: seluruh JP kelas terisi (mis. 41 dari 41), sehingga penyusunan bertahap mudah buntu.
 * Tiap kelas lebih dulu dibuat penuh dan sah polanya, lalu blok ditukar di dalam kelas yang sama
 * sampai bentrok guru dan pelanggaran batasan habis. Slot terkunci tidak pernah digeser.
 * Mengembalikan kandidat tanpa bentrok; blok yang masih bentrok dilepas dan dihitung kurang. */
function jbPadat(tetap,T,raw,hari,maxH,blok,deadline){
  const M=jbModel(raw,hari),H=Object.keys(hari).filter(h=>hari[h]>0),HN=H.map(h=>hari[h]),acak=n=>Math.floor(Math.random()*n);
  const awal=[];let tot=0;for(const n of HN){awal.push(tot);tot+=n;}
  const gid=new Map(),guru=[],idx=g=>{if(!gid.has(g)){gid.set(g,guru.length);guru.push(g);}return gid.get(g);};
  const punya=new Map(),kelas=new Map();
  for(const x of tetap){const k=[x.rombelId,x.guruId,x.mapelId].join('|');if(!punya.has(k))punya.set(k,[]);punya.get(k).push(x);idx(x.guruId);}
  const K=r=>{if(!kelas.has(r))kelas.set(r,{r,blok:[],bins:[],isi:new Set(),mh:new Map()});return kelas.get(r);};
  for(const x of tetap){const c=K(x.rombelId),d=H.indexOf(x.hari);if(d<0)return null;c.isi.add(awal[d]+ +x.jam-1);const k=x.mapelId+'|'+d;c.mh.set(k,(c.mh.get(k)||0)+1);}
  for(const [k,n] of Object.entries(T)){
    const [r,g,m]=k.split('|'),ada=punya.get(k)||[],p=jbSisaPola(n,ada);let len;
    if(p){if(!p.ok)return null;len=p.sisa;}
    else{let s=Math.max(0,n-ada.length);len=[];while(blok&&s>=2&&maxH>=2){len.push(2);s-=2;}while(s-->0)len.push(1);}
    for(const l of len)K(r).blok.push({g:idx(g),gn:g,m,len:l,pola:!!p});
  }
  const G=guru.length,occ=Array.from({length:G},()=>new Int16Array(tot));
  for(const x of tetap)occ[gid.get(x.guruId)][awal[H.indexOf(x.hari)]+ +x.jam-1]++;
  const wajib=guru.map(g=>H.flatMap((h,d)=>Array.from({length:HN[d]},(_,j)=>{const v=M.mode(g,h,j+1);return v==='wajib'?2:v==='preferensi'?1:0;})));
  const cap=guru.map(g=>H.map(h=>M.cap(h,g))),urut=guru.map(g=>M.urut(g));
  const boleh=(c,b,d,tambah)=>{const n=c.mh.get(b.m+'|'+d)||0;return b.pola?n===0:n+(tambah||b.len)<=maxH;};
  // Ruang kosong kelas dibagi menurut slot terkunci; tiap ruang diisi pas oleh blok dan JP kosong.
  for(const c of kelas.values()){
    H.forEach((h,d)=>{let s=-1;for(let j=0;j<=HN[d];j++){const penuh=j===HN[d]||c.isi.has(awal[d]+j);if(!penuh&&s<0)s=j;if(penuh&&s>=0){c.bins.push({d,s:awal[d]+s,cap:j-s,isi:[]});s=-1;}}});
    const B=c.blok.slice(),mh0=new Map(c.mh);let jadi=false;
    if(B.reduce((n,b)=>n+b.len,0)>c.bins.reduce((n,b)=>n+b.cap,0))return null;
    for(let coba=0;coba<40&&!jadi;coba++){
      c.mh=new Map(mh0);c.bins.forEach(b=>{b.isi=[];b.sisa=b.cap;});
      B.sort((x,y)=>y.len-x.len||Math.random()-.5);let langkah=0;
      const isi=i=>{
        if(i===B.length)return true;if(++langkah>4000)return false;
        const b=B[i],calon=c.bins.filter(z=>z.sisa>=b.len&&boleh(c,b,z.d)).sort(()=>Math.random()-.5);
        for(const z of calon){const k=b.m+'|'+z.d;z.sisa-=b.len;z.isi.push(b);c.mh.set(k,(c.mh.get(k)||0)+b.len);
          if(isi(i+1))return true;
          z.sisa+=b.len;z.isi.pop();c.mh.set(k,c.mh.get(k)-b.len);}
        return false;
      };
      jadi=isi(0);
    }
    if(!jadi)return null;
    c.bins.forEach(b=>{while(b.sisa-->0)b.isi.push({g:-1,m:'',len:1});b.isi.sort(()=>Math.random()-.5);});
    c.bins=c.bins.filter(b=>b.isi.length);
  }
  const taruh=(b,v)=>{let p=b.s;for(const x of b.isi){if(x.g>=0)for(let i=0;i<x.len;i++)occ[x.g][p+i]+=v;p+=x.len;}};
  const C=[...kelas.values()].filter(c=>c.bins.some(b=>b.isi.length>1)||c.bins.length>1);
  for(const c of kelas.values())for(const b of c.bins)taruh(b,1);
  const keras=new Float64Array(G),lunak=new Float64Array(G);
  const nilai=g=>{ // [pelanggaran, mutu]
    const o=occ[g],w=wajib[g];let k=0,l=0;
    for(let d=0;d<H.length;d++){let n=0,run=0,best=0,a=-1,z=-1;
      for(let j=0;j<HN[d];j++){const p=awal[d]+j,v=o[p];
        if(v){n+=v;run++;if(run>best)best=run;if(a<0)a=j;z=j;if(v>1)k+=v-1;if(w[p]===2)k+=v;else if(w[p]===1)l+=30;}else run=0;}
      if(n>cap[g][d])k+=n-cap[g][d];if(best>urut[g])k+=best-urut[g];
      l+=M.r.rata*n*n+(a<0?0:M.r.jeda*3*(z-a+1-n))+(n>HN[d]-M.r.minKosong?20:0);}
    return [k,l];
  };
  let nk=0,nl=0;for(let g=0;g<G;g++){[keras[g],lunak[g]]=nilai(g);nk+=keras[g];nl+=lunak[g];}
  const ambil=()=>[...kelas.values()].map(c=>c.bins.map(b=>b.isi.slice()));
  let terbaik=ambil(),bk=nk,bl=nl,suhu=1.2,nol=0;const mulai=Date.now(),lama=Math.max(1,deadline-mulai);
  const L=.002;
  if(C.length)for(let it=0;;it++){
    if(!(it&255)){const t=Date.now();if(t>=deadline||nol&&t-nol>1200)break;
      suhu=nk?Math.max(.12,1.2*(1-((t-mulai)%2500)/2500)):.05;}
    const c=C[acak(C.length)],A=c.bins[acak(c.bins.length)],Z=Math.random()<.45?A:c.bins[acak(c.bins.length)];
    let lamaA=A.isi,lamaZ=Z.isi,baruA,baruZ;
    if(A===Z){
      if(lamaA.length<2)continue;const i=acak(lamaA.length),j=acak(lamaA.length);if(i===j||lamaA[i]===lamaA[j])continue;
      baruA=lamaA.slice();[baruA[i],baruA[j]]=[baruA[j],baruA[i]];
    }else{ // tukar dua deret blok yang panjangnya sama
      const i=acak(lamaA.length),j=acak(lamaZ.length);let a=i+1,z=j+1,x=lamaA[i].len,y=lamaZ[j].len;
      while(x!==y){if(x<y){if(a>=lamaA.length)break;x+=lamaA[a++].len;}else{if(z>=lamaZ.length)break;y+=lamaZ[z++].len;}}
      if(x!==y)continue;
      const da=lamaA.slice(i,a),dz=lamaZ.slice(j,z);
      if(A.d!==Z.d){const ubah=(L,d,v)=>L.forEach(b=>{if(b.g>=0){const k=b.m+'|'+d;c.mh.set(k,(c.mh.get(k)||0)+v*b.len);}});
        ubah(da,A.d,-1);ubah(dz,Z.d,-1);
        const sah=(L,d)=>L.every(b=>{if(b.g<0)return true;if(!boleh(c,b,d))return false;const k=b.m+'|'+d;c.mh.set(k,(c.mh.get(k)||0)+b.len);b._t=1;return true;});
        const ok1=sah(da,Z.d),ok2=ok1&&sah(dz,A.d);
        // kembalikan dahulu; diterapkan ulang bila langkah diterima
        for(const [D,d] of [[da,Z.d],[dz,A.d]])for(const b of D)if(b._t){const k=b.m+'|'+d;c.mh.set(k,c.mh.get(k)-b.len);b._t=0;}
        ubah(da,A.d,1);ubah(dz,Z.d,1);
        if(!ok2)continue;
      }
      baruA=lamaA.slice(0,i).concat(dz,lamaA.slice(a));baruZ=lamaZ.slice(0,j).concat(da,lamaZ.slice(z));
      A._k=[da,dz];
    }
    const kena=new Set();for(const x of lamaA)if(x.g>=0)kena.add(x.g);if(A!==Z)for(const x of lamaZ)if(x.g>=0)kena.add(x.g);
    taruh(A,-1);if(A!==Z)taruh(Z,-1);A.isi=baruA;if(A!==Z)Z.isi=baruZ;taruh(A,1);if(A!==Z)taruh(Z,1);
    let dk=0,dl=0;const baru=[];for(const g of kena){const v=nilai(g);baru.push([g,v]);dk+=v[0]-keras[g];dl+=v[1]-lunak[g];}
    const delta=dk+dl*L;
    if(delta<=0||Math.random()<Math.exp(-delta/suhu)&&!(nk===0&&dk>0)){
      for(const [g,v] of baru){keras[g]=v[0];lunak[g]=v[1];}nk+=dk;nl+=dl;
      if(A!==Z&&A.d!==Z.d){const [da,dz]=A._k;for(const [D,x,y] of [[da,A.d,Z.d],[dz,Z.d,A.d]])for(const b of D)if(b.g>=0){let k=b.m+'|'+x;c.mh.set(k,c.mh.get(k)-b.len);k=b.m+'|'+y;c.mh.set(k,(c.mh.get(k)||0)+b.len);}}
      if(nk<bk||nk===bk&&nl<bl-.01){bk=nk;bl=nl;terbaik=ambil();if(!nk&&!nol)nol=Date.now();}
    }else{taruh(A,-1);if(A!==Z)taruh(Z,-1);A.isi=lamaA;if(A!==Z)Z.isi=lamaZ;taruh(A,1);if(A!==Z)taruh(Z,1);}
  }
  // Susun hasil; blok yang masih bentrok tidak dimasukkan.
  const add=[],pakai=guru.map(()=>new Set()),jumlah=guru.map(()=>H.map(()=>[]));let gagal=0;
  for(const x of tetap){const g=gid.get(x.guruId),d=H.indexOf(x.hari);pakai[g].add(awal[d]+ +x.jam-1);jumlah[g][d].push(+x.jam);}
  [...kelas.values()].forEach((c,ci)=>c.bins.forEach((b,bi)=>{let p=b.s;for(const x of terbaik[ci][bi]){
    if(x.g>=0){const js=Array.from({length:x.len},(_,i)=>p+i),jam=js.map(q=>q-awal[b.d]+1),seq=jumlah[x.g][b.d].concat(jam);
      if(js.some(q=>pakai[x.g].has(q)||wajib[x.g][q]===2)||seq.length>cap[x.g][b.d]||jbRun(seq)>urut[x.g])gagal+=x.len;
      else{js.forEach(q=>pakai[x.g].add(q));jumlah[x.g][b.d]=seq;jam.forEach(j=>add.push({r:c.r,g:x.gn,m:x.m,h:H[b.d],j}));}}
    p+=x.len;}}));
  return {add,gagal};
}


/* Piket: pencocokan guru unik dengan 5 kursi/hari; evaluasi cakupan setiap JP. */
function jbPiketPlan(rows,people,raw,hari,T){
  const R=jbNormal(raw),H=Object.keys(hari).filter(h=>hari[h]>0),ex=new Set(R.piketKecuali),weekly=new Map(),busy=new Map();
  for(const [k,n] of Object.entries(T||{})){const g=k.split('|')[1];weekly.set(g,(weekly.get(g)||0)+Number(n));}
  for(const x of rows){if(x.hapus==='1')continue;const k=x.guruId+'|'+x.hari,s=busy.get(k)||new Set();s.add(+x.jam);busy.set(k,s);}
  const P=[...new Map(people.filter(g=>g&&g.id&&!ex.has(g.id)).map(g=>[g.id,g])).values()];
  const item=(g,h)=>({id:g.id,duk:Number(g.duk)||0,week:weekly.get(g.id)||0,teaches:(busy.get(g.id+'|'+h)||new Set()).size,free:Array.from({length:hari[h]},(_,i)=>i+1).filter(j=>!(busy.get(g.id+'|'+h)||new Set()).has(j))});
  const by=Object.fromEntries(H.map(h=>[h,P.map(g=>item(g,h)).filter(g=>g.teaches<=5)]));
  const seats=H.flatMap(h=>Array.from({length:5},(_,i)=>({h,i})));
  function measure(assign){
    const days=H.map(h=>{
      const team=seats.map((s,i)=>s.h===h?assign[i]:null).filter(Boolean);
      const coverage=Array.from({length:hari[h]},(_,i)=>team.filter(g=>g.free.includes(i+1)).length);
      return {h,team,coverage,uncovered:coverage.map((n,i)=>n?0:i+1).filter(Boolean),noTeach:team.filter(g=>g.teaches===0).length};
    });
    return {days,short:5*H.length-days.reduce((s,d)=>s+d.team.length,0),uncovered:days.reduce((s,d)=>s+d.uncovered.length,0),noFree:days.filter(d=>!d.noTeach).length,
      high:days.reduce((s,d)=>s+d.team.filter(g=>g.week>=30).length,0),duk:days.reduce((s,d)=>s+d.team.reduce((t,g)=>t+g.duk,0),0)};
  }
  const cmp=(a,b)=>a.short-b.short||a.uncovered-b.uncovered||a.noFree-b.noFree||a.high-b.high||b.duk-a.duk;
  let best=null;
  for(let pass=0;pass<16;pass++){
    // Variasi tetap per kursi. Input sama harus menghasilkan usulan sama saat tab dibuka ulang.
    const choices=seats.map((s,i)=>{
      const rank=g=>{
        let hash=(pass*2654435761+i*2246822519)>>>0;
        for(const c of String(g.id))hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;
        hash=Math.imul(hash^(hash>>>16),2246822519)>>>0;
        return (pass%3===0?g.duk:0)+(pass?hash/4294967296*20:0);
      };
      return by[s.h].map(g=>({g,score:rank(g)})).sort((a,b)=>
        (s.i===0?Number(b.g.teaches===0)-Number(a.g.teaches===0):0)||
        Number(a.g.week>=30)-Number(b.g.week>=30)||b.score-a.score||
        a.g.teaches-b.g.teaches||b.g.duk-a.g.duk||String(a.g.id).localeCompare(String(b.g.id))).map(x=>x.g);
    });
    const assign=Array(seats.length).fill(null),used=new Map();
    function match(i,seen){for(const g of choices[i]){if(seen.has(g.id))continue;seen.add(g.id);const k=used.get(g.id);if(k==null||match(k,seen)){assign[i]=g;used.set(g.id,i);return true;}}return false;}
    const order=seats.map((_,i)=>i).sort((i,j)=>seats[i].i-seats[j].i||choices[i].length-choices[j].length);
    for(const i of order)match(i,new Set());
    let q=measure(assign);
    // Tukar dengan kandidat bebas; tidak mengorbankan jumlah atau cakupan untuk DUK.
    for(let round=0;round<2;round++)for(let i=0;i<assign.length;i++){
      const old=assign[i],usedIds=new Set(assign.filter(Boolean).map(g=>g.id));if(old)usedIds.delete(old.id);
      for(const g of by[seats[i].h]){if(usedIds.has(g.id)||g.id===old?.id)continue;
        assign[i]=g;const v=measure(assign);if(cmp(v,q)<0){q=v;break;}assign[i]=old;
      }
    }
    if(!best||cmp(q,best)<0)best=q;
  }
  return best||measure([]);
}
function jbPiketCompare(a,b){return a.short-b.short||a.uncovered-b.uncovered||a.noFree-b.noFree||a.high-b.high||b.duk-a.duk;}


function jbPiketRoster(tt){return tt.filter(x=>x.hapus!=='1'&&x.kategori==='Piket Harian').map(x=>({id:x.guruId,h:String(x.jenis||'').replace(/^Piket Hari /,'')}));}
function jbPiketSnapshot(rows){return JSON.stringify(rows.filter(x=>x.hapus!=='1'&&x.mapelId).map(x=>[x.id,x.rombelId,x.guruId,x.mapelId,x.hari,Number(x.jam)]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b))));}
function jbPiketAudit(rows,team,raw,hari,T={}){
  const R=jbNormal(raw),H=Object.keys(hari).filter(h=>hari[h]>0),ex=new Set(R.piketKecuali),busy=new Map(),week={},freq={},hard=[];
  for(const [k,n] of Object.entries(T)) {const g=k.split('|')[1];week[g]=(week[g]||0)+Number(n);}
  for(const x of rows){if(x.hapus==='1')continue;const k=x.guruId+'|'+x.hari,s=busy.get(k)||new Set();s.add(+x.jam);busy.set(k,s);}
  for(const x of team){freq[x.id]=(freq[x.id]||0)+1;if(ex.has(x.id))hard.push({g:x.id,h:x.h,jenis:'Guru dikecualikan'});if(!H.includes(x.h))hard.push({g:x.id,h:x.h,jenis:'Hari piket tidak aktif'});}
  for(const [g,n] of Object.entries(freq))if(n>1)hard.push({g,jenis:'Piket lebih dari sekali seminggu',n});
  const days=H.map(h=>{
    const uniq=[...new Set(team.filter(x=>x.h===h).map(x=>x.id))];
    const list=uniq.map(id=>{const s=busy.get(id+'|'+h)||new Set(),teaches=s.size;if(teaches>5)hard.push({g:id,h,jenis:'Mengajar lebih dari 5 JP pada hari piket',n:teaches});return {id,teaches,week:week[id]||0,duk:0,free:Array.from({length:hari[h]},(_,i)=>i+1).filter(j=>!s.has(j))};});
    if(uniq.length>5)hard.push({h,jenis:'Petugas lebih dari 5',n:uniq.length});
    const coverage=Array.from({length:hari[h]},(_,i)=>list.filter(g=>g.free.includes(i+1)).length);
    return {h,team:list,coverage,uncovered:coverage.map((n,i)=>n?0:i+1).filter(Boolean),noTeach:list.filter(g=>!g.teaches).length};
  });
  return {days,hard,short:days.reduce((s,d)=>s+Math.max(0,5-d.team.length),0),uncovered:days.reduce((s,d)=>s+d.uncovered.length,0),noFree:days.filter(d=>!d.noTeach).length};
}
function jbPiketWorsened(before,after){
  const key=x=>[x.g||'',x.h||'',x.jenis].join('|'),old=new Map(before.hard.map(x=>[key(x),x.n||1]));
  return after.hard.find(x=>(x.n||1)>(old.get(key(x))||0));
}

// END JADWAL BATAS

// Snapshot isi slot, tanpa migrasi kolom. Baris terhapus diperlakukan kosong.
function jadwalSnapshot_(r){
  return !r||r.hapus==='1'?'':JSON.stringify([String(r.tp||''),String(r.sem||''),String(r.rombelId||''),String(r.hari||''),String(r.jam||''),String(r.guruId||''),String(r.mapelId||'')]);
}


/** Jam per hari mengikuti acuan sekolah yang sama dengan tampilan (9 JP Senin–Kamis, 5 JP Jumat). */
function jbHariServer_(){
  const jam={};['Senin','Selasa','Rabu','Kamis','Jumat'].forEach(h=>{if(jumlahJP_(h))jam[h]=jumlahJP_(h);});return jam;
}
function validasiPiketManual_(rows){
  const {tp,sem}=lwTindakPeriode_(),old=baca_('tt'),prev=new Map(old.map(x=>[x.id,x])),next=new Map(prev);
  if(!rows.some(x=>x.kategori==='Piket Harian'||prev.get(x.id)?.kategori==='Piket Harian'))return;
  const aktif=x=>x.hapus!=='1'&&x.tp===tp&&x.sem===sem;
  const user=new Set(baca_('users').filter(x=>x.hapus!=='1'&&x.aktif!=='0'&&(x.jenis||'Guru')==='Guru').map(x=>x.id));
  for(const x of rows){
    const before=prev.get(x.id),piket=x.kategori==='Piket Harian'||before?.kategori==='Piket Harian';
    if(!piket)continue;
    if(x.tp!==tp||x.sem!==sem||before&&(before.tp!==tp||before.sem!==sem))throw Error('Ubah piket hanya pada semester aktif.');
    if(x.hapus!=='1'&&x.kategori==='Piket Harian'&&!user.has(x.guruId))throw Error('Petugas piket bukan guru aktif.');
  }
  for(const x of rows)next.set(x.id,x);
  const jadwal=baca_('jadwal').filter(aktif),raw=cfgJson_(jbKunci(tp,sem)),jam=jbHariServer_();
  const bad=jbPiketWorsened(jbPiketAudit(jadwal,jbPiketRoster(old.filter(aktif)),raw,jam),jbPiketAudit(jadwal,jbPiketRoster([...next.values()].filter(aktif)),raw,jam));
  if(bad)throw Error('Piket: '+bad.jenis+(bad.h?' · '+bad.h:'')+'.');
}

function jbSimpanPiket_(p,oleh){
  const {tp,sem}=lwTindakPeriode_();if(p.tp!==tp||p.sem!==sem)throw Error('Semester berubah.');
  const raw=jbNormal(cfgJson_(jbKunci(tp,sem))),H=Object.keys(jbHariServer_());
  const list=baca_('tt').filter(x=>x.hapus!=='1'&&x.tp===tp&&x.sem===sem&&x.kategori==='Piket Harian');
  const base=list.map(x=>[x.id,x.guruId,x.jenis].join('|')).sort().join(';');
  if(p.base!==base)throw Error('Daftar piket sudah berubah. Muat ulang sebelum menerapkan.');
  const rows=baca_('jadwal').filter(x=>x.hapus!=='1'&&x.tp===tp&&x.sem===sem&&x.mapelId);
  if(p.jadwalBase!==jbPiketSnapshot(rows))throw Error('Jadwal mengajar berubah. Susun kembali usulan piket.');
  const T={},P={};
  for(const x of baca_('tugas').filter(x=>x.hapus!=='1'&&x.tp===tp&&x.sem===sem)){const k=[x.rombelId,x.guruId,x.mapelId].join('|');T[k]=(T[k]||0)+Number(x.jp||0);}
  for(const x of rows){const k=[x.rombelId,x.guruId,x.mapelId].join('|');P[k]=(P[k]||0)+1;}
  if(!Object.keys(T).length||Object.keys({...T,...P}).some(k=>(T[k]||0)!==(P[k]||0)))throw Error('Lengkapi jadwal mengajar sebelum menerapkan piket.');
  const users=new Set(baca_('users').filter(x=>x.hapus!=='1'&&x.aktif!=='0'&&(x.jenis||'Guru')==='Guru').map(x=>x.id));
  const ex=new Set(raw.piketKecuali),ids=new Set(),counts={},wanted=new Map();
  if(!Array.isArray(p.team)||p.team.length!==H.length*5)throw Error('Harus tepat 5 petugas pada setiap hari aktif.');
  for(const x of p.team){
    if(!x||!H.includes(x.h)||!users.has(x.id)||ex.has(x.id)||ids.has(x.id))throw Error('Guru piket tidak valid, dikecualikan atau mendapat lebih dari satu hari.');
    ids.add(x.id);counts[x.h]=(counts[x.h]||0)+1;
    if(rows.filter(r=>r.guruId===x.id&&r.hari===x.h).length>5)throw Error('Guru piket mengajar lebih dari 5 JP pada hari tugas.');
    wanted.set(x.id+'|Piket Hari '+x.h,x);
  }
  if(H.some(h=>counts[h]!==5))throw Error('Jumlah petugas per hari harus 5.');
  const changes=[];
  for(const old of list){const k=old.guruId+'|'+old.jenis;if(wanted.has(k))wanted.delete(k);else changes.push({...old,hapus:'1'});}
  for(const x of wanted.values())changes.push({id:'piket|'+tp+'|'+sem+'|'+x.id+'|'+x.h,tp,sem,guruId:x.id,kategori:'Piket Harian',jenis:'Piket Hari '+x.h,hapus:''});
  return changes.length?upsert_('tt',changes,oleh):0;
}

function validasiJadwalInduk_(rows){
  const {tp,sem}=lwTindakPeriode_();
  const hari=['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'];
  const live=t=>baca_(t).filter(x=>x.hapus!=='1');
  const prev=new Map(baca_('jadwal').map(x=>[x.id,x]));
  const next=new Map([...prev].filter(([id,x])=>x.hapus!=='1'&&x.tp===tp&&x.sem===sem));
  const kelas=new Set(live('rombel').filter(x=>x.tp===tp).map(x=>x.id));
  const tugas=new Set(live('tugas').filter(x=>x.tp===tp&&x.sem===sem).map(x=>[x.rombelId,x.guruId,x.mapelId].join('|')));
  const cell=x=>[x.rombelId,x.hari,Number(x.jam)].join('|');
  const teacher=x=>[x.guruId,x.hari,Number(x.jam)].join('|');
  const ids=new Set(), affected=[];
  for(const x of rows){
    const old=prev.get(x.id);
    if(!tp||!sem||x.tp!==tp||x.sem!==sem||ids.has(x.id))throw Error('Periode jadwal tidak aktif atau ID ganda.');
    ids.add(x.id);
    if(typeof x._jadwalBase!=='string')throw Error('Jadwal berubah atau versi aplikasi lama. Muat ulang jadwal sebelum menyimpan.');
    if(x._jadwalBase!==jadwalSnapshot_(old)&&jadwalSnapshot_(x)!==jadwalSnapshot_(old))
      throw Error('Jadwal berubah di perangkat lain. Tinjau jadwal terbaru sebelum mengulangi perubahan.');
    if(!hari.includes(x.hari)||!/^\d+$/.test(String(x.jam))||+x.jam<1||+x.jam>30||!x.rombelId)throw Error('Hari, kelas atau JP tidak valid.');
    if(old&&(old.tp!==tp||old.sem!==sem||cell(old)!==cell(x)))throw Error('ID jadwal tidak sesuai slot semula.');
    if(!old&&x.id!==[tp,sem,x.rombelId,x.hari,+x.jam].join('|'))throw Error('ID jadwal tidak sesuai slot.');
    if(x.hapus==='1'){next.delete(x.id);continue;}
    if(!kelas.has(x.rombelId)||!x.guruId||!x.mapelId||!tugas.has([x.rombelId,x.guruId,x.mapelId].join('|')))throw Error('Jadwal tidak sesuai pembagian tugas aktif.');
    next.set(x.id,x);affected.push(x);
  }
  const jam=jbHariServer_();
  const batas=cfgJson_(jbKunci(tp,sem));jbLockedRows([...next.values()],batas);
  const roster=jbPiketRoster(live('tt').filter(x=>x.tp===tp&&x.sem===sem));
  const badPiket=jbPiketWorsened(jbPiketAudit([...prev.values()].filter(x=>x.tp===tp&&x.sem===sem),roster,batas,jam),jbPiketAudit([...next.values()],roster,batas,jam));
  if(badPiket)throw Error('Jadwal piket: '+badPiket.jenis+' · '+(badPiket.h||'')+'. Ubah penugasan piket terlebih dahulu.');
  const audit=jbAudit([...next.values()],batas,jam);
  const changed=new Set(affected.map(x=>x.guruId+'|'+x.hari));
  const violation=audit.hard.find(x=>changed.has(x.g+'|'+x.h));
  if(violation)throw Error('Batasan jadwal: '+violation.jenis+' ('+violation.h+(violation.j?' JP '+violation.j:'')+').');
  const nc=new Map(),ng=new Map();
  for(const x of next.values()){
    nc.set(cell(x),(nc.get(cell(x))||0)+1);
    if(x.guruId)ng.set(teacher(x),(ng.get(teacher(x))||0)+1);
  }
  for(const x of affected){
    if(nc.get(cell(x))>1)throw Error('Bentrok kelas: satu kelas memiliki dua pelajaran pada JP yang sama.');
    if(ng.get(teacher(x))>1)throw Error('Bentrok guru: guru mengajar dua kelas pada '+x.hari+' JP '+x.jam+'.');
  }
}

function validasiPenggantiKur_(rows){
  const baru=rows.filter(r=>r.hapus!=='1'&&r.penggantiId);
  if(!baru.length)return;
  const {tp,sem}=lwTindakPeriode_();
  const aktif=t=>baca_(t).filter(r=>r.hapus!=='1');
  const guru=new Set(aktif('users').filter(g=>g.aktif!=='0'&&(g.jenis||'Guru')==='Guru').map(g=>g.id));
  const absen=new Set(aktif('absenGuru').map(a=>a.tanggal+'|'+a.guruId));
  const perTanggal=new Map();
  const ids=new Set(rows.map(x=>x.id));
  if(ids.size!==rows.length)throw Error('Penugasan ganda dalam satu permintaan.');
  const kunci=x=>[x.tanggal,+x.jam,x.penggantiId].join('|');
  const pulang=aktif('pulang').filter(x=>x.tp===tp&&x.sem===sem);
  const tanggalBaru=new Set(baru.map(x=>x.tanggal));
  const tugas=new Set(aktif('pengganti').filter(x=>x.penggantiId&&!ids.has(x.id)&&tanggalBaru.has(x.tanggal)&&+x.jam<=plBatas_(pulang,x.tanggal)(x.rombelId)).map(kunci));
  for(const x of baru){
    const hari=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'][new Date(x.tanggal+'T00:00:00Z').getUTCDay()];
    if(!jpSah_(hari,x.jam))throw Error('JP di luar jadwal sekolah.');
    if(!perTanggal.has(x.tanggal))perTanggal.set(x.tanggal,jadwalTanggal_(x.tanggal,tp,sem));
    const slot=perTanggal.get(x.tanggal).filter(a=>a.hari===hari&&+a.jam===+x.jam);
    if(x.id!==[x.tanggal,x.rombelId,+x.jam].join('|')||!slot.some(a=>a.rombelId===x.rombelId&&a.guruId===x.guruId&&a.mapelId===x.mapelId))
      throw Error('Jadwal kelas berubah. Periksa kembali penugasan.');
    if(!guru.has(x.penggantiId)||absen.has(x.tanggal+'|'+x.penggantiId)||slot.some(a=>a.guruId===x.penggantiId)||tugas.has(kunci(x)))
      throw Error('Guru pengganti berhalangan atau sudah bertugas. Pilih guru lain atau batalkan penugasan.');
    tugas.add(kunci(x));
  }
}

function pulangBaca_(s){
  const {tp,sem}=lwTindakPeriode_(), ada=k=>s.peran.includes(k);
  const luas=['Admin Sistem','Kurikulum','Kesiswaan','Kepala Sekolah','BK'].some(ada);
  const rows=baca_('pulang').filter(r=>r.tp===tp&&r.sem===sem);
  if(luas||!rows.length)return rows;
  const wali=new Set(baca_('rombel').filter(r=>r.tp===tp&&r.hapus!=='1'&&r.waliId===s.id&&ada('Wali Kelas')).map(r=>r.id));
  const piket=new Set(baca_('tt').filter(r=>r.tp===tp&&r.sem===sem&&r.guruId===s.id&&r.kategori==='Piket Harian'&&r.hapus!=='1').map(r=>r.jenis));
  const hari=Utilities.formatDate(new Date(),TZ,'yyyy-MM-dd');
  const ajar=new Set(jadwalTanggal_(hari,tp,sem).filter(r=>r.hari===plHari_(hari)&&r.guruId===s.id).map(r=>r.rombelId));
  for(const x of baca_('pengganti'))if(x.hapus!=='1'&&x.tanggal===hari&&x.penggantiId===s.id)ajar.add(x.rombelId);
  return rows.flatMap(r=>{
    if(piket.has('Piket Hari '+plHari_(r.tanggal))||wali.has(r.rid))return [r];
    if(!r.sid||r.tanggal===hari&&ajar.has(r.rid))return [{...r,ket:'',oleh:''}];
    return [];
  });
}
function pulangSimpan_(p,s){
  const {tp,sem}=lwTindakPeriode_(), t=p.tanggal, jenis=p.jenis, h=plHari_(t);
  const y=Number(tp.slice(0,4)),genap=/genap|^2$/i.test(sem);
  const awal=genap?(y+1)+'-01-01':y+'-07-01',akhir=genap?(y+1)+'-06-30':y+'-12-31';
  if(!tp||!sem||p.tp!==tp||p.sem!==sem||!tanggalSah_(t)||t<awal||t>akhir||!jumlahJP_(h)||!['sekolah','kelas','siswa'].includes(jenis))throw Error('Periksa periode dan hari sekolah.');
  const rid=jenis==='sekolah'?'':String(p.rid||''),sid=jenis==='siswa'?String(p.sid||''):'';
  const id=JSON.stringify([tp,sem,t,jenis,rid,sid]);
  const old=baca_('pulang').find(x=>x.id===id);
  const kelas=baca_('rombel').find(x=>x.tp===tp&&x.id===rid&&x.hapus!=='1');
  const pengelola=s.peran.some(k=>['Admin Sistem','Kurikulum','Kesiswaan','Kepala Sekolah'].includes(k));
  const wali=s.peran.includes('Wali Kelas')&&kelas&&kelas.waliId===s.id;
  const piket=baca_('tt').some(x=>x.tp===tp&&x.sem===sem&&x.guruId===s.id&&x.kategori==='Piket Harian'&&x.jenis==='Piket Hari '+h&&x.hapus!=='1');
  if(!pengelola&&!(jenis==='siswa'&&(wali||piket)))throw Error('Di luar kewenangan pulang cepat.');
  if((old?.versi||'')!==p.versi)throw Error('Catatan sudah berubah. Muat ulang data.');
  const versi=String(Number(p.versi||0)+1);
  let row;
  if(p.batal===true){
    if(!old||old.hapus==='1')throw Error('Catatan tidak ditemukan.');
    row={...old,hapus:'1',versi,oleh:s.nama};
  }else{
    if(liburRI_(t)||baca_('kalender').some(x=>x.hapus!=='1'&&x.jenis==='Libur'&&x.mulai<=t&&(x.selesai||x.mulai)>=t))throw Error('Tanggal libur.');
    if(jenis!=='sekolah'&&!kelas)throw Error('Kelas tidak valid.');
    if(jenis==='siswa'&&(!sid||!baca_('siswa').some(x=>x.id===sid&&x.kelas===kelas.nama&&x.hapus!=='1'&&(x.status||'Aktif')==='Aktif')))throw Error('Siswa di luar kelas.');
    const waktu=String(p.waktu||''), jp=baris_waktu(h).filter(x=>x.j);
    if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(waktu)||waktu<'07:00'||waktu>=jp[jp.length-1].w.slice(-5).replace('.',':'))throw Error('Waktu harus sebelum jam pulang reguler.');
    if(!sid&&!jp.some(x=>x.w.slice(-5).replace('.',':')===waktu))throw Error('Pilih akhir JP yang berlaku.');
    const ket=teks_(p.ket,180);
    if(!ket.trim())throw Error('Isi alasan singkat.');
    row={id,tp,sem,tanggal:t,jenis,rid,sid,waktu,ket,oleh:s.nama,versi,hapus:''};
  }
  upsert_('pulang',[row],s.nama);
  return {ok:true,row};
}
function jadwalTanggal_(t,tp,sem){
  const batas=plBatas_(baca_('pulang').filter(r=>r.tp===tp&&r.sem===sem),t);
  const jadwal=pilihVersi_(baca_('versiJadwal'),tp,sem,t)||baca_('jadwal').filter(x=>x.hapus!=='1'&&x.tp===tp&&x.sem===sem&&x.mapelId);
  return jadwal.filter(x=>x.hari!==plHari_(t)||+x.jam<=batas(x.rombelId));
}
function terbitJadwal_(p,s){
  const {tp,sem}=lwTindakPeriode_(), y=Number(tp.slice(0,4)), genap=/genap|^2$/i.test(sem);
  const awal=genap?(y+1)+'-01-01':y+'-07-01', akhir=genap?(y+1)+'-06-30':y+'-12-31';
  if(!tp||!sem||tp!==p.tp||sem!==p.sem||!tanggalSah_(p.mulai)||p.mulai<awal||p.mulai>akhir)throw Error('Periksa semester dan tanggal mulai.');
  const arsip=baca_('versiJadwal').filter(x=>x.tp===tp&&x.sem===sem);
  const no=arsip.reduce((m,x)=>Math.max(m,+x.no),0);
  if(no!==p.no)throw Error('Ada revisi baru. Muat ulang jadwal.');
  if(!no&&p.mulai!==awal)throw Error('Tetapkan versi awal dari awal semester.');
  const rows=baca_('jadwal').filter(x=>x.tp===tp&&x.sem===sem&&x.hapus!=='1'&&x.mapelId);
  const kelas=new Set(), guru=new Set();
  for(const r of rows){
    const k=[r.hari,r.jam].join('|');
    if(!r.guruId||!r.rombelId||!jpSah_(r.hari,r.jam)||kelas.has(r.rombelId+'|'+k)||guru.has(r.guruId+'|'+k))throw Error('Periksa JP, kelas atau guru yang bentrok.');
    kelas.add(r.rombelId+'|'+k);guru.add(r.guruId+'|'+k);
  }
  const data=paketJadwal_(rows);
  if(!rows.length||p.data!==data)throw Error('Draf kosong atau berubah. Muat ulang sebelum menerbitkan.');
  const parts=[], pada=waktu_();
  for(let i=0;i<rows.length;i+=100){
    const isi=paketJadwal_(rows.slice(i,i+100));
    if(isi.length>45000)throw Error('Data jadwal terlalu panjang.');
    parts.push({id:[tp,sem,no+1,i].join('|'),tp,sem,no:String(no+1),mulai:p.mulai,urut:String(i),jumlah:String(rows.length),data:isi,pada,oleh:s.nama});
  }
  upsert_('versiJadwal',parts,s.nama);
  return {ok:true,parts};
}
// Hanya ringkasan per rombel, tanpa nilai atau identitas per siswa.
function statusRaporKur_(p){
  const {tp,sem}=lwTindakPeriode_();
  if(!tp||!sem||tp!==p.tp||sem!==p.sem)throw Error('Semester berubah. Muat ulang data.');
  const aktif=t=>baca_(t).filter(r=>r.hapus!=='1');
  const siswa=aktif('siswa').filter(s=>(s.status||'Aktif')==='Aktif');
  const tugas=aktif('tugas').filter(x=>x.tp===tp&&x.sem===sem);
  const nama=new Map(aktif('mapel').map(x=>[x.id,x.nama]));
  const arsip=new Map(aktif('raporSemester').filter(x=>x.tp===tp&&x.sem===sem).map(x=>[x.rombelId+'|'+(x.siswaId||''),x.data]));
  const baca=k=>{try{return JSON.parse(arsip.get(k)||'{}')||{}}catch(e){return {}}};
  const norm=v=>String(v||'').trim().toLowerCase();
  return {ok:true,rows:aktif('rombel').filter(x=>x.tp===tp).map(r=>{
    const ids=siswa.filter(s=>s.kelas===r.nama), key=r.id+'|';
    const wajib=tugas.filter(x=>x.rombelId===r.id).map(x=>norm(nama.get(x.mapelId)));
    let lengkap=0;
    for(const s of ids){
      const m=baca(key+s.id).mapel;
      if(Array.isArray(m)&&m.length&&wajib.every(n=>n&&m.some(x=>norm(x.nama)===n))&&
        m.every(x=>norm(x.nama)&&norm(x.capaian)&&/^\d{1,3}(\.\d{1,2})?$/.test(String(x.nilai))&&+x.nilai<=100))lengkap++;
    }
    return {rid:r.id,jumlah:ids.length,lengkap,tanggal:baca(key).tanggal||''};
  })};
}

// BEGIN KALENDER RI
const jamStr = m => `${String(Math.floor(m / 60)).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`;
// Satu acuan untuk semua kelas, contoh, presensi, impor dan cetak.
function baris_waktu(h){
  if(!jumlahJP_(h))return [];
  const pembuka=['Upacara Bendera','Literasi Budaya','Kepramukaan','Budaya Membaca','Pengajian'];
  const out=[];
  let m=7*60;
  function tambah(t,durasi,ket,j){
    const awal=jamStr(m);m+=durasi;
    out.push({t,j,ket,w:awal+'–'+jamStr(m)});
  }
  tambah('kg',40,pembuka[['Senin','Selasa','Rabu','Kamis','Jumat'].indexOf(h)]);
  for(let j=1;j<=jumlahJP_(h);j++){
    tambah('jp',35,'',j);
    if(j===3){
      tambah('ist',25,'Istirahat 1');
      tambah('mbg',h==='Jumat'?25:30,'Makan Bergizi Gratis (MBG)');
    }
    if(j===6)tambah('ist',35,'Istirahat 2 (Ishoma)');
  }
  return out;
}
function plHari_(t){
  return ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'][new Date(t+'T00:00:00Z').getUTCDay()];
}
function plBatas_(rows,t){
  const jam=baris_waktu(plHari_(t)).filter(x=>x.j), batas=new Map();
  for(const r of rows){
    if(r.tanggal!==t||r.hapus==='1'||r.sid)continue;
    const n=jam.filter(x=>x.w.slice(-5).replace('.',':')<=r.waktu).length;
    batas.set(r.rid,Math.min(batas.get(r.rid)??9,n));
  }
  return rid=>Math.min(jam.length,batas.get('')??9,batas.get(rid)??9);
}
function plIzin_(rows,t,rid,j){
  const awal=baris_waktu(plHari_(t)).find(x=>x.j===+j)?.w.slice(0,5).replace('.',':');
  return rows.filter(r=>r.tanggal===t&&r.rid===rid&&r.sid&&r.hapus!=='1'&&r.waktu<=awal).map(r=>r.sid).sort();
}

function paketJadwal_(rows){
  return JSON.stringify(rows.map(x=>[x.hari,String(x.jam),x.rombelId,x.mapelId,x.guruId]).sort((a,b)=>JSON.stringify(a)<JSON.stringify(b)?-1:JSON.stringify(a)>JSON.stringify(b)?1:0));
}
function pilihVersi_(arsip,tp,sem,t){
  const list=arsip.filter(x=>x.tp===tp&&x.sem===sem&&x.mulai<=t).sort((a,b)=>b.mulai.localeCompare(a.mulai)||b.no-a.no||a.urut-b.urut);
  if(!list.length)return null;
  const top=list[0], rows=list.filter(x=>x.no===top.no).flatMap(x=>JSON.parse(x.data));
  if(rows.length!==+top.jumlah)throw Error('Arsip jadwal tidak lengkap. Periksa versi '+top.no);
  return rows.map(([hari,jam,rombelId,mapelId,guruId])=>({tp,sem,hari,jam,rombelId,mapelId,guruId}));
}

// Disertakan juga oleh build.sh. Sumber SKB Kemenko PMK ditautkan di kalender.
function hariNasional_(tahun) {
  const tetap = {'01-01':'Tahun Baru Masehi','05-01':'Hari Buruh Internasional','06-01':'Hari Lahir Pancasila','08-17':'Hari Kemerdekaan RI','12-25':'Natal'};
  const isra='Isra Mikraj Nabi Muhammad SAW', maulid='Maulid Nabi Muhammad SAW', imlek='Tahun Baru Imlek',
    nyepi='Hari Suci Nyepi', fitri='Idulfitri', wafat='Wafat Yesus Kristus', paskah='Paskah',
    kenaikan='Kenaikan Yesus Kristus', adha='Iduladha', waisak='Hari Raya Waisak', hijriah='Tahun Baru Islam';
  const libur = {
    2026:{'01-16':isra,'02-17':imlek,'03-19':nyepi,'03-21':fitri,'03-22':fitri,'04-03':wafat,'04-05':paskah,
      '05-14':kenaikan,'05-27':adha,'05-31':waisak,'06-16':hijriah,'08-25':maulid},
    2027:{'01-05':isra,'02-06':imlek,'03-08':nyepi,'03-10':fitri,'03-11':fitri,'03-26':wafat,'03-28':paskah,
      '05-06':kenaikan,'05-17':adha,'05-20':waisak,'06-06':hijriah,'08-15':maulid,'12-26':isra}
  };
  const cuti = {
    2026:{'02-16':imlek,'03-18':nyepi,'03-20':fitri,'03-23':fitri,'03-24':fitri,'05-15':kenaikan,'05-28':adha,'12-24':'Natal'},
    2027:{'02-05':imlek,'03-09':fitri,'03-12':fitri,'03-15':fitri,'03-25':wafat,'05-18':adha,'05-19':waisak,'12-24':'Natal'}
  };
  const peringatan = {
    '01-03':'Hari Amal Bakti Kementerian Agama','01-25':'Hari Gizi Nasional','02-09':'Hari Pers Nasional',
    '02-21':'Hari Peduli Sampah Nasional','03-09':'Hari Musik Nasional','04-21':'Hari Kartini',
    '05-02':'Hari Pendidikan Nasional','05-20':'Hari Kebangkitan Nasional','06-29':'Hari Keluarga Nasional',
    '07-23':'Hari Anak Nasional','08-14':'Hari Pramuka','09-09':'Hari Olahraga Nasional',
    '10-01':'Hari Kesaktian Pancasila','10-02':'Hari Batik Nasional','10-22':'Hari Santri','10-28':'Hari Sumpah Pemuda',
    '11-10':'Hari Pahlawan','11-12':'Hari Kesehatan Nasional','11-25':'Hari Guru Nasional',
    '12-19':'Hari Bela Negara','12-22':'Hari Ibu'
  };
  const rows = (jenis, daftar) => Object.entries(daftar).map(([md,nama]) => {
    const mulai=tahun+'-'+md;
    return {id:'ri-'+jenis+'-'+mulai, nasional:true, mulai, selesai:mulai, jenis, nama};
  });
  return rows('Libur nasional',Object.assign(tetap,libur[tahun])).concat(rows('Cuti bersama',cuti[tahun]||{}),rows('Peringatan',peringatan));
}
function liburRI_(t, tanpaAkhirPekan) {
  const resmi=hariNasional_(String(t).slice(0,4)).find(a=>a.mulai===t && a.jenis==='Libur nasional');
  if(resmi) return resmi;
  const d=new Date(t+'T00:00:00Z').getUTCDay();
  return !tanpaAkhirPekan && (d===0 || d===6) ? {nama:'Libur akhir pekan',jenis:'Libur'} : null;
}
// Aturan SMP Negeri 5 Tangerang sesuai PDF 7A. Dipakai juga oleh build.sh.
function jumlahJP_(h){
  return h==='Jumat'?5:['Senin','Selasa','Rabu','Kamis'].includes(h)?9:0;
}
function jpSah_(h,j){
  return /^[1-9]$/.test(String(j)) && +j<=jumlahJP_(h);
}
// END KALENDER RI
