/* ===== LAPORAN WALI KELAS → PRESENTASI RAPAT (sekolah → angkatan → kelas) + catatan rapat per kelas =====
   Sumber: impor jawaban Google Form "Laporan Wali Kelas" (Excel/CSV atau tempel dari Sheet) atau diisi langsung di LIMATA. */
const LW_ANGKA = [['awalL', /awal.*laki/i], ['awalP', /awal.*perempuan/i], ['masukL', /masuk.*laki/i], ['masukP', /masuk.*perempuan/i], ['keluarL', /keluar.*laki/i], ['keluarP', /keluar.*perempuan/i], ['akhirL', /akhir.*laki/i], ['akhirP', /akhir.*perempuan/i]];
const LW_TEKS = [['wali', /nama wali/i], ['nip', /^nip/i], ['catMutasi', /catatan mutasi/i], ['absen', /ketidakhadiran/i], ['nilaiLengkap', /kelengkapan nilai/i], ['mapelBelum', /belum masuk/i], ['kktp', /kktp/i], ['perhatian', /perhatian khusus/i], ['positif', /perkembangan positif/i], ['prestasi', /prestasi/i], ['koku', /^penilaian kokurikuler/i], ['kokuKet', /keterangan kokurikuler/i], ['pramuka', /pramuka/i], ['ekskulRapor', /ekstrakurikuler sudah masuk/i], ['raporKet', /keterangan kesiapan/i], ['kasus', /kasus khusus/i], ['kendala', /kendala/i], ['usulan', /usulan/i]];
const LW_RAPOR = [['nilai', 'Nilai mapel', /nilai seluruh|\[nilai mapel/i], ['deskripsi', 'Deskripsi kompetensi', /deskripsi/i], ['kehadiran', 'Kehadiran', /\[kehadiran/i], ['koku', 'Kokurikuler', /\[kokurikuler/i], ['ekskul', 'Ekstrakurikuler', /\[ekstrakurikuler/i], ['catatan', 'Catatan wali kelas', /\[catatan wali/i]];
const LW_KONDISI = ['Kedisiplinan','Motivasi','Kekompakan','Kebersihan','Tanggung jawab'];
const LW_SARANA = ['Meja siswa','Kursi siswa','Meja kursi guru','Papan tulis','Lampu','Kipas angin','Pintu jendela','Alat kebersihan'];
const LW_MAPEL = ['Pendidikan Agama','PPKn','Bahasa Indonesia','Matematika','IPA','IPS','Bahasa Inggris','PJOK','TIK','Seni Budaya','Prakarya','KKA'];
const LW_BIDANG = ['Kepala Sekolah','Kurikulum','Kesiswaan','BK','Sarpras','Humas','TU'];
const lwSiap = v => String(v||'').trim().toLowerCase()==='sudah';
const lwAkademik = d => d.akademik || (['Baik','Cukup','Perlu peningkatan'].includes(d.nilaiLengkap)?d.nilaiLengkap:'');
const lwNama = v => String(v||'').replace(/\s*\(acuan\s+L\s+\d+\s*,\s*P\s+\d+\)\s*$/i,'').trim();
const lwRaw = () => {const [tp,sem]=lwSemester().split('|');return ((S.d&&S.d.lapWali)||[]).filter(r=>r.tp===tp&&r.sem===sem);};
const lwJSON = r => {try{return JSON.parse(r.data||'{}')}catch(e){return {}}};
const lwSkipImpor = (lama,d) => {if(!lama)return false;const x=lwJSON(lama);return (lama.hapus==='1'||x._lwManual) && (!x.waktu || x.waktu===d.waktu);};
const LW_LIST = [['absen', 'Ketidakhadiran tinggi'], ['kktp', 'Belum mencapai KKTP'], ['perhatian', 'Perhatian khusus'], ['kasus', 'Kasus perlu keputusan rapat'], ['prestasi', 'Prestasi']];
const lwBaris = t => String(t || '').split(/\n|;(?=\s*[A-Z])/).map(s => s.trim().replace(/^\d+[.)]\s*/, '')).filter(s => s && !/^(tidak ada|tdk ada|nihil|-+|0|belum ada|kosong)\.?$/i.test(s));
const lwN = v => +String(v || '').replace(/[^\d]/g, '') || 0;
const lwSemester = () => `${cfg('tp') || ''}|${cfg('sem') || ''}`;
function lwData() { const [tp, sem] = lwSemester().split('|'); return live('lapWali').filter(x => x.tp === tp && x.sem === sem).map(x => { let d = {}; try { d = JSON.parse(x.data || '{}'); } catch (e) { } return Object.assign({ _r: x, kelas: x.kelas, catatanRapat: x.catatan || '' }, d); }).sort((a, b) => sortKelas(a.kelas, b.kelas)); }
const lwAngkatan = k => (String(k).match(/^(VII|VIII|IX|\d+)/i) || [''])[0].toUpperCase().replace('VIII', '8').replace('VII', '7').replace('IX', '9');
/* baris tabel (header → nilai) dari Google Form menjadi data kelas; mengambil jawaban terbaru per kelas */
function lwDariBaris(H, R) {
  const d = { rapor: {} }, candidates = [], put = (key,v) => { if(v && !d[key]) d[key]=v; };
  const num = {'l akhir':'akhirL','p akhir':'akhirP','l masuk':'masukL','p masuk':'masukP','l keluar':'keluarL','p keluar':'keluarP','l awal':'awalL','p awal':'awalP'};
  const fields = {'wali kelas':'wali','keterangan mutasi':'catMutasi','kondisi akademik':'akademik','kasus perlu keputusan rapat':'kasus','kendala utama':'kendala','usulan rapat':'usulan','kendala rapor':'raporKet','respons orang tua':'responsOrtu','kendala komunikasi':'kendalaKomunikasi','kebutuhan sarpras':'kebutuhanSarpras','rencana semester genap':'rencanaGenap','dukungan bidang':'dukunganBidang'};
  H.forEach((h,i) => {
    const v = R[i] == null ? '' : String(R[i]).trim(), hs = String(h).trim(), key=hs.toLowerCase().replace(/\s+/g,' ');
    if (!v) return;
    if (/^kelas(?:\s*[-–—]\s*wali kelas)?$/i.test(hs)) {
      const m=v.match(/^\s*(?:kelas\s*)?(VIII|VII|IX|[789])\s*[.-]?\s*([A-J])(?=\s|$|[-–—:])/i);
      if(m){const kelas=m[1].toUpperCase().replace('VIII','8').replace('VII','7').replace('IX','9')+m[2].toUpperCase(); candidates.push(kelas); const nama=v.slice(m[0].length).replace(/^\s*[-–—:]\s*/,'').trim();if(nama){d.wali=lwNama(nama);d.pilihanKelas=v;}}
      return;
    }
    if (/^(timestamp|stempel waktu|cap waktu)/i.test(hs)) {d.waktu=v;return;}
    if(num[key]){d[num[key]]=lwN(v);return;}
    if(key==='wali kelas' && /^(VII|VIII|IX|7|8|9)$/i.test(v))return;
    if(fields[key]){put(fields[key],v);return;}
    if(/^kondisi (kelas|sarana)\s*\[/i.test(hs)){const k=key.startsWith('kondisi kelas')?'kondisiKelas':'kondisiSarana';(d[k]||(d[k]={}))[hs.match(/\[(.*?)\]/)[1]]=v;return;}
    if(/^kelengkapan rapor\s*\[nilai mapel\]/i.test(hs)){d.rapor.nilai=v;return;}
    const rap=LW_RAPOR.find(r=>r[2].test(hs));if(rap&&/\[/.test(hs)){d.rapor[rap[0]]=v;return;}
    const a=LW_ANGKA.find(x=>x[1].test(hs));if(a&&/jumlah|mutasi/i.test(hs)){d[a[0]]=lwN(v);return;}
    const t=LW_TEKS.find(x=>x[1].test(hs));if(t)put(t[0],v);
  });
  const kelas=[...new Set(candidates)]; if(kelas.length===1)d.kelas=kelas[0];
  return d;
}
function lwParse(aoa) { const H = aoa[0] || [], rows = aoa.slice(1).filter(r => r.some(c => String(c || '').trim())), per = Object.create(null);
  rows.forEach(r => { const d = lwDariBaris(H, r); if (d.kelas) per[d.kelas] = d; }); return Object.values(per); }
let LW_TARIK = 0, LW_ST = '· diambil otomatis saat menu ini dibuka';
const lwKelas = () => [...new Set([...kelasAll(), ...live('rombel').filter(r => r.tp === tpAktif() && !r.hapus).map(r => r.nama)])].filter(Boolean).sort(sortKelas);
VIEWS.lapwali = el => {
  if (perluGS(el, 'lapWali')) return;
  const D = lwData(), w = can('lapWali'), penuh = can('lapWali') && has('Kurikulum', 'Kepala Sekolah', 'Admin Sistem');
  el.innerHTML = `<div class="sheet"><span class="pill">Laporan wali kelas · rapat ${esc(cfg('sem') || '')} ${esc(cfg('tp') || '')}</span>
   <p class="small mut" style="margin:6px 0">Hasil laporan wali kelas langsung jadi bahan presentasi rapat dinas: <b>kondisi sekolah → per angkatan → per kelas</b>, lengkap dengan kolom catatan rapat untuk setiap kelas (tersimpan otomatis). Tidak perlu membuat PPT.</p>
   <div class="btns" style="margin:8px 0">${!S.as&&has('Wali Kelas')?'<button class="btn pri" id="waliOpen">Kendali kelas</button>':''}<button class="btn pri" id="lwPres" ${D.length ? '' : 'disabled'}>▶ Mulai presentasi rapat</button>${penuh ? '<button class="btn" id="lwTarik">🔄 Ambil dari Google Form</button><button class="btn" id="lwImp">Impor dari Google Form (Excel/CSV)</button><button class="btn" id="lwTempel">Tempel dari Google Sheet</button>' : ''}${w ? '<button class="btn" id="lwIsi">Isi / ubah laporan satu kelas</button>' : ''}${D.length ? '<button class="btn" id="lwCetak">Cetak bahan rapat</button><button class="btn" id="lwNotul">Cetak catatan rapat</button>' : ''}${lwSarprasBoleh()?'<button class="btn" id="lwSp">Rekap kebutuhan Sarpras</button>':''}${lwTlBoleh()?'<a class="btn" href="#lw-tindak">Laporan & tindak lanjut per bidang</a>':''}</div>
   ${penuh ? `<p class="small" style="margin:0 0 8px">${cfg('lwFormSheet') ? `Tersambung ke spreadsheet jawaban form <span class="mut" id="lwSt">${LW_ST}</span> · <a href="#" id="lwSam">ganti link</a>` : `<b>Belum tersambung ke Google Form.</b> <a href="#" id="lwSam">Sambungkan sekarang</a> supaya jawaban wali kelas masuk otomatis.`}</p>` : ''}
   <div class="scroll" style="max-height:58vh"><table><thead><tr><th>Kelas</th><th>Wali kelas</th><th>Siswa akhir</th><th>Absen tinggi</th><th>Belum KKTP</th><th>Perhatian</th><th>Kasus</th><th>Rapor siap</th><th>Catatan rapat</th>${w ? '<th>Aksi</th>' : ''}</tr></thead><tbody>
   ${D.map(d => { const siap = LW_RAPOR.filter(r => lwSiap(d.rapor && d.rapor[r[0]])).length; return `<tr><td><b>${esc(d.kelas)}</b></td><td class="small">${esc(lwNama(d.wali))}</td><td>${d.akhirL!==''&&d.akhirP!==''&&d.akhirL!=null&&d.akhirP!=null?+d.akhirL + +d.akhirP:'—'}</td><td>${lwBaris(d.absen).length}</td><td>${lwBaris(d.kktp).length}</td><td>${lwBaris(d.perhatian).length}</td><td>${lwBaris(d.kasus).length}</td><td><span class="tag ${siap === LW_RAPOR.length ? 'ok' : 'wait'}">${siap}/${LW_RAPOR.length}</span></td><td class="small">${esc((d.catatanRapat || '').slice(0, 60))}${(d.catatanRapat || '').length > 60 ? '…' : ''}</td>${w ? `<td><div class="btns" style="flex-wrap:nowrap"><button class="btn sm" data-lwprint="${esc(d.kelas)}">Cetak validasi</button><button class="btn sm" data-lwedit="${esc(d.kelas)}">Edit</button>${penuh ? `<button class="btn sm" data-lwdel="${esc(d.kelas)}">Hapus</button>` : ''}</div></td>` : ''}</tr>`; }).join('') || `<tr><td colspan="${w ? 10 : 9}" class="mut">Belum ada laporan yang aktif. Ambil jawaban Google Form atau isi laporan.</td></tr>`}</tbody></table></div>
   <p class="small mut">${D.length} kelas masuk.${D.length ? ' Kelas yang belum: ' + esc(lwKelas().filter(k => !D.some(d => d.kelas === k)).join(', ') || '–') : ''}</p></div>`;
  if($('#waliOpen'))$('#waliOpen').onclick=waliOpen;
  $('#lwPres') && ($('#lwPres').onclick = () => lwPresentasi(0));
  $('#lwSp') && ($('#lwSp').onclick=lwBukaSarpras);
  el.querySelectorAll('[data-lwprint]').forEach(b=>b.onclick=()=>{const d=lwData().find(x=>x.kelas===b.dataset.lwprint);if(d)lwCetakValidasi(d);});
  $('#lwIsi') && ($('#lwIsi').onclick = () => lwForm());
  el.querySelectorAll('[data-lwedit]').forEach(b=>b.onclick=()=>lwForm(b.dataset.lwedit));
  el.querySelectorAll('[data-lwdel]').forEach(b=>b.onclick=async()=>{
    if(!penuh)return;const d=lwData().find(x=>x.kelas===b.dataset.lwdel);if(!d)return;
    if(!await ask('Hapus laporan kelas '+d.kelas+'?','Laporan disembunyikan dari LIMATA dan presentasi. Jawaban asli Google Form tetap utuh. Jawaban yang sama tidak akan diimpor ulang; jawaban baru dapat masuk. Bisa dipulihkan melalui Urungkan.','Hapus laporan'))return;
    simpanBaris('lapWali',[{...d._r,hapus:'1'}],'hapus laporan wali kelas '+d.kelas);render();
  });
  $('#lwCetak') && ($('#lwCetak').onclick = () => pratinjau('Bahan rapat laporan wali kelas', lwSlides().map(s => halaman(`<div class="lw-cetak">${s.html}</div>`, true))));
  $('#lwNotul') && ($('#lwNotul').onclick = () => pratinjau('Catatan rapat per kelas', [halaman(`${kopImg()}<p class="jd">CATATAN RAPAT — KONDISI KELAS</p><p class="jd" style="margin-bottom:3mm">SEMESTER ${esc((cfg('sem') || '').toUpperCase())} TAHUN PELAJARAN ${esc(cfg('tp') || '')}</p><table class="bt" style="font-size:10.5pt"><thead><tr><th style="width:18mm">Kelas</th><th style="width:45mm">Wali kelas</th><th>Catatan / tindak lanjut rapat</th></tr></thead><tbody>${D.map(d => `<tr><td class="c">${esc(d.kelas)}</td><td>${esc(d.wali || '')}</td><td style="white-space:pre-wrap">${esc(d.catatanRapat || '')}</td></tr>`).join('')}</tbody></table>${ttdKepsek()}`)]));
  const simpanImpor = (L, diam) => { if (!L.length) { diam || toast('Tidak ada baris dengan kolom "Kelas" yang terbaca'); return; } const [tp, sem] = lwSemester().split('|'), lama = Object.fromEntries(lwData().map(d => [d.kelas, d])), raw = Object.fromEntries(lwRaw().map(r=>[r.kelas,r])), bersih = d => { const x = JSON.parse(JSON.stringify(Object.assign({}, d, { _r: 0, catatanRapat: 0 }))); return JSON.stringify(Object.keys(x).filter(k => !['_r', 'catatanRapat'].includes(k)).sort().map(k => [k, x[k]])); };
    L=L.filter(d=>!lwSkipImpor(raw[d.kelas],d));
    if (diam) L = L.filter(d => !lama[d.kelas] || bersih(lama[d.kelas]) !== bersih(d)); if (!L.length) { LW_ST = '· sudah terbaru (dicek ' + new Date().toTimeString().slice(0, 5) + ')'; $('#lwSt') && ($('#lwSt').textContent = LW_ST); return; }
    LW_ST = '· diperbarui ' + new Date().toTimeString().slice(0, 5); simpanBaris('lapWali', L.map(d => ({ id: `${tp}|${sem}|${d.kelas}`, tp, sem, kelas: d.kelas, data: JSON.stringify(d), catatan: (lama[d.kelas] || {}).catatanRapat || '', hapus: '' })), 'impor laporan wali kelas'); render(); toast(`${L.length} kelas ${diam ? 'baru/berubah dari Google Form' : 'diimpor'}: ${L.map(d => d.kelas).join(', ')}`, true); };
  const tarik = diam => api('lapWaliTarik').then(r => { if (!r.ok) throw Error(r.error); simpanImpor(lwParse(r.aoa), diam); if (!diam) toast(`Jawaban dibaca dari "${r.nama}". Edit dan laporan yang dihapus tetap dilindungi.`, true); LW_TARIK = Date.now(); }).catch(e => { LW_ST = '· gagal mengambil'; $('#lwSt') && ($('#lwSt').textContent = LW_ST); diam ? toast(e.message) : dialog(`<h2>Belum bisa mengambil</h2><p>${esc(e.message)}</p>`); });
  $('#lwTarik') && ($('#lwTarik').onclick = () => cfg('lwFormSheet') ? (toast('Mengambil jawaban Google Form…'), tarik(false)) : $('#lwSam').click());
  $('#lwSam') && ($('#lwSam').onclick = ev => { ev.preventDefault(); dialog(`<h2>Sambungkan Google Form</h2><p class="small">1. Buka Google Form laporan wali kelas → tab <b>Jawaban</b> → <b>Tautkan ke Spreadsheet</b> / <b>Lihat di Spreadsheet</b>.<br>2. Di spreadsheet itu klik <b>Bagikan</b>, tambahkan akun sekolah <b>${esc(cfg('akunSekolah') || 'sistemintegrasismpn5tgr@gmail.com')}</b> sebagai <b>Pelihat</b>.<br>3. Salin link spreadsheet dari address bar, tempel di bawah.</p><label class="f">Link spreadsheet jawaban form<input id="lwU" value="${esc(cfg('lwFormSheet') || '')}" placeholder="https://docs.google.com/spreadsheets/d/..."></label><div class="btns" style="justify-content:flex-end;margin-top:8px"><button class="btn pri" id="lwUOk">Simpan &amp; ambil data</button></div>`, close => {
    $('#lwUOk').onclick = () => { const u = $('#lwU').value.trim(); if (!/[-\w]{25,}/.test(u)) { toast('Link spreadsheet belum benar'); return; } simpanBaris('config', [{ id: 'lwFormSheet', value: u }], 'sambungkan Google Form laporan wali'); close(); render(); setTimeout(() => (toast('Mengambil jawaban Google Form…'), tarik(false)), 1500); }; }); });
  if (penuh && cfg('lwFormSheet') && !BELUM.has(S.d.lapWali) && Date.now() - LW_TARIK > 120000) { LW_TARIK = Date.now(); tarik(true); }
  $('#lwImp') && ($('#lwImp').onclick = () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.xlsx,.xls,.csv'; i.onchange = async () => { const f = i.files[0]; if (!f) return; try { const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' }), ws = wb.Sheets[wb.SheetNames[0]]; simpanImpor(lwParse(XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' }))); } catch (e) { toast('Gagal membaca file: ' + e.message); } }; i.click(); });
  $('#lwTempel') && ($('#lwTempel').onclick = () => dialog(`<h2>Tempel dari Google Sheet</h2><p class="small mut">Di Google Sheet jawaban form: klik kotak pojok kiri atas (pilih semua) → Ctrl+C, lalu tempel di sini (Ctrl+V).</p><textarea id="lwT" rows="10" style="width:100%"></textarea><div class="btns" style="justify-content:flex-end;margin-top:8px"><button class="btn pri" id="lwTOk">Impor</button></div>`, close => {
    $('#lwTOk').onclick = () => { const t = $('#lwT').value; if (!t.trim()) return; const wb = XLSX.read(t, { type: 'string', raw: true }), ws = wb.Sheets[wb.SheetNames[0]]; close(); simpanImpor(lwParse(XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' }))); }; }));
};

/* Rekap sarpras hanya berisi data sarana, bukan catatan pribadi siswa. */
const lwSarprasBoleh=()=>has('Admin Sistem','Kepala Sekolah','Kurikulum','Sarpras');
const lwSarprasStatus=v=>{const n=String(v||'').trim().toLowerCase();return n==='baik'?'Baik':n==='perlu perbaikan'?'Perlu perbaikan':n==='tidak ada'?'Tidak ada':n?'Perlu klarifikasi':'Belum diisi';};
const lwSarprasNihil=s=>/^(tidak ada|nihil|tidak|tdk ada|tidak perlu|tidak ada kebutuhan|[-–—]+)\.?$/i.test(s.trim());
function lwSarprasRows(kelas,laporan){
  const by=new Map((laporan||[]).map(d=>[String(d.kelas),d]));
  return [...new Set([...(kelas||[]).map(String),...by.keys()])].filter(Boolean).sort(sortKelas).map(k=>{
    const d=by.get(k), kondisi=d?LW_SARANA.map(n=>[n,lwSarprasStatus((d.kondisiSarana||{})[n])]):[];
    const asli=String(d?.kebutuhanSarpras||'').trim(), kebutuhan=asli&&!lwSarprasNihil(asli);
    const perbaikan=kondisi.filter(x=>x[1]==='Perlu perbaikan').map(x=>x[0]),tidakAda=kondisi.filter(x=>x[1]==='Tidak ada').map(x=>x[0]),belum=kondisi.filter(x=>['Belum diisi','Perlu klarifikasi'].includes(x[1])).map(x=>x[0]);
    return {kelas:k,lapor:!!d,perbaikan,tidakAda,belum,asli,perlu:!!(perbaikan.length||tidakAda.length||kebutuhan)};
  });
}
const lwSarprasCols=['Kelas','Perlu perbaikan','Tidak tersedia','Kebutuhan tambahan (jawaban asli)','Kondisi belum lengkap','Status laporan'];
function lwSarprasCells(r){return [r.kelas,r.perbaikan.join('; '),r.tidakAda.join('; '),r.asli,r.belum.join('; '),!r.lapor?'Belum melapor':r.perlu?'Ada kebutuhan':r.belum.length||!r.asli?'Perlu konfirmasi':'Tidak ada kebutuhan dilaporkan'];}
function lwSarprasRingkas(R){return LW_SARANA.map(n=>[n,R.filter(r=>r.perbaikan.includes(n)).length,R.filter(r=>r.tidakAda.includes(n)).length]).filter(x=>x[1]||x[2]);}
function lwSpTabel(H,R){return '<table class="bt"><thead><tr>'+H.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+ (R.map(r=>'<tr>'+r.map(x=>'<td style="text-align:left;white-space:pre-wrap;overflow-wrap:anywhere">'+esc(x===''?'—':x)+'</td>').join('')+'</tr>').join('')||'<tr><td colspan="'+H.length+'">Belum ada data.</td></tr>')+'</tbody></table>';}
const lwSpH=['Jenis sarana','Kelas perlu perbaikan','Kelas tidak tersedia'];
async function lwBukaSarpras(){
  if(!lwSarprasBoleh()||S.as){toast('Rekap hanya untuk akun berwenang.');return;}
  let data;try{toast('Memuat rekap sarpras…');data=await api('lapWaliSarpras');if(!data.ok)throw Error(data.error||'Server belum mendukung rekap sarpras');}catch(e){dialog('<h2>Rekap belum dapat dimuat</h2><p>'+esc(e.message)+'</p><p class="small">Pastikan Code.gs terbaru telah diterapkan.</p>');return;}
  const R=lwSarprasRows(data.kelas,data.laporan),period='Semester '+data.sem+' · TP '+data.tp;
  const sel=()=>R.filter(r=>($('#lwSpAng').value==='semua'||lwAngkatan(r.kelas)===$('#lwSpAng').value)&&($('#lwSpFilter').value==='semua'||($('#lwSpFilter').value==='perlu'?r.perlu:!r.lapor)));
  const hasil=L=>lwSpTabel(lwSarprasCols,L.map(lwSarprasCells))+'<h3>Rekap per jenis sarana</h3><p class="small">Angka menunjukkan jumlah kelas, bukan unit barang.</p>'+lwSpTabel(lwSpH,lwSarprasRingkas(L));
  dialog('<h2 data-wide>Rekap kebutuhan sarpras kelas</h2><p>'+esc(period)+' · '+R.filter(r=>r.lapor).length+'/'+R.length+' kelas melapor · '+R.filter(r=>r.perlu).length+' kelas ada kebutuhan</p><p class="note small">Sumber: laporan wali kelas tersimpan. Jumlah mengikuti jawaban asli. Catatan rapat umum tidak diteruskan otomatis.</p><div class="btns"><label class="f">Angkatan<select id="lwSpAng">'+optHtml([['semua','Semua angkatan'],['7','Kelas 7'],['8','Kelas 8'],['9','Kelas 9']],'semua')+'</select></label><label class="f">Tampilkan<select id="lwSpFilter">'+optHtml([['semua','Semua kelas'],['perlu','Ada kebutuhan'],['belum','Belum melapor']],'semua')+'</select></label><button class="btn" id="lwSpPrint">Cetak F4</button><button class="btn" id="lwSpExcel">Unduh Excel</button></div><div id="lwSpBody" class="scroll" style="margin-top:10px;max-height:50vh"></div>',close=>{
    const tampil=()=>{$('#lwSpBody').innerHTML=hasil(sel());};$('#lwSpAng').onchange=tampil;$('#lwSpFilter').onchange=tampil;tampil();
    $('#lwSpPrint').onclick=()=>{const L=sel();close();pratinjau('Rekap kebutuhan sarpras kelas',[halaman(kopImg()+'<p class="jd">REKAP KEBUTUHAN SARANA DAN PRASARANA KELAS</p><p class="jd">'+esc(period)+'</p>'+hasil(L)+'<p>Rekap kebutuhan, bukan persetujuan pengadaan.</p>'+ttdDua('Mengetahui,<br>Kepala Sekolah,',cfg('kepsek'),cfg('nipKepsek'),esc(cfg('kota')||'Tangerang')+', '+tglHariIni()+'<br>Wakasek Sarpras,',penanggung('Sarpras').nama,penanggung('Sarpras').nip),true)]);};
    $('#lwSpExcel').onclick=()=>{const L=sel(),wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([lwSarprasCols,...L.map(lwSarprasCells)]),'Per kelas');XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([lwSpH,...lwSarprasRingkas(L)]),'Per jenis sarana');saveFile('Rekap kebutuhan sarpras.xlsx',xlsxBlob(wb));};
  });
}
/* Cetak laporan untuk validasi tanda tangan basah. */
function lwCetakValidasi(d){
  const w=waliOf(d.kelas)||{}, field=(n,x)=>[n,x==null||x===''?'Belum diisi':x],grid=(a,keys)=>keys.map(k=>k+': '+((a||{})[k]||'Belum diisi')).join('\n');
  const rap=LW_RAPOR.map(([k,n])=>n+': '+((d.rapor||{})[k]||'Belum diisi')).join('\n');
  const rows=[['Jumlah siswa awal (L/P)',[d.awalL??'—',d.awalP??'—'].join(' / ')],['Jumlah siswa akhir (L/P)',[d.akhirL??'—',d.akhirP??'—'].join(' / ')],['Mutasi masuk (L/P)',[d.masukL??'—',d.masukP??'—'].join(' / ')],['Mutasi keluar (L/P)',[d.keluarL??'—',d.keluarP??'—'].join(' / ')],['Keterangan mutasi',d.catMutasi],['Ketidakhadiran tinggi',d.absen],['Kondisi akademik',lwAkademik(d)],['Mapel belum masuk',d.mapelBelum],['Belum mencapai KKTP',d.kktp],['Kondisi kelas',grid(d.kondisiKelas,LW_KONDISI)],['Perhatian khusus',d.perhatian],['Kasus perlu keputusan rapat',d.kasus],['Perkembangan positif',d.positif],['Prestasi',d.prestasi],['Kelengkapan rapor',rap],['Kendala rapor',d.raporKet],['Respons orang tua',d.responsOrtu],['Kendala komunikasi',d.kendalaKomunikasi],['Kondisi sarana',grid(d.kondisiSarana,LW_SARANA)],['Kebutuhan sarpras',d.kebutuhanSarpras],['Kendala utama',d.kendala],['Rencana semester genap',d.rencanaGenap],['Dukungan bidang',d.dukunganBidang],['Usulan rapat',d.usulan],['Catatan hasil rapat',d.catatanRapat]].map(x=>field(...x));
  pratinjau('Laporan wali kelas '+d.kelas,[halaman(kopImg()+'<p class="jd">LAPORAN WALI KELAS DAN HASIL RAPAT</p><p class="jd">SEMESTER '+esc(cfg('sem'))+' · TAHUN PELAJARAN '+esc(cfg('tp'))+'</p><p><b>Kelas: </b>'+esc(d.kelas)+'<br><b>Wali kelas: </b>'+esc(lwNama(d.wali)||w.nama||'')+'</p>'+lwSpTabel(['Aspek','Uraian laporan'],rows)+'<p>Dengan tanda tangan ini, wali kelas memeriksa dan memvalidasi isi laporan di atas.</p><div style="break-inside:avoid;page-break-inside:avoid;text-align:right;margin-top:8mm"><div style="display:inline-block;text-align:center;min-width:75mm">'+esc(cfg('kota')||'Tangerang')+', '+tglHariIni()+'<br>Wali Kelas '+esc(d.kelas)+'<br><br><br><br><b><u>'+esc(lwNama(d.wali)||w.nama||'................................')+'</u></b><br>NIP. '+esc(d.nip||w.nip||'................................')+'</div></div>')]);
}


/* Laporan hasil rapat per bidang — keputusan yang diteruskan dipilih pengelola, bukan menyalin catatan pribadi otomatis. */
const lwTlKelola=()=>has('Admin Sistem','Kepala Sekolah','Kurikulum');
const lwTlBoleh=()=>lwTlKelola()||has(...LW_BIDANG);
const LW_TL_ST=['Belum ditindaklanjuti','Dalam proses','Selesai'];
let LW_TL_DATA=null,LW_TL_BUSY=false;
async function lwTlMuat(){
  if(!lwTlBoleh()||S.as)return;
  LW_TL_BUSY=true;LW_TL_DATA=null;render();
  try{const r=await api('lwTindakList');if(!r.ok)throw Error(r.error);LW_TL_DATA={...r,uid:S.id};}
  catch(e){LW_TL_DATA={error:e.message,uid:S.id};}
  finally{LW_TL_BUSY=false;if(cur==='lw-tindak')render();}
}
const lwTlH=['Kelas','Bidang tujuan','Keputusan / tindak lanjut','Penanggung jawab','Target','Status','Hasil pelaksanaan'];
const lwTlCells=x=>[x.kelas,x.bidang,x.keputusan,x.pj,x.target,x.status,x.hasil];
function lwTlExcel(L,d){const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([lwTlH,...L.map(lwTlCells)]),'Tindak lanjut');saveFile('Hasil rapat wali kelas '+d.sem+'.xlsx',xlsxBlob(wb));}
function lwTlCetak(L,d,bidang){pratinjau('Laporan tindak lanjut hasil rapat',[halaman(kopImg()+'<p class="jd">LAPORAN HASIL RAPAT WALI KELAS</p><p class="jd">'+esc(bidang==='semua'?'SELURUH BIDANG':bidang.toUpperCase())+'</p><p class="jd">'+esc('Semester '+d.sem+' · TP '+d.tp)+'</p>'+lwSpTabel(lwTlH,L.map(lwTlCells))+ttdKepsek(),true)]);}
VIEWS['lw-tindak']=el=>{
  if(!lwTlBoleh()||S.as){el.innerHTML='<div class="sheet"><p>Rekap tersedia pada akun bidang yang berwenang, bukan mode pratinjau.</p></div>';return;}
  const d=LW_TL_DATA&&LW_TL_DATA.uid===S.id?LW_TL_DATA:null;
  if(!d){el.innerHTML='<div class="sheet"><h2>Tindak lanjut rapat wali kelas</h2><p>'+ (LW_TL_BUSY?'Memuat data…':'Pilih Muat laporan untuk melihat keputusan rapat.')+'</p><button class="btn pri" id="ltMuat" '+(LW_TL_BUSY?'disabled':'')+'>Muat laporan</button></div>';$('#ltMuat').onclick=lwTlMuat;return;}
  if(d.error){el.innerHTML='<div class="sheet"><h2>Tindak lanjut rapat</h2><p class="note warn">'+esc(d.error)+'</p><button class="btn" id="ltMuat">Coba lagi</button></div>';$('#ltMuat').onclick=lwTlMuat;return;}
  const bidang=lwTlKelola()?LW_BIDANG:LW_BIDANG.filter(x=>has(x)), rows=d.rows||[], filter=()=>rows.filter(x=>($('#ltB').value==='semua'||x.bidang===$('#ltB').value)&&($('#ltS').value==='semua'||x.status===$('#ltS').value)&&($('#ltK').value==='semua'||x.kelas===$('#ltK').value));
  el.innerHTML='<div class="sheet"><span class="pill">Hasil rapat wali kelas · '+esc(d.sem+' '+d.tp)+'</span><p>Keputusan yang diteruskan kepada bidang terkait. Bidang mengisi hasil pelaksanaan dan statusnya.</p><div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px">'+LW_TL_ST.map(s=>'<div class="stat"><b>'+rows.filter(x=>x.status===s).length+'</b><span>'+esc(s)+'</span></div>').join('')+'</div><div class="btns" style="margin:12px 0">'+(lwTlKelola()?'<button class="btn pri" id="ltNew">+ Teruskan keputusan rapat</button>':'')+'<button class="btn" id="ltReload">Muat ulang</button><button class="btn" id="ltPrint">Cetak F4</button><button class="btn" id="ltExcel">Unduh Excel</button>'+(has('Sarpras','Admin Sistem','Kurikulum','Kepala Sekolah')?'<button class="btn" id="ltSp">Rekap Sarpras</button>':'')+'</div><div class="row"><label class="f">Bidang<select id="ltB">'+optHtml([['semua','Semua bidang saya'],...bidang],'semua')+'</select></label><label class="f">Kelas<select id="ltK">'+optHtml([['semua','Semua kelas'],...d.kelas.slice().sort(sortKelas)],'semua')+'</select></label><label class="f">Status<select id="ltS">'+optHtml([['semua','Semua status'],...LW_TL_ST],'semua')+'</select></label></div><div id="ltBody" class="scroll" style="margin-top:10px;max-height:55vh"></div></div>';
  const tampil=()=>{const L=filter();$('#ltBody').innerHTML='<table><thead><tr>'+lwTlH.map(h=>'<th>'+esc(h)+'</th>').join('')+'<th>Aksi</th></tr></thead><tbody>'+(L.map(x=>'<tr>'+lwTlCells(x).map(c=>'<td style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(c||'—')+'</td>').join('')+'<td><button class="btn sm" data-ltid="'+esc(x.id)+'">Buka / tindak</button></td></tr>').join('')||'<tr><td colspan="8">Belum ada keputusan yang diteruskan untuk pilihan ini.</td></tr>')+'</tbody></table>';$('#ltBody').querySelectorAll('[data-ltid]').forEach(b=>b.onclick=()=>lwTlForm(rows.find(x=>x.id===b.dataset.ltid),d));};
  ['ltB','ltK','ltS'].forEach(k=>$('#'+k).onchange=tampil);tampil();
  $('#ltNew')&&($('#ltNew').onclick=()=>lwTlForm(null,d));$('#ltReload').onclick=lwTlMuat;$('#ltPrint').onclick=()=>lwTlCetak(filter(),d,$('#ltB').value);$('#ltExcel').onclick=()=>lwTlExcel(filter(),d);$('#ltSp')&&($('#ltSp').onclick=lwBukaSarpras);
};
function lwTlForm(x,d){
  const kelola=lwTlKelola(),o=x||{id:uid('lwt'),kelas:'',bidang:'',keputusan:'',pj:'',target:'',status:LW_TL_ST[0],hasil:'',versi:''},ro=kelola?'':' disabled';
  const input=(id,label,val,type='text',dis='')=>'<label class="f">'+label+'<input id="'+id+'" type="'+type+'" value="'+esc(val||'')+'"'+dis+'></label>';
  const area=(id,label,val,dis='')=>'<label class="f">'+label+'<textarea id="'+id+'" rows="4"'+dis+'>'+esc(val||'')+'</textarea></label>';
  dialog('<h2>'+ (x?'Tindak lanjut keputusan':'Teruskan keputusan rapat')+'</h2><p class="note small">Hanya tuliskan keputusan yang boleh dibagikan kepada bidang tujuan. Jangan menyalin detail konseling atau data pribadi yang tidak diperlukan.</p><div class="grid2"><label class="f">Kelas<select id="ltFK"'+(x?' disabled':'')+'>'+optHtml(['',...d.kelas.slice().sort(sortKelas)],o.kelas)+'</select></label><label class="f">Bidang tujuan<select id="ltFB"'+(x?' disabled':'')+'>'+optHtml(['',...LW_BIDANG],o.bidang)+'</select></label>'+input('ltFP','Penanggung jawab',o.pj,'text',ro)+input('ltFT','Target waktu',o.target,'date',ro)+'</div>'+area('ltFD','Keputusan / tindak lanjut yang disampaikan',o.keputusan,ro)+(x?'<label class="f">Status<select id="ltFS">'+optHtml(LW_TL_ST,o.status)+'</select></label>'+area('ltFH','Hasil pelaksanaan',o.hasil):'')+'<div class="btns" style="margin-top:10px"><button class="btn pri" id="ltSave">'+(x?'Simpan perubahan':'Teruskan ke bidang')+'</button>'+(x&&kelola&&o.status===LW_TL_ST[0]?'<button class="btn" id="ltCancel">Batalkan keputusan</button>':'')+'<button class="btn" id="ltClose">Tutup</button></div>',close=>{
    const simpan=async hapus=>{const row={...o,kelas:$('#ltFK').value,bidang:$('#ltFB').value,pj:$('#ltFP').value.trim(),target:$('#ltFT').value,keputusan:$('#ltFD').value.trim(),status:$('#ltFS')?.value||LW_TL_ST[0],hasil:$('#ltFH')?.value.trim()||'',hapus:hapus?'1':''};
      if(!row.kelas||!row.bidang||!row.pj||!row.keputusan){toast('Isi kelas, bidang, penanggung jawab dan keputusan');return;}if(row.status==='Selesai'&&!row.hasil){toast('Isi hasil pelaksanaan');return;}
      $('#ltSave').disabled=true;$('#ltCancel')&&($('#ltCancel').disabled=true);
      try{const r=await api('lwTindakSimpan',{row});if(!r.ok)throw Error(r.error);close();toast('Keputusan tersimpan di server',true);await lwTlMuat();}catch(e){toast(e.message);$('#ltSave')&&($('#ltSave').disabled=false);$('#ltCancel')&&($('#ltCancel').disabled=false);}
    };
    $('#ltSave').onclick=()=>simpan(false);$('#ltClose').onclick=close;$('#ltCancel')&&($('#ltCancel').onclick=async()=>{if(await ask('Batalkan keputusan?','Keputusan belum ditindaklanjuti akan disembunyikan dari laporan bidang.','Batalkan'))simpan(true);});
  });
}

/* Form edit mengikuti struktur Google Form semester ganjil 2026/2027. */
function lwForm(kelasAwal) {
  if(!can('lapWali'))return;
  const penuh=has('Kurikulum','Kepala Sekolah','Admin Sistem'), kls=penuh?lwKelas():live('rombel').filter(r=>r.tp===tpAktif()&&r.waliId===S.id).map(r=>r.nama);
  if(!kls.length){toast('Anda belum tercatat sebagai wali kelas');return;}
  const k0=kls.includes(kelasAwal)?kelasAwal:kls[0], raw=lwRaw().find(r=>r.kelas===k0), d=raw?lwJSON(raw):{}, wk=waliOf(k0);
  const section=t=>`<h3 style="grid-column:1/-1;margin:12px 0 0;border-bottom:1px solid #ddd;padding-bottom:5px">${t}</h3>`;
  const area=(k,l,ph='')=>`<label class="f" style="grid-column:1/-1">${l}<textarea data-lw="${k}" rows="3" placeholder="${esc(ph)}">${esc(d[k]||'')}</textarea></label>`;
  const sel=(k,l,opts,v)=>`<label class="f">${l}<select data-lw="${k}">${optHtml(['',...opts],v??d[k]??'')}</select></label>`;
  const grid=(k,l,items,opts)=>`<div style="grid-column:1/-1"><b>${l}</b><div class="grid2">${items.map(it=>{const [key,label]=Array.isArray(it)?it:[it,it];return `<label class="f">${label}<select data-lwg="${k}" data-key="${esc(key)}">${optHtml(['',...opts],(d[k]||{})[key]||'')}</select></label>`}).join('')}</div></div>`;
  const multi=(k,l,opts)=>{const vals=String(d[k]||'').split(/,|\n/).map(v=>v.trim()).filter(Boolean),other=vals.filter(v=>!opts.includes(v));return `<div style="grid-column:1/-1"><b>${l}</b><div class="pick" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">${opts.map(v=>`<label><input type="checkbox" data-lwm="${k}" value="${esc(v)}" ${vals.includes(v)?'checked':''}> <span>${esc(v)}</span></label>`).join('')}</div>${k==='mapelBelum'?`<label class="f">Yang lain<input data-lwother="${k}" value="${esc(other.join(', '))}"></label>`:''}</div>`;};
  dialog(`<h2 data-wide>Laporan wali kelas · sesuai Google Form</h2>${raw&&raw.hapus==='1'?'<p class="note warn">Laporan sebelumnya dihapus. Simpan untuk mengaktifkan kembali.</p>':''}<div class="grid2" style="gap:10px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"><label class="f">Kelas<select id="lwK">${optHtml(kls,k0)}</select></label><label class="f">Wali kelas<input data-lw="wali" value="${esc(lwNama(d.wali)||(wk&&wk.nama)||'')}"></label>
    ${section('Data siswa')}${[['akhirL','L akhir'],['akhirP','P akhir'],['masukL','L masuk'],['masukP','P masuk'],['keluarL','L keluar'],['keluarP','P keluar']].map(([k,l])=>`<label class="f">${l}<input data-lwn="${k}" type="number" min="0" step="1" value="${esc(d[k]??'')}"></label>`).join('')}
    ${area('catMutasi','Keterangan mutasi','Nama – tanggal – keterangan')}
    ${section('Kehadiran dan akademik')}${area('absen','Ketidakhadiran tinggi','Nama – S/I/A – tindak lanjut. Tulis Tidak ada jika nihil.')}${sel('akademik','Kondisi akademik',['Baik','Cukup','Perlu peningkatan'],lwAkademik(d))}${multi('mapelBelum','Mapel belum masuk (kosongkan jika lengkap)',LW_MAPEL)}${area('kktp','Belum mencapai KKTP','Nama – mapel – status remedial. Tulis Tidak ada jika nihil.')}
    ${section('Karakter dan prestasi')}${grid('kondisiKelas','Kondisi kelas',LW_KONDISI,['Baik','Cukup','Perlu peningkatan'])}${area('perhatian','Perhatian khusus','Nama – masalah – penanganan – status. Tulis Tidak ada jika nihil.')}${area('kasus','Kasus perlu keputusan rapat','Tuliskan hanya kasus yang belum selesai')}${area('positif','Perkembangan positif')}${area('prestasi','Prestasi','Nama – jenis – tingkat – peringkat')}
    ${section('Kesiapan rapor')}${grid('rapor','Kelengkapan rapor',LW_RAPOR.map(([k,l])=>[k,l]),['Sudah','Belum'])}${area('raporKet','Kendala rapor')}
    ${section('Orang tua dan sarpras')}${sel('responsOrtu','Respons orang tua',['Sangat kooperatif','Kooperatif','Kurang kooperatif','Belum dapat dinilai'])}${area('kendalaKomunikasi','Kendala komunikasi')}${grid('kondisiSarana','Kondisi sarana',LW_SARANA,['Baik','Perlu perbaikan','Tidak ada'])}${area('kebutuhanSarpras','Kebutuhan sarpras','Jenis – jumlah – kondisi')}
    ${section('Evaluasi')}${area('kendala','Kendala utama')}${area('rencanaGenap','Rencana semester genap')}${multi('dukunganBidang','Dukungan bidang',LW_BIDANG)}${area('usulan','Usulan rapat')}
    ${penuh?`<h3 style="grid-column:1/-1">Catatan rapat (internal LIMATA)</h3><label class="f" style="grid-column:1/-1"><textarea id="lwNote" rows="3">${esc(raw?.catatan||'')}</textarea></label>`:''}</div>
    <p class="small mut">Suntingan LIMATA tidak mengubah jawaban asli Google Form. Jawaban baru dari wali kelas dapat memperbarui laporan.</p><div class="btns" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="lwX">Batal</button><button class="btn pri" id="lwOk">Simpan</button></div>`,close=>{
    $('#lwK').onchange=e=>{close();lwForm(e.target.value);};$('#lwX').onclick=close;
    $('#lwOk').onclick=()=>{const o={...d,kelas:k0,rapor:{},kondisiKelas:{},kondisiSarana:{},_lwManual:true};delete o._r;delete o.catatanRapat;
      $$('[data-lw]').forEach(i=>o[i.dataset.lw]=i.value.trim());
      for(const i of $$('[data-lwn]')){if(i.value!==''&&(!Number.isInteger(+i.value)||+i.value<0)){toast('Jumlah siswa harus bilangan bulat tidak negatif');return;}o[i.dataset.lwn]=i.value===''?'':+i.value;}
      $$('[data-lwg]').forEach(i=>o[i.dataset.lwg][i.dataset.key]=i.value);
      for(const k of ['mapelBelum','dukunganBidang']){const vals=$$('[data-lwm="'+k+'"]:checked').map(i=>i.value);const other=$('[data-lwother="'+k+'"]');if(other&&other.value.trim())vals.push(other.value.trim());o[k]=vals.join(', ');}
      const [tp,sem]=lwSemester().split('|'), catatan=penuh?$('#lwNote').value:raw?.catatan||'';close();simpanBaris('lapWali',[{id:raw?.id||`${tp}|${sem}|${k0}`,tp,sem,kelas:k0,data:JSON.stringify(o),catatan,hapus:''}],'laporan wali kelas '+k0);render();};
  });
}
/* ---------- ringkasan & slide ---------- */
function lwRingkas(L) { const s = k => L.reduce((a, d) => a + (+d[k] || 0), 0), n = k => L.reduce((a, d) => a + lwBaris(d[k]).length, 0);
  const mapel = {}; L.forEach(d => String(d.mapelBelum || '').split(/,|\n/).map(x => x.trim()).filter(x => x && !/^(tidak|-)/i.test(x)).forEach(m => mapel[m] = (mapel[m] || 0) + 1));
  return { kelas: L.length, awal: s('awalL') + s('awalP'), akhir: s('akhirL') + s('akhirP'), akhirL: s('akhirL'), akhirP: s('akhirP'), masuk: s('masukL') + s('masukP'), keluar: s('keluarL') + s('keluarP'), absen: n('absen'), kktp: n('kktp'), perhatian: n('perhatian'), kasus: n('kasus'), prestasi: n('prestasi'), pramuka: n('pramuka'),
    nilaiBelum: L.filter(d => (d.rapor||{}).nilai==='Belum').map(d => d.kelas), kokuBelum: L.filter(d => (d.rapor||{}).koku==='Belum').map(d => d.kelas), ekskulBelum: L.filter(d => (d.rapor||{}).ekskul==='Belum').map(d => d.kelas),
    rapor: LW_RAPOR.map(([k, l]) => [l, L.filter(d => lwSiap((d.rapor || {})[k])).length]), mapel: Object.entries(mapel).sort((a, b) => b[1] - a[1]) }; }
const lwBar = (label, v, max, warna) => `<div class="lw-bar"><span>${esc(label)}</span><div><i style="width:${max ? Math.round(v / max * 100) : 0}%;background:${warna || '#9b8ce0'}"></i></div><b>${v}</b></div>`;
function lwRingkasHTML(judul, sub, L, tabelKelas) { const R = lwRingkas(L), maxK = Math.max(1, ...L.map(d => Math.max(lwBaris(d.absen).length, lwBaris(d.kktp).length, lwBaris(d.perhatian).length, lwBaris(d.kasus).length)));
  const kartu = (v, l, c) => `<div class="lw-k ${c || ''}"><b>${v}</b><span>${l}</span></div>`;
  return `<div class="lw-judul"><h1>${esc(judul)}</h1><p>${esc(sub)}</p></div>
   <div class="lw-kartu">${kartu(R.akhir, `siswa (L ${R.akhirL} · P ${R.akhirP})`)}${kartu(`+${R.masuk} / −${R.keluar}`, 'mutasi masuk / keluar')}${kartu(R.absen, 'siswa ketidakhadiran tinggi', R.absen ? 'w' : '')}${kartu(R.kktp, 'siswa belum mencapai KKTP', R.kktp ? 'w' : '')}${kartu(R.perhatian, 'perlu perhatian khusus', R.perhatian ? 'w' : '')}${kartu(R.kasus, 'kasus khusus', R.kasus ? 'b' : '')}${kartu(R.prestasi, 'prestasi', 'ok')}</div>
   <div class="lw-2"><div><h3>Kesiapan rapor (${R.kelas} kelas)</h3>${R.rapor.map(([l, v]) => lwBar(l, v, R.kelas, v === R.kelas ? '#7cc4a0' : '#f0b37e')).join('')}
     <p class="small">${R.nilaiBelum.length ? `Nilai belum lengkap: <b>${esc(R.nilaiBelum.join(', '))}</b>` : 'Tidak ada kelas yang melaporkan nilai belum siap.'}${R.kokuBelum.length ? `<br>Kokurikuler belum selesai: <b>${esc(R.kokuBelum.join(', '))}</b>` : ''}${R.ekskulBelum.length ? `<br>Nilai ekskul belum masuk: <b>${esc(R.ekskulBelum.join(', '))}</b>` : ''}</p>
     ${R.mapel.length ? `<h3>Mapel paling sering belum masuk</h3>${R.mapel.slice(0, 6).map(([m, v]) => lwBar(m, v, R.mapel[0][1], '#e89a9a')).join('')}` : ''}</div>
    <div>${tabelKelas ? `<h3>Perbandingan kelas</h3><table class="lw-t"><thead><tr><th>Kelas</th><th>Siswa</th><th>Absen</th><th>KKTP</th><th>Perhatian</th><th>Kasus</th><th>Rapor</th></tr></thead><tbody>${L.map(d => { const siap = LW_RAPOR.filter(r => lwSiap((d.rapor || {})[r[0]])).length, sel = v => `<td class="${v >= 3 ? 'tinggi' : v ? 'ada' : ''}">${v}</td>`; return `<tr><td><b>${esc(d.kelas)}</b></td><td>${d.akhirL!==''&&d.akhirP!==''&&d.akhirL!=null&&d.akhirP!=null?+d.akhirL + +d.akhirP:'—'}</td>${sel(lwBaris(d.absen).length)}${sel(lwBaris(d.kktp).length)}${sel(lwBaris(d.perhatian).length)}${sel(lwBaris(d.kasus).length)}<td>${siap}/${LW_RAPOR.length}</td></tr>`; }).join('')}</tbody></table>`
      : `<h3>Sebaran per kelas</h3><div class="lw-sebar${L.length > 12 ? ' dua' : ''}">${L.map(d => lwBar(d.kelas, lwBaris(d.absen).length + lwBaris(d.kktp).length + lwBaris(d.perhatian).length + lwBaris(d.kasus).length, maxK * 4)).join('')}</div><p class="small mut">Jumlah entri laporan (absen + KKTP + perhatian + kasus); satu siswa dapat muncul lebih dari sekali.</p>`}</div></div>`; }
function lwKelasHTML(d) {
  const val=v=>v===undefined||v===null||v===''?'Belum diisi':esc(v);
  const field=(l,v)=>`<div style="margin:5px 0"><b>${l}:</b> <span style="white-space:pre-wrap;overflow-wrap:anywhere">${val(v)}</span></div>`;
  const grid=(l,keys,values)=>`<h3>${l}</h3>${keys.map(k=>field(Array.isArray(k)?k[1]:k,(values||{})[Array.isArray(k)?k[0]:k])).join('')}`;
  const panel=(l,html)=>`<div class="lw-list"><h3>${l}</h3>${html}</div>`;
  const total=(d.akhirL!==''&&d.akhirP!==''&&d.akhirL!=null&&d.akhirP!=null)?(+d.akhirL + +d.akhirP):'Belum diisi';
  return `<div class="lw-judul"><h1>Kelas ${esc(d.kelas)}</h1><p>Wali kelas: ${val(lwNama(d.wali))} · Jumlah siswa akhir: ${total}</p></div>
    <div class="lw-3">${panel('Data siswa',[['L akhir',d.akhirL],['P akhir',d.akhirP],['L masuk',d.masukL],['P masuk',d.masukP],['L keluar',d.keluarL],['P keluar',d.keluarP],['Keterangan mutasi',d.catMutasi]].map(([l,v])=>field(l,v)).join(''))}
    ${panel('Kehadiran dan akademik',field('Ketidakhadiran tinggi',d.absen)+field('Kondisi akademik',lwAkademik(d))+field('Mapel belum masuk',d.mapelBelum||'—')+field('Belum mencapai KKTP',d.kktp))}
    ${panel('Karakter dan prestasi',grid('Kondisi kelas',LW_KONDISI,d.kondisiKelas)+field('Perhatian khusus',d.perhatian)+field('Kasus perlu keputusan rapat',d.kasus)+field('Perkembangan positif',d.positif)+field('Prestasi',d.prestasi))}
    ${panel('Kesiapan rapor',grid('Kelengkapan rapor',LW_RAPOR.map(([k,l])=>[k,l]),d.rapor)+field('Kendala rapor',d.raporKet))}
    ${panel('Orang tua dan sarpras',field('Respons orang tua',d.responsOrtu)+field('Kendala komunikasi',d.kendalaKomunikasi)+grid('Kondisi sarana',LW_SARANA,d.kondisiSarana)+field('Kebutuhan sarpras',d.kebutuhanSarpras))}
    ${panel('Evaluasi',field('Kendala utama',d.kendala)+field('Rencana semester genap',d.rencanaGenap)+field('Dukungan bidang',d.dukunganBidang)+field('Usulan rapat',d.usulan))}</div>`;
}
function lwSlides() { const D = lwData(), S1 = [], ang = [...new Set(D.map(d => lwAngkatan(d.kelas)))].sort();
  S1.push({ judul: 'Sekolah', html: lwRingkasHTML(`Kondisi ${cfg('sekolah') || 'Sekolah'}`, `Laporan wali kelas · semester ${cfg('sem') || ''} ${cfg('tp') || ''} · ${D.length} dari ${lwKelas().length || D.length} kelas melapor`, D, false) });
  ang.forEach(a => { const L = D.filter(d => lwAngkatan(d.kelas) === a); S1.push({ judul: 'Kelas ' + a, html: lwRingkasHTML(`Angkatan kelas ${a}`, `${L.length} rombel`, L, true) });
    L.forEach(d => S1.push({ judul: d.kelas, kelas: d.kelas, html: lwKelasHTML(d) })); });
  S1.push({ judul: 'Catatan', html: `<div class="lw-judul"><h1>Catatan rapat</h1><p>Rangkuman tindak lanjut per kelas</p></div><table class="lw-t"><tbody>${D.map(d => `<tr><td style="width:70px"><b>${esc(d.kelas)}</b></td><td style="white-space:pre-wrap;text-align:left">${esc(d.catatanRapat || '–')}</td></tr>`).join('')}</tbody></table>` });
  return S1; }
/* Morph berbasis FLIP: kartu yang sama bergerak dari posisi sebelumnya, konten baru masuk halus. */
function lwMorphNodes(root) {
  const map = new Map(), slide = root.querySelector('.lw-slide');
  if (!slide) return map;
  const add = (key, el) => { if (el) map.set(key, el); };
  add('judul', slide.querySelector('.lw-judul'));
  const keys = ['siswa','mutasi','absen','kktp','perhatian','kasus','prestasi'];
  slide.querySelectorAll('.lw-kartu .lw-k').forEach((el, n) => add(keys[n], el));
  const listKeys = ['siswa','absen','perhatian','rapor','sarpras','evaluasi'];
  slide.querySelectorAll('.lw-3 .lw-list').forEach((el, n) => add(listKeys[n], el));
  return map;
}
function lwMorphSnapshot(root) {
  const map = new Map();
  lwMorphNodes(root).forEach((el, key) => map.set(key, el.getBoundingClientRect()));
  return map;
}
function lwMorphPlay(root, before) {
  if (!before.size || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  const timing = { duration: 430, easing: 'cubic-bezier(.22,.8,.25,1)' };
  lwMorphNodes(root).forEach((el, key) => {
    if (typeof el.animate !== 'function') return;
    const a = before.get(key), b = el.getBoundingClientRect();
    if (!a || !a.width || !a.height || !b.width || !b.height) {
      el.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}], timing); return;
    }
    const sx = Math.max(.65, Math.min(1.45, a.width / b.width)), sy = Math.max(.65, Math.min(1.45, a.height / b.height));
    el.animate([{transformOrigin:'top left',transform:'translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px) scale('+sx+','+sy+')',opacity:.78},{transformOrigin:'top left',transform:'none',opacity:1}], timing);
  });
  root.querySelectorAll('.lw-slide .lw-2, .lw-slide > .lw-t, .lw-slide > p').forEach(el => {
    if (typeof el.animate === 'function') el.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}], timing);
  });
}
/* ---------- mode presentasi layar penuh ---------- */
function lwPresentasi(mulai) {
  let S1 = lwSlides(), i = Math.max(0, Math.min(mulai || 0, S1.length - 1));
  const p = document.createElement('div'); p.id = 'lwP'; p.className = 'lw-pres'; document.body.append(p);
  const bisaCatat = can('lapWali') && has('Kurikulum', 'Kepala Sekolah', 'Admin Sistem');
  p.innerHTML = '<header class="lw-brand"><img src="assets/logo-kota.png" alt="Lambang Kota Tangerang"><img src="assets/logo-smpn5.png" alt="Logo SMP Negeri 5 Tangerang"><div><strong>SMP Negeri 5 Tangerang</strong><span>Rapat evaluasi · Laporan wali kelas</span></div></header><div class="lw-stage"></div>';
  const stage = p.querySelector('.lw-stage');
  const tampil = () => { const old = p.querySelector('#lwC'); if (old) old.blur(); const before = lwMorphSnapshot(stage); S1 = lwSlides(); const s = S1[i], d = s.kelas ? lwData().find(x => x.kelas === s.kelas) : null;
    stage.innerHTML = `<div class="lw-top"><select id="lwLompat">${S1.map((x, j) => `<option value="${j}" ${j === i ? 'selected' : ''}>${j + 1}. ${esc(x.judul)}</option>`).join('')}</select><span>${i + 1} / ${S1.length}</span><button class="btn sm" id="lwFs">Layar penuh</button><button class="btn sm" id="lwTutup">Tutup ✕</button></div>
     <div class="lw-slide">${s.html}</div>
     ${d ? `<div class="lw-cat"><label><b>Catatan rapat kelas ${esc(d.kelas)}</b> ${bisaCatat ? '<span class="small mut">(tersimpan otomatis)</span>' : ''}</label><textarea id="lwC" rows="3" ${bisaCatat ? '' : 'disabled'} placeholder="Ketik keputusan / tindak lanjut untuk kelas ini…">${esc(d.catatanRapat || '')}</textarea></div>` : ''}
     <div class="lw-nav"><button class="btn" id="lwPrev" ${i ? '' : 'disabled'}>‹ Sebelumnya</button><button class="btn pri" id="lwNext" ${i < S1.length - 1 ? '' : 'disabled'}>Berikutnya ›</button></div>`;
    p.scrollTop = 0; lwMorphPlay(stage, before);
    $('#lwPrev').onclick = () => { i--; tampil(); }; $('#lwNext').onclick = () => { i++; tampil(); }; $('#lwLompat').onchange = e => { i = +e.target.value; tampil(); };
    $('#lwTutup').onclick = tutup; $('#lwFs').onclick = () => { (document.fullscreenElement ? document.exitFullscreen() : p.requestFullscreen()).catch(() => { }); };
    const c = $('#lwC'); if (c && bisaCatat) { let tm; const simpan = () => { const r = d._r; simpanBaris('lapWali', [Object.assign({}, r, { catatan: c.value })], 'catatan rapat ' + d.kelas); r.catatan = c.value; };
      c.oninput = () => { clearTimeout(tm); tm = setTimeout(simpan, 800); }; c.onblur = () => { clearTimeout(tm); if ((d._r.catatan || '') !== c.value) simpan(); }; } };
  const kunci = e => { if (!$('#lwP')) { document.removeEventListener('keydown', kunci); return; } if (/TEXTAREA|SELECT|INPUT/.test(document.activeElement.tagName)) return;
    if (['ArrowRight', 'PageDown', ' '].includes(e.key) && i < S1.length - 1) { e.preventDefault(); i++; tampil(); } else if (['ArrowLeft', 'PageUp'].includes(e.key) && i > 0) { e.preventDefault(); i--; tampil(); } else if (e.key === 'Escape' && !document.fullscreenElement) tutup(); };
  const tutup = () => { const c = $('#lwC'); if (c) c.blur(); if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); p.remove(); document.removeEventListener('keydown', kunci); render(); };
  document.addEventListener('keydown', kunci); tampil();
}

async function waliOpen(){
  if(S.as||!has('Wali Kelas'))return;
  const user=S.id,valid=()=>!S.as&&S.id===user&&has('Wali Kelas');
  let d;
  try{
    const r=await api('waliKendali',{});
    if(!valid()||!$('#waliOpen'))return;
    if(!r.ok)throw Error(r.error||'Perbarui Code.gs untuk membuka kendali kelas.');
    d=r.data;
    if(!d.kelas.length)return toast('Belum ada kelas binaan pada tahun pelajaran aktif.');
    if(d.tp!==tpAktif()||d.sem!==semAktif())return toast('Periode berubah. Segarkan data terlebih dahulu.');
  }catch(e){toast(e.message);return;}
  dialog(`<h2 data-wide>Kendali kelas</h2>
    <p class="small mut">Semester ${esc(d.sem)} · ${esc(d.tp)} · Data tersimpan per ${esc(d.today)}</p>
    <label class="f">Kelas binaan<select id="wkClass">${optHtml(d.kelas.map(k=>[k.id,k.nama]),$('#wkKelas')?.value || d.kelas[0].id)}</select></label>
    <div id="wkStats"></div>
    <p class="note small">Wali kelas mencatat ketidakhadiran; piket melengkapi yang belum tercatat. Tanpa catatan belum memastikan kehadiran. Nilai sementara memakai komponen yang sudah diisi.</p>
    <div class="btns"><label class="f">Cari nama atau NIS<input id="wkQ" autocomplete="off"></label>
    <label class="chk"><input type="checkbox" id="wkOnly"> Perlu perhatian</label></div>
    <div class="scroll" style="max-height:35vh" id="wkList"></div>
    <div id="wkInfo"></div>
    <div class="btns"><button class="btn" id="wkPrint">Cetak ringkasan kelas</button>
    <button class="btn" id="wkReload">Muat ulang</button><button class="btn pri" id="wkClose">Tutup</button></div>`,close=>{
    let kelas,rows,stats;
    const kk=BOBOT().kktp;
    function change(){
      kelas=d.kelas.find(k=>k.id===$('#wkClass').value);
      rows=d.siswa.filter(s=>s.kelas===kelas.nama).sort(urutNama).map(s=>{
        const own=a=>a.filter(x=>x.siswaId===s.id);
        const bina=own(d.bina).sort((a,b)=>b.tanggal.localeCompare(a.tanggal));
        const open=bina.filter(x=>x.status!=='Selesai');
        const marks=d.nilai.filter(m=>m.rid===kelas.id).map(m=>[m.nama,nlRapor(m,s.id)]).filter(m=>m[1]!=null);
        const low=marks.filter(m=>m[1]<kk);
        const code=own(d.presensi)[0]?.status;
        const status=ST_SIS.find(x=>x[0]===code)?.[1]||code||'Tanpa catatan';
        const advice=[];
        if(code==='A')advice.push('Konfirmasi ketidakhadiran dengan orang tua.');
        if(code==='T')advice.push('Tanyakan kendala datang tepat waktu.');
        if(low.length)advice.push('Koordinasikan pendampingan dengan guru '+low.map(m=>m[0]).join(', ')+'.');
        if(open.length)advice.push(open.some(x=>x.target&&x.target<d.today)?'Periksa target pembinaan yang terlewat.':'Pantau pembinaan bersama penanggung jawab.');
        return {s,status,code,marks,low,bina,open,advice,tatib:own(d.tatib),prestasi:own(d.prestasi)};
      });
      const count=f=>rows.filter(f).length;
      stats=[['Siswa aktif',rows.length],['Perlu perhatian',count(r=>r.advice.length)],
        ['Di bawah KKTP '+kk,count(r=>r.low.length)],['Rujukan BK terbuka',count(r=>r.open.some(x=>x.kategori==='Rujukan BK'))],
        ...ST_SIS.map(([c,label])=>[label+' hari ini',count(r=>r.code===c)]),['Tanpa catatan hari ini',count(r=>!r.code)],
        ['Dengan pelanggaran terverifikasi',count(r=>r.tatib.length)],['Dengan prestasi terverifikasi',count(r=>r.prestasi.length)]];
      $('#wkStats').innerHTML='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:8px">'+stats.slice(0,4).map(([l,n])=>'<div class="stat"><b>'+n+'</b><span>'+esc(l)+'</span></div>').join('')+'</div><p class="small">'+stats.slice(4,10).map(([l,n])=>esc(l)+' '+n).join(' · ')+'</p>';
      $('#wkQ').value='';$('#wkOnly').checked=false;draw();
    }
    function draw(){
      const q=normH($('#wkQ').value);
      const list=rows.filter(r=>(!$('#wkOnly').checked||r.advice.length)&&normH(r.s.nama+' '+r.s.nis).includes(q));
      $('#wkInfo').innerHTML='';
      $('#wkList').innerHTML='<table><thead><tr><th>Siswa</th><th>Presensi hari ini</th><th>Mapel di bawah KKTP</th><th>Pembinaan terbuka</th></tr></thead><tbody>'+
        list.map((r,i)=>`<tr><td><button class="btn sm" data-wk="${i}">${esc(r.s.nama)}</button><br>${esc(r.s.nis)}</td><td>${esc(r.status)}</td><td>${r.marks.length?r.low.length:'Belum ada nilai'}</td><td>${r.open.length}</td></tr>`).join('')+'</tbody></table>'+(list.length?'':'<p>Tidak ada siswa yang cocok.</p>');
      $$('[data-wk]').forEach(b=>b.onclick=()=>detail(list[b.dataset.wk]));
    }
    function detail(r){
      if(!valid())return close();
      const info=$('#wkInfo');
      const lines=(title,items)=>'<h4>'+title+'</h4><p>'+(items.map(esc).join('<br>')||'Belum ada catatan.')+'</p>';
      info.innerHTML=`<h3>${esc(r.s.nama)} · ${esc(r.s.kelas)}</h3>
        <p class="note">${esc(r.advice.join(' ')||'Belum ada saran dari data saat ini.')}</p>
        ${lines('Nilai semester ini',r.marks.length?r.marks.map(m=>m.join(' · ')):['Belum ada nilai'])}
        ${lines('Tata tertib dan prestasi terverifikasi · tahun ini',[...r.tatib,...r.prestasi].map(x=>[x.tanggal,x.jenis||x.lomba,x.juara].filter(Boolean).join(' · ')))}
        <h4>Pembinaan, komunikasi orang tua dan rujukan</h4>
        ${r.bina.map((x,i)=>'<p>'+esc([x.tanggal,x.kategori,x.status,x.tindakan,x.pj,x.target,x.hasil].filter(Boolean).join(' · '))+(x.oleh===user?' <button class="btn sm" data-update="'+i+'">Perbarui</button>':'')+'</p>').join('')||'<p>Belum ada catatan.</p>'}
        <p class="small mut">Status rujukan mengikuti pembinaan umum. Jangan masukkan isi konseling atau informasi keluarga pribadi.</p>
        <button class="btn" id="wkNew">Catat pembinaan atau rujukan</button>`;
      const edit=x=>{close();if(valid())ksBinaForm(x,r.s.id,r.s);};
      $('#wkNew').onclick=()=>edit(null);
      $$('[data-update]').forEach(b=>b.onclick=()=>edit(r.bina[b.dataset.update]));
      info.scrollIntoView({block:'nearest'});
    }
    $('#wkClass').onchange=change;$('#wkQ').oninput=draw;$('#wkOnly').onchange=draw;
    $('#wkClose').onclick=close;$('#wkReload').onclick=()=>{close();waliOpen();};
    $('#wkPrint').onclick=()=>{
      close();if(!valid())return;
      pratinjau('Kendali kelas',[halaman(kopImg()+'<p class="jd">PERKEMBANGAN KELAS '+esc(kelas.nama)+'</p><p>'+esc([d.tp,d.sem,d.today].join(' · '))+'</p>'+lwSpTabel(['Indikator','Jumlah siswa'],stats)+'<p>Presensi hari ini berdasarkan catatan wali kelas dan piket. Nilai semester bersifat sementara. Prestasi, tata tertib dan pembinaan mengikuti tahun pelajaran aktif.</p>')]);
    };
    change();
  });
}
