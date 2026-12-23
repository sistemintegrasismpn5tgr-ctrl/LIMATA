// Proses tersendiri per seed agar emulator dan roster tidak saling memengaruhi.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {TOTAL,ctx,call,H,hari,rules,lock,T,tp,sem,pin,check,people,siapkanPiket}=require('./fixture-jadwal.cjs');
siapkanPiket();
if(process.argv[2]==='browser'){
  require('node:readline').createInterface({input:process.stdin}).on('line',s=>console.log(JSON.stringify(call(JSON.parse(s)))));
  return;
}
if(!process.argv[2]){
  const runs=[14,27,53].map(seed=>JSON.parse(require('node:child_process').execFileSync(process.execPath,[__filename,String(seed)],{encoding:'utf8'})));
  fs.writeFileSync('hasil-gabungan.json',JSON.stringify(runs,null,2));
  for(const r of runs)console.log(JSON.stringify(r));
  assert(runs.some(r=>r.resmi===25),'Tidak ada jadwal lengkap yang dapat diuji sampai penyimpanan piket');
  return;
}
const seed=Number(process.argv[2]);
let state=seed;
ctx.randomSeed=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
vm.runInContext('Math.random=randomSeed',ctx);
const src=fs.readFileSync(__dirname+'/../src/jadwal.js','utf8');
vm.runInContext(src.slice(src.indexOf('function jdAuto('),src.indexOf('function jdTerapkan(')),ctx);
Object.assign(ctx,{JW:()=>({maxHarian:2,blok:1}),hariAktif:()=>H,jpHari:h=>hari[h],nNum:Number,jbAturan:()=>rules,jbHari:()=>hari,jadwalAktif:()=>lock,jdTarget:()=>T,jdPiketCandidates:()=>people});
const start=Date.now(),best=ctx.jdAuto(true),ms=Date.now()-start;
const rows=lock.concat(best.add.map(({r,g,m,h,j})=>({id:[tp,sem,r,h,j].join('|'),tp,sem,rombelId:r,guruId:g,mapelId:m,hari:h,jam:String(j),hapus:''})));
check(rows,!best.gagal);
assert.equal(rows.length+best.gagal,TOTAL);
assert.equal(best.gagal,Math.min(...best.alternatif.map(v=>v.gagal)));
const send=data=>call({user:'UJI K',pin,...data});
const put=send({action:'upsert',table:'jadwal',rows:rows.slice(lock.length).map(x=>({...x,_jadwalBase:''}))});
assert(put.ok,put.error);
ctx.MEMO_={};
const saved=ctx.baca_('jadwal').filter(x=>x.hapus!=='1');
check(saved,!best.gagal);
assert.equal(saved.length,rows.length);
const plan=ctx.jbPiketPlan(saved,people,rules,hari,T);
assert.deepEqual(plan,best.piket,"Usulan piket berubah setelah penyimpanan");
const team=plan.days.flatMap(d=>d.team.map(g=>({id:g.id,h:d.h})));
const audit=ctx.jbPiketAudit(saved,team,rules,hari,T);
assert.equal(audit.hard.length,0);
assert.equal(audit.short,0);
const request={action:'simpanPiketJadwal',tp,sem,team,base:'',jadwalBase:ctx.jbPiketSnapshot(saved)};
const res=send(request);
assert.equal(res.ok,!best.gagal,res.error);
ctx.MEMO_={};
const tt=ctx.baca_('tt').filter(x=>x.hapus!=='1');
assert(tt.some(x=>x.id==='lain'));
const resmi=tt.filter(x=>x.kategori==='Piket Harian');
assert.equal(resmi.length,best.gagal?0:25);
if(res.ok){
  assert.deepEqual(Array.from(resmi,x=>x.guruId+'|'+x.jenis).sort(),Array.from(team,x=>x.id+'|Piket Hari '+x.h).sort());
  assert.equal(send(request).ok,false);
}
const days=audit.days.map(d=>({hari:d.h,n:d.team.length,bebas:d.noTeach,cakupan:d.coverage}));
console.log(JSON.stringify({seed,ms,jp:saved.length,kurang:best.gagal,bentrok:0,wajib:0,ganda:team.length-new Set(team.map(x=>x.id)).size,
  lebih5:audit.days.flatMap(d=>d.team).filter(g=>g.teaches>5).length,kosong:audit.uncovered,tanpaBebas:audit.noFree,
  cadangan30:plan.high,duk:plan.duk,preferensi:best.penalti,jeda:best.kualitas.jeda,skor:best.kualitas.skor,resmi:resmi.length,days}));
