#!/bin/sh
# Uji lokal dengan data fiktif. Tidak melakukan penerapan.
set -eu
cd "$(dirname "$0")/.."
sha256sum -c t11/sha256.txt
node tests/cadangan38.cjs
python3 tools/verifikasi39.py
sh tests/rilis30.sh "$@"
if [ "${1:-}" != "--cepat" ]; then
  LAYOUT37=1 python3 tests/manual32.py
fi
echo "Pemeriksaan lokal selesai. Periksa bukti T11 di sekolah sebelum memutuskan rilis."
