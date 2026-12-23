/* Buku nilai dua perangkat: simpanan dari versi lama ditolak, kirim ulang aman. Data fiktif. */
const {ctx,call}=require('./emulator.cjs'),a=require('node:assert/strict');
const tp='2026/2027',sem='Ganjil',pin='846271',id=[tp,sem,'r1','m1'].join('|');
const seed=(t,r)=>ctx.upsert_(t,r,'uji');
seed('config',[{id:'tp',value:tp},{id:'sem',value:sem}]);
seed('users',[{id:'g',nama:'UJI G',aktif:'1',peran:'Guru',pinHash:ctx.hash_('g',pin)}]);
seed('rombel',[{id:'r1',nama:'7A',tp}]);seed('siswa',[{id:'s1',nama:'Fiktif',kelas:'7A'}]);seed('anggota',[{id:'a1',siswaId:'s1',rombelId:'r1',tp}]);
seed('tugas',[{id:'t1',tp,sem,guruId:'g',rombelId:'r1',mapelId:'m1',jp:'3'}]);
const isi=n=>JSON.stringify({kol:[{n:'PH1',j:'SLM'}],v:{s1:[n]},desk:{}});
const simpan=(n,dasarN)=>call({user:'UJI G',pin,action:'upsert',table:'nilai',rows:[{id,tp,sem,rombelId:'r1',mapelId:'m1',guruId:'g',data:isi(n),hapus:'',dasarN}]});
const sidik=n=>ctx.sidikNilai_({data:isi(n)});
a.ok(simpan(70,'').ok);a.ok(simpan(70,'').ok,'kirim ulang identik');
a.ok(simpan(80,sidik(70)).ok);
const r=simpan(90,sidik(70));a.equal(r.ok,false);a.match(r.error,/perangkat lain/);
a.equal(JSON.parse(ctx.baca_('nilai')[0].data).v.s1[0],80);a.ok(simpan(90,sidik(80)).ok);
/* sidik di tampilan harus sama dengan server */
const src=require('fs').readFileSync(__dirname+'/../src/core.js','utf8').match(/const sidikNilai = .*/)[0];
const f=new Function(src+';return sidikNilai')();for(const n of [0,55,100])a.equal(f({data:isi(n)}),sidik(n));a.equal(f({data:JSON.parse(isi(5))}),sidik(5));
console.log('LULUS: buku nilai menolak simpanan dari versi lama dan aman dikirim ulang.');
