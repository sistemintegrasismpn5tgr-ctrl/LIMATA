# DEVELOPMENT_PROGRESS — LIMATA

Catatan progres agar pengembangan bisa dilanjutkan di sesi berikutnya. Data uji selalu fiktif; jangan isi data produksi dengan data simulasi.

## Cara kerja repo
- Sumber di `src/*.js` + `src/head.html`, digabung `sh build.sh` → `index.html` (CI menolak bila tidak sinkron).
- Backend `Code.gs` (Apps Script + Google Sheets). Tabel baru otomatis dibuat; **jangan menyisipkan kolom di tengah tabel lama** (kolom JEJAK di akhir akan bergeser). Tambah tabel baru saja.
- Uji: `node tests/regression.cjs` (unit/regresi backend), `sh build.sh` (sintaks), lalu uji E2E Playwright dengan emulator Apps Script lokal (di luar repo).
- Setelah Code.gs berubah: salin ke Apps Script → `setup` → Kelola penerapan → Edit → **Versi baru** (bukan penerapan baru). Bila `LIMATA_AUTO_DEPLOY` aktif, GitHub Actions memperbarui deployment yang sama lewat clasp.

## Sesi 9 Des 2026 — Tata Usaha (instruksi lanjutan)

### Selesai (kode tersimpan & teruji E2E dengan data fiktif)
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

### Belum / lanjutan berikutnya
- Format resmi dokumen (surat tugas, SKUMPTK, SKL, dll.) masih DRAF — tinggal diubah di menu Template bila sekolah memberi format.
- Kolom "Susunan kolom" template untuk dokumen tabel (daftar hadir, laporan) masih tetap di kode; template mengatur teks/kertas/huruf/penandatangan.
- Arsip digital berkas (unggah PDF/scan) belum ada — butuh penyimpanan Drive & kuota; saat ini arsip = register + status.
- Perpindahan nomor surat lama di modul TU lama (`catatSuratKeluar`) ke `ambilNomorSurat` (server) — modul baru sudah memakai server; modul lama masih menghitung di klien lalu `simpanSuratTU` (server menolak nomor ganda).
- Optimasi lanjutan: `getAll` masih mengirim semua tabel sekaligus; rencana: lazy-load tabel besar per menu + cache per peran.
- Uji perangkat seluler menyeluruh untuk menu TU baru (tata letak dasar responsif sudah ikut gaya lama).
- Gerbang launching di `docs/PETA-KELAYAKAN.md` masih terbuka.
