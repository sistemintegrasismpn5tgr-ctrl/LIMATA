/* ===== Siswa: bandingkan dengan Dapodik & perbarui dari Excel (setara Sistem Wakasek) ===== */
const DP_AL = { nisn: ['nisn'], nama: ['nama', 'nama peserta didik', 'nama siswa', 'nama lengkap'], nis: ['nipd', 'nis', 'no induk', 'nomor induk'], jk: ['jk', 'l/p', 'jenis kelamin'],
  rombel: ['rombel saat ini', 'rombel', 'rombongan belajar', 'kelas', 'rombel/kelas', 'nama rombel', 'kelas (teks)'], tempatLahir: ['tempat lahir'], tglLahir: ['tanggal lahir', 'tgl lahir'], agama: ['agama'],
  alamat: ['alamat', 'alamat jalan'], rt: ['rt'], rw: ['rw'], dusun: ['dusun'], kel: ['kelurahan', 'desa/kelurahan', 'kelurahan/desa'], kec: ['kecamatan'],
  hp: ['hp', 'no hp', 'nomor hp', 'telepon seluler', 'hp orang tua/wali'], ayah: ['data ayah', 'nama ayah'], ibu: ['data ibu', 'nama ibu', 'nama ibu kandung'], wali: ['data wali', 'nama wali'], ortu: ['nama orang tua/wali'], status: ['status'] };
const DP_F = [['nama', 'Nama'], ['nisn', 'NISN'], ['nis', 'NIS'], ['jk', 'L/P'], ['kelas', 'Kelas'], ['tempatLahir', 'Tempat lahir'], ['tglLahir', 'Tgl lahir'], ['agama', 'Agama']];
const dpU = x => String(x || '').toUpperCase().replace(/\s+/g, ' ').trim(), dpN = x => String(x || '').replace(/\D/g, '');
const dpAg = x => { x = dpU(x); return /PROTESTAN|KRISTEN/.test(x) ? 'KRISTEN' : /KATOL|KATHOL/.test(x) ? 'KATOLIK' : /BUD/.test(x) ? 'BUDDHA' : /KONG|KHONG/.test(x) ? 'KONGHUCU' : x; };
const dpSama = (f, a, b) => f === 'agama' ? dpAg(a) === dpAg(b) : f === 'nis' || f === 'nisn' ? dpN(a) === dpN(b) : f === 'tglLahir' ? normTgl(a) === normTgl(b) : dpU(a) === dpU(b);
function dpParse(rows) {
  const N = x => String(x ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
  const hi = rows.slice(0, 30).findIndex(r => r.some(x => N(x) === 'nisn') && r.some(x => DP_AL.nama.includes(N(x)))); if (hi < 0) return [];
  const H = rows[hi].map(N).map(h => Object.keys(DP_AL).find(k => DP_AL[k].includes(h)) || ''), c = n => H.indexOf(n), s = x => String(x ?? '').trim(), ok = x => !['', '-', '0'].includes(s(x)), g = (r, n) => c(n) >= 0 ? s(r[c(n)]) : '';
  return rows.slice(hi + 1).filter(r => g(r, 'nama') && /\d/.test(g(r, 'nisn') + g(r, 'nis'))).map(r => {
    const rt = g(r, 'rt'), rw = g(r, 'rw');
    const al = [ok(g(r, 'alamat')) ? g(r, 'alamat') : '', ok(rt) ? `RT ${rt.padStart(3, '0')}/RW ${rw.padStart(3, '0')}` : '', ...['dusun', 'kel', 'kec'].map(n => ok(g(r, n)) ? g(r, n) : '')].filter(Boolean).join(', ');
    const kl = normKelas(g(r, 'rombel')), st = g(r, 'status');
    return { nis: g(r, 'nis'), nisn: g(r, 'nisn'), nama: g(r, 'nama').toUpperCase().replace(/\s+/g, ' '), jk: normJK(g(r, 'jk')), kelas: /^[789][A-Z]$/.test(kl) ? kl : '', rombelAsli: g(r, 'rombel'),
      tempatLahir: g(r, 'tempatLahir'), tglLahir: normTgl(g(r, 'tglLahir')) || g(r, 'tglLahir'), agama: g(r, 'agama') ? normAgama(g(r, 'agama')) : '',
      ayah: ok(g(r, 'ayah')) ? g(r, 'ayah') : '', ibu: ok(g(r, 'ibu')) ? g(r, 'ibu') : '', wali: ok(g(r, 'wali')) ? g(r, 'wali') : '',
      ortu: [g(r, 'ortu'), g(r, 'ayah'), g(r, 'ibu'), g(r, 'wali')].find(ok) || '', hpOrtu: ok(g(r, 'hp')) ? g(r, 'hp') : '', alamat: al, status: STATUS.includes(st) ? st : '' };
  });
}
/* pasangkan baris file dengan siswa di aplikasi: NISN → NIS → nama+tgl lahir → nama (unik) */
function dpCocok(recs) {
  const S0 = live('siswa'), byN = {}, byS = {}, byK = {}, byNm = {}, key = s => dpU(s.nama) + '|' + (normTgl(s.tglLahir) || '');
  S0.forEach(s => { if (dpN(s.nisn)) byN[dpN(s.nisn)] = s; if (dpN(s.nis)) byS[dpN(s.nis)] = s; byK[key(s)] = s; (byNm[dpU(s.nama)] = byNm[dpU(s.nama)] || []).push(s); });
  const MT = new Map(), used = new Set();
  [r => dpN(r.nisn) && byN[dpN(r.nisn)], r => dpN(r.nis) && byS[dpN(r.nis)], r => byK[key(r)], r => (byNm[dpU(r.nama)] || []).length === 1 && byNm[dpU(r.nama)][0]]
    .forEach(fn => recs.forEach(r => { if (MT.has(r)) return; const e = fn(r); if (e && !used.has(e.id)) { MT.set(r, e); used.add(e.id); } }));
  return { S0, MT, used };
}
function bukaDapodik() {
  const w = can('siswa');
  dialog(`<h2 data-wide>Dapodik &amp; perbaikan dari Excel</h2>
   <p class="small">Siswa dicocokkan lewat <b>NISN</b>, lalu NIS, lalu nama + tanggal lahir. File hanya dibaca di browser ini; tidak diunggah ke mana pun.</p>
   <div class="pick" style="max-height:none;margin:10px 0">
    <label><input type="radio" name="dpM" value="banding" checked> <span><b>Bandingkan saja</b> — data di LIMATA yang benar. Tidak mengubah apa pun; hasilnya daftar yang perlu diperbaiki atau dikeluarkan di Dapodik.</span></label>
    ${w ? `<label><input type="radio" name="dpM" value="sinkron"> <span><b>Perbarui LIMATA dari file</b> — isi file yang benar. Untuk file unduhan Dapodik, atau file <b>Unduh data (Excel)</b> dari LIMATA yang sudah diperbaiki. Perubahan ditampilkan dulu sebelum disimpan.</span></label>` : ''}</div>
   <label class="f">Pilih file Excel (.xlsx)<input type="file" id="dpF" accept=".xlsx,.xls"></label>
   <p class="small mut" style="margin-top:6px">Dapodik: menu Peserta Didik → Unduh. Kolom yang dibaca: NISN, Nama, NIPD/NIS, JK, Rombel, Tempat/Tanggal Lahir, Agama, Alamat, HP, Data Ayah/Ibu/Wali.</p>
   <p class="small" id="dpI" style="min-height:1.2em;color:var(--bad)"></p>
   <div class="btns" style="justify-content:flex-end"><button class="btn" id="dpX">Tutup</button></div>`, close => {
    $('#dpX').onclick = close;
    $('#dpF').onchange = async e => { const f = e.target.files[0]; if (!f) return; $('#dpI').textContent = 'Membaca file…';
      try { const wb = XLSX.read(await f.arrayBuffer(), { type: 'array', cellDates: true }); let recs = [];
        for (const n of wb.SheetNames) { recs = dpParse(XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: false, defval: '', dateNF: 'yyyy-mm-dd' })); if (recs.length) break; }
        if (!recs.length) { $('#dpI').textContent = 'Kolom NISN dan Nama tidak ditemukan di file ini.'; return; }
        const m = document.querySelector('input[name=dpM]:checked').value; m === 'sinkron' ? dpSinkron(recs, f.name) : dpBanding(recs, f.name);
      } catch (er) { $('#dpI').textContent = 'Gagal membaca file: ' + er.message; } };
  });
}
const dpList = (a, f) => a.length ? `<ol class="small" style="margin:4px 0;padding-left:22px">${a.slice(0, 400).map(f).join('')}${a.length > 400 ? `<li class="mut">… dan ${a.length - 400} lagi (lihat Excel)</li>` : ''}</ol>` : '<p class="small mut">Tidak ada.</p>';
const dpStat = (n, l, bad) => `<div class="stat"><b${bad ? ' style="color:var(--bad)"' : ''}>${n}</b><span>${l}</span></div>`;
function dpBanding(recs, sumber) {
  const { S0, MT, used } = dpCocok(recs), aktif = s => (s.status || 'Aktif') === 'Aktif', R = { keluar: [], asing: [], perbaiki: [], belum: [], cocok: 0 };
  recs.forEach(r => { const e = MT.get(r); if (!e) { R.asing.push(r); return; } if (!aktif(e)) { R.keluar.push({ r, e }); return; }
    const b = DP_F.filter(([f]) => r[f] && e[f] && !dpSama(f, r[f], e[f])).map(([f, l]) => ({ l, dapo: f === 'kelas' ? r.rombelAsli : r[f], app: e[f] }));
    if (b.length) R.perbaiki.push({ r, e, b }); else R.cocok++; });
  R.belum = S0.filter(s => aktif(s) && !used.has(s.id));
  const xls = () => { const wb = XLSX.utils.book_new(), add = (n, rows) => XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), n);
    add('Perlu dikeluarkan', [['No', 'Nama (Dapodik)', 'Rombel Dapodik', 'NISN', 'NIS', 'Keterangan'], ...R.keluar.map((x, i) => [i + 1, x.r.nama, x.r.rombelAsli, x.r.nisn, x.r.nis, 'Di LIMATA: ' + x.e.status]), ...R.asing.map((r, i) => [R.keluar.length + i + 1, r.nama, r.rombelAsli, r.nisn, r.nis, 'Tidak ada di LIMATA'])]);
    const pb = [['Nama (LIMATA)', 'Kelas (LIMATA)', 'NISN', 'Kolom', 'Di Dapodik', 'Di LIMATA (benar)']]; R.perbaiki.forEach(x => x.b.forEach(b => pb.push([x.e.nama, x.e.kelas, x.e.nisn, b.l, b.dapo, b.app]))); add('Perlu diperbaiki', pb);
    add('Belum ada di Dapodik', [['No', 'Nama', 'Kelas', 'NISN', 'NIS'], ...R.belum.map((s, i) => [i + 1, s.nama, s.kelas, s.nisn, s.nis])]);
    saveFile('Perbandingan Siswa LIMATA vs Dapodik.xlsx', xlsxBlob(wb)); };
  dialog(`<h2 data-wide>Perbandingan LIMATA vs Dapodik</h2><p class="small mut">${esc(sumber)} · ${recs.length} siswa di file · ${S0.filter(aktif).length} siswa aktif di LIMATA. Tidak ada data yang diubah.</p>
   <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin:8px 0">${dpStat(R.cocok, 'sudah cocok')}${dpStat(R.keluar.length + R.asing.length, 'perlu dikeluarkan dari Dapodik', 1)}${dpStat(R.perbaiki.length, 'perlu diperbaiki di Dapodik')}${dpStat(R.belum.length, 'aktif di LIMATA, belum di Dapodik')}</div>
   <div style="max-height:46vh;overflow:auto">
   <h3>1. Perlu dikeluarkan dari Dapodik</h3><p class="small mut">a. Di LIMATA sudah tidak aktif:</p>${dpList(R.keluar, x => `<li><b>${esc(x.r.nama)}</b> · ${esc(x.r.rombelAsli)} · NISN ${esc(x.r.nisn || '–')} — di LIMATA: <b>${esc(x.e.status)}</b></li>`)}
   <p class="small mut">b. Tidak ada di LIMATA (sudah keluar, atau belum dimasukkan?):</p>${dpList(R.asing, r => `<li><b>${esc(r.nama)}</b> · ${esc(r.rombelAsli)} · NISN ${esc(r.nisn || '–')}</li>`)}
   <h3>2. Data di Dapodik berbeda dengan LIMATA</h3>${dpList(R.perbaiki, x => `<li><b>${esc(x.e.nama)}</b> (${esc(x.e.kelas)}): ${x.b.map(b => `${b.l} Dapodik <s style="color:#a33">${esc(b.dapo)}</s> → LIMATA <b>${esc(b.app)}</b>`).join('; ')}</li>`)}
   <h3>3. Aktif di LIMATA, belum ada di Dapodik</h3>${dpList(R.belum, s => `<li><b>${esc(s.nama)}</b> · ${esc(s.kelas || '–')} · NISN ${esc(s.nisn || '–')}</li>`)}</div>
   <div class="btns" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="dbX">Unduh hasil (Excel)</button><button class="btn pri" id="dbOk">Tutup</button></div>`, close => { $('#dbX').onclick = xls; $('#dbOk').onclick = close; });
}
function dpSinkron(recs, sumber) {
  const { S0, MT, used } = dpCocok(recs), P = { baru: [], pindah: [], ubah: [], sama: 0, tanpaKelas: [], out: [], rp: [] };
  const LB = { nama: 'nama', jk: 'L/P', nis: 'NIS', nisn: 'NISN', kelas: 'kelas', tempatLahir: 'tempat lahir', tglLahir: 'tgl lahir', agama: 'agama', ortu: 'nama ortu', hpOrtu: 'HP ortu', alamat: 'alamat', status: 'status' };
  recs.forEach(r => {
    if (r.rombelAsli && !r.kelas) P.tanpaKelas.push(r);
    const ex = MT.get(r);
    if (!ex) { const o = { id: uid('s'), nis: r.nis, nisn: r.nisn, nama: r.nama, jk: r.jk, agama: r.agama, tempatLahir: r.tempatLahir, tglLahir: r.tglLahir, ortu: r.ortu, hpOrtu: r.hpOrtu, alamat: r.alamat, kelas: r.kelas, status: r.status || 'Aktif', batch: 'dapodik-' + todayISO(), hapus: '' }; P.baru.push(o); P.out.push(o); if (r.ayah || r.ibu || r.wali) P.rp.push({ s: o, r }); return; }
    const o = Object.assign({}, ex), beda = [];
    ['nama', 'jk', 'nis', 'nisn', 'kelas', 'tempatLahir', 'tglLahir', 'agama', 'status'].forEach(f => { if (r[f] && !dpSama(f, r[f], ex[f] || (f === 'status' ? 'Aktif' : ''))) { if (f !== 'kelas') beda.push({ f: LB[f], lama: ex[f] || '', baru: r[f] }); o[f] = r[f]; } });
    ['ortu', 'hpOrtu', 'alamat'].forEach(f => { if (r[f] && !ex[f]) { o[f] = r[f]; beda.push({ f: LB[f], lama: '', baru: r[f] }); } });
    if (r.ayah || r.ibu || r.wali) P.rp.push({ s: o, r });
    const pindah = r.kelas && r.kelas !== ex.kelas;
    if (pindah) P.pindah.push({ s: o, dari: ex.kelas, beda }); else if (beda.length) P.ubah.push({ s: o, beda });
    if (pindah || beda.length) P.out.push(o); else P.sama++;
  });
  P.hilang = S0.filter(s => !used.has(s.id) && (s.status || 'Aktif') === 'Aktif');
  /* nama ayah/ibu/wali dari file ke data rapor pelengkap (hanya bila masih kosong) */
  const rpBaru = P.rp.map(({ s, r }) => { const lama = live('rpel').find(x => x.id === s.id) || {}, o = Object.assign({ id: s.id, hapus: '' }, lama); let ada = false; ['ayah', 'ibu', 'wali'].forEach(k => { if (r[k] && !lama[k]) { o[k] = r[k]; ada = true; } }); return ada ? o : null; }).filter(Boolean);
  const BT = b => b.map(x => `${x.f}: ${x.lama ? `<s style="color:#a33">${esc(x.lama)}</s> → ` : ''}<b>${esc(x.baru)}</b>`).join('; ');
  const xls = () => { const wb = XLSX.utils.book_new(), add = (n, rows) => XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), n);
    const ub = [['Nama', 'Kelas', 'Kolom', 'Di LIMATA', 'Di file']]; [...P.pindah, ...P.ubah].forEach(x => x.beda.forEach(b => ub.push([x.s.nama, x.s.kelas, b.f, b.lama, b.baru]))); add('Data berbeda', ub);
    add('Pindah kelas', [['Nama', 'NISN', 'Kelas di LIMATA', 'Kelas di file'], ...P.pindah.map(x => [x.s.nama, x.s.nisn, x.dari, x.s.kelas])]);
    add('Siswa baru', [['Nama', 'NISN', 'NIS', 'Kelas'], ...P.baru.map(x => [x.nama, x.nisn, x.nis, x.kelas])]);
    add('Tidak ada di file', [['Nama', 'NISN', 'NIS', 'Kelas'], ...P.hilang.map(x => [x.nama, x.nisn, x.nis, x.kelas])]);
    saveFile('Perbedaan Data Siswa LIMATA vs File.xlsx', xlsxBlob(wb)); };
  dialog(`<h2 data-wide>Pratinjau perbarui dari file</h2><p class="small mut">${esc(sumber)} · ${recs.length} siswa di file · ${S0.length} data di LIMATA. Coret merah = data LIMATA sekarang, tebal = data dari file.</p>
   <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:8px;margin:8px 0">${dpStat(P.sama, 'sudah sama')}${dpStat(P.pindah.length, 'pindah kelas')}${dpStat(P.ubah.length, 'data diperbarui')}${dpStat(P.baru.length, 'siswa baru')}${dpStat(P.hilang.length, 'tidak ada di file')}</div>
   <div style="max-height:44vh;overflow:auto">
   <h3>Pindah kelas</h3>${dpList(P.pindah, x => `<li>${esc(x.s.nama)}: ${esc(x.dari || '–')} → <b>${esc(x.s.kelas)}</b>${x.beda.length ? ' · ' + BT(x.beda) : ''}</li>`)}
   <h3>Data diperbarui</h3>${dpList(P.ubah, x => `<li>${esc(x.s.nama)} (${esc(x.s.kelas)}): ${BT(x.beda)}</li>`)}
   <h3>Siswa baru</h3>${dpList(P.baru, x => `<li>${esc(x.nama)} · ${esc(x.kelas || 'tanpa kelas')} · NISN ${esc(x.nisn || '–')}</li>`)}
   ${P.tanpaKelas.length ? `<h3>Rombel tidak dikenali (kelas tidak diubah)</h3>${dpList(P.tanpaKelas, x => `<li>${esc(x.nama)}: "${esc(x.rombelAsli)}"</li>`)}` : ''}
   <h3>Aktif di LIMATA, tidak ada di file</h3>${dpList(P.hilang, x => `<li>${esc(x.nama)} · ${esc(x.kelas || '–')}</li>`)}
   ${P.hilang.length ? `<label class="small"><input type="checkbox" id="dpMut"> Ubah status ${P.hilang.length} siswa ini menjadi <b>Mutasi</b> (centang hanya bila file berisi seluruh siswa sekolah)</label>` : ''}
   ${rpBaru.length ? `<p class="small mut">Nama ayah/ibu/wali dari file juga dipakai untuk ${rpBaru.length} siswa di data cover &amp; rapor pelengkap (hanya kolom yang masih kosong).</p>` : ''}</div>
   <div class="btns" style="justify-content:space-between;margin-top:10px"><button class="btn" id="dsX">Unduh daftar perbedaan (Excel)</button><span><button class="btn" id="dsNo">Batal</button> <button class="btn pri" id="dsOk">Simpan perubahan</button></span></div>`, close => {
    $('#dsX').onclick = xls; $('#dsNo').onclick = close;
    $('#dsOk').onclick = () => {
      const arr = P.out.slice(); if ($('#dpMut') && $('#dpMut').checked) P.hilang.forEach(s => arr.push(Object.assign({}, s, { status: 'Mutasi' })));
      close(); if (!arr.length && !rpBaru.length) { toast('Data siswa sudah sama dengan file'); return; }
      /* penempatan rombel TP aktif ikut kelas baru */
      const tp = tpAktif(), ang = [];
      P.out.forEach(s => { const rb = live('rombel').find(r => r.tp === tp && r.nama === s.kelas); if (!rb) return; const id = s.id + '|' + tp, old = (S.d.anggota || []).find(a => a.id === id); if (old && old.rombelId === rb.id && old.hapus !== '1') return; ang.push(Object.assign({}, old || {}, { id, siswaId: s.id, rombelId: rb.id, tp, hapus: '' })); });
      const parts = [];
      if (arr.length) { upsertLocal('siswa', arr, { undoLabel: 'x' }); parts.push(UNDO.pop()); }
      if (ang.length) { upsertLocal('anggota', ang, { undoLabel: 'x' }); parts.push(UNDO.pop()); }
      if (rpBaru.length) { upsertLocal('rpel', rpBaru, { undoLabel: 'x' }); parts.push(UNDO.pop()); }
      pushUndo(`perbarui ${arr.length} siswa dari file`, () => parts.reverse().forEach(u => u.fn()));
      render(); toast(`${arr.length} data siswa diperbarui${ang.length ? `, ${ang.length} penempatan rombel` : ''}`, true);
    };
  });
}
