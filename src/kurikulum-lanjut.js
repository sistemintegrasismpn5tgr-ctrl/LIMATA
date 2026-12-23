/* Periode aktif mengikuti tahun ajaran Juli–Juni. */
function kurRentang(){
  const y=Number(tpAktif().slice(0,4));
  return /genap|^2$/i.test(semAktif()) ? [y+1+'-01-01',y+1+'-06-30'] : [y+'-07-01',y+'-12-31'];
}
function kurKandidat(t,x){
  const sama=new Set(tugasAktif().filter(a=>a.mapelId===x.mapelId).map(a=>a.guruId));
  const jumlah=new Map(), [awal,akhir]=kurRentang();
  const blokir=new Set(agHari(t).map(a=>a.guruId));
  blokir.add(x.guruId);
  for(const a of jadwalPada(t)){
    if(a.mapelId===x.mapelId)sama.add(a.guruId);
    if(a.hari===hariDari(t)&&+a.jam===+x.jam)blokir.add(a.guruId);
  }
  for(const a of live('pengganti')){
    if(!a.penggantiId||!plJPBerlaku(a))continue;
    if(a.tanggal===t&&+a.jam===+x.jam){
      if(a.rombelId!==x.rombelId)blokir.add(a.penggantiId);
      continue;
    }
    if(a.tanggal>=awal&&a.tanggal<=akhir&&a.tanggal<=t)jumlah.set(a.penggantiId,(jumlah.get(a.penggantiId)||0)+1);
  }
  const terakhir=pkRisikoPengganti(t,x);
  return guruList().filter(g=>!blokir.has(g.id)).map(g=>({g,sama:sama.has(g.id),jp:jumlah.get(g.id)||0,risiko:g.id===terakhir}))
    .sort((a,b)=>Number(a.risiko)-Number(b.risiko)||Number(b.sama)-Number(a.sama)||a.jp-b.jp||urutNama(a.g,b.g));
}
function kurOpsi(t,x,p){
  const list=kurKandidat(t,x);
  const konflik=p.penggantiId&&!list.some(a=>a.g.id===p.penggantiId);
  return (konflik?`<option disabled selected value="${esc(p.penggantiId)}">Periksa jadwal · ${esc(userName(p.penggantiId))}</option>`:'')+
    list.map(({g,sama,jp,risiko},i)=>`<option value="${esc(g.id)}" ${p.penggantiId===g.id?'selected':''}>${i?'':'★ '}${esc(g.nama)} · ${sama?'mapel sama · ':''}${jp} JP${risiko?' · petugas piket terakhir':''}</option>`).join('');
}
function kurBentrok(){
  const slots=new Map(), beban=new Map(), nama=new Map(rombelTP().map(r=>[r.id,r.nama]));
  const batas=Number(JW().maksGuru)||MAX_JTM, pesan=[];
  for(const x of jadwalAktif()){
    const k=[x.rombelId,x.hari,x.jam].join('|');
    if(slots.has(k))pesan.push(`${nama.get(x.rombelId)} · ${x.hari} jam ${x.jam} · ${kodeMapel(slots.get(k))} dan ${kodeMapel(x.mapelId)}`);
    slots.set(k,x.mapelId);beban.set(x.guruId,(beban.get(x.guruId)||0)+1);
  }
  for(const [g,n] of beban)if(n>batas)pesan.push(userName(g)+' · '+n+' JP melebihi batas '+batas+' JP per minggu');
  return pesan;
}
function kurIsian(students,records,rid,subjects,nilai,presensi){
  const [awal,akhir]=kurRentang(), buku=new Map(), rekap=new Map(), changes=[];
  if(nilai)for(const m of subjects){
    const key=rsNorm(m.nama);
    buku.set(key,buku.has(key)?null:nlGet(rid,m.id));
  }
  if(presensi)for(const a of live('presensi')){
    if(a.tanggal<awal||a.tanggal>akhir||a.tanggal>todayISO()||!['S','I','A'].includes(a.status))continue;
    if(!rekap.has(a.siswaId))rekap.set(a.siswaId,new Map());
    rekap.get(a.siswaId).set(a.tanggal,a.status);
  }
  for(const s of students){
    const data=JSON.parse(JSON.stringify(records.get(s.id))), detail=[];
    for(const m of data.mapel){
      const b=buku.get(rsNorm(m.nama));
      if(!b?.r)continue;
      const nilaiAkhir=nlRapor(b.d,s.id);
      if(nilaiAkhir==null)continue;
      if(!String(m.nilai??'').trim()){m.nilai=String(nilaiAkhir);detail.push(m.nama+' '+nilaiAkhir)}
      if(+m.nilai===nilaiAkhir&&!m.capaian.trim()){
        const des=nlDesk(b.d,s.id,m.nama);
        if(des){m.capaian=des;detail.push('Capaian '+m.nama)}
      }
    }
    if(presensi){
      const hari=[...(rekap.get(s.id)||new Map()).values()];
      for(const [k,v] of [['sakit','S'],['izin','I'],['alpa','A']]){
        if(String(data[k]??'').trim())continue;
        const n=hari.filter(x=>x===v).length;
        if(n){data[k]=String(n);detail.push(rsExtra[k]+' '+n+' hari')}
      }
    }
    if(detail.length)changes.push({s,data,detail});
  }
  return changes;
}
function kurPerangkat(el,gs,I){
  const bar=document.createElement('div');bar.className='btns';
  bar.innerHTML='<input type="search" aria-label="Cari guru" placeholder="Cari guru…"><select aria-label="Kelengkapan">'+optHtml(['Semua','Belum lengkap','Belum mengumpulkan','Lengkap'],'Semua')+'</select><select aria-label="Dokumen yang kurang">'+optHtml([['','Semua dokumen'],...I.map(x=>[x,'Belum ada · '+x])],'')+'</select><span class="small" role="status"></span>';
  bar.querySelectorAll('input,select').forEach(a=>a.style.maxWidth='100%');
  el.querySelector('.scroll').before(bar);
  const [q,stat,dok]=bar.querySelectorAll('input,select'), rows=el.querySelectorAll('tbody tr');
  const state=kurFilterPA.get(S.id)||{q:'',stat:'Semua',dok:''};
  kurFilterPA.set(S.id,state);
  q.value=state.q;stat.value=state.stat;if(I.includes(state.dok))dok.value=state.dok;
  function pilih(){
    Object.assign(state,{q:q.value,stat:stat.value,dok:dok.value});
    let n=0;
    gs.forEach((g,i)=>{
      const it=paGet(g.id).it, kurang=I.filter(x=>!it[x]);
      const cocok=g.nama.toLowerCase().includes(q.value.trim().toLowerCase())&&(!dok.value||!it[dok.value])&&
        [true,kurang.length>0,kurang.length===I.length,!kurang.length][stat.selectedIndex];
      rows[i].hidden=!cocok;
      if(cocok)n++;
      const td=rows[i].cells[0];
      if(!td.querySelector('small')&&kurang.length){
        const sm=document.createElement('small');sm.style.display='block';sm.textContent='Kurang · '+kurang.join(', ');td.append(sm);
      }
    });
    bar.querySelector('span').textContent=n+' dari '+gs.length+' guru';
  }
  bar.oninput=pilih;pilih();
}
const kurFilterPA=new Map();
const kurFilterSup=new Map();
function kurSupervisi(el,L,gs,w){
  const belum=gs.filter(g=>!L.some(x=>x.guruId===g.id)), t=todayISO();
  const bar=document.createElement('div');bar.className='note';
  const terlambat=x=>x.status!=='Selesai'&&x.tanggal<t;
  bar.innerHTML=`<details><summary>${belum.length} guru belum dijadwalkan · ${L.filter(terlambat).length} jadwal terlewat</summary>
    <div class="btns">${belum.map(g=>w?`<button class="btn sm" data-pilih="${esc(g.id)}">${esc(g.nama)}</button>`:esc(g.nama)).join(' ')}</div></details>
    <div class="btns"><input type="search" placeholder="Cari guru…" aria-label="Cari guru supervisi"><select aria-label="Status supervisi">${optHtml(['Semua','Terlewat','Terjadwal','Selesai','Ada tindak lanjut'],'Semua')}</select><span role="status"></span></div>`;
  const tabel=el.querySelector('.scroll');tabel.before(bar);
  bar.querySelectorAll('[data-pilih]').forEach(b=>b.onclick=()=>{$('#spG').value=b.dataset.pilih;$('#spD').focus()});
  const q=bar.querySelector('input'), f=bar.querySelector('select');
  const saved=kurFilterSup.get(S.id)||{q:'',i:0};q.value=saved.q;f.selectedIndex=saved.i;
  function cari(){
    kurFilterSup.set(S.id,{q:q.value,i:f.selectedIndex});
    let n=0;
    tabel.querySelectorAll('tbody tr').forEach((row,i)=>{
      const x=L[i]; if(!x)return;
      row.hidden=!userName(x.guruId).toLowerCase().includes(q.value.toLowerCase())||
        ![true,terlambat(x),x.status!=='Selesai',x.status==='Selesai',!!x.tindak?.trim()][f.selectedIndex];
      if(!row.hidden)n++;
    });
    bar.querySelector('span').textContent=n+' catatan';
  }
  bar.oninput=cari;cari();
}

function kurLaporan(el){
  if(!isAdmin()&&!has('Kurikulum','Kepala Sekolah'))return;
  const [awal,akhir]=kurRentang(), t=todayISO(), sampai=t<awal?awal:t>akhir?akhir:t;
  const ready=['jadwal','pengganti','konfirmasiJP','supervisi','perangkat','kalender'].map(k=>S.d[k]);
  if(ready.some(x=>!x||BELUM.has(x))){el.textContent='Menunggu data kurikulum. Pastikan versi server sudah sesuai.';return}
  const tanggal=(id,label,v)=>`<label class="f">${label}<input type="date" id="${id}" min="${awal}" max="${akhir}" value="${v}"></label>`;
  el.innerHTML=`<div class="btns">${tanggal('kuMulai','Dari',sampai.slice(0,8)+'01')}${tanggal('kuAkhir','Sampai',sampai)}</div>
    <p class="small mut">JP terjadwal dihitung dari jadwal aktif tanpa hari libur. Konfirmasi mencakup jam pengganti. Perangkat dan supervisi mengikuti semester aktif. Tanggal tanpa versi menggunakan jadwal kerja.</p><div id="kuHasil"></div>`;
  function hitung(){
    const a=$('#kuMulai').value,b=$('#kuAkhir').value,out=$('#kuHasil');
    if(!a||!b||a<awal||a>b||b>akhir){out.textContent='Pilih rentang tanggal dalam semester aktif.';return}
    const rentang=x=>x.tanggal>=a&&x.tanggal<=b;
    const jumlah=new Map();
    for(let d=new Date(a+'T00:00:00Z');d.toISOString().slice(0,10)<=b;d.setUTCDate(d.getUTCDate()+1)){
      const iso=d.toISOString().slice(0,10), h=hariDari(iso);
      if(!hariLibur(iso))for(const x of jadwalPada(iso))if(x.hari===h)jumlah.set(x.guruId,(jumlah.get(x.guruId)||0)+1);
    }
    const guru=guruList(), by=new Map(guru.map(g=>[g.id,[g.nama,0,0,0,0]]));
    const tambah=(g,i,n=1)=>{if(by.has(g))by.get(g)[i]+=n};
    for(const [id,n] of jumlah)tambah(id,1,n);
    const pg=new Map(live('pengganti').filter(x=>rentang(x)&&x.penggantiId&&plJPBerlaku(x)).map(x=>[x.id,x]));
    for(const x of pg.values())tambah(x.penggantiId,3);
    for(const x of live('konfirmasiJP').filter(rentang).filter(plJPBerlaku)){
      tambah(x.guruId,2);
      if(pg.get(x.id)?.penggantiId===x.guruId)tambah(x.guruId,4);
    }
    const sup=live('supervisi').filter(x=>x.tp===tpAktif()&&x.sem===semAktif());
    const head=['Guru','JP terjadwal','JP dikonfirmasi','JP pengganti','JP pengganti dikonfirmasi','Perangkat','Supervisi selesai'];
    const rows=guru.map(g=>[...by.get(g.id),paPct(g.id)+'%',sup.filter(x=>x.guruId===g.id&&x.status==='Selesai').length]);
    const title='Rekap Kurikulum · '+a+' – '+b;
    const table=R=>`<table class="t kn"><thead><tr>${head.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${R.map(row=>'<tr>'+row.map(v=>'<td>'+esc(String(v))+'</td>').join('')+'</tr>').join('')}</tbody></table>`;
    if(!rows.length){out.textContent='Belum ada guru aktif.';return}
    out.innerHTML='<div class="btns"><button class="btn" id="kuX">Unduh Excel</button><button class="btn" id="kuP">Cetak F4</button></div><div class="scroll">'+table(rows)+'</div>';
    const excel=()=>{
      const wb=XLSX.utils.book_new();
      function sheet(n,r){XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(r),n)}
      sheet('Beban mengajar',[[title],['Jadwal aktif, tanpa libur. Perangkat dan supervisi per semester.'],head,...rows]);
      sheet('Perangkat', [['Guru','Dokumen belum lengkap','Catatan'],...guru.map(g=>{const {it,cat}=paGet(g.id);return [g.nama,paItems().filter(k=>!it[k]).join(', '),cat]})]);
      sheet('Supervisi',[['Tanggal','Guru','Status','Tindak lanjut'],...sup.map(x=>[x.tanggal,userName(x.guruId),x.status,x.tindak])]);
      saveFile(title+'.xlsx',xlsxBlob(wb));
    };
    $('#kuX').onclick=excel;
    $('#kuP').onclick=()=>{
      const pages=[];
      for(let i=0;i<rows.length;i+=16)pages.push(halaman(kopImg()+'<h3>'+esc(title)+'</h3>'+table(rows.slice(i,i+16))+'<p>Jadwal aktif tanpa libur · Perangkat dan supervisi semester '+esc(semAktif())+' · Halaman '+(pages.length+1)+'</p>',true));
      pratinjau(title,pages,{xlsx:excel});
    };
  }
  $('#kuMulai').onchange=$('#kuAkhir').onchange=hitung;hitung();
}
