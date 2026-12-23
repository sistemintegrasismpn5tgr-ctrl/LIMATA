# Audit bidang Perpustakaan — 23 Desember 2026

Cabang kerja `perpustakaan-pwa` (3598a36), dibandingkan dengan `main` (b3c0f3f). Cabang ini tidak tertinggal dari main. Status: audit dan rencana. Belum ada perubahan server, data sekolah, merge, atau deployment. Penugasan bidang Perpustakaan masih perlu ditegaskan Product Owner.

## Yang sudah ada di main dan harus dipertahankan
- Menu Sarpras, Lab & Perpustakaan → unit Perpustakaan: Koleksi, Peminjaman, Kunjungan, Rekap, laporan F4, ekspor Excel, impor koleksi (`src/sarpras.js`).
- Tabel `aset`, `pinjam`, `kunjungan`. Peran `Perpustakaan`. Validasi server `validasiSarpras_`.
- Pada salinan Sheet yang diterima 23 Desember, ketiga tabel itu masih kosong.
- `tahap-41-uji` hanya mengubah satu baris `src/sarpras.js` (jadwal lab), tidak menyentuh perpustakaan.

## Bukti perilaku server main (emulator, data fiktif)
| Skenario | Hasil |
|---|---|
| Pinjam saat stok habis | Ditolak, benar |
| Guru biasa mencatat pinjaman | Ditolak, benar |
| Pengembalian | Diterima, benar |
| Pinjam lagi padahal ada buku terlambat | Diterima |
| Buku ketiga untuk siswa yang sama | Diterima |
| Peminjam yang tidak terdaftar | Diterima |
| Perpanjang tenggat | Ditolak, belum didukung |
| Kunjungan ganda pada hari yang sama | Diterima |
| Guru dan Kesiswaan membaca pinjaman serta kunjungan | Terbaca semua |

## Kesenjangan
| Kebutuhan | main | Prototipe `perpustakaan.html` |
|---|---|---|
| Nomor per eksemplar dan barcode | Belum, hanya jumlah per judul | Ada, belum tersimpan ke server |
| Pindai kartu NISN dan buku | Belum, memakai daftar pilihan | Ada |
| Lama pinjam 7 hari siswa, 14 hari guru | 7 hari, bisa diubah manual | Ada |
| Batas 2 buku, perpanjang 1 kali, blokir terlambat | Belum | Ada, hanya di browser |
| Cetak stiker dan kartu | Belum | Ada |
| Pintu masuk dan peringatan siswa | Belum | Simulasi tampilan saja |
| Tema LIMATA | Sesuai | Belum: perlu memakai variabel warna, ikon, dan komponen LIMATA |
| Uji otomatis khusus perpustakaan | Belum | Belum, uji sebelumnya di luar repo |

## Rencana
1. Bawa layar pindai dan cetak ke `src/` dengan komponen dan tema LIMATA. Data tetap `aset`, `pinjam`, `kunjungan`. Koleksi, rekap, dan laporan F4 lama tidak diganti.
2. Tambah tabel baru untuk eksemplar (nomor stiker → `aset`). Kolom tabel lama tidak disisipi.
3. Tegakkan aturan pinjam, perpanjangan, peminjam sah, dan kunjungan ganda di server, hanya untuk unit Perpustakaan. Sarpras dan lab tidak berubah.
4. Batasi pembacaan pinjaman dan kunjungan menurut peran, setelah dipastikan tidak memutus dasbor lain.
5. Uji fungsi, hak akses, regresi, layar HP, dan cetak F4/A4 dengan data fiktif. Lalu uji di salinan Google terpisah dan alat pembaca barcode.
6. Pintu masuk siswa dikerjakan terpisah setelah keputusan Product Owner.

## Perlu keputusan Product Owner
1. Penegasan bidang tugas: Perpustakaan.
2. Persetujuan satu tabel baru dan perubahan validasi server (menyentuh `Code.gs`).
3. Aturan pinjam sementara: 7/14 hari, 2 buku, 1 perpanjangan, terlambat harus mengembalikan dulu, tanpa denda.
4. Format nomor buku: nomor induk yang ada atau P00001.
5. Siapa yang boleh membaca data pinjaman dan kunjungan.
6. Akses siswa: ditunda, atau dirancang tersendiri. Pemindahan LIMATA ke Firebase tidak termasuk rencana ini karena berarti menulis ulang server.

## Batas bukti
Regresi (107 pemeriksaan), keamanan, dan hak akses main lulus di emulator. Belum diuji di Google, komputer perpustakaan, printer, atau alat pembaca barcode.
