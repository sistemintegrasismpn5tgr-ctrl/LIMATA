const vm=require('vm'),z=require('zlib'),assert=require('assert'),fs=require('fs');
const {code,roles}=require('./buat.cjs');
delete require.cache[require.resolve('../tests/emulator.cjs')];
const {ctx}=require('../tests/emulator.cjs');
let user='pemilik';
const c={...ctx,Session:{...ctx.Session,getActiveUser:()=>({getEmail:()=>user}),getEffectiveUser:()=>({getEmail:()=>'pemilik'})},
 ContentService:{...ctx.ContentService,createTextOutput:s=>({setMimeType(){return this},getContent:()=>s})},
 Utilities:{...ctx.Utilities,base64Decode:s=>Buffer.from(s,'base64'),newBlob:b=>b,ungzip:b=>({getDataAsString:()=>z.gunzipSync(b).toString()})}};
const db=c.SpreadsheetApp.openById();
const insert=db.insertSheet;
Object.assign(db,{getName:()=>'LIMATA-UJI-41',setSpreadsheetTimeZone(){},insertSheet:k=>Object.assign(insert(k),{insertRowsAfter(){},insertColumnsAfter(){}})});
c.SpreadsheetApp={create:()=>db,getActiveSpreadsheet:()=>null,openById:id=>{assert.equal(id,db.getId());return db},flush(){}};
vm.createContext(c);vm.runInContext(code,c);
assert.throws(()=>c.halaman41());
c.siapkan41();
assert.throws(()=>c.siapkan41());
const html=c.halaman41();
assert(!html.includes('script.google.com')&&html.includes('LIMATA UJI 41')&&html.includes('data:image/png;base64,'));
for(const r of roles){
 const response=JSON.parse(c.permintaan41(JSON.stringify({action:'getAll',user:r.id,pin:r.pin,inti:1})));
 assert(response.ok,r.id+' '+response.error);
}
assert.throws(()=>c.permintaan41(JSON.stringify({action:'backupServer',user:'g60'})));
user='lain';assert.throws(()=>c.halaman41());assert.throws(()=>c.permintaan41('{}'));
console.log('13 profil lulus. Akses pihak lain, penimpaan dan aksi nonuji ditolak.');
if(process.argv.includes('--web')){
 user='pemilik';
 require('fs').writeFileSync('../uji41.html',html);
 require('readline').createInterface({input:process.stdin}).on('line',raw=>{
   try{console.log(c.permintaan41(raw))}catch(e){console.log(JSON.stringify({ok:false,error:e.message}))}
 });
}
