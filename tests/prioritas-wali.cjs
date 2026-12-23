/* Prioritas wali kelas: server autentikasi, bukan sekadar tombol. */
const {ctx,call}=require('./emulator.cjs'),assert=require('node:assert/strict');
const tp='2026/2027',sem='Ganjil',tanggal='2026-12-14',pin='846271';
const seed=(t,rows)=>ctx.upsert_(t,rows,'Uji sintetis');
const roles={wali:'Wali Kelas',wali2:'Wali Kelas',piket:'Guru',piket2:'Guru',kur:'Kurikulum'};
seed('config',[{id:'tp',value:tp},{id:'sem',value:sem}]);
seed('users',Object.entries(roles).map(([id,peran])=>({id,nama:'UJI '+id,aktif:'1',jenis:'Guru',peran,pinHash:ctx.hash_(id,pin)})));
seed('rombel',[{id:'r1',nama:'7A',tp,waliId:'wali'},{id:'r2',nama:'7B',tp,waliId:'wali2'}]);
seed('siswa',['s1','s2','s3'].map(id=>({id,nama:id,kelas:'7A',status:'Aktif'})));
seed('tt',['piket','piket2'].map(id=>({id:'t'+id,tp,sem,guruId:id,kategori:'Piket Harian',jenis:'Piket Hari Senin'})));
const row=(siswaId,status='S')=>({id:tanggal+'|'+siswaId,tanggal,siswaId,kelas:'7A',status,pencatat:'PALSU',hapus:''});
const req=(id,rows)=>call({user:'UJI '+id,pin,action:'upsert',table:'presensi',rows});
const ok=r=>assert.equal(r.ok,true,r.error),no=r=>assert.equal(r.ok,false);
const read=id=>{ctx.MEMO_={};return ctx.baca_('presensi').find(x=>x.id===tanggal+'|'+id)};
ok(req('wali',[row('s1')]));
assert.equal(read('s1').pencatat,'UJI wali');
no(req('piket',[row('s1','A')]));
no(req('piket',[{...row('s1'),hapus:'1'}]));
no(req('wali2',[row('s1','A')]));
assert.equal(read('s1').status,'S');
ok(req('piket',[row('s2','A')]));
ok(req('piket',[row('s2','I')]));
no(req('piket2',[row('s2','S')]));
ok(req('wali',[row('s2','S')]));
assert.equal(read('s2').pencatat,'UJI wali');
no(req('piket',[row('s2','A')]));
assert.equal(read('s2').status,'S');
no(req('piket',[row('s3','A'),row('s1','A')]));
assert.equal(read('s3'),undefined);
ok(req('piket',[row('s3','A')]));
ok(req('piket',[{...row('s3'),hapus:'1'}]));
assert.equal(read('s3').hapus,'1');
ok(req('wali',[row('s3','S')]));
no(req('piket',[row('s3','A')]));
ok(req('kur',[row('s1','I')]));
assert.equal(read('s1').status,'I');
no(req('piket',[{...row('s1'),kelas:'7B'}]));
console.log('Lulus: prioritas wali, pelengkap piket, koreksi sendiri, identitas server, batch konflik, hak pengelola.');
/* Kiriman antrean (setelah luring): catatan wali yang lebih dulu masuk dilaporkan sebagai bentrok, bukan ditimpa. */
seed('siswa',['s4','s5'].map(id=>({id,nama:id,kelas:'7A',status:'Aktif'})));ctx.MEMO_={};
ok(req('wali',[row('s4','S')]));
{const r=req('piket',[{...row('s4','A'),dasar35:''}]);no(r);assert.equal(r.bentrok,tanggal+'|s4');assert.equal(r.terbaru.status,'S');}
no(req('piket',[{...row('s4','A'),dasar35:JSON.stringify(['S','',''])}]));assert.equal(read('s4').status,'S');
ok(req('piket',[{...row('s5','A'),dasar35:''}]));no(req('wali2',[{...row('s5','S'),dasar35:JSON.stringify(['A','',''])}]));
{const x=read('s5');assert.equal(x.pencatat,'UJI piket');}
console.log('Lulus: antrean presensi luring tidak menimpa catatan wali.');
