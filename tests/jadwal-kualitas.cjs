/* Pemerataan, jeda dan alternatif jadwal. Data fiktif. */
const {ctx}=require('./emulator.cjs'),fs=require('fs'),vm=require('vm'),a=require('node:assert/strict');
const H=['Senin','Selasa','Rabu','Kamis','Jumat'],hari=Object.fromEntries(H.map(h=>[h,8]));
const raw={minKosong:1,rata:3,jeda:3,guru:[{id:'g',slot:['Senin','Kamis'].flatMap(h=>Array.from({length:8},(_,i)=>[h,i+1,'wajib']))}]};
const rows=(h,js)=>js.map(j=>({guruId:'g',hari:h,jam:j}));
const berat=rows('Selasa',[1,2,3,4,5,6]),rata=[...rows('Selasa',[1,2]),...rows('Rabu',[1,2]),...rows('Jumat',[1,2])];
a(ctx.jbKualitas(rata,raw,hari).rata<ctx.jbKualitas(berat,raw,hari).rata);
a.equal(ctx.jbKualitas(rata,raw,hari).rata,0);
a.equal(ctx.jbJeda([1,2,5,6]),2);
a.equal(ctx.jbKualitas(rows('Selasa',[1,2,5,6]),raw,hari).jeda,2);
a.equal(ctx.jbKualitas(rows('Selasa',[1,2,3,4]),raw,hari).jeda,0);
a(ctx.jbBanding({gagal:0,penalti:3,kualitas:{skor:100}},{gagal:1,penalti:0,kualitas:{skor:0}})<0);
a(ctx.jbBanding({gagal:0,penalti:0,kualitas:{skor:100}},{gagal:0,penalti:1,kualitas:{skor:0}})<0);
const src=fs.readFileSync(__dirname+'/../src/jadwal.js','utf8');
vm.runInContext(src.slice(src.indexOf('function jdAuto('),src.indexOf('function jdTerapkan(')),ctx);
const T={'r1|g|m1':6,'r2|g|m2':4,'r1|g2|m3':5};
Object.assign(ctx,{JW:()=>({maxHarian:2,blok:1}),hariAktif:()=>H,jpHari:h=>hari[h],nNum:Number,jbAturan:()=>raw,jbHari:()=>hari,jadwalAktif:()=>[],jdTarget:()=>T});
const result=ctx.jdAuto(true);a.equal(result.gagal,0);a(result.alternatif.length>=1&&result.alternatif.length<=3);
const sig=new Set();for(const x of result.alternatif){
  const r=x.add.map(y=>({rombelId:y.r,guruId:y.g,mapelId:y.m,hari:y.h,jam:y.j}));
  a(!sig.has(x.sig));sig.add(x.sig);
  a.equal(ctx.jbAudit(r,raw,hari).hard.length,0);
  a(ctx.jbPolaAudit(r,T).every(y=>y.ok));
}
for(let i=1;i<result.alternatif.length;i++)a(ctx.jbBanding(result.alternatif[i-1],result.alternatif[i])<=0);
a.throws(()=>ctx.jbNormal({rata:4}));
console.log('LULUS: penilaian pemerataan, jeda, hari wajib kosong, ranking prioritas, alternatif unik dan pola wajib.');
