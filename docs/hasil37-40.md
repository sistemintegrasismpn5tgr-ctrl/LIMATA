# LIMATA • Pemeriksaan tahap 37–40

**Keputusan sementara tahap 40 — tunda peluncuran.** Versi uji berasal dari d7f33a1. Server sekolah dan data produksi tidak diubah. Hasil simulasi hanya berlaku untuk data fiktif.

## 37 · Penggunaan di HP, tablet dan laptop

Pada layar 320 piksel, kolom jadwal dan laporan kas melewati batas halaman sebanyak 6 piksel. Lebar minimum kolom kini mengikuti ruang yang tersedia. Menu akun dapat digulir pada layar pendek. Tombol masuk, pilihan peran dan Keluar mendapat area sentuh lebih besar. Jam, kegiatan, jumlah JP dan templat cetak tetap.

Chromium memeriksa satu halaman tugas per profil pada ukuran 320 × 640, 390 × 844, 768 × 1024, 844 × 390, 1024 × 768 dan 1366 × 768. Seluruh 114 kombinasi lulus pemeriksaan lebar halaman, batas panel dan keterjangkauan tombol Keluar. Tabel lebar tetap bisa memiliki gulir sendiri.

## 38 · Cadangan dan pemulihan

[Paket khusus pengelola](../cadangan38/README.md) mencadangkan spreadsheet uji ke Drive pribadi, memeriksa isi dan memulihkan ke salinan baru. Pengujian lokal mencakup baris ke-501, cadangan berubah, akses bersama, kegagalan salin, sumber tak tersedia dan penghentian pemicu. Pemicu harian belum dipasang di Google. Lampiran eksternal harus dicadangkan terpisah.

## 39 · Panduan dengan tangkapan layar

[Unduh buku F4](panduan39/LIMATA.pdf) atau [paket per peran](panduan39/Per-peran.zip). Pilih peran di daftar isi. Buku memuat 19 profil termasuk pengurus siswa, panduan masuk, aktivasi, contoh tugas dan lembar cepat. Contoh TU membahas persuratan. Akses bidang lain mengikuti penugasan. Hindari membagikan kartu aktivasi bersama buku.

## 40 · Pemeriksaan sebelum peluncuran

| Bukti | Hasil |
|---|---|
| Regresi dan akses | 107 pemeriksaan regresi dan 1.003 pemeriksaan hak akses untuk 17 peran lulus di emulator |
| Akun simulasi | 62 dari 67 pegawai simulasi memiliki akun. Lima dikecualikan. Keputusan simulasi tidak berlaku untuk pegawai asli |
| Presensi | Konfirmasi JP, koreksi, pemuatan ulang dan gangguan jaringan diuji tanpa data sekolah |
| Uji browser | 18 skrip lulus. Simulasi tambahan T11 lulus untuk empat bidang TU, peran pimpinan, Kesiswaan, BK, Sarpras, sinkronisasi dan konfirmasi guru. Uji rapor menghasilkan PDF 64 halaman |
| Perangkat dan Google | 12 skenario T11 masih perlu bukti lapangan. Pengujian Google tahap 32 hanya berlaku pada versinya |
| Cadangan | Uji Google dengan salinan, cek hasil pemulihan dan eksekusi otomatis hari berikutnya masih diperlukan |

### Urutan pemeriksaan di sekolah

1. Pengelola menyiapkan salinan fiktif dan versi antarmuka serta server yang sesuai. Jalankan [uji pemulihan](../cadangan38/README.md). Hindari memakai proyek server sekolah. Jangan menerapkan paket lama Uji32 sebagai aplikasi web.
2. Mulai dari T11.01–04 dengan laptop dan HP. Di kelas uji 7A, tandai satu siswa sakit lewat piket, muat ulang akun guru, periksa 31 hadir dan satu sakit, lalu konfirmasi JP 3–4. Pastikan presensi harian tetap. Uji konflik dan batas wali kelas.
3. Ikuti [12 skenario penerimaan](penerimaan30.md) untuk BK, Sarpras, Kesiswaan, Humas, TU, rapor dan pengukuran layanan Google. Gunakan [jadwal contoh](uji-f4-kelas.pdf) dan [laporan contoh](uji-f4-lap.pdf) untuk cetak F4 215 × 330 mm, skala 100%. Garis kontrol laporan harus 100 mm.
4. Catat hasil nyata di lembar Lapangan. Jika data berubah tanpa izin, akses rahasia terbuka, ada konflik yang hilang atau pemulihan gagal, hentikan uji dan perbaiki di salinan. Putuskan penerapan bersama sekolah setelah meninjau bukti dan rencana kembali ke versi sebelumnya.

### Verifikasi teknis

Gunakan checkout dengan riwayat Git lengkap. Jalankan `sh tests/rilis40.sh` untuk uji lokal lengkap atau tambahkan `--cepat` untuk pemeriksaan tanpa browser. Pembuatan ulang panduan menggunakan `sh tools/panduan39.sh`. Versi uji memakai Chromium, Playwright, Node, pustaka XLSX untuk uji impor, Python, ReportLab, Open Sans dan PyMuPDF. Arsip tahap 32 dipertahankan. Jangan mencampur sidik versi.
