# Otomatisasi LIMATA
CI memeriksa sintaks dan kesesuaian index.html dengan build. GitHub Pages memakai konfigurasi sebelumnya. Deploy backend dinonaktifkan sampai otorisasi selesai.

## Pengaturan sekali
1. Pastikan PIN admin awal sudah diganti, data asli dan kredensial tidak masuk repo publik. Batasi penulis main.
2. Aktifkan Apps Script API: https://script.google.com/home/usersettings.
3. Di komputer terpercaya dengan Node.js 22, jalankan `npx @google/clasp@latest login`, pilih akun pemilik deployment.
4. Cadangkan project Apps Script dan cocokkan Code.gs di server dengan GitHub sebelum mengaktifkan.
5. GitHub Settings > Environments: buat limata-production, batasi branch ke main. Tambahkan environment secrets CLASP_AUTH (isi .clasprc.json dari home), SCRIPT_ID (Project Settings Apps Script), DEPLOYMENT_ID (Manage deployments). Jangan kirim kredensial melalui chat atau commit.
6. Settings > Secrets and variables > Actions > Variables: LIMATA_AUTO_DEPLOY = true. Jalankan workflow manual melalui Actions dan uji data fiktif.
7. Jika gagal, nonaktifkan variabel. Token dapat kedaluwarsa atau dicabut.

Clasp mengambil project aktif sebelum mengganti file Code dan mempertahankan manifest/file lain. Push menimpa isi project; jangan edit server bersamaan. Workflow tidak menjalankan fungsi setup atau mengubah isi spreadsheet secara langsung.
