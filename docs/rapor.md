# Rapor semester F4

Buka **Kurikulum → Nilai & Leger → Rapor semester**. Kurikulum dan Admin Sistem dapat mengelola semua kelas aktif. Wali kelas hanya dapat mengelola kelas binaan. Kepala Sekolah dapat membaca dan mencetak. Pengguna dengan lebih dari satu peran mengikuti kewenangan gabungannya.

## Dari Excel ke rapor

1. Pastikan kelas, semester dan tahun pelajaran sesuai. Pilih kelas. Klik **Unduh leger kelas (.xlsx)** untuk memperoleh daftar siswa beserta isian rapor yang sudah tersimpan atau sedang diedit. Untuk kelas baru, daftar mapel mengikuti penugasan. Jika kosong, sesuaikan daftar awal dari contoh.
2. Isi satu siswa per baris. Pertahankan NIS, NISN dan nama. Gunakan format teks untuk nomor identitas. Untuk rumus Excel, hitung dan simpan terlebih dahulu supaya nilai terakhir terbaca. Ekspor **Leger kelas** LIMATA juga dapat dipilih. Ekspor tersebut berisi nilai, sedangkan capaian dapat diisi manual.
3. Pilih berkas .xlsx atau .xls. Pilih lembar dan periksa kolom yang diabaikan. Jika perlu, buka **Sesuaikan baris judul dan kolom**, ubah nomor baris dan judul lalu klik **Periksa ulang**. Gunakan judul seperti Nilai IPA, Capaian IPA, Kokurikuler, Ekskul 1, Keterangan Ekskul 1, Sakit, Izin, Tanpa Keterangan, Catatan Wali Kelas dan Tanggapan Orang Tua. Kosongkan judul kolom tambahan yang tidak dipakai.
4. Jika NIS dan NISN tidak tersedia, nama harus cocok dengan tepat satu siswa di kelas. Periksa nama dan nomor identitas yang tidak cocok, siswa berulang, serta nilai di luar 0–100. Hapus baris total sebelum mengimpor. Semua kesalahan harus diperbaiki sebelum penerapan. Sel kosong dilewati. Angka nol tetap dihitung sebagai isian.
5. Buka **Lihat perubahan per sel**. Pilih **Terapkan ke editor**, kemudian periksa dan koreksi per siswa. Untuk menghapus isi lama, kosongkan langsung di editor. Perubahan mapel di editor berlaku bagi siswa terpilih.
6. Lengkapi identitas sekolah, fase, tanggal rapor, nama dan NIP penanda tangan. Ini berlaku bagi kelas dalam semester yang dipilih. Klik **Simpan perubahan** sebelum berpindah menu. Rapor disimpan di tabel raporSemester terpisah dari nilai sumber. Bila versi sudah berubah, unduh salinan, muat kelas kembali dan cocokkan perubahan sebelum mengimpor ulang.

## Cetak

Pilih **Cetak siswa** atau **Cetak satu kelas**. Periksa pratinjau dan tanggal rapor. Gunakan ukuran F4 215 × 330 mm, skala 100%, margin nol, tanpa header/footer browser. Nomor halaman dimulai dari satu untuk setiap siswa. Jumlah halaman menyesuaikan panjang teks. Rapor menampilkan tempat tanda tangan, tanpa tanda tangan elektronik.

## Uji sebelum rilis

Gunakan Code.gs dan index.html dari revisi yang sama pada deployment uji. Periksa tabel raporSemester, pembatasan kelas, edit serentak dan cetak fisik. Gunakan berkas uji tanpa identitas asli. Untuk tes lokal siapkan Python Playwright, Chromium, PyMuPDF dan variabel XLSX_JS berisi lokasi berkas xlsx.full.min.js versi yang dimuat aplikasi. Jalankan sh build.sh, node tests/peran.cjs dan python tests/rapor.py.

## Pemeriksaan sebelum cetak

- Indikator kelengkapan menghitung siswa dengan nilai dan capaian terisi untuk setiap mapel di editor. Nilai 0 sah. Periksa juga tanggal, identitas, catatan dan penanda tangan secara terpisah.
- Gunakan **Sebelumnya**, **Berikutnya** atau **Cari yang belum lengkap** untuk berpindah siswa. Isian yang belum disimpan tetap tersedia selama mengedit kelas yang sama.
- **Urungkan impor** mengembalikan seluruh isian siswa yang terkena impor terakhir, termasuk membatalkan edit lanjutan pada siswa tersebut. Edit siswa lain dan identitas kelas tetap dipertahankan. Fitur ini hanya berlaku sebelum penyimpanan ke server.
- Bila pemeriksaan impor menunjukkan alamat sel bermasalah, buka Excel, perbaiki rumus dan hitung ulang, lalu simpan dan impor lagi.
- Jika peringatan meninggalkan halaman muncul, pilih batal untuk kembali menyimpan. Pengingat tutup tab bergantung pada browser. Simpan secara berkala karena editor tidak menyimpan salinan otomatis di perangkat.
- Jumlah mapel di halaman pertama mengikuti ruang tersedia. Jika semua mapel muat, kokurikuler mulai di halaman kedua. Periksa kembali hasil pratinjau pada perangkat cetak.
