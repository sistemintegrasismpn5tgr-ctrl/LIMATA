#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
export MANUAL32="${MANUAL32:-../capture39}"
python3 tests/manual32.py
python3 tools/buku39.py
sha256sum Code.gs index.html docs/panduan39/LIMATA.pdf docs/panduan39/Per-peran.zip docs/panduan39/peran.txt >docs/panduan39/sha256.txt
python3 tools/verifikasi39.py
