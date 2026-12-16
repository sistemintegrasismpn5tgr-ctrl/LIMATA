// Data sintetis untuk spreadsheet simulasi, tanpa PIN atau referensi sekolah.
function dataUji32(kolom_,keBaris_){
const tp='2026/2027',sem='Ganjil',hari=['Senin','Selasa','Rabu','Kamis','Jumat'];
const rombel=Array.from({length:30},(_,i)=>({id:'r'+i,nama:(7+Math.floor(i/10))+String.fromCharCode(65+i%10),tp,waliId:'g'+i}));
const siswa=rombel.flatMap((k,i)=>Array.from({length:32},(_,j)=>({id:k.id+'-'+j,nama:'Simulasi '+k.nama+' '+String(j+1).padStart(2,'0'),kelas:k.nama,status:'Aktif'})));
const anggota=siswa.map((s,i)=>({id:'a'+i,siswaId:s.id,rombelId:rombel[Math.floor(i/32)].id,tp}));
const mapel=['Bahasa Indonesia','Matematika','Ilmu Pengetahuan Alam','Ilmu Pengetahuan Sosial','Bahasa Inggris','Pendidikan Pancasila','PJOK','Seni','Informatika','Pendidikan Agama','Bimbingan dan Konseling'].map((nama,i)=>({id:'m'+i,nama,kode:['B.Ind','MTK','IPA','IPS','B.Ing','PP','PJOK','Seni','TIK','Agama','BK'][i]}));
const users=Array.from({length:67},(_,i)=>{
 const peran=i<30?'Guru, Wali Kelas':i<60?'Guru':['Admin Sistem','Kurikulum','Kesiswaan','BK','TU','Sarpras','Kepala Sekolah'][i-60];
 return {id:'g'+i,nama:'Uji '+(i<60?'Guru '+(i+1):peran),jenis:i<60?'Guru':'Tendik',peran,aktif:'1'};
});
const jadwal=[],beban=new Map();
const pola=[[0,0,1,1,2,2,3,3,10],[6,6,6,4,4,5,5,0,0],[9,9,9,1,1,2,2,8,8],[3,3,0,0,4,4,1,1,5],[7,7,7,2,2]];
rombel.forEach((r,i)=>hari.forEach((h,k)=>pola[k].forEach((m,j)=>{
 const mapelId='m'+m,guruId='g'+((i+3*m)%30+(m%2)*30),rombelId=r.id;
 const id=[r.id,mapelId].join('-');
 if(!beban.has(id))beban.set(id,{id,tp,sem,guruId,mapelId,rombelId,jp:0});
 beban.get(id).jp++;
 jadwal.push({id:[r.id,k,j+1].join('-'),tp,sem,hari:h,jam:j+1,rombelId,guruId,mapelId});
})));
const config=[{id:'tp',value:tp},{id:'sem',value:sem},{id:'sekolah',value:'SIMULASI T11 • DATA FIKTIF'}];
const tt=[{id:'tt32',tp,sem,guruId:'g32',kategori:'Piket Harian',jenis:'Piket Hari Senin'}];
const data={config,users,rombel,mapel,siswa,anggota,tugas:[...beban.values()],tt,jadwal};
return Object.fromEntries(Object.entries(data).map(([t,list])=>[t,[kolom_(t),...list.map(o=>keBaris_(t,o))]]));
}
const {ctx}=require('../tests/emulator.cjs');
module.exports=dataUji32(ctx.kolom_,ctx.keBaris_);
Object.defineProperty(module.exports,'buatAcuan',{value:dataUji32});
if(require.main===module)console.log(JSON.stringify(module.exports));
