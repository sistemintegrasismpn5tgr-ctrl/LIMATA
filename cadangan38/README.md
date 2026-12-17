# Cadangan dan pemulihan versi uji

Paket ini hanya untuk pengelola. Gunakan proyek Apps Script mandiri tanpa kolaborator dan akun pengelola yang sama untuk setiap langkah. Jangan terapkan sebagai aplikasi web atau menempelkan skrip ke server sekolah.

1. Siapkan spreadsheet fiktif tersendiri dengan nama berawalan `LIMATA-UJI-` dan tab users, rombel dan config. Gunakan salinan terpisah agar arsip tahap 32 tetap utuh. Periksa isi dan pemilik file.
2. Di proyek mandiri, tempel Cadangan.gs. Di Setelan proyek, buat properti skrip `SUMBER_UJI` berisi ID salinan tersebut. Periksa izin Drive dan Spreadsheet sebelum menyetujui.
3. Jalankan `cadangkanHarian`. Periksa log Terverifikasi, pemilik dan akses Terbatas tanpa penerima lain di Drive Saya. Jika akses tidak sesuai, hentikan uji dan amankan salinan. File gagal bisa tetap ada di Drive.
4. Ubah satu nilai fiktif pada sumber, lalu jalankan `pulihkanKeSalinan`. Di file Pemulihan, pastikan nilai lama kembali. Nilai baru harus tetap ada pada sumber. Periksa pengguna, 30 rombel, jadwal 1.230 JP dan pengaturan periode. Jangan sambungkan hasil pemulihan ke server. Periksa juga skrip terikat dan referensi eksternal sebelum membuka akses.
5. Setelah pemeriksaan berhasil, `pasangHarian` membuat satu cadangan langsung dan memasang satu pemicu harian antara 02.00 dan 03.00 WIB. Periksa Eksekusi dan Drive keesokan hari. Jika gagal, periksa kuota, izin dan perubahan selama penyalinan. Coba lagi saat tidak ada penulisan. Catat hasil tanpa data pribadi.
6. Jalankan `hentikanHarian` setelah uji. Periksa pemicu sudah hilang. Salinan tetap ada. Tinjau kapasitas Drive dan masa simpan secara berkala. Penghapusan perlu keputusan pengelola.

Pemulihan menggunakan salinan terakhir yang lolos dan ID sumber yang sama di properti skrip. Sumber boleh tidak tersedia. Jika cadangan berubah atau dibagikan, proses berhenti. Gunakan arsip pribadi sebelumnya untuk pemeriksaan manual. Jangan menimpa sumber. Saat layanan terganggu, tunggu sinkronisasi, jangan hapus data browser atau mengirim ulang tanpa mengecek status. Jika ada konflik, bandingkan catatan lokal dan server bersama petugas sebelum memilih.

Sidik SHA-256 membandingkan urutan dan nama tab, ukuran data, nilai sel serta teks formula. Tampilan, hasil formula dinamis, lampiran di luar spreadsheet, kredensial, pemicu dan konfigurasi Apps Script perlu diperiksa tersendiri. Batas waktu Google dan perilaku Drive sebenarnya masih perlu diukur. Versi ini belum menjadwalkan pencadangan produksi.
