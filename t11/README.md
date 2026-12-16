# Uji perangkat LIMATA

Untuk pemilik pratinjau privat saja. Jalankan dari akar repositori dengan `node t11/server.cjs` untuk localhost atau `HOST=0.0.0.0 PORT=3000 node t11/server.cjs` di lingkungan pratinjau privat yang membatasi akses. Jangan publikasikan. Semua pengunjung dapat memakai kelima peran. Jangan masukkan data asli.

Layanan membaca index.html, menjalankan Code.gs melalui emulator lokal dan memakai data fiktif uji32 dalam memori. Tanggal simulasi Senin 14 Desember 2026. Memulai ulang proses menghapus perubahan. Hanya penyimpanan presensi, tata tertib, konfirmasi JP dan pulang cepat yang diizinkan. CDN eksternal dinonaktifkan. Pergantian PIN, integrasi Google, impor, ekspor dan cetak perlu pengujian terpisah.

1. Buka tautan privat, pilih Kurikulum lalu Masuk. Periksa dasbor dan menu jadwal. Keluar dan ulangi untuk Admin Sistem, Wali Kelas dan Guru Mapel.
2. Di laptop masuk sebagai Guru Piket. Di HP masuk sebagai Guru Mapel. Gunakan pintasan pada bilah simulasi untuk membuka halaman masing-masing.
3. Di kelas 7A, tandai siswa pertama sakit pada laptop. Tunggu sampai tersimpan. Muat ulang data lewat tombol di aplikasi HP. Periksa 31 hadir dan satu sakit sebelum konfirmasi Matematika JP 3–4.

Jalankan `python t11/cek.py` dengan Playwright dan Chromium untuk menguji proses sementara yang terpisah. Catat hasil perangkat nyata secara terpisah sesuai [panduan penerimaan](../docs/penerimaan30.md).
