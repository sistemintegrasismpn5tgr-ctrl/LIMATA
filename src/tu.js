/* ===== TATA USAHA: penomoran surat keluar, disposisi, mutasi siswa, surat keterangan ===== */
const ROM_BLN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const NOMOR_DEF = { format: '{kode}/{urut}/SMPN5/{tahun}', kode: ['400.3 – Pendidikan (contoh, sesuaikan)', '800 – Kepegawaian (contoh)', '005 – Undangan (contoh)'] };
function NOMOR() { let o = {}; try { o = JSON.parse(cfg('nomorSurat') || '{}'); } catch (e) { } return { format: o.format || NOMOR_DEF.format, kode: o.kode && o.kode.length ? o.kode : NOMOR_DEF.kode }; }
const kodeSaja = k => String(k).split('–')[0].trim();
function nomorBerikut(kode, tgl) { const th = String(tgl || todayISO()).slice(0, 4), keluar = live('suratTU').filter(x => x.arah === 'Keluar' && String(x.tanggal).startsWith(th));
  const urut = keluar.reduce((m, x) => { const a = String(x.nomor).match(/\/(\d{1,4})\//); return a ? Math.max(m, +a[1]) : m; }, 0) + 1, d = new Date((tgl || todayISO()) + 'T00:00:00');
  return NOMOR().format.replace('{kode}', kodeSaja(kode)).replace('{urut}', String(urut).padStart(3, '0')).replace('{tahun}', th).replace('{bulan}', ROM_BLN[d.getMonth()]); }
/* kode diisi → nomor diambil terpusat di server (anti nomor ganda); tanpa kode → nomor manual dicatat apa adanya */
async function catatSuratKeluar(nomor, tgl, pihak, perihal, kode, kategori) {
  if (kode && typeof ambilNomor === 'function') return await ambilNomor({ kode, tanggal: tgl, pihak, perihal, kategori: kategori || 'umum', modul: 'layanan-tu' });
  const row = { id: 'sur' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), arah: 'Keluar', tanggal: tgl, nomor, pihak, perihal, status: 'Selesai' };
  if (S.as) { toast('Mode pratinjau: tidak disimpan'); return null; }
  const r = await api('simpanSuratTU', { surat: row }); if (!r.ok) throw Error(r.error); S.d.suratTU = S.d.suratTU || []; S.d.suratTU.push(row); return nomor; }
const tuBoleh = () => isAdmin() || has('TU', 'Kepala Sekolah');

VIEWS.tu = el => {
  if (perluGS(el, 'mutasi')) return;
  const TAB = tuBoleh() || can('siswa') ? [['nomor', 'Nomor surat keluar'], ['disposisi', 'Disposisi surat masuk'], ['mutasi', 'Mutasi siswa'], ['suket', 'Surat keterangan siswa'], ['alumni', 'Alumni']] : [['disposisi', 'Disposisi untuk saya']];
  let tab = LS.get('tuTab', TAB[0][0]); if (!TAB.some(t => t[0] === tab)) tab = 'nomor';
  el.innerHTML = `<div class="sheet"><span class="pill">Layanan Tata Usaha</span><div class="chips" id="tuT" style="margin:10px 0 12px">${TAB.map(([k, t]) => `<button class="chip ${tab === k ? 'on' : ''}" data-k="${k}">${t}</button>`).join('')}</div><div id="tuB"></div></div>`;
  $('#tuT').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { LS.set('tuTab', b.dataset.k); render(); } };
  ({ nomor: tuNomor, disposisi: tuDisposisi, mutasi: tuMutasi, suket: tuSuket, alumni: tuAlumni })[tab]($('#tuB'));
};
function tuNomor(el) {
  if (!Array.isArray(S.d.suratTU)) { el.innerHTML = '<p class="mut">Register surat hanya untuk TU, Kepala Sekolah, dan Admin.</p>'; return; }
  const N = NOMOR(), w = tuBoleh() && !S.as, th = todayISO().slice(0, 4), L = live('suratTU').filter(x => x.arah === 'Keluar' && String(x.tanggal).startsWith(th)).sort((a, b) => String(b.tanggal).localeCompare(a.tanggal));
  el.innerHTML = `<p class="small mut">Nomor diambil berurutan per tahun dari Register Surat (arah Keluar) dan langsung tercatat di register, jadi tidak ada nomor ganda.</p>
   ${w ? `<div class="row" style="gap:8px;flex-wrap:wrap;margin:8px 0"><label class="f">Kode klasifikasi<select id="nkK">${optHtml(N.kode, LS.get('nkK', N.kode[0]))}</select></label><label class="f">Tanggal<input type="date" id="nkD" value="${todayISO()}"></label><label class="f">Tujuan<input id="nkP" style="min-width:200px"></label><label class="f">Perihal<input id="nkH" style="min-width:240px"></label>
    <div style="align-self:end" class="small">Nomor berikutnya: <b id="nkN">${esc(nomorBerikut(LS.get('nkK', N.kode[0])))}</b></div><button class="btn pri" id="nkGo" style="align-self:end">Ambil & catat nomor</button></div>
    <details style="margin:6px 0 12px"><summary class="small">Atur format & kode klasifikasi</summary><div class="grid2" style="gap:10px;margin-top:8px"><label class="f">Format (pakai {kode} {urut} {bulan} {tahun})<input id="nkF" value="${esc(N.format)}"></label><label class="f">Kode klasifikasi (satu per baris)<textarea id="nkL" rows="5">${esc(N.kode.join('\n'))}</textarea></label></div><button class="btn sm" id="nkS">Simpan pengaturan</button></details>` : ''}
   <div class="scroll" style="max-height:52vh"><table><thead><tr><th>Tanggal</th><th>Nomor</th><th>Tujuan</th><th>Perihal</th></tr></thead><tbody>${L.map(x => `<tr><td class="small">${tgl2(x.tanggal)}</td><td><b>${esc(x.nomor)}</b></td><td>${esc(x.pihak)}</td><td class="small">${esc(x.perihal)}</td></tr>`).join('') || '<tr><td colspan="4" class="mut">Belum ada surat keluar tahun ini.</td></tr>'}</tbody></table></div>`;
  if (!w) return;
  const upd = () => { $('#nkN').textContent = nomorBerikut($('#nkK').value, $('#nkD').value); };
  $('#nkK').onchange = () => { LS.set('nkK', $('#nkK').value); upd(); }; $('#nkD').onchange = upd;
  $('#nkGo').onclick = async () => { const p = $('#nkP').value.trim(), h = $('#nkH').value.trim(); if (!p || !h) { toast('Isi tujuan dan perihal'); return; } let n = nomorBerikut($('#nkK').value, $('#nkD').value);
    try { n = await catatSuratKeluar(n, $('#nkD').value || todayISO(), p, h, $('#nkK').value) || n; render(); dialog(`<h2>Nomor surat</h2><p style="font-size:1.4rem"><b>${esc(n)}</b></p><p class="small mut">Sudah tercatat di Register Surat.</p><div class="btns" style="justify-content:flex-end"><button class="btn" id="nkC">Salin</button><button class="btn pri" id="nkOk">Tutup</button></div>`, close => { $('#nkOk').onclick = close; $('#nkC').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(n); toast('Disalin', true); }; }); } catch (e) { toast('Gagal: ' + e.message); } };
  $('#nkS').onclick = () => { upsertLocal('config', [{ id: 'nomorSurat', value: JSON.stringify({ format: $('#nkF').value.trim() || NOMOR_DEF.format, kode: $('#nkL').value.split('\n').map(x => x.trim()).filter(Boolean) }) }], { undoLabel: 'ubah format nomor surat' }); render(); toast('Tersimpan', true); };
}
/* ---------- disposisi ---------- */
function tuDisposisi(el) {
  const masuk = (S.d.suratTU ? live('suratTU') : []).filter(x => x.arah === 'Masuk').sort((a, b) => String(b.tanggal).localeCompare(a.tanggal)), D = live('disposisi'), kepsek = has('Kepala Sekolah') || isAdmin();
  const saya = D.filter(d => String(d.kepada).split(',').includes(S.id)).sort((a, b) => String(b.tanggal).localeCompare(a.tanggal));
  el.innerHTML = `${saya.length ? `<h3>Disposisi untuk saya</h3><div class="scroll"><table><thead><tr><th>Tanggal</th><th>Surat</th><th>Instruksi</th><th>Batas</th><th>Status</th><th>Catatan tindak lanjut</th></tr></thead><tbody>${saya.map(d => `<tr><td class="small">${tgl2(d.tanggal)}</td><td class="small">${esc(d.ringkas || '')}</td><td>${esc(d.instruksi)}</td><td class="small">${tgl2(d.batas)}</td><td><select data-ds="${d.id}" style="min-height:30px">${optHtml(['Baru', 'Dikerjakan', 'Selesai'], d.status || 'Baru')}</select></td><td><input data-dc="${d.id}" value="${esc(d.catatan || '')}" style="width:200px;min-height:30px"></td></tr>`).join('')}</tbody></table></div>` : ''}
   ${S.d.suratTU ? `<h3 style="margin-top:12px">Surat masuk</h3><p class="small mut">${kepsek ? 'Klik Disposisi untuk menugaskan pegawai; mereka melihatnya di Beranda.' : 'Disposisi diberikan oleh Kepala Sekolah.'}</p><div class="scroll" style="max-height:52vh"><table><thead><tr><th>Tanggal</th><th>Nomor</th><th>Dari</th><th>Perihal</th><th>Disposisi</th><th></th></tr></thead><tbody>
   ${masuk.map(x => { const ds = D.filter(d => d.suratId === x.id); return `<tr><td class="small">${tgl2(x.tanggal)}</td><td class="small">${esc(x.nomor)}</td><td>${esc(x.pihak)}</td><td class="small">${esc(x.perihal)}</td><td class="small">${ds.map(d => `${esc(String(d.kepada).split(',').map(userName).join(', '))}: ${esc(d.instruksi)} <span class="tag ${d.status === 'Selesai' ? 'ok' : 'wait'}">${esc(d.status || 'Baru')}</span>`).join('<br>') || '<span class="mut">belum</span>'}</td><td>${kepsek ? `<button class="btn sm" data-dp="${x.id}">Disposisi</button>` : ''}${ds.length ? ` <button class="btn sm" data-lk="${x.id}">Lembar</button>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="6" class="mut">Belum ada surat masuk di Register Surat.</td></tr>'}</tbody></table></div>` : (saya.length ? '' : '<p class="mut">Belum ada disposisi untuk Anda.</p>')}`;
  el.querySelectorAll('[data-ds]').forEach(s => s.onchange = () => { upsertLocal('disposisi', [Object.assign({}, D.find(d => d.id === s.dataset.ds), { status: s.value })], { undoLabel: 'ubah status disposisi' }); toast('Tersimpan', true); });
  el.querySelectorAll('[data-dc]').forEach(i => i.onchange = () => { upsertLocal('disposisi', [Object.assign({}, D.find(d => d.id === i.dataset.dc), { catatan: i.value.trim() })], { undoLabel: 'ubah catatan disposisi' }); toast('Tersimpan', true); });
  el.querySelectorAll('[data-lk]').forEach(b => b.onclick = () => { const x = masuk.find(y => y.id === b.dataset.lk); pratinjau('Lembar disposisi', [gDisposisi(x, D.filter(d => d.suratId === x.id))]); });
  el.querySelectorAll('[data-dp]').forEach(b => b.onclick = () => { const x = masuk.find(y => y.id === b.dataset.dp);
    dialog(`<h2 data-wide>Disposisi: ${esc(x.perihal)}</h2><p class="small mut">${esc(x.nomor)} · dari ${esc(x.pihak)}</p>
     <label class="f">Diteruskan kepada (centang)</label><div class="pick" style="max-height:30vh;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr))">${pegawaiAll().map(g => `<label><input type="checkbox" data-kp="${g.id}"> <span>${esc(g.nama)}</span></label>`).join('')}</div>
     <div class="grid2" style="gap:10px;margin-top:8px"><label class="f">Instruksi<select id="diI">${optHtml(['Untuk diketahui', 'Untuk ditindaklanjuti', 'Untuk dihadiri / diwakili', 'Siapkan bahan / jawaban', 'Koordinasikan', 'Arsipkan'], 'Untuk ditindaklanjuti')}</select></label><label class="f">Batas waktu<input type="date" id="diB"></label></div>
     <label class="f">Catatan Kepala Sekolah<input id="diC"></label><div class="btns" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="diX">Batal</button><button class="btn pri" id="diOk">Kirim disposisi</button></div>`, close => {
      $('#diX').onclick = close; $('#diOk').onclick = () => { const kp = [...document.querySelectorAll('[data-kp]:checked')].map(c => c.dataset.kp); if (!kp.length) { toast('Pilih penerima'); return; } close();
        upsertLocal('disposisi', [{ id: uid('dp'), suratId: x.id, ringkas: `${x.nomor} · ${x.perihal}`.slice(0, 200), tanggal: todayISO(), kepada: kp.join(','), instruksi: $('#diI').value + ($('#diC').value.trim() ? ' – ' + $('#diC').value.trim() : ''), batas: $('#diB').value, status: 'Baru', oleh: S.nama, catatan: '', hapus: '' }], { undoLabel: 'disposisi surat' }); render(); toast('Disposisi dikirim', true); }; }); });
}
function gDisposisi(x, D) { return halaman(`${kopImg()}<p class="jd">LEMBAR DISPOSISI</p><div style="height:6px"></div>
  <table class="t" style="font-size:11pt"><tr><td style="width:45mm">Nomor surat</td><td>${esc(x.nomor)}</td></tr><tr><td>Tanggal surat</td><td>${esc(tglID(x.tanggal))}</td></tr><tr><td>Dari</td><td>${esc(x.pihak)}</td></tr><tr><td>Perihal</td><td>${esc(x.perihal)}</td></tr></table>
  <table class="t" style="font-size:11pt;margin-top:8px"><thead><tr><th>DITERUSKAN KEPADA</th><th>INSTRUKSI</th><th>BATAS</th><th>TINDAK LANJUT</th></tr></thead><tbody>${D.map(d => `<tr><td>${esc(String(d.kepada).split(',').map(userName).join(', '))}</td><td>${esc(d.instruksi)}</td><td class="c">${d.batas ? tgl2(d.batas) : '-'}</td><td>${esc(d.status || '')}${d.catatan ? ': ' + esc(d.catatan) : ''}</td></tr>`).join('')}</tbody></table>
  <div class="ttd1"><div>${esc(cfg('kota') || 'Tangerang')}, ${tglHariIni()}<br>Kepala Sekolah,<div class="sp"></div>${esc(cfg('kepsek') || '……………………………………')}<br>NIP. ${esc(cfg('nipKepsek') || '')}</div></div>`); }
/* ---------- mutasi siswa ---------- */
function tuMutasi(el) {
  const w = can('siswa') && !S.as, M = live('mutasi').sort((a, b) => String(b.tanggal).localeCompare(a.tanggal)), kls = kelasAll();
  el.innerHTML = `${w ? `<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px"><label class="f">Jenis<select id="muJ">${optHtml(['Keluar', 'Masuk'], LS.get('muJ', 'Keluar'))}</select></label><span id="muW" style="display:contents"></span>
    <label class="f">Tanggal<input type="date" id="muD" value="${todayISO()}"></label><label class="f" id="muSL">Sekolah tujuan<input id="muS" style="min-width:200px"></label><label class="f">Alasan<input id="muA" placeholder="mis. ikut orang tua pindah tugas" style="min-width:200px"></label><button class="btn pri" id="muGo" style="align-self:end">Simpan</button></div>
    <p class="small mut">Mutasi keluar mengubah status siswa menjadi <b>Mutasi</b> (riwayatnya tetap tersimpan). Mutasi masuk menambahkan siswa baru berstatus Aktif.</p>` : '<p class="small mut">Mutasi dicatat oleh TU/Kesiswaan.</p>'}
   <div class="scroll" style="max-height:52vh"><table><thead><tr><th>Tanggal</th><th>Jenis</th><th>Siswa</th><th>Kelas</th><th>Sekolah asal/tujuan</th><th>Alasan</th><th>No. surat</th><th></th></tr></thead><tbody>
   ${M.map(m => `<tr><td class="small">${tgl2(m.tanggal)}</td><td><span class="tag ${m.jenis === 'Keluar' ? 'no' : 'ok'}">${esc(m.jenis)}</span></td><td><b>${esc(sNama(m.siswaId))}</b></td><td>${esc(m.kelas)}</td><td>${esc(m.sekolah)}</td><td class="small">${esc(m.alasan)}</td><td class="small">${esc(m.nomorSurat)}</td><td>${m.jenis === 'Keluar' ? `<button class="btn sm" data-sp="${m.id}">Surat pindah</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="8" class="mut">Belum ada mutasi.</td></tr>'}</tbody></table></div>`;
  el.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => suratPindah(M.find(m => m.id === b.dataset.sp)));
  if (!w) return;
  const isi = () => { const j = $('#muJ').value; LS.set('muJ', j); $('#muSL').firstChild.textContent = j === 'Keluar' ? 'Sekolah tujuan' : 'Sekolah asal';
    $('#muW').innerHTML = j === 'Keluar' ? `<label class="f">Kelas<select id="muK">${optHtml(kls, kls[0])}</select></label><label class="f">Siswa<select id="muI"></select></label>` : `<label class="f">Nama siswa baru<input id="muN" style="min-width:200px"></label><label class="f">NISN<input id="muNi" style="width:120px"></label><label class="f">L/P<select id="muL">${optHtml(['L', 'P'], 'L')}</select></label><label class="f">Masuk kelas<select id="muK">${optHtml(rombelTP().map(r => r.nama), '')}</select></label>`;
    if (j === 'Keluar') { const s = () => { $('#muI').innerHTML = optHtml((kelasMap()[$('#muK').value] || []).map(z => [z.id, z.nama]), ''); }; s(); $('#muK').onchange = s; } };
  isi(); $('#muJ').onchange = isi;
  $('#muGo').onclick = () => { const j = $('#muJ').value, tg = $('#muD').value || todayISO(), parts = [];
    if (j === 'Keluar') { const s = live('siswa').find(z => z.id === $('#muI').value); if (!s) { toast('Pilih siswa'); return; }
      upsertLocal('siswa', [Object.assign({}, s, { status: 'Mutasi' })], { undoLabel: 'x' }); parts.push(UNDO.pop());
      upsertLocal('mutasi', [{ id: uid('mu'), siswaId: s.id, jenis: 'Keluar', tanggal: tg, kelas: s.kelas, sekolah: $('#muS').value.trim(), alasan: $('#muA').value.trim(), nomorSurat: '', hapus: '' }], { undoLabel: 'x' }); parts.push(UNDO.pop()); }
    else { const nm = $('#muN').value.trim().toUpperCase(); if (!nm) { toast('Isi nama siswa'); return; } const id = uid('s');
      upsertLocal('siswa', [{ id, nis: '', nisn: $('#muNi').value.trim(), nama: nm, jk: $('#muL').value, agama: '', tempatLahir: '', tglLahir: '', ortu: '', hpOrtu: '', alamat: '', kelas: $('#muK').value, status: 'Aktif', batch: 'mutasi', hapus: '' }], { undoLabel: 'x' }); parts.push(UNDO.pop());
      const rb = rombelTP().find(r => r.nama === $('#muK').value); if (rb) { upsertLocal('anggota', [{ id: id + '|' + tpAktif(), siswaId: id, rombelId: rb.id, tp: tpAktif(), hapus: '' }], { undoLabel: 'x' }); parts.push(UNDO.pop()); }
      upsertLocal('mutasi', [{ id: uid('mu'), siswaId: id, jenis: 'Masuk', tanggal: tg, kelas: $('#muK').value, sekolah: $('#muS').value.trim(), alasan: $('#muA').value.trim(), nomorSurat: '', hapus: '' }], { undoLabel: 'x' }); parts.push(UNDO.pop()); }
    pushUndo('mutasi ' + j.toLowerCase(), () => parts.reverse().forEach(u => u.fn())); render(); toast('Mutasi tersimpan', true); };
}
async function ambilNomorDialog(judul, pihak, perihal, lanjut) {
  const N = NOMOR(), bisa = Array.isArray(S.d.suratTU) && tuBoleh();
  dialog(`<h2>${esc(judul)}</h2><div class="grid2" style="gap:10px"><label class="f">Kode klasifikasi<select id="anK" ${bisa ? '' : 'disabled'}>${optHtml(N.kode, LS.get('nkK', N.kode[0]))}</select></label><label class="f">Nomor surat<input id="anN" value="${bisa ? esc(nomorBerikut(LS.get('nkK', N.kode[0]))) : ''}" placeholder="isi manual"></label></div>
   <p class="small mut">${bisa ? 'Nomor otomatis akan dicatat ke Register Surat (keluar). Boleh diganti manual.' : 'Akun ini tidak membuka Register Surat; isi nomor manual.'}</p><div class="btns" style="justify-content:flex-end"><button class="btn" id="anX">Batal</button><button class="btn pri" id="anOk">Buat surat</button></div>`, close => {
    $('#anX').onclick = close; $('#anK').onchange = () => { $('#anN').value = nomorBerikut($('#anK').value); };
    $('#anOk').onclick = async () => { let n = $('#anN').value.trim(); const kode = $('#anK').value, otomatis = n === nomorBerikut(kode); close(); if (bisa && n) { try { n = await catatSuratKeluar(n, todayISO(), pihak, perihal, otomatis ? kode : '', 'siswa') || n; } catch (e) { toast('Nomor tidak tercatat: ' + e.message); } } lanjut(n); }; }); }
function suratPindah(m) { const s = live('siswa').find(z => z.id === m.siswaId) || {};
  ambilNomorDialog('Surat keterangan pindah', m.sekolah || 'Orang tua/wali', 'Surat keterangan pindah ' + s.nama, n => {
    if (n) upsertLocal('mutasi', [Object.assign({}, m, { nomorSurat: n })], { undoLabel: 'nomor surat pindah' });
    pratinjau('Surat keterangan pindah', [gSuket(s, n, 'SURAT KETERANGAN PINDAH', `Siswa tersebut di atas telah <b>pindah sekolah</b> terhitung mulai tanggal ${esc(tglID(m.tanggal))} ke <b>${esc(m.sekolah || '……………………')}</b> dengan alasan ${esc(m.alasan || '……………………')}. Hak dan kewajiban siswa di sekolah kami berakhir sejak tanggal tersebut.`, m.kelas)]); render(); }); }
function gSuket(s, nomor, judul, isi, kelas) { const r = rpRow(s) || {}, row = (a, b) => `<tr><td style="width:55mm">${a}</td><td style="width:4mm">:</td><td>${esc(b || '-')}</td></tr>`;
  return halaman(`${kopImg()}<p class="jd" style="text-decoration:underline">${judul}</p><p style="text-align:center;font-size:12pt">Nomor: ${esc(nomor || '……………………')}</p><div style="height:8px"></div>
   <p style="font-size:12pt">Yang bertanda tangan di bawah ini, Kepala ${esc(cfg('sekolah'))}, menerangkan bahwa:</p>
   <table class="lmp" style="font-size:12pt;margin:6px 0 6px 8mm">${row('Nama', s.nama)}${row('NISN / NIS', [s.nisn, s.nis].filter(Boolean).join(' / '))}${row('Tempat, tanggal lahir', [s.tempatLahir, s.tglLahir ? tglID(s.tglLahir).replace(/^[A-Za-z]+, /, '') : ''].filter(Boolean).join(', '))}${row('Jenis kelamin', s.jk === 'P' ? 'Perempuan' : s.jk === 'L' ? 'Laki-laki' : '')}${row('Kelas', kelas || s.kelas)}${row('Nama orang tua/wali', r.ayah || r.ibu || r.wali || s.ortu)}${row('Alamat', r.alamatSiswa || s.alamat)}</table>
   <p style="font-size:12pt;text-align:justify">${isi}</p><p style="font-size:12pt;text-align:justify">Demikian surat keterangan ini dibuat untuk dipergunakan sebagaimana mestinya.</p>
   <div class="ttd1"><div>${esc(cfg('kota') || 'Tangerang')}, ${tglHariIni()}<br>Kepala Sekolah,<div class="sp"></div>${esc(cfg('kepsek') || '……………………………………')}<br>NIP. ${esc(cfg('nipKepsek') || '')}</div></div>`); }
function tuSuket(el) {
  const kls = kelasAll(); if (!kls.length) { el.innerHTML = '<p class="mut">Belum ada siswa.</p>'; return; }
  el.innerHTML = `<p class="small mut">Surat keterangan aktif sekolah (mis. untuk beasiswa, KIP, BPJS, lomba). Nomor bisa diambil otomatis dan langsung tercatat di Register Surat.</p>
   <div class="row" style="gap:8px;flex-wrap:wrap"><label class="f">Kelas<select id="skK">${optHtml(kls, LS.get('skK2', kls[0]))}</select></label><label class="f">Siswa<select id="skS"></select></label><label class="f">Keperluan<input id="skP" placeholder="mis. persyaratan beasiswa PIP" style="min-width:260px"></label><button class="btn pri" id="skGo" style="align-self:end">Buat surat</button></div>`;
  const s = () => { LS.set('skK2', $('#skK').value); $('#skS').innerHTML = optHtml((kelasMap()[$('#skK').value] || []).map(z => [z.id, z.nama]), ''); }; s(); $('#skK').onchange = s;
  $('#skGo').onclick = () => { const sis = live('siswa').find(z => z.id === $('#skS').value), kp = $('#skP').value.trim(); if (!sis) return;
    ambilNomorDialog('Surat keterangan aktif', 'Orang tua/wali ' + sis.nama, 'Keterangan aktif ' + sis.nama + (kp ? ' – ' + kp : ''), n => pratinjau('Surat keterangan aktif', [gSuket(sis, n, 'SURAT KETERANGAN', `Siswa tersebut di atas benar <b>tercatat sebagai peserta didik aktif</b> di ${esc(cfg('sekolah'))} pada Tahun Pelajaran ${esc(tpAktif())}${kp ? `. Surat keterangan ini dibuat untuk keperluan <b>${esc(kp)}</b>` : ''}.`)])); };
}
function tuAlumni(el) {
  const L = live('siswa').filter(s => s.status === 'Lulus').sort(urutNama), q = LS.get('alQ', ''), F = L.filter(s => !q || normH(s.nama + ' ' + s.nisn).includes(normH(q)));
  el.innerHTML = `<div class="row" style="gap:10px;margin-bottom:8px"><label class="f">Cari<input id="alQ" value="${esc(q)}"></label><button class="btn sm" id="alX" style="align-self:end">Unduh Excel</button><span class="small mut" style="align-self:end">${L.length} alumni (siswa berstatus Lulus). Ubah status di Data Siswa atau lewat kenaikan/kelulusan.</span></div>
   <div class="scroll" style="max-height:56vh"><table><thead><tr><th>Nama</th><th>NISN</th><th>Kelas terakhir</th><th>HP orang tua</th></tr></thead><tbody>${F.slice(0, 500).map(s => `<tr><td>${esc(s.nama)}</td><td>${esc(s.nisn)}</td><td>${esc(s.kelas)}</td><td>${esc(s.hpOrtu)}</td></tr>`).join('') || '<tr><td colspan="4" class="mut">Belum ada.</td></tr>'}</tbody></table></div>`;
  $('#alQ').onchange = e => { LS.set('alQ', e.target.value.trim()); render(); };
  $('#alX').onclick = () => { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Nama', 'NISN', 'NIS', 'L/P', 'Kelas terakhir', 'HP orang tua', 'Alamat'], ...L.map(s => [s.nama, s.nisn, s.nis, s.jk, s.kelas, s.hpOrtu, s.alamat])]), 'Alumni'); saveFile('Data Alumni.xlsx', xlsxBlob(wb)); };
}
