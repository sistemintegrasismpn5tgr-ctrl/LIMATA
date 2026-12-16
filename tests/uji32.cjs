process.env.LIMATA_ARSIP32='1';
const {ctx}=require('./emulator.cjs'),vm=require('vm'),assert=require('node:assert/strict');
const data=require('../uji32/data.cjs'),src=require('../uji32/buat.cjs');
assert.equal(src,require('fs').readFileSync(__dirname+'/../uji32/Uji32.gs.txt','utf8'));
const ss=ctx.SpreadsheetApp.getActiveSpreadsheet();
ctx.ContentService.createTextOutput=s=>({getContent:()=>s,setMimeType(){return this}});
ctx.SpreadsheetApp.flush=()=>{};
const awal=ss.insertSheet('Mulai');
awal.getRange(1,1).setValues([['LIMATA-UJI-32']]);
awal.getRange(8,2).setValues([['Belum dijalankan']]);
for(const [key,rows] of Object.entries(data))ss.insertSheet(key).getRange(1,1,rows.length,rows[0].length).setValues(rows);
let rumusUji=false;
for(const sheet of ss.getSheets()){
 const range=sheet.getRange;
 sheet.getRange=(...args)=>{
   const area=range(...args);
   area.getFormulas=()=>area.getDisplayValues().map((row,i)=>row.map((_,j)=>rumusUji&&sheet.getName()==='config'&&i===3&&j===1?'=A1':''));
   return area;
 };
}
const jadwal=data.jadwal.slice(1);
assert.equal(jadwal.length,1230);
for(const idx of [5,6])assert.equal(new Set(jadwal.map(x=>[x[3],x[4],x[idx]].join('|'))).size,1230);
for(const [id] of data.rombel.slice(1)){
 const j=jadwal.filter(x=>x[5]===id);
 assert.deepEqual(['Senin','Selasa','Rabu','Kamis','Jumat'].map(h=>j.filter(x=>x[3]===h).length),[9,9,9,9,5]);
}
vm.runInContext(src,ctx);
ss.getName=()=> 'Data asli';
assert.throws(()=>ctx.jalankanUji32(),/berkas simulasi/);
ss.getName=()=> 'LIMATA-UJI-32 • Simulasi T11 • Data fiktif';
const cfg=ss.getSheetByName('config').d;
const isi=cfg[3][1];
cfg[3][1]=isi.replace('•','-');
assert.throws(()=>ctx.jalankanUji32(),/config!B4/);
cfg[3][1]=isi;
rumusUji=true;
assert.throws(()=>ctx.jalankanUji32(),/config!B4 .*rumus/);
rumusUji=false;
cfg.push(['tambahan']);
assert.throws(()=>ctx.jalankanUji32(),/Ukuran config terbaca 5 × 2/);
cfg.pop();
assert.equal(awal.d[7][1],'Belum dijalankan');
const kelas=ss.getSheetByName('rombel').d[1];
kelas[1]='Salah';
assert.throws(()=>ctx.jalankanUji32(),/berbeda pada rombel/);
assert.equal(awal.d[7][1],'Belum dijalankan');
kelas[1]='7A';
ctx.jalankanUji32();
assert.equal(awal.d[7][1],'Lulus simulasi internal');
assert(ss.getSheetByName('users').d.slice(1).every(r=>!r[6]));
assert.throws(()=>ctx.jalankanUji32());
console.log('Emulator Uji32 lulus.',awal.d[8][1]);
