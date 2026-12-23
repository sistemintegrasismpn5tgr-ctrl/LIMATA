# LIMATA • Simulasi Google T11

Berkas **LIMATA-UJI-32 • Simulasi T11 • Data fiktif** sudah disiapkan terpisah di Google Drive. Gunakan tab **Mulai**. Jangan membuka database sekolah untuk langkah berikut.

## Menjalankan sekali dari komputer

1. Di spreadsheet uji, pilih **Ekstensi → Apps Script**. Gunakan proyek yang terikat ke spreadsheet ini. Jika revisi lama berhenti pada pemeriksaan config dan Mulai B8 masih Belum dijalankan, tetap gunakan proyek uji yang sama. Jangan menimpa kode lain.
2. Buka [Uji32.gs.txt](Uji32.gs.txt) di GitHub. Gunakan tombol **Copy raw file**. Ganti isi contoh bawaan atau skrip uji versi lama di editor dengan seluruh kode, lalu simpan. Jangan menempelkan kode ke sel spreadsheet.
3. Pilih **jalankanUji32** dan klik **Jalankan**. Tinjau izin dokumen saat ini. Jika diminta akses luas ke Drive atau file lain, hentikan. Tidak perlu memasang web app, mengganti PIN sekolah atau mengubah akses berbagi.
4. Kembali ke tab **Mulai** dan lihat B8–B9. Hasil yang diharapkan adalah **Lulus simulasi internal**, empat akses sesuai dan 178 JP tersisa. Bila gagal, simpan pesan galat tanpa identitas atau rahasia. Jangan menghapus data untuk memaksa uji ulang.

## Apa yang diuji

- Sembilan tabel sintetis semester ganjil 2026/2027. Ada 30 rombel, 960 siswa simulasi dan 67 pegawai fiktif. Jadwal memuat 1.230 JP tanpa bentrok kelas dan guru, 9 JP Senin–Kamis dan 5 JP Jumat. Jumlah siswa, mapel dan penugasan hanya untuk pengujian.
- Pemeriksaan nama file, penanda, jumlah tab, properti proyek dan ukuran, rumus dan nilai tiap sel di seluruh tabel dilakukan sebelum menulis. Hanya satu kali eksekusi. Skrip dapat menambah tabel internal untuk catatan uji. Tidak ada endpoint web. Kode ini khusus pengujian, jangan digunakan untuk deployment.
- Skrip membuat rahasia sementara di memori untuk akun simulasi, menulis hash sementara, lalu membersihkannya setelah uji. Jika eksekusi terputus paksa, tinggalkan file sebagai bukti dan jangan menghubungkannya ke aplikasi sekolah.
- Admin, Kurikulum, guru dan wali diuji lewat fungsi internal. Wali kelas lain ditolak, piket memberi izin siswa, lalu perubahan dengan versi lama ditolak. Senin 14 Desember 2026 dipakai sebagai tanggal contoh. Dari 270 JP, 29 kelas berjalan sampai JP 6 dan 7A sampai JP 4. Izin pukul 09.00 baru berlaku mulai JP 4.
- Ini hanya pemeriksaan awal. [T11 lapangan](../docs/penerimaan30.md) tetap memerlukan pengujian antarmuka, dua perangkat fisik, sinkronisasi, printer, layanan Google dan peninjauan hasil oleh sekolah.

## Untuk pengembang

Jalankan `node tests/uji32.cjs` untuk memeriksa paket dalam emulator. `node uji32/data.cjs` menghasilkan sembilan tabel sintetis. `node uji32/buat.cjs` menggabungkan skenario dengan versi Code.gs yang diperiksa terhadap sidik tahap 32, membatasi spreadsheet pada dokumen saat ini serta menonaktifkan akses Drive dan rute web. Jangan menyimpan ID berkas internal, akun sekolah atau hasil berisi data pribadi di GitHub.
