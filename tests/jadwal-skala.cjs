/* Simulasi 24 rombel, data 100% fiktif. Referensi layak dibangun
 * sebelum solver dijalankan, sehingga kekurangan solver dapat diukur. */
const {ctx,call,meter}=require('./emulator.cjs'),fs=require('fs'),vm=require('vm'),a=require('node:assert/strict');
const H=['Senin','Selasa','Rabu','Kamis','Jumat'],hari=Object.fromEntries(H.map(h=>[h,8]));
const template=[[[0,3],[1,3],[2,2]],[[0,3],[4,3],[3,2]],[[5,3],[2,2],[7,2]],[[6,3],[3,2],[8,2]],[[1,2],[9,2],[10,2]]];
const groups=Array.from({length:11},()=>[]),reference=[],T={},tp='2026/2027',sem='Ganjil';
const kelas=Array.from({length:24},(_,i)=>({id:'r'+i,tp,nama:(7+Math.floor(i/8))+String.fromCharCode(65+i%8)}));
for(const [i,r] of kelas.entries()){
  const by=Array.from({length:11},()=>[]);
  for(let d=0;d<5;d++){
    const h=H[(d+i)%5],blocks=template[d],shift=Math.floor(i/5)%blocks.length;let j=1;
    for(const [m,n] of blocks.slice(shift).concat(blocks.slice(0,shift))){
      for(let k=0;k<n;k++)by[m].push({hari:h,jam:String(j++)});
    }
  }
  for(let m=0;m<11;m++){
    const slots=by[m],keys=slots.map(x=>x.hari+'|'+x.jam);
    let g=groups[m].find(g=>g.slots.size+slots.length<=28&&keys.every(k=>!g.slots.has(k))&&H.every(h=>[...g.slots].filter(k=>k.startsWith(h+'|')).length+slots.filter(x=>x.hari===h).length<=7));
    if(!g){g={id:'g'+m+'_'+groups[m].length,slots:new Set()};groups[m].push(g);}
    keys.forEach(k=>g.slots.add(k));
    const mapelId='m'+m;
    T[[r.id,g.id,mapelId].join('|')]=slots.length;
    for(const x of slots)reference.push({...x,id:[tp,sem,r.id,x.hari,x.jam].join('|'),tp,sem,rombelId:r.id,guruId:g.id,mapelId,hapus:''});
  }
}
const teachers=groups.flat();
const limits=[];for(const g of teachers){
  const off=H.filter(h=>![...g.slots].some(k=>k.startsWith(h+'|')));
  if(off.length&&limits.length<4)limits.push({id:g.id,slot:off.slice(0,1).flatMap(h=>Array.from({length:8},(_,j)=>[h,j+1,'wajib']))});
}
for(const g of teachers.filter(x=>!limits.some(y=>y.id===x.id)).slice(0,6)){
  limits.push({id:g.id,slot:H.filter(h=>!g.slots.has(h+'|1')).map(h=>[h,1,'preferensi'])});
}
const lock=reference.filter(x=>x.rombelId==='r0'&&x.mapelId==='m0'&&x.hari==='Senin');
const rules={minKosong:1,maxHarian:7,maxUrut:0,rata:2,jeda:2,guru:limits,kunci:lock.map(x=>[x.rombelId,x.hari,+x.jam,x.guruId,x.mapelId])};
function check(rows,full){
  const cell=new Set(),guru=new Set(),counts={};
  for(const x of rows){const c=[x.rombelId,x.hari,x.jam].join('|'),g=[x.guruId,x.hari,x.jam].join('|'),k=[x.rombelId,x.guruId,x.mapelId].join('|');
    a(!cell.has(c),'Bentrok kelas '+c);a(!guru.has(g),'Bentrok guru '+g);cell.add(c);guru.add(g);counts[k]=(counts[k]||0)+1;a(counts[k]<=T[k]);}
  a.equal(ctx.jbAudit(rows,rules,hari).hard.length,0);
  a(ctx.jbPolaAudit(rows,T).every(x=>full?x.complete:x.ok));
  a.equal(ctx.jbLockedRows(rows,rules).length,lock.length);
  if(full){a.equal(rows.length,864);a.equal(Object.keys(counts).length,Object.keys(T).length);}
}
check(reference,true);
const src=fs.readFileSync(__dirname+'/../src/jadwal.js','utf8');
vm.runInContext(src.slice(src.indexOf('function jdAuto('),src.indexOf('function jdTerapkan(')),ctx);
Object.assign(ctx,{JW:()=>({maxHarian:2,blok:1}),hariAktif:()=>H,jpHari:h=>hari[h],nNum:Number,jbAturan:()=>rules,jbHari:()=>hari,jadwalAktif:()=>lock,jdTarget:()=>T});
const t=Date.now(),result=ctx.jdAuto(true),ms=Date.now()-t;
const toRows=r=>lock.concat(r.add.map(x=>({id:[tp,sem,x.r,x.h,x.j].join('|'),tp,sem,rombelId:x.r,guruId:x.g,mapelId:x.m,hari:x.h,jam:String(x.j),hapus:''})));
for(const v of result.alternatif){const r=toRows(v);check(r,v.gagal===0);a.equal(r.length+v.gagal,864);}
const hasil=toRows(result);
const pin='846271';
ctx.upsert_('config',[{id:'tp',value:tp},{id:'sem',value:sem},{id:'jadwalWaktu',value:JSON.stringify({hari:H,per:Object.fromEntries(H.map(h=>[h,{jp:8}]))})},{id:ctx.jbKunci(tp,sem),value:JSON.stringify(rules)}],'uji');
ctx.upsert_('users',[{id:'k',nama:'UJI K',peran:'Kurikulum',jenis:'Guru',aktif:'1',pinHash:ctx.hash_('k',pin)}],'uji');
ctx.upsert_('rombel',kelas,'uji');
ctx.upsert_('tugas',Object.entries(T).map(([k,jp])=>{const [rombelId,guruId,mapelId]=k.split('|');return {id:k,tp,sem,rombelId,guruId,mapelId,jp:String(jp)};}),'uji');
ctx.upsert_('jadwal',lock,'uji');
const write=call({user:'UJI K',pin,action:'upsert',table:'jadwal',rows:hasil.filter(x=>!lock.some(l=>l.id===x.id)).map(x=>({...x,_jadwalBase:''}))});
a.equal(write.ok,true,write.error);a.equal(write.n,hasil.length-lock.length);
ctx.MEMO_={};const saved=ctx.baca_('jadwal').filter(x=>x.hapus!=='1');check(saved,result.gagal===0);a.equal(saved.length,hasil.length);
const summary={kelas:kelas.length,guru:teachers.length,mapel:11,target:864,referensiLayak:reference.length,terpasang:hasil.length,kurang:result.gagal,terkunci:lock.length,batasanGuru:limits.length,alternatif:result.alternatif.map(x=>({terpasang:864-x.gagal,kurang:x.gagal,preferensi:x.penalti,jeda:x.kualitas.jeda,skor:x.kualitas.skor})),bentrok:0,pelanggaranWajib:0,ms,tersimpanEmulator:saved.length};
console.log('SIMULASI_JADWAL '+JSON.stringify(summary));
fs.writeFileSync('hasil-simulasi-jadwal.json',JSON.stringify(summary,null,2));
