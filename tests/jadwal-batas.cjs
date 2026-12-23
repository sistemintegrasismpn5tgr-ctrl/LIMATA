/* Aturan jadwal: pengujian fungsi bersama dan penyusun otomatis asli. */
const {ctx,call}=require('./emulator.cjs'),fs=require('fs'),vm=require('vm'),a=require('node:assert/strict');
const rules={minKosong:1,guru:[{id:'d',slot:[...['Senin','Kamis'].flatMap(h=>[1,2,3,4].map(j=>[h,j,'wajib']))]},{id:'j',slot:[['Selasa',1,'preferensi'],['Rabu',1,'preferensi'],['Senin',1,'preferensi'],['Kamis',1,'preferensi'],['Jumat',1,'preferensi']]}]};
const H=['Senin','Selasa','Rabu','Kamis','Jumat'],hari=Object.fromEntries(H.map(h=>[h,4]));
const src=fs.readFileSync(__dirname+'/../src/jadwal.js','utf8');
const js=src.slice(src.indexOf('function jdAuto('),src.indexOf('function jdTerapkan('));
const t={'r1|d|m1':8,'r1|j|m2':8};
Object.assign(ctx,{JW:()=>({maxHarian:3,blok:1}),hariAktif:()=>H,jpHari:h=>hari[h],nNum:Number,jbAturan:()=>rules,jbHari:()=>hari,jadwalAktif:()=>[],jdTarget:()=>t});
vm.runInContext(js,ctx);
const r=ctx.jdAuto(true),rows=r.add.map(x=>({guruId:x.g,hari:x.h,jam:x.j}));
a.equal(r.gagal,0);
a.equal(ctx.jbAudit(rows,rules,hari).hard.length,0);
a.equal(ctx.jbAudit(rows,rules,hari).soft.length,0);
a(!rows.some(x=>x.guruId==='d'&&['Senin','Kamis'].includes(x.hari)));
for(const g of ['d','j'])for(const h of H)a(rows.filter(x=>x.guruId===g&&x.hari===h).length<=4);
ctx.jdTarget=()=>({'r1|d|m1':13});
const bad=ctx.jdAuto(true);a(bad.gagal>=1);a.equal(ctx.jbAudit(bad.add.map(x=>({guruId:x.g,hari:x.h,jam:x.j})),rules,hari).hard.length,0);
a.throws(()=>ctx.jbNormal({minKosong:-1}));a.throws(()=>ctx.jbNormal({guru:[{id:'d',slot:[['Senin',1,'wajib'],['Senin',1,'preferensi']]}]}));
const tp='2026/2027',sem='Ganjil',pin='846271';
ctx.upsert_('config',[{id:'tp',value:tp},{id:'sem',value:sem},{id:'jadwalWaktu',value:JSON.stringify({hari:H,per:Object.fromEntries(H.map(h=>[h,{jp:4}]))})},{id:ctx.jbKunci(tp,sem),value:JSON.stringify(rules)}],'uji');
ctx.upsert_('users',[{id:'k',nama:'UJI K',peran:'Kurikulum',jenis:'Guru',aktif:'1',pinHash:ctx.hash_('k',pin)}],'uji');
ctx.upsert_('rombel',[{id:'r1',tp,nama:'7A'}],'uji');
ctx.upsert_('tugas',[{id:'t1',tp,sem,rombelId:'r1',guruId:'d',mapelId:'m1',jp:'8'},{id:'t2',tp,sem,rombelId:'r1',guruId:'j',mapelId:'m2',jp:'8'}],'uji');
const row=(g,h,j)=>({id:[tp,sem,'r1',h,j].join('|'),tp,sem,rombelId:'r1',guruId:g,mapelId:g==='d'?'m1':'m2',hari:h,jam:String(j),hapus:'',_jadwalBase:''});
const req=rows=>call({user:'UJI K',pin,action:'upsert',table:'jadwal',rows});
a.equal(req([row('d','Senin',1)]).ok,false);
a.equal(req([1,2,3,4].map(j=>row('d','Selasa',j))).ok,true); // target kosong kini preferensi
 a.equal(ctx.jbAudit([1,2,3,4].map(j=>row('d','Selasa',j)),rules,hari).soft.some(x=>x.jenis.includes('Minimal JP kosong')),true);
a.equal(req([row('j','Rabu',1)]).ok,true); // preferensi dapat dikesampingkan
console.log('LULUS: hari kosong wajib, preferensi JP pertama, minimal JP kosong, jadwal tidak layak tanpa memaksa, server tolak pelanggaran wajib.');
