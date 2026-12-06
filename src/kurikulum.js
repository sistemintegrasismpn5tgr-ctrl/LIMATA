/* ===== KURIKULUM: PEMBAGIAN TUGAS & ANALISIS BEBAN KERJA ===== */
/* Ekuivalensi tugas tambahan bawaan: Permendikdasmen No. 11 Tahun 2025 (dari ringkasan sekunder; periksa teks resmi dan sesuaikan). */
const EKUIV_STD = [
  ['Wakil Kepala Sekolah', 12, 1], ['Kepala Perpustakaan', 12, 1], ['Kepala Laboratorium', 12, 1],
  ['Guru BK (layanan, minimal 5 rombel)', 24, 1],
  ['Wali Kelas', 2, 0], ['Guru Wali', 2, 0], ['Pembina OSIS', 2, 0], ['Pembina Ekstrakurikuler', 2, 0],
  ['Koordinator Pengembangan Kompetensi', 2, 0], ['Koordinator Pengelolaan Kinerja Guru', 2, 0], ['Koordinator Pembelajaran Berbasis Projek (per rombel)', 2, 0],
  ['Koordinator Pendidikan Inklusif', 2, 0], ['Koordinator TPPK', 2, 0], ['Anggota TPPK', 1, 0],
  ['Guru Piket', 1, 0], ['Panitia Kegiatan Sekolah', 1, 0], ['Koordinator MGMP Sekolah', 1, 0]
];
const MIN_JTM = 24, MAX_JTM = 40;
const nNum = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : 0; };
const jenjangOf = k => { const m = String(k || '').match(/^(7|8|9)/); return m ? m[1] : ''; };
const semAktif = () => cfg('sem') || 'Ganjil';
const guruList = () => (S.d.users || []).filter(u => u.aktif !== '0' && (u.jenis || 'Guru') === 'Guru').sort(urutNama);
const rombelTP = () => live('rombel').filter(r => r.tp === tpAktif()).sort((a, b) => sortKelas(a.nama, b.nama));
const tugasAktif = () => live('tugas').filter(t => t.tp === tpAktif() && t.sem === semAktif());
const tambahanAktif = () => live('tambahan').filter(t => t.tp === tpAktif() && t.sem === semAktif());
const mapelById = id => live('mapel').find(m => m.id === id) || {};
const rombelById = id => live('rombel').find(r => r.id === id) || {};
const jenisById = id => live('jenisTambahan').find(j => j.id === id) || {};
const mapelLbl = m => m.kode ? `${m.kode} · ${m.nama}` : m.nama || '?';
const jpBawaan = (m, r) => m['jp' + jenjangOf(r.nama)] || '';
const ringkasKelas = arr => { const by = {}; arr.forEach(n => { const j = jenjangOf(n) || n; (by[j] = by[j] || []).push(n); }); return Object.values(by).map(g => g.sort(sortKelas).join(', ')).join('; '); };

/** Beban kerja semua guru untuk TP & semester aktif. */
function hitungBeban() {
  const tg = tugasAktif(), tb = tambahanAktif(), rb = rombelTP(), jWali = live('jenisTambahan').find(j => normH(j.nama) === 'wali kelas');
  const utamaSaja = cfg('abkUtama') !== '0';
  return guruList().map(g => {
    const ajar = tg.filter(t => t.guruId === g.id).map(t => ({ t, m: mapelById(t.mapelId), r: rombelById(t.rombelId), jp: nNum(t.jp) }));
    const jtm = ajar.reduce((s, a) => s + a.jp, 0);
    const tamb = tb.filter(t => t.guruId === g.id).map(t => { const j = jenisById(t.jenisId); return { t, nama: j.nama || '?', jp: nNum(j.jp), utama: j.utama === '1', auto: false }; });
    rb.filter(r => r.waliId === g.id).forEach(r => tamb.push({ nama: 'Wali Kelas ' + r.nama, jp: jWali ? nNum(jWali.jp) : 2, utama: false, auto: true }));
    const adaUtama = tamb.some(x => x.utama);
    tamb.forEach(x => x.hitung = !(utamaSaja && adaUtama && !x.utama));
    const ekuiv = tamb.filter(x => x.hitung).reduce((s, x) => s + x.jp, 0), total = jtm + ekuiv;
    const status = total < MIN_JTM ? 'Kurang' : jtm > MAX_JTM ? 'Melebihi' : 'Memenuhi';
    return { g, ajar, jtm, tamb, ekuiv, total, status };
  });
}

/* ===== Pembagian Tugas ===== */
VIEWS.tugas = el => {
  const w = can('tugas'), tab = LS.get('tgTab', 'guru'), guru = guruList(), rb = rombelTP(), mp = live('mapel').sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
  const kosong = [!guru.length && 'pegawai berjenis Guru (menu Pegawai & Akun)', !rb.length && `rombel ${tpAktif()} (menu Rombel & Penempatan)`, !mp.length && 'mata pelajaran (menu Mata Pelajaran)'].filter(Boolean);
  el.innerHTML = `<div class="sheet"><span class="pill">Pembagian tugas mengajar · TP ${esc(tpAktif())} · Semester ${esc(semAktif())}</span>
   ${kosong.length ? `<div class="note warn">Isi dulu: ${kosong.join(', ')}.</div>` : ''}${w ? '' : viewOnly('tugas')}
   <div class="row" style="justify-content:space-between;margin-bottom:12px"><div class="chips" id="tgT">${[['guru', 'Per guru'], ['kelas', 'Per kelas (matriks)']].map(([k, t]) => `<button class="chip ${tab === k ? 'on' : ''}" data-t="${k}">${t}</button>`).join('')}</div>
   <div class="btns">${w ? '<label class="btn sm" style="cursor:pointer">Impor dari Excel<input type="file" id="tgImp" accept=".xlsx,.xls,.csv" hidden></label><button class="btn sm" id="tgTpl">Unduh format Excel</button>' : ''}<button class="btn sm" id="tgX">Unduh lampiran SK (Excel)</button></div></div>
   <div id="tgB"></div></div>`;
  $('#tgT').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { LS.set('tgTab', b.dataset.t); render(); } };
  $('#tgX').onclick = unduhLampiran;
  if (w) { $('#tgTpl').onclick = () => { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Nama Guru', 'Mapel', 'Kelas', 'JP per kelas'], ['DEVY SYLVYA, S.Pd.', 'IPA', '9H, 9I, 9J', '5'], ['CONTOH GURU, S.Pd.', 'Matematika', '7A-7D', '5']]), 'Pembagian Tugas'); saveFile('Format Pembagian Tugas LIMATA.xlsx', xlsxBlob(wb)); }; $('#tgImp').onchange = async e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) imporTugas(f); }; }
  if (!kosong.length) (tab === 'kelas' ? tugasMatriks : tugasGuru)($('#tgB'), w);
};
function tugasGuru(el, w) {
  const guru = guruList(), beban = hitungBeban();
  let gid = LS.get('tgG', ''); if (!S.peran.includes('Kurikulum') && !isAdmin() && !has('Kepala Sekolah', 'TU') && guru.some(g => g.id === S.id)) gid = S.id; if (!guru.some(g => g.id === gid)) gid = guru[0].id;
  const g = guru.find(x => x.id === gid), b = beban.find(x => x.g.id === gid), rb = rombelTP(), mp = live('mapel').sort((a, c) => a.nama.localeCompare(c.nama, 'id'));
  const taken = {}; tugasAktif().forEach(t => taken[t.mapelId + '|' + t.rombelId] = t.guruId);
  const selM = LS.get('tgM', mp[0] && mp[0].id);
  el.innerHTML = `<div class="row" style="margin-bottom:12px"><label class="f">Guru<select id="tgG">${guru.map(x => { const bx = beban.find(y => y.g.id === x.id); return `<option value="${esc(x.id)}" ${x.id === gid ? 'selected' : ''}>${esc(x.nama)} — ${bx.total} JP</option>`; }).join('')}</select></label>
    <div class="cards" style="flex:1;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"><div class="card c-blue"><small>Mengajar (JTM)</small><b>${b.jtm}</b></div><div class="card c-peach"><small>Ekuivalensi tugas tambahan</small><b>${b.ekuiv}</b></div><div class="card ${b.status === 'Memenuhi' ? 'c-mint' : 'c-pink'}"><small>Jumlah · ${b.status}</small><b>${b.total}</b><small>minimal ${MIN_JTM}, mengajar maksimal ${MAX_JTM}</small></div></div></div>
   <div class="grid2"><div><h3>Mengajar</h3><div class="scroll"><table><thead><tr><th>Mapel</th><th>Kelas</th><th class="c">JP</th>${w ? '<th></th>' : ''}</tr></thead><tbody>${b.ajar.sort((x, y) => (x.m.nama || '').localeCompare(y.m.nama || '') || sortKelas(x.r.nama, y.r.nama)).map(a => `<tr><td>${esc(mapelLbl(a.m))}</td><td>${esc(a.r.nama)}</td><td class="c">${w ? `<input data-jp="${esc(a.t.id)}" value="${esc(a.t.jp)}" inputmode="numeric" style="width:56px;text-align:center">` : esc(a.t.jp)}</td>${w ? `<td><button class="btn sm dan" data-tdel="${esc(a.t.id)}">Hapus</button></td>` : ''}</tr>`).join('') || '<tr><td colspan="4" class="mut">Belum ada tugas mengajar.</td></tr>'}</tbody></table></div>
    ${w ? `<h3 style="margin-top:14px">Tambah tugas mengajar</h3><label class="f" style="margin:6px 0">Mapel<select id="tgM">${mp.map(m => `<option value="${esc(m.id)}" ${m.id === selM ? 'selected' : ''}>${esc(mapelLbl(m))}</option>`).join('')}</select></label>
     <div class="pick" id="tgR" style="max-height:30vh">${rb.map(r => { const o = taken[selM + '|' + r.id]; return `<label title="${o && o !== gid ? 'sudah diajar ' + esc(userName(o)) : ''}" ${o ? 'style="opacity:.55"' : ''}><input type="checkbox" value="${esc(r.id)}" ${o ? 'disabled' : ''}> <span>${esc(r.nama)}${o ? ` <span class="small mut">· ${o === gid ? 'sudah' : esc(userName(o).split(',')[0])}</span>` : ''}</span></label>`; }).join('')}</div>
     <div class="row" style="margin-top:8px"><label class="f">JP per kelas<input id="tgJ" inputmode="numeric" style="width:90px" placeholder="otomatis"></label><button class="btn pri sm" id="tgAdd">Tambahkan</button></div><p class="small mut">Kosongkan JP untuk memakai JP per minggu dari menu Mata Pelajaran. Kelas yang sudah diajar guru lain untuk mapel ini tidak bisa dipilih.</p>` : ''}</div>
   <div><h3>Tugas tambahan</h3><div class="scroll"><table><thead><tr><th>Tugas</th><th class="c">Ekuivalen JP</th>${w ? '<th></th>' : ''}</tr></thead><tbody>${b.tamb.map(x => `<tr ${x.hitung ? '' : 'style="opacity:.55"'}><td>${esc(x.nama)}${x.t && x.t.ket ? ` <span class="small mut">· ${esc(x.t.ket)}</span>` : ''}${x.auto ? ' <span class="small mut">(otomatis dari rombel)</span>' : ''}${x.hitung ? '' : '<br><span class="small mut">tidak dihitung karena ada tugas tambahan utama</span>'}</td><td class="c">${x.jp}</td>${w ? `<td>${x.t ? `<button class="btn sm dan" data-xdel="${esc(x.t.id)}">Hapus</button>` : ''}</td>` : ''}</tr>`).join('') || '<tr><td colspan="3" class="mut">Belum ada tugas tambahan.</td></tr>'}</tbody></table></div>
    ${w ? (live('jenisTambahan').length ? `<div class="row" style="margin-top:10px"><label class="f">Jenis tugas tambahan<select id="tbJ">${live('jenisTambahan').filter(j => normH(j.nama) !== 'wali kelas').sort((a, c) => nNum(a.urut) - nNum(c.urut)).map(j => `<option value="${esc(j.id)}">${esc(j.nama)} (${esc(j.jp)} JP)</option>`).join('')}</select></label><label class="f">Keterangan<input id="tbK" placeholder="mis. Kurikulum / Pramuka" style="width:170px"></label><button class="btn pri sm" id="tbAdd">Tambahkan</button></div>` : `<div class="note warn" style="margin-top:10px">Daftar ekuivalensi tugas tambahan belum diisi. <button class="btn sm" id="tbStd">Isi daftar bawaan (Permendikdasmen 11/2025)</button></div>`) : ''}
    <p class="small mut">Wali kelas terhitung otomatis dari menu Rombel. Daftar dan nilai ekuivalensi bisa diubah di menu Analisis Beban Kerja.</p></div></div>`;
  $('#tgG').onchange = e => { LS.set('tgG', e.target.value); render(); };
  if (!w) return;
  $('#tgM').onchange = e => { LS.set('tgM', e.target.value); render(); };
  $('#tgAdd').onclick = () => { const mId = $('#tgM').value, m = mapelById(mId), ids = $$('#tgR input:checked').map(i => i.value), jp = $('#tgJ').value.trim(); if (!ids.length) { toast('Centang kelasnya dulu'); return; } if (jp && !/^\d{1,2}$/.test(jp)) { toast('JP harus angka'); return; }
    const rows = ids.map(rid => ({ id: uid('tg'), tp: tpAktif(), sem: semAktif(), guruId: gid, mapelId: mId, rombelId: rid, jp: jp || jpBawaan(m, rombelById(rid)) || '0', hapus: '' }));
    upsertLocal('tugas', rows, { undoLabel: `tugas ${m.nama} ${g.nama}` }); render(); toast(`${rows.length} kelas ditambahkan untuk ${g.nama}`, true); };
  el.querySelectorAll('[data-jp]').forEach(i => i.onchange = () => { const t = live('tugas').find(x => x.id === i.dataset.jp), v = i.value.trim(); if (!/^\d{1,2}$/.test(v)) { toast('JP harus angka'); i.value = t.jp; return; } upsertLocal('tugas', [Object.assign({}, t, { jp: v })], { undoLabel: 'ubah JP' }); render(); toast('Tersimpan', true); });
  el.querySelectorAll('[data-tdel]').forEach(bt => bt.onclick = () => { const t = live('tugas').find(x => x.id === bt.dataset.tdel); upsertLocal('tugas', [Object.assign({}, t, { hapus: '1' })], { undoLabel: 'hapus tugas mengajar' }); render(); toast('Tugas dihapus', true); });
  el.querySelectorAll('[data-xdel]').forEach(bt => bt.onclick = () => { const t = live('tambahan').find(x => x.id === bt.dataset.xdel); upsertLocal('tambahan', [Object.assign({}, t, { hapus: '1' })], { undoLabel: 'hapus tugas tambahan' }); render(); toast('Tugas tambahan dihapus', true); });
  $('#tbAdd') && ($('#tbAdd').onclick = () => { const j = jenisById($('#tbJ').value); upsertLocal('tambahan', [{ id: uid('tb'), tp: tpAktif(), sem: semAktif(), guruId: gid, jenisId: j.id, ket: $('#tbK').value.trim(), hapus: '' }], { undoLabel: `tugas tambahan ${j.nama}` }); render(); toast(`${j.nama} ditambahkan`, true); });
  $('#tbStd') && ($('#tbStd').onclick = isiEkuivStd);
}
function isiEkuivStd() { upsertLocal('jenisTambahan', EKUIV_STD.map(([n, jp, u], i) => ({ id: uid('jt'), nama: n, jp: String(jp), utama: u ? '1' : '', urut: String(i + 1), hapus: '' })), { undoLabel: 'isi daftar ekuivalensi' }); render(); toast('Daftar ekuivalensi bawaan diisi. Periksa nilainya di menu Analisis Beban Kerja.', true); }
function tugasMatriks(el) {
  const rb = rombelTP(), mp = live('mapel').filter(m => rb.some(r => nNum(jpBawaan(m, r)) > 0) || tugasAktif().some(t => t.mapelId === m.id)).sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
  const cell = {}; tugasAktif().forEach(t => (cell[t.rombelId + '|' + t.mapelId] = cell[t.rombelId + '|' + t.mapelId] || []).push(t));
  let kosong = 0;
  const body = rb.map(r => `<tr><td><b>${esc(r.nama)}</b></td>${mp.map(m => { const c = cell[r.id + '|' + m.id] || [], need = nNum(jpBawaan(m, r)) > 0; if (!c.length && need) kosong++; return `<td class="small ${!c.length && need ? 'lo' : ''}" title="${esc(m.nama)}">${c.map(t => esc(userName(t.guruId).split(',')[0]) + ` <span class="mut">(${esc(t.jp)})</span>`).join('<br>') || (need ? 'belum' : '–')}</td>`; }).join('')}</tr>`).join('');
  el.innerHTML = `<p class="small ${kosong ? '' : 'mut'}" style="margin-bottom:8px">${kosong ? `<b>${kosong}</b> kelas–mapel belum punya guru (merah).` : 'Semua kelas–mapel yang punya JP sudah punya guru.'} Angka dalam kurung = JP.</p>
   <div class="scroll" style="max-height:70vh"><table><thead><tr><th>Kelas</th>${mp.map(m => `<th class="c" title="${esc(m.nama)}">${esc(m.kode || m.nama)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`;
}
async function imporTugas(files) {
  let raw = []; try { for (const f of files) raw = raw.concat(await readSheet(f)); } catch (e) { toast('File tidak bisa dibaca: ' + e.message); return; }
  if (!raw.length) { toast('Kolom "Nama Guru" tidak ditemukan. Gunakan format Excel dari tombol Unduh format.'); return; }
  const guru = guruList(), mp = live('mapel'), rb = rombelTP(), taken = {}; tugasAktif().forEach(t => taken[t.mapelId + '|' + t.rombelId] = t.guruId);
  const base = n => normH(String(n).split(',')[0]).replace(/^(drs?|dra|h|hj|ir)\.?\s+/g, '').replace(/[^a-z ]/g, '').trim();
  const cariGuru = n => guru.find(u => normH(u.nama) === normH(n)) || guru.find(u => base(u.nama) === base(n));
  const cariMapel = v => { const s = normH(v).replace(/^informatika$|^inf$/, 'tik'); return mp.find(m => normH(m.kode) === s) || mp.find(m => normH(m.nama) === normH(v)) || mp.find(m => normH(m.nama).includes(normH(v)) && normH(v).length > 3); };
  const rows = [];
  raw.forEach(o => { const gn = pickCol(o, /^nama/), mv = pickCol(o, /^mapel|^mata pelajaran/), kv = pickCol(o, /^kelas|^rombel/), jv = pickCol(o, /^jp|^jam/); const g = cariGuru(gn), m = cariMapel(mv);
    expandKelas(kv).forEach(kn => { const r = rb.find(x => x.nama === kn); let err = ''; if (!g) err = 'Guru tidak ditemukan di Pegawai'; else if (!m) err = 'Mapel tidak ditemukan'; else if (!r) err = `Rombel ${kn} belum ada di ${tpAktif()}`; else if (jv && !/^\d{1,2}$/.test(jv)) err = 'JP bukan angka'; else if (taken[m.id + '|' + r.id]) err = taken[m.id + '|' + r.id] === g.id ? 'Sudah ada (dilewati)' : 'Sudah diajar ' + userName(taken[m.id + '|' + r.id]);
      if (!err) taken[m.id + '|' + r.id] = g.id;
      rows.push({ baris: o.__baris, gn, mv, kn, jp: jv || (m && r ? jpBawaan(m, r) : ''), g, m, r, err }); });
    if (!expandKelas(kv).length) rows.push({ baris: o.__baris, gn, mv, kn: kv, jp: jv, err: 'Kelas kosong' }); });
  const ok = rows.filter(r => !r.err);
  dialog(`<h2>Preview impor pembagian tugas</h2><p><b>${ok.length}</b> tugas siap disimpan · <b>${rows.length - ok.length}</b> dilewati. TP ${esc(tpAktif())} semester ${esc(semAktif())}.</p>
   <div class="scroll" style="max-height:52vh"><table><thead><tr><th>Baris</th><th>Guru</th><th>Mapel</th><th>Kelas</th><th class="c">JP</th><th>Keterangan</th></tr></thead><tbody>${rows.map(r => `<tr class="${r.err ? 'rowerr' : ''}"><td>${r.baris}</td><td class="small">${esc(r.g ? r.g.nama : r.gn)}</td><td class="small">${esc(r.m ? mapelLbl(r.m) : r.mv)}</td><td>${esc(r.kn)}</td><td class="c">${esc(r.jp)}</td><td class="small">${esc(r.err || 'Siap')}</td></tr>`).join('')}</tbody></table></div>
   <div class="btns" style="justify-content:flex-end;margin-top:12px"><button class="btn" id="ipNo">Batal</button>${ok.length ? `<button class="btn pri" id="ipOk">Simpan ${ok.length} tugas</button>` : ''}</div>`, close => {
    $('#ipNo').onclick = close;
    $('#ipOk') && ($('#ipOk').onclick = () => { close(); upsertLocal('tugas', ok.map(r => ({ id: uid('tg'), tp: tpAktif(), sem: semAktif(), guruId: r.g.id, mapelId: r.m.id, rombelId: r.r.id, jp: r.jp || '0', hapus: '' })), { undoLabel: `impor ${ok.length} tugas` }); render(); toast(`${ok.length} tugas mengajar tersimpan`, true); });
  });
}
function unduhLampiran() {
  const rows = hitungBeban().map((b, i) => { const per = {}; b.ajar.forEach(a => { const k = a.m.nama || '?'; (per[k] = per[k] || []).push(a); });
    return { No: i + 1, Nama: b.g.nama, NIP: b.g.nip || '-', 'Mata pelajaran': Object.keys(per).join('; '), Kelas: Object.values(per).map(l => ringkasKelas(l.map(a => a.r.nama))).join(' | '), 'JP mengajar': b.jtm, 'Tugas tambahan': b.tamb.filter(x => x.hitung).map(x => `${x.nama} (${x.jp})`).join('; '), 'JP tugas tambahan': b.ekuiv, 'Jumlah JP': b.total, Keterangan: b.status }; });
  const ws = XLSX.utils.json_to_sheet(rows); ws['!cols'] = [{ wch: 4 }, { wch: 32 }, { wch: 20 }, { wch: 26 }, { wch: 24 }, { wch: 10 }, { wch: 34 }, { wch: 10 }, { wch: 9 }, { wch: 11 }];
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Lampiran SK'); saveFile(`Lampiran SK Pembagian Tugas ${tpAktif().replace('/', '-')} ${semAktif()}.xlsx`, xlsxBlob(wb));
}

/* ===== Analisis Beban Kerja ===== */
VIEWS.abk = el => {
  const tab = LS.get('abkTab', 'guru'), w = can('jenisTambahan');
  const beban = hitungBeban(), n = s => beban.filter(b => b.status === s).length;
  el.innerHTML = `<div class="sheet"><span class="pill">Analisis beban kerja · TP ${esc(tpAktif())} · Semester ${esc(semAktif())}</span>
   <div class="cards" style="margin-bottom:14px"><div class="card c-mint"><small>Guru memenuhi (≥ ${MIN_JTM} JP)</small><b>${n('Memenuhi')}</b></div><div class="card c-pink"><small>Guru kurang dari ${MIN_JTM} JP</small><b>${n('Kurang')}</b></div><div class="card c-peach"><small>Mengajar lebih dari ${MAX_JTM} JTM</small><b>${n('Melebihi')}</b></div><div class="card c-blue"><small>Jumlah guru</small><b>${beban.length}</b></div></div>
   <div class="row" style="justify-content:space-between;margin-bottom:12px"><div class="chips" id="abT">${[['guru', 'Per guru'], ['mapel', 'Per mapel (kebutuhan guru)'], ['ekuiv', 'Ekuivalensi tugas tambahan']].map(([k, t]) => `<button class="chip ${tab === k ? 'on' : ''}" data-t="${k}">${t}</button>`).join('')}</div><button class="btn sm" id="abX">Unduh ABK (Excel)</button></div>
   <div id="abB"></div><p class="small mut" style="margin-top:12px">Dasar: Permendikdasmen No. 11 Tahun 2025 tentang Pemenuhan Beban Kerja Guru (minimal ${MIN_JTM}, maksimal ${MAX_JTM} jam tatap muka per minggu). Nilai ekuivalensi bisa disesuaikan di tab Ekuivalensi; untuk guru agama yang mengikuti ketentuan Kemenag, sesuaikan JP-nya.</p></div>`;
  $('#abT').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { LS.set('abkTab', b.dataset.t); render(); } };
  const perMapel = abkMapel();
  $('#abX').onclick = () => { const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(beban.map((b, i) => ({ No: i + 1, Nama: b.g.nama, NIP: b.g.nip || '-', 'JP mengajar': b.jtm, 'Tugas tambahan': b.tamb.filter(x => x.hitung).map(x => `${x.nama} (${x.jp})`).join('; '), 'JP tugas tambahan': b.ekuiv, 'Jumlah JP': b.total, Status: b.status }))), 'ABK per guru');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(perMapel.map(x => ({ Mapel: x.m.nama, 'Kebutuhan JP': x.butuh, 'JP sudah dibagi': x.dibagi, 'JP belum dibagi': x.butuh - x.dibagi, 'Guru pengampu': x.guru.length, 'Kebutuhan guru (kebutuhan JP ÷ 24)': +(x.butuh / MIN_JTM).toFixed(2), 'Selisih guru': +(x.guru.length - x.butuh / MIN_JTM).toFixed(2) }))), 'ABK per mapel');
    saveFile(`Analisis Beban Kerja ${tpAktif().replace('/', '-')} ${semAktif()}.xlsx`, xlsxBlob(wb)); };
  const B = $('#abB');
  if (tab === 'guru') {
    const urut = beban.slice().sort((a, b) => a.total - b.total), mx = Math.max(MAX_JTM + 4, ...beban.map(b => b.total));
    B.innerHTML = `<div class="scroll" style="max-height:68vh"><table><thead><tr><th>Nama</th><th class="n">Mengajar</th><th>Tugas tambahan</th><th class="n">Ekuiv.</th><th class="n">Jumlah</th><th style="min-width:180px">0 · ${MIN_JTM} · ${MAX_JTM}</th><th>Status</th></tr></thead><tbody>${urut.map(b => `<tr class="click" data-g="${esc(b.g.id)}"><td><b>${esc(b.g.nama)}</b></td><td class="n">${b.jtm}</td><td class="small">${b.tamb.map(x => `<span ${x.hitung ? '' : 'style="text-decoration:line-through" title="tidak dihitung"'}>${esc(x.nama)} (${x.jp})</span>`).join(', ') || '–'}</td><td class="n">${b.ekuiv}</td><td class="n"><b>${b.total}</b></td><td><div style="position:relative;height:14px;background:#eef2ee;border-radius:4px"><i style="position:absolute;left:0;top:0;bottom:0;width:${Math.min(100, b.total / mx * 100)}%;background:${b.status === 'Memenuhi' ? 'var(--deep)' : b.status === 'Kurang' ? 'var(--bad)' : 'var(--peachD)'};border-radius:4px"></i><i style="position:absolute;left:${MIN_JTM / mx * 100}%;top:-2px;bottom:-2px;border-left:2px dashed #1c2b22"></i><i style="position:absolute;left:${MAX_JTM / mx * 100}%;top:-2px;bottom:-2px;border-left:2px dashed #8a6100"></i></div></td><td><span class="tag ${b.status === 'Memenuhi' ? 'ok' : b.status === 'Kurang' ? 'no' : 'wait'}">${b.status}</span></td></tr>`).join('') || '<tr><td colspan="7" class="mut">Belum ada data guru.</td></tr>'}</tbody></table></div><p class="small mut">Garis putus hitam = ${MIN_JTM} JP, garis putus cokelat = ${MAX_JTM} JP. Klik nama guru untuk membuka pembagian tugasnya.</p>`;
    B.querySelectorAll('tr[data-g]').forEach(tr => tr.onclick = () => { LS.set('tgG', tr.dataset.g); LS.set('tgTab', 'guru'); location.hash = 'tugas'; });
  } else if (tab === 'mapel') {
    B.innerHTML = `<div class="scroll"><table><thead><tr><th>Mapel</th><th class="n">Kebutuhan JP</th><th class="n">Sudah dibagi</th><th class="n">Belum dibagi</th><th>Guru pengampu</th><th class="n">Kebutuhan guru</th><th class="n">Selisih</th></tr></thead><tbody>${perMapel.map(x => { const ideal = x.butuh / MIN_JTM, sel = x.guru.length - ideal; return `<tr><td><b>${esc(mapelLbl(x.m))}</b><br><span class="small mut">${x.rinci}</span></td><td class="n">${x.butuh}</td><td class="n">${x.dibagi}</td><td class="n ${x.butuh - x.dibagi > 0 ? 'lo' : ''}">${x.butuh - x.dibagi}</td><td class="small">${x.guru.map(g => `${esc(g.nama.split(',')[0])} (${g.jp})`).join(', ') || '–'}</td><td class="n">${fmt1(ideal)}</td><td class="n"><span class="tag ${Math.abs(sel) < 0.5 ? 'ok' : sel < 0 ? 'no' : 'wait'}">${sel > 0 ? '+' : ''}${fmt1(sel)}</span></td></tr>`; }).join('') || '<tr><td colspan="7" class="mut">Isi JP per minggu di menu Mata Pelajaran dan buat rombel dulu.</td></tr>'}</tbody></table></div>
     <p class="small mut">Kebutuhan JP = JP per minggu (menu Mata Pelajaran) × jumlah rombel per jenjang. Kebutuhan guru = kebutuhan JP ÷ ${MIN_JTM}. Selisih negatif (merah) berarti kekurangan guru; positif berarti kelebihan, yang bisa dipenuhi lewat tugas tambahan.</p>`;
  } else {
    const js = live('jenisTambahan').sort((a, b) => nNum(a.urut) - nNum(b.urut));
    B.innerHTML = `${!js.length ? (w ? '<div class="note warn">Belum ada daftar. <button class="btn sm" id="tbStd2">Isi daftar bawaan (Permendikdasmen 11/2025)</button></div>' : '<p class="mut">Belum ada daftar.</p>') : ''}
     <div class="row" style="margin-bottom:10px"><label class="chk"><input type="checkbox" id="abU" ${cfg('abkUtama') !== '0' ? 'checked' : ''} ${w ? '' : 'disabled'}> Bila guru punya tugas tambahan utama (12 JP), tugas tambahan lain tidak dihitung</label></div>
     <div class="scroll"><table><thead><tr><th>Tugas tambahan</th><th class="c">Ekuivalen JP</th><th class="c">Utama</th>${w ? '<th></th>' : ''}</tr></thead><tbody>${js.map(j => `<tr><td>${w ? `<input data-j="${esc(j.id)}" data-f="nama" value="${esc(j.nama)}" style="width:100%">` : esc(j.nama)}</td><td class="c">${w ? `<input data-j="${esc(j.id)}" data-f="jp" value="${esc(j.jp)}" inputmode="numeric" style="width:60px;text-align:center">` : esc(j.jp)}</td><td class="c"><input type="checkbox" data-j="${esc(j.id)}" data-f="utama" ${j.utama === '1' ? 'checked' : ''} ${w ? '' : 'disabled'} style="min-height:0;width:18px;height:18px"></td>${w ? `<td><button class="btn sm dan" data-jdel="${esc(j.id)}">Hapus</button></td>` : ''}</tr>`).join('')}</tbody></table></div>
     ${w && js.length ? '<form id="jAdd" class="row" style="margin-top:10px"><input id="jN" placeholder="Tugas tambahan lain" style="width:260px"><input id="jP" placeholder="JP" inputmode="numeric" style="width:70px"><button class="btn sm pri">Tambah</button></form>' : ''}
     <p class="small mut">Bawaan diambil dari ringkasan Permendikdasmen No. 11 Tahun 2025 (bukan teks resmi). Cocokkan dengan teks peraturan atau juknis Info GTK sebelum dipakai untuk SK. Aturan "tugas utama" mengikuti penjelasan Info GTK; matikan bila tidak berlaku.</p>`;
    if (!w) return;
    $('#tbStd2') && ($('#tbStd2').onclick = isiEkuivStd);
    $('#abU').onchange = e => { upsertLocal('config', [{ id: 'abkUtama', value: e.target.checked ? '1' : '0' }], { undoLabel: 'aturan tugas utama' }); render(); toast('Tersimpan', true); };
    B.querySelectorAll('[data-j]').forEach(i => i.onchange = () => { const j = live('jenisTambahan').find(x => x.id === i.dataset.j), f = i.dataset.f; let v = f === 'utama' ? (i.checked ? '1' : '') : i.value.trim(); if (f === 'jp' && !/^\d{1,2}$/.test(v)) { toast('JP harus angka'); i.value = j.jp; return; } upsertLocal('jenisTambahan', [Object.assign({}, j, { [f]: v })], { undoLabel: 'ubah ekuivalensi ' + j.nama }); render(); toast('Tersimpan', true); });
    B.querySelectorAll('[data-jdel]').forEach(b => b.onclick = () => { const j = live('jenisTambahan').find(x => x.id === b.dataset.jdel); upsertLocal('jenisTambahan', [Object.assign({}, j, { hapus: '1' })], { undoLabel: 'hapus ' + j.nama }); render(); toast('Dihapus', true); });
    $('#jAdd') && ($('#jAdd').onsubmit = e => { e.preventDefault(); const nm = $('#jN').value.trim(), jp = $('#jP').value.trim(); if (!nm || !/^\d{1,2}$/.test(jp)) { toast('Isi nama dan JP (angka)'); return; } upsertLocal('jenisTambahan', [{ id: uid('jt'), nama: nm, jp, utama: '', urut: String(js.length + 1), hapus: '' }], { undoLabel: 'tambah ' + nm }); render(); toast('Ditambahkan', true); });
  }
};
const fmt1 = x => (Math.round(x * 10) / 10).toLocaleString('id-ID');
function abkMapel() {
  const rb = rombelTP(), tg = tugasAktif();
  return live('mapel').map(m => { const per = {}; rb.forEach(r => { const j = jenjangOf(r.nama); per[j] = (per[j] || 0) + 1; });
    const butuh = rb.reduce((s, r) => s + nNum(jpBawaan(m, r)), 0), mine = tg.filter(t => t.mapelId === m.id), dibagi = mine.reduce((s, t) => s + nNum(t.jp), 0);
    const gm = {}; mine.forEach(t => gm[t.guruId] = (gm[t.guruId] || 0) + nNum(t.jp));
    const rinci = ['7', '8', '9'].filter(j => per[j]).map(j => `kelas ${j}: ${nNum(m['jp' + j])} JP × ${per[j]} rombel`).join(' · ');
    return { m, butuh, dibagi, rinci, guru: Object.keys(gm).map(id => ({ nama: userName(id), jp: gm[id] })) }; }).filter(x => x.butuh || x.dibagi).sort((a, b) => a.m.nama.localeCompare(b.m.nama, 'id'));
}
