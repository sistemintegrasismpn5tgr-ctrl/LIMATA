/* Pemulihan slot terfragmentasi: perpindahan blok, kunci, rollback. */
const {ctx}=require('./emulator.cjs'),a=require('node:assert/strict');
const hari={Senin:4,Selasa:4};
const raw={minKosong:1,guru:[{id:'gA',slot:[1,2,3,4].map(j=>['Selasa',j,'wajib'])}]};
const T={'r|gA|mA':3,'r|gB|mB':1};
const add=[{r:'r',g:'gB',m:'mB',h:'Senin',j:2}];
const row={rombelId:'r',guruId:'gB',mapelId:'mB',hari:'Senin',jam:2};
const candidate={add,gagal:3,penalti:0,kualitas:ctx.jbKualitas([row],raw,hari)};
const r=ctx.jbRepair(candidate,[],T,raw,hari,2,Date.now()+1000);
a.equal(r.gagal,0);a.equal(r.add.length,4);a.equal(r.diperbaiki,3);
a.equal(candidate.add.length,1);a.equal(candidate.add[0].j,2);
const rows=r.add.map(x=>({rombelId:x.r,guruId:x.g,mapelId:x.m,hari:x.h,jam:x.j}));
a.equal(ctx.jbAudit(rows,raw,hari).hard.length,0);a(ctx.jbPolaAudit(rows,T).every(x=>x.complete));
const fixed={...candidate,add:[]};
const no=ctx.jbRepair(fixed,[row],T,raw,hari,2,Date.now()+1000);
a.equal(no.gagal,3);a.equal(no.add.length,0);
console.log('LULUS: pemulihan blok 3 JP, pindah blok utuh, kunci tetap, rollback tanpa merusak kandidat.');
