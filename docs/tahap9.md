# LIMATA · Tahap 9

Sumber kerja lokal cabang rapor. Tahap 4–8 ada di edeeb74. Periksa git log dan DEVELOPMENT_PROGRESS.md sebelum melanjutkan. Jangan mengganti salinan lokal dengan main. Tahap 10 belum disetujui.

## Pengujian lokal

- Jalankan sh build.sh, node tests/regression.cjs, node tests/peran.cjs dan python tests/integrasi.py dari akar repo. Gunakan Chromium dan Playwright. Uji integrasi memblokir semua akses jaringan luar, memuat index.html dengan URL lokal dan mengirim permintaan dari dua sesi ke satu doPost di Code.gs dengan emulator Spreadsheet dan CacheService.
- node tests/integrasi.cjs --ukur menguji 24 guru berurutan, 768 siswa sintetis, 48 JP, penolakan versi lama dan 60 pembacaan dashboard. Angka waktu berasal dari Node lokal. Emulator tidak mengukur antrean kunci bersamaan, latensi Google, batas penyimpanan cache atau kuota Google.
- node tests/paket9.cjs memverifikasi pengaman paket dan 48 JP di emulator. Seluruh contoh memakai data fiktif.

## Pekerjaan tersisa di Google

Gunakan proyek uji terpisah. Jalur GitHub main dan alamat dalam src/core.js mengarah ke aplikasi yang dipakai sekolah. Jangan menggunakannya untuk data simulasi.

1. Untuk pengukuran terbatas di Google, gunakan spreadsheet baru kosong bernama LIMATA-UJI-9 dengan proyek Apps Script terikat baru. Tempatkan Code.gs dan isi tests/tahap9.gs.txt sebagai dua file skrip di proyek uji saja. Jangan jalankan setup produksi. Jalankan ujiLokalGoogle9 satu kali dari editor. Tidak perlu menerbitkan web app untuk langkah ini. Fungsi membuat tabel fiktif dan mengukur 24 penyimpanan berurutan lalu satu pembacaan. Penggunaan ulang dan sasaran yang tidak sesuai ditolak.
2. Uji browser dari dua perangkat memerlukan deployment uji lain dengan akses terbatas, konfigurasi URL uji dan akun uji terpisah. Verifikasi login, satu klik 2 JP, koreksi satu jam, status harian tetap, penolakan bentrok dan pemulihan jaringan. Jangan menyalin PIN atau identitas siswa ke chat.
3. Ukur waktu tunggu dan galat pada eksekusi Google. Satu dashboard aktif delapan jam pada interval 60 detik menghasilkan sekitar 480 pemeriksaan berkala ditambah muat awal, kembali ke tab dan tombol manual. Bandingkan beban aktual dan kuota akun sebelum memutuskan rilis.
4. Validasi leger contoh sekolah tanpa identitas dan cetak F4 fisik. Catat hasil yang benar-benar terjadi. Minta persetujuan eksplisit sebelum tahap 10.
