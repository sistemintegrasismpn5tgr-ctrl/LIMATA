/* Konfirmasi berdiri sendiri, terpisah dari jurnal dan kehadiran harian. */
const jpStatus = {H:'Hadir',S:'Sakit',I:'Izin',D:'Dispensasi',X:'Tidak di kelas',A:'Alpa'};
function jpSiap(el) {
  if (perluGS(el,'konfirmasiJP')) return false;
  const tabel=['jadwal','presensi','absenGuru','pengganti','konfirmasiJP','kalender','siswa','rombel','presMapel'];
  if(tabel.map(k=>S.d[k]).some(a=>BELUM.has(a))) {
    el.innerHTML='<p class="note">Memuat jadwal dan presensi…</p>'; return false;
  }
  return true;
}
function jpSlots(t) {
  const h=hariDari(t);
  if(hariLibur(t)) return [];
  const ab=new Set(agHari(t).map(x=>x.guruId)), pg=pgHari(t);
  const records=new Map(live('konfirmasiJP').filter(x=>x.tanggal===t).map(x=>[x.id,x]));
  const kelas=new Map(rombelTP().map(x=>[x.id,x.nama]));
  return jadwalAktif().filter(x=>x.hari===h&&kelas.has(x.rombelId)).map(x=>{
    const {rombelId:rid,mapelId:mid,guruId:asal}=x, jam=+x.jam, id=jrId(t,rid,jam);
    const g=pg.find(a=>a.rombelId===rid&&a.guruId===asal&&a.mapelId===mid&&+a.jam===jam);
    const guru=g?.penggantiId||asal, perlu=!guru||ab.has(guru), old=records.get(id);
    const record=old?.guruId===guru&&old.mapelId===mid?old:null;
    return {rid,mid,asal,guru,jam,id,kelas:kelas.get(rid),record,versi:old?.versi||'',
      status:perlu?'Perlu pengganti':record?'Dikonfirmasi':'Menunggu'};
  }).sort((a,b)=>a.jam-b.jam||sortKelas(a.kelas,b.kelas));
}
function jpRekap(){
  const rows=live('konfirmasiJP'), ids=new Set(rows.map(x=>x.id));
  return live('presMapel').filter(p=>!ids.has(p.jurnalId)).concat(rows.flatMap(r=>
    JSON.parse(r.absen).map(([siswaId,status])=>({siswaId,status,jurnalId:r.id,tanggal:r.tanggal,rombelId:r.rombelId,mapelId:r.mapelId,jam:r.jam}))));
}
function jpGuru(el){
  if(!jpSiap(el))return;
  const t=todayISO(), h=hariDari(t), kelompok=[];
  const waktu=h==='Minggu'?[]:baris_waktu(h);
  const perJam=new Set(live('presMapel').filter(p=>p.tanggal===t&&p.status).map(p=>p.jurnalId));
  for(const x of jpSlots(t).filter(x=>x.guru===S.id&&x.status!=='Perlu pengganti')){
    const last=kelompok[kelompok.length-1], prev=last?.[last.length-1];
    if(prev&&prev.jam+1===x.jam&&prev.rid===x.rid&&prev.mid===x.mid&&prev.asal===x.asal&&!perJam.has(x.id)&&!perJam.has(prev.id)&&!prev.record&&!x.record) last.push(x);
    else kelompok.push([x]);
  }
  const harian=new Map(presHari(t).map(p=>[p.siswaId,p.status])), kelas=kelasMap();
  el.innerHTML=kelompok.length?'':'<p class="note">'+(hariLibur(t)?'Hari libur.':'Tidak ada jam mengajar untuk dikonfirmasi hari ini.')+'</p>';
  for(const blok of kelompok){
    const {rid,mid,kelas:k,guru,asal,record}=blok[0], ss=kelas[k]||[], jam=blok.map(x=>x.jam);
    const dasar=ss.map(s=>s.id).sort().map(id=>[id,harian.get(id)||'']);
    const awal=new Map(dasar.filter(([,v])=>['A','S','I','D'].includes(v)));
    const lama=live('presMapel').filter(p=>blok.some(x=>x.id===p.jurnalId)&&p.status);
    const nilai=record?new Map(JSON.parse(record.absen)):new Map(awal);
    if(!record)lama.forEach(p=>nilai.set(p.siswaId,p.status));
    const box=document.createElement('section'); box.className='jp-card'; el.append(box);
    const w=jam.map(j=>waktu.find(a=>a.j===j)?.w).filter(Boolean);
    const rentang=w.length?w[0].split('–')[0]+'–'+w[w.length-1].split('–')[1]:'';
    box.innerHTML=`<h3>${esc(mapelOf(mid).nama||mid)} · ${esc(k)}</h3>
      <div class="mut small">Jam ${jam.length>1?jam[0]+'–'+jam[jam.length-1]:jam[0]} · ${rentang} ${guru!==asal?'· Guru pengganti':''}</div>
      <div class="jp-summary"></div><div class="jp-form" hidden></div>
      <div class="btns"></div><p class="small mut" role="status"></p>`;
    const form=box.querySelector('.jp-form'), bar=box.querySelector('.btns'), msg=box.querySelector('p');
    function ringkas(){
      const kec=ss.filter(s=>nilai.has(s.id));
      box.querySelector('.jp-summary').innerHTML=`<b>${ss.length-kec.length} hadir dari ${ss.length} siswa</b>
        <div class="small">${kec.map(s=>esc(s.nama)+' — '+esc(jpStatus[nilai.get(s.id)])).join('<br>')}</div>
        <div class="small mut">${record?'✓ Sudah dikonfirmasi':lama.length?'Periksa catatan per jam yang sudah ada.':'Acuan dari piket dan wali kelas. Siswa tanpa catatan dianggap hadir.'}</div>`;
    }
    ringkas();
    if(!ss.length||S.as){msg.textContent=S.as?'Mode pratinjau':'Belum ada siswa aktif.';continue}
    function tombol(){
      bar.innerHTML=(record?'':'<button class="btn pri" data-ok>Konfirmasi sesuai</button>')+'<button class="btn" data-edit>'+(record?'Koreksi jam ini':'Ada perubahan')+'</button>';
      if(!record)bar.querySelector('[data-ok]').onclick=simpan;
      bar.querySelector('[data-edit]').onclick=()=>{
        form.hidden=false;
        form.innerHTML='<p class="small">Ubah hanya siswa yang berbeda. Presensi harian tetap sama.</p>'+ss.map(s=>`<label>${esc(s.nama)}<select>${optHtml(Object.entries(jpStatus),nilai.get(s.id)||'H')}</select></label>`).join('');
        form.onchange=()=>{form.querySelectorAll('select').forEach((a,i)=>a.value==='H'?nilai.delete(ss[i].id):nilai.set(ss[i].id,a.value));ringkas()};
        bar.innerHTML='<button class="btn pri">Simpan konfirmasi</button><button class="btn">Batal</button>';
        bar.firstChild.onclick=simpan;bar.lastChild.onclick=()=>jpGuru(el);
      };
    }
    tombol();
    if(blok.length>1){
      const pilih=document.createElement('select');
      pilih.setAttribute('aria-label','Jam yang dikonfirmasi');
      pilih.innerHTML=optHtml([['','Semua jam di blok ini'],...jam.map(n=>[String(n),'Hanya jam '+n])],'');
      box.insertBefore(pilih,bar);
    }
    async function simpan(){
      if(pending()||flushing){msg.textContent='Tunggu sinkronisasi selesai, lalu coba lagi.';return}
      const ubah=ss.filter(s=>nilai.get(s.id)!==awal.get(s.id)).map(s=>[s.id,nilai.get(s.id)||'H']);
      const target=S.d;
      box.querySelectorAll('button,select').forEach(a=>a.disabled=true);msg.textContent='Menyimpan…';
      try{
        const pilih=box.querySelector(':scope > select')?.value;
        const targetJam=blok.filter(x=>!pilih||x.jam===+pilih);
        const r=await api('konfirmasiJP',{tp:tpAktif(),sem:semAktif(),tanggal:t,rid,mid,jam:targetJam.map(x=>x.jam),dasar,ubah,versi:targetJam.map(x=>x.versi)});
        if(!r.ok)throw Error(r.error||'Konfirmasi gagal');
        if(S.d!==target)return;
        target.konfirmasiJP=target.konfirmasiJP.filter(a=>!r.rows.some(x=>a.id===x.id)).concat(r.rows);
        toast('Kehadiran jam '+targetJam.map(x=>x.jam).join(', ')+' dikonfirmasi',true);
        if(el.isConnected)render();
      }catch(e){msg.textContent=e.message;box.querySelectorAll('button,select').forEach(a=>a.disabled=false)}
    }
  }
}

function jpDashboard(el,t=todayISO(),jam=0,filter='Semua',tingkat=''){
  if(!jpSiap(el))return;
  if(['perangkat','supervisi','nilai'].map(k=>S.d[k]).some(a=>BELUM.has(a))){el.innerHTML='<p class="note">Memuat ringkasan kurikulum…</p>';return}
  const slots=jpSlots(t), h=hariDari(t), W=h==='Minggu'?[]:baris_waktu(h);
  const hariIni=t===todayISO(), now=new Date(), m=now.getHours()*60+now.getMinutes();
  const pilihan=uniq(slots.map(x=>x.jam)), aktif=W.find(a=>a.j&&menit(a.w)<=m&&m<menit(a.w.split('–')[1]));
  if(!pilihan.includes(jam))jam=hariIni&&pilihan.includes(aktif?.j)?aktif.j:pilihan[0];
  const list=slots.filter(x=>x.jam===jam), ok=list.filter(x=>x.status==='Dikonfirmasi').length;
  const perlu=list.filter(x=>x.status==='Perlu pengganti'), label=['Perlu pengganti','Menunggu','Dikonfirmasi'];
  const matches=list.filter(x=>(filter==='Semua'||x.status===filter)&&(!tingkat||jenjangOf(x.kelas)===tingkat)).sort((a,b)=>label.indexOf(a.status)-label.indexOf(b.status));
  const guru=guruList(), periode=x=>x.tp===tpAktif()&&x.sem===semAktif();
  const pa=guru.filter(g=>{const {it}=paGet(g.id);return paItems().every(k=>it[k])}).length;
  const sp=new Set(live('supervisi').filter(x=>periode(x)&&x.status==='Selesai').map(x=>x.guruId));
  const nilai=new Set(live('nilai').filter(periode).map(x=>x.rombelId)), rb=rombelTP();
  const info=[[3,'Konfirmasi kelas',ok,list.length,''],[2,'Perangkat lengkap',pa,guru.length,'perangkat'],[14,'Kelas dengan data nilai',rb.filter(r=>nilai.has(r.id)).length,rb.length,'nilai'],[1,'Guru disupervisi',guru.filter(g=>sp.has(g.id)).length,guru.length,'supervisi']];
  const agenda=live('kalender').filter(a=>a.mulai<=t&&(a.selesai||a.mulai)>=t);
  const title=!list.length?(hariLibur(t)?'Hari libur':'Tidak ada jadwal'):perlu.length?(perlu.length===1?esc(perlu[0].kelas):perlu.length+' kelas')+' perlu guru pengganti':'Tidak ada laporan kekurangan guru';
  el.innerHTML=`<div class="jp-dash">
    <div class="btns"><h2>Dashboard Kurikulum</h2><input type="date" aria-label="Tanggal pantauan" value="${esc(t)}">
    ${jam?`<select aria-label="Jam pelajaran">${optHtml(pilihan.map(j=>[String(j),'Jam '+j+' · '+(W.find(a=>a.j===j)?.w||'')]),String(jam))}</select>`:''}
    <button class="btn sm" data-today>Hari ini</button></div>
    <div class="jp-grid"><section class="jp-banner"><b>${esc(h)} · ${jam?'Jam ke-'+jam:'Jadwal kelas'}</b>
      <h2>${title}</h2><p>${list.length?ok+' dari '+list.length+' kelas terjadwal sudah dikonfirmasi.':'Tidak ada konfirmasi yang diperlukan.'}</p>
      ${perlu.length&&boleh('piket')?'<a href="#piket" class="btn pri" data-piket>Atur pengganti →</a>':''}<img src="assets/sekolah.webp" alt=""></section>
    <section class="jp-card"><h3>Perlu ditindaklanjuti</h3>
      ${perlu.length?'<p>'+perlu.map(x=>esc(x.kelas)).join(', ')+' perlu pengganti</p>':''}
      ${pa<guru.length?'<p><a href="#perangkat">Perangkat ajar '+(guru.length-pa)+' guru belum lengkap</a></p>':''}
      ${!perlu.length&&pa===guru.length?'<p>Tidak ada tindak lanjut saat ini.</p>':''}
      <p class="small mut">Status menunggu berarti guru belum mengonfirmasi kehadiran siswa. Kelas bisa tetap berlangsung.</p></section></div>
    <div class="jp-stats">${info.map(([n,l,v,total,k])=>`<a class="jp-card" href="${k?'#'+k:'#jurnal'}" ${k?'':'data-monitor'}>${adminArt(n)}${l}<h2>${v} / ${total}</h2><progress max="${total||1}" value="${v}"></progress></a>`).join('')}</div>
    <div class="jp-grid"><section class="jp-card"><div class="btns"><h3>Pantauan kelas</h3><select aria-label="Tingkat" data-level>${optHtml([['','Semua tingkat'],...uniq(list.map(x=>jenjangOf(x.kelas))).filter(Boolean).map(v=>[v,'Kelas '+v])],tingkat)}</select></div>
    <div class="btns">${['Semua',...label].map(l=>`<button class="chip ${filter===l?'on':''}" data-status="${l}">${l}</button>`).join('')}</div>
    <div class="jp-list">${matches.map(x=>`<details><summary><b>${esc(x.kelas)}</b> ${esc(mapelOf(x.mid).nama||x.mid)} <span class="tag ${x.status===label[0]?'no':x.record?'ok':'wait'}">${x.status}</span></summary>
    <p>Guru terjadwal · ${esc(userName(x.asal))}${x.guru!==x.asal?'<br>Pengganti · '+esc(userName(x.guru)):''}</p></details>`).join('')||'<p>Tidak ada kelas untuk pilihan ini.</p>'}</div></section>
    <section class="jp-card"><h3>Agenda ${hariIni?'hari ini':esc(tglID(t))}</h3>${agenda.map(a=>'<p>'+esc(a.nama)+'</p>').join('')||'<p>Belum ada agenda kalender.</p>'}<a href="#kalender">Kalender akademik →</a></section></div></div>`;
  const q=k=>el.querySelector(k);
  q('input').onchange=e=>jpDashboard(el,e.target.value||todayISO());
  q('[data-today]').onclick=()=>jpDashboard(el);
  if(jam)q('select[aria-label="Jam pelajaran"]').onchange=e=>jpDashboard(el,t,+e.target.value);
  q('[data-level]').onchange=e=>jpDashboard(el,t,jam,filter,e.target.value);
  el.querySelectorAll('[data-status]').forEach(b=>b.onclick=()=>jpDashboard(el,t,jam,b.dataset.status,tingkat));
  if(q('[data-piket]'))q('[data-piket]').onclick=()=>{LS.set('pkD',hariIni?'':t);LS.set('pkTab','guru')};
  q('[data-monitor]').onclick=e=>{e.preventDefault();q('.jp-list').scrollIntoView({block:'center'})};
}
function jpMenu(root){
  const input=root.querySelector('[data-jp-search]');
  if(!input)return;
  input.oninput=()=>{
    const term=input.value.trim().toLowerCase();
    root.querySelectorAll('a[data-k]').forEach(a=>a.style.display=a.textContent.toLowerCase().includes(term)?'':'none');
    root.querySelectorAll('details').forEach(d=>{
      const match=[...d.querySelectorAll('a')].some(a=>!a.style.display);
      d.style.display=match?'':'none';
      if(term)d.removeAttribute('name');else d.name=root.id==='nav'?'admin-menu-side':'admin-menu-hp';
      d.open=term?match:!!d.querySelector('a.on');
    });
  };
}
