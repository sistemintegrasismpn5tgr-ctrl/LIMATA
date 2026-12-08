/* ===== HUMAS: KAS EMPAT DANA (input, verifikasi, laporan & grafik untuk Kepala Sekolah, backup/impor Excel) ===== */
const KAS_DEF = {
  dana: ['Amal Selasa', 'Pemerataan Sertifikasi', 'Komisi & Kompensasi', 'Dana Sosial'],
  masuk: ['Amal Selasa (per kelas)', 'Pemerataan sertifikasi guru', 'Kompensasi pihak luar', 'Komisi', 'Sumbangan / donatur', 'Lain-lain'],
  keluar: ['LSM', 'Pemerataan OB & security', 'Gaji OB', 'Kegiatan siswa', 'Santunan / duka / sakit', 'Konsumsi & rapat', 'Lain-lain']
};
function KAS() { let o = {}; try { o = JSON.parse(cfg('kasRef') || '{}'); } catch (e) { } return { dana: o.dana && o.dana.length ? o.dana : KAS_DEF.dana, masuk: o.masuk && o.masuk.length ? o.masuk : KAS_DEF.masuk, keluar: o.keluar && o.keluar.length ? o.keluar : KAS_DEF.keluar }; }
const rp = n => 'Rp ' + Math.round(+n || 0).toLocaleString('id-ID');
const nRp = v => { const s = String(v ?? '').replace(/[^\d,-]/g, '').replace(',', '.'); return Math.round(parseFloat(s) || 0); };
const kasLive = () => live('kas');
const kasOk = x => x.status === 'Terverifikasi';
const bisaPeriksa = () => has('Pemeriksa Kas', 'Kepala Sekolah');
const bisaInputKas = () => has('Humas', 'Petugas Kas', 'Pemeriksa Kas', 'Kepala Sekolah');
const ARAH = ['Masuk', 'Keluar', 'Saldo awal'];
function kasStatusAwal() { return 'Draft'; }
function kasBaris(o) { return Object.assign({ id: uid('ks'), tanggal: todayISO(), dana: '', arah: 'Masuk', kategori: '', uraian: '', kelas: '', jumlah: '0', bukti: '', pencatat: S.nama, status: kasStatusAwal(), pemeriksa: kasStatusAwal() === 'Terverifikasi' ? S.nama : '', batch: '', hapus: '' }, o); }
const tanpaAkses = el => { el.innerHTML = '<div class="sheet"><p class="mut">Menu keuangan Humas hanya untuk Humas, Petugas Kas, Pemeriksa Kas, dan Kepala Sekolah.</p></div>'; };

VIEWS.kas = el => {
  if (perluGS(el, 'kas')) return; if (!bisaInputKas()) { tanpaAkses(el); return; }
  const TAB = [['input', 'Catat transaksi'], ['amal', 'Amal Selasa per kelas'], ['daftar', 'Daftar & verifikasi'], ['data', 'Backup & impor Excel'], ['ref', 'Dana & kategori']];
  let tab = LS.get('kasTab', 'input'); if (!TAB.some(t => t[0] === tab)) tab = 'input';
  const draft = kasLive().filter(x => (x.status || 'Draft') === 'Draft').length;
  el.innerHTML = `<div class="sheet"><span class="pill">Kas Humas · empat dana</span>
   <p class="small mut" style="margin-top:8px">Semua transaksi baru masuk sebagai <b>Draft</b> dan baru dihitung di laporan setelah diverifikasi Pemeriksa Kas. Tidak ada potongan otomatis antardana. Laporan &amp; grafik tersedia bagi peran keuangan Humas yang berwenang.${draft ? ` <b style="color:var(--bad)">${draft} transaksi menunggu verifikasi.</b>` : ''}</p>
   <div class="chips" id="kasT" style="margin:10px 0 12px">${TAB.map(([k, t]) => `<button class="chip ${tab === k ? 'on' : ''}" data-k="${k}">${t}</button>`).join('')}</div><div id="kasB"></div></div>`;
  $('#kasT').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { LS.set('kasTab', b.dataset.k); render(); } };
  ({ input: kasInput, amal: kasAmal, daftar: kasDaftar, data: kasData, ref: kasRef })[tab]($('#kasB'));
};
function kasInput(el) {
  const K = KAS(), arah = LS.get('kiA', 'Masuk'), kat = arah === 'Masuk' ? K.masuk : arah === 'Keluar' ? K.keluar : ['Saldo awal'];
  const hariIni = kasLive().filter(x => x.inputPada ? String(x.inputPada).slice(0, 10) === todayISO() : x.tanggal === todayISO()).filter(x => x.pencatat === S.nama);
  el.innerHTML = `<div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px">
    <label class="f">Jenis<select id="kiA">${optHtml(ARAH, arah)}</select></label><label class="f">Dana<select id="kiD">${optHtml(K.dana, LS.get('kiD', K.dana[0]))}</select></label>
    <label class="f">Tanggal<input type="date" id="kiT" value="${todayISO()}"></label><label class="f">${arah === 'Keluar' ? 'Bidang pengeluaran' : arah === 'Masuk' ? 'Sumber pemasukan' : 'Kategori'}<select id="kiK">${optHtml(kat, '')}</select></label>
    <label class="f">Jumlah (Rp)<input id="kiJ" inputmode="numeric" placeholder="mis. 250000"></label><label class="f" style="grid-column:span 2">Uraian<input id="kiU" placeholder="${arah === 'Keluar' ? 'mis. Gaji OB bulan Desember' : 'mis. Kompensasi kantin Desember'}"></label>
    <label class="f">No. bukti / kuitansi<input id="kiB"></label></div>
   <div class="btns" style="margin-top:10px"><button class="btn pri" id="kiGo">Simpan</button><span class="small mut" id="kiR"></span></div>
   <h3 style="margin-top:16px">Dicatat oleh Anda hari ini</h3>${kasTabel(hariIni, false)}`;
  $('#kiA').onchange = e => { LS.set('kiA', e.target.value); render(); }; $('#kiD').onchange = e => LS.set('kiD', e.target.value);
  $('#kiJ').oninput = e => { $('#kiR').textContent = nRp(e.target.value) ? rp(nRp(e.target.value)) : ''; };
  $('#kiGo').onclick = () => { const j = nRp($('#kiJ').value); if (j <= 0) { toast('Isi jumlah positif'); return; }
    upsertLocal('kas', [kasBaris({ tanggal: $('#kiT').value || todayISO(), dana: $('#kiD').value, arah, kategori: $('#kiK').value, uraian: $('#kiU').value.trim(), jumlah: String(j), bukti: $('#kiB').value.trim() })], { undoLabel: `catat ${arah.toLowerCase()} ${rp(j)}` }); render(); toast('Tersimpan', true); };
  kasBind(el);
}
function kasTabel(L, aksi) {
  const v = bisaPeriksa();
  return `<div class="scroll" style="max-height:56vh"><table><thead><tr><th>Tanggal</th><th>Dana</th><th>Jenis</th><th>Kategori</th><th>Uraian</th><th class="c">Jumlah</th><th>Pencatat</th><th>Status</th>${aksi ? '<th></th>' : ''}</tr></thead><tbody>
   ${L.map(x => `<tr${x.status === 'Ditolak' ? ' style="opacity:.55"' : ''}><td class="small">${tgl2(x.tanggal)}</td><td class="small">${esc(x.dana)}</td><td><span class="tag ${x.arah === 'Keluar' ? 'no' : 'ok'}">${esc(x.arah)}</span></td><td class="small">${esc(x.kategori)}${x.kelas ? ' · ' + esc(x.kelas) : ''}</td><td class="small">${esc(x.uraian)}${x.bukti ? `<div class="mut">bukti ${esc(x.bukti)}</div>` : ''}</td><td class="c" style="white-space:nowrap">${rp(x.jumlah)}</td><td class="small">${esc(x.pencatat)}</td>
    <td><span class="tag ${x.status === 'Terverifikasi' ? 'ok' : x.status === 'Ditolak' ? 'no' : 'wait'}">${esc(x.status || 'Draft')}</span>${x.pemeriksa && x.status !== 'Draft' ? `<div class="small mut">${esc(x.pemeriksa)}</div>` : ''}</td>
    ${aksi ? `<td style="white-space:nowrap">${v && x.status !== 'Terverifikasi' && x.pencatat !== S.nama ? `<button class="btn sm" data-kv="${x.id}">Verifikasi</button> ` : ''}${v && (x.status || 'Draft') === 'Draft' && x.pencatat !== S.nama ? `<button class="btn sm" data-kt="${x.id}">Tolak</button> ` : ''}${(x.status || 'Draft') !== 'Terverifikasi' && x.pencatat === S.nama ? `<button class="btn sm" data-kh="${x.id}">Hapus</button>` : ''}</td>` : ''}</tr>`).join('') || `<tr><td colspan="${aksi ? 9 : 8}" class="mut">Tidak ada transaksi.</td></tr>`}</tbody></table></div>`;
}
function kasBind(el) {
  const set = (id, o, l) => { const x = kasLive().find(y => y.id === id); upsertLocal('kas', [Object.assign({}, x, o)], { undoLabel: l }); render(); };
  el.querySelectorAll('[data-kv]').forEach(b => b.onclick = () => set(b.dataset.kv, { status: 'Terverifikasi', pemeriksa: S.nama }, 'verifikasi transaksi'));
  el.querySelectorAll('[data-kt]').forEach(b => b.onclick = () => set(b.dataset.kt, { status: 'Ditolak', pemeriksa: S.nama }, 'tolak transaksi'));
  el.querySelectorAll('[data-kh]').forEach(b => b.onclick = () => set(b.dataset.kh, { hapus: '1' }, 'hapus transaksi'));
}
function kasAmal(el) {
  const K = KAS(), dana = K.dana.find(d => /amal/i.test(d)) || K.dana[0], kat = K.masuk.find(k => /amal/i.test(k)) || K.masuk[0], kls = kelasAll();
  const d0 = new Date(); d0.setDate(d0.getDate() - ((d0.getDay() + 5) % 7)); const selasa = LS.get('amT', '') || `${d0.getFullYear()}-${pad(d0.getMonth() + 1)}-${pad(d0.getDate())}`;
  const ada = {}; kasLive().filter(x => x.dana === dana && x.arah === 'Masuk' && x.kelas && x.tanggal === selasa).forEach(x => ada[x.kelas] = x);
  const bln = selasa.slice(0, 7), perKelas = {}; kasLive().filter(x => x.dana === dana && x.arah === 'Masuk' && x.kelas && String(x.tanggal).startsWith(bln) && x.status !== 'Ditolak').forEach(x => perKelas[x.kelas] = (perKelas[x.kelas] || 0) + nRp(x.jumlah));
  const tot = Object.values(ada).reduce((s, x) => s + nRp(x.jumlah), 0), mx = Math.max(1, ...Object.values(perKelas));
  el.innerHTML = `<div class="row" style="gap:10px;margin-bottom:8px"><label class="f">Tanggal (Selasa)<input type="date" id="amT" value="${selasa}"></label><span class="small" style="align-self:end">Dana <b>${esc(dana)}</b> · total tanggal ini <b>${rp(tot)}</b> dari ${Object.keys(ada).length} kelas</span></div>
   <p class="small mut">Isi nominal tiap kelas lalu klik di luar kotak; tersimpan otomatis. Mengosongkan nominal menghapus catatan kelas itu.</p>
   <div class="grid2" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">${kls.map(k => `<label class="f">${esc(k)} ${ada[k] ? `<span class="tag ${ada[k].status === 'Terverifikasi' ? 'ok' : 'wait'}" style="font-size:.7rem">${esc(ada[k].status || 'Draft')}</span>` : ''}<input data-am="${esc(k)}" inputmode="numeric" value="${ada[k] ? nRp(ada[k].jumlah) : ''}" ${ada[k] && (ada[k].status === 'Terverifikasi' || ada[k].pencatat !== S.nama) ? 'disabled' : ''}></label>`).join('')}</div>
   <h3 style="margin-top:16px">Amal Selasa per kelas · ${esc(new Date(bln + '-01T00:00:00').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }))}</h3>
   <div style="display:grid;grid-template-columns:60px 1fr 110px;gap:3px 10px;align-items:center;font-size:.82rem;max-width:720px">${Object.entries(perKelas).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<b>${esc(k)}</b><div style="height:13px;width:${v / mx * 100}%;background:var(--deep,#1d6b34);border-radius:0 4px 4px 0"></div><div class="c">${rp(v)}</div>`).join('') || '<span class="mut">Belum ada.</span>'}</div>`;
  $('#amT').onchange = e => { LS.set('amT', e.target.value); render(); };
  el.querySelectorAll('[data-am]').forEach(i => i.onchange = () => { const k = i.dataset.am, j = nRp(i.value), aid = 'am|' + selasa + '|' + k, lama = kasLive().find(x => x.id === aid) || kasLive().find(x => x.dana === dana && x.arah === 'Masuk' && x.kelas === k && x.tanggal === selasa);
    if (j < 0) { toast('Jumlah tidak boleh negatif'); render(); return; } if (!j && !lama) return; if (!j) upsertLocal('kas', [Object.assign({}, lama, { hapus: '1' })], { undoLabel: `hapus amal ${k}` });
    else upsertLocal('kas', [lama ? Object.assign({}, lama, { jumlah: String(j), status: 'Draft', pemeriksa: '' }) : kasBaris({ id: aid, tanggal: selasa, dana, arah: 'Masuk', kategori: kat, kelas: k, uraian: 'Amal Selasa kelas ' + k, jumlah: String(j) })], { undoLabel: `amal ${k} ${rp(j)}` });
    render(); toast('Tersimpan', true); });
}
function kasDaftar(el) {
  const K = KAS(), fd = LS.get('kdD', ''), fs = LS.get('kdS', bisaPeriksa() ? 'Draft' : ''), fb = LS.get('kdB', '');
  const L = kasLive().filter(x => (!fd || x.dana === fd) && (!fs || (x.status || 'Draft') === fs) && (!fb || String(x.tanggal).startsWith(fb))).sort((a, b) => String(b.tanggal).localeCompare(a.tanggal));
  const bulan = uniq(kasLive().map(x => String(x.tanggal).slice(0, 7)).filter(Boolean)).sort().reverse();
  el.innerHTML = `<div class="row" style="gap:10px;margin-bottom:8px;flex-wrap:wrap"><label class="f">Dana<select id="kdD"><option value="">Semua</option>${optHtml(K.dana, fd)}</select></label><label class="f">Status<select id="kdS"><option value="">Semua</option>${optHtml(['Draft', 'Terverifikasi', 'Ditolak'], fs)}</select></label>
    <label class="f">Bulan<select id="kdB"><option value="">Semua</option>${optHtml(bulan.map(b => [b, new Date(b + '-01T00:00:00').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })]), fb)}</select></label>
    ${bisaPeriksa() ? '<button class="btn sm" id="kdV" style="align-self:end">Verifikasi semua Draft yang tampil</button>' : ''}<span class="small" style="align-self:end">${L.length} transaksi</span></div>${kasTabel(L, true)}
   ${bisaPeriksa() ? '<p class="small mut">Pemeriksa tidak bisa memverifikasi transaksi yang ia catat sendiri.</p>' : ''}`;
  ['kdD', 'kdS', 'kdB'].forEach(i => $('#' + i).onchange = e => { LS.set(i, e.target.value); render(); });
  kasBind(el);
  $('#kdV') && ($('#kdV').onclick = () => { const d = L.filter(x => (x.status || 'Draft') === 'Draft' && x.pencatat !== S.nama); if (!d.length) { toast('Tidak ada Draft dari pencatat lain'); return; } upsertLocal('kas', d.map(x => Object.assign({}, x, { status: 'Terverifikasi', pemeriksa: S.nama })), { undoLabel: `verifikasi ${d.length} transaksi` }); render(); toast(`${d.length} transaksi diverifikasi`, true); });
}
/* ---------- backup & impor ---------- */
const KAS_COL = [['tanggal', 'Tanggal'], ['dana', 'Dana'], ['arah', 'Jenis'], ['kategori', 'Kategori'], ['uraian', 'Uraian'], ['kelas', 'Kelas'], ['jumlah', 'Jumlah'], ['bukti', 'No. bukti'], ['pencatat', 'Pencatat'], ['status', 'Status'], ['pemeriksa', 'Pemeriksa'], ['id', 'ID (jangan diubah)']];
function kasBackup() { const wb = XLSX.utils.book_new(), K = KAS(); const L = kasLive().sort((a, b) => String(a.tanggal).localeCompare(b.tanggal));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([KAS_COL.map(c => c[1]), ...L.map(x => KAS_COL.map(([k]) => k === 'jumlah' ? nRp(x[k]) : x[k] || ''))]), 'Transaksi');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Dana', 'Kategori masuk', 'Kategori keluar'], ...Array.from({ length: Math.max(K.dana.length, K.masuk.length, K.keluar.length) }, (_, i) => [K.dana[i] || '', K.masuk[i] || '', K.keluar[i] || ''])]), 'Referensi');
  saveFile(`Backup Kas Humas ${todayISO()}.xlsx`, xlsxBlob(wb)); }
function kasTemplate() { const wb = XLSX.utils.book_new(), K = KAS();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Tanggal', 'Dana', 'Jenis', 'Kategori', 'Uraian', 'Kelas', 'Jumlah', 'No. bukti'], ['2025-07-01', K.dana[0], 'Saldo awal', 'Saldo awal', 'Saldo awal TP 2025/2026', '', 1500000, ''], ['2025-07-15', K.dana[0], 'Masuk', K.masuk[0], 'Amal Selasa', '7A', 75000, ''], ['2025-07-31', K.dana[1], 'Keluar', K.keluar[1], 'Pemerataan OB & security Juli', '', 600000, 'KW-01']]), 'Isi di sini');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Petunjuk'], ['Satu baris satu transaksi. Jenis: Masuk, Keluar, atau Saldo awal.'], ['Dana harus sama dengan daftar dana: ' + K.dana.join(', ')], ['Tanggal: 2025-07-15 atau 15/07/2025. Jumlah: angka saja (titik ribuan boleh).'], ['Laporan lama per bulan boleh diringkas: satu baris per kategori per bulan.']]), 'Petunjuk');
  saveFile('Template Impor Kas Humas.xlsx', xlsxBlob(wb)); }
async function kasImpor(f) {
  const K = KAS(), wb = XLSX.read(await f.arrayBuffer(), { type: 'array', cellDates: true }), ok = [], salah = [], ada = new Set(kasLive().map(x => x.id)), batch = 'imp' + Date.now().toString(36);
  wb.SheetNames.forEach(sh => { const a = XLSX.utils.sheet_to_json(wb.Sheets[sh], { header: 1, raw: false, defval: '', dateNF: 'yyyy-mm-dd' }), hi = a.findIndex(r => r.some(c => normH(c) === 'jumlah') && r.some(c => normH(c) === 'dana')); if (hi < 0) return;
    const H = a[hi].map(normH), c = l => H.indexOf(normH(l));
    a.slice(hi + 1).forEach((r, i) => { const g = l => { const j = c(l); return j >= 0 ? String(r[j] ?? '').trim() : ''; }; if (!g('Dana') && !g('Jumlah')) return;
      const tgl = normTgl(g('Tanggal')), arah = (ARAH.find(x => normH(x) === normH(g('Jenis'))) || (/keluar/i.test(g('Jenis')) ? 'Keluar' : /saldo/i.test(g('Jenis')) ? 'Saldo awal' : /masuk/i.test(g('Jenis')) ? 'Masuk' : '')), dana = K.dana.find(d => normH(d) === normH(g('Dana'))), j = nRp(g('Jumlah'));
      const err = [!tgl && 'tanggal', !arah && 'jenis', !dana && 'dana', j <= 0 && 'jumlah'].filter(Boolean); if (err.length) { salah.push(`${sh} baris ${hi + i + 2}: ${err.join(', ')} tidak valid`); return; }
      const id = g('ID (jangan diubah)') || g('ID'), lama = id && ada.has(id); if(lama){salah.push(sh+' baris '+(hi+i+2)+': ID sudah tercatat, tidak ditimpa');return;}
      ok.push(kasBaris({ id: id || uid('ks'), tanggal: tgl, dana, arah, kategori: g('Kategori') || (arah === 'Saldo awal' ? 'Saldo awal' : 'Lain-lain'), uraian: g('Uraian'), kelas: g('Kelas'), jumlah: String(j), bukti: g('No. bukti'), pencatat: S.nama,
        status: 'Draft', pemeriksa: '', batch: lama ? '' : batch, _lama: lama })); }); });
  const tot = a => a.reduce((s, x) => s + nRp(x.jumlah), 0), M = ok.filter(x => x.arah === 'Masuk'), Kl = ok.filter(x => x.arah === 'Keluar');
  dialog(`<h2 data-wide>Impor transaksi kas</h2><p class="small mut">${esc(f.name)}</p>
   <p><b>${ok.length}</b> baris siap diimpor (ID lama dilewati untuk mencegah penimpaan). Masuk ${rp(tot(M))} · keluar ${rp(tot(Kl))} · saldo awal ${rp(tot(ok.filter(x => x.arah === 'Saldo awal')))}.</p>
   <p class="small">Semua baris diimpor sebagai <b>Draft</b> dan perlu diverifikasi petugas lain. ID yang sudah ada dilewati.</p>
   ${salah.length ? `<p class="note small"><b>${salah.length} baris dilewati:</b><br>${salah.slice(0, 25).map(esc).join('<br>')}${salah.length > 25 ? '<br>…' : ''}</p>` : ''}
   <div class="btns" style="justify-content:flex-end"><button class="btn" id="kiX">Batal</button><button class="btn pri" id="kiOk" ${ok.length ? '' : 'disabled'}>Impor</button></div>`, close => {
    $('#kiX').onclick = close; $('#kiOk').onclick = () => { close(); upsertLocal('kas', ok.map(x => { const o = Object.assign({}, x); delete o._lama; return o; }), { undoLabel: `impor ${ok.length} transaksi kas` }); render(); toast(`${ok.length} transaksi diimpor`, true); }; });
}
function kasData(el) {
  const B = uniq(kasLive().filter(x => x.batch).map(x => x.batch));
  el.innerHTML = `<div class="grid2" style="gap:12px"><div class="card" style="--c:#fff;--cd:var(--line)"><b style="font-size:1.05rem">Backup</b><p class="small mut">Unduh seluruh transaksi (semua dana, semua status) dan daftar dana/kategori ke satu file Excel. Simpan berkala di tempat aman. File backup ini juga bisa diimpor kembali.</p><button class="btn pri" id="kbB">Unduh backup (Excel)</button></div>
    <div class="card" style="--c:#fff;--cd:var(--line)"><b style="font-size:1.05rem">Impor laporan terdahulu</b><p class="small mut">Unduh template, salin isi laporan lama (boleh ringkasan per bulan per kategori), lalu unggah. Selalu ada pratinjau sebelum disimpan.</p><div class="btns"><button class="btn" id="kbT">Unduh template</button><label class="btn pri" style="cursor:pointer">Unggah Excel<input type="file" id="kbI" accept=".xlsx,.xls" hidden></label></div></div></div>
   ${B.length ? `<h3 style="margin-top:14px">Riwayat impor</h3><div class="scroll"><table><thead><tr><th>Impor</th><th class="c">Baris</th><th class="c">Total</th><th></th></tr></thead><tbody>${B.map(b => { const a = kasLive().filter(x => x.batch === b); return `<tr><td class="small">${esc(b)} · ${esc(a[0].pencatat)}</td><td class="c">${a.length}</td><td class="c">${rp(a.reduce((s, x) => s + nRp(x.jumlah), 0))}</td><td><button class="btn sm" data-bb="${esc(b)}">Batalkan impor ini</button></td></tr>`; }).join('')}</tbody></table></div>` : ''}`;
  $('#kbB').onclick = kasBackup; $('#kbT').onclick = kasTemplate;
  $('#kbI').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { await kasImpor(f); } catch (er) { toast('Gagal membaca file: ' + er.message); } };
  el.querySelectorAll('[data-bb]').forEach(b => b.onclick = () => { const a = kasLive().filter(x => x.batch === b.dataset.bb && x.status !== 'Terverifikasi' && x.pencatat === S.nama); if(!a.length){toast('Tidak ada Draft milik Anda yang dapat dibatalkan');return;} upsertLocal('kas', a.map(x => Object.assign({}, x, { hapus: '1' })), { undoLabel: `batalkan impor (${a.length} baris)` }); render(); });
}
function kasRef(el) {
  const K = KAS(), w = has('Kepala Sekolah', 'Humas', 'Pemeriksa Kas');
  el.innerHTML = `<p class="small mut">Satu nama per baris. Mengganti nama tidak mengubah transaksi lama (transaksi lama tetap memakai nama lamanya).</p>
   <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px">${[['dana', 'Dana'], ['masuk', 'Sumber pemasukan'], ['keluar', 'Bidang pengeluaran']].map(([k, l]) => `<label class="f">${l}<textarea data-kr="${k}" rows="9" ${w ? '' : 'disabled'}>${esc(K[k].join('\n'))}</textarea></label>`).join('')}</div>
   ${w ? '<div class="btns" style="margin-top:8px"><button class="btn pri" id="krS">Simpan</button></div>' : ''}`;
  $('#krS') && ($('#krS').onclick = () => { const o = {}; el.querySelectorAll('[data-kr]').forEach(t => o[t.dataset.kr] = uniq(t.value.split('\n').map(x => x.trim()).filter(Boolean))); upsertLocal('config', [{ id: 'kasRef', value: JSON.stringify(o) }], { undoLabel: 'ubah dana & kategori kas' }); render(); toast('Tersimpan', true); });
}

/* ---------- laporan & grafik (Kepala Sekolah) ---------- */
function kasPeriode() { const p = LS.get('klP', 'tp'), n = new Date(), y = n.getFullYear(), m = n.getMonth();
  const tp = tpAktif().match(/(\d{4})/), t0 = tp ? +tp[1] : y;
  if (p === 'bln') return [`${y}-${pad(m + 1)}-01`, todayISO(), 'Bulan ' + n.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })];
  if (p === 'thn') return [`${y}-01-01`, `${y}-12-31`, 'Tahun ' + y];
  if (p === 'cus') { const a = LS.get('klA', `${y}-01-01`), b = LS.get('klB', todayISO()); return [a, b, `${tgl2(a)} – ${tgl2(b)}`]; }
  return [`${t0}-07-01`, `${t0 + 1}-06-30`, 'Tahun Pelajaran ' + tpAktif()]; }
function kasHitung(a, b) { const K = KAS(), L = kasLive().filter(kasOk), danaAll = uniq([...K.dana, ...L.map(x => x.dana)]);
  return danaAll.map(d => { const X = L.filter(x => x.dana === d), sebelum = X.filter(x => x.tanggal < a), dalam = X.filter(x => x.tanggal >= a && x.tanggal <= b), sum = (arr, f) => arr.filter(f).reduce((s, x) => s + nRp(x.jumlah), 0);
    const awal = sum(sebelum, x => x.arah !== 'Keluar') - sum(sebelum, x => x.arah === 'Keluar') + sum(dalam, x => x.arah === 'Saldo awal');
    const masuk = Object.create(null), keluar = Object.create(null); dalam.forEach(x => { if (x.arah === 'Masuk') masuk[x.kategori || 'Lain-lain'] = (masuk[x.kategori || 'Lain-lain'] || 0) + nRp(x.jumlah); if (x.arah === 'Keluar') keluar[x.kategori || 'Lain-lain'] = (keluar[x.kategori || 'Lain-lain'] || 0) + nRp(x.jumlah); });
    const tm = Object.values(masuk).reduce((s, v) => s + v, 0), tk = Object.values(keluar).reduce((s, v) => s + v, 0);
    return { d, awal, masuk, keluar, tm, tk, akhir: awal + tm - tk, rows: dalam }; }).filter(r => r.awal || r.tm || r.tk || K.dana.includes(r.d)); }
function barH(rows, max, warna) { return `<div style="display:grid;grid-template-columns:minmax(120px,220px) 1fr 120px;gap:4px 10px;align-items:center;font-size:.82rem">${rows.map(([l, v]) => `<div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${esc(l)}">${esc(l)}</div><div style="height:14px;width:${max ? Math.max(1, v / max * 100) : 0}%;background:${warna};border-radius:0 4px 4px 0"></div><div class="c">${rp(v)}</div>`).join('') || '<span class="mut">Tidak ada.</span>'}</div>`; }
VIEWS.kaslap = el => {
  if (perluGS(el, 'kas')) return; if (S.as || !bisaInputKas()) { tanpaAkses(el); return; }
  const [a, b, lbl] = kasPeriode(), semua = kasHitung(a, b), K = KAS(), p = LS.get('klP', 'tp'), fd=LS.get('klDana',''), R=semua.filter(r=>!fd||r.d===fd);
  const T = R.reduce((s, r) => ({ awal: s.awal + r.awal, tm: s.tm + r.tm, tk: s.tk + r.tk, akhir: s.akhir + r.akhir }), { awal: 0, tm: 0, tk: 0, akhir: 0 });
  const draft = kasLive().filter(x => (x.status || 'Draft') === 'Draft'&&(!fd||x.dana===fd)&&x.tanggal>=a&&x.tanggal<=b).length;
  /* tren bulanan masuk vs keluar */
  const bl = {}; kasLive().filter(kasOk).filter(x => x.tanggal >= a && x.tanggal <= b && x.arah !== 'Saldo awal' && (!fd||x.dana===fd)).forEach(x => { const k = String(x.tanggal).slice(0, 7); bl[k] = bl[k] || { m: 0, k: 0 }; bl[k][x.arah === 'Keluar' ? 'k' : 'm'] += nRp(x.jumlah); });
  const BL = Object.keys(bl).sort(), mxB = Math.max(1, ...BL.map(k => Math.max(bl[k].m, bl[k].k)));
  const gab = (f) => { const o = Object.create(null); R.forEach(r => Object.entries(r[f]).forEach(([k, v]) => o[k] = (o[k] || 0) + v)); return Object.entries(o).sort((x, y) => y[1] - x[1]); }, GM = gab('masuk'), GK = gab('keluar');
  el.innerHTML = `<div class="sheet"><span class="pill">Laporan kas Humas · ${esc(lbl)}</span>
   <div class="row" style="gap:10px;margin:10px 0;flex-wrap:wrap"><label class="f">Periode<select id="klP">${optHtml([['bln', 'Bulan ini'], ['tp', 'Tahun pelajaran ini'], ['thn', 'Tahun kalender ini'], ['cus', 'Pilih tanggal']], p)}</select></label>
    ${p === 'cus' ? `<label class="f">Dari<input type="date" id="klA" value="${a}"></label><label class="f">Sampai<input type="date" id="klB" value="${b}"></label>` : ''}
    <label class="f">Dana<select id="klDana"><option value="">Semua dana</option>${optHtml(semua.map(r=>r.d),fd)}</select></label><button class="btn sm" id="klBuku">Buku kas</button><button class="btn pri sm" id="klC" style="align-self:end">Cetak laporan (F4)</button><button class="btn sm" id="klX" style="align-self:end">Unduh Excel</button><button class="btn sm" id="klK" style="align-self:end">Backup semua data</button></div>
   ${draft ? `<p class="note small">${draft} transaksi masih Draft dan belum dihitung. Verifikasi di menu Kas Humas → Daftar &amp; verifikasi.</p>` : ''}
   <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:12px"><div class="stat"><b>${rp(T.awal)}</b><span>saldo awal</span></div><div class="stat"><b style="color:var(--ok,#1d6b34)">${rp(T.tm)}</b><span>pemasukan</span></div><div class="stat"><b style="color:var(--bad)">${rp(T.tk)}</b><span>pengeluaran</span></div><div class="stat"><b>${rp(T.akhir)}</b><span>saldo akhir</span></div></div>
   <div class="scroll"><table><thead><tr><th>Dana</th><th class="c">Saldo awal</th><th class="c">Masuk</th><th class="c">Keluar</th><th class="c">Saldo akhir</th></tr></thead><tbody>${R.map(r => `<tr><td><b>${esc(r.d)}</b></td><td class="c">${rp(r.awal)}</td><td class="c">${rp(r.tm)}</td><td class="c">${rp(r.tk)}</td><td class="c"><b>${rp(r.akhir)}</b></td></tr>`).join('')}<tr><td><b>Jumlah</b></td><td class="c"><b>${rp(T.awal)}</b></td><td class="c"><b>${rp(T.tm)}</b></td><td class="c"><b>${rp(T.tk)}</b></td><td class="c"><b>${rp(T.akhir)}</b></td></tr></tbody></table></div>
   <div class="card" style="--c:#fff;--cd:var(--line);margin-top:12px"><b style="font-size:1.05rem">Pemasukan dan pengeluaran per bulan</b> <span class="small mut"><span style="display:inline-block;width:10px;height:10px;background:#1d6b34;border-radius:2px"></span> masuk · <span style="display:inline-block;width:10px;height:10px;background:#c0392b;border-radius:2px"></span> keluar</span>
    <div style="display:flex;align-items:flex-end;gap:10px;height:200px;margin-top:12px;overflow-x:auto;padding-bottom:4px">${BL.map(k => `<div style="display:flex;flex-direction:column;align-items:center;min-width:46px"><div style="display:flex;align-items:flex-end;gap:3px;height:170px"><div title="Masuk ${rp(bl[k].m)}" style="width:16px;height:${bl[k].m / mxB * 100}%;background:#1d6b34;border-radius:3px 3px 0 0"></div><div title="Keluar ${rp(bl[k].k)}" style="width:16px;height:${bl[k].k / mxB * 100}%;background:#c0392b;border-radius:3px 3px 0 0"></div></div><div class="small mut">${new Date(k + '-01T00:00:00').toLocaleDateString('id-ID', { month: 'short' })} ${k.slice(2, 4)}</div></div>`).join('') || '<span class="mut">Belum ada transaksi terverifikasi.</span>'}</div></div>
   <div id="kasDonat" style="margin-top:12px"></div><div class="grid2" style="gap:12px;margin-top:12px"><div class="card" style="--c:#fff;--cd:var(--line)"><b style="font-size:1.05rem">Pemasukan per sumber</b><div style="margin-top:8px">${barH(GM, GM.length ? GM[0][1] : 0, '#1d6b34')}</div></div><div class="card" style="--c:#fff;--cd:var(--line)"><b style="font-size:1.05rem">Pengeluaran per bidang</b><div style="margin-top:8px">${barH(GK, GK.length ? GK[0][1] : 0, '#c0392b')}</div></div></div>
   <div class="grid2" style="gap:12px;margin-top:12px">${R.map(r => { const mx = Math.max(1, ...Object.values(r.masuk), ...Object.values(r.keluar)); return `<div class="card" style="--c:#fff;--cd:var(--line)"><b style="font-size:1.05rem">${esc(r.d)}</b> <span class="small mut">saldo ${rp(r.akhir)}</span><div class="small" style="margin:6px 0 2px">Masuk</div>${barH(Object.entries(r.masuk).sort((x, y) => y[1] - x[1]), mx, '#1d6b34')}<div class="small" style="margin:8px 0 2px">Keluar</div>${barH(Object.entries(r.keluar).sort((x, y) => y[1] - x[1]), mx, '#c0392b')}</div>`; }).join('')}</div></div>`;
  kasDonatRender($('#kasDonat'),R);
  $('#klDana').onchange=e=>{LS.set('klDana',e.target.value);render();};
  $('#klBuku').onclick=()=>kasBukuDialog(a,b,R);
  $('#klP').onchange = e => { LS.set('klP', e.target.value); render(); };
  $('#klA') && ($('#klA').onchange = e => { LS.set('klA', e.target.value); render(); }); $('#klB') && ($('#klB').onchange = e => { LS.set('klB', e.target.value); render(); });
  if(!a||!b||a>b){$('#klC').disabled=true;$('#klX').disabled=true;$('#klBuku').disabled=true;el.insertAdjacentHTML('beforeend','<p class="note">Rentang tanggal tidak valid.</p>');}
  $('#klC').onclick = () => pratinjau('Laporan kas Humas', [gKasLap(a, b, lbl, R, T)], { xlsx: () => kasLapExcel(a, b, lbl, R) });
  $('#klX').onclick = () => kasLapExcel(a, b, lbl, R); $('#klK').onclick = kasBackup;
};
function kasLapExcel(a, b, lbl, R) { const wb = XLSX.utils.book_new(), rows = [['LAPORAN KAS HUMAS · ' + lbl], [], ['Dana', 'Uraian', 'Jumlah']];
  R.forEach(r => { rows.push([r.d, 'Saldo awal', r.awal]); Object.entries(r.masuk).forEach(([k, v]) => rows.push([r.d, 'Masuk – ' + k, v])); rows.push([r.d, 'Jumlah masuk', r.tm]); Object.entries(r.keluar).forEach(([k, v]) => rows.push([r.d, 'Keluar – ' + k, v])); rows.push([r.d, 'Jumlah keluar', r.tk]); rows.push([r.d, 'Saldo akhir', r.akhir]); rows.push([]); });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), 'Ringkasan');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Tanggal', 'Dana', 'Jenis', 'Kategori', 'Kelas', 'Uraian', 'Jumlah', 'Bukti'], ...R.flatMap(r => r.rows).sort((x, y) => String(x.tanggal).localeCompare(y.tanggal)).map(x => [x.tanggal, x.dana, x.arah, x.kategori, x.kelas, x.uraian, nRp(x.jumlah), x.bukti])]), 'Rincian');
  saveFile(`Laporan Kas Humas ${a} sd ${b}.xlsx`, xlsxBlob(wb)); }
function gKasLap(a, b, lbl, R, T) {
  const peran = r => (S.d.users || []).find(u => u.aktif !== '0' && String(u.peran || '').split(',').map(x => x.trim()).includes(r)) || {};
  const blok = r => `<tr><td colspan="2" style="background:#eee"><b>${esc(r.d.toUpperCase())}</b></td></tr><tr><td>Saldo awal</td><td style="text-align:right">${rp(r.awal)}</td></tr>
    ${Object.entries(r.masuk).map(([k, v]) => `<tr><td style="padding-left:6mm">Masuk – ${esc(k)}</td><td style="text-align:right">${rp(v)}</td></tr>`).join('')}<tr><td><b>Jumlah pemasukan</b></td><td class="c"><b>${rp(r.tm)}</b></td></tr>
    ${Object.entries(r.keluar).map(([k, v]) => `<tr><td style="padding-left:6mm">Keluar – ${esc(k)}</td><td style="text-align:right">${rp(v)}</td></tr>`).join('')}<tr><td><b>Jumlah pengeluaran</b></td><td class="c"><b>${rp(r.tk)}</b></td></tr><tr><td><b>Saldo akhir</b></td><td class="c"><b>${rp(r.akhir)}</b></td></tr>`;
  const pk = peran('Petugas Kas'), pm = peran('Pemeriksa Kas');
  return halaman(`${kopImg()}<p class="jd">LAPORAN KEUANGAN HUMAS</p><p class="jd">${esc(lbl.toUpperCase())}</p><p style="text-align:center;font-size:10pt">(${tgl2(a)} – ${tgl2(b)}; hanya transaksi terverifikasi)</p><div style="height:6px"></div>
   <table class="t" style="font-size:10.5pt"><colgroup><col><col style="width:45mm"></colgroup><thead><tr><th>URAIAN</th><th>JUMLAH</th></tr></thead><tbody>${R.map(blok).join('')}<tr><td style="background:#eee"><b>SALDO AKHIR DANA DALAM LAPORAN</b></td><td style="text-align:right;background:#eee"><b>${rp(T.akhir)}</b></td></tr></tbody></table>`
   + ttdDua('Petugas Kas,', pk.nama, pk.nip, `${esc(cfg('kota') || 'Tangerang')}, ${tglHariIni()}<br>Pemeriksa Kas,`, pm.nama, pm.nip)
   + `<div class="ttd1"><div>Mengetahui,<br>Kepala Sekolah,<div class="sp"></div>${esc(cfg('kepsek') || '……………………………………')}<br>NIP. ${esc(cfg('nipKepsek') || '')}</div></div>`);
}

/* Buku kas: saldo pembuka periode dan saldo awal yang dibukukan di dalam periode dipisah. */
function kasBukuRows(r){
 const L=r.rows.slice().sort((a,b)=>String(a.tanggal).localeCompare(String(b.tanggal))||String(a.id).localeCompare(String(b.id)));
 const pembuka=r.awal-L.filter(x=>x.arah==='Saldo awal').reduce((n,x)=>n+nRp(x.jumlah),0);
 let saldo=pembuka;const rows=[['','','Saldo sebelum periode',0,0,0,saldo]];
 L.forEach(x=>{const n=nRp(x.jumlah),awal=x.arah==='Saldo awal'?n:0,masuk=x.arah==='Masuk'?n:0,keluar=x.arah==='Keluar'?n:0;saldo+=awal+masuk-keluar;rows.push([x.tanggal,x.bukti||'',x.uraian||x.kategori||x.arah,awal,masuk,keluar,saldo]);});
 return rows;
}
function kasBukuDialog(a,b,R){
 const H=['Tanggal','Bukti','Uraian','Saldo awal dibukukan','Masuk','Keluar','Saldo'];
 const table=r=>'<h3>'+esc(r.d)+'</h3><div class="scroll"><table><thead><tr>'+H.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+kasBukuRows(r).map(row=>'<tr>'+row.map((x,i)=>'<td>'+esc(i>=3?rp(x):x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 dialog('<h2>Buku Kas Humas</h2><p class="small mut">'+esc(a)+' – '+esc(b)+' · hanya transaksi terverifikasi. Urutan dalam tanggal berdasarkan ID, bukan jam transaksi.</p><button class="btn pri" id="kbX">Unduh Excel</button>'+R.map(table).join('')+'<p class="note small">Saldo setiap dana tidak saling menutup kekurangan. Cocokkan dengan bukti dan saldo nyata sebelum LPJ.</p>',close=>{
 $('#kbX').onclick=()=>{const wb=XLSX.utils.book_new(),out=[['BUKU KAS HUMAS',a,b],[]];R.forEach(r=>out.push([r.d],H,...kasBukuRows(r),[]));XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(out),'Buku kas');saveFile('Buku Kas Humas '+a+' sd '+b+'.xlsx',xlsxBlob(wb));};
 });
}

function kasDonatData(R){
 const rows=R.flatMap(r=>r.rows).filter(x=>x.status==='Terverifikasi'&&['Masuk','Keluar'].includes(x.arah)&&nRp(x.jumlah)>0);
 const group=(list,key)=>{const m=new Map();list.forEach(x=>{const label=key(x);if(!m.has(label))m.set(label,{label,n:0,rows:[]});const z=m.get(label);z.n+=nRp(x.jumlah);z.rows.push(x);});return [...m.values()].sort((a,b)=>b.n-a.n);};
 return [group(rows,x=>x.arah),group(rows.filter(x=>x.arah==='Masuk'),x=>x.kategori||'Lain-lain'),group(rows.filter(x=>x.arah==='Keluar'),x=>x.kategori||'Lain-lain')];
}
function kasDonatRender(el,R){
 const sets=kasDonatData(R),titles=['Arus masuk vs keluar','Sumber pemasukan','Penggunaan dana terbesar'],colors=['#197b62','#d97706','#3579b8','#8b5cf6','#c74a62','#0891b2','#65758b','#a16207'];
 const cards=sets.map((set,j)=>{
  const total=set.reduce((n,x)=>n+x.n,0);let off=0;
  const rings=set.map((x,i)=>{const len=100*x.n/total,offset=off;off+=len;return '<circle role="button" tabindex="0" aria-label="'+esc(x.label+' '+rp(x.n))+'" data-kdon="'+j+'-'+i+'" cx="60" cy="60" r="45" fill="none" stroke="'+(j===0?(x.label==='Masuk'?'#197b62':'#c74a62'):colors[i%colors.length])+'" stroke-width="22" pathLength="100" stroke-dasharray="'+len+' '+(100-len)+'" stroke-dashoffset="'+(-offset)+'" transform="rotate(-90 60 60)" style="cursor:pointer;pointer-events:stroke"><title>'+esc(x.label+' · '+rp(x.n))+'</title></circle>';}).join('');
  return '<div class="card"><b>'+titles[j]+'</b><div style="display:flex;align-items:center;justify-content:center"><svg viewBox="0 0 120 120" style="width:100%;max-width:210px" aria-label="'+titles[j]+'"><circle cx="60" cy="60" r="45" fill="none" stroke="#d1d5db" stroke-width="22"/>'+rings+'<text x="60" y="58" text-anchor="middle" font-size="10" fill="currentColor">Total</text><text x="60" y="72" text-anchor="middle" font-size="7" fill="currentColor">'+esc(rp(total))+'</text></svg></div>'+(set.length?set.map((x,i)=>'<button type="button" class="btn sm" data-kdon="'+j+'-'+i+'" style="display:block;width:100%;text-align:left;margin:3px 0"><span style="color:'+(j===0?(x.label==='Masuk'?'#197b62':'#c74a62'):colors[i%colors.length])+'">●</span> '+esc(x.label)+' · '+esc(rp(x.n))+' ('+(100*x.n/total).toFixed(1)+'%)</button>').join(''):'<p class="small mut">Belum ada transaksi terverifikasi.</p>')+'</div>';
 }).join('');
 el.innerHTML='<h3>Diagram donat interaktif</h3><p class="small mut">Klik bagian diagram atau legenda untuk rincian transaksi sesuai dana dan periode terpilih. Saldo awal tidak dihitung sebagai arus masuk.</p><div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px">'+cards+'</div><div id="kasDonatDetail" aria-live="polite"></div>';
 function show(node){const [j,i]=node.dataset.kdon.split('-').map(Number),z=sets[j][i];$('#kasDonatDetail').innerHTML='<h3 style="margin-top:12px">'+esc(titles[j]+' — '+z.label)+'</h3><p>'+rp(z.n)+' · '+z.rows.length+' transaksi</p>'+kasTabel(z.rows.slice().sort((a,b)=>String(b.tanggal).localeCompare(a.tanggal)),false);}
 el.querySelectorAll('[data-kdon]').forEach(n=>{n.onclick=()=>show(n);if(n.tagName.toLowerCase()==='circle')n.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(n);}};});
}
