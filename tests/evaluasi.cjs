const {ctx,call}=require('./emulator.cjs'), assert=require('node:assert/strict');
const tp='2026/2027',sem='Ganjil',seed=(t,r)=>ctx.upsert_(t,r,'Uji');
const roles=['Kurikulum','Kepala Sekolah','Guru'];
seed('users',roles.map((peran,i)=>({id:'g'+i,nama:peran,jenis:'Guru',aktif:'1',peran,pinHash:ctx.hash_('g'+i,'482951')})));
seed('config',[{id:'tp',value:tp},{id:'sem',value:sem}]);
const req=(action,p={},i=0)=>call({tp,sem,user:roles[i],pin:'482951',action,...p});
const jadwal=Array.from({length:30},(_,i)=>['Senin','Selasa','Rabu','Kamis','Jumat'].flatMap(hari=>Array.from({length:hari==='Jumat'?5:9},(_,j)=>({tp,sem,id:[i,hari,j].join('|'),hari,jam:String(j+1),guruId:'g'+i,rombelId:'r'+i,mapelId:'m'})))).flat();
seed('jadwal',jadwal);
const args={no:0,mulai:'2026-07-01',data:ctx.paketJadwal_(jadwal)};
for(const i of [1,2])assert(!req('terbitJadwal',args,i).ok);
assert(!req('terbitJadwal',{...args,mulai:'2026-06-30'}).ok);
assert(!req('terbitJadwal',{...args,data:'[]'}).ok);
const hasil=req('terbitJadwal',args);
assert(hasil.ok,hasil.error);assert.equal(hasil.parts.length,13);
assert(!req('terbitJadwal',args).ok);
jadwal[0].guruId='g1';seed('jadwal',[jadwal[0]]);
const revisi=()=>req('terbitJadwal',{no:1,mulai:'2026-11-09',data:ctx.paketJadwal_(jadwal)});
assert(!revisi().ok);
jadwal[0].guruId='g40';seed('jadwal',[jadwal[0]]);
const hasil2=revisi();assert(hasil2.ok,hasil2.error);
for(const [t,g] of [['2026-11-02','g0'],['2026-11-09','g40']]){
 const arr=ctx.jadwalTanggal_(t,tp,sem);assert.equal(arr.length,1230);
 assert.equal(arr.find(x=>x.hari==='Senin'&&x.jam==='1'&&x.rombelId==='r0').guruId,g);
}
assert(!req('upsert',{table:'versiJadwal',rows:[{id:'x'}]}).ok);
seed('rombel',[{id:'r0',nama:'7A',tp}]);seed('siswa',[{id:'s1',nama:'Uji',kelas:'7A'},{id:'s2',nama:'Uji 2',kelas:'7A'}]);
seed('tugas',[jadwal[0]]);seed('mapel',[{id:'m',nama:'IPA'}]);
seed('raporSemester',['','s1','s2'].map(siswaId=>({id:'rs'+siswaId,tp,sem,rombelId:'r0',siswaId,data:JSON.stringify(siswaId?{mapel:[{nama:'IPA',nilai:'0',capaian:siswaId==='s1'?'Lengkap':''}]}:{tanggal:'2026-12-20'})})));
assert(!req('statusRaporKur',{},2).ok);
for(const i of [0,1]){
 const r=req('statusRaporKur',{},i);assert(r.ok,r.error);
 assert.deepEqual(r.rows,[{rid:'r0',jumlah:2,lengkap:1,tanggal:'2026-12-20'}]);
}
console.log('Lulus 1.230 JP, dua versi, penolakan bentrok, peran dan rekap rapor');
