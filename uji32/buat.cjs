// Hasilkan satu fungsi terikat. Tidak menyediakan endpoint HTTP atau akses Drive.
const fs=require('fs'),crypto=require('crypto'),data=require('./data.cjs');
const root=__dirname+'/';
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
// Paket 32.1 tetap dibangun dari versi yang diuji dan sidik aslinya.
const app=process.env.LIMATA_ARSIP32==='1'
 ? require('node:child_process').execFileSync('git',['show','877e460f0a5a4d3a370f5f726701bfae1f40470a:Code.gs'],{cwd:root,encoding:'utf8'})
 : fs.readFileSync(root+'../Code.gs','utf8');
if(!fs.readFileSync(root+'../docs/panduan32/sha256.txt','utf8').startsWith(sha(app)+'  Code.gs'))throw Error('Periksa kembali versi aplikasi');
const local=app.slice(app.indexOf("const JEJAK =")).replace(/function setup\(\)[\s\S]+?function doPost\(e\)/,'function kirim32_(e)')
.replace(/function ss_\(\).*?\n/,'function ss_(){return target32;}\n')
.replace(/function drive_\(\).*?\n/,"function drive_(){throw Error('Drive tidak tersedia dalam simulasi');}\n")
.replace('SpreadsheetApp.openById(m[0])','drive_()');
if(/DriveApp\.|SpreadsheetApp\.openById|function do(Post|Get)\(/.test(local))throw Error('Tinjau akses paket');
const source='/** @OnlyCurrentDoc */\nfunction jalankanUji32(){\n// Revisi 32.1 • Pemeriksaan per sel. Hanya untuk spreadsheet LIMATA-UJI-32 yang sudah disiapkan. Jangan lakukan deployment.\n'+local+'\nconst acuan32=('+data.buatAcuan.toString()+')(kolom_,keBaris_);\n'+fs.readFileSync(root+'skenario.txt','utf8')+'\n}\n';
if(require.main===module)fs.writeFileSync(root+'Uji32.gs.txt',source);
module.exports=source;
