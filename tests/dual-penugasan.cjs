const assert = require('node:assert/strict');
const { eligible } = require('../src/dual-penugasan.cjs');
assert.equal(eligible({}, 'piket', true), true);
assert.equal(eligible({}, 'piket', false), false);
assert.equal(eligible({piket:false}, 'piket', true), false);
assert.equal(eligible({piket:true}, 'piket', false), true);
assert.equal(eligible({piket:false}, 'rapat', true), true);
assert.throws(()=>eligible({}, 'unknown', true));
console.log('Eligibility specification passed');

const fs = require('node:fs');
const vm = require('node:vm');
const read = name => fs.readFileSync(require.resolve('../src/' + name), 'utf8');
const guru = [{id:'g1'}, {id:'g2'}, {id:'g3'}];
const tendik = [{id:'t1'}];
const config = [
  {id:'keterlibatan:g1', value:'{"piket":true,"rapat":true}'},
  {id:'keterlibatan:g2', value:'{"pengawas":false,"rapat":false}'},
  {id:'keterlibatan:g3', value:'{"rapat":true}'},
  {id:'keterlibatan:t1', value:'{"rapat":false}'},
];
const ctx = vm.createContext({
  guruList: () => guru,
  agamaNISet: () => new Set(['g1']),
  live: () => config.filter(c => c.hapus !== '1'),
  dukData: () => ({pend:guru.slice(0, 2), luar:guru.slice(2), tend:tendik}),
});
const ambil = (file, awal, akhir) => {
  const s = read(file);
  vm.runInContext(s.slice(s.indexOf(awal), s.indexOf(akhir)), ctx, {filename:file});
};
vm.runInContext(read('dual-penugasan.cjs'), ctx);
ambil('guru.js', 'const LABEL_KEGIATAN', 'function formKeterlibatan');
ambil('rapat.js', 'function pesertaDUK', 'const hadirRapat');
const ids = expr => vm.runInContext(expr + ".map(p => p.id).join(',')", ctx);
assert.equal(ids("guruKegiatan('piket')"), 'g1,g2,g3');
assert.equal(ids("guruKegiatan('pengawas')"), 'g3');
assert.equal(ids("calonRapat('semua')"), 'g1,g3');
assert.equal(ids("pesertaRapat({peserta:'semua'})"), 'g2,t1');
assert.equal(ids(`pesertaRapat({peserta:'["g1","g3"]'})`), 'g1,g3');
config[0].hapus = '1';
assert.equal(ids("guruKegiatan('piket')"), 'g2,g3');
assert.equal(ids(`pesertaRapat({peserta:'["g1","g3"]'})`), 'g1,g3');
console.log('Integrasi calon kegiatan, daftar rapat lama, dan daftar tersimpan: lulus');

const laporan = vm.createContext({
  PERAN: ['Admin Sistem', 'Guru', 'Humas'],
  S: {},
  cfg: () => '{}',
  isAdmin: () => false,
  has: (...peran) => peran.includes('Guru'),
});
const views = read('views.js');
vm.runInContext(views.slice(0, views.indexOf('function startApp'))
  + views.slice(views.indexOf('const SUMBER_LAPORAN'), views.indexOf('/* ===== Beranda')), laporan);
const tersedia = () => vm.runInContext("sumberLaporanTersedia().map(r => r[0]).join(',')", laporan).split(',');
assert.ok(tersedia().includes('piket'));
assert.ok(!tersedia().includes('humas-laporan'));
assert.ok(!tersedia().includes('guru'));
laporan.has = (...peran) => peran.includes('Humas');
assert.ok(tersedia().includes('humas-laporan'));
laporan.S.as = 'Humas';
assert.ok(!tersedia().includes('humas-laporan'));
laporan.cfg = () => '{"sembunyi":["siswa"],"peran":{"guru":["Humas"]}}';
assert.ok(!tersedia().includes('siswa'));
assert.ok(!tersedia().includes('guru'));
console.log('Filter peran, pratinjau, dan pengaturan menu Pusat Laporan: lulus');
