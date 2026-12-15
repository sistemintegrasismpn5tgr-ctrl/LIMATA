# LIMATA — verifikasi penerimaan sekolah (tahap 11)

Dasar rilis kode: d2fb6a7e3acb661e1e3177193f0e4066df35803e. CI dan deployment Apps Script pada 15 Desember 2026 sukses (run 49433858665); Pages juga sukses. Ini bukan bukti pemakaian oleh sekolah. Hasil simulasi yang tercatat: 107 regresi dan 1.003 pemeriksaan akses. Rujuk DEVELOPMENT_PROGRESS.md.

## Pemeriksaan teknis tanpa data
Buka Actions → Pemeriksaan rilis LIMATA (read-only) → Run workflow di main. Pemeriksaan membandingkan HTML dan aset sekolah dengan commit dan menguji kontrak penolakan GET anonim oleh backend. Tidak login, tidak mengubah data, tidak melakukan deploy. Jika gagal, periksa keterlambatan Pages, koneksi, dan versi deployment. Jangan langsung menjalankan ulang workflow deployment. Kesamaan HTML tidak membuktikan versi Code.gs.

## Uji penerimaan (belum dilakukan)
Gunakan akun sendiri sesuai kewenangan. Uji tulis hanya pada deployment dan spreadsheet uji yang benar-benar terpisah. Pada produksi, observasi baca data yang memang berhak dilihat; transaksi nyata hanya dalam pekerjaan rutin yang sah. Jangan membuat siswa, kasus, surat, presensi atau nilai fiktif di produksi. Jangan merekam PIN, nama siswa, isi konseling, atau lampiran pada GitHub publik.

| ID | Skenario | Kriteria penerimaan | Status awal |
|---|---|---|---|
| U01 | Admin, kurikulum, guru dan wali kelas membuka dashboard | Menu sesuai peran, tidak ada tampilan kosong/galat | Belum diuji |
| U02 | Guru piket dan guru mapel pada dua perangkat | Pengecualian harian terbaca; konfirmasi JP tidak mengubah catatan harian; pembaruan dashboard kurikulum sesuai | Belum diuji |
| U03 | Putus/sambung jaringan serta koreksi JP pada lingkungan uji | Tidak ada konfirmasi ganda; perubahan versi ditolak dengan pesan jelas | Belum diuji |
| U04 | Wali kelas membuka Kendali kelas | Hanya kelas binaan; komunikasi dan rujukan umum tanpa isi konseling | Belum diuji |
| U05 | BK pemilik dan BK lain pada kasus uji | Pemilik dapat membuka lampiran privat; akun lain dan admin ditolak | Belum diuji |
| U06 | Alur administratif BK | Revisi, persetujuan, penerusan, penerimaan dan tindak lanjut sesuai peran; tanpa kronologi rahasia | Belum diuji |
| U07 | Sarpras | Daftar kebutuhan per kelas dan rekap cocok dengan data sumber; pencatatan uji tidak menimpa inventaris | Belum diuji |
| U08 | Kesiswaan/OSIS/ekskul | Filter, kehadiran, prestasi dan LPJ sesuai kewenangan | Belum diuji |
| U09 | Humas dan TU | Laporan masuk-keluar dan dokumen mengikuti hak akses; tidak tampil bagi akun yang tidak berwenang | Belum diuji |
| U10 | Rapor dan leger | Impor contoh tanpa identitas pada lingkungan uji; nilai dan capaian cocok; tidak menimpa nilai lain | Belum diuji |
| U11 | Cetak F4 | Ukuran 215 × 330 mm bila kertas yang dipakai sesuai; kop, nomor halaman, tabel dan tanda tangan tidak terpotong | Belum diuji |
| U12 | Kuota dan kinerja Google | Catat durasi login/muat/konfirmasi dan galat eksekusi; ukur pada beban nyata yang sah, tanpa uji beban produksi | Belum diuji |

## Tindak lanjut
- Prioritas P0: akses rahasia bocor, data salah, hilang, ganda atau penimpaan. Hentikan penggunaan fitur terkait, batasi akses dan eskalasi kepada pengelola berwenang. Jangan hapus atau mengubah data untuk menutupi masalah.
- P1: alur utama gagal atau cetakan tidak bisa dipakai. P2: tampilan atau kemudahan penggunaan.
- Catat ID skenario, tanggal, peran, jenis perangkat, hasil aktual, status Lulus/Gagal/Terhalang, dan kode galat yang sudah disamarkan. Simpan bukti hanya di penyimpanan internal dengan izin terbatas. Jangan menyertakan informasi pribadi di repo.
- Pengujian hak akses, dokumen resmi, izin Drive, kuota dan perangkat fisik belum dinyatakan lulus sebelum ada bukti. Perbaiki masalah pada cabang terpisah, jalankan regresi, lalu gunakan prosedur rilis yang disetujui. Tidak perlu memasang ulang rilis yang telah sukses hanya untuk pemeriksaan ini.
