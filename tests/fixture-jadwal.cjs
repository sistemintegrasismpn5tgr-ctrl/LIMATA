/* Simulasi 30 rombel, 1.230 JP (9 JP Senin–Kamis, 5 JP Jumat), data 100% fiktif. Referensi layak dibangun
 * sebelum solver dijalankan, sehingga kekurangan solver dapat diukur. */
const {ctx,call}=require('./emulator.cjs'),a=require('node:assert/strict');
const H=['Senin','Selasa','Rabu','Kamis','Jumat'],hari=Object.fromEntries(H.map(h=>[h,h==='Jumat'?5:9])),TOTAL=1230;
const template=[[[0,3],[1,3],[2,3]],[[0,3],[3,3],[4,3]],[[1,2],[5,3],[6,2],[9,2]],[[2,2],[8,3],[6,2],[7,2]],[[9,2],[10,3]]];
// Mapel 3 JP dan 4 JP ditukar antar kelas supaya beban harian mapel tidak menumpuk.
const tiga=[3,4,5,8,10],tukar=(m,i)=>tiga.includes(m)?tiga[(tiga.indexOf(m)+i)%5]:m===6&&i%2?9:m===9&&i%2?6:m;
const groups=Array.from({length:11},()=>[]),reference=[],T={},tp='2026/2027',sem='Ganjil';
const kelas=Array.from({length:30},(_,i)=>({id:'r'+i,tp,nama:(7+Math.floor(i/10))+String.fromCharCode(65+i%10)}));
for(const [i,r] of kelas.entries()){
  const by=Array.from({length:11},()=>[]);
  for(let d=0;d<5;d++){
    const h=d===4?'Jumat':H[(d+i)%4],blocks=template[d].map(([m,n])=>[tukar(m,i),n]),shift=Math.floor(i/4)%blocks.length;let j=1;
    for(const [m,n] of blocks.slice(shift).concat(blocks.slice(0,shift))){
      for(let k=0;k<n;k++)by[m].push({hari:h,jam:String(j++)});
    }
  }
  for(let m=0;m<11;m++){
    const slots=by[m],keys=slots.map(x=>x.hari+'|'+x.jam);
    let g=groups[m].find(g=>g.slots.size+slots.length<=28&&keys.every(k=>!g.slots.has(k))&&H.every(h=>[...g.slots].filter(k=>k.startsWith(h+'|')).length+slots.filter(x=>x.hari===h).length<=(h==='Jumat'?4:7)));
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
  if(off.length&&limits.length<4)limits.push({id:g.id,slot:off.slice(0,1).flatMap(h=>Array.from({length:hari[h]},(_,j)=>[h,j+1,'wajib']))});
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
  if(full){a.equal(rows.length,TOTAL);a.equal(Object.keys(counts).length,Object.keys(T).length);}
}
check(reference,true);
const pin='846271';
ctx.upsert_('config',[{id:'tp',value:tp},{id:'sem',value:sem},{id:ctx.jbKunci(tp,sem),value:JSON.stringify(rules)}],'uji');
ctx.upsert_('users',[{id:'k',nama:'UJI K',peran:'Kurikulum',jenis:'Guru',aktif:'1',pinHash:ctx.hash_('k',pin)}],'uji');
ctx.upsert_('rombel',kelas,'uji');
ctx.upsert_('tugas',Object.entries(T).map(([k,jp])=>{const [rombelId,guruId,mapelId]=k.split('|');return {id:k,tp,sem,rombelId,guruId,mapelId,jp:String(jp)};}),'uji');
ctx.upsert_('jadwal',lock,'uji');

const people=teachers.map(({id},i)=>({id,duk:i+1}));
function siapkanPiket(){
  rules.piketKecuali=['k',people[0].id];
  ctx.upsert_('config',[{id:ctx.jbKunci(tp,sem),value:JSON.stringify(rules)}],'uji');
  ctx.upsert_('users',people.map(({id,duk})=>({id,nama:'Guru '+String(duk).padStart(2,'0'),peran:'Guru',jenis:'Guru',aktif:'1'})),'uji');
  ctx.upsert_('mapel',groups.map((_,i)=>({id:'m'+i,nama:'Mapel '+i,kode:'M'+i})),'uji');
  ctx.upsert_('tt',[{id:'lain',tp,sem,guruId:people[0].id,kategori:'Wali Kelas',jenis:'Wali Kelas 7A'}],'uji');
  ctx.MEMO_={};
}
module.exports={TOTAL,ctx,call,H,hari,kelas,teachers,reference,limits,rules,lock,T,tp,sem,pin,check,people,siapkanPiket};
