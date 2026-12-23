const fs=require('fs'),z=require('zlib'),assert=require('assert');
const {html,roles,allowed,ctx,run}=require('../t11/server.cjs');
const tables=Object.keys(require('../uji32/data.cjs')).concat('pengajuan');
const seed=Object.fromEntries(tables.map(k=>[k,ctx.baca_(k)]));
for(const rows of Object.values(seed))for(const r of rows)for(const k of ['inputPada','ubahPada'])delete r[k];
assert(seed.jadwal.length===1230 && seed.siswa.length===960 && seed.rombel.length===30);
const read=f=>fs.readFileSync(f,'utf8');
const pack=s=>z.gzipSync(s).toString('base64');
const assets={};
const page=html.replaceAll(run,'privat41')
 .replace('SIMULASI T11','LIMATA UJI 41')
 .replace('Perubahan hanya berlaku selama simulasi ini berjalan.','Perubahan tersimpan di spreadsheet uji.')
 .replace(/const r = await fetch\(API_URL,[^\n]+\n[^\n]+\n  return r.json\(\);/, `return new Promise((ok,fail)=>{
 if(signal?.aborted)return fail(new DOMException('Batal','AbortError'));
 signal?.addEventListener('abort',()=>fail(new DOMException('Batal','AbortError')),{once:true});
 google.script.run.withSuccessHandler(s=>ok(JSON.parse(s))).withFailureHandler(fail)
 .permintaan41(JSON.stringify(Object.assign({action,user:S.user,pin:S.pin},body)));
 });`)
 .replaceAll('location.reload()','muat41()').replace('location.href=location.pathname','muat41()')
 .replace('<head>',`<head><script>function muat41(){google.script.run.withSuccessHandler(s=>{document.open();document.write(s);document.close()}).halaman41()}</script>`)
 .replace(/assets\/([\w.-]+\.(?:png|webp|ttf))/g,(f,x)=>{assets[f]='data:'+(x.endsWith('ttf')?'font/ttf':'image/'+x.split('.').pop())+';base64,'+fs.readFileSync(f).toString('base64');return f});
assert(page.includes('.permintaan41(')&&!page.includes('script.google.com')&&!page.includes('fetch(API_URL'));
const backend=read('Code.gs').replace(/^[\s\S]*?const JEJAK/,'const JEJAK').replace(/function ss_\(\).*\n/,'').replace(/function setup\(\)[\s\S]*?function handle_\(p\)/,'function handle_(p)')
 .replace('function uji()', 'function uji_()')
 .replace(/Utilities.formatDate\(new Date\(\),\s*TZ,\s*'yyyy-MM-dd'\)/g,"'2026-12-14'")
 .replace("if (!sh) sh = ss.insertSheet(t);",`if (!sh) sh = ss.insertSheet(t);
  if(head.length>sh.getMaxColumns())sh.insertColumnsAfter(sh.getMaxColumns(),head.length-sh.getMaxColumns());`);
const code=read('uji41/web.gs')+'\n'+backend+'\nconst izin41_='+JSON.stringify([...allowed])+', akun41_='+JSON.stringify(roles.map(r=>r.id))+';\nconst data41_="'+pack(JSON.stringify(seed))+'";\nconst ui41_="'+pack(JSON.stringify({page,assets}))+'";\n';
new Function(code);
fs.writeFileSync('uji41/LIMATA41.gs.txt',code);
module.exports={page,code,roles};
