/* ===== EKSTRAKURIKULER, PROGRAM KERJA OSIS, KOKURIKULER ===== */
const NILAI_EKS = ['Sangat Baik', 'Baik', 'Cukup', 'Kurang'];
const eksSaya = () => live('ekskul').filter(e => isAdmin() || has('Kesiswaan', 'OSIS', 'Kepala Sekolah') || e.pembinaId === S.id);
const bisaEks = e => isAdmin() || has('Kesiswaan', 'OSIS') || e.pembinaId === S.id;
VIEWS.ekskul = el => {
  if (perluGS(el, 'ekskul')) return;
  const TAB = [['eks', 'Ekstrakurikuler'], ['osis', 'Program kerja OSIS']]; TAB.push(['evaluasi','Evaluasi kegiatan']); let tab = LS.get('ekTab', 'eks'); if (!TAB.some(t => t[0] === tab)) tab = 'eks';
  el.innerHTML = `<div class="sheet"><span class="pill">Ekstrakurikuler & OSIS · TP ${esc(tpAktif())}</span><div class="chips" id="ekT" style="margin:10px 0 12px">${TAB.map(([k, t]) => `<button class="chip ${tab === k ? 'on' : ''}" data-k="${k}">${t}</button>`).join('')}</div><div id="ekB"></div></div>`;
  $('#ekT').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { LS.set('ekTab', b.dataset.k); render(); } };
  (tab === 'eks' ? ekEks : tab==='evaluasi'?ekEvaluasi:ekOsis)($('#ekB'));
};
function ekEks(el) {
  const E = eksSaya().sort((a, b) => a.nama.localeCompare(b.nama, 'id')), kelola = !S.as&&(isAdmin() || has('Kesiswaan', 'OSIS', 'Kurikulum')); let id = LS.get('ekSel', ''); const e = E.find(x => x.id === id) || E[0];
  const ang = ek => live('anggotaEks').filter(a => a.ekskulId === ek && a.tp === tpAktif());
  el.innerHTML = `${kelola ? `<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px"><label class="f">Nama ekskul<input id="ekN" style="min-width:180px"></label><label class="f">Jenis<select id="ekJ">${optHtml(['Wajib (Pramuka)', 'Pilihan'], 'Pilihan')}</select></label><label class="f">Pembina<select id="ekP">${optGuru(guruList(), '')}</select></label><label class="f">Hari<input id="ekH" style="width:110px"></label><label class="f">Tempat<input id="ekTm" style="width:130px"></label><button class="btn pri" id="ekGo" style="align-self:end">Tambah ekskul</button></div>` : ''}
   ${E.length ? `<div class="chips" id="ekL" style="margin-bottom:10px">${E.map(x => `<button class="chip ${e && x.id === e.id ? 'on' : ''}" data-k="${x.id}">${esc(x.nama)} (${ang(x.id).length})</button>`).join('')}</div><div id="ekD"></div>` : '<p class="mut">Belum ada ekskul' + (kelola ? '.' : ' yang Anda bina.') + '</p>'}
   <div class="btns" style="margin-top:10px"><button class="btn sm" id="ekX">Unduh rekap nilai ekskul (Excel, untuk rapor)</button></div>`;
  $('#ekX').onclick = () => { const wb = XLSX.utils.book_new(), rows = [['Nama', 'Kelas', 'Ekskul', 'Nilai', 'Keterangan']]; live('anggotaEks').filter(a => a.tp === tpAktif()&&E.some(e=>e.id===a.ekskulId)).forEach(a => { const s = live('siswa').find(z => z.id === a.siswaId) || {}; rows.push([s.nama, s.kelas, (live('ekskul').find(x => x.id === a.ekskulId) || {}).nama, a.nilai, a.ket]); }); rows.splice(1, rows.length, ...rows.slice(1).sort((a, b) => sortKelas(a[1] || '', b[1] || '') || String(a[0]).localeCompare(b[0], 'id')));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), 'Nilai ekskul'); saveFile('Nilai Ekstrakurikuler.xlsx', xlsxBlob(wb)); };
  if (kelola) $('#ekGo').onclick = () => { const n = $('#ekN').value.trim(); if (!n) return; upsertLocal('ekskul', [{ id: uid('ek'), nama: n, pembinaId: $('#ekP').value, hari: $('#ekH').value.trim(), tempat: $('#ekTm').value.trim(), jenis: $('#ekJ').value, hapus: '' }], { undoLabel: 'tambah ekskul' }); render(); };
  $('#ekL') && ($('#ekL').onclick = ev => { const b = ev.target.closest('[data-k]'); if (b) { LS.set('ekSel', b.dataset.k); render(); } });
  if (!e) return;
  const w = !S.as&&bisaEks(e), A = ang(e.id).map(a => ({ a, s: live('siswa').find(z => z.id === a.siswaId) || {} })).sort((x, y) => sortKelas(x.s.kelas || '', y.s.kelas || '') || String(x.s.nama).localeCompare(y.s.nama, 'id'));
  const [begin,end]=ksWindow();
  const PR = live('presEks').filter(p => p.ekskulId === e.id&&p.tanggal>=begin&&p.tanggal<=end).sort((a, b) => String(b.tanggal).localeCompare(a.tanggal)), hadirN = sid => PR.filter(p => String(p.hadir).split(',').includes(sid)).length;
  const saved=LS.get('ekD',todayISO()),t=saved>=begin&&saved<=end?saved:begin, P = PR.find(p => p.tanggal === t), hadir = new Set(P ? String(P.hadir).split(',').filter(Boolean) : []);
  $('#ekD').innerHTML = `<div class="card" style="--c:#fff;--cd:var(--line)"><b style="font-size:1.05rem">${esc(e.nama)}</b> <span class="small mut">${esc(e.jenis || '')} · pembina ${esc(userName(e.pembinaId) || '-')} · ${esc(e.hari || '')} ${esc(e.tempat || '')}</span> ${kelola ? '<button class="btn sm" id="ekHp">Hapus ekskul</button>' : ''}
    ${w ? `<div class="row" style="gap:8px;margin:8px 0;flex-wrap:wrap"><label class="f">Tambah anggota: kelas<select id="eaK">${optHtml(kelasAll(), kelasAll()[0])}</select></label><label class="f">Siswa<select id="eaS"></select></label><button class="btn sm" id="eaGo" style="align-self:end">Tambah</button><button class="btn sm" id="eaAll" style="align-self:end">Tambah satu kelas</button></div>` : ''}
    <div class="row" style="gap:8px;margin:8px 0"><label class="f">Presensi latihan tanggal<input type="date" id="ekDt" min="${begin}" max="${end}" value="${t}"></label><label class="f">Kegiatan<input id="ekKg" value="${esc(P ? P.kegiatan : '')}" style="min-width:220px" ${w ? '' : 'disabled'}></label><span class="small" style="align-self:end">${PR.length} pertemuan tercatat</span></div>
    <div class="scroll" style="max-height:50vh"><table><thead><tr><th>Nama</th><th>Kelas</th><th class="c">Hadir ${tgl2(t)}</th><th class="c">Kehadiran</th><th>Nilai</th><th>Keterangan</th><th></th></tr></thead><tbody>
    ${A.map(({ a, s }) => `<tr><td>${esc(s.nama)}</td><td>${esc(s.kelas)}</td><td class="c"><input type="checkbox" data-eh="${s.id}" ${hadir.has(s.id) ? 'checked' : ''} ${w ? '' : 'disabled'} style="width:18px;height:18px"></td><td class="c">${hadirN(s.id)}/${PR.length}</td><td>${w ? `<select data-en="${a.id}" style="min-height:30px">${optHtml(['', ...NILAI_EKS], a.nilai || '')}</select>` : esc(a.nilai)}</td><td>${w ? `<input data-ek="${a.id}" value="${esc(a.ket)}" style="width:170px;min-height:30px">` : esc(a.ket)}</td><td>${w ? `<button class="btn sm" data-ex="${a.id}">Keluarkan</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="7" class="mut">Belum ada anggota.</td></tr>'}</tbody></table></div></div>`;
  $('#ekDt').onchange = ev => { if(!ev.target.value||!ev.target.checkValidity()){ev.target.value=t;return toast('Pilih tanggal di tahun pelajaran aktif.');} LS.set('ekD', ev.target.value); render(); };
  $('#ekHp') && ($('#ekHp').onclick = () => { upsertLocal('ekskul', [Object.assign({}, e, { hapus: '1' })], { undoLabel: 'hapus ekskul' }); render(); });
  if (!w) return;
  const simpanP = () => { const h = [...document.querySelectorAll('[data-eh]:checked')].map(c => c.dataset.eh).join(','); upsertLocal('presEks', [Object.assign({ id: e.id + '|' + t, ekskulId: e.id, tanggal: t }, P || {}, { hadir: h, kegiatan: $('#ekKg').value.trim(), hapus: '' })], { undoLabel: 'presensi ekskul' }); toast('Tersimpan', true); };
  el.querySelectorAll('[data-eh]').forEach(c => c.onchange = () => { simpanP(); render(); }); $('#ekKg').onchange = simpanP;
  el.querySelectorAll('[data-en]').forEach(s => s.onchange = () => { upsertLocal('anggotaEks', [Object.assign({}, A.find(x => x.a.id === s.dataset.en).a, { nilai: s.value })], { undoLabel: 'nilai ekskul' }); toast('Tersimpan', true); });
  el.querySelectorAll('[data-ek]').forEach(i => i.onchange = () => { upsertLocal('anggotaEks', [Object.assign({}, A.find(x => x.a.id === i.dataset.ek).a, { ket: i.value.trim() })], { undoLabel: 'keterangan ekskul' }); toast('Tersimpan', true); });
  el.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => { upsertLocal('anggotaEks', [Object.assign({}, A.find(x => x.a.id === b.dataset.ex).a, { hapus: '1' })], { undoLabel: 'keluarkan anggota' }); render(); });
  const isiS = () => { $('#eaS').innerHTML = optHtml((kelasMap()[$('#eaK').value] || []).map(z => [z.id, z.nama]), ''); }; isiS(); $('#eaK').onchange = isiS;
  const tambah = ids => { const ada = new Set(A.map(x => x.s.id)), rows = ids.filter(i => !ada.has(i)).map(i => ({ id: e.id + '|' + i + '|' + tpAktif(), ekskulId: e.id, siswaId: i, tp: tpAktif(), nilai: '', ket: '', hapus: '' })); if (!rows.length) { toast('Sudah jadi anggota'); return; } upsertLocal('anggotaEks', rows, { undoLabel: `tambah ${rows.length} anggota` }); render(); };
  $('#eaGo').onclick = () => $('#eaS').value && tambah([$('#eaS').value]); $('#eaAll').onclick = () => tambah((kelasMap()[$('#eaK').value] || []).map(z => z.id));
}
function ekOsis(el) {
  const w = can('proker'), L = live('proker').filter(p => p.tp === tpAktif()).sort((a, b) => String(a.waktu).localeCompare(b.waktu));
  el.innerHTML = `${w ? `<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px"><label class="f">Program kerja<input id="pkN" style="min-width:220px"></label><label class="f">Sekbid<input id="pkS" style="width:150px"></label><label class="f">Waktu<input id="pkW" type="month"></label><label class="f">Penanggung jawab<input id="pkJ" style="width:160px"></label><label class="f">Anggaran (Rp)<input id="pkA" style="width:120px"></label><button class="btn pri" id="pkGo" style="align-self:end">Tambah</button></div>` : ''}
   <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-bottom:8px">${['Rencana', 'Berjalan', 'Selesai', 'Batal'].map(s => `<div class="stat"><b>${L.filter(p => (p.status || 'Rencana') === s).length}</b><span>${s.toLowerCase()}</span></div>`).join('')}</div>
   <div class="scroll" style="max-height:56vh"><table><thead><tr><th>Waktu</th><th>Program</th><th>Sekbid</th><th>PJ</th><th class="c">Anggaran</th><th>Status</th><th>Catatan/LPJ</th></tr></thead><tbody>${L.map(p => `<tr><td class="small">${esc(p.waktu)}</td><td><b>${esc(p.nama)}</b></td><td class="small">${esc(p.sekbid)}</td><td class="small">${esc(p.pj)}</td><td class="c small">${p.anggaran ? rp(nRp(p.anggaran)) : ''}</td><td>${w ? `<select data-ps="${p.id}" style="min-height:30px">${optHtml(['Rencana', 'Berjalan', 'Selesai', 'Batal'], p.status || 'Rencana')}</select>` : esc(p.status)}</td><td>${w ? `<input data-pc="${p.id}" value="${esc(p.ket)}" style="width:180px;min-height:30px">` : esc(p.ket)}</td></tr>`).join('') || '<tr><td colspan="7" class="mut">Belum ada.</td></tr>'}</tbody></table></div>
   <div class="btns" style="margin-top:8px"><button class="btn sm" id="pkP">Cetak program kerja (F4)</button></div>`;
  $('#pkP').onclick = () => pratinjau('Program kerja OSIS', [halaman(`${kopImg()}<p class="jd">PROGRAM KERJA OSIS</p><p class="jd">${judulTP()}</p><div style="height:6px"></div><table class="t kn"><thead><tr><th style="width:8mm">NO</th><th>PROGRAM KERJA</th><th>SEKBID</th><th style="width:22mm">WAKTU</th><th>PENANGGUNG JAWAB</th><th style="width:26mm">ANGGARAN</th><th style="width:18mm">STATUS</th></tr></thead><tbody>${L.map((p, i) => `<tr><td class="c">${i + 1}</td><td>${esc(p.nama)}</td><td>${esc(p.sekbid)}</td><td class="c">${esc(p.waktu)}</td><td>${esc(p.pj)}</td><td style="text-align:right">${p.anggaran ? rp(nRp(p.anggaran)) : ''}</td><td class="c">${esc(p.status || 'Rencana')}</td></tr>`).join('')}</tbody></table>` + ttdDua('Mengetahui,<br>Kepala Sekolah,', cfg('kepsek'), cfg('nipKepsek'), `${esc(cfg('kota') || 'Tangerang')}, ${tglHariIni()}<br>Wakil Kepala Sekolah Bid. Kesiswaan,`, (wakaKes() || {}).nama, (wakaKes() || {}).nip), true)]);
  if (!w) return;
  $('#pkGo').onclick = () => { const n = $('#pkN').value.trim(); if (!n) return; upsertLocal('proker', [{ id: uid('pr'), tp: tpAktif(), nama: n, sekbid: $('#pkS').value.trim(), waktu: $('#pkW').value, pj: $('#pkJ').value.trim(), anggaran: String(nRp($('#pkA').value) || ''), status: 'Rencana', ket: '', hapus: '' }], { undoLabel: 'tambah program kerja' }); render(); };
  el.querySelectorAll('[data-ps]').forEach(s => s.onchange = () => { upsertLocal('proker', [Object.assign({}, L.find(p => p.id === s.dataset.ps), { status: s.value })], { undoLabel: 'ubah status proker' }); render(); });
  el.querySelectorAll('[data-pc]').forEach(i => i.onchange = () => { upsertLocal('proker', [Object.assign({}, L.find(p => p.id === i.dataset.pc), { ket: i.value.trim() })], { undoLabel: 'catatan proker' }); toast('Tersimpan', true); });
}

/* ---------- Kokurikuler ---------- */
const DIM_DEF = ['Keimanan dan ketakwaan', 'Kewargaan', 'Penalaran kritis', 'Kreativitas', 'Kolaborasi', 'Kemandirian', 'Kesehatan', 'Komunikasi'];
function KOK() { let o = {}; try { o = JSON.parse(cfg('kokRef') || '{}'); } catch (e) { } return { dimensi: o.dimensi && o.dimensi.length ? o.dimensi : DIM_DEF, predikat: o.predikat && o.predikat.length ? o.predikat : ['Mulai berkembang', 'Berkembang', 'Cakap', 'Mahir'] }; }
VIEWS.kokurikuler = el => {
  if (perluGS(el, 'kokTema')) return;
  const K = KOK(), w = can('kokTema'), T = live('kokTema').filter(t => t.tp === tpAktif()); let id = LS.get('kkSel', ''); const t = T.find(x => x.id === id) || T[0];
  el.innerHTML = `<div class="sheet"><span class="pill">Kokurikuler · TP ${esc(tpAktif())}</span>
   <p class="small mut" style="margin-top:8px">Dimensi dan predikat bisa diubah lewat tombol <b>Dimensi & predikat</b> agar sesuai panduan yang dipakai sekolah.</p>
   ${w ? `<div class="row" style="gap:8px;flex-wrap:wrap;margin:8px 0"><label class="f">Tema<input id="ktT" style="min-width:180px"></label><label class="f">Judul kegiatan<input id="ktJ" style="min-width:200px"></label><label class="f">Jenjang<select id="ktK">${optHtml([['7', 'Kelas 7'], ['8', 'Kelas 8'], ['9', 'Kelas 9']], '7')}</select></label><label class="f">Mulai<input type="date" id="ktM"></label><label class="f">Selesai<input type="date" id="ktS"></label><button class="btn pri" id="ktGo" style="align-self:end">Tambah</button><button class="btn" id="ktR" style="align-self:end">Dimensi & predikat</button></div>` : ''}
   ${T.length ? `<div class="chips" id="ktL" style="margin-bottom:10px">${T.map(x => `<button class="chip ${t && x.id === t.id ? 'on' : ''}" data-k="${x.id}">${esc(x.tema)} · kelas ${esc(x.jenjang)}</button>`).join('')}</div><div id="ktD"></div>` : '<p class="mut">Belum ada kegiatan kokurikuler.</p>'}</div>`;
  if (w) { $('#ktGo').onclick = () => { const n = $('#ktT').value.trim(); if (!n) return; upsertLocal('kokTema', [{ id: uid('kk'), tp: tpAktif(), sem: semAktif(), tema: n, judul: $('#ktJ').value.trim(), jenjang: $('#ktK').value, fasilitator: '', mulai: $('#ktM').value, selesai: $('#ktS').value, dimensi: JSON.stringify(K.dimensi.slice(0, 3)), hapus: '' }], { undoLabel: 'tambah kokurikuler' }); render(); };
    $('#ktR').onclick = () => dialog(`<h2>Dimensi & predikat</h2><div class="grid2" style="gap:10px"><label class="f">Dimensi (satu per baris)<textarea id="krD" rows="9">${esc(K.dimensi.join('\n'))}</textarea></label><label class="f">Predikat (rendah → tinggi)<textarea id="krP" rows="9">${esc(K.predikat.join('\n'))}</textarea></label></div><div class="btns" style="justify-content:flex-end;margin-top:8px"><button class="btn" id="krX">Batal</button><button class="btn pri" id="krOk">Simpan</button></div>`, close => { $('#krX').onclick = close; $('#krOk').onclick = () => { const sp = v => v.split('\n').map(x => x.trim()).filter(Boolean); close(); upsertLocal('config', [{ id: 'kokRef', value: JSON.stringify({ dimensi: sp($('#krD').value), predikat: sp($('#krP').value) }) }], { undoLabel: 'ubah dimensi kokurikuler' }); render(); }; }); }
  $('#ktL') && ($('#ktL').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { LS.set('kkSel', b.dataset.k); render(); } });
  if (!t) return;
  let D = []; try { D = JSON.parse(t.dimensi || '[]'); } catch (e) { } let fas = []; try { fas = JSON.parse(t.fasilitator || '{}'); } catch (e) { fas = {}; }
  const kls = kelasAll().filter(k => jenjangOf(k) === t.jenjang); let k = LS.get('ktKel', kls[0]); if (!kls.includes(k)) k = kls[0]; const ss = kelasMap()[k] || [];
  const nilai = sid => { const r = live('kokNilai').find(x => x.id === t.id + '|' + sid); let d = {}; try { d = JSON.parse((r && r.data) || '{}'); } catch (e) { } return { r, d }; };
  const wN = isAdmin() || has('Kurikulum') || (fas && fas[k] === S.id) || kelasWali().includes(k);
  $('#ktD').innerHTML = `<div class="card" style="--c:#fff;--cd:var(--line)"><b style="font-size:1.05rem">${esc(t.tema)}</b> <span class="small mut">${esc(t.judul || '')} · ${tgl2(t.mulai)} – ${tgl2(t.selesai)}</span>
    ${w ? `<details style="margin:6px 0"><summary class="small">Dimensi yang dinilai (${D.length})</summary><div class="pick" style="max-height:none">${K.dimensi.map(d => `<label><input type="checkbox" data-kd="${esc(d)}" ${D.includes(d) ? 'checked' : ''}> ${esc(d)}</label>`).join('')}</div></details>` : ''}
    <div class="row" style="gap:8px;margin:8px 0"><label class="f">Kelas<select id="ktKel">${optHtml(kls, k)}</select></label><label class="f">Fasilitator kelas ini<select id="ktF" ${w ? '' : 'disabled'}>${optGuru(guruList(), (fas || {})[k] || '', '')}</select></label></div>
    <div class="scroll" style="max-height:50vh"><table><thead><tr><th>Nama</th>${D.map(d => `<th style="font-size:.75rem;white-space:normal;min-width:90px">${esc(d)}</th>`).join('')}<th>Catatan</th></tr></thead><tbody>
    ${ss.map(s => { const { r, d } = nilai(s.id); return `<tr><td>${esc(s.nama)}</td>${D.map(dm => `<td>${wN ? `<select data-kn="${s.id}" data-dm="${esc(dm)}" style="min-height:28px;font-size:.75rem"><option value=""></option>${optHtml(K.predikat, d[dm] || '')}</select>` : esc(d[dm] || '')}</td>`).join('')}<td>${wN ? `<input data-kc="${s.id}" value="${esc(r ? r.catatan : '')}" style="width:160px;min-height:28px">` : esc(r ? r.catatan : '')}</td></tr>`; }).join('')}</tbody></table></div>
    <div class="btns" style="margin-top:8px"><button class="btn sm" id="ktX">Unduh nilai (Excel, untuk rapor)</button>${w ? '<button class="btn sm" id="ktH">Hapus kegiatan</button>' : ''}</div></div>`;
  $('#ktKel').onchange = e => { LS.set('ktKel', e.target.value); render(); };
  $('#ktX').onclick = () => { const wb = XLSX.utils.book_new(); kls.forEach(kk => XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Nama', ...D, 'Catatan'], ...(kelasMap()[kk] || []).map(s => { const { r, d } = nilai(s.id); return [s.nama, ...D.map(dm => d[dm] || ''), r ? r.catatan : '']; })]), shName(kk))); saveFile(`Kokurikuler ${t.tema}.xlsx`, xlsxBlob(wb)); };
  if (w) { $('#ktH').onclick = () => { upsertLocal('kokTema', [Object.assign({}, t, { hapus: '1' })], { undoLabel: 'hapus kokurikuler' }); render(); };
    $('#ktF').onchange = e => { const f = Object.assign({}, fas || {}, { [k]: e.target.value }); upsertLocal('kokTema', [Object.assign({}, t, { fasilitator: JSON.stringify(f) })], { undoLabel: 'fasilitator kokurikuler' }); toast('Tersimpan', true); };
    $('#ktD').querySelectorAll('[data-kd]').forEach(c => c.onchange = () => { const s = new Set(D); c.checked ? s.add(c.dataset.kd) : s.delete(c.dataset.kd); upsertLocal('kokTema', [Object.assign({}, t, { dimensi: JSON.stringify(K.dimensi.filter(x => s.has(x))) })], { undoLabel: 'dimensi kokurikuler' }); render(); }); }
  if (!wN) return;
  const simpan = (sid, ubah) => { const { r, d } = nilai(sid), o = { d: Object.assign({}, d), c: r ? r.catatan : '' }; ubah(o); upsertLocal('kokNilai', [{ id: t.id + '|' + sid, temaId: t.id, siswaId: sid, data: JSON.stringify(o.d), catatan: o.c, hapus: '' }], { undoLabel: 'nilai kokurikuler' }); toast('Tersimpan', true); };
  $('#ktD').querySelectorAll('[data-kn]').forEach(s => s.onchange = () => simpan(s.dataset.kn, o => o.d[s.dataset.dm] = s.value));
  $('#ktD').querySelectorAll('[data-kc]').forEach(i => i.onchange = () => simpan(i.dataset.kc, o => o.c = i.value.trim()));
};

function ekEvaluasi(el){
 const [from,to]=ksWindow(),tp=tpAktif();
 const all=has('Kesiswaan','OSIS','Kepala Sekolah','Admin Sistem');
 const members=live('anggotaEks').filter(x=>x.tp===tp);
 const sessions=live('presEks').filter(x=>x.tanggal>=from&&x.tanggal<=to);
 const groups=eksSaya().map(e=>{
   const m=members.filter(x=>x.ekskulId===e.id),ids=new Set(m.map(x=>x.siswaId));
   const days=new Map(),attended=new Set();
   for(const p of sessions.filter(x=>x.ekskulId===e.id)){
     if(!days.has(p.tanggal))days.set(p.tanggal,new Set());
     for(const id of String(p.hadir||'').split(','))if(ids.has(id)){days.get(p.tanggal).add(id);attended.add(id);}
   }
   const total=[...days.values()].reduce((n,set)=>n+set.size,0);
   return [e.nama,userName(e.pembinaId)||'—',ids.size,days.size,total,ids.size-attended.size,m.filter(x=>!x.nilai).length];
 });
 const reports=[['Evaluasi ekskul',['Ekskul','Pembina','Anggota','Hari latihan','Kehadiran','Belum tercatat hadir','Belum dinilai'],groups]];
 if(all){
   const proker=live('proker').filter(x=>x.tp===tp);
   const achievements=psTP().filter(tbOk);
   const osis=uniq(proker.map(x=>x.sekbid||'Tanpa sekbid')).map(k=>{
     const group=proker.filter(x=>(x.sekbid||'Tanpa sekbid')===k);
     return [k,group.length,...['Rencana','Berjalan','Selesai','Batal'].map(s=>group.filter(x=>(x.status||'Rencana')===s).length),
       group.filter(x=>x.status==='Selesai'&&!String(x.ket||'').trim()).length,group.filter(x=>x.status!=='Batal').reduce((n,x)=>n+(nRp(x.anggaran)||0),0)];
   });
   const awards=uniq(achievements.map(x=>x.tingkat||'Lainnya')).map(k=>{
     const group=achievements.filter(x=>(x.tingkat||'Lainnya')===k);
     return [k,group.length,uniq(group.map(x=>x.siswaId)).length,uniq(group.map(x=>x.kelas)).length];
   });
   reports.push(['Evaluasi OSIS',['Sekbid','Program','Rencana','Berjalan','Selesai','Batal','Selesai tanpa catatan LPJ','Anggaran nonbatal (Rp)'],osis],
     ['Prestasi terverifikasi',['Tingkat','Catatan','Siswa unik','Kelas'],awards]);
 }
 el.innerHTML='<p class="note small">Kehadiran dihitung sekali per anggota per hari latihan pada tahun pelajaran aktif. Belum tercatat hadir tidak berarti alpa. Catatan LPJ belum menunjukkan pengesahan.</p>'+
 reports.map(([title,h,r],i)=>'<h3>'+esc(title)+'</h3><div class="scroll">'+lwSpTabel(h,r)+'</div>'+(r.length?'<div class="btns"><button class="btn sm" data-evx="'+i+'">Excel</button><button class="btn sm" data-evp="'+i+'">Cetak F4</button></div>':'')).join('');
 el.querySelectorAll('[data-evx]').forEach(b=>b.onclick=()=>ksXlsRekap(...reports[b.dataset.evx]));
 el.querySelectorAll('[data-evp]').forEach(b=>b.onclick=()=>ksCetakRekap(...reports[b.dataset.evp]));
}
