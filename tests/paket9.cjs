// Pemeriksaan paket uji Google di emulator, tanpa akses Google.
const {ctx}=require('./emulator.cjs'),vm=require('vm'),fs=require('fs'),assert=require('assert');
const ss=ctx.SpreadsheetApp.getActiveSpreadsheet();
ss.insertSheet('Sheet1');
ss.getName=()=> 'Database sekolah';
ctx.SpreadsheetApp.flush=()=>{};
const fmt=ctx.Utilities.formatDate;
ctx.Utilities.formatDate=(d,z,f)=>f==='yyyy-MM-dd'?'2026-12-14':fmt(d,z,f);
ctx.ContentService.createTextOutput=s=>({getContent:()=>s,setMimeType(){return this}});
vm.runInContext(fs.readFileSync(__dirname+'/tahap9.gs.txt','utf8'),ctx);
assert.throws(()=>ctx.ujiLokalGoogle9(),/Dihentikan/);
assert.equal(ss.getSheets().length,1);
ss.getName=()=> 'LIMATA-UJI-9';
ctx.ujiLokalGoogle9();
assert.throws(()=>ctx.ujiLokalGoogle9(),/Dihentikan/);
console.log('Paket uji lulus di emulator. Target salah dan penggunaan ulang ditolak.');
