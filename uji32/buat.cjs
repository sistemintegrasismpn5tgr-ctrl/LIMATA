// Hasilkan satu fungsi terikat. Tidak menyediakan endpoint HTTP atau akses Drive.
const fs=require('fs'),crypto=require('crypto'),data=require('./data.cjs');
const root=__dirname+'/';
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const app=fs.readFileSync(root+'../Code.gs','utf8');
if(!fs.readFileSync(root+'../docs/panduan32/sha256.txt','utf8').startsWith(sha(app)+'  Code.gs'))throw Error('Periksa kembali versi aplikasi');
const local=app.slice(app.indexOf("const JEJAK =")).replace(/function setup\(\)[\s\S]+?function doPost\(e\)/,'function kirim32_(e)')
.replace(/function ss_\(\).*?\n/,'function ss_(){return target32;}\n')
.replace(/function drive_\(\).*?\n/,"function drive_(){throw Error('Drive tidak tersedia dalam simulasi');}\n")
.replace('SpreadsheetApp.openById(m[0])','drive_()');
if(/DriveApp\.|SpreadsheetApp\.openById|function do(Post|Get)\(/.test(local))throw Error('Tinjau akses paket');
const manifest=Object.fromEntries(Object.entries(data).map(([t,rows])=>[t,[rows.length,rows[0].length,sha('limata|'+t+'|'+JSON.stringify(rows))]]));
const source='/** @OnlyCurrentDoc */\nfunction jalankanUji32(){\n// Hanya untuk spreadsheet LIMATA-UJI-32 yang sudah disiapkan. Jangan lakukan deployment.\n'+local+'\nconst acuan32='+JSON.stringify(manifest)+';\n'+fs.readFileSync(root+'skenario.txt','utf8')+'\n}\n';
if(require.main===module)fs.writeFileSync(root+'Uji32.gs.txt',source);
module.exports=source;
