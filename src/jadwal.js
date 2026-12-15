const perluGS = (el, t) => { if (S.d && t in S.d) return false; el.innerHTML = `<div class="sheet"><p class="note">Menu ini butuh <b>Code.gs versi terbaru</b> di Apps Script. Isian belum bisa disimpan sampai Code.gs diperbarui (Terapkan → Kelola penerapan → Edit → Versi baru), lalu buka ulang LIMATA dengan Ctrl+F5.</p></div>`; return true; };
/* ===== KURIKULUM: JADWAL PELAJARAN (anti-bentrok, susun otomatis, cetak F4) ===== */
const HARI_ALL = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];
const JW_DEF = { hari: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'], durasi: 40,
  per: { Senin: { jp: 8, mulai: '07:00', pembuka: 40, ketPembuka: 'Upacara / Pembiasaan', ist: '4:20,6:30' }, Selasa: { jp: 8, mulai: '07:00', pembuka: 15, ketPembuka: 'Pembiasaan', ist: '4:20,6:30' },
    Rabu: { jp: 8, mulai: '07:00', pembuka: 15, ketPembuka: 'Pembiasaan', ist: '4:20,6:30' }, Kamis: { jp: 8, mulai: '07:00', pembuka: 15, ketPembuka: 'Pembiasaan', ist: '4:20,6:30' },
    Jumat: { jp: 6, mulai: '07:00', pembuka: 30, ketPembuka: 'Jumat Bersih / Imtaq', ist: '3:20', durasi: 35 }, Sabtu: { jp: 0, mulai: '07:00', pembuka: 0, ketPembuka: '', ist: '' } },
  maxHarian: 2, blok: 1 };
function JW() { let o = {}; try { o = JSON.parse(cfg('jadwalWaktu') || '{}'); } catch (e) { } const W = Object.assign({}, JW_DEF, o); W.per = {}; HARI_ALL.forEach(h => W.per[h] = Object.assign({}, JW_DEF.per[h], (o.per || {})[h] || {})); return W; }
function jwSimpan(ubah) { const W = JW(); ubah(W); upsertLocal('config', [{ id: 'jadwalWaktu', value: JSON.stringify(W) }], { undoLabel: 'ubah pengaturan waktu jadwal' }); toast('Tersimpan', true); }
const jpHari = h => nNum(JW().per[h].jp);
const hariAktif = () => JW().hari.filter(h => HARI_ALL.includes(h) && jpHari(h) > 0);
const maxJP = () => Math.max(0, ...hariAktif().map(jpHari));
const menit = t => { const m = String(t || '').match(/(\d{1,2})[.:](\d{2})/); return m ? +m[1] * 60 + +m[2] : 420; };
const jamStr = m => `${String(Math.floor(m / 60)).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`;
/* baris waktu satu hari: pembuka, JP 1..n, istirahat */
function baris_waktu(h) {
  if(!HARI_ALL.includes(h))return [];
  const W = JW(), P = W.per[h], dur = nNum(P.durasi) || nNum(W.durasi) || 40, ist = {}; String(P.ist || '').split(',').forEach(x => { const [a, b] = x.split(':').map(nNum); if (a) ist[a] = b || 15; });
  let t = menit(P.mulai); const out = [];
  if (nNum(P.pembuka)) { out.push({ t: 'kg', ket: P.ketPembuka || 'Kegiatan', w: `${jamStr(t)}–${jamStr(t + nNum(P.pembuka))}` }); t += nNum(P.pembuka); }
  for (let j = 1; j <= nNum(P.jp); j++) { out.push({ t: 'jp', j, w: `${jamStr(t)}–${jamStr(t + dur)}` }); t += dur; if (ist[j] && j < nNum(P.jp)) { out.push({ t: 'ist', ket: 'Istirahat', w: `${jamStr(t)}–${jamStr(t + ist[j])}` }); t += ist[j]; } }
  return out;
}
const jdId = (rid, h, j) => `${tpAktif()}|${semAktif()}|${rid}|${h}|${j}`;
const jadwalAktif = () => live('jadwal').filter(x => HARI_ALL.includes(x.hari) && x.tp === tpAktif() && x.sem === semAktif() && x.mapelId);
function jdIndex() { const byCell = {}, byGuru = {}; jadwalAktif().forEach(x => { byCell[x.rombelId + '|' + x.hari + '|' + x.jam] = x; const k = x.guruId + '|' + x.hari + '|' + x.jam; (byGuru[k] = byGuru[k] || []).push(x); }); return { byCell, byGuru }; }
const kodeGuru = g => { const p = prof(g.id || g); return p.kode || String(userName(g.id || g)).split(/[ ,.]+/).filter(w => w && w === w.toUpperCase() && w.length > 1).slice(0, 2).map(w => w[0]).join('') || '?'; };
const mapelOf = id => live('mapel').find(m => m.id === id) || {};
const kodeMapel = id => { const m = mapelOf(id); return m.kode || m.nama || '?'; };
function jdBentrok() { const { byGuru } = jdIndex(); return Object.entries(byGuru).filter(([, a]) => a.length > 1).map(([k, a]) => { const [g, h, j] = k.split('|'); return { g, h, j, a }; }); }
/* target JP per (rombel, guru, mapel) dari Pembagian Tugas */
function jdTarget() { const T = {}; tugasAktif().forEach(t => { const k = t.rombelId + '|' + t.guruId + '|' + t.mapelId; T[k] = (T[k] || 0) + nNum(t.jp); }); return T; }
function jdTerpasang() { const P = {}; jadwalAktif().forEach(x => { const k = x.rombelId + '|' + x.guruId + '|' + x.mapelId; P[k] = (P[k] || 0) + 1; }); return P; }


// Pemulihan eksplisit, tidak menimpa data server atau membuang draf tanpa persetujuan.
async function jdPulihkanAntrean(){
  if(S.as||flushing)return toast('Tunggu proses simpan selesai.');
  const sesi=S.id, antrean=Q, draf=Object.entries(Q.jadwal||{}), jumlah=draf.length;
  const berubah=()=>Q!==antrean||Object.keys(Q.jadwal||{}).length!==jumlah||draf.some(([id,row])=>Q.jadwal[id]!==row);
  const batal=()=>toast('Draf berubah. Muat ulang dibatalkan agar perubahan terbaru tetap tersimpan di perangkat.');
  if(!jumlah)return toast('Tidak ada antrean jadwal.');
  if(!await ask('Muat jadwal terbaru?',jumlah+' perubahan lokal belum dikonfirmasi. Unduh draf bila diperlukan; tindakan ini membatalkan antrean jadwal lokal, bukan menghapus jadwal di server.','Batalkan draf dan muat ulang'))return;
  if(S.id!==sesi||S.as||flushing)return;
  if(berubah())return batal();
  flushing=true;clearTimeout(flushT);
  try{
    const r=await api('getAll',{tabel:['jadwal']});
    if(S.id!==sesi||S.as)return;
    if(berubah())return batal();
    if(!r.ok||!Array.isArray(r.data?.jadwal))throw Error(r.error||'Gagal memuat jadwal');
    const next={...Q,jadwal:{}};
    if(!LS.set(qKey(),next))throw Error('Gagal memperbarui antrean perangkat');
    Q=next; S.d.jadwal=r.data.jadwal;
    UNDO.length=0;updUndo();render();toast('Jadwal server terbaru dimuat',true);
  }catch(e){toast(e.message);}
  finally{flushing=false;setSync();if(pending())scheduleFlush(300);}
}
function jdUnduhAntrean(){
  const rows=Object.values(Q.jadwal||{});if(!rows.length)return toast('Tidak ada draf jadwal.');
  const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify({jenis:'draf-jadwal-belum-terkonfirmasi',rows},null,2)],{type:'application/json'}));
  a.href=u;a.download='LIMATA-draf-jadwal.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
}

VIEWS.jadwal = el => {
  if (perluGS(el, 'jadwal')) return;
  const rb = rombelTP(), w = can('jadwal');
  if(LS.get('jdTab','')==='laporan'&&(isAdmin()||has('Kurikulum','Kepala Sekolah'))&&(!rb.length||!tugasAktif().length)){
    el.innerHTML='<div class="sheet"><h2>Laporan Kurikulum</h2><button class="btn" id="kuBack">Kembali ke jadwal</button><div id="kuBody"></div></div>';
    $('#kuBack').onclick=()=>{LS.set('jdTab','kelas');render()};kurLaporan($('#kuBody'));return;
  }
  if (!rb.length || !tugasAktif().length) { el.innerHTML = '<div class="sheet"><p class="mut">Jadwal disusun dari <a href="#tugas">Pembagian Tugas</a>. Lengkapi rombel dan pembagian tugas semester ini dulu.</p></div>'; return; }
  const TAB = [['induk', 'Jadwal induk'], ['kelas', 'Per kelas'], ['guru', 'Per guru'], ['harian', 'Rekap harian'], ['cek', 'Bentrok & kekurangan'], ['susun', 'Susun otomatis'], ['batas', 'Batasan jadwal'], ['kunci', 'Kunci pertemuan'], ['piket', 'Susun piket'], ['waktu', 'Waktu pelajaran'], ['cetak', 'Cetak & Excel'], ...(isAdmin()||has('Kurikulum','Kepala Sekolah')?[['laporan','Laporan Kurikulum']]:[])];
  let tab = LS.get('jdTab', 'kelas'); if (!TAB.some(t => t[0] === tab)) tab = 'kelas';
  const B = jdBentrok(), T = jdTarget(), P = jdTerpasang(), kurang = Object.keys(T).filter(k => (P[k] || 0) < T[k]).reduce((a, k) => a + T[k] - (P[k] || 0), 0);
  const pkAudit=jdPiketAuditAktif();
  el.innerHTML = `<div class="sheet"><span class="pill">Jadwal pelajaran · TP ${esc(tpAktif())} · Semester ${esc(semAktif())}</span>
   <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin:10px 0">
    <div class="stat"><b>${jadwalAktif().length}</b><span>JP terpasang</span></div><div class="stat"><b>${Object.values(T).reduce((a, b) => a + b, 0)}</b><span>JP dari pembagian tugas</span></div>
    <div class="stat"><b${kurang ? ' style="color:var(--bad)"' : ''}>${kurang}</b><span>JP belum terpasang</span></div><div class="stat"><b${B.length ? ' style="color:var(--bad)"' : ''}>${B.length}</b><span>bentrok guru</span></div></div>
   ${w&&Object.keys(Q.jadwal||{}).length?'<div class="note small">Ada perubahan jadwal lokal yang belum dikonfirmasi. Jika server menolak, jangan gunakan draf ini sebagai jadwal resmi. <button class="btn sm" id="jdDraft">Unduh draf</button> <button class="btn sm" id="jdRecover">Muat jadwal server</button></div>':''}
   ${jdPiketWarning(pkAudit)}
   <div class="chips" id="jdT" style="margin-bottom:12px">${TAB.map(([k, t]) => `<button class="chip ${tab === k ? 'on' : ''}" data-k="${k}">${t}</button>`).join('')}</div><div id="jdB"></div></div>`;
  el.querySelectorAll('[data-jpiket]').forEach(x=>x.onclick=e=>{e.preventDefault();LS.set('jdTab','piket');render()});
  if($('#jdDraft'))$('#jdDraft').onclick=jdUnduhAntrean;
  if($('#jdRecover'))$('#jdRecover').onclick=jdPulihkanAntrean;
  $('#jdT').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { LS.set('jdTab', b.dataset.k); render(); } };
  ({ induk: jdInduk, kelas: jdKelas, guru: jdGuru, harian: jdHarian, cek: jdCek, susun: jdSusun, batas: jdBatas, kunci: jdKunci, piket: jdPiket, waktu: jdWaktu, cetak: jdCetak, laporan: kurLaporan })[tab]($('#jdB'), w);
};
function jdGrid(rowsFn) { const H = hariAktif(), mx = maxJP();
  const rowsW = {}; H.forEach(h => rowsW[h] = baris_waktu(h));
  let html = `<div class="scroll"><table class="jdg"><thead><tr><th class="c" style="width:44px">Jam</th>${H.map(h => `<th class="c">${h}</th>`).join('')}</tr></thead><tbody>`;
  for (let j = 1; j <= mx; j++) html += `<tr><td class="c"><b>${j}</b></td>${H.map(h => { const r = rowsW[h].find(x => x.j === j); return r ? `<td>${rowsFn(h, j)}<div class="mut" style="font-size:.68rem">${r.w}</div></td>` : '<td style="background:#f3f4f2"></td>'; }).join('')}</tr>`;
  return html + '</tbody></table></div>'; }
function jdKelas(el, w) {
  const rb = rombelTP(); let rid = LS.get('jdK', ''); if (!rb.some(r => r.id === rid)) rid = rb[0].id; const R = rb.find(r => r.id === rid);
  const ts = tugasAktif().filter(t => t.rombelId === rid), opsi = uniq(ts.map(t => t.guruId + '|' + t.mapelId)), { byCell, byGuru } = jdIndex(), T = jdTarget(), P = jdTerpasang();
  const lbl = k => { const [g, m] = k.split('|'); return `${kodeMapel(m)} · ${userName(g)}`; };
  el.innerHTML = `<div class="row" style="margin-bottom:10px"><label class="f">Kelas<select id="jdK">${optHtml(rb.map(r => [r.id, r.nama]), rid)}</select></label><span class="small mut">Wali kelas: ${esc(userName(R.waliId) || '–')}. ${w ? 'Pilih mapel di tiap jam; tersimpan otomatis. Tanda ⚠ = guru sudah mengajar kelas lain di jam itu.' : ''}</span></div>
   <div id="jdPoster"></div><h3>Rincian jam pelajaran</h3>
   ${jdGrid((h, j) => { const c = byCell[rid + '|' + h + '|' + j], cur = c ? c.guruId + '|' + c.mapelId : '', bt = c && (byGuru[c.guruId + '|' + h + '|' + j] || []).length > 1;
     if (!w) return c ? `<b>${esc(kodeMapel(c.mapelId))}</b><div class="small">${esc(userName(c.guruId))}</div>${bt ? '<span class="tag no">bentrok</span>' : ''}` : '';
     return `<select data-c="${h}|${j}" style="width:100%;min-height:30px;padding:2px;font-size:.78rem;${bt ? 'border-color:var(--bad);background:#fdecea' : ''}"><option value="">—</option>${opsi.map(k => { const [g] = k.split('|'), lain = (byGuru[g + '|' + h + '|' + j] || []).filter(x => x.rombelId !== rid); return `<option value="${k}" ${k === cur ? 'selected' : ''}>${lain.length ? '⚠ ' : ''}${esc(lbl(k))}</option>`; }).join('')}</select>`; })}
   <h3 style="margin-top:14px">Kebutuhan JP kelas ${esc(R.nama)}</h3><div class="scroll"><table><thead><tr><th>Mapel</th><th>Guru</th><th class="c">Target</th><th class="c">Terpasang</th><th class="c">Sisa</th></tr></thead><tbody>
   ${opsi.map(k => { const [g, m] = k.split('|'), kk = rid + '|' + k, s = (T[kk] || 0) - (P[kk] || 0); return `<tr><td>${esc(mapelOf(m).nama || '')}</td><td>${esc(userName(g))}</td><td class="c">${T[kk] || 0}</td><td class="c">${P[kk] || 0}</td><td class="c">${s ? `<span class="tag ${s > 0 ? 'wait' : 'no'}">${s > 0 ? s : 'lebih ' + -s}</span>` : '<span class="tag ok">pas</span>'}</td></tr>`; }).join('')}</tbody></table></div>`;
  posterJadwal($('#jdPoster'), R, true);
  $('#jdK').onchange = e => { LS.set('jdK', e.target.value); render(); };
  el.querySelectorAll('[data-c]').forEach(s => s.onchange = () => { const [h, j] = s.dataset.c.split('|'), [g, m] = s.value.split('|');
    upsertLocal('jadwal', [{ id: jdId(rid, h, j), tp: tpAktif(), sem: semAktif(), hari: h, jam: j, rombelId: rid, guruId: g || '', mapelId: m || '', hapus: s.value ? '' : '1' }], { undoLabel: `ubah jadwal ${R.nama} ${h} jam ${j}` }); render(); });
}
function jdGuru(el) {
  const gs = uniq(tugasAktif().map(t => t.guruId)).map(id => (S.d.users || []).find(u => u.id === id)).filter(Boolean).sort(urutNama); let gid = LS.get('jdG', ''); if (!gs.some(g => g.id === gid)) gid = (gs.find(g => g.id === S.id) || gs[0] || {}).id;
  if (!gid) { el.innerHTML = '<p class="mut">Belum ada guru di pembagian tugas.</p>'; return; }
  const { byGuru } = jdIndex(), rbN = Object.fromEntries(rombelTP().map(r => [r.id, r.nama])), n = jadwalAktif().filter(x => x.guruId === gid).length;
  el.innerHTML = `<div class="row" style="margin-bottom:10px"><label class="f">Guru<select id="jdG">${optHtml(gs.map(g => [g.id, g.nama]), gid)}</select></label><span class="small mut">${n} JP terpasang · target ${tugasAktif().filter(t => t.guruId === gid).reduce((a, t) => a + nNum(t.jp), 0)} JP</span></div>
   <div id="jdPoster"></div><h3>Rincian jam mengajar</h3>${jdGrid((h, j) => { const a = byGuru[gid + '|' + h + '|' + j] || []; return a.map(x => `<b>${esc(rbN[x.rombelId] || '?')}</b> <span class="small">${esc(kodeMapel(x.mapelId))}</span>`).join('<br>') + (a.length > 1 ? ' <span class="tag no">bentrok</span>' : ''); })}`;
  posterJadwal($("#jdPoster"), gs.find(g=>g.id===gid));
  $('#jdG').onchange = e => { LS.set('jdG', e.target.value); render(); };
}
function jdHarian(el) {
  const H = hariAktif(); let h = LS.get('jdH', H[0]); if (!H.includes(h)) h = H[0]; const rb = rombelTP(), { byCell, byGuru } = jdIndex(), n = jpHari(h);
  el.innerHTML = `<div class="row" style="margin-bottom:10px"><label class="f">Hari<select id="jdH">${optHtml(H, h)}</select></label><span class="small mut">Isi sel: kode mapel / kode guru (kode guru diisi di Guru, Tendik &amp; DUK).</span></div>
   <div class="scroll" style="max-height:64vh"><table class="jdg"><thead><tr><th>Kelas</th>${Array.from({ length: n }, (_, i) => `<th class="c">${i + 1}</th>`).join('')}</tr></thead><tbody>
   ${rb.map(r => `<tr><td><b>${esc(r.nama)}</b></td>${Array.from({ length: n }, (_, i) => { const c = byCell[r.id + '|' + h + '|' + (i + 1)]; if (!c) return '<td></td>'; const bt = (byGuru[c.guruId + '|' + h + '|' + (i + 1)] || []).length > 1; return `<td class="c" style="${bt ? 'background:#fdecea' : ''}" title="${esc(userName(c.guruId))}">${esc(kodeMapel(c.mapelId))}<div class="small mut">${esc(kodeGuru(c.guruId))}</div></td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
  $('#jdH').onchange = e => { LS.set('jdH', e.target.value); render(); };
}
function jdCek(el) {
  const B = jdBentrok(), T = jdTarget(), P = jdTerpasang(), rbN = Object.fromEntries(rombelTP().map(r => [r.id, r.nama]));
  const kr = Object.keys(Object.assign({}, T, P)).map(k => { const [r, g, m] = k.split('|'); return { r, g, m, s: (T[k] || 0) - (P[k] || 0) }; }).filter(x => x.s).sort((a, b) => sortKelas(rbN[a.r] || '', rbN[b.r] || ''));
  const W = JW(), lebihHari = []; const per = {}; jadwalAktif().forEach(x => { const k = x.rombelId + '|' + x.mapelId + '|' + x.hari; per[k] = (per[k] || 0) + 1; });
  Object.entries(per).forEach(([k, n]) => { if (n > Math.max(3,nNum(W.maxHarian))) { const [r, m, h] = k.split('|'); lebihHari.push(`${rbN[r]} · ${kodeMapel(m)} · ${h}: ${n} JP`); } });
  const lain=kurBentrok(),pola=jbPolaAudit(jadwalAktif(),T).filter(x=>!x.complete);
  el.innerHTML = `<h3>Bentrok kelas dan kelebihan beban (${lain.length})</h3>${lain.length?'<ul>'+lain.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'<p>Tidak ada.</p>'}<h3>Bentrok guru (${B.length})</h3>${B.length ? `<ol class="small">${B.map(b => `<li><b>${esc(userName(b.g))}</b> · ${b.h} jam ${b.j}: ${b.a.map(x => esc(rbN[x.rombelId] || '?')).join(', ')}</li>`).join('')}</ol>` : '<p class="small mut">Tidak ada.</p>'}
   <h3>JP belum pas dengan pembagian tugas (${kr.length})</h3>${kr.length ? `<ol class="small">${kr.map(x => `<li>${esc(rbN[x.r] || '?')} · ${esc(mapelOf(x.m).nama || '?')} · ${esc(userName(x.g))}: ${x.s > 0 ? `kurang <b>${x.s}</b> JP` : `<span style="color:var(--bad)">lebih ${-x.s} JP</span> (pembagian tugas berubah?)`}</li>`).join('')}</ol>` : '<p class="small mut">Semua pas.</p>'}
   <h3>Pola pertemuan 3–6 JP belum terpenuhi (${pola.length})</h3>${pola.length?'<ol class="small">'+pola.map(x=>{const [r,g,m]=x.k.split('|');return '<li>'+esc(rbN[r]||r)+' · '+esc(kodeMapel(m))+' · '+esc(userName(g))+' · target '+x.pola.join('+')+' JP: '+(x.ok?'sisa '+x.sisa.join('+')+' JP':'pertemuan tidak utuh atau tidak sesuai pola')+'</li>'}).join('')+'</ol>':'<p>Semua pola terpenuhi.</p>'}<h3>Satu mapel terlalu banyak dalam sehari (${lebihHari.length})</h3>${lebihHari.length ? `<ol class="small">${lebihHari.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : '<p class="small mut">Tidak ada.</p>'}`;
}
/* ---------- susun otomatis ---------- */

function jbHari(){return Object.fromEntries(hariAktif().map(h=>[h,jpHari(h)]));}
function jbAturan(){return jbNormal(JSON.parse(cfg(jbKunci(tpAktif(),semAktif()))||'{}'));}
function jbSimpan(r){upsertLocal('config',[{id:jbKunci(tpAktif(),semAktif()),value:JSON.stringify(jbNormal(r))}],{undoLabel:'ubah batasan jadwal'});}
function jdBatas(el,w){
  const H=hariAktif(),rules=jbAturan(),M=jbModel(rules,jbHari()),gs=uniq(tugasAktif().map(t=>t.guruId)).map(id=>[id,userName(id)||id]).sort((a,b)=>a[1].localeCompare(b[1]));
  let g=LS.get('jbGuru','');if(!gs.some(a=>a[0]===g))g=gs[0]?.[0]||'';
  const dis=w?'':'disabled',a=jbAudit(jadwalAktif(),rules,jbHari());
  const label={wajib:'Wajib kosong',preferensi:'Usahakan kosong'};
  el.innerHTML=`<h3>Batasan penyusunan jadwal</h3><p class="small">Berlaku untuk TP ${esc(tpAktif())}, semester ${esc(semAktif())}. Aturan wajib tidak boleh dilanggar; preferensi diprioritaskan tetapi dapat dikalahkan oleh kebutuhan jadwal.</p>
  <label class="f">Target JP tidak mengajar per guru per hari (preferensi)<input id="jbMin" type="number" min="0" max="12" value="${rules.minKosong}" style="width:95px" ${dis}></label>
  <p class="small mut">JP kosong dihitung dari jam pelajaran aktif, bukan istirahat. Jika guru tidak mengajar pada hari tersebut, syarat otomatis terpenuhi. Nilai 0 menonaktifkan aturan umum.</p>
  <div class="row" style="flex-wrap:wrap;gap:12px"><label class="f">Maksimal JP mengajar per hari (0 = otomatis)<input id="jbMax" type="number" min="0" max="12" value="${rules.maxHarian}" ${dis}></label><label class="f">Maksimal JP berturut-turut (0 = tanpa batas khusus)<input id="jbUrut" type="number" min="0" max="12" value="${rules.maxUrut}" ${dis}></label></div><p class="small mut">Target JP kosong boleh tidak terpenuhi. Batas maksimal harian tetap wajib jika diaktifkan. JP berturut-turut dihitung berdasarkan nomor JP, termasuk jika ada istirahat di antaranya.</p>
  <label class="f">Pilih guru<select id="jbG">${optHtml(gs,g)}</select></label>
  <div class="row" style="flex-wrap:wrap;gap:12px"><label class="f">Batas harian guru ini (0 = ikut umum)<input id="jbGMax" type="number" min="0" max="12" value="${rules.guru.find(x=>x.id===g)?.maxHarian||0}" ${dis}></label><label class="f">Batas berturut-turut guru ini (0 = ikut umum)<input id="jbGUrut" type="number" min="0" max="12" value="${rules.guru.find(x=>x.id===g)?.maxUrut||0}" ${dis}></label></div><p class="small mut">Aturan per guru hanya memperketat batas umum.</p>
  <p class="small mut">Klik setiap JP untuk memilih Bebas, Wajib kosong, atau Usahakan kosong. Tombol per hari mengubah seluruh JP hari itu.</p>
  <div class="scroll"><table><thead><tr><th>Hari</th><th>Sehari penuh</th>${Array.from({length:maxJP()},(_,i)=>'<th>JP '+(i+1)+'</th>').join('')}</tr></thead><tbody>
  ${H.map(h=>'<tr><td><b>'+esc(h)+'</b></td><td>'+['wajib','preferensi',''].map((v,i)=>'<button class="btn sm" data-jball="'+esc(h)+'|'+v+'" '+dis+'>'+['Wajib','Usahakan','Reset'][i]+'</button>').join(' ')+'</td>'+Array.from({length:maxJP()},(_,i)=>{const n=i+1,v=M.mode(g,h,n);return '<td>'+(n>jpHari(h)?'—':'<select aria-label="'+h+' JP '+n+'" data-jb="'+h+'|'+n+'" '+dis+'>'+optHtml([['','Bebas'],['wajib','Wajib kosong'],['preferensi','Usahakan kosong']],v)+'</select>')+'</td>'}).join('')+'</tr>').join('')}</tbody></table></div>
  <p class="small"><b>${rules.guru.filter(x=>x.slot.length||x.maxHarian||x.maxUrut).length}</b> guru memiliki aturan khusus. ${a.hard.length} pelanggaran wajib dan ${a.soft.length} preferensi belum terpenuhi pada jadwal saat ini.</p>
  <details><summary>Ringkasan semua batasan guru</summary>${rules.guru.filter(x=>x.slot.length||x.maxHarian||x.maxUrut).map(x=>'<p><b>'+esc(userName(x.id)||x.id)+'</b> · '+H.map(h=>{const s=x.slot.filter(y=>y[0]===h);return s.length?esc(h)+': '+s.map(y=>'JP '+y[1]+' '+label[y[2]]).join(', '):''}).filter(Boolean).join(' · ')+'</p>').join('')||'<p>Belum ada aturan khusus.</p>'}</details>
  ${a.hard.length?'<details class="note"><summary>Lihat pelanggaran wajib pada jadwal lama</summary>'+a.hard.map(x=>'<p>'+esc(userName(x.g)||x.g)+' · '+esc(x.h)+' '+(x.j?'JP '+x.j+' · ':'')+esc(x.jenis)+'</p>').join('')+'</details>':''}
  <p class="small mut">Perubahan aturan tidak menghapus jadwal yang sudah ada. Gunakan Susun otomatis untuk membuat alternatif.</p>`;
  $('#jbG').onchange=e=>{LS.set('jbGuru',e.target.value);render()};
  if(!w)return;
  $('#jbMin').onchange=e=>{try{jbSimpan({...rules,minKosong:Number(e.target.value)});render()}catch(err){toast(err.message)}};
  for(const [id,k] of [['jbMax','maxHarian'],['jbUrut','maxUrut']])$('#'+id).onchange=e=>{try{jbSimpan({...rules,[k]:Number(e.target.value)});render()}catch(err){toast(err.message)}};
  const ubahGuru=(changes)=>{if(!g)return;const old=rules.guru.find(x=>x.id===g)||{id:g,slot:[],maxHarian:0,maxUrut:0};const row={...old,...changes};jbSimpan({...rules,guru:[...rules.guru.filter(x=>x.id!==g),...(row.slot.length||row.maxHarian||row.maxUrut?[row]:[])]});render()};
  for(const [id,k] of [['jbGMax','maxHarian'],['jbGUrut','maxUrut']])$('#'+id).onchange=e=>{try{ubahGuru({[k]:Number(e.target.value)})}catch(err){toast(err.message)}};
  const ubah=(h,j,v,all=false)=>{
    if(!g)return;
    let slot=(rules.guru.find(x=>x.id===g)?.slot||[]).filter(x=>x[0]!==h||(!all&&x[1]!==j));
    if(v){if(all)for(let n=1;n<=jpHari(h);n++)slot.push([h,n,v]);else slot.push([h,j,v]);}
    ubahGuru({slot});
  };
  el.querySelectorAll('[data-jb]').forEach(x=>x.onchange=()=>{const [h,j]=x.dataset.jb.split('|');ubah(h,+j,x.value)});
  el.querySelectorAll('[data-jball]').forEach(x=>x.onclick=()=>{const [h,v]=x.dataset.jball.split('|');ubah(h,0,v,true)});
}


function jdKunci(el,w){
  const rules=jbAturan(),m=jbLockMap(rules),kelas=rombelTP();
  let rid=LS.get('jkKelas','');if(!kelas.some(x=>x.id===rid))rid=kelas[0]?.id||'';
  const rows=jadwalAktif().filter(x=>x.rombelId===rid).sort((a,b)=>HARI_ALL.indexOf(a.hari)-HARI_ALL.indexOf(b.hari)||Number(a.jam)-Number(b.jam));
  const blok=[];
  for(const x of rows){const a=blok.at(-1),last=a?.at(-1);if(last&&last.hari===x.hari&&last.guruId===x.guruId&&last.mapelId===x.mapelId&&+last.jam+1===+x.jam)a.push(x);else blok.push([x]);}
  el.innerHTML=`<h3>Kunci pertemuan tertentu</h3><p class="small">Kunci pertemuan yang sudah benar agar tidak bergeser saat susun ulang atau impor. Atur satu kali per semester. Buka kunci sebelum mengubahnya.</p>
  <label class="f">Kelas<select id="jkKelas">${optHtml(kelas.map(x=>[x.id,x.nama]),rid)}</select></label><p>${rules.kunci.length} JP terkunci di seluruh kelas.</p>
  <div class="scroll"><table><thead><tr><th>Hari / JP</th><th>Mapel</th><th>Guru</th><th>Kunci</th></tr></thead><tbody>${blok.map((a,i)=>{const x=a[0],end=a.at(-1),n=a.filter(r=>m.has(jbSlotKey(r))).length;return '<tr><td>'+esc(x.hari)+' · '+esc(x.jam)+(a.length>1?'–'+esc(end.jam):'')+'</td><td>'+esc(kodeMapel(x.mapelId))+'</td><td>'+esc(userName(x.guruId))+'</td><td>'+(w?'<button class="btn sm" data-jk="'+i+'">'+(n===a.length?'Buka kunci':n?'Kunci sisa JP':'Kunci pertemuan')+'</button>':n?'Terkunci':'Bebas')+'</td></tr>'}).join('')||'<tr><td colspan="4">Belum ada pertemuan.</td></tr>'}</tbody></table></div>
  ${w&&rules.kunci.length?'<button class="btn sm" id="jkReset">Buka semua kunci semester ini</button>':''}`;
  $('#jkKelas').onchange=e=>{LS.set('jkKelas',e.target.value);render()};
  if(!w)return;
  el.querySelectorAll('[data-jk]').forEach(b=>b.onclick=()=>{
    if(Object.keys(Q.jadwal||{}).length)return toast('Selesaikan penyimpanan jadwal dahulu.');
    if(Q.config?.[jbKunci(tpAktif(),semAktif())])return toast('Selesaikan penyimpanan batasan dahulu.');
    const a=blok[+b.dataset.jk],keys=new Set(a.map(jbSlotKey)),unlock=a.every(r=>m.has(jbSlotKey(r)));
    const kunci=rules.kunci.filter(x=>!keys.has(x.slice(0,3).join('|')));
    if(!unlock)for(const x of a)kunci.push([x.rombelId,x.hari,+x.jam,x.guruId,x.mapelId]);
    try{jbSimpan({...rules,kunci});render()}catch(e){toast(e.message)}
  });
  if($('#jkReset'))$('#jkReset').onclick=async()=>{if(Object.keys(Q.jadwal||{}).length||Q.config?.[jbKunci(tpAktif(),semAktif())])return toast('Selesaikan penyimpanan dahulu.');if(await ask('Buka semua kunci?','Semua pertemuan kembali dapat dipindahkan. Jadwal saat ini tidak berubah.','Buka semua')){jbSimpan({...rules,kunci:[]});render()}};
}

function jdSusun(el, w) {
  const W = JW(), aturan=jbAturan();
  el.innerHTML = `<p class="note small">Aturan aktif: target ${aturan.minKosong} JP kosong per guru per hari (preferensi) · ${aturan.guru.length} guru dengan batasan khusus. <button class="btn sm" id="jsBatas">Atur batasan</button></p><p class="small">Penyusun otomatis memasang JP dari Pembagian Tugas ke jam yang kosong tanpa bentrok guru. Pola wajib per minggu: <b>3 JP = 3 · 4 JP = 2+2 · 5 JP = 3+2 · 6 JP = 3+3</b>. Tiap pertemuan utuh pada hari berbeda. Untuk alokasi lain, batas umum ${W.maxHarian} JP per hari tetap berlaku. Hasilnya masih bisa diubah manual di tab Per kelas, dan seluruh proses bisa dibatalkan dengan <b>Urungkan</b>.</p>
   <div class="row" style="gap:12px;margin:10px 0"><label class="f">Batas peringatan JP guru per minggu<input type="number" id="jsMax" min="1" max="100" value="${esc(W.maksGuru||MAX_JTM)}" ${w?'':'disabled'}></label><label class="f">Maks. JP per hari (alokasi selain 3–6 JP)<input id="jsM" type="number" min="1" max="6" value="${esc(W.maxHarian)}" style="width:90px" ${w ? '' : 'disabled'}></label>
    <label class="small" style="align-self:end"><input type="checkbox" id="jsB" ${+W.blok ? 'checked' : ''} ${w ? '' : 'disabled'}> Utamakan dua jam berurutan (alokasi lainnya)</label></div>
   <div class="row" style="gap:12px;flex-wrap:wrap"><label class="f">Pemerataan JP per hari<select id="jsRata" ${w?'':'disabled'}>${optHtml([['0','Nonaktif'],['1','Rendah'],['2','Sedang'],['3','Tinggi']],String(aturan.rata))}</select></label><label class="f">Kurangi jeda kosong antarjam<select id="jsJeda" ${w?'':'disabled'}>${optHtml([['0','Nonaktif'],['1','Rendah'],['2','Sedang'],['3','Tinggi']],String(aturan.jeda))}</select></label></div><p class="small mut">Kelengkapan JP dan preferensi guru lebih dahulu. Pemerataan dan jeda menjadi pembanding hasil yang sama baiknya; hari wajib kosong tidak dihitung dalam pemerataan.</p>
   ${w ? `<div class="btns"><button class="btn pri" id="jsGo">Isi jam yang masih kosong</button><button class="btn" id="jsAll">Susun ulang & bandingkan alternatif</button></div><p class="small mut" id="jsI" style="margin-top:8px"></p>` : '<p class="mut small">Hanya Kurikulum/Admin yang bisa menyusun.</p>'}
   <p class="small mut">Saran: simpan dulu di <a href="#skenario">Cadangan &amp; Skenario</a> sebelum menyusun ulang semua.</p>`;
  $('#jsBatas').onclick=()=>{LS.set('jdTab','batas');render()};
  if (!w) return;
  for(const [id,k] of [['jsRata','rata'],['jsJeda','jeda']])$('#'+id).onchange=e=>{jbSimpan({...jbAturan(),[k]:Number(e.target.value)});render()};
  $('#jsMax').onchange=e=>{const n=+e.target.value;if(!Number.isInteger(n)||n<1||n>100){e.target.value=W.maksGuru||MAX_JTM;return toast('Masukkan 1–100 JP.')}jwSimpan(o=>o.maksGuru=n)};
  $('#jsM').onchange = e => jwSimpan(W => W.maxHarian = Math.max(1, nNum(e.target.value) || 2));
  $('#jsB').onchange = e => jwSimpan(W => W.blok = e.target.checked ? 1 : 0);
  const go = ulang => { 
    if(Q.config?.[jbKunci(tpAktif(),semAktif())]||Q.config?.jadwalWaktu)return toast('Simpan pengaturan batasan dan waktu ke server terlebih dahulu.');
    $('#jsI').textContent='Menyusun alternatif…';
    setTimeout(()=>{try{
      const r=jdAuto(ulang),fixed=ulang?jbLockedRows(jadwalAktif(),jbAturan()):jadwalAktif();
      const candidates=(r.alternatif||[r]).map(v=>{
        const hasil=fixed.concat(v.add.map(x=>({rombelId:x.r,guruId:x.g,mapelId:x.m,hari:x.h,jam:x.j})));
        return {...v,hasil,audit:jbAudit(hasil,{...jbAturan(),piketAktif:jdPiketAktif()},jbHari()),pola:jbPolaAudit(hasil,jdTarget())};
      }).filter(v=>!v.audit.hard.length&&v.pola.every(x=>x.ok));
      if(!candidates.length)return toast('Jadwal lama melanggar batasan atau pola pertemuan. Perbaiki atau pilih susun ulang.');
      if(!candidates[0].add.length&&candidates[0].gagal)return toast('Tidak ada slot yang memenuhi semua batasan.');
      $('#jsI').textContent=candidates.length+' alternatif ditemukan. Pilih sebelum diterapkan.';
      jdPilihAlternatif(candidates,ulang);

    }catch(e){toast(e.message);$('#jsI').textContent='Penyusunan gagal.'}},30);
  };
  $('#jsGo').onclick = () => go(false);
  $('#jsAll').onclick = () => dialog(`<h2>Susun ulang semua?</h2><p>Alternatif disusun dari Pembagian Tugas. Jadwal lama tidak diubah sampai usulan diterapkan. Bisa dibatalkan dengan Urungkan.</p><div class="btns" style="justify-content:flex-end"><button class="btn" id="jaNo">Batal</button><button class="btn pri" id="jaOk">Susun ulang</button></div>`, close => { $('#jaNo').onclick = close; $('#jaOk').onclick = () => { close(); go(true); }; });
}


function jdPiketAktif(){return typeof ttAktif==='function'?jbPiketRoster(ttAktif()):[];}
function jdPiketAuditAktif(){return jbPiketAudit(jadwalAktif(),jdPiketAktif(),jbAturan(),jbHari(),jdTarget());}
function jdPiketWarning(q){
  if(!q.days.some(d=>d.team.length))return '<p class="small mut">Jadwal piket belum ditetapkan.</p>';
  const msg=q.hard.length+' pelanggaran · '+q.short+' petugas kurang · '+q.uncovered+' JP tanpa petugas bebas · '+q.noFree+' hari tanpa guru bebas mengajar';
  return '<p class="'+(q.hard.length||q.short||q.uncovered?'note ':'')+'small">Piket saat ini: '+msg+'. <a href="#jadwal" data-jpiket>Lihat pemeriksaan</a></p>';
}
function jdPiketCandidates(){
  const duk=new Map(dukData().pend.map((g,i)=>[g.id,i+1]));
  return guruKegiatan().filter(g=>!isKepsek(g)).map(g=>({id:g.id,duk:duk.get(g.id)||0}));
}
function jdPiketTable(plan){
  return '<div class="scroll"><table><thead><tr><th>Hari</th><th>Petugas (JP hari itu / JP minggu / DUK)</th><th>Cakupan per JP</th></tr></thead><tbody>'+plan.days.map(d=>'<tr><td>'+esc(d.h)+' · '+d.team.length+'/5<br>'+d.noTeach+' bebas mengajar</td><td>'+d.team.map(g=>esc(userName(g.id))+' · '+g.teaches+'/'+g.week+'/'+(g.duk||'—')).join('<br>')+'</td><td>'+d.coverage.map((n,i)=>'<span style="display:inline-block;margin:2px;padding:3px;background:'+(n?'#e5f3e9':'#fce4e0')+'">JP '+(i+1)+': '+n+'</span>').join(' ')+'</td></tr>').join('')+'</tbody></table></div>';
}
function jdPiket(el,w){
  const rules=jbAturan(),people=jdPiketCandidates(),all=guruList(),T=jdTarget(),P=jdTerpasang(),ready=Object.keys(T).length>0&&Object.keys({...T,...P}).every(k=>(T[k]||0)===(P[k]||0));
  const plan=jbPiketPlan(jadwalAktif(),people,rules,jbHari(),T),current=ttAktif().filter(x=>x.kategori==='Piket Harian'),audit=jdPiketAuditAktif(),jadwalBase=jbPiketSnapshot(jadwalAktif());
  el.innerHTML=`<h3>Susun jadwal piket</h3><p class="small">5 guru per hari, maksimal 5 JP mengajar pada hari piket dan satu hari piket per minggu. Utamakan cakupan setiap JP, minimal satu guru bebas mengajar, beban di bawah 30 JP/minggu dan nomor DUK besar. Guru agama non-Islam yang dipisahkan dari kegiatan dan kepala sekolah tidak diusulkan otomatis.</p>
  <details><summary>Pengecualian khusus (${rules.piketKecuali.length} guru)</summary><div class="pick" style="max-height:45vh;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr))">${all.map(g=>'<label><input type="checkbox" data-pkex="'+esc(g.id)+'" '+(rules.piketKecuali.includes(g.id)?'checked':'')+' '+(w?'':'disabled')+'> '+esc(g.nama)+'</label>').join('')}</div></details>
  <p class="note small">${ready?'Jadwal mengajar lengkap.':'Jadwal mengajar belum lengkap. Usulan sementara belum dapat diterapkan.'} · ${plan.short} petugas kurang · ${plan.uncovered} JP tanpa petugas bebas · ${plan.noFree} hari tanpa guru bebas mengajar · ${plan.high} petugas dengan ≥30 JP/minggu.</p>
  <details ${audit.hard.length||audit.uncovered&&current.length?'open':''}><summary>Evaluasi piket resmi saat ini</summary>${jdPiketTable(audit)}${audit.hard.map(x=>'<p class="small note">'+esc(userName(x.g)||x.g||'')+' '+esc(x.h||'')+' · '+esc(x.jenis)+'</p>').join('')}</details><h3>Usulan pengganti</h3>${jdPiketTable(plan)}
  <p class="small mut">Jadwal piket resmi saat ini: ${current.length} penugasan. Usulan tidak otomatis menggantinya. Terapkan untuk memperbarui Tugas Tambahan dan Dasbor Guru Piket.</p>
  ${w?'<button class="btn pri" id="jpkApply" '+(ready&&!plan.short?'':'disabled')+'>Terapkan jadwal piket</button>':''}`;
  if(!w)return;
  el.querySelectorAll('[data-pkex]').forEach(x=>x.onchange=()=>{const s=new Set(jbAturan().piketKecuali);x.checked?s.add(x.dataset.pkex):s.delete(x.dataset.pkex);jbSimpan({...jbAturan(),piketKecuali:[...s]});render()});
  $('#jpkApply').onclick=async()=>{
    if(S.as||flushing||pending())return toast('Selesaikan semua penyimpanan dahulu.');
    if(!await ask('Terapkan jadwal piket?','Usulan mengganti penugasan Piket Harian semester aktif saja. Tugas tambahan lainnya tetap.','Terapkan'))return;
    if(S.as||flushing||pending())return toast('Ada perubahan belum tersimpan.');
    try{const r=await api('simpanPiketJadwal',{tp:tpAktif(),sem:semAktif(),jadwalBase,base:current.map(x=>[x.id,x.guruId,x.jenis].join('|')).sort().join(';'),team:plan.days.flatMap(d=>d.team.map(g=>({id:g.id,h:d.h})))});
      if(!r.ok)throw Error(r.error);await reloadData();toast('Jadwal piket disimpan.');
    }catch(e){toast(e.message)}
  };
}

function jdPilihAlternatif(candidates,ulang){
  let pilih=0;
  const h=hariAktif();
  dialog(`<h2>Bandingkan alternatif jadwal</h2><p class="small">Penugasan piket resmi dipertahankan (maks. 5 JP pada hari piket). Urutan: kelengkapan JP, kelengkapan tim piket dan cakupan JP, guru piket bebas mengajar, prioritas beban/DUK, kemudian preferensi dan kualitas jadwal. Hasil pencarian terbatas, bukan jaminan optimum.</p><div class="scroll"><table><thead><tr><th>Pilih</th><th>JP baru</th><th>JP kurang</th><th>Preferensi belum terpenuhi</th><th>Jeda JP</th><th>Skor kualitas</th><th>Piket kurang / JP tanpa petugas</th></tr></thead><tbody>${candidates.map((v,i)=>'<tr><td><label><input type="radio" name="jsAlt" value="'+i+'" '+(i===0?'checked':'')+'> Alternatif '+(i+1)+(i===0?' (rekomendasi)':'')+'</label></td><td>'+v.add.length+'</td><td>'+v.gagal+'</td><td>'+v.penalti+'</td><td>'+v.kualitas.jeda+'</td><td>'+v.kualitas.skor+'</td><td>'+(v.piket?v.piket.short+' / '+v.piket.uncovered:'—')+'</td></tr>').join('')}</tbody></table></div><div id="jsRincian"></div><div class="btns"><button class="btn" id="jsNo">Batal</button><button class="btn pri" id="jsApply">Terapkan pilihan</button></div>`,close=>{
    function rincian(){
      const v=candidates[pilih],q=v.kualitas;
      $('#jsRincian').innerHTML=`<p class="note small">${v.gagal?'Jadwal belum lengkap: '+v.gagal+' JP. ':''}Tidak ada pelanggaran batasan wajib/pola blok pada alternatif ini. Jeda terpanjang ${q.jedaMax} JP di satu hari, beban tertinggi ${q.bebanMax} JP.</p><details><summary>Distribusi JP dan jeda per guru</summary><div class="scroll"><table><thead><tr><th>Guru</th>${h.map(x=>'<th>'+esc(x)+'</th>').join('')}<th>Total JP</th><th>Total jeda</th></tr></thead><tbody>${q.guru.slice().sort((a,b)=>String(userName(a.g)||a.g).localeCompare(String(userName(b.g)||b.g))).map(g=>'<tr><td>'+esc(userName(g.g)||g.g)+'</td>'+h.map(day=>{const x=g.harian.find(x=>x.h===day);return '<td>'+ (x?.n||0)+(x?.jeda?' (jeda '+x.jeda+')':'')+'</td>'}).join('')+'<td>'+g.total+'</td><td>'+g.gaps+'</td></tr>').join('')}</tbody></table></div></details>${v.piket?'<details><summary>Usulan piket · '+v.piket.noFree+' hari tanpa guru bebas mengajar</summary>'+jdPiketTable(v.piket)+'</details>':''}<details><summary>Preferensi yang belum terpenuhi</summary>${v.audit.soft.map(x=>'<p>'+esc(userName(x.g)||x.g)+' · '+esc(x.h)+(x.j?' JP '+x.j:'')+' · '+esc(x.jenis||'')+'</p>').join('')||'<p>Semua terpenuhi.</p>'}</details>`;
    }
    document.querySelectorAll('[name="jsAlt"]').forEach(b=>b.onchange=()=>{pilih=+b.value;rincian()});
    $('#jsNo').onclick=close;$('#jsApply').onclick=()=>{const v=candidates[pilih];close();jdTerapkan(v,ulang)};rincian();
  });
}

function jdAuto(ulang) {
  const W = JW(), H = hariAktif(), maxH = nNum(W.maxHarian) || 2, blok = +W.blok, M=jbModel({...jbAturan(),piketAktif:typeof jdPiketAktif==='function'?jdPiketAktif():[]},jbHari());
  const all=jadwalAktif(),locked=jbLockedRows(all,M.r),tetap=ulang?locked:all, T = jdTarget();
  const P0 = {}, existing={}; tetap.forEach(x => { const k = x.rombelId + '|' + x.guruId + '|' + x.mapelId; P0[k] = (P0[k] || 0) + 1;(existing[k]||(existing[k]=[])).push(x); });
  const tugas = Object.keys(T).map(k => { const [r, g, m] = k.split('|'); const p=jbSisaPola(T[k],existing[k]||[]);return { k, r, g, m, n: Math.max(0, T[k] - (P0[k] || 0)), p }; });
  if(tugas.some(t=>t.p&&!t.p.ok))throw Error('Ada pertemuan lama yang belum utuh atau tidak sesuai pola 3–6 JP. Perbaiki dahulu atau susun ulang.');
  const todo=tugas.filter(t=>t.n>0);
  const beban = {}; todo.forEach(t => beban[t.g] = (beban[t.g] || 0) + t.n);
  const pecah = n => { if (!blok) return Array(n).fill(1); const a = []; while (n >= 2) { a.push(2); n -= 2; } if (n) a.push(1); return a; };
  const t0 = Date.now(); let alternatif = [];
  for (let it = 0; it < 400 && (it===0||Date.now() - t0 < 2500); it++) {
    const cell = {}, gur = {}, hm = {}, gd={}, add = [];
    let penalti=0;
    const bebas=(g,h,j,len)=>{
      if((gd[g+'|'+h]||0)+len>M.cap(h,g)||Array.from({length:len},(_,d)=>M.mode(g,h,j+d)==='wajib').some(Boolean))return false;
      if(M.urut(g)===Infinity)return true;
      const seq=Array.from({length:len},(_,d)=>j+d);
      for(let n=1;n<=jpHari(h);n++)if(gur[g+'|'+h+'|'+n])seq.push(n);
      return jbRun(seq)<=M.urut(g);
    };
    const biaya=(g,h,j,len)=>Array.from({length:len},(_,d)=>M.mode(g,h,j+d)==='preferensi'?1:0).reduce((a,b)=>a+b,0);
    const mutu=(g,h,j,len)=>{
      const before=[];for(let n=1;n<=jpHari(h);n++)if(gur[g+'|'+h+'|'+n])before.push(n);
      const after=before.concat(Array.from({length:len},(_,d)=>j+d));
      return M.r.rata*(2*before.length*len+len*len)+M.r.jeda*3*(jbJeda(after)-jbJeda(before))+(after.length>hariAktif().includes(h)*jpHari(h)-M.r.minKosong?20:0);
    };
    const catat=(g,h,j,len)=>{gd[g+'|'+h]=(gd[g+'|'+h]||0)+len;penalti+=biaya(g,h,j,len);};
    tetap.forEach(x => { catat(x.guruId,x.hari,+x.jam,1); cell[x.rombelId + '|' + x.hari + '|' + x.jam] = 1; gur[x.guruId + '|' + x.hari + '|' + x.jam] = 1; const k = x.rombelId + '|' + x.mapelId + '|' + x.hari; hm[k] = (hm[k] || 0) + 1; });
    const urut = todo.slice().sort((a,b)=> (Number(!!b.p)-Number(!!a.p))*40 + (beban[b.g]-beban[a.g])+(Math.random()-.5)*(it?30:0));
    let gagal = 0;
    urut.forEach(t => {
      let sisa = [];
      const terpakai=new Set(t.p?.hari||[]);
      (t.p?t.p.sisa:pecah(t.n)).forEach(len => {
        const cand = [];
        H.forEach(h => { const k = t.r + '|' + t.m + '|' + h, sudah = hm[k] || 0; if(t.p?(terpakai.has(h)||sudah>0):sudah+len>maxH)return;
          for (let j = 1; j + len - 1 <= jpHari(h); j++) { let ok = bebas(t.g,h,j,len); for (let d = 0; d < len; d++) if (cell[t.r + '|' + h + '|' + (j + d)] || gur[t.g + '|' + h + '|' + (j + d)]) { ok = false; break; } if (ok) cand.push({ h, j, s: biaya(t.g,h,j,len)*1000 + mutu(t.g,h,j,len) + sudah * 10 + Math.random() * (it%3===2?20:4) + (j > jpHari(h) - 1 ? 1 : 0) }); } });
        if (!cand.length) { sisa.push(len); return; }
        cand.sort((a, b) => a.s - b.s); const c = cand[0]; catat(t.g,c.h,c.j,len);if(t.p)terpakai.add(c.h);
        for (let d = 0; d < len; d++) { cell[t.r + '|' + c.h + '|' + (c.j + d)] = 1; gur[t.g + '|' + c.h + '|' + (c.j + d)] = 1; add.push({ r: t.r, g: t.g, m: t.m, h: c.h, j: c.j + d }); }
        hm[t.r + '|' + t.m + '|' + c.h] = (hm[t.r + '|' + t.m + '|' + c.h] || 0) + len;
      });
      if(t.p){gagal+=sisa.reduce((a,b)=>a+b,0);return;} // blok wajib tidak boleh dipecah
      /* blok alokasi lain yang gagal dicoba sebagai jam tunggal */
      sisa.forEach(len => { for (let u = 0; u < len; u++) { const cand = []; H.forEach(h => { const k = t.r + '|' + t.m + '|' + h; if ((hm[k] || 0) >= maxH) return; for (let j = 1; j <= jpHari(h); j++) if (bebas(t.g,h,j,1)&&!cell[t.r + '|' + h + '|' + j] && !gur[t.g + '|' + h + '|' + j]) cand.push({ h, j, s: biaya(t.g,h,j,1)*1000+mutu(t.g,h,j,1)+(hm[k] || 0) * 10 + Math.random() * (it%3===2?20:4) }); });
        if (!cand.length) { gagal++; continue; } cand.sort((a, b) => a.s - b.s); const c = cand[0]; catat(t.g,c.h,c.j,1); cell[t.r + '|' + c.h + '|' + c.j] = 1; gur[t.g + '|' + c.h + '|' + c.j] = 1; add.push({ r: t.r, g: t.g, m: t.m, h: c.h, j: c.j }); hm[t.r + '|' + t.m + '|' + c.h] = (hm[t.r + '|' + t.m + '|' + c.h] || 0) + 1; } });
    });
    const hasil=tetap.concat(add.map(x=>({rombelId:x.r,guruId:x.g,mapelId:x.m,hari:x.h,jam:x.j})));
    const kualitas=jbKualitas(hasil,M.r,M.hari);
    penalti=jbAudit(hasil,M.r,M.hari).soft.length;
    alternatif=jbAlternatif(alternatif,{add,gagal,penalti,kualitas,it:it+1,terkunci:locked.map(x=>x.id)});
    if(it>=24&&alternatif.length>=3&&alternatif[0].gagal===0&&alternatif[0].penalti===0)break;
  }
  const repairDeadline=Date.now()+1800;
  for(const v of alternatif.slice()){
    if(!v.gagal||Date.now()>=repairDeadline)break;
    const next=jbRepair(v,tetap,T,M.r,M.hari,maxH,repairDeadline);
    if(next!==v)alternatif=jbAlternatif(alternatif,next);
    if(alternatif[0].gagal===0)break;
  }
  if(typeof jdPiketCandidates==='function'){
    const people=jdPiketCandidates();
    if(people.length){
      alternatif=alternatif.map(v=>({...v,piket:jbPiketPlan(tetap.concat(v.add.map(x=>({guruId:x.g,hari:x.h,jam:x.j}))),people,M.r,M.hari,T)}))
        .sort((a,b)=>a.gagal-b.gagal||jbPiketCompare(a.piket,b.piket)||jbBanding(a,b));
    }
  }
  const best=alternatif[0];return {...best,alternatif};
}
function jdTerapkan(r, ulang) {
  const rows = [], baru = new Set(r.terkunci||[]);
  r.add.forEach(a => { const id = jdId(a.r, a.h, a.j); baru.add(id); rows.push({ id, tp: tpAktif(), sem: semAktif(), hari: a.h, jam: String(a.j), rombelId: a.r, guruId: a.g, mapelId: a.m, hapus: '' }); });
  if (ulang) jadwalAktif().forEach(x => { if (!baru.has(x.id)) rows.push(Object.assign({}, x, { hapus: '1' })); });
  if (rows.length) upsertLocal('jadwal', rows, { undoLabel: ulang ? 'susun ulang jadwal' : 'isi jadwal otomatis' });
  render(); toast(`${r.add.length} JP terpasang${r.gagal ? `; ${r.gagal} JP tidak muat (lihat tab Bentrok & kekurangan)` : ''}`, true);
}
/* ---------- waktu ---------- */
function jdWaktu(el, w) {
  const W = JW(), dis = w ? '' : 'disabled';
  el.innerHTML = `<p class="small mut">Atur jumlah JP, jam mulai, kegiatan pembuka (upacara/pembiasaan), dan istirahat per hari. Istirahat ditulis <b>setelah JP ke-:menit</b>, mis. <code>4:20,6:30</code>. Tersimpan otomatis.</p>
   <div class="row" style="margin:8px 0"><label class="f">Lama 1 JP (menit)<input id="jwD" type="number" value="${esc(W.durasi)}" style="width:90px" ${dis}></label></div>
   <div class="scroll"><table><thead><tr><th>Hari</th><th class="c">Dipakai</th><th class="c">Jumlah JP</th><th>Mulai</th><th class="c">Pembuka (menit)</th><th>Kegiatan pembuka</th><th>Istirahat</th><th class="c">Lama JP khusus</th><th>Selesai</th></tr></thead><tbody>
   ${HARI_ALL.map(h => { const P = W.per[h], b = baris_waktu(h), on = W.hari.includes(h); return `<tr><td><b>${h}</b></td><td class="c"><input type="checkbox" data-on="${h}" ${on ? 'checked' : ''} ${dis}></td><td class="c"><input data-w="${h}|jp" type="number" min="0" max="12" value="${esc(P.jp)}" style="width:64px" ${dis}></td><td><input data-w="${h}|mulai" value="${esc(P.mulai)}" style="width:76px" ${dis}></td>
    <td class="c"><input data-w="${h}|pembuka" type="number" value="${esc(P.pembuka)}" style="width:64px" ${dis}></td><td><input data-w="${h}|ketPembuka" value="${esc(P.ketPembuka)}" style="width:170px" ${dis}></td><td><input data-w="${h}|ist" value="${esc(P.ist)}" style="width:100px" ${dis}></td><td class="c"><input data-w="${h}|durasi" type="number" value="${esc(P.durasi || '')}" placeholder="${esc(W.durasi)}" style="width:64px" ${dis}></td><td class="small">${on && b.length ? b[b.length - 1].w.split('–')[1] : '–'}</td></tr>`; }).join('')}</tbody></table></div>`;
  if (!w) return;
  $('#jwD').onchange = e => { jwSimpan(W => W.durasi = nNum(e.target.value) || 40); render(); };
  el.querySelectorAll('[data-on]').forEach(c => c.onchange = () => { jwSimpan(W => { const s = new Set(W.hari); c.checked ? s.add(c.dataset.on) : s.delete(c.dataset.on); W.hari = HARI_ALL.filter(h => s.has(h)); }); render(); });
  el.querySelectorAll('[data-w]').forEach(i => i.onchange = () => { const [h, k] = i.dataset.w.split('|'); jwSimpan(W => { W.per[h] = Object.assign({}, W.per[h], { [k]: i.value.trim() }); }); render(); });
}
/* ---------- cetak ---------- */
function wakaKur() { const t = ttAktif().find(x => x.kategori === 'Wakil Kepala Sekolah' && /kurikulum|akademik/i.test(x.jenis)); return t ? (S.d.users || []).find(u => u.id === t.guruId) || {} : {}; }
const ttdJadwal = () => { const wk = wakaKur(); return ttdDua('Mengetahui,<br>Kepala Sekolah,', cfg('kepsek'), cfg('nipKepsek'), `${esc(cfg('kota') || 'Tangerang')}, ${tglHariIni()}<br>Wakil Kepala Sekolah Bid. Kurikulum,`, wk.nama, wk.nip); };
const judulJd = (j, sub) => `${kopImg()}<p class="jd">${j}</p>${sub ? `<p class="jd">${sub}</p>` : ''}<p class="jd">${judulTP()} · SEMESTER ${esc(String(semAktif()).toUpperCase())}</p><div style="height:6px"></div>`;
function gridCetak(cellFn) { const H = hariAktif(), mx = maxJP(), RW = {}; H.forEach(h => RW[h] = baris_waktu(h));
  return `<table class="t jdc"><thead><tr><th style="width:12mm">JAM</th>${H.map(h => `<th>${h.toUpperCase()}</th>`).join('')}</tr></thead><tbody>${Array.from({ length: mx }, (_, i) => i + 1).map(j => `<tr><td class="c"><b>${j}</b></td>${H.map(h => { const r = RW[h].find(x => x.j === j); return r ? `<td class="c">${cellFn(h, j) || ''}<div class="wk">${r.w}</div></td>` : '<td style="background:#eee"></td>'; }).join('')}</tr>`).join('')}</tbody></table>`; }
function gJadwalKelas(r) { const { byCell } = jdIndex();
  return halaman(judulJd('JADWAL PELAJARAN', 'KELAS ' + esc(r.nama)) + `<p style="font-size:11pt">Wali kelas: ${esc(userName(r.waliId) || '……………………')}</p>` + gridCetak((h, j) => { const c = byCell[r.id + '|' + h + '|' + j]; return c ? `<b>${esc(mapelOf(c.mapelId).nama || '')}</b><br><span class="g">${esc(userName(c.guruId))}</span>` : ''; }) + ttdJadwal()); }
function gJadwalGuru(g) { const { byGuru } = jdIndex(), rbN = Object.fromEntries(rombelTP().map(r => [r.id, r.nama])), n = jadwalAktif().filter(x => x.guruId === g.id).length;
  return halaman(judulJd('JADWAL MENGAJAR GURU', esc(String(g.nama).toUpperCase())) + `<p style="font-size:11pt">NIP. ${esc(g.nip || '-')} · Jumlah ${n} JP per minggu</p>` + gridCetak((h, j) => (byGuru[g.id + '|' + h + '|' + j] || []).map(x => `<b>${esc(rbN[x.rombelId] || '')}</b><br><span class="g">${esc(mapelOf(x.mapelId).nama || '')}</span>`).join('<br>')) + ttdJadwal()); }
function gJadwalInduk(h) { const rb = rombelTP(), { byCell } = jdIndex(), RW = baris_waktu(h).filter(x => x.t === 'jp');
  return halaman(judulJd('JADWAL PELAJARAN INDUK', 'HARI ' + h.toUpperCase()) + `<table class="t jdc ind"><thead><tr><th style="width:24mm">JAM</th>${rb.map(r=>`<th>${esc(r.nama)}</th>`).join('')}</tr></thead><tbody>${RW.map(t=>`<tr><th>JP ${t.j}<div class="wk">${t.w}</div></th>${rb.map(r=>{const c=byCell[r.id+'|'+h+'|'+t.j];return `<td class="c">${c?`<b>${esc(kodeMapel(c.mapelId))}</b><br><span class="g">${esc(kodeGuru(c.guruId))}</span>`:''}</td>`}).join('')}</tr>`).join('')}</tbody></table>
   <p style="font-size:8.5pt;margin-top:4px">Kode guru: ${uniq(jadwalAktif().map(x => x.guruId)).map(id => `${esc(kodeGuru(id))} = ${esc(userName(id))}`).sort().join(' · ')}</p>` + ttdJadwal(), true); }
function jadwalExcel() {
  const wb = XLSX.utils.book_new(), rb = rombelTP(), H = hariAktif(), { byCell } = jdIndex();
  const rows = [['JADWAL PELAJARAN INDUK · TP ' + tpAktif() + ' · Semester ' + semAktif()], [], ['Hari', 'Jam', 'Waktu', ...rb.map(r => r.nama)]];
  H.forEach(h => baris_waktu(h).filter(x => x.t === 'jp').forEach(x => rows.push([h, x.j, x.w, ...rb.map(r => { const c = byCell[r.id + '|' + h + '|' + x.j]; return c ? `${kodeMapel(c.mapelId)} / ${kodeGuru(c.guruId)}` : ''; })])));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), 'Induk');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Hari', 'Jam', 'Kelas', 'Mapel', 'Guru'], ...jadwalAktif().sort((a, b) => HARI_ALL.indexOf(a.hari) - HARI_ALL.indexOf(b.hari) || a.jam - b.jam).map(x => [x.hari, +x.jam, (rb.find(r => r.id === x.rombelId) || {}).nama, mapelOf(x.mapelId).nama, userName(x.guruId)])]), 'Daftar');
  saveFile(`Jadwal Pelajaran ${tpAktif().replace('/', '-')} ${semAktif()}.xlsx`, xlsxBlob(wb));
}
function jdCetak(el) {
  const rb = rombelTP(), gs = uniq(jadwalAktif().map(x => x.guruId)).map(id => (S.d.users || []).find(u => u.id === id)).filter(Boolean).sort(urutNama);
  el.innerHTML = `<p class="small mut">Kertas Folio/F4. Jadwal per kelas dan per guru tegak (satu halaman per kelas/guru); jadwal induk mendatar, satu halaman per hari dengan kode mapel/guru.</p>
   <div class="btns" style="flex-wrap:wrap"><button class="btn pri" id="jcK">Jadwal semua kelas</button><button class="btn" id="jcG">Jadwal semua guru</button><button class="btn" id="jcI">Jadwal induk (per hari)</button><button class="btn" id="jcX">Unduh Excel</button></div>
   <div class="row" style="margin-top:12px"><label class="f">Satu kelas<select id="jc1">${optHtml(rb.map(r => [r.id, r.nama]), '')}</select></label><button class="btn sm" id="jc1b" style="align-self:end">Cetak</button>
    <label class="f">Satu guru<select id="jc2">${optHtml(gs.map(g => [g.id, g.nama]), '')}</select></label><button class="btn sm" id="jc2b" style="align-self:end">Cetak</button></div>`;
  $('#jcK').onclick = () => pratinjau('Jadwal pelajaran per kelas', rb.map(gJadwalKelas), { xlsx: jadwalExcel });
  $('#jcG').onclick = () => pratinjau('Jadwal mengajar per guru', gs.map(gJadwalGuru), { xlsx: jadwalExcel });
  $('#jcI').onclick = () => pratinjau('Jadwal pelajaran induk', hariAktif().map(gJadwalInduk), { xlsx: jadwalExcel });
  $('#jcX').onclick = jadwalExcel;
  $('#jc1b').onclick = () => { const r = rb.find(x => x.id === $('#jc1').value); if (r) pratinjau('Jadwal kelas ' + r.nama, [gJadwalKelas(r)], { xlsx: jadwalExcel }); };
  $('#jc2b').onclick = () => { const g = gs.find(x => x.id === $('#jc2').value); if (g) pratinjau('Jadwal ' + g.nama, [gJadwalGuru(g)], { xlsx: jadwalExcel }); };
}

/* ===== KURIKULUM: PERANGKAT PEMBELAJARAN ===== */
const PA_DEF = ['CP & ATP', 'Prota', 'Prosem', 'Modul Ajar', 'KKTP', 'Asesmen Diagnostik', 'LKPD/Bahan Ajar', 'Analisis Hasil Asesmen'];
function paItems() { try { const a = JSON.parse(cfg('perangkatItems') || 'null'); if (Array.isArray(a) && a.length) return a; } catch (e) { } return PA_DEF; }
const paId = gid => `${gid}|${tpAktif()}|${semAktif()}`;
function paGet(gid) { const r = live('perangkat').find(x => x.id === paId(gid)); let it = {}; try { it = JSON.parse((r && r.items) || '{}'); } catch (e) { } return { r, it, cat: (r && r.catatan) || '' }; }
const paPct = gid => { const I = paItems(), { it } = paGet(gid); return I.length ? Math.round(I.filter(x => it[x]).length / I.length * 100) : 0; };
function paSimpan(gid, ubah, label) { const P = paGet(gid), it = Object.assign({}, P.it), o = { it, cat: P.cat }; ubah(o);
  upsertLocal('perangkat', [Object.assign({ id: paId(gid), tp: tpAktif(), sem: semAktif(), guruId: gid }, P.r || {}, { items: JSON.stringify(o.it), catatan: o.cat, hapus: '' })], { undoLabel: label }); toast('Tersimpan', true); }
VIEWS.perangkat = el => {
  if (perluGS(el, 'perangkat')) return;
  const I = paItems(), w = can('perangkat'), semua = w || has('Kepala Sekolah', 'Kurikulum'), gs = guruList().filter(g => semua || g.id === S.id);
  const avg = gs.length ? Math.round(gs.reduce((a, g) => a + paPct(g.id), 0) / gs.length) : 0, lengkap = gs.filter(g => paPct(g.id) === 100).length;
  el.innerHTML = `<div class="sheet"><span class="pill">Perangkat pembelajaran · TP ${esc(tpAktif())} · Semester ${esc(semAktif())}</span>
   ${semua ? `<div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:10px 0"><div class="stat"><b>${avg}%</b><span>rata-rata kelengkapan</span></div><div class="stat"><b>${lengkap} / ${gs.length}</b><span>guru sudah lengkap</span></div><div class="stat"><b>${gs.filter(g => !paPct(g.id)).length}</b><span>guru belum mengumpulkan</span></div></div>` : ''}
   <div class="row" style="justify-content:space-between;margin:8px 0"><span class="small mut">${w ? 'Centang dokumen yang sudah dikumpulkan &amp; diverifikasi. Tersimpan otomatis.' : 'Status perangkat ajar yang sudah diverifikasi Kurikulum.'}</span>
    <div class="btns">${w ? '<button class="btn sm" id="paI">Ubah daftar dokumen</button>' : ''}<button class="btn sm" id="paX">Unduh Excel</button>${semua ? '<button class="btn sm" id="paP">Cetak rekap (F4)</button>' : ''}</div></div>
   <div class="scroll" style="max-height:64vh"><table><thead><tr><th>Guru</th>${I.map(x => `<th class="c" style="white-space:normal;min-width:70px;font-size:.78rem">${esc(x)}</th>`).join('')}<th class="c">%</th><th>Catatan</th></tr></thead><tbody>
   ${gs.map(g => { const { it, cat } = paGet(g.id), p = paPct(g.id); return `<tr><td style="min-width:190px"><b>${esc(g.nama)}</b></td>${I.map((x, i) => `<td class="c">${w ? `<input type="checkbox" data-pa="${esc(g.id)}" data-i="${i}" ${it[x] ? 'checked' : ''} style="width:18px;height:18px">` : it[x] ? '✓' : ''}</td>`).join('')}<td class="c"><span class="tag ${p === 100 ? 'ok' : p >= 50 ? 'wait' : 'no'}">${p}%</span></td><td>${w ? `<input data-pc="${esc(g.id)}" value="${esc(cat)}" style="width:180px;min-height:32px">` : esc(cat)}</td></tr>`; }).join('') || '<tr><td class="mut" colspan="20">Belum ada data guru.</td></tr>'}</tbody></table></div></div>`;
  kurPerangkat(el,gs,I);
  $('#paX').onclick = paExcel; $('#paP') && ($('#paP').onclick = () => pratinjau('Rekap kelengkapan perangkat pembelajaran', [gPerangkat()], { xlsx: paExcel }));
  if (!w) return;
  el.querySelectorAll('[data-pa]').forEach(c => c.onchange = () => { const x = I[+c.dataset.i]; paSimpan(c.dataset.pa, o => { if (c.checked) o.it[x] = tglHariIni(); else delete o.it[x]; }, `ubah perangkat ${userName(c.dataset.pa)}`); render(); });
  el.querySelectorAll('[data-pc]').forEach(i => i.onchange = () => paSimpan(i.dataset.pc, o => o.cat = i.value.trim(), `ubah catatan perangkat ${userName(i.dataset.pc)}`));
  $('#paI').onclick = () => dialog(`<h2>Daftar dokumen perangkat</h2><p class="small mut">Satu dokumen per baris. Centangan lama tetap tersimpan selama nama dokumennya sama.</p><textarea id="paT" rows="11" style="width:100%">${esc(I.join('\n'))}</textarea>
    <div class="btns" style="justify-content:space-between;margin-top:10px"><button class="btn" id="paR">Kembalikan bawaan</button><span><button class="btn" id="paN">Batal</button> <button class="btn pri" id="paOk">Simpan</button></span></div>`, close => {
    $('#paN').onclick = close; $('#paR').onclick = () => { $('#paT').value = PA_DEF.join('\n'); };
    $('#paOk').onclick = () => { const a = uniq($('#paT').value.split('\n').map(x => x.trim()).filter(Boolean)); close(); upsertLocal('config', [{ id: 'perangkatItems', value: JSON.stringify(a) }], { undoLabel: 'ubah daftar dokumen perangkat' }); render(); toast('Tersimpan', true); }; });
};
function paExcel() { const I = paItems(); const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['KELENGKAPAN PERANGKAT PEMBELAJARAN · TP ' + tpAktif() + ' · Semester ' + semAktif()], [], ['No', 'Nama', 'NIP', ...I, 'Persen', 'Catatan'], ...guruList().filter(g=>can('perangkat')||has('Kepala Sekolah','Kurikulum')||g.id===S.id).map((g, i) => { const { it, cat } = paGet(g.id); return [i + 1, g.nama, g.nip || '', ...I.map(x => it[x] ? '✓ ' + (it[x] === true || it[x] === 1 ? '' : it[x]) : '-'), paPct(g.id) + '%', cat]; })]), 'Perangkat');
  saveFile(`Perangkat Pembelajaran ${tpAktif().replace('/', '-')} ${semAktif()}.xlsx`, xlsxBlob(wb)); }
function gPerangkat() { const I = paItems(), gs = guruList(), wk = wakaKur();
  return halaman(judulJd('REKAP KELENGKAPAN PERANGKAT PEMBELAJARAN', esc(String(cfg('sekolah')).toUpperCase())) + `<table class="t kn"><thead><tr><th style="width:8mm">No</th><th style="width:62mm">NAMA / NIP</th>${I.map(x => `<th style="font-weight:normal">${esc(x)}</th>`).join('')}<th style="width:12mm">%</th><th style="width:34mm">KET</th></tr></thead><tbody>
   ${gs.map((g, i) => { const { it, cat } = paGet(g.id); return `<tr><td class="c">${i + 1}</td><td class="nm">${fitNama(g.nama, 34, 9)}<br><span class="np">NIP. ${esc(g.nip || '-')}</span></td>${I.map(x => `<td class="c">${it[x] ? '✓' : ''}</td>`).join('')}<td class="c">${paPct(g.id)}</td><td style="font-size:8pt">${esc(cat)}</td></tr>`; }).join('')}</tbody></table>` + ttdDua('Mengetahui,<br>Kepala Sekolah,', cfg('kepsek'), cfg('nipKepsek'), `${esc(cfg('kota') || 'Tangerang')}, ${tglHariIni()}<br>Wakil Kepala Sekolah Bid. Kurikulum,`, wk.nama, wk.nip), true); }

/* ===== KURIKULUM: CADANGAN & SKENARIO (pembagian tugas, tugas tambahan, jadwal) ===== */
const SK_CH = 40000;
function sknList() { const by = {}; live('skenario').forEach(r => { const o = by[r.sid] = by[r.sid] || { sid: r.sid, nama: r.nama, ket: r.ket, tp: r.tp, sem: r.sem, parts: [], waktu: r.ubahPada || r.inputPada || '' }; o.parts[+r.urut || 0] = r; if (r.nama) { o.nama = r.nama; o.ket = r.ket; } });
  return Object.values(by).filter(o => o.parts.length && o.parts.every(Boolean)).sort((a, b) => String(b.sid).localeCompare(String(a.sid))); }
function sknData(o) { try { return JSON.parse(o.parts.map(p => p.data).join('')); } catch (e) { return null; } }
const SKN_T = { tugas: ['id', 'guruId', 'mapelId', 'rombelId', 'jp'], tt: ['id', 'guruId', 'kategori', 'jenis', 'peran', 'jam', 'ket', 'berperan', 'nilai', 'kelasId'], jadwal: ['id', 'hari', 'jam', 'rombelId', 'guruId', 'mapelId'] };
const sknAktifRows = t => t === 'tugas' ? tugasAktif() : t === 'tt' ? ttAktif() : jadwalAktif();
function sknSnap() { const o = { v: 1 }; Object.entries(SKN_T).forEach(([t, f]) => o[t] = sknAktifRows(t).map(r => f.map(k => r[k] ?? ''))); return o; }
function sknBuatRows(nama, ket) { const sid = 'k' + Date.now().toString(36), s = JSON.stringify(sknSnap()), n = Math.max(1, Math.ceil(s.length / SK_CH));
  return Array.from({ length: n }, (_, i) => ({ id: sid + '#' + i, sid, tp: tpAktif(), sem: semAktif(), nama: i ? '' : nama, ket: i ? '' : ket, urut: String(i), data: s.slice(i * SK_CH, (i + 1) * SK_CH), hapus: '' })); }
function sknRingkas(d) { if (!d) return '–'; const jp = (d.tugas || []).reduce((a, r) => a + nNum(r[4]), 0); return `${(d.tugas || []).length} tugas mengajar · ${jp} JP · ${(d.tt || []).length} tugas tambahan · ${(d.jadwal || []).length} JP jadwal`; }
VIEWS.skenario = el => {
  if (perluGS(el, 'skenario')) return;
  const L = sknList(), w = can('skenario') && can('tugas');
  el.innerHTML = `<div class="sheet"><span class="pill">Cadangan &amp; skenario · TP ${esc(tpAktif())} · Semester ${esc(semAktif())}</span>
   <p class="small" style="margin-top:10px">Cadangan menyimpan salinan <b>Pembagian Tugas, Tugas Tambahan, dan Jadwal Pelajaran</b> semester ini. Pakai untuk menyiapkan rencana lain (mis. "Januari 2027 – guru IPA bertambah"), membandingkannya, lalu membuka yang dipilih. Data siswa, guru, nilai, dan SK tidak ikut berubah.</p>
   ${w ? `<div class="row" style="margin:10px 0"><label class="f">Nama cadangan<input id="snN" placeholder="mis. Rencana B – Januari 2027" style="min-width:260px"></label><label class="f">Catatan<input id="snK" style="min-width:220px"></label><button class="btn pri" id="snGo" style="align-self:end">Simpan yang sekarang</button></div>` : '<p class="mut small">Hanya Kurikulum/Admin yang bisa membuat atau membuka cadangan.</p>'}
   <p class="small mut">Sekarang: ${sknRingkas(sknSnap())}</p>
   <div class="scroll"><table><thead><tr><th>Cadangan</th><th>Semester</th><th>Isi</th><th>Disimpan</th><th></th></tr></thead><tbody>
   ${L.map(o => { const d = sknData(o), beda = o.tp !== tpAktif() || o.sem !== semAktif(); return `<tr><td><b>${esc(o.nama || 'Tanpa nama')}</b><div class="small mut">${esc(o.ket || '')}</div></td><td class="small">${esc(o.tp)} ${esc(o.sem)}</td><td class="small">${sknRingkas(d)}</td><td class="small">${esc(String(o.waktu).slice(0, 16))}</td>
    <td style="white-space:nowrap"><button class="btn sm" data-s="cmp" data-id="${esc(o.sid)}">Bandingkan</button>${w && !beda ? ` <button class="btn sm pri" data-s="buka" data-id="${esc(o.sid)}">Buka</button>` : ''}${w ? ` <button class="btn sm" data-s="ren" data-id="${esc(o.sid)}">Ubah nama</button> <button class="btn sm" data-s="del" data-id="${esc(o.sid)}">Hapus</button>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="5" class="mut">Belum ada cadangan.</td></tr>'}</tbody></table></div></div>`;
  if (w) $('#snGo').onclick = () => { const n = $('#snN').value.trim() || 'Cadangan ' + tglHariIni(); upsertLocal('skenario', sknBuatRows(n, $('#snK').value.trim()), { undoLabel: 'buat cadangan ' + n }); render(); toast('Cadangan disimpan', true); };
  el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const o = L.find(x => x.sid === b.dataset.id); ({ cmp: sknBanding, buka: sknBuka, ren: sknRen, del: sknDel })[b.dataset.s](o); });
};
function sknBanding(o) { const d = sknData(o) || {}, gs = {}, add = (k, g, n) => { (gs[g] = gs[g] || { a: 0, b: 0, ta: 0, tb: 0 })[k] += n; };
  tugasAktif().forEach(t => add('a', t.guruId, nNum(t.jp))); (d.tugas || []).forEach(r => add('b', r[1], nNum(r[4]))); ttAktif().forEach(t => add('ta', t.guruId, 1)); (d.tt || []).forEach(r => add('tb', r[1], 1));
  const rows = Object.entries(gs).map(([g, v]) => ({ g, ...v })).filter(x => x.a !== x.b || x.ta !== x.tb).sort((a, b) => urutNama({ nama: userName(a.g) }, { nama: userName(b.g) }));
  dialog(`<h2 data-wide>Bandingkan: sekarang vs "${esc(o.nama)}"</h2><p class="small mut">Sekarang: ${sknRingkas(sknSnap())}<br>Cadangan: ${sknRingkas(d)}</p>
   <div style="max-height:52vh;overflow:auto"><table><thead><tr><th>Guru</th><th class="c">JP sekarang</th><th class="c">JP cadangan</th><th class="c">Tugas tambahan sekarang</th><th class="c">Tugas tambahan cadangan</th></tr></thead><tbody>
   ${rows.map(x => `<tr><td>${esc(userName(x.g) || '(pegawai terhapus)')}</td><td class="c">${x.a}</td><td class="c"><b>${x.b}</b></td><td class="c">${x.ta}</td><td class="c"><b>${x.tb}</b></td></tr>`).join('') || '<tr><td colspan="5" class="mut">Tidak ada perbedaan jumlah JP atau tugas tambahan per guru.</td></tr>'}</tbody></table></div>
   <div class="btns" style="justify-content:flex-end;margin-top:10px"><button class="btn pri" id="sbOk">Tutup</button></div>`, close => { $('#sbOk').onclick = close; }); }
function sknBuka(o) { const d = sknData(o); if (!d) { toast('Cadangan rusak/tidak lengkap'); return; }
  dialog(`<h2>Buka "${esc(o.nama)}"?</h2><p>Pembagian Tugas, Tugas Tambahan, dan Jadwal semester ini diganti dengan isi cadangan. Isi yang sekarang <b>otomatis disimpan dulu</b> sebagai cadangan baru, jadi tidak hilang. Bisa juga dibatalkan dengan Urungkan.</p><p class="small mut">${sknRingkas(d)}</p>
   <div class="btns" style="justify-content:flex-end"><button class="btn" id="skNo">Batal</button><button class="btn pri" id="skOk">Buka</button></div>`, close => { $('#skNo').onclick = close; $('#skOk').onclick = () => { close();
    const parts = []; upsertLocal('skenario', sknBuatRows('Otomatis sebelum membuka ' + o.nama, 'disimpan ' + tglHariIni()), { undoLabel: 'x' }); parts.push(UNDO.pop());
    Object.entries(SKN_T).forEach(([t, f]) => { const snap = (d[t] || []).map(a => { const r = { tp: tpAktif(), sem: semAktif(), hapus: '' }; f.forEach((k, i) => r[k] = a[i]); return r; }), ids = new Set(snap.map(r => r.id));
      const rows = sknAktifRows(t).filter(r => !ids.has(r.id)).map(r => Object.assign({}, r, { hapus: '1' })).concat(snap.map(r => Object.assign({}, (S.d[t] || []).find(x => x.id === r.id) || {}, r)));
      if (rows.length) { upsertLocal(t, rows, { undoLabel: 'x' }); parts.push(UNDO.pop()); } });
    pushUndo('buka cadangan ' + o.nama, () => parts.reverse().forEach(u => u.fn())); render(); toast('Sekarang memakai: ' + o.nama, true); }; }); }
function sknRen(o) { dialog(`<h2>Ubah cadangan</h2><label class="f">Nama<input id="srN" value="${esc(o.nama)}"></label><label class="f">Catatan<input id="srK" value="${esc(o.ket || '')}"></label><div class="btns" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="srNo">Batal</button><button class="btn pri" id="srOk">Simpan</button></div>`, close => {
  $('#srNo').onclick = close; $('#srOk').onclick = () => { close(); upsertLocal('skenario', [Object.assign({}, o.parts[0], { nama: $('#srN').value.trim() || o.nama, ket: $('#srK').value.trim() })], { undoLabel: 'ubah nama cadangan' }); render(); }; }); }
function sknDel(o) { dialog(`<h2>Hapus cadangan "${esc(o.nama)}"?</h2><p class="small">Data yang sedang dipakai tidak berubah. Bisa dibatalkan dengan Urungkan.</p><div class="btns" style="justify-content:flex-end"><button class="btn" id="sdNo">Batal</button><button class="btn pri" id="sdOk">Hapus</button></div>`, close => {
  $('#sdNo').onclick = close; $('#sdOk').onclick = () => { close(); upsertLocal('skenario', o.parts.map(p => Object.assign({}, p, { hapus: '1' })), { undoLabel: 'hapus cadangan ' + o.nama }); render(); }; }); }
