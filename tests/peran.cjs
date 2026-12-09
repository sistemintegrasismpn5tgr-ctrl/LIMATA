/* Uji keamanan seluruh peran: menjalankan Code.gs asli di atas tiruan Apps Script dalam memori.
   Untuk setiap peran: (1) hak TULIS setiap tabel sesuai matriks, (2) tabel rahasia hanya terbaca peran berhak.
   Jalankan: node tests/peran.cjs  — data fiktif, tidak menyentuh server sekolah. */
const fs = require('fs'), vm = require('vm'), crypto = require('crypto'), assert = require('assert');
const sheets = {}, props = {}, CACHE = {};
function mkSheet(name) { const d = []; return { d, getName: () => name, getLastRow: () => { for (let i = d.length - 1; i >= 0; i--) if ((d[i] || []).some(x => x !== '' && x != null)) return i + 1; return 0; }, getLastColumn: () => d.reduce((m, r) => Math.max(m, r.length), 0), getMaxRows: () => 1000, getMaxColumns: () => 26,
  getRange: (r, c, nr = 1, nc = 1) => ({ getDisplayValues: () => { const o = []; for (let i = 0; i < nr; i++) { const row = d[r - 1 + i] || [], x = []; for (let j = 0; j < nc; j++) x.push(row[c - 1 + j] == null ? '' : String(row[c - 1 + j]).replace(/^'/, '')); o.push(x); } return o; }, getValues() { return this.getDisplayValues(); },
    setValues(v) { v.forEach((row, i) => { const R = d[r - 1 + i] = d[r - 1 + i] || []; row.forEach((x, j) => R[c - 1 + j] = x); }); return this; }, setFontWeight() { return this; }, setNumberFormat() { return this; }, clearContent() { for (let i = 0; i < nr; i++) { const R = d[r - 1 + i]; if (R) for (let j = 0; j < nc; j++) R[c - 1 + j] = ''; } return this; } }), setFrozenRows() { } }; }
const ss = { getId: () => 'ss', getSheets: () => Object.values(sheets), getSheetByName: n => sheets[n] || null, insertSheet: n => (sheets[n] = mkSheet(n)) };
const ctx = { console, SpreadsheetApp: { getActiveSpreadsheet: () => ss, openById: () => ss },
  CacheService: { getScriptCache: () => ({ get: k => CACHE[k] ?? null, getAll: ks => Object.fromEntries(ks.filter(k => k in CACHE).map(k => [k, CACHE[k]])), put: (k, v) => { CACHE[k] = String(v); }, putAll: o => Object.assign(CACHE, o), remove: k => { delete CACHE[k]; } }) },
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] ?? null, setProperty: (k, v) => { props[k] = String(v); }, getProperties: () => Object.assign({}, props), deleteProperty: k => { delete props[k]; } }) },
  LockService: { getScriptLock: () => ({ waitLock() { }, tryLock: () => true, releaseLock() { } }) },
  Utilities: { getUuid: () => crypto.randomUUID(), DigestAlgorithm: { SHA_256: 1 }, Charset: { UTF_8: 1 }, computeDigest: (a, s) => [...crypto.createHash('sha256').update(String(s)).digest()].map(b => b > 127 ? b - 256 : b), base64Encode: b => Buffer.from(b).toString('base64'), base64Decode: s => [...Buffer.from(s, 'base64')], newBlob: (b, m, n) => ({ getBytes: () => b }),
    formatDate: (d, tz, f) => { const x = new Date(d.getTime() + 7 * 3600e3).toISOString(); return String(f || 'yyyy-MM-dd HH:mm').replace('yyyy', x.slice(0, 4)).replace('MM', x.slice(5, 7)).replace('dd', x.slice(8, 10)).replace('HH', x.slice(11, 13)).replace('mm', x.slice(14, 16)).replace('ss', x.slice(17, 19)); }, sleep() { } },
  ContentService: { createTextOutput: s => ({ s, setMimeType() { return this; } }), MimeType: { JSON: 1 } }, Session: { getScriptTimeZone: () => 'Asia/Jakarta' } };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(__dirname + '/../Code.gs', 'utf8'), ctx);
const call = p => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(p) } }).s);
const ADMIN = { user: 'Admin Sistem (PIN utama)', pin: '123456' };
const PERAN = vm.runInContext('PERAN', ctx).slice(), TULIS = vm.runInContext('TULIS', ctx);
/* satu akun per peran (+ satu KS kedua untuk menyetujui peran sensitif) */
const peg = PERAN.filter(r => r !== 'Admin Sistem').map(r => ({ nama: 'UJI ' + r.toUpperCase(), jenis: 'Guru', peran: r }));
peg.push({ nama: 'UJI KS KEDUA', jenis: 'Guru', peran: 'Kepala Sekolah' });
const sp = call(Object.assign({ action: 'simpanPegawai', pegawai: peg }, ADMIN)); assert.ok(sp.ok, sp.error);
const pin = Object.fromEntries(sp.pin.map(x => [x.nama, x]));
const pengajuan = call(Object.assign({ action: 'getAll', tabel: ['pengajuan'] }, ADMIN)).data.pengajuan.filter(q => q.status === 'Menunggu');
pengajuan.forEach(q => { const r = call({ action: 'putusPengajuan', id: q.id, setuju: true, user: 'UJI KS KEDUA', pin: pin['UJI KS KEDUA'].pin }); assert.ok(r.ok, r.error); });
const akun = r => r === 'Admin Sistem' ? ADMIN : { user: 'UJI ' + r.toUpperCase(), pin: pin['UJI ' + r.toUpperCase()].pin };
/* data rahasia contoh langsung ke sheet (melewati validasi) */
const idOf = r => pin['UJI ' + r.toUpperCase()].id;
ctx.upsert_('gaji', [{ id: 'g1', periode: '2026-11', jenis: 'gaji', pegawaiId: idOf('Guru'), data: '{}', status: 'Draf' }], 'uji');
ctx.upsert_('bk', [{ id: 'b1', siswaId: 's1', konselor: idOf('BK'), oleh: idOf('BK'), isi: 'rahasia' }], 'uji');
ctx.upsert_('kas', [{ id: 'k1', tanggal: '2026-11-01', jenis: 'Masuk', jumlah: '1000' }], 'uji');
ctx.upsert_('dokumen', [{ id: 'd1', induk: 'd1', versi: '1', judul: 'pribadi', kategori: 'Lainnya', akses: 'pribadi', pemilik: idOf('Guru'), fileId: 'F' }], 'uji');
const RAHASIA = { gaji: ['Kepala Sekolah', 'Bendahara', 'TU'], kas: ['Kepala Sekolah', 'Humas', 'Petugas Kas', 'Pemeriksa Kas'], dokumen: ['Guru'] };
let gagal = 0, cek = 0; const lap = [];
PERAN.forEach(r => {
  const a = akun(r), d = call(Object.assign({ action: 'getAll' }, a)); assert.ok(d.ok, r + ': ' + d.error);
  Object.entries(RAHASIA).forEach(([t, boleh]) => { cek++; const n = (d.data[t] || []).length, harus = boleh.includes(r); if (!!n !== harus) { gagal++; console.error(`✗ ${r} membaca ${t}: ${n} baris (seharusnya ${harus ? 'ada' : 'tidak'})`); } });
  cek++; const bkN = (d.data.bk || []).length; if (!!bkN !== (r === 'BK')) { gagal++; console.error(`✗ ${r} membaca isi BK: ${bkN}`); }
  cek++; if ((d.data.dokumen || []).some(x => 'fileId' in x)) { gagal++; console.error(`✗ ${r} menerima fileId dokumen`); }
  let tulisOk = 0, tolak = 0;
  Object.keys(TULIS).forEach(t => { cek++; const res = call(Object.assign({ action: 'upsert', table: t, rows: [{ id: 'probe-' + t + '-' + r.replace(/\W/g, '') }] }, a)), msg = String(res.error || '');
    const berwenang = r === 'Admin Sistem' ? !['kas', 'bk'].includes(t) : TULIS[t].includes(r), ditolakPeran = /belum berwenang|hanya diubah oleh|hanya bisa diubah oleh/i.test(msg);
    if (berwenang === ditolakPeran) { gagal++; console.error(`✗ ${r} → tulis ${t}: ${res.ok ? 'berhasil' : msg}`); }
    if (berwenang) tulisOk++; else tolak++; });
  lap.push(`${r.padEnd(16)} tulis ${String(tulisOk).padStart(2)} tabel · ditolak ${String(tolak).padStart(2)} · rahasia terbaca: ${Object.keys(RAHASIA).filter(t => (d.data[t] || []).length).join(',') || '-'}${(d.data.bk || []).length ? ',bk' : ''}`);
});
console.log(lap.join('\n'));
if (gagal) { console.error(`${gagal} dari ${cek} pemeriksaan hak akses GAGAL`); process.exit(1); }
console.log(`${cek} pemeriksaan hak akses ${PERAN.length} peran: lulus`);

/* Keterlibatan per pegawai: kirim melalui jalur upsert dan baca kembali hasilnya. */
const aturanId = 'keterlibatan:' + idOf('Guru');
const kirimAturan = (peran, row) => call({
  ...akun(peran), action: 'upsert', table: 'config', rows: [{ id: aturanId, ...row }]
});
assert.strictEqual(kirimAturan('Guru', { value: '{"rapat":false}' }).ok, false);
assert.strictEqual(kirimAturan('Kurikulum', { value: '{"rapat":false,"piket":true}' }).ok, true);
for (const value of ['{', 'null', '[]', '{"rapat":"false"}', '{"lain":true}']) {
  assert.strictEqual(kirimAturan('Kurikulum', { value }).ok, false);
}
assert.strictEqual(kirimAturan('Kurikulum', { id: 'keterlibatan:asing', value: '{}' }).ok, false);
const bacaAturan = () => call({ ...akun('Guru'), action: 'getAll', tabel: ['config'] })
  .data.config.find(row => row.id === aturanId).value;
assert.deepStrictEqual(JSON.parse(bacaAturan()), { rapat: false, piket: true });
assert.strictEqual(kirimAturan('Kurikulum', { hapus: '1' }).ok, true);
assert.deepStrictEqual(JSON.parse(bacaAturan()), {});
assert.strictEqual(ctx.pesertaRapat_({ peserta: JSON.stringify([idOf('Guru')]) }, { id: idOf('Guru') }), true);
assert.strictEqual(ctx.pesertaRapat_({ peserta: '[]' }, { id: idOf('Guru') }), false);
assert.strictEqual(ctx.pesertaRapat_({ peserta: JSON.stringify(idOf('Guru')) }, { id: idOf('Guru') }), false);
console.log('14 pemeriksaan konfigurasi keterlibatan dan peserta rapat: lulus');
