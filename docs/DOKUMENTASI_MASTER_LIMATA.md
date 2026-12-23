# LIMATA — Dokumentasi Master Pembangunan dan Serah Terima

**Sistem Informasi Manajemen Terintegrasi SMP Negeri 5 Tangerang**  
Pemilik kebutuhan dan pengarah produk: Ibu Devy, Wakasek Kurikulum  
Snapshot dokumentasi: 23 Desember 2026 (WIB)  
Repositori: [LIMATA](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA)  
Aplikasi aktif: [LIMATA sekolah](https://sistemintegrasismpn5tgr-ctrl.github.io/LIMATA/)

> Dokumen ini merupakan rangkuman master sejarah, kebutuhan, implementasi dan bukti pengujian lintas cabang. Ini bukan pernyataan bahwa seluruh fitur di bawah sudah tersedia pada aplikasi produksi. Nomor tahapan digunakan sesuai sejarah masing-masing jalur; tahap 41 tidak berarti T14.C sudah bergabung. Bukti lama dipertahankan sebagai catatan historis; keputusan terbaru dan kode HEAD cabang yang relevan harus diperiksa sebelum mengubah aplikasi.

## 1. Cara membaca dan melanjutkan

- **Produksi:** ada commit di main dengan CI/deploy sukses; pemakaian oleh sekolah tetap perlu bukti lapangan.
- **Pengembangan:** kode atau kandidat rilis di branch terpisah. Jangan mencampur cabang berdasarkan angka tahap, jangan menganggap sudah dirilis.
- **Teruji lokal/CI:** memakai data fiktif, Node, emulator, Chromium/Playwright atau pemeriksaan build. Bukan jaminan bekerja pada akun, printer, kuota dan perangkat nyata.
- **UAT terbuka:** belum ada bukti lapangan yang terverifikasi pada sumber yang dibaca.
- Dokumen ini disusun dari README, DEVELOPMENT_PROGRESS, catatan serah terima, dokumen teknis dan riwayat commit yang tersedia; tidak dimaksudkan sebagai transkrip setiap percakapan atau klaim bahwa semua commit pernah diaudit satu per satu.

## 2. Latar belakang dan visi

LIMATA dibangun untuk mengintegrasikan administrasi, akademik, kesiswaan, pembinaan, sarana, kehumasan, laboratorium, perpustakaan, keuangan dan manajemen sekolah. Data induk peserta didik, pegawai, rombel, mapel dan penugasan dipakai bersama agar tidak berulang kali diisi. Awalnya menggabungkan kebutuhan dari Sistem Wakasek Kurikulum, Buku Nilai Guru, OSIS LIMATA, administrasi TU dan dokumen sekolah.

Tujuan: (1) integrasi semua bidang; (2) mengurangi input rangkap; (3) memudahkan pekerjaan KS, wakasek, guru, wali, BK dan tendik; (4) mempercepat laporan dan administrasi; (5) monitoring dan evaluasi berbasis data; (6) perkembangan fitur secara modular dan dinamis sesuai kebutuhan. Hindari fitur canggih yang tidak akan digunakan. Dashboard merupakan ringkasan dan pintasan, bukan semua formulir sekaligus.

## 3. Arsitektur, desain dan aturan tidak boleh dilanggar

- Frontend HTML/CSS/JavaScript modular di src/, hasil build menjadi index.html melalui sh build.sh. Backend Google Apps Script Code.gs terhubung ke Google Sheets sekolah; Document Center memakai Drive privat. GitHub Pages untuk frontend, GitHub Actions untuk build/tes dan deployment Apps Script yang diotorisasi. Baca README dan workflow dari versi yang dipakai; jangan mencampur versi frontend-backend.
- Satu basis data, satu identitas per orang, peran rangkap, hak akses server berdasarkan tugas/kelas/pemilik. Menu dinamis hanya pengaturan tampilan; bukan pengganti pemeriksaan server.
- Tema lavender–biru, miniatur/logo SMPN 5 dan ikon gambar 3D berwarna yang telah disetujui; tab/menu pokok, turunan muncul saat dipilih, sidebar ringkas, kalender bulan berjalan, penanda hari ini dan daftar tugas yang relevan. F4 215×330 mm, header tabel berulang, nomor halaman/nomor urut konsisten, tanda tangan tempat yang benar. Pertahankan aset; ajukan pratinjau sebelum mengganti desain.
- Jangan hapus data sekolah, jangan unggah data asli, NIP/NISN, catatan BK, PIN, token, kredensial atau cadangan sekolah ke repository publik. Gunakan data fiktif dan deployment terpisah untuk uji tulis. Hindari reset akun massal tanpa persetujuan spesifik, verifikasi identitas dan prosedur pemulihan.
- Akses Admin tidak otomatis ke isi BK rahasia, kas, gaji dan dokumen pribadi. Kepemilikan data dan kewenangan pengesahan harus diuji. Jurnal opsional, presensi per JP tidak otomatis mengubah status harian. Piket melengkapi catatan wali, bukan menimpa.
- Aktor pengembangan: pemilik kebutuhan Ibu Devy, akun GitHub sekolah, asisten/Codex dan editor kolaborator. Hanya perubahan melalui branch kerja, review/tes, persetujuan sebelum merge/deploy; hindari perubahan langsung ke produksi.

## 4. Peta seluruh modul (lingkup dan status harus dilihat per cabang)

| Bidang | Lingkup yang dibangun/dicatat | Catatan penting |
|---|---|---|
| Data Induk | Siswa, pegawai, profil, akun, peran rangkap, rombel, penempatan, mapel, impor/pratinjau, urungkan, DUK, Dapodik, cover & rapor pelengkap, daftar/absensi/rekap | Jangan gunakan data asli untuk tes; data induk tunggal. |
| Kurikulum | Pembagian tugas mengajar, tambahan, tim/SK, ABK & kinerja, jadwal per kelas/guru/harian, induk, aturan blok, alternatif, kunci, pemerataan, pengganti, perangkat, supervisi, kalender, rapat, skenario cadangan, nilai/leger, rapor, ujian, kokurikuler | Jalur jadwal T14.C dan tahap 41 berbeda; harus direkonsiliasi. |
| Wali kelas | Laporan akhir semester/form, impor & tarik spreadsheet, slide presentasi dan catatan rapat, rekap kebutuhan sarpras, cetak validasi, kendali kelas, profil siswa, perhatian, komunikasi orang tua dan rujukan | Catatan kelas sendiri, BK hanya ringkasan yang berhak. |
| Piket | Kehadiran siswa/guru, tugas pengganti, keterlambatan ke tatib, roster, rekap harian/F4, konfirmasi per JP, prioritas wali, analisis ketersediaan, pulang cepat dan izin siswa pada kandidat cabang lain | Tidak menambah rangkap input, status X bukan alpa harian, jadwal ≠ kehadiran fisik. |
| Kesiswaan | Tata tertib/poin/verifikasi, prestasi, pembagian kelas, MPLS, pembinaan, monitoring, mutasi, ekskul, OSIS, agenda/LPJ | Tidak membuat sanksi otomatis; penempatan pakai kriteria yang sah, tidak memanfaatkan detail BK. |
| BK | Kasus multipihak, konseling privat, kronologi, dokumentasi, rujukan, program/jadwal, SP/keputusan/surat pernyataan, disposisi administratif, persetujuan KS, dashboard, rekap tanpa nama | Pisahkan berkas rahasia dari dokumen administratif; format surat resmi dan izin Drive masih perlu pemeriksaan. |
| Sarpras | Inventaris, kebutuhan kelas dari laporan wali, verifikasi prioritas, pengadaan/perbaikan, persetujuan, realisasi, distribusi, KIB A–F/KIR, label, opname, pemeliharaan, profil aset, cetak/Excel | Jangan otomatis hapus aset; format BMD resmi perlu validasi sekolah. |
| Humas | Kas empat dana: Amal Selasa, sertifikasi/pemerataan, kompensasi, komisi/sumbangan; verifikasi, impor historis, rekap/grafik donat masuk–keluar dan rincian penggunaan, kegiatan, publikasi, surat/kerja sama sesuai ketersediaan kode | Tidak diwajibkan kwitansi kas Humas atas keputusan pengguna; data kas akses terbatas. Periksa tiap fungsi kemitraan/LPJ/rekonsiliasi, jangan klaim lengkap. |
| TU | Koordinator dan 6 subbidang: kepegawaian, administrasi siswa, Dapodik, BOS, BOP, persuratan; PR/lembar pembatas, hadir F4 DUK, gaji & insentif/SPJ, cuti, SKUMPTK, KGB, pangkat, pensiun, mutasi, ijazah, legalisasi, surat/nomor/disposisi, template dokumen | PNS/PPPK sesuai data; akses gaji terbatas; jadwal Sabtu TU terpisah; template yang belum disahkan tetap DRAF. |
| BOS/BOP | Struktur operator/subbidang, pintasan dan alur persetujuan | Pagu, BKU, SPJ, rekonsiliasi dan laporan dana resmi belum terbukti lengkap; jangan samakan akses operator dengan Bendahara. |
| Lab IPA & komputer | Inventaris, peminjaman, jurnal penggunaan, pembiasaan/perangkat terkait ujian | Target stok bahan/K3, PC/denah/pemeliharaan perlu audit lebih lanjut. |
| Perpustakaan | Koleksi, pinjam/kembali, kunjungan, laporan F4; cabang perpustakaan-pwa berisi prototipe mandiri, kartu, NISN, aturan pinjam dan PWA | Prototipe data fiktif; integrasi database, aturan resmi dan UAT perlu dikonfirmasi. |
| KS | Dasbor ringkasan lintas bidang, monitoring, disposisi, persetujuan peran/administrasi, keputusan gaji, BK, workflow | KPI strategis/evaluasi program menyeluruh masih target; tidak otomatis membuka seluruh berkas rahasia. |
| Platform | Document Center, Smart Notification, Smart Workflow, template, menu builder, audit, backup/pemulihan, kesehatan sistem, profil digital, responsivitas, SOP/panduan | Backup Drive, akses peran, keamanan, cetak fisik dan kuota memerlukan uji lingkungan nyata. |

Sumber awal peta bidang: [README main](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/blob/b3c0f3fadd1c00c9a752cccc735c3cb586d806bb/README.md), [Peta kelayakan](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/blob/b3c0f3fadd1c00c9a752cccc735c3cb586d806bb/docs/PETA-KELAYAKAN.md), [Bahan upgrade](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/blob/b3c0f3fadd1c00c9a752cccc735c3cb586d806bb/docs/BAHAN-UPGRADE.md). Status daftar usulan 8 Desember tidak identik dengan status sekarang.

## 5. Snapshot cabang dan rilis (diperiksa langsung)

| Jalur | Commit HEAD saat dokumen disusun | Status |
|---|---|---|
| main | [b3c0f3fa](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/b3c0f3fadd1c00c9a752cccc735c3cb586d806bb) | CI validate dan deploy sukses [51209968177](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/actions/runs/51209968177); Pages [51209966501](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/actions/runs/51209966501). Versi terbaru login/nama pengguna, ingat perangkat dan keamanan. UAT sekolah tidak diklaim lulus. |
| tahap-41-uji | [50145e3e](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/50145e3e4ecb540831fb0294af4e8d151be19f79) | Jalur tahap 14–41: paket privat siap dipasang; URL Google uji 41 belum terverifikasi. Belum digabung/dirilis sebagai keseluruhan. |
| t14c-piket-aktual | [af921da9](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/af921da9cecc96c3a2c2726367ba16f6e68bdc1e) | T14.C.1–2; CI [51181935522](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/actions/runs/51181935522) sukses; belum merge/deploy. |
| jadwal-induk-validasi | [fc250572](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/fc250572ae4ce1e8f6fe85179fe74cb462500106) | T14.B, pendahulu T14.C. |
| perpustakaan-pwa | [3598a369](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/3598a369ceceb6c4ac279372722681f0894c3be2) | Prototipe perpustakaan dan pemasangan PWA dari main terkini; belum ada run Actions untuk cabang ini saat dicek. |
| uji-integrasi-tahap12 | [89d24121](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/89d24121500066fd6db2e604388312b00efca48b) | Integrasi lintas bidang, aturan prioritas wali. Sudah dicatat direkonsiliasi pada T14.A di jalur jadwal, bukan berarti ada di main. |

### Inventaris semua cabang GitHub (snapshot)

| Branch | HEAD |
|---|---|
| bk-dashboard | [f37c8784cb](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/f37c8784cb0def2ba9f4ac1ae5489c6fe20ca30b) |
| dev/dual-penugasan | [02c4753a48](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/02c4753a488a72a31865a8ae47d287d12d037009) |
| dev/lapwali-admin | [a27004546c](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/a27004546c0f3afbf5dc7ab915a67c4b9c7a3584) |
| dev/lapwali-form-faithful | [f739abdf47](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/f739abdf47dc65a52b44a94a136e210cedb1791a) |
| dev/lapwali-morph | [67ce518e21](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/67ce518e21d15d4c8e1dbbf1051a67c38f672f21) |
| feature/bk-berkas-dan-disposisi | [dcbd80cd57](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/dcbd80cd57c192d729c3f7a5aa6da80dff0d658e) |
| feature/kesiswaan-penempatan-dan-monitoring | [0014b7569a](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/0014b7569af7b0081789dbaafd7bec9c8948b4a9) |
| feature/lapwali-rekap-sarpras | [01ae0e15a4](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/01ae0e15a443b373aacf12dcbf2b0021edd74760) |
| feature/lapwali-tindak-lanjut | [2fa878c0d1](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/2fa878c0d15328cd987293a387bb3ef9c4f82cc1) |
| feature/sarpras-anggaran-realisasi | [9adc174406](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/9adc174406caf6a8de881e963860bea77f0dba5d) |
| feature/sarpras-finalisasi | [e7eaf47889](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/e7eaf4788926ef5e0da0b48b5f21b553cb7debf8) |
| feature/sarpras-verifikasi-dan-ikon | [da8385cb42](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/da8385cb42a341dfa5298bfd0c3a5b8aebb51861) |
| fix/bk-format-validasi | [a1e7efd043](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/a1e7efd043e50e3ebc1ed72b19fefd27bf2fafc2) |
| jadwal-induk-validasi | [fc250572ae](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/fc250572ae4ce1e8f6fe85179fe74cb462500106) |
| jadwal-tematik | [bf1c2e287a](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/bf1c2e287a30ba15b43c36bbcd7928b4a01b2bc3) |
| kalender-nasional | [f82c07a747](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/f82c07a747d4c004839c49d55b0bef5e533db2b3) |
| kesiswaan | [96be7d2796](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/96be7d27962c3313514b8f3ee1ae5f02ed941ca1) |
| main | [b3c0f3fadd](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/b3c0f3fadd1c00c9a752cccc735c3cb586d806bb) |
| penerimaan-tahap-30 | [ef6ac0f05e](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/ef6ac0f05eeec3b03893264b565dbc6e27ae3627) |
| perpustakaan-pwa | [3598a369ce](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/3598a369ceceb6c4ac279372722681f0894c3be2) |
| rapor | [80eadf29c8](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/80eadf29c82a905de1471261851ad9b63ecc4a6a) |
| revisi-30-rombel | [4d147d09ae](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/4d147d09ae68d35aae4c8523e7784dd939df1a6e) |
| t11-simulasi-perangkat | [23bbb0ccb4](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/23bbb0ccb4c85809d45b1d45920cf51eea6ab4ac) |
| t14c-piket-aktual | [af921da9ce](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/af921da9cecc96c3a2c2726367ba16f6e68bdc1e) |
| tahap-14-jadwal-induk | [07821b20d1](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/07821b20d1451ae72b9729856efe35e7a162aa23) |
| tahap-15-pemerataan | [0bbb4010be](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/0bbb4010be37fb6ec88436e0024b84d6a7d1c450) |
| tahap-16-pengganti | [2940c9f218](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/2940c9f2188daeb86606ff7178b88a923a471166) |
| tahap-17-20-pantauan | [402a95598d](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/402a95598dff2a723ecce5e3f9337e1834ea1468) |
| tahap-21-25-kurikulum | [97c86f4c6a](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/97c86f4c6ac797fda5a9dbf3983fd079544d8f9b) |
| tahap-26-30-pulang | [41c1446b41](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/41c1446b418d46f1712bfb56ea267f81dd9b33d7) |
| tahap-31-akun | [941ce16695](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/941ce16695e6c1b0c9660d9c95a1930b2a64efff) |
| tahap-32-persiapan | [d421cda467](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/d421cda467d9f88e4688bba8c166323d8cda4306) |
| tahap-32-uji-terpisah | [877e460f0a](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/877e460f0a5a4d3a370f5f726701bfae1f40470a) |
| tahap-33-36 | [d7f33a15fd](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/d7f33a15fd4faa6b064b95ad94a31928568da606) |
| tahap-37-40 | [2f951da631](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/2f951da631712b964881fc32aebe1e5a3920a96c) |
| tahap-41-uji | [50145e3e4e](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/50145e3e4ecb540831fb0294af4e8d151be19f79) |
| ui/admin-sidebar-accordion | [068895df75](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/068895df754d1455e764a4c36ff4d145c5409f71) |
| ui/colorful-menu-icons | [7a623e9716](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/7a623e9716294ebdd3d92c32ecd1607849cf78d3) |
| uji-integrasi-tahap12 | [89d2412150](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/89d24121500066fd6db2e604388312b00efca48b) |
| wali-kelas | [ae5e0f1e21](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/ae5e0f1e21f19c3d75add60e3e32e39bc7ad5ce7) |

## 6. Keputusan utama — sumber konflik yang harus diselesaikan

### Jadwal pembelajaran
- Konfirmasi pengguna pada jalur revisi-30-rombel: 10 rombel per tingkat VII, VIII, IX (30 rombel). Acuan terbaru jalur tahap-41: 41 JP/kelas/minggu, 9 JP Senin–Kamis, 5 Jumat; 35 menit/JP. Total simulasi 1.230 JP sebelum libur. Aturan PDF 7A yang awalnya hanya berlaku untuk 7A kemudian ditetapkan sebagai acuan semua kelas dalam jalur tahap-41. Aplikasi tetap mengikuti rombel aktif, bukan hardcode.
- **Konflik:** T14.C berasal dari jalur jadwal yang masih memakai fixture 24 rombel, 36 JP/kelas (864 JP) dan aturan waktu lama. Ini adalah bukti algoritma, bukan konfigurasi sekolah terkini. Jangan mengganti kalender, waktu dan versi jadwal dari jalur 41 dengan aturan lama. Integrasikan solver/validasi dengan acuan 30 rombel, 9/5 JP dan versi jadwal tanggal efektif. Uji ulang skala 1.230 JP.
- Wajib kosong untuk Devy Senin dan Kamis; Juhairiyah diusahakan tidak JP pertama; simpan sebagai konfigurasi per guru/semester, tidak hardcode. Minimal satu JP kosong harian adalah preferensi. Batas harian/berturut opsional, jika diaktifkan wajib. Blok per minggu 3=3; 4=2+2; 5=3+2; 6=3+3, berurutan utuh pada hari berbeda. Kunci pertemuan yang sudah benar, pertahankan saat impor/penyusunan; alternatif dipilih sebelum terapkan.
- Piket 5 per hari aktif, satu kali/minggu, maks 5 JP mengajar pada hari piket; utamakan cakupan setiap JP dan minimal seorang guru tanpa kelas, beban <30 JP/minggu dan DUK lebih besar, cadangan ≥30 bila perlu. Pengecualian guru sesuai penugasan. Jangan otomatis mengganti roster resmi dari tabel TT. Pengganti tidak absen, tidak mengajar atau bertugas bersamaan; kandidat petugas piket terakhir ditandai dan diurutkan terakhir (T14.C), bukan blokir.
- Kalender 5 hari, libur nasional dan sekolah tidak dihitung ganda, cuti bersama/peringatan efektif bila belum diputus sebagai libur sekolah. Jadwal historis mengikuti tanggal versi yang berlaku pada jalur tahap 21; T14.C belum memiliki riwayat ini. Jurnal tetap opsional.

### Keamanan dan kebijakan akun
- Main telah mengalami penguatan 21–23 Desember, termasuk identitas pemilik catatan, penyaringan profil/mutasi, PIN sementara wajib diganti, fitur ingat perangkat, nama pengguna tanpa spasi dan fungsi reset massal sesuai permintaan waktu itu. Cabang tahap 33–36 memakai rancangan kartu aktivasi dan persetujuan sensitif. Cabang PWA mengalami perubahan PIN acak dan kemudian kembali ke kebijakan PIN sementara untuk pengembangan. **Jangan menyamakan kebijakan semua cabang.** Kebijakan final akun sensitif dan aktivasi harus disepakati dan diuji, termasuk risiko penyalahgunaan PIN bersama dan remember-device pada perangkat bersama.
- Tidak ada nilai PIN, token, spreadsheet ID privat, atau kredensial yang disalin dalam dokumen ini. Jangan melakukan operasi reset untuk keperluan dokumentasi.

## 7. Titik lanjut prioritas (bukan klaim pekerjaan selesai)

1. Audit current HEAD main, tahap-41-uji, t14c-piket-aktual dan perpustakaan-pwa. Pilih branch integrasi baru dari main terbaru; petakan perubahan per fungsi/tabel/role, bukan menyalin Code.gs atau index.html secara utuh dari branch lama. Cek changelog dan konflik.
2. Satukan T14.C ke model jadwal 30 rombel/41 JP dan versi tanggal efektif dari tahap 21; pertahankan pulang cepat, pembatalan JP yang sah, kalender, prioritas wali, aturan guru, roster, pengganti dan presensi per JP. Periksa lazy loading dan validasi server (hari libur, tanggal dan pembagian tugas), kepemilikan dan antrean penyimpanan.
3. Integrasikan tahap 31–41 dengan penguatan main tanpa menurunkan keamanan, lakukan audit peran sensitif dan akun lama, pertimbangkan PWA/perpustakaan sebagai lingkup tersendiri. Simulasikan 30 rombel, 960 siswa dan 1.230 JP beberapa seed; uji bentrok, seluruh aturan wajib, ketercukupan calon dan kinerja.
4. Build, 107+ regresi dan 1.003+ pemeriksaan akses (jumlah bisa berubah), tes browser laptop/tablet/HP, kegagalan jaringan/konflik, cetak PDF F4 dan integrasi seluruh bidang; uji penolakan akses BK/kas/gaji. Laporkan hasil aktual per versi.
5. Jalankan T11 12 skenario pada salinan Google terpisah dengan data fiktif dan dua perangkat nyata, Drive privat, kuota/kinerja dan printer F4. Uji backup/restore serta aktivasi akun per role. Catat bukti lapangan, bukan simulasi. Selesaikan SOP dan format resmi. Rilis kandidat hanya dengan persetujuan pengguna dan prosedur pemulihan.
6. Setiap sesi update dokumen master, DEVELOPMENT_PROGRESS dan handoff, sertakan commit, bukti CI, fitur yang berubah, keterbatasan, pekerjaan yang tersisa. Jangan menjanjikan pengembangan di latar belakang. Jangan mengulang pekerjaan yang sudah terbukti.

## 8. Riwayat pembangunan terperinci

Bagian di bawah mempertahankan kronologi sumber, termasuk catatan saat status masih lokal. Keterangan sejarah dan rujukan relatif berasal dari cabang sumber masing-masing, bukan path pada branch dokumentasi ini. Jangan menjadikan instruksi historis sebagai perintah operasi saat ini. Bagian 5–7 merupakan snapshot dan prioritas integrasi, bukan menggantikan kode.

### 8.1. Fondasi dan pengembangan hingga T14.C
Sumber lengkap: https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/blob/af921da9cecc96c3a2c2726367ba16f6e68bdc1e/DEVELOPMENT_PROGRESS.md

### Cara kerja repo
- Sumber di `src/*.js` + `src/head.html`, digabung `sh build.sh` → `index.html` (CI menolak bila tidak sinkron).
- Backend `Code.gs` (Apps Script + Google Sheets). Tabel baru otomatis dibuat; **jangan menyisipkan kolom di tengah tabel lama** (kolom JEJAK di akhir akan bergeser). Tambah tabel baru saja.
- Uji: `node tests/regression.cjs` (unit/regresi backend), `sh build.sh` (sintaks), lalu uji E2E Playwright dengan emulator Apps Script lokal (di luar repo).
- Setelah Code.gs berubah: salin ke Apps Script → `setup` → Kelola penerapan → Edit → **Versi baru** (bukan penerapan baru). Bila `LIMATA_AUTO_DEPLOY` aktif, GitHub Actions memperbarui deployment yang sama lewat clasp.

### Sesi 9 Des 2026 (lanjutan) — Penyempurnaan platform

#### Tahap 1 — Optimalisasi server gratis ✅
- `ambil_(siapa, pilih)` kini lazy: setiap tabel jadi fungsi pembaca; hanya tabel yang diminta yang dibaca & dikirim.
- `getAll` menerima `inti:1` (data inti saat masuk: config, users, profil, rombel, anggota, mapel, tugas, kalender, siswa, pengajuan) atau `tabel:[...]` (modul); tanpa parameter = semua (kompatibel dengan klien lama). Respons memuat `tersedia` (daftar tabel yang boleh diminta).
- Klien: `S.d` dibungkus Proxy — tabel yang belum dimuat otomatis diminta (batch 20 ms) saat pertama dipakai menu, lalu tampilan dirender ulang; antrean offline (Q) tetap diterapkan. Backup memanggil `muatSemua()` dulu.
- Server: memo per permintaan + **CacheService** lintas permintaan (baris mentah, dipotong 90 KB, TTL 10 menit, `prefetch_` 2 panggilan getAll untuk banyak tabel), dibersihkan pada setiap penulisan (`upsert_`, `upsertRaw_`, arsip) dengan penanda versi agar tidak menyimpan data basi. Hak akses tetap disaring per permintaan di `ambil_`.
- Log audit: pagination & pencarian di server (`log` menerima `mulai`, `jumlah`, `cari`, `aksi`); tampilan Log dengan halaman, pencarian, unduh CSV (aman dari formula injection).
- Hasil uji emulator: getAll kedua 0 pembacaan Sheet (sebelumnya ±58); permintaan modul `['jadwal','rapat']` ±0,8 KB.

#### Tahap 2 — Document Center ✅ (kode siap; perlu aktivasi izin Drive sekali)
- Tabel `dokumen` (metadata) + berkas di **Google Drive akun sekolah** (folder `LIMATA – Document Center/<kategori>`), privat; dibuka lewat aksi `bukaDokumen` setelah cek hak akses (fileId tidak pernah dikirim ke klien).
- Aksi `unggahDokumen` (PDF/JPG/PNG/WEBP/DOCX/XLSX, maks 8 MB, versi via `induk`), `ubahDokumen` (judul, kategori, klasifikasi, akses, hapus lunak), `bukaDokumen` (tercatat di log).
- Akses: `pribadi` (pengunggah & pegawai ybs.), `semua`, `peran:<daftar>`; kategori Keuangan hanya KS/Bendahara; Admin tidak otomatis membuka dokumen pribadi.
- Menu **Document Center** (`#dokumen`): klasifikasi, pencarian, riwayat versi, buka/unduh, ubah, hapus. Terintegrasi dengan Kepegawaian (unggah per jenis dokumen → checklist otomatis tercentang) & Kepegawaian Saya (pegawai mengunggah berkasnya sendiri).
- **Aktivasi**: 9 Des 2026 `setup` memanggil Drive langsung; pemilik akun menjalankan `setup` → Izinkan.

#### Tahap 3 — Template dengan susunan kolom dinamis ✅
- Template bertipe tabel (`tabel:1`) punya `kolom` [{l judul, f isi, w lebar mm, a rata}] dan daftar `field` yang boleh dipilih. Editor: ubah judul/isi/lebar/rata, naik-turun, tambah, hapus; pratinjau; simpan versi (DRAF/Resmi).
- `tabelDinamis(kode, rows)` + `cetakTabelTpl` dipakai Daftar Nominatif, Register Penyerahan Ijazah, Register Legalisasi (format lama jadi bawaan).

#### Tahap 4 — Smart Notification ✅
- Lonceng 🔔 di kepala halaman dengan jumlah pemberitahuan baru; panel dikelompokkan per bidang, klik membuka menu terkait, tandai dibaca (status baca per pengguna di perangkat).
- Sumber (dihitung di perangkat dari data yang memang boleh dibaca peran, tanpa tabel baru): rapat hari ini/besok (+ isi kehadiran), disposisi untuk saya (+ batas), guru pengganti hari ini, keputusan cuti saya, pengajuan cuti menunggu (kepegawaian), pengingat KGB/pangkat/pensiun ≤ 31 hari, rekap hadir pegawai bulan lalu belum diisi, gaji menunggu finalisasi (KS), surat Humas perlu diperiksa/disetujui/direvisi, pelanggaran menunggu verifikasi, kerusakan baru, peminjaman lewat batas, temuan Dapodik, backup >7 hari & pengajuan peran (Admin), agenda kalender besok, PIN awal.
- Tabel sumber dimuat di latar 1,5 detik setelah aplikasi tampil (lazy) sehingga tidak memperlambat pembukaan.
- Perbaikan: tanggal lokal (WIB) untuk hitung hari kerja cuti, perkiraan KGB/pensiun, bulan sebelumnya, dan tanggal +7 hari (sebelumnya bisa bergeser 1 hari karena konversi UTC).

#### Tahap 5 — Dynamic Menu Builder & matriks hak akses ✅
- Config `menuAtur` {sembunyi, label, peran, urut}: ubah nama, urutan (per kelompok), sembunyikan, dan peran yang melihat menu (`#menu-atur`, Admin/KS). Menu rahasia (kunci) tidak bisa dibuka ke peran lain; rute yang disembunyikan ikut tertutup.
- Hanya tampilan — hak baca/tulis data tetap di server (TULIS + penyaringan ambil_).
- Matriks hak akses: tabel × peran (tulis) + catatan baca khusus server; ringkasan per peran (menu terlihat & data yang boleh ditulis); unduh Excel (tulis data & lihat menu).

#### Tahap 6 — Smart Workflow ✅
- Tabel `alur` + `validasiAlur_` (server menghitung transisi; klien tidak bisa melompati tahap): Diajukan → verifikasi per tahap (peran) → Disetujui; Minta revisi/Tolak wajib alasan; pengaju memperbaiki & mengajukan ulang; Koreksi setelah disetujui (pemberi persetujuan/KS, wajib alasan); Arsip; riwayat lengkap.
- Jenis bawaan: pengadaan/perbaikan barang (Sarpras→Bendahara→KS), izin kegiatan siswa, permohonan surat, usulan program, perbaikan data; jenis & tahapan bisa diatur (config `alurJenis`).
- Menu **Pengajuan & Persetujuan** (`#alur`): Perlu tindakan saya (+ tautan tindakan menunggu di modul lain: cuti, gaji, surat Humas, tatib, pengajuan peran), Pengajuan saya, Semua (KS/Admin), Arsip, Jenis & tahapan; cetak lembar pengajuan. Terhubung ke lonceng pemberitahuan.

#### Tahap 7 — Backup, pemulihan, audit, kesehatan sistem ✅
- Backup Excel kini memuat semua tabel yang boleh dibaca (memuat dulu tabel lazy). Admin: **salinan Google Sheet di Drive** (`backupServer`, folder Document Center/Backup; butuh aktivasi Drive).
- **Pemulihan data** (Admin): pilih file backup → **simulasi** per tabel (baru/berbeda/sama, tanpa menyimpan) → pulihkan tabel tercentang (gabung per ID, tidak menghapus data lebih baru, batch 300, bisa Urungkan, hak akses server tetap berlaku).
- **Kesehatan sistem** (Admin/KS, aksi `kesehatan`): waktu respons, kapasitas sel Sheet (batas 10 juta), cache server, status Document Center, aktivitas & masuk hari ini, akun terkunci, antrean perangkat, ukuran log, tabel terbesar.
- Audit log berhalaman & pencarian (Tahap 1).

#### Tahap 8 — Responsivitas ✅
- Audit otomatis semua menu untuk 4 peran (Admin, Koordinator TU, Kepala Sekolah, Guru) pada lebar 390 px (HP) & 820 px (tablet): **tidak ada halaman yang meluber mendatar, tidak ada galat JS**. Dasbor TU yang sempat meluber sudah dibungkus gulir.
- Tombol **☰ Menu** di HP/tablet membuka daftar semua menu per kelompok (strip menu mendatar tetap ada). Dialog menyesuaikan lebar layar; tombol ≥39 px.

#### Tahap 9 — Audit PETA-KELAYAKAN & Digital Profile ✅ (sebagian)
- **Profil digital siswa** (dari pencarian): biodata ringkas sesuai hak akses, wali, kehadiran harian & per jam, tatib & poin, prestasi, ekskul, mutasi, surat, dokumen; cetak; tautan piket & buku induk. Catatan BK tidak ditampilkan.
- **Profil digital pegawai**: identitas, tugas mengajar & tambahan, ketidakhadiran, rekap, cuti, pengingat, dokumen; tautan ubah data & personal record.
- `docs/PETA-KELAYAKAN.md` diberi tabel pembaruan per peran (yang sudah & yang masih terbuka).

#### Tahap 10 — Pengujian & kesiapan launching ✅ (otomatis) / ⏳ (bersama sekolah)
- **`tests/peran.cjs`** (baru, ikut CI): menjalankan Code.gs asli di tiruan Apps Script; membuat 1 akun per peran (17 peran, peran sensitif disetujui KS kedua), lalu menguji **986 pemeriksaan**: hak tulis setiap tabel × peran sesuai matriks, tabel rahasia (gaji, kas, isi BK, dokumen pribadi) hanya terbaca peran berhak, fileId dokumen tidak pernah terkirim. Hasil: lulus.
- `tests/regression.cjs` ditambah: subbidang TU, gaji (final/koreksi/finalisasi KS), cuti mandiri, formula injection, lazy `ambil_`, akses dokumen, transisi Smart Workflow.
- Uji E2E emulator (di luar repo) diulang setelah semua tahap: alur TU, kepegawaian, gaji, persuratan, Dapodik, template, dokumen, workflow, notifikasi, menu builder, pemulihan, kesehatan, profil, responsif 390/820 px — tanpa galat JS.
- Gerbang yang masih perlu sekolah: UAT dengan data simulasi, panduan/SOP disetujui, persetujuan launching, aktivasi izin Drive, penugasan subbidang TU, format resmi dokumen.

### Sesi 9 Des 2026 — Tata Usaha (instruksi lanjutan)

#### Selesai (kode tersimpan & teruji E2E dengan data fiktif)
- **Backend (Code.gs)**: tabel `pegRiwayat`, `hadirPeg`, `gaji`, `siswaAdm`, `dapodikCek`, `template`, `suratMeta`; validasi `validasiTU_`; subbidang TU `subTU_` (config `subTU`: koordinator + penugasan); `bolehGaji_`; aksi `ambilNomorSurat` (nomor surat terpusat di bawah LockService → tidak ganda); pelindung formula injection di `keBaris_` (awalan `= + @`).
- **Hak akses di server**: gaji hanya KS/Bendahara/TU-kepegawaian (Admin tidak otomatis), pegawai hanya slip final miliknya; riwayat & rekap hadir pegawai lain hanya untuk kepegawaian/KS; pegawai biasa hanya bisa mengajukan cuti/izin miliknya berstatus *Diajukan*; data final gaji tidak bisa dihapus/diubah tanpa alasan koreksi; finalisasi oleh KS; riwayat perubahan tersimpan.
- **Dasbor Koordinator TU** (`#tu-dash`): 6 subbidang (Kepegawaian, Adm. Kesiswaan TU, Operator Dapodik, Operator BOS, Operator BOP, Persuratan) + penugasan petugas. BOS/BOP tidak diduplikasi (tautan ke menu BOS).
- **Kepegawaian** (`#kepeg`): database & kelengkapan (data induk tetap users+profil), personal record (individual & kolektif), riwayat pangkat/jabatan/pendidikan/pelatihan/keluarga, checklist dokumen + lembar pembatas, cuti & izin (hitung hari kerja, kuota, persetujuan, surat), **daftar hadir manual F4 mendatar** (urut DUK, nama+NIP satu sel, tanggal 1–akhir bulan termasuk kabisat, rowspan/colspan sesuai spesifikasi, rekap H DL S I A, libur abu-abu dari kalender, Sabtu dapat dikonfigurasi, kepala tabel berulang, baris tidak terpotong, nomor berlanjut, pengesahan KS di halaman terakhir), rekap bulanan (isi otomatis dari catatan piket) & tahunan, arsip per bulan, KGB/kenaikan pangkat/pensiun (perkiraan pengingat, bukan penetapan resmi) + mutasi dengan checklist & surat pengantar, SKUMPTK, surat tugas (individual & kolektif) & keterangan, monitoring tenggat, pengaturan aturan.
- **Kepegawaian Saya** (`#kepeg-saya`): setiap pegawai melihat PR, mengajukan/membatalkan cuti, melihat rekap hadir & slip final.
- **Gaji & insentif** (`#gaji`): komponen dapat diatur, nominal per pegawai berbasis TMT (individual & kolektif), draf periode → verifikasi → final (KS) → arsip, snapshot per periode, koreksi beralasan + riwayat, laporan bulanan (F4 mendatar), slip, Excel, insentif per kegiatan dengan potongan %, SPJ, daftar tanda terima, rekap bulanan & tahunan.
- **Administrasi Kesiswaan TU** (`#tu-siswa`): buku induk (lembar per siswa & per kelas), klapper, nominatif (+Excel), siswa baru & checklist dokumen, riwayat pendidikan, ringkasan mutasi (pencatatan tetap di Layanan TU), surat keterangan aktif/pindah/lulus, ijazah & register penyerahan, legalisasi, arsip alumni, pencarian dokumen siswa, rekap jumlah, kelengkapan data.
- **Operator Dapodik** (`#dapodik-op`): pemeriksaan NISN/NIP (format, ganda, kecocokan tgl lahir & JK dengan NIP), kelengkapan siswa & pegawai, nama+tgl lahir ganda, rombel (wali, kosong, >32, tidak terdaftar), status perbaikan & catatan, ekspor Excel, riwayat pembaruan. Tanpa sinkronisasi langsung ke server Dapodik.
- **Persuratan** (`#persuratan`): register tunggal dipisah pegawai/siswa/umum/Humas/masuk, pencarian, nomor terpusat, buat surat dari template.
- **Template dokumen** (`#template`): kop, judul, kertas F4/A4, orientasi, margin, huruf & ukuran, isi bervariabel, penandatangan, nomor, ulang kepala tabel; versi & riwayat; penanda **DRAF** sampai ditandai Resmi; pratinjau.
- Cetak: dukungan kertas A4 di sistem pratinjau, penanda DRAF.
- Pencarian menu mencakup semua menu TU baru.

#### Belum / lanjutan berikutnya
- Format resmi dokumen (surat tugas, SKUMPTK, SKL, dll.) masih DRAF — tinggal diubah di menu Template bila sekolah memberi format.
- Susunan kolom dinamis baru diterapkan pada 3 dokumen tabel TU; dokumen tabel lain (daftar hadir pegawai berformat khusus, laporan gaji) masih tetap di kode.
- Nomor surat di Layanan TU lama kini juga diambil terpusat di server (nomor manual yang diketik sendiri tetap dicatat apa adanya, server menolak nomor ganda).
- Uji perangkat seluler menyeluruh untuk menu TU baru (tata letak dasar responsif sudah ikut gaya lama).
- Gerbang launching di `docs/PETA-KELAYAKAN.md` masih terbuka.


### Tahap: Laporan Wali Kelas untuk Rapat (10 Des 2026)
- Tabel baru `lapWali` (id, tp, sem, kelas, data, catatan, hapus); tulis: Kurikulum, Kepala Sekolah, Wali Kelas (hanya kelasnya sendiri, tidak bisa mengubah catatan rapat).
- Menu **Laporan Wali Kelas (Rapat)**: impor hasil Google Form (xlsx/csv atau tempel dari Google Sheet), isi/ubah per kelas, daftar kelas yang belum mengisi.
- Presentasi layar penuh: Sekolah → Angkatan 7/8/9 → tiap kelas → rangkuman catatan rapat; catatan rapat per kelas tersimpan otomatis.
- Cetak bahan rapat dan catatan rapat (F4).
- Uji: E2E emulator (27 kelas fiktif, 32 slide, 33 halaman cetak, tanpa galat JS); regresi & uji peran lulus.
- Sambungan langsung ke Google Form: Kurikulum menempel link spreadsheet jawaban form sekali (config `lwFormSheet`); aksi server `lapWaliTarik` (Kurikulum/KS/Admin) membaca sheet pertama. Data diambil otomatis setiap menu dibuka (maks. tiap 2 menit) dan hanya kelas yang baru/berubah yang disimpan; catatan rapat tidak tertimpa. Syarat: spreadsheet dibagikan (Pelihat) ke akun pemilik Apps Script.
- Daftar kelas acuan = kelas siswa aktif ∪ rombel TP aktif (agar 30 kelas tetap terhitung walau ada kelas tanpa siswa).

### Tahap: Catatan OSIS oleh pengurus (siswa) + mode uji coba (10 Des 2026)
- Tabel baru `akunOsis` (id, siswaId, jabatan, pinHash, aktif, hapus). Dikelola Pembina OSIS/Kesiswaan/Admin lewat aksi `akunOsis` (buat, PIN baru, aktif/nonaktif, hapus, jabatan, jenis). PIN hanya tampil sekali.
- Login pengurus: "Masuk sebagai pengurus OSIS" → NIS/NISN + PIN (`osis:<nis>`). Nama siswa tidak masuk daftar nama publik.
- Server membatasi akun pengurus: getAll hanya siswa (id, nama, kelas, jk), rombel TP aktif, catatan tatib miliknya 14 hari, config terbatas; aksi lain ditolak; tulis hanya `tatib` jenis yang diizinkan (default terlambat + 7 atribut, bisa diatur pembina), tanggal hari ini, status Draft, poin ≤ 10. Verifikasi tetap oleh Kesiswaan.
- Tampilan pengurus ramah HP: pilih jenis → cari nama/pilih kelas → ketuk nama (tersimpan otomatis, bisa diurungkan/dihapus selama Draft).
- Pembina OSIS kini melihat semua catatan tata tertib (baca), tab baru "Akun pengurus OSIS" di menu Tata Tertib & Prestasi.
- Menu & Hak Akses: **Mode uji coba bertahap** — saat aktif, peran selain Admin/KS/Kurikulum hanya melihat menu terpilih (bawaan: Dasbor Guru Piket, Tata Tertib & Prestasi, Laporan Wali Kelas).
- Uji: regresi (tambahan pemeriksaan pengurus OSIS) & 17 peran lulus; E2E emulator: buat akun → login NIS salah/benar → catat 3 (HP 390px) → hapus → Kesiswaan verifikasi → mode uji coba (guru hanya melihat menu terpilih), tanpa galat JS.


### Finalisasi alur Sarpras (14 Des 2026)

- Laporan wali kelas: rekap kebutuhan sarana, cetak validasi, tindak lanjut per bidang; data asli tidak diubah.
- Sarpras → Kebutuhan kelas (rapat) → Verifikasi & prioritas: periksa jumlah, satuan, prioritas dan penanganan. Pengajuan dari hasil verifikasi menggunakan alur tetap Sarpras → Bendahara → Kepala Sekolah. Realisasi akhir setelah persetujuan, jumlah penuh, biaya tidak melebihi estimasi; referensi bukti wajib untuk biaya positif.
- Sarpras → Distribusi, KIB & opname: pilih ruangan terdaftar dan catat penerima. Distribusi dapat membuat baris inventaris baru, memulihkan kondisi rusak, memindahkan seluruh baris aset, atau menautkan aset yang sudah tercatat. KIR membaca inventaris yang sama. Ledger distribusi menyimpan snapshot sebelum/sesudah untuk melanjutkan sinkronisasi tanpa menggandakan stok. Penggantian tidak otomatis menghapus barang lama.
- KIB A–F internal: metadata register, tanggal perolehan, nilai dan dokumen per baris inventaris; identitas fisik opsional dengan kode unik. Format BMD dan data aset resmi daerah masih harus divalidasi sekolah.
- Stok opname: snapshot jumlah/kondisi sebelum pemeriksaan, hitungan fisik, selisih, catatan dan review Kepala Sekolah. Tidak mengurangi stok otomatis; koreksi resmi dilakukan pada inventaris, kemudian ditinjau ulang. Riwayat pemeliharaan dan distribusi tampil di profil aset.
- Laporan akhir ringkas, cetak F4, dan Excel per tab. Bukan BKU/BOS/BOP atau laporan BMD resmi. Belum mendukung realisasi sebagian, pemindahan sebagian baris aset atau penghapusan barang otomatis.
- Tabel baru dibuat tanpa mengubah urutan kolom tabel lama. Terapkan Code.gs versi baru pada deployment yang sama. Uji produksi dengan data fiktif sebelum memasukkan transaksi nyata; pastikan hak akses dan menu uji coba membuka Sarpras serta Pengajuan & Persetujuan untuk peran terkait.
- Uji lokal dalam memori: skenario distribusi barang baru, pemulihan kondisi rusak, retry tanpa stok ganda, batas label dan penolakan rekonsiliasi saat stok belum cocok. Tambahan skenario ujung-ke-ujung pada tests/peran.cjs untuk CI; hasil CI/produksi perlu dikonfirmasi terpisah.


### Kesiswaan — pembagian kelas, MPLS, pembinaan, monitoring (14 Des 2026)
- Data induk → Rombel & Penempatan → Pembagian kelas otomatis: pilih tahun tujuan (aktif atau mendatang), buat rombel, centang kelas asal dan rombel tujuan. Atur kapasitas maksimum, pemerataan L/P, sebaran kelas asal, nilai opsional (NIS,nilai), pasangan pemisahan (NIS,NIS) serta kunci penempatan (NIS,nama rombel). Simulasi heuristik, koreksi manual, ekspor dan cetak sebelum penetapan. Server memvalidasi kapasitas, pasangan, kunci, siswa aktif, dan mencegah penimpaan rombel yang sudah berbeda. Data agama, kesehatan dan catatan BK tidak digunakan.
- Penempatan tahun mendatang menyimpan anggota rombel tanpa mengubah kelas teks tahun aktif; sinkronisasi kelas teks ketika pergantian TP tetap perlu dilakukan melalui proses administrasi tahun ajaran. Simulasi hanya berada di layar dan bisa diekspor; belum merupakan draft server tersimpan.
- Kesiswaan → Monitoring & laporan: rekap tanggal, catatan sakit/izin/alpa/terlambat, tata tertib dan prestasi terverifikasi, mutasi tercatat; ambang catatan kehadiran berulang, cetak dan Excel. Bukan persentase kehadiran tanpa data hadir lengkap.
- Kesiswaan → MPLS: kelompok kelas VII, pembimbing, jadwal kegiatan, status, evaluasi, daftar peserta; siswa tidak boleh masuk lebih dari satu kelompok.
- Kesiswaan → Pembinaan siswa: tindakan umum, penanggung jawab, target, hasil dan status; akses wali kelas dibatasi kelas binaannya. Tidak untuk isi konseling BK. Laporan umum tidak menggantikan modul BK rahasia.
- Modul lama data siswa, mutasi, tata tertib, prestasi, OSIS dan ekstrakurikuler tetap dipakai. Pengajuan kegiatan melalui Pengajuan & Persetujuan yang sudah tersedia. Belum ada pengujian produksi, penetapan kenaikan kelas/lulus secara massal atau integrasi mutasi administratif lengkap. Uji emulator tambahan tersedia di tests/peran.cjs; hasil CI perlu diperiksa.


### BK — berkas kasus rahasia dan disposisi administratif
- BK → Berkas kasus & program BK: berkas multipihak, peran siswa, kronologi, riwayat tahapan (klarifikasi, konseling, mediasi, orang tua, home visit, rujukan, pemantauan, penyelesaian), penutupan kasus mensyaratkan hasil dan tahap penyelesaian. Catatan lama BK tetap tersedia, tidak dimigrasi otomatis.
- Dokumentasi terpisah maksimal 4 MB per file, folder Drive privat milik akun deployment, akses buka berkas hanya konselor pemilik. Folder/berkas yang tidak privat ditolak; uji izin Drive dengan berkas fiktif dahulu. Data sensitif juga ada pada spreadsheet server; batasi akses langsung dan backup kepada pemilik/petugas berwenang, jangan bagikan tautan sheet/backup.
- Program tahunan, semester, jadwal layanan, home visit, pertemuan orang tua; cetak rekap agregat tanpa nama dan cetak berkas kasus rahasia secara eksplisit.
- Laporan administratif BK: dokumen terpisah per siswa dan per tujuan (TU kesiswaan, Kesiswaan, Kurikulum, Kepala Sekolah), bukan salinan catatan konseling. Draf → Diajukan → Disetujui/Revisi/Ditolak oleh Kepala Sekolah → Diteruskan oleh BK → Diterima → Ditindaklanjuti. SP/keputusan memakai nomor resmi dari TU, dan SP/keputusan/pernyataan memerlukan referensi validasi tanda tangan. Permohonan mutasi/mengundurkan diri harus sukarela dan memiliki referensi pernyataan orang tua. Tidak mengubah status siswa otomatis. Cetakan merupakan draf/lembar validasi; bukan tanda tangan elektronik atau pengganti prosedur sekolah.
- Admin hanya statistik kasus agregat, tidak mendapatkan isi berkas atau dokumen administratif tanpa peran tujuan yang sah. Catatan baru diakses melalui API terpisah, tidak masuk getAll umum.
- Terapkan Code.gs versi baru pada deployment; buka menu BK dan Laporan administratif BK sesuai hak akses, termasuk konfigurasi mode uji coba. Uji cetak, Drive privat dan alur peran dengan data fiktif sebelum produksi. Format dokumen resmi sekolah masih harus diverifikasi. Pengujian emulator ditambahkan ke tests/peran.cjs.


### Penyempurnaan format BK
- Jenis SP 1, SP 2, SP 3 tersedia, tanpa eskalasi otomatis. SP baru memerlukan konfirmasi klarifikasi, nomor TU, persetujuan KS dan referensi tanda tangan. Dokumen SP lama tetap terbaca. Dokumen untuk saksi, pelapor, siswa terdampak atau siswa yang baru diduga terlibat tidak dapat diajukan sebagai SP bertingkat.
- Formulir dan judul cetak dibedakan menurut jenis: SP, keputusan, permohonan mutasi, pengunduran diri sukarela, berita acara dan laporan tindak lanjut. Teks panjang diberi halaman lanjutan; kop sekolah yang sudah tersedia digunakan. Tidak ada migrasi kolom atau perubahan isi data lama.
- Format merupakan rancangan internal, belum disahkan berdasarkan template asli SMPN 5. Pengujian visual cetak F4 dan izin produksi tetap diperlukan; pengujian emulator bukan pengujian browser.

### 14 Desember 2026 — Cetak F4 administratif BK
- Surat beberapa halaman kini menampilkan nomor surat atau ID dokumen di setiap lembar, tanpa mengulang nama siswa. Perubahan hanya di antarmuka. Dasar kerja a1e7efd.
- Setelah sh build.sh, jalankan python tests/cetak_bk.py dengan Python Playwright, PyMuPDF dan Chromium. Uji lokal tanpa koneksi server, memakai data fiktif. Sembilan format dan tiga SP panjang (2–4 halaman) lulus. Ukuran PDF 215 × 330 mm, jumlah halaman, kop, referensi, isi dan penutup diperiksa. Tampilan sampel SP dan halaman tanda tangan ditinjau di Chromium. Regresi 107 lulus dan tests/peran.cjs lulus.
- Berikutnya uji berkas fiktif di deployment uji Apps Script: pastikan hanya konselor pemilik dapat membuka lampiran Drive, lalu uji alur pengajuan sampai penerimaan dengan akun peran berbeda. Konfirmasi template resmi dan hasil cetak fisik sebelum produksi. Perubahan ini belum diterapkan ke produksi.

### 14 Desember 2026 — Privasi lampiran dan keputusan KS
- Lanjutan 639fee4 di cabang bk-cetak-f4. Saat membuka lampiran, server memeriksa konselor pada kasus dan lampiran, akses privat folder dan berkas, serta lokasi berkas. Daftar lampiran juga disaring berdasarkan pemilik. Folder yang tidak tersedia tidak dibuat ulang saat membaca. Periksa setelan berbagi bila muncul pesan tidak privat.
- node tests/peran.cjs lulus dengan Drive simulasi, dua akun BK, pemeriksaan izin setelah unggah, perpindahan berkas, persetujuan, revisi, pengajuan ulang, versi lama dan penolakan. node tests/regression.cjs dan sh build.sh lulus.
- Langkah berikutnya adalah verifikasi konfigurasi bkFolderPrivat serta izin folder di deployment uji terpisah. Gunakan lampiran fiktif dan dua akun BK. Pastikan pemilik bisa membuka, akun kedua ditolak, dan akses pemilik pulih setelah setelan berbagi dikembalikan ke privat. Belum diuji di Drive asli atau dirilis.

### 14 Desember 2026 — Daftar tindakan laporan BK
- Lanjutan 0bc143d. Filter Perlu tindakan saya menampilkan draf, revisi, penerusan, keputusan atau penerimaan sesuai peran dan status. Filter tetap aktif saat memuat ulang daftar setelah menyimpan tindakan.
- Kepala Sekolah memilih keputusan secara eksplisit. Isian catatan kosong diblokir sebelum pengiriman. Catatan revisi terlihat saat guru BK mengedit. Referensi pernyataan orang tua yang tersembunyi tidak dikirim untuk jenis lain.
- sh build.sh, python tests/alur_bk.py (Chromium dengan API fiktif), python tests/cetak_bk.py (12 skenario), node tests/peran.cjs dan node tests/regression.cjs lulus. Belum ada deployment uji terpisah yang teridentifikasi. Uji Drive asli dan verifikasi format sekolah masih terbuka.

### 14 Desember 2026 — Dashboard BK dan riwayat pembinaan
- Cabang bk-dashboard memuat pekerjaan cetak, privasi dan alur persetujuan dari bk-cetak-f4 (639fee4, 0bc143d, e022fc8). Buka BK → Dashboard & riwayat siswa sebagai BK tanpa mode pratinjau. Cari siswa dengan nama, kelas atau NIS. Data diambil ulang saat dashboard dibuka, termasuk tabel yang biasanya dimuat bertahap.
- Agenda mencakup target tahap terakhir kasus aktif, kegiatan terjadwal yang belum selesai dan rujukan umum terbuka. Pengingat tampil di aplikasi. Kesiswaan → Pembinaan siswa → Rujukan BK untuk informasi umum saja, dapat terlihat oleh peran pembinaan sesuai izin. Penanggung jawab memperbarui status di pembinaan. Tidak membuka berkas konseling bagi pengirim.
- Riwayat lintas tahun memakai presensi yang tersedia, tata tertib dan prestasi terverifikasi, kelas, pembinaan, layanan dan tahap kasus konselor. Data yang diarsipkan terpisah tidak dihitung. Rekap tanpa identitas per bulan atau semester Jan–Jun / Jul–Des menghitung program menurut awal kegiatan dan status saat rekap dibuat.
- Lulus sh build.sh, node tests/regression.cjs, node tests/peran.cjs, python tests/dashboard_bk.py, python tests/alur_bk.py dan python tests/cetak_bk.py. Data fiktif, Chromium dan emulator. Belum dirilis. Langkah berikutnya uji versi Code.gs dan index.html bersama pada deployment uji, termasuk izin Drive asli, akun BK berbeda dan persetujuan format surat sekolah.

### 14 Desember 2026 — Kendali kelas
- Cabang wali-kelas melanjutkan bk-dashboard f37c878. Laporan Wali Kelas (Rapat) → Kendali kelas. Laporan rapat dan presentasi lama tetap tersedia. Server memilih rombel tahun aktif dari identitas wali, siswa aktif dan kelas saat ini. Dashboard tidak meminta tabel konseling.
- Ringkasan cetak seluruh kelas tanpa nama siswa. Catatan piket hari ini hanya pengecualian. Nilai sementara memakai nlRapor dan KKTP. Filter perhatian menampilkan alpa, terlambat, nilai di bawah KKTP atau pembinaan terbuka. Prestasi dan tata tertib hanya yang terverifikasi pada tahun aktif.
- Klik nama siswa untuk membuka riwayat dan mencatat komunikasi orang tua atau rujukan BK lewat Pembinaan siswa. Status rujukan diperbarui manual pada pembinaan umum, terpisah dari status kasus rahasia. Muat ulang dashboard untuk membaca perubahan tersimpan.
- Lulus sh build.sh, node tests/peran.cjs, node tests/regression.cjs, python tests/wali.py, python tests/dashboard_bk.py, python tests/alur_bk.py, python tests/cetak_bk.py. Data fiktif dan emulator. Belum dirilis. Uji integrasi Code.gs dan index.html bersama pada deployment uji dengan akun wali kelas serta BK, termasuk izin Drive dan alur rujukan.

### 14 Desember 2026 — Kesiswaan
- Cabang kesiswaan melanjutkan wali-kelas ae5e0f1. Tata Tertib & Prestasi → Monitoring & laporan → Catatan kehadiran berulang. Petugas pengelola dapat membuka rencana aktif atau memulai pemantauan untuk siswa aktif. Pintasan pembuatan disembunyikan bila sudah ada pembinaan Kehadiran terbuka atau data masih dimuat. Tidak ada sanksi otomatis.
- Pembinaan siswa → filter kelas, nama, kategori, penanggung jawab, status dan tenggat. Urutan mengutamakan target terlewat. Excel dan cetak rinci mengikuti filter. Ringkasan per kelas hanya menghitung catatan tanpa nama siswa. Rujukan BK di sini tetap berupa status pembinaan umum.
- Lulus sh build.sh, node tests/regression.cjs, node tests/peran.cjs dan uji Chromium tests/kesiswaan.py, tests/wali.py, tests/dashboard_bk.py, tests/alur_bk.py, tests/cetak_bk.py. Belum dirilis. Langkah berikutnya uji alur piket → Kesiswaan → wali kelas → BK dengan akun terpisah pada deployment uji.

### 14 Desember 2026 — Agenda, OSIS, ekskul dan prestasi
- Lanjutan d11d5c2 di cabang kesiswaan. Panduan dan daftar pemeriksaan di docs/kesiswaan.md. Tabel baru ksAgenda, pengajuan izin otomatis melalui alur lama, validasi status dan versi, evaluasi biaya, peserta, LPJ, laporan Excel dan F4.
- Evaluasi kegiatan di Ekstrakurikuler & OSIS. Presensi ekskul dibatasi Juli–Juni, ekspor nilai mengikuti pilihan ekskul yang boleh dilihat. Rekap sekbid OSIS dan prestasi terverifikasi per tingkat.
- Lulus sh build.sh, node tests/regression.cjs, node tests/peran.cjs dan seluruh tests/*.py termasuk kegiatan.py dengan emulator dan Chromium lokal. Belum dirilis. Uji deployment Apps Script dan berkas hasil cetak/Excel di sekolah masih diperlukan.

### Rapor semester — cabang rapor dari kesiswaan 96be7d2
- Nilai & Leger → Rapor semester. Modul src/rapor.js, panduan docs/rapor.md. Tabel baru raporSemester dengan akses per rombel dan pemeriksaan versi. Identitas dan nilai asli siswa tidak disertakan dalam repositori.
- Impor Excel dengan lembar dan kolom yang dapat dipetakan, pratinjau sel, edit per murid, unduh leger, cetak F4 satu siswa atau satu kelas. Pengujian memakai data fiktif.
- Verifikasi tersisa sebelum rilis adalah deployment uji Apps Script, format Excel asli sekolah dan hasil printer fisik.

### Penyempurnaan Rapor Semester setelah f8f3faf
- Indikator kelengkapan nilai dan capaian, navigasi siswa, urungkan impor sebelum simpan, pemeriksaan sel Excel bermasalah dan peringatan saat berpindah menu. Cetak F4 menyesuaikan jumlah baris dengan panjang capaian. Panduan di docs/rapor.md.
- Lulus sh build.sh, node tests/regression.cjs, node tests/peran.cjs, python tests/rapor.py (32 siswa sintetis, 64 halaman, termasuk uji terpisah untuk capaian panjang), python tests/wali.py. Belum diterapkan ke produksi. Uji deployment, leger asli dan printer sekolah masih terbuka.

### Presensi per jam dan Dashboard Kurikulum sesudah 48e73ba

- Lingkup disepakati lokal saja. Cabang rapor. Belum diunggah ke GitHub, Apps Script, atau produksi. Tampilan memakai lavender–biru, ikon 3D, miniatur sekolah, kelompok menu tertutup dan pencarian.
- Guru piket dan wali kelas mencatat pengecualian harian di Dasbor Guru Piket. Wali terbatas pada kelas binaan. Siswa tanpa catatan dan yang terlambat dianggap hadir untuk pelajaran kecuali dikoreksi oleh guru. Jurnal bersifat opsional.
- Beranda guru atau Konfirmasi Kehadiran & Jurnal → Konfirmasi hari ini. Konfirmasi sesuai untuk satu blok berurutan atau pilih jam tertentu. Ada perubahan untuk koreksi per siswa. Status X (Tidak di kelas) bisa diperiksa melalui Dasbor Guru Piket dan rekap wali. Tidak mengubah alpa harian, rapor, poin, atau membuat kasus BK otomatis.
- Beranda Kurikulum dan tab Pantauan kelas memakai jadwal semester aktif, kalender, guru absen, pengganti dan konfirmasi. Pilih tanggal, jam, tingkat dan status. Menunggu tidak berarti kelas kosong. Kartu nilai menunjukkan kelas yang memiliki data nilai, bukan kelengkapan nilai. Gunakan Muat ulang data untuk perubahan dari perangkat lain. Jadwal yang diedit tidak memiliki arsip per tanggal.
- Kode di src/presensi-jp.js, Code.gs dan tests/presensi.py serta tests/peran.cjs. Tabel konfirmasiJP baru, satu baris per kelas, tanggal dan jam. Simpan daring memeriksa pengajar, jadwal, daftar siswa, status harian dan versi tiap jam. Data lama presMapel masih dipakai bila belum ada konfirmasi jam yang sama.
- Verifikasi lokal dengan data fiktif melalui sh build.sh, node tests/regression.cjs, node tests/peran.cjs dan semua tests/*.py. Selanjutnya uji Apps Script terpisah dengan akun piket, wali, mapel, pengganti dan kurikulum di dua perangkat setelah ada persetujuan untuk tahap tersebut. Periksa konfigurasi tp, sem, kalender, jadwal dan penugasan. Jangan mengunggah versi ini tanpa persetujuan pengguna.

### Pembaruan otomatis pantauan kelas setelah 8e2b993

- Lingkup tetap lokal di cabang rapor. Belum diunggah atau diterapkan ke sekolah.
- Dashboard Kurikulum dan tab Pantauan kelas memeriksa status hari ini setiap 60 detik selama tab terlihat. Gunakan Perbarui untuk mengecek segera. Pemeriksaan juga berjalan saat kembali ke tab atau jaringan pulih. Hari ini mengikuti jam otomatis, sedangkan pilihan jam manual bertahan saat filter berubah.
- Aksi pantauJP hanya untuk Kurikulum, Kepala Sekolah dan Admin Sistem, dengan pemeriksaan tanggal dan periode di server. Hanya absenGuru, pengganti dan konfirmasiJP hari ini yang diperbarui. Jadwal, kalender, presensi harian siswa, nilai dan perangkat ajar tetap mengikuti Muat ulang data.
- Pemeriksaan ditunda selama koreksi presensi atau antrean simpan aktif. Data lama tetap tampil saat luring. Respons terlambat diabaikan setelah navigasi atau pergantian sesi. Jika server menolak autentikasi, hentikan percobaan otomatis pada panel itu.
- Pengujian lokal menggunakan node tests/regression.cjs, node tests/peran.cjs dan python tests/presensi.py. Emulator Apps Script dan dua sesi Chromium diuji terpisah dengan data fiktif. Pengujian pada deployment uji dengan dua perangkat fisik masih perlu persetujuan. Periksa juga beban kuota Apps Script sebelum rilis.

### Kurikulum tahap 4–8 setelah 24a40c7

- Perubahan lokal pada cabang rapor. Tidak ada unggahan, penerapan atau akses data sekolah. Lihat docs/kurikulum.md, src/kurikulum-lanjut.js dan tests/kurikulum.py.
- Tahap 4 mencakup urutan kandidat pengganti, pemeriksaan bentrok di server untuk penugasan, detail pemberitahuan dan batas peringatan JP. Tahap 5 mengisi draf rapor dari buku nilai dan presensi harian tanpa menimpa isian. Tahap 6 menambah filter dokumen dan pembatasan data perangkat per guru. Tahap 7 meliputi jadwal terlewat, validasi skor serta perbaikan penyimpanan catatan dan tindak lanjut. Tahap 8 menambah rekap rentang tanggal, Excel tiga lembar, dan F4.
- Lulus build, regresi, emulator hak akses dan rangkaian Chromium lokal dengan data fiktif. Berikutnya tahap 9 untuk lingkungan uji Apps Script, dua perangkat dan kuota. Tahap 10 penerapan sekolah menunggu persetujuan. Jangan mengunggah perubahan tanpa persetujuan.

### Lanjut dari sini · Tahap 9 sesudah edeeb74

Cabang rapor. Tahap 1–8 selesai lokal. Uji tahap 9 yang lulus mencakup dua sesi Chromium melalui satu emulator Code.gs, login guru dan Wakasek, simpan 2 JP, pembaruan dashboard dan muat ulang. Simulasi 24 guru berurutan menghasilkan 48 JP untuk 768 siswa fiktif. Sebanyak 60 pemeriksaan dengan cache hangat tidak membaca lembar lagi di emulator. Paket uji Google dan pemeriksaan sasaran ada di tests/tahap9.gs.txt dan tests/paket9.cjs.

Belum ada penerapan atau unggahan ke sekolah. Di Drive hanya ditemukan database sekolah. Belum ada sasaran uji Google terverifikasi. Lanjutkan dari docs/tahap9.md untuk server Google terpisah, kuota dan perangkat fisik. Verifikasi leger sekolah dan hasil cetak fisik juga tersisa. Jangan langsung menerapkan tahap 10. Pertahankan palet lavender–biru, ikon 3D dan jurnal opsional. Tinjau tampilan bersama pengguna sebelum rilis.

### Titik lanjut terbaru · Tahap 10 sudah diterapkan

- Persetujuan pengguna untuk menerapkan versi lengkap setelah seluruh uji lokal lulus menggantikan catatan penundaan sebelumnya. Kode rilis d2fb6a7e3acb661e1e3177193f0e4066df35803e telah disimpan di GitHub pada rapor dan main. Versi main sebelumnya a1e7efd. Gunakan main terbaru sebagai titik awal sesi berikutnya.
- Tahap 9 lulus lokal untuk 107 regresi, 1.003 pemeriksaan akses, sembilan skrip Chromium, emulator 24 guru dan paket uji. Sesi Chromium bukan dua perangkat fisik. Pengujian Google terpisah, kuota pada kondisi nyata, leger sekolah dan cetak fisik belum diverifikasi.
- Tahap 10 selesai. GitHub Actions https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/actions/runs/49433858665 sukses untuk validate dan deploy pada Apps Script yang sudah digunakan. Halaman https://sistemintegrasismpn5tgr-ctrl.github.io/LIMATA/ dan assets/sekolah.webp cocok byte demi byte dengan artefak lokal. GET Apps Script tanpa data merespons HTTP 200. Tidak ada login produksi atau penulisan presensi fiktif ke sekolah saat validasi ini.
- Lanjutan berupa verifikasi pemakaian oleh sekolah, termasuk sinkronisasi pada dua perangkat, pemantauan kuota dan cetak F4. Jangan memasukkan data simulasi ke produksi. Tidak perlu mengulang rilis ini.

### 15 Des 2026 — Kalender nasional dan sekolah lima hari
- Cabang `kalender-nasional` dari 80eadf2. Pratinjau lokal selesai, belum digabung ke main atau diterapkan ke sekolah.
- Sabtu, Minggu, libur nasional dan libur sekolah berwarna merah. Hari efektif dihitung per tanggal tanpa duplikasi. Cuti bersama dan peringatan tetap efektif sampai sekolah menambah agenda Libur. Sabtu kerja pegawai TU tetap mengikuti pengaturan TU.
- Sumber tanggal libur dan cuti 2026 serta 2027 dari Kemenko PMK, tautan di kalSumber dalam src/jurnal.js. Tambahkan SKB berikutnya secara manual ke hariNasional_ di Code.gs dan kalSumber lalu jalankan sh build.sh. Build menyertakan blok KALENDER RI yang sama ke browser. Tahun lain menampilkan peringatan dan tanggal tetap.
- Agenda nasional hanya baca, ekspor di lembar kedua. Kalender terhubung dengan beranda, pengingat, jurnal, laporan, jadwal dan validasi konfirmasi JP.
- Uji lokal lulus dengan data fiktif melalui tests/kalender.py (1280, 390, 320), regression.cjs, peran.cjs, paket9.cjs, kurikulum.py, presensi.py dan integrasi.py. Belum diuji di perangkat fisik atau server sekolah.

### Poster jadwal per guru
- Cabang `jadwal-tematik` melanjutkan kalender-nasional f82c07a. Belum diterapkan ke sekolah.
- Jadwal Pelajaran → Per guru menampilkan poster dari jadwal semester aktif, dilanjutkan tabel rinci. Pilih mapel atau seluruh mapel dan ubah tema bila perlu. Cetak formal lama tetap tersedia.
- src/poster.js menggunakan Canvas 2400 × 1560, logo sekolah dan font lokal Lilita One (OFL). Ekspor PNG dan pratinjau F4 mendatar. Jadwal contoh anonim di docs/poster-ipa.png.
- sh build.sh, python tests/poster.py (1280, 390, 320), python tests/kurikulum.py dan node tests/regression.cjs lulus lokal. Cetak fisik belum diuji.

### Poster per kelas
- Cabang jadwal-tematik juga mencakup Per Kelas. Poster muncul setelah ada JP terpasang. Tema awal Ruang kelas, pilihan disimpan di perangkat per rombel dan tahun pelajaran. Kode mapel dan guru mengikuti data aktif. Tabel penyuntingan dan cetak resmi tetap tersedia.
- Contoh fiktif 7E di docs/poster-kelas.png. Uji poster guru dan kelas pada lebar 1280, 390, 320, uji kurikulum serta 107 pemeriksaan regresi lulus lokal. Cetak fisik belum diuji. Belum diterapkan ke produksi.

### Koreksi jadwal per kelas sesuai PDF 7A
- Tampilan utama Per kelas menjadi satu lembar A4 tegak dengan subbagian harian, jam, JP, nama mapel dan guru, pembiasaan, istirahat, MBG dan Ishoma. Per guru tetap mendatar.
- Acuan waktu dari PDF dipilih otomatis hanya untuk 7A Genap 2026/2027. Kelas lain memakai pengaturan sekolah, dapat memilih acuan 7A untuk cetak. Tidak ada penulisan jadwal atau perubahan jam operasional.
- Cetak Chromium 1 halaman A4 dan waktu 41 JP dicocokkan dengan berkas sumber. Uji kelas dan guru di 1280/390/320, kurikulum dan regresi lokal. Data asli hanya untuk verifikasi lokal, docs/poster-kelas.png memakai data fiktif. Belum diterapkan ke sekolah.

### Format pilihan untuk jadwal per kelas — Folio/F4
- Menggantikan A4 pada Per kelas. Gunakan desain contoh 7E, Folio 215 × 330 mm tegak, jarak baris lebih lega. PNG mengikuti rasio F4. Jam, kegiatan dan data guru tetap sesuai sumber masing-masing.
- PDF 7A dan contoh 7E diuji satu halaman per kelas di Chromium. Uji poster tiga ukuran layar dan 107 pemeriksaan regresi lulus. Hanya contoh fiktif yang masuk GitHub. Belum diterapkan ke sekolah.

### Tahap 14 — Jadwal induk
- Cabang tahap-14-jadwal-induk melanjutkan bf1c2e2, mencakup kalender dan jadwal tematik. Belum ke main atau produksi. Tinjau docs/induk-laptop.png dan docs/induk-hp.png dengan data fiktif.
- Jadwal Pelajaran → Jadwal induk. Filter hari, tingkat, kelas dan guru. Guru lain diredupkan. Bentrok dihitung terhadap seluruh jadwal. Seret atau ketuk dua jam di kelas yang sama, termasuk lintas hari melalui Semua hari. Pemindahan atau pertukaran yang menghasilkan bentrok ditolak. Urungkan melalui riwayat lokal aplikasi.
- Ekspor seluruh semester. Impor dari lembar Daftar, cocokkan pembagian tugas dan periode, tinjau perbedaan sebelum menerapkan. Menghapus baris di berkas tidak menghapus JP. Penyimpanan memakai antrean standar, tidak ada perubahan server.
- Cetak dari tab induk mengikuti filter. Simulasi Chromium 24 kelas per hari menghasilkan dua lembar F4 atau satu lembar A3 mendatar. Uji tests/induk.py pada 1440, 390 dan 320 piksel. Belum diuji pada printer fisik atau akun produksi.
- Revisi tahap 14. Kelas berjajar ke kanan, JP beserta waktu ke bawah pada layar dan cetak jadwal induk. Uji 24 kelas lulus.

### Lanjutan jadwal induk — validasi server
- Cabang jadwal-induk-validasi dari tahap-14-jadwal-induk 7f67c94. Pertahankan layout, poster, kalender dan cetak Codex. Validasi jadwal di dalam kunci server, memeriksa slot kelas, bentrok guru, pembagian tugas, periode dan ID; batch perubahan dikirim bersama hingga 3000 baris. Uji emulator tests/jadwal-server.cjs dan CI terpisah, tanpa deployment. Belum menggabungkan cabang uji-integrasi-tahap12 (prioritas wali/piket). Konflik versi untuk edit slot yang sama tanpa bentrok serta pemulihan antrean tertolak masih perlu disempurnakan. Tidak ada perubahan data sekolah.

### Lanjutan — perlindungan perubahan jadwal dari perangkat lain
- Snapshot isi slot tanpa perubahan struktur sheet; server menolak snapshot lama kecuali isi tujuan sudah identik (retry). Berlaku pada seluruh jalur upsert jadwal; klien lama harus muat ulang. Antrean ditolak tidak dikirim berulang; unduh draf JSON dan muat jadwal server dengan konfirmasi. Pemulihan menghapus riwayat Urungkan lokal. Perubahan masih di cabang jadwal-induk-validasi, belum produksi. Snapshot tidak mendeteksi siklus A→B→A yang sudah kembali ke isi identik; bukan riwayat versi penuh. Uji server ditambah; UI pemulihan perlu diuji di browser.

### Batasan khusus penyusun jadwal
- Tab Batasan jadwal per semester: minimal JP kosong per guru per hari (awal 1), aturan wajib atau preferensi per guru/hari/JP, tombol sehari penuh, ringkasan pelanggaran. Tidak otomatis menanam nama atau contoh guru ke data sekolah. Penyusun otomatis menghindari larangan wajib, menghitung preferensi dan menampilkan pratinjau sebelum menerapkan; server memeriksa larangan wajib pada hari guru yang diubah. Aturan berlaku pada JP aktif, bukan istirahat. Jadwal lama tidak dihapus otomatis. Batasan disimpan di config per semester. Uji emulator terpisah; belum produksi atau uji browser. Penyusun heuristik tidak menjamin solusi optimum atau lengkap.

### Pola pertemuan wajib 3–6 JP
- Instruksi pengguna: 3 JP satu pertemuan 3; 4 JP dua pertemuan 2+2; 5 JP dua pertemuan 3+2; 6 JP dua pertemuan 3+3. Solver menempatkan JP berurutan dan pada hari berbeda; blok tidak dipecah jika gagal. Batas maxHarian lama hanya untuk alokasi lain. Isi jam kosong mempertahankan blok lama yang utuh, menolak blok parsial dan meminta susun ulang/perbaikan. Tab Bentrok & kekurangan menampilkan ketidaksesuaian pola hasil manual/impor. Pola wajib pada solver, bukan larangan penulisan manual per slot (agar perbaikan bertahap tetap mungkin); belum ada aksi publikasi jadwal final yang memvalidasi semua pola di server. Uji data fiktif, belum produksi.

### Lanjutan batasan guru dan kunci pertemuan
- Batas maksimal harian dan berturut-turut global/per guru (default 0, tidak menambah batas; per guru hanya memperketat). Nomor JP berurutan tetap dihitung walaupun diselingi istirahat. Solver dan server memakai aturan yang sama. Tab Kunci pertemuan mengunci blok berurutan yang sudah tersimpan, dengan snapshot kelas/hari/JP/guru/mapel; solver mempertahankan slot terkunci ketika susun ulang dan server menolak edit/hapus sebelum dibuka. Perubahan disimpan per semester pada config batasan. Kunci bukan pengaturan slot kosong atau publikasi final. Belum diterapkan ke produksi, belum diuji browser. Uji sintetis tests/jadwal-kunci.cjs.

### Pemerataan, jeda dan alternatif jadwal
- Prioritas fleksibel 0–3 per semester (default sedang = 2). Nilai kualitas menghitung variasi JP harian pada hari tersedia dan jumlah JP kosong di antara jam pertama dan terakhir mengajar; bukan istirahat atau awal/akhir hari. Solver memperhitungkan biaya tambahan dan menyimpan maksimal 3 hasil unik, diurutkan berdasarkan JP kurang, preferensi belum terpenuhi, lalu skor kualitas. Pengguna membandingkan dan memilih sebelum menerapkan, dengan rincian guru per hari. Pencarian heuristik terbatas 2,5 detik, dapat menghasilkan kurang dari 3 alternatif; tidak menjamin solusi optimal. Belum uji browser/produksi. Uji sintetis tests/jadwal-kualitas.cjs.

### Simulasi skala sekolah (24 rombel)
- tests/jadwal-skala.cjs membangun referensi jadwal layak 864 JP/11 mapel, guru fiktif dialokasikan tanpa bentrok, batasan hari kosong dan preferensi serta blok terkunci. Menjalankan solver asli, memeriksa setiap alternatif terhadap bentrok, batasan, pola, target, kunci, dan menyimpan kandidat terbaik ke emulator melalui doPost. Hasil JSON dan log SIMULASI_JADWAL melaporkan kelengkapan sebenarnya; tes tidak menganggap solusi parsial sebagai jadwal lengkap. Tidak mengakses database sekolah. Waktu emulator bukan ukuran performa Apps Script nyata.

### Pemulihan blok setelah simulasi pertama
- Hasil awal 841/864 JP, 23 kurang, 0 bentrok/aturan wajib/preferensi, 24 rombel/40 guru/11 mapel (run 49470535742). Ditambah jbRepair: mencoba memindahkan blok utuh yang menghalangi JP belum terpasang dengan rollback jika gagal; slot tetap/kunci tidak dipindah, hasil harus lolos audit dan hanya diterima jika ranking membaik. Batas pencarian pemulihan 1,8 detik di samping pencarian awal. Uji sintetis dan simulasi skala ulang di CI. Tidak menjamin optimum atau kelengkapan 100%.

### Penyesuaian JP kosong dan penyusunan piket
- Minimal JP kosong menjadi preferensi (default 1), bukan batas keras; batas harian/berturut tetap keras bila diaktifkan. Usulan piket 5 orang/hari, sekali/minggu, maksimal 5 JP mengajar pada hari piket, prioritas cakupan tiap JP dan guru tanpa kelas, lalu <30 JP/minggu dan DUK besar. Pengecualian per semester; otomatis mengikuti pemisahan guru kegiatan dan tidak mengusulkan kepala sekolah. Kandidat jadwal dibandingkan dengan kualitas piket pada shortlist. Tab Susun piket menampilkan cakupan tiap JP dan dapat menerapkan ke TT Piket Harian hanya setelah jadwal mengajar lengkap, melalui validasi server dan snapshot roster. Manual TT lama belum dipaksa mengikuti aturan baru; perubahan jadwal setelah penerapan perlu evaluasi ulang. Algoritme tidak menjamin selalu menemukan kombinasi optimum. Belum produksi/ujicoba browser.

### Pemeriksaan silang piket resmi dan jadwal pelajaran
- Audit bersama mendeteksi petugas ganda, >5 orang/hari, guru dikecualikan, hari nonaktif, >5 JP mengajar, JP tanpa cakupan, dan hari tanpa guru bebas kelas. Server menolak perubahan yang menambah/memperburuk pelanggaran wajib; perbaikan bertahap data lama tetap diizinkan. Solver mempertahankan batas 5 JP bagi petugas resmi; cakupan adalah peringatan, tidak menghapus atau mengganti petugas otomatis. Tugas Tambahan menyaring calon manual dan dasbor menampilkan cakupan berdasarkan jadwal, bukan kehadiran aktual. Penerapan usulan piket memeriksa snapshot jadwal mengajar dan roster di bawah lock. Uji emulator dan CI; belum browser/produksi. Tidak mengunci jadwal waktu/pembagian tugas lintas semua jalur, perubahan konfigurasi dapat memicu peringatan yang harus diperbaiki.

### T14.A — Jadwal induk, 15 Desember 2026
Cabang aktif jadwal-induk-validasi. T11 tetap catatan rilis produksi. Perubahan dari uji-integrasi-tahap12 untuk wali, piket, Code.gs dan dua uji lintas bidang sudah diterapkan di cabang jadwal. Piket hanya melengkapi atau memperbaiki catatan sendiri sesuai kewenangan.
- Pemulihan jadwal batal jika draf berubah saat menunggu. Antrean campuran berhenti mengulang pengiriman jadwal yang ditolak. Respons lama diperiksa terhadap sesi dan antrean.
- Setelah sh build.sh, tests/induk.py dengan SheetJS 0.18.5 lokal lulus pada Chromium 1440/1280/390/320. Mencakup pindah, pratinjau susun ulang dan batal, buka batasan/kunci/piket, penolakan tiruan dan edit selama pemulihan. Impor, tukar dan PDF F4/A3 diuji pada 1440. tests/presensi.py lulus. Sembilan skrip jadwal Node, regresi, peran, prioritas wali dan integrasi bidang lulus lokal. Satu simulasi 24 rombel menghasilkan 864/864 JP tanpa bentrok atau pelanggaran wajib, 1 preferensi belum terpenuhi dan 124 JP jeda.
- Berikutnya T14.A lanjutan: uji simpan batas guru, kunci, pengecualian piket dan penerapan alternatif melalui browser dengan emulator Code.gs. Audit pemuatan bertahap per peran. T14.B masih perlu menggabungkan 24 rombel dan roster beberapa seed. Belum ada merge ke main atau deployment.

### T14.B — Uji gabungan jadwal dan piket, 15 Desember 2026

Cabang jadwal-induk-validasi. Penyusun mencoba relokasi hingga tiga tingkat untuk blok tersisa dalam batas waktu semula. Urutan calon piket memakai variasi tetap per kursi agar usulan tidak berubah saat dihitung ulang dengan masukan yang sama. Penerapan piket tetap melalui konfirmasi terpisah.

- Jalankan node tests/gabungan.cjs untuk seed 14, 27 dan 53. Laporan hasil-gabungan.json merinci jumlah petugas bebas setiap JP, hari tanpa petugas bebas kelas, DUK, beban, pelanggaran, waktu dan hasil tulis emulator. Data fiktif memakai 24 rombel, 40 guru, 11 mapel dan lima hari × 8 JP. Setiap kelas memerlukan 36 JP. Angka hasil dapat berubah mengikuti kecepatan mesin karena pencarian berbatas waktu.
- Pada uji awal sebelum perubahan, dua pencarian kekurangan blok 3 JP. Emulator menolak penerapan piket untuk keduanya. Pada pengujian setelah perubahan, ketiga seed pernah mencapai 864/864 JP, 25 petugas unik, minimal satu bebas kelas setiap hari dan seluruh JP tercakup. Tidak ada bentrok, pelanggaran wajib atau beban mengajar di atas 5 JP pada hari piket. Uji kecil terpisah memeriksa cadangan beban 30 JP, prioritas DUK dan kekurangan calon.
- Setelah sh build.sh, jalankan python tests/gabungan.py dengan Playwright dan Chromium. Uji browser lokal mencakup login Kurikulum, pratinjau, penerapan 861 JP baru bersama 3 JP terkunci dan konfirmasi 25 penugasan ke TT. Tidak mengakses sekolah.
- Lanjutan T14.C adalah ketersediaan aktual petugas dan pengganti. Cakupan T14.B hanya berdasarkan jadwal. Audit pemuatan per peran dan penyuntingan batas/kunci dari T14.A tetap terbuka. Belum ada izin merge ke main atau deploy.

Hasil lokal terakhir. Cakupan menunjukkan jumlah petugas tanpa jadwal mengajar di JP 1 sampai 8.

- Seed 14 • 3113 ms • 864 JP • 134 JP jeda • 0 preferensi belum terpenuhi • jumlah nomor DUK 631 • 0 petugas ≥30 JP/minggu
  - Senin 3 3 4 4 3 5 3 3
  - Selasa 2 2 4 5 4 4 5 5
  - Rabu 3 3 3 3 4 4 3 3
  - Kamis 4 4 2 3 2 3 2 3
  - Jumat 3 4 3 3 4 4 3 3
- Seed 27 • 3172 ms • 864 JP • 115 JP jeda • 1 preferensi belum terpenuhi • jumlah nomor DUK 636 • 0 petugas ≥30 JP/minggu
  - Senin 4 3 4 3 3 4 3 3
  - Selasa 3 3 3 3 3 4 4 4
  - Rabu 3 3 3 4 5 5 3 3
  - Kamis 3 3 3 4 2 4 3 4
  - Jumat 3 4 2 3 3 4 4 4
- Seed 53 • 3276 ms • 864 JP • 122 JP jeda • 0 preferensi belum terpenuhi • jumlah nomor DUK 638 • 0 petugas ≥30 JP/minggu
  - Senin 2 3 5 5 4 3 2 2
  - Selasa 4 3 3 3 4 3 3 1
  - Rabu 4 3 4 4 5 4 2 2
  - Kamis 3 3 2 4 3 4 4 4
  - Jumat 3 3 4 3 4 2 3 3

### T14.C.1 — Ketersediaan petugas piket menurut catatan (23 Desember 2026)
- Cabang t14c-piket-aktual dari fc250572 (T14.B). Main telah berubah ke e968e84 dengan penguatan keamanan akun dan privasi; belum direkonsiliasi. Jangan merge/deploy sebelum audit integrasi keamanan dan persetujuan pengguna.
- Dasbor Piket, tanggal terpilih: jumlah anggota roster resmi, petugas tercatat berhalangan, guru bebas sepanjang hari, JP tanpa petugas bebas dan rincian per JP tersedia/terjadwal bebas. Kurangi ketidakhadiran aktif dan penugasan pengganti pada tanggal dan jam yang sama; tidak mengubah roster atau catatan asli. Penugasan lama yang masih aktif dihitung konservatif sebagai sibuk. Tidak mengklaim kehadiran fisik.
- Cek data lazy loading, kalender/hari aktif, semester aktif dan kelengkapan target JP. Tanggal historis dalam semester aktif masih menggunakan jadwal terakhir; belum ada arsip per tanggal. Informasi berdasarkan snapshot data perangkat, bukan realtime.
- Uji lokal node --check src/piket.js dan node tests/piket-aktual.cjs lulus (data sintetis, uji fungsi dan teks panel dengan VM, bukan browser). Workflow uji-jadwal-induk diperluas ke cabang ini. Hasil CI diperiksa terpisah.
- Terbuka T14.C.2: rekomendasi pengganti yang menjaga cakupan piket, validasi kalender server, uji browser dan audit integrasi keamanan main; lalu tahap D penetapan final. Tidak menyentuh produksi.

### T14.C.2 — Rekomendasi pengganti menjaga cakupan piket (23 Desember 2026)
- Kandidat pengganti tetap diperiksa memakai aturan lama: tidak absen, tidak mengajar atau bertugas di kelas lain pada JP tersebut. Bila jadwal dan data cakupan lengkap, kandidat yang merupakan satu-satunya petugas bebas pada JP tersebut ditempatkan terakhir dan diberi label. Sesudah itu prioritas mapel sama dan JP pengganti paling sedikit tetap berlaku. Ini peringatan/prioritas UI, bukan larangan server atau penetapan otomatis. Penugasan sebelumnya untuk kelas+JP yang sama dilepas hanya dalam simulasi risiko; penugasan di kelas lain tetap dihitung.
- Uji lokal fungsi dan urutan kandidat lulus, termasuk fallback prioritas lama saat jadwal kurang. Syntax kedua sumber lulus. Uji browser, server untuk tanggal libur, sinkronisasi perangkat, penerapan kebijakan keamanan main dan produksi masih terbuka. Kode tidak menyentuh data sekolah.

### 8.2. Jalur tahap 14–41 (catatan historis urut terbalik)
Sumber: https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/blob/50145e3e4ecb540831fb0294af4e8d151be19f79/DEVELOPMENT_PROGRESS.md

### Tahap 41 · Paket privat siap, menunggu penerapan Google

Cabang tahap-41-uji. [Cara pemasangan dan verifikasi](uji41/README.md). Simulasi 13 profil dan alur browser Kurikulum, wali, piket dan guru lulus lokal. Jalur /pasang menyediakan tombol salin di server privat. URL /exec dan hasil lapangan belum terverifikasi. Server produksi tidak berubah.

### Tahap 37–40 · Versi uji, peluncuran ditunda

Cabang tahap-37-40. [Laporan dan langkah uji di sekolah](docs/hasil37-40.md) · [Buku 41 halaman](docs/panduan39/LIMATA.pdf) · [19 panduan dan 19 lembar cepat](docs/panduan39/Per-peran.zip).

Tahap 37 lulus 114 kombinasi layar dan profil di Chromium. Tahap 38 lulus simulasi cadangan dan pemulihan, pemicu Google belum dipasang. Tahap 39 memakai data fiktif. Tahap 40 menunggu hasil nyata 12 skenario T11, uji cadangan di Google, dua perangkat dan cetak F4. Lanjutkan dari bukti tersebut tanpa mengulang penugasan atau aktivasi. Jangan menandai hasil simulasi sebagai hasil lapangan. Belum ada penerapan dari cabang ini.

### Tahap 33–36 · Selesai diuji lokal

Cabang tahap-33-36. [Laporan, bukti uji dan tindak lanjut](docs/hasil33-36.md). Belum diterapkan di produksi. Jangan menganggap keputusan fiktif sebagai persetujuan asli.

### Menu akun di kanan atas · pratinjau T11

Nama dan peran aktif tampil di samping inisial. Buka menu akun untuk Keluar atau Ganti peran bagi akun rangkap. Semua peran saya mengembalikan gabungan tugas. Pratinjau admin tetap terpisah dari peran pemilik akun. Pengujian perangkat fisik dan pembaruan gambar panduan masih terbuka.

### PIN awal akun baru · cabang uji T11

Pegawai dan pengurus OSIS mendapat PIN awal [PIN awal standar—tidak dicantumkan]. Wajib mengganti sebelum akses data. Reset akun lama tetap acak. PIN admin utama dan PIN pribadi yang sudah ada tidak berubah. Risiko PIN bersama adalah aktivasi oleh orang lain yang mengetahui identitas akun. Sebelum rilis, siapkan verifikasi identitas saat aktivasi. Kelima profil demo fiktif memakai PIN terisi otomatis dan melewati penggantian. Belum diterapkan di sekolah.

### T11.01 · Beranda Wali Kelas

Akun Guru dan Wali Kelas memiliki dua tab. Uji Chromium dengan data fiktif 7A mencakup perpindahan tab, catatan sakit dari piket, kendali kelas, dan guru tanpa tab wali. Belum diterapkan di sekolah. Sidik aplikasi uji ada di t11/sha256.txt. Arsip tahap 32 beserta panduannya tetap mengacu ke versi sebelum tab ini (bf6465a). Perbarui panduan sebelum rilis.

### T11.01 · Pratinjau privat siap diuji

Cabang t11-simulasi-perangkat. [Panduan simulasi](t11/README.md). Chromium otomatis berhasil membuka lima peran dan meneruskan presensi 7A dari piket ke guru hingga konfirmasi. Emulator terpisah dari Google dan produksi. Berikutnya cek dasbor Kurikulum dari laptop pengguna, lalu peran lainnya dan alur dua perangkat. Seluruh 12 skenario lapangan masih terbuka.

### Uji Google 32.1 · Lulus simulasi internal

Cabang tahap-32-uji-terpisah. Revisi 28a8d9b berhasil dijalankan pada Apps Script terikat. Mulai B8–B9, tiga catatan pulang dan pembersihan hash sementara telah diverifikasi. Jangan ulangi jalankanUji32 atau terapkan paket simulasi. [Hasil dan langkah lanjutan](docs/rilis32.md). Berikutnya siapkan aplikasi uji terisolasi untuk T11.01. Seluruh 12 skenario lapangan masih terbuka. Belum ada penerapan produksi.

### Tahap 31C–32 · Persiapan rilis
Cabang tahap-32-persiapan. [Keputusan, paket manual dan prosedur pemulihan](docs/rilis32.md). Uji lokal dan simulasi 19 profil selesai. Aplikasi tetap pada 941ce16. Belum diterapkan. Lanjut dari salinan Google terpisah dan T11.01, lalu verifikasi lapangan serta keputusan sekolah.

### Tahap 31A–31B · Akun pegawai
Cabang tahap-31-akun melanjutkan ef6ac0f. Baca [panduan akun dan prasyarat admin](docs/akun31.md). Belum diterapkan atau menerbitkan PIN sekolah. Lanjut 31C dengan verifikasi peran di salinan uji Google, kemudian 31D manual bergambar per peran. Pemeriksaan lapangan T11 tetap terbuka.

### Penerimaan tahap 30
Cabang penerimaan-tahap-30 menyimpan [hasil lokal, contoh cetak F4 dan langkah T11](docs/penerimaan30.md) untuk kandidat 41c1446. Lanjut dari T11.01. Semua 12 skenario lapangan belum diuji. Belum ada penerapan kandidat ke sekolah.

### Tahap 26–30 dan Pulang cepat
- Cabang tahap-26-30-pulang dari 97c86f4. Belum ke main atau produksi. Baca docs/rilis30.md. Pratinjau fiktif docs/pulang-*.png. Tujuan berikutnya verifikasi lapangan dan peninjauan penerapan.
- 26. Dashboard Kurikulum menampilkan per tanggal JP yang tetap berjalan, JP pengganti, tugas, jam tanpa penanganan, JP ditiadakan dan jumlah izin. Pulang cepat tersedia lewat Dasbor Guru Piket. Cakupan sekolah, kelas dan siswa sudah dikonfirmasi pengguna.
- 27. Integrasi piket, Kurikulum, Kesiswaan, BK dan wali kelas. Jadwal harian, jurnal, pengganti serta rekap memakai pengecualian tanggal. Izin siswa tidak mengubah presensi harian atau konfirmasi tersimpan. Batas waktu sekolah mengikuti akhir JP, perorangan memakai waktu WIB. Tidak menyalin catatan rahasia BK.
- 28. Aksi server pulangSimpan memeriksa peran, semester, kelas, siswa, kalender, jam dan versi. Uji khusus 9 akun, ditambah pengujian hak akses 17 peran.
- 29. Simulasi 30 rombel dan 960 siswa. Seluruh 16 skrip Python lokal lulus, 107 pemeriksaan regresi dan 1.003 pemeriksaan akses. Jalankan ulang dengan sh tests/rilis30.sh.
- 30. Paket persiapan rilis dan pemulihan tersedia. Hasil pengujian lokal dipisahkan dari verifikasi T11 pada perangkat sekolah. Tidak ada penulisan ke sistem sekolah.

### Tahap 21–25 — Evaluasi semester
- Cabang tahap-21-25-kurikulum dari 4d147d0. Perubahan lokal dan GitHub, belum ke main atau sekolah. Perlu pembaruan Code.gs dan index.html bersama. Tidak menerbitkan data sekolah. Akses melalui Dashboard Kurikulum → Evaluasi semester atau Jadwal Pelajaran → Evaluasi semester. Tahap berikut yang diusulkan adalah 26, penyempurnaan dashboard Wakasek Kurikulum.
- 21. Riwayat jadwal. Kurikulum atau Admin menetapkan versi awal dari draf yang sudah disinkronkan sebelum menyunting revisi. Versi awal berlaku dari awal semester, sehingga tidak dapat memulihkan perubahan sebelumnya. Revisi berlaku pada tanggal pilihan hingga tanggal revisi berikutnya. Pada tanggal sama, nomor versi terbesar berlaku. Riwayat tersimpan di tabel versiJadwal, dibentuk otomatis oleh server. Sebelum versi pertama aplikasi menggunakan jadwal kerja. Editor dan cetak pengelola tetap menampilkan draf, pengguna baca saja melihat versi berlaku. Piket, jurnal, konfirmasi dan pantauan memakai tanggal kegiatan. Muat ulang perangkat lain setelah menerbitkan revisi.
- 22. Capaian JP per mapel dan kelas. Persentase konfirmasi atas JP yang sudah selesai dalam WIB, termasuk pengganti yang sah. Tidak menyimpulkan kehadiran fisik dari konfirmasi.
- 23. Hari efektif per bulan atau semester. Senin–Jumat dikurangi libur nasional dan libur sekolah yang ditandai di kalender. Pekan penuh berisi 5 hari efektif, sebagian 1–4 hari. Periksa tanggal libur sekolah agar jumlah sesuai kalender sekolah.
- 24. Buku nilai lengkap bila seluruh kolom siswa terisi 0–100. Server mengembalikan agregat rapor per kelas. Siap ditinjau bila semua siswa aktif memiliki nilai dan capaian mapel termasuk yang diwajibkan pembagian tugas dan tanggal rapor terisi. Pemeriksaan ini tidak menggantikan persetujuan rapor. Data nilai dan rapor mencerminkan kondisi terkini semester, bukan arsip bulanan.
- 25. Laporan Wakasek untuk Kepala Sekolah, Excel empat lembar dan rekap cetak F4 mendatar. Menggunakan data aplikasi tanpa tambahan isian guru. Pratinjau fiktif docs/evaluasi-*.png.
- Uji lokal node tests/evaluasi.cjs, EV_PREVIEW=1 python tests/evaluasi.py dan python tests/integrasi.py. Dua versi 1.230 JP, 30 rombel, 960 siswa fiktif, hak akses, tanggal efektif, kalender, rapor, simulasi cetak Chromium serta dua akun emulator. Akun sekolah dan printer fisik belum diuji.

### Acuan sekolah — 30 rombel
- Pengguna mengonfirmasi 10 rombel per tingkat VII, VIII dan IX. Gunakan 7A–7J, 8A–8J dan 9A–9J sebagai contoh. Angka 24 kelas di catatan uji lama sudah digantikan. Nama dan jumlah pada aplikasi tetap mengikuti data rombel tahun pelajaran aktif.
- Cabang revisi-30-rombel dari 402a955. Simulasi jadwal lengkap 270 JP kelas per hari Senin–Kamis dan 150 pada Jumat, total 1.230 seminggu tanpa libur. Contoh rekap dengan Rabu libur berjumlah 960 JP. Data uji siswa dan guru bersifat fiktif.
- Cetak jadwal induk 30 rombel per hari satu halaman A3 atau dua halaman F4 mendatar. Rekap pantauan F4 15 rombel per halaman. Belum diterapkan ke produksi.

### Tahap 17–20 — Pemantauan pembelajaran
- Cabang tahap-17-20-pantauan dari 2940c9f, belum ke main atau produksi. Tahap 17 mengikuti usulan terakhir. Urutan 18–20 dipilih sebagai kelanjutan pemantauan, belum ada spesifikasi terpisah dari sekolah.
- 17. Dashboard Kurikulum → Pemantauan pembelajaran → Sehari penuh. Matriks kelas horizontal dan JP vertikal, mengikuti kalender sekolah, 9/5 JP. Menunggu konfirmasi tidak berarti kelas kosong. Tidak ada input baru bagi guru.
- 18. Tindak lanjut per tanggal dan kelas, termasuk tugas tanpa guru, bentrok dan pengganti berhalangan. Tautan ke Piket membawa tanggal pilihan. Filter kelas dan tab dipertahankan saat status diperbarui.
- 19. Rekap mingguan Senin–Jumat per hari dan kelas, dibatasi semester aktif. Mulai tahap 21, pantauan memakai versi yang berlaku pada tanggal pilihan bila sudah diterbitkan. Kolom konfirmasi mencakup guru pengganti.
- 20. Unduh Excel berisi Kelas, Harian, Rincian. Cetak rekap per kelas pada F4 mendatar sesuai filter. Data fiktif di docs/pantauan-*.png.
- Sumber src/pantauan.js dan src/presensi-jp.js. Uji lokal sh build.sh, PM_PREVIEW=1 python tests/pantauan.py, python tests/presensi.py, python tests/kurikulum.py, node tests/peran.cjs dan node tests/regression.cjs. Akun sekolah serta printer fisik belum diuji.

### Tahap 16 — Guru berhalangan dan pengganti
- Cabang tahap-16-pengganti dari 0bbb401. Belum diterapkan ke sekolah. Pratinjau data fiktif di docs/piket-1280.png dan docs/piket-390.png.
- Jadwal induk → Pengganti hari ini membuka tab Guru tidak hadir & pengganti di Piket. Pilih tanggal di Piket dan catat ketidakhadiran sekali untuk sehari penuh.
- Panel di src/piket.js merangkum JP tanpa tugas atau pengganti, hanya tugas, dan pengganti tersedia. Petugas memilih pengganti untuk rangkaian JP berurutan satu kelas dan mapel, atau mengatur per JP. Rekomendasi mengikuti kurKandidat untuk setiap JP. Pengganti yang kemudian berhalangan perlu dipilih ulang. Catatan tugas per JP tetap tersimpan saat pengganti berubah pada jadwal yang sama.
- Penugasan memakai antrean pengganti dan validasi server yang sudah ada. Tidak mengubah jadwal induk. Hanya data yang sudah masuk aplikasi yang digunakan untuk menilai ketersediaan guru.
- Uji lokal PIKET_PREVIEW=1 python tests/kurikulum.py, python tests/induk.py, python tests/presensi.py, node tests/peran.cjs dan node tests/regression.cjs. Belum ada uji akun produksi.

### Tahap 15 — Pemerataan jam mengajar guru
- Cabang tahap-15-pemerataan dari 07821b2, belum diterapkan ke sekolah. Menu Jadwal Pelajaran → Pemerataan JP bagi Admin, Kurikulum dan Kepala Sekolah. Pratinjau data fiktif di docs/pemerataan-1440.png dan docs/pemerataan-390.png.
- src/pemerataan.js menghitung kekurangan dan kelebihan terpisah per tugas kelas/mapel semester aktif. Batas mingguan memakai pengaturan Susun otomatis. JP bentrok dihitung sekali untuk sebaran waktu, masing-masing penugasan tetap dihitung untuk target. Sela hanya di antara JP pertama dan terakhir setiap hari.
- Saran satu kali pindah/tukar dalam satu kelas mempertimbangkan bentrok, batas harian mapel tujuan, sebaran dan sela kedua guru. Tidak mengoptimalkan seluruh jadwal sekaligus. Tinjau ketersediaan guru dan kebutuhan blok pelajaran secara manual. Tidak ada perubahan otomatis atau perubahan server.
- Uji lokal melalui sh build.sh, node tests/regression.cjs, python tests/kurikulum.py dan RATA_PREVIEW=1 python tests/induk.py. Belum diuji dengan akun produksi.

### Acuan tetap jadwal sekolah • tahap 14
Gunakan PDF 7A SMP Negeri 5 Tangerang untuk semua kelas, termasuk contoh fiktif, pratinjau, impor, ekspor dan cetak. Aturan ini menggantikan pembagian lama. Ubah hanya atas permintaan eksplisit pengguna. Kelas ke samping dan jam ke bawah pada jadwal induk.
- Senin–Kamis masing-masing 9 JP, Jumat 5 JP. Total 41 JP per kelas per minggu, 35 menit per JP. Sabtu dan Minggu libur.
- 07.00–07.40 berturut-turut Senin sampai Jumat adalah Upacara Bendera, Literasi Budaya, Kepramukaan, Budaya Membaca dan Pengajian.
- Semua hari sekolah mulai JP 1–3 pukul 07.40–09.25, istirahat 09.25–09.50.
- Senin–Kamis MBG 09.50–10.20, JP 4–6 pukul 10.20–12.05, Ishoma 12.05–12.40, JP 7–9 pukul 12.40–14.25.
- Jumat MBG 09.50–10.15, JP 4–5 pukul 10.15–11.25.
- Gunakan baris_waktu di src/jadwal.js dan jumlahJP_ serta jpSah_ di Code.gs. Server memvalidasi jadwal, konfirmasi JP dan guru pengganti. Periksa contoh Senin dan Jumat di docs/induk-laptop.png dan docs/induk-jumat.png.
- Tahap 14 selesai diuji lokal di cabang tahap-14-jadwal-induk. Belum diterapkan ke sekolah.


### 8.3. Pembaruan keamanan main 21–23 Desember
Sumber: https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/blob/b3c0f3fadd1c00c9a752cccc735c3cb586d806bb/DEVELOPMENT_PROGRESS.md

### Pengamanan akun dan data · 21 Desember 2026

- Masuk: nama diketik (nama lengkap, tanpa gelar, atau NIP). Action `daftarNama` dihapus. PIN bawaan dan PIN sementara wajib diganti sebelum data terbuka. `setup()` membuat PIN Admin acak.
- PIN salah dihitung per akun. Perangkat yang pernah berhasil masuk punya hitungan sendiri.
- Kepemilikan diperiksa server untuk jurnal, presMapel, kokNilai, anggotaEks, presEks, jurnalLab dan disposisi (`validasiMilik_`).
- Profil pegawai dan mutasi siswa disaring per peran.
- Akun Kepala Sekolah dan BK: PIN tidak dapat dibuat ulang oleh Admin. BK oleh Kepala Sekolah; Kepala Sekolah lewat `resetPinKepsek` di editor Apps Script. Pergantian pejabat: ajukan akun baru lalu disetujui, atau `lepasKepsek`.
- Penyimpanan: tulis tuntas dulu, baru cache dibersihkan dan kunci dilepas. Penolakan satu tabel tidak menahan antrean tabel lain.
- Uji: `tests/keamanan.cjs` (dijalankan juga oleh `tests/peran.cjs`). Seluruh pengujian memakai data fiktif; belum diuji di server sekolah.
- Ingat saya di perangkat ini (23 Des): centang di layar masuk memberi tanda perangkat (`tokenIngat_`), sehingga masuk berikutnya tanpa PIN. Tanda otomatis tidak berlaku saat PIN diganti atau dibuat ulang; tombol Keluar menghapusnya. Tidak berlaku untuk akun pengurus OSIS. Perangkat yang diingat tidak keluar otomatis setelah 30 menit diam.
- Nama pengguna dan PIN standar (23 Des, atas permintaan): nama pengguna = nama lengkap tanpa gelar, huruf kecil, tanpa spasi (`namaPengguna_`); nama lengkap dan NIP tetap diterima. Tombol Admin "Setel ulang semua PIN ke [PIN awal standar—tidak dicantumkan]" (`resetSemuaPin`) untuk semua akun pegawai berperan, termasuk KS dan BK; semuanya wajib membuat PIN sendiri saat pertama masuk.

## 8.4. Perpustakaan dan PWA (jalur baru dari main)
Sumber: commit pada branch perpustakaan-pwa. Belum terbukti dirilis atau terhubung ke data riil.
- [47bbd7a5](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/47bbd7a5e24f82fdcfeac01acc940ed0f643b7ab): manifest.json, sw.js, ikon maskable, src/pasang.js, tombol pemasangan PWA; perubahan kebijakan PIN cabang.
- f6ef7ded: perapihan tombol pasang.
- [6fcacdd0](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/6fcacdd070616247852a310f93f8fac5786104b3): contoh perpustakaan.html mandiri dengan data fiktif.
- [2eee633a](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/2eee633a977ddc9b010fbde4825af1ca6fa94cec): NISN sebagai identitas siswa.
- [bf4e15ce](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/bf4e15ce7718d70394927a1ea4c696265b7194c8): kartu tanpa kelas, dengan masa berlaku.
- [ff325880](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/ff32588075fbd947046955efb293cc6482ef5071): aturan pinjam sementara 7 hari, 2 buku, 1 perpanjangan, guru 14 hari.
- [3598a369](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/commit/3598a369ceceb6c4ac279372722681f0894c3be2): perubahan kembali PIN sementara wajib ganti pada pengembangan. Jangan terapkan otomatis ke sekolah.

## 9. Bukti pengujian dan referensi penerimaan

### Pengujian 23 Desember — jalur T14.C
- Run [51181935522](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/actions/runs/51181935522), commit af921da9, build dan seluruh job sukses. Log menunjukkan 864/864 JP (24 rombel sintetis), tidak bentrok, tidak ada pelanggaran wajib; 107 regresi, 1.003 pemeriksaan hak akses 17 peran, tes piket aktual dan ranking pengganti lulus. Ini bukan uji browser T14.C, bukan bukti ketahanan kuota dan bukan simulasi acuan sekolah 30 rombel.
- Run [51181689950](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/actions/runs/51181689950) juga sukses untuk T14.C.1.
- Main terbaru: [51209968177](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/actions/runs/51209968177) validate dan deploy sukses. Jangan menyimpulkan fitur semua branch ikut terdeploy.

### Skenario penerimaan sekolah T11
Sumber: [protokol](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/blob/b3c0f3fadd1c00c9a752cccc735c3cb586d806bb/docs/verifikasi-sekolah.md) dan [progres](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/blob/b3c0f3fadd1c00c9a752cccc735c3cb586d806bb/docs/T11-progres.md).

## LIMATA — verifikasi penerimaan sekolah (tahap 11)

Dasar rilis kode: d2fb6a7e3acb661e1e3177193f0e4066df35803e. CI dan deployment Apps Script pada 15 Desember 2026 sukses (run 49433858665); Pages juga sukses. Ini bukan bukti pemakaian oleh sekolah. Hasil simulasi yang tercatat: 107 regresi dan 1.003 pemeriksaan akses. Rujuk DEVELOPMENT_PROGRESS.md.

### Pemeriksaan teknis tanpa data
Buka Actions → Pemeriksaan rilis LIMATA (read-only) → Run workflow di main. Pemeriksaan membandingkan HTML dan aset sekolah dengan commit dan menguji kontrak penolakan GET anonim oleh backend. Tidak login, tidak mengubah data, tidak melakukan deploy. Jika gagal, periksa keterlambatan Pages, koneksi, dan versi deployment. Jangan langsung menjalankan ulang workflow deployment. Kesamaan HTML tidak membuktikan versi Code.gs.

### Uji penerimaan (belum dilakukan)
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

### Tindak lanjut
- Prioritas P0: akses rahasia bocor, data salah, hilang, ganda atau penimpaan. Hentikan penggunaan fitur terkait, batasi akses dan eskalasi kepada pengelola berwenang. Jangan hapus atau mengubah data untuk menutupi masalah.
- P1: alur utama gagal atau cetakan tidak bisa dipakai. P2: tampilan atau kemudahan penggunaan.
- Catat ID skenario, tanggal, peran, jenis perangkat, hasil aktual, status Lulus/Gagal/Terhalang, dan kode galat yang sudah disamarkan. Simpan bukti hanya di penyimpanan internal dengan izin terbatas. Jangan menyertakan informasi pribadi di repo.
- Pengujian hak akses, dokumen resmi, izin Drive, kuota dan perangkat fisik belum dinyatakan lulus sebelum ada bukti. Perbaiki masalah pada cabang terpisah, jalankan regresi, lalu gunakan prosedur rilis yang disetujui. Tidak perlu memasang ulang rilis yang telah sukses hanya untuk pemeriksaan ini.

### Rincian bukti tahap 33–36
## LIMATA · Hasil tahap 33–36

**Status** — Pengembangan dan pengujian lokal selesai. Belum dirilis ke sekolah. Semua skenario yang menulis data menggunakan identitas fiktif di emulator. Persetujuan di simulasi tidak berlaku bagi pegawai sekolah.

| Tahap | Yang diuji | Hasil |
|---|---|---|
| 33 · Akun | 67 pegawai simulasi, 2 akun lama dan 60 penerbitan baru | 62 akun, 5 pegawai tanpa akun. Nama atau NIP ganda dilewati saat penerbitan massal. Sembilan pengajuan sensitif diuji melalui akun Kepala Sekolah. |
| 34 · Beranda | 17 peran utama ditambah piket dan pengurus OSIS | 19 profil masuk dan membuka menu tujuan. Beranda menampilkan pintasan sesuai tugas. Wali kelas memiliki tab binaan, pengurus OSIS langsung ke catatan. |
| 35 · Sinkronisasi | Piket, guru, wali kelas dan kurikulum | Catatan sakit mengubah 32 menjadi 31 hadir. Konfirmasi JP terlihat di dasbor. Antrean luring terkirim saat jaringan kembali. Perubahan bersamaan memunculkan pilihan penyelesaian. |
| 36 · Akses | 1.003 pemeriksaan hak akses, 107 pemeriksaan regresi serta uji khusus TU | Lulus. Petugas tanpa penugasan tidak otomatis menerima enam bidang. Akses gaji mengikuti perubahan petugas kepegawaian pada pembacaan berikutnya. |

### Catatan pengoperasian

- Di Pegawai & Akun, gunakan **Aktivasi pegawai berperan** untuk akun yang sudah punya peran dan belum punya PIN. Pilih satu orang untuk uji pertama. **Buat akun dari penugasan** tetap digunakan untuk calon guru dan wali kelas yang belum memiliki peran.
- Administrator memeriksa identitas penerima sebelum menyerahkan kartu secara pribadi. Kode aktivasi 12 karakter pada kartu wajib diisi bersama PIN pribadi baru. Lima kesalahan kode memblokir aktivasi 15 menit. Kehilangan kartu memerlukan reset oleh petugas berwenang. Jangan membagikan kartu kolektif. Kepemilikan kartu menjadi bukti aktivasi, sehingga penyerahan tetap perlu diawasi.
- Operator BOS/BOP memperoleh pintasan bidang. Penugasan ini tidak memberi hak Bendahara. Pekerjaan transaksi dan pelaporan dana lengkap belum dibuktikan oleh uji pintasan.
- Jika presensi berbeda, periksa tanggal, siswa dan kedua catatan. Pilih data server atau kirim catatan lokal setelah dikonfirmasi. Pemeriksaan ini berlaku untuk presensi harian pada klien baru. Hindari mencampurkan versi lama dan baru.
- Perubahan peran perlu dimuat ulang. Uji juga dengan keluar lalu masuk kembali. Saat alih tugas, pastikan akun lama tidak lagi melihat data khusus.

### Keputusan sebelum rilis

1. Konfirmasi daftar pemilik akun, termasuk guru yang tidak tercantum di pembagian JP. Pertahankan pegawai tanpa tugas aplikasi di data induk tanpa kartu.
2. Jalankan uji pada salinan Apps Script dan spreadsheet terpisah menggunakan versi antarmuka dan server yang sama. Uji aktivasi satu akun, login ulang, akses ditolak dan reset.
3. Lakukan [uji penerimaan T11](penerimaan30.md) di laptop, HP dan printer fisik. Periksa koneksi terputus, perubahan bersamaan, dokumen BK, surat, rapor dan hasil cetak F4. Simulasi Chromium tidak membuktikan hasil perangkat fisik.
4. Pastikan cadangan serta pemulihan berhasil. Tinjau tampilan tahap 37, siapkan pemulihan tahap 38 dan perbarui manual tahap 39. Putuskan rilis tahap 40 setelah bukti lapangan tersedia.
5. Saat penerapan disetujui, Kepala Sekolah memutus pengajuan BK dan Bendahara melalui Persetujuan Peran. Aktivasi pegawai secara bertahap. Jangan menerbitkan seluruh kartu sebelum uji satu akun berhasil.

### Bukti dan batas pengujian

Uji lokal menggunakan Node, Chromium, Playwright dan data fiktif. Sebanyak 18 skrip browser dalam tests selesai lulus setelah pemeriksaan identitas disesuaikan dengan menu akun kanan atas. Uji tambahan T11 memeriksa 13 pilihan profil, empat pembagian TU, kartu, persetujuan, konflik dan pemulihan koneksi. Jadwal simulasi mencakup 30 rombel dan 1.230 JP, Senin–Kamis 9 JP dan Jumat 5 JP. Uji 30 guru berjalan berurutan di emulator. Kapasitas Google saat login bersamaan belum diukur.

Untuk mengulang, gunakan checkout dengan riwayat commit 877e460 dan dependensi uji terpasang. Jalankan `sh tests/rilis30.sh --cepat` untuk rangkaian Node, `sh tests/rilis30.sh` untuk rangkaian lengkap, atau `TU36=1 python3 t11/cek.py` untuk simulasi lintas profil. Periksa sidik versi dengan `sha256sum -c t11/sha256.txt`. Paket arsip Google 32.1 tetap diverifikasi terhadap versi asalnya dan tidak dijalankan di Google dalam pengujian ini.

[Petunjuk simulasi privat](../t11/README.md)

### Rincian bukti tahap 37–40
## LIMATA • Pemeriksaan tahap 37–40

**Keputusan sementara tahap 40 — tunda peluncuran.** Versi uji berasal dari d7f33a1. Server sekolah dan data produksi tidak diubah. Hasil simulasi hanya berlaku untuk data fiktif.

### 37 · Penggunaan di HP, tablet dan laptop

Pada layar 320 piksel, kolom jadwal dan laporan kas melewati batas halaman sebanyak 6 piksel. Lebar minimum kolom kini mengikuti ruang yang tersedia. Menu akun dapat digulir pada layar pendek. Tombol masuk, pilihan peran dan Keluar mendapat area sentuh lebih besar. Jam, kegiatan, jumlah JP dan templat cetak tetap.

Chromium memeriksa satu halaman tugas per profil pada ukuran 320 × 640, 390 × 844, 768 × 1024, 844 × 390, 1024 × 768 dan 1366 × 768. Seluruh 114 kombinasi lulus pemeriksaan lebar halaman, batas panel dan keterjangkauan tombol Keluar. Tabel lebar tetap bisa memiliki gulir sendiri.

### 38 · Cadangan dan pemulihan

[Paket khusus pengelola](../cadangan38/README.md) mencadangkan spreadsheet uji ke Drive pribadi, memeriksa isi dan memulihkan ke salinan baru. Pengujian lokal mencakup baris ke-501, cadangan berubah, akses bersama, kegagalan salin, sumber tak tersedia dan penghentian pemicu. Pemicu harian belum dipasang di Google. Lampiran eksternal harus dicadangkan terpisah.

### 39 · Panduan dengan tangkapan layar

[Unduh buku F4](panduan39/LIMATA.pdf) atau [paket per peran](panduan39/Per-peran.zip). Pilih peran di daftar isi. Buku memuat 19 profil termasuk pengurus siswa, panduan masuk, aktivasi, contoh tugas dan lembar cepat. Contoh TU membahas persuratan. Akses bidang lain mengikuti penugasan. Hindari membagikan kartu aktivasi bersama buku.

### 40 · Pemeriksaan sebelum peluncuran

| Bukti | Hasil |
|---|---|
| Regresi dan akses | 107 pemeriksaan regresi dan 1.003 pemeriksaan hak akses untuk 17 peran lulus di emulator |
| Akun simulasi | 62 dari 67 pegawai simulasi memiliki akun. Lima dikecualikan. Keputusan simulasi tidak berlaku untuk pegawai asli |
| Presensi | Konfirmasi JP, koreksi, pemuatan ulang dan gangguan jaringan diuji tanpa data sekolah |
| Uji browser | 18 skrip lulus. Simulasi tambahan T11 lulus untuk empat bidang TU, peran pimpinan, Kesiswaan, BK, Sarpras, sinkronisasi dan konfirmasi guru. Uji rapor menghasilkan PDF 64 halaman |
| Perangkat dan Google | 12 skenario T11 masih perlu bukti lapangan. Pengujian Google tahap 32 hanya berlaku pada versinya |
| Cadangan | Uji Google dengan salinan, cek hasil pemulihan dan eksekusi otomatis hari berikutnya masih diperlukan |

#### Urutan pemeriksaan di sekolah

1. Pengelola menyiapkan salinan fiktif dan versi antarmuka serta server yang sesuai. Jalankan [uji pemulihan](../cadangan38/README.md). Hindari memakai proyek server sekolah. Jangan menerapkan paket lama Uji32 sebagai aplikasi web.
2. Mulai dari T11.01–04 dengan laptop dan HP. Di kelas uji 7A, tandai satu siswa sakit lewat piket, muat ulang akun guru, periksa 31 hadir dan satu sakit, lalu konfirmasi JP 3–4. Pastikan presensi harian tetap. Uji konflik dan batas wali kelas.
3. Ikuti [12 skenario penerimaan](penerimaan30.md) untuk BK, Sarpras, Kesiswaan, Humas, TU, rapor dan pengukuran layanan Google. Gunakan [jadwal contoh](uji-f4-kelas.pdf) dan [laporan contoh](uji-f4-lap.pdf) untuk cetak F4 215 × 330 mm, skala 100%. Garis kontrol laporan harus 100 mm.
4. Catat hasil nyata di lembar Lapangan. Jika data berubah tanpa izin, akses rahasia terbuka, ada konflik yang hilang atau pemulihan gagal, hentikan uji dan perbaiki di salinan. Putuskan penerapan bersama sekolah setelah meninjau bukti dan rencana kembali ke versi sebelumnya.

#### Verifikasi teknis

Gunakan checkout dengan riwayat Git lengkap. Jalankan `sh tests/rilis40.sh` untuk uji lokal lengkap atau tambahkan `--cepat` untuk pemeriksaan tanpa browser. Pembuatan ulang panduan menggunakan `sh tools/panduan39.sh`. Versi uji memakai Chromium, Playwright, Node, pustaka XLSX untuk uji impor, Python, ReportLab, Open Sans dan PyMuPDF. Arsip tahap 32 dipertahankan. Jangan mencampur sidik versi.


## 10. Indeks rujukan primer (commit dipatok)
- [README](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/blob/b3c0f3fadd1c00c9a752cccc735c3cb586d806bb/README.md)
- [MAIN DEVELOPMENT_PROGRESS](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/blob/b3c0f3fadd1c00c9a752cccc735c3cb586d806bb/DEVELOPMENT_PROGRESS.md)
- [PETA-KELAYAKAN](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/blob/b3c0f3fadd1c00c9a752cccc735c3cb586d806bb/docs/PETA-KELAYAKAN.md)
- [BAHAN-UPGRADE](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/blob/b3c0f3fadd1c00c9a752cccc735c3cb586d806bb/docs/BAHAN-UPGRADE.md)
- [OTOMATISASI](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/blob/b3c0f3fadd1c00c9a752cccc735c3cb586d806bb/docs/OTOMATISASI.md)
- [T14.C DEVELOPMENT_PROGRESS](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/blob/af921da9cecc96c3a2c2726367ba16f6e68bdc1e/DEVELOPMENT_PROGRESS.md)
- [T14.C SERAH-TERIMA-CODEX](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/blob/af921da9cecc96c3a2c2726367ba16f6e68bdc1e/docs/SERAH-TERIMA-CODEX.md)
- [Tahap 41 DEVELOPMENT_PROGRESS](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/blob/50145e3e4ecb540831fb0294af4e8d151be19f79/DEVELOPMENT_PROGRESS.md)
- [Penerimaan tahap 30](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/blob/ef6ac0f05eeec3b03893264b565dbc6e27ae3627/docs/penerimaan30.md)
- [Akun 31](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/blob/50145e3e4ecb540831fb0294af4e8d151be19f79/docs/akun31.md)
- [Rilis 32](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/blob/50145e3e4ecb540831fb0294af4e8d151be19f79/docs/rilis32.md)
- [Hasil 33–36](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/blob/50145e3e4ecb540831fb0294af4e8d151be19f79/docs/hasil33-36.md)
- [Hasil 37–40](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/blob/50145e3e4ecb540831fb0294af4e8d151be19f79/docs/hasil37-40.md)
- [Paket Uji 41](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/blob/50145e3e4ecb540831fb0294af4e8d151be19f79/uji41/README.md)
- [Panduan F4 41 halaman](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/blob/50145e3e4ecb540831fb0294af4e8d151be19f79/docs/panduan39/LIMATA.pdf)
- [Panduan 19 peran](https://github.com/sistemintegrasismpn5tgr-ctrl/LIMATA/blob/50145e3e4ecb540831fb0294af4e8d151be19f79/docs/panduan39/Per-peran.zip)

## 11. Prompt serah terima untuk Codex atau editor lain

Baca dokumen master ini, README, DEVELOPMENT_PROGRESS dan handoff pada cabang terkait. Periksa HEAD semua branch, bedakan produk aktif dan kandidat, identifikasi konflik 24 vs 30 rombel, pola jam, versi jadwal dan akses keamanan. Jangan mengulang fitur yang sudah teruji. Lanjutkan pekerjaan nyata pada branch terpisah sesuai urutan prioritas bagian 7. Jalankan pengujian di lingkungan fiktif/isolasi, laporkan apa yang lulus/gagal dan tautkan commit serta run, serta update dokumentasi. Jangan ubah main/produksi, data sekolah, izin Drive, akun/PIN, atau desain yang disetujui tanpa persetujuan yang sesuai. Jika informasi belum dapat diverifikasi, catat secara eksplisit. Jangan klaim siap launching hanya berdasarkan CI.
