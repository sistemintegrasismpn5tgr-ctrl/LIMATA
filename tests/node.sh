#!/bin/sh
# Semua pemeriksaan Node dengan data fiktif. Tidak menghubungi server sekolah.
set -eu
cd "$(dirname "$0")/.."
node -e "new Function(require('fs').readFileSync('Code.gs','utf8'))"
sh build.sh
git diff --exit-code -- index.html sw.js || { echo 'Jalankan build.sh lalu simpan index.html dan sw.js.' >&2; exit 1; }
for t in keamanan peran akun31 tahap36 regression nilai-versi evaluasi pulang paket9 uji32 cadangan38 integrasi-bidang prioritas-wali piket-aktual \
  jadwal-server jadwal-batas jadwal-pola jadwal-kunci jadwal-kualitas jadwal-perbaikan jadwal-skala jadwal-piket jadwal-piket-silang gabungan; do
  echo "== $t"; node "tests/$t.cjs"
done
node tests/integrasi.cjs --ukur
