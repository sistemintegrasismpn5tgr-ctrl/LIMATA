// Ketetapan harian dan izin individu terpisah dari jadwal mingguan serta presensi harian.
const plHari=t=>live('pulang').filter(x=>x.tanggal===t);
const plKelola=()=>isAdmin()||has('Kurikulum','Kesiswaan','Kepala Sekolah');
const plNama=x=>x.jenis==='sekolah'?'Seluruh sekolah':[(rombelTP().find(r=>r.id===x.rid)||{}).nama||'Kelas lama',x.sid?sNama(x.sid):''].filter(Boolean).join(' · ');
function plTautan(el){
  el.querySelectorAll('[data-pl-link]').forEach(a=>a.onclick=()=>{
    LS.set('pkTab','pulang');LS.set('pkD',a.dataset.plLink===todayISO()?'':a.dataset.plLink);
  });
}
function plInfoGuru(t,rid,jam){
  const jp=baris_waktu(hariDari(t)).filter(x=>jam.includes(x.j));
  const izin=plHari(t).filter(x=>x.rid===rid&&x.sid&&x.waktu<jp.at(-1)?.w.slice(-5).replace('.',':'));
  return izin.length?'<div class="note small">Izin pulang · '+izin.map(x=>esc(sNama(x.sid)+' '+x.waktu)).join(', ')+'</div>':'';
}
function plDasbor(t,slots){
  if(!('pulang' in S.d))return '';
  const events=plHari(t), umum=events.filter(x=>!x.sid);
  const pg=slots.filter(x=>x.guru!==x.asal&&!x.cek).length;
  const tugas=pmHari(t).filter(x=>x.status==='tugas').length;
  const perlu=slots.filter(x=>x.status==='Perlu pengganti').length-tugas;
  const h=hariDari(t), batas=plBatas_(events,t);
  const potong=hariLibur(t)?0:rombelTP().reduce((s,r)=>s+jpHari(h)-batas(r.id),0);
  return `<section class="jp-card plRingkas"><div class="btns"><h3>Ringkasan sehari · ${esc(tglID(t))}</h3>
   ${boleh('piket')?`<a class="btn sm" href="#piket" data-pl-link="${esc(t)}">Pulang cepat</a>`:''}</div>
   <div class="pmAngka">${[[slots.length,'JP dijadwalkan'],[pg,'JP pengganti'],[tugas,'JP hanya tugas'],[perlu,'JP tanpa tugas atau pengganti'],[potong,'JP ditiadakan'],[events.length-umum.length,'izin siswa']].map(([v,k])=>`<span><b>${v}</b> ${k}</span>`).join('')}</div>
   ${umum.length?`<p class="note small">${umum.map(x=>esc(plNama(x)+' pulang pukul '+x.waktu+' WIB')).join(' · ')}. Jika bertumpuk, waktu paling awal berlaku.</p>`:''}</section>`;
}
function plMenu(el,t){
  if(perluGS(el,'pulang'))return;
  const semua=rombelTP().slice().sort((a,b)=>sortKelas(a.nama,b.nama)), luas=plKelola(), piket=bisaPiket(t);
  const kelas=semua.filter(r=>piket||has('Wali Kelas')&&r.waliId===S.id);
  const jenis=luas?[['sekolah','Seluruh sekolah'],['kelas','Satu kelas'],['siswa','Izin siswa']]:[['siswa','Izin siswa']];
  const events=plHari(t).sort((a,b)=>a.waktu.localeCompare(b.waktu));
  const bisa=x=>!S.as&&(luas||x.sid&&kelas.some(r=>r.id===x.rid));
  const jp=baris_waktu(hariDari(t)).filter(x=>x.j);
  const [awal,akhir]=kurRentang(), tanggalOk=t>=awal&&t<=akhir&&!hariLibur(t)&&jp.length;
  const tulis=!S.as&&tanggalOk&&(luas||kelas.length);
  el.innerHTML=`<section class="plBox"><h3>Pulang cepat · ${esc(tglID(t))}</h3>
    <p class="small mut">Perubahan hanya berlaku pada tanggal pilihan. Presensi harian dan jadwal mingguan tetap tersimpan.</p>
    ${tulis?`<form id="plForm"><div class="plForm">
      <label class="f">Berlaku untuk<select id="plJenis">${optHtml(jenis,jenis[0][0])}</select></label>
      <label class="f">Kelas<select id="plKelas">${optHtml(kelas.map(r=>[r.id,r.nama]),'')}</select></label>
      <label class="f">Nama siswa<select id="plSiswa"></select></label>
      <label class="f">Pulang setelah<select id="plJP">${optHtml([['','Pilih JP'],...jp.slice(0,-1).map(x=>[x.w.slice(-5).replace('.',':'),'JP '+x.j+' · '+x.w.slice(-5)+' WIB'])],'')}</select></label>
      <label class="f">Waktu pulang (WIB)<input id="plWaktu" type="time" min="07:00"></label>
      <label class="f">Alasan singkat<input id="plKet" maxlength="180" required placeholder="Hindari rincian pribadi"></label>
    </div><p class="small" id="plEfek"></p><button class="btn pri" id="plSave">Simpan catatan</button></form>`:!tanggalOk?'<p class="note">Pilih hari sekolah pada semester aktif untuk mencatat pulang cepat.</p>':'<p class="small mut">Akses lihat saja.</p>'}
    <p role="status" id="plMsg"></p><h3>Catatan tanggal pilihan · ${events.length}</h3>
    ${events.map((x,i)=>`<div class="plRow"><div><b>${esc(plNama(x))}</b> · ${esc(x.waktu)} WIB
    <div class="small mut">${esc([x.ket,x.oleh].filter(Boolean).join(' · '))}</div></div>
    ${bisa(x)?`<div class="btns">${tulis?'<button class="btn sm" data-pl-edit="'+i+'">Ubah</button>':''}<button class="btn sm" data-pl-del="${i}">Batalkan</button></div>`:''}</div>`).join('')||'<p class="mut">Belum ada catatan untuk tanggal ini.</p>'}</section>`;
  const msg=$('#plMsg'), sesi=S.d;
  let sibuk=false;
  async function simpan(x,batal){
    if(sibuk||sesi!==S.d||S.as)return;
    if(!confirm((batal?'Batalkan':'Simpan')+' pulang cepat '+plNama(x)+' pada '+tglID(t)+' pukul '+x.waktu+' WIB?'))return;
    sibuk=true;msg.textContent='Menyimpan…';
    try{
      const r=await api('pulangSimpan',{tp:tpAktif(),sem:semAktif(),tanggal:t,jenis:x.jenis,rid:x.rid,sid:x.sid,waktu:x.waktu,ket:x.ket,versi:x.versi||'',batal});
      if(!r.ok)throw Error(r.error||'Gagal menyimpan.');
      if(sesi!==S.d)return;
      S.d.pulang=S.d.pulang.filter(a=>a.id!==r.row.id).concat(r.row);
      if(el.isConnected){render();toast(batal?'Catatan dibatalkan.':'Pulang cepat tersimpan.')}
    }catch(e){msg.textContent=e.message}finally{sibuk=false}
  }
  el.querySelectorAll('[data-pl-del]').forEach(b=>b.onclick=()=>simpan(events[b.dataset.plDel],true));
  if(!tulis)return;
  const jenisEl=$('#plJenis'),rid=$('#plKelas'),sid=$('#plSiswa'),jam=$('#plJP'),waktu=$('#plWaktu'),ket=$('#plKet'),btn=$('#plSave');
  function isi(){
    const r=kelas.find(x=>x.id===rid.value);
    sid.innerHTML=optHtml([['','Pilih siswa'],...siswaAktif().filter(x=>r&&x.kelas===r.nama).sort(urutNama).map(x=>[x.id,x.nama])],'');
  }
  function baca(){
    const jenis=jenisEl.value;
    return {jenis,rid:jenis==='sekolah'?'':rid.value,sid:jenis==='siswa'?sid.value:'',waktu:jenis==='siswa'?waktu.value:jam.value,ket:ket.value.trim()};
  }
  function ubah(reset){
    const siswa=jenisEl.value==='siswa';
    rid.parentElement.hidden=jenisEl.value==='sekolah';sid.parentElement.hidden=waktu.parentElement.hidden=!siswa;jam.parentElement.hidden=siswa;
    waktu.disabled=!siswa;
    const x=baca(), lama=S.d.pulang.find(a=>a.tanggal===t&&a.jenis===x.jenis&&a.rid===x.rid&&a.sid===x.sid);
    if(reset){ket.value=lama&&lama.hapus!=='1'?lama.ket:'';jam.value=waktu.value=lama&&lama.hapus!=='1'?lama.waktu:''}
    const v=baca().waktu;
    btn.disabled=!v||siswa&&!x.sid||x.jenis!=='sekolah'&&!x.rid;
    btn.textContent=lama&&lama.hapus!=='1'?'Simpan perubahan':'Simpan catatan';
    const n=jp.filter(j=>j.w.slice(0,5).replace('.',':')>=v).length;
    $('#plEfek').textContent=siswa?'Izin berlaku untuk JP yang mulai sejak waktu pulang. Jika siswa pulang di tengah JP, guru dapat memeriksa jam tersebut.':v?n+' JP terakhir ditiadakan untuk '+plNama(x)+'. Jika bertumpuk, waktu paling awal berlaku.':'Pilih akhir JP sesuai jadwal sekolah.';
    return lama;
  }
  jenisEl.onchange=rid.onchange=()=>{isi();ubah(true)};
  sid.onchange=()=>ubah(true);jam.onchange=waktu.oninput=()=>ubah(false);
  el.querySelectorAll('[data-pl-edit]').forEach(b=>b.onclick=()=>{
    const x=events[b.dataset.plEdit];jenisEl.value=x.jenis;rid.value=x.rid||kelas[0]?.id||'';isi();sid.value=x.sid;ubah(true);ket.focus();
  });
  $('#plForm').onsubmit=e=>{e.preventDefault();const lama=ubah(false);if(!btn.disabled)simpan({...baca(),versi:lama?.versi},false)};
  isi();ubah(true);
}
function plLintas(el){
  if(!('pulang' in S.d)||S.as||!boleh('piket'))return;
  const t=todayISO(),rows=plHari(t);
  const box=document.createElement('div');box.className='sheet plLintas';
  box.innerHTML=`<b>Pulang cepat · ${esc(tglID(t))}</b>
    <span>${rows.filter(x=>x.sid).length} izin siswa · ${rows.filter(x=>!x.sid).length} perubahan jam pulang</span>
    <a href="#piket" class="btn sm" data-pl-link="${t}">Buka pulang cepat</a>`;
  plTautan(box);el.prepend(box);
}
function plJPBerlaku(x){
  const daftar=plHari(x.tanggal);
  return !daftar.length||+x.jam<=plBatas_(daftar,x.tanggal)(x.rombelId);
}
