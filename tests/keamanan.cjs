/* Uji keamanan login, kepemilikan catatan, privasi, akun KS/BK, dan cache. Data fiktif di memori. */
const {ctx,call}=require('./emulator.cjs'),vm=require('vm'),assert=require('assert');
const run=s=>vm.runInContext(s,ctx),props=ctx.PropertiesService.getScriptProperties();
const ok=r=>{assert.ok(r.ok,r.error);return r;},no=(r,re)=>{assert.equal(r.ok,false);if(re)assert.match(r.error,re);};
const TP='2026/2027',T='2026-12-14';/* Senin */
const U=[['adm','Admin Dua','Admin Sistem'],['ks','Drs. H. Kepsek Uji, M.Pd.','Kepala Sekolah'],['g1','Dewi Satu, S.Pd., M.M.','Guru'],['g2','GURU DUA S. Pd.','Guru'],['g3','Guru Tiga','Guru, Wali Kelas'],['pus','Pustaka Uji','Perpustakaan'],['kes','Kesiswaan Uji','Kesiswaan'],['bk','Konselor Uji','BK'],['lab','Laboran Uji','Lab IPA']];
const P='739146',seed=(t,r)=>ctx.upsert_(t,r,'uji');
seed('users',U.map(([id,nama,peran])=>({id,nama,peran,nip:id==='g1'?'198001012006042001':'',aktif:'1',jenis:'Guru',pinHash:ctx.hash_(id,P)})));
seed('config',[{id:'tp',value:TP},{id:'sem',value:'Ganjil'}]);
seed('rombel',[{id:'r1',nama:'7A',tp:TP,waliId:'g3'}]);
seed('siswa',[{id:'s1',nis:'26277001',nisn:'0099',nama:'Siswa Fiktif',kelas:'7A',status:'Aktif'},{id:'s2',nama:'Lain',kelas:'7B',status:'Aktif'}]);
seed('anggota',[{id:'a1',siswaId:'s1',rombelId:'r1',tp:TP}]);
seed('jadwal',[3,4].map(j=>({id:'jd'+j,tp:TP,sem:'Ganjil',hari:'Senin',jam:String(j),rombelId:'r1',guruId:'g1',mapelId:'m'})));
const A=(id,pin=P)=>({user:U.find(u=>u[0]===id)[1],pin}),get=(id,t)=>ok(call({action:'getAll',tabel:[t],...A(id)})).data[t],up=(id,t,...rows)=>call({action:'upsert',table:t,rows,...A(id)});
/* login */
no(call({action:'daftarNama'}));no(JSON.parse(ctx.doGet({parameter:{action:'daftarNama'}}).s));
for(const n of ['dewi satu','DEWI  SATU, S.Pd.','198001012006042001','19800101 200604 2 001'])assert.equal(ok(call({action:'getAll',inti:1,user:n,pin:P})).id,'g1');
for(const n of ['guru dua','kepsek uji'])ok(call({action:'getAll',inti:1,user:n,pin:P}));
no(call({action:'getAll',user:'dewi',pin:P}),/salah/);
/* kunci per akun, perangkat dikenal tidak ikut terkunci */
const dev=ok(call({action:'getAll',inti:1,masuk:true,...A('g1')})).dev;assert.ok(dev);assert.equal(ok(call({action:'getAll',inti:1,...A('g1')})).dev,undefined);
for(const n of ['dewi satu','Dewi Satu, S.Pd., M.M.','198001012006042001','dewi satu','DEWI SATU'])no(call({action:'getAll',user:n,pin:'000001'}),/salah/);
no(call({action:'getAll',...A('g1')}),/Terlalu/);ok(call({action:'getAll',inti:1,dev:[dev],...A('g1')}));no(call({action:'getAll',dev:['palsu'],...A('g1')}),/Terlalu/);
for(let i=0;i<5;i++)no(call({action:'getAll',dev:[dev],...A('g1','000001')}),/salah/);no(call({action:'getAll',dev:[dev],...A('g1')}),/Terlalu/);
for(let i=0;i<6;i++)no(call({action:'getAll',user:'Tidak Ada',pin:'1'}));assert.ok(!Object.keys(props.getProperties()).some(k=>/tidak/i.test(k)));
Object.keys(props.getProperties()).filter(k=>/^gagal_/.test(k)).forEach(k=>props.setProperty(k,JSON.stringify({n:5,t:Date.now()-16*60000})));
ok(call({action:'getAll',inti:1,...A('g1')}));props.setProperty('gagal_nama lama',JSON.stringify({n:5,t:1}));no(call({action:'getAll',...A('g2','1')}));assert.equal(props.getProperty('gagal_nama lama'),null);
/* OSIS: spasi atau NISN tidak memberi jatah baru */
const os=ok(call({action:'akunOsis',op:'buat',siswaId:'s1',...A('kes')}));
for(const n of ['26277001','2627 7001','0099','2 6277001','00 99'])no(call({action:'getAll',user:'osis:'+n,pin:'1'}),/salah/);
no(call({action:'getAll',user:'osis:262 77001',pin:os.pin}),/Terlalu/);props.deleteProperty('gagal_'+os.row.id);ok(call({action:'getAll',user:'osis:26277001',pin:os.pin}));no(call({action:'gantiPin',user:'osis:26277001',pin:os.pin,baru:'739149'}));
/* jurnal & presensi mapel */
const j=(jam,g,o={})=>({id:[T,'r1',jam].join('|'),tanggal:T,jam:String(jam),rombelId:'r1',mapelId:'m',guruId:g,materi:'asli',hapus:'',...o}),pm=(jam,o={})=>({id:[T,'r1',jam,'s1'].join('|'),jurnalId:[T,'r1',jam].join('|'),tanggal:T,siswaId:'s1',rombelId:'r1',mapelId:'m',status:'S',hapus:'',...o});
ok(up('g1','jurnal',j(3,'g1')));no(up('g2','jurnal',j(3,'g1',{materi:'x'})),/bukan milik/);no(up('g2','jurnal',j(3,'g2',{hapus:'1'})));no(up('g3','jurnal',j(3,'g1',{hapus:'1'})));
ok(up('g1','presMapel',pm(3)));no(up('g2','presMapel',pm(3,{status:'A'})));no(up('g1','jurnal',j(3,'g1',{id:'bebas'})));
seed('pengganti',[{id:T+'|r1|3',tanggal:T,jam:'3',rombelId:'r1',mapelId:'m',guruId:'g1',penggantiId:'g2',hapus:''}]);
ok(up('g2','jurnal',j(3,'g1',{catatan:'pengganti'})));assert.equal(get('g1','jurnal')[0].guruId,'g1');ok(up('g2','presMapel',pm(3)));
ok(up('g2','jurnal',j(4,'g2')));ok(up('g1','jurnal',j(4,'g2')));assert.equal(get('g1','jurnal').find(x=>x.jam==='4').guruId,'g1');ok(up('adm','jurnal',j(3,'g1',{hapus:'1'})));ok(up('g1','jurnal',j(3,'g1')));
/* disposisi */
const d={id:'d1',suratId:'x',ringkas:'r',tanggal:T,kepada:'g1',instruksi:'asli',batas:'',status:'Baru',oleh:'KS',catatan:'',hapus:''};
no(up('g1','disposisi',d));ok(up('ks','disposisi',d));no(up('g2','disposisi',{...d,status:'Selesai'}));no(up('g1','disposisi',{...d,hapus:'1'}));
ok(up('g1','disposisi',{...d,status:'Selesai',catatan:'beres',instruksi:'diubah',kepada:'g2'}));{const x=get('ks','disposisi')[0];assert.deepEqual([x.status,x.catatan,x.instruksi,x.kepada],['Selesai','beres','asli','g1']);}
/* ekskul, kokurikuler, lab */
seed('ekskul',[{id:'e1',nama:'Pramuka',pembinaId:'g1'}]);const ae={id:'e1|s1',ekskulId:'e1',siswaId:'s1',tp:TP,nilai:'Baik',hapus:''};
ok(up('g1','anggotaEks',ae));no(up('g2','anggotaEks',ae));ok(up('kes','anggotaEks',ae));no(up('g2','presEks',{id:'e1|'+T,ekskulId:'e1',tanggal:T,hadir:'s1'}));ok(up('g1','presEks',{id:'e1|'+T,ekskulId:'e1',tanggal:T,hadir:'s1'}));
seed('kokTema',[{id:'k1',tp:TP,fasilitator:'{"7A":"g1"}'}]);const kn=s=>({id:'k1|'+s,temaId:'k1',siswaId:s,data:'{}',catatan:'',hapus:''});ok(up('g1','kokNilai',kn('s1')));ok(up('g3','kokNilai',kn('s1')));no(up('g2','kokNilai',kn('s1')));no(up('g3','kokNilai',kn('s2')));
const jl={id:'l1',unit:'Lab IPA',tanggal:T,guruId:'g1',kegiatan:'q',hapus:''};ok(up('g2','jurnalLab',jl));ok(up('g1','jurnalLab',jl));no(up('g3','jurnalLab',jl));ok(up('lab','jurnalLab',jl));no(up('lab','jurnalLab',{...jl,id:'l2',unit:'Lab Komputer'}));
/* privasi */
seed('profil',[['g1','1980-01-01'],['g2','1975-05-05'],['pus','1990-02-02']].map(([id,t])=>({id,data:JSON.stringify({hp:'08',nuptk:'9',tempatLahir:'X',tglLahir:t,gol:'IV/a'}),hapus:''})));
{const L=get('pus','profil').map(x=>[x.id,JSON.parse(x.data)]),m=Object.fromEntries(L);assert.equal(m.pus.hp,'08');for(const i of ['g1','g2'])for(const k of ['hp','nuptk','tempatLahir','tglLahir'])assert.ok(!(k in m[i]));assert.ok(m.g2.urutLahir<m.g1.urutLahir&&m.g1.urutLahir<m.pus.urutLahir);assert.equal(m.g1.gol,'IV/a');assert.equal(JSON.parse(get('adm','profil')[0].data).hp,'08');}
seed('mutasi',[{id:'m1',siswaId:'s1',alasan:'pribadi'},{id:'m2',siswaId:'s2'}]);for(const [r,n] of [['pus',0],['g1',0],['g3',1],['kes',2],['ks',2]])assert.equal(get(r,'mutasi').length,n,r);
/* akun KS & BK */
const sp=(pegawai,id='adm')=>call({action:'simpanPegawai',pegawai,...A(id)}),rp=(id,oleh)=>call({action:'resetPin',id,...A(oleh)});
no(rp('ks','adm'),/Kepala Sekolah/);no(rp('bk','adm'),/BK/);no(rp('g1','ks'));no(rp('g1','g2'));no(rp('ks','ks'));ok(rp('g2','adm'));
no(sp([{id:'ks',nama:'KS',aktif:'0'}]),/satu-satunya/);no(sp([{id:'ks',nama:'KS',peran:'Guru'}]),/satu-satunya/);
assert.equal(ok(sp([{id:'g3',nama:'Guru Tiga',peran:'Guru, Wali Kelas, Kepala Sekolah'}])).diajukan.length,1);assert.ok(!/Kepala/.test(get('adm','users').find(u=>u.id==='g3').peran));
{const r=ok(rp('bk','ks'));no(call({action:'getAll',...A('bk')}));const b=call({action:'getAll',...A('bk',r.pin)});assert.ok(b.wajibGanti&&!b.data);no(call({action:'gantiPin',baru:r.pin,...A('bk',r.pin)}));ok(call({action:'gantiPin',baru:'739150',...A('bk',r.pin)}));ok(call({action:'getAll',inti:1,...A('bk','739150')}));}
{const log=[];ctx.Logger={log:x=>log.push(x)};run('resetPinKepsek()');no(call({action:'getAll',...A('ks')}));const p=log[0].match(/(\d{6})$/)[1];assert.ok(call({action:'getAll',...A('ks',p)}).wajibGanti);run('lepasKepsek()');assert.ok(!get('adm','users').some(u=>/Kepala Sekolah/.test(u.peran)));}
/* cache: pembaca di tengah penulisan tidak meninggalkan data lama */
{run("baca_('mapel')");const sh=run("sheet_('mapel')"),g=sh.getRange;let n=0;sh.getRange=function(...a){const x=g.apply(this,a),sv=x.setValues;x.setValues=function(v){n++;run("MEMO_={}");run("baca_('mapel')");run("MEMO_={}");return sv.call(this,v);};return x;};ok(up('adm','mapel',{id:'mp1',nama:'IPA',hapus:''}));assert.ok(n);sh.getRange=g;assert.equal(get('adm','mapel').length,1);}
/* kunci bersarang & arsip */
{let ambil=0,lepas=0;const L=ctx.LockService.getScriptLock;ctx.LockService.getScriptLock=()=>({waitLock(){ambil++;},releaseLock(){lepas++;}});run("withLock_(()=>withLock_(()=>1))");assert.deepEqual([ambil,lepas],[1,1]);ctx.LockService.getScriptLock=L;}
seed('kunjungan',[{id:'q1',tanggal:'2025-01-01'},{id:'q2',tanggal:'2026-12-01'},{id:'q3',tanggal:'2025-02-01'}]);assert.equal(ok(call({action:'arsipkan',batas:'2026-07-01',...A('adm')})).hasil.kunjungan,2);assert.deepEqual(get('adm','kunjungan').map(x=>x.id),['q2']);ok(up('adm','kunjungan',{id:'q4',tanggal:T}));assert.equal(get('adm','kunjungan').length,2);
/* setup: PIN acak, bukan 123456 */
{props.deleteProperty('PIN_ADMIN');const log=[];ctx.Logger={log:x=>log.push(x)};run('setup()');assert.notEqual(props.getProperty('PIN_ADMIN'),'123456');assert.match(props.getProperty('PIN_ADMIN'),/^\d{6}$/);}
/* ingat saya di perangkat ini */
{const L=ok(call({action:'getAll',inti:1,masuk:true,ingat:true,...A('g3')}));assert.match(L.tok,/^i[0-9a-f]{80}$/);assert.equal(ok(call({action:'getAll',inti:1,masuk:true,...A('g3')})).tok,undefined);
 const T1=L.tok,lewat=(u,t)=>call({action:'getAll',inti:1,user:u,tok:t});ok(lewat('Guru Tiga',T1));
 no(lewat('Guru Tiga','i'+'0'.repeat(80)));no(lewat('Dewi Satu, S.Pd., M.M.',T1));no(lewat('Guru Tiga',T1.slice(0,40)));
 const G=ok(call({action:'gantiPin',baru:'739160',...A('g3')}));no(lewat('Guru Tiga',T1));ok(lewat('Guru Tiga',G.tok));
 assert.equal(ok(call({action:'getAll',masuk:true,ingat:true,user:'osis:26277001',pin:os.pin})).tok,undefined);
 const R=ok(rp('g3','adm'));no(lewat('Guru Tiga',G.tok));}
/* nama pengguna rapat & setel ulang semua PIN */
{for(const n of ['dewisatu','DewiSatu',' dewi.satu ']){const r=call({action:'getAll',inti:1,user:n,pin:'739146'});assert.ok(r.ok||/salah|Terlalu/.test(r.error));}
 Object.keys(props.getProperties()).filter(k=>/^gagal_/.test(k)).forEach(k=>props.deleteProperty(k));
 assert.equal(ok(call({action:'getAll',inti:1,user:'dewisatu',pin:'739146'})).id,'g1');assert.equal(ok(call({action:'getAll',inti:1,user:'pustakauji',pin:P})).id,'pus');
 no(call({action:'resetSemuaPin',konfirmasi:'SETEL ULANG',...A('g1','739146')}));no(call({action:'resetSemuaPin',...A('adm')}),/Konfirmasi/);
 /* pastikan ada satu KS dan satu BK saat reset massal diuji */
 for(const [id,peran] of [['ks','Kepala Sekolah'],['bk','BK']])ctx.upsert_('users',[{...run("baca_('users')").find(u=>u.id===id),peran,aktif:'1',pinHash:ctx.hash_(id,P)}],'uji');
 const tabel=JSON.parse(JSON.stringify(run("baca_('users')"))),R=ok(call({action:'resetSemuaPin',konfirmasi:'SETEL ULANG',...A('adm')})),pinOf=id=>(R.pin.find(x=>x.id===id)||{}).pin;
 assert.ok(R.n>=3&&R.pin.length===R.n);assert.ok(R.pin.every(x=>/^\d{6}$/.test(x.pin)));assert.ok(new Set(R.pin.map(x=>x.pin)).size>1);
 const kini=run("baca_('users')"),lindung=tabel.filter(u=>u.id==='adm'||/Kepala Sekolah|BK/.test(u.peran));for(const id of ['adm','ks','bk'])assert.ok(lindung.some(u=>u.id===id));
 lindung.forEach(u=>{assert.equal(pinOf(u.id),undefined);assert.equal(kini.find(x=>x.id===u.id).pinHash,u.pinHash);});
 no(call({action:'getAll',user:'dewisatu',pin:'123456'}));const pg=pinOf('g1');
 const r=call({action:'getAll',user:'dewisatu',pin:pg});assert.ok(r.wajibGanti&&!r.data);no(call({action:'gantiPin',baru:'123456',user:'dewisatu',pin:pg}));
 ok(call({action:'gantiPin',baru:'739180',user:'dewisatu',pin:pg}));ok(call({action:'getAll',inti:1,user:'dewisatu',pin:'739180'}));no(call({action:'getAll',user:'dewisatu',pin:pg}));}
console.log('Keamanan login, kepemilikan, privasi, akun KS/BK, cache dan arsip: lulus');
