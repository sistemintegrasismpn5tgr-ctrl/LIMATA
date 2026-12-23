# Audit menyeluruh LIMATA — 23 Desember 2026

Dasar: `main` b3c0f3f. Data fiktif, emulator lokal. Tidak ada merge, deployment, atau perubahan data sekolah. Yang diperiksa: riwayat cabang, percobaan gabung, build, dan tes Node. Belum diperiksa: tiap layar satu per satu, tes browser kedua cabang, server Google, printer, dan kuota.

## Kondisi cabang
| Jalur | Commit di luar main | Tes Node | Build | Percobaan gabung ke main |
|---|---|---|---|---|
| main | – | 4/4 lulus | Sinkron | – |
| tahap-41-uji | 31 | 10/10 lulus | Sinkron | Bentrok di 11 berkas, 14 titik di Code.gs |
| t14c-piket-aktual | 26 | 17/17 lulus | **index.html tidak sinkron dengan src** | Bentrok di 5 berkas, 1 titik di Code.gs |
| perpustakaan-pwa | 8 | – | Sinkron | Tidak tertinggal dari main |

tahap-41 dan t14c bertemu di 7f67c94. Bila keduanya digabung, bentrok di 4 berkas.
Jalur tahap 14–40, jadwal-induk, jadwal-tematik, dan kalender-nasional sudah tercakup dalam tahap-41 atau t14c.

## Temuan
1. **Pengaman login hanya ada di main.** tahap-41 dan t14c berasal dari 15 Desember, sebelum penguatan 21–23 Desember (kepemilikan catatan, tanda perangkat, nama pengguna). Menimpa Code.gs dengan versi cabang akan menghilangkannya.
2. **index.html di t14c perlu dibangun ulang.** Bagian batasan jadwal tidak ikut di berkas itu. Jangan memasang index.html dari cabang ini.
3. **Dua cabang memuat commit yang belum ada di jalur mana pun:** `dev/dual-penugasan` (5 commit: penugasan ganda, Pusat Laporan) dan `uji-integrasi-tahap12` (3 commit; isinya dicatat sudah diterapkan ulang di t14c, perlu dicocokkan).
4. **Model jadwal berbeda.** t14c diuji dengan 24 rombel, 864 JP. Acuan sekolah 30 rombel, 1.230 JP (9 JP Senin–Kamis, 5 JP Jumat).
5. **Kebijakan akun berbeda.** main memakai PIN standar bersama, tahap-41 memakai kartu aktivasi. Database sudah memuat data siswa asli, sehingga PIN bersama berisiko.
6. **Buku nilai tidak memeriksa versi.** Simpanan terakhir menimpa simpanan perangkat lain.
7. **Perpustakaan**: lihat docs/audit-perpustakaan.md di cabang perpustakaan-pwa.

## Rencana
| Urutan | Pekerjaan | Selesai bila |
|---|---|---|
| 0 | Akses Admin, kebijakan PIN, cadangan Sheet | Pemilik bisa masuk; cadangan terbukti bisa dibuka |
| 1 | Cabang integrasi dari main, gabungkan tahap-41 dengan pengaman login main | Semua tes kedua jalur lulus, termasuk keamanan.cjs |
| 2 | Gabungkan t14c, sesuaikan ke 30 rombel dan versi jadwal bertanggal | Simulasi 1.230 JP tanpa bentrok |
| 3 | Lindungi buku nilai, lengkapi Perpustakaan | Tes dua perangkat; aturan pinjam ditegakkan server |
| 4 | Tinjau dual-penugasan bersama Product Owner | Diputuskan dipakai atau ditutup |
| 5 | Uji di salinan Google, dua perangkat, cetak F4 | 12 skenario T11 punya bukti |
| 6 | Rilis bertahap | Persetujuan tertulis Product Owner |

## Keputusan Product Owner
1. Kebijakan akun: kartu aktivasi atau PIN awal lain.
2. tahap-41 dijadikan dasar integrasi pertama.
3. Nasib dev/dual-penugasan.
4. Salinan Google terpisah untuk uji dan siapa pengelolanya.
