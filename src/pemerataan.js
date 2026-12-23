// Beban terjadwal per tugas dan waktu mengajar unik per guru dihitung terpisah.
function rataData(){
  const hari=hariAktif(), guru=new Map(), sel=new Map(), kelas=new Map(rombelTP().map(r=>[r.id,r.nama]));
  const batas=Number(JW().maksGuru)||MAX_JTM, maksimal=nNum(JW().maxHarian)||2;
  function ambil(id){
    if(!guru.has(id))guru.set(id,{id,nama:userName(id)||id||'Tanpa guru',tugas:new Map(),jam:hari.map(()=>new Map()),target:0,total:0,kurang:0,lebih:0});
    return guru.get(id);
  }
  guruList().forEach(g=>ambil(g.id));
  function tugas(g,r){
    const k=r.rombelId+'|'+r.mapelId;
    if(!g.tugas.has(k))g.tugas.set(k,{nama:(kelas.get(r.rombelId)||'?')+' · '+kodeMapel(r.mapelId),target:0,total:0});
    return g.tugas.get(k);
  }
  for(const r of tugasAktif()){
    const g=ambil(r.guruId), n=nNum(r.jp);
    g.target+=n;tugas(g,r).target+=n;
  }
  const rows=jadwalAktif();
  for(const r of rows){
    const g=ambil(r.guruId), jam=g.jam[hari.indexOf(r.hari)], j=+r.jam;
    g.total++;tugas(g,r).total++;
    if(!jam.has(j))jam.set(j,[]);
    jam.get(j).push(r);
    sel.set(jiKey(r),r);
  }
  for(const g of guru.values()){
    for(const t of g.tugas.values()){
      g.kurang+=Math.max(0,t.target-t.total);
      g.lebih+=Math.max(0,t.total-t.target);
    }
    g.sela=g.jam.map(jam=>jam.size?Array.from({length:Math.max(...jam.keys())},(_,i)=>i+1).filter(j=>j>Math.min(...jam.keys())&&!jam.has(j)):[]);
    g.kosong=g.sela.flat().length;
    g.bentrok=g.jam.reduce((n,jam)=>n+[...jam.values()].filter(a=>a.length>1).length,0);
    g.lampau=g.total>batas||g.target>batas;
  }
  return {hari,guru,sel,kelas,batas,maksimal,duplikat:sel.size!==rows.length};
}

// Uji pindah atau tukar satu JP di kelas yang sama. Kedua guru harus bebas
// dan tidak boleh mendapat tambahan sela atau sebaran yang lebih timpang.
function rataSaran(g,d){
  const {hari,sel,kelas,maksimal,guru}=d;
  if(d.duplikat)return 'Periksa isian ganda pada jam dan kelas yang sama.';
  if(g.bentrok)return 'Selesaikan bentrok di jadwal induk sebelum meratakan JP.';
  const slot=(i,j)=>hari[i]+' JP '+j;
  const isi=(r,i,j)=>sel.get(jdId(r.rombelId,hari[i],j));
  function muat(r,i){
    if(!kelas.has(r.rombelId))return false;
    if(r.hari===hari[i])return true;
    let n=0;
    for(let j=1;j<=jpHari(hari[i]);j++)if(isi(r,i,j)?.mapelId===r.mapelId)n++;
    return n<maksimal;
  }
  function nilai(x,a,j,b,k){
    if(x.bentrok||x.jam[b].has(k))return -1;
    const beda=a===b?0:x.jam[a].size-x.jam[b].size-1;
    if(beda<0)return -1;
    let hemat=0;
    for(const i of new Set([a,b])){
      const u=new Set(x.jam[i].keys());
      if(i===a)u.delete(j);
      if(i===b)u.add(k);
      hemat+=x.sela[i].length-(u.size?Math.max(...u)-Math.min(...u)+1-u.size:0);
    }
    return hemat<0?-1:hemat*10+beda;
  }
  let terbaik=0, teks='';
  for(const [a,jam] of g.jam.entries())for(const [j,[r]] of jam){
    for(const [b,h] of hari.entries())for(let k=1;k<=jpHari(h);k++){
      const skor=nilai(g,a,j,b,k);
      if(skor<=terbaik||!muat(r,b))continue;
      const lain=isi(r,b,k);
      if(lain&&(!muat(lain,a)||nilai(guru.get(lain.guruId),b,k,a,j)<0))continue;
      terbaik=skor;
      const asal=kelas.get(r.rombelId)+' · '+kodeMapel(r.mapelId)+' ('+slot(a,j)+')';
      teks=lain?'Tukar '+asal+' dengan '+jiNama(lain)+' ('+slot(b,k)+').':'Pindahkan '+asal+' ke '+slot(b,k)+'.';
      teks+=skor>=10?' Sela berkurang '+Math.floor(skor/10)+' JP.':' Beban '+hari[a]+' dan '+h+' lebih merata.';
    }
  }
  return teks||(g.kurang?'Lengkapi JP yang kurang di Per kelas.':'Tidak ada usulan pindah atau tukar satu JP yang memperbaiki sebaran atau sela.');
}

function jdRata(el){
  const d=rataData(), semua=[...d.guru.values()].sort(urutNama);
  function status(g){
    return [g.bentrok&&g.bentrok+' bentrok',g.kurang&&'Kurang '+g.kurang,g.lebih&&'Lebih '+g.lebih,g.lampau&&'Lewat batas',!g.tugas.size&&'Tanpa tugas'].filter(Boolean);
  }
  el.innerHTML=`<h3>Pemerataan jam mengajar</h3>
    <p class="small mut">Target mengikuti pembagian tugas per kelas dan mapel. Batas peringatan mingguan ${d.batas} JP. Angka harian menghitung jam unik. Sela hanya menghitung JP kosong di antara jam mengajar.</p>
    <div class="row"><label class="f">Cari guru<input id="rtCari" type="search" placeholder="Nama guru"></label>
    <label class="f">Tampilkan<select id="rtFilter">${optHtml([['','Semua guru'],['kurang','Kurang JP'],['lebih','Lebih JP'],['kosong','Ada sela'],['bentrok','Bentrok'],['lampau','Lewat batas']],'')}</select></label><span class="mut small" id="rtN"></span></div>
    <div id="rtList"></div>`;
  const list=$('#rtList');
  function tampil(){
    const f=$('#rtFilter').value,q=$('#rtCari').value.trim().toLowerCase();
    const hasil=semua.filter(g=>(!f||g[f])&&g.nama.toLowerCase().includes(q));
    $('#rtN').textContent=hasil.length+' dari '+semua.length+' guru';
    list.innerHTML=hasil.map(g=>`<details class="rtGuru">
      <summary><span><b>${esc(g.nama)}</b><small>${g.total} dari ${g.target} JP · ${g.kosong} JP sela</small></span>
      <span class="rtHari">${g.jam.map((u,i)=>`<span>${d.hari[i].slice(0,3)}<b style="--isi:${100*u.size/jpHari(d.hari[i])}%">${u.size}</b></span>`).join('')}</span>
      <strong>${status(g).join(' · ')||'Sesuai target'}</strong></summary>
      <div class="rtDetail small"></div></details>`).join('')||'<p>Tidak ada guru yang cocok.</p>';
    list.querySelectorAll('details').forEach((box,i)=>{
      box.ontoggle=()=>{
        if(!box.open)return;
        const g=hasil[i], body=box.lastElementChild;
        body.innerHTML=`<b>Rincian harian</b>
        ${g.jam.map((jam,n)=>{
          const tabrak=[...jam].filter(([,a])=>a.length>1).map(([j])=>j);
          return jam.size?`<div>${d.hari[n]} · JP ${[...jam.keys()].sort().join(', ')}${g.sela[n].length?' · Sela JP '+g.sela[n].join(', '):''}${tabrak.length?' · Bentrok JP '+tabrak.join(', '):''}</div>`:'';
        }).join('')}
        ${[...g.tugas.values()].filter(t=>t.total!==t.target).map(t=>`<div>${esc(t.nama)} · ${t.total} dari ${t.target} JP</div>`).join('')}
        <p><b>Saran</b> · ${esc(g.tugas.size?rataSaran(g,d):'Periksa pembagian tugas guru.')} Jadwal tidak berubah otomatis.</p>
        ${g.tugas.size?'<button class="btn">Tinjau di jadwal induk</button>':''}`;
        const btn=body.querySelector('button');
        if(btn)btn.onclick=()=>{
          LS.set('jiFilter|'+S.id+'|'+tpAktif()+'|'+semAktif(),{hari:'',guru:g.id});
          LS.set('jdTab','induk');render();
        };
      };
    });
  }
  $('#rtCari').oninput=$('#rtFilter').onchange=tampil;tampil();
}
