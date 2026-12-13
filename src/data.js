/* ===== Data induk: SISWA ===== */
const STATUS = ['Aktif', 'Mutasi', 'Lulus', 'Keluar'];
const AGAMA = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu'];
const F_SISWA = [['nis', 'NIS'], ['nisn', 'NISN'], ['nama', 'Nama lengkap'], ['jk', 'L/P'], ['agama', 'Agama'], ['tempatLahir', 'Tempat lahir'], ['tglLahir', 'Tanggal lahir'], ['ortu', 'Nama orang tua/wali'], ['hpOrtu', 'HP orang tua/wali'], ['alamat', 'Alamat'], ['kelas', 'Kelas (teks)'], ['status', 'Status']];
const urutNama = (a, b) => a.nama.localeCompare(b.nama, 'id');
const siswaData = el => {
  const all = live('siswa'), w = can('siswa');
  const kelasList = uniq(all.map(s => s.kelas).filter(Boolean)).sort(sortKelas);
  const fK = LS.get('sK', ''), fS = LS.get('sS', 'Aktif'), q = LS.get('sQ', '');
  const rows = all.filter(s => (!fK || s.kelas === fK) && (!fS || (s.status || 'Aktif') === fS) && (!q || normH(s.nama + ' ' + s.nis + ' ' + s.nisn).includes(normH(q)))).sort((a, b) => sortKelas(a.kelas, b.kelas) || urutNama(a, b));
  const batches = uniq(all.filter(s => s.batch).map(s => s.batch)).sort().reverse();
  el.innerHTML = `<div class="sheet"><span class="pill">Data siswa · ${all.length.toLocaleString('id-ID')} siswa</span>
   ${w ? `<div class="btns" style="margin-bottom:12px"><button class="btn pri sm" id="sAdd">+ Tambah siswa</button><label class="btn sm" style="cursor:pointer">Impor dari Excel<input type="file" id="sImp" accept=".xlsx,.xls,.csv" hidden></label><button class="btn sm" id="sTpl">Unduh format Excel</button><button class="btn sm" id="sX">Unduh data (Excel)</button><button class="btn sm" id="sDp">Dapodik &amp; perbaikan Excel</button></div>` : viewOnly('siswa') + '<div class="btns" style="margin-bottom:12px"><button class="btn sm" id="sX">Unduh data (Excel)</button><button class="btn sm" id="sDp">Bandingkan dengan Dapodik</button></div>'}
   <div class="row" style="margin-bottom:10px"><label class="f">Cari<input id="sQ" value="${esc(q)}" placeholder="nama / NIS / NISN"></label>
    <label class="f">Kelas<select id="sK"><option value="">Semua kelas</option>${kelasList.map(k => `<option ${k === fK ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select></label>
    <label class="f">Status<select id="sS"><option value="">Semua status</option>${STATUS.map(k => `<option ${k === fS ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
    <span class="mut small">${rows.length} ditampilkan · klik baris untuk ${w ? 'melengkapi biodata' : 'melihat biodata'}</span></div>
   <div class="scroll" style="max-height:65vh"><table><thead><tr><th>No</th><th>NIS</th><th>NISN</th><th>Nama</th><th class="c">L/P</th><th>Kelas</th><th>Status</th></tr></thead><tbody>
   ${rows.map((s, i) => `<tr class="click" data-id="${esc(s.id)}"><td>${i + 1}</td><td>${esc(s.nis)}</td><td class="small">${esc(s.nisn)}</td><td><b>${esc(s.nama)}</b></td><td class="c">${esc(s.jk)}</td><td>${esc(s.kelas)}</td><td><span class="tag ${(s.status || 'Aktif') === 'Aktif' ? 'ok' : 'wait'}">${esc(s.status || 'Aktif')}</span></td></tr>`).join('') || '<tr><td colspan="7" class="mut">Belum ada data.</td></tr>'}</tbody></table></div>
   ${w && batches.length ? `<details style="margin-top:14px"><summary>Riwayat impor (${batches.length})</summary>${batches.map(b => { const n = all.filter(s => s.batch === b).length; return `<p class="row">${esc(b.replace(/^imp-/, '').replace('T', ' ').slice(0, 16))} · ${n} siswa <button class="btn sm dan" data-bb="${esc(b)}">Batalkan impor ini</button></p>`; }).join('')}</details>` : ''}</div>`;
  $('#sQ').oninput = e => { LS.set('sQ', e.target.value); clearTimeout(window._sq); window._sq = setTimeout(() => { render(); const i = $('#sQ'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 350); };
  $('#sK').onchange = e => { LS.set('sK', e.target.value); render(); };
  $('#sS').onchange = e => { LS.set('sS', e.target.value); render(); };
  el.querySelectorAll('tr[data-id]').forEach(tr => tr.onclick = () => biodata(tr.dataset.id));
  $('#sX').onclick = () => { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows.map((s, i) => { const o = { No: i + 1 }; F_SISWA.forEach(([k, l]) => o[l] = s[k] || (k === 'status' ? 'Aktif' : '')); return o; })), 'Siswa'); saveFile(`Data Siswa LIMATA${fK ? ' ' + fK : ''}.xlsx`, xlsxBlob(wb)); };
  $('#sDp').onclick = bukaDapodik;
  if (!w) return;
  $('#sAdd').onclick = () => { const s = { id: uid('s'), nis: '', nisn: '', nama: '', jk: '', agama: '', tempatLahir: '', tglLahir: '', ortu: '', hpOrtu: '', alamat: '', kelas: '', status: 'Aktif', batch: '', hapus: '' }; biodata(s.id, s); };
  $('#sTpl').onclick = () => { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([F_SISWA.filter(f => f[0] !== 'status').map(f => f[1]), ['2627001', '0131234567', 'AHMAD FAUZI', 'L', 'Islam', 'Tangerang', '2014-05-01', 'BUDI SANTOSO', '081200000000', 'Jl. Contoh No. 1', '7A']]), 'Siswa'); saveFile('Format Impor Siswa LIMATA.xlsx', xlsxBlob(wb)); };
  $('#sImp').onchange = async e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) imporSiswa(f); };
  el.querySelectorAll('[data-bb]').forEach(b => b.onclick = async () => {
    const list = live('siswa').filter(s => s.batch === b.dataset.bb), dipakai = list.filter(s => live('anggota').some(a => a.siswaId === s.id));
    if (!await ask(`Batalkan impor ${list.length} siswa?`, (dipakai.length ? `${dipakai.length} di antaranya sudah ditempatkan di rombel; penempatannya ikut dilepas. ` : '') + 'Semua bisa dikembalikan dengan tombol Urungkan.', 'Batalkan impor')) return;
    const ang = live('anggota').filter(a => list.some(s => s.id === a.siswaId)).map(a => Object.assign({}, a, { hapus: '1' }));
    if (ang.length) upsertLocal('anggota', ang, { undoLabel: 'lepas penempatan impor' });
    upsertLocal('siswa', list.map(s => Object.assign({}, s, { hapus: '1' })), { undoLabel: `batal impor ${list.length} siswa` }); render(); toast(`${list.length} siswa dari impor itu dihapus`, true);
  });
};
function biodata(id, baru) {
  const w = can('siswa'); let s = baru || live('siswa').find(x => x.id === id); if (!s) return;
  const anggota = live('anggota').filter(a => a.siswaId === s.id).map(a => ({ a, r: live('rombel').find(r => r.id === a.rombelId) })).filter(x => x.r).sort((x, y) => String(y.a.tp).localeCompare(x.a.tp));
  const fld = ([k, l]) => { const v = esc(s[k] || (k === 'status' ? 'Aktif' : ''));
    if (!w) return `<label class="f">${l}<b style="color:var(--ink)">${v || '–'}</b></label>`;
    if (k === 'jk') return `<label class="f">${l}<select data-k="jk"><option value=""></option>${['L', 'P'].map(x => `<option ${s.jk === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`;
    if (k === 'agama') return `<label class="f">${l}<select data-k="agama"><option value=""></option>${AGAMA.map(x => `<option ${s.agama === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`;
    if (k === 'status') return `<label class="f">${l}<select data-k="status">${STATUS.map(x => `<option ${(s.status || 'Aktif') === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`;
    if (k === 'tglLahir') return `<label class="f">${l}<input type="date" data-k="tglLahir" value="${v}"></label>`;
    if (k === 'alamat') return `<label class="f" style="grid-column:1/-1">${l}<textarea data-k="alamat">${v}</textarea></label>`;
    return `<label class="f">${l}<input data-k="${k}" value="${v}" ${k === 'nama' ? 'style="text-transform:uppercase"' : ''} ${['nis', 'nisn', 'hpOrtu'].includes(k) ? 'inputmode="numeric"' : ''}></label>`; };
  dialog(`<h2>${baru ? 'Siswa baru' : esc(s.nama)}</h2><p class="small mut">${w ? 'Setiap isian tersimpan otomatis setelah diubah. Perubahan bisa dibatalkan dengan tombol <b>Urungkan</b>.' : 'Hanya-lihat.'}</p>
   <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px">${F_SISWA.map(fld).join('')}</div><p class="small" id="bdMsg" style="min-height:1.2em;color:var(--bad)"></p>
   <h3 style="margin-top:6px">Riwayat rombel</h3><p class="small">${anggota.map(x => `${esc(x.a.tp)}: <b>${esc(x.r.nama)}</b>`).join(' · ') || '<span class="mut">Belum ditempatkan di rombel.</span>'}</p>
   <div class="btns" style="justify-content:space-between;margin-top:12px">${w && !baru ? '<button class="btn dan sm" id="bdDel">Hapus siswa</button>' : '<span></span>'}<button class="btn pri" id="bdOk">Selesai</button></div>`, close => {
    $('#bdOk').onclick = () => { close(); render(); };
    $('#bdDel') && ($('#bdDel').onclick = async () => { close(); if (!await ask('Hapus ' + s.nama + '?', 'Bisa dibatalkan dengan tombol Urungkan. Untuk siswa pindah/lulus, sebaiknya ubah Status saja agar riwayat tetap ada.', 'Hapus')) return; upsertLocal('siswa', [Object.assign({}, s, { hapus: '1' })], { undoLabel: 'hapus ' + s.nama }); render(); toast('Siswa dihapus', true); });
    $('#dlgBody').querySelectorAll('[data-k]').forEach(i => i.onchange = () => {
      const k = i.dataset.k; let v = i.value.trim(); $('#bdMsg').textContent = '';
      if (k === 'nama') v = v.toUpperCase().replace(/\s+/g, ' ');
      if (k === 'kelas') v = normKelas(v);
      if (['nis', 'nisn'].includes(k) && v && live('siswa').some(x => x.id !== s.id && x[k] === v)) { $('#bdMsg').textContent = `${k.toUpperCase()} ${v} sudah dipakai siswa lain.`; i.value = s[k] || ''; return; }
      if (k === 'hpOrtu' && v && !/^[0-9+\- ]+$/.test(v)) { $('#bdMsg').textContent = 'No. HP hanya angka.'; i.value = s[k] || ''; return; }
      if (k === 'nama' && !v) { $('#bdMsg').textContent = 'Nama wajib diisi.'; return; }
      i.value = v; s = Object.assign({}, s, { [k]: v });
      if (baru && !s.nama) return; // siswa baru tersimpan setelah nama diisi
      upsertLocal('siswa', [s], { undoLabel: `ubah ${F_SISWA.find(f => f[0] === k)[1]} ${s.nama}` }); baru = null; toast('Tersimpan', true);
    });
  });
}
async function readSheet(file) {
  const wb = XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: true });
  const out = [];
  for (const sn of wb.SheetNames) {
    const a = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, raw: false, defval: '', dateNF: 'yyyy-mm-dd' });
    const hi = a.findIndex(r => r.some(c => /^nama/.test(normH(c)))); if (hi < 0) continue;
    const head = a[hi].map(normH);
    a.slice(hi + 1).forEach((r, i) => { if (!r.some(c => String(c).trim())) return; const o = { __baris: hi + i + 2, __sheet: sn }; head.forEach((h, j) => { if (h) o[h] = String(r[j] ?? '').trim(); }); out.push(o); });
  }
  return out;
}
const pickCol = (o, ...re) => { for (const k of Object.keys(o)) if (!k.startsWith('__') && re.some(r => r.test(k))) return o[k]; return ''; };
async function imporSiswa(files) {
  let raw = []; try { for (const f of files) raw = raw.concat(await readSheet(f)); } catch (e) { toast('File tidak bisa dibaca: ' + e.message); return; }
  if (!raw.length) { toast('Kolom "Nama" tidak ditemukan. Gunakan format Excel dari tombol Unduh format.'); return; }
  const ada = live('siswa'), seen = new Set(), batch = 'imp-' + new Date().toISOString().slice(0, 19);
  const rows = raw.map(o => {
    const s = { id: uid('s'), nis: pickCol(o, /^nis$/, /^no\.? ?induk/), nisn: pickCol(o, /^nisn/), nama: pickCol(o, /^nama( lengkap| siswa)?$/, /^nama$/).toUpperCase().replace(/\s+/g, ' '), jk: normJK(pickCol(o, /^(l\/p|jk|jenis kelamin)/)), agama: normAgama(pickCol(o, /^agama/)), tempatLahir: pickCol(o, /^tempat/), tglLahir: normTgl(pickCol(o, /^tanggal lahir|^tgl/)), ortu: pickCol(o, /orang ?tua|wali|ayah|ibu/), hpOrtu: pickCol(o, /^(hp|no\.? ?hp|telepon|telp)/), alamat: pickCol(o, /^alamat/), kelas: normKelas(pickCol(o, /^kelas|^rombel/)), status: 'Aktif', batch, hapus: '' };
    let err = '';
    if (!s.nama) err = 'Nama kosong'; else if (s.tglLahir === null) err = 'Tanggal lahir tidak terbaca'; else if (s.hpOrtu && !/^[0-9+\- ]+$/.test(s.hpOrtu)) err = 'HP bukan angka';
    else if (s.nis && seen.has('n' + s.nis)) err = 'NIS ganda di file'; else if (s.nis && ada.some(x => x.nis === s.nis)) err = 'NIS sudah terdaftar (dilewati)';
    else if (!s.nis && ada.some(x => normH(x.nama) === normH(s.nama) && x.kelas === s.kelas)) err = 'Nama+kelas sudah terdaftar (dilewati)';
    if (s.nis) seen.add('n' + s.nis); if (s.tglLahir === null) s.tglLahir = '';
    return { s, err, baris: o.__baris };
  });
  const ok = rows.filter(r => !r.err);
  dialog(`<h2>Preview impor siswa</h2><p><b>${ok.length}</b> siap disimpan · <b>${rows.length - ok.length}</b> dilewati. Belum ada yang tersimpan sebelum Anda menekan <b>Simpan</b>.</p>
   <div class="scroll" style="max-height:52vh"><table><thead><tr><th>Baris</th><th>NIS</th><th>Nama</th><th>L/P</th><th>Kelas</th><th>Tgl lahir</th><th>Keterangan</th></tr></thead><tbody>${rows.map(r => `<tr class="${r.err ? 'rowerr' : ''}"><td>${r.baris}</td><td>${esc(r.s.nis)}</td><td>${esc(r.s.nama)}</td><td>${esc(r.s.jk)}</td><td>${esc(r.s.kelas)}</td><td class="small">${esc(r.s.tglLahir)}</td><td class="small">${esc(r.err || 'Siap')}</td></tr>`).join('')}</tbody></table></div>
   <div class="btns" style="justify-content:flex-end;margin-top:12px"><button class="btn" id="ipNo">Batal</button>${ok.length ? `<button class="btn pri" id="ipOk">Simpan ${ok.length} siswa</button>` : ''}</div>`, close => {
    $('#ipNo').onclick = close;
    $('#ipOk') && ($('#ipOk').onclick = () => { close(); upsertLocal('siswa', ok.map(r => r.s), { undoLabel: `impor ${ok.length} siswa` }); render(); toast(`${ok.length} siswa tersimpan. Bisa dibatalkan lewat Urungkan atau Riwayat impor.`, true); });
  });
}

/* ===== Data induk: ROMBEL & PENEMPATAN ===== */
function expandKelas(v) { const out = []; String(v).toUpperCase().split(/[,;/&]|\s+DAN\s+/).map(x => x.trim()).filter(Boolean).forEach(p => { const m = p.match(/^(IX|VIII|VII|7|8|9)\s*[-. ]?\s*([A-Z])\s*[-–]\s*(?:(?:IX|VIII|VII|7|8|9)\s*[-. ]?\s*)?([A-Z])$/); if (m) { const j = normKelas(m[1]); for (let c = m[2].charCodeAt(0); c <= m[3].charCodeAt(0); c++) out.push(j + String.fromCharCode(c)); } else out.push(normKelas(p)); }); return uniq(out.filter(Boolean)); }
VIEWS.rombel = el => {
  const w = can('rombel'), tp = LS.get('rTP', tpAktif());
  const th=Number(String(tpAktif()).slice(0,4)),next=Number.isInteger(th)?(th+1)+'/'+(th+2):tpAktif();
  const tps = uniq([tpAktif(), ...(w?[next]:[]), ...live('rombel').map(r => r.tp)]).sort().reverse();
  const rb = live('rombel').filter(r => r.tp === tp).sort((a, b) => sortKelas(a.nama, b.nama));
  let rid = LS.get('rSel', ''); if (!rb.some(r => r.id === rid)) rid = rb[0] ? rb[0].id : '';
  const room = rb.find(r => r.id === rid), ang = live('anggota').filter(a => a.tp === tp);
  const isi = id => ang.filter(a => a.rombelId === id).length;
  const guru = (S.d.users || []).filter(u => u.aktif !== '0' && (u.jenis || 'Guru') !== 'Tendik').sort(urutNama);
  const placed = new Set(ang.map(a => a.siswaId));
  const fK = LS.get('rK', ''), q = LS.get('rQ', '');
  const free = siswaAktif().filter(s => !placed.has(s.id) && (!fK || s.kelas === fK) && (!q || normH(s.nama + ' ' + s.nis).includes(normH(q)))).sort((a, b) => sortKelas(a.kelas, b.kelas) || urutNama(a, b));
  const members = room ? ang.filter(a => a.rombelId === room.id).map(a => ({ a, s: live('siswa').find(s => s.id === a.siswaId) })).filter(x => x.s).sort((x, y) => urutNama(x.s, y.s)) : [];
  const kelasTeks = uniq(siswaAktif().filter(s => !placed.has(s.id)).map(s => s.kelas).filter(Boolean)).sort(sortKelas);
  el.innerHTML = `<div class="sheet"><span class="pill">Rombel & penempatan siswa</span>${w ? '' : viewOnly('rombel')}
   <div class="row" style="margin-bottom:12px"><label class="f">Tahun pelajaran<select id="rTP">${tps.map(t => `<option ${t === tp ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
   ${w ? `<form id="rAdd" class="row"><label class="f">Rombel baru (bisa sekaligus, mis. 7A-7J)<input id="rN" placeholder="7A-7J, 8A, 9A-9K" style="width:240px"></label><button class="btn pri sm">Buat rombel</button></form><button class="btn" id="rOtomatis">Pembagian kelas otomatis</button>` : ''}</div>
   <div class="scroll"><table><thead><tr><th>Rombel</th><th>Wali kelas</th><th class="n">Siswa</th>${w ? '<th></th>' : ''}</tr></thead><tbody>${rb.map(r => `<tr><td><b>${esc(r.nama)}</b></td><td>${w ? `<select data-wali="${esc(r.id)}"><option value="">— belum —</option>${guru.map(g => `<option value="${esc(g.id)}" ${g.id === r.waliId ? 'selected' : ''}>${esc(g.nama)}</option>`).join('')}</select>` : esc(userName(r.waliId) || '–')}</td><td class="n">${isi(r.id)}</td>${w ? `<td><button class="btn sm dan" data-rdel="${esc(r.id)}">Hapus</button></td>` : ''}</tr>`).join('') || `<tr><td colspan="4" class="mut">Belum ada rombel untuk ${esc(tp)}.</td></tr>`}</tbody></table></div></div>
   ${rb.length ? `<div class="sheet"><span class="pill">Penempatan siswa · ${esc(tp)}</span>
   <div class="row" style="margin-bottom:10px"><label class="f">Rombel tujuan<select id="rSel">${rb.map(r => `<option value="${esc(r.id)}" ${r.id === rid ? 'selected' : ''}>${esc(r.nama)} (${isi(r.id)} siswa)</option>`).join('')}</select></label></div>
   <div class="grid2"><div><h3>Belum punya rombel (${free.length})</h3>
    <div class="row" style="margin:8px 0"><select id="rK"><option value="">Semua kelas (teks)</option>${kelasTeks.map(k => `<option ${k === fK ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select><input id="rQ" value="${esc(q)}" placeholder="cari nama/NIS" style="width:160px"></div>
    ${w && free.length ? `<label class="chk" style="margin-bottom:6px"><input type="checkbox" id="rAll"> Centang semua yang tampil</label>` : ''}
    <div class="pick" id="rFree">${free.map(s => `<label>${w ? `<input type="checkbox" value="${esc(s.id)}">` : ''}<span>${esc(s.nama)} <span class="small mut">· ${esc(s.kelas || '–')}</span></span></label>`).join('') || '<p class="mut small">Semua siswa aktif sudah punya rombel.</p>'}</div>
    ${w && free.length ? `<button class="btn pri" id="rPlace" style="margin-top:10px">Tempatkan di ${esc(room.nama)} →</button>` : ''}</div>
   <div><h3>Anggota ${esc(room.nama)} (${members.length})</h3>
    <div class="pick" id="rMem" style="margin-top:8px">${members.map(x => `<label>${w ? `<input type="checkbox" value="${esc(x.a.id)}">` : ''}<span>${esc(x.s.nama)} <span class="small mut">· ${esc(x.s.nis)}</span></span></label>`).join('') || '<p class="mut small">Belum ada anggota.</p>'}</div>
    ${w && members.length ? `<button class="btn dan" id="rOut" style="margin-top:10px">← Keluarkan yang dicentang</button>` : ''}</div></div>
   <p class="small mut">Satu siswa hanya punya satu rombel per tahun pelajaran. Kolom Kelas siswa ikut diperbarui sesuai rombelnya.</p></div>` : ''}`;
  $('#rTP').onchange = e => { LS.set('rTP', e.target.value); render(); };
  $('#rSel') && ($('#rSel').onchange = e => { LS.set('rSel', e.target.value); render(); });
  $('#rK') && ($('#rK').onchange = e => { LS.set('rK', e.target.value); render(); });
  $('#rQ') && ($('#rQ').onchange = e => { LS.set('rQ', e.target.value); render(); });
  if (!w) return;
  $('#rOtomatis')&&($('#rOtomatis').onclick=()=>ksBagiBuka(tp));
  $('#rAdd').onsubmit = e => { e.preventDefault(); const names = expandKelas($('#rN').value); if (!names.length) return; const baru = names.filter(n => !rb.some(r => r.nama === n)).map(n => ({ id: uid('rb'), nama: n, tp, waliId: '', hapus: '' })); if (!baru.length) { toast('Rombel itu sudah ada'); return; } upsertLocal('rombel', baru, { undoLabel: `buat ${baru.length} rombel` }); render(); toast(`${baru.length} rombel dibuat: ${baru.map(r => r.nama).join(', ')}`, true); };
  el.querySelectorAll('[data-wali]').forEach(s => s.onchange = () => { const r = rb.find(x => x.id === s.dataset.wali); upsertLocal('rombel', [Object.assign({}, r, { waliId: s.value })], { undoLabel: 'ubah wali ' + r.nama }); toast('Wali kelas ' + r.nama + ' tersimpan', true); });
  el.querySelectorAll('[data-rdel]').forEach(b => b.onclick = async () => { const r = rb.find(x => x.id === b.dataset.rdel), n = isi(r.id); if (!await ask('Hapus rombel ' + r.nama + '?', n ? `${n} siswa di dalamnya ikut dilepas dari rombel ini. ` + 'Bisa dibatalkan dengan Urungkan.' : 'Bisa dibatalkan dengan Urungkan.', 'Hapus')) return; const lepas = ang.filter(a => a.rombelId === r.id).map(a => Object.assign({}, a, { hapus: '1' })); if (lepas.length) upsertLocal('anggota', lepas); upsertLocal('rombel', [Object.assign({}, r, { hapus: '1' })], { undoLabel: 'hapus rombel ' + r.nama }); if (lepas.length) { const u = UNDO.pop(); pushUndo('hapus rombel ' + r.nama, () => { u.fn(); upsertLocal('anggota', lepas.map(a => Object.assign({}, a, { hapus: '' }))); }); } render(); toast('Rombel dihapus', true); });
  $('#rAll') && ($('#rAll').onchange = e => $$('#rFree input').forEach(i => i.checked = e.target.checked));
  $('#rPlace') && ($('#rPlace').onclick = () => {
    const ids = $$('#rFree input:checked').map(i => i.value); if (!ids.length) { toast('Centang siswa dulu'); return; }
    const rows = ids.map(sid => { const old = (S.d.anggota || []).find(a => a.id === sid + '|' + tp); return Object.assign({}, old || {}, { id: sid + '|' + tp, siswaId: sid, rombelId: room.id, tp, hapus: '' }); });
    upsertLocal('anggota', rows, { undoLabel: `tempatkan ${ids.length} siswa ke ${room.nama}` });
    if (tp === tpAktif()) { const u = UNDO.pop(), prev = ids.map(id => JSON.parse(JSON.stringify(live('siswa').find(s => s.id === id)))); upsertLocal('siswa', prev.map(x => Object.assign({}, x, { kelas: room.nama }))); pushUndo(u.label, () => { u.fn(); upsertLocal('siswa', prev); }); }
    render(); toast(`${ids.length} siswa ditempatkan di ${room.nama}`, true);
  });
  $('#rOut') && ($('#rOut').onclick = () => { const ids = $$('#rMem input:checked').map(i => i.value); if (!ids.length) { toast('Centang siswa dulu'); return; } upsertLocal('anggota', ang.filter(a => ids.includes(a.id)).map(a => Object.assign({}, a, { hapus: '1' })), { undoLabel: `keluarkan ${ids.length} siswa dari ${room.nama}` }); render(); toast(`${ids.length} siswa dikeluarkan`, true); });
};


/* Simulasi lokal, kriteria transparan; server memvalidasi aturan keras saat penerapan. */
function ksBagiRancang(SIS,T,existing,opts){
 const M=new Map(T.map(r=>[r.id,{id:r.id,nama:r.nama,rows:[],jk:{},asal:{},total:0,nilaiN:0}]));
 const pool=new Map(SIS.map(s=>[s.id,s])), pos=new Map(), pisah=new Map();
 for(const [a,b] of opts.pisah||[]){if(!pisah.has(a))pisah.set(a,new Set());if(!pisah.has(b))pisah.set(b,new Set());pisah.get(a).add(b);pisah.get(b).add(a);}
 const tambah=(s,r)=>{r.rows.push(s.id);r.jk[s.jk]=(r.jk[s.jk]||0)+1;r.asal[s.kelas]=(r.asal[s.kelas]||0)+1;if(Number.isFinite(s.nilai)){r.total+=s.nilai;r.nilaiN++;}pos.set(s.id,r.id);};
 for(const a of existing){pos.set(a.siswaId,a.rombelId);const r=M.get(a.rombelId);if(r)tambah(pool.get(a.siswaId)||{id:a.siswaId,jk:'',kelas:''},r);}
 const locked=new Map((opts.kunci||[]).map(x=>[x.siswaId,x.rombelId]));
 const calon=SIS.filter(s=>!pos.has(s.id)&&s.calon).sort((a,b)=>(pisah.get(b.id)?.size||0)-(pisah.get(a.id)?.size||0)||(opts.nilai?((b.nilai??-1)-(a.nilai??-1)):0)||String(a.nama).localeCompare(String(b.nama),'id'));
 const rata=calon.filter(s=>Number.isFinite(s.nilai));const avg=rata.length?rata.reduce((n,s)=>n+s.nilai,0)/rata.length:0;
 const rows=[],gagal=[];
 for(const s of calon.filter(s=>locked.has(s.id))){const r=M.get(locked.get(s.id));if(!r||r.rows.length>=opts.kapasitas||[...(pisah.get(s.id)||[])].some(id=>pos.get(id)===r.id)){gagal.push(s);continue;}tambah(s,r);rows.push({siswaId:s.id,rombelId:r.id});}
 for(const s of calon.filter(s=>!locked.has(s.id))){
   const available=[...M.values()].filter(r=>r.rows.length<opts.kapasitas&&![...(pisah.get(s.id)||[])].some(id=>pos.get(id)===r.id));
   const score=r=>r.rows.length*20+(opts.jk?(r.jk[s.jk]||0)*7:0)+(opts.asal&&s.kelas?(r.asal[s.kelas]||0)*5:0)+(opts.nilai&&Number.isFinite(s.nilai)?Math.abs((r.total+s.nilai)-(r.nilaiN+1)*avg)/10:0);
   available.sort((a,b)=>score(a)-score(b)||String(a.nama).localeCompare(String(b.nama),'id',{numeric:true}));
   if(!available.length){gagal.push(s);continue;}const r=available[0];tambah(s,r);rows.push({siswaId:s.id,rombelId:r.id});
 }
 return {rows,gagal};
}
function ksBagiPasangan(teks,siswa){
 const map=new Map();for(const s of siswa){if(s.nis){const k=String(s.nis).trim();map.set(k,map.has(k)?null:s.id);}}
 return teks.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map(line=>{const p=line.split(/[,;\t]/).map(s=>s.trim());if(p.length!==2||!map.get(p[0])||!map.get(p[1])||p[0]===p[1])throw Error('Pasangan tidak valid / NIS tidak unik: '+line);return p.map(k=>map.get(k));});
}
async function ksBagiBuka(tp){
 if(S.as||!has('Admin Sistem','Kurikulum','Kesiswaan'))return;
 let d;try{await flush();if(pending())throw Error('Sinkronkan perubahan dahulu');d=await api('ksBagiData',{tp});if(!d.ok)throw Error(d.error);}catch(e){toast(e.message);return;}
 if(!d.rombel.length){toast('Buat rombel tujuan terlebih dahulu');return;}
 const placed=new Set(d.anggota.map(a=>a.siswaId)),free=d.siswa.filter(s=>!placed.has(s.id)), asal=[...new Set(free.map(s=>s.kelas||''))].sort(sortKelas);
 dialog('<h2 data-wide>Pembagian kelas otomatis · '+esc(tp)+'</h2><p class="note small">Simulasi tidak mengubah data. Siswa yang sudah punya rombel pada tahun tujuan tetap di kelasnya. Untuk naik kelas gunakan rombel tahun pelajaran mendatang.</p><div class="grid2"><div><h3>Sumber siswa (belum ditempatkan)</h3><div class="pick" id="kbaAsal">'+asal.map(k=>'<label><input type="checkbox" value="'+esc(k)+'"><span>'+esc(k||'Belum ada kelas asal')+' · '+free.filter(s=>(s.kelas||'')===k).length+' siswa</span></label>').join('')+'</div></div><div><h3>Rombel tujuan</h3><div class="pick" id="kbaTujuan">'+d.rombel.slice().sort((a,b)=>sortKelas(a.nama,b.nama)).map(r=>'<label><input type="checkbox" value="'+esc(r.id)+'"><span>'+esc(r.nama)+' · '+d.anggota.filter(a=>a.rombelId===r.id).length+' terisi</span></label>').join('')+'</div></div></div><label class="f">Kapasitas maksimum per kelas<input id="kbaKap" type="number" min="1" max="100" value="32"></label><div class="grid2"><label class="chk"><input type="checkbox" id="kbaJK" checked> Pemerataan L/P</label><label class="chk"><input type="checkbox" id="kbaAs" checked> Sebaran kelas asal</label><label class="chk"><input type="checkbox" id="kbaN"> Pemerataan nilai opsional</label></div><label class="f">Nilai opsional (NIS,nilai; satu siswa per baris, 0–100)<textarea id="kbaNilai" rows="4" placeholder="12345,85"></textarea></label><label class="f">Pasangan siswa yang harus dipisah (NIS,NIS; satu pasangan per baris)<textarea id="kbaPisah" rows="3"></textarea></label><label class="f">Kunci penempatan siswa (NIS,nama rombel; satu siswa per baris)<textarea id="kbaKunci" rows="3" placeholder="12345,8A"></textarea></label><p class="small mut">Nilai hanya untuk pemerataan, bukan penolakan siswa. Agama, catatan BK, dan kondisi kesehatan tidak dipakai.</p><button class="btn pri" id="kbaSim">Buat simulasi</button>',close=>{
 $('#kbaSim').onclick=()=>{
  try{
   const origins=new Set($$('#kbaAsal input:checked').map(x=>x.value)),ids=$$('#kbaTujuan input:checked').map(x=>x.value),T=d.rombel.filter(r=>ids.includes(r.id)),kap=Number($('#kbaKap').value);
   if(!origins.size||!T.length||!Number.isInteger(kap)||kap<1||kap>100)throw Error('Pilih siswa, tujuan dan kapasitas valid');
   const nilai=new Map(),nis=new Map();d.siswa.forEach(s=>{if(s.nis){const k=String(s.nis).trim();nis.set(k,nis.has(k)?null:s.id);}});
   if($('#kbaN').checked)for(const line of $('#kbaNilai').value.split(/\r?\n/).filter(x=>x.trim())){const p=line.split(/[,;\t]/).map(x=>x.trim()),n=Number(p[1]);if(p.length!==2||!nis.get(p[0])||!p[1]||!Number.isFinite(n)||n<0||n>100||nilai.has(nis.get(p[0])))throw Error('Nilai/NIS tidak valid: '+line);nilai.set(nis.get(p[0]),n);}
   const opts={kapasitas:kap,jk:$('#kbaJK').checked,asal:$('#kbaAs').checked,nilai:$('#kbaN').checked,pisah:ksBagiPasangan($('#kbaPisah').value,d.siswa)};
   const SIS=d.siswa.map(s=>({...s,calon:origins.has(s.kelas||'')&&!placed.has(s.id),nilai:nilai.get(s.id)}));
   if(!SIS.some(s=>s.calon))throw Error('Tidak ada calon siswa');
   const locks=new Map();for(const line of $('#kbaKunci').value.split(/\r?\n/).filter(x=>x.trim())){const p=line.split(/[,;\t]/).map(x=>x.trim()),sid=nis.get(p[0]),r=T.find(x=>String(x.nama).toLowerCase()===String(p[1]).toLowerCase());if(p.length!==2||!sid||!r||!SIS.some(s=>s.id===sid&&s.calon)||locks.has(sid))throw Error('Kunci tidak valid: '+line);locks.set(sid,r.id);}opts.kunci=[...locks].map(([siswaId,rombelId])=>({siswaId,rombelId}));
   const plan=ksBagiRancang(SIS,T,d.anggota,opts);close();ksBagiPreview(d,SIS,T,opts,plan);
  }catch(e){toast(e.message);}
 };
 });
}
function ksBagiPreview(d,SIS,T,opts,plan){
 const Smap=new Map(SIS.map(s=>[s.id,s])),Rmap=new Map(T.map(r=>[r.id,r.nama])),rows=plan.rows.map(x=>({...x})),gagal=plan.gagal;
 const H=['NIS','Nama','L/P','Kelas asal','Nilai (opsional)','Rombel tujuan'];
 const out=()=>rows.map(x=>{const s=Smap.get(x.siswaId);return [s.nis,s.nama,s.jk,s.kelas,s.nilai??'',Rmap.get(x.rombelId)||''];});
 const summary=()=>T.map(r=>{const ids=d.anggota.filter(a=>a.rombelId===r.id).map(a=>a.siswaId).concat(rows.filter(x=>x.rombelId===r.id).map(x=>x.siswaId)),ss=ids.map(id=>Smap.get(id)).filter(Boolean),n=ss.filter(s=>Number.isFinite(s.nilai));return [r.nama,ids.length,ss.filter(s=>s.jk==='L').length,ss.filter(s=>s.jk==='P').length,n.length?(n.reduce((a,s)=>a+s.nilai,0)/n.length).toFixed(1):'—'];});
 const invalid=()=>{const p=new Map(d.anggota.map(a=>[a.siswaId,a.rombelId]));rows.forEach(x=>p.set(x.siswaId,x.rombelId));return summary().some(x=>x[1]>opts.kapasitas)||(opts.pisah||[]).some(([a,b])=>p.has(a)&&p.get(a)===p.get(b));};
 dialog('<h2 data-wide>Pratinjau pembagian kelas</h2><p>'+esc(d.tp)+' · '+rows.length+' siswa teralokasi · '+gagal.length+' belum teralokasi</p><p class="small mut">Pemerataan merupakan pendekatan heuristik, bukan jaminan hasil optimal. Perubahan tujuan manual tetap diuji terhadap kapasitas dan pasangan pemisahan.</p><div id="kbRing"></div>'+(gagal.length?'<p class="note warn">Belum teralokasi: '+esc(gagal.map(s=>s.nama).join(', '))+'. Ubah kriteria atau tambahkan kapasitas; penerapan diblokir.</p>':'')+'<div class="scroll" style="max-height:45vh"><table><thead><tr>'+H.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map((x,i)=>{const s=Smap.get(x.siswaId);return '<tr>'+[s.nis,s.nama,s.jk,s.kelas,s.nilai??''].map(v=>'<td>'+esc(v||'—')+'</td>').join('')+'<td><select data-kbr="'+i+'" '+((opts.kunci||[]).some(a=>a.siswaId===x.siswaId)?'disabled title="Penempatan dikunci"':'')+'>'+optHtml(T.map(r=>[r.id,r.nama]),x.rombelId)+'</select></td></tr>';}).join('')+'</tbody></table></div><div class="btns"><button class="btn" id="kbX">Unduh simulasi Excel</button><button class="btn" id="kbP">Cetak daftar kelas</button><button class="btn" id="kbBack">Ubah kriteria</button><button class="btn pri" id="kbApply">Tetapkan pembagian</button></div><p id="kbMsg" class="small"></p>',close=>{
 const draw=()=>{$('#kbRing').innerHTML=lwSpTabel(['Rombel','Jumlah','L','P','Rerata nilai tersedia'],summary());$('#kbApply').disabled=!!(gagal.length||invalid()||!rows.length);$('#kbMsg').textContent=invalid()?'Kapasitas atau aturan pemisahan belum terpenuhi.':'';};
 $$('[data-kbr]').forEach(b=>b.onchange=()=>{rows[Number(b.dataset.kbr)].rombelId=b.value;draw();});draw();
 $('#kbBack').onclick=()=>{close();ksBagiBuka(d.tp);};
 $('#kbP').onclick=()=>ksCetakRekap('Rancangan pembagian kelas · '+d.tp,['NIS','Nama','Kelas asal','Rombel tujuan'],out().map(r=>[r[0],r[1],r[3],r[5]]));
 $('#kbX').onclick=()=>{const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([H,...out()]),'Pembagian');XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Rombel','Jumlah','L','P','Rerata nilai tersedia'],...summary()]),'Rekap');saveFile('Simulasi pembagian kelas.xlsx',xlsxBlob(wb));};
 $('#kbApply').onclick=async()=>{if(gagal.length||invalid())return;if(!confirm('Tetapkan '+rows.length+' siswa pada '+d.tp+'? Rombel yang sudah ditetapkan tidak dipindah.'))return;const b=$('#kbApply');b.disabled=true;try{const r=await api('ksBagiTerap',{tp:d.tp,rows,tujuan:T.map(x=>x.id),kapasitas:opts.kapasitas,pisah:opts.pisah,kunci:opts.kunci||[]});if(!r.ok)throw Error(r.error);close();toast(r.jumlah+' siswa ditempatkan',true);await reloadData();}catch(e){toast(e.message);b.disabled=false;}};
 });
}

/* ===== Data induk: MATA PELAJARAN ===== */
/* JP per minggu bawaan (struktur Kurikulum Merdeka SMP); periksa dan sesuaikan dengan struktur kurikulum sekolah */
const MAPEL_STD = [['PAI', 'Pendidikan Agama Islam dan Budi Pekerti', 'Umum', 3], ['PAK', 'Pendidikan Agama Kristen dan Budi Pekerti', 'Umum', ''], ['PKAT', 'Pendidikan Agama Katolik dan Budi Pekerti', 'Umum', ''], ['PP', 'Pendidikan Pancasila', 'Umum', 3], ['BIN', 'Bahasa Indonesia', 'Umum', 6], ['MTK', 'Matematika', 'Umum', 5], ['IPA', 'Ilmu Pengetahuan Alam', 'Umum', 5], ['IPS', 'Ilmu Pengetahuan Sosial', 'Umum', 4], ['BIG', 'Bahasa Inggris', 'Umum', 4], ['PJOK', 'Pendidikan Jasmani, Olahraga, dan Kesehatan', 'Umum', 3], ['TIK', 'Informatika', 'Umum', 3], ['SB', 'Seni Budaya', 'Umum', ''], ['PRK', 'Prakarya', 'Umum', '']];
VIEWS.mapel = el => {
  const w = can('mapel'), list = live('mapel').sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
  el.innerHTML = `<div class="sheet"><span class="pill">Mata pelajaran (${list.length})</span>${w ? '' : viewOnly('mapel')}
   ${w ? `<form id="mAdd" class="row" style="margin-bottom:12px"><label class="f">Kode<input id="mK" placeholder="TIK" style="width:90px"></label><label class="f">Nama mapel<input id="mN" placeholder="Informatika" style="width:260px"></label><label class="f">Kelompok<input id="mG" placeholder="Umum / Mulok" style="width:140px"></label><button class="btn pri sm">Tambah</button>${!list.length ? '<button type="button" class="btn sm" id="mStd">Isi mapel standar SMP</button>' : ''}</form>` : ''}
   <div class="scroll"><table><thead><tr><th>Kode</th><th>Nama</th><th>Kelompok</th><th class="c">JP/minggu kelas 7</th><th class="c">Kelas 8</th><th class="c">Kelas 9</th>${w ? '<th></th>' : ''}</tr></thead><tbody>${list.map(m => `<tr><td>${w ? `<input data-m="${esc(m.id)}" data-f="kode" value="${esc(m.kode)}" style="width:80px">` : esc(m.kode)}</td><td>${w ? `<input data-m="${esc(m.id)}" data-f="nama" value="${esc(m.nama)}" style="width:100%">` : esc(m.nama)}</td><td>${w ? `<input data-m="${esc(m.id)}" data-f="kelompok" value="${esc(m.kelompok)}" style="width:110px">` : esc(m.kelompok)}</td>${['jp7', 'jp8', 'jp9'].map(f => `<td class="c">${w ? `<input data-m="${esc(m.id)}" data-f="${f}" value="${esc(m[f])}" inputmode="numeric" style="width:60px;text-align:center">` : esc(m[f] || '–')}</td>`).join('')}${w ? `<td><button class="btn sm dan" data-mdel="${esc(m.id)}">Hapus</button></td>` : ''}</tr>`).join('') || '<tr><td colspan="7" class="mut">Belum ada mapel.</td></tr>'}</tbody></table></div>
   <p class="small mut">Kode Informatika ditulis <b>TIK</b>. JP per minggu dipakai sebagai JP bawaan saat membagi tugas dan untuk menghitung kebutuhan guru di Analisis Beban Kerja. Nilai bawaan mengikuti struktur Kurikulum Merdeka SMP; sesuaikan dengan struktur kurikulum sekolah. Mapel agama selain PAI bisa dikosongkan bila diajar lintas rombel.</p></div>`;
  if (!w) return;
  $('#mAdd').onsubmit = e => { e.preventDefault(); const k = $('#mK').value.trim().toUpperCase(), n = $('#mN').value.trim(); if (!n) return; if (list.some(m => m.kode && m.kode === k)) { toast('Kode ' + k + ' sudah dipakai'); return; } upsertLocal('mapel', [{ id: uid('m'), kode: k, nama: n, kelompok: $('#mG').value.trim() || 'Umum', hapus: '' }], { undoLabel: 'tambah mapel ' + n }); render(); toast('Mapel ditambahkan', true); };
  $('#mStd') && ($('#mStd').onclick = () => { upsertLocal('mapel', MAPEL_STD.map(([k, n, g, jp]) => ({ id: uid('m'), kode: k, nama: n, kelompok: g, jp7: String(jp), jp8: String(jp), jp9: String(jp), hapus: '' })), { undoLabel: 'isi mapel standar' }); render(); toast(MAPEL_STD.length + ' mapel standar ditambahkan', true); });
  el.querySelectorAll('[data-m]').forEach(i => i.onchange = () => { const m = list.find(x => x.id === i.dataset.m); const f = i.dataset.f, v = i.value.trim(); if (/^jp/.test(f) && v && !/^\d{1,2}$/.test(v)) { toast('JP harus angka'); i.value = m[f] || ''; return; } upsertLocal('mapel', [Object.assign({}, m, { [f]: f === 'kode' ? v.toUpperCase() : v })], { undoLabel: 'ubah mapel ' + m.nama }); toast('Tersimpan', true); });
  el.querySelectorAll('[data-mdel]').forEach(b => b.onclick = () => { const m = list.find(x => x.id === b.dataset.mdel); upsertLocal('mapel', [Object.assign({}, m, { hapus: '1' })], { undoLabel: 'hapus mapel ' + m.nama }); render(); toast('Mapel dihapus', true); });
};
