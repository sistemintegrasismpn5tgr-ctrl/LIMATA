/* Pola pertemuan 3–6 JP: solver asli, tanpa akses sekolah. */
const {ctx}=require('./emulator.cjs'),fs=require('fs'),vm=require('vm'),a=require('node:assert/strict');
const H=['Senin','Selasa','Rabu','Kamis','Jumat'],hari=Object.fromEntries(H.map(h=>[h,8]));
const src=fs.readFileSync(__dirname+'/../src/jadwal.js','utf8');
vm.runInContext(src.slice(src.indexOf('function jdAuto('),src.indexOf('function jdTerapkan(')),ctx);
const T={'r1|g3|m3':3,'r1|g4|m4':4,'r1|g5|m5':5,'r1|g6|m6':6};
let fixed=[],rules={minKosong:1,guru:[{id:'g6',slot:['Senin','Kamis'].flatMap(h=>Array.from({length:8},(_,i)=>[h,i+1,'wajib']))}]};
Object.assign(ctx,{JW:()=>({maxHarian:2,blok:0}),hariAktif:()=>H,jpHari:h=>hari[h],nNum:Number,jbAturan:()=>rules,jbHari:()=>hari,jadwalAktif:()=>fixed,jdTarget:()=>T});
const toRows=r=>r.add.map(x=>({rombelId:x.r,guruId:x.g,mapelId:x.m,hari:x.h,jam:x.j}));
const r=ctx.jdAuto(true),rows=toRows(r);
a.equal(r.gagal,0);a.equal(rows.length,18);
a(ctx.jbPolaAudit(rows,T).every(x=>x.complete));
a.equal(ctx.jbAudit(rows,rules,hari).hard.length,0);
a(!rows.some(x=>x.guruId==='g6'&&['Senin','Kamis'].includes(x.hari)));
for(const [n,expected] of [[3,[3]],[4,[2,2]],[5,[3,2]],[6,[3,3]]]){
 const subset=rows.filter(x=>x.guruId==='g'+n),counts=Object.values(subset.reduce((o,x)=>(o[x.hari]=(o[x.hari]||0)+1,o),{})).sort((x,y)=>y-x);
 a.deepEqual(Array.from(counts),expected);
}
const day=rows.find(x=>x.guruId==='g6').hari;
fixed=rows.filter(x=>x.guruId==='g6'&&x.hari===day);
const filled=ctx.jdAuto(false);a.equal(filled.gagal,0);a(ctx.jbPolaAudit(fixed.concat(toRows(filled)),T).every(x=>x.complete));
fixed=fixed.slice(0,1);a.throws(()=>ctx.jdAuto(false),/pertemuan lama/);
fixed=[];ctx.jdTarget=()=>({'r1|g6|m6':6});rules={minKosong:6,maxHarian:2,guru:[]};
const impossible=ctx.jdAuto(true);a.equal(impossible.gagal,6);a.equal(impossible.add.length,0);
a.equal(ctx.jbSisaPola(4,[{hari:'Senin',jam:1},{hari:'Senin',jam:3}]).ok,false);
console.log('LULUS 3,4,5,6 JP: pertemuan utuh, hari berbeda, aturan guru, pengisian lanjutan, dan tidak memecah blok wajib.');
