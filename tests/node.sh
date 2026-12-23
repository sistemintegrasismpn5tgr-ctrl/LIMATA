#!/bin/sh
# Semua pemeriksaan Node dengan data fiktif. Tidak menghubungi server sekolah.
set -eu
lapor() { [ -z "${GITHUB_ACTIONS:-}" ] || echo "::error::$1"; }
cd "$(dirname "$0")/.."
node -e "new Function(require('fs').readFileSync('Code.gs','utf8'))"
sh build.sh > "${TMPDIR:-/tmp}/bangun.log" 2>&1 || { cat "${TMPDIR:-/tmp}/bangun.log"; lapor "build: $(tail -12 "${TMPDIR:-/tmp}/bangun.log" | tr '\n' ' ' | cut -c1-800)"; exit 1; }
git diff --exit-code -- index.html sw.js || { echo 'Jalankan build.sh lalu simpan index.html dan sw.js.' >&2; lapor "beda: $(git diff -- index.html sw.js | cut -c1-160 | head -12 | tr '\n' ' ')"; exit 1; }
for t in keamanan peran akun31 tahap36 regression nilai-versi evaluasi pulang paket9 uji32 cadangan38 integrasi-bidang prioritas-wali piket-aktual \
  jadwal-server jadwal-batas jadwal-pola jadwal-kunci jadwal-kualitas jadwal-perbaikan jadwal-skala jadwal-piket jadwal-piket-silang gabungan; do
  echo "== $t"
  if ! node "tests/$t.cjs" > "${TMPDIR:-/tmp}/uji.log" 2>&1; then
    cat "${TMPDIR:-/tmp}/uji.log"
    [ -z "${GITHUB_ACTIONS:-}" ] || echo "::error::$t gagal: $(grep -vE '^ *$|^node:' "${TMPDIR:-/tmp}/uji.log" | head -14 | tr '\n' ' ' | cut -c1-900)"
    exit 1
  fi
  tail -1 "${TMPDIR:-/tmp}/uji.log" | cut -c1-200
done
node tests/integrasi.cjs --ukur
