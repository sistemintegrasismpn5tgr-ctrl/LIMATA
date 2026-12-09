# Peta kelayakan LIMATA

Acuan awal pengembangan, bukan hasil UAT. Rancangan awal tetap menjadi target minimum. Fitur yang ditemukan di source belum berarti sudah teruji di produksi. Jangan hapus fungsi yang ada; perubahan hak akses harus menjaga alur yang sah.

| Kode | Peran | Fondasi ditemukan | Target / verifikasi tersisa |
|---|---|---|---|
| ADM | Admin Sistem | Akun, peran, pratinjau, log, konfigurasi | Dynamic Menu Builder; matriks akses detail; restore; audit 17 peran |
| KS | Kepala Sekolah | Dasbor monitoring, persetujuan peran, disposisi | Rencana strategis; KPI; persetujuan lintas bidang; evaluasi program |
| TU | Tata Usaha | Data induk, surat, penomoran, disposisi, mutasi, alumni | Arsip digital; layanan permohonan; dokumen resmi berversi; riwayat legalisasi |
| KUR | Kurikulum | Pembagian tugas, jadwal, ABK, jurnal, nilai, supervisi, ujian | Uji bentrok; versi jadwal; rapor final; seluruh paket UJN-01–25; remedial |
| KES | Kesiswaan | Tata tertib, prestasi, rombel, ekskul | MPLS; profil siswa; tindak lanjut; mutasi terverifikasi; distribusi kelas |
| SAR | Sarpras | Inventaris, pinjam, kerusakan | Identitas aset individual; KIB/KIR; stok opname; perawatan; pengadaan |
| HUM | Humas | Kas empat dana, impor, laporan | Kemitraan, MoU, tamu, publikasi, alumni, program, LPJ, rekonsiliasi, koreksi |
| BOS | Bendahara | Peta alur BOS | Pagu, realisasi, BKU, SPJ, verifikasi, rekonsiliasi, tutup periode |
| KAS | Petugas Kas | Pencatatan dan impor Draft | Uji impor historis; bukti; koreksi; pemisahan dana |
| PRK | Pemeriksa Kas | Verifikasi terpisah, kunci transaksi | Uji persetujuan, rekonsiliasi dan LPJ |
| GR | Guru | Jadwal, jurnal, presensi, buku nilai, perangkat | Uji penugasan; tindak lanjut; remedial; penguncian nilai |
| WK | Wali Kelas | Leger, rekap presensi, rapor pelengkap | Profil siswa; komunikasi orang tua; rekonsiliasi hadir; serah terima |
| BK | BK | Catatan konselor, statistik, surat panggilan | Rujukan; tindak lanjut; verifikasi kepemilikan catatan lama; uji kerahasiaan |
| OS | OSIS | Program kerja, kegiatan, pencatatan prestasi/tatib | Pembatasan data per tugas; verifikasi; integrasi aplikasi OSIS |
| PER | Perpustakaan | Koleksi, pinjam, kunjungan | Judul vs eksemplar; barcode; stok opname; laporan layanan |
| IPA | Lab IPA | Inventaris dan jurnal penggunaan | Stok bahan, kedaluwarsa, SDS, K3, praktikum dan jadwal ruang |
| KOM | Lab Komputer | Inventaris dan jurnal penggunaan | Profil PC, denah, alokasi siswa, perawatan, lisensi dan kesiapan ujian |

## Gerbang launching

- [ ] Uji akses baca/tulis setiap peran di server
- [ ] Uji alur data induk hingga laporan lintas bidang
- [ ] Uji simpan gagal, konflik, dan penggunaan serentak
- [ ] Uji perlindungan BK, kas dan biodata siswa
- [ ] Backup terpisah dan simulasi pemulihan
- [ ] Uji cetak F4/A4 dan ekspor
- [ ] Uji HP, tablet, laptop
- [ ] Panduan pengguna dan SOP disetujui
- [ ] Uji penerimaan pengguna dengan data simulasi
- [ ] Persetujuan sekolah untuk launching

## Target lintas bidang

Student/Employee/Asset Digital Profile, Smart Scheduler, Smart Workflow, Smart Notification, Smart Print, Document Center, SOP Center, Dynamic Menu Builder. Lengkapi katalog granular dari master blueprint, jangan menganggap ringkasan ini sebagai pengganti rancangan lengkap.

## Pembaruan 9 Des 2026 (hasil audit & penyempurnaan)

| Kode | Sudah ditambahkan | Masih terbuka |
|---|---|---|
| ADM | Dynamic Menu Builder, matriks akses (tulis × peran + baca khusus, Excel), pemulihan dengan simulasi, kesehatan sistem, log audit berhalaman, uji akses 17 peran otomatis | UAT Admin |
| KS | Kotak persetujuan lintas bidang (Smart Workflow + tautan cuti/gaji/surat Humas/peran), finalisasi gaji, lonceng pemberitahuan | KPI & rencana strategis, evaluasi program |
| TU | Arsip digital (Document Center), layanan permohonan (Smart Workflow), template berversi DRAF/Resmi + kolom dinamis, register legalisasi, kepegawaian, gaji, adm. kesiswaan TU, operator Dapodik, nomor surat terpusat | Format resmi dokumen dari sekolah; aktivasi izin Drive |
| KES/WK | Profil digital siswa (kehadiran, tatib, prestasi, ekskul, mutasi, surat, dokumen) | MPLS, distribusi kelas, komunikasi orang tua |
| SAR | Pengajuan pengadaan/perbaikan berjenjang (Sarpras → Bendahara → KS) | Stok opname, KIB lengkap |
| GR | Kepegawaian Saya (cuti, rekap, slip final, unggah berkas), profil digital pegawai, pengajuan | Remedial, penguncian nilai |
| Lintas bidang | Smart Notification, Smart Workflow, Document Center, Dynamic Menu Builder, Student/Employee Digital Profile, lazy loading + cache server | Smart Scheduler lanjutan, SOP Center lintas bidang (SOP Humas sudah ada), Asset Digital Profile |

Gerbang launching yang kini punya alat uji: uji akses peran di server (otomatis, `tests/regression.cjs` + uji 17 peran), backup terpisah & simulasi pemulihan (menu Pemulihan data), uji cetak F4/A4 (pratinjau = cetak), uji HP/tablet (audit lebar layar). Gerbang tetap belum dicentang sampai diuji bersama sekolah dengan data simulasi.

