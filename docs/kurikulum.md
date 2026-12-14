# Kurikulum LIMATA · Tahap 4–8

## 4. Jadwal dan guru pengganti

Di **Jadwal Pelajaran → Susun otomatis**, atur batas peringatan JP guru per minggu. Nilai awal mengikuti MAX_JTM (40 JP). Batas ini hanya dipakai dalam pemeriksaan jadwal. Buka **Bentrok & kekurangan** untuk melihat bentrok guru dan rombel, kelebihan JP mingguan, selisih pembagian tugas, serta batas mapel harian.

Di **Dasbor Guru Piket → Guru tidak hadir & pengganti**, catat guru yang berhalangan lalu pilih pengganti per jam. Bintang menandai rekomendasi teratas. Semua guru aktif dipertimbangkan kecuali yang mengajar, berhalangan, atau sedang menggantikan pada jam itu. Pengampu mapel sama diutamakan, disusul jumlah JP pengganti paling sedikit sejak awal semester hingga tanggal pilihan dan urutan nama. Petugas tetap menentukan pilihan.

Jika server menolak penugasan karena bentrok dengan petugas lain, pilih pengganti lain atau kosongkan pilihan dan periksa status sinkronisasi. Pemberitahuan dalam aplikasi muncul berdasarkan penugasan hari ini setelah data dimuat. Isikan keterangan tugas agar guru pengganti tahu instruksi kelas.

## 5. Nilai dan rapor

Buka **Nilai & Leger → Rapor semester → Isi dari LIMATA**. Pilih nilai dan capaian, kehadiran harian, atau keduanya. Tinjau perubahan per murid sebelum menerapkan ke draf. Periksa kembali, lalu simpan. Urungkan impor berlaku untuk tindakan impor terakhir sebelum penyimpanan, termasuk suntingan lanjutan pada siswa yang terkena impor.

- Nama mapel harus cocok secara unik setelah normalisasi. Nilai mengikuti komponen yang tersedia dan bobot buku nilai. Capaian mengikuti deskripsi buku nilai atau hasil perhitungan TP. Bila nilai yang diisi manual berbeda, capaian tidak disalin otomatis.
- Hanya isian kosong yang dilengkapi. Perhitungan sakit, izin, dan alpa menggunakan hari unik sejak awal semester hingga hari ini. Semester ganjil Juli–Desember dan genap Januari–Juni. Hari tanpa catatan tetap kosong. Keterlambatan, dispensasi, serta ketidakhadiran per jam tidak menjadi alpa harian.
- Muat ulang data sebelum membuka rapor jika ada perubahan dari perangkat lain. Pastikan periode dan data yang dimuat sesuai.

## 6. Perangkat pembelajaran

Cari guru, pilih tingkat kelengkapan, atau pilih dokumen yang masih kurang. Centang setelah verifikasi. Jurnal mengajar tidak masuk daftar bawaan. Konfigurasi sekolah yang sudah disimpan tetap dipakai. Rekap perangkat mengikuti semester aktif. Guru melihat dan mengekspor miliknya sendiri.

## 7. Supervisi akademik

Buka ringkasan guru belum dijadwalkan untuk memilih guru. Jadwal terlewat dihitung dari tanggal sebelum hari ini yang belum selesai. Gunakan filter status atau tindak lanjut. Isi seluruh skor 1–4 sebelum menandai selesai. Filter tindak lanjut menunjukkan catatan yang memiliki rencana tertulis.

## 8. Laporan Kurikulum

Buka **Laporan Kurikulum** dari dashboard atau tab Jadwal Pelajaran. Akses untuk Kurikulum, Kepala Sekolah dan Admin Sistem. Pilih tanggal dalam semester aktif. Rentang awal adalah tanggal 1 sampai hari ini dalam bulan berjalan bila semester sesuai.

- JP terjadwal memakai jadwal aktif dan mengecualikan hari libur kalender. Perubahan jadwal lama tidak memiliki riwayat versi.
- JP dikonfirmasi mencakup jam pengganti. JP pengganti adalah jumlah penugasan. Kolom terakhir terkait JP menunjukkan bagian dari penugasan tersebut yang dikonfirmasi penggantinya. Jangan menjumlahkan kolom ini sebagai total jam bekerja.
- Perangkat dan supervisi memakai semester aktif. Excel memuat tiga lembar untuk beban mengajar, perangkat dan supervisi. Pratinjau F4 memuat ringkasan per guru.

## Pengujian sebelum rilis

Jalankan `sh build.sh`, `node tests/regression.cjs`, `node tests/peran.cjs`, dan `python tests/kurikulum.py` dengan Chromium, Playwright dan XLSX_JS seperti pada tests/rapor.py. Uji terpisah pada deployment percobaan diperlukan untuk sinkronisasi dua perangkat, waktu respons dan kuota Apps Script, format leger sekolah serta printer F4.
