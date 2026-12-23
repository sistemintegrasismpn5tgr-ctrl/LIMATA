const fs=require('fs'),vm=require('vm'),a=require('node:assert/strict');
const {TOTAL,ctx,call,H,hari,kelas,teachers,reference,limits,rules,lock,T,tp,sem,pin,check}=require('./fixture-jadwal.cjs');
const src=fs.readFileSync(__dirname+'/../src/jadwal.js','utf8');
vm.runInContext(src.slice(src.indexOf('function jdAuto('),src.indexOf('function jdTerapkan(')),ctx);
Object.assign(ctx,{JW:()=>({maxHarian:2,blok:1}),hariAktif:()=>H,jpHari:h=>hari[h],nNum:Number,jbAturan:()=>rules,jbHari:()=>hari,jadwalAktif:()=>lock,jdTarget:()=>T});
const t=Date.now(),result=ctx.jdAuto(true),ms=Date.now()-t;
const toRows=r=>lock.concat(r.add.map(x=>({id:[tp,sem,x.r,x.h,x.j].join('|'),tp,sem,rombelId:x.r,guruId:x.g,mapelId:x.m,hari:x.h,jam:String(x.j),hapus:''})));
for(const v of result.alternatif){const r=toRows(v);check(r,v.gagal===0);a.equal(r.length+v.gagal,TOTAL);}
const hasil=toRows(result);
const write=call({user:'UJI K',pin,action:'upsert',table:'jadwal',rows:hasil.filter(x=>!lock.some(l=>l.id===x.id)).map(x=>({...x,_jadwalBase:''}))});
a.equal(write.ok,true,write.error);a.equal(write.n,hasil.length-lock.length);
ctx.MEMO_={};const saved=ctx.baca_('jadwal').filter(x=>x.hapus!=='1');check(saved,result.gagal===0);a.equal(saved.length,hasil.length);
const summary={kelas:kelas.length,guru:teachers.length,mapel:11,target:TOTAL,referensiLayak:reference.length,terpasang:hasil.length,kurang:result.gagal,terkunci:lock.length,batasanGuru:limits.length,alternatif:result.alternatif.map(x=>({terpasang:TOTAL-x.gagal,kurang:x.gagal,preferensi:x.penalti,jeda:x.kualitas.jeda,skor:x.kualitas.skor})),bentrok:0,pelanggaranWajib:0,ms,tersimpanEmulator:saved.length};
console.log('SIMULASI_JADWAL '+JSON.stringify(summary));
fs.writeFileSync('hasil-simulasi-jadwal.json',JSON.stringify(summary,null,2));
