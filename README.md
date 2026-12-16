# LIMATA — Sistem Informasi Terintegrasi SMP Negeri 5 Tangerang

Satu aplikasi untuk semua bidang sekolah: TU, Kurikulum, Kesiswaan, Sarpras, Humas, Lab IPA, Lab Komputer, Perpustakaan, BOS, dan Kepala Sekolah. Semua bidang memakai **data induk yang sama**, jadi data siswa, pegawai, rombel, dan mapel cukup diisi sekali.

Cara kerjanya sama dengan Buku Nilai Guru dan OSIS LIMATA:
- dibuka lewat link di laptop, tablet, atau HP;
- masuk dengan nama + PIN;
- semua isian tersimpan otomatis ke Google Sheet sekolah;
- setiap perubahan bisa dibatalkan dengan tombol **Urungkan**.

## Isi tahap 1 (sudah jalan)

**Data induk**
- **Siswa**: biodata lengkap (NIS, NISN, L/P, agama, tempat/tanggal lahir, orang tua/wali, HP, alamat, kelas, status Aktif/Mutasi/Lulus/Keluar). Biodata tersimpan otomatis setiap kali diubah. Impor dari Excel selalu lewat **preview** dulu; baris yang salah ditandai dan tidak ikut tersimpan. Satu kali impor bisa dibatalkan dari **Riwayat impor**.
- **Pegawai & Akun**: data pegawai (impor Excel juga bisa), dan **satu akun bisa punya beberapa peran**. Menu yang muncul menyesuaikan peran.
- **Rombel & Penempatan**: buat rombel sekaligus (mis. `7A-7J`), pilih wali kelas, tempatkan banyak siswa sekaligus dengan centang. Satu siswa hanya punya satu rombel per tahun pelajaran.
- **Mata Pelajaran**: ada tombol isi mapel standar SMP. Informatika ditulis **TIK**.

**Akses dan keamanan**
- **Admin Sistem bisa mengakses dan mengubah semua data**, termasuk memberi semua peran secara langsung. Semua tindakan tercatat di Log Aktivitas.
- Peran lain hanya bisa mengubah data sesuai tugasnya. Contoh: siswa diubah oleh TU/Kesiswaan, rombel oleh Kurikulum/Kesiswaan, mapel oleh Kurikulum. Peran lain hanya melihat.
- **Log Aktivitas** mencatat siapa melakukan apa (untuk Kepala Sekolah dan Admin Sistem).

**Kurikulum (tahap 2, sebagian sudah jalan)**
- **Pembagian Tugas**: per guru (centang kelas, JP otomatis dari Mata Pelajaran) atau impor Excel; matriks per kelas menandai kelas–mapel yang belum punya guru; tugas tambahan; unduh lampiran SK (Excel).
- **Tugas Tambahan** (mengikuti Sistem Wakasek): Input Tugas (berperan & nilai 1–5), Kepanitiaan/POKJA/Tim, Rekap per Guru, Tugas TU, Jadwal Piket, Referensi kategori & ekuivalensi jam.
- **Penilaian Kinerja** (tab di Tugas Tambahan): 6 aspek skala 1–5 per orang + nilai pelaksanaan dari isian Berperan/Nilai, nilai akhir & predikat (rumus Sistem Wakasek), matriks kepanitiaan, unduh Excel, cetak rekap F4 mendatar.
- **Grafik & Efektivitas**: perbandingan per orang (total tugas, kepanitiaan, beban kerja, nilai akhir), efektivitas pelaksanaan, nilai tiap tugas vs rata-rata rekan.
- **Siswa → Dapodik & perbaikan Excel**: bandingkan dengan unduhan Dapodik (LIMATA dianggap benar) atau perbarui LIMATA dari file, selalu lewat pratinjau dan bisa diurungkan.
- **Jadwal Pelajaran**: isi per kelas (anti-bentrok guru), lihat per guru & rekap harian, cek bentrok/kekurangan JP, susun otomatis dari Pembagian Tugas, atur waktu per hari, cetak F4 (per kelas, per guru, induk per hari) dan Excel.
- **Perangkat Pembelajaran**: checklist dokumen per guru (daftar bisa diubah), persentase, catatan, Excel, cetak rekap F4.
- **Cadangan & Skenario**: simpan salinan Pembagian Tugas + Tugas Tambahan + Jadwal, bandingkan per guru, buka kembali (yang sekarang otomatis dicadangkan).
- **Tata Tertib & Prestasi** (Kesiswaan): catat pelanggaran/keterlambatan banyak siswa sekaligus, poin & ambang tindak lanjut (bisa diubah), verifikasi Kesiswaan (pembuat tidak memverifikasi sendiri), rekap per siswa/kelas, cetak F4, prestasi siswa.
- **Layanan BK (rahasia)**: isi catatan hanya dikirim server ke Guru BK & Kepala Sekolah; Admin hanya menerima data pokok dan tidak bisa mengubah. Surat panggilan orang tua (F4) dan rekap layanan tanpa isi.
- **Sarpras, Lab IPA, Lab Komputer & Perpustakaan**: inventaris/koleksi per unit (impor Excel, kondisi baik/rusak), peminjaman & pengembalian (tanda terlambat), laporan kerusakan dari semua guru, kunjungan perpustakaan, cetak daftar inventaris F4.
- **Dasbor Guru Piket**: kehadiran siswa per kelas (Terlambat/Sakit/Izin/Alpa/Dispensasi, terlambat otomatis ke Tata Tertib), guru tidak hadir (Dinas Luar/Sakit/Izin/Tanpa Keterangan) dengan jam mengajar dari jadwal, tugas & guru pengganti yang sedang kosong, rekap, laporan harian piket F4. Beranda menampilkan tugas piket, jadwal mengajar, dan tugas pengganti hari ini.
- **Kas Humas (4 dana)**: Amal Selasa per kelas, pemasukan (sertifikasi, kompensasi, komisi, sumbangan) dan pengeluaran per bidang (LSM, pemerataan OB & security, gaji OB, kegiatan siswa, …); Draft → verifikasi Pemeriksa Kas; backup Excel dan impor laporan terdahulu (dengan pratinjau & batal impor). **Laporan & grafik hanya untuk Kepala Sekolah**; Admin Sistem tidak menerima data kas dari server.
- **Layanan TU**: nomor surat keluar otomatis (format & kode klasifikasi bisa diatur, langsung tercatat di Register Surat), disposisi surat masuk oleh Kepala Sekolah (penerima melihatnya di Beranda, lembar disposisi F4), mutasi siswa keluar/masuk + surat keterangan pindah, surat keterangan aktif, data alumni.
- **Dasbor Kepala Sekolah**: ringkasan kehadiran hari ini, kesiswaan, BK, kurikulum/jadwal, kinerja, beban kerja, sarpras, surat & disposisi, kas Humas.
- **Lab IPA & Lab Komputer**: jurnal penggunaan lab (cetak F4). **Perpustakaan**: rekap buku terpopuler, peminjam & kelas teraktif, laporan F4.
- **Jurnal Mengajar & Presensi per jam**: dari jadwal (termasuk jam sebagai pengganti), materi, catatan, S/I/A/D per siswa; pantauan pengisian (Kurikulum); rekap kehadiran untuk wali kelas; cetak jurnal F4.
- **Nilai & Leger**: buku nilai per kelas-mapel (kolom SLM/STS/SAS bisa diatur), nilai rapor berbobot, deskripsi otomatis, impor/unduh Excel, leger kelas + peringkat, cetak F4.
- **Supervisi Akademik**: jadwal, instrumen skor 1–4 (bisa diubah), nilai & predikat, tindak lanjut, cetak per guru.
- **Ujian/Asesmen**: peserta per kelas, nomor & ruang (jenjang diselang-seling), jadwal per sesi, pembagian pengawas otomatis, kartu peserta, daftar hadir per ruang, jadwal pengawas.
- **Kalender Akademik**: tampilan bulan, libur/ujian/kegiatan, impor/unduh Excel; dipakai Beranda dan Dasbor Piket.
- **Ekstrakurikuler & OSIS**: anggota, presensi latihan, nilai ekskul (Excel untuk rapor), program kerja OSIS.
- **Kokurikuler**: tema per jenjang, fasilitator per kelas, penilaian dimensi (dimensi & predikat bisa diubah).
- **Tahun Pelajaran & Pemeliharaan**: kenaikan kelas & kelulusan massal + rombel TP baru, backup semua data, arsip data harian lama ke lembar *_arsip*, keamanan (kunci 15 menit setelah 5 PIN salah, keluar otomatis 30 menit, riwayat masuk, peringatan PIN Admin bawaan).
- **Guru agama non-Islam**: terdeteksi otomatis dari mapel yang diajar (Kristen/Katolik/Hindu/Buddha/Konghucu) dan bisa diatur manual (Guru, Tendik & DUK → tombol *Guru agama non-Islam*). Tetap guru pengajar mapelnya, tetapi dipisah di daftar guru dan tidak otomatis diikutkan pada kepanitiaan, piket, pengawas ujian, guru pengganti, dan peserta rapat (bisa disertakan dengan centang). DUK resmi tidak berubah.
- **Edit guru**: klik nama guru (✎ edit) di Guru, Tendik & DUK. Ada centang *Pisahkan dari kegiatan* per guru dan status kepegawaian **Non Dapodik** (tidak masuk DUK dan tidak ikut daftar hadir rapat; ditampilkan di bagian *Tidak masuk DUK*).
- **Cetak**: kertas F4; pratinjau otomatis memecah tabel panjang menjadi beberapa halaman F4 dengan kepala tabel diulang, sehingga tampilan pratinjau sama dengan hasil cetak.
- **Cari menu, siswa & guru**: kotak pencarian di atas menu samping (bisa nama, NISN, NIS, atau NIP; siswa → info singkat & tombol buka di Dasbor Piket, guru → form data guru). Di Dasbor Piket juga ada *Cari siswa (semua kelas)*. Kotak pencarian (pintasan **Ctrl+K** atau **/**); ketik kata seperti *daftar hadir*, *guru pengganti*, *KKTP*, lalu Enter untuk langsung membuka menu & bagiannya. Hanya menampilkan menu yang boleh dibuka peran pengguna.
- **Rapat & Daftar Hadir**: cetak blanko kosong (jumlah baris bisa diatur), daftar hadir berisi nama urut DUK (tanda tangan zig-zag), rapat yang dicentang langsung di aplikasi (Hadir/Izin/Sakit/DL/TK oleh petugas, atau peserta sendiri lewat *Saya hadir* dengan **kode hadir 4 angka** yang ditampilkan petugas di layar ruang rapat dan berganti tiap menit; dicek di server: hanya hari H, hanya peserta terdaftar, tertandai *mandiri* dan bisa dikoreksi petugas), notulen, cetak F4 & Excel. Daftar hadir versi cetak (blanko kosong/berisi nama) tersimpan di *Riwayat daftar hadir cetak*: bisa dicetak ulang, diubah, atau dihapus (dengan Urungkan).
- **Pindah data dari Sistem Wakasek**: Pengaturan Sekolah → pilih file cadangan JSON (guru, tendik, mapel, kelas, siswa, pembagian tugas, tugas tambahan, tugas TU, penilaian kinerja, referensi).
- **Analisis Beban Kerja**: per guru (mengajar + ekuivalensi tugas tambahan; Kurang/Memenuhi/Melebihi), per mapel (kebutuhan JP, kebutuhan guru, kelebihan/kekurangan), dan daftar ekuivalensi yang bisa diubah. Dasar bawaan: Permendikdasmen No. 11 Tahun 2025; wali kelas terhitung otomatis dari rombel.

**Bidang lain** (Kurikulum lanjutan, Kesiswaan & BK, Sarpras-Lab-Perpus, Humas, BOS) sudah punya halaman yang menjelaskan alurnya. Menu isiannya dibangun bertahap di atas data induk yang sama.

| Tahap | Isi |
|---|---|
| 1 ✓ | Data induk (TU) + akun per bidang |
| 2 | Kurikulum: pembagian tugas ✓, analisis beban kerja ✓, jadwal, jurnal, presensi, nilai, ujian (UJN-03 s.d. UJN-23) |
| 3 | Kesiswaan, OSIS, BK |
| 4 | Sarpras, Lab IPA, Lab Komputer, Perpustakaan |
| 5 | Humas: 4 dana, buku kas, impor historis, register |
| 6 | BOS dan dasbor Kepala Sekolah |

## Cara memasang (sekali saja)

1. Di Google Drive, buat Google Sheet baru bernama **Database LIMATA SMPN 5 Tangerang**.
2. Di Sheet itu buka **Ekstensi → Apps Script**. Hapus isinya, tempel seluruh isi file `Code.gs` dari repo ini, lalu simpan.
3. Klik **Terapkan → Penerapan baru → Aplikasi web**:
   - Jalankan sebagai: **Saya**
   - Yang memiliki akses: **Siapa saja**

   Klik **Terapkan**, izinkan akses, lalu salin URL yang berakhiran `/exec`.
4. Di repo ini buka `src/core.js`, cari baris `const API_URL = "";`, tempel URL tadi di antara tanda kutip, lalu jalankan `./build.sh`. Kalau belum sempat, URL juga bisa diisi langsung di layar masuk.
5. Aktifkan GitHub Pages: **Settings → Pages → Branch: main / (root)**. Aplikasinya akan ada di `https://teachdev-sylvya.github.io/LIMATA/`.

Setelah `Code.gs` diubah: **Terapkan → Kelola penerapan → Edit → Versi baru**. URL-nya tetap sama.

## Mulai pakai

1. Pemilik menetapkan PIN pribadi enam digit pada **Properti Skrip → PIN_ADMIN** di Apps Script. PIN bawaan lama dinonaktifkan. Pilih **Admin Sistem (PIN utama)** dan masukkan PIN pribadi.
2. **Pengaturan Sekolah**: isi tahun pelajaran, semester, kepala sekolah, dan kop.
3. **Siswa → Impor dari Excel**, **Mata Pelajaran**, **Rombel & Penempatan**, **Pembagian Tugas** (Admin Sistem bisa mengisi semuanya).
4. **Pegawai & Akun**: impor pegawai dari Excel, lalu klik nama untuk memberi peran. Gunakan **Buat akun dari penugasan** untuk guru dan wali kelas. Cetak kartu saat PIN muncul dan serahkan secara pribadi.

## Catatan penting

- Repo ini **publik**. Data siswa dan pegawai **tidak** disimpan di repo, melainkan di Google Sheet milik sekolah. Jangan mengunggah file Excel berisi data asli ke repo ini.
- Jangan bagikan PIN di grup. PIN bisa dibuat ulang oleh Admin Sistem.
- Untuk uji coba, gunakan data fiktif dulu.

## Untuk pengembang

Kode tampilan ada di `src/` (`head.html`, `core.js`, `views.js`, `data.js`, `akun.js`), lalu digabung menjadi `index.html` dengan `./build.sh`. Backend ada di `Code.gs`.

## Siswa: cover, daftar nama, absensi, rekap
Menu **Siswa** punya empat tab:
- **Data Siswa**: biodata, impor/unduh Excel.
- **Cover & Rapor Pelengkap**: 5 halaman F4 per siswa (sampul, identitas sekolah, identitas peserta didik, pindah keluar, pindah masuk). Simpan per anak, satu kelas (1 PDF atau ZIP per anak), atau satu angkatan/sekolah (ZIP). Isian tambahan lewat Lengkapi atau Excel isian.
- **Daftar Nama & Absensi**: daftar nama (1 atau 2 kelas per halaman), daftar hadir wali kelas dan guru mapel, daftar nilai blanko; untuk satu kelas, satu angkatan, atau satu sekolah; cetak/PDF dan Excel (sheet per kelas).
- **Rekap**: kelas × jenis kelamin × agama, cetak dan Excel.

Catatan: tab Cover memakai tabel baru `rpel`. Setelah memperbarui Code.gs, jalankan ulang penerapan (Kelola penerapan → Edit → Versi baru).

## Tata Usaha (Des 2026)
- **Dasbor Koordinator TU** dengan 6 subbidang & penugasan petugas (hak akses diperiksa di server).
- **Kepegawaian**: personal record, riwayat, dokumen & lembar pembatas, cuti/izin, daftar hadir manual F4 mendatar + rekap & arsip, KGB/pangkat/pensiun/mutasi (pengingat), SKUMPTK, surat tugas/keterangan, monitoring tenggat. **Kepegawaian Saya** untuk setiap pegawai.
- **Gaji & insentif (rahasia)**: komponen, nominal per TMT, Draf → Verifikasi → Final → Arsip dengan snapshot, koreksi beralasan, laporan, slip, SPJ & tanda terima.
- **Administrasi Kesiswaan TU**, **Operator Dapodik**, **Persuratan** (nomor terpusat tanpa ganda), **Template Dokumen** (DRAF → Resmi, berversi).
- Detail progres & sisa pekerjaan: `DEVELOPMENT_PROGRESS.md`.

## Aktivasi Document Center (sekali, oleh pemilik akun Google sekolah)
Document Center menyimpan berkas di Google Drive akun sekolah. Agar izin Drive tidak mendadak membuat seluruh aplikasi berhenti saat deploy otomatis, kode memanggil Drive secara tidak langsung dan fitur dokumen menampilkan "belum diaktifkan" sampai izin diberikan.
Aktivasi dilakukan bersamaan (±5 menit, saat pemilik akun di depan PC):
1. Pengembang mengirim pembaruan kecil yang menambahkan pemanggilan Drive langsung pada fungsi `setup` (deploy otomatis).
2. Pemilik akun segera membuka Apps Script → pilih fungsi `setup` → **Jalankan** → **Izinkan** dengan akun sekolah.
3. Uji unggah satu PDF di menu Document Center. Selama langkah 1–2 aplikasi bisa meminta izin sebentar; data tidak terpengaruh.
