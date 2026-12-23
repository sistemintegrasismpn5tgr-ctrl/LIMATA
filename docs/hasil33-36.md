# LIMATA · Hasil tahap 33–36

> Pembaruan integrasi 23 Desember 2026: kartu memuat PIN acak yang wajib diganti saat pertama masuk. PIN awal bersama dan kode aktivasi tidak dipakai lagi. Lihat [integrasi.md](integrasi.md).

**Status** — Pengembangan dan pengujian lokal selesai. Belum dirilis ke sekolah. Semua skenario yang menulis data menggunakan identitas fiktif di emulator. Persetujuan di simulasi tidak berlaku bagi pegawai sekolah.

| Tahap | Yang diuji | Hasil |
|---|---|---|
| 33 · Akun | 67 pegawai simulasi, 2 akun lama dan 60 penerbitan baru | 62 akun, 5 pegawai tanpa akun. Nama atau NIP ganda dilewati saat penerbitan massal. Sembilan pengajuan sensitif diuji melalui akun Kepala Sekolah. |
| 34 · Beranda | 17 peran utama ditambah piket dan pengurus OSIS | 19 profil masuk dan membuka menu tujuan. Beranda menampilkan pintasan sesuai tugas. Wali kelas memiliki tab binaan, pengurus OSIS langsung ke catatan. |
| 35 · Sinkronisasi | Piket, guru, wali kelas dan kurikulum | Catatan sakit mengubah 32 menjadi 31 hadir. Konfirmasi JP terlihat di dasbor. Antrean luring terkirim saat jaringan kembali. Perubahan bersamaan memunculkan pilihan penyelesaian. |
| 36 · Akses | 1.003 pemeriksaan hak akses, 107 pemeriksaan regresi serta uji khusus TU | Lulus. Petugas tanpa penugasan tidak otomatis menerima enam bidang. Akses gaji mengikuti perubahan petugas kepegawaian pada pembacaan berikutnya. |

## Catatan pengoperasian

- Di Pegawai & Akun, gunakan **Aktivasi pegawai berperan** untuk akun yang sudah punya peran dan belum punya PIN. Pilih satu orang untuk uji pertama. **Buat akun dari penugasan** tetap digunakan untuk calon guru dan wali kelas yang belum memiliki peran.
- Administrator memeriksa identitas penerima sebelum menyerahkan kartu secara pribadi. Kode aktivasi 12 karakter pada kartu wajib diisi bersama PIN pribadi baru. Lima kesalahan kode memblokir aktivasi 15 menit. Kehilangan kartu memerlukan reset oleh petugas berwenang. Jangan membagikan kartu kolektif. Kepemilikan kartu menjadi bukti aktivasi, sehingga penyerahan tetap perlu diawasi.
- Operator BOS/BOP memperoleh pintasan bidang. Penugasan ini tidak memberi hak Bendahara. Pekerjaan transaksi dan pelaporan dana lengkap belum dibuktikan oleh uji pintasan.
- Jika presensi berbeda, periksa tanggal, siswa dan kedua catatan. Pilih data server atau kirim catatan lokal setelah dikonfirmasi. Pemeriksaan ini berlaku untuk presensi harian pada klien baru. Hindari mencampurkan versi lama dan baru.
- Perubahan peran perlu dimuat ulang. Uji juga dengan keluar lalu masuk kembali. Saat alih tugas, pastikan akun lama tidak lagi melihat data khusus.

## Keputusan sebelum rilis

1. Konfirmasi daftar pemilik akun, termasuk guru yang tidak tercantum di pembagian JP. Pertahankan pegawai tanpa tugas aplikasi di data induk tanpa kartu.
2. Jalankan uji pada salinan Apps Script dan spreadsheet terpisah menggunakan versi antarmuka dan server yang sama. Uji aktivasi satu akun, login ulang, akses ditolak dan reset.
3. Lakukan [uji penerimaan T11](penerimaan30.md) di laptop, HP dan printer fisik. Periksa koneksi terputus, perubahan bersamaan, dokumen BK, surat, rapor dan hasil cetak F4. Simulasi Chromium tidak membuktikan hasil perangkat fisik.
4. Pastikan cadangan serta pemulihan berhasil. Tinjau tampilan tahap 37, siapkan pemulihan tahap 38 dan perbarui manual tahap 39. Putuskan rilis tahap 40 setelah bukti lapangan tersedia.
5. Saat penerapan disetujui, Kepala Sekolah memutus pengajuan BK dan Bendahara melalui Persetujuan Peran. Aktivasi pegawai secara bertahap. Jangan menerbitkan seluruh kartu sebelum uji satu akun berhasil.

## Bukti dan batas pengujian

Uji lokal menggunakan Node, Chromium, Playwright dan data fiktif. Sebanyak 18 skrip browser dalam tests selesai lulus setelah pemeriksaan identitas disesuaikan dengan menu akun kanan atas. Uji tambahan T11 memeriksa 13 pilihan profil, empat pembagian TU, kartu, persetujuan, konflik dan pemulihan koneksi. Jadwal simulasi mencakup 30 rombel dan 1.230 JP, Senin–Kamis 9 JP dan Jumat 5 JP. Uji 30 guru berjalan berurutan di emulator. Kapasitas Google saat login bersamaan belum diukur.

Untuk mengulang, gunakan checkout dengan riwayat commit 877e460 dan dependensi uji terpasang. Jalankan `sh tests/rilis30.sh --cepat` untuk rangkaian Node, `sh tests/rilis30.sh` untuk rangkaian lengkap, atau `TU36=1 python3 t11/cek.py` untuk simulasi lintas profil. Periksa sidik versi dengan `sha256sum -c t11/sha256.txt`. Paket arsip Google 32.1 tetap diverifikasi terhadap versi asalnya dan tidak dijalankan di Google dalam pengujian ini.

[Petunjuk simulasi privat](../t11/README.md)
