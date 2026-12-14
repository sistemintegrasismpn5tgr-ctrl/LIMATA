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
peg.push({ nama:'UJI BK KEDUA', jenis:'Guru', peran:'BK' });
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


/* Sarpras end-to-end di emulator: peran, anggaran, distribusi, identitas, opname. */
const sarCall=(role,action,p={})=>call({...akun(role),action,...p});
const ok=r=>{assert.ok(r.ok,r.error);return r;};
const no=r=>assert.equal(r.ok,false);
ctx.upsert_('config',[{id:'tp',value:'2026/2027'},{id:'sem',value:'Ganjil'}],'uji');
ctx.upsert_('rombel',[{id:'sar-7a',nama:'7A',tp:'2026/2027',hapus:''}],'uji');
ctx.upsert_('ruangAset',[{id:'sar-ruang',unit:'Sarpras',kode:'R7A',nama:'7A',hapus:''}],'uji');
ctx.upsert_('lapWali',[{id:'sar-lw',tp:'2026/2027',sem:'Ganjil',kelas:'7A',data:JSON.stringify({kondisiSarana:{'Kursi siswa':'Tidak ada'},kebutuhanSarpras:'Tidak ada',kasus:'RAHASIA UJI'}),catatan:'RAHASIA UJI',hapus:''}],'uji');
const sumber=ok(sarCall('Sarpras','spKebutuhanList')).rows.find(x=>x.kelas==='7A'&&x.item==='Kursi siswa');
assert.ok(sumber);
assert.ok(!JSON.stringify(sumber).includes('RAHASIA UJI'));
no(sarCall('Guru','spFinalData'));
no(sarCall('Guru','spKebutuhanList'));
const v=ok(sarCall('Sarpras','spKebutuhanSimpan',{row:{id:sumber.id,sumber:sumber.sumber,versi:'',barang:'Kursi siswa',jumlah:'2',satuan:'unit',prioritas:'Penting',penanganan:'Pengadaan',status:'Terverifikasi',catatan:'Uji fisik'}})).row;
const a=ok(sarCall('Sarpras','spAjukanAnggaran',{id:v.id,versi:v.versi,estimasi:'200000',alasan:'Uji harga'})).row;
no(sarCall('Sarpras','spAjukanAnggaran',{id:v.id,versi:v.versi,estimasi:'200000',alasan:'Ganda'}));
no(sarCall('Sarpras','spCatatRealisasi',{alurId:a.id}));
no(sarCall('Guru','upsert',{table:'alur',rows:[{...a,status:'Disetujui',tahap:'3'}]}));
for(const [role,status,tahap] of [['Sarpras','Diajukan','1'],['Bendahara','Diajukan','2'],['Kepala Sekolah','Disetujui','3']])ok(sarCall(role,'upsert',{table:'alur',rows:[{...a,status,tahap,catatan:'Uji'}]}));
const today=ctx.waktu_().slice(0,10);
const real={alurId:a.id,biaya:'190000',jumlah:'2',tanggal:today,bukti:'BUKTI UJI',hasil:'Diterima'};
no(sarCall('Sarpras','spCatatRealisasi',{...real,biaya:'200001'}));
ok(sarCall('Sarpras','spCatatRealisasi',real));
no(sarCall('Sarpras','spCatatRealisasi',real));
const dist={id:a.id,mode:'Barang baru',lokasi:'7A',tanggal:today,penerima:'Wali kelas uji',catatan:'Serah terima uji',kode:'SAR-UJI-01',kategori:'Meja & kursi'};
no(sarCall('Guru','spDistribusiSimpan',dist));
const d=ok(sarCall('Sarpras','spDistribusiSimpan',dist)).row;
assert.equal(d.status,'Tercatat');
no(sarCall('Sarpras','spDistribusiSimpan',dist));
const data=ok(sarCall('Sarpras','spFinalData')),aset=data.aset.find(x=>x.id===d.asetId);
assert.equal(aset.jumlah,'2');
assert.equal(aset.lokasi,'7A');
assert.equal(data.aset.filter(x=>x.id===d.asetId).length,1);
ok(sarCall('Sarpras','spKibSimpan',{id:aset.id,kelompok:'B – Peralatan dan mesin',register:'REG-UJI-01',nilai:'190000'}));
ok(sarCall('Sarpras','spLabelSimpan',{id:'spluji1',asetId:aset.id,label:'UJI-1'}));
ok(sarCall('Sarpras','spLabelSimpan',{id:'spluji2',asetId:aset.id,label:'UJI-2'}));
no(sarCall('Sarpras','spLabelSimpan',{id:'spluji3',asetId:aset.id,label:'UJI-3'}));
no(sarCall('Sarpras','upsert',{table:'aset',rows:[{...aset,jumlah:'1',baik:'1'}]}));
const o=ok(sarCall('Sarpras','spOpnameSimpan',{id:'spouji1',asetId:aset.id,snapshot:JSON.stringify(ctx.spfSnapshot_(aset)),tanggal:today,baik:'1',ringan:'0',berat:'0',catatan:'Selisih satu'})).row;
assert.equal(o.status,'Perlu rekonsiliasi');
no(sarCall('Sarpras','spOpnameReview',{id:o.id,status:'Ditinjau – selisih terbuka',catatan:'Uji'}));
no(sarCall('Kepala Sekolah','spOpnameReview',{id:o.id,status:'Direkonsiliasi',catatan:'Belum cocok'}));
ok(sarCall('Kepala Sekolah','spOpnameReview',{id:o.id,status:'Ditinjau – selisih terbuka',catatan:'Periksa ulang'}));
assert.equal(ok(sarCall('Sarpras','spFinalData')).aset.find(x=>x.id===aset.id).jumlah,'2');
console.log('Sarpras: alur kebutuhan sampai distribusi, KIB, label, dan opname lulus di emulator');


/* Kesiswaan: penempatan rombel tidak menimpa anggota, MPLS dan pembinaan terotorisasi. */
ctx.upsert_('siswa',[{id:'ks-uji1',nis:'KSU1',nama:'Uji Kelas 1',jk:'L',kelas:'7A',status:'Aktif'},{id:'ks-uji2',nis:'KSU2',nama:'Uji Kelas 2',jk:'P',kelas:'7A',status:'Aktif'}],'uji');
ctx.upsert_('rombel',[{id:'ks-r1',tp:'2027/2028',nama:'8A'},{id:'ks-r2',tp:'2027/2028',nama:'8B'}],'uji');
no(sarCall('Guru','ksBagiData',{tp:'2027/2028'}));
const kp={tp:'2027/2028',tujuan:['ks-r1','ks-r2'],kapasitas:1,pisah:[['ks-uji1','ks-uji2']],kunci:[{siswaId:'ks-uji1',rombelId:'ks-r1'}],rows:[{siswaId:'ks-uji1',rombelId:'ks-r1'},{siswaId:'ks-uji2',rombelId:'ks-r2'}]};
no(sarCall('Guru','ksBagiTerap',kp));
no(sarCall('Kesiswaan','ksBagiTerap',{...kp,rows:[{siswaId:'ks-uji1',rombelId:'ks-r2'},{siswaId:'ks-uji2',rombelId:'ks-r1'}]}));
assert.equal(ok(sarCall('Kesiswaan','ksBagiTerap',kp)).baru,2);
assert.equal(ok(sarCall('Kesiswaan','ksBagiTerap',kp)).baru,0);
assert.equal(ctx.baca_('siswa').find(s=>s.id==='ks-uji1').kelas,'7A');
no(sarCall('Kesiswaan','ksBagiTerap',{...kp,kunci:[],rows:[{siswaId:'ks-uji1',rombelId:'ks-r2'},{siswaId:'ks-uji2',rombelId:'ks-r1'}]}));
const mg={id:'mpluji1',jenis:'Kelompok',judul:'Kelompok uji',pj:'Pembimbing',anggota:['ks-uji1'],status:'Direncanakan'};
no(sarCall('Guru','ksMplsSimpan',{row:mg}));
ok(sarCall('Kesiswaan','ksMplsSimpan',{row:mg}));
no(sarCall('Kesiswaan','ksMplsSimpan',{row:{...mg,id:'mpluji2'}}));
const bp={id:'kbnuji1',siswaId:'ks-uji1',kategori:'Kehadiran',tanggal:today,tindakan:'Pemantauan kehadiran',pj:'Wali',status:'Direncanakan'};
no(sarCall('Guru','ksBinaSimpan',{row:bp}));
ok(sarCall('Kesiswaan','ksBinaSimpan',{row:bp}));
assert.equal(ok(sarCall('Guru','getAll',{tabel:['ksBina']})).data.ksBina.length,0);
console.log('Kesiswaan: penempatan, kunci, MPLS dan akses pembinaan lulus di emulator');


/* BK: berkas kasus privat, persetujuan dan distribusi administratif terpisah. */
const bkc={id:'bkcuji1',tanggal:today,kategori:'Uji',judul:'Kasus uji',kronologi:'KRONOLOGI RAHASIA UJI',siswa:[{id:'ks-uji1',peran:'Siswa terkait'},{id:'ks-uji2',peran:'Saksi'}],status:'Terbuka'};
no(sarCall('Admin Sistem','bkKasusSimpan',{row:bkc}));
ok(sarCall('BK','bkKasusSimpan',{row:bkc}));
no(sarCall('Kepala Sekolah','bkBerkasData'));
no(sarCall('Admin Sistem','bkBerkasData'));
assert.equal(ok(sarCall('BK','bkBerkasData')).kasus.find(x=>x.id===bkc.id).id,bkc.id);
const safe=ok(sarCall('Admin Sistem','getAll',{tabel:['bkKasus','bkTahap','bkBukti','bkTerusan','bkRingkas']})).data;
assert.ok(!JSON.stringify(safe).includes('KRONOLOGI RAHASIA UJI'));
assert.equal(safe.bkKasus,undefined);
no(sarCall('BK','bkKasusSimpan',{row:{...bkc,versi:'1',status:'Selesai',hasil:'Selesai'}}));
ok(sarCall('BK','bkTahapSimpan',{row:{id:'bktuji1',kasusId:bkc.id,tanggal:today,jenis:'Penyelesaian',uraian:'Uji',hasil:'Uji hasil'}}));
ok(sarCall('BK','bkKasusSimpan',{row:{...bkc,versi:'1',status:'Selesai',hasil:'Selesai'}}));
const bd={id:'bkduji1',kasusId:bkc.id,siswaId:'ks-uji1',tanggal:today,jenis:'Surat peringatan (SP)',tujuan:'TU',nomor:'UJI-SP-1',ringkasan:'Ringkasan administratif uji',tindakan:'Pantau',status:'Diajukan',klarifikasiSah:true};
ok(sarCall('BK','bkTerusanSimpan',{row:bd}));
assert.equal(ok(sarCall('TU','bkTerusanData')).rows.length,0);
no(sarCall('Admin Sistem','bkTerusanData'));
no(sarCall('BK','bkTerusanSimpan',{row:{id:bd.id,versi:'1',status:'Disetujui',review:'Uji'}}));
ok(sarCall('Kepala Sekolah','bkTerusanSimpan',{row:{id:bd.id,versi:'1',status:'Disetujui',review:'Uji'}}));
no(sarCall('BK','bkTerusanSimpan',{row:{id:bd.id,versi:'2',status:'Diteruskan'}}));
ok(sarCall('BK','bkTerusanSimpan',{row:{id:bd.id,versi:'2',status:'Diteruskan',ttdRef:'VALIDASI UJI'}}));
const delivered=ok(sarCall('TU','bkTerusanData')).rows.find(x=>x.id===bd.id);
assert.ok(delivered);
assert.equal(delivered.kasusId,undefined);
assert.ok(!JSON.stringify(delivered).includes('KRONOLOGI RAHASIA UJI'));
assert.ok(!ok(sarCall('Kurikulum','bkTerusanData')).rows.some(x=>x.id===bd.id));
ok(sarCall('TU','bkTerusanSimpan',{row:{id:bd.id,versi:'3',status:'Diterima',hasilTerima:'Diterima'}}));
ok(sarCall('TU','bkTerusanSimpan',{row:{id:bd.id,versi:'4',status:'Ditindaklanjuti',hasilTerima:'Uji selesai'}}));
no(sarCall('BK','bkTerusanSimpan',{row:{...bd,id:'bkduji2',jenis:'Pernyataan orang tua – permohonan mutasi',nomor:'',status:'Diajukan'}}));
assert.equal(ctx.baca_('siswa').find(x=>x.id==='ks-uji1').status,'Aktif');
console.log('BK: kasus privat, penyelesaian, SP, persetujuan dan penerimaan bidang diuji di emulator');


/* Format surat BK: SP 1–3, verifikasi fakta, nomor, tanda tangan dan kompatibilitas dokumen lama. */
for(const j of ['SP 1','SP 2','SP 3']){
 const p={...bd,id:'bkdfmt'+j.slice(-1),jenis:j,nomor:'UJI-FMT-'+j.slice(-1)};
 no(sarCall('BK','bkTerusanSimpan',{row:{...p,klarifikasiSah:false}}));
 no(sarCall('BK','bkTerusanSimpan',{row:{...p,klarifikasiSah:true,nomor:''}}));
 ok(sarCall('BK','bkTerusanSimpan',{row:{...p,klarifikasiSah:true}}));
 ok(sarCall('Kepala Sekolah','bkTerusanSimpan',{row:{id:p.id,versi:'1',status:'Disetujui',review:'Uji'}}));
 no(sarCall('BK','bkTerusanSimpan',{row:{id:p.id,versi:'2',status:'Diteruskan'}}));
}
no(sarCall('BK','bkTerusanSimpan',{row:{...bd,id:'bkdfmtsaksi',jenis:'SP 1',siswaId:'ks-uji2',klarifikasiSah:true}}));
console.log('BK: format SP 1–3, klarifikasi, nomor dan tanda tangan diperiksa');

// Simulasi Drive tanpa akses jaringan. Setelan bisa berubah setelah unggah.
{
  const owner={getEmail:()=> 'pemilik@example.invalid'};
  const other={getEmail:()=> 'lain@example.invalid'};
  const item=id=>({
    getId:()=>id, getOwner:()=>owner, access:'PRIVATE', editors:[], viewers:[],
    getSharingAccess(){return this.access;}, getEditors(){return this.editors;},
    getViewers(){return this.viewers;}
  });
  const folder=item('folder-uji'), file=item('file-uji');
  let parent=folder, reads=0, writes=0;
  file.getParents=()=>{
    let available=true;
    return {hasNext:()=>available,next:()=>{available=false;return parent;}};
  };
  folder.createFile=blob=>{writes++;file.getBlob=()=>{reads++;return blob;};return file;};
  ctx.DriveApp={Access:{PRIVATE:'PRIVATE'},createFolder:()=>folder,
    getFolderById:id=>{assert.equal(id,folder.getId());return folder;},
    getFileById:id=>{assert.equal(id,file.getId());return file;}};
  Object.assign(ctx.Utilities,{base64Decode:s=>Buffer.from(s,'base64'),
    base64Encode:b=>Buffer.from(b).toString('base64'),newBlob:b=>({getBytes:()=>b})});
  const bukti={id:'bkbujites',kasusId:bkc.id,nama:'uji.pdf',judul:'Dokumen fiktif',
    mime:'application/pdf',data:Buffer.from('%PDF-1.4 UJI').toString('base64')};
  const upload=()=>sarCall('BK','bkBuktiUnggah',bukti);
  const buka=role=>sarCall(role,'bkBuktiBuka',{id:bukti.id});
  folder.access='LINK';
  assert.match(upload().error,/tidak privat/);
  assert.equal(writes,0);
  folder.access='PRIVATE';
  assert.equal(ok(upload()).row.fileId,undefined);
  ok(upload());
  assert.equal(writes,1);
  assert.equal(ok(sarCall('BK','bkBerkasData')).bukti[0].fileId,undefined);
  const kedua=(action,p={})=>call({...akun('BK KEDUA'),action,...p});
  assert.equal(ok(kedua('bkBerkasData')).bukti.length,0);
  no(kedua('bkBuktiBuka',{id:bukti.id}));
  no(kedua('bkBuktiUnggah',bukti));
  for(const role of ['Admin Sistem','Kepala Sekolah','TU','Wali Kelas'])no(buka(role));
  for(const obj of [folder,file]){
    for(const key of ['viewers','editors','access']){
      const before=obj[key];
      obj[key]=key==='access'?'LINK':[other];
      assert.match(buka('BK').error,/tidak privat/);
      obj[key]=before;
    }
  }
  parent=item('lain');
  assert.match(buka('BK').error,/di luar folder/);
  assert.equal(reads,0);
  parent=folder;
  assert.equal(ok(buka('BK')).data,bukti.data);
  assert.equal(reads,1);
  console.log('BK: lampiran privat dan perubahan akses lulus di simulasi Drive');
}

{
  const doc={...bd,id:'bkdujirevisi',jenis:'Laporan tindak lanjut',nomor:''};
  const proses=(role,versi,status,review='Catatan fiktif')=>sarCall(role,'bkTerusanSimpan',
    {row:{id:doc.id,versi:String(versi),status,review}});
  const ks='Kepala Sekolah';
  ok(sarCall('BK','bkTerusanSimpan',{row:doc}));
  no(proses(ks,1,'Revisi',''));
  no(proses('TU',1,'Disetujui'));
  ok(proses(ks,1,'Revisi'));
  no(proses(ks,1,'Disetujui'));
  no(proses('BK',2,'Diteruskan'));
  ok(sarCall('BK','bkTerusanSimpan',{row:{...doc,versi:'2',ringkasan:'Sudah direvisi'}}));
  no(proses(ks,1,'Disetujui'));
  ok(proses(ks,3,'Ditolak'));
  no(proses('BK',4,'Diteruskan'));
  no(proses(ks,4,'Disetujui'));
  assert.ok(!ok(sarCall('TU','bkTerusanData')).rows.some(r=>r.id===doc.id));
  console.log('BK: revisi, pengajuan ulang, versi lama dan penolakan lulus');
}

{
 const row={...bp,id:'kbnrujuk1',kategori:'Rujukan BK'};
 no(sarCall('Guru','ksBinaSimpan',{row}));
 ok(sarCall('Kesiswaan','ksBinaSimpan',{row}));
 const tabel=['siswa','ksBina','anggota','rombel','presensi','tatib','prestasi','bk'];
 const data=ok(sarCall('BK','getAll',{tabel})).data;
 for(const key of tabel)assert.ok(Array.isArray(data[key]),key);
 assert.ok(data.ksBina.some(r=>r.id===row.id));
 assert.ok(!JSON.stringify(data).includes('KRONOLOGI RAHASIA UJI'));
 console.log('Dashboard BK: rujukan umum dan akses data lulus');
}

{
 const get=()=>ok(sarCall('Wali Kelas','waliKendali')).data;
 no(sarCall('Guru','waliKendali'));
 no(sarCall('BK','waliKendali'));
 const waliId=ok(sarCall('Wali Kelas','getAll',{tabel:['rombel']})).id;
 const tp='2026/2027';
 ctx.upsert_('rombel',[{id:'uji-wali',tp,nama:'7A',waliId}],'uji');
 ctx.upsert_('siswa',[{id:'luar',nama:'KELAS LAIN',kelas:'7Z',status:'Aktif'}],'uji');
 ctx.upsert_('nilai',[{id:'uji-nilai',tp,sem:'Ganjil',rombelId:'uji-wali',mapelId:'ipa',data:JSON.stringify({v:{'ks-uji1':[67],luar:[99]}})}],'uji');
 const d=get();
 assert.ok(d.siswa.some(x=>x.id==='ks-uji1'));
 assert.ok(!JSON.stringify(d).includes('KELAS LAIN'));
 assert.ok(!JSON.stringify(d).includes('KRONOLOGI RAHASIA UJI'));
 assert.equal(d.nilai.find(x=>x.rid==='uji-wali').v.luar,undefined);
 const row={...bp,id:'kbnwaliuji',kategori:'Rujukan BK'};
 ok(sarCall('Wali Kelas','ksBinaSimpan',{row}));
 assert.ok(get().bina.some(x=>x.id===row.id));
 no(sarCall('Wali Kelas','ksBinaSimpan',{row:{...row,id:'kbnluar',siswaId:'luar'}}));
 console.log('Kendali kelas: batas rombel, nilai dan rujukan lulus');
}

{
 const tp='2026/2027';
 const save=(row,role='Kesiswaan')=>sarCall(role,'ksAgendaSimpan',{row});
 const proposal={id:'alkag1',jenis:'Izin kegiatan siswa',judul:'Pentas uji',isi:'Simulasi'};
 const route=(role,row)=>sarCall(role,'upsert',{table:'alur',rows:[row]});
 ok(route('OSIS',proposal));
 ctx.upsert_('proker',[{id:'pruji',tp,nama:'Kesenian',status:'Rencana'}],'uji');
 const plan={id:'kaguji',judul:'Pentas uji',jenis:'OSIS',sumber:'pruji',status:'Rencana',tanggal:'2026-07-01',lokasi:'Aula',target:'10',anggaran:'0',pj:'Pembina',izin:proposal.id};
 for(const role of ['Guru','Wali Kelas','BK','OSIS','Kepala Sekolah'])no(save(plan,role));
 no(save({...plan,target:'-3'}));
 no(save({...plan,sumber:'tidakada'}));
 const draft=ok(save(plan)).row;
 no(save({...plan,id:'kaglain'}));
 no(save({...draft,status:'Selesai'}));
 const start={...draft,status:'Berjalan'};
 no(save(start));
 ok(route('Kesiswaan',{id:proposal.id,status:'Disetujui',tahap:'1'}));
 no(save(start));
 ok(route('Kepala Sekolah',{id:proposal.id,status:'Disetujui',tahap:'2'}));
 const running=ok(save(start)).row;
 no(save(start));
 no(save({...running,status:'Selesai'}));
 no(save({...running,anggaran:'500'}));
 const complete={...running,status:'Selesai',hasil:'Sesuai',peserta:'9',biaya:'0',lanjut:'Evaluasi',lpj:'LPJ uji'};
 ok(save(complete));
 const read=role=>ok(sarCall(role,'getAll',{tabel:['ksAgenda']})).data.ksAgenda;
 assert.equal(read('Kepala Sekolah')[0].status,'Selesai');
 assert.equal(read('Guru').length,0);
 const cancel=ok(save({...plan,jenis:'Kesiswaan',id:'kagdua',izin:''})).row;
 no(save({...cancel,status:'Batal'}));
 ok(save({...cancel,status:'Batal',hasil:'Cuaca'}));
 console.log('Agenda: peran, izin dua tahap, versi, anggaran, LPJ dan pembatalan lulus');
}
{
 const row=ok(sarCall('Kesiswaan','ksAgendaSimpan',{row:{id:'kagauto',jenis:'Kesiswaan',judul:'Uji izin',tanggal:'2026-08-01',lokasi:'Aula',pj:'Tim',target:'25',anggaran:'1000',status:'Rencana'}})).row;
 const p={id:row.id,versi:row.versi,judul:row.judul,isi:'Simulasi'};
 no(sarCall('Guru','ksAgendaIzin',p));
 const linked=ok(sarCall('Kesiswaan','ksAgendaIzin',p)).row;
 no(sarCall('Kesiswaan','ksAgendaIzin',p));
 const requests=ok(sarCall('Kepala Sekolah','getAll',{tabel:['alur']})).data.alur.filter(x=>x.id===linked.izin);
 assert.equal(requests.length,1);
 assert.equal(requests[0].status,'Diajukan');
 console.log('Izin agenda tertaut sekali');
}

{
 const period={rid:'uji-wali',tp:'2026/2027',sem:'Ganjil'};
 const read=(role,p=period)=>sarCall(role,'raporBaca',p);
 const save=(role,p)=>sarCall(role,'raporSimpan',p);
 const data={mapel:[{nama:'IPA',nilai:'0',capaian:'Sampel'}],eks:[],sakit:'0'};
 const payload={...period,version:'',meta:{fase:'D'},rows:[{sid:'ks-uji1',data}]};
 no(read('Guru'));no(read('BK'));no(read('Wali Kelas',{...period,rid:'ks-r1'}));
 no(save('Kepala Sekolah',payload));
 no(save('Wali Kelas',{...payload,rows:[{sid:'luar',data}]}));
 no(save('Wali Kelas',{...payload,rows:[...payload.rows,...payload.rows]}));
 no(save('Wali Kelas',{...payload,rows:[{sid:'ks-uji1',data:{...data,mapel:[{nama:'IPA',nilai:101}]}}]}));
 const v=ok(save('Wali Kelas',payload)).version;
 no(save('Kurikulum',payload));
 assert.equal(ok(read('Kepala Sekolah')).rows.find(x=>x.sid).data.mapel[0].nilai,'0');
 data.mapel[0].nilai='92';
 ok(save('Kurikulum',{...payload,version:v}));
 assert.equal(ok(read('Wali Kelas')).rows.find(x=>x.sid).data.mapel[0].nilai,'92');
 assert.equal(ok(sarCall('Guru','getAll',{tabel:['raporSemester']})).data.raporSemester,undefined);
 console.log('Rapor semester: akses, versi, validasi dan penyimpanan lulus');
}

{
 const t='2026-12-14',tp='2026/2027',sem='Ganjil',gid=idOf('Guru'),wid=idOf('Wali Kelas');
 const fmt=ctx.Utilities.formatDate;
 ctx.Utilities.formatDate=(d,z,f)=>f==='yyyy-MM-dd'?t:fmt(d,z,f);
 const seed=(k,rows)=>ctx.upsert_(k,rows,'uji');
 seed('config',[{id:'tp',value:tp},{id:'sem',value:sem}]);
 seed('rombel',[{id:'jp-r',nama:'7 Uji',waliId:wid,tp}]);
 seed('siswa',['jp-a','jp-b'].map(id=>({id,kelas:'7 Uji',nama:id})));
 const jadwal=[3,4].map(jam=>({id:'jp-'+jam,tp,sem,hari:'Senin',jam:String(jam),rombelId:'jp-r',mapelId:'jp-m',guruId:gid}));
 seed('jadwal',jadwal);
 const harian={id:t+'|jp-a',tanggal:t,siswaId:'jp-a',kelas:'7 Uji',status:'S'};
 const tulis=(r,row)=>call({...akun(r),action:'upsert',table:'presensi',rows:[row]});
 assert(!tulis('Guru',harian).ok);
 assert(!tulis('Wali Kelas',{...harian,kelas:'8C'}).ok);
 assert(tulis('Wali Kelas',harian).ok);
 const req={action:'konfirmasiJP',tp,sem,tanggal:t,rid:'jp-r',mid:'jp-m',jam:[3,4],versi:['',''],dasar:[['jp-a','S'],['jp-b','']],ubah:[]};
 const send=(o={},r='Guru')=>call({...akun(r),...req,...o});
 assert(!send({},'Wali Kelas').ok);
 for(const o of [{jam:[3,5]},{dasar:[]},{ubah:[['luar','X']]},{mid:'lain'},{tanggal:'2026-12-15'}])assert(!send(o).ok);
 const ok=send();assert(ok.ok,ok.error);assert.equal(ok.rows.length,2);
 assert.equal(ok.rows[0].absen,'[["jp-a","S"]]');assert(!send().ok);
 const fix=send({jam:[4],versi:['1'],ubah:[['jp-a','H'],['jp-b','X']]});
 assert(fix.ok,fix.error);assert.equal(fix.rows[0].absen,'[["jp-b","X"]]');
 const cek=call({...akun('Kurikulum'),action:'getAll',tabel:['presensi','konfirmasiJP']}).data;
 assert.equal(cek.presensi.find(x=>x.id===harian.id).status,'S');
 assert.equal(cek.konfirmasiJP.find(x=>x.id===t+'|jp-r|3').absen,ok.rows[0].absen);
 seed('absenGuru',[{id:t+'|'+gid,tanggal:t,guruId:gid,status:'Izin'}]);
 const g={jam:[3],versi:['1']};assert(!send(g).ok);
 const pengganti={...jadwal[0],id:t+'|jp-r|3',tanggal:t,penggantiId:wid};
 const assign=rows=>call({...akun('Kurikulum'),action:'upsert',table:'pengganti',rows});
 assert(!assign([{...pengganti,penggantiId:gid}]).ok);
 const kedua={...pengganti,id:t+'|jp-lain|3',rombelId:'jp-lain'};
 seed('jadwal',[{...jadwal[0],id:'jp-2',rombelId:'jp-lain'}]);
 assert(!assign([pengganti,kedua]).ok);
 const assigned=assign([pengganti]);assert(assigned.ok,assigned.error);
 assert(!assign([kedua]).ok);
 seed('perangkat',[{id:'privat',tp,sem,guruId:gid,items:'{}'}]);
 assert(!call({...akun('Wali Kelas'),action:'getAll',tabel:['perangkat']}).data.perangkat.some(x=>x.id==='privat'));
 assert(send(g,'Wali Kelas').ok);
 const monitor=(role,o={})=>call({...akun(role),action:'pantauJP',tanggal:t,tp,sem,...o});
 assert(!monitor('Guru').ok);
 assert(!monitor('Wali Kelas').ok);
 assert(!monitor('Kurikulum',{sem:'Genap'}).ok);
 assert(!monitor('Kurikulum',{tanggal:'2026-12-13'}).ok);
 for(const role of ['Kurikulum','Kepala Sekolah','Admin Sistem']){
   const r=monitor(role);
   assert(r.ok,r.error);
   assert.deepEqual(Object.keys(r.data).sort(),['absenGuru','konfirmasiJP','pengganti']);
   assert.equal(r.data.konfirmasiJP.length,2);
   assert.equal(r.data.pengganti[0].penggantiId,wid);
   assert(r.data.absenGuru.some(x=>x.guruId===gid));
 }
 console.log('Presensi JP, koreksi terpisah, wali, pengganti dan versi lulus');
}
