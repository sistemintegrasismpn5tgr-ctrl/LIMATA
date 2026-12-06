/* ===== Tugas Tambahan: Penilaian Kinerja & Grafik (setara Sistem Wakasek) ===== */
const C_SERI = '#1d6b34', C_BANDING = '#c99a00', C_LAIN = '#c9d2cb', C_TIDAK = '#b42318';
const r1 = v => v == null ? '–' : (Math.round(v * 10) / 10).toLocaleString('id-ID');
const nOrNull = v => { const s = String(v ?? '').trim(); if (s === '') return null; const n = parseFloat(s.replace(',', '.')); return isFinite(n) ? n : null; };
const pkId = gid => gid + '|' + tpAktif() + '|' + semAktif();
/* isi kolom skor: array lama (hasil pindah data) atau {s:[…], c:'catatan'} */
function pkGet(gid) { const r = live('pk').find(x => x.id === pkId(gid)); let s = [], c = ''; if (r) { try { const o = JSON.parse(r.skor || '[]'); if (Array.isArray(o)) s = o; else if (o) { s = o.s || []; c = o.c || ''; } } catch (e) { } } return { rec: r, skor: s, catatan: c }; }
function pkSimpan(gid, ubah) {
  const P = pkGet(gid), o = { s: P.skor.slice(), c: P.catatan }; ubah(o);
  upsertLocal('pk', [Object.assign({ id: pkId(gid), tp: tpAktif(), sem: semAktif(), guruId: gid, hapus: '' }, P.rec || {}, { skor: JSON.stringify(o), hapus: '' })], { undoLabel: 'ubah penilaian ' + userName(gid) });
  toast('Tersimpan', true);
}
/* orang yang dinilai: semua guru + pegawai lain yang punya tugas tambahan */
const pkOrang = () => { const ids = new Set(ttAktif().map(t => t.guruId)); return pegawaiAll().filter(u => (u.jenis || 'Guru') === 'Guru' || ids.has(u.id)); };
/** Rumus mengikuti Sistem Wakasek (file Excel penilaian kinerja). */
function kinerja(gid) {
  const R = REF(), ts = ttAktif().filter(t => t.guruId === gid), P0 = pkGet(gid), b = nNum(R.bobotAspek) / 100;
  const sk = R.aspek.map((_, i) => nOrNull(P0.skor[i])).filter(v => v != null);
  const rata = sk.length ? Math.round(sk.reduce((a, c) => a + c, 0) / sk.length * 100) / 100 : null;
  const nAspek = rata == null ? null : Math.round(rata / 5 * 1000) / 10;
  const O = ts.length, P = ts.filter(t => t.berperan === 'Ya' || (!t.berperan && nNum(t.nilai) > 0)).length, Q = ts.filter(t => t.berperan === 'Tidak').length, Rb = O - P - Q;
  const pct = P + Q ? P / (P + Q) : null;
  const dn = ts.filter(t => t.berperan !== 'Tidak' && nNum(t.nilai) > 0), sum = dn.reduce((a, t) => a + nNum(t.nilai), 0);
  const nPel = dn.length + Q ? Math.round(sum / ((dn.length + Q) * 5) * 1000) / 10 : null;
  const akhir = nAspek == null && nPel == null ? null : nAspek == null ? nPel : nPel == null ? nAspek : Math.round((nAspek * b + nPel * (1 - b)) * 10) / 10;
  const pan = ts.filter(isPanitia), pY = pan.filter(t => t.berperan === 'Ya').length, pT = pan.filter(t => t.berperan === 'Tidak').length, pn = pan.filter(t => nNum(t.nilai) > 0);
  return { ts, O, P, Q, R: Rb, pct, nPel, rata, nAspek, akhir, skor: P0.skor, catatan: P0.catatan, jTT: ts.filter(t => !isPanitia(t)).length, jPan: pan.length, pY, pT, pPct: pY + pT ? pY / (pY + pT) : null, pRata: pn.length ? Math.round(pn.reduce((a, t) => a + nNum(t.nilai), 0) / pn.length * 100) / 100 : null };
}
const predTT = v => v == null ? ['', ''] : v >= 91 ? ['Sangat Baik', 'ok'] : v >= 76 ? ['Baik', 'ok'] : v >= 61 ? ['Cukup', 'wait'] : ['Kurang', 'no'];
const fitNama = (nm, max, pt) => { nm = String(nm || ''); return nm.length > max ? `<span style="font-size:${Math.max(5, pt * max / nm.length).toFixed(1)}pt">${esc(nm)}</span>` : esc(nm); };
const pctTxt = v => v == null ? '' : Math.round(v * 100) + '%';

function ttKinerja(el, w) {
  w = w && can('pk');
  const R = REF(), sub = LS.get('ttKs', 'nilai'), gs = pkOrang(), K = gs.map(g => [g, kinerja(g.id)]);
  const dinilai = K.filter(x => x[1].akhir != null), avg = dinilai.length ? dinilai.reduce((a, x) => a + x[1].akhir, 0) / dinilai.length : null;
  const dist = ['Sangat Baik', 'Baik', 'Cukup', 'Kurang'].map(p => [p, dinilai.filter(x => predTT(x[1].akhir)[0] === p).length]);
  const head = `<div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:12px">
    <div class="stat"><b>${dinilai.length} <small class="mut">/ ${gs.length}</small></b><span>sudah dinilai</span></div>
    <div class="stat"><b>${r1(avg)}</b><span>rata-rata nilai akhir</span></div>
    <div class="stat"><b>${dinilai.length ? r1(Math.max(...dinilai.map(x => x[1].akhir))) : '–'}</b><span>nilai tertinggi</span></div>
    <div class="stat"><span style="display:flex;flex-wrap:wrap;gap:4px">${dist.map(([p, n]) => `<span class="tag ${predTT(p === 'Sangat Baik' ? 95 : p === 'Baik' ? 80 : p === 'Cukup' ? 65 : 0)[1]}">${p} ${n}</span>`).join('')}</span><span>sebaran predikat</span></div></div>
   <div class="row" style="justify-content:space-between;margin-bottom:10px"><div class="chips" id="ksT">${[['nilai', 'Nilai per orang'], ['matriks', 'Matriks kepanitiaan']].map(([k, t]) => `<button class="chip ${sub === k ? 'on' : ''}" data-k="${k}">${t}</button>`).join('')}</div>
    <div class="btns"><span class="small mut">Nilai akhir = ${R.bobotAspek}% aspek + ${100 - nNum(R.bobotAspek)}% pelaksanaan tugas</span><button class="btn sm" id="ksX">Unduh Excel</button><button class="btn sm" id="ksP">Cetak rekap (F4)</button></div></div>`;
  const bind = () => { $('#ksT').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { LS.set('ttKs', b.dataset.k); render(); } }; $('#ksX').onclick = kinerjaExcel; $('#ksP').onclick = () => pratinjau('Rekap Penilaian Kinerja Tugas Tambahan', [gRekapKinerja()], { xlsx: kinerjaExcel }); };
  if (sub === 'matriks') {
    const pj = uniq([...(R.jenis['Kepanitiaan'] || []), ...ttAktif().filter(t => t.kategori === 'Kepanitiaan').map(t => t.jenis)]), KP = K.filter(([, k]) => k.jPan);
    el.innerHTML = head + `<p class="small mut">Angka = nilai 1–5 · <b style="color:var(--bad)">T</b> = tidak berperan · ✓ = anggota belum dinilai · kosong = bukan anggota. Nilai diisi di tab Input Tugas.</p>
     <div class="scroll" style="max-height:62vh"><table><thead><tr><th>Nama</th><th class="c">Berperan</th><th class="c">Tidak</th><th class="c">%</th><th class="c">Rata²</th>${pj.map(j => `<th class="c" style="white-space:normal;min-width:70px;font-size:.78rem">${esc(j)}</th>`).join('')}</tr></thead><tbody>
     ${KP.map(([g, k]) => `<tr><td style="min-width:190px"><b>${esc(g.nama)}</b></td><td class="c">${k.pY}</td><td class="c">${k.pT}</td><td class="c">${pctTxt(k.pPct)}</td><td class="c">${k.pRata ?? ''}</td>${pj.map(j => { const t = k.ts.find(x => x.kategori === 'Kepanitiaan' && x.jenis === j); if (!t) return '<td></td>'; if (t.berperan === 'Tidak') return '<td class="c" style="color:var(--bad);font-weight:700">T</td>'; return `<td class="c">${nNum(t.nilai) > 0 ? `<b>${esc(t.nilai)}</b>` : '<span class="mut">✓</span>'}</td>`; }).join('')}</tr>`).join('') || `<tr><td colspan="${5 + pj.length}" class="mut">Belum ada anggota kepanitiaan.</td></tr>`}</tbody></table></div>`;
    bind(); return;
  }
  const o = v => ['', '5', '4', '3', '2', '1'].map(x => `<option value="${x}" ${String(v ?? '') === x ? 'selected' : ''}>${x || '—'}</option>`).join('');
  el.innerHTML = head + `<p class="small mut">Isi ${R.aspek.length} aspek (skala 1–5: 5 Sangat Baik · 4 Baik · 3 Cukup · 2 Kurang · 1 Sangat Kurang) per orang. Tersimpan otomatis. Kolom pelaksanaan tugas dihitung dari isian <b>Berperan</b> dan <b>Nilai</b> di tab Input Tugas: tugas "Tidak" berperan dihitung 0, yang belum dinilai tidak dihitung. Aspek dan bobot bisa diubah di tab Referensi.</p>
   <div class="scroll" style="max-height:62vh"><table><thead><tr><th>Nama</th><th class="c">Tugas</th><th class="c">Panitia</th>${R.aspek.map(a => `<th class="c" style="white-space:normal;min-width:78px;font-size:.78rem">${esc(a)}</th>`).join('')}<th class="c">Rata²</th><th class="c">Nilai aspek</th><th class="c">Jml tugas</th><th class="c">Jalan</th><th class="c">Tidak</th><th class="c">Belum</th><th class="c">% jalan</th><th class="c">Nilai pelak&shy;sanaan</th><th class="c">Nilai akhir</th><th>Predikat</th><th>Catatan</th></tr></thead><tbody>
   ${K.map(([g, k]) => { const p = predTT(k.akhir); return `<tr><td style="min-width:190px"><b>${esc(g.nama)}</b></td><td class="c">${k.jTT}</td><td class="c">${k.jPan}</td>${R.aspek.map((_, i) => `<td class="c">${w ? `<select data-pk="${esc(g.id)}" data-i="${i}" style="min-height:32px;padding:2px 4px">${o(k.skor[i])}</select>` : esc(k.skor[i] ?? '')}</td>`).join('')}
    <td class="c">${k.rata ?? ''}</td><td class="c">${k.nAspek ?? ''}</td><td class="c">${k.O}</td><td class="c">${k.P}</td><td class="c">${k.Q || ''}</td><td class="c">${k.R || ''}</td><td class="c">${pctTxt(k.pct)}</td><td class="c">${k.nPel ?? ''}</td><td class="c"><b>${k.akhir ?? ''}</b></td><td>${p[0] ? `<span class="tag ${p[1]}">${p[0]}</span>` : ''}</td>
    <td>${w ? `<input data-pc="${esc(g.id)}" value="${esc(k.catatan)}" style="width:170px;min-height:32px">` : esc(k.catatan)}</td></tr>`; }).join('') || '<tr><td colspan="20" class="mut">Belum ada data guru.</td></tr>'}</tbody></table></div>`;
  bind();
  if (!w) return;
  el.querySelectorAll('[data-pk]').forEach(s => s.onchange = () => { pkSimpan(s.dataset.pk, x => { x.s[+s.dataset.i] = s.value === '' ? '' : Number(s.value); }); render(); });
  el.querySelectorAll('[data-pc]').forEach(i => i.onchange = () => pkSimpan(i.dataset.pc, x => { x.c = i.value.trim(); }));
}
function kinerjaExcel() {
  const R = REF(), rows = pkOrang().map((g, i) => { const k = kinerja(g.id); return [i + 1, g.nama, g.nip || '', k.jTT, k.jPan, ...R.aspek.map((_, j) => k.skor[j] ?? ''), k.rata ?? '', k.nAspek ?? '', predTT(k.nAspek)[0], k.O, k.P, k.Q, k.R, pctTxt(k.pct), k.nPel ?? '', k.akhir ?? '', predTT(k.akhir)[0], k.catatan]; });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['PENILAIAN KINERJA TUGAS TAMBAHAN · TP ' + tpAktif() + ' · Semester ' + semAktif()], [`Nilai akhir = ${R.bobotAspek}% nilai aspek + ${100 - nNum(R.bobotAspek)}% nilai pelaksanaan tugas`], [],
    ['No', 'Nama', 'NIP', 'Jml Tugas Tambahan', 'Jml Kepanitiaan', ...R.aspek, 'Rata-rata', 'Nilai Aspek', 'Predikat Aspek', 'Jumlah Tugas', 'Dijalankan', 'Tidak Dijalankan', 'Belum Dinilai', '% Dijalankan', 'Nilai Pelaksanaan', 'Nilai Akhir Utuh', 'Predikat Akhir', 'Catatan'], ...rows]), 'Penilaian Kinerja');
  const det = [['Nama', 'Kategori', 'Tugas', 'Peran', 'Berperan', 'Nilai (1-5)']]; pkOrang().forEach(g => kinerja(g.id).ts.forEach(t => det.push([g.nama, t.kategori, t.jenis, t.peran, t.berperan, t.nilai])));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(det), 'Rincian per tugas');
  saveFile(`Penilaian Kinerja Tugas Tambahan ${tpAktif().replace('/', '-')} ${semAktif()}.xlsx`, xlsxBlob(wb));
}
function gRekapKinerja() {
  const R = REF(), gs = pkOrang().map(g => [g, kinerja(g.id)]).filter(([, k]) => k.akhir != null || k.O);
  const waka = ttAktif().find(t => t.kategori === 'Wakil Kepala Sekolah' && /kurikulum|akademik/i.test(t.jenis)), wk = waka ? (S.d.users || []).find(u => u.id === waka.guruId) || {} : {};
  const nA = R.aspek.length;
  return halaman(`${kopImg()}<p class="jd">REKAP PENILAIAN KINERJA TUGAS TAMBAHAN</p><p class="jd">${esc(String(cfg('sekolah') || '').toUpperCase())}</p><p class="jd">${judulTP()} · SEMESTER ${esc(String(semAktif()).toUpperCase())}</p><div style="height:6px"></div>
   <table class="t kn"><colgroup><col style="width:8mm"><col style="width:58mm"><col style="width:13mm"><col style="width:12mm">${R.aspek.map(() => '<col>').join('')}<col style="width:12mm"><col style="width:13mm"><col style="width:13mm"><col style="width:15mm"><col style="width:13mm"><col style="width:22mm"></colgroup>
   <thead><tr><th rowspan="2">No</th><th rowspan="2">NAMA / NIP</th><th rowspan="2">TUGAS</th><th rowspan="2">PANI&shy;TIA</th><th colspan="${nA}">ASPEK PENILAIAN (1–5)</th><th rowspan="2">RATA²</th><th rowspan="2">NILAI ASPEK</th><th rowspan="2">% JALAN</th><th rowspan="2">NILAI PELAK&shy;SANAAN</th><th rowspan="2">NILAI AKHIR</th><th rowspan="2">PREDIKAT</th></tr>
   <tr>${R.aspek.map(a => `<th style="font-weight:normal">${esc(a)}</th>`).join('')}</tr></thead><tbody>
   ${gs.map(([g, k], i) => `<tr><td class="c">${i + 1}</td><td class="nm">${fitNama(g.nama, 34, 9)}<br><span class="np">NIP. ${esc(g.nip || '-')}</span></td><td class="c">${k.jTT}</td><td class="c">${k.jPan}</td>${R.aspek.map((_, j) => `<td class="c">${esc(k.skor[j] ?? '')}</td>`).join('')}<td class="c">${k.rata ?? ''}</td><td class="c">${k.nAspek ?? ''}</td><td class="c">${pctTxt(k.pct)}</td><td class="c">${k.nPel ?? ''}</td><td class="c"><b>${k.akhir ?? ''}</b></td><td class="c">${predTT(k.akhir)[0]}</td></tr>`).join('') || `<tr><td colspan="${10 + nA}" class="c">Belum ada penilaian</td></tr>`}</tbody></table>
   <p style="font-size:9pt;margin-top:4px">Nilai akhir = ${esc(R.bobotAspek)}% nilai aspek + ${100 - nNum(R.bobotAspek)}% nilai pelaksanaan tugas. Predikat: ≥ 91 Sangat Baik · 76–90,9 Baik · 61–75,9 Cukup · &lt; 61 Kurang.</p>
   ${ttdDua('Mengetahui,<br>Kepala Sekolah,', cfg('kepsek'), cfg('nipKepsek'), `${esc(cfg('kota') || 'Tangerang')}, ${tglHariIni()}<br>Wakil Kepala Sekolah Bid. Kurikulum,`, wk.nama, wk.nip)}`, true);
}

function ttGrafik(el) {
  const gs = pkOrang(); if (!gs.length) { el.innerHTML = '<p class="mut">Belum ada data guru.</p>'; return; }
  let gid = LS.get('ttG', ''); if (!gs.some(x => x.id === gid)) gid = gs[0].id; const g = gs.find(x => x.id === gid), by = LS.get('ttBy', 'total');
  const B = {}; hitungBeban().forEach(b => B[b.g.id] = b.total);
  const tsOf = id => ttAktif().filter(t => t.guruId === id);
  const M = { total: ['Total tugas', x => tsOf(x.id).length], tt: ['Tugas tambahan', x => tsOf(x.id).filter(t => !isPanitia(t)).length], pan: ['Kepanitiaan & tim', x => tsOf(x.id).filter(isPanitia).length], beban: ['Beban kerja (jam)', x => B[x.id] ?? null], akhir: ['Nilai akhir', x => kinerja(x.id).akhir] };
  if (!M[by]) LS.set('ttBy', 'total');
  const f = (M[by] || M.total)[1], vals = gs.map(x => ({ g: x, v: f(x) })), ok = vals.filter(x => x.v != null), mine = vals.find(x => x.g.id === g.id).v;
  const avg = ok.length ? ok.reduce((a, x) => a + x.v, 0) / ok.length : null, mx = ok.length ? Math.max(...ok.map(x => x.v)) : 0;
  const sorted = [...vals].sort((a, b) => (b.v ?? -1) - (a.v ?? -1)), rank = mine == null ? null : sorted.filter(x => x.v != null && x.v > mine).length + 1;
  const stat = Object.entries(M).filter(([k]) => k !== 'akhir').map(([, [l, fn]]) => { const v = gs.map(fn).filter(x => x != null); return [l, fn(g) ?? 0, v.length ? v.reduce((a, c) => a + c, 0) / v.length : 0, v.length ? Math.max(...v) : 0, v.length ? Math.min(...v) : 0]; });
  const k = kinerja(g.id), lbl = (M[by] || M.total)[0];
  const pertugas = k.ts.map(t => { const grup = isPanitia(t), rekan = ttAktif().filter(x => x.guruId !== g.id && (grup ? x.jenis === t.jenis : x.kategori === t.kategori) && x.berperan !== 'Tidak' && nNum(x.nilai) > 0);
    const ra = rekan.length ? rekan.reduce((a, x) => a + nNum(x.nilai), 0) / rekan.length : null, st = t.berperan === 'Tidak' ? 'Tidak berperan' : nNum(t.nilai) > 0 ? 'Dinilai' : 'Belum dinilai';
    return { t, v: t.berperan === 'Tidak' ? 0 : nNum(t.nilai) || null, ra, st, cmp: grup ? 'rekan sepanitia/tim' : 'sesama ' + t.kategori }; });
  const sw = c => `<span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${c};margin-right:5px"></span>`;
  const seg = [[k.P, C_SERI, 'Dijalankan'], [k.Q, C_TIDAK, 'Tidak dijalankan'], [k.R, C_LAIN, 'Belum dinilai']];
  const hbar = (rows, max, avg) => `<div style="display:grid;grid-template-columns:minmax(120px,240px) 1fr 48px;gap:3px 10px;align-items:center;font-size:.8rem">${rows.map(r => `<div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${r.hl ? 'font-weight:700' : ''}" title="${esc(r.label)}">${esc(r.label)}</div>
    <div style="position:relative;height:14px"><div style="height:100%;width:${max && r.val != null ? Math.max(r.val > 0 ? 1.5 : 0, r.val / max * 100) : 0}%;background:${r.hl ? C_BANDING : C_LAIN};border-radius:0 4px 4px 0"></div>${avg != null && max ? `<div style="position:absolute;top:-2px;bottom:-2px;left:${avg / max * 100}%;border-left:2px dashed var(--ink)"></div>` : ''}</div>
    <div class="c" style="${r.hl ? 'font-weight:700' : ''}">${r1(r.val)}</div>`).join('')}</div>`;
  el.innerHTML = `<div class="row" style="margin-bottom:12px"><label class="f">Nama<select id="grG">${optHtml(gs.map(x => [x.id, x.nama]), g.id)}</select></label><label class="f">Bandingkan berdasarkan<select id="grBy">${optHtml(Object.entries(M).map(([kk, [l]]) => [kk, l]), M[by] ? by : 'total')}</select></label></div>
   <div class="grid2">
    <div class="card" style="--c:#fff;--cd:var(--line)"><b style="font-size:1.05rem">${esc(g.nama)}</b>
     <div class="scroll"><table style="margin-top:8px"><thead><tr><th>Ukuran</th><th class="c">Orang ini</th><th class="c">Rata-rata</th><th class="c">Tertinggi</th><th class="c">Terendah</th></tr></thead><tbody>${stat.map(s => `<tr><td>${s[0]}</td><td class="c"><b>${r1(s[1])}</b></td><td class="c">${r1(s[2])}</td><td class="c">${r1(s[3])}</td><td class="c">${r1(s[4])}</td></tr>`).join('')}</tbody></table></div>
     <p style="margin:10px 0 0">${lbl}: <b>${mine == null ? 'belum ada' : r1(mine)}</b>${mine != null && avg != null ? ` · rata-rata ${r1(avg)} · peringkat <b>${rank}</b> dari ${ok.length} · <span class="tag ${mine >= avg ? 'ok' : 'wait'}">${mine > avg ? 'Di atas' : mine < avg ? 'Di bawah' : 'Sama dengan'} rata-rata</span>` : ''}</p></div>
    <div class="card" style="--c:#fff;--cd:var(--line)"><b style="font-size:1.05rem">Efektivitas pelaksanaan tugas</b>
     ${k.O ? `<div style="display:flex;height:22px;gap:2px;border-radius:6px;overflow:hidden;margin:10px 0 8px">${seg.filter(x => x[0]).map(x => `<div title="${x[2]}: ${x[0]}" style="flex:${x[0]};background:${x[1]}"></div>`).join('')}</div>
     <div class="small" style="display:flex;gap:14px;flex-wrap:wrap">${seg.map(x => `<span>${sw(x[1])}${x[2]} <b>${x[0]}</b></span>`).join('')}</div>
     <div class="grid2" style="grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px"><div class="stat"><b>${k.pct == null ? '–' : pctTxt(k.pct)}</b><span>dijalankan (dari yang sudah dinilai)</span></div><div class="stat"><b>${k.nPel ?? '–'}</b><span>nilai pelaksanaan</span></div><div class="stat"><b>${k.akhir ?? '–'}</b><span>${k.akhir != null ? `nilai akhir · <span class="tag ${predTT(k.akhir)[1]}">${predTT(k.akhir)[0]}</span>` : 'nilai akhir · belum dinilai'}</span></div></div>` : '<p class="mut">Belum punya tugas tambahan.</p>'}</div></div>
   <div class="card" style="--c:#fff;--cd:var(--line);margin-top:12px"><b style="font-size:1.05rem">Nilai tiap tugas</b> <span class="small mut">dibandingkan rata-rata rekan</span>
    ${pertugas.length ? `<div class="small" style="display:flex;gap:14px;margin:8px 0">${`<span>${sw(C_SERI)}${esc(g.nama)}</span><span>${sw(C_BANDING)}Rata-rata rekan</span>`}</div>
    <div style="display:grid;grid-template-columns:minmax(140px,280px) 1fr 160px;gap:6px 12px;align-items:center;font-size:.8rem">${pertugas.map(p => `<div>${esc(ttLabel(p.t))}<div class="mut" style="font-size:.72rem">vs ${esc(p.cmp)}</div></div>
     <div><div title="${esc(g.nama)}: ${p.v ?? '–'}" style="height:9px;width:${(p.v || 0) / 5 * 100}%;background:${C_SERI};border-radius:0 4px 4px 0;margin-bottom:2px"></div><div title="Rata-rata rekan: ${r1(p.ra)}" style="height:9px;width:${(p.ra || 0) / 5 * 100}%;background:${C_BANDING};border-radius:0 4px 4px 0"></div></div>
     <div><b>${p.v ?? '–'}</b> <span class="mut">/ ${r1(p.ra)}</span> <span class="tag ${p.st === 'Dinilai' ? 'ok' : p.st === 'Tidak berperan' ? 'no' : ''}">${p.st}</span></div>`).join('')}</div>
    <p class="small mut" style="margin:6px 0 0">Skala 1–5. Panjang batang penuh = 5.</p>` : '<p class="mut">Belum ada tugas.</p>'}</div>
   <div class="card" style="--c:#fff;--cd:var(--line);margin-top:12px"><b style="font-size:1.05rem">Perbandingan dengan semua</b> <span class="small mut">${lbl} · garis putus-putus = rata-rata</span><div style="margin-top:8px;max-height:60vh;overflow:auto">${hbar(sorted.map(x => ({ label: x.g.nama, val: x.v, hl: x.g.id === g.id })), mx, avg)}</div></div>`;
  $('#grG').onchange = e => { LS.set('ttG', e.target.value); render(); };
  $('#grBy').onchange = e => { LS.set('ttBy', e.target.value); render(); };
}
