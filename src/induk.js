// Jadwal induk memakai satu kunci per kelas, hari dan JP seperti editor Per kelas.
const jiKey = r => jdId(r.rombelId,r.hari,r.jam);
const jiGuru = r => [r.guruId,r.hari,r.jam].join('|');
const jiSama = (a,b) => a?.guruId===b?.guruId && a?.mapelId===b?.mapelId;
const jiNama = r => r ? kodeMapel(r.mapelId)+' · '+userName(r.guruId) : 'Kosong';
const jiPalet = ['#ebe6ff','#dbf2fc','#ffe6ed','#e1f5e8','#fff0cd','#dce5ff','#f8e3fa','#d4f4f1','#ffe5d9','#e9f4ce'];
function jiWarna(id){
  let n=0;
  for(const c of String(id))n=(n*31+c.charCodeAt(0))>>>0;
  return jiPalet[n%jiPalet.length];
}
function jiRencana(usulan){
  const lama=jadwalAktif(), sel=new Map(lama.map(r=>[jiKey(r),r])), baru=new Map(sel), beda=[];
  if(sel.size!==lama.length)throw Error('Ada dua isian pada jam yang sama untuk satu kelas. Periksa data jadwal.');
  for(const r of usulan){
    const k=jiKey(r), asal=sel.get(k);
    if(r.hapus==='1'?!asal:jiSama(asal,r))continue;
    const isi={...r,id:asal?.id||k,tp:tpAktif(),sem:semAktif(),jam:String(r.jam)};
    if(r.hapus==='1')baru.delete(k);else baru.set(k,isi);
    beda.push(isi);
  }
  jbLockedRows([...baru.values()],jbAturan());
  const guru=new Map();
  for(const r of baru.values()){
    const k=jiGuru(r);
    if(!guru.has(k))guru.set(k,[]);
    guru.get(k).push(r);
  }
  const nama=new Map(rombelTP().map(r=>[r.id,r.nama]));
  for(const r of beda.filter(r=>r.hapus!=='1')){
    const list=guru.get(jiGuru(r));
    if(list.length>1)throw Error('Bentrok '+r.hari+' JP '+r.jam+' · '+userName(r.guruId)+' di '+list.map(x=>nama.get(x.rombelId)).join(' dan ')+'.');
  }
  return {beda,sel};
}
function jiSimpan(rows,aksi){
  if(!can('jadwal')||!rows.length)return;
  upsertLocal('jadwal',rows,{undoLabel:'jadwal induk · '+aksi});
  render();toast('Perubahan masuk antrean simpan.',true);
}
function jiTabel(h,kelas,sel,cetak=false){
  const lebar=cetak?'':` style="min-width:${100+kelas.length*96}px"`;
  return `<table${lebar}><thead><tr><th scope="col">${esc(h)}</th>${kelas.map(x=>`<th scope="col">${esc(x.r.nama)}</th>`).join('')}</tr></thead>
    <tbody>${baris_waktu(h).map(t=>!t.j?
      `<tr class="jiJeda"><th scope="row">${esc(t.w)}</th><td colspan="${kelas.length}"><span>${esc(t.ket)}</span></td></tr>`:
      `<tr class="jiJP"><th scope="row">JP ${t.j}<small>${esc(t.w)}</small></th>${kelas.map(x=>sel(x.slots[t.j-1])).join('')}</tr>`).join('')}</tbody></table>`;
}
function jdInduk(el,w){
  const hari=hariAktif(), rb=rombelTP(), rows=jadwalAktif(), {byGuru}=jdIndex(),locks=jbLockMap(jbAturan());
  if(!hari.length){el.innerHTML='<p>Atur hari dan jam aktif di Waktu pelajaran.</p>';return}
  const key='jiFilter|'+S.id+'|'+tpAktif()+'|'+semAktif();
  const f=LS.get(key,{hari:hari[0]}), map=new Map(rows.map(r=>[jiKey(r),r]));
  const tingkat=r=>jenjangOf(r.nama)||String(r.nama).match(/^(VIII|VII|IX)/i)?.[1]?.toUpperCase()||'';
  const grup=uniq(rb.map(tingkat).filter(Boolean));
  const guru=uniq([...rows,...tugasAktif()].map(r=>r.guruId).filter(Boolean)).map(id=>[id,userName(id)||id]).sort((a,b)=>a[1].localeCompare(b[1]));
  if(f.hari&&!hari.includes(f.hari))f.hari=hari[0];
  if(!grup.includes(f.tingkat))f.tingkat='';
  const kelas=rb.filter(r=>!f.tingkat||tingkat(r)===f.tingkat);
  if(!kelas.some(r=>r.id===f.kelas))f.kelas='';
  if(!guru.some(([id])=>id===f.guru))f.guru='';
  const hariPilih=hari.filter(h=>!f.hari||h===f.hari);
  const bentrok=r=>r&&(byGuru[jiGuru(r)]||[]).length>1;
  const blok=hariPilih.map(h=>{
    const jam=baris_waktu(h).filter(x=>x.t==='jp');
    const daftar=kelas.filter(r=>!f.kelas||f.kelas===r.id).map(r=>({r,slots:jam.map(({j})=>{
      const id=jdId(r.id,h,j),isi=map.get(id);
      return {id,hari:h,jam:j,rombelId:r.id,isi,bt:bentrok(isi)};
    })})).filter(x=>!f.guru||x.slots.some(s=>s.isi?.guruId===f.guru));
    return {h,daftar};
  }).filter(b=>b.daftar.length);
  const sel=blok.flatMap(b=>b.daftar.flatMap(x=>x.slots));
  const tampil=sel.filter(s=>s.isi&&(!f.guru||s.isi.guruId===f.guru));
  const konflik=uniq(tampil.filter(s=>s.bt).map(s=>jiGuru(s.isi)));
  const pilih=(k,label,opsi)=>`<label class="f">${label}<select data-ji="${k}">${optHtml([['','Semua '+label.toLowerCase()],...opsi],f[k]||'')}</select></label>`;
  const bisaUndo=UNDO.at(-1)?.label.startsWith('jadwal induk · ');
  const nama=id=>rb.find(r=>r.id===id)?.nama||'?';
  function kotak(s){
    const r=s.isi, lain=f.guru&&r&&r.guruId!==f.guru, locked=locks.has(jbSlotKey(s));
    const ket=[nama(s.rombelId),s.hari,'JP '+s.jam,jiNama(r)].join(' · ');
    return `<td><button class="jiSlot${s.bt?' jiBad':lain?' jiDim':''}" style="--bg:${r?jiWarna(r.mapelId):'#fafbff'}" data-slot="${esc(s.id)}" draggable="${!!(w&&r&&!locked)}" title="${esc(ket)}" aria-label="${esc(ket)}${s.bt?' bentrok':''}">
      ${r?`<b>${locked?'🔒 ':s.bt?'⚠ ':''}${esc(kodeMapel(r.mapelId))}</b><small>${esc(userName(r.guruId)||'–')}</small>`:'<span>–</span>'}</button></td>`;
  }
  el.innerHTML=`<section class="ji">
    <div class="jiBar">${pilih('hari','Hari',hari)}${pilih('tingkat','Tingkat',grup)}${pilih('kelas','Kelas',kelas.map(r=>[r.id,r.nama]))}${pilih('guru','Guru',guru)}
    <button class="btn sm" id="jiReset">Atur ulang</button></div>
    <div class="jiTools">${w?`<button class="btn sm" id="jiUndo" ${bisaUndo?'':'disabled'}>↶ Urungkan</button><label class="btn sm" style="cursor:pointer">Impor Excel<input hidden type="file" id="jiFile" accept=".xlsx,.xls"></label>`:''}
    <button class="btn sm" id="jiX" title="Semua kelas dan hari, termasuk yang disembunyikan filter">Ekspor semua ke Excel</button><select aria-label="Ukuran kertas" id="jiPaper"><option>F4</option><option>A3</option></select><button class="btn pri sm" id="jiPrint" ${sel.length?'':'disabled'}>Cetak / PDF</button>
    ${boleh('piket')?'<a class="btn sm" href="#piket" id="jiPiket">Pengganti hari ini</a>':''}</div>
    ${w?'<details class="small jiHelp"><summary>Cara mengimpor jadwal</summary>Unduh Excel, lalu sunting lembar <b>Daftar</b>. Gunakan satu baris per kelas, hari, dan jam dengan nama guru sesuai Pembagian Tugas. Ekspor dan impor mencakup seluruh semester aktif. Baris yang dihapus dari file tidak menghapus jam di aplikasi. Gunakan Per kelas untuk mengosongkan jam.</details>':''}
    <div class="jiInfo"><b>${tampil.length} JP ditampilkan</b> <b class="${konflik.length?'jiRed':''}">${konflik.length} bentrok</b></div>
    <p class="small" role="status" id="jiHint">${w?'Seret atau pilih pelajaran, lalu pilih tujuan di kelas yang sama. Dua jam terisi akan bertukar.':'Pilih jam untuk melihat rincian.'}${f.guru?' Mapel guru lain diredupkan.':''}</p>
    ${konflik.map(k=>{const list=byGuru[k],r=list[0];return `<p class="jiAlert">${esc(r.hari)} · JP ${esc(r.jam)} · ${esc(userName(r.guruId))} mengajar di ${esc(list.map(x=>nama(x.rombelId)).join(', '))}</p>`}).join('')}
    <div class="jiScroll">${blok.map(({h,daftar})=>jiTabel(h,daftar,kotak)).join('')||'<p>Tidak ada kelas yang sesuai dengan filter.</p>'}</div></section>`;
  el.querySelectorAll('[data-ji]').forEach(e=>e.onchange=()=>{
    f[e.dataset.ji]=e.value;if(e.dataset.ji==='tingkat')f.kelas='';LS.set(key,f);render();
  });
  $('#jiReset').onclick=()=>{LS.set(key,{hari:hari[0]});render()};
  if($('#jiPiket'))$('#jiPiket').onclick=()=>{LS.set('pkD','');LS.set('pkTab','guru')};
  $('#jiX').onclick=jadwalExcel;
  $('#jiPrint').onclick=()=>jiCetak(blok,$('#jiPaper').value,f.guru);
  const hint=$('#jiHint'), awal=hint.textContent, indeks=new Map(sel.map(s=>[s.id,s]));
  let asal;
  function batal(msg=awal){
    asal=null;hint.textContent=msg;el.querySelector('.jiPilih')?.classList.remove('jiPilih');
  }
  function pindah(t){
    const a=asal;
    if(!a||a===t)return batal();
    if(t.rombelId!==a.rombelId)return batal('Pindahkan jam di kelas yang sama agar pembagian tugas tetap sesuai.');
    const isi=(s,r)=>({rombelId:s.rombelId,hari:s.hari,jam:s.jam,guruId:r?.guruId||'',mapelId:r?.mapelId||'',hapus:r?'':'1'});
    try{
      const {beda}=jiRencana([isi(t,a.isi),isi(a,t.isi)]);
      if(!beda.length)return batal('Tidak ada perubahan.');
      const scroll=el.querySelector('.jiScroll'), {scrollTop,scrollLeft}=scroll;
      jiSimpan(beda,(t.isi?'tukar':'pindah')+' JP '+nama(t.rombelId));
      $('#jdB .jiScroll')?.scrollTo(scrollLeft,scrollTop);
    }catch(e){batal(e.message);toast(e.message)}
  }
  el.querySelectorAll('[data-slot]').forEach(b=>{
    const s=indeks.get(b.dataset.slot);
    function pilihSlot(){batal(b.title+' · Pilih tujuan atau tekan Esc untuk batal.');asal=s;b.classList.add('jiPilih')}
    b.onclick=()=>{
      if(!w)return batal(b.title);if(locks.has(jbSlotKey(s)))return batal('JP terkunci. Buka kunci di tab Kunci pertemuan terlebih dahulu.');
      if(asal)return pindah(s);
      if(s.isi)pilihSlot();else batal(b.title+' · Isi jam baru melalui Per kelas.');
    };
    if(!w)return;
    b.ondragstart=e=>{if(!s.isi)return e.preventDefault();pilihSlot();e.dataTransfer.setData('text/plain',s.id)};
    b.ondragover=e=>{if(asal){e.preventDefault();b.classList.add('jiTujuan')}};
    b.ondragleave=()=>b.classList.remove('jiTujuan');
    b.ondrop=e=>{e.preventDefault();b.classList.remove('jiTujuan');if(asal)pindah(s)};
    b.ondragend=()=>{if(asal)batal()};
  });
  el.onkeydown=e=>{if(e.key==='Escape')batal()};
  if(w){
    $('#jiUndo').onclick=()=>{if(UNDO.at(-1)?.label.startsWith('jadwal induk · '))doUndo()};
    $('#jiFile').onchange=e=>{const file=e.target.files[0];e.target.value='';if(file)jiImpor(file,hint)};
  }
}

// Impor hanya mengubah baris yang disebutkan di lembar Daftar.
async function jiImpor(file,hint){
  try{
    const wb=XLSX.read(await file.arrayBuffer(),{type:'array'});
    if(!hint.isConnected||!can('jadwal'))return;
    const asal=wb.Sheets.Induk?.A1?.v;
    if(typeof asal==='string'&&asal.startsWith('JADWAL PELAJARAN INDUK · TP ')&&asal!=='JADWAL PELAJARAN INDUK · TP '+tpAktif()+' · Semester '+semAktif())
      throw Error('Periode berkas berbeda dari semester aktif. Periksa tahun pelajaran dan semester.');
    const sheet=wb.Sheets.Daftar;
    if(!sheet)throw Error('Gunakan lembar Daftar dari Ekspor Excel. Lembar Induk hanya untuk dibaca.');
    const [head,...values]=XLSX.utils.sheet_to_json(sheet,{header:1,defval:'',raw:false,blankrows:true});
    const norm=v=>String(v??'').trim().replace(/\s+/g,' ').toLowerCase();
    const cols=['hari','jam','kelas','mapel','guru'].map(k=>(head||[]).map(norm).indexOf(k));
    if(cols.includes(-1))throw Error('Kolom wajib di Daftar adalah Hari, Jam, Kelas, Mapel dan Guru.');
    const rb=rombelTP(), tugas=tugasAktif(), H=hariAktif(), cek=new Set(), usulan=[];
    const cocok=(teks,kandidat,label,i)=>{
      const ids=uniq(kandidat.filter(([,s])=>norm(s)===teks).map(([id])=>id));
      if(!teks||ids.length!==1)throw Error('Baris '+i+' · '+label+' kosong, tidak ditemukan atau ambigu.');
      return ids[0];
    };
    const kelas=rb.map(r=>[r.id,r.nama]);
    const daftar=tugas.map(r=>({...r,guru:userName(r.guruId),mapel:mapelOf(r.mapelId)}));
    values.forEach((row,n)=>{
      if(!row.some(v=>norm(v)))return;
      const [h,j,r,m,g]=cols.map(i=>norm(row[i])), i=n+2;
      const hari=H.find(a=>norm(a)===h), jam=Number(j);
      if(!hari||!Number.isInteger(jam)||jam<1||jam>jpHari(hari))throw Error('Baris '+i+' · Hari atau JP tidak aktif.');
      const rombelId=cocok(r,kelas,'Kelas',i), ops=daftar.filter(t=>t.rombelId===rombelId);
      const mapelId=cocok(m,ops.flatMap(t=>[t.mapel.nama,t.mapel.kode].map(x=>[t.mapelId,x])),'Mapel pada pembagian tugas',i);
      const guruId=cocok(g,ops.filter(t=>t.mapelId===mapelId).map(t=>[t.guruId,t.guru]),'Guru pada pembagian tugas',i);
      const data={rombelId,hari,jam,mapelId,guruId,hapus:''}, key=jiKey(data);
      if(cek.has(key))throw Error('Baris '+i+' · Jam kelas tercantum dua kali.');
      cek.add(key);usulan.push(data);
    });
    const {beda,sel}=jiRencana(usulan);
    if(!beda.length)throw Error('Tidak ada perubahan untuk diimpor.');
    const jadwalAwal=JSON.stringify(jadwalAktif()), periode=[tpAktif(),semAktif()].join(' · ');
    const jumlah=beda.filter(r=>sel.has(jiKey(r))).length;
    dialog(`<div data-wide><h2>Periksa impor jadwal</h2><p>${esc(periode)} · ${beda.length-jumlah} jam baru · ${jumlah} jam diganti</p>
      <p>Impor mencakup seluruh lembar Daftar, terlepas dari filter layar. Jam yang tidak tercantum tetap dipertahankan.</p>
      <div class="scroll" style="max-height:45vh"><table><thead><tr><th>Kelas</th><th>Hari dan JP</th><th>Sebelum</th><th>Sesudah</th></tr></thead><tbody>
      ${beda.map(r=>`<tr><td>${esc(rb.find(x=>x.id===r.rombelId).nama)}</td><td>${r.hari} · ${r.jam}</td><td>${esc(jiNama(sel.get(jiKey(r))))}</td><td>${esc(jiNama(r))}</td></tr>`).join('')}</tbody></table></div>
      <div class="btns"><button class="btn" id="jiNo">Batal</button><button class="btn pri" id="jiYes">Terapkan ${beda.length} perubahan</button></div></div>`,close=>{
      $('#jiNo').onclick=close;
      $('#jiYes').onclick=()=>{
        close();
        if(!hint.isConnected||periode!==[tpAktif(),semAktif()].join(' · ')||jadwalAwal!==JSON.stringify(jadwalAktif()))return toast('Data berubah. Periksa kembali berkas impor.');
        jiSimpan(beda,'impor '+beda.length+' JP');
      };
    });
  }catch(e){hint.textContent=e.message;toast(e.message)}
}

function jiCetak(blok,kertas,guru){
  const besar=kertas==='A3', batas=besar?30:15, pages=[];
  for(const {h,daftar} of blok){
    for(let i=0;i<daftar.length;i+=batas){
      const isi=daftar.slice(i,i+batas);
      pages.push(`<div class="rp-page dk land jiPage${besar?' a3':''}">
        <div class="jiTitle"><b>Jadwal Induk · ${h}</b><span>${esc(cfg('sekolah'))}</span></div>
        <p>TP ${esc(tpAktif())} · Semester ${esc(semAktif())} · ${guru?'Sorotan '+esc(userName(guru))+' · ':''}Bagian ${1+i/batas} dari ${Math.ceil(daftar.length/batas)}</p>
        ${jiTabel(h,isi,({isi:x,bt})=>x?`<td style="background:${bt?'#ffd8df':guru&&guru!==x.guruId?'#f1f1f1':jiWarna(x.mapelId)}">${bt?'⚠ ':''}${esc(kodeMapel(x.mapelId))}<small>${esc(kodeGuru(x.guruId))}</small></td>`:'<td></td>',true)}
        <p>⚠ Jadwal bentrok　·　${uniq(isi.flatMap(x=>x.slots.map(s=>s.isi?.guruId)).filter(Boolean)).map(id=>esc(kodeGuru(id)+' = '+userName(id))).join('　·　')}</p></div>`);
    }
  }
  if(pages.length)pratinjau('Jadwal induk',pages);
}
