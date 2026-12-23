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
  const jadwal=jadwalPada(t).filter(x=>x.hari===h);
  const sibuk=new Set(jadwal.map(x=>x.guruId+'|'+x.jam));
  const aktif=new Set(guruList().map(g=>g.id)), hitung=new Map();
  for(const p of pg)if(p.penggantiId){
    const k=p.penggantiId+'|'+p.jam;
    hitung.set(k,(hitung.get(k)||0)+1);
  }
  const records=new Map(live('konfirmasiJP').filter(x=>x.tanggal===t).map(x=>[x.id,x]));
  const kelas=new Map(rombelTP().map(x=>[x.id,x.nama]));
  return jadwal.filter(x=>kelas.has(x.rombelId)).map(x=>{
    const {rombelId:rid,mapelId:mid,guruId:asal}=x, jam=+x.jam, id=jrId(t,rid,jam);
    const g=pg.find(a=>a.rombelId===rid&&a.guruId===asal&&a.mapelId===mid&&+a.jam===jam);
    const guru=g?.penggantiId||asal, k=guru+'|'+jam;
    const cek=!!g?.penggantiId&&(!aktif.has(guru)||sibuk.has(k)||hitung.get(k)>1||ab.has(guru));
    const perlu=!guru||ab.has(guru)||cek, old=records.get(id);
    const record=old?.guruId===guru&&old.mapelId===mid?old:null;
    return {rid,mid,asal,guru,jam,id,cek,kelas:kelas.get(rid),record,versi:old?.versi||'',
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
    x.izin=plIzin_(live('pulang'),t,x.rid,x.jam);
    const last=kelompok[kelompok.length-1], prev=last?.[last.length-1];
    if(prev&&JSON.stringify(prev.izin)===JSON.stringify(x.izin)&&prev.jam+1===x.jam&&prev.rid===x.rid&&prev.mid===x.mid&&prev.asal===x.asal&&!perJam.has(x.id)&&!perJam.has(prev.id)&&!prev.record&&!x.record) last.push(x);
    else kelompok.push([x]);
  }
  const harian=new Map(presHari(t).map(p=>[p.siswaId,p.status])), kelas=kelasMap();
  el.innerHTML=kelompok.length?'':'<p class="note">'+(hariLibur(t)?'Hari libur.':'Tidak ada jam mengajar untuk dikonfirmasi hari ini.')+'</p>';
  for(const blok of kelompok){
    const {rid,mid,kelas:k,guru,asal,record}=blok[0], ss=kelas[k]||[], jam=blok.map(x=>x.jam);
    const dasar=ss.map(s=>s.id).sort().map(id=>[id,['S','I','A','D'].includes(harian.get(id))?harian.get(id):blok[0].izin.includes(id)?'I':harian.get(id)||'']);
    const awal=new Map(dasar.filter(([,v])=>['A','S','I','D'].includes(v)));
    const lama=live('presMapel').filter(p=>blok.some(x=>x.id===p.jurnalId)&&p.status);
    const nilai=record?new Map(JSON.parse(record.absen)):new Map(awal);
    if(!record)lama.forEach(p=>nilai.set(p.siswaId,p.status));
    const box=document.createElement('section'); box.className='jp-card'; box.dataset.blok=JSON.stringify([rid,mid,asal,jam]); el.append(box);
    const w=jam.map(j=>waktu.find(a=>a.j===j)?.w).filter(Boolean);
    const rentang=w.length?w[0].split('–')[0]+'–'+w[w.length-1].split('–')[1]:'';
    box.innerHTML=`<h3>${esc(mapelOf(mid).nama||mid)} · ${esc(k)}</h3>
      <div class="mut small">Jam ${jam.length>1?jam[0]+'–'+jam[jam.length-1]:jam[0]} · ${rentang} ${guru!==asal?'· Guru pengganti':''}</div>
      ${plInfoGuru(t,rid,jam)}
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
  const lama=el.querySelector('[data-pm-panel]');
  const pmState=lama?.pmState, kiri=lama?.querySelector('.pmGrid')?.scrollLeft||0, atas=lama?.querySelector('.pmGrid')?.scrollTop||0;
  const otomatis=!jam;
  const slots=jpSlots(t), h=hariDari(t), W=baris_waktu(h), hariIni=t===todayISO();
  const pilihan=uniq(slots.map(x=>x.jam));
  if(!pilihan.includes(jam))jam=jpJamAktif(t,pilihan);
  const list=slots.filter(x=>x.jam===jam), ok=list.filter(x=>x.status==='Dikonfirmasi').length;
  const perlu=list.filter(x=>x.status==='Perlu pengganti'), label=['Perlu pengganti','Menunggu','Dikonfirmasi'];
  const matches=list.filter(x=>(filter==='Semua'||x.status===filter)&&(!tingkat||jenjangOf(x.kelas)===tingkat)).sort((a,b)=>label.indexOf(a.status)-label.indexOf(b.status));
  const guru=guruList(), periode=x=>x.tp===tpAktif()&&x.sem===semAktif();
  const pa=guru.filter(g=>{const {it}=paGet(g.id);return paItems().every(k=>it[k])}).length;
  const sp=new Set(live('supervisi').filter(x=>periode(x)&&x.status==='Selesai').map(x=>x.guruId));
  const nilai=new Set(live('nilai').filter(periode).map(x=>x.rombelId)), rb=rombelTP();
  const info=[[3,'Konfirmasi kelas',ok,list.length,''],[2,'Perangkat lengkap',pa,guru.length,'perangkat'],[14,'Kelas dengan data nilai',rb.filter(r=>nilai.has(r.id)).length,rb.length,'nilai'],[1,'Guru disupervisi',guru.filter(g=>sp.has(g.id)).length,guru.length,'supervisi']];
  const agenda=agendaKalender(t).filter(a=>a.mulai<=t&&(a.selesai||a.mulai)>=t);
  const title=!list.length?(hariLibur(t)?'Hari libur':'Tidak ada jadwal'):perlu.length?(perlu.length===1?esc(perlu[0].kelas):perlu.length+' kelas')+' perlu guru pengganti':'Tidak ada laporan kekurangan guru';
  el.innerHTML=`<div class="jp-dash">
    <div class="btns"><h2>Dashboard Kurikulum</h2><input type="date" aria-label="Tanggal pantauan" value="${esc(t)}">
    ${jam?`<select aria-label="Jam pelajaran">${optHtml(pilihan.map(j=>[String(j),'Jam '+j+' · '+(W.find(a=>a.j===j)?.w||'')]),String(jam))}</select>`:''}
    ${evBoleh()&&boleh('jadwal')?'<a class="btn sm" href="#jadwal" data-ev>Evaluasi semester</a>':''}<button class="btn sm" data-today>Hari ini</button>${boleh('jadwal')?'<a class="btn sm" href="#jadwal" data-kur-report>Laporan Kurikulum</a>':''}</div>
    ${hariIni&&!S.as?`<div class="jp-sync"><span role="status" data-jp-info></span><button class="btn sm" data-jp-refresh>Perbarui</button></div>`:''}
    <div class="jp-grid"><section class="jp-banner"><b>${esc(h)} · ${jam?'Jam ke-'+jam:'Jadwal kelas'}</b>
      <h2>${title}</h2><p>${list.length?ok+' dari '+list.length+' kelas terjadwal sudah dikonfirmasi.':'Tidak ada konfirmasi yang diperlukan.'}</p>
      ${perlu.length&&boleh('piket')?'<a href="#piket" class="btn pri" data-piket>Atur pengganti →</a>':''}<img src="assets/sekolah.webp" alt=""></section>
    <section class="jp-card"><h3>Perlu ditindaklanjuti</h3>
      ${perlu.length?'<p>'+perlu.map(x=>esc(x.kelas)).join(', ')+' perlu pengganti</p>':''}
      ${pa<guru.length?'<p><a href="#perangkat">Perangkat ajar '+(guru.length-pa)+' guru belum lengkap</a></p>':''}
      ${!perlu.length&&pa===guru.length?'<p>Tidak ada tindak lanjut saat ini.</p>':''}
      <p class="small mut">Status menunggu berarti guru belum mengonfirmasi kehadiran siswa. Kelas bisa tetap berlangsung.</p></section></div>
    ${plDasbor(t,slots)}
    <div class="jp-stats">${info.map(([n,l,v,total,k])=>`<a class="jp-card" href="${k?'#'+k:'#jurnal'}" ${k?'':'data-monitor'}>${adminArt(n)}${l}<h2>${v} / ${total}</h2><progress max="${total||1}" value="${v}"></progress></a>`).join('')}</div>
    ${isAdmin()||has('Kurikulum','Kepala Sekolah')?'<section class="jp-card" data-pm-panel></section>':''}
    <div class="jp-grid"><section class="jp-card"><div class="btns"><h3>Pantauan kelas</h3><select aria-label="Tingkat" data-level>${optHtml([['','Semua tingkat'],...uniq(list.map(x=>jenjangOf(x.kelas))).filter(Boolean).map(v=>[v,'Kelas '+v])],tingkat)}</select></div>
    <div class="btns">${['Semua',...label].map(l=>`<button class="chip ${filter===l?'on':''}" data-status="${l}">${l}</button>`).join('')}</div>
    <div class="jp-list">${matches.map(x=>`<details data-rid="${esc(x.rid)}"><summary><b>${esc(x.kelas)}</b> ${esc(mapelOf(x.mid).nama||x.mid)} <span class="tag ${x.status===label[0]?'no':x.record?'ok':'wait'}">${x.status}</span></summary>
    <p>Guru terjadwal · ${esc(userName(x.asal))}${x.guru!==x.asal?'<br>Pengganti · '+esc(userName(x.guru)):''}</p></details>`).join('')||'<p>Tidak ada kelas untuk pilihan ini.</p>'}</div></section>
    <section class="jp-card"><h3>Agenda ${hariIni?'hari ini':esc(tglID(t))}</h3>${agenda.map(a=>'<p>'+esc(labelAgenda(a))+'</p>').join('')||'<p>Belum ada agenda kalender.</p>'}<a href="#kalender">Kalender akademik →</a></section></div></div>`;
  const q=k=>el.querySelector(k);
  const panel=q('[data-pm-panel]');
  if(panel){
    pmPanel(panel,t,pmState);
    panel.querySelector('.pmGrid')?.scrollTo(kiri,atas);
  }
  plTautan(el);
  const pilihanJam=otomatis?0:jam;
  if(q('[data-jp-info]'))jpAwasi(el,t,pilihanJam,jam,filter,tingkat);
  q('input').onchange=e=>jpDashboard(el,e.target.value||todayISO());
  if(q('[data-ev]'))q('[data-ev]').onclick=()=>LS.set('jdTab','evaluasi');
  if(q('[data-kur-report]'))q('[data-kur-report]').onclick=()=>LS.set('jdTab','laporan');
  q('[data-today]').onclick=()=>jpDashboard(el);
  if(jam)q('select[aria-label="Jam pelajaran"]').onchange=e=>jpDashboard(el,t,+e.target.value);
  q('[data-level]').onchange=e=>jpDashboard(el,t,pilihanJam,filter,e.target.value);
  el.querySelectorAll('[data-status]').forEach(b=>b.onclick=()=>jpDashboard(el,t,pilihanJam,b.dataset.status,tingkat));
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

// Hanya dashboard yang terlihat. Formulir guru di luar panel tidak dirender ulang.
function jpJamAktif(t,pilihan=uniq(jpSlots(t).map(x=>x.jam))){
  if(t!==todayISO())return pilihan[0];
  const now=new Date(), m=now.getHours()*60+now.getMinutes();
  const waktu=baris_waktu(hariDari(t));
  return pilihan.find(j=>waktu.some(w=>w.j===j&&menit(w.w.split('–')[1])>m))||pilihan[pilihan.length-1];
}
let jpTimer;
function jpAwasi(el,t,pilihan,jam,filter,tingkat){
  clearTimeout(jpTimer);
  const info=el.querySelector('[data-jp-info]'), tombol=el.querySelector('[data-jp-refresh]');
  const sesi=S.d, id=S.id, panel=el.querySelector('.jp-dash');
  const masihAktif=()=>panel.isConnected&&sesi===S.d&&S.id===id&&!S.as;
  let jeda=false;
  const jadwalkan=()=>{
    if(!jeda&&masihAktif())jpTimer=setTimeout(perbarui,60000);
  };
  function pesan(teks,gagal=false){
    info.toggleAttribute('data-error',gagal);
    info.textContent=teks;
  }
  function status(){
    const jamCek=el.dataset.jpCek;
    pesan((jamCek?'Dicek '+jamCek+' · ':'')+'Status kelas diperbarui tiap menit'+(pilihan?' · Jam dipilih manual':''));
  }
  function sibuk(){
    return pending()||flushing||sedangMuat()||document.querySelector('.jp-card [data-ok]:disabled,.jp-card .jp-form:not([hidden])');
  }
  async function perbarui(manual=false){
    if(!masihAktif()||tombol.disabled||(jeda&&!manual))return;
    jeda=false;
    clearTimeout(jpTimer);
    if(document.hidden){jadwalkan();return}
    if(t!==todayISO()){pesan('Hari sudah berganti. Pilih Hari ini.',true);return}
    if(!navigator.onLine){pesan('Luring. Data terakhir tetap ditampilkan.',true);jadwalkan();return}
    if(sibuk()){pesan('Pembaruan ditunda sampai pengeditan dan penyimpanan selesai.');jadwalkan();return}
    tombol.disabled=true;
    pesan('Memeriksa status kelas…');
    const tabel=['absenGuru','pengganti','konfirmasiJP'];if('pulang' in sesi)tabel.push('pulang');
    const harian=k=>sesi[k].filter(x=>x.tanggal===t&&(k==='pulang'||x.hapus!=='1'));
    const sebelum=JSON.stringify(tabel.map(harian));
    try{
      const r=await api('pantauJP',{pulang:tabel.includes('pulang'),tanggal:t,tp:tpAktif(),sem:semAktif()},AbortSignal.timeout(25000));
      if(!masihAktif())return;
      if(!r.ok||r.id!==id||r.tanggal!==t||!tabel.every(k=>Array.isArray(r.data?.[k])&&r.data[k].every(x=>x.tanggal===t))){
        // Jangan mengulang otentikasi yang ditolak dengan PIN yang sama.
        jeda=true;
        pesan(r.error||'Pembaruan gagal. Periksa versi server.',true);return;
      }
      if(sibuk()||sebelum!==JSON.stringify(tabel.map(harian))||panel.querySelector('input:focus,select:focus')){
        pesan('Pembaruan ditunda agar pilihan dan perubahan tetap tersimpan.');return;
      }
      const berubah=sebelum!==JSON.stringify(tabel.map(k=>r.data[k]));
      if(berubah)for(const k of tabel)sesi[k]=sesi[k].filter(x=>x.tanggal!==t).concat(r.data[k]);
      el.dataset.jpCek=new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});
      const baru=jpJamAktif(t);
      if(!berubah&&(pilihan||baru===jam)){status();return}
      const buka=new Set([...panel.querySelectorAll('details[open]')].map(d=>d.dataset.rid));
      const scroll=panel.querySelector('.jp-list').scrollTop;
      jpDashboard(el,t,pilihan,filter,tingkat);
      el.querySelectorAll('details[data-rid]').forEach(d=>d.open=buka.has(d.dataset.rid));
      el.querySelector('.jp-list').scrollTop=scroll;
      if(berubah&&el.id==='jpDash'){
        const mine=$('#jpMine');
        if(mine){
          const pilihanGuru=new Map([...mine.querySelectorAll('.jp-card > select')].map(a=>[a.parentElement.dataset.blok,a.value]));
          if(jpSlots(t).some(x=>x.guru===id))jpGuru(mine);
          else mine.replaceChildren();
          mine.querySelectorAll('.jp-card > select').forEach(a=>{
            const key=a.parentElement.dataset.blok;
            if(pilihanGuru.has(key))a.value=pilihanGuru.get(key);
          });
        }
        if($('#jpNotice'))$('#jpNotice').innerHTML=berandaHariIni();
      }
    }catch(e){
      if(masihAktif())pesan('Belum bisa memperbarui. Data terakhir tetap ditampilkan. Akan dicoba lagi.',true);
    }finally{
      tombol.disabled=false;jadwalkan();
    }
  }
  status();
  tombol.onclick=()=>perbarui(true);
  tombol.addEventListener('jp-resume',()=>perbarui());
  jadwalkan();
}
window.addEventListener('online',()=>document.querySelector('[data-jp-refresh]')?.dispatchEvent(new Event('jp-resume')));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)document.querySelector('[data-jp-refresh]')?.dispatchEvent(new Event('jp-resume'))});
