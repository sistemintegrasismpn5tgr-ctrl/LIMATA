# LIMATA · Persiapan penerapan tahap 30

Status saat disiapkan: kandidat uji lokal. Perubahan sejak rilis sekolah mencakup kalender, jadwal, pantauan, evaluasi dan pulang cepat. Cabang ini memuat perubahan antarmuka dan Code.gs yang saling bergantung.

## Cara memakai Pulang cepat

Buka **Dasbor Guru Piket → Pulang cepat**. Periksa tanggal di atas tab. Pilih cakupan, isi alasan singkat, lalu periksa konfirmasi sebelum menyimpan. Hindari menulis informasi medis atau rincian pribadi. Tombol **Ubah** dan **Batalkan** tersedia pada catatan yang boleh dikelola.

- **Seluruh sekolah atau satu kelas** — pilih JP terakhir yang tetap berjalan. Jika dua aturan berlaku, jam pulang paling awal yang dipakai. JP berikutnya dikeluarkan dari pantauan, kebutuhan pengganti, presensi dan perhitungan JP untuk tanggal tersebut. Jadwal induk tetap. Kegiatan sebelum pulang masih dihitung sebagai hari efektif.
- **Izin siswa** — pilih kelas, siswa dan waktu WIB. Jika siswa pulang saat pelajaran berlangsung, periksa JP itu secara manual. Mulai JP berikutnya, izin menjadi acuan konfirmasi. Status harian yang sudah tercatat sakit, izin, alpa atau dispensasi tetap diutamakan. Konfirmasi yang sudah disimpan tidak ditulis ulang. Periksa kembali bila waktu izin dikoreksi.
- **Akses** — Admin Sistem, Kurikulum, Kesiswaan dan Kepala Sekolah mengelola semua cakupan. Guru piket sesuai hari dan wali kelas untuk kelas binaan dapat mengelola izin perorangan. BK dapat meninjau untuk pendampingan. Guru mapel melihat izin siswa kelas yang diajar hari ini tanpa alasan atau pencatat, kecuali bila juga punya peran berwenang.
- **Sinkronisasi** — penyimpanan memerlukan koneksi. Dashboard Kurikulum hari ini memperbarui status secara berkala. Muat ulang akun guru setelah perubahan. Jika ada penolakan karena data berubah, periksa versi terakhir sebelum mengirim lagi.

## Pemeriksaan lokal dan lapangan

1. Jalankan `sh tests/rilis30.sh` pada salinan kerja. Gunakan Node, Python dengan Playwright dan PyMuPDF, Chromium, pdfinfo serta pustaka SheetJS lokal sesuai src/head.html melalui XLSX_JS. Opsi `--cepat` menjalankan build dan uji Node saja.
2. Pada lingkungan uji terpisah, gunakan spreadsheet kosong dan data fiktif. Jangan menjalankan paket simulasi pada data sekolah. Uji akses akun, pergantian jadwal, rapor, presensi dan cetak sesuai lembar T11 internal. Uji pula 30 rombel Senin dengan 9 JP per kelas, sekolah selesai JP 6 dan 7A selesai JP 4. Hasil yang diharapkan 178 JP dan 92 JP ditiadakan. Batalkan kedua aturan, pastikan kembali ke 270 JP. Verifikasi Jumat hanya 5 JP.
3. Uji izin siswa pukul 09.00 WIB pada dua perangkat. Jam ketiga sudah berlangsung, jam keempat memakai izin. Periksa presensi harian tetap sama, catatan di luar kelas binaan dibatasi, alasan tidak terbuka untuk guru mapel biasa, serta hasil setelah pembatalan. Periksa cetak F4 dan A3 dengan printer sekolah.
4. Sebelum rilis, catat versi deployment dan commit produksi, cadangkan spreadsheet dengan izin terbatas dan pastikan antrean penyimpanan kosong. Tinjau perubahan terhadap main. Push ke main dapat memicu penerapan otomatis. Persetujuan penerapan dan hasil uji lapangan dicatat secara internal.
5. Saat rilis disetujui, perbarui deployment Apps Script yang sama dan situs dengan versi serasi. Tabel versiJadwal dan pulang dibuat saat dibaca. Pastikan akses awal, data semester dan 30 kelas benar. Tetapkan versi awal jadwal hanya setelah jadwal diverifikasi. Hindari perubahan jadwal sebelum versi awal disimpan.
6. Jika verifikasi gagal, hentikan input baru, pulihkan versi deployment dan situs sebelumnya, lalu cocokkan data yang masuk sejak rilis. Jangan menghapus tabel baru atau menimpa transaksi setelah cadangan tanpa rekonsiliasi.

Hasil lokal tidak membuktikan kinerja jaringan Google, persetujuan sekolah atau hasil printer fisik.
