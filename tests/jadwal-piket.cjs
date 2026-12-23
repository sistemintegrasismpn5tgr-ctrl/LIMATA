/* Piket: preferensi kosong, pencocokan unik, cakupan, pengecualian, dan penulisan TT. */
const {ctx,call}=require('./emulator.cjs'),a=require('node:assert/strict');
const H=['Senin','Selasa','Rabu','Kamis','Jumat'],hari=Object.fromEntries(H.map(h=>[h,8]));
const people=Array.from({length:30},(_,i)=>({id:'g'+i,duk:i+1}));
const raw={minKosong:1,piketKecuali:['g29']},T={},rows=[];
for(let i=0;i<30;i++){const g='g'+i;for(let d=0;d<5;d++){if(d===i%5)continue;for(let j=1;j<=((i>=25)?7:3);j++)rows.push({guruId:g,hari:H[d],jam:j,rombelId:'r'+i,mapelId:'m'});}T['r'+i+'|'+g+'|m']=rows.filter(x=>x.guruId===g).length;}
const q=ctx.jbPiketPlan(rows,people,raw,hari,T);
a.equal(q.short,0);a.equal(q.uncovered,0);a.equal(q.noFree,0);
const ids=q.days.flatMap(d=>d.team.map(g=>g.id));a.equal(new Set(ids).size,25);a(!ids.includes('g29'));
a(q.days.every(d=>d.team.length===5&&d.team.every(g=>g.teaches<=5)));
const full=Array.from({length:8},(_,i)=>({guruId:'x',hari:'Senin',jam:i+1}));
a.equal(ctx.jbAudit(full,raw,hari).hard.length,0);a(ctx.jbAudit(full,raw,hari).soft.some(x=>x.jenis.includes('Minimal')));
const tp='2026/2027',sem='Ganjil',pin='846271';
ctx.upsert_('users',[{id:'k',nama:'UJI K',jenis:'Guru',peran:'Kurikulum',aktif:'1',pinHash:ctx.hash_('k',pin)},...people.map(g=>({...g,nama:g.id,jenis:'Guru',aktif:'1'}))],'uji');
ctx.upsert_('config',[{id:'tp',value:tp},{id:'sem',value:sem},{id:'jadwalWaktu',value:JSON.stringify({hari:H,per:Object.fromEntries(H.map(h=>[h,{jp:8}]))})},{id:ctx.jbKunci(tp,sem),value:JSON.stringify(raw)}],'uji');
ctx.upsert_('tugas',Object.entries(T).map(([k,jp])=>{const [rombelId,guruId,mapelId]=k.split('|');return {id:k,tp,sem,rombelId,guruId,mapelId,jp:String(jp)};}),'uji');
ctx.upsert_('jadwal',rows.map(x=>({...x,tp,sem,id:[tp,sem,x.rombelId,x.hari,x.jam].join('|')})),'uji');
ctx.upsert_('tt',[{id:'lain',tp,sem,guruId:'g0',kategori:'Wali Kelas',jenis:'Wali Kelas 7A'}],'uji');
const team=q.days.flatMap(d=>d.team.map(g=>({id:g.id,h:d.h})));
const jadwalBase=ctx.jbPiketSnapshot(ctx.baca_('jadwal'));
const req=team=>call({user:'UJI K',pin,action:'simpanPiketJadwal',tp,sem,base:'',jadwalBase,team});
a.equal(req([...team.slice(0,-1),team[0]]).ok,false);
a.equal(req(team).ok,true);
ctx.MEMO_={};const tt=ctx.baca_('tt').filter(x=>x.hapus!=='1');a.equal(tt.filter(x=>x.kategori==='Piket Harian').length,25);a(tt.some(x=>x.id==='lain'));
a.equal(req(team).ok,false); // snapshot lama
console.log('LULUS: JP kosong preferensi, 5 petugas/hari, satu hari/minggu, cakupan, pengecualian dan simpan Tugas Tambahan.');

// Pada cakupan setara, dahulukan beban <30 JP kemudian nomor DUK lebih besar.
const calon=people.slice(0,26), beban={'r|g25|m':30};
const pilih=list=>ctx.jbPiketPlan([],list,{},hari,beban);
a.equal(pilih(calon).high,0);
a.equal(pilih(calon.slice(1)).high,1);
a.equal(pilih(calon.slice(2)).short,1);
a.equal(ctx.jbPiketPlan([],calon,{},hari,{}).duk,350); // 2..26
