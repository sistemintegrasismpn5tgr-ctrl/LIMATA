// Hanya simulasi privat. Data dan akun berada di memori proses ini.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {randomUUID}=require('node:crypto');
const {ctx,call}=require('../tests/emulator.cjs');
const tables=require('../uji32/data.cjs');
const root=path.resolve(__dirname,'..'), run=randomUUID();
const roles=[
 ['g61','Kurikulum','Pantau kelas dan JP','jadwal'],
 ['g60','Admin Sistem','Periksa daftar akun','pegawai'],
 ['g0','Wali Kelas','Pantau kelas 7A','wali'],
 ['g32','Guru Piket','Catat kehadiran 7A','piket'],
 ['g33','Guru Mapel','Matematika 7A · JP 3–4','jurnal'],
 ['g64','TU · BOS dan BOP','Lihat tugas operator','tu-dash'],
 ['g1','TU · Dapodik','Periksa data','dapodik-op'],
 ['g2','TU · Kesiswaan dan surat','Buka administrasi siswa','tu-siswa'],
 ['g3','TU · Kepegawaian','Cek tugas rangkap','kepeg'],
 ['g66','Kepala Sekolah','Tinjau pengajuan simulasi','setuju'],
 ['g62','Kesiswaan','Tata tertib dan prestasi','kesiswaan'],
 ['g63','BK','Bimbingan dan konseling','bk'],
 ['g65','Sarpras','Lihat sarana','sarpras']
].map(([id,title,detail,key])=>({id,title,detail,key,pin:ctx.pinAwal_()}));
const fmt=ctx.Utilities.formatDate;
ctx.Utilities.formatDate=(d,z,f)=>f==='yyyy-MM-dd'?'2026-12-14':f==='yyyy-MM-dd HH:mm'?'2026-12-14 09:10':fmt(d,z,f);
for(const [t,[cols,...rows]] of Object.entries(tables)){
 const objects=rows.map(row=>Object.fromEntries(cols.map((key,i)=>[key,row[i]])));
 if(t==='users')for(const u of objects){
   const role=roles.find(r=>r.id===u.id);
   if(['g1','g2','g3'].includes(u.id))u.peran+=', TU';
   if(role)u.pinHash=ctx.hash_(u.id,role.pin);
 }
 ctx.upsert_(t,objects,'Simulasi');
}
ctx.upsert_('config',[{id:'subTU',value:JSON.stringify({koordinator:'',tugas:{
 g64:['bos','bop'],g1:['dapodik'],g2:['kesiswaan','persuratan'],g3:['kepegawaian']
}})}],'Simulasi');
ctx.upsert_('pengajuan',Array.from({length:9},(_,i)=>({id:'uji'+i,userId:'g'+(i+5),peran:i<6?'BK':'Bendahara',alasan:'Penugasan fiktif',status:'Menunggu',pengaju:'Admin Uji'})),'Simulasi');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const inject=read('t11/panel.html').replace('/*AKUN*/',JSON.stringify(roles));
// Gunakan antarmuka asli tanpa konfigurasi server sekolah, font atau CDN eksternal.
const html=read('index.html')
 .replace(/<link [^>]*(fonts\.google|manifest.json).*$/gm,'')
 .replace(/<script src="https:.*?<\/script>/g,'')
 .replace(/const API_URL = "[^"]*"/,'const API_URL = "/simulasi"')
 .replace(/https:\/\/script\.google\.com[^"]*/g,'')
 .replace('fetch(S.url,','fetch(API_URL,')
 .replaceAll("'lm_'","'t11_"+run+"_'")
 .replace('<title>LIMATA','<title>Simulasi T11 · LIMATA')
 .replace('<div id="login"',inject+'<div id="login"')
 .replace('<form id="fLogin"','<div id="pilihUji"></div><form id="fLogin"')
 .replace("$('#login').hidden = true; $('#app').hidden = false;", "$('#login').hidden = true; $('#app').hidden = false; window.infoUji(S.id);")
 .replace("function upsertLocal(t, rows, { undoLabel } = {}) {","$& if(!['presensi','tatib'].includes(t))return toast('Uji ini hanya menyimpan presensi dan pulang cepat.');")
 .replace('}</script>','window.ujiSiap=()=>!sedangMuat()&&!pending()&&!flushing;}</script>');
if(!html.includes('fetch(API_URL,')||html.includes('script.google.com')||!html.includes('window.infoUji(S.id)'))throw Error('Periksa kembali isolasi simulasi');
const allowed=new Set(['putusPengajuan','log','terbitKartu','waliKendali','daftarNama','getAll','pantauJP','konfirmasiJP','pulangSimpan']);
const types={'.png':'image/png','.webp':'image/webp','.ttf':'font/ttf'};
const server=http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Content-Security-Policy',"default-src 'self'; connect-src 'self'; img-src 'self' data: blob:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'none'");
 const reply=(code,type,body)=>{res.writeHead(code,{'Content-Type':type});res.end(body)};
 const url=req.url.split('?')[0];
 if(req.method==='GET'&&url==='/pasang')return reply(200,'text/html;charset=utf-8',read('uji41/pasang.html'));
 if(req.method==='GET'&&url==='/kode41.txt')return reply(200,'text/plain;charset=utf-8',read('uji41/LIMATA41.gs.txt'));
 if(req.method==='GET'&&url==='/')return reply(200,'text/html;charset=utf-8',html);
 if(req.method==='GET'&&/^\/assets\/[\w.-]+\.(png|webp|ttf)$/.test(url)&&fs.existsSync(root+url))return reply(200,types[path.extname(url)],fs.readFileSync(root+url));
 if(req.method!=='POST'||url!=='/simulasi')return reply(404,'text/plain','Tidak tersedia');
 if(req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin')return reply(403,'text/plain','Akses dibatasi');
 try{
   let body='';req.setEncoding('utf8');
   for await(const chunk of req){body+=chunk;if(body.length>150000)return reply(413,'text/plain','Terlalu besar')}
   const p=JSON.parse(body);
   const ok=allowed.has(p.action)||(p.action==='upsert'&&['presensi','tatib'].includes(p.table));
   const r=ok?call(p):{ok:false,error:'Fitur ini belum tersedia di simulasi privat.'};
   reply(200,'application/json;charset=utf-8',JSON.stringify(r));
 }catch{reply(400,'text/plain','Permintaan tidak valid')}
});
if(require.main!==module)module.exports={html,roles,allowed,ctx,run};else server.listen(Number(process.env.PORT||3000),process.env.HOST||'127.0.0.1',()=>console.log('LIMATA T11',server.address().port));
