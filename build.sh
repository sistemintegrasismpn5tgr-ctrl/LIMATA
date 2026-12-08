#!/bin/sh
# Menggabungkan src/ menjadi index.html (satu file untuk GitHub Pages)
cd "$(dirname "$0")" && { cat src/head.html; echo '<script>{'; cat src/core.js src/views.js src/data.js src/dapodik.js src/siswa2.js src/guru.js src/kurikulum.js src/tt.js src/kinerja.js src/sk.js src/jadwal.js src/kesiswaan.js src/sarpras.js src/piket.js src/kas.js src/tu.js src/kepsek.js src/jurnal.js src/ujian.js src/ekskul.js src/nilai.js src/sistem.js src/rapat.js src/migrasi.js src/akun.js src/cari.js; echo '}</script>'; echo '</body></html>'; } > index.html && node -e "
const h=require('fs').readFileSync('index.html','utf8');const m=h.match(/<script>\{([\s\S]*)\}<\/script>\s*<\/body>/);new Function(m[1]);console.log('syntax ok',h.length)"
