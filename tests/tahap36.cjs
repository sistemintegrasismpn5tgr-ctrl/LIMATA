// 67 identitas fiktif. Tidak membaca data pegawai sekolah.
const {ctx,call}=require('./emulator.cjs'),assert=require('node:assert/strict');
const seed=(t,r)=>ctx.upsert_(t,r,'Uji');
const akun=Array.from({length:67},(_,i)=>({id:'f'+i,nama:'Pegawai Uji '+i,aktif:'1',
  jenis:i<59?'Guru':'Tendik',peran:i<30?'Guru, Wali Kelas':i<58?'Guru':i<62?'TU':''}));
akun[0].peran='Admin Sistem, Guru, Wali Kelas';
akun[1].peran='Kepala Sekolah, Sarpras';
akun[2].peran='Guru, Wali Kelas, TU';
akun[58].peran='Lab IPA';
for(const x of akun.slice(0,2))x.pinHash=ctx.hash_(x.id,'639184');
const tugas={f2:['kepegawaian'],f59:['bos','bop'],f60:['dapodik'],f61:['kesiswaan','persuratan']};
seed('users',akun);
seed('config',[{id:'subTU',value:JSON.stringify({tugas,koordinator:''})}]);
seed('pengajuan',Array.from({length:9},(_,i)=>({id:'q'+i,userId:'f'+(i+3),peran:i<6?'BK':'Bendahara',status:'Menunggu',pengaju:akun[0].nama})));
const req=(action,extra={},user='f0',pin='639184')=>call({action,user,pin,...extra});
const {calon}=req('terbitKartu');
assert.equal(calon.length,60);
assert(!calon.some(x=>+x.id.slice(1)>=62));
assert(!req('terbitKartu',{pilih:[...calon,calon[0]]}).ok);
assert(!req('terbitKartu',{pilih:[akun[65]]}).ok);
assert(!req('terbitKartu',{},'f1').ok);
const {pin}=req('terbitKartu',{pilih:calon});
assert.equal(pin.length,60);
assert(pin.every(x=>/^\d{6}$/.test(x.pin)));
assert.equal(req('terbitKartu').calon.length,0);
assert.equal(ctx.baca_('users').filter(x=>x.pinHash).length,62);
assert(!req('terbitKartu',{pilih:calon}).ok);
for(const x of pin){
 const change=baru=>req('gantiPin',{baru},x.id,x.pin);
 assert(req('getAll',{},x.id,x.pin).wajibGanti);
 assert(!change(x.pin).ok);
 assert(change('639184').ok);
 assert(x.pin==='639184'||!change('639185').ok);
}
const putus=i=>({id:'q'+i,setuju:true});
assert(!req('putusPengajuan',putus(0)).ok);
for(let i=0;i<9;i++){
 const putusan=req('putusPengajuan',putus(i),'f1');assert(putusan.ok);
 // Peran BK mematikan PIN lama; KS menerima PIN sementara untuk diserahkan langsung.
 if(i<6){const b=putusan.pin[0];assert(!req('getAll',{},b.id).ok);assert(req('gantiPin',{baru:'639184'},b.id,b.pin).ok);}
 assert(!req('putusPengajuan',putus(i),'f1').ok);
 assert(req('getAll',{tabel:['config']},'f'+(i+3)).peran.includes(i<6?'BK':'Bendahara'));
}
seed('gaji',[{id:'uji',pegawaiId:'f3',status:'Draf'}]);
seed('suratTU',[{id:'uji'}]);seed('siswaAdm',[{id:'uji'}]);seed('dapodikCek',[{id:'uji'}]);
const cek=()=>{
 for(const [user,bidang] of Object.entries(tugas)){
  const d=req('getAll',{tabel:['users','gaji','suratTU','siswaAdm','dapodikCek']},user).data;
  for(const [t,k] of Object.entries({gaji:'kepegawaian',suratTU:'persuratan',siswaAdm:'kesiswaan',dapodikCek:'dapodik'}))
    assert.equal(d[t].length,Number(bidang.includes(k)),user+' '+k);
  assert(!d.users.some(x=>'pinHash' in x ));
 }
};
cek();
tugas.f2=[];tugas.f60.push('kepegawaian');
seed('config',[{id:'subTU',value:JSON.stringify({tugas})}]);cek();
seed('users',[{id:'d1',nama:'Nama Ganda',peran:'Guru'},{id:'d2',nama:'nama  ganda',peran:'Guru'},
 {id:'d3',nama:'Nomor A',peran:'Guru',nip:'123456789012345678'},{id:'d4',nama:'Nomor B',peran:'Guru',nip:'123456789012345678'}]);
assert.equal(req('terbitKartu').calon.length,0);
assert(!ctx.baca_('log').some(l=>/PIN \d{6}|639184/.test(l.ket)));
console.log('Lulus · 62 akun dari 67, 60 aktivasi baru, 5 tanpa akun, 9 keputusan KS, duplikat, 4 profil TU dan alih akses gaji.');
seed('siswa',['s1','s2'].map(id=>({id,nama:'Uji '+id,kelas:'7A',status:'Aktif'})));
const simpan=rows=>req('upsert',{table:'presensi',rows});
const p={id:'2026-12-14|s1',tanggal:'2026-12-14',siswaId:'s1',kelas:'7A',status:'I',dasar35:''};
{const r=simpan([p]);assert.ok(r.ok,r.error);}
{const r=simpan([p]);assert.ok(r.ok,r.error);}
assert.equal(ctx.baca_('presensi').length,1);
const lain={...p,id:'2026-12-14|s2',siswaId:'s2'};
const beda=simpan([lain,{...p,status:'S'}]);
assert.equal(beda.bentrok,p.id);
assert.equal(ctx.baca_('presensi').length,1);
assert.ok(simpan([{...p,status:'S',dasar35:JSON.stringify(['I','',''])}]).ok);
assert.equal(ctx.baca_('presensi')[0].status,'S');
console.log('Kirim ulang, deteksi bentrok sebelum menulis dan konfirmasi ulang lulus.');
