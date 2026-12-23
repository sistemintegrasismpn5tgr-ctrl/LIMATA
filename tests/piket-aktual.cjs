/* T14.C — ketersediaan piket memakai tanggal, bukan mengubah roster. */
const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
const day={h:'Senin',team:[{id:'a',free:[1,2,3],teaches:0},{id:'b',free:[1,3],teaches:1},{id:'c',free:[2],teaches:2}],coverage:[2,2,2]};
const t='2026-12-21',before=JSON.stringify(day);
const absence=[{guruId:'a',tanggal:t},{guruId:'b',tanggal:'2026-12-22'},{guruId:'c',tanggal:t,hapus:'1'}];
const sub=[{penggantiId:'b',tanggal:t,jam:'1'},{penggantiId:'b',tanggal:t,jam:'1'},{penggantiId:'c',tanggal:t,jam:2,hapus:'1'},{penggantiId:'b',tanggal:'2026-12-22',jam:3},{penggantiId:'c',tanggal:t,jam:3}];
const ctx=vm.createContext({VIEWS:{},plJPBerlaku:()=>true,jadwalVersiPada:()=>[],jadwalPada:()=>[],S:{d:{}},BELUM:new WeakSet(),kurRentang:()=>['2026-07-01','2026-12-31'],hariLibur:()=>false,hariAktif:()=>['Senin'],jdPiketAuditAktif:()=>({days:[day]}),jdTarget:()=>({target:3}),jdTerpasang:()=>({target:3}),LS:{},live:k=>k==='absenGuru'?absence:k==='pengganti'?sub:[]});
vm.runInContext(fs.readFileSync('src/piket.js','utf8'),ctx);
const run=(d,ab,pg)=>JSON.parse(JSON.stringify(ctx.pkCakupanAktual(d,t,ab,pg)));
const q=run(day,absence,sub);
a.deepEqual(q.coverage,[0,1,1]);a.deepEqual(q.uncovered,[1]);a.equal(q.absent,1);a.equal(q.fullDay,0);
a.deepEqual(run(day,[],[]).coverage,[2,2,2]);a.equal(run(day,[],[]).fullDay,1);
a.deepEqual(run(day,day.team.map(g=>({guruId:g.id,tanggal:t})),[]).uncovered,[1,2,3]);
a.equal(JSON.stringify(day),before);
a.match(ctx.pkPanelCakupan(t),/belum tersedia/);
for(const k of ['jadwal','tt','absenGuru','pengganti','kalender','config','tugas'])ctx.S.d[k]=[];
ctx.BELUM.add(ctx.S.d.pengganti);a.match(ctx.pkPanelCakupan(t),/belum tersedia/);
ctx.S.d.pengganti=[];a.match(ctx.pkPanelCakupan(t),/JP tanpa petugas bebas: 1/);
a.match(ctx.pkPanelCakupan('2027-01-04'),/semester aktif/);
ctx.hariLibur=()=>true;a.match(ctx.pkPanelCakupan(t),/nonaktif/);
ctx.hariLibur=()=>false;ctx.jdTerpasang=()=>({target:2});a.match(ctx.pkPanelCakupan(t),/Jadwal pelajaran belum lengkap/);
ctx.jdPiketAuditAktif=()=>({days:[]});a.match(ctx.pkPanelCakupan(t),/belum ditetapkan/);
// Pengganti yang sedang dipilih dilepas secara simulasi, penugasan kelas lain tetap diperhitungkan.
a.equal(ctx.pkPetugasTerakhir(day,t,absence,sub,'r',2),'c');
a.equal(ctx.pkPetugasTerakhir(day,t,absence,sub,'r',1),'');
a.equal(ctx.pkPetugasTerakhir(day,t,absence,[{penggantiId:'b',tanggal:t,rombelId:'r',jam:1}],'r',1),'b');
a.equal(ctx.pkPetugasTerakhir(day,t,[],[],'r',1),'');
// Urutan kandidat sebenarnya: petugas terakhir tetap bisa dipilih, tetapi alternatif aman didahulukan.
ctx.jdTerpasang=()=>({target:3});ctx.jdPiketAuditAktif=()=>({days:[day]});
ctx.tpAktif=()=> '2026/2027';ctx.semAktif=()=> 'Ganjil';
ctx.live=k=> (k==='absenGuru'?absence:k==='pengganti'?[]:[]).filter(x=>x.hapus!=='1');
ctx.tugasAktif=()=> [{mapelId:'m',guruId:'c'}];ctx.jadwalAktif=()=>[];
ctx.guruList=()=> [{id:'c',nama:'C'},{id:'d',nama:'D'}];ctx.urutNama=(a,b)=>a.nama.localeCompare(b.nama);
// Sisakan C sebagai satu-satunya petugas bebas di JP2.
vm.runInContext(fs.readFileSync('src/kurikulum-lanjut.js','utf8'),ctx);
let candidates=ctx.kurKandidat(t,{guruId:'z',rombelId:'r',mapelId:'m',jam:2});
a.deepEqual(Array.from(candidates,g=>g.g.id),['d','c']);a.equal(candidates[1].risiko,true);
ctx.jdTerpasang=()=>({target:2});
candidates=ctx.kurKandidat(t,{guruId:'z',rombelId:'r',mapelId:'m',jam:2});
a.deepEqual(Array.from(candidates,g=>g.g.id),['c','d']);
console.log('LULUS: ketersediaan aktual, tanggal, hapus lunak, guru pengganti ganda, hari libur, semester, lazy loading dan jadwal kurang.');
