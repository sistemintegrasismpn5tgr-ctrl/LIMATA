# Cabang integrasi — 23 Desember 2026

Dasar: `main` b3c0f3f + `tahap-41-uji` 50145e3 + `t14c-piket-aktual` af921da. Belum masuk `main`, belum dipasang di server sekolah. Semua uji memakai data fiktif dan server tiruan.

## Yang disatukan
- **Login mengikuti `main`**: kunci PIN per akun, perangkat dikenal, "Ingat saya", kepemilikan catatan, pembatasan biodata. Nama, NIP, atau ID pegawai dapat dipakai.
- Akun dari penugasan dan kartu akses F4 tetap ada, tetapi memakai **PIN acak yang wajib diganti**. PIN awal bersama dan kode aktivasi dari tahap 33 dihapus. PIN BK dan Kepala Sekolah tidak diterbitkan Admin.
- Jadwal memakai 30 rombel, 9 JP Senin–Kamis, 5 JP Jumat. Server dan tampilan kini memakai acuan yang sama.
- Cakupan piket dan pengganti memakai jadwal yang berlaku pada tanggal terpilih.

## Yang diperbaiki
| Masalah | Sekarang |
|---|---|
| Server T14.C menganggap 8 JP per hari dan 6 JP Jumat | Sama dengan aturan sekolah |
| Penyusun otomatis kurang 59–86 JP pada 30 rombel yang penuh | 1.230 dari 1.230 JP tanpa bentrok pada semua percobaan, ± 6 detik |
| Buku nilai: simpanan terakhir menimpa perangkat lain | Simpanan dari versi lama ditolak |
| Simpanan yang ditolak server dikirim ulang terus | Dihentikan; pengguna memilih kirim lagi atau pakai data server |
| T14.C menolak presensi piket saat internet putus | Tercatat di antrean lalu dikirim; catatan wali kelas tidak bisa ditimpa piket |
| Akun tetap terkunci setelah PIN dibuat ulang | Kunci ikut terbuka |
| Nama pegawai pada contoh Excel | Diganti contoh fiktif |

## Aplikasi (PWA)
- Bisa dipasang dari Chrome, Edge, dan Safari (Tambahkan ke Layar Utama).
- Tampilan terbuka tanpa internet. **Data sekolah tidak ikut disimpan** oleh PWA; masuk dan memuat data tetap perlu internet.
- Saat ada versi baru muncul tombol Muat ulang; halaman tidak dimuat ulang sendiri.
- `build.sh` mengisi nomor versi di `sw.js`. Simpan `index.html` dan `sw.js` bersama.
- Layar pindai perpustakaan dari cabang `perpustakaan-pwa` tidak dimasukkan karena dikerjakan sebagai aplikasi terpisah.

## Pemeriksaan
`sh tests/node.sh` (24 pemeriksaan) dan `python3 tests/<nama>.py` (20 uji layar, termasuk `pwa.py`). Uji layar yang memakai Excel memerlukan `xlsx.js` di folder induk.

## Sebelum masuk main
1. Persetujuan Product Owner: cara login, dan "Ingat saya" yang sekarang tercentang otomatis (berisiko di komputer bersama).
2. Cadangan Google Sheet yang terbukti bisa dibuka.
3. Uji di salinan Google terpisah (`uji41/README.md`), dua perangkat, dan cetak F4.
4. Pasang `Code.gs` dan `index.html` dari commit yang sama. Tabel `versiJadwal` dan `pulang` dibuat otomatis saat pertama dipakai.
5. Keputusan untuk `dev/dual-penugasan` (belum disatukan).
