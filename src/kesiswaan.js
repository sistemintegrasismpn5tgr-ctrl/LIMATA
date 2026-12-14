/* ===== KESISWAAN: TATA TERTIB, KETERLAMBATAN, PRESTASI ===== */
const TB_DEF = [['Terlambat datang', 2], ['Kaos kaki tidak sesuai', 2], ['Sepatu tidak sesuai', 2], ['Tidak memakai gesper', 2], ['Tidak memakai topi (upacara)', 2], ['Tidak memakai kacu', 2], ['Memakai aksesoris', 2], ['Kerudung tidak sesuai aturan', 2],
  ['Seragam tidak sesuai', 3], ['Rambut tidak sesuai aturan', 5], ['Keluar kelas tanpa izin', 5], ['Membawa HP tanpa izin', 10], ['Tidak masuk tanpa keterangan (alpa)', 5], ['Membolos', 15], ['Berkata kasar / tidak sopan', 10],
  ['Merusak fasilitas sekolah', 25], ['Berkelahi', 50], ['Perundungan (bullying)', 50], ['Merokok / vape', 50], ['Membawa senjata tajam', 75]];
const TB_AMBANG_DEF = [[25, 'Pembinaan wali kelas'], [50, 'Pemanggilan orang tua (BK)'], [75, 'Surat pernyataan siswa & orang tua'], [100, 'Rapat dewan guru / dikembalikan ke orang tua']];
function TB() { let o = {}; try { o = JSON.parse(cfg('tatib') || '{}'); } catch (e) { } return { jenis: o.jenis && o.jenis.length ? o.jenis : TB_DEF, ambang: o.ambang && o.ambang.length ? o.ambang : TB_AMBANG_DEF }; }
const tbTP = () => live('tatib').filter(x => x.tp === tpAktif());
const psTP = () => live('prestasi').filter(x => x.tp === tpAktif());
const tbOk = x => x.status === 'Terverifikasi';
const kelasWali = () => rombelTP().filter(r => r.waliId === S.id).map(r => r.nama);
/* lingkup lihat: Kesiswaan/BK/Kepsek/Admin/OSIS semua kelas; wali kelas hanya kelasnya; guru hanya catatannya sendiri */
const tbSemua = () => isAdmin() || has('Kesiswaan', 'BK', 'Kepala Sekolah', 'OSIS');
const tbLihat = x => tbSemua() || kelasWali().includes(x.kelas) || x.pencatat === S.nama;
const bisaVerif = () => isAdmin() || has('Kesiswaan');
const sNama = id => (live('siswa').find(s => s.id === id) || {}).nama || '(siswa terhapus)';
const tgl2 = iso => iso ? new Date(String(iso).slice(0, 10) + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '–';
function tbLevel(p) { const A = TB().ambang.slice().sort((a, b) => a[0] - b[0]); let L = null; A.forEach(a => { if (p >= a[0]) L = a; }); return L; }
function periodeOk(t, per) { if (per === 'all') return true; const d = new Date(String(t).slice(0, 10) + 'T00:00:00'), n = new Date(); if (per === '7') return (n - d) / 864e5 <= 7; if (per === 'bln') return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear(); return true; }
const PER_OPS = [['7', '7 hari terakhir'], ['bln', 'Bulan ini'], ['all', 'Tahun pelajaran ini']];

VIEWS.kesiswaan = el => {
  if (perluGS(el, 'tatib')) return;
  const TAB = [['catat', 'Catat pelanggaran'], ['riwayat', 'Riwayat & verifikasi'], ['siswa', 'Rekap per siswa'], ['kelas', 'Rekap per kelas'], ['prestasi', 'Prestasi'], ['atur', 'Jenis & poin']].concat(has('Admin Sistem','Kesiswaan','Kurikulum','Kepala Sekolah')?[['monitor','Monitoring & laporan'],['mpls','MPLS']]:[]).concat(has('Admin Sistem','Kesiswaan','Kurikulum','Kepala Sekolah','Wali Kelas','BK')?[['bina','Pembinaan siswa']]:[]).concat(isAdmin() || has('OSIS', 'Kesiswaan') ? [['akunosis', 'Akun pengurus OSIS']] : []);
  if(!S.as&&has('Admin Sistem','Kesiswaan','Kepala Sekolah'))TAB.push(['agenda','Agenda & evaluasi']);
  let tab = LS.get('ksTab', 'catat'); if (!TAB.some(t => t[0] === tab)) tab = 'catat';
  const L = tbTP().filter(tbLihat).filter(tbOk), hari = L.filter(x => x.tanggal === todayISO()), draft = tbTP().filter(x => (x.status || 'Draft') === 'Draft').length;
  el.innerHTML = `<div class="sheet"><span class="pill">Kesiswaan · TP ${esc(tpAktif())}${tbSemua() ? '' : kelasWali().length ? ' · kelas ' + esc(kelasWali().join(', ')) : ' · catatan saya'}</span>
   <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin:10px 0">
    <div class="stat"><b>${hari.length}</b><span>catatan hari ini</span></div><div class="stat"><b>${hari.filter(x => /terlambat/i.test(x.jenis)).length}</b><span>terlambat hari ini</span></div>
    <div class="stat"><b>${L.length}</b><span>catatan tahun ini</span></div>${bisaVerif() ? `<div class="stat"><b${draft ? ' style="color:var(--bad)"' : ''}>${draft}</b><span>menunggu verifikasi</span></div>` : ''}
    <div class="stat"><b>${psTP().filter(tbLihat).filter(x => x.status === 'Terverifikasi').length}</b><span>prestasi terverifikasi</span></div></div>
   <div class="chips" id="ksT2" style="margin-bottom:12px">${TAB.map(([k, t]) => `<button class="chip ${tab === k ? 'on' : ''}" data-k="${k}">${t}</button>`).join('')}</div>${has('Kesiswaan','Kurikulum','Kepala Sekolah','BK')&&!S.as?'<a class="btn" href="#bk-terusan">Laporan administratif BK</a>':''}<div id="ksB"></div></div>`;
  $('#ksT2').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { LS.set('ksTab', b.dataset.k); render(); } };
  ({ agenda: ksAgenda, catat: ksCatat, riwayat: ksRiwayat, siswa: ksSiswa, kelas: ksKelas, prestasi: ksPrestasi, atur: ksAtur, akunosis: ksAkunOsis, monitor: ksMonitor, mpls: ksMpls, bina: ksBina })[tab]($('#ksB'));
};

/* Rekap gabungan; catatan ketidakhadiran bukan persentase hadir jika daftar hadir lengkap tidak tersedia. */
function ksMonitor(el){
 const today=todayISO(),awal=today.slice(0,7)+'-01';
 el.innerHTML='<p class="small mut">Rekap berdasarkan catatan piket, tata tertib terverifikasi, prestasi dan mutasi. Tidak adanya catatan tidak membuktikan kehadiran.</p><div class="btns"><label class="f">Mulai<input type="date" id="ksmA" value="'+awal+'"></label><label class="f">Sampai<input type="date" id="ksmB" value="'+today+'"></label><button class="btn" id="ksmX">Unduh Excel</button><button class="btn" id="ksmP">Cetak F4</button></div><div id="ksmBody"></div><h3 style="margin-top:14px">Catatan kehadiran berulang</h3><label class="f">Ambang jumlah hari tercatat<input type="number" id="ksmAmb" min="1" max="100" value="3"></label><div id="ksmRepeat"></div><p class="small mut">Ambang hanya untuk pemeriksaan dan pembinaan, bukan sanksi otomatis.</p>';
 const H=['Kelas','Siswa aktif','Sakit','Izin','Alpa','Terlambat','Pelanggaran terverifikasi','Prestasi terverifikasi','Mutasi tercatat'];
 const data=()=>{const a=$('#ksmA').value,b=$('#ksmB').value,ok=x=>x.tanggal>=a&&x.tanggal<=b, P=live('presensi').filter(ok),T=tbTP().filter(tbOk).filter(ok),E=psTP().filter(tbOk).filter(ok),M=live('mutasi').filter(ok),K=[...new Set([...kelasAll(),...P.map(x=>x.kelas),...T.map(x=>x.kelas),...E.map(x=>x.kelas),...M.map(x=>x.kelas)].filter(Boolean))].sort(sortKelas);
 return K.map(k=>[k,siswaAktif().filter(s=>s.kelas===k).length,...['S','I','A','T'].map(st=>new Set(P.filter(x=>x.kelas===k&&x.status===st).map(x=>x.siswaId+'|'+x.tanggal)).size),T.filter(x=>x.kelas===k).length,E.filter(x=>x.kelas===k).length,M.filter(x=>x.kelas===k).length]);};
 const repeat=()=>{const a=$('#ksmA').value,b=$('#ksmB').value,n=Math.max(1,Number($('#ksmAmb').value)||3),map=new Map();live('presensi').filter(x=>x.tanggal>=a&&x.tanggal<=b&&['S','I','A','T'].includes(x.status)).forEach(x=>{if(!map.has(x.siswaId))map.set(x.siswaId,{id:x.siswaId,kelas:x.kelas,days:new Set(),alpa:new Set(),telat:new Set()});const o=map.get(x.siswaId);o.days.add(x.tanggal);if(x.status==='A')o.alpa.add(x.tanggal);if(x.status==='T')o.telat.add(x.tanggal);});return [...map.values()].filter(x=>x.days.size>=n).sort((a,b)=>b.days.size-a.days.size);};
 const RH=['Nama siswa','Kelas tercatat','Hari tercatat','Alpa','Terlambat'];
 const repeatRows=()=>repeat().map(x=>[sNama(x.id),x.kelas,x.days.size,x.alpa.size,x.telat.size]);
 const draw=()=>{
   const valid=$('#ksmA').value&&$('#ksmB').value&&$('#ksmA').value<=$('#ksmB').value;
   $('#ksmX').disabled=$('#ksmP').disabled=!valid;
   $('#ksmBody').innerHTML=valid?lwSpTabel(H,data()):'<p>Periksa tanggal awal dan akhir.</p>';
   const box=$('#ksmRepeat');
   box.innerHTML=valid?lwSpTabel(RH,repeatRows()):'';
   if(!valid||S.as||!has('Kesiswaan','Kurikulum','Admin Sistem')||!Array.isArray(S.d.ksBina)||BELUM.has(S.d.ksBina))return;
   const students=new Map(siswaAktif().map(s=>[s.id,s]));
   const open=live('ksBina').filter(x=>x.tp===tpAktif()&&x.status!=='Selesai');
   const table=box.querySelector('table');
   if(!table)return;
   table.rows[0].insertAdjacentHTML('beforeend','<th>Pembinaan aktif</th>');
   repeat().forEach((r,i)=>{
     const cell=table.rows[i+1].insertCell(),s=students.get(r.id);
     if(!s){cell.textContent='Tidak aktif';return;}
     const plans=open.filter(x=>x.siswaId===s.id);
     for(const x of plans){
       const b=document.createElement('button');b.className='btn sm';
       b.textContent=x.kategori+' · '+(x.target||'Tanpa target');
       b.onclick=()=>ksBinaForm(x);cell.append(b);
     }
     if(!plans.some(x=>x.kategori==='Kehadiran')){
       const b=document.createElement('button');b.className='btn sm';b.textContent='+ Pantau kehadiran';
       b.onclick=()=>{ksBinaForm(null,s.id,s);$('#ksbK').value='Kehadiran';};
       cell.append(b);
     }
   });
 };$('#ksmA').onchange=draw;$('#ksmB').onchange=draw;$('#ksmAmb').onchange=draw;draw();
 $('#ksmX').onclick=()=>{const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([[ 'Periode '+$('#ksmA').value+' – '+$('#ksmB').value],H,...data()]),'Kesiswaan');XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([RH,...repeatRows()]),'Kehadiran berulang');saveFile('Rekap Kesiswaan.xlsx',xlsxBlob(wb));};
 $('#ksmP').onclick=()=>{const R=data(),pages=[];for(let i=0;i<Math.max(1,R.length);i+=15)pages.push(halaman(kopImg()+'<p class="jd">REKAP MONITORING KESISWAAN</p><p class="jd">'+esc($('#ksmA').value+' – '+$('#ksmB').value)+'</p>'+lwSpTabel(H,R.slice(i,i+15))+'<p class="small">Jumlah catatan siswa-hari, bukan persentase kehadiran.</p>'+(i+15>=R.length?ttdDua('Mengetahui,<br>Kepala Sekolah,',cfg('kepsek'),cfg('nipKepsek'),esc(cfg('kota')||'Tangerang')+', '+tglHariIni()+'<br>Wakasek Kesiswaan,',(wakaKes()||{}).nama,(wakaKes()||{}).nip):''),true));const Q=repeatRows();for(let i=0;i<Q.length;i+=15)pages.push(halaman(kopImg()+'<p class="jd">PEMANTAUAN KEHADIRAN BERULANG (INTERNAL)</p><p>'+esc($('#ksmA').value+' – '+$('#ksmB').value)+'</p>'+lwSpTabel(RH,Q.slice(i,i+15)),true));pratinjau('Monitoring Kesiswaan',pages);};
}


/* MPLS dan tindak lanjut pembinaan: satu panel tiap fungsi, bukan pencatatan rahasia BK. */
const KSM_ST=['Direncanakan','Berjalan','Selesai'],KSB_ST=['Direncanakan','Dalam proses','Selesai'],KSB_KAT=['Kehadiran','Kedisiplinan','Belajar','Komunikasi orang tua','Pendampingan umum','Rujukan BK','Lainnya'];
const ksfInput=(id,label,v='',type='text')=>'<label class="f">'+label+'<input id="'+id+'" type="'+type+'" value="'+esc(v??'')+'"></label>';
const ksfSel=(id,label,opts,v='')=>'<label class="f">'+label+'<select id="'+id+'">'+optHtml(['',...opts],v)+'</select></label>';
const ksfArea=(id,label,v='')=>'<label class="f">'+label+'<textarea id="'+id+'" rows="3">'+esc(v)+'</textarea></label>';
const ksfVal=id=>$('#'+id).value.trim();
function ksCetakRekap(title,H,R){const pages=[];for(let i=0;i<Math.max(1,R.length);i+=14)pages.push(halaman(kopImg()+'<p class="jd">'+esc(title.toUpperCase())+'</p><p class="jd">TAHUN PELAJARAN '+esc(tpAktif())+'</p>'+lwSpTabel(H,R.slice(i,i+14))+(i+14>=R.length?ttdDua('Mengetahui,<br>Kepala Sekolah,',cfg('kepsek'),cfg('nipKepsek'),esc(cfg('kota')||'Tangerang')+', '+tglHariIni()+'<br>Wakasek Kesiswaan,',(wakaKes()||{}).nama,(wakaKes()||{}).nip):''),true));pratinjau(title,pages);}
function ksXlsRekap(title,H,R){const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([H,...R]),'Rekap');saveFile(title+'.xlsx',xlsxBlob(wb));}
function ksfForm(title,body,action,payload,t){
 dialog('<h2 data-wide>'+esc(title)+'</h2>'+body+'<div class="btns" style="margin-top:10px"><button class="btn pri" id="ksfSave">Simpan</button><button class="btn" id="ksfClose">Batal</button></div>',close=>{
 $('#ksfClose').onclick=close;$('#ksfSave').onclick=async()=>{const b=$('#ksfSave');b.disabled=true;try{const p=payload(),r=await api(action,{row:p});if(!r.ok)throw Error(r.error);close();toast('Tersimpan di server',true);await segarkanTabel(t);}catch(e){toast(e.message);b.disabled=false;}};
 });
}
const ksmAng=x=>{try{return JSON.parse(x.anggota||'[]')}catch(e){return []}};
function ksMpls(el){
 if(!Array.isArray(S.d.ksMpls)){el.innerHTML='<p class="note">Backend MPLS belum tersedia. Terapkan Code.gs terbaru.</p>';return;}
 const L=live('ksMpls').filter(x=>x.tp===tpAktif()),w=!S.as&&has('Admin Sistem','Kesiswaan','Kurikulum'),H=['Jenis','Nama kelompok / kegiatan','Tanggal','Jam','Lokasi','Penanggung jawab','Peserta','Status','Hasil evaluasi'],rows=L.map(x=>[x.jenis,x.judul,x.tanggal,x.jam,x.lokasi,x.pj,x.jenis==='Kelompok'?ksmAng(x).length:'—',x.status,x.hasil]);
 el.innerHTML='<p class="small mut">Kelompok siswa kelas VII, jadwal kegiatan, penanggung jawab dan evaluasi. Siswa hanya dapat masuk satu kelompok.</p><div class="btns">'+(w?'<button class="btn pri" id="ksmG">+ Kelompok</button><button class="btn" id="ksmK">+ Kegiatan</button>':'')+'<button class="btn" id="ksmEx">Excel</button><button class="btn" id="ksmPr">Cetak F4</button><button class="btn" id="ksmAn">Daftar anggota</button></div><div class="scroll" style="margin-top:10px"><table><thead><tr>'+H.map(h=>'<th>'+esc(h)+'</th>').join('')+'<th>Aksi</th></tr></thead><tbody>'+(rows.map((r,i)=>'<tr>'+r.map(v=>'<td>'+esc(v??'')+'</td>').join('')+'<td>'+(w?'<button class="btn sm" data-ksmpl="'+i+'">Buka</button>':'')+'</td></tr>').join('')||'<tr><td colspan="10">Belum ada kegiatan atau kelompok.</td></tr>')+'</tbody></table></div>';
 $('#ksmG')&&($('#ksmG').onclick=()=>ksMplsForm(null,'Kelompok'));$('#ksmK')&&($('#ksmK').onclick=()=>ksMplsForm(null,'Kegiatan'));$$('[data-ksmpl]').forEach(b=>b.onclick=()=>ksMplsForm(L[Number(b.dataset.ksmpl)]));
 $('#ksmEx').onclick=()=>ksXlsRekap('Administrasi MPLS',H,rows);$('#ksmPr').onclick=()=>ksCetakRekap('Administrasi MPLS',H,rows);$('#ksmAn').onclick=()=>{const H2=['Kelompok','Nama siswa','Kelas','Pembimbing'],R=L.filter(x=>x.jenis==='Kelompok').flatMap(x=>ksmAng(x).map(id=>[x.judul,sNama(id),(live('siswa').find(s=>s.id===id)||{}).kelas,x.pj]));ksCetakRekap('Daftar peserta MPLS',H2,R);};
}
function ksMplsForm(x,jenis){
 const o=x||{id:uid('mpl'),jenis,status:'Direncanakan',versi:''},L=live('ksMpls').filter(r=>r.tp===tpAktif()&&r.id!==o.id&&r.jenis==='Kelompok'),occ=new Set(L.flatMap(ksmAng)),sel=new Set(ksmAng(o)),SIS=siswaAktif().filter(s=>/^7(?:\D|$)|^VII(?:\D|$)/i.test(String(s.kelas||'').trim())&&!occ.has(s.id)).sort(urutNama);
 ksfForm('MPLS · '+o.jenis,ksfInput('ksfJ','Nama '+o.jenis.toLowerCase(),o.judul)+ksfInput('ksfP','Penanggung jawab / pembimbing',o.pj)+ksfInput('ksfL','Lokasi',o.lokasi)+(o.jenis==='Kegiatan'?ksfInput('ksfD','Tanggal',o.tanggal||todayISO(),'date')+ksfInput('ksfJam','Jam',o.jam):'<label class="f">Peserta kelompok</label><div class="pick" id="ksmPick">'+SIS.map(s=>'<label><input type="checkbox" value="'+esc(s.id)+'" '+(sel.has(s.id)?'checked':'')+'><span>'+esc(s.nama+' · '+s.kelas)+'</span></label>').join('')+'</div>')+ksfSel('ksfSt','Status',x?KSM_ST:[KSM_ST[0]],o.status)+ksfArea('ksfH','Evaluasi / hasil kegiatan',o.hasil),'ksMplsSimpan',()=>({...o,judul:ksfVal('ksfJ'),pj:ksfVal('ksfP'),lokasi:ksfVal('ksfL'),tanggal:$('#ksfD')?.value||'',jam:$('#ksfJam')?.value||'',anggota:$$('#ksmPick input:checked').map(b=>b.value),status:ksfVal('ksfSt'),hasil:ksfVal('ksfH')}),'ksMpls');
}
function ksBina(el){
 if(!Array.isArray(S.d.ksBina)){el.innerHTML='<p class="note">Backend pembinaan belum tersedia.</p>';return;}
 if(BELUM.has(S.d.ksBina)){el.innerHTML='<p>Memuat pembinaan siswa…</p>';return;}
 const manage=has('Admin Sistem','Kesiswaan','Kurikulum'),write=!S.as&&(manage||has('Wali Kelas'));
 const today=todayISO(),names=new Map(live('siswa').map(s=>[s.id,s.nama]));
 const items=live('ksBina').filter(x=>x.tp===tpAktif()).map(x=>({
   ...x,nama:names.get(x.siswaId)||'(siswa terhapus)',
   due:x.status==='Selesai'?'Selesai':!x.target?'Tanpa target':x.target<today?'Terlewat':x.target===today?'Hari ini':'Mendatang'
 }));
 const order=['Terlewat','Hari ini','Mendatang','Tanpa target','Selesai'];
 items.sort((a,b)=>order.indexOf(a.due)-order.indexOf(b.due)||String(a.target).localeCompare(String(b.target))||sortKelas(a.kelas,b.kelas));
 const fields=[['kelas','Kelas',uniq(items.map(x=>x.kelas)).sort(sortKelas)],['kategori','Kategori',KSB_KAT],
   ['pj','Penanggung jawab',uniq(items.map(x=>x.pj)).sort()],['status','Status',KSB_ST],['due','Tenggat',order]];
 const headers=['Kelas','Siswa','Kategori','Tanggal','Tindakan','Penanggung jawab','Target','Status','Hasil'];
 const cells=x=>[x.kelas,x.nama,x.kategori,x.tanggal,x.tindakan,x.pj,x.target,x.status,x.hasil];
 el.innerHTML=`<h3>Pembinaan siswa</h3><p class="note small">Catatan umum dapat dibaca lintas bidang. Jangan tulis isi konseling atau informasi keluarga pribadi. Status rujukan mengikuti pembinaan umum.</p>
 <div class="btns"><label class="f">Nama siswa<input id="ksbFind" autocomplete="off"></label>
 ${fields.map(([k,label,options])=>'<label class="f">'+label+'<select id="ksb-'+k+'">'+optHtml([['','Semua'],...options],'')+'</select></label>').join('')}
 <button class="btn" id="ksbReset">Atur ulang</button></div>
 <div id="ksbStats" aria-live="polite"></div>
 <div class="btns">${write?'<button class="btn pri" id="ksbNew">+ Rencana pembinaan</button>':''}
 <button class="btn" id="ksbX">Excel</button><button class="btn" id="ksbP">Cetak F4</button>
 <button class="btn" id="ksbSum">Ringkasan per kelas tanpa nama</button></div>
 <div class="scroll" id="ksbList" style="margin-top:10px;max-height:58vh"></div>`;
 function draw(){
   const q=normH($('#ksbFind').value);
   const rows=items.filter(x=>normH(x.nama).includes(q)&&fields.every(([k])=>!$('#ksb-'+k).value||$('#ksb-'+k).value===x[k]));
   const metrics=[['Rencana terbuka',x=>x.status!=='Selesai'],['Terlewat',x=>x.due==='Terlewat'],['Hari ini',x=>x.due==='Hari ini'],
     ['Rujukan BK terbuka',x=>x.kategori==='Rujukan BK'&&x.status!=='Selesai'],['Selesai',x=>x.status==='Selesai']];
   const counts=list=>metrics.map(([,f])=>list.filter(f).length);
   const totals=counts(rows);
   $('#ksbStats').innerHTML='<p>'+rows.length+' dari '+items.length+' catatan · '+new Set(rows.map(x=>x.siswaId)).size+' siswa</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin-bottom:12px">'+metrics.map(([label],i)=>'<div class="stat"><b>'+totals[i]+'</b><span>'+label+'</span></div>').join('')+'</div>';
   $('#ksbList').innerHTML=rows.length?'<table><thead><tr>'+['Aksi','Tenggat',...headers].map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map((x,i)=>'<tr><td>'+(write&&(manage||x.oleh===S.id)?'<button class="btn sm" data-ksb="'+i+'">Tindak</button>':'—')+'</td><td><b>'+x.due+'</b></td>'+cells(x).map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>':'<p>Tidak ada catatan yang cocok.</p>';
   $$('[data-ksb]').forEach(b=>b.onclick=()=>ksBinaForm(rows[b.dataset.ksb]));
   for(const id of ['ksbP','ksbX','ksbSum'])$('#'+id).disabled=!rows.length;
   $('#ksbX').onclick=()=>ksXlsRekap('Pembinaan siswa - internal',headers,rows.map(cells));
   $('#ksbP').onclick=()=>ksCetakRekap('Pembinaan siswa - internal',headers,rows.map(cells));
   $('#ksbSum').onclick=()=>{
     const grouped=uniq(rows.map(x=>x.kelas)).sort(sortKelas).map(k=>[k,...counts(rows.filter(x=>x.kelas===k))]);
     ksCetakRekap('Pembinaan sesuai filter · '+today,['Kelas',...metrics.map(m=>m[0])],[...grouped,['Total',...totals]]);
   };
 }
 if(write)$('#ksbNew').onclick=()=>ksBinaForm(null);
 $('#ksbFind').oninput=draw;
 fields.forEach(([k])=>$('#ksb-'+k).onchange=draw);
 $('#ksbReset').onclick=()=>{fields.forEach(([k])=>$('#ksb-'+k).value='');$('#ksbFind').value='';draw();};
 draw();
}
function ksBinaForm(x,sid='',student=null){
 const o=x||{id:uid('kbn'),siswaId:sid,tanggal:todayISO(),status:KSB_ST[0],versi:''},manage=has('Admin Sistem','Kesiswaan','Kurikulum'),SIS=student?[student]:siswaAktif().filter(s=>manage||kelasWali().includes(s.kelas)).sort((a,b)=>sortKelas(a.kelas,b.kelas)||urutNama(a,b));
 ksfForm('Rencana / tindak lanjut pembinaan',(student?'<p><b>'+esc(student.nama+' · '+student.kelas)+'</b></p>':x?'<p><b>'+esc(sNama(x.siswaId)+' · '+x.kelas)+'</b></p>':ksfSel('ksbS','Siswa',SIS.map(s=>[s.id,s.kelas+' · '+s.nama]),o.siswaId))+ksfSel('ksbK','Kategori',KSB_KAT,o.kategori)+ksfInput('ksbD','Tanggal catatan',o.tanggal,'date')+ksfArea('ksbT','Tindakan umum (tanpa isi konseling)',o.tindakan)+ksfInput('ksbPJ','Penanggung jawab',o.pj)+ksfInput('ksbTar','Target (opsional)',o.target,'date')+ksfSel('ksbSt','Status',x?KSB_ST:[KSB_ST[0]],o.status)+ksfArea('ksbH','Hasil tindak lanjut umum',o.hasil),'ksBinaSimpan',()=>({...o,siswaId:student?student.id:x?x.siswaId:ksfVal('ksbS'),kategori:ksfVal('ksbK'),tanggal:ksfVal('ksbD'),tindakan:ksfVal('ksbT'),pj:ksfVal('ksbPJ'),target:ksfVal('ksbTar'),status:ksfVal('ksbSt'),hasil:ksfVal('ksbH')}),'ksBina');
}

function pilihKelasSiswa(id, kls) { return `<label class="f">Kelas<select id="${id}K">${optHtml(kls, LS.get(id + 'K', kls[0]))}</select></label>`; }
function ksCatat(el) {
  if (!can('tatib')) { el.innerHTML = '<p class="mut">Akun ini hanya bisa melihat.</p>'; return; }
  const kls = tbSemua() || has('Guru','OSIS') ? kelasAll() : kelasWali(); if (!kls.length) { el.innerHTML = '<p class="mut">Belum ada kelas.</p>'; return; }
  let k = LS.get('kcK', kls[0]); if (!kls.includes(k)) k = kls[0]; const ss = kelasMap()[k] || [], J = TB().jenis, sudah = {}; tbTP().filter(x => x.tanggal === todayISO() && tbOk(x)).forEach(x => (sudah[x.siswaId] = sudah[x.siswaId] || []).push(x.jenis));
  el.innerHTML = `<p class="small mut">Pilih kelas, centang siswa (bisa banyak sekaligus, mis. razia atribut atau siswa terlambat), pilih jenis pelanggaran, lalu Simpan. Catatan dari selain Kesiswaan masuk sebagai <b>Draft</b> sampai diverifikasi Kesiswaan. Hanya catatan terverifikasi dihitung pada rekap; tindak lanjut ditentukan petugas, bukan sanksi otomatis.</p>
   <div class="row" style="gap:10px;margin:8px 0"><label class="f">Kelas<select id="kcK">${optHtml(kls, k)}</select></label><label class="f">Tanggal<input type="date" id="kcD" value="${todayISO()}"></label><label class="f">Jam (untuk terlambat)<input id="kcJ" placeholder="mis. 07.15" style="width:100px"></label>
    <label class="f">Jenis<select id="kcP">${J.map(([n, p], i) => `<option value="${i}">${esc(n)} (${p})</option>`).join('')}</select></label><label class="f">Keterangan<input id="kcX" style="min-width:200px"></label></div>
   <div class="btns" style="margin:6px 0"><button class="btn sm" id="kcA">Centang semua</button><button class="btn sm" id="kcN">Hapus centang</button><span style="flex:1"></span><button class="btn pri" id="kcS">Simpan untuk siswa dicentang</button></div>
   <div class="pick" style="max-height:52vh;display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:4px">${ss.map(s => `<label><input type="checkbox" data-s="${esc(s.id)}"> <span>${esc(s.nama)}${sudah[s.id] ? `<br><span class="small" style="color:var(--bad)">hari ini: ${esc(sudah[s.id].join(', '))}</span>` : ''}</span></label>`).join('')}</div>`;
  $('#kcK').onchange = e => { LS.set('kcK', e.target.value); render(); };
  $('#kcA').onclick = () => el.querySelectorAll('[data-s]').forEach(c => c.checked = true); $('#kcN').onclick = () => el.querySelectorAll('[data-s]').forEach(c => c.checked = false);
  $('#kcS').onclick = () => { const ids = [...el.querySelectorAll('[data-s]:checked')].map(c => c.dataset.s); if (!ids.length) { toast('Centang siswa dulu'); return; } const [n, p] = J[+$('#kcP').value], d = $('#kcD').value || todayISO(), verif = bisaVerif();
    upsertLocal('tatib', ids.map(id => ({ id: uid('tb'), tp: tpAktif(), tanggal: d, jam: $('#kcJ').value.trim(), siswaId: id, kelas: k, jenis: n, poin: String(p), ket: $('#kcX').value.trim(), pencatat: S.nama, status: verif ? 'Terverifikasi' : 'Draft', verifikator: verif ? S.nama : '', hapus: '' })), { undoLabel: `catat ${n} (${ids.length} siswa)` });
    render(); toast(`${ids.length} catatan disimpan${verif ? '' : ' (Draft)'}`, true); };
}
function ksRiwayat(el) {
  const per = LS.get('krP', '7'), kf = LS.get('krK', ''), L = tbTP().filter(tbLihat).filter(x => periodeOk(x.tanggal, per) && (!kf || x.kelas === kf)).sort((a, b) => String(b.tanggal).localeCompare(a.tanggal)), v = bisaVerif();
  el.innerHTML = `<div class="row" style="gap:10px;margin-bottom:8px"><label class="f">Periode<select id="krP">${optHtml(PER_OPS, per)}</select></label><label class="f">Kelas<select id="krK"><option value="">Semua</option>${optHtml(uniq(tbTP().filter(tbLihat).map(x => x.kelas)).sort(sortKelas), kf)}</select></label>
    ${v ? '<button class="btn sm" id="krV" style="align-self:end">Verifikasi semua Draft yang tampil</button>' : ''}<button class="btn sm" id="krX" style="align-self:end">Unduh Excel</button></div>
   <div class="scroll" style="max-height:60vh"><table><thead><tr><th>Tanggal</th><th>Siswa</th><th>Kelas</th><th>Pelanggaran</th><th class="c">Poin</th><th>Ket.</th><th>Pencatat</th><th>Status</th><th></th></tr></thead><tbody>
   ${L.map(x => `<tr${x.status === 'Ditolak' ? ' style="opacity:.55"' : ''}><td class="small">${tgl2(x.tanggal)}${x.jam ? ' · ' + esc(x.jam) : ''}</td><td><b>${esc(sNama(x.siswaId))}</b></td><td>${esc(x.kelas)}</td><td>${esc(x.jenis)}</td><td class="c">${esc(x.poin)}</td><td class="small">${esc(x.ket)}</td><td class="small">${esc(x.pencatat)}</td>
    <td><span class="tag ${x.status === 'Terverifikasi' ? 'ok' : x.status === 'Ditolak' ? 'no' : 'wait'}">${esc(x.status || 'Draft')}</span></td><td style="white-space:nowrap">${v && x.status !== 'Terverifikasi' && x.pencatat !== S.nama ? `<button class="btn sm" data-v="${x.id}">Verifikasi</button>` : ''}${v && (x.status || 'Draft') === 'Draft' && x.pencatat !== S.nama ? ` <button class="btn sm" data-t="${x.id}">Tolak</button>` : ''}${v || x.pencatat === S.nama ? ` <button class="btn sm" data-h="${x.id}">Hapus</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="9" class="mut">Tidak ada catatan.</td></tr>'}</tbody></table></div>`;
  $('#krP').onchange = e => { LS.set('krP', e.target.value); render(); }; $('#krK').onchange = e => { LS.set('krK', e.target.value); render(); };
  $('#krX').onclick = () => { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Tanggal', 'Jam', 'Nama', 'Kelas', 'Pelanggaran', 'Poin', 'Keterangan', 'Pencatat', 'Status'], ...L.map(x => [x.tanggal, x.jam, sNama(x.siswaId), x.kelas, x.jenis, +x.poin, x.ket, x.pencatat, x.status || 'Draft'])]), 'Pelanggaran'); saveFile(`Catatan Pelanggaran ${tpAktif().replace('/', '-')}.xlsx`, xlsxBlob(wb)); };
  const set = (id, o, lbl) => { const x = tbTP().find(y => y.id === id); upsertLocal('tatib', [Object.assign({}, x, o)], { undoLabel: lbl }); render(); };
  el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => set(b.dataset.v, { status: 'Terverifikasi', verifikator: S.nama }, 'verifikasi catatan'));
  el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => set(b.dataset.t, { status: 'Ditolak', verifikator: S.nama }, 'tolak catatan'));
  el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => set(b.dataset.h, { hapus: '1' }, 'hapus catatan'));
  $('#krV') && ($('#krV').onclick = () => { const d = L.filter(x => (x.status || 'Draft') === 'Draft' && x.pencatat !== S.nama); if (!d.length) { toast('Tidak ada Draft dari pencatat lain'); return; } upsertLocal('tatib', d.map(x => Object.assign({}, x, { status: 'Terverifikasi', verifikator: S.nama })), { undoLabel: `verifikasi ${d.length} catatan` }); render(); toast(`${d.length} catatan diverifikasi`, true); });
}
function rekapSiswa(list) { const m = {}; list.forEach(x => { const o = m[x.siswaId] = m[x.siswaId] || { id: x.siswaId, kelas: x.kelas, poin: 0, n: 0, telat: 0, jenis: {}, akhir: '' }; o.poin += nNum(x.poin); o.n++; if (/terlambat/i.test(x.jenis)) o.telat++; o.jenis[x.jenis] = (o.jenis[x.jenis] || 0) + 1; if (x.tanggal > o.akhir) o.akhir = x.tanggal; }); return Object.values(m).sort((a, b) => b.poin - a.poin); }
function ksSiswa(el) {
  const per = LS.get('ksP', 'all'), R = rekapSiswa(tbTP().filter(tbLihat).filter(x => x.status === 'Terverifikasi' && periodeOk(x.tanggal, per)));
  el.innerHTML = `<div class="row" style="gap:10px;margin-bottom:8px"><label class="f">Periode<select id="ksP">${optHtml(PER_OPS, per)}</select></label><span class="small mut" style="align-self:end">Hanya catatan Terverifikasi. Tindak lanjut mengikuti ambang poin di tab Jenis &amp; poin.</span></div>
   <div class="scroll" style="max-height:62vh"><table><thead><tr><th>Nama</th><th>Kelas</th><th class="c">Catatan</th><th class="c">Terlambat</th><th class="c">Poin</th><th>Tindak lanjut</th><th>Rincian</th><th>Terakhir</th></tr></thead><tbody>
   ${R.map(o => { const l = tbLevel(o.poin); return `<tr><td><b>${esc(sNama(o.id))}</b></td><td>${esc(o.kelas)}</td><td class="c">${o.n}</td><td class="c">${o.telat || ''}</td><td class="c"><b>${o.poin}</b></td><td>${l ? `<span class="tag ${l[0] >= 50 ? 'no' : 'wait'}">${esc(l[1])}</span>` : ''}</td><td class="small">${Object.entries(o.jenis).map(([j, n]) => `${esc(j)}${n > 1 ? ' ×' + n : ''}`).join(', ')}</td><td class="small">${tgl2(o.akhir)}</td></tr>`; }).join('') || '<tr><td colspan="8" class="mut">Belum ada catatan terverifikasi.</td></tr>'}</tbody></table></div>`;
  $('#ksP').onchange = e => { LS.set('ksP', e.target.value); render(); };
}
function ksKelas(el) {
  const per = LS.get('kkP', 'bln'), L = tbTP().filter(tbLihat).filter(x => x.status === 'Terverifikasi' && periodeOk(x.tanggal, per)), J = uniq(L.map(x => x.jenis)), kls = uniq(L.map(x => x.kelas)).sort(sortKelas);
  const wali = k => userName((rombelTP().find(r => r.nama === k) || {}).waliId);
  el.innerHTML = `<div class="row" style="gap:10px;margin-bottom:8px"><label class="f">Periode<select id="kkP">${optHtml(PER_OPS, per)}</select></label><button class="btn sm" id="kkC" style="align-self:end">Cetak rekap (F4)</button></div>
   <div class="scroll" style="max-height:62vh"><table><thead><tr><th>Kelas</th><th>Wali kelas</th><th class="c">Siswa tercatat</th>${J.map(j => `<th class="c" style="white-space:normal;font-size:.75rem;min-width:60px">${esc(j)}</th>`).join('')}<th class="c">Total</th></tr></thead><tbody>
   ${kls.map(k => { const a = L.filter(x => x.kelas === k); return `<tr><td><b>${esc(k)}</b></td><td class="small">${esc(wali(k))}</td><td class="c">${uniq(a.map(x => x.siswaId)).length}</td>${J.map(j => `<td class="c">${a.filter(x => x.jenis === j).length || ''}</td>`).join('')}<td class="c"><b>${a.length}</b></td></tr>`; }).join('') || '<tr><td class="mut" colspan="4">Belum ada catatan terverifikasi.</td></tr>'}</tbody></table></div>`;
  $('#kkP').onchange = e => { LS.set('kkP', e.target.value); render(); };
  $('#kkC').onclick = () => pratinjau('Rekap pelanggaran per kelas', [halaman(`${kopImg()}<p class="jd">REKAP PELANGGARAN TATA TERTIB SISWA PER KELAS</p><p class="jd">${esc((PER_OPS.find(p => p[0] === per) || [])[1] || '').toUpperCase()} · ${judulTP()}</p><div style="height:6px"></div>
    <table class="t kn"><thead><tr><th>KELAS</th><th>WALI KELAS</th><th>SISWA</th>${J.map(j => `<th style="font-weight:normal">${esc(j)}</th>`).join('')}<th>TOTAL</th></tr></thead><tbody>${kls.map(k => { const a = L.filter(x => x.kelas === k); return `<tr><td class="c"><b>${esc(k)}</b></td><td>${esc(wali(k))}</td><td class="c">${uniq(a.map(x => x.siswaId)).length}</td>${J.map(j => `<td class="c">${a.filter(x => x.jenis === j).length || ''}</td>`).join('')}<td class="c"><b>${a.length}</b></td></tr>`; }).join('')}</tbody></table>`
    + ttdDua('Mengetahui,<br>Kepala Sekolah,', cfg('kepsek'), cfg('nipKepsek'), `${esc(cfg('kota') || 'Tangerang')}, ${tglHariIni()}<br>Wakil Kepala Sekolah Bid. Kesiswaan,`, (wakaKes() || {}).nama, (wakaKes() || {}).nip), true)]);
}
function wakaKes() { const t = ttAktif().find(x => x.kategori === 'Wakil Kepala Sekolah' && /kesiswaan/i.test(x.jenis)); return t ? (S.d.users || []).find(u => u.id === t.guruId) : null; }
function ksPrestasi(el) {
  const w = can('prestasi'), v = bisaVerif(), L = psTP().filter(tbLihat).sort((a, b) => String(b.tanggal).localeCompare(a.tanggal)), kls = tbSemua() || has('OSIS') ? kelasAll() : kelasWali();
  el.innerHTML = `${w && kls.length ? `<div class="row" style="gap:10px;margin-bottom:10px;flex-wrap:wrap"><label class="f">Kelas<select id="psK">${optHtml(kls, LS.get('psK', kls[0]))}</select></label><label class="f">Siswa<select id="psS"></select></label><label class="f">Tanggal<input type="date" id="psD" value="${todayISO()}"></label>
    <label class="f">Nama lomba / kegiatan<input id="psL" style="min-width:220px"></label><label class="f">Bidang<input id="psB" placeholder="mis. Sains, Olahraga" style="width:140px"></label><label class="f">Tingkat<select id="psT">${optHtml(['Sekolah', 'Kecamatan', 'Kota', 'Provinsi', 'Nasional', 'Internasional'], 'Kota')}</select></label>
    <label class="f">Juara / capaian<input id="psJ" placeholder="mis. Juara 1" style="width:120px"></label><label class="f">Penyelenggara<input id="psP" style="width:180px"></label><button class="btn pri" id="psGo" style="align-self:end">Simpan</button></div>` : ''}
   <p class="small mut">Prestasi Terverifikasi tampil untuk Kepala Sekolah dan bisa diteruskan ke Humas &amp; rapor.</p>
   <div class="scroll" style="max-height:58vh"><table><thead><tr><th>Tanggal</th><th>Siswa</th><th>Kelas</th><th>Lomba / kegiatan</th><th>Tingkat</th><th>Capaian</th><th>Status</th><th></th></tr></thead><tbody>
   ${L.map(x => `<tr><td class="small">${tgl2(x.tanggal)}</td><td><b>${esc(sNama(x.siswaId))}</b></td><td>${esc(x.kelas)}</td><td>${esc(x.lomba)}<div class="small mut">${esc([x.bidang, x.penyelenggara].filter(Boolean).join(' · '))}</div></td><td>${esc(x.tingkat)}</td><td><b>${esc(x.juara)}</b></td><td><span class="tag ${x.status === 'Terverifikasi' ? 'ok' : 'wait'}">${esc(x.status || 'Draft')}</span></td>
    <td style="white-space:nowrap">${v && x.status !== 'Terverifikasi' && x.pencatat !== S.nama ? `<button class="btn sm" data-v="${x.id}">Verifikasi</button>` : ''}${v || x.pencatat === S.nama ? ` <button class="btn sm" data-h="${x.id}">Hapus</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="8" class="mut">Belum ada prestasi.</td></tr>'}</tbody></table></div>
   <div class="btns" style="margin-top:8px"><button class="btn sm" id="psX">Unduh Excel</button></div>`;
  $('#psX').onclick = () => { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Tanggal', 'Nama', 'Kelas', 'Lomba/kegiatan', 'Bidang', 'Tingkat', 'Capaian', 'Penyelenggara', 'Status'], ...L.map(x => [x.tanggal, sNama(x.siswaId), x.kelas, x.lomba, x.bidang, x.tingkat, x.juara, x.penyelenggara, x.status || 'Draft'])]), 'Prestasi'); saveFile(`Prestasi Siswa ${tpAktif().replace('/', '-')}.xlsx`, xlsxBlob(wb)); };
  const set = (id, o, lbl) => { const x = psTP().find(y => y.id === id); upsertLocal('prestasi', [Object.assign({}, x, o)], { undoLabel: lbl }); render(); };
  el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => set(b.dataset.v, { status: 'Terverifikasi', verifikator: S.nama }, 'verifikasi prestasi'));
  el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => set(b.dataset.h, { hapus: '1' }, 'hapus prestasi'));
  if (!$('#psK')) return;
  const isiS = () => { $('#psS').innerHTML = optHtml((kelasMap()[$('#psK').value] || []).map(s => [s.id, s.nama]), ''); }; isiS();
  $('#psK').onchange = e => { LS.set('psK', e.target.value); isiS(); };
  $('#psGo').onclick = () => { const l = $('#psL').value.trim(); if (!$('#psS').value || !l) { toast('Isi siswa dan nama lomba'); return; }
    upsertLocal('prestasi', [{ id: uid('ps'), tp: tpAktif(), tanggal: $('#psD').value || todayISO(), siswaId: $('#psS').value, kelas: $('#psK').value, lomba: l, bidang: $('#psB').value.trim(), tingkat: $('#psT').value, juara: $('#psJ').value.trim(), penyelenggara: $('#psP').value.trim(), ket: '', pencatat: S.nama, status: v ? 'Terverifikasi' : 'Draft', verifikator: v ? S.nama : '', hapus: '' }], { undoLabel: 'catat prestasi' }); render(); toast('Prestasi disimpan', true); };
}
function ksAtur(el) {
  const T = TB(), w = isAdmin() || has('Kesiswaan', 'Kepala Sekolah');
  el.innerHTML = `<p class="small mut">Satu baris: <b>nama pelanggaran ; poin</b>. Ambang tindak lanjut: <b>poin ; tindakan</b>. ${w ? 'Klik Simpan setelah mengubah.' : 'Hanya Kesiswaan/Kepala Sekolah yang bisa mengubah.'}</p>
   <div class="grid2" style="gap:12px"><label class="f">Jenis pelanggaran &amp; poin<textarea id="taJ" rows="16" ${w ? '' : 'disabled'}>${esc(T.jenis.map(([n, p]) => n + ' ; ' + p).join('\n'))}</textarea></label>
    <label class="f">Ambang tindak lanjut<textarea id="taA" rows="6" ${w ? '' : 'disabled'}>${esc(T.ambang.map(([p, n]) => p + ' ; ' + n).join('\n'))}</textarea></label></div>
   ${w ? '<div class="btns" style="margin-top:8px"><button class="btn pri" id="taS">Simpan</button><button class="btn" id="taR">Kembalikan bawaan</button></div>' : ''}`;
  if (!w) return;
  const sv = o => { upsertLocal('config', [{ id: 'tatib', value: JSON.stringify(o) }], { undoLabel: 'ubah jenis & poin tata tertib' }); render(); toast('Tersimpan', true); };
  $('#taS').onclick = () => { const pr = (t, f) => t.split('\n').map(l => l.split(';').map(x => x.trim())).filter(a => a[0] && a[1] !== undefined).map(f);
    sv({ jenis: pr($('#taJ').value, a => [a[0], nNum(a[1])]), ambang: pr($('#taA').value, a => [nNum(a[0]), a[1]]).filter(a => a[0] > 0) }); };
  $('#taR').onclick = () => sv({});
}

/* ===== BK: LAYANAN & CATATAN KONSELING (RAHASIA) ===== */
const BK_LAYANAN = ['Konseling individual', 'Konseling kelompok', 'Bimbingan kelompok', 'Bimbingan klasikal', 'Konsultasi orang tua', 'Pemanggilan orang tua', 'Kunjungan rumah (home visit)', 'Konferensi kasus', 'Alih tangan kasus (referal)', 'Mediasi'];
const bkTP = () => live('bk').filter(x => x.tp === tpAktif());
VIEWS.bk = el => {
  if (perluGS(el, 'bk')) return;
  const isi = !S.as && S.peran.includes('BK'), w = isi, L = bkTP().sort((a, b) => String(b.tanggal).localeCompare(a.tanggal));
  if(!isi){
    const a=(S.d.bkRingkas||[]).find(x=>x.tp===tpAktif());
    el.innerHTML='<div class="sheet"><span class="pill">Layanan BK · ringkasan</span><h2>Statistik layanan</h2><p class="note">Catatan individual hanya dapat dibuka konselor pemilik. Pratinjau tidak membuka data kasus.</p>'+(a?'<div class="cards"><div class="card"><b>'+esc(a.total)+'</b><small>Total layanan</small></div><div class="card"><b>'+esc(a.selesai)+'</b><small>Selesai</small></div><div class="card"><b>'+esc(a.kasus||0)+'</b><small>Berkas kasus</small></div><div class="card"><b>'+esc(a.kasusSelesai||0)+'</b><small>Kasus selesai</small></div></div>':'<p class="mut">Ringkasan belum tersedia.</p>')+'</div>';return;
  }
  const cari = LS.get('bkQ', ''), F = L.filter(x => !cari || normH(sNama(x.siswaId) + ' ' + x.kelas).includes(normH(cari)));
  if (!isi && !isAdmin()) { el.innerHTML = '<div class="sheet"><p class="mut">Catatan BK hanya untuk konselor pemilik.</p></div>'; return; }
  el.innerHTML = `<div class="sheet"><span class="pill">Layanan BK · rahasia · TP ${esc(tpAktif())}</span>
   ${isi ? '' : '<p class="note small">Admin Sistem hanya melihat data pokok (tanggal, siswa, layanan, status) untuk membantu mencari dan merapikan. Isi catatan tidak dikirim ke akun ini.</p>'}
   <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin:10px 0"><div class="stat"><b>${L.length}</b><span>layanan tahun ini</span></div><div class="stat"><b>${uniq(L.map(x => x.siswaId)).length}</b><span>siswa dilayani</span></div><div class="stat"><b>${L.filter(x => x.status !== 'Selesai').length}</b><span>belum selesai</span></div></div>
   <div class="row" style="gap:10px;margin-bottom:8px"><label class="f">Cari siswa / kelas<input id="bkQ" value="${esc(cari)}"></label>${w ? '<button class="btn pri" id="bkN" style="align-self:end">+ Catatan layanan</button><button class="btn" id="bkU" style="align-self:end">Surat panggilan orang tua</button><button class="btn pri" id="bkDash" style="align-self:end">Dashboard &amp; riwayat siswa</button><button class="btn pri" id="bkBerkas">Berkas kasus & program BK</button><a class="btn" href="#bk-terusan">Laporan administratif BK</a>' : ''}<button class="btn" id="bkR" style="align-self:end">Rekap layanan (tanpa isi)</button></div>
   <div class="scroll" style="max-height:60vh"><table><thead><tr><th>Tanggal</th><th>Siswa</th><th>Kelas</th><th>Layanan</th>${isi ? '<th>Permasalahan</th><th>Tindak lanjut</th>' : ''}<th>Status</th><th>Konselor</th><th></th></tr></thead><tbody>
   ${F.map(x => `<tr><td class="small">${tgl2(x.tanggal)}</td><td><b>${esc(sNama(x.siswaId))}</b></td><td>${esc(x.kelas)}</td><td>${esc(x.layanan)}</td>${isi ? `<td class="small" style="max-width:260px;white-space:pre-line">${esc(x.masalah)}</td><td class="small" style="max-width:220px;white-space:pre-line">${esc(x.tindak)}</td>` : ''}<td><span class="tag ${x.status === 'Selesai' ? 'ok' : x.status === 'Dirujuk' ? 'no' : 'wait'}">${esc(x.status || 'Proses')}</span></td><td class="small">${esc(userName(x.konselor) || x.konselor)}</td><td>${w ? `<button class="btn sm" data-e="${x.id}">Ubah</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="9" class="mut">Belum ada catatan.</td></tr>'}</tbody></table></div></div>`;
  $('#bkQ').onchange = e => { LS.set('bkQ', e.target.value.trim()); render(); };
  $('#bkR').onclick = bkRekap;
  if (!w) return;
  $("#bkDash").onclick = bkDashboard;
  $('#bkN').onclick = () => bkForm(null); $('#bkU').onclick = bkSurat; $('#bkBerkas').onclick=()=>bkBerkasBuka();
  el.querySelectorAll('[data-e]').forEach(b => b.onclick = () => bkForm(bkTP().find(x => x.id === b.dataset.e)));
};
function bkForm(x) {
  if(S.as || !S.peran.includes('BK'))return;
  const kls = kelasAll(), k0 = x ? x.kelas : LS.get('bkK', kls[0]), o = x || { tanggal: todayISO(), layanan: BK_LAYANAN[0], status: 'Proses' };
  dialog(`<h2 data-wide>${x ? 'Ubah' : 'Tambah'} catatan layanan BK</h2><p class="small mut">Rahasia: hanya konselor pemilik yang bisa membaca isinya.</p>
   <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px"><label class="f">Kelas<select id="bfK">${optHtml(kls, k0)}</select></label><label class="f">Siswa<select id="bfS"></select></label><label class="f">Tanggal<input type="date" id="bfD" value="${esc(o.tanggal)}"></label>
    <label class="f">Layanan<select id="bfL">${optHtml(uniq([...BK_LAYANAN, o.layanan]), o.layanan)}</select></label><label class="f">Status<select id="bfT">${optHtml(['Proses', 'Selesai', 'Dirujuk'], o.status || 'Proses')}</select></label></div>
   <p class="small" id="bfI" style="margin:8px 0"></p>
   <label class="f">Permasalahan<textarea id="bfM" rows="4">${esc(o.masalah || '')}</textarea></label><label class="f">Tindak lanjut / hasil<textarea id="bfN" rows="3">${esc(o.tindak || '')}</textarea></label>
   <div class="btns" style="justify-content:space-between;margin-top:10px">${x ? '<button class="btn" id="bfH">Hapus</button>' : '<span></span>'}<span><button class="btn" id="bfX">Batal</button> <button class="btn pri" id="bfOk">Simpan</button></span></div>`, close => {
    const isiS = () => { $('#bfS').innerHTML = optHtml((kelasMap()[$('#bfK').value] || []).map(s => [s.id, s.nama]), o.siswaId || ''); info(); };
    const info = () => { const sid = $('#bfS').value, a = tbTP().filter(y => y.siswaId === sid && y.status === 'Terverifikasi'), p = a.reduce((s, y) => s + nNum(y.poin), 0); $('#bfI').innerHTML = sid ? `Poin tata tertib siswa ini: <b>${p}</b> (${a.length} catatan)${tbLevel(p) ? ' · ' + esc(tbLevel(p)[1]) : ''}` : ''; };
    isiS(); $('#bfK').onchange = () => { LS.set('bkK', $('#bfK').value); o.siswaId = ''; isiS(); }; $('#bfS').onchange = info; $('#bfX').onclick = close;
    $('#bfH') && ($('#bfH').onclick = () => { close(); upsertLocal('bk', [Object.assign({}, x, { hapus: '1' })], { undoLabel: 'hapus catatan BK' }); render(); });
    $('#bfOk').onclick = () => { if (!$('#bfS').value) { toast('Pilih siswa'); return; } close();
      upsertLocal('bk', [Object.assign({ id: uid('bk'), tp: tpAktif(), konselor: S.id }, x || {}, { tanggal: $('#bfD').value || todayISO(), siswaId: $('#bfS').value, kelas: $('#bfK').value, layanan: $('#bfL').value, status: $('#bfT').value, masalah: $('#bfM').value.trim(), tindak: $('#bfN').value.trim(), hapus: '' })], { undoLabel: 'simpan catatan BK' }); render(); toast('Tersimpan', true); };
  });
}
function bkSurat() {
  const kls = kelasAll();
  dialog(`<h2 data-wide>Surat panggilan orang tua/wali</h2><div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">
    <label class="f">Kelas<select id="suK">${optHtml(kls, LS.get('bkK', kls[0]))}</select></label><label class="f">Siswa<select id="suS"></select></label><label class="f">Nomor surat<input id="suN" placeholder="mis. 400.3/…/SMPN5/2026"></label>
    <label class="f">Hari, tanggal pertemuan<input type="date" id="suD"></label><label class="f">Pukul<input id="suJ" value="09.00 WIB – selesai"></label><label class="f">Tempat<input id="suT" value="Ruang BK"></label><label class="f">Menemui<input id="suM" value="Guru BK"></label></div>
   <label class="f">Keperluan<input id="suP" value="Membicarakan perkembangan putra/putri Bapak/Ibu di sekolah"></label>
   <div class="btns" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="suX">Batal</button><button class="btn pri" id="suOk">Lihat &amp; cetak</button></div>`, close => {
    const isiS = () => { $('#suS').innerHTML = optHtml((kelasMap()[$('#suK').value] || []).map(s => [s.id, s.nama]), ''); }; isiS(); $('#suK').onchange = isiS; $('#suX').onclick = close;
    $('#suOk').onclick = () => { const s = live('siswa').find(y => y.id === $('#suS').value); if (!s) { toast('Pilih siswa'); return; } const r = rpRow(s) || {}, ortu = r.ayah || r.ibu || r.wali || s.ortu || '……………………………', v = id => $('#' + id).value.trim();
      const rows = [['Hari, tanggal', v('suD') ? tglID(v('suD')) : '……………………………'], ['Pukul', v('suJ')], ['Tempat', v('suT')], ['Menemui', v('suM')], ['Keperluan', v('suP')]];
      close(); pratinjau('Surat panggilan orang tua', [halaman(`${kopImg()}<table class="lmp" style="font-size:12pt"><tr><td>Nomor</td><td>:</td><td>${esc(v('suN') || '……………………')}</td></tr><tr><td>Lampiran</td><td>:</td><td>-</td></tr><tr><td>Perihal</td><td>:</td><td><b>Panggilan Orang Tua/Wali</b></td></tr></table>
       <p style="margin-top:14px;font-size:12pt">Kepada Yth.<br>Bapak/Ibu ${esc(ortu)}<br>Orang tua/wali dari ${esc(s.nama)} (kelas ${esc(s.kelas)})<br>di tempat</p>
       <p style="margin-top:12px;font-size:12pt;text-align:justify">Dengan hormat,<br>Bersama surat ini kami mengharapkan kehadiran Bapak/Ibu di sekolah pada:</p>
       <table class="lmp" style="font-size:12pt;margin-left:10mm">${rows.map(([a, b]) => `<tr><td style="width:40mm">${a}</td><td>:</td><td>${esc(b)}</td></tr>`).join('')}</table>
       <p style="margin-top:10px;font-size:12pt;text-align:justify">Mengingat pentingnya hal tersebut, kami mohon Bapak/Ibu dapat hadir tepat waktu. Atas perhatian dan kerja samanya kami ucapkan terima kasih.</p>`
       + ttdDua('Mengetahui,<br>Kepala Sekolah,', cfg('kepsek'), cfg('nipKepsek'), `${esc(cfg('kota') || 'Tangerang')}, ${tglHariIni()}<br>Guru BK,`, S.nama, ((S.d.users || []).find(u => u.id === S.id) || {}).nip))]); };
  });
}
function bkRekap() {
  const L = bkTP(), kls = uniq(L.map(x => x.kelas)).sort(sortKelas), J = uniq(L.map(x => x.layanan));
  pratinjau('Rekap layanan BK', [halaman(`${kopImg()}<p class="jd">REKAP LAYANAN BIMBINGAN DAN KONSELING</p><p class="jd">${judulTP()}</p><p style="font-size:10pt;text-align:center">(jumlah layanan; isi catatan konseling tidak dicantumkan)</p><div style="height:6px"></div>
   <table class="t kn"><thead><tr><th>KELAS</th>${J.map(j => `<th style="font-weight:normal">${esc(j)}</th>`).join('')}<th>SISWA</th><th>TOTAL</th></tr></thead><tbody>${kls.map(k => { const a = L.filter(x => x.kelas === k); return `<tr><td class="c"><b>${esc(k)}</b></td>${J.map(j => `<td class="c">${a.filter(x => x.layanan === j).length || ''}</td>`).join('')}<td class="c">${uniq(a.map(x => x.siswaId)).length}</td><td class="c"><b>${a.length}</b></td></tr>`; }).join('') || '<tr><td class="c">Belum ada layanan</td></tr>'}</tbody></table>`
   + ttdDua('Mengetahui,<br>Kepala Sekolah,', cfg('kepsek'), cfg('nipKepsek'), `${esc(cfg('kota') || 'Tangerang')}, ${tglHariIni()}<br>Guru BK,`, has('BK') ? S.nama : '', ''), true)]);
}


/* Berkas BK dibaca sesuai sesi langsung dari API, tanpa menyimpan data baru ke localStorage. */
const BKC_STATUS=['Terbuka','Dalam penanganan','Pemantauan','Selesai'],BKC_PERAN=['Siswa terkait','Pelapor','Saksi','Siswa terdampak','Siswa diduga terlibat'],BKC_TAHAP=['Klarifikasi','Konseling','Mediasi','Pertemuan orang tua','Home visit','Konferensi kasus','Rujukan','Pemantauan','Penyelesaian'];
const BKD_JENIS=['Laporan tindak lanjut','Surat peringatan (SP)','SP 1','SP 2','SP 3','Keputusan Kepala Sekolah','Pernyataan orang tua – permohonan mutasi','Pernyataan orang tua – pengunduran diri sukarela','Berita acara penyelesaian'],BKD_TUJUAN=['TU','Kesiswaan','Kurikulum','Kepala Sekolah'];
const bkcOwn=()=>!S.as&&has('BK');
const bkcJson=(v,def=[])=>{try{return JSON.parse(v||'')||def;}catch(e){return def;}};
const bkcSiswa=c=>bkcJson(c.siswa);
const bkcInput=(id,l,v='',t='text')=>ksfInput(id,l,v,t);
const bkcSelect=(id,l,L,v='')=>ksfSel(id,l,L,v);
const bkcArea=(id,l,v='')=>ksfArea(id,l,v);
const bkcVal=id=>$('#'+id).value.trim();
const bkcPeriod=()=>tpAktif();
async function bkcFetch(action,p={}){
 if(S.as)throw Error('Keluar dari pratinjau dahulu');const sid=S.id,r=await api(action,p);if(S.id!==sid||S.as)throw Error('Sesi berubah');if(!r.ok)throw Error(r.error||'Server belum mendukung modul BK baru');return r;
}
function bkcForm(title,body,save,back){
 const sid=S.id;
 dialog('<h2 data-wide>'+esc(title)+'</h2>'+body+'<div class="btns" style="margin-top:12px"><button class="btn pri" id="bkcSave">Simpan</button><button class="btn" id="bkcBack">Kembali</button></div>',close=>{
  $('#bkcBack').onclick=()=>{close();back&&back();};
  $('#bkcSave').onclick=async()=>{const b=$('#bkcSave');b.disabled=true;try{if(S.id!==sid||S.as)throw Error('Sesi berubah');await save();close();toast('Tersimpan di server',true);back&&back();}catch(e){toast(e.message);b.disabled=false;}};
 });
}
function bkcPrint(title,head,rows,note=''){
 const pages=[];for(let i=0;i<Math.max(1,rows.length);i+=12)pages.push(halaman(kopImg()+'<p class="jd">'+esc(title.toUpperCase())+'</p><p class="small">DOKUMEN INTERNAL – AKSES TERBATAS</p>'+lwSpTabel(head,rows.slice(i,i+12))+'<p class="small">'+esc(note)+'</p>',true));pratinjau(title,pages);
}
async function bkBerkasBuka(tab='kasus'){
 if(!bkcOwn())return;
 let d;try{d=await bkcFetch('bkBerkasData');}catch(e){toast(e.message);return;}
 const K=d.kasus||[],P=d.program||[],tahun=[...new Set([bkcPeriod(),...K.map(x=>x.tp),...P.map(x=>x.tp)])].sort().reverse(),title=tab==='program'?'Program & jadwal BK':'Berkas kasus BK (rahasia)';
 dialog('<h2 data-wide>'+title+'</h2><p class="note small">Hanya berkas milik konselor aktif. Jangan unggah foto/video yang tidak perlu, atau salin isi konseling ke laporan administratif.</p><div class="btns"><button class="btn '+(tab==='kasus'?'pri':'')+'" id="bkcCases">Berkas kasus</button><button class="btn '+(tab==='program'?'pri':'')+'" id="bkcPrograms">Program & jadwal</button><button class="btn" id="bkcNew">+ '+(tab==='program'?'Program / kegiatan':'Berkas kasus')+'</button><button class="btn" id="bkcRecap">Cetak rekap</button><label class="f">Tahun pelajaran<select id="bkcTP">'+optHtml(tahun,bkcPeriod())+'</select></label><label class="f">Cari<input id="bkcQ" type="search"></label></div><div id="bkcList" class="scroll" style="max-height:60vh;margin-top:10px"></div>',close=>{
  const L=()=>{const q=normH($('#bkcQ').value),tp=$('#bkcTP').value;return (tab==='program'?P:K).filter(c=>c.tp===tp&&(!q||normH(c.judul+' '+(c.kategori||c.jenis||'')+' '+(tab==='kasus'?bkcSiswa(c).map(s=>s.nama+' '+s.kelas).join(' '):c.sasaran)).includes(q))).sort((a,b)=>b.tanggal.localeCompare(a.tanggal));};
  const H=tab==='program'?['Tanggal','Jenis','Program','Sasaran','Status']:['Tanggal','Kategori','Judul kasus','Siswa terkait','Status','Tahap tercatat'];
  const cells=c=>tab==='program'?[c.tanggal,c.jenis,c.judul,c.sasaran,c.status]:[c.tanggal,c.kategori,c.judul,bkcSiswa(c).map(s=>s.nama+' ('+s.kelas+' – '+s.peran+')').join('\n'),c.status,d.tahap.filter(t=>t.kasusId===c.id).length];
  const draw=()=>{const rows=L();$('#bkcList').innerHTML='<p>'+rows.length+' catatan · '+rows.filter(c=>c.status==='Selesai').length+' selesai</p><table><thead><tr>'+H.map(h=>'<th>'+esc(h)+'</th>').join('')+'<th>Aksi</th></tr></thead><tbody>'+(rows.map((c,i)=>'<tr>'+cells(c).map(x=>'<td style="white-space:pre-wrap">'+esc(x)+'</td>').join('')+'<td><button class="btn sm" data-bkc="'+i+'">Buka</button></td></tr>').join('')||'<tr><td colspan="7">Belum ada catatan.</td></tr>')+'</tbody></table>';$('#bkcList').querySelectorAll('[data-bkc]').forEach(b=>b.onclick=()=>{const c=rows[Number(b.dataset.bkc)];close();tab==='program'?bkcProgramForm(c):bkcDetail(c.id);});};
  $('#bkcTP').onchange=draw;$('#bkcQ').oninput=draw;draw();
  $('#bkcCases').onclick=()=>{close();bkBerkasBuka('kasus');};$('#bkcPrograms').onclick=()=>{close();bkBerkasBuka('program');};$('#bkcNew').onclick=()=>{close();tab==='program'?bkcProgramForm(null):bkcKasusForm(null);};
  $('#bkcRecap').onclick=()=>{const rows=L();close();if(tab==='program')bkcPrint('Rekap program BK',H,rows.map(cells),'Rekap program konselor');else{const by=new Map();rows.forEach(c=>{const k=c.kategori||'Lainnya',o=by.get(k)||[0,0];o[0]++;o[1]+=c.status==='Selesai'?1:0;by.set(k,o);});bkcPrint('Rekap kasus BK (agregat)',['Kategori','Jumlah kasus','Selesai','Belum selesai'],[...by].map(([k,v])=>[k,v[0],v[1],v[0]-v[1]]),'Tidak memuat nama, kronologi, atau isi konseling.');}};
 });
}
function bkcKasusForm(c){
 if(!bkcOwn())return;
 const o=c||{id:uid('bkc'),tanggal:todayISO(),status:BKC_STATUS[0],versi:''},L=live('siswa').filter(s=>s.hapus!=='1'),prior=bkcSiswa(o),M=new Map(prior.map(s=>[s.id,s]));
 const options=L.slice().sort((a,b)=>sortKelas(a.kelas,b.kelas)||urutNama(a,b));
 const body='<p class="small mut">Catat fakta yang diketahui, bedakan dugaan dan temuan terverifikasi. Tambahkan semua siswa terkait dengan peran yang sesuai; jangan otomatis menetapkan kesalahan.</p>'+bkcInput('bcD','Tanggal kejadian / laporan',o.tanggal,'date')+bkcInput('bcK','Kategori (sesuai klasifikasi sekolah)',o.kategori)+bkcInput('bcJ','Judul kasus',o.judul)+bkcSelect('bcSt','Status',c?BKC_STATUS:[BKC_STATUS[0]],o.status)+bkcArea('bcKr','Kronologi / fakta dan klarifikasi',o.kronologi)+bkcArea('bcH','Hasil penyelesaian / pemantauan',o.hasil)+'<h3>Siswa terkait</h3><div class="row"><input id="bcCari" placeholder="Cari nama / kelas"><select id="bcP"></select><select id="bcPer">'+optHtml(BKC_PERAN,BKC_PERAN[0])+'</select><button class="btn" id="bcAdd">Tambah siswa</button></div><div id="bcList"></div>';
 bkcForm(c?'Ubah berkas kasus':'Berkas kasus baru',body,()=>bkcFetch('bkKasusSimpan',{row:{...o,tanggal:bkcVal('bcD'),kategori:bkcVal('bcK'),judul:bkcVal('bcJ'),status:bkcVal('bcSt'),kronologi:bkcVal('bcKr'),hasil:bkcVal('bcH'),siswa:[...M.values()].map(s=>({id:s.id,peran:s.peran}))}}),()=>c?bkcDetail(c.id):bkBerkasBuka());
 const refresh=()=>{$('#bcList').innerHTML='<table><thead><tr><th>Siswa</th><th>Kelas</th><th>Peran</th><th></th></tr></thead><tbody>'+[...M.values()].map((s,i)=>'<tr><td>'+esc(s.nama)+'</td><td>'+esc(s.kelas)+'</td><td><select data-bcp="'+i+'">'+optHtml(BKC_PERAN,s.peran)+'</select></td><td><button class="btn sm" data-bcr="'+i+'">Lepas</button></td></tr>').join('')+'</tbody></table>';const A=[...M.keys()];$$('[data-bcr]').forEach(b=>b.onclick=()=>{M.delete(A[Number(b.dataset.bcr)]);refresh();});$$('[data-bcp]').forEach(b=>b.onchange=()=>{M.get(A[Number(b.dataset.bcp)]).peran=b.value;});};
 const filter=()=>{const q=normH($('#bcCari').value);$('#bcP').innerHTML=optHtml(options.filter(s=>!q||normH(s.nama+' '+s.kelas).includes(q)).slice(0,200).map(s=>[s.id,s.nama+' · '+s.kelas]),'');};$('#bcCari').oninput=filter;filter();refresh();
 $('#bcAdd').onclick=()=>{const s=options.find(s=>s.id===$('#bcP').value);if(!s){toast('Pilih siswa');return;}if(M.has(s.id)){toast('Siswa sudah tercantum');return;}M.set(s.id,{id:s.id,nama:s.nama,kelas:s.kelas,peran:$('#bcPer').value});refresh();};
}
async function bkcDetail(id){
 if(!bkcOwn())return;let d;try{d=await bkcFetch('bkBerkasData');}catch(e){toast(e.message);return;}const c=d.kasus.find(x=>x.id===id);if(!c){toast('Berkas tidak tersedia');return;}
 const A=bkcSiswa(c),T=d.tahap.filter(x=>x.kasusId===id).sort((a,b)=>a.tanggal.localeCompare(b.tanggal)),B=d.bukti.filter(x=>x.kasusId===id);
 dialog('<h2 data-wide>'+esc(c.judul)+'</h2><p class="note small">RAHASIA · '+esc(c.tp+' · '+c.tanggal+' · '+c.kategori+' · '+c.status)+'</p><h3>Siswa terkait</h3>'+lwSpTabel(['Nama','Kelas','Peran'],A.map(s=>[s.nama,s.kelas,s.peran]))+'<h3>Kronologi</h3><p style="white-space:pre-wrap">'+esc(c.kronologi)+'</p><h3>Hasil penyelesaian</h3><p style="white-space:pre-wrap">'+esc(c.hasil||'Belum dicatat')+'</p><div class="btns"><button class="btn" id="bcEdit">Ubah berkas / status</button><button class="btn pri" id="bcTahap">+ Tahap penanganan</button><button class="btn" id="bcBukti">+ Dokumentasi</button><button class="btn" id="bcDok">Buat dokumen administratif</button><button class="btn" id="bcPrint">Cetak berkas rahasia</button><button class="btn" id="bcBack">Kembali</button></div><h3 style="margin-top:12px">Riwayat penanganan</h3>'+lwSpTabel(['Tanggal','Jenis','Uraian','Hasil','Target'],T.map(t=>[t.tanggal,t.jenis,t.uraian,t.hasil,t.target]))+'<h3 style="margin-top:12px">Dokumentasi</h3>'+(B.map((b,i)=>'<div class="row"><span>'+esc(b.tanggal+' · '+b.judul+' · '+b.nama)+'</span> <button class="btn sm" data-bcb="'+i+'">Buka</button></div>').join('')||'<p>Belum ada lampiran.</p>'),close=>{
 $('#bcBack').onclick=()=>{close();bkBerkasBuka();};$('#bcEdit').onclick=()=>{close();bkcKasusForm(c);};$('#bcTahap').onclick=()=>{close();bkcTahapForm(c);};$('#bcBukti').onclick=()=>{close();bkcBuktiForm(c);};$('#bcDok').onclick=()=>{close();bkdForm(null,c);};$('#bcPrint').onclick=()=>{if(!confirm('Cetak berkas rahasia? Pastikan hanya konselor yang berwenang menerima hasil cetak.'))return;close();const pages=[halaman(kopImg()+'<p class="jd">BERKAS KASUS BK – RAHASIA</p><p>'+esc(c.judul+' · '+c.tp+' · '+c.tanggal+' · '+c.status)+'</p>'+lwSpTabel(['Nama','Kelas','Peran'],A.map(s=>[s.nama,s.kelas,s.peran]))+'<h3>Kronologi</h3><p style="white-space:pre-wrap">'+esc(c.kronologi)+'</p><h3>Hasil</h3><p style="white-space:pre-wrap">'+esc(c.hasil)+'</p>')];for(let i=0;i<T.length;i+=5)pages.push(halaman(kopImg()+'<p class="jd">RIWAYAT PENANGANAN – RAHASIA</p>'+lwSpTabel(['Tanggal','Jenis','Uraian','Hasil','Target'],T.slice(i,i+5).map(t=>[t.tanggal,t.jenis,t.uraian,t.hasil,t.target])),true));pratinjau('Berkas kasus rahasia',pages);};
 $$('[data-bcb]').forEach(b=>b.onclick=async()=>{try{const r=await bkcFetch('bkBuktiBuka',{id:B[Number(b.dataset.bcb)].id}),u=Uint8Array.from(atob(r.data),x=>x.charCodeAt(0));saveFile(r.nama,new Blob([u],{type:r.mime}));}catch(e){toast(e.message);}});
 });
}
function bkcTahapForm(c){
 const id=uid('bkt');bkcForm('Tahap penanganan · '+c.judul,bkcInput('bctD','Tanggal',todayISO(),'date')+bkcSelect('bctJ','Jenis penanganan',BKC_TAHAP)+bkcArea('bctU','Uraian penanganan')+bkcArea('bctH','Hasil / catatan perkembangan')+bkcInput('bctT','Target tindak lanjut (opsional)','','date'),()=>bkcFetch('bkTahapSimpan',{row:{id,kasusId:c.id,tanggal:bkcVal('bctD'),jenis:bkcVal('bctJ'),uraian:bkcVal('bctU'),hasil:bkcVal('bctH'),target:bkcVal('bctT')}}),()=>bkcDetail(c.id));
}
function bkcBuktiForm(c){
 const id=uid('bkb');bkcForm('Dokumentasi penanganan',bkcInput('bcbJ','Judul / keterangan')+'<label class="f">Berkas PDF, gambar, DOCX atau XLSX (maks. 4 MB)<input id="bcbF" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.docx,.xlsx"></label><p class="note small">Lampiran disimpan di folder khusus Drive. Pastikan akun pemilik deployment dan folder tidak dibagikan kepada pihak yang tidak berwenang.</p>',async()=>{const f=$('#bcbF').files[0];if(!f||f.size>4*1024*1024)throw Error('Pilih berkas maksimal 4 MB');await bkcFetch('bkBuktiUnggah',{id,kasusId:c.id,judul:bkcVal('bcbJ'),nama:f.name,mime:f.type,data:await bacaBase64(f)});},()=>bkcDetail(c.id));
}
function bkcProgramForm(x){
 const o=x||{id:uid('bkp'),tanggal:todayISO(),status:'Direncanakan',versi:''};
 bkcForm('Program & jadwal BK',bkcSelect('bcpJ','Jenis',['Program tahunan','Program semester','Jadwal layanan','Home visit','Pertemuan orang tua'],o.jenis)+bkcInput('bcpN','Nama program',o.judul)+bkcInput('bcpD','Tanggal / awal rencana',o.tanggal,'date')+bkcInput('bcpS','Sasaran umum',o.sasaran)+bkcArea('bcpR','Rencana kegiatan',o.rencana)+bkcSelect('bcpSt','Status',['Direncanakan','Berjalan','Selesai'],o.status)+bkcArea('bcpH','Hasil / evaluasi',o.hasil),()=>bkcFetch('bkProgramSimpan',{row:{...o,jenis:bkcVal('bcpJ'),judul:bkcVal('bcpN'),tanggal:bkcVal('bcpD'),sasaran:bkcVal('bcpS'),rencana:bkcVal('bcpR'),status:bkcVal('bcpSt'),hasil:bkcVal('bcpH')}}),()=>bkBerkasBuka('program'));
}

const bkdSP=j=>/^(SP [123]|Surat peringatan \(SP\))$/.test(j);
function bkdSpec(j){
 if(bkdSP(j))return {title:j==='Surat peringatan (SP)'?'SURAT PERINGATAN':'SURAT PERINGATAN '+j.slice(-1),a:'Dasar tata tertib dan fakta hasil klarifikasi',b:'Isi peringatan, pembinaan, target dan evaluasi',sign:'sp'};
 if(j==='Keputusan Kepala Sekolah')return {title:'RANCANGAN KEPUTUSAN KEPALA SEKOLAH',a:'Menimbang / dasar pertimbangan dan dasar aturan',b:'Memutuskan / diktum keputusan dan waktu berlaku',sign:'ks'};
 if(j==='Pernyataan orang tua – permohonan mutasi')return {title:'SURAT PERMOHONAN MUTASI SISWA',a:'Identitas orang tua/wali, alasan dan sekolah tujuan (jika ada)',b:'Isi permohonan sukarela dan tanggal yang dimohon',sign:'ortu'};
 if(j==='Pernyataan orang tua – pengunduran diri sukarela')return {title:'SURAT PERNYATAAN PENGUNDURAN DIRI SUKARELA',a:'Identitas orang tua/wali dan alasan permohonan',b:'Isi pernyataan sukarela serta rencana kelanjutan pendidikan',sign:'ortu'};
 if(j==='Berita acara penyelesaian')return {title:'BERITA ACARA PENYELESAIAN',a:'Waktu, tempat dan pihak yang hadir (sebatas kebutuhan administratif)',b:'Hasil, kesepakatan dan tindak lanjut',sign:'ba'};
 return {title:'LAPORAN TINDAK LANJUT BK',a:'Ringkasan administratif',b:'Rekomendasi, penanggung jawab dan target tindak lanjut',sign:'lap'};
}
function bkdForm(x,c){
 if(!bkcOwn())return;const o=x||{id:uid('bkd'),kasusId:c.id,tanggal:todayISO(),status:'Draf',versi:''},A=c?bkcSiswa(c):[],j=o.jenis||BKD_JENIS[0],f=bkdSpec(j);
 const jenis=BKD_JENIS.filter(t=>t!=='Surat peringatan (SP)'||o.jenis===t);
 const rev=bkcJson(o.review,{});
 const note=rev.keputusan==='Revisi'&&rev.catatan?'<div class="note" style="white-space:pre-wrap"><b>Catatan revisi Kepala Sekolah</b><br>'+esc(rev.catatan)+'</div>':'';
 bkcForm('Dokumen administratif BK',note+'<p class="note small">Format rancangan sekolah, bukan dokumen resmi yang sudah disahkan. Jangan menyalin isi konseling. Mutasi/pengunduran diri harus benar-benar sukarela dan bukan sanksi.</p>'+(x?'<p>'+esc(x.nama+' · '+x.kelas)+'</p>':bkcSelect('bdS','Siswa subjek dokumen',A.map(s=>[s.id,s.nama+' · '+s.kelas])))+bkcSelect('bdJ','Jenis dokumen',jenis,j)+bkcSelect('bdT','Bidang tujuan',BKD_TUJUAN,o.tujuan)+bkcInput('bdD','Tanggal dokumen',o.tanggal,'date')+bkcInput('bdN','Nomor resmi dari TU (SP/keputusan)',o.nomor)+'<label class="f"><span id="bdRL">'+esc(f.a)+'</span><textarea id="bdR" rows="5">'+esc(o.ringkasan||'')+'</textarea></label><label class="f"><span id="bdAL">'+esc(f.b)+'</span><textarea id="bdA" rows="5">'+esc(o.tindakan||'')+'</textarea></label><div id="bdVol">'+bkcInput('bdB','Referensi pernyataan orang tua ditandatangani',o.buktiPersetujuan)+'</div><label id="bdCheck" class="chk"><input type="checkbox" id="bdKlar"> Klarifikasi dan dasar tata tertib telah diperiksa; bukan dugaan atau sanksi otomatis.</label>'+bkcSelect('bdSt','Simpan sebagai',['Draf','Diajukan'],o.status==='Revisi'?'Draf':o.status),()=>bkcFetch('bkTerusanSimpan',{row:{...o,siswaId:x?x.siswaId:bkcVal('bdS'),jenis:bkcVal('bdJ'),tujuan:bkcVal('bdT'),tanggal:bkcVal('bdD'),nomor:bkcVal('bdN'),ringkasan:bkcVal('bdR'),tindakan:bkcVal('bdA'),buktiPersetujuan:bkdSpec(bkcVal('bdJ')).sign==='ortu'?bkcVal('bdB'):'',klarifikasiSah:$('#bdKlar').checked,status:bkcVal('bdSt')}}),()=>{location.hash='bk-terusan';render();});
 const draw=()=>{const j=bkcVal('bdJ'),f=bkdSpec(j);$('#bdRL').textContent=f.a;$('#bdAL').textContent=f.b;$('#bdVol').style.display=f.sign==='ortu'?'':'none';$('#bdCheck').style.display=bkdSP(j)?'':'none';$('#bdKlar').checked=false;};$('#bdJ').onchange=draw;draw();
}
/* Keep print content bounded and escape every user-supplied field. Long content flows to numbered continuation pages. */
function bkdChunks(s,limit=900){const out=[];let t=String(s||'');while(t.length>limit||t.split('\n').length>12){let i=Math.min(limit,t.length),line=0;for(let j=0;j<i;j++)if(t[j]==='\n'&&++line===12){i=j;break;}if(line<12){const w=t.lastIndexOf(' ',i);if(w>i/2)i=w;}if(i<1)i=1;out.push(t.slice(0,i));t=t.slice(i).trimStart();}out.push(t||'—');return out;}
function bkdPages(x){
 const f=bkdSpec(x.jenis),final=['Disetujui','Diteruskan','Diterima','Ditindaklanjuti'].includes(x.status),rev=bkcJson(x.review,{}),parts=[];
 const para=s=>'<p style="white-space:pre-wrap;overflow-wrap:anywhere;text-align:left">'+esc(s)+'</p>';
 const ident=lwSpTabel(['Keterangan','Isi'],[['Nomor',x.nomor||'Belum dialokasikan'],['Tanggal',x.tanggal],['Siswa',x.nama],['Kelas',x.kelas],['Tujuan',x.tujuan],['Status',x.status]]);
 const hdr=()=>kopImg()+'<p class="jd">'+esc(f.title)+'</p><p class="jd" style="font-size:10pt">'+esc(final?'RANCANGAN UNTUK VALIDASI / SALINAN ADMINISTRATIF':'DRAF – BELUM BERLAKU')+'</p>';
 const sections=[[f.a,x.ringkasan],[f.b,x.tindakan]];
 for(const [label,content] of sections)bkdChunks(content).forEach((t,i)=>parts.push('<p class="sec">'+esc(label+(i?' (lanjutan)':''))+'</p>'+para(t)));
 const sign=f.sign==='ortu'?ttdDua('Orang tua/wali siswa,','________________________','','Mengetahui,<br>Kepala Sekolah,',cfg('kepsek'),cfg('nipKepsek')):f.sign==='sp'?ttdDua('Guru BK,','________________________','','Kepala Sekolah,',cfg('kepsek'),cfg('nipKepsek')):f.sign==='ba'?ttdDua('Perwakilan pihak terkait,','________________________','','Guru BK,','________________________',''):f.sign==='ks'?ttdDua('Disiapkan oleh Guru BK,','________________________','','Kepala Sekolah,',cfg('kepsek'),cfg('nipKepsek')):ttdDua('Guru BK,','________________________','','Mengetahui,<br>Kepala Sekolah,',cfg('kepsek'),cfg('nipKepsek'));
 const foot=(f.sign==='ortu'?para('Permohonan ini harus diperiksa dan ditandatangani secara sukarela oleh orang tua/wali. Tidak mengubah status siswa otomatis.'):f.sign==='sp'?para('Tidak ada eskalasi atau sanksi otomatis. Pelaksanaan mengikuti tata tertib dan keputusan yang sah.'):'' )+para('Persetujuan administratif: '+(rev.keputusan||'Belum ada')+(rev.tanggal?' · '+rev.tanggal:''))+para('Referensi validasi tanda tangan: '+(x.ttdRef||'Belum dicatat'))+sign+para('Format rancangan. Tanda tangan basah dan pengesahan sesuai prosedur sekolah diperlukan.');
 const chunks=[];let current=ident,size=0;for(const p of parts){const weight=p.length+((p.match(/\n/g)||[]).length*55);if(size&&size+weight>1400){chunks.push(current);current='';size=0;}current+=p;size+=weight;}if(size>850){chunks.push(current);current='';}chunks.push(current+foot);
 // Gunakan nomor atau ID dokumen agar lembar terpisah bisa dicocokkan tanpa mengulang nama siswa.
 const ref=x.nomor?'Nomor: '+x.nomor:x.id?'ID dokumen: '+x.id:'';
 return chunks.map((p,i)=>halaman(hdr()+'<p style="text-align:right;font-size:10pt;overflow-wrap:anywhere">'+(chunks.length>1&&ref?esc(ref)+' · ':'')+'Halaman '+(i+1)+'/'+chunks.length+'</p>'+p));
}
function bkdPrint(x){pratinjau(x.jenis,bkdPages(x));}

VIEWS['bk-terusan']=el=>{
 if(S.as||!has('BK','TU','Kesiswaan','Kurikulum','Kepala Sekolah')){el.innerHTML='<div class="sheet"><p>Dokumen administratif hanya untuk bidang tujuan dan Kepala Sekolah. Admin tanpa peran terkait tidak mendapat akses isi.</p></div>';return;}
 el.innerHTML='<div class="sheet"><h2>Laporan administratif BK</h2><p>Dokumen yang dipilih guru BK, bukan berkas konseling. Kepala Sekolah memeriksa sebelum diteruskan. Status siswa tidak berubah otomatis. Satu dokumen untuk satu tujuan; buat dokumen terpisah bila perlu dikirim ke bidang lain.</p><button class="btn pri" id="bkdLoad">Muat ulang laporan</button><div id="bkdBody"></div></div>';$('#bkdLoad').onclick=()=>bkdLoad(el);bkdLoad(el);
};
function bkdActions(x){
 const owner=bkcOwn()&&x.konselor===S.id,review=!owner&&has('Kepala Sekolah')&&x.status==='Diajukan',receive=!owner&&has(x.tujuan)&&['Diteruskan','Diterima'].includes(x.status),opts=review?['Disetujui','Revisi','Ditolak']:receive?[x.status==='Diteruskan'?'Diterima':'Ditindaklanjuti']:owner&&x.status==='Disetujui'?['Diteruskan']:[];
 const edit=owner&&['Draf','Revisi'].includes(x.status);
 return {owner,review,receive,opts,edit,pending:edit||opts.length>0};
}
async function bkdLoad(el){
 let d;try{d=await bkcFetch('bkTerusanData');}catch(e){toast(e.message);return;}if(cur!=='bk-terusan'||!$('#bkdBody'))return;
 const L=d.rows||[],pending=L.filter(x=>bkdActions(x).pending),H=['Tanggal','Jenis','Siswa','Kelas','Tujuan','Status'],body=$('#bkdBody');
 const mine=$('#bkdMine')?.checked||false,tujuan=$('#bkdF')?.value||'semua',status=$('#bkdSt')?.value||'semua';
 body.innerHTML='<div class="btns" style="margin:10px 0"><label class="f">Tujuan<select id="bkdF">'+optHtml([['semua','Semua yang berhak diakses'],...BKD_TUJUAN],'semua')+'</select></label><label class="f">Status<select id="bkdSt">'+optHtml([['semua','Semua status'],'Draf','Diajukan','Revisi','Ditolak','Disetujui','Diteruskan','Diterima','Ditindaklanjuti'],'semua')+'</select></label></div><label class="chk"><input type="checkbox" id="bkdMine"> Perlu tindakan saya ('+pending.length+')</label><div id="bkdRows"></div>';
 $('#bkdMine').checked=mine;$('#bkdF').value=tujuan;$('#bkdSt').value=status;
 const draw=()=>{const R=($('#bkdMine').checked?pending:L).filter(x=>($('#bkdF').value==='semua'||x.tujuan===$('#bkdF').value)&&($('#bkdSt').value==='semua'||x.status===$('#bkdSt').value));$('#bkdRows').innerHTML='<table><thead><tr>'+H.map(h=>'<th>'+esc(h)+'</th>').join('')+'<th>Aksi</th></tr></thead><tbody>'+(R.map((x,i)=>'<tr>'+[x.tanggal,x.jenis,x.nama,x.kelas,x.tujuan,x.status].map(v=>'<td>'+esc(v)+'</td>').join('')+'<td><button class="btn sm" data-bkd="'+i+'">Buka</button></td></tr>').join('')||'<tr><td colspan="7">Belum ada dokumen untuk pilihan ini.</td></tr>')+'</tbody></table>';$$('[data-bkd]').forEach(b=>b.onclick=()=>bkdDetail(R[Number(b.dataset.bkd)],el));};$('#bkdMine').onchange=draw;$('#bkdF').onchange=draw;$('#bkdSt').onchange=draw;draw();
}
function bkdDetail(x,el){
 const {owner,review,receive,opts,edit}=bkdActions(x),rev=bkcJson(x.review,{});
 dialog('<h2 data-wide>'+esc(x.jenis)+'</h2><p>'+esc(x.nama+' · '+x.kelas+' · '+x.tujuan+' · '+x.status)+'</p><p>Nomor: '+esc(x.nomor||'—')+'</p><h3>Ringkasan administratif</h3><p style="white-space:pre-wrap">'+esc(x.ringkasan)+'</p><h3>Tindak lanjut / keputusan</h3><p style="white-space:pre-wrap">'+esc(x.tindakan)+'</p>'+(rev.catatan?'<p>Catatan keputusan: '+esc(rev.catatan)+'</p>':'')+(x.ttdRef?'<p>Referensi validasi tanda tangan: '+esc(x.ttdRef)+'</p>':'')+(x.hasilTerima?'<p style="white-space:pre-wrap">Hasil bidang tujuan: '+esc(x.hasilTerima)+'</p>':'')+(opts.length?bkcSelect('bdNext','Tindakan berikutnya',opts,review?'':opts[0])+((review||receive)?bkcArea('bdNote','Catatan keputusan / penerimaan (administratif)'):owner&&x.status==='Disetujui'?bkcInput('bdTtd','Referensi dokumen bertanda tangan (wajib SP/keputusan/pernyataan)'):''):'')+'<div class="btns">'+(opts.length?'<button class="btn pri" id="bdDo">Simpan tindakan</button>':'')+(edit?'<button class="btn" id="bdEdit">Ubah / ajukan</button>':'')+'<button class="btn" id="bdPrint">Cetak</button><button class="btn" id="bdClose">Tutup</button></div>',close=>{
 $('#bdClose').onclick=close;$('#bdPrint').onclick=()=>{close();bkdPrint(x);};$('#bdEdit')&&($('#bdEdit').onclick=()=>{close();bkdForm(x,null);});$('#bdDo')&&($('#bdDo').onclick=async()=>{const b=$('#bdDo');b.disabled=true;try{
  if(!bkcVal('bdNext')){ $('#bdNext').focus();throw Error('Pilih tindakan terlebih dahulu.'); }
  if((review||receive)&&!bkcVal('bdNote').trim()){ $('#bdNote').focus();throw Error('Isi catatan tindakan terlebih dahulu.'); }
  const row={id:x.id,versi:x.versi,status:bkcVal('bdNext'),review:$('#bdNote')?.value||'',hasilTerima:$('#bdNote')?.value||'',ttdRef:$('#bdTtd')?.value||''};await bkcFetch('bkTerusanSimpan',{row});close();toast('Tindakan tersimpan',true);bkdLoad(el);}catch(e){toast(e.message);b.disabled=false;}});
 });
}

/* Dashboard BK. Data kasus hanya hidup selama dialog terbuka. */
async function bkDashboard(){
  if(!bkcOwn())return;
  const owner=S.id, today=todayISO(), tp=tpAktif();
  const tabel=['siswa','ksBina','anggota','rombel','presensi','tatib','prestasi','bk'];
  let d, snapshot;
  try {
    [d,snapshot]=await Promise.all([bkcFetch('bkBerkasData'),bkcFetch('getAll',{tabel})]);
    if(tabel.some(k=>!Array.isArray(snapshot.data?.[k])))throw Error('Data riwayat belum lengkap. Periksa versi server.');
  } catch(e){toast(e.message);return;}
  if(!bkcOwn()||owner!==S.id||!$('#bkDash'))return;
  const records=k=>snapshot.data[k].filter(x=>x.hapus!=='1');
  const cases=d.kasus.filter(c=>c.konselor===owner), active=cases.filter(c=>c.status!=='Selesai');
  const programs=d.program.filter(p=>p.konselor===owner), year=programs.filter(p=>p.tp===tp);
  const students=records('siswa').sort((a,b)=>sortKelas(a.kelas,b.kelas)||urutNama(a,b));
  const byId=new Map(students.map(s=>[s.id,s]));
  const stages=new Map();
  for(const t of d.tahap){
    if(!stages.has(t.kasusId))stages.set(t.kasusId,[]);
    stages.get(t.kasusId).push(t);
  }
  const agenda=[];
  for(const c of active){
    const last=(stages.get(c.id)||[]).reduce((a,t)=>!a||a.tanggal<=t.tanggal?t:a,null);
    if(last?.target)agenda.push({date:last.target,label:'Tindak lanjut · '+c.judul,open:()=>bkcDetail(c.id)});
  }
  for(const p of programs){
    if(p.status==='Selesai'||['Program tahunan','Program semester'].includes(p.jenis))continue;
    agenda.push({date:p.tanggal,label:p.jenis+' · '+p.judul,open:()=>bkcProgramForm(p)});
  }
  const refs=records('ksBina').filter(r=>r.kategori==='Rujukan BK'&&r.status!=='Selesai');
  for(const r of refs){
    const s=byId.get(r.siswaId);
    agenda.push({date:r.target||'',label:'Rujukan BK · '+(s?s.nama+' · '+r.kelas:'Siswa tidak tersedia'),sid:s?.id});
  }
  agenda.sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999'));
  const done=year.filter(p=>p.status==='Selesai').length;
  const cards=[[active.length,'Kasus aktif'],[refs.length,'Rujukan terbuka'],[agenda.filter(a=>a.date&&a.date<today).length,'Tanggal terlewat'],[done+' / '+year.length,'Program selesai · '+tp]];
  dialog(`<h2 data-wide>Dashboard BK</h2>
    <p class="small mut">Kasus dan agenda pribadi lintas tahun · Rujukan umum sekolah</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px">
    ${cards.map(([n,l])=>'<div class="stat"><b>'+esc(n)+'</b><span>'+esc(l)+'</span></div>').join('')}</div>
    <h3>Riwayat pembinaan siswa</h3>
    <label class="f">Cari nama, NIS atau kelas<input id="bhQ" autocomplete="off"></label>
    <label class="f">Pilih siswa<select id="bhS"></select></label>
    <div id="bhHistory"></div>
    <h3>Agenda dan rujukan</h3>
    <p class="small mut">Target tahap terakhir dan tanggal kegiatan yang belum selesai. Status rujukan diperbarui di Pembinaan siswa.</p>
    <div class="scroll" style="max-height:32vh">${agenda.map((a,i)=>`<p><b>${esc(a.date||'Tanpa target')}${!a.date?'':a.date<today?' · Terlewat':a.date===today?' · Hari ini':''}</b>
      <button class="btn sm" data-agenda="${i}" ${a.open||a.sid?'':'disabled'}>${esc(a.label)}</button></p>`).join('')||'<p>Tidak ada agenda tertunda.</p>'}</div>
    <h3>Rekap konselor tanpa nama siswa</h3>
    <label class="f">Bulan acuan<input id="bhMonth" type="month" value="${today.slice(0,7)}"></label>
    <div class="btns"><button class="btn" id="bhMonthly">Rekap bulanan</button>
    <button class="btn" id="bhSemester">Rekap semester bulan tersebut</button></div>
    <div class="btns"><button class="btn" id="bhCases">Semua kasus</button><button class="btn" id="bhPlan">Program & jadwal</button>
    <button class="btn pri" id="bhClose">Tutup</button></div>`,close=>{
    const valid=()=>bkcOwn()&&S.id===owner;
    const select=$('#bhS'),history=$('#bhHistory');
    function search(){
      const q=normH($('#bhQ').value);
      history.innerHTML='';
      select.innerHTML=optHtml([['','Pilih siswa'],...students.filter(s=>normH([s.nama,s.nis,s.kelas].join(' ')).includes(q))
        .map(s=>[s.id,[s.nama,s.kelas,s.nis].filter(Boolean).join(' · ')])],'');
    }
    function show(){
      if(!valid())return close();
      const s=byId.get(select.value);
      history.innerHTML=s?bkHistory(s,cases,stages,records):'';
      history.querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>{
        close();if(valid())bkcDetail(b.dataset.case);
      });
    }
    $('#bhQ').oninput=search;select.onchange=show;search();
    $$('[data-agenda]').forEach(b=>b.onclick=()=>{
      if(!valid())return close();
      const a=agenda[b.dataset.agenda];
      if(a.open){close();a.open();return;}
      $('#bhQ').value='';search();select.value=a.sid;show();select.focus();
    });
    function report(semester){
      if(!valid())return close();
      const month=$('#bhMonth').value;
      if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))return toast('Pilih bulan acuan.');
      const second=month.slice(5)>'06',yr=month.slice(0,4);
      const from=semester?yr+(second?'-07':'-01'):month;
      const to=semester?yr+(second?'-12':'-06'):month;
      const within=x=>{const m=String(x.tanggal).slice(0,7);return m>=from&&m<=to;};
      const tasks=programs.filter(within),steps=cases.flatMap(c=>stages.get(c.id)||[]).filter(within);
      const rows=[['Kasus baru',cases.filter(within).length],['Catatan layanan',records('bk').filter(within).length],
        ['Tahap penanganan',steps.length],['Pertemuan orang tua',steps.filter(t=>t.jenis==='Pertemuan orang tua').length],
        ['Home visit',steps.filter(t=>t.jenis==='Home visit').length],['Program dan jadwal',tasks.length],
        ['Program dan jadwal selesai',tasks.filter(t=>t.status==='Selesai').length],
        ['Selesai dengan hasil tercatat',tasks.filter(t=>t.status==='Selesai'&&String(t.hasil||'').trim()).length]];
      close();
      bkcPrint('Rekap BK · '+(semester?from+' sampai '+to:month),['Indikator','Jumlah'],rows,
        'Program dihitung menurut tanggal mulai dan status saat ini. Pertemuan orang tua dan home visit termasuk dalam tahap penanganan.');
    }
    $('#bhMonthly').onclick=()=>report(false);
    $('#bhSemester').onclick=()=>report(true);
    $('#bhCases').onclick=()=>{close();bkBerkasBuka();};
    $('#bhPlan').onclick=()=>{close();bkBerkasBuka('program');};
    $('#bhClose').onclick=close;
  });
}

function bkHistory(s,cases,stages,records){
  const rows=t=>records(t).filter(x=>x.siswaId===s.id);
  const events=[],add=(x,label,detail,id)=>events.push({date:x.tanggal,label,detail:detail.filter(Boolean).join(' · '),id});
  const classes=new Map(records('rombel').map(r=>[r.id,r.nama]));
  const past=rows('anggota').sort((a,b)=>String(b.tp).localeCompare(a.tp))
    .map(a=>[a.tp,classes.get(a.rombelId)].filter(Boolean).join(' '));
  const attendance=rows('presensi'),counts=ST_SIS.map(([code,name])=>name+' '+attendance.filter(x=>x.status===code).length);
  for(const x of attendance)add(x,'Presensi',[ST_SIS.find(r=>r[0]===x.status)?.[1]||x.status,x.kelas]);
  for(const x of rows('tatib').filter(tbOk))add(x,'Tata tertib terverifikasi',[x.jenis,x.kelas]);
  for(const x of rows('prestasi').filter(tbOk))add(x,'Prestasi terverifikasi',[x.lomba,x.juara,x.tingkat]);
  for(const x of rows('ksBina'))add(x,x.kategori,[x.tindakan,x.pj,x.status,x.hasil]);
  for(const x of rows('bk'))add(x,x.layanan,[x.tindak,x.status]);
  for(const c of cases){
    const member=bkcSiswa(c).find(m=>m.id===s.id);
    if(!member)continue;
    add(c,c.kategori,[member.peran,c.status],c.id);
    for(const t of stages.get(c.id)||[])add(t,t.jenis,[t.hasil,t.target&&'Target '+t.target],c.id);
  }
  events.sort((a,b)=>String(b.date).localeCompare(a.date));
  return `<h3>${esc(s.nama)} · ${esc(s.kelas)}</h3>
    <p>${esc(past.join(' • ')||'Riwayat kelas belum tersedia')}</p>
    <p class="note small">Presensi tercatat lintas tahun · ${esc(counts.join(' · '))}</p>
    <p class="small">Riwayat terbaru lebih dulu. Tahap kasus bersama berlaku untuk berkas secara keseluruhan.</p>
    <div class="scroll" style="max-height:38vh;overflow-wrap:anywhere">${events.map(e=>`<p><b>${esc(e.date)} · ${esc(e.label)}</b><br>${esc(e.detail)}
    ${e.id?'<button class="btn sm" data-case="'+esc(e.id)+'">Buka kasus</button>':''}</p>`).join('')||'<p>Belum ada riwayat.</p>'}</div>`;
}

const ksWindow=()=>{const y=Number(tpAktif().slice(0,4));return [y+'-07-01',(y+1)+'-06-30'];};
const ksPermits=()=>live('alur').filter(x=>x.jenis==='Izin kegiatan siswa');
function ksAgenda(el){
 if(S.as||!has('Kesiswaan','Admin Sistem','Kepala Sekolah'))return;
 if(!Array.isArray(S.d.ksAgenda)){el.textContent='Perbarui Code.gs untuk membuka agenda.';return;}
 const write=has('Kesiswaan','Admin Sistem');
 const items=live('ksAgenda').filter(x=>x.tp===tpAktif()).sort((a,b)=>a.tanggal.localeCompare(b.tanggal));
 const permits=new Map(ksPermits().map(x=>[x.id,x]));
 const source=new Map([...live('proker'),...live('ekskul')].map(x=>[x.id,x.nama]));
 const [start,end]=ksWindow();
 el.innerHTML=`<h3>Agenda & evaluasi Kesiswaan</h3>
 <p class="small">Hubungkan rencana dengan izin kegiatan siswa dari <a href="#alur">Pengajuan & Persetujuan</a>. Periksa judul, tanggal dan isi izin sebelum memulai. Status kegiatan terpisah dari program induk.</p>
 <div class="btns">${write?'<button class="btn pri" id="kaNew">+ Rencana kegiatan</button>':''}
 <a class="btn" href="#ekskul">Ekskul & OSIS</a><button class="btn" id="kaRefresh">Muat ulang</button></div>
 <div class="btns">${ksfSel('kaType','Jenis',['OSIS','Ekskul','Kesiswaan'])+ksfSel('kaState','Status',['Rencana','Berjalan','Selesai','Batal'])+ksfInput('kaFrom','Mulai',start,'date')+ksfInput('kaTo','Sampai',end,'date')}</div>
 <div id="kaResult"></div>`;
 const H=['Tanggal','Kegiatan','Jenis','Program / ekskul','Penanggung jawab','Izin','Status','Target','Peserta','Anggaran','Realisasi','Hasil','Tindak lanjut','Referensi LPJ','Lokasi'];
 function draw(){
   const a=ksfVal('kaFrom'),b=ksfVal('kaTo'),out=$('#kaResult');
   if(!a||!b||a>b){out.textContent='Periksa rentang tanggal.';return;}
   const rows=items.filter(x=>x.tanggal>=a&&x.tanggal<=b&&(!ksfVal('kaType')||x.jenis===ksfVal('kaType'))&&(!ksfVal('kaState')||x.status===ksfVal('kaState')));
   const done=rows.filter(x=>x.status==='Selesai'),sum=k=>done.reduce((n,x)=>n+Number(x[k]||0),0);
   const metrics=[['Kegiatan',rows.length],['Selesai',done.length],['Lewat tanggal mulai',rows.filter(x=>x.status==='Rencana'&&x.tanggal<todayISO()).length],
     ['Peserta / target',sum('peserta')+' / '+sum('target')],['Realisasi biaya',rp(sum('biaya'))],['Anggaran',rp(sum('anggaran'))]];
   const data=rows.map(x=>[x.tanggal,x.judul,x.jenis,source.get(x.sumber)||'—',x.pj,permits.get(x.izin)?.status||(x.izin?'Periksa izin':'Belum ditautkan'),x.status,x.target,x.peserta,x.anggaran,x.biaya,x.hasil,x.lanjut,x.lpj,x.lokasi]);
   out.innerHTML=`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;margin:12px 0">${metrics.map(([l,n])=>'<div class="stat"><b>'+esc(n)+'</b><span>'+l+'</span></div>').join('')}</div>
   <p class="small mut">Peserta, target dan biaya dihitung untuk kegiatan selesai. Peserta dihitung per kegiatan.</p>
   <div class="scroll"><table><thead><tr><th>Aksi</th>${H.slice(0,7).map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>
   ${data.map((r,i)=>'<tr><td><button class="btn sm" data-ag="'+i+'">Buka</button></td>'+r.slice(0,7).map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')||'<tr><td colspan="8">Belum ada kegiatan pada pilihan ini.</td></tr>'}</tbody></table></div>
   <div class="btns"><button class="btn" id="kaX">Excel lengkap</button><button class="btn" id="kaP">Cetak evaluasi F4</button></div>`;
   $('#kaX').onclick=()=>ksXlsRekap('Evaluasi Kesiswaan',H,data);
   $('#kaP').onclick=()=>ksCetakRekap('Evaluasi '+a+' – '+b,['Tanggal','Kegiatan','Status','Target','Peserta','Anggaran','Realisasi'],data.map(r=>[r[0],r[1],...r.slice(6,11)]));
   out.querySelectorAll('[data-ag]').forEach(btn=>btn.onclick=()=>{
     const i=Number(btn.dataset.ag),x=rows[i],permit=permits.get(x.izin);
     dialog('<h2 data-wide>Detail kegiatan</h2>'+H.map((h,j)=>'<p><b>'+h+'</b> · '+esc(data[i][j]||'—')+'</p>').join('')+
       (permit?'<p><b>Izin</b> · '+esc(permit.judul)+' · '+esc(permit.isi)+'</p>':'')+
       '<div class="btns">'+(write&&x.status!=='Batal'?'<button id="kaEdit" class="btn pri">Perbarui</button>':'')+
       (write&&x.status==='Rencana'&&!x.izin?'<button class="btn" id="kaAsk">Ajukan izin</button>':'')+'<button class="btn" id="kaClose">Tutup</button></div>',close=>{
       $('#kaClose').onclick=close;
       if($('#kaEdit'))$('#kaEdit').onclick=()=>ksAgendaForm(x);
       if($('#kaAsk'))$('#kaAsk').onclick=()=>{
         formAlur(null);$('#faJ').value='Izin kegiatan siswa';$('#faJ').onchange();$('#faJ').disabled=true;
         const submit=$('#faOk');
         submit.onclick=async()=>{
           if(S.as||submit.disabled)return;
           submit.disabled=true;
           try{
             const r=await api('ksAgendaIzin',{id:x.id,versi:x.versi,judul:ksfVal('faT'),isi:ksfVal('faI'),refDok:ksfVal('faD')});
             if(!r.ok)throw Error(r.error||'Pengajuan belum tersimpan.');
             close();toast('Izin diajukan dan ditautkan ke agenda.',true);
             await segarkanTabel('alur');await segarkanTabel('ksAgenda');
           }catch(e){toast(e.message);submit.disabled=false;}
         };
         $('#faT').value=x.judul;$('#faI').value=[x.tanggal,x.lokasi,x.pj,x.target+' peserta',rp(+x.anggaran)].join(' · ');
       };
     });
   });
 }
 if(write)$('#kaNew').onclick=()=>ksAgendaForm(null);
 $('#kaRefresh').onclick=()=>reloadData().catch(e=>toast(e.message));
 for(const k of ['kaType','kaState','kaFrom','kaTo'])$('#'+k).onchange=draw;
 draw();
}
function ksAgendaForm(x){
 const o=x||{id:uid('kag'),jenis:'Kesiswaan',tanggal:todayISO(),status:'Rencana',anggaran:'0'};
 const states=!x?['Rencana']:({Rencana:['Rencana','Berjalan','Batal'],Berjalan:['Berjalan','Selesai','Batal'],Selesai:['Selesai']})[o.status];
 const inputs=[['judul','Nama kegiatan'],['tanggal','Tanggal','date'],['lokasi','Lokasi'],['pj','Penanggung jawab'],['target','Target peserta','number'],['anggaran','Anggaran (Rp)','number']];
 const field=([k,l,t])=>ksfInput('ag'+k,l,o[k],t);
 const izin=ksPermits().map(a=>[a.id,[a.judul,a.tanggal,a.status].join(' · ')]);
 if(o.izin&&!izin.some(a=>a[0]===o.izin))izin.push([o.izin,'Periksa izin lama']);
 const body='<p>Rencana dapat disimpan tanpa izin. Mulai setelah disetujui. Data rencana terkunci setelah dimulai.</p><fieldset id="agBase" class="grid2" style="min-width:0;border:0;padding:0">'+
   ksfSel('agjenis','Jenis',['Kesiswaan','OSIS','Ekskul'],o.jenis)+ksfSel('agsumber','Program / ekskul',[])+inputs.map(field).join('')+
   ksfSel('agizin','Izin kegiatan siswa',izin,o.izin)+'</fieldset>'+ksfSel('agstatus','Status',states,o.status)+
   field(['peserta','Peserta aktual','number'])+field(['biaya','Realisasi biaya (Rp)','number'])+
   ksfArea('aghasil','Hasil, kendala atau alasan batal',o.hasil)+ksfArea('aglanjut','Evaluasi dan tindak lanjut',o.lanjut)+field(['lpj','Referensi LPJ']);
 ksfForm('Agenda Kesiswaan',body,'ksAgendaSimpan',()=>Object.fromEntries([['id',o.id],['versi',o.versi||''],...['jenis','sumber','izin','status','peserta','biaya','hasil','lanjut','lpj',...inputs.map(r=>r[0])].map(k=>[k,ksfVal('ag'+k)])]),'ksAgenda');
 const sources=()=>{
   const j=ksfVal('agjenis'),list=j==='OSIS'?live('proker').filter(p=>p.tp===tpAktif()&&p.status!=='Batal'):j==='Ekskul'?live('ekskul'):[];
   const opts=list.map(p=>[p.id,p.nama]);
   if(o.sumber&&o.jenis===j&&!list.some(p=>p.id===o.sumber))opts.push([o.sumber,'Sumber lama']);
   $('#agsumber').innerHTML=optHtml(['',...opts],o.sumber||'');
   $('#agsumber').disabled=j==='Kesiswaan';
   $('#agsumber').onchange=()=>{
     const p=list.find(v=>v.id===ksfVal('agsumber'));
     if(!p||x)return;
     if(j==='OSIS'){$('#agjudul').value=p.nama;$('#agpj').value=p.pj||'';$('#aganggaran').value=p.anggaran||0;}
     else $('#aglokasi').value=p.tempat||'';
   };
 };
 $('#agjenis').onchange=sources;sources();$('#agBase').disabled=o.status!=='Rencana';
}
