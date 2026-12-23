#!/bin/sh
# Pemeriksaan lokal saja. Tidak menghubungi server sekolah.
set -eu
cd "$(dirname "$0")/.."
node -e "new Function(require('fs').readFileSync('Code.gs','utf8'))"
sebelum=$(git hash-object index.html)
sh build.sh
if [ "$sebelum" != "$(git hash-object index.html)" ]; then
  echo 'index.html belum sinkron dengan src. Periksa hasil build.' >&2
  exit 1
fi
for tes in keamanan uji32 akun31 tahap36 regression peran evaluasi pulang paket9; do
  node "tests/$tes.cjs"
done
node tests/integrasi.cjs --ukur
if [ "${1:-}" = "--cepat" ]; then exit 0; fi
for uji in tests/*.py; do
  echo "Uji lokal $uji"
  python3 "$uji"
done
TU36=1 python3 t11/cek.py
