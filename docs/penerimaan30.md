# Uji penerimaan LIMATA tahap 30

Versi aplikasi yang diperiksa adalah `41c1446b418d46f1712bfb56ea267f81dd9b33d7`. Seluruh 12 skenario T11 pada lembar Lapangan masih berstatus **Belum diuji**. Hasil lokal di bawah ini hanya untuk persiapan. Versi ini belum diterapkan ke sekolah.

## Bukti lokal

- Jalankan `sh tests/rilis30.sh` untuk memeriksa build, regresi, hak akses dan antarmuka. Pada pemeriksaan awal, 107 uji regresi dan 1.003 pemeriksaan akses untuk 17 peran lulus. Sebanyak 16 skrip Python lulus dalam rangkaian awal.
- Skrip ke-17, `python3 tests/penerimaan.py`, lulus terpisah dan otomatis disertakan pada putaran berikutnya. Sepuluh akun fiktif membuka 21 kombinasi peran dan menu melalui Code.gs lokal. Wali kelas hanya melihat 7A dan rekap Sarpras memuat 30 kelas. Simulasi dua sesi browser belum membuktikan sinkronisasi dua perangkat fisik.
- Pemeriksaan baca saja menemukan halaman publik dan logo sesuai main pada b1a6d5e. Layanan menolak permintaan tanpa autentikasi. Pemeriksaan ini tidak membuktikan versi backend atau keberhasilan login.
- Untuk pengujian kandidat, pastikan antarmuka dan layanan Google mengarah ke salinan uji terpisah dengan data fiktif. Jangan gunakan data sekolah untuk uji tulis. Catat versi dan lingkungan pada hasil agar pemeriksaan versi aktif tidak dihitung sebagai penerimaan kandidat.

## Urutan lapangan

Mulai dengan T11.01. Pemilik akun masuk sendiri tanpa membagikan kata sandi. T11.01 dan T11.04 cukup baca saja. Untuk tiap skenario catat perangkat, peran, hasil aktual, waktu dan kendala di lembar internal. Samarkan identitas pada bukti. Jangan unggah data pribadi ke repositori.

| ID | Pemeriksaan | Hasil yang perlu diperiksa |
|---|---|---|
| T11.01 | Admin, Kurikulum, guru dan wali kelas | Dasbor terbuka dan menu sesuai hak masing-masing. |
| T11.02 | Piket dan guru mapel di dua perangkat | Presensi piket terlihat oleh guru. Konfirmasi hanya untuk JP yang diampu. Uji pulang cepat sekolah, satu kelas dan izin satu siswa secara terpisah. Pastikan izin individu tidak mengubah presensi harian. |
| T11.03 | Putus jaringan dan perubahan bersamaan | Setelah tersambung, tidak ada catatan ganda atau perubahan hilang tanpa pemberitahuan. |
| T11.04 | Wali kelas | Hanya rombel binaan yang dapat diakses melalui daftar dan detail. |
| T11.05 | BK | Catatan dan lampiran rahasia tidak terbuka bagi peran tanpa hak. |
| T11.06 | Administrasi BK | Revisi tersimpan dan dapat dibuka kembali sesuai hak. |
| T11.07 | Sarpras | Cocokkan rekap 30 rombel dengan rincian dan inventaris uji. |
| T11.08 | Kesiswaan | Cocokkan daftar kegiatan OSIS dan ekstrakurikuler dengan rekap. |
| T11.09 | Humas dan TU | Laporan sesuai sumber dan batas akses masing-masing. |
| T11.10 | Rapor | Impor leger, sunting manual, buka ulang dan impor kembali. Periksa nilai manual tidak tertimpa tanpa persetujuan. |
| T11.11 | Cetak fisik | Periksa ukuran, batas halaman, nama panjang dan ruang tanda tangan pada dokumen yang memerlukannya. |
| T11.12 | Layanan Google terpisah | Catat waktu muat dan simpan saat penggunaan rutin, galat dan kuota. Hindari uji beban di produksi. |

## Cetak fisik F4

Pilih kertas 215 × 330 mm dan ukuran aktual 100%. Matikan penyesuaian otomatis ke halaman.

1. Cetak [jadwal kelas contoh](uji-f4-kelas.pdf) tegak. Pastikan satu halaman berisi Senin–Kamis masing-masing 9 JP dan Jumat 5 JP, total 41 JP. Periksa waktu, nama mapel, nama guru dan baris terakhir.
2. Cetak halaman pertama [laporan bulanan contoh](uji-f4-lap.pdf) mendatar. Ukur garis di bawah tabel dari tanda kiri ke kanan. Panjangnya harus 100 mm. Jika berbeda, cek ukuran kertas dan skala di pengaturan printer sebelum mencetak enam halaman berikutnya.

Kedua PDF berasal dari aplikasi dengan data fiktif dan diberi penanda uji setelah ekspor. Gunakan [panduan rilis tahap 30](rilis30.md) untuk meninjau hasil sebelum memutuskan penerapan.
