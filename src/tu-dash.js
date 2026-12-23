/* ===== TATA USAHA · Dasbor Koordinator TU & Operator Dapodik ===== */
VIEWS['tu-dash'] = el => {
  if (perluGS(el, 'pegRiwayat')) return;
  const sub = subTU(), c = cfgObj('subTU'), tugas = c.tugas || {}, A = aturPeg(), tuUsers = (S.d.users || []).filter(u => u.aktif !== '0' && String(u.peran || '').split(',').map(x => x.trim()).includes('TU'));
  const P = pegSemua(), perk = P.flatMap(g => perkiraanPeg(g)).filter(x => x.tgl && selisihHari(x.tgl) <= A.ingat * 31).length, cutiAju = live('pegRiwayat').filter(r => r.status === 'Diajukan').length;
  const dokKurang = P.filter(g => lengkapPeg(g).pDok < 100).length, prev = blnSebelum(todayISO().slice(0, 7));
  const rekapBelum = !live('hadirPeg').some(r => r.bulan === prev && r.pegawaiId !== 'ARSIP'), isu = cekDapodik(), isuBuka = isu.filter(x => !['Sudah diperbaiki', 'Diabaikan'].includes(statusIsu(x.id).status)).length;
  const suratBln = live('suratTU').filter(x => String(x.tanggal).startsWith(todayISO().slice(0, 7))).length, dispBuka = live('disposisi').filter(d => d.status !== 'Selesai').length, sisKurang = siswaAktifAll().filter(s => !s.nisn || !s.tglLahir).length;
  const kartu = (k, judul, isi, link, warna) => !isKoordTU() && !sub.includes(k) ? "" : `<div class="card ${warna}" style="opacity:${sub.includes(k) ? 1 : .55}"><b style="font-size:1.05rem">${esc(judul)}</b><div class="small" style="margin:6px 0">${isi}</div>${sub.includes(k) ? link : '<span class="small mut">Bukan penugasan Anda</span>'}</div>`;
  el.innerHTML = `<div class="sheet"><span class="pill">Dasbor Koordinator Tata Usaha</span>
   ${!sub.length && !isKoordTU()?'<p class="note">Belum ada bidang TU yang ditugaskan. Hubungi Admin Sistem.</p>':''}
   <p class="small mut" style="margin:6px 0">Satu pintu untuk enam subbidang TU. Modul BOS/BOP tidak diduplikasi — dibuka dari menunya sendiri sesuai hak akses.</p>
   <div class="grid2" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;margin-top:10px">
    ${kartu('kepegawaian', 'Kepegawaian', `${P.length} pegawai · <b>${perk}</b> pengingat KGB/pangkat/pensiun · <b>${cutiAju}</b> pengajuan cuti · ${dokKurang} dokumen belum lengkap${rekapBelum ? ` · <span style="color:var(--bad)">rekap hadir ${esc(blnPanjang(prev))} belum diisi</span>` : ''}`, '<div class="btns"><a class="btn sm pri" href="#kepeg">Buka kepegawaian</a><a class="btn sm" href="#gaji">Gaji & insentif</a></div>', 'c-lilac')}
    ${kartu('kesiswaan', 'Administrasi Kesiswaan TU', `${siswaAktifAll().length} siswa aktif · ${sisKurang} data belum lengkap · ${live('mutasi').length} mutasi tercatat`, '<a class="btn sm pri" href="#tu-siswa">Buka administrasi siswa</a>', 'c-blue')}
    ${kartu('dapodik', 'Operator Dapodik', `<b>${isuBuka}</b> temuan perlu diperbaiki dari ${isu.length} pemeriksaan`, '<a class="btn sm pri" href="#dapodik-op">Buka pemeriksaan data</a>', 'c-mint')}
    ${kartu('bos', 'Operator BOS', 'Pengelolaan BOS berada di menu BOS (Bendahara). Tidak diduplikasi di TU.', '<a class="btn sm" href="#b-bos">Buka menu BOS</a>', 'c-peach')}
    ${kartu('bop', 'Operator BOP', 'Pengelolaan BOP mengikuti menu BOS/BOP yang sama (Bendahara).', '<a class="btn sm" href="#b-bos">Buka menu BOS/BOP</a>', 'c-peach')}
    ${kartu('persuratan', 'Persuratan & pengarsipan', `${suratBln} surat bulan ini · <b>${dispBuka}</b> disposisi belum selesai`, '<div class="btns"><a class="btn sm pri" href="#persuratan">Persuratan</a><a class="btn sm" href="#template">Template</a></div>', 'c-pink')}
   </div>
   ${isKoordTU() || can('config') ? `<h3 style="margin:16px 0 6px">Penugasan subbidang TU</h3><p class="small mut">Staf TU hanya mendapat bidang yang dicentang. Koordinator mendapat semua bidang. Setelah diatur, hak akses (termasuk data gaji yang rahasia) diperiksa di server sesuai penugasan.${can('config') ? '' : ' Penyimpanan butuh Admin/Kepala Sekolah.'}</p>
    <label class="f" style="max-width:320px">Koordinator TU<select id="tdK"><option value="">—</option>${tuUsers.map(u => `<option value="${esc(u.id)}" ${c.koordinator === u.id ? 'selected' : ''}>${esc(u.nama)}</option>`).join('')}</select></label>
    <div class="scroll" style="margin-top:8px"><table><thead><tr><th>Petugas TU</th>${SUB_TU.map(([, l]) => `<th class="small">${esc(l)}</th>`).join('')}</tr></thead><tbody>${tuUsers.map(u => `<tr><td>${esc(u.nama)}</td>${SUB_TU.map(([k]) => `<td class="c"><input type="checkbox" data-st="${esc(u.id)}" data-k="${k}" ${(tugas[u.id] || []).includes(k) ? 'checked' : ''} ${can('config') ? '' : 'disabled'}></td>`).join('')}</tr>`).join('') || `<tr><td colspan="${SUB_TU.length + 1}" class="mut">Belum ada akun berperan TU.</td></tr>`}</tbody></table></div>
    ${can('config') ? '<button class="btn pri" id="tdS" style="margin-top:8px">Simpan penugasan</button>' : ''}` : ''}</div>`;
  $('#tdS') && ($('#tdS').onclick = () => { const t = {}; $$('[data-st]:checked').forEach(c2 => (t[c2.dataset.st] = t[c2.dataset.st] || []).push(c2.dataset.k)); simpanBaris('config', [{ id: 'subTU', value: JSON.stringify({ koordinator: $('#tdK').value, tugas: t }) }], 'penugasan subbidang TU'); render(); toast('Tersimpan', true); });
};

/* ---------- Operator Dapodik: pemeriksaan data (tanpa sinkronisasi langsung ke server Dapodik) ---------- */
function statusIsu(id) { const r = live('dapodikCek').find(x => x.id === id); return r || { status: 'Perlu diperbaiki', catatan: '' }; }
function cekDapodik() {
  const out = [], S1 = siswaAktifAll(), add = (id, grup, siapa, masalah, buka) => out.push({ id, grup, siapa, masalah, buka });
  const dup = (L, f) => { const m = {}; L.forEach(x => { const v = String(x[f] || '').replace(/\s/g, ''); if (v) (m[v] = m[v] || []).push(x); }); return Object.values(m).filter(a => a.length > 1); };
  S1.forEach(s => { if (!s.nisn) add('s|nisn|' + s.id, 'Siswa', s.nama + ' · ' + (s.kelas || ''), 'NISN kosong', 'siswa');
    else if (!/^\d{10}$/.test(String(s.nisn).trim())) add('s|nisnf|' + s.id, 'Siswa', s.nama, `Format NISN tidak 10 digit (${s.nisn})`, 'siswa');
    const k = [['tglLahir', 'tanggal lahir'], ['tempatLahir', 'tempat lahir'], ['jk', 'jenis kelamin'], ['agama', 'agama'], ['ortu', 'nama orang tua']].filter(([f]) => !s[f]).map(x => x[1]);
    if (k.length) add('s|data|' + s.id, 'Siswa', s.nama + ' · ' + (s.kelas || ''), 'Belum diisi: ' + k.join(', '), 'siswa');
    if (!s.kelas) add('s|rombel|' + s.id, 'Rombel', s.nama, 'Siswa aktif belum masuk rombel', 'rombel');
    if (s.tglLahir) { const u = (new Date() - new Date(s.tglLahir + 'T00:00:00')) / 3.156e10; if (u < 10 || u > 18) add('s|usia|' + s.id, 'Siswa', s.nama, `Usia tidak wajar (${u.toFixed(1)} th) — periksa tanggal lahir`, 'siswa'); } });
  dup(S1, 'nisn').forEach(a => add('s|dupnisn|' + a[0].nisn, 'Data ganda', a.map(x => x.nama).join(' / '), 'NISN sama: ' + a[0].nisn, 'siswa'));
  dup(S1, 'nis').forEach(a => add('s|dupnis|' + a[0].nis, 'Data ganda', a.map(x => x.nama).join(' / '), 'NIS sama: ' + a[0].nis, 'siswa'));
  const nmT = {}; S1.forEach(s => { const k = normCari(s.nama) + '|' + (s.tglLahir || ''); (nmT[k] = nmT[k] || []).push(s); }); Object.values(nmT).filter(a => a.length > 1).forEach(a => add('s|dupnama|' + a.map(x => x.id).join('-'), 'Data ganda', a.map(x => `${x.nama} (${x.kelas || '-'})`).join(' / '), 'Nama & tanggal lahir sama — kemungkinan data ganda', 'siswa'));
  const P = pegSemua(); P.forEach(g => { const asn = /PNS|PPPK|CPNS/i.test(g.status || ''), nip = String(g.nip || '').replace(/\s/g, '');
    if (asn && !nip) add('p|nip|' + g.id, 'Pegawai', g.nama, 'Status ASN tetapi NIP kosong', 'guru');
    if (nip && !/^\d{18}$/.test(nip)) add('p|nipf|' + g.id, 'Pegawai', g.nama, `Format NIP bukan 18 digit (${g.nip})`, 'guru');
    if (nip.length === 18 && g.tglLahir && nip.slice(0, 8) !== g.tglLahir.replace(/-/g, '')) add('p|niplahir|' + g.id, 'Pegawai', g.nama, 'Tanggal lahir tidak sesuai 8 digit awal NIP', 'guru');
    if (nip.length === 18 && g.jk && ({ 1: 'L', 2: 'P' }[nip[14]] || g.jk) !== g.jk) add('p|nipjk|' + g.id, 'Pegawai', g.nama, 'Jenis kelamin tidak sesuai digit ke-15 NIP', 'guru');
    const k = [['tglLahir', 'tanggal lahir'], ['jk', 'L/P'], ['pendidikan', 'ijazah'], ['nuptk', 'NUPTK']].filter(([f]) => !g[f] && !(f === 'nuptk' && g.jenis === 'Tendik')).map(x => x[1]);
    if (k.length) add('p|data|' + g.id, 'Pegawai', g.nama, 'Belum diisi: ' + k.join(', '), 'guru'); });
  dup(P, 'nip').forEach(a => add('p|dupnip|' + a[0].nip, 'Data ganda', a.map(x => x.nama).join(' / '), 'NIP sama: ' + a[0].nip, 'guru'));
  const M = kelasMap(); live('rombel').filter(r => r.tp === tpAktif()).forEach(r => { if (!r.waliId) add('r|wali|' + r.id, 'Rombel', r.nama, 'Rombel belum punya wali kelas', 'rombel'); const n = (M[r.nama] || []).length; if (!n) add('r|kosong|' + r.id, 'Rombel', r.nama, 'Rombel tanpa anggota siswa', 'rombel'); else if (n > 32) add('r|besar|' + r.id, 'Rombel', r.nama, `Jumlah siswa ${n} melebihi 32 (standar rombel SMP)`, 'rombel'); });
  const rb = new Set(live('rombel').filter(r => r.tp === tpAktif()).map(r => r.nama)); Object.keys(M).filter(k => !rb.has(k)).forEach(k => add('r|takada|' + k, 'Rombel', k, 'Kelas pada data siswa tidak ada di daftar rombel tahun ini', 'rombel'));
  return out;
}
VIEWS['dapodik-op'] = el => {
  if (perluGS(el, 'dapodikCek')) return;
  if (!bisaSub('dapodik')) { el.innerHTML = '<div class="sheet"><p class="mut">Menu ini untuk Operator Dapodik (penugasan di Dasbor Koordinator TU).</p></div>'; return; }
  const I = cekDapodik(), f = LS.get('dpF', 'buka'), g = LS.get('dpG', ''), st = x => statusIsu(x.id).status, buka = I.filter(x => !['Sudah diperbaiki', 'Diabaikan'].includes(st(x)));
  const L = I.filter(x => (f === 'semua' || (f === 'buka' ? buka.includes(x) : st(x) === f)) && (!g || x.grup === g)), grup = [...new Set(I.map(x => x.grup))];
  const riw = live('dapodikCek').slice().sort((a, b) => String(b.waktu).localeCompare(a.waktu)).slice(0, 30);
  el.innerHTML = `<div class="sheet"><span class="pill">Operator Dapodik</span><p class="small mut" style="margin:6px 0">Pemeriksaan kelengkapan & konsistensi data di LIMATA sebelum diperbarui di aplikasi Dapodik. <b>Tidak ada sinkronisasi langsung</b> ke server Dapodik (butuh API & otorisasi resmi). Untuk membandingkan dengan file unduhan Dapodik, pakai fitur Dapodik di menu Siswa.</p>
   <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:8px 0">${[['Perlu diperbaiki', buka.length], ['Sudah diperbaiki', I.filter(x => st(x) === 'Sudah diperbaiki').length], ['Diabaikan', I.filter(x => st(x) === 'Diabaikan').length], ['Total temuan', I.length]].map(([a, b]) => `<div class="stat"><b>${b}</b><span>${a.toLowerCase()}</span></div>`).join('')}</div>
   <div class="row" style="gap:8px;flex-wrap:wrap;align-items:end"><label class="f">Tampilkan<select id="dpF">${optHtml([['buka', 'Perlu diperbaiki'], ['Sudah diperbaiki', 'Sudah diperbaiki'], ['Diabaikan', 'Diabaikan'], ['semua', 'Semua']], f)}</select></label><label class="f">Kelompok<select id="dpG">${optHtml([['', 'Semua'], ...grup.map(x => [x, x])], g)}</select></label><button class="btn" id="dpX">Ekspor daftar perbaikan (Excel)</button><a class="btn" href="#siswa">Bandingkan file Dapodik</a></div>
   <div class="scroll" style="max-height:52vh;margin-top:8px"><table><thead><tr><th>Kelompok</th><th>Data</th><th>Temuan</th><th>Status</th><th>Catatan</th><th></th></tr></thead><tbody>
   ${L.slice(0, 400).map(x => { const s = statusIsu(x.id); return `<tr><td class="small">${esc(x.grup)}</td><td><b>${esc(x.siapa)}</b></td><td class="small">${esc(x.masalah)}</td><td><select data-ds="${esc(x.id)}">${optHtml(['Perlu diperbaiki', 'Sedang diperbaiki', 'Sudah diperbaiki', 'Diabaikan'], s.status)}</select></td><td><input data-dc="${esc(x.id)}" value="${esc(s.catatan || '')}" placeholder="catatan…" style="min-width:140px"></td><td><a class="btn sm" href="#${x.buka}">Buka data</a></td></tr>`; }).join('') || '<tr><td colspan="6" class="mut">Tidak ada temuan. 👍</td></tr>'}</tbody></table></div>
   ${riw.length ? `<details style="margin-top:10px"><summary class="small">Riwayat pembaruan (${riw.length} terakhir)</summary><table class="small">${riw.map(r => `<tr><td>${esc(r.waktu)}</td><td>${esc(r.oleh)}</td><td>${esc(r.id)}</td><td>${esc(r.status)}</td><td>${esc(r.catatan || '')}</td></tr>`).join('')}</table></details>` : ''}</div>`;
  $('#dpF').onchange = e => { LS.set('dpF', e.target.value); render(); }; $('#dpG').onchange = e => { LS.set('dpG', e.target.value); render(); };
  const simpan = (id, ubah) => { const s = Object.assign({ id, status: 'Perlu diperbaiki', catatan: '', oleh: S.nama, waktu: '', hapus: '' }, live('dapodikCek').find(x => x.id === id) || {}, ubah); simpanBaris('dapodikCek', [s], 'status temuan Dapodik'); };
  el.querySelectorAll('[data-ds]').forEach(s => s.onchange = () => { simpan(s.dataset.ds, { status: s.value }); render(); });
  el.querySelectorAll('[data-dc]').forEach(i => i.onchange = () => simpan(i.dataset.dc, { catatan: i.value.trim() }));
  $('#dpX').onclick = () => { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Kelompok', 'Data', 'Temuan', 'Status', 'Catatan'], ...L.map(x => { const s = statusIsu(x.id); return [x.grup, x.siapa, x.masalah, s.status, s.catatan || '']; })]), 'Perbaikan'); XLSX.writeFile(wb, `Perbaikan_Dapodik_${todayISO()}.xlsx`); };
};
