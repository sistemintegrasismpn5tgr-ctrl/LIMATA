# LIMATA · Keputusan rilis tahap 32

**Tunda penerapan ke sekolah.** Paket persiapan tersedia. Dua belas skenario pada lembar Lapangan T11 masih berstatus Belum diuji saat diperiksa. Status ini berarti bukti lapangan belum tersedia. Spreadsheet Google terpisah dengan data fiktif sudah disiapkan. Lihat [uji awal T11](../uji32/README.md). Eksekusi internal Apps Script revisi 32.1 lulus. Jangan jalankan ulang skrip satu kali ini.

## Hasil Google 32.1

Tab Mulai mencatat empat akses sesuai, penolakan wali kelas lain dan konflik perubahan sesuai harapan. Pengukuran internal 16.213 ms mencakup rangkaian simulasi. Tiga catatan tersimpan untuk izin siswa pukul 09.00, pulang sekolah pukul 12.05 dan kelas 7A pukul 10.55. Tersisa 178 JP dari 270 JP. Kolom hash PIN sementara kosong setelah eksekusi.

Berikutnya siapkan antarmuka dan layanan web uji terpisah untuk T11.01. Paket simulasi internal tidak menyediakan endpoint web. Verifikasi login dari perangkat pengguna tetap diperlukan.

## Paket untuk pengelola

- [Buku bergambar 41 halaman F4](panduan32/LIMATA.pdf) dengan daftar isi yang dapat dipilih.
- [Panduan terpisah dan lembar cepat](panduan32/Per-peran.zip) berisi 19 pasang PDF. Bagikan berkas sesuai tugas. Guru Piket memakai akun Guru dengan penugasan piket. Pengurus siswa OSIS memakai NIS/NISN dan PIN tersendiri.
- [Pedoman akun](akun31.md), [lembar uji T11](penerimaan30.md), [contoh cetak jadwal](uji-f4-kelas.pdf) dan [laporan dengan garis ukur](uji-f4-lap.pdf).

## Bukti tahap 31C dan 31D

Kode aplikasi yang diuji berasal dari `941ce16695e6c1b0c9660d9c95a1930b2a64efff`. Pemeriksaan terhadap main `b1a6d5edea4cbfdb4ec41c48d66b178abd673ae5` tidak menemukan konflik gabung. Gunakan [sidik berkas](panduan32/sha256.txt) untuk memastikan versi aplikasi yang sedang diuji.

| Lingkup | Hasil lokal |
|---|---|
| Build dan regresi | Build sinkron, 107 pemeriksaan regresi lulus |
| Akses | 1.003 pemeriksaan 17 peran lulus di emulator |
| Skenario browser | 17 skrip Python pada rangkaian awal lulus, termasuk dua sesi presensi, penggantian PIN, cetak kartu simulasi dan rapor |
| Pemeriksaan tambahan | 19 profil berhasil masuk dan membuka menu sasaran. Screenshot beranda dan tugas utama menggunakan data fiktif. Uji ini tidak menjalankan setiap transaksi pada setiap menu |
| Panduan | 41 halaman F4, 19 tautan daftar isi dan 38 PDF terpisah diperiksa. Belum dicetak pada printer sekolah |

## Urutan verifikasi sebelum keputusan

1. **Pemilik Apps Script dan Admin Sistem** menyiapkan salinan terisolasi berisi data fiktif. Pastikan aplikasi, spreadsheet, penyimpanan Drive dan URL layanan uji terpisah dari produksi. Periksa bahwa PIN_ADMIN pribadi sudah disetel. PIN bawaan lama tidak berlaku. Jangan mencatat PIN di lembar uji.
2. **Admin, Kurikulum, Guru dan Wali Kelas** mulai dari T11.01 pada salinan uji. Periksa pergantian PIN pertama, peran rangkap, penguncian, reset, pembatasan kelas dan pencetakan kartu. Uji satu akun dahulu. Cocokkan daftar calon dengan SK sebelum penerbitan nyata.
3. **Piket dan guru mapel** menjalankan T11.02–03 pada dua perangkat fisik. Coba koneksi putus dan tersambung kembali. Uji izin siswa, pulang satu kelas dan seluruh sekolah sesuai [skenario 30 rombel](rilis30.md). Pertahankan Senin–Kamis 9 JP dan Jumat 5 JP.
4. **Pengelola bidang** menjalankan T11.04–10. Periksa batas akses, kerahasiaan BK, inventaris, kegiatan, surat dan perlindungan nilai manual. Catat hasil aktual serta kendala pada lembar internal.
5. **TU dan pengelola teknis** memeriksa T11.11–12. Cetak fisik F4 pada skala 100%, ukur garis 100 mm, periksa A3 bila digunakan. Catat waktu tunggu dan kuota saat aktivitas rutin pada layanan uji Google.
6. **Penanggung jawab sekolah** meninjau bukti dan menyetujui atau menunda penerapan. Tunda jika ada masalah akses, kebocoran data, kehilangan perubahan, ketidakcocokan versi atau hasil penting yang belum terverifikasi.

## Saat sekolah menyetujui rilis

- Catat versi situs dan deployment Apps Script yang benar-benar aktif. Pastikan antrean kosong, buat cadangan terbatas dan periksa pemulihan pada salinan. Tetapkan petugas pemantau dan waktu henti input.
- Periksa lagi perubahan main serta pengaturan LIMATA_AUTO_DEPLOY. Push ke main dapat memicu penerapan. Gunakan satu jalur penerapan yang disetujui dan pasangkan antarmuka dengan backend versi sama.
- Setelah penerapan, cek halaman publik, login admin serta akun terbatas, periode, 30 kelas, jadwal, dan pembatasan data secara baca saja. Jangan memasukkan catatan fiktif ke produksi. Setelah pemeriksaan berhasil, buka akses bertahap dan pantau laporan kendala.

## Pemulihan

Jika login, batas akses atau penyimpanan bermasalah, hentikan input baru dan distribusi kartu. Catat waktu dan versi yang terdampak. Pulihkan situs dan deployment sebelumnya sebagai pasangan. Pastikan PIN utama pribadi tetap berlaku. Kode lama tidak mengenali penanda PIN awal baru. Admin perlu menangani akun yang belum menyelesaikan aktivasi. Rekonsiliasi transaksi sejak cadangan sebelum membuka kembali input. Jangan menimpa database aktif dengan cadangan lama tanpa pemeriksaan.

## Mengulang pemeriksaan lokal

Jalankan dari akar repo dengan Node, Python, Chromium dan Playwright sesuai panduan pengujian proyek.

- `sh tests/rilis30.sh` menjalankan rangkaian lengkap termasuk tests/manual32.py pada versi ini.
- `python3 tools/verifikasi32.py` memeriksa sidik berkas, tautan, ukuran dan kesesuaian isi ZIP dengan buku memakai PyMuPDF.
- Untuk membuat ulang panduan, jalankan `MANUAL32=../shots32 python3 tests/manual32.py` lalu `MANUAL32=../shots32 python3 tools/buku32.py` dengan ReportLab, PyMuPDF dan Open Sans. Tinjau hasil render, lalu perbarui sidik berkas setelah versi kandidat diperiksa. Jangan menyimpan data nyata atau screenshot produksi di repositori.
