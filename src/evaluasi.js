// Versi berlaku pada tanggal kegiatan, draf tetap bisa disunting terpisah.
const evBoleh=()=>isAdmin()||has('Kurikulum','Kepala Sekolah');
const evVersi=()=>live('versiJadwal').filter(x=>x.tp===tpAktif()&&x.sem===semAktif()&&+x.urut===0)
  .sort((a,b)=>b.mulai.localeCompare(a.mulai)||b.no-a.no);
const evCache=new WeakMap();
function jadwalPada(t){
  const rows=live('pulang'),v=jadwalVersiPada(t);
  if(!rows.length)return v;
  const batas=plBatas_(rows,t),h=hariDari(t);
  return v.filter(x=>x.hari!==h||+x.jam<=batas(x.rombelId));
}
function jadwalVersiPada(t){
  const v=evVersi().find(x=>x.mulai<=t);
  if(!v)return jadwalDraf();
  if(!evCache.has(v))evCache.set(v,pilihVersi_(live('versiJadwal'),v.tp,v.sem,t));
  return evCache.get(v);
}
function evRiwayat(out){
  const list=evVersi(), [awal,akhir]=kurRentang(), draft=jadwalDraf();
  const no=Math.max(0,...list.map(x=>+x.no)), mulai=list.length?([awal,todayISO(),akhir].sort()[1]):awal;
  const terbit=can('jadwal')&&'versiJadwal' in S.d;
  const aktif=list.find(x=>x.mulai<=todayISO());
  out.innerHTML=`<h3>Riwayat jadwal</h3>
    <p>${aktif?'Hari ini menggunakan versi '+esc(aktif.no):'Belum ada versi yang berlaku hari ini.'} Draf saat ini memuat <b>${draft.length} JP</b> per minggu.</p>
    <p class="small mut">Versi awal mewakili seluruh semester sampai ada revisi. Tetapkan sebelum menyunting jadwal berikutnya. Versi terbaru pada tanggal yang sama menggantikan versi sebelumnya. Setelah terbit, muat ulang di perangkat lain.</p>
    ${terbit?`<div class="btns"><label class="f">Berlaku mulai<input type="date" id="evMulai" min="${awal}" max="${akhir}" value="${mulai}" ${no?'':'disabled'}></label>
    <button class="btn pri" id="evTerbit">${no?'Terbitkan revisi':'Tetapkan versi awal'}</button></div>`:!('versiJadwal' in S.d)?'<p>Perbarui server untuk menerbitkan versi.</p>':''}
    <div role="status" id="evMsg"></div>
    ${list.map(v=>`<details class="evLog"><summary>Versi ${esc(v.no)} · ${esc(tglID(v.mulai))} · ${esc(v.jumlah)} JP</summary>
      <p>Oleh ${esc(v.oleh)} · ${esc(v.pada)}</p><div class="scroll"></div></details>`).join('')}`;
  out.querySelectorAll('details').forEach((box,i)=>box.ontoggle=()=>{
    if(!box.open)return;
    const v=list[i],versi=live('versiJadwal').filter(x=>x.no===v.no);
    const arsip=pilihVersi_(versi,v.tp,v.sem,v.mulai);
    const kelas=new Map(rombelTP().map(r=>[r.id,r.nama]));
    const k=x=>[x.rombelId,x.hari,x.jam].join('|');
    const a=new Map(arsip.map(x=>[k(x),x])),b=new Map(draft.map(x=>[k(x),x]));
    const beda=[];
    for(const key of new Set([...a.keys(),...b.keys()])){
      const x=a.get(key),y=b.get(key),r=x||y;
      if(!jiSama(x,y))beda.push([kelas.get(r.rombelId)||r.rombelId,r.hari,r.jam,jiNama(x),jiNama(y)]);
    }
    box.querySelector('.scroll').innerHTML=beda.length?pmTabel(['Kelas','Hari','JP','Versi '+v.no,'Draf'],beda):'Sama dengan draf.';
  });
  const btn=out.querySelector('#evTerbit');
  if(btn)btn.onclick=async()=>{
    const tanggal=$('#evMulai').value, msg=$('#evMsg'), sesi=S.d;
    if(!tanggal||tanggal<awal||tanggal>akhir){msg.textContent='Pilih tanggal dalam semester aktif.';return}
    if(pending()||flushing){msg.textContent='Tunggu sinkronisasi draf selesai.';return}
    if(!draft.length||jdBentrok().length||jadwalSemester().length!==draft.length){msg.textContent='Periksa draf kosong, bentrok atau JP di luar jam sekolah.';return}
    const kurang=rombelTP().length*41-draft.length;
    if(!confirm('Terbitkan '+draft.length+' JP mulai '+tglID(tanggal)+'? '+(kurang>0?kurang+' JP belum terisi. ':'')+'Perubahan memengaruhi presensi dan laporan sampai versi berikutnya.'))return;
    btn.disabled=true;msg.textContent='Memeriksa jadwal…';
    try{
      const r=await api('terbitJadwal',{tp:tpAktif(),sem:semAktif(),no,mulai:tanggal,data:paketJadwal_(draft)});
      if(!r.ok)throw Error(r.error);
      if(sesi!==S.d)return;
      S.d.versiJadwal=[...S.d.versiJadwal,...r.parts];
      if(out.isConnected)render();
      toast('Versi '+(no+1)+' sudah diterbitkan.');
    }catch(e){msg.textContent=e.message;btn.disabled=false}
  };
}
function evKalender(a,b){
  const pekan=new Map(), hari=[], libur=[];
  for(const d=new Date(a+'T00:00:00Z');d.toISOString().slice(0,10)<=b;d.setUTCDate(d.getUTCDate()+1)){
    const t=d.toISOString().slice(0,10),h=hariDari(t);
    if(!jpHari(h))continue;
    const senin=pmMinggu(t)[0],l=hariLibur(t);
    if(!pekan.has(senin))pekan.set(senin,{senin,n:0,jp:0,libur:[]});
    const p=pekan.get(senin);
    if(l){libur.push(t);p.libur.push(h+' · '+l.nama);continue}
    hari.push(t);p.n++;p.jp+=plBatas_(live('pulang'),t)('');
  }
  const semua=[...pekan.values()];
  return {hari,libur,jp:semua.reduce((n,p)=>n+p.jp,0),penuh:semua.filter(p=>p.n===5).length,
    sebagian:semua.filter(p=>p.n>0&&p.n<5).length,rows:semua.map(p=>[p.senin,p.n,p.jp,p.libur.join(', ')||'—'])};
}
function evCapaian(hari,kelas){
  const by=new Map(), ids=new Set(kelas.map(r=>r.id)), sekarang=new Date(Date.now()+7*3600000).toISOString().slice(0,10);
  const waktu=new Date(Date.now()+7*3600000), menitKini=waktu.getUTCHours()*60+waktu.getUTCMinutes();
  const akhir=new Map(hariAktif().map(h=>[h,new Map(baris_waktu(h).filter(w=>w.j).map(w=>[w.j,menit(w.w.split('–')[1])]))]));
  function baris(rid,mid){
    const key=rid+'|'+mid;
    if(!by.has(key))by.set(key,{rid,mid,n:0,lewat:0,ok:0,ganti:0,tugas:0,kosong:0});
    return by.get(key);
  }
  for(const x of tugasAktif())if(ids.has(x.rombelId))baris(x.rombelId,x.mapelId);
  for(const t of hari){
    for(const x of pmHari(t)){
      if(!ids.has(x.rid))continue;
      const r=baris(x.rid,x.mid);r.n++;
      if(t>sekarang||t===sekarang&&akhir.get(hariDari(t)).get(x.jam)>menitKini)continue;
      r.lewat++;
      if(x.konfirmasi)r.ok++;
      if(x.pengganti)r.ganti++;
      if(x.status==='tugas')r.tugas++;
      if(x.status==='kosong')r.kosong++;
    }
  }
  return [...by.values()];
}
function evNilai(kelas,rapor){
  const siswa=siswaAktif(), tugas=tugasAktif(), rincian=[];
  const rows=kelas.map(r=>{
    const murid=siswa.filter(s=>s.kelas===r.nama);
    const mids=uniq(tugas.filter(x=>x.rombelId===r.id).map(x=>x.mapelId));
    let penuh=0;
    for(const mid of mids){
      const {d}=nlGet(r.id,mid);
      const n=murid.filter(s=>d.kol.every((_,i)=>{
        const v=d.v[s.id]?.[i];
        return v!=null&&String(v).trim()!==''&&Number.isFinite(+v)&&+v>=0&&+v<=100;
      })).length;
      if(murid.length&&n===murid.length)penuh++;
      rincian.push([r.nama,mapelOf(mid).nama||mid,murid.length,n,murid.length-n]);
    }
    const rs=rapor?.find(x=>x.rid===r.id), sesuai=rs&&rs.jumlah===murid.length;
    const status=!murid.length?'Tanpa siswa':!rs?'Belum diperiksa':!sesuai?'Muat ulang':!mids.length?'Cek tugas':rs.lengkap<murid.length?'Belum lengkap':!rs.tanggal?'Isi tanggal':'Siap ditinjau';
    return [r.nama,murid.length,penuh+' / '+mids.length,sesuai?rs.lengkap:'—',status];
  });
  return {rows,rincian};
}
function evPanel(el){
  if(!evBoleh())return;
  if(['jadwal','pengganti','absenGuru','konfirmasiJP','kalender','nilai','siswa','tugas','versiJadwal'].map(k=>S.d[k]).some(x=>BELUM.has(x))){
    el.textContent='Memuat data semester…';return;
  }
  const [awal,akhir]=kurRentang(), bulan=[awal,akhir,todayISO()].sort()[1].slice(0,7);
  const kelas=rombelTP().slice().sort((a,b)=>sortKelas(a.nama,b.nama));
  const tabs=[['versi','Riwayat jadwal'],['jp','Capaian JP'],['hari','Hari efektif'],['nilai','Kesiapan rapor'],['lap','Laporan bulanan']];
  let tab='versi',rapor=null,gagal='',request=0;
  el.innerHTML=`<section class="ev"><div class="chips">${tabs.map(([k,n])=>`<button class="chip" data-evtab="${k}">${n}</button>`).join('')}</div>
    <div class="btns" id="evFilter">
    <label class="f">Bulan<input id="evBulan" type="month" min="${awal.slice(0,7)}" max="${akhir.slice(0,7)}" value="${bulan}"></label>
    <label class="f">Kelas<select id="evKelas">${optHtml([['','Semua kelas'],...kelas.map(r=>[r.id,r.nama])],'')}</select></label>
    <label><input type="checkbox" id="evSem"> Seluruh semester</label></div>
    <div id="evIsi"></div></section>`;
  const out=$('#evIsi'),mo=$('#evBulan'),rid=$('#evKelas'),sem=$('#evSem');
  async function muat(){
    const seq=++request, sesi=S.d;
    if(S.as){gagal='Pemeriksaan rapor memerlukan akun asli.';return}
    try{
      const res=await api('statusRaporKur',{tp:tpAktif(),sem:semAktif()});
      if(!res.ok||!Array.isArray(res.rows))throw Error(res.error||'Perbarui server untuk rekap rapor.');
      if(seq!==request||sesi!==S.d||!out.isConnected)return;
      rapor=res.rows;
    }catch(e){if(seq===request)gagal=e.message}
    if(seq===request&&out.isConnected&&sesi===S.d)lihat();
  }
  function lihat(){
    el.querySelectorAll('[data-evtab]').forEach(b=>b.classList.toggle('on',b.dataset.evtab===tab));
    $('#evFilter').style.display=tab==='versi'?'none':'flex';
    const semua=sem.checked&&tab!=='lap'&&tab!=='nilai',rap=tab==='nilai'||tab==='lap';
    sem.parentElement.hidden=rap;mo.parentElement.hidden=tab==='nilai';mo.disabled=semua;
    rid.parentElement.hidden=tab==='hari';
    if(tab==='versi'){evRiwayat(out);return}
    const a=semua?awal:mo.value+'-01';
    if(tab!=='nilai'&&(!mo.value||a<awal||a>akhir)){out.textContent='Pilih bulan dalam semester aktif.';return}
    const b=semua?akhir:tab==='nilai'?akhir:new Date(Date.UTC(+a.slice(0,4),+a.slice(5,7),0)).toISOString().slice(0,10);
    const pilih=kelas.filter(r=>!rid.value||rid.value===r.id||tab==='hari');
    const nama=new Map(pilih.map(r=>[r.id,r.nama]));
    const kal=evKalender(tab==='nilai'?awal:a,b);
    const data=['jp','lap'].includes(tab)?evCapaian(kal.hari,pilih):[];
    const sum=(arr,key)=>arr.reduce((n,x)=>n+x[key],0);
    const pct=(n,m)=>m?Math.round(100*n/m)+'%':'—';
    const label=tabs.find(x=>x[0]===tab)[1];
    const namaBulan=mo.value?new Date(mo.value+'-01T12:00:00Z').toLocaleDateString('id-ID',{month:'long',year:'numeric'}):'';
    const judul=(tab==='lap'?'Laporan bulanan Wakasek Kurikulum':label)+' · '+(tab==='nilai'||semua?tpAktif()+' '+semAktif():namaBulan)+(rid.value&&tab!=='hari'?' · '+nama.get(rid.value):'');
    const tabel=[], tambah=(n,h,r)=>tabel.push({n,h,r});
    const catatan=[];
    let angka=[];
    if(tab==='hari'||tab==='lap'){
      angka=[[kal.hari.length,'hari efektif'],[kal.penuh,'pekan penuh'],[kal.sebagian,'pekan sebagian'],[kal.jp,'JP sekolah sebelum penyesuaian kelas']];
      catatan.push('Senin–Jumat di luar libur nasional dan libur sekolah yang tercatat. Pekan penuh berisi lima hari efektif. Pekan sebagian berisi satu sampai empat hari dalam rentang pilihan.');
    }
    if(tab==='jp'||tab==='lap'){
      const n=sum(data,'lewat'),ok=sum(data,'ok');
      angka.push([sum(data,'n'),'JP dijadwalkan'],[n,'JP lewat'],[ok,'JP dikonfirmasi'],[pct(ok,n),'konfirmasi']);
      catatan.push('Persentase memakai JP yang sudah berakhir (WIB). JP tanpa konfirmasi belum tentu kosong. '+(evVersi().length?'Jadwal mengikuti tanggal berlaku.':'Belum ada versi. Perhitungan menggunakan draf.'));
      const h=['Terjadwal','Lewat','Konfirmasi','%','Pengganti','Hanya tugas','Tanpa tugas atau pengganti'];
      const ringkas=arr=>[sum(arr,'n'),sum(arr,'lewat'),sum(arr,'ok'),pct(sum(arr,'ok'),sum(arr,'lewat')),sum(arr,'ganti'),sum(arr,'tugas'),sum(arr,'kosong')];
      if(tab==='lap')tambah('Rekap kelas',['Kelas',...h],pilih.map(r=>[r.nama,...ringkas(data.filter(x=>x.rid===r.id))]));
      if(tab==='jp')tambah('Per mapel',['Mapel',...h],uniq(data.map(x=>x.mid)).map(mid=>[mapelOf(mid).nama||mid,...ringkas(data.filter(x=>x.mid===mid))]));
      tambah('Rincian JP',['Kelas','Mapel',...h],data.map(x=>[nama.get(x.rid),kodeMapel(x.mid),...ringkas([x])]).sort((x,y)=>sortKelas(x[0],y[0])));
    }
    if(tab==='hari'||tab==='lap')tambah('Hari efektif',['Senin pekan','Hari efektif','JP sekolah','Libur tercatat'],kal.rows);
    if(rap){
      const nilai=evNilai(pilih,rapor);
      angka.push([rapor?nilai.rows.filter(r=>r[4]==='Siap ditinjau').length+' / '+pilih.length:'—','kelas siap ditinjau']);
      catatan.push('Nilai dan rapor mencerminkan kondisi semester saat diperiksa. Buku nilai lengkap jika seluruh kolom terisi. Rapor diperiksa terpisah berdasarkan nilai, capaian mapel dan tanggal rapor tersimpan.');
      tambah('Rapor semester',['Kelas','Siswa','Mapel lengkap','Rapor lengkap','Status'],nilai.rows);
      if(tab==='nilai')tambah('Buku nilai',['Kelas','Mapel','Siswa','Lengkap','Belum lengkap'],nilai.rincian);
    }
    const info=angka.map(([v,l])=>v+' '+l).join(' · ');
    out.innerHTML=`<h3>${esc(judul)}</h3><div class="pmAngka">${angka.map(([v,l])=>`<span><b>${v}</b> ${l}</span>`).join('')}</div>
      ${catatan.map(n=>'<p class="small mut">'+esc(n)+'</p>').join('')}
      ${rap&&!rapor?'<p role="status">'+esc(gagal||'Memeriksa rapor tersimpan…')+'</p>':''}
      <div class="btns">${rap?'<button class="btn sm" id="evRefresh">Periksa ulang rapor</button>':''}
      <button class="btn sm" id="evX">Unduh Excel</button>${tab==='lap'?'<button class="btn pri sm" id="evPrint">Cetak laporan F4</button>':''}</div>
      ${tabel.map(({n,h,r},i)=>`<details class="evLog" ${i?'':'open'}><summary>${n} · ${r.length}</summary><div class="scroll">${r.length?pmTabel(h,r):'Belum ada data.'}</div></details>`).join('')}`;
    if(rap){
      $('#evRefresh').onclick=()=>{rapor=null;gagal='';lihat()};
      if(!rapor){
        $('#evX').disabled=true;if($('#evPrint'))$('#evPrint').disabled=true;
        if(!gagal){if(S.as)out.querySelector('[role=status]').textContent='Periksa rapor dengan akun asli.';else muat()}
      }
    }
    const excel=()=>{
      const wb=XLSX.utils.book_new();
      for(const {n,h,r} of tabel){
        const ws=XLSX.utils.aoa_to_sheet([[judul],[info],h,...r,...catatan.map(v=>[v])]);
        ws['!cols']=h.map((v,i)=>({wch:Math.min(48,Math.max(15,v.length+3,...r.map(row=>String(row[i]).length+2)))}));
        XLSX.utils.book_append_sheet(wb,ws,n);
      }
      saveFile(judul.replaceAll('/','-')+'.xlsx',xlsxBlob(wb));
    };
    $('#evX').onclick=excel;
    if(tab==='lap')$('#evPrint').onclick=()=>{
      const pages=[];
      for(const {n,h,r} of tabel.filter(x=>x.n!=='Rincian JP')){
        for(let i=0;i<r.length;i+=12)pages.push(halaman(kopImg()+'<h3>'+esc(judul)+'</h3><p>Untuk Kepala Sekolah · '+esc(n)+' · Halaman '+(pages.length+1)+'</p><p>'+esc(info)+'</p>'+pmTabel(h,r.slice(i,i+12))+'<p style="font-size:9pt">'+esc(catatan[n==='Hari efektif'?0:n==='Rapor semester'?2:1])+'</p>',true));
      }
      pratinjau(judul,pages,{xlsx:excel});
    };
  }
  el.querySelectorAll('[data-evtab]').forEach(btn=>btn.onclick=()=>{tab=btn.dataset.evtab;lihat()});
  mo.onchange=rid.onchange=sem.onchange=lihat;lihat();
}
