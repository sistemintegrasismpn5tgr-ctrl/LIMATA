/* ===== KURIKULUM: TUGAS TAMBAHAN (mengikuti Sistem Wakasek) ===== */
const REF_DEF = {
  kategori: [
    { nama: 'Kepala Sekolah', judul: 'KEPALA SEKOLAH', sub: '', lamp: 'II', satu: true, jam: 24 },
    { nama: 'Wakil Kepala Sekolah', judul: 'WAKIL KEPALA SEKOLAH', sub: '', lamp: 'II', satu: true, jam: 12 },
    { nama: 'Wali Kelas', judul: 'WALIKELAS', sub: '', lamp: 'II', satu: true, jam: 2 },
    { nama: 'Pembina Ekstrakurikuler', judul: 'PEMBINA', sub: 'PADA KEGIATAN EKSTRAKURIKULER', lamp: 'II', satu: true, jam: 2 },
    { nama: 'Duta', judul: 'DUTA', sub: '', lamp: 'II', satu: false, jam: 0 },
    { nama: 'Piket Harian', judul: 'PETUGAS PIKET HARIAN', sub: 'SEBAGAI PENUNJANG KEGIATAN KBM', lamp: 'II', satu: false, jam: 0 },
    { nama: 'Kepala / Pengelola', judul: 'KEPALA / PENGELOLA', sub: 'PENUNJANG KEGIATAN KBM', lamp: 'II', satu: false, jam: 12 },
    { nama: 'Koordinator MGMP', judul: 'KOORDINATOR MGMP', sub: 'TINGKAT SATUAN PENDIDIKAN', lamp: 'II', satu: true, jam: 0 },
    { nama: 'Bendahara', judul: 'BENDAHARA', sub: '', lamp: 'II', satu: false, jam: 0 },
    { nama: 'Staf Wakil Kepala Sekolah', judul: 'STAF WAKIL KEPALA SEKOLAH', sub: '', lamp: 'II', satu: false, jam: 0 },
    { nama: 'POKJA', judul: 'TIM KERJA (POKJA)', sub: '', lamp: 'POKJA', satu: false, jam: 0 },
    { nama: 'Penanggung Jawab Pembiasaan', judul: 'PENANGGUNG JAWAB PEMBIASAAN', sub: '', lamp: 'II', satu: false, jam: 0 },
    { nama: 'Layanan BK', judul: 'LAYANAN BIMBINGAN DAN KONSELING', sub: '', lamp: 'III', satu: false, jam: 24 },
    { nama: 'Kepanitiaan', judul: 'PANITIA', sub: '', lamp: 'IV', satu: false, jam: 0 }],
  jenis: { 'Kepala Sekolah': ['Kepala Sekolah'], 'Wakil Kepala Sekolah': ['Waka Akademik / Kurikulum', 'Waka Kesiswaan', 'Waka Sarana Prasarana', 'Waka Humas & Pengembangan Diri PTK'],
    'Pembina Ekstrakurikuler': ['Pembina OSIS', 'Pembina Pramuka', 'Pembina Paskibra', 'Pembina PMR', 'Pembina Olahraga', 'Pembina Seni'], 'Duta': ['Duta Anti Perundungan', 'Duta Literasi'],
    'Piket Harian': ['Piket Hari Senin', 'Piket Hari Selasa', 'Piket Hari Rabu', 'Piket Hari Kamis', 'Piket Hari Jumat'], 'Kepala / Pengelola': ['Ka. Perpustakaan', 'Ka. Lab. IPA', 'Ka. Lab. Komputer'],
    'Koordinator MGMP': [], 'Bendahara': ['Bendahara Pengeluaran BOSP', 'Bendahara Aset & Barang'], 'Staf Wakil Kepala Sekolah': ['Staf Kurikulum', 'Staf Kesiswaan', 'Staf Sarana', 'Staf Humas'],
    'POKJA': ['Tim Kurikulum', 'Tim IT', 'Tim Penilaian Kinerja'], 'Penanggung Jawab Pembiasaan': ['Penanggung Jawab Pembiasaan'], 'Layanan BK': ['Bimbingan dan Konseling'],
    'Kepanitiaan': ['MPLS', 'Asesmen Sumatif Tengah Semester Ganjil', 'Asesmen Sumatif Akhir Semester Ganjil', 'Kokurikuler 1'] },
  peran: ['Penanggung Jawab', 'Koordinator', 'Ketua', 'Wakil Ketua', 'Sekretaris', 'Bendahara', 'Anggota'],
  aspek: ['Kedisiplinan & Kehadiran', 'Tanggung Jawab Tugas Tambahan', 'Keaktifan dalam Kepanitiaan', 'Kerja Sama Tim', 'Ketepatan Waktu & Administrasi', 'Inisiatif & Kreativitas'],
  bobotAspek: 40, hari: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat']
};
function REF() { let r = {}; try { r = JSON.parse(cfg('refTT') || '{}') || {}; } catch (e) { } let kat = r.kategori || REF_DEF.kategori; if (!kat.find(k => k.nama === 'Kepala Sekolah')) kat = [REF_DEF.kategori[0], ...kat]; return { kategori: kat, jenis: Object.assign({}, REF_DEF.jenis, r.jenis || {}), peran: r.peran || REF_DEF.peran, aspek: r.aspek || REF_DEF.aspek, bobotAspek: r.bobotAspek ?? REF_DEF.bobotAspek, hari: r.hari || REF_DEF.hari }; }
function simpanRef(ubah, label) { const r = JSON.parse(JSON.stringify(REF())); ubah(r); upsertLocal('config', [{ id: 'refTT', value: JSON.stringify(r) }], { undoLabel: label || 'ubah referensi tugas tambahan' }); render(); toast('Tersimpan', true); }
const katDef = n => REF().kategori.find(k => k.nama === n) || { nama: n, judul: String(n).toUpperCase(), lamp: 'II', satu: false, jam: 0 };
const ttAktif = () => live('tt').filter(t => t.tp === tpAktif() && t.sem === semAktif());
const PERAN_ORD = p => { const i = REF().peran.indexOf(p); return i < 0 ? 99 : i; };
const isPanitia = t => t.kategori === 'Kepanitiaan' || t.kategori === 'POKJA';
const ttLabel = t => t.jenis + (t.peran ? ` (${t.peran})` : '');
const pegawaiAll = () => (S.d.users || []).filter(u => u.aktif !== '0').sort(urutNama);
function jenisOpsi(kat) { if (kat === 'Wali Kelas') return rombelTP().map(r => 'Wali Kelas ' + r.nama); return uniq([...(REF().jenis[kat] || []), ...ttAktif().filter(t => t.kategori === kat).map(t => t.jenis)]); }
const ttBaru = o => Object.assign({ id: uid('tt'), tp: tpAktif(), sem: semAktif(), guruId: '', kategori: '', jenis: '', peran: '', jam: '', ket: '', berperan: '', nilai: '', kelasId: '', hapus: '' }, o);
const optHtml = (list, v) => list.map(x => { const [a, b] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(a)}" ${a === v ? 'selected' : ''}>${esc(b)}</option>`; }).join('');

VIEWS.tt = el => {
  const w = can('tt'), T0 = ['input', 'kelola', 'rekap', 'kinerja', 'grafik', 'tu', 'piket', 'ref'], tab = T0.includes(LS.get('ttTab', 'input')) ? LS.get('ttTab', 'input') : 'input';
  const T = [['input', 'Input Tugas'], ['kelola', 'Kepanitiaan, POKJA & Tim'], ['rekap', 'Rekap per Guru'], ['kinerja', 'Penilaian Kinerja'], ['grafik', 'Grafik & Efektivitas'], ['tu', 'Tugas TU'], ['piket', 'Jadwal Piket'], ['ref', 'Referensi']];
  el.innerHTML = `<div class="sheet"><span class="pill">Tugas tambahan · TP ${esc(tpAktif())} · Semester ${esc(semAktif())}</span>${w ? '' : viewOnly('tt')}
   <div class="chips" id="ttT" style="margin-bottom:14px">${T.map(([k, t]) => `<button class="chip ${tab === k ? 'on' : ''}" data-t="${k}">${t}</button>`).join('')}</div><div id="ttB"></div></div>`;
  $('#ttT').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { LS.set('ttTab', b.dataset.t); render(); } };
  if (!pegawaiAll().length && tab !== 'ref') { $('#ttB').innerHTML = '<p class="mut">Tambahkan data pegawai dulu di menu Pegawai & Akun.</p>'; return; }
  ({ input: ttInput, kelola: ttKelola, rekap: ttRekap, kinerja: ttKinerja, grafik: ttGrafik, tu: ttTU, piket: ttPiket, ref: ttRef })[tab]($('#ttB'), w);
};
function ttForm(rec, preset) {
  const R = REF(), baru = !rec; rec = rec ? Object.assign({}, rec) : ttBaru(preset || {});
  const guru = pegawaiAll();
  dialog(`<h2>${baru ? 'Tambah tugas tambahan' : 'Ubah tugas tambahan'}</h2><div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">
   <label class="f" style="grid-column:1/-1">Nama<select id="fG">${optGuru(guru, rec.guruId, '— pilih —')}</select></label>
   <label class="f">Kategori<select id="fK">${optHtml([['', '— pilih —'], ...R.kategori.map(k => k.nama)], rec.kategori)}</select></label>
   <label class="f">Jenis tugas / kegiatan<input id="fJ" list="fJL" value="${esc(rec.jenis)}"><datalist id="fJL"></datalist></label>
   <label class="f">Peran<input id="fP" list="fPL" value="${esc(rec.peran)}"><datalist id="fPL">${R.peran.map(p => `<option value="${esc(p)}">`).join('')}</datalist></label>
   <label class="f">Ekuivalen jam (JP)<input id="fH" inputmode="numeric" value="${esc(rec.jam)}" placeholder="bawaan kategori"></label>
   <label class="f" style="grid-column:1/-1">Keterangan<input id="fC" value="${esc(rec.ket)}"></label></div>
   <div class="btns" style="justify-content:flex-end;margin-top:12px"><button class="btn" id="fNo">Batal</button><button class="btn pri" id="fOk">Simpan</button></div>`, close => {
    const isi = () => { const k = $('#fK').value; $('#fJL').innerHTML = jenisOpsi(k).map(j => `<option value="${esc(j)}">`).join(''); if (baru && $('#fH').value === '' && k) $('#fH').placeholder = 'bawaan ' + (katDef(k).jam || 0) + ' JP'; };
    $('#fK').onchange = isi; isi(); $('#fNo').onclick = close;
    $('#fOk').onclick = () => { const o = Object.assign(rec, { guruId: $('#fG').value, kategori: $('#fK').value, jenis: $('#fJ').value.trim(), peran: $('#fP').value.trim(), jam: $('#fH').value.trim(), ket: $('#fC').value.trim() });
      if (!o.guruId || !o.kategori || !o.jenis) { toast('Isi nama, kategori, dan jenis tugas'); return; } if (o.jam !== '' && !/^\d{1,2}(\.\d)?$/.test(o.jam)) { toast('Jam harus angka'); return; }
      if (o.jam === '' && baru) o.jam = String(katDef(o.kategori).jam || '');
      if (katDef(o.kategori).satu && ttAktif().some(t => t.id !== o.id && t.kategori === o.kategori && t.jenis === o.jenis && t.guruId !== o.guruId) && !confirm(`${o.jenis} sudah dipegang orang lain. Tetap simpan?`)) return;
      close(); upsertLocal('tt', [o], { undoLabel: (baru ? 'tambah ' : 'ubah ') + o.jenis }); render(); toast('Tersimpan', true); };
  });
}
function ttBulk(preset) {
  const R = REF(), guru = pegawaiAll(); preset = preset || {};
  dialog(`<h2>Tambah anggota panitia / tim</h2><div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">
   <label class="f">Kategori<select id="bK">${optHtml(R.kategori.map(k => k.nama), preset.kategori || 'Kepanitiaan')}</select></label>
   <label class="f">Kegiatan / tim<input id="bJ" list="bJL" value="${esc(preset.jenis || '')}"><datalist id="bJL"></datalist></label>
   <label class="f">Peran<select id="bP">${optHtml(R.peran, 'Anggota')}</select></label><label class="f">Jam (opsional)<input id="bH" inputmode="numeric"></label></div>
   <input id="bQ" placeholder="cari nama" style="margin:10px 0 6px;width:100%"><div class="pick" id="bL" style="max-height:40vh">${guru.map(g => `<label data-n="${esc(normH(g.nama))}"><input type="checkbox" value="${esc(g.id)}"> <span>${esc(g.nama)} <small class="mut" hidden>Pilihan manual</small></span></label>`).join('')}</div>
   <div class="btns" style="justify-content:flex-end;margin-top:12px"><button class="btn" id="bNo">Batal</button><button class="btn pri" id="bOk">Tambahkan</button></div>`, close => {
    const lama = agamaNISet();
    const isi = () => {
      const kategori = $('#bK').value;
      const kegiatan = isPanitia({ kategori }) ? 'panitia' : kategori === 'Piket Harian' ? 'piket' : 'rutin';
      $('#bJL').innerHTML = jenisOpsi(kategori).map(j => `<option value="${esc(j)}">`).join('');
      $$('#bL label').forEach(l => {
        const id = l.querySelector('input').value;
        const calon = eligible(aturanKeterlibatan(id), kegiatan, !lama.has(id));
        l.querySelector('small').hidden = calon;
        l.style.order = calon ? '0' : '1';
      });
    };
    $('#bK').onchange = isi; isi();
    $('#bQ').oninput = e => $$('#bL label').forEach(l => l.style.display = l.dataset.n.includes(normH(e.target.value)) ? '' : 'none');
    $('#bNo').onclick = close;
    $('#bOk').onclick = () => { const k = $('#bK').value, j = $('#bJ').value.trim(), p = $('#bP').value, h = $('#bH').value.trim(), gs = $$('#bL input:checked').map(i => i.value); if (!j || !gs.length) { toast('Isi nama kegiatan dan centang anggotanya'); return; }
      const ada = new Set(ttAktif().filter(t => t.kategori === k && t.jenis === j).map(t => t.guruId)), rows = gs.filter(g => !ada.has(g)).map(g => ttBaru({ guruId: g, kategori: k, jenis: j, peran: p, jam: h }));
      close(); if (rows.length) upsertLocal('tt', rows, { undoLabel: `anggota ${j}` }); render(); toast(`${rows.length} orang ditambahkan ke ${j}`, true); };
  });
}
function ttInput(el, w) {
  const R = REF(), f = LS.get('ttF', { kat: '', jenis: '', guru: '', q: '' });
  let rows = ttAktif(); if (f.kat) rows = rows.filter(t => t.kategori === f.kat); if (f.jenis) rows = rows.filter(t => t.jenis === f.jenis); if (f.guru) rows = rows.filter(t => t.guruId === f.guru);
  if (f.q) { const q = normH(f.q); rows = rows.filter(t => normH(userName(t.guruId) + ' ' + t.jenis + ' ' + t.peran + ' ' + t.ket).includes(q)); }
  const kOrd = n => R.kategori.findIndex(k => k.nama === n);
  rows.sort((a, b) => f.jenis ? PERAN_ORD(a.peran) - PERAN_ORD(b.peran) || userName(a.guruId).localeCompare(userName(b.guruId), 'id') : userName(a.guruId).localeCompare(userName(b.guruId), 'id') || kOrd(a.kategori) - kOrd(b.kategori) || a.jenis.localeCompare(b.jenis));
  const setF = (k, v) => { const n = Object.assign({}, f, { [k]: v }); if (k === 'kat') n.jenis = ''; LS.set('ttF', n); render(); };
  el.innerHTML = `<div class="row" style="margin-bottom:10px"><input id="tfQ" placeholder="Cari nama/tugas…" value="${esc(f.q)}" style="width:200px"><select id="tfK">${optHtml([['', 'Semua kategori'], ...R.kategori.map(k => k.nama)], f.kat)}</select>${f.kat ? `<select id="tfJ">${optHtml([['', 'Semua jenis'], ...jenisOpsi(f.kat)], f.jenis)}</select>` : ''}<select id="tfG">${optHtml([['', 'Semua nama'], ...pegawaiAll().map(g => [g.id, g.nama])], f.guru)}</select><span class="small mut">${rows.length} tugas</span>
   <span style="flex:1"></span><button class="btn sm" id="tfX">Unduh Excel</button>${w ? '<button class="btn sm" id="tfB">+ Anggota panitia/tim</button><button class="btn pri sm" id="tfA">+ Tambah tugas</button>' : ''}</div>
   <p class="small mut">Kolom <b>Berperan</b> dan <b>Nilai (1–5)</b> diisi untuk penilaian akhir semester: 5 Sangat Baik · 4 Baik · 3 Cukup · 2 Kurang · 1 Sangat Kurang. Tersimpan otomatis.</p>
   <div class="scroll" style="max-height:62vh"><table><thead><tr><th>No</th><th>Nama</th><th>Kategori</th><th>Jenis tugas / kegiatan</th><th>Peran</th><th class="c">Jam</th><th>Ket.</th><th>Berperan</th><th>Nilai</th>${w ? '<th></th>' : ''}</tr></thead><tbody>
   ${rows.map((t, i) => `<tr><td>${i + 1}</td><td><b>${esc(userName(t.guruId) || '?')}</b></td><td class="small">${esc(t.kategori)}</td><td>${esc(t.jenis)}</td><td class="small">${esc(t.peran)}</td><td class="c">${esc(t.jam)}</td><td class="small">${esc(t.ket)}</td>
    <td>${w ? `<select data-tb="${esc(t.id)}" data-f="berperan" style="min-height:32px">${optHtml(['', 'Ya', 'Tidak'], t.berperan)}</select>` : esc(t.berperan)}</td><td>${w ? `<select data-tb="${esc(t.id)}" data-f="nilai" style="min-height:32px">${optHtml(['', '5', '4', '3', '2', '1'], String(t.nilai || ''))}</select>` : esc(t.nilai)}</td>
    ${w ? `<td class="small" style="white-space:nowrap"><button class="btn sm" data-te="${esc(t.id)}">Ubah</button> <button class="btn sm dan" data-td="${esc(t.id)}">Hapus</button></td>` : ''}</tr>`).join('') || '<tr><td colspan="10" class="mut">Belum ada tugas tambahan.</td></tr>'}</tbody></table></div>`;
  $('#tfQ').onchange = e => setF('q', e.target.value); $('#tfK').onchange = e => setF('kat', e.target.value); $('#tfJ') && ($('#tfJ').onchange = e => setF('jenis', e.target.value)); $('#tfG').onchange = e => setF('guru', e.target.value);
  $('#tfX').onclick = () => { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows.map((t, i) => ({ No: i + 1, Nama: userName(t.guruId), Kategori: t.kategori, 'Jenis tugas': t.jenis, Peran: t.peran, Jam: t.jam, Keterangan: t.ket, Berperan: t.berperan, Nilai: t.nilai }))), 'Tugas Tambahan'); saveFile(`Tugas Tambahan ${tpAktif().replace('/', '-')} ${semAktif()}.xlsx`, xlsxBlob(wb)); };
  if (!w) return;
  $('#tfA').onclick = () => ttForm(null, { kategori: f.kat, jenis: f.jenis, guruId: f.guru }); $('#tfB').onclick = () => ttBulk({ kategori: f.kat === 'POKJA' ? 'POKJA' : 'Kepanitiaan', jenis: f.jenis });
  el.querySelectorAll('[data-tb]').forEach(s => s.onchange = () => { const t = live('tt').find(x => x.id === s.dataset.tb), o = Object.assign({}, t, { [s.dataset.f]: s.value }); if (s.dataset.f === 'berperan' && s.value === 'Tidak') o.nilai = ''; upsertLocal('tt', [o], { undoLabel: 'ubah penilaian ' + t.jenis }); toast('Tersimpan', true); });
  el.querySelectorAll('[data-te]').forEach(b => b.onclick = () => ttForm(live('tt').find(x => x.id === b.dataset.te)));
  el.querySelectorAll('[data-td]').forEach(b => b.onclick = () => { const t = live('tt').find(x => x.id === b.dataset.td); upsertLocal('tt', [Object.assign({}, t, { hapus: '1' })], { undoLabel: 'hapus ' + ttLabel(t) }); render(); toast('Dihapus', true); });
}
function ttKelola(el, w) {
  const R = REF(), K = LS.get('ttKK', 'Kepanitiaan'), kats = R.kategori.filter(k => !k.satu && !['Piket Harian'].includes(k.nama)).map(k => k.nama);
  const groups = jenisOpsi(K).map(j => ({ j, A: ttAktif().filter(t => t.kategori === K && t.jenis === j).sort((a, b) => PERAN_ORD(a.peran) - PERAN_ORD(b.peran) || userName(a.guruId).localeCompare(userName(b.guruId), 'id')) }));
  el.innerHTML = `<div class="row" style="margin-bottom:12px"><label class="f">Kategori<select id="kkK">${optHtml(kats, K)}</select></label>${w ? `<form id="kkAdd" class="row"><label class="f">Kegiatan / tim baru<input id="kkN" placeholder="mis. Panitia Class Meeting" style="width:240px"></label><button class="btn pri sm">Tambah</button></form>` : ''}</div>
   <div class="grid2">${groups.map(g => `<div class="card" style="--c:#fff;--cd:var(--line)"><div class="row" style="justify-content:space-between"><b style="font-size:1.05rem">${esc(g.j)}</b><span class="small mut">${g.A.length} orang</span></div>
    ${g.A.map(t => `<div class="row" style="gap:6px;align-items:center;border-bottom:1px dashed var(--line);padding:3px 0"><span style="flex:1">${esc(userName(t.guruId))}</span>${w ? `<select data-kp="${esc(t.id)}" style="min-height:30px;font-size:.85rem">${optHtml(['', ...R.peran], t.peran)}</select><button class="btn sm dan" data-kd="${esc(t.id)}" title="Keluarkan">×</button>` : `<span class="small mut">${esc(t.peran)}</span>`}</div>`).join('') || '<p class="small mut">Belum ada anggota.</p>'}
    ${w ? `<div class="btns" style="margin-top:6px"><button class="btn sm" data-ka="${esc(g.j)}">+ Anggota</button>${!g.A.length ? `<button class="btn sm dan" data-kx="${esc(g.j)}">Hapus kegiatan</button>` : ''}</div>` : ''}</div>`).join('') || '<p class="mut">Belum ada kegiatan.</p>'}</div>`;
  $('#kkK').onchange = e => { LS.set('ttKK', e.target.value); render(); };
  if (!w) return;
  $('#kkAdd').onsubmit = e => { e.preventDefault(); const n = $('#kkN').value.trim(); if (!n) return; if (jenisOpsi(K).includes(n)) { toast('Sudah ada'); return; } simpanRef(r => { r.jenis[K] = uniq([...(r.jenis[K] || []), n]); }, 'tambah ' + n); };
  el.querySelectorAll('[data-ka]').forEach(b => b.onclick = () => ttBulk({ kategori: K, jenis: b.dataset.ka }));
  el.querySelectorAll('[data-kx]').forEach(b => b.onclick = () => simpanRef(r => { r.jenis[K] = (r.jenis[K] || []).filter(x => x !== b.dataset.kx); }, 'hapus ' + b.dataset.kx));
  el.querySelectorAll('[data-kp]').forEach(s => s.onchange = () => { const t = live('tt').find(x => x.id === s.dataset.kp); upsertLocal('tt', [Object.assign({}, t, { peran: s.value })], { undoLabel: 'ubah peran' }); render(); toast('Tersimpan', true); });
  el.querySelectorAll('[data-kd]').forEach(b => b.onclick = () => { const t = live('tt').find(x => x.id === b.dataset.kd); upsertLocal('tt', [Object.assign({}, t, { hapus: '1' })], { undoLabel: 'keluarkan ' + userName(t.guruId) }); render(); toast('Dikeluarkan', true); });
}
function ttRekap(el) {
  const R = REF(), rows = pegawaiAll().map(g => { const ts = ttAktif().filter(t => t.guruId === g.id); const tugas = ts.filter(t => !isPanitia(t)), pan = ts.filter(isPanitia); return { g, tugas, pan, jam: tugas.reduce((s, t) => s + nNum(t.jam), 0) }; }).filter(r => r.tugas.length || r.pan.length);
  el.innerHTML = `<div class="row" style="margin-bottom:10px"><span class="small mut">${rows.length} orang memiliki tugas tambahan</span><span style="flex:1"></span><button class="btn sm" id="rkX">Unduh Excel</button></div>
   <div class="scroll" style="max-height:65vh"><table><thead><tr><th>No</th><th>Nama</th><th>Tugas tambahan</th><th class="c">Jml</th><th class="c">Jam</th><th>Kepanitiaan / POKJA / tim</th><th class="c">Jml</th></tr></thead><tbody>
   ${rows.map((r, i) => `<tr><td>${i + 1}</td><td><b>${esc(r.g.nama)}</b></td><td class="small">${r.tugas.map(t => esc(ttLabel(t))).join('<br>') || '–'}</td><td class="c">${r.tugas.length}</td><td class="c">${r.jam || ''}</td><td class="small">${r.pan.map(t => esc(ttLabel(t))).join('<br>') || '–'}</td><td class="c">${r.pan.length}</td></tr>`).join('') || '<tr><td colspan="7" class="mut">Belum ada.</td></tr>'}</tbody></table></div>`;
  $('#rkX').onclick = () => { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows.map((r, i) => ({ No: i + 1, Nama: r.g.nama, NIP: r.g.nip, 'Tugas tambahan': r.tugas.map(ttLabel).join('; '), 'Jumlah tugas': r.tugas.length, Jam: r.jam, 'Kepanitiaan/tim': r.pan.map(ttLabel).join('; '), 'Jumlah kepanitiaan': r.pan.length }))), 'Rekap'); saveFile(`Rekap Tugas Tambahan ${tpAktif().replace('/', '-')} ${semAktif()}.xlsx`, xlsxBlob(wb)); };
}
function ttTU(el) {
  const w = can('tu'), rows = live('tu').sort((a, b) => nNum(a.urut) - nNum(b.urut) || a.nama.localeCompare(b.nama, 'id'));
  const F = [['urut', 'No', 50], ['nama', 'Nama petugas', 200], ['nip', 'NIP', 150], ['jabatan', 'Jabatan', 140], ['tugas', 'Tugas / bidang', 180], ['fungsi', 'Tugas & fungsi (satu per baris)', 260], ['ket', 'Ket.', 100]];
  el.innerHTML = `<div class="row" style="margin-bottom:10px"><span class="small mut">Pembagian tugas tenaga administrasi (Lampiran VI SK). ${w ? 'Tersimpan otomatis.' : ''}</span><span style="flex:1"></span><button class="btn sm" id="tuX">Unduh Excel</button>${w ? '<button class="btn pri sm" id="tuA">+ Tambah baris</button>' : ''}</div>
   <div class="scroll" style="max-height:65vh"><table><thead><tr>${F.map(f => `<th>${f[1]}</th>`).join('')}${w ? '<th></th>' : ''}</tr></thead><tbody>${rows.map(r => `<tr>${F.map(([k, , wd]) => `<td>${w ? (k === 'fungsi' ? `<textarea data-tu="${esc(r.id)}" data-f="${k}" style="width:${wd}px;min-height:60px">${esc(r[k])}</textarea>` : `<input data-tu="${esc(r.id)}" data-f="${k}" value="${esc(r[k])}" style="width:${wd}px">`) : esc(r[k]).replace(/\n/g, '<br>')}</td>`).join('')}${w ? `<td><button class="btn sm dan" data-tud="${esc(r.id)}">Hapus</button></td>` : ''}</tr>`).join('') || '<tr><td colspan="8" class="mut">Belum ada.</td></tr>'}</tbody></table></div>`;
  $('#tuX').onclick = () => { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows.map(r => ({ No: r.urut, Nama: r.nama, NIP: r.nip, Jabatan: r.jabatan, 'Tugas/bidang': r.tugas, 'Tugas & fungsi': r.fungsi, Ket: r.ket }))), 'Tugas TU'); saveFile('Pembagian Tugas TU.xlsx', xlsxBlob(wb)); };
  if (!w) return;
  $('#tuA').onclick = () => { upsertLocal('tu', [{ id: uid('tu'), urut: String(rows.length + 1), nama: '', nip: '', jabatan: '', tugas: '', fungsi: '', ket: '', hapus: '' }], { undoLabel: 'tambah baris TU' }); render(); };
  el.querySelectorAll('[data-tu]').forEach(i => i.onchange = () => { const r = live('tu').find(x => x.id === i.dataset.tu); upsertLocal('tu', [Object.assign({}, r, { [i.dataset.f]: i.value.trim() })], { undoLabel: 'ubah tugas TU' }); toast('Tersimpan', true); });
  el.querySelectorAll('[data-tud]').forEach(b => b.onclick = () => { const r = live('tu').find(x => x.id === b.dataset.tud); upsertLocal('tu', [Object.assign({}, r, { hapus: '1' })], { undoLabel: 'hapus baris TU' }); render(); toast('Dihapus', true); });
}
function ttPiket(el, w) {
  const R = REF(), H = R.hari, by = {}; H.forEach(h => by[h] = ttAktif().filter(t => t.kategori === 'Piket Harian' && t.jenis === 'Piket Hari ' + h));
  const sudah = new Set(ttAktif().filter(t => t.kategori === 'Piket Harian').map(t => t.guruId)), guru = guruKegiatan('piket'), calon = new Set(guru.map(g => g.id)), lainnya = guruList().filter(g => !calon.has(g.id)), belum = guru.filter(g => !sudah.has(g.id));
  el.innerHTML = `<p class="small mut">Petugas piket harian per hari. Tercatat sebagai tugas tambahan kategori <b>Piket Harian</b>. ${belum.length ? `${belum.length} guru belum mendapat hari piket.` : 'Semua guru sudah mendapat hari piket.'}</p>
   <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">${H.map(h => `<div class="card" style="--c:#fff;--cd:var(--line)"><b>${esc(h)}</b> <span class="small mut">${by[h].length} orang</span>
    ${by[h].map(t => `<div class="row" style="gap:4px;border-bottom:1px dashed var(--line);padding:2px 0"><span style="flex:1" class="small">${esc(userName(t.guruId))}</span>${w ? `<button class="btn sm dan" data-pd="${esc(t.id)}">×</button>` : ''}</div>`).join('')}
    ${w ? `<select data-ph="${esc(h)}" style="margin-top:6px"><option value="">+ tambah petugas</option><optgroup label="Belum piket">${belum.map(g => `<option value="${esc(g.id)}">${esc(g.nama)}</option>`).join('')}</optgroup><optgroup label="Sudah piket hari lain">${guru.filter(g => sudah.has(g.id) && !by[h].some(t => t.guruId === g.id)).map(g => `<option value="${esc(g.id)}">${esc(g.nama)}</option>`).join('')}</optgroup>${lainnya.length ? `<optgroup label="Pilihan manual">${lainnya.filter(g => !by[h].some(t => t.guruId === g.id)).map(g => `<option value="${esc(g.id)}">${esc(g.nama)}</option>`).join('')}</optgroup>` : ''}</select>` : ''}</div>`).join('')}</div>
   <div class="btns" style="margin-top:12px"><button class="btn sm" id="pkX">Unduh jadwal piket (Excel)</button></div>`;
  $('#pkX').onclick = () => { const n = Math.max(...H.map(h => by[h].length), 0), rows = []; for (let i = 0; i < n; i++) { const o = { No: i + 1 }; H.forEach(h => o[h] = by[h][i] ? userName(by[h][i].guruId) : ''); rows.push(o); } const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Piket'); saveFile(`Jadwal Piket ${tpAktif().replace('/', '-')} ${semAktif()}.xlsx`, xlsxBlob(wb)); };
  if (!w) return;
  el.querySelectorAll('[data-ph]').forEach(s => s.onchange = () => { if (!s.value) return; upsertLocal('tt', [ttBaru({ guruId: s.value, kategori: 'Piket Harian', jenis: 'Piket Hari ' + s.dataset.ph, jam: String(katDef('Piket Harian').jam || '') })], { undoLabel: 'tambah piket ' + s.dataset.ph }); render(); toast('Tersimpan', true); });
  el.querySelectorAll('[data-pd]').forEach(b => b.onclick = () => { const t = live('tt').find(x => x.id === b.dataset.pd); upsertLocal('tt', [Object.assign({}, t, { hapus: '1' })], { undoLabel: 'hapus piket' }); render(); toast('Dihapus', true); });
}
function ttRef(el, w) {
  const R = REF(), F = [['nama', 'Kategori', 180], ['judul', 'Judul di lampiran SK', 200], ['sub', 'Sub-judul', 200], ['lamp', 'Lampiran', 70], ['jam', 'Ekuivalen JP', 70]];
  el.innerHTML = `<p class="small mut">Daftar kategori tugas tambahan, ekuivalensi jam (dipakai di Analisis Beban Kerja), dan lampiran SK tempat kategori itu dicetak. <b>Satu orang</b> = satu jenis tugas hanya untuk satu orang (mis. Wali Kelas 7A).</p>
   <div class="scroll"><table><thead><tr>${F.map(f => `<th>${f[1]}</th>`).join('')}<th class="c">Satu orang</th><th>Jenis tugas (satu per baris)</th>${w ? '<th></th>' : ''}</tr></thead><tbody>${R.kategori.map((k, i) => `<tr>${F.map(([f, , wd]) => `<td>${w ? `<input data-rk="${i}" data-f="${f}" value="${esc(k[f] ?? '')}" style="width:${wd}px">` : esc(k[f] ?? '')}</td>`).join('')}<td class="c"><input type="checkbox" data-rk="${i}" data-f="satu" ${k.satu ? 'checked' : ''} ${w ? '' : 'disabled'} style="min-height:0;width:18px;height:18px"></td><td>${k.nama === 'Wali Kelas' ? '<span class="small mut">otomatis dari Rombel</span>' : w ? `<textarea data-rj="${esc(k.nama)}" style="width:240px;min-height:60px">${esc((R.jenis[k.nama] || []).join('\n'))}</textarea>` : esc((R.jenis[k.nama] || []).join(', '))}</td>${w ? `<td><button class="btn sm dan" data-rx="${i}">Hapus</button></td>` : ''}</tr>`).join('')}</tbody></table></div>
   ${w ? '<button class="btn sm" id="rkA" style="margin-top:8px">+ Tambah kategori</button>' : ''}
   <div class="grid2" style="margin-top:16px"><label class="f">Daftar peran (satu per baris, urutan = urutan di lampiran)<textarea id="rPr" ${w ? '' : 'disabled'} style="min-height:150px">${esc(R.peran.join('\n'))}</textarea></label>
    <label class="f">Aspek penilaian kinerja (satu per baris)<textarea id="rAs" ${w ? '' : 'disabled'} style="min-height:150px">${esc(R.aspek.join('\n'))}</textarea><span>Bobot aspek (%) <input id="rBb" value="${esc(R.bobotAspek)}" ${w ? '' : 'disabled'} style="width:70px"> · sisanya dari nilai pelaksanaan tugas</span></label>
    <label class="f">Hari piket (satu per baris)<textarea id="rHr" ${w ? '' : 'disabled'} style="min-height:110px">${esc(R.hari.join('\n'))}</textarea></label></div>
   <p class="small mut">Ekuivalensi bawaan mengikuti Sistem Wakasek dan Permendikdasmen No. 11 Tahun 2025; cocokkan dengan teks resmi sebelum dipakai untuk SK.</p>`;
  if (!w) return;
  const lines = v => v.split('\n').map(x => x.trim()).filter(Boolean);
  el.querySelectorAll('[data-rk]').forEach(i => i.onchange = () => simpanRef(r => { const k = r.kategori[+i.dataset.rk], f = i.dataset.f; if (f === 'satu') k.satu = i.checked; else if (f === 'jam') k.jam = nNum(i.value); else { if (f === 'nama' && k.nama !== i.value.trim()) { r.jenis[i.value.trim()] = r.jenis[k.nama] || []; } k[f] = i.value.trim(); } }));
  el.querySelectorAll('[data-rj]').forEach(t => t.onchange = () => simpanRef(r => { r.jenis[t.dataset.rj] = lines(t.value); }));
  el.querySelectorAll('[data-rx]').forEach(b => b.onclick = () => { const k = R.kategori[+b.dataset.rx]; if (ttAktif().some(t => t.kategori === k.nama)) { toast('Masih ada tugas dengan kategori ini'); return; } simpanRef(r => { r.kategori.splice(+b.dataset.rx, 1); }, 'hapus kategori ' + k.nama); });
  $('#rkA').onclick = () => simpanRef(r => { r.kategori.push({ nama: 'Kategori baru', judul: 'KATEGORI BARU', sub: '', lamp: 'II', satu: false, jam: 0 }); });
  $('#rPr').onchange = e => simpanRef(r => { r.peran = lines(e.target.value); }); $('#rAs').onchange = e => simpanRef(r => { r.aspek = lines(e.target.value); });
  $('#rBb').onchange = e => simpanRef(r => { r.bobotAspek = nNum(e.target.value); }); $('#rHr').onchange = e => simpanRef(r => { r.hari = lines(e.target.value); });
}
