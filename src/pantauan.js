// Pantauan menggunakan jadwal semester aktif. Konfirmasi bukan bukti kelas kosong.
const pmLabel={kosong:'Perlu pengganti',tugas:'Hanya tugas',ganti:'Pengganti',ok:'Dikonfirmasi',tunggu:'Menunggu'};
function pmHari(t){
  const pg=new Map(pgHari(t).map(p=>[jrId(t,p.rombelId,+p.jam),p]));
  return jpSlots(t).map(x=>{
    const p=pg.get(x.id), cocok=p&&p.guruId===x.asal&&p.mapelId===x.mid;
    const perlu=x.status==='Perlu pengganti', ganti=x.guru!==x.asal;
    const tugas=cocok&&p.tugas==='Ya';
    const status=perlu?(tugas?'tugas':'kosong'):ganti?'ganti':x.record?'ok':'tunggu';
    return {...x,t,status,tugas,konfirmasi:!perlu&&!!x.record,pengganti:ganti&&!perlu};
  });
}
function pmMinggu(t){
  const d=new Date(t+'T00:00:00Z');
  d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
  return hariAktif().map(()=>{
    const iso=d.toISOString().slice(0,10);d.setUTCDate(d.getUTCDate()+1);return iso;
  });
}
function pmRekap(rows){
  const n=f=>rows.filter(f).length;
  return [rows.length,n(x=>x.konfirmasi),n(x=>x.pengganti),n(x=>x.status==='tugas'),n(x=>x.status==='kosong')];
}
function pmTabel(head,rows){
  const tr=(r,k)=>'<tr>'+r.map(v=>'<'+k+'>'+esc(String(v))+'</'+k+'>').join('')+'</tr>';
  return '<table class="t kn"><thead>'+tr(head,'th')+'</thead><tbody>'+rows.map(r=>tr(r,'td')).join('')+'</tbody></table>';
}
function pmPanel(el,t,state={}){
  const [awal,akhir]=kurRentang();
  if(t<awal||t>akhir){el.textContent='Pilih tanggal dalam semester aktif untuk membuka pantauan lengkap.';return}
  const kelas=rombelTP().sort((a,b)=>sortKelas(a.nama,b.nama));
  const tab=['hari','aksi','pekan'].includes(state.tab)?state.tab:'hari';
  const rid=kelas.some(r=>r.id===state.rid)?state.rid:'';
  const dipilih=kelas.filter(r=>!rid||rid===r.id);
  const tanggal=tab==='pekan'?pmMinggu(t).filter(d=>d>=awal&&d<=akhir):[t];
  const rows=tanggal.flatMap(pmHari).filter(x=>!rid||rid===x.rid);
  const perlu=rows.filter(x=>x.status==='kosong'||x.status==='tugas');
  const detail=tab==='aksi'?perlu:rows;
  const judul=tab==='pekan'?'Rekap mingguan':tab==='aksi'?'Tindak lanjut piket':'Pantauan harian';
  const rentang=tanggal.length===1?tglID(t):tglID(tanggal[0])+' – '+tglID(tanggal.at(-1));
  const head=['JP terjadwal','Konfirmasi','Pengganti','Hanya tugas','Perlu pengganti'];
  const total=pmRekap(detail);
  const perKelas=dipilih.filter(r=>tab!=='aksi'||detail.some(x=>x.rid===r.id)).map(r=>[r.nama,...pmRekap(detail.filter(x=>x.rid===r.id))]);
  const harian=tanggal.map(d=>[d,hariLibur(d)?.nama||hariDari(d),...pmRekap(detail.filter(x=>x.t===d))]);
  const catatan=(evVersi().length?'Sesuai versi jadwal. ':'Mengikuti jadwal kerja. ')+' Konfirmasi mencakup pengganti. Menunggu konfirmasi tidak berarti kelas kosong.';
  el.pmState={tab,rid};
  el.innerHTML=`<div class="btns"><h3>Pemantauan pembelajaran</h3>
    <select aria-label="Kelas pantauan">${optHtml([['','Semua kelas'],...kelas.map(r=>[r.id,r.nama])],rid)}</select></div>
    <div class="btns">${[['hari','Sehari penuh'],['aksi','Tindak lanjut ('+perlu.filter(x=>x.t===t).length+')'],['pekan','Rekap mingguan']].map(([k,l])=>`<button class="chip ${tab===k?'on':''}" data-pm="${k}">${l}</button>`).join('')}</div>
    <p class="small mut">${esc(rentang)} · ${tab==='aksi'?'Hanya JP tanpa pengganti yang tersedia. ':''}${catatan}</p>
    ${tab==='aksi'?'':`<div class="pmAngka">${head.map((h,i)=>`<span><b>${total[i]}</b> ${h}</span>`).join('')}</div>`}
    <div class="pmIsi"></div>
    ${detail.length?'<div class="btns"><button class="btn sm" data-pmx>Unduh Excel</button><button class="btn sm" data-pmp>Cetak rekap F4</button></div>':''}`;
  const ulang=o=>pmPanel(el,t,{tab,rid,...o});
  el.querySelector('select').onchange=e=>ulang({rid:e.target.value});
  el.querySelectorAll('[data-pm]').forEach(b=>b.onclick=()=>ulang({tab:b.dataset.pm}));
  const out=el.querySelector('.pmIsi');
  if(tab==='pekan'){
    out.innerHTML=`<h4>Per hari</h4><div class="scroll">${pmTabel(['Tanggal','Hari / libur',...head],harian)}</div>
      <h4>Per kelas</h4><div class="scroll">${pmTabel(['Kelas',...head],perKelas)}</div>`;
  }else if(!detail.length){
    out.textContent=hariLibur(t)?'Libur · '+hariLibur(t).nama:!rows.length?'Belum ada jadwal untuk pilihan ini.':'Tidak ada JP yang memerlukan pengganti.';
  }else if(tab==='aksi'){
    out.innerHTML=`<div class="pmAksi">${perlu.map(x=>`<div><b>${esc(x.kelas)} · JP ${x.jam} · ${esc(kodeMapel(x.mid))}</b>
      <span>${esc(userName(x.asal))} · ${x.cek?'Periksa ulang pengganti · ':''}${pmLabel[x.status]}</span></div>`).join('')}</div>
      ${boleh('piket')?'<a class="btn pri" href="#piket">Atur pengganti di Piket</a>':''}`;
    const link=out.querySelector('a');
    if(link)link.onclick=()=>{LS.set('pkD',t);LS.set('pkTab','guru')};
  }else{
    const map=new Map(rows.map(x=>[x.id,x])),batas=plBatas_(plHari(t),t);
    out.innerHTML=`<div class="jiScroll pmGrid"><table><thead><tr><th>Jam</th>${dipilih.map(r=>'<th>'+esc(r.nama)+'</th>').join('')}</tr></thead><tbody>
      ${baris_waktu(hariDari(t)).filter(w=>w.j).map(w=>`<tr><th>JP ${w.j}<small>${w.w}</small></th>${dipilih.map(r=>{
        const x=map.get(jrId(t,r.id,w.j));
        if(w.j>batas(r.id))return '<td class="mut">Pulang cepat</td>';
        if(!x)return '<td aria-label="Tidak terjadwal">—</td>';
        return `<td><div class="pm-${x.status}"><b>${esc(kodeMapel(x.mid))}</b><small>${esc(userName(x.pengganti?x.guru:x.asal))}</small>${pmLabel[x.status]}${x.pengganti&&x.konfirmasi?' ✓':''}${x.cek?' · Periksa ulang':''}</div></td>`;
      }).join('')}</tr>`).join('')}</tbody></table></div><small>✓ Pengganti sudah mengonfirmasi · — Tidak terjadwal</small>`;
  }
  if(!detail.length)return;
  const judulFile=judul+' '+rentang+' · '+(rid?dipilih[0].nama:'Semua kelas');
  const excel=()=>{
    const wb=XLSX.utils.book_new();
    function sheet(n,data){
      const ws=XLSX.utils.aoa_to_sheet(data);
      ws['!cols']=data[0].map((_,i)=>({wch:Math.min(45,Math.max(12,...data.map(r=>String(r[i]??'').length+3)))}));
      XLSX.utils.book_append_sheet(wb,ws,n);
    }
    sheet('Kelas',[['Kelas',...head],...perKelas,['Total',...total],[judulFile],[catatan]]);
    sheet('Harian',[['Tanggal','Hari / libur',...head],...harian]);
    sheet('Rincian',[['Tanggal','Kelas','JP','Mapel','Guru terjadwal','Pengganti','Status','Konfirmasi','Ada tugas','Periksa ulang'],
      ...detail.map(x=>[x.t,x.kelas,x.jam,kodeMapel(x.mid),userName(x.asal),x.pengganti?userName(x.guru):'',pmLabel[x.status],x.konfirmasi?'Ya':'Belum',x.tugas?'Ya':'',x.cek?'Ya':''])]);
    saveFile(judulFile+'.xlsx',xlsxBlob(wb));
  };
  el.querySelector('[data-pmx]').onclick=excel;
  el.querySelector('[data-pmp]').onclick=()=>{
    const pages=[];
    for(let i=0;i<perKelas.length;i+=15){
      pages.push(halaman(kopImg()+'<h3>'+esc(judulFile)+'</h3>'+pmTabel(['Kelas',...head],perKelas.slice(i,i+15))+
        '<p>'+catatan+' · Halaman '+(pages.length+1)+'</p>',true));
    }
    pratinjau(judulFile,pages,{xlsx:excel});
  };
}
