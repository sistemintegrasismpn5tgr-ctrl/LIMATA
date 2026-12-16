# Uji perangkat LIMATA

Untuk pemilik pratinjau privat saja. Jalankan dari akar repositori dengan `node t11/server.cjs` untuk localhost atau `HOST=0.0.0.0 PORT=3000 node t11/server.cjs` di lingkungan pratinjau privat yang membatasi akses. Jangan publikasikan. Semua pengunjung dapat memakai semua profil simulasi. Jangan masukkan data asli.

Layanan membaca index.html, menjalankan Code.gs melalui emulator lokal dan memakai data fiktif uji32 dalam memori. Tanggal simulasi Senin 14 Desember 2026. Memulai ulang proses menghapus perubahan. Simulasi menyediakan presensi, tata tertib, konfirmasi JP, pulang cepat, kartu pegawai fiktif dan keputusan peran fiktif. CDN eksternal dinonaktifkan. Pergantian PIN, integrasi Google, impor, ekspor dan cetak perlu pengujian terpisah.

1. Buka tautan privat, pilih Kurikulum lalu Masuk. Periksa dasbor dan menu jadwal. Keluar dan ulangi untuk Admin Sistem, Wali Kelas dan Guru Mapel.
2. Di laptop masuk sebagai Guru Piket. Di HP masuk sebagai Guru Mapel. Gunakan pintasan pada bilah simulasi untuk membuka halaman masing-masing.
3. Di kelas 7A, tandai siswa pertama sakit pada laptop. Tunggu sampai tersimpan. Muat ulang data lewat tombol di aplikasi HP. Periksa 31 hadir dan satu sakit sebelum konfirmasi Matematika JP 3–4.

Jalankan `python t11/cek.py` dengan Playwright dan Chromium untuk menguji proses sementara yang terpisah. Catat hasil perangkat nyata secara terpisah sesuai [panduan penerimaan](../docs/penerimaan30.md).

## Beranda Wali Kelas

Masuk sebagai Wali Kelas lalu pilih tab Wali Kelas pada beranda. Periksa 7A, catatan harian, izin pulang dan tombol Kendali kelas. Gunakan Guru Mapel untuk kembali ke jadwal mengajar. Uji perubahan dari piket dengan Muat ulang data. Bandingkan dengan akun khusus Guru Mapel yang tidak memiliki tab wali.

Periksa versi ini dengan `sha256sum -c t11/sha256.txt` dari akar proyek. Berkas sidik dan buku tahap 32 adalah arsip sebelum perubahan beranda. Untuk memeriksa arsip dengan tools/verifikasi32.py, gunakan salinan commit bf6465a.

## Menu akun

Masuk sebagai Wali Kelas lalu tekan nama di kanan atas. Pilih Guru pada Ganti peran, periksa menu mengajar, lalu pilih Wali Kelas untuk memantau 7A. Pilih Semua peran saya untuk mengembalikan kedua tab. Tekan nama lalu Keluar untuk kembali ke halaman masuk. Akun Guru Mapel yang hanya memiliki satu peran tidak mendapat pilihan Ganti peran.

## Tahap 33–36

Pilih **Tata Usaha dan peran lainnya** untuk membuka empat contoh TU, Kepala Sekolah, Kesiswaan, BK dan Sarpras. Untuk akun rangkap pilih menu kanan atas lalu TU. Pilih **Kepala Sekolah → Persetujuan Peran** untuk melihat sembilan permohonan contoh. Gunakan **Admin Sistem → Pegawai & Akun → Aktivasi pegawai berperan** untuk mencoba penerbitan kartu. Profil demo langsung masuk menggunakan PIN terisi otomatis. Penggantian PIN dan validasi kode diuji di proses lokal tersendiri.

Jalankan `TU36=1 python3 t11/cek.py` untuk menguji 13 profil. [Baca laporan](../docs/hasil33-36.md).
