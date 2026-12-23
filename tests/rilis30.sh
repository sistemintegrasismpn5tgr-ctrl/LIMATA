#!/bin/sh
# Pemeriksaan lokal saja. Tidak menghubungi server sekolah.
set -eu
cd "$(dirname "$0")/.."
sh tests/node.sh
if [ "${1:-}" = "--cepat" ]; then exit 0; fi
for uji in tests/*.py; do
  echo "Uji lokal $uji"
  python3 "$uji"
done
TU36=1 python3 t11/cek.py
