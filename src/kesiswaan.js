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
  let tab = LS.get('ksTab', 'catat'); if (!TAB.some(t => t[0] === tab)) tab = 'catat';
  const L = tbTP().filter(tbLihat).filter(tbOk), hari = L.filter(x => x.tanggal === todayISO()), draft = tbTP().filter(x => (x.status || 'Draft') === 'Draft').length;
  el.innerHTML = `<div class="sheet"><span class="pill">Kesiswaan · TP ${esc(tpAktif())}${tbSemua() ? '' : kelasWali().length ? ' · kelas ' + esc(kelasWali().join(', ')) : ' · catatan saya'}</span>
   <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin:10px 0">
    <div class="stat"><b>${hari.length}</b><span>catatan hari ini</span></div><div class="stat"><b>${hari.filter(x => /terlambat/i.test(x.jenis)).length}</b><span>terlambat hari ini</span></div>
    <div class="stat"><b>${L.length}</b><span>catatan tahun ini</span></div>${bisaVerif() ? `<div class="stat"><b${draft ? ' style="color:var(--bad)"' : ''}>${draft}</b><span>menunggu verifikasi</span></div>` : ''}
    <div class="stat"><b>${psTP().filter(tbLihat).filter(x => x.status === 'Terverifikasi').length}</b><span>prestasi terverifikasi</span></div></div>
   <div class="chips" id="ksT2" style="margin-bottom:12px">${TAB.map(([k, t]) => `<button class="chip ${tab === k ? 'on' : ''}" data-k="${k}">${t}</button>`).join('')}</div><div id="ksB"></div></div>`;
  $('#ksT2').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { LS.set('ksTab', b.dataset.k); render(); } };
  ({ catat: ksCatat, riwayat: ksRiwayat, siswa: ksSiswa, kelas: ksKelas, prestasi: ksPrestasi, atur: ksAtur, akunosis: ksAkunOsis, monitor: ksMonitor, mpls: ksMpls, bina: ksBina })[tab]($('#ksB'));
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
 const draw=()=>{$('#ksmBody').innerHTML=lwSpTabel(H,data());$('#ksmRepeat').innerHTML=lwSpTabel(RH,repeatRows());};$('#ksmA').onchange=draw;$('#ksmB').onchange=draw;$('#ksmAmb').onchange=draw;draw();
 $('#ksmX').onclick=()=>{const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([[ 'Periode '+$('#ksmA').value+' – '+$('#ksmB').value],H,...data()]),'Kesiswaan');XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([RH,...repeatRows()]),'Kehadiran berulang');saveFile('Rekap Kesiswaan.xlsx',xlsxBlob(wb));};
 $('#ksmP').onclick=()=>{const R=data(),pages=[];for(let i=0;i<Math.max(1,R.length);i+=15)pages.push(halaman(kopImg()+'<p class="jd">REKAP MONITORING KESISWAAN</p><p class="jd">'+esc($('#ksmA').value+' – '+$('#ksmB').value)+'</p>'+lwSpTabel(H,R.slice(i,i+15))+'<p class="small">Jumlah catatan siswa-hari, bukan persentase kehadiran.</p>'+(i+15>=R.length?ttdDua('Mengetahui,<br>Kepala Sekolah,',cfg('kepsek'),cfg('nipKepsek'),esc(cfg('kota')||'Tangerang')+', '+tglHariIni()+'<br>Wakasek Kesiswaan,',(wakaKes()||{}).nama,(wakaKes()||{}).nip):''),true));const Q=repeatRows();for(let i=0;i<Q.length;i+=15)pages.push(halaman(kopImg()+'<p class="jd">PEMANTAUAN KEHADIRAN BERULANG (INTERNAL)</p><p>'+esc($('#ksmA').value+' – '+$('#ksmB').value)+'</p>'+lwSpTabel(RH,Q.slice(i,i+15)),true));pratinjau('Monitoring Kesiswaan',pages);};
}


/* MPLS dan tindak lanjut pembinaan: satu panel tiap fungsi, bukan pencatatan rahasia BK. */
const KSM_ST=['Direncanakan','Berjalan','Selesai'],KSB_ST=['Direncanakan','Dalam proses','Selesai'],KSB_KAT=['Kehadiran','Kedisiplinan','Belajar','Komunikasi orang tua','Pendampingan umum','Lainnya'];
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
 const manage=has('Admin Sistem','Kesiswaan','Kurikulum'),w=!S.as&&(manage||has('Wali Kelas')),L=live('ksBina').filter(r=>r.tp===tpAktif()),H=['Kelas','Siswa','Kategori','Tanggal','Tindakan','Penanggung jawab','Target','Status','Hasil'],rows=L.map(x=>[x.kelas,sNama(x.siswaId),x.kategori,x.tanggal,x.tindakan,x.pj,x.target,x.status,x.hasil]);
 el.innerHTML='<p class="note small">Catat tindak lanjut umum (misalnya pemantauan kehadiran). Jangan menulis diagnosis, masalah keluarga, atau isi konseling rahasia. Catatan BK tetap di modul BK.</p><div class="btns">'+(w?'<button class="btn pri" id="ksbNew">+ Rencana pembinaan</button>':'')+'<button class="btn" id="ksbX">Excel</button><button class="btn" id="ksbP">Cetak F4</button></div><div class="scroll" style="margin-top:10px"><table><thead><tr>'+H.map(h=>'<th>'+esc(h)+'</th>').join('')+'<th>Aksi</th></tr></thead><tbody>'+(rows.map((r,i)=>'<tr>'+r.map(v=>'<td>'+esc(v??'')+'</td>').join('')+'<td>'+(w&&(manage||L[i].oleh===S.id)?'<button class="btn sm" data-ksb="'+i+'">Tindak</button>':'')+'</td></tr>').join('')||'<tr><td colspan="10">Belum ada catatan pembinaan.</td></tr>')+'</tbody></table></div>';
 $('#ksbNew')&&($('#ksbNew').onclick=()=>ksBinaForm(null));$$('[data-ksb]').forEach(b=>b.onclick=()=>ksBinaForm(L[Number(b.dataset.ksb)]));$('#ksbX').onclick=()=>ksXlsRekap('Pembinaan siswa - internal',H,rows);$('#ksbP').onclick=()=>ksCetakRekap('Pembinaan siswa - internal',H,rows);
}
function ksBinaForm(x,sid=''){
 const o=x||{id:uid('kbn'),siswaId:sid,tanggal:todayISO(),status:KSB_ST[0],versi:''},manage=has('Admin Sistem','Kesiswaan','Kurikulum'),SIS=siswaAktif().filter(s=>manage||kelasWali().includes(s.kelas)).sort((a,b)=>sortKelas(a.kelas,b.kelas)||urutNama(a,b));
 ksfForm('Rencana / tindak lanjut pembinaan',(x?'<p><b>'+esc(sNama(x.siswaId)+' · '+x.kelas)+'</b></p>':ksfSel('ksbS','Siswa',SIS.map(s=>[s.id,s.kelas+' · '+s.nama]),o.siswaId))+ksfSel('ksbK','Kategori',KSB_KAT,o.kategori)+ksfInput('ksbD','Tanggal catatan',o.tanggal,'date')+ksfArea('ksbT','Tindakan umum (tanpa isi konseling)',o.tindakan)+ksfInput('ksbPJ','Penanggung jawab',o.pj)+ksfInput('ksbTar','Target (opsional)',o.target,'date')+ksfSel('ksbSt','Status',x?KSB_ST:[KSB_ST[0]],o.status)+ksfArea('ksbH','Hasil tindak lanjut umum',o.hasil),'ksBinaSimpan',()=>({...o,siswaId:x?x.siswaId:ksfVal('ksbS'),kategori:ksfVal('ksbK'),tanggal:ksfVal('ksbD'),tindakan:ksfVal('ksbT'),pj:ksfVal('ksbPJ'),target:ksfVal('ksbTar'),status:ksfVal('ksbSt'),hasil:ksfVal('ksbH')}),'ksBina');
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
   <div class="row" style="gap:10px;margin-bottom:8px"><label class="f">Cari siswa / kelas<input id="bkQ" value="${esc(cari)}"></label>${w ? '<button class="btn pri" id="bkN" style="align-self:end">+ Catatan layanan</button><button class="btn" id="bkU" style="align-self:end">Surat panggilan orang tua</button><button class="btn pri" id="bkBerkas">Berkas kasus & program BK</button><a class="btn" href="#bk-terusan">Laporan administratif BK</a>' : ''}<button class="btn" id="bkR" style="align-self:end">Rekap layanan (tanpa isi)</button></div>
   <div class="scroll" style="max-height:60vh"><table><thead><tr><th>Tanggal</th><th>Siswa</th><th>Kelas</th><th>Layanan</th>${isi ? '<th>Permasalahan</th><th>Tindak lanjut</th>' : ''}<th>Status</th><th>Konselor</th><th></th></tr></thead><tbody>
   ${F.map(x => `<tr><td class="small">${tgl2(x.tanggal)}</td><td><b>${esc(sNama(x.siswaId))}</b></td><td>${esc(x.kelas)}</td><td>${esc(x.layanan)}</td>${isi ? `<td class="small" style="max-width:260px;white-space:pre-line">${esc(x.masalah)}</td><td class="small" style="max-width:220px;white-space:pre-line">${esc(x.tindak)}</td>` : ''}<td><span class="tag ${x.status === 'Selesai' ? 'ok' : x.status === 'Dirujuk' ? 'no' : 'wait'}">${esc(x.status || 'Proses')}</span></td><td class="small">${esc(userName(x.konselor) || x.konselor)}</td><td>${w ? `<button class="btn sm" data-e="${x.id}">Ubah</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="9" class="mut">Belum ada catatan.</td></tr>'}</tbody></table></div></div>`;
  $('#bkQ').onchange = e => { LS.set('bkQ', e.target.value.trim()); render(); };
  $('#bkR').onclick = bkRekap;
  if (!w) return;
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
