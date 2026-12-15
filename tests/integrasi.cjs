/* Backend pengujian lewat stdin. Kode yang diuji tetap doPost dari Code.gs. */
const {ctx,call,meter}=require('./emulator.cjs');
const assert=require('node:assert/strict');
const tanggal='2026-12-14',tp='2026/2027',sem='Ganjil';
const fmt=ctx.Utilities.formatDate;
ctx.Utilities.formatDate=(d,z,f)=>f==='yyyy-MM-dd'?tanggal:fmt(d,z,f);
const seed=(t,rows)=>ctx.upsert_(t,rows,'Uji lokal');
const kelas=Array.from({length:30},(_,i)=>({id:'r'+i,nama:(7+Math.floor(i/10))+String.fromCharCode(65+i%10),tp}));
const guru=kelas.map((_,i)=>({id:'g'+i,nama:'Guru '+i,peran:'Guru'}));
const users=[...guru,{id:'k',nama:'Wakasek Uji',peran:'Kurikulum'}];
seed('config',[{id:'tp',value:tp},{id:'sem',value:sem}]);
seed('users',users.map(u=>({...u,aktif:'1',jenis:'Guru',pinHash:ctx.hash_(u.id,'482951')})));
seed('rombel',kelas);
seed('mapel',[{id:'m',nama:'Matematika',kode:'MTK'}]);
const jamUji=process.argv.includes('--pulang')?[1,2,3,4,5,6,7,8,9]:[3,4];
seed('jadwal',kelas.flatMap((r,i)=>jamUji.map(j=>({id:r.id+'|'+j,tp,sem,hari:'Senin',jam:String(j),rombelId:r.id,guruId:guru[i].id,mapelId:'m'}))));
if(process.argv.includes('--pulang'))seed('tugas',kelas.map((r,i)=>({id:'t'+i,tp,sem,rombelId:r.id,guruId:guru[i].id,mapelId:'m',jp:'9'})));
const siswa=kelas.flatMap(r=>Array.from({length:32},(_,i)=>({id:r.id+'-'+i,nama:'Murid '+i,kelas:r.nama,status:'Aktif'})));
seed('siswa',siswa);
seed('presensi',kelas.map(r=>({id:tanggal+'|'+r.id+'-0',tanggal,siswaId:r.id+'-0',kelas:r.nama,status:'S'})));
function req(i){
 const r=kelas[i];
 return {action:'konfirmasiJP',user:guru[i].nama,pin:'482951',tp,sem,tanggal,rid:r.id,mid:'m',jam:[3,4],versi:['',''],ubah:[],
 dasar:siswa.filter(s=>s.kelas===r.nama).map(s=>s.id).sort().map(id=>[id,id===r.id+'-0'?'S':''])};
}
const pantau={action:'pantauJP',user:'Wakasek Uji',pin:'482951',tp,sem,tanggal};
if(process.argv.includes('--ukur')){
 const awal=call(pantau);assert(awal.ok,awal.error);
 function ukur(label,fn){
   const start={...meter},clock=performance.now();fn();
   console.log(label,JSON.stringify({ms:Math.round(performance.now()-clock),reads:meter.reads-start.reads,writes:meter.writes-start.writes,cells:meter.cells-start.cells}));
 }
 ukur('30 guru berurutan',()=>{for(let i=0;i<kelas.length;i++){const r=call(req(i));assert(r.ok,r.error);assert.equal(r.rows.length,2)}});
 assert.match(call(req(0)).error,/berubah/);
 const hasil=call(pantau);assert.equal(hasil.data.konfirmasiJP.length,kelas.length*2);
 console.log('Respons dashboard (byte)',Buffer.byteLength(JSON.stringify(hasil)));
 ukur('60 kali pantau cache hangat',()=>{for(let i=0;i<60;i++)assert.equal(call(pantau).data.konfirmasiJP.length,kelas.length*2)});
}else{
 require('node:readline').createInterface({input:process.stdin}).on('line',s=>console.log(JSON.stringify(call(JSON.parse(s)))));
}
