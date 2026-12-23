/* Uji penulisan jadwal melalui doPost pada emulator, tanpa data sekolah. */
const {ctx,call}=require('./emulator.cjs'),a=require('node:assert/strict');
const tp='2026/2027',sem='Ganjil',pin='846271';
const seed=(t,rows)=>ctx.upsert_(t,rows,'Uji sintetis');
seed('config',[{id:'tp',value:tp},{id:'sem',value:sem}]);
seed('users',[['k1','Kurikulum'],['k2','Kurikulum'],['g','Guru']].map(([id,peran])=>({id,nama:'UJI '+id,peran,jenis:'Guru',aktif:'1',pinHash:ctx.hash_(id,pin)})));
seed('rombel',['r1','r2','r3'].map(id=>({id,tp,nama:id})));
seed('tugas',['r1','r2','r3'].flatMap(rombelId=>['g1','g2'].map(guruId=>({id:rombelId+guruId,tp,sem,rombelId,guruId,mapelId:'m1',jp:'4'}))));
const row=(rombelId,jam,guruId='g1',hari='Senin')=>({id:[tp,sem,rombelId,hari,jam].join('|'),tp,sem,rombelId,jam:String(jam),hari,guruId,mapelId:'m1',hapus:''});
const req=(rows,user='k1')=>{
  ctx.MEMO_={};const prev=ctx.baca_('jadwal');
  return call({user:'UJI '+user,pin,action:'upsert',table:'jadwal',rows:rows.map(x=>({...x,_jadwalBase:x._jadwalBase??ctx.jadwalSnapshot_(prev.find(r=>r.id===x.id))}))});
};
const ok=r=>a.equal(r.ok,true,r.error),no=r=>a.equal(r.ok,false);
const get=()=>{ctx.MEMO_={};return ctx.baca_('jadwal').filter(x=>x.hapus!=='1')};
ok(req([row('r1',1),row('r1',2,'g2')]));
no(req([row('r2',1)],'k2'));
a.equal(get().length,2);
no(req([row('r3',5),row('r2',1)],'k2'));
a.equal(get().length,2);
ok(req([row('r1',1,'g2'),row('r1',2)])); // final state is valid; intermediate state would conflict
ok(req([row('r2',1)],'k2'));
no(req([row('r3',1)],'k2'));
no(req([{...row('r1',3),mapelId:'m2'}]));
no(req([{...row('r1',3),id:'palsu'}]));
no(req([row('r1',3),row('r1',3)]));
no(req([row('r1',4)],'g'));
ok(req([{...row('r2',1),hapus:'1'},row('r3',1)]));
a.equal(get().length,3);
seed('jadwal',[{...row('r2',5),id:'legacy1'},{...row('r2',5,'g2'),id:'legacy2'}]);
no(req([row('r2',5)]));
ok(req([row('r1',6,'g2')]));
ok(req([{...row('r2',5,'g2'),id:'legacy2',hapus:'1'}]));
a.equal(get().filter(x=>x.rombelId==='r2'&&x.jam==='5').length,1);
console.log('LULUS: bentrok guru lintas akun, batch gagal tanpa penulisan, tukar JP, pindah JP, pembagian tugas, kelas ganda, ID, akses, perbaikan data lama.');

const old=get().find(x=>x.id===row('r1',6,'g2').id);
const snap=ctx.jadwalSnapshot_(old);
ok(req([{...row('r1',6,'g1'),_jadwalBase:snap}],'k2'));
no(req([{...row('r1',6,'g2'),_jadwalBase:snap}],'k1'));
ok(req([{...row('r1',6,'g1'),_jadwalBase:snap}],'k2')); // retry, same desired content
no(req([{...row('r1',7),_jadwalBase:''},{...row('r1',6,'g2'),_jadwalBase:snap}]));
a.equal(get().some(x=>x.id===row('r1',7).id),false);
a.equal(get().find(x=>x.id===old.id).guruId,'g1');
no(call({user:'UJI k1',pin,action:'upsert',table:'jadwal',rows:[row('r1',8)]}));
console.log('LULUS: snapshot lama ditolak, retry identik aman, batch konflik tidak ditulis, klien lama ditolak.');
