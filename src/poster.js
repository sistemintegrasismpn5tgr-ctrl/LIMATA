// Poster per kelas dan per guru. Seluruh gambar dirender di perangkat pengguna.
const temaGuru = [
  ['Sains',/\b(ipa|ipas|sains|biologi|kimia|fisika)\b|pengetahuan alam/,'#c6eee5','#ffdce4','#d9c5f8',['planet','atom','lab','mikroskop','dna','molekul']],
  ['Matematika',/matematika|\b(mtk|mat)\b/,'#cce6ff','#ffe4af','#c7d3ff',['segitiga','π','√x','kalkulator','÷','∑']],
  ['Bahasa Inggris',/inggris|english|bing/,'#cde9fc','#ffd9dc','#c7d5ff',['ABC','Hi!','Aa','pena','Hello','A+']],
  ['Bahasa',/bahasa|^indonesia$|bindo|sunda|jawa|literasi/,'#ffe1ca','#fbd1df','#f2bed2',['Aa','?!','ABC','pena','abc','A+']],
  ['Sosial',/\bips\b|sosial|geografi|sejarah|ekonomi/,'#bde9df','#ffdfb5','#acd7ed',['bumi','kompas','N','peta','E','W']],
  ['Pancasila',/pancasila|pkn|kewarganegaraan/,'#ffd5d7','#ffe6cd','#ffbabc',['bendera','★','RI','pena','17','08']],
  ['Olahraga',/pjok|penjas|olahraga|jasmani/,'#c2f0d8','#ffe9b0','#a6deef',['bola','GO!','★','piala','1','2']],
  ['Teknologi',/informatika|\btik\b|komputer|koding/,'#c2ebff','#e8ddff','#b9c9ff',['laptop','</>','01','mouse','{ }','@']],
  ['Seni',/seni|prakarya|musik|budaya/,'#ffd5e7','#ffe3b4','#dac2ff',['palet','♫','♪','kuas','★','♫']],
  ['Agama',/agama|\bpai|akhlak|budi pekerti|qur.an/,'#bfeada','#ffebc2','#a7dacf',['buku','★','♥','pena','★','♥']],
  ['Bimbingan',/konseling|\bbk\b/,'#ffdae8','#d8f6e6','#e3ceff',['♥','Hi!','★','pena','♥','★']],
  ['Sekolah',/.*/,'#ccedf6','#ffdfdf','#d8c8f7',['bumi','★','Aa','pena','A+','♥']]
];
let mediaPoster;
const temaKelas = ['Ruang kelas',null,'#c6eee5','#ffdce4','#d9c5f8',['planet','palet','buku','pena','dna','segitiga','bumi','atom']];
function posterJadwal(el,g,kelas=false) {
  const semua=jadwalAktif().filter(r=>(kelas?r.rombelId:r.guruId)===g.id);
  if(!semua.length) {
    if(kelas) el.innerHTML='<p class="small mut">Poster kelas akan tampil setelah jam pelajaran pertama diisi.</p>';
    return;
  }
  const semesterDua=/^2026[/-]2027$/.test(tpAktif()) && /^(genap|2|II)$/i.test(semAktif());
  const temaKey='temaFolioKelas|'+tpAktif()+'|'+g.id;
  const pilihan=kelas?[temaKelas,...temaGuru]:[['Otomatis'],...temaGuru];
  const awal=kelas?LS.get(temaKey,temaKelas[0]):'Otomatis';
  const ids=uniq(semua.map(r=>r.mapelId)), nama=id=>mapelOf(id).nama||kodeMapel(id);
  el.innerHTML=`<div class="row" style="gap:8px;align-items:end;flex-wrap:wrap;margin-bottom:12px">
    ${kelas?`<label class="f">Waktu pada Folio/F4<select id="psJam">${optHtml([['aktif','Pengaturan sekolah'],['pdf','Semester 2 · 2026/2027 (7A)']],semesterDua&&/^7\s*A$/i.test(g.nama)?'pdf':'aktif')}</select></label>`:`<label class="f" style="max-width:100%">Poster mengajar<select id="psMapel" style="max-width:100%">${optHtml([...(ids.length>1?[['','Semua mapel']]:[]),...ids.map(id=>[id,nama(id)])],ids.length>1?'':ids[0])}</select></label>`}
    <label class="f">Tema<select id="psTema">${optHtml(pilihan.map(([n])=>[n,n]),awal)}</select></label>
    <button class="btn pri" id="psPNG" disabled>Unduh PNG</button><button class="btn" id="psPrint" disabled>Cetak / PDF</button></div>
    <div class="small" id="psInfo" role="status"></div><canvas role="img" style="width:100%;display:block;border-radius:14px;margin:10px 0 20px"></canvas>`;
  const jamCetak=el.querySelector('#psJam');
  const c=el.querySelector('canvas'), select=$('#psMapel'), tema=$('#psTema'), info=$('#psInfo'), png=$('#psPNG'), print=$('#psPrint');
  if(!mediaPoster) {
    const logo=new Image(); logo.src='assets/logo-smpn5.png';
    const font=new FontFace('PosterLima','url(assets/LilitaOne.ttf)');
    mediaPoster=Promise.all([logo.decode().then(()=>logo).catch(()=>null),font.load().then(f=>document.fonts.add(f)).catch(()=>null)]);
  }
  async function gambar(){
    print.disabled=png.disabled=true;
    const [logo]=await mediaPoster;
    if(!el.isConnected)return;
    const id=select?.value, mapel=id?nama(id):'', rows=semua.filter(r=>!id||r.mapelId===id);
    const gaya=pilihan.find(([n,re])=>tema.value!=='Otomatis'?n===tema.value:re && re.test((mapel+' '+(id?kodeMapel(id):'')).toLowerCase()));
    const indeks=kelas?jdIndex().byGuru:{};
    const bentrok=(kelas && semua.some(r=>indeks[r.guruId+'|'+r.hari+'|'+r.jam]?.length>1)) || semua.some(r=>semua.some(x=>x!==r && r.hari===x.hari && +r.jam===+x.jam));
    const acuan=jamCetak?.value==='pdf';
    const hari=acuan?HARI_ALL:hariAktif();
    const invalid=rows.some(r=>!hari.includes(r.hari)||!(+r.jam>=1&&+r.jam<=(acuan?(r.hari==='Jumat'?5:9):jpHari(r.hari))&&Number.isInteger(+r.jam)));
    info.textContent=invalid?'Ada JP di luar jam aktif. Periksa pengaturan waktu pelajaran.':
      (bentrok?'Ada jadwal bentrok. Periksa rincian sebelum mencetak. ':'')+'Tema '+gaya[0]+' · '+rows.length+' JP per minggu · '+(kelas?(acuan?'Waktu mengikuti PDF 7A. Pengaturan sekolah tetap sama.':'Waktu mengikuti pengaturan sekolah.'):'Warna biru menandai jam di luar jadwal sekolah.');
    c.style.display=invalid?'none':'block';
    if(invalid)return;
    const judul=kelas?'Jadwal Kelas '+g.nama:['Jadwal',mapel,g.nama].filter(Boolean).join(' ');
    c.setAttribute('aria-label',judul+'. Rincian ada di tabel berikut.');
    const wali=kelas && userName(g.waliId);
    const sub=kelas?(wali?'Wali kelas · '+wali:'Semester '+semAktif()+' · '+tpAktif()):g.nama;
    if(kelas) lembarKelas(c,g,rows,gaya,logo,acuan);
    else lukisPoster(c,sub,mapel,rows,gaya,logo);
    png.onclick=()=>c.toBlob(b=>b?saveFile(judul.replace(/[\\/:*?"<>|]/g,'-')+'.png',b):toast('Gambar gagal disimpan'));
    if(kelas) print.onclick=()=>pratinjau(judul,[`<div class="rp-page dk folio-kelas" style="padding:0"><img alt="${esc(judul)}" style="display:block;width:215mm;height:329mm;object-fit:contain" src="${c.toDataURL()}"></div>`]);
    else print.onclick=()=>pratinjau(judul,[halaman(`<img alt="${esc(judul)}" style="display:block;width:100%;max-height:196mm;object-fit:contain" src="${c.toDataURL()}">`,true)]);
    print.disabled=png.disabled=false;
  }
  if(jamCetak) jamCetak.onchange=gambar;
  if(select) select.onchange=()=>{tema.value='Otomatis';gambar()};
  tema.onchange=()=>{if(kelas) LS.set(temaKey,tema.value);gambar()};
  gambar();
}

function lukisPoster(canvas,guru,mapel,rows,[, ,mint,pink,lilac,ikon],logo){
  canvas.width=2400;canvas.height=1560;
  const c=canvas.getContext('2d'), ink='#39264f', garis='#534465', putih='#fffdf8', emas='#ffcf77';
  c.scale(2,2); c.lineJoin=c.lineCap='round'; c.textAlign='center';c.textBaseline='middle';
  function cat(fill,stroke=garis,w=3,p){
    if(fill){c.fillStyle=fill;p?c.fill(p):c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;p?c.stroke(p):c.stroke()}
  }
  function path(d,f,s,w){cat(f,s,w,new Path2D(d))}
  function bulat(x,y,a,b,f,s,w,r=0){c.beginPath();c.ellipse(x,y,a,b,r,0,Math.PI*2);cat(f,s,w)}
  function kotak(x,y,a,b,r,f,s,w){c.beginPath();c.roundRect(x,y,a,b,r);cat(f,s,w)}
  function teks(t,x,y,sz,max,h=ink,outline=0){
    c.font=sz+'px PosterLima, sans-serif';
    if(outline){c.lineWidth=outline;c.strokeStyle='white';c.strokeText(t,x,y,max)}
    c.fillStyle=h;c.fillText(t,x,y,max);
  }
  function posisi(x,y,r,s,fn){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore()}
  function daun(x,y,r,s){posisi(x,y,r,s,()=>{
    path('M0 0 Q-11 -50 13 -107',null,'#548a82',3);
    for(let i=0;i<6;i++)posisi(i*i*.34-2,-12-i*15,i%2?-.88:.86,.92,()=>{
      path('M0 0 Q-22 -27 0 -43 Q19 -32 0 0Z',i%2?'#93cec0':'#b8e2cb','#578e81',2);
      path('M0 0 L0 -31',null,'#578e81',1.6);
    });
  })}
  function gambarIkon(k,x,y,r,s){posisi(x,y,r,s,()=>{
    switch(k){
      case 'planet':
        bulat(0,0,53,53,lilac);
        path('M-40 -32 Q-3 -18 40 -32 M-49 13 Q0 35 49 13 M-32 40 Q0 48 32 40',null,'#ae95ce',4);
        path('M-51 -12 C-145 9 -80 24 0 23 S140 3 51 -12 L52 -3 C119 8 44 13 0 13 S-114 6 -52 -3Z',emas);
        path('M-36 -21 Q-27 -38 -8 -41',null,'#ffffffad',6);break;
      case 'atom':
        for(const a of [0,1.047,-1.047])bulat(0,0,53,17,null,garis,3,a);
        for(const [a,b,f] of [[0,0,lilac],[50,6,mint],[-25,-42,pink],[-19,42,emas]])bulat(a,b,7,7,f);
        break;
      case 'lab':
        path('M-16 -48 L16 -48 L16 -12 Q69 50 35 50 L-35 50 Q-69 50 -16 -12Z','#e9f5ff');
        path('M-23 6 Q-9 -1 0 5 T23 6 Q53 43 32 43 H-32 Q-53 43 -23 6',mint,null);
        kotak(-22,-57,44,12,5,lilac);for(const [a,b] of [[-13,16],[8,32],[17,18],[2,-6]])bulat(a,b,4,4,'white',null);break;
      case 'mikroskop':
        path('M3 -48 C-74 -47 -73 60 -18 66 H22 V42 C-40 50 -45 -23 3 -26Z',lilac);
        kotak(-44,61,102,18,5,lilac);kotak(-10,25,65,10,3,'#b9b2d6');
        kotak(0,-75,22,75,2,'#ab92d0');kotak(-4,-58,30,52,4,lilac);
        kotak(-5,-83,32,12,2,'#81709e');kotak(3,-5,15,16,2,'#81709e');
        bulat(-32,-17,13,13,pink);bulat(-32,-17,6,6,putih);break;
      case 'dna':
        for(let a=-55;a<=55;a+=10){const b=22*Math.sin(a*Math.PI/60);path('M'+a+' '+b+'v'+(-2*b),null,'#c285a5',4)}
        path('M-60 0 Q-30 -45 0 0 T60 0',null,'#618cab',7);path('M-60 0 Q-30 45 0 0 T60 0',null,'#89c8ba',7);break;
      case 'molekul':
        path('M-62 -4 L-30 13 L0 -12 L34 13 L66 -8 M0 -12 L0 23',null,garis,6);
        for(const [a,b,f] of [[-62,-4,lilac],[-30,13,mint],[0,-12,emas],[34,13,lilac],[66,-8,pink],[0,23,pink]])bulat(a,b,11,11,f);break;
      case 'segitiga':
        path('M-60 43 H65 L-60 -52Z M-35 25 H12 L-35 -10Z',emas);
        for(let a=-50;a<50;a+=10)path('M'+a+' 43v-8',null,garis,2);break;
      case 'kalkulator':
        kotak(-45,-65,90,130,12,lilac);kotak(-35,-54,70,31,6,putih);teks('123',0,-38,22,60);
        for(let i=0;i<9;i++)kotak(-34+i%3*24,-10+Math.floor(i/3)*23,18,17,4,i%3===2?emas:putih);break;
      case 'bumi':
        bulat(0,0,53,53,'#acdafa');path('M-45 -23 L-25 -42 L0 -40 L-7 -12 L-27 -2 L-13 12 L-24 36 L-35 7Z M15 -32 L38 -27 L46 -6 L27 -2 L19 25 L4 12 L2 -6 L21 -14Z','#96d7ae',null);break;
      case 'bola':
        bulat(0,0,52,52,putih);path('M0 -20 L19 -6 L12 16 H-12 L-19 -6Z M0 -20 V-52 M19 -6 L49 -16 M12 16 L31 41 M-12 16 L-31 41 M-19 -6 L-49 -16',ink);break;
      case 'bendera':path('M-42 55V-49Q-17 -61 5 -43T52 -43V14Q30 30 5 14T-42 8',putih);path('M-40 -48Q-17 -59 5 -42T50 -41V-15Q28 1 5 -15T-40 -19Z','#ef6175',null);break;
      case 'laptop':kotak(-55,-44,110,78,9,lilac);kotak(-46,-35,92,60,5,putih);teks('</>',0,-6,34,80);kotak(-67,34,134,12,6,mint);break;
      case 'mouse':kotak(-30,-45,60,90,30,lilac);path('M0 -45Q41 -75 6 -88 M-30 -8H30 M0 -45V-8',null);break;
      case 'kompas':bulat(0,0,47,47,putih);path('M-22 31L-7 -6L22 -31L7 6Z','#ff899a');break;
      case 'peta':path('M-45 -46L-15 -33L15 -46L45 -33V46L15 33L-15 46L-45 33Z M-15 -33V46 M15 -46V33',mint);break;
      case 'piala':path('M-26 -37H-48Q-50 -3 0 0Q50 -3 48 -37H26 M-32 -48H32Q32 7 6 13V36H23V49H-23V36H-6V13Q-32 7 -32 -48Z',emas);teks('1',0,-19,35,24);break;
      case 'palet':bulat(0,0,56,44,'#ffe0ac');for(const [a,b,f] of [[-32,-9,lilac],[0,-22,mint],[32,-9,pink],[-18,16,putih]])bulat(a,b,10,10,f);break;
      case 'kuas':path('M0 -78Q-44 -15 0 -23Q31 -27 0 -78Z',lilac);kotak(-9,-22,18,95,7,emas);break;
      case 'buku':path('M0 -30Q-24 -48 -55 -33V38Q-26 24 0 42Q28 24 55 38V-33Q24 -48 0 -30V42',putih);break;
      case 'pena':kotak(-15,-68,30,112,4,emas);kotak(-15,-77,30,21,6,pink);path('M-15 44H15L0 77Z','#ffe1bd');path('M-6 64H6L0 77Z',ink);break;
      default:teks(k,0,0,68,106,ink,10);
    }
  })}
  kotak(0,0,1200,780,0,'#fffbf3',null);
  path('M0 135Q70 87 168 96T400 0H0Z M1200 0H892Q940 68 1080 74T1200 230Z M0 780V620Q30 701 150 688T308 780Z M1200 780V635Q1050 680 980 780Z',mint,null);
  for(const p of [[3,117,.35,.95],[217,39,.79,.65],[306,230,-.87,.78],[879,218,.26,.7],[1199,355,-.63,.92],[4,570,.72,.76],[228,776,.7,.92],[540,780,-.6,.65],[703,786,.45,.83],[996,793,-1.37,.73],[1195,685,-.4,.92]])daun(...p);
  for(const [x,y] of [[42,186],[300,51],[888,57],[1010,25],[1169,149],[84,259],[100,486],[1128,461],[357,748],[840,703],[1095,728],[190,714]]){
    posisi(x,y,.25,1,()=>path('M0 -13L4 -4L14 0L4 4L0 13L-4 4L-14 0L-4 -4Z',emas,null));
    bulat(x-20,y+18,4,4,'#ee9db5',null);bulat(x+9,y+23,3,3,'#72b5a8',null);
  }
  [[1088,78,-.35,1.11],[984,172,.16,.96],[1143,221,.22,1.03],[49,373,.28,1.26],[601,726,-.09,1],[394,720,-.04,.93]].forEach((p,i)=>gambarIkon(ikon[i],...p));
  for(let i=0;i<3;i++)posisi(43,703-i*54,-.14,1,()=>{
    kotak(-74,-23,145,52,12,[lilac,pink,mint][i]);kotak(-72,-15,133,35,8,putih);
    path('M-58 -3H48 M-58 8H42',null,'#d6bbc2',2);
  });
  gambarIkon(ikon[6]||ikon[2],1137,571,-.24,1.18);
  gambarIkon(ikon[7]||ikon[1],815,733,.12,.73);
  if(logo)c.drawImage(logo,65,21,173,181);
  path('M289 76Q610 32 913 73',null,pink,79);
  const title=('Jadwal Mengajar '+mapel).trim().toUpperCase();
  c.font='76px PosterLima, sans-serif';
  const width=c.measureText(title).width, factor=Math.min(1,660/width);
  let pos=0;
  for(const ch of title){
    const w=c.measureText(ch).width, dx=(pos+w/2-width/2)*factor;
    posisi(598+dx,59+.0002*dx*dx,.0004*dx,1,()=>{c.scale(factor,1);teks(ch,0,0,76,w+5,ink,8)});
    pos+=w;
  }
  kotak(346,110,506,56,30,lilac,null);
  teks(guru.toUpperCase(),599,139,44,475);
  kotak(308,174,582,44,24,mint,null);
  teks(String(cfg('sekolah')).replace(/^UPT Satuan Pendidikan /i,'').toUpperCase(),599,197,29,545);
  const x=137,y=239,W=934,H=422,L=149,A=60,B=47,N=maxJP(),dx=(W-L)/N,dy=(H-A-B)/5;
  const kelas=Object.fromEntries(rombelTP().map(r=>[r.id,r.nama]));
  c.save();c.beginPath();c.roundRect(x,y,W,H,17);c.clip();
  kotak(x,y,W,H,0,putih,null);kotak(x,y,L,H,0,'#efe5ff',null);
  kotak(x,y,L,A+B,0,lilac,null);kotak(x+L,y,W-L,A,0,mint,null);kotak(x+L,y+A,W-L,B,0,pink,null);
  teks('HARI',x+L/2,y+(A+B)/2,40,L-20);
  teks('JAM PELAJARAN',x+(W+L)/2,y+A/2,43,520,ink,5);
  for(const d of [-1,1])for(const b of [-1,1])posisi(x+(W+L)/2+d*182,y+A/2+b*8,-d*b*.44,1,()=>bulat(0,0,10,3,'#a770b6',null));
  const line=(a,b,u,v,w=1.6)=>path('M'+a+' '+b+'L'+u+' '+v,null,garis,w);
  HARI_ALL.forEach((h,i)=>{
    const top=y+A+B+i*dy, tengah=top+dy/2, n=hariAktif().includes(h)?jpHari(h):0;
    if(n<N)kotak(x+L+n*dx,top,(N-n)*dx,dy,0,'#c3eaf5',null);
    teks(h.toUpperCase(),x+L/2,tengah,31,L-17);
    for(let j=1;j<=N;j++){
      const a=rows.filter(r=>r.hari===h && +r.jam===j), mid=x+L+(j-.5)*dx;
      if(!a.length)continue;
      const label=a.map(r=>kelas[r.rombelId]||'?').join(' / '), color=a.length>1?'#ba2447':ink;
      teks(label,mid,tengah-(mapel?0:9),mapel?32:26,dx-9,color);
      if(!mapel)teks(a.map(r=>kodeMapel(r.mapelId)).join(' / '),mid,tengah+15,17,dx-7,'#695585');
    }

  });
  for(let i=0;i<5;i++)line(x,y+A+B+i*dy,x+W,y+A+B+i*dy,i?1.25:3);
  for(let j=0;j<N;j++){
    const left=x+L+j*dx;
    line(left,y+(j?A:0),left,y+H,j?1.3:2.5);
    teks(String(j+1),left+dx/2,y+A+B/2,34,dx-5);
  }
  line(x+L,y+A,x+W,y+A,2); c.restore();kotak(x,y,W,H,17,null,ink,4);
  teks('TP '+tpAktif()+'  •  '+semAktif()+'  •  '+rows.length+' JP',1017,699,22,246);
}

// Acuan cetak PDF 7A. Tidak menulis ke jadwalWaktu atau data JP sekolah.
function waktuKelas(h,acuan){
  if(!acuan)return baris_waktu(h);
  const jumat=h==='Jumat', kegiatan=['Upacara Bendera','Literasi Budaya','Kepramukaan','Budaya Membaca','Pengajian'];
  const bagian=[{w:'07.00–07.40',ket:kegiatan[HARI_ALL.indexOf(h)]}];
  let menit=460;
  function tambah(durasi,ket,j){
    const awal=jamStr(menit); menit+=durasi;
    bagian.push({w:awal+'–'+jamStr(menit),ket,j});
  }
  for(let j=1;j<=(jumat?5:9);j++){
    tambah(35,'',j);
    if(j===3){tambah(25,'Istirahat 1');tambah(jumat?25:30,'Makan Bergizi Gratis (MBG)')}
    if(j===6)tambah(35,'Istirahat 2 (Ishoma)');
  }
  return bagian;
}

// Perluas singkatan pada lembar cetak tanpa mengubah data master.
const namaMapelCetak=new Map(MAPEL_STD.map(([kode,nama])=>[kode,nama]));
for(const [alias,kode] of Object.entries({BIND:'BIN',BINDO:'BIN',BING:'BIG',BINGGRIS:'BIG',MAT:'MTK',PPANCASILA:'PP',PPKN:'PP',PENDIDIKANPANCASILA:'PP',PENDIDIKANPANCASILADANKEWARGANEGARAAN:'PP',SENI:'SB'}))
  namaMapelCetak.set(alias,namaMapelCetak.get(kode));
namaMapelCetak.set('BK','Bimbingan dan Konseling');
namaMapelCetak.set('KKA','Koding dan Kecerdasan Artifisial');
function mapelLengkap(id){
  const nama=String(mapelOf(id).nama||kodeMapel(id)).trim();
  if(/^PJOK$/i.test(mapelOf(id).kode)||/^(PJOK|PENJAS(?:KES)?|OLAHRAGA|PENDIDIKANJASMANI(?:DAN)?OLAHRAGA(?:DAN)?KESEHATAN)$/i.test(nama.replace(/[.,\s]/g,'')))return 'PJOK';
  return namaMapelCetak.get(nama.toUpperCase().replace(/[.\s]/g,''))||nama;
}

function lembarKelas(canvas,rombel,rows,tema,logo,acuan){
  const [,,mint,pink,lilac]=tema;
  const c=canvas.getContext('2d'), ink='#1e315d',mut='#425779',W=1240,H=Math.round(W*330/215);
  canvas.width=W*2;canvas.height=H*2;c.scale(2,2);
  function box(x,y,w,h,r,f){
    c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
  }
  function tulis(t,x,y,size,max,color=ink,bold=true,align='left'){
    c.fillStyle=color;c.font=(bold?'bold ':'')+size+'px Arial, sans-serif';
    const lebar=c.measureText(t).width;
    if(lebar>max)c.font=(bold?'bold ':'')+(size*max/lebar)+'px Arial, sans-serif';
    c.textBaseline='middle';c.textAlign=align;c.fillText(t,x,y,max);
  }
  const hari=acuan?HARI_ALL:hariAktif();
  const daftar=hari.map(h=>waktuKelas(h,acuan));
  const sem=/^(genap|2|II)$/i.test(semAktif())?'2':'1';
  const sekolah=cfg('sekolah').replace(/^UPT Satuan Pendidikan /i,'');
  box(0,0,W,H,0,'white');
  box(43,36,1154,131,22,'#f0f3fc');
  if(logo)c.drawImage(logo,65,49,98,103);
  tulis(sekolah.toUpperCase(),188,64,21,760,mut);
  tulis('Jadwal Pelajaran',186,105,50,760);
  tulis('Semester '+sem+'    •    Tahun pelajaran '+tpAktif()+'    •    '+rows.length+' JP',189,144,21,770,mut);
  box(991,47,192,109,16,ink);
  tulis('KELAS',1087,73,18,155,mint,true,'center');
  tulis(rombel.nama,1087,119,61,157,'white',true,'center');
  tulis('Wali kelas',50,195,22,125,mut);
  tulis(userName(rombel.waliId)||'–',186,195,22,547);
  if(acuan && sem==='2' && /^2026[/-]2027$/.test(tpAktif()))
    tulis('Berlaku mulai Senin, 4 Januari 2027',1187,195,21,449,mut,true,'right');
  const dy=(H-77-220-45*hari.length)/daftar.flat().length;
  let y=220;
  hari.forEach((h,i)=>{
    const items=daftar[i], tinggi=35+dy*items.length;
    c.save();c.beginPath();c.roundRect(43,y,1154,tinggi,12);c.clip();
    box(43,y,1154,35,0,ink);
    // Nama hari menaungi kolom mapel dan nama guru.
    for(const x of [282,374,1090]) box(x,y+3,1.5,32,0,'#b6c8ea');
    tulis('WAKTU',162.5,y+18,16,220,'white',true,'center');
    tulis('JAM KE',328,y+18,15,82,'white',true,'center');
    tulis(h.toUpperCase(),732,y+18,21,696,'white',true,'center');
    tulis('KET',1143.5,y+18,16,97,'white',true,'center');
    y+=35;
    for(const b of items){
      const yy=y+dy/2+1, jp=b.j, awal=b===items[0]&&!jp;
      const warna=awal?lilac:/MBG/.test(b.ket)?mint: pink;
      box(43,y,1154,dy+.2,0,jp?(jp%2?'#ffffff':'#f5f7fc'):warna);
      tulis(b.w,162.5,yy,Math.min(19,dy*.83),209,mut,true,'center');
      if(jp){
        const data=rows.filter(r=>r.hari===h && +r.jam===jp);
        tulis(jp,328,yy,19,54,ink,true,'center');
        tulis(data.map(r=>mapelLengkap(r.mapelId)).join(' / ')||'–',394,yy,18,330);
        tulis(data.map(r=>userName(r.guruId)).join(' / ')||'–',744,yy,18,330,ink,false);
      }else{
        tulis(b.ket||'Istirahat',394,yy,18,596);
        tulis(awal?b.ket.split(' ')[0]==='Upacara'?'Upacara':b.ket:/MBG/.test(b.ket)?'MBG':'Istirahat',1143.5,yy,15,97,mut,true,'center');
      }
      y+=dy;
    }
    c.restore();c.strokeStyle='#c7d1e2';c.lineWidth=1;c.strokeRect(45,y-1,1150,1);y+=10;
  });
  tulis('Waktu dalam WIB',50,H-49,18,200,mut);
  tulis('Jalan Daan Mogot No. 82, Kota Tangerang 15119    •    (021) 5523230    •    NPSN 20606754',1189,H-49,18,900,mut,false,'right');
}
