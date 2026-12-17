const assert=require('node:assert/strict'),vm=require('node:vm'),crypto=require('node:crypto');
const data=new Map(),props=new Map(),triggers=new Set(['lain']);
let locked=false,bad=false;
function file(id,rows) {
 const obj={
  rows,getId:()=>id,getName:()=>id==='src'?'LIMATA-UJI-38':'copy',
  getSheetByName:()=>true,getSheets:()=>['users','rombel','config'].map(name=>({
   getName:()=>name,getLastRow:()=>rows.length,getLastColumn:()=>1,
   getRange:(i,j,n)=>({getValues:()=>rows.slice(i-1,i-1+n),getFormulas:()=>rows.slice(i-1,i-1+n).map(()=>[''])})
  })),
  getSharingAccess:()=>0,getEditors:()=>[],getViewers:()=>[],isTrashed:()=>false,getOwner:()=>({getEmail:()=>'uji'}),
  makeCopy:()=>file(String(data.size),bad?[]:structuredClone(rows))
 };
 data.set(id,obj);return obj;
}
const original=file('src',Array.from({length:501},(_,i)=>[i]));
const ctx={
 console,Session:{getEffectiveUser:()=>({getEmail:()=>'uji'})},
 Utilities:{base64Encode:b=>b.toString('base64'),computeDigest:(_,v)=>crypto.createHash('sha256').update(v).digest(),DigestAlgorithm:{},Charset:{}},
 LockService:{getScriptLock:()=>({waitLock(){assert(!locked);locked=true},releaseLock(){locked=false}})},
 DriveApp:{getRootFolder:()=>null,Access:{PRIVATE:0},getFileById:id=>data.get(id)},
 SpreadsheetApp:{openById:id=>data.get(id)},
 PropertiesService:{getScriptProperties:()=>({getProperty:()=>'src'}),getUserProperties:()=>({getProperty:k=>props.get(k),setProperty:(k,v)=>props.set(k,v)})},
 ScriptApp:{getProjectTriggers:()=>[...triggers].map(k=>({getHandlerFunction:()=>k})),deleteTrigger:t=>triggers.delete(t.getHandlerFunction()),
 newTrigger:k=>({timeBased(){return this},atHour(h){assert.equal(h,2);return this},everyDays(n){assert.equal(n,1);return this},inTimezone(z){assert.equal(z,'Asia/Jakarta');return this},create(){triggers.add(k)}})}
};
vm.runInNewContext(require('fs').readFileSync('cadangan38/Cadangan.gs','utf8'),ctx);
assert.throws(ctx.pulihkanKeSalinan,/belum tersedia/);
ctx.pasangHarian();ctx.pasangHarian();assert.equal(triggers.size,2);
const last=data.get('2');
original.rows[500][0]=900;
bad=true;assert.throws(ctx.cadangkanHarian,/berbeda/);bad=false;
data.delete('src');
const dst=data.get(ctx.pulihkanKeSalinan());
data.set('src',original);
assert.equal(dst.rows[500][0],500);assert.equal(original.rows[500][0],900);
last.getEditors=()=>['lain'];assert.throws(ctx.pulihkanKeSalinan,/pribadi/);
last.getEditors=()=>[];last.rows[500][0]=1;assert.throws(ctx.pulihkanKeSalinan,/berubah/);
original.getName=()=>'Sekolah';assert.throws(ctx.cadangkanHarian,/salinan uji/);
ctx.hentikanHarian();assert.deepEqual([...triggers],['lain']);assert(!locked);
console.log('Lulus simulasi cadangan, pemicu, privasi, validasi dan pemulihan terpisah');
