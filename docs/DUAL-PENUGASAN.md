# Pemisahan penugasan resmi dan aktual

- Identitas pegawai tetap satu. Penugasan resmi dan aktual dipisahkan menurut tahun pelajaran, semester dan masa berlaku. Data lama tidak ditimpa.
- Pengaturan keterlibatan individual berdasarkan penugasan dan ketersediaan: piket, rapat, panitia, pengawas, pengganti, kegiatan rutin. Tidak menggunakan agama sebagai dasar otomatis.
- Migrasi: pertahankan penugasan lama sebagai sumber awal; salin ke rancangan aktual hanya melalui tindakan eksplisit. Jangan menganggap data lama telah diverifikasi sebagai laporan resmi.
- Laporan resmi harus sesuai fakta dan ketentuan; perbedaan dengan aktual perlu alasan, verifikasi, dan rekonsiliasi.
- Penilaian: tidak ditugaskan bukan nilai nol. Jadwal operasional menggunakan penugasan aktual yang berlaku.
- Hak tulis dan validasi di server; audit perubahan, versi, alasan dan tanggal berlaku. Tidak ada perubahan produksi sebelum uji.

## Kriteria penerimaan
1. Perubahan aktual tidak mengubah penugasan resmi.
2. Pegawai tetap dapat tercantum di SK sesuai penugasan sah walau tidak dijadwalkan pada kegiatan lain.
3. Pengecualian per kegiatan dapat diatur individual, tanpa menghilangkan identitas atau jam mengajar.
4. Cetak dan ekspor menyatakan sumber data serta periode.
5. Uji akses, migrasi, bentrok jadwal, penilaian, dan regresi sebelum merge.

## Status implementasi

Form **Keterlibatan kegiatan** tersedia melalui profil Guru/Tendik. Perubahan memakai pengaturan `keterlibatan:<id pegawai>`; backend memeriksa peran penulis, ID pegawai, nama kegiatan, dan nilai boolean. Satu pegawai dapat masuk daftar calon untuk suatu kegiatan dan berada di luar daftar untuk kegiatan lain. Opsi **Ikuti pengaturan lama** meneruskan aturan lama pada modul terkait sampai pengaturan individual diisi. Untuk rapat baru, daftar calon juga dapat disunting lewat pilihan peserta manual.

Pemisahan penugasan resmi/aktual per periode, verifikasi dan rekonsiliasi data, serta pelabelan sumber SK dan jadwal masih dalam rancangan.
