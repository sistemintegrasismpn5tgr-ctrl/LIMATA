# LIMATA Uji 41

**Paket siap untuk pemasangan privat.** Penerapan Google dan URL /exec belum terverifikasi. Jangan mengubah proyek server sekolah, arsip Uji32 atau akses data sekolah. Gunakan akun pengelola yang sama di laptop dan HP.

1. Salin seluruh isi [LIMATA41.gs.txt](LIMATA41.gs.txt) lewat Raw atau unduh dahulu dan gunakan editor teks. Paket dihasilkan dari Code.gs, halaman tahap 40, aset lokal dan data sintetis. Tidak memerlukan file HTML tambahan.
2. Di [Apps Script](https://script.google.com/home), pilih Project baru, beri nama LIMATA UJI 41, ganti seluruh isi Kode.gs dan simpan. Gunakan proyek mandiri tanpa kolaborator.
3. Pilih siapkan41 lalu Jalankan. Tinjau izin akses spreadsheet serta identitas Google. Saat berhasil, log menampilkan LIMATA-UJI-41 siap untuk pemilik. Fungsi ini membuat satu spreadsheet baru berisi 30 kelas, 960 siswa dan 1.230 JP fiktif. Jika gagal, periksa log dan salinan yang mungkin sudah terbentuk sebelum mencoba lagi.
4. Terapkan → Penerapan baru → Aplikasi web. Jalankan sebagai Saya dan akses Hanya saya. Jangan pilih akses publik. Simpan URL /exec secara privat. Jika izin akun tidak memungkinkan, hentikan pemasangan.
5. Buka URL /exec, pilih Kurikulum lalu Masuk. Coba profil Guru Piket dan Guru Mapel dengan dua perangkat. Pilih akun Google yang sama. [Alur T11](../t11/README.md) dan [skenario lapangan](../docs/penerimaan30.md) menjelaskan pemeriksaan. Catat hanya yang benar-benar dicoba.

Panel menyediakan 13 profil otomatis pada tanggal simulasi 14 Desember 2026. Penggantian profil dapat dilakukan dengan membuka ulang tautan. Gunakan data fiktif saja. Semua peran simulasi bisa diakses oleh pemilik. Aksi dibatasi mengikuti T11. Aktivasi riil, Excel, lampiran, pencadangan dan pengujian cetak memerlukan pengujian terpisah. Perubahan uji Google bertahan di spreadsheet uji, sementara simulasi Node di memori direset ketika proses berhenti. Untuk menutup akses Google, arsipkan penerapan melalui Kelola penerapan. Jangan hapus data sekolah.

## Pengujian lokal

Dari akar repositori, jalankan node uji41/cek.cjs untuk membangun ulang dan menguji paket. Jalankan node t11/server.cjs di port 3000 secara privat lalu python3 uji41/cek.py untuk memeriksa tombol salin dan empat alur antarmuka melalui tiruan google.script.run. Jangan menaruh server simulasi pada hosting publik. Layanan Google sebenarnya perlu pemeriksaan terpisah.
