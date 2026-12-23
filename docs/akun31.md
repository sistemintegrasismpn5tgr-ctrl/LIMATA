# Tahap 31A–31B · Akun pegawai

> Pembaruan integrasi 23 Desember 2026: kartu memuat PIN acak yang wajib diganti saat pertama masuk. PIN awal bersama dan kode aktivasi tidak dipakai lagi. Lihat [integrasi.md](integrasi.md).

Cabang pengembangan ini belum mengubah akun sekolah. Uji dengan salinan Google terpisah dan data fiktif sebelum penerapan. Jangan simpan PIN, kartu, NIP atau salinan database sekolah di GitHub.

## Sebelum penerapan

- Pemilik Apps Script perlu memastikan properti skrip `PIN_ADMIN` memuat PIN pribadi yang aman. Akun utama tidak menerima PIN bawaan lama atau properti kosong. Pastikan ada admin yang dapat masuk di salinan uji sebelum memperbarui aplikasi sekolah.
- Uji Code.gs bersama index.html dari versi yang sama. PIN awal pegawai diberi penanda pada kolom pinHash tanpa kolom baru. Versi lama tidak mengenali penanda tersebut. Jika versi dikembalikan, akun yang belum mengganti PIN awal perlu ditangani admin.
- PIN lama pegawai yang sudah aktif tetap berlaku. Aturan ganti PIN pertama berlaku untuk PIN yang diterbitkan atau direset melalui versi baru. Akun OSIS tetap menggunakan alur tersendiri.
- Verifikasi tahun pelajaran, semester, rombel dan pembagian tugas. Pengujian lokal memakai emulator. Layanan Google, perangkat fisik dan hasil cetak masih perlu diperiksa.

## Admin Sistem

1. Buka **Pegawai & Akun → Buat akun dari penugasan**. Periksa nama, peran dan kelas pada periode aktif.
2. Hanya pegawai aktif tanpa peran, PIN atau pengajuan tertunda yang ditawarkan. Guru memerlukan penugasan positif pada rombel aktif semester tersebut. Wali Kelas mengikuti wali yang tercatat pada rombel tahun itu. Peran lain tetap diperiksa satu per satu. Perubahan penugasan tidak otomatis mencabut hak lama.
3. Centang nama yang sesuai dan periksa jumlahnya sebelum mengonfirmasi. Server memeriksa kembali penugasan saat menyimpan. Jika koneksi putus, periksa daftar akun sebelum mencoba lagi.
4. Cetak kartu di kertas F4 ukuran 215 × 330 mm. Bagikan setiap kartu secara pribadi. Kartu berisi nama, ID pegawai, PIN awal dan alamat aplikasi. PIN hanya ditampilkan saat diterbitkan. Jika kartu hilang, pilih pegawai lalu buat PIN baru. PIN sebelumnya langsung tidak berlaku.
5. Untuk mengubah peran atau menonaktifkan akun, pilih nama pegawai. Peran sensitif tetap mengikuti persetujuan Kepala Sekolah.

## Pegawai

Masukkan NIP 18 digit dengan atau tanpa spasi, atau gunakan ID pegawai pada kartu. Pilihan nama lama masih tersedia. Bila identitas ganda, gunakan ID unik. Setelah memasukkan PIN awal, buat PIN pribadi enam digit dan ulangi. Hindari angka berurutan dan pola sederhana. Lima kesalahan mengunci akun selama 15 menit sejak kesalahan kelima.

Jika merangkap tugas, gunakan **Menu peran** di bagian atas. Pilih **Semua peran saya** untuk kembali. Pilihan ini menyaring tampilan. Hak akses server mengikuti seluruh penugasan akun. Keluar setelah selesai memakai perangkat bersama.

## Pengujian ulang

Jalankan `sh tests/rilis30.sh` untuk rangkaian lengkap. Pemeriksaan khusus akun dapat dijalankan dengan `node tests/akun31.cjs`, `node tests/peran.cjs` dan `python3 tests/penerimaan.py`. Uji kartu memeriksa isi jendela cetak dan menyimulasikan perintah cetak.
