# LIMATA T11 • 15 Desember 2026

**Status terbuka.** Dasar pengujian main `e8bf06d`. Lanjutkan dari [protokol sekolah](verifikasi-sekolah.md). Seluruh hasil berikut berasal dari simulasi lokal dengan data fiktif. U01–U12 masih menunggu bukti penerimaan sekolah.

Build identik dengan index.html. Lulus 107 pemeriksaan regresi, 1.003 pemeriksaan hak akses untuk 17 peran dan 10 skrip browser. Beberapa proses browser kehabisan waktu saat paralel. Pengujian ulang dengan konkurensi rendah berhasil setelah menyediakan SheetJS 0.18.5.

| Kode | Bukti lokal | Yang perlu dikonfirmasi di sekolah |
|---|---|---|
| T11.01 | Dashboard admin, kurikulum, guru dan wali terbuka pada lebar 390 dan 1366 px. Sampel menu sesuai peran. | Cocokkan dengan penugasan aktual dan perangkat masing-masing. |
| T11.02 | Dua sesi berbagi emulator. Data piket, simpan dua JP, pembaruan dashboard dan muat ulang lulus. | Dua perangkat fisik di lingkungan uji. |
| T11.03 | Respons terlambat, jaringan putus dan pemeriksaan versi JP lulus. | Ulangi putus-sambung dan koreksi di salinan uji. |
| T11.04 | Kendali kelas, batas rombel, nilai dan rujukan lulus. | Wali memeriksa kelas binaan. |
| T11.05 | Lampiran privat BK dan perubahan izin lulus di simulasi Drive. | Uji izin Drive terisolasi dengan berkas fiktif. |
| T11.06 | Revisi BK, keputusan kepala sekolah, penerimaan TU dan filter tindak lanjut lulus. | Verifikasi lintas akun uji. |
| T11.07 | Kebutuhan sampai distribusi, KIB, label dan opname lulus di emulator. | Cocokkan rekap per kelas dan inventaris sebelum/sesudah di salinan uji. |
| T11.08 | Filter kesiswaan, agenda, izin, OSIS, ekskul, LPJ dan prestasi lulus dalam simulasi. | Cek kehadiran dan kewenangan pembina. |
| T11.09 | Laporan Kegiatan Humas dan Register Surat TU terbuka di kedua ukuran layar dengan data kosong. | Periksa dokumen masuk dan keluar lintas akun uji. |
| T11.10 | Impor Excel, sunting, simpan dan buka ulang rapor lulus. | Bandingkan leger contoh dan pastikan nilai lain tetap utuh. |
| T11.11 | PDF rapor 32 siswa fiktif menghasilkan 64 halaman F4. Pemeriksaan PDF BK juga lulus. | Cetak fisik 215 × 330 mm dan periksa batas tabel, kop serta tanda tangan. |
| T11.12 | 24 guru berurutan dan 60 pembacaan dashboard dengan cache di emulator. | Catat waktu dan kuota Google saat penggunaan rutin. Hindari uji beban produksi. |

## Mengulang simulasi

Dari akar repo dengan Node, Python, Playwright, Chromium, PyMuPDF dan XLSX_JS mengarah ke xlsx.full.min.js versi 0.18.5 lokal.

```sh
set -e
sh build.sh
git diff --exit-code -- index.html
node tests/regression.cjs
node tests/peran.cjs
node tests/integrasi.cjs --ukur
for uji in tests/*.py; do python3 "$uji"; done
```

Pemeriksaan tambahan menu menggunakan akun fiktif pada salinan sementara tests/integrasi.cjs dengan Chromium lokal. Skrip tambahan tidak termasuk dalam sepuluh skrip di atas.

**Lanjutan T11.01** — mulai dari verifikasi dashboard oleh pemegang akun. Simpan hasil aktual dan bukti di ruang internal sekolah. Uji tulis memerlukan deployment dan spreadsheet uji terpisah. Jangan menaruh identitas atau dokumen sekolah dalam repo publik.

## T11 • Persiapan lapangan

Lembar Google Sheets internal “LIMATA • T11 | Verifikasi Lapangan SMPN 5 Tangerang” sudah dibuat. Cari berdasarkan judul di Drive. Baca rekap tab Lapangan sebelum melanjutkan. Saat dibuat, seluruh 12 skenario berstatus Belum diuji. Mulai dari T11.01 dengan pengamatan baca saja oleh pemegang akun. Untuk T11.02 dan pengujian tulis lainnya, pastikan deployment dan spreadsheet uji sudah terpisah dari produksi.

Pemeriksaan ulang halaman publik, aset sekolah dan respons GET anonim lulus. Paket uji 48 JP lulus di emulator, termasuk penolakan target keliru dan penggunaan ulang. Hasil ini belum membuktikan versi backend produksi maupun penerimaan sekolah.
