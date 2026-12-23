# Rancangan Firebase LIMATA dan perkiraan biaya

23 Desember 2026 · untuk diputuskan Bu Devy (Product Owner) · dasar: `main` b3c0f3f

Status: **dokumen saja**. Belum ada kode migrasi, project Firebase, merge, deployment, atau perubahan pada server dan data sekolah. Temuan audit tidak diulang; lihat `docs/audit-menyeluruh.md` (cabang `audit-menyeluruh`) dan `docs/audit-perpustakaan.md` (cabang `perpustakaan-pwa`).

## 1. Ringkasan

- **Saran:** pindah bertahap, dimulai dari Perpustakaan. Lanjut ke modul lain hanya bila percontohan lulus.
- **Biaya layanan:** sekitar Rp10 ribu per bulan pada pemakaian normal dan Rp30 ribu pada masa sibuk. Anggaran aman yang disarankan: **Rp100 ribu per bulan**. Tenaga pengembangan tidak termasuk.
- **Syarat:** paket Blaze (bayar sesuai pakai), jadi sekolah perlu metode pembayaran atas nama sekolah.
- **Risiko biaya terbesar adalah cara membaca data, bukan jumlah pengguna.** Bila pola sekarang (memuat tabel utuh) disalin begitu saja, biayanya bisa mendekati Rp2 juta per bulan.
- **Pekerjaan terbesar:** menulis ulang server. Tampilan dan format cetak F4 di `src/` dipertahankan.
- **Belum boleh dimulai** sebelum `tahap-41-uji` dan `t14c-piket-aktual` disatukan dengan pengaman login `main`.

| Pilihan | Kelebihan | Kekurangan |
|---|---|---|
| A. Tetap di Google Sheets | Tanpa tulis ulang, tanpa kartu pembayaran | Seluruh penulisan mengantre di satu kunci dan membaca ulang tabel; makin berat saat data dan siswa bertambah |
| **B. Firebase bertahap (disarankan)** | Transaksi per data, siap untuk siswa, bisa dihentikan per modul | Dua sistem berjalan bersama selama peralihan |
| C. Firebase sekaligus | Masa peralihan pendek | Risiko tertinggi, sulit kembali |

## 2. Arsitektur

```
Peramban / PWA (tampilan dan cetak dari src/)
   ├─ masuk ───────► Cloud Functions ─► Firebase Authentication
   ├─ baca ────────► Firestore, disaring Security Rules
   └─ tulis ───────► Cloud Functions: periksa hak + aturan ─► Firestore
Berkas ────────────► Cloud Storage (baru dipakai saat Document Center pindah)
```

| Bagian | Rancangan |
|---|---|
| Kepemilikan | Project LIMATA tersendiri milik akun Google sekolah, minimal dua pemilik, verifikasi dua langkah. Tidak berbagi project, akun, atau data dengan Limatest |
| Lingkungan | Emulator lokal → project uji (data fiktif) → project produksi. Uji dan produksi terpisah |
| Lokasi data | Firestore dan Functions di Jakarta (`asia-southeast2`). Lokasi Firestore **tidak bisa diubah** setelah dibuat |
| Penulisan | Semua lewat Functions; peramban tidak bisa menulis langsung. Nama tindakan `handle_` dan aturan `validasi…_` dipertahankan, tetapi pembacaannya diubah dari tabel utuh menjadi per dokumen |
| Tabrakan data | Setiap simpan membawa `versi`; versi usang ditolak. Ini juga menutup masalah buku nilai yang saling menimpa |
| Sinyal putus | Antrean simpan di `src/core.js` tetap dipakai. Pinjam dan kembali buku wajib daring karena stok harus pasti |
| Tampilan | Firebase Hosting. Portal siswa dibuat sebagai halaman kecil tersendiri (alasan di bagian 5) |
| Cadangan | Harian otomatis, disimpan 7 hari, ditambah ekspor Excel bulanan yang dipegang sekolah |

**Login.** Functions memeriksa nama/NIP dan PIN, lalu menerbitkan sesi Firebase dengan `uid` = `users.id`, sehingga kepemilikan catatan lama tetap cocok. Pengaman `main` yang wajib ikut dan diuji ulang:

- akun terkunci 15 menit setelah 5 kali salah, dengan penghitung terpisah untuk perangkat yang dikenal;
- PIN sementara wajib diganti sebelum data terbuka;
- tanda "ingat saya" batal ketika PIN berubah;
- daftar nama tidak terbuka tanpa login;
- pemeriksaan kepemilikan catatan (`validasiMilik_`, `hakSlot_`).

Authentication diproses di Amerika Serikat, jadi di sana cukup disimpan `uid`, tanpa nama, NIP, NISN, atau tanggal lahir.

## 3. Skema data

`main` memuat 82 tabel di `TABLES` ditambah `users`. `tahap-41-uji` menambah `versiJadwal` dan `pulang`. Jadi 85 tabel dipetakan.

**Aturan umum**

1. Nama kolom dipertahankan. `inputOleh/inputPada/ubahOleh/ubahPada` diisi server dengan `uid` dan waktu server; `hapus` menjadi benar/salah; kolom jumlah dan `versi` menjadi angka.
2. Kolom JSON (`data`, `riwayat`, `langkah`) menjadi objek. Riwayat panjang dipisah agar dokumen tidak melewati batas 1 MiB.
3. **ID tidak boleh memuat `/`.** ID sekarang memuat tahun pelajaran `2026/2027`; diubah menjadi `2026-2027`, dengan ID lama disimpan di `idLama`.
4. Rules tidak bisa menyembunyikan sebagian kolom. Karena itu data umum dan data pribadi disimpan di dokumen berbeda.
5. Data yang selalu dibaca bersama dijadikan satu dokumen (per kelas per hari, per kelas per mapel).

### Pemetaan

| Kelompok | Tabel sekarang | Koleksi Firestore |
|---|---|---|
| Akun | `users`, `akunOsis`, `pengajuan` | `pegawai` (umum), `akses/{uid}` (peran, subbidang, aktif), `kredensial/{uid}` (hash PIN dan penghitung salah; hanya server), `pengajuan` |
| Profil pegawai | `profil`, `tu` | `pegawai` (umum + urutan usia), `pegawaiPribadi` (HP, NUPTK, tempat dan tanggal lahir), `tu` |
| Siswa | `siswa`, `rpel`, `mutasi`, `siswaAdm` | `siswa` (nama, JK, kelas, status), `siswaNomor` (NIS, NISN), `siswaPribadi` (biodata, `rpel`, dan `waliId` untuk hak wali), `mutasi`, `siswaAdm` |
| Kelas | `rombel`, `anggota` | `rombel`, `anggota`, `rosterKelas/{rombelId}` (salinan ringkas 30 kelas, dibuat server) |
| Acuan | `mapel`, `jenisTambahan`, `kalender`, `config`, `template` | Koleksi bernama sama; `config` dipecah menjadi umum dan khusus pengelola |
| Penugasan dan jadwal | `tugas`, `tambahan`, `tt`, `jadwal`, `skenario`, `versiJadwal`*, `perangkat`, `pk`, `supervisi` | Koleksi bernama sama; `jadwal/{tp_sem_versi_rombelId}` satu dokumen per kelas |
| Harian | `presensi`, `absenGuru`, `pengganti`, `pulang`* | `presensiHarian/{tanggal_rombelId}`; `absenGuru`, `pengganti`, `pulang` |
| Pembelajaran | `jurnal`, `presMapel`, `konfirmasiJP`, `jurnalLab` | `jp/{tanggal_rombelId_jam}` menyatukan `jurnal`, `presMapel`, `konfirmasiJP` tetapi asal catatannya tetap dibedakan; `jurnalLab` |
| Nilai dan ujian | `nilai`, `raporSemester`, `kokTema`, `kokNilai`, `ujian` | `nilai/{tp_sem_rombelId_mapelId}`; `raporSemester/{tp_sem_siswaId}`; `kokTema`; `kokNilai`; `ujian` |
| Kesiswaan | `tatib`, `prestasi`, `ksAgenda`, `ksMpls`, `ksBina`, `ekskul`, `anggotaEks`, `presEks`, `proker` | Koleksi bernama sama |
| **Perpustakaan** | `aset`, `pinjam`, `kunjungan` (unit Perpustakaan) | Lihat rincian di bawah |
| Sarpras dan lab | `aset`, `pinjam` (unit lain), `kerusakan`, `rawatAset`, `ruangAset`, `spKebutuhan`, `spRealisasi`, `spDistribusi`, `spKib`, `spLabel`, `spOpname` | Koleksi bernama sama dengan `unit` |
| Rapat dan alur | `rapat`, `hadirRapat`, `lapWali`, `lwTindak`, `alur`, `disposisi` | Koleksi bernama sama; `alur` menyimpan daftar pihak yang boleh membaca |
| Surat dan Humas | `suratTU`, `suratHumas`, `suratMeta`, `publikasiHumas`, `layananHumas`, `sopHumas`, `adminHumas` | Koleksi bernama sama; `penghitungSurat` menjaga nomor tidak ganda |
| Dokumen | `dokumen` | `dokumen` (keterangan) + `dokumenBerkas` (lokasi berkas; hanya server) + Cloud Storage |
| Kepegawaian TU | `pegRiwayat`, `hadirPeg`, `dapodikCek` | Koleksi bernama sama |
| **Paling akhir** | `bk`, `bkKasus`, `bkTahap`, `bkBukti`, `bkTerusan`, `bkProgram`; `gaji`; `kas` | Koleksi bernama sama. `bkTerusan` dipisah menjadi bagian rahasia dan bagian yang diteruskan |
| Jejak | `log` | `log`, hanya bisa ditambah server; diekspor lalu dibersihkan berkala |

\* hanya ada di `tahap-41-uji`.

### Percontohan Perpustakaan

| Koleksi | Isi pokok | Yang dijamin server |
|---|---|---|
| `buku/{asetId}` | kode, nama, kategori, lokasi, jumlah, tersedia | Jumlah tersedia tidak pernah minus |
| `eksemplar/{nomor}` | bukuId, kondisi, status | Satu stiker untuk satu buku fisik |
| `pinjam/{id}` | nomor, bukuId, peminjamId, tglPinjam, tglKembali, tglDikembalikan, status, perpanjangan | Satu eksemplar tidak bisa dipinjam dua orang |
| `peminjam/{id}` | jumlah aktif, tenggat terdekat | Batas pinjam dan larangan bila terlambat |
| `kunjungan/{tanggal_siswaId}` | kelas, keperluan | Kunjungan ganda di hari yang sama tertolak |
| `aturan/perpustakaan` | 7/14 hari, 2 buku, 1 perpanjangan | Bisa diubah tanpa mengubah kode |

Contoh fiktif: `eksemplar/P00001 → {bukuId:"b01", kondisi:"Baik", status:"Dipinjam"}`; `peminjam/s-001 → {aktif:1, tenggat:"2027-01-20"}`.

Kartu NISN dicari lewat Functions yang hanya mengembalikan nama dan kelas, sehingga petugas tidak perlu diberi daftar NISN.

## 4. Hak akses

Semua penulisan langsung dari peramban ditolak. Tabel ini mengatur **siapa boleh membaca**; hak menulis tetap mengikuti `TULIS` dan `validasi…_` di `Code.gs`.

| Data | Boleh membaca |
|---|---|
| Acuan, jadwal, kelas, pegawai umum | Semua pegawai aktif |
| `siswa` umum | Semua pegawai; pengurus OSIS sebatas yang diperlukan untuk mencatat |
| `siswaNomor` | Guru dan pengelola data siswa |
| `siswaPribadi`, `mutasi` | Admin, TU, Kesiswaan, Kurikulum, Kepala Sekolah; wali hanya kelasnya |
| `pegawaiPribadi` | Admin, TU, Kurikulum, Kepala Sekolah, dan pemiliknya |
| `nilai` | Guru sesuai tugas, wali kelasnya, Kurikulum, Admin, Kepala Sekolah |
| `pinjam`, `kunjungan` | Petugas Perpustakaan dan Admin; pimpinan melihat rekap; siswa hanya miliknya *(usulan: di `main` semua pegawai bisa membaca)* |
| `kas` | Humas, Petugas Kas, Pemeriksa Kas, Kepala Sekolah. **Admin tidak otomatis** |
| `gaji` | Kepala Sekolah, Bendahara, TU kepegawaian; pegawai hanya miliknya yang sudah final. **Admin tidak otomatis** |
| Isi BK | Konselor pemilik saja. Admin dan Kepala Sekolah hanya angka rekap |
| `kredensial`, `dokumenBerkas` | Tidak seorang pun lewat aplikasi |
| Siswa (akun baru) | Pinjaman sendiri dan katalog. Tidak ada akses lain |

- Peran disimpan di `akses/{uid}` dan di tanda sesi. Tanda sesi baru berubah saat diperbarui, jadi pencabutan bisa terlambat. Untuk BK, kas, gaji, dan biodata, Rules memeriksa `akses` langsung.
- **Batas yang perlu diketahui:** pemilik project dapat melihat isi database lewat konsol Google, termasuk BK dan gaji, seperti pemilik Google Sheet sekarang. Akses konsol harus dibatasi. Enkripsi isi BK diputuskan sebelum modul itu pindah.

## 5. Biaya

**Dasar hitung:** 67 pegawai, 1.023 siswa, 30 rombel, 22 hari sekolah, hari tersibuk 9 JP × 30 = 270 JP. Kurs dibulatkan Rp18.500; angka akhir sudah ditambah PPN 11%. Frekuensi pemakaian adalah **asumsi**, karena LIMATA belum dipakai harian.

| Kegiatan per hari | Asumsi | Baca | Tulis |
|---|---|---:|---:|
| Membuka aplikasi | 67 orang × 3 kali × 70 dokumen | 14.070 | – |
| Jurnal dan presensi per JP | 270 JP × 16 baca, 4 tulis | 4.320 | 1.080 |
| Presensi harian dan piket | 30 kelas × 10 baca, 3 tulis | 300 | 90 |
| Buku nilai | 67 orang × 20 baca, 10 tulis | 1.340 | 670 |
| Perpustakaan | 100 transaksi, 150 kunjungan | 1.250 | 800 |
| Portal siswa | separuh siswa × 6 baca | 3.066 | – |
| Dasbor pimpinan | 10 orang × 5 kali × 150 | 7.500 | – |
| Modul lain | 67 orang × 50 baca, 5 tulis | 3.350 | 335 |
| **Jumlah** | | **35.196** | **2.975** |
| Kuota gratis per hari | | 50.000 | 20.000 |

| Skenario | Baca/hari | Tulis/hari | Perkiraan per bulan |
|---|---:|---:|---:|
| Percontohan Perpustakaan | ± 4.600 | 800 | di bawah Rp1.000 |
| Semua modul, normal | ± 35.200 | ± 3.000 | ± Rp10.000 |
| Masa sibuk (3×) | ± 105.600 | ± 8.900 | ± Rp30.000 |
| Meleset 10× | ± 352.000 | ± 29.800 | ± Rp230.000 |
| **Pola lama disalin apa adanya** | ± 6,7 juta | ± 3.000 | **± Rp2 juta** |

Baris terakhir mengandaikan 201 kali buka per hari yang masing-masing memuat ± 33.500 baris: data inti, jadwal 1.230 JP, dan catatan presensi serta konfirmasi satu semester.

**Tarif yang dipakai**

| Layanan | Gratis | Kelebihan |
|---|---|---|
| Firestore | 50.000 baca, 20.000 tulis per hari; 1 GiB; 10 GiB keluar per bulan | Tarif dasar US$0,03 baca dan US$0,09 tulis per 100.000. **Hitungan ini memakai dua kalinya**, karena tarif khusus Jakarta belum berhasil dipastikan |
| Functions | 2 juta panggilan per bulan | US$0,40 per juta. Perkiraan LIMATA jauh di bawah kuota |
| Authentication | 50.000 pengguna aktif per bulan | Tidak terlampaui. Tanpa SMS |
| Hosting | 10 GB; 360 MB kirim per hari | US$0,15 per GB |
| Storage | Kuota gratis hanya untuk lokasi AS | Di Jakarta dihitung berbayar sejak awal; diasumsikan US$0,03 per GB per bulan, 5–10 GB |

**Hosting.** `index.html` sekarang 1,1 MB (326 KB terkompresi). Bila 67 pegawai dan 1.023 siswa mengunduhnya pada hari yang sama, totalnya ± 355 MB, hampir menghabiskan kuota harian. Maka portal siswa dipisah dan aset disimpan di perangkat.

**Pengendali biaya**

1. Peringatan anggaran pada Rp50.000 dan Rp100.000. Peringatan **tidak menghentikan** tagihan.
2. Batas belanja dipasang pada Functions. Batas ini tidak tersedia untuk Firestore, sehingga pemakaian baca dipantau mingguan.
3. Setiap daftar wajib berbatas dan bersaring periode. Memuat tabel utuh dilarang.
4. Jumlah baca per layar diukur di emulator dan menjadi syarat lulus tes.

## 6. Rencana migrasi

Satu kelompok data hanya punya **satu tempat menulis**. Selama peralihan, data siswa, kelas, dan pegawai tetap diubah di sistem lama lalu disalin satu arah ke Firebase.

| Tahap | Pekerjaan | Lanjut bila |
|---|---|---|
| 0. Prasyarat | Satukan `tahap-41-uji`, lalu `t14c-piket-aktual`, ke cabang integrasi dari `main`; pengaman login `main` dipertahankan; model 30 rombel, 1.230 JP | Semua tes kedua jalur dan `keamanan.cjs` lulus; cadangan Sheet terbukti bisa dibuka |
| 1. Fondasi | Project uji, login, `akses`, Rules, penyalinan siswa/kelas/pegawai, tes di emulator | Tes penolakan akses setara `peran.cjs` lulus; data fiktif 67/1.023/30 |
| 2. **Perpustakaan** | Koleksi, stiker, pinjam, kembali, perpanjang, kunjungan, rekap, cetak | Uji dua perangkat, alat pindai, komputer perpustakaan, cetak F4/A4; biaya nyata sesuai; persetujuan Bu Devy |
| 3. Sarpras dan lab; Kesiswaan, OSIS, ekskul | Termasuk usulan, perawatan, dan label | Rekap lama dan baru sama |
| 4. Kurikulum | Jadwal, piket, presensi, jurnal, lalu nilai dan rapor. Dipindah saat pergantian semester | 1.230 JP tanpa bentrok; hasil cetak sama |
| 5. TU, Humas, rapat, dokumen | Data induk pindah; berkas Drive ke Storage | Penyalinan satu arah dimatikan |
| 6. **BK, kas, gaji** | Satu per satu, tiap modul dengan izin tersendiri | Uji penolakan akses lulus; keputusan enkripsi BK dijalankan |

**Tiap modul:** cadangkan → salin ke project uji → cocokkan jumlah baris dan rekap → bandingkan hasil cetak → tutup penulisan lama → pindah → pantau dua minggu.
**Bila gagal:** ekspor data baru ke Sheet, buka kembali modul lama. Sheet lama disimpan hanya-baca minimal satu tahun pelajaran.

**Khusus percontohan**

- Pada salinan Sheet 23 Desember, `aset`, `pinjam`, dan `kunjungan` masih kosong. Bila tetap begitu, tidak ada data perpustakaan yang perlu dipindahkan.
- `kepsek.js` dan `notif.js` ikut membaca `pinjam`. Keduanya perlu mengambil rekap perpustakaan dari Firebase agar dasbor tidak kosong.

## 7. Keputusan Bu Devy

| No. | Keputusan | Saran |
|---|---|---|
| 1 | A, B, atau C pada bagian 1 | B, lalu dinilai ulang setelah Perpustakaan |
| 2 | Akun sekolah pemilik project dan dua penanggung jawab | Akun lembaga, bukan akun pribadi |
| 3 | Metode pembayaran dan anggaran | Atas nama sekolah, Rp100.000 per bulan |
| 4 | Cara login pegawai: kartu aktivasi, PIN, atau nama + tanggal lahir | Kartu aktivasi lalu PIN pribadi. Tanggal lahir mudah diketahui orang lain dan tidak bisa diganti |
| 5 | Akses siswa ke portal perpustakaan | Setelah layanan petugas stabil |
| 6 | Siapa yang membaca data pinjaman dan kunjungan | Sesuai bagian 4 |
| 7 | Aturan pinjam sementara dan format nomor buku | 7/14 hari, 2 buku, 1 perpanjangan; P00001 |
| 8 | Izin memulai tahap 0 | Ya, di cabang integrasi, tanpa merge ke `main` |

## 8. Batas bukti

- Skema disusun dari kode `main` dan perbandingan tabel di `tahap-41-uji` dan `t14c-piket-aktual`; isi Sheet sekolah tidak dibuka.
- Biaya adalah perkiraan. Tarif Jakarta perlu dicocokkan di Google Cloud Pricing Calculator sebelum paket Blaze diaktifkan.
- Belum ada pengujian kinerja, Rules, atau pemindahan data.

**Sumber (dibaca 23 Desember 2026; salinan halaman harga Firestore bertanggal 27 Oktober 2026):** [Harga Firebase](https://firebase.google.com/pricing) · [Harga Firestore](https://cloud.google.com/firestore/pricing) · [Lokasi Firestore](https://firebase.google.com/docs/firestore/locations) · [Lokasi Functions](https://firebase.google.com/docs/functions/locations) · [Tanda peran](https://firebase.google.com/docs/auth/admin/custom-claims) · [Privasi Firebase](https://firebase.google.com/support/privacy) · [Mencegah tagihan tak terduga](https://firebase.google.com/docs/projects/billing/avoid-surprise-bills) · [Kurs BI](https://www.bi.go.id/id/fungsi-utama/moneter/informasi-kurs/default.aspx)
