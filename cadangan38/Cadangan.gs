// Proyek Apps Script mandiri milik pengelola. Tanpa penerapan web.
function sumber38_() {
  const id = PropertiesService.getScriptProperties().getProperty('SUMBER_UJI');
  if (!id) throw Error('SUMBER_UJI belum diisi');
  const ss = SpreadsheetApp.openById(id);
  if (!/^LIMATA-UJI-/.test(ss.getName()) || ['users','rombel','config'].some(k=>!ss.getSheetByName(k)))
    throw Error('Gunakan salinan uji LIMATA');
  return ss;
}
function privat38_(file) {
  if (file.isTrashed() || file.getSharingAccess() !== DriveApp.Access.PRIVATE ||
      file.getEditors().length || file.getViewers().length ||
      !file.getOwner() || file.getOwner().getEmail() !== Session.getEffectiveUser().getEmail())
    throw Error('Periksa pemilik dan akses pribadi Drive');
}
function sidik38_(ss) {
  const hash = v => Utilities.base64Encode(Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256, JSON.stringify(v), Utilities.Charset.UTF_8));
  return hash(ss.getSheets().map(s=>{
    const h=s.getLastRow(), w=s.getLastColumn(), chunks=[];
    for(let i=1;i<=h && w;i+=500){
      const r=s.getRange(i,1,Math.min(500,h-i+1),w);
      const formulas=r.getFormulas();
      chunks.push(hash(r.getValues().map((row,y)=>row.map((v,x)=>
        formulas[y][x] ? ['formula',formulas[y][x]] : v))));
    }
    return [s.getName(),h,w,chunks];
  }));
}
function salin38_(restore) {
  const lock=LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss=restore ? null : sumber38_();
    const id=restore ? PropertiesService.getScriptProperties().getProperty("SUMBER_UJI") : ss.getId();
    const props=PropertiesService.getUserProperties();
    const key='terakhir38.'+id;
    const ref=restore ? JSON.parse(props.getProperty(key)||'null') : null;
    if(restore && (!ref || ref.id===id)) throw Error('Cadangan terverifikasi belum tersedia');
    const file=DriveApp.getFileById(restore ? ref.id : id);
    if(restore) privat38_(file);
    const digest=restore ? ref.digest : sidik38_(ss);
    if(restore && sidik38_(SpreadsheetApp.openById(ref.id))!==digest)
      throw Error('Isi cadangan berubah');
    const nama=(restore?'Pemulihan':'Cadangan')+' LIMATA UJI '+new Date().toISOString();
    const copy=file.makeCopy(nama,DriveApp.getRootFolder());
    privat38_(copy);
    if(sidik38_(SpreadsheetApp.openById(copy.getId()))!==digest)
      throw Error('Salinan berbeda. Periksa file terbaru di Drive');
    if(!restore) props.setProperty(key,JSON.stringify({id:copy.getId(),digest}));
    console.log('Terverifikasi '+nama);
    return copy.getId();
  } finally { lock.releaseLock(); }
}
function cadangkanHarian(){return salin38_(false);}
function pulihkanKeSalinan(){return salin38_(true);}
function pemicu38_(){
  return ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='cadangkanHarian');
}
function pasangHarian(){
  cadangkanHarian();
  const lock=LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    if(!pemicu38_().length) ScriptApp.newTrigger('cadangkanHarian').timeBased()
      .atHour(2).everyDays(1).inTimezone('Asia/Jakarta').create();
  } finally { lock.releaseLock(); }
}
function hentikanHarian(){pemicu38_().forEach(t=>ScriptApp.deleteTrigger(t));}
