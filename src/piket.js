/* ===== DASBOR GURU PIKET: kehadiran siswa & guru, tugas/guru pengganti ===== */
const ST_SIS = [['T', 'Terlambat', 'wait'], ['S', 'Sakit', 'wait'], ['I', 'Izin', 'wait'], ['A', 'Alpa', 'no'], ['D', 'Dispensasi', 'ok']];
const ST_GABS = ['Dinas Luar', 'Sakit', 'Izin', 'Tanpa Keterangan'];
const HARI_JS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const hariDari = iso => HARI_JS[new Date(String(iso).slice(0, 10) + 'T00:00:00').getDay()];
const pkTgl = () => LS.get('pkD', '') || todayISO();
const petugasPiket = h => ttAktif().filter(t => t.kategori === 'Piket Harian' && t.jenis === 'Piket Hari ' + h).map(t => t.guruId);
const bisaPiket = tgl => isAdmin() || has('Kurikulum', 'Kesiswaan', 'Kepala Sekolah') || petugasPiket(hariDari(tgl)).includes(S.id);
const presHari = t => live('presensi').filter(x => x.tanggal === t);
const pkPengelola = () => isAdmin() || has('Kurikulum','Kesiswaan','Kepala Sekolah');
const pkWaliKelas = k => has('Wali Kelas') && kelasWali().includes(k);
const pkEditHarian = (t,k,p={}) => pkPengelola() || pkWaliKelas(k) || (bisaPiket(t) && (!p.id || (p.pencatat===S.nama && (p.ubahOleh||p.inputOleh||p.pencatat)===S.nama)));
const agHari = t => live('absenGuru').filter(x => x.tanggal === t);
const pgHari = t => live('pengganti').filter(x => x.tanggal === t&&plJPBerlaku(x));
function jamKosong(t,gid){
  return pkRencana(t,gid,true).kosong;
}
const stNama = k => (ST_SIS.find(s => s[0] === k) || [, k])[1];


/* Ketersediaan berdasarkan catatan setempat, bukan bukti kehadiran fisik. */
function pkCakupanAktual(day,t,absen,pengganti){
  const tidakHadir=new Set(absen.filter(x=>x.hapus!=='1'&&x.tanggal===t).map(x=>x.guruId));
  const tugas=new Map();
  for(const x of pengganti){
    if(x.hapus==='1'||x.tanggal!==t||!x.penggantiId)continue;
    const jam=tugas.get(x.penggantiId)||new Set();jam.add(+x.jam);tugas.set(x.penggantiId,jam);
  }
  const team=day.team.map(g=>{
    const absen=tidakHadir.has(g.id), ganti=tugas.get(g.id)||new Set();
    return {...g,absen,free:g.free.filter(j=>!absen&&!ganti.has(j))};
  });
  const coverage=day.coverage.map((_,i)=>team.filter(g=>g.free.includes(i+1)).length);
  return {team,coverage,absent:team.filter(g=>g.absen).length,
    uncovered:coverage.map((n,i)=>n?0:i+1).filter(Boolean),
    fullDay:team.filter(g=>!g.absen&&coverage.length>0&&g.free.length===coverage.length).length};
}

/* Risiko bila kandidat menjadi pengganti pada JP ini; bukan larangan penugasan. */
function pkPetugasTerakhir(day,t,absen,pengganti,rid,jam){
  const pg=pengganti.filter(x=>!(x.tanggal===t&&x.rombelId===rid&&+x.jam===+jam));
  const aktual=pkCakupanAktual(day,t,absen,pg);
  const bebas=aktual.team.filter(g=>g.free.includes(+jam));
  return bebas.length===1?bebas[0].id:'';
}
function pkRisikoPengganti(t,x){
  const tables=['jadwal','tt','absenGuru','pengganti','kalender','config','tugas'];
  if(tables.map(k=>S.d[k]).some(a=>!Array.isArray(a)||BELUM.has(a)))return '';
  const [awal,akhir]=kurRentang();
  if(t<awal||t>akhir||hariLibur(t)||!hariAktif().includes(hariDari(t)))return '';
  const T=jdTarget(),P=jdTerpasang(jadwalVersiPada(t));
  if(!Object.keys(T).length||!Object.keys({...T,...P}).every(k=>(T[k]||0)===(P[k]||0)))return '';
  const d=jdPiketAuditAktif(jadwalVersiPada(t)).days.find(z=>z.h===hariDari(t));
  return d?pkPetugasTerakhir(d,t,agHari(t),pgHari(t),x.rombelId,x.jam):'';
}
function pkPanelCakupan(t){
  const tables=['jadwal','tt','absenGuru','pengganti','kalender','config','tugas'];
  const data=tables.map(k=>S.d[k]);
  if(data.some(a=>!Array.isArray(a)||BELUM.has(a)))return '<p class="small mut">Cakupan piket belum tersedia: menunggu data jadwal, kalender dan penugasan.</p>';
  const [awal,akhir]=kurRentang();
  if(t<awal||t>akhir)return '<p class="small mut">Cakupan piket hanya untuk semester aktif.</p>';
  const h=hariDari(t);
  if(hariLibur(t)||!hariAktif().includes(h))return '<p class="small mut">Tidak ada cakupan piket pada hari nonaktif.</p>';
  const day=jdPiketAuditAktif(jadwalVersiPada(t)).days.find(d=>d.h===h);
  if(!day||!day.team.length)return '<p class="note small">Jadwal piket hari ini belum ditetapkan.</p>';
  const aktual=pkCakupanAktual(day,t,agHari(t),pgHari(t));
  const T=jdTarget(),P=jdTerpasang(jadwalVersiPada(t));
  const lengkap=Object.keys(T).length>0&&Object.keys({...T,...P}).every(k=>(T[k]||0)===(P[k]||0));
  const status=aktual.uncovered.length||day.team.length!==5||!lengkap?'note':'mut';
  const jp=aktual.coverage.map((n,i)=>'<span style="display:inline-block;margin:2px;padding:3px;border-radius:4px;background:'+(n?'#e5f3e9':'#fce4e0')+';color:#263238">JP '+(i+1)+': '+n+' / '+day.coverage[i]+'</span>').join(' ');
  return '<div class="'+status+' small" style="margin-bottom:10px"><b>Cakupan piket · petugas bebas menurut catatan</b><p>'+day.team.length+'/5 terjadwal · '+aktual.absent+' tercatat berhalangan · '+aktual.fullDay+' bebas sepanjang hari</p>'+
    (aktual.uncovered.length?'<p><b>JP tanpa petugas bebas: '+aktual.uncovered.join(', ')+'</b></p>':'<p>Seluruh JP memiliki petugas bebas menurut data yang dimuat.</p>')+
    '<details><summary>Rincian per JP (tersedia / terjadwal bebas)</summary>'+jp+'</details>'+
    (!lengkap?'<p><b>Jadwal pelajaran belum lengkap.</b> Angka dapat terlalu tinggi.</p>':'')+
    '<p class="mut">Mengurangi guru berhalangan dan tugas pengganti pada tanggal terpilih. Bukan konfirmasi kehadiran fisik; menggunakan jadwal pelajaran yang berlaku pada tanggal terpilih dan daftar piket semester aktif. Perbarui data untuk perubahan dari perangkat lain.</p></div>';
}

VIEWS.piket = el => {
  if (perluGS(el, 'presensi')) return;
  const t = pkTgl(), h = hariDari(t), w = bisaPiket(t), P = presHari(t), G = agHari(t), PT = petugasPiket(h);
  const TAB = [['siswa', 'Kehadiran siswa'], ['guru', 'Guru tidak hadir & pengganti'], ['pulang','Pulang cepat'], ['rekap', 'Rekap & laporan']];
  let tab = LS.get('pkTab', 'siswa'); if (!TAB.some(x => x[0] === tab)) tab = 'siswa';
  const diluar=jpRekap().filter(x=>x.tanggal===t&&x.status==='X');
  const n = k => P.filter(x => x.status === k).length, kosong = jamKosong(t);
  const cover=pkPanelCakupan(t);
  el.innerHTML = `<div class="sheet"><span class="pill">Dasbor guru piket · ${esc(tglID(t))}</span>
   <div class="row" style="gap:10px;margin:10px 0"><label class="f">Tanggal<input type="date" id="pkD" value="${t}"></label><button class="btn sm" id="pkH" style="align-self:end">Hari ini</button>
    <div style="align-self:end" class="small">Petugas piket ${esc(h)}: <b>${PT.map(id => esc(userName(id))).join(', ') || '<span class="mut">belum diatur (Tugas Tambahan → Jadwal Piket)</span>'}</b>${w ? '' : has('Wali Kelas')?' · Anda dapat mengubah kehadiran siswa kelas binaan.':' · <span class="mut">Anda hanya bisa melihat.</span>'}</div></div>
   ${'kalender' in S.d && hariLibur(t) ? `<p class="note small">Menurut kalender akademik: <b>${esc(hariLibur(t).nama)}</b>.</p>` : ''}
   <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin-bottom:10px">${ST_SIS.map(([k, l]) => `<div class="stat"><b>${n(k)}</b><span>siswa ${l.toLowerCase()}</span></div>`).join('')}
    <div class="stat"><b${G.length ? ' style="color:var(--bad)"' : ''}>${G.length}</b><span>guru tidak hadir</span></div><div class="stat"><b${kosong ? ' style="color:var(--bad)"' : ''}>${kosong}</b><span>jam kosong tanpa tugas/pengganti</span></div></div>
   ${cover}
   ${diluar.length?`<details class="note"><summary>Tidak di kelas · ${diluar.length} catatan per jam</summary>${diluar.map(x=>'<p>'+esc(sNama(x.siswaId))+' · Jam '+esc(x.jam)+' · '+esc(mapelOf(x.mapelId).nama||'')+'</p>').join('')}<small>Periksa bersama wali kelas atau BK. Status harian tidak berubah.</small></details>`:''}
   <div class="chips" id="pkT"  style="margin-bottom:12px">${TAB.map(([k, l]) => `<button class="chip ${tab === k ? 'on' : ''}" data-k="${k}">${l}</button>`).join('')}</div><div id="pkB"></div></div>`;
  $('#pkD').onchange = e => { LS.set('pkD', e.target.value === todayISO() ? '' : e.target.value); render(); };
  $('#pkH').onclick = () => { LS.set('pkD', ''); render(); };
  $('#pkT').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { LS.set('pkTab', b.dataset.k); render(); } };
  ({ siswa: pkSiswa, guru: pkGuru, pulang: plMenu, rekap: pkRekap })[tab]($('#pkB'), t, w);
};
function pkSiswa(el, t, w) {
  const kls = kelasAll().filter(k=>w||!has('Wali Kelas')||pkWaliKelas(k)); if (!kls.length) { el.innerHTML = '<p class="mut">Belum ada siswa berkelas.</p>'; return; }
  let k = LS.get('pkK', kls[0]); if (!kls.includes(k)) k = kls[0]; const ss = kelasMap()[k] || [], P = {}; presHari(t).forEach(x => P[x.siswaId] = x);
  w = w || (has('Wali Kelas') && kelasWali().includes(k));
  const perK = kk => presHari(t).filter(x => x.kelas === kk).length, tb = LS.get('pkTb', '1') === '1';
  el.innerHTML = `<div class="row" style="gap:10px;margin-bottom:8px;flex-wrap:wrap"><label class="f">Kelas<select id="pkK">${kls.map(x => `<option value="${esc(x)}" ${x === k ? 'selected' : ''}>${esc(x)}${perK(x) ? ` (${perK(x)} tercatat)` : ''}</option>`).join('')}</select></label><label class="f cari" style="min-width:240px">Cari siswa<input id="pkCari" type="search" placeholder="ketik nama / NISN" autocomplete="off"><div id="pkHasil" class="cari-hasil" hidden></div></label>
    ${w ? `<label class="small" style="align-self:end"><input type="checkbox" id="pkTb" ${tb ? 'checked' : ''}> Siswa terlambat ikut dicatat ke Tata Tertib (Draft, diverifikasi Kesiswaan)</label>` : ''}</div>
   <div class="note small">Wali kelas mencatat terlebih dahulu. Piket melengkapi siswa yang belum tercatat dan hanya mengoreksi catatannya sendiri. Tanpa catatan dianggap hadir sementara. Klik status lagi untuk membatalkan catatan yang boleh diubah. <button class="btn sm" id="pkSegar">Perbarui presensi</button></div>
   <div class="scroll" style="max-height:60vh"><table><thead><tr><th>No</th><th>Nama</th><th>Status</th><th>Jam datang</th><th>Keterangan</th></tr></thead><tbody>
   ${ss.map((s, i) => { const p = P[s.id] || {}, edit = w && pkEditHarian(t,k,p); return `<tr data-sr="${s.id}"><td>${i + 1}</td><td style="min-width:200px"><b>${esc(s.nama)}</b></td><td style="white-space:nowrap">${ST_SIS.map(([kk, l, c]) => edit ? `<button class="chip ${p.status === kk ? 'on' : ''}" data-ps="${s.id}" data-k="${kk}" title="${l}" style="min-width:34px;padding:4px 8px">${kk}</button>` : p.status === kk ? `<span class="tag ${c}">${l}</span>` : '').join(' ')}${p.id?'<div class="small mut">'+esc(p.pencatat||'Catatan sebelumnya')+(edit?'':' · terkunci')+'</div>':''}</td>
    <td>${edit && p.status === 'T' ? `<input data-pj="${s.id}" value="${esc(p.jam)}" placeholder="07.15" style="width:80px;min-height:30px">` : esc(p.jam || '')}</td><td>${edit && p.status ? `<input data-pk="${s.id}" value="${esc(p.ket)}" style="width:200px;min-height:30px">` : esc(p.ket || '')}</td></tr>`; }).join('')}</tbody></table></div>
   <p class="small mut" style="margin-top:6px">T = Terlambat · S = Sakit · I = Izin · A = Alpa · D = Dispensasi</p>`;
  $('#pkK').onchange = e => { LS.set('pkK', e.target.value); render(); };
  { const inp = $('#pkCari'), out = $('#pkHasil'); let L = [];
    const pilih = s => { LS.set('pkK', s.kelas); LS.set('pkSorot', s.id); render(); };
    inp.oninput = () => { const q = inp.value.trim(); L = q.replace(/\s/g, '').length < 2 ? [] : cariOrang(q).filter(x => x.tipe === 'siswa').map(x => siswaAktifAll().find(s => s.id === x.id)).filter(s => s && kls.includes(s.kelas));
      out.innerHTML = L.length ? L.map((s, i) => `<button type="button" data-i="${i}"><b>${esc(s.nama)}</b><span>Kelas ${esc(s.kelas)}${s.nisn ? ' · NISN ' + esc(s.nisn) : ''}</span></button>`).join('') : `<div class="kosong">${q ? 'Tidak ketemu.' : ''}</div>`; out.hidden = !q; };
    inp.onkeydown = e => { if (e.key === 'Enter' && L[0]) { e.preventDefault(); pilih(L[0]); } if (e.key === 'Escape') { inp.value = ''; out.hidden = true; } };
    out.onmousedown = e => e.preventDefault(); out.onclick = e => { const b = e.target.closest('[data-i]'); if (b) pilih(L[+b.dataset.i]); };
    inp.addEventListener('blur', () => setTimeout(() => out.hidden = true, 150)); }
  { const sid = LS.get('pkSorot', ''); if (sid) { LS.set('pkSorot', ''); const tr = el.querySelector(`tr[data-sr="${CSS.escape(sid)}"]`); if (tr) { tr.style.background = '#fff4c2'; setTimeout(() => tr.scrollIntoView({ block: 'center' }), 50); setTimeout(() => tr.style.background = '', 4000); } } }
  const sesi=S.id; let busy=false;
  async function segar(){
    if(S.as||S.id!==sesi)return false;
    if(Object.keys(Q.presensi||{}).length)throw Error('Ada antrean presensi lama. Selesaikan sinkronisasi sebelum memperbarui.');
    const r=await api('getAll',{tabel:['presensi']});
    if(!r.ok||!Array.isArray(r.data?.presensi))throw Error(r.error||'Gagal memuat presensi');
    if(S.id!==sesi||S.as)return false;
    S.d.presensi=r.data.presensi;
    return true;
  }
  $('#pkSegar').onclick=async()=>{if(busy)return;busy=true;try{if(await segar()&&el.isConnected)render();}catch(e){toast(e.message);}finally{busy=false;}};
  if (!w) return;
  $('#pkTb').onchange = e => LS.set('pkTb', e.target.checked ? '1' : '0');
  async function simpan(sid,o,setelah){
    if(busy||S.as||S.id!==sesi||!pkEditHarian(t,k,P[sid]))return;
    busy=true;
    el.querySelectorAll('[data-ps],[data-pj],[data-pk]').forEach(x=>x.disabled=true);
    try{
      if(Object.keys(Q.presensi||{}).length)throw Error('Ada antrean presensi lama. Selesaikan sinkronisasi terlebih dahulu.');
      const lama=P[sid]||{id:t+'|'+sid,tanggal:t,siswaId:sid,kelas:k,jam:'',ket:''};
      const row=Object.assign({},lama,o,{pencatat:S.nama});
      const r=await api('upsert',{table:'presensi',rows:[row]});
      if(S.id!==sesi||S.as)return;
      if(!r.ok||r.n!==1)throw Error(r.error||'Presensi belum tersimpan');
      if(setelah)setelah();
      toast('Presensi tersimpan',true);
    }catch(e){toast(e.message||'Presensi belum tersimpan');}
    finally{
      if(S.id===sesi&&!S.as){try{await segar();}catch(e){toast('Gagal memperbarui presensi: '+e.message);}if(el.isConnected)render();}
      busy=false;
    }
  }
  el.querySelectorAll('[data-ps]').forEach(b=>b.onclick=()=>{
    const sid=b.dataset.ps,kk=b.dataset.k,cur=(P[sid]||{}).status,batal=cur===kk;
    simpan(sid,batal?{status:'',hapus:'1'}:{status:kk,hapus:'',jam:kk==='T'?(P[sid]?.jam||''):''},()=>{
      const tid='tbp|'+t+'|'+sid,lamaTb=live('tatib').find(x=>x.id===tid);
      if(kk==='T'&&!batal&&LS.get('pkTb','1')==='1'&&!lamaTb)upsertLocal('tatib',[{id:tid,tp:tpAktif(),tanggal:t,jam:'',siswaId:sid,kelas:k,jenis:'Terlambat datang',poin:String((TB().jenis.find(j=>/terlambat/i.test(j[0]))||[,2])[1]),ket:'dicatat dari presensi harian',pencatat:S.nama,status:'Draft',verifikator:'',hapus:''}]);
      if((batal||kk!=='T')&&cur==='T'&&lamaTb&&lamaTb.status==='Draft'&&lamaTb.pencatat===S.nama)upsertLocal('tatib',[{...lamaTb,hapus:'1'}]);
    });
  });
  el.querySelectorAll('[data-pj]').forEach(i=>i.onchange=()=>simpan(i.dataset.pj,{jam:i.value.trim()}));
  el.querySelectorAll('[data-pk]').forEach(i=>i.onchange=()=>simpan(i.dataset.pk,{ket:i.value.trim()}));
}
/* slot mengajar guru pada tanggal itu, dari jadwal pelajaran */
function slotGuru(gid, t) { if (hariLibur(t)) return []; const h = hariDari(t), W = baris_waktu(h); return jadwalPada(t).filter(x => x.guruId === gid && x.hari === h).sort((a, b) => a.jam - b.jam).map(x => Object.assign({}, x, { w: (W.find(r => r.j === +x.jam) || {}).w || '' })); }
// Penugasan harian tidak mengubah jadwal induk.
function pkRencana(t,gid,ringkas=false){
  const grup=[], pg=new Map(pgHari(t).map(p=>[p.id,p]));
  const kelas=new Map(rombelTP().map(r=>[r.id,r.nama]));
  let kosong=0, tugas=0, terisi=0, konflik=0;
  for(const a of agHari(t)){
    if(gid&&gid!==a.guruId)continue;
    let blok;
    for(const x of slotGuru(a.guruId,t)){
      const id=[t,x.rombelId,x.jam].join('|'), lama=pg.get(id);
      const cocok=lama&&lama.guruId===x.guruId&&lama.mapelId===x.mapelId;
      const p=cocok?lama:{id,tanggal:t,hari:x.hari,jam:x.jam,rombelId:x.rombelId,mapelId:x.mapelId,guruId:x.guruId,tugas:'',ket:''};
      const calon=ringkas&&!p.penggantiId?[]:kurKandidat(t,x);
      if(p.penggantiId&&calon.some(c=>c.g.id===p.penggantiId)){terisi++;blok=null;continue}
      if(lama&&(!cocok||p.penggantiId))konflik++;
      if(p.tugas==='Ya')tugas++;else kosong++;
      if(ringkas)continue;
      const k=[x.guruId,x.mapelId,x.rombelId].join('|');
      if(!blok||blok.k!==k||blok.akhir+1!==+x.jam){
        blok={k,kelas:kelas.get(x.rombelId)||'?',awal:+x.jam,calon,rows:[],dari:x.w,cek:false};
        grup.push(blok);
      }
      blok.akhir=+x.jam;blok.sampai=x.w;
      blok.cek ||= !!lama&&(!cocok||!!p.penggantiId);
      blok.rows.push(p);
      const bebas=new Set(calon.map(c=>c.g.id));
      blok.calon=blok.calon.filter(c=>bebas.has(c.g.id));
    }
  }
  return {grup:grup.sort((a,b)=>a.awal-b.awal||sortKelas(a.kelas,b.kelas)),kosong,tugas,terisi,konflik};
}
function pkPanel(el,t,w){
  const {grup,kosong,tugas,terisi,konflik}=pkRencana(t);
  if(!grup.length&&!terisi)return;
  el.innerHTML=`<h3>Penugasan pengganti · ${esc(hariDari(t))}</h3>
    <div class="jiInfo"><b class="${kosong?'jiRed':''}">${kosong} JP tanpa tugas atau pengganti</b><b>${tugas} JP hanya tugas</b><b>${terisi} JP dengan pengganti</b></div>
    ${konflik?`<p class="note warn">${konflik} JP perlu diperiksa kembali karena jadwal atau ketersediaan pengganti berubah.</p>`:''}
    ${grup.map((b,i)=>{
      const p=b.rows[0], jp=b.awal===b.akhir?b.awal:b.awal+'–'+b.akhir;
      const label=b.kelas+' · '+kodeMapel(p.mapelId)+' · JP '+jp;
      const waktu=b.rows.length===1?b.dari:b.dari.slice(0,5)+'–'+b.sampai.slice(-5);
      return `<div class="pkBlok"><div><b>${esc(label)}</b>${b.cek?' <span class="tag wait">Periksa ulang</span>':''}
        <div class="small mut">${esc(userName(p.guruId))} · ${esc(waktu)}</div></div>
        ${!w?'':b.calon.length?`<div class="pkPilih"><select data-blok="${i}" aria-label="Pengganti ${esc(label)}"><option value="">Pilih pengganti</option>
        ${b.calon.map(({g,sama,jp},n)=>`<option value="${esc(g.id)}">${n?'':'★ '}${esc(g.nama)} · ${sama?'mapel sama · ':''}${jp} JP</option>`).join('')}</select>
        <button class="btn pri" disabled data-tunjuk="${i}">Tugaskan ${b.rows.length} JP</button></div>`:
        `<small>${b.rows.length>1?'Tidak ada guru yang bebas sepanjang blok. Atur per JP di bawah.':'Belum ada guru yang tersedia.'}</small>`}</div>`;
    }).join('')||'<p>Semua JP terdampak sudah memiliki pengganti.</p>'}`;
  el.querySelectorAll('[data-blok]').forEach(s=>{
    const i=+s.dataset.blok,btn=el.querySelector('[data-tunjuk="'+i+'"]');
    s.onchange=()=>btn.disabled=!s.value;
    btn.onclick=()=>{
      if(!s.value||!bisaPiket(t)||pkTgl()!==t||S.as)return;
      const b=pkRencana(t).grup[i];
      if(!b||JSON.stringify(b.rows)!==JSON.stringify(grup[i].rows)||!b.calon.some(c=>c.g.id===s.value)){
        render();return toast('Data berubah. Periksa kembali jam dan pengganti.');
      }
      const rows=b.rows.map(p=>({...p,penggantiId:s.value,hapus:''}));
      upsertLocal('pengganti',rows,{undoLabel:'penugasan pengganti '+rows.length+' JP'});
      render();toast('Penugasan masuk antrean simpan.',true);
    };
  });
}
function pkGuru(el, t, w) {
  const G = agHari(t).sort((a, b) => urutNama({ nama: userName(a.guruId) }, { nama: userName(b.guruId) })), PG = {}; pgHari(t).forEach(x => PG[x.rombelId + '|' + x.jam] = x);
  const rbN = Object.fromEntries(rombelTP().map(r => [r.id, r.nama])), adaJadwal = jadwalAktif().length > 0, h = hariDari(t);
  el.innerHTML = `${w ? `<div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap"><label class="f">Guru<select id="agG">${optHtml(guruList().filter(g => !G.some(x => x.guruId === g.id)).map(g => [g.id, g.nama]), '')}</select></label><label class="f">Keterangan<select id="agS">${optHtml(ST_GABS, 'Dinas Luar')}</select></label><label class="f">Catatan<input id="agK" placeholder="mis. rapat MGMP di Dinas" style="min-width:220px"></label><button class="btn pri" id="agGo" style="align-self:end">Catat tidak hadir</button></div>` : ''}
   ${w?'<p class="small mut">★ Rekomendasi pertama. Jika data lengkap, hindari mengambil satu-satunya petugas piket yang bebas. Selanjutnya utamakan mapel yang sama dan JP pengganti paling sedikit. Guru yang berhalangan atau sudah bertugas pada jam tersebut tidak ditawarkan.</p>':''}
   ${adaJadwal ? '' : '<p class="note small">Jadwal pelajaran belum disusun, jadi jam mengajar guru tidak bisa ditampilkan. Susun dulu di menu Jadwal Pelajaran.</p>'}
   <section id="pkPanel"></section>
   ${G.map(a => { const sl = slotGuru(a.guruId, t); return `<div class="card" style="--c:#fff;--cd:var(--line);margin-bottom:10px"><div class="row" style="justify-content:space-between"><div><b style="font-size:1.02rem">${esc(userName(a.guruId))}</b> <span class="tag ${a.status === 'Tanpa Keterangan' ? 'no' : 'wait'}">${esc(a.status)}</span><div class="small mut">${esc(a.ket || '')}${a.pencatat ? ' · dicatat ' + esc(a.pencatat) : ''}</div></div>${w ? `<button class="btn sm" data-agh="${a.id}">Hapus</button>` : ''}</div>
    ${sl.length ? `<div class="scroll" style="margin-top:8px"><table><thead><tr><th>Jam</th><th>Kelas</th><th>Mapel</th><th>Ada tugas?</th><th>Guru pengganti</th><th>Keterangan tugas</th></tr></thead><tbody>${sl.map(x => { const old=PG[x.rombelId + '|' + x.jam], p=old?.guruId===x.guruId&&old.mapelId===x.mapelId?old:{}, ok=p.tugas==='Ya'||(p.penggantiId&&kurKandidat(t,x).some(c=>c.g.id===p.penggantiId)); return `<tr${ok ? '' : ' style="background:#fdf3e7"'}><td class="small"><b>${x.jam}</b> · ${esc(x.w)}</td><td><b>${esc(rbN[x.rombelId] || '?')}</b></td><td>${esc(mapelOf(x.mapelId).nama || '')}</td>
      <td>${w ? `<select data-pt="${x.rombelId}|${x.jam}|${a.guruId}|${x.mapelId}" style="min-height:30px">${optHtml([['', '—'], ['Ya', 'Ada tugas'], ['Tidak', 'Tidak ada tugas']], p.tugas || '')}</select>` : esc(p.tugas === 'Ya' ? 'Ada tugas' : p.tugas === 'Tidak' ? 'Tidak ada' : '–')}</td>
      <td>${w ? `<select data-pp="${x.rombelId}|${x.jam}|${a.guruId}|${x.mapelId}" style="min-height:30px;max-width:230px"><option value="">— tidak ada —</option>${kurOpsi(t,x,p)}</select>` : esc(userName(p.penggantiId) || '–')}</td>
      <td>${w ? `<input data-pn="${x.rombelId}|${x.jam}|${a.guruId}|${x.mapelId}" value="${esc(p.ket || '')}" placeholder="mis. LKS hal. 30" style="width:180px;min-height:30px">` : esc(p.ket || '')}</td></tr>`; }).join('')}</tbody></table></div>` : `<p class="small mut" style="margin-top:6px">${adaJadwal ? `Tidak ada jam mengajar hari ${esc(h)}.` : ''}</p>`}</div>`; }).join('') || '<p class="mut">Belum ada guru yang dicatat tidak hadir pada tanggal ini.</p>'}
`;
  pkPanel($('#pkPanel'),t,w);
  if (!w) return;
  cariSelect($('#agG'), 'cari nama guru…');
  $('#agGo') && ($('#agGo').onclick = () => { const g = $('#agG').value; if (!g) return; upsertLocal('absenGuru', [{ id: t + '|' + g, tanggal: t, guruId: g, status: $('#agS').value, ket: $('#agK').value.trim(), pencatat: S.nama, hapus: '' }], { undoLabel: 'catat guru tidak hadir' }); render(); toast('Tercatat', true); });
  el.querySelectorAll('[data-agh]').forEach(b => b.onclick = () => { const a = agHari(t).find(x => x.id === b.dataset.agh), parts = [];
    upsertLocal('absenGuru', [Object.assign({}, a, { hapus: '1' })], { undoLabel: 'x' }); parts.push(UNDO.pop());
    const pg = live('pengganti').filter(x => x.tanggal===t&&x.guruId === a.guruId); if (pg.length) { upsertLocal('pengganti', pg.map(x => Object.assign({}, x, { hapus: '1' })), { undoLabel: 'x' }); parts.push(UNDO.pop()); }
    pushUndo('hapus catatan guru tidak hadir', () => parts.reverse().forEach(u => u.fn())); render(); });
  const simpan = (key, o) => { const [rid, jam, gid, mid] = key.split('|'), id = t + '|' + rid + '|' + jam, lama = pgHari(t).find(x => x.id === id && x.guruId === gid && x.mapelId === mid) || { id, tanggal: t, hari: hariDari(t), jam, rombelId: rid, mapelId: mid, guruId: gid, tugas: '', penggantiId: '', ket: '' };
    upsertLocal('pengganti', [Object.assign({}, lama, o, { hapus: '' })], { undoLabel: 'ubah tugas/pengganti' }); toast('Tersimpan', true); };
  el.querySelectorAll('[data-pt]').forEach(s => s.onchange = () => { simpan(s.dataset.pt, { tugas: s.value }); render(); });
  el.querySelectorAll('[data-pp]').forEach(s => s.onchange = () => { simpan(s.dataset.pp, { penggantiId: s.value }); render(); });
  el.querySelectorAll('[data-pn]').forEach(i => i.onchange = () => simpan(i.dataset.pn, { ket: i.value.trim() }));
}
function pkRekap(el, t) {
  const per = LS.get('pkP', 'hari'), cocok = x => per === 'hari' ? x.tanggal === t : periodeOk(x.tanggal, per), P = live('presensi').filter(cocok), G = live('absenGuru').filter(cocok), kls = uniq(P.map(x => x.kelas)).sort(sortKelas);
  const gid = uniq(G.map(x => x.guruId)).sort((a, b) => userName(a).localeCompare(userName(b), 'id')), PG = live('pengganti').filter(cocok).filter(plJPBerlaku), ajar = {}; PG.filter(x => x.penggantiId).forEach(x => ajar[x.penggantiId] = (ajar[x.penggantiId] || 0) + 1);
  el.innerHTML = `<div class="row" style="gap:10px;margin-bottom:8px"><label class="f">Periode<select id="pkP">${optHtml([['hari', 'Tanggal terpilih'], ['7', '7 hari terakhir'], ['bln', 'Bulan ini'], ['all', 'Semua']], per)}</select></label>
    <button class="btn pri sm" id="pkL" style="align-self:end">Cetak laporan harian piket (F4)</button><button class="btn sm" id="pkX" style="align-self:end">Unduh Excel</button></div>
   <div class="grid2" style="gap:12px"><div><h3>Siswa per kelas</h3><div class="scroll"><table><thead><tr><th>Kelas</th>${ST_SIS.map(s => `<th class="c">${s[0]}</th>`).join('')}<th class="c">Jml</th></tr></thead><tbody>${kls.map(k => { const a = P.filter(x => x.kelas === k); return `<tr><td><b>${esc(k)}</b></td>${ST_SIS.map(s => `<td class="c">${a.filter(x => x.status === s[0]).length || ''}</td>`).join('')}<td class="c"><b>${a.length}</b></td></tr>`; }).join('') || '<tr><td colspan="7" class="mut">Tidak ada.</td></tr>'}</tbody></table></div></div>
    <div><h3>Guru tidak hadir</h3><div class="scroll"><table><thead><tr><th>Guru</th>${ST_GABS.map(s => `<th class="c" style="font-size:.75rem">${s}</th>`).join('')}<th class="c">Jam kosong</th></tr></thead><tbody>${gid.map(g => { const a = G.filter(x => x.guruId === g); return `<tr><td>${esc(userName(g))}</td>${ST_GABS.map(s => `<td class="c">${a.filter(x => x.status === s).length || ''}</td>`).join('')}<td class="c">${G.filter(x => x.guruId === g).reduce((n, x) => n + jamKosong(x.tanggal, g), 0) || ''}</td></tr>`; }).join('') || '<tr><td colspan="6" class="mut">Tidak ada.</td></tr>'}</tbody></table></div>
    <h3>Guru pengganti</h3><p class="small">${Object.entries(ajar).sort((a, b) => b[1] - a[1]).map(([g, n]) => `${esc(userName(g))} <b>${n}</b> jam`).join(' · ') || '<span class="mut">Belum ada.</span>'}</p></div></div>`;
  $('#pkP').onchange = e => { LS.set('pkP', e.target.value); render(); };
  $('#pkL').onclick = () => pratinjau('Laporan harian guru piket', [gLapPiket(t)], { xlsx: () => pkExcel(P, G, PG) });
  $('#pkX').onclick = () => pkExcel(P, G, PG);
}
function pkExcel(P, G, PG) { const wb = XLSX.utils.book_new(), rbN = Object.fromEntries(rombelTP().map(r => [r.id, r.nama]));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Tanggal', 'Nama', 'Kelas', 'Status', 'Jam datang', 'Keterangan', 'Pencatat'], ...P.sort((a, b) => a.tanggal.localeCompare(b.tanggal) || sortKelas(a.kelas, b.kelas)).map(x => [x.tanggal, sNama(x.siswaId), x.kelas, stNama(x.status), x.jam, x.ket, x.pencatat])]), 'Siswa');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Tanggal', 'Guru', 'Keterangan', 'Catatan', 'Pencatat'], ...G.map(x => [x.tanggal, userName(x.guruId), x.status, x.ket, x.pencatat])]), 'Guru');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Tanggal', 'Jam', 'Kelas', 'Mapel', 'Guru tidak hadir', 'Ada tugas', 'Guru pengganti', 'Keterangan'], ...PG.map(x => [x.tanggal, +x.jam, rbN[x.rombelId], mapelOf(x.mapelId).nama, userName(x.guruId), x.tugas, userName(x.penggantiId), x.ket])]), 'Pengganti');
  saveFile('Rekap Piket.xlsx', xlsxBlob(wb)); }
function gLapPiket(t) {
  const h = hariDari(t), P = presHari(t), G = agHari(t), PG = {}; pgHari(t).forEach(x => PG[x.rombelId + '|' + x.jam] = x); const rbN = Object.fromEntries(rombelTP().map(r => [r.id, r.nama])), PT = petugasPiket(h).map(id => (S.d.users || []).find(u => u.id === id)).filter(Boolean);
  const guruRows = G.flatMap(a => { const sl = slotGuru(a.guruId, t); return (sl.length ? sl : [null]).map((x, i) => { const p = x ? PG[x.rombelId + '|' + x.jam] || {} : {}; return `<tr>${i === 0 ? `<td rowspan="${sl.length || 1}">${esc(userName(a.guruId))}</td><td rowspan="${sl.length || 1}" class="c">${esc(a.status)}${a.ket ? `<br><span style="font-size:8pt">${esc(a.ket)}</span>` : ''}</td>` : ''}<td class="c">${x ? x.jam : '–'}</td><td class="c">${x ? esc(rbN[x.rombelId] || '') : ''}</td><td>${x ? esc(mapelOf(x.mapelId).nama || '') : ''}</td><td class="c">${p.tugas === 'Ya' ? 'Ada' : p.tugas === 'Tidak' ? 'Tidak' : ''}</td><td>${esc(userName(p.penggantiId) || '')}</td><td>${esc(p.ket || '')}</td></tr>`; }); }).join('');
  const sis = P.filter(x => x.status).sort((a, b) => sortKelas(a.kelas, b.kelas) || sNama(a.siswaId).localeCompare(sNama(b.siswaId), 'id'));
  const ttdP = PT.length ? `<div style="margin-top:10px;font-size:11pt">Petugas piket:</div><table class="lmp" style="font-size:11pt">${PT.map((g, i) => `<tr><td style="width:8mm">${i + 1}.</td><td style="width:90mm">${esc(g.nama)}</td><td>(……………………)</td></tr>`).join('')}</table>` : '';
  return halaman(`${kopImg()}<p class="jd">LAPORAN HARIAN GURU PIKET</p><p class="jd">${esc(tglID(t).toUpperCase())}</p><div style="height:6px"></div>
   <p style="font-size:11pt;margin:4px 0"><b>A. Guru tidak hadir dan pengganti</b></p><table class="t kn"><thead><tr><th>NAMA GURU</th><th>KETERANGAN</th><th>JAM</th><th>KELAS</th><th>MAPEL</th><th>TUGAS</th><th>GURU PENGGANTI</th><th>KET. TUGAS</th></tr></thead><tbody>${guruRows || '<tr><td colspan="8" class="c">Semua guru hadir</td></tr>'}</tbody></table>
   <p style="font-size:11pt;margin:10px 0 4px"><b>B. Siswa tidak hadir / terlambat</b> (${ST_SIS.map(([k, l]) => `${l} ${P.filter(x => x.status === k).length}`).join(', ')})</p><table class="t kn"><thead><tr><th style="width:8mm">NO</th><th>NAMA SISWA</th><th style="width:16mm">KELAS</th><th style="width:26mm">KETERANGAN</th><th style="width:18mm">JAM</th><th>CATATAN</th></tr></thead><tbody>${sis.map((x, i) => `<tr><td class="c">${i + 1}</td><td>${esc(sNama(x.siswaId))}</td><td class="c">${esc(x.kelas)}</td><td class="c">${esc(stNama(x.status))}</td><td class="c">${esc(x.jam || '')}</td><td>${esc(x.ket || '')}</td></tr>`).join('') || '<tr><td colspan="6" class="c">Nihil</td></tr>'}</tbody></table>
   ${ttdP}${ttdDua('Mengetahui,<br>Kepala Sekolah,', cfg('kepsek'), cfg('nipKepsek'), `${esc(cfg('kota') || 'Tangerang')}, ${esc(new Date(t + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }))}<br>Wakil Kepala Sekolah Bid. Kurikulum,`, wakaKur().nama, wakaKur().nip)}`);
}
