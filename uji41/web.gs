// Hanya proyek mandiri baru. Penerapan aplikasi web khusus pemilik.
function pemilik41_(){
  const owner=PropertiesService.getScriptProperties().getProperty('owner41');
  if(!owner || Session.getEffectiveUser().getEmail()!==owner || Session.getActiveUser().getEmail()!==owner)
    throw Error('Akses hanya untuk pemilik uji');
}
function buka41_(s){
  return Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(s),'application/x-gzip')).getDataAsString('UTF-8');
}
let db41_;
function ss_(){
  if(db41_)return db41_;
  pemilik41_();
  const id=PropertiesService.getScriptProperties().getProperty('ready41');
  if(!id)throw Error('Jalankan siapkan41 di editor terlebih dahulu');
  const ss=SpreadsheetApp.openById(id);
  if(ss.getName()!=='LIMATA-UJI-41')throw Error('Nama salinan tidak sesuai');
  return db41_=ss;
}
function siapkan41(){
  const owner=Session.getEffectiveUser().getEmail(),pr=PropertiesService.getScriptProperties();
  if(!owner || owner!==Session.getActiveUser().getEmail() || SpreadsheetApp.getActiveSpreadsheet())
    throw Error('Gunakan proyek mandiri baru');
  withLock_(()=>{
    if(Object.keys(pr.getProperties()).length)throw Error('Gunakan proyek kosong. Tidak ada data yang ditimpa');
    db41_=SpreadsheetApp.create('LIMATA-UJI-41');
    db41_.setSpreadsheetTimeZone('Asia/Jakarta');
    const data=JSON.parse(buka41_(data41_));
    for(const t of Object.keys(data)){
      const sh=sheet_(t),lebih=data[t].length+1-sh.getMaxRows();
      if(lebih>0)sh.insertRowsAfter(sh.getMaxRows(),lebih);
      upsertRaw_(t,data[t]);
    }
    SpreadsheetApp.flush();
    for(const t of Object.keys(data))if(bacaSheet_(t).length!==data[t].length)throw Error('Periksa '+t);
    pr.setProperty('owner41',owner);
    pr.setProperty('ready41',db41_.getId());
    console.log('LIMATA-UJI-41 siap untuk pemilik');
  });
}
function halaman41(){pemilik41_();const ui=JSON.parse(buka41_(ui41_));return ui.page.replace(/assets\/[\w.-]+\.(?:png|webp|ttf)/g,k=>ui.assets[k]);}
function doGet(){
  return HtmlService.createHtmlOutput(halaman41()).setTitle('LIMATA • Uji 41').addMetaTag('viewport','width=device-width, initial-scale=1');
}
function permintaan41(raw){
  pemilik41_();
  if(typeof raw!=='string'||raw.length>150000)throw Error('Permintaan tidak valid');
  const p=JSON.parse(raw);
  if(p.action!=='daftarNama'&&!akun41_.includes(p.user))throw Error('Gunakan profil uji');
  if(!izin41_.includes(p.action)&&!(p.action==='upsert'&&['presensi','tatib'].includes(p.table)))throw Error('Di luar simulasi');
  return handle_(p).getContent();
}
