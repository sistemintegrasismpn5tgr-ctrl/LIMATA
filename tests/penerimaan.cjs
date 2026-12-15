// Data hanya di memori emulator. Setiap akun memakai satu peran.
const {ctx,call}=require('./emulator.cjs');
const tp='2026/2027',sem='Ganjil',tanggal='2026-12-14';
const fmt=ctx.Utilities.formatDate;
ctx.Utilities.formatDate=(d,z,f)=>f==='yyyy-MM-dd'?tanggal:fmt(d,z,f);
const seed=(t,r)=>ctx.upsert_(t,r,'Uji');
const roles=['Admin Sistem','Kurikulum','Guru','Wali Kelas','BK','Sarpras','Kesiswaan','Humas','TU','Kepala Sekolah'];
const users=roles.map((peran,i)=>({id:'u'+i,nama:'Simulasi '+peran,peran,jenis:'Guru',aktif:'1',pinHash:ctx.hash_('u'+i,'482951')}));
const kelas=Array.from({length:30},(_,i)=>({id:'r'+i,tp,nama:(7+Math.floor(i/10))+String.fromCharCode(65+i%10),waliId:i===0?'u3':''}));
seed('users',users);
seed('config',[{id:'tp',value:tp},{id:'sem',value:sem}]);
seed('rombel',kelas);
seed('mapel',[{id:'m',nama:'IPA',kode:'IPA'}]);
seed('siswa',kelas.map((r,i)=>({id:'s'+i,nama:'Murid contoh '+i,kelas:r.nama,status:'Aktif'})));
seed('lapWali',kelas.map((r,i)=>({id:'lw'+i,tp,sem,kelas:r.nama,data:JSON.stringify({kondisiSarana:{'Kursi siswa':'Tidak ada'},kasus:'PRIVAT-UJI'})})));
seed('tugas',[{id:'t0',rombelId:'r0',guruId:'u2',mapelId:'m',tp,sem,jp:'2'}]);
seed('jadwal',[3,4].map(j=>({id:'j'+j,tp,sem,hari:'Senin',jam:String(j),rombelId:'r0',mapelId:'m',guruId:'u2'})));
require('node:readline').createInterface({input:process.stdin}).on('line',s=>console.log(JSON.stringify(call(JSON.parse(s)))));
