/* ===== Siswa: tab Rapor Pelengkap (cover), Daftar nama & absensi, Rekap ===== */
const ROMAWI = { 7: 'VII', 8: 'VIII', 9: 'IX' };
const tingkatOf = k => +((String(k).match(/^[789]/) || [0])[0]);
const kelasTeks = k => { const t = tingkatOf(k); return t ? ROMAWI[t] + ' ' + String(k).slice(1).trim() : String(k); };
const siswaAktifAll = () => live('siswa').filter(s => (s.status || 'Aktif') === 'Aktif');
function kelasMap() { const m = {}; siswaAktifAll().filter(s => s.kelas).forEach(s => (m[s.kelas] = m[s.kelas] || []).push(s)); Object.values(m).forEach(a => a.sort(urutNama)); return m; }
const kelasAll = () => Object.keys(kelasMap()).sort(sortKelas);
function waliOf(k) { const r = live('rombel').find(r => r.tp === tpAktif() && r.nama === k); return (r && (S.d.users || []).find(u => u.id === r.waliId)) || null; }
/* lingkup: 'all' | 't7' | 'k:7A' → daftar nama kelas */
function lingkup(v) { const all = kelasAll(); if (!v || v === 'all') return all; if (/^t[789]$/.test(v)) return all.filter(k => tingkatOf(k) === +v[1]); return all.filter(k => k === v.slice(2)); }
function lingkupOpts(v, semua = true) {
  const all = kelasAll(), n = kelasMap();
  return (semua ? `<option value="all" ${v === 'all' ? 'selected' : ''}>Satu sekolah (semua kelas)</option>` : '') +
    [7, 8, 9].filter(t => all.some(k => tingkatOf(k) === t)).map(t => `<option value="t${t}" ${v === 't' + t ? 'selected' : ''}>Angkatan kelas ${ROMAWI[t]} (semua rombel)</option>`).join('') +
    all.map(k => `<option value="k:${esc(k)}" ${v === 'k:' + k ? 'selected' : ''}>Kelas ${esc(k)} (${n[k].length})</option>`).join('');
}
const lingkupNama = v => v === 'all' ? 'Satu Sekolah' : /^t/.test(v) ? 'Kelas ' + ROMAWI[v[1]] : 'Kelas ' + v.slice(2);
const fnSafe = s => String(s).replace(/[^A-Za-z0-9 _.-]/g, '').replace(/\s+/g, ' ').trim();
const tglPanjang = iso => { if (!iso) return ''; const d = new Date(String(iso).slice(0, 10) + 'T00:00:00'); return isNaN(d) ? iso : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); };
const ttlSiswa = s => [s.tempatLahir, tglPanjang(s.tglLahir)].filter(Boolean).join(', ');
const hitung = ss => { const x = { L: 0, P: 0, n: ss.length, ag: {} }; ss.forEach(s => { if (s.jk === 'L') x.L++; else if (s.jk === 'P') x.P++; const a = s.agama || 'Belum diisi'; x.ag[a] = (x.ag[a] || 0) + 1; }); return x; };
const agamaKol = ss => { const ex = uniq(ss.map(s => s.agama || 'Belum diisi')).filter(a => !AGAMA.includes(a)).sort(); return AGAMA.concat(ex); };
/* nama panjang mengecil sendiri (shrink to fit) */
const fitNm = (nm, max, pt) => { nm = String(nm || '').toUpperCase(); return nm.length > max ? `<span style="font-size:${Math.max(5, pt * max / nm.length).toFixed(1)}pt">${esc(nm)}</span>` : esc(nm); };
const AGM = a => a || '';
const tglHariIni = () => new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

VIEWS.siswa = el => {
  const T = [['data', 'Data Siswa'], ...(has('Admin Sistem','TU','Kesiswaan','Kurikulum','Kepala Sekolah','Wali Kelas') ? [['rpel', 'Cover & Rapor Pelengkap']] : []), ['daftar', 'Daftar Nama & Absensi'], ...(has('Admin Sistem','TU','Kesiswaan','Kurikulum','Kepala Sekolah') ? [['rekap','Rekap']] : [])];
  const saved = LS.get('siswaTab', 'data'), tab = T.some(x=>x[0]===saved)?saved:'data';
  el.innerHTML = `<div class="chips noprint" id="sTab" style="margin-bottom:12px">${T.map(([k, t]) => `<button class="chip ${tab === k ? 'on' : ''}" data-t="${k}">${t}</button>`).join('')}</div><div id="sBody"></div>`;
  $('#sTab').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { LS.set('siswaTab', b.dataset.t); render(); } };
  ({ data: siswaData, rpel: siswaRpel, daftar: siswaDaftar, rekap: siswaRekap })[tab]($('#sBody'));
};

/* ---------- Pratinjau & cetak dokumen HTML (Folio/F4) ---------- */
function pratinjau(judul, pages, { xlsx } = {}) {
  let pv = $('#pv'); if (pv) pv.remove();
  pv = document.createElement('div'); pv.id = 'pv'; pv.className = 'pv';
  pv.innerHTML = `<div class="pvbar"><b>${esc(judul)}</b><span class="mut small">${pages.length} halaman · Folio/F4</span><span style="flex:1"></span>${xlsx ? '<button class="btn sm" id="pvX">Unduh Excel</button>' : ''}<button class="btn pri sm" id="pvP">Cetak / Simpan PDF</button><button class="btn sm" id="pvC">Tutup</button></div>
   <p class="small mut pvtip">Untuk menyimpan sebagai PDF: klik Cetak, lalu pilih tujuan <b>Simpan sebagai PDF</b> dan ukuran kertas <b>F4/Folio</b> (atau 215 × 330 mm), margin <b>Tidak ada</b>, dan hilangkan centang <b>Header dan footer</b> bila masih muncul tanggal/judul di atas kertas.</p>
   <div class="pvpg">${pages.join('')}</div>`;
  const ukuran=pages[0]?.includes('jiPage a3')?'A3':pages.length && pages.every(p=>p.includes('rp-page dk a4'))?'A4':'Folio/F4';
  if(ukuran==='A3') pv.querySelector('.pvtip').textContent='Gunakan kertas A3 mendatar (420 × 297 mm) tanpa margin, header atau footer.';
  if(ukuran==='A4') pv.querySelector('.pvtip').textContent='Gunakan kertas A4, margin tidak ada, dan nonaktifkan header serta footer.';
  document.body.append(pv);
  $('#pvC').onclick = () => pv.remove();
  const box = pv.querySelector('.pvpg'), siap = paginasiSiap(box).then(() => { const n = box.querySelectorAll('.rp-page').length, s = pv.querySelector('.pvbar .mut'); if (s) s.textContent = n + ' halaman · '+ukuran; });
  $('#pvP').onclick = () => siap.then(() => cetakHTML([...box.querySelectorAll('.rp-page')].map(e => e.outerHTML)));
  xlsx && ($('#pvX').onclick = xlsx);
}
/* pecah halaman yang melebihi F4 menjadi beberapa halaman, kepala tabel diulang — pratinjau = hasil cetak */
async function paginasiSiap(box) {
  const imgs = [...box.querySelectorAll('img')].filter(i => !i.complete);
  await Promise.all(imgs.map(i => new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 4000); })));
  try { await document.fonts.ready; } catch (e) { }
  try { paginasi(box); } catch (e) { console.warn('paginasi', e); }
}
function paginasi(box) {
  const MM = 96 / 25.4, bawah = el => el.getBoundingClientRect().bottom;
  let pg = box.querySelector('.rp-page'), jaga = 0;
  while (pg && jaga++ < 400) {
    if (!pg.classList.contains('rp-page')) { pg = pg.nextElementSibling; continue; }
    const cs = getComputedStyle(pg), pt = parseFloat(cs.paddingTop) || 0, pb = parseFloat(cs.paddingBottom) || 0;
    const a4 = pg.classList.contains('a4'), ld = pg.classList.contains('land'), top0 = pg.getBoundingClientRect().top + pt, batas = (pg.classList.contains('a3') ? 297 : a4 ? (ld ? 210 : 297) : (ld ? 215 : 330)) * MM - pt - pb - 3;
    const lewat = el => bawah(el) - top0 > batas, kids = [...pg.children], idx = kids.findIndex(lewat);
    if (idx < 0) { pg = pg.nextElementSibling; continue; }
    const k = kids[idx], tb = k.tagName === 'TABLE' ? k : k.querySelector('table');
    let mulai = idx, potong = null;
    if (tb && tb.tBodies.length) {
      const rows = [...tb.tBodies].flatMap(b => [...b.rows]);
      let cut = rows.findIndex(lewat);
      for (let ulang = true; ulang && cut > 0;) { ulang = false; for (let i = 0; i < cut; i++) for (const c of rows[i].cells) if (c.rowSpan > 1 && i + c.rowSpan > cut) { cut = i; ulang = true; } }
      if (cut > 0) { const kl = k.cloneNode(true), t2 = k === tb ? kl : kl.querySelector('table'), r2 = [...t2.tBodies].flatMap(b => [...b.rows]);
        r2.slice(0, cut).forEach(r => r.remove()); rows.slice(cut).forEach(r => r.remove()); potong = kl; mulai = idx + 1; }
    }
    if (!potong && mulai === 0) { pg = pg.nextElementSibling; continue; }
    const baru = pg.cloneNode(false); if (potong) baru.append(potong); kids.slice(mulai).forEach(c => baru.append(c));
    pg.after(baru); pg = baru;
  }
}
function cetakHTML(pages) {
  let st = $('#pgSize'); if (!st) { st = document.createElement('style'); st.id = 'pgSize'; document.head.append(st); }
  const nL = pages.filter(p => p.includes('rp-page dk land')).length, a4 = pages.some(p => /rp-page dk[^"]* a4/.test(p));
  st.textContent = pages[0]?.includes('jiPage a3') ? '@media print{@page{size:420mm 297mm;margin:0}}' : a4 ? `@media print{@page{size:${nL ? '297mm 210mm' : '210mm 297mm'};margin:0}}` : !nL ? '' : nL === pages.length ? '@media print{@page{size:330mm 215mm;margin:0}}' : '@media print{@page land{size:330mm 215mm;margin:0}body.pr .rp-page.land{page:land}}';
  $('#printArea').innerHTML = pages.join('');
  document.body.classList.add('pr');
  let sudah = false; const done = () => { if (sudah) return; sudah = true; document.body.classList.remove('pr'); $('#printArea').innerHTML = ''; window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  setTimeout(() => { window.print(); setTimeout(done, 1500); }, 150);
}
const halaman = (isi, land) => `<div class="rp-page dk${land ? ' land' : ''}">${isi}</div>`;
const kopImg = () => `<img class="kopimg" src="assets/kop.png" alt="">`;
const judulTP = () => `TAHUN PELAJARAN ${esc(tpAktif())}`;
function ttdDua(kiriJudul, kiriNama, kiriNip, kananJudul, kananNama, kananNip) {
  const blk = (j, n, p) => `<div>${j}<div class="sp"></div>${esc(n || '……………………………………')}<br>NIP. ${esc(p || '')}</div>`;
  return `<div class="ttd2">${blk(kiriJudul, kiriNama, kiriNip)}${blk(kananJudul, kananNama, kananNip)}</div>`;
}
const ttdKepsek = () => `<div class="ttd1"><div>${esc(cfg('kota') || 'Tangerang')}, ${tglHariIni()}<br>Kepala Sekolah,<div class="sp"></div>${esc(cfg('kepsek') || '……………………………………')}<br>NIP. ${esc(cfg('nipKepsek') || '')}</div></div>`;

/* Daftar nama satu kelas, satu halaman */
function gDaftarNama(k) {
  const ss = kelasMap()[k] || [], x = hitung(ss), w = waliOf(k), ag = agamaKol(ss).filter(a => AGAMA.includes(a) || x.ag[a]);
  return halaman(`${kopImg()}<p class="jd">DAFTAR NAMA SISWA</p><p class="jd">KELAS ${esc(kelasTeks(k))}</p><p class="jd">${judulTP()}</p><div style="height:8px"></div>
   <table class="t${ss.length > 30 ? ' rapat' : ''}"><colgroup><col style="width:11mm"><col style="width:22mm"><col style="width:27mm"><col><col style="width:12mm"><col style="width:24mm"></colgroup>
   <thead><tr><th>No</th><th>NIS</th><th>NISN</th><th>Nama Siswa</th><th>L/P</th><th>Agama</th></tr></thead><tbody>
   ${ss.map((s, i) => `<tr><td class="c">${i + 1}</td><td class="c">${esc(s.nis)}</td><td class="c">${esc(s.nisn)}</td><td class="nm">${fitNm(s.nama, 30, ss.length > 30 ? 11 : 12)}</td><td class="c">${esc(s.jk)}</td><td class="c">${esc(s.agama)}</td></tr>`).join('') || '<tr><td colspan="6" class="c">Belum ada siswa</td></tr>'}</tbody></table>
   <table class="t rkc"><thead><tr><th>Laki-laki</th><th>Perempuan</th><th>Jumlah</th>${ag.map(a => `<th>${esc(a)}</th>`).join('')}</tr></thead><tbody><tr><td class="c">${x.L}</td><td class="c">${x.P}</td><td class="c"><b>${x.n}</b></td>${ag.map(a => `<td class="c">${x.ag[a] || 0}</td>`).join('')}</tr></tbody></table>
   ${ttdDua('Mengetahui,<br>Kepala Sekolah,', cfg('kepsek'), cfg('nipKepsek'), `${esc(cfg('kota') || 'Tangerang')}, ${tglHariIni()}<br>Wali Kelas ${esc(k)},`, w && w.nama, w && w.nip)}`);
}
/* Dua kelas per halaman (hemat kertas) */
function gNama2(kls) {
  const data = kelasMap();
  const blok = (k, rows) => { if (!k) return '<div></div>'; const ss = data[k] || [], x = hitung(ss), w = waliOf(k);
    return `<div><p class="jd" style="font-size:11pt">DAFTAR NAMA SISWA</p><p class="jd" style="font-size:10pt">${judulTP()}</p><p class="jd" style="font-size:11pt;margin-bottom:4px">KELAS ${esc(kelasTeks(k))}</p>
    <table class="t kc"><colgroup><col style="width:6%"><col style="width:17%"><col style="width:20%"><col style="width:37%"><col style="width:6%"><col style="width:14%"></colgroup><thead><tr><th>No</th><th>NIS</th><th>NISN</th><th>NAMA SISWA</th><th>L/P</th><th>Agama</th></tr></thead><tbody>
    ${Array.from({ length: rows }, (_, i) => { const s = ss[i]; return s ? `<tr><td class="c">${i + 1}</td><td class="c">${esc(s.nis)}</td><td class="c">${esc(s.nisn)}</td><td class="nm">${esc(String(s.nama || '').toUpperCase())}</td><td class="c">${esc(s.jk)}</td><td class="c">${esc(AGM(s.agama))}</td></tr>` : '<tr><td>&nbsp;</td><td></td><td></td><td></td><td></td><td></td></tr>'; }).join('')}</tbody></table>
    <p class="dn2-wali">Wali kelas: ${esc(w ? w.nama : '……………………')}</p>
    <p class="dn2-rekap">L: ${x.L} · P: ${x.P} · Jumlah: <b>${x.n}</b><br>${agamaKol(ss).filter(a => x.ag[a]).map(a => `${esc(a)}: ${x.ag[a]}`).join(' · ')}</p></div>`; };
  const out = []; for (let i = 0; i < kls.length; i += 2) { const a = kls[i], b = kls[i + 1], rows = Math.max(36, (data[a] || []).length, b ? (data[b] || []).length : 0); out.push(halaman(`<div class="dn2 dn2-rapi">${blok(a, rows)}${blok(b, rows)}</div>`)); }
  return out;
}
/* Daftar hadir (wali / mapel) dan daftar nilai, F4 mendatar */
function gHadir(k, jenis) {
  const ss = kelasMap()[k] || [], rows = Math.max(36, ss.length + 2), nil = jenis === 'nilai', nk = nil ? 26 : 31, x = hitung(ss), w = waliOf(k);
  const th = Array.from({ length: nk }, (_, i) => `<th class="tg">${nil ? '' : i + 1}</th>`).join('');
  return halaman(`<p class="jd">${nil ? 'DAFTAR NILAI SISWA' : 'DAFTAR HADIR SISWA'}</p><p class="jd" style="font-size:11pt">${esc(String(cfg('sekolah')).replace(/^UPT\s+Satuan\s+Pendidikan\s+/i, '').toUpperCase())} · ${judulTP()}${cfg('sem') ? ' · SEMESTER ' + esc(String(cfg('sem')).toUpperCase()) : ''}</p>
   <div class="hdr"><span>${jenis === 'wali' ? 'BULAN' : 'MATA PELAJARAN'} : ………………………………………</span>${jenis === 'mapel' || nil ? '<span>GURU : ………………………………………</span>' : ''}<span>KELAS : ${esc(kelasTeks(k))}</span></div>
   <table class="t dh"><colgroup><col style="width:7mm"><col style="width:19mm"><col style="width:62mm"><col style="width:6mm"></colgroup><thead><tr><th rowspan="2">No</th><th rowspan="2">NISN</th><th rowspan="2">NAMA SISWA</th><th rowspan="2">L/P</th><th colspan="${nk}">${nil ? 'NILAI' : 'TANGGAL'}</th>${nil ? '<th rowspan="2" class="w2">Rata-<br>rata</th><th rowspan="2" class="w2">STS</th><th rowspan="2" class="w2">SAS</th><th rowspan="2" class="w2">NA</th>' : '<th colspan="4">JUMLAH</th><th rowspan="2" class="w2">%</th>'}</tr>
   <tr>${th}${nil ? '' : '<th class="tg">S</th><th class="tg">I</th><th class="tg">A</th><th class="tg">T</th>'}</tr></thead><tbody>
   ${Array.from({ length: rows }, (_, i) => { const s = ss[i]; return `<tr><td class="c">${i + 1}</td><td class="c">${esc(s ? s.nisn : '')}</td><td class="nm">${s ? fitNm(s.nama, 27, 8) : ''}</td><td class="c">${esc(s ? s.jk : '')}</td>${'<td></td>'.repeat(nk + (nil ? 4 : 5))}</tr>`; }).join('')}</tbody></table>
   <div class="kaki"><span>Wali kelas: <b>${esc(w ? w.nama : '……………………')}</b></span><span>Laki-laki: ${x.L}</span><span>Perempuan: ${x.P}</span><span><b>Jumlah: ${x.n}</b></span>${nil ? '' : '<span>S = sakit · I = izin · A = tanpa keterangan · T = terlambat</span>'}</div>`, true);
}
/* Rekap kelas × jenis kelamin × agama */
function rekapData(kls) {
  const m = kelasMap(), all = kls.flatMap(k => m[k] || []), AG = agamaKol(all);
  const per = kls.map(k => Object.assign(hitung(m[k] || []), { k, wali: (waliOf(k) || {}).nama || '' }));
  const tk = [7, 8, 9].filter(t => kls.some(k => tingkatOf(k) === t)).map(t => ({ t, x: hitung(kls.filter(k => tingkatOf(k) === t).flatMap(k => m[k] || [])), n: kls.filter(k => tingkatOf(k) === t).length }));
  return { AG, per, tk, tot: hitung(all) };
}
function rekapTabel(R, doc) {
  const c = doc ? 'c' : 'n', ag = x => R.AG.map(a => `<td class="${c}">${x.ag[a] || 0}</td>`).join('');
  const row = (no, k, w, x, b) => `<tr${b ? ' class="tot"' : ''}><td class="${c}">${no}</td><td${b ? ' colspan="2"' : ''}>${esc(k)}</td>${b ? '' : `<td class="small">${esc(w)}</td>`}<td class="${c}">${x.L}</td><td class="${c}">${x.P}</td><td class="${c}"><b>${x.n}</b></td>${ag(x)}</tr>`;
  let no = 0, body = '';
  R.tk.forEach(T => { R.per.filter(p => tingkatOf(p.k) === T.t).forEach(p => body += row(++no, 'Kelas ' + p.k, p.wali, p)); if (R.tk.length > 1 || R.per.length > 1) body += row('', 'Jumlah kelas ' + ROMAWI[T.t], '', T.x, 1); });
  if (R.tk.length > 1) body += row('', 'JUMLAH SELURUHNYA', '', R.tot, 1);
  return `<table class="${doc ? 't rkp' : ''}"><thead><tr><th rowspan="2" style="width:9mm">No</th><th rowspan="2">Kelas</th><th rowspan="2">Wali kelas</th><th colspan="3">Jenis kelamin</th><th colspan="${R.AG.length}">Agama</th></tr><tr><th>L</th><th>P</th><th>Jml</th>${R.AG.map(a => `<th>${esc(a)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table>`;
}
function gRekap(v) {
  const R = rekapData(lingkup(v));
  const ring = R.tk.length > 1 ? `<p class="sec">Ringkasan per angkatan</p><table class="t rkp"><thead><tr><th>Angkatan</th><th>Rombel</th><th>L</th><th>P</th><th>Jumlah</th>${R.AG.map(a => `<th>${esc(a)}</th>`).join('')}</tr></thead><tbody>${R.tk.map(T => `<tr><td>Kelas ${ROMAWI[T.t]}</td><td class="c">${T.n}</td><td class="c">${T.x.L}</td><td class="c">${T.x.P}</td><td class="c"><b>${T.x.n}</b></td>${R.AG.map(a => `<td class="c">${T.x.ag[a] || 0}</td>`).join('')}</tr>`).join('')}<tr class="tot"><td>Jumlah</td><td class="c">${R.per.length}</td><td class="c">${R.tot.L}</td><td class="c">${R.tot.P}</td><td class="c">${R.tot.n}</td>${R.AG.map(a => `<td class="c">${R.tot.ag[a] || 0}</td>`).join('')}</tr></tbody></table>` : '';
  return [halaman(`${kopImg()}<p class="jd">REKAP DATA SISWA ${esc(lingkupNama(v).toUpperCase())}</p><p class="jd">${judulTP()}</p><div style="height:8px"></div>${ring}<p class="sec">Rincian per kelas</p>${rekapTabel(R, true)}<p class="small" style="margin-top:4px">Hanya siswa berstatus aktif.</p>${ttdKepsek()}`)];
}

/* ---------- Excel ---------- */
const shName = s => String(s).replace(/[\\/?*\[\]:]/g, '').slice(0, 31) || 'Sheet';
function xlsDaftar(v) {
  const wb = XLSX.utils.book_new(), m = kelasMap();
  lingkup(v).forEach(k => { const ss = m[k] || [], w = waliOf(k);
    const ws = XLSX.utils.aoa_to_sheet([['DAFTAR NAMA SISWA KELAS ' + kelasTeks(k)], [cfg('sekolah') + ' · TP ' + tpAktif()], ['Wali kelas: ' + (w ? w.nama : '')], [], ['No', 'NIS', 'NISN', 'Nama Siswa', 'L/P', 'Agama', 'Tempat Lahir', 'Tanggal Lahir'], ...ss.map((s, i) => [i + 1, s.nis, s.nisn, s.nama, s.jk, s.agama, s.tempatLahir, s.tglLahir]), [], ['', '', '', 'Laki-laki', hitung(ss).L], ['', '', '', 'Perempuan', hitung(ss).P], ['', '', '', 'Jumlah', ss.length]]);
    ws['!cols'] = [5, 11, 13, 36, 5, 11, 16, 12].map(wch => ({ wch })); XLSX.utils.book_append_sheet(wb, ws, shName(k)); });
  saveFile(`Daftar Nama Siswa ${lingkupNama(v)} ${tpAktif().replace('/', '-')}.xlsx`, xlsxBlob(wb));
}
function xlsHadir(v, jenis) {
  const wb = XLSX.utils.book_new(), m = kelasMap(), col = n => XLSX.utils.encode_col(n);
  lingkup(v).forEach(k => { const ss = m[k] || [], H = ['No', 'NISN', 'Nama Siswa', 'L/P'];
    for (let i = 1; i <= 31; i++) H.push(i); H.push('S', 'I', 'A', 'T');
    const r0 = 5, rows = ss.map((s, i) => { const r = r0 + i + 1, d1 = col(4), d2 = col(34); return [i + 1, s.nisn, s.nama, s.jk, ...Array(31).fill(''), ...['S', 'I', 'A', 'T'].map(c => ({ f: `COUNTIF(${d1}${r}:${d2}${r},"${c}")` }))]; });
    const ws = XLSX.utils.aoa_to_sheet([[(jenis === 'wali' ? 'DAFTAR HADIR SISWA (WALI KELAS) KELAS ' : 'DAFTAR HADIR SISWA (GURU MAPEL) KELAS ') + kelasTeks(k)], [cfg('sekolah') + ' · TP ' + tpAktif()], [jenis === 'wali' ? 'Bulan: ' : 'Mata pelajaran: '], ['Isi kolom tanggal dengan S (sakit), I (izin), A (tanpa keterangan), atau T (terlambat). Kolom jumlah terhitung otomatis.'], H, ...rows]);
    ws['!cols'] = [4, 12, 32, 4, ...Array(31).fill(3.4), 4, 4, 4, 4].map(wch => ({ wch })); XLSX.utils.book_append_sheet(wb, ws, shName(k)); });
  saveFile(`Daftar Hadir Siswa ${jenis === 'wali' ? 'Wali Kelas' : 'Guru Mapel'} ${lingkupNama(v)}.xlsx`, xlsxBlob(wb));
}
function xlsRekap(v) {
  const R = rekapData(lingkup(v)), wb = XLSX.utils.book_new(), r = x => [x.L, x.P, x.n, ...R.AG.map(a => x.ag[a] || 0)];
  const rows = [['REKAP DATA SISWA ' + lingkupNama(v).toUpperCase() + ' · TP ' + tpAktif()], [], ['Kelas', 'Wali Kelas', 'L', 'P', 'Jumlah', ...R.AG]];
  R.tk.forEach(T => { R.per.filter(p => tingkatOf(p.k) === T.t).forEach(p => rows.push([p.k, p.wali, ...r(p)])); rows.push(['Jumlah kelas ' + ROMAWI[T.t], T.n + ' rombel', ...r(T.x)]); rows.push([]); });
  rows.push(['JUMLAH SELURUHNYA', R.per.length + ' rombel', ...r(R.tot)]);
  const ws = XLSX.utils.aoa_to_sheet(rows); ws['!cols'] = [20, 30, 6, 6, 8, ...R.AG.map(() => ({ wch: 10 }))].map(x => typeof x === 'number' ? { wch: x } : x);
  XLSX.utils.book_append_sheet(wb, ws, 'Rekap'); saveFile(`Rekap Siswa ${lingkupNama(v)} ${tpAktif().replace('/', '-')}.xlsx`, xlsxBlob(wb));
}

/* ---------- Tab Daftar Nama & Absensi ---------- */
function siswaDaftar(el) {
  if (!kelasAll().length) { el.innerHTML = '<div class="sheet"><p class="mut">Belum ada siswa aktif yang punya kelas. Isi kolom Kelas di Data Siswa atau tempatkan di Rombel dulu.</p></div>'; return; }
  const v = lingkup(LS.get('sdL', 'all')).length ? LS.get('sdL', 'all') : 'all';
  const D = [
    ['nama', 'Daftar nama siswa', 'Satu kelas satu halaman, dengan kop, rekap L/P dan agama, serta tanda tangan kepala sekolah dan wali kelas.', () => lingkup(v).map(gDaftarNama), () => xlsDaftar(v)],
    ['nama2', 'Daftar nama (2 kelas per halaman)', 'Versi hemat kertas untuk ditempel atau dibagikan.', () => gNama2(lingkup(v)), () => xlsDaftar(v)],
    ['hwali', 'Daftar hadir siswa — wali kelas', 'Per bulan, tanggal 1–31, jumlah S/I/A/T. F4 mendatar.', () => lingkup(v).map(k => gHadir(k, 'wali')), () => xlsHadir(v, 'wali')],
    ['hmapel', 'Daftar hadir siswa — guru mapel', 'Untuk guru mata pelajaran, 31 kolom pertemuan.', () => lingkup(v).map(k => gHadir(k, 'mapel')), () => xlsHadir(v, 'mapel')],
    ['nilai', 'Daftar nilai siswa (blanko)', '26 kolom nilai, rata-rata, STS, SAS, NA.', () => lingkup(v).map(k => gHadir(k, 'nilai')), null]];
  el.innerHTML = `<div class="sheet"><span class="pill">Daftar nama & absensi · ${kelasAll().length} kelas · ${siswaAktifAll().filter(s => s.kelas).length} siswa aktif</span>
   <div class="row" style="margin:6px 0 14px"><label class="f">Untuk<select id="sdL">${lingkupOpts(v)}</select></label><span class="mut small">Pilih satu kelas, satu angkatan, atau seluruh sekolah. Nama siswa urut abjad.</span></div>
   <div class="scroll"><table><thead><tr><th>Dokumen</th><th>Isi</th><th></th></tr></thead><tbody>${D.map(([id, t, ket, , x]) => `<tr><td><b>${t}</b></td><td class="small mut">${ket}</td><td style="white-space:nowrap"><button class="btn sm" data-lihat="${id}">Lihat & cetak</button>${x ? ` <button class="btn sm" data-xls="${id}">Unduh Excel</button>` : ''}</td></tr>`).join('')}</tbody></table></div>
   <p class="small mut" style="margin-top:10px">Excel daftar nama dan daftar hadir berisi satu sheet per kelas. Untuk PDF, buka <b>Lihat & cetak</b> lalu pilih <b>Simpan sebagai PDF</b>.</p></div>`;
  $('#sdL').onchange = e => { LS.set('sdL', e.target.value); render(); };
  el.querySelectorAll('[data-lihat]').forEach(b => b.onclick = () => { const d = D.find(x => x[0] === b.dataset.lihat); pratinjau(d[1] + ' · ' + lingkupNama(v), d[3](), { xlsx: d[4] }); });
  el.querySelectorAll('[data-xls]').forEach(b => b.onclick = () => D.find(x => x[0] === b.dataset.xls)[4]());
}

/* ---------- Tab Rekap ---------- */
function siswaRekap(el) {
  if (!kelasAll().length) { el.innerHTML = '<div class="sheet"><p class="mut">Belum ada siswa aktif yang punya kelas.</p></div>'; return; }
  const v = lingkup(LS.get('srL', 'all')).length ? LS.get('srL', 'all') : 'all', R = rekapData(lingkup(v));
  const belum = siswaAktifAll().filter(s => !s.kelas).length, tJK = siswaAktifAll().filter(s => s.kelas && !s.jk).length, tAg = siswaAktifAll().filter(s => s.kelas && !s.agama).length;
  el.innerHTML = `<div class="sheet"><span class="pill">Rekap siswa · ${esc(lingkupNama(v))}</span>
   <div class="row" style="margin:6px 0 12px"><label class="f">Untuk<select id="srL">${lingkupOpts(v)}</select></label><div class="btns"><button class="btn sm pri" id="srP">Lihat & cetak</button><button class="btn sm" id="srX">Unduh Excel</button></div></div>
   <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px">
    <div class="stat"><b>${R.tot.n}</b><span>siswa aktif</span></div><div class="stat"><b>${R.tot.L}</b><span>laki-laki</span></div><div class="stat"><b>${R.tot.P}</b><span>perempuan</span></div><div class="stat"><b>${R.per.length}</b><span>rombel</span></div></div>
   ${belum || tJK || tAg ? `<p class="note small">${[belum && `${belum} siswa aktif belum punya kelas`, tJK && `${tJK} siswa belum diisi L/P`, tAg && `${tAg} siswa belum diisi agama`].filter(Boolean).join(' · ')}. Lengkapi di tab Data Siswa agar rekap tepat.</p>` : ''}
   <div class="scroll">${rekapTabel(R, false)}</div></div>`;
  $('#srL').onchange = e => { LS.set('srL', e.target.value); render(); };
  $('#srP').onclick = () => pratinjau('Rekap siswa · ' + lingkupNama(v), gRekap(v), { xlsx: () => xlsRekap(v) });
  $('#srX').onclick = () => xlsRekap(v);
}

/* ---------- Tab Cover & Rapor Pelengkap (PDF per anak) ---------- */
const RP_F = [['status', 'Status dalam keluarga', 'mis. Anak kandung'], ['anakKe', 'Anak ke', ''], ['alamatSiswa', 'Alamat peserta didik', ''], ['telp', 'Nomor telepon rumah (peserta didik)', ''], ['asal', 'Sekolah asal', ''], ['ayah', 'Nama ayah', ''], ['ibu', 'Nama ibu', ''], ['alamatOrtu', 'Alamat orang tua', ''], ['telpOrtu', 'Nomor telepon orang tua', ''], ['kerjaAyah', 'Pekerjaan ayah', ''], ['kerjaIbu', 'Pekerjaan ibu', ''], ['wali', 'Nama wali', ''], ['alamatWali', 'Alamat wali', ''], ['telpWali', 'Nomor telepon wali', ''], ['kerjaWali', 'Pekerjaan wali', '']];
const RP_PENTING = ['status', 'anakKe', 'asal', 'ayah', 'ibu', 'kerjaAyah', 'kerjaIbu'];
const RPEL_DEF = { tglDiterima: '', tempatTtd: '', tglTtd: '', kemen: 'KEMENTERIAN PENDIDIKAN DASAR DAN MENENGAH', sekolah: 'SMP NEGERI 5 TANGERANG', npsn: '', nss: '', alamat: 'Jl. Daan Mogot No. 82', kel: 'Tanah Tinggi', kec: 'Kec. Tangerang', kota: 'Kota Tangerang', prov: 'Prov. Banten', web: 'http://www.smpn5kotatangerang.sch.id', email: '' };
const RPEL_LBL = { tglDiterima: 'Tanggal diterima di sekolah ini', tempatTtd: 'Tempat tanda tangan', tglTtd: 'Tanggal tanda tangan', kemen: 'Nama kementerian (sampul)', sekolah: 'Nama sekolah', npsn: 'NPSN', nss: 'NIS/NSS/NDS', alamat: 'Alamat sekolah', kel: 'Kelurahan / Desa', kec: 'Kecamatan', kota: 'Kota/Kabupaten', prov: 'Provinsi', web: 'Website', email: 'E-mail' };
function RPC() { let o = {}; try { o = JSON.parse(cfg('rpel') || '{}'); } catch (e) { } const c = Object.assign({}, RPEL_DEF, o);
  c.npsn = c.npsn || cfg('npsn'); c.nss = c.nss || cfg('nss'); c.email = c.email || cfg('email'); c.tempatTtd = c.tempatTtd || cfg('kota') || 'Tangerang'; return c; }
const rpRow = s => live('rpel').find(r => r.id === s.id);
function rpVal(s) { const x = rpRow(s) || {}, d = { ayah: s.ortu, alamatOrtu: s.alamat, telpOrtu: s.hpOrtu, alamatSiswa: s.alamat }, o = {}; RP_F.forEach(([k]) => o[k] = x[k] ? x[k] : (d[k] || '')); return o; }
const rpKurang = s => { const v = rpVal(s); return RP_PENTING.filter(k => !String(v[k] || '').trim()).length; };
const noAbsen = s => (kelasMap()[s.kelas] || []).findIndex(x => x.id === s.id) + 1;
const rpFn = s => `${s.kelas}_${pad(noAbsen(s))}_${fnSafe(String(s.nama).toUpperCase())}`;
function loadJS(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Pustaka tidak termuat (cek internet)')); document.head.append(s); }); }
async function libPDF() { if (!window.jspdf) await loadJS('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'); return window.jspdf.jsPDF; }
async function libZip() { if (!window.JSZip) await loadJS('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'); return window.JSZip; }
let _rpImg = null;
async function rpImgs() {
  if (_rpImg) return _rpImg;
  const ld = src => new Promise(ok => { const im = new Image(); im.onload = () => { const max = 420, sc = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * sc); c.height = Math.round(im.naturalHeight * sc); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); ok({ src: c.toDataURL('image/jpeg', 0.85), w: c.width, h: c.height }); }; im.onerror = () => ok(null); im.src = src; });
  _rpImg = { kota: await ld('assets/logo-kota.png'), smp: await ld('assets/logo-smpn5.png') }; return _rpImg;
}
function pdfRpel(doc, s, I, first) {
  const C = RPC(), v = rpVal(s), W = 215, NM = String(s.nama || '').toUpperCase(), t = tingkatOf(s.kelas);
  const F = (st, sz) => { doc.setFont('times', st); doc.setFontSize(sz); }, T = (x, a, b, o) => doc.text(String(x == null ? '' : x), a, b, o || {}), CT = (x, y) => T(x, W / 2, y, { align: 'center' });
  const LW = .3, dots = (x1, x2, y) => { doc.setLineDashPattern([.4, .8], 0); doc.setLineWidth(.2); doc.line(x1, y, x2, y); doc.setLineDashPattern([], 0); };
  const grid = (xs, ys, inner) => { doc.setLineDashPattern([], 0); doc.setLineWidth(LW); ys.forEach(y => doc.line(xs[0], y, xs[xs.length - 1], y)); doc.line(xs[0], ys[0], xs[0], ys[ys.length - 1]); doc.line(xs[xs.length - 1], ys[0], xs[xs.length - 1], ys[ys.length - 1]); inner.forEach(([x, y1]) => doc.line(x, y1, x, ys[ys.length - 1])); };
  const isi = (x, a, y, w, lh) => { const L = doc.splitTextToSize(String(x || ''), w); L.forEach((ln, i) => T(ln, a, y + i * lh)); return Math.max(1, L.length); };
  doc.setTextColor(0); doc.setDrawColor(0);
  /* 1. sampul */
  if (!first) doc.addPage([215, 330], 'p');
  if (I.kota) { const w = 44, h = w * I.kota.h / I.kota.w; doc.addImage(I.kota.src, 'JPEG', (W - w) / 2, 24, w, h, 'rpkota', 'FAST'); }
  F('bold', 18); CT('SEKOLAH MENENGAH PERTAMA', 96); CT('( SMP )', 104);
  if (I.smp) { const w = 50, h = w * I.smp.h / I.smp.w; doc.addImage(I.smp.src, 'JPEG', (W - w) / 2, 122, w, h, 'rpsmp', 'FAST'); }
  F('bold', 13); CT('Nama Peserta Didik', 196); doc.setLineWidth(LW); doc.rect(42, 200, 131, 11);
  let fs = 14; F('bold', fs); while (doc.getTextWidth(NM) > 126 && fs > 8) { fs -= .5; doc.setFontSize(fs); } CT(NM, 207.6);
  F('bold', 13); CT('NISN / NIS', 228); doc.rect(52, 232, 111, 11); F('bold', 14); CT(`${s.nisn || '-'} / ${s.nis || '-'}`, 239.6);
  F('bold', 14); const km = doc.splitTextToSize(C.kemen, 160); km.forEach((ln, i) => CT(ln, 282 + i * 7)); CT('REPUBLIK INDONESIA', 282 + km.length * 7 + 5);
  /* 2. identitas sekolah */
  doc.addPage([215, 330], 'p'); F('bold', 14); CT('SEKOLAH MENENGAH PERTAMA', 32); CT('( SMP )', 39);
  F('normal', 12); let y = 64; [['Nama Sekolah', C.sekolah], ['NPSN', C.npsn], ['NIS/NSS/NDS', C.nss], ['Alamat Sekolah', C.alamat], ['Kelurahan / Desa', C.kel], ['Kecamatan', C.kec], ['Kota/Kabupaten', C.kota], ['Provinsi', C.prov], ['Website', C.web], ['E-mail', C.email]].forEach(([a, b]) => { T(a, 30, y); T(':', 72, y); const n = isi(b, 76, y, 110, 5.5); y += 4.5 + n * 5.5; });
  /* 3. identitas peserta didik */
  doc.addPage([215, 330], 'p'); F('bold', 13); CT('IDENTITAS PESERTA DIDIK', 24);
  F('normal', 12); y = 40; const XN = 20, XL = 28, XC = 92, XV = 96, WV = W - XV - 16, LH = 5;
  const row = (no, lab, val, sub) => { if (no) T(no + '.', XN, y); T(lab, sub ? XL + 4 : XL, y); T(':', XC, y); const n = isi(val, XV, y, WV, LH); y += Math.max(8.2, n * LH + 3.2); };
  row(1, 'Nama Lengkap Peserta Didik', NM); row(2, 'Nomor Induk/NISN', `${s.nis || '-'} / ${s.nisn || '-'}`); row(3, 'Tempat, Tanggal Lahir', ttlSiswa(s));
  row(4, 'Jenis Kelamin', s.jk === 'P' ? 'Perempuan' : s.jk === 'L' ? 'Laki-laki' : ''); row(5, 'Agama', s.agama || ''); row(6, 'Status dalam Keluarga', v.status); row(7, 'Anak ke', v.anakKe);
  row(8, 'Alamat Peserta Didik', v.alamatSiswa); row(9, 'Nomor Telepon Rumah', v.telp); row(10, 'Sekolah Asal', v.asal);
  row(11, 'Diterima di sekolah ini', ''); row('', 'Di kelas', ROMAWI[t] || '', true); row('', 'Pada tanggal', C.tglDiterima, true);
  row(12, 'Nama Orang Tua', ''); row('', 'a. Ayah', v.ayah, true); row('', 'b. Ibu', v.ibu, true);
  row(13, 'Alamat Orang Tua', v.alamatOrtu); row('', 'Nomor Telepon Rumah', v.telpOrtu, true);
  row(14, 'Pekerjaan Orang Tua', ''); row('', 'a. Ayah', v.kerjaAyah, true); row('', 'b. Ibu', v.kerjaIbu, true);
  row(15, 'Nama Wali Peserta Didik', v.wali); row(16, 'Alamat Wali Peserta Didik', v.alamatWali); row('', 'Nomor Telepon Rumah', v.telpWali, true); row(17, 'Pekerjaan Wali Peserta Didik', v.kerjaWali);
  y = Math.min(y + 8, 270); doc.setLineWidth(LW); doc.rect(52, y, 30, 40); F('normal', 8.5); T('Pas foto', 67, y + 18, { align: 'center' }); T('3 x 4', 67, y + 23, { align: 'center' });
  F('normal', 12); T(`${C.tempatTtd}, ${C.tglTtd || '……………………'}`, 118, y + 2); T('Kepala Sekolah,', 118, y + 8);
  const KS = cfg('kepsek'), KN = cfg('nipKepsek'); if (KS) { T(KS, 118, y + 34); T('NIP. ' + KN, 118, y + 40); } else { dots(118, 185, y + 34); T('NIP.', 118, y + 40); }
  /* 4. pindah keluar */
  doc.addPage([215, 330], 'p'); F('bold', 13); CT('KETERANGAN PINDAH SEKOLAH', 22); F('normal', 12); T('Nama Peserta Didik', 18, 36); T(':', 60, 36); F('bold', 12); T(NM, 64, 36);
  let X = [18, 40, 64, 104, 197]; const Y0 = 44; F('bold', 12); CT('KELUAR', Y0 + 5.2); const Hh = 20;
  [['Tanggal'], ['Kelas yang', 'ditinggalkan'], ['Sebab-sebab Keluar', 'atau Atas Permintaan', '(Tertulis)'], ['Tanda Tangan Kepala Sekolah,', 'Stempel Sekolah, dan Tanda Tangan', 'Orang Tua/Wali']].forEach((L, i) => { const cx = (X[i] + X[i + 1]) / 2, wm = X[i + 1] - X[i] - 3; L.forEach((x, j) => { doc.setFontSize(12); while (doc.getTextWidth(x) > wm && doc.getFontSize() > 7) doc.setFontSize(doc.getFontSize() - .5); T(x, cx, Y0 + 7 + Hh / 2 - (L.length - 1) * 2.4 + 1.4 + j * 4.8, { align: 'center' }); }); });
  F('normal', 12); let ry = Y0 + 7 + Hh; const RH = 80, YS4 = [Y0, Y0 + 7, Y0 + 7 + Hh];
  for (let r = 0; r < 3; r++) { YS4.push(ry + RH); const x = X[3] + 5, x2 = X[4] - 5; dots(x, x2, ry + 9); T('Kepala Sekolah,', x, ry + 15); dots(x, x2, ry + 40); T('NIP.', x, ry + 45); T('Orang Tua/Wali,', x, ry + 54); dots(x, x2, ry + 74); ry += RH; }
  grid(X, YS4, [1, 2, 3].map(i => [X[i], Y0 + 7]));
  /* 5. pindah masuk */
  doc.addPage([215, 330], 'p'); F('bold', 13); CT('KETERANGAN PINDAH SEKOLAH', 22); F('normal', 12); T('Nama Peserta Didik', 18, 36); T(':', 60, 36); F('bold', 12); T(NM, 64, 36);
  X = [18, 29, 86, 134, 197]; F('bold', 12); T('NO', (X[0] + X[1]) / 2, Y0 + 5.5, { align: 'center' }); T('MASUK', (X[1] + X[4]) / 2, Y0 + 5.5, { align: 'center' });
  F('normal', 12); ry = Y0 + 8; const RM = 82, YS5 = [Y0, Y0 + 8];
  for (let r = 0; r < 3; r++) { YS5.push(ry + RM);
    [['1.', 'Nama Siswa'], ['2.', 'Nomor Induk'], ['3.', 'Nama Sekolah'], ['4.', 'Masuk di Sekolah ini :'], ['', 'a. Tanggal'], ['', 'b. Di Kelas'], ['5.', 'Tahun Pelajaran']].forEach(([n, l], i) => { const yy = ry + 9 + i * 9; if (n) T(n, X[0] + 3, yy); T(l, X[1] + 3, yy); if (i !== 3) dots(X[2] + 3, X[3] - 3, yy + 1); });
    const x = X[3] + 5, x2 = X[4] - 5; dots(x, x2, ry + 9); T('Kepala Sekolah,', x, ry + 15); dots(x, x2, ry + 44); T('NIP.', x, ry + 49); ry += RM; }
  grid(X, YS5, [[X[1], Y0], [X[2], Y0 + 8], [X[3], Y0 + 8]]);
}
async function rpelBlob(list) { const jsPDF = await libPDF(), I = await rpImgs(), doc = new jsPDF({ unit: 'mm', format: [215, 330], compress: true }); list.forEach((s, i) => pdfRpel(doc, s, I, i === 0)); return doc.output('blob'); }
function cetakPDF(blob) {
  const u = URL.createObjectURL(blob);
  if (/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)) { window.open(u, '_blank') || (location.href = u); toast('PDF dibuka. Cetak lewat menu Bagikan → Cetak.'); return; }
  let f = $('#pdfFrame'); if (f) f.remove(); f = document.createElement('iframe'); f.id = 'pdfFrame'; f.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0';
  f.onload = () => setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { window.open(u, '_blank'); } }, 400); f.src = u; document.body.append(f);
}
let _rpBusy = false;
async function rpAksi(aksi, arg) {
  if (_rpBusy) { toast('Masih menyiapkan berkas sebelumnya…'); return; } _rpBusy = true;
  try {
    const m = kelasMap();
    if (aksi === 'cetak1' || aksi === 'pdf1') { const s = live('siswa').find(x => x.id === arg); toast('Menyiapkan ' + s.nama + '…'); const b = await rpelBlob([s]); if (aksi === 'cetak1') cetakPDF(b); else await saveFile(rpFn(s) + '.pdf', b); return; }
    if (aksi === 'cetakK' || aksi === 'pdfK') { const ss = m[arg] || []; if (!ss.length) return toast('Belum ada siswa di kelas ini'); toast(`Menyiapkan ${ss.length} siswa…`); const b = await rpelBlob(ss); if (aksi === 'cetakK') cetakPDF(b); else await saveFile(`Rapor Pelengkap ${arg}.pdf`, b); return; }
    const JSZip = await libZip(), zip = new JSZip();
    const kls = aksi === 'zipK' ? [arg] : lingkup(arg), tot = kls.reduce((a, k) => a + (m[k] || []).length, 0); let n = 0;
    for (const k of kls) {
      const ss = m[k] || [];
      if (aksi === 'zipSkelas') { zip.file(`Rapor Pelengkap ${k}.pdf`, await rpelBlob(ss)); n += ss.length; toast(`Membuat PDF kelas ${k} (${n}/${tot})…`); continue; }
      const dir = aksi === 'zipK' ? zip : zip.folder(k);
      for (const s of ss) { dir.file(rpFn(s) + '.pdf', await rpelBlob([s])); if (++n % 5 === 0 || n === tot) toast(`Membuat PDF ${n}/${tot}…`); }
    }
    toast('Mengemas ZIP…'); const blob = await zip.generateAsync({ type: 'blob', compression: 'STORE' });
    await saveFile(aksi === 'zipK' ? `Rapor Pelengkap ${arg} (per siswa).zip` : `Rapor Pelengkap ${lingkupNama(arg)}${aksi === 'zipSkelas' ? ' (per kelas)' : ' (per siswa)'}.zip`, blob);
  } catch (e) { console.error(e); toast('Gagal membuat PDF: ' + (e && e.message || e)); }
  finally { _rpBusy = false; }
}
async function rpLihat(id) {
  const s = live('siswa').find(x => x.id === id); if (!s) return; const ss = kelasMap()[s.kelas] || [], i = ss.findIndex(x => x.id === id), pv0 = ss[i - 1], nx = ss[i + 1];
  toast('Menyiapkan pratinjau…'); let b; try { b = await rpelBlob([s]); } catch (e) { toast('Gagal: ' + e.message); return; }
  const u = URL.createObjectURL(b); let pv = $('#pv'); if (pv) pv.remove();
  pv = document.createElement('div'); pv.id = 'pv'; pv.className = 'pv';
  pv.innerHTML = `<div class="pvbar"><b>${esc(rpFn(s))}.pdf</b><span class="mut small">${i + 1} dari ${ss.length} · 5 halaman F4</span><span style="flex:1"></span><button class="btn sm" id="pvA" ${pv0 ? '' : 'disabled'}>◀ Sebelumnya</button><button class="btn sm" id="pvB" ${nx ? '' : 'disabled'}>Berikutnya ▶</button>${can('rpel') ? '<button class="btn sm" id="pvE">Lengkapi data</button>' : ''}<button class="btn sm" id="pvS">Simpan PDF</button><button class="btn pri sm" id="pvP">Cetak</button><button class="btn sm" id="pvC">Tutup</button></div>
   <iframe src="${u}#view=FitH" style="flex:1;width:100%;border:0;background:#525659"></iframe>`;
  document.body.append(pv);
  $('#pvC').onclick = () => { pv.remove(); URL.revokeObjectURL(u); };
  pv0 && ($('#pvA').onclick = () => rpLihat(pv0.id)); nx && ($('#pvB').onclick = () => rpLihat(nx.id));
  $('#pvS').onclick = () => saveFile(rpFn(s) + '.pdf', b); $('#pvP').onclick = () => cetakPDF(b);
  $('#pvE') && ($('#pvE').onclick = () => { pv.remove(); rpEdit(id, () => rpLihat(id)); });
}
function rpEdit(id, after) {
  const s = live('siswa').find(x => x.id === id); if (!s) return; const v = rpVal(s), w = can('rpel');
  dialog(`<h2>Data rapor pelengkap · ${esc(s.nama)}</h2><p class="small mut">${w ? 'Tersimpan otomatis setiap kolom diisi; bisa dibatalkan dengan <b>Urungkan</b>. Kolom kosong dicetak kosong (bisa ditulis tangan).' : 'Hanya-lihat.'}${s.ortu ? ` Nama orang tua dari Data Siswa (<b>${esc(s.ortu)}</b>) otomatis masuk ke kolom Ayah; pindahkan bila itu nama ibu/wali.` : ''}</p>
   <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">${RP_F.map(([k, l, ph]) => `<label class="f">${esc(l)}${w ? `<input data-rk="${k}" value="${esc(v[k])}" placeholder="${esc(ph)}">` : `<b>${esc(v[k] || '–')}</b>`}</label>`).join('')}</div>
   <div class="btns" style="justify-content:flex-end;margin-top:12px"><button class="btn pri" id="rpOk">Selesai</button></div>`, close => {
    $('#rpOk').onclick = () => { close(); after ? after() : render(); };
    $('#dlgBody').querySelectorAll('[data-rk]').forEach(i => i.onchange = () => {
      const k = i.dataset.rk, old = rpRow(s), row = Object.assign({ id: s.id, hapus: '' }, old || {}, { [k]: i.value.trim() });
      upsertLocal('rpel', [row], { undoLabel: `ubah ${RP_F.find(f => f[0] === k)[1].toLowerCase()} ${s.nama}` }); toast('Tersimpan', true);
    });
  });
}
function rpAtur() {
  const C = RPC(), w = has('Admin Sistem', 'Kepala Sekolah', 'Kurikulum') || isAdmin();
  dialog(`<h2>Pengaturan rapor pelengkap</h2><p class="small mut">Kosongkan NPSN, NSS, e-mail, dan tempat tanda tangan untuk memakai isian di Pengaturan Sekolah. Nama dan NIP kepala sekolah diambil dari Pengaturan Sekolah.</p>
   <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">${Object.keys(RPEL_DEF).map(k => `<label class="f">${RPEL_LBL[k]}<input data-rc="${k}" value="${esc(C[k])}" ${w ? '' : 'disabled'} ${k === 'tglDiterima' || k === 'tglTtd' ? 'placeholder="mis. 13 Juli 2026"' : ''}></label>`).join('')}</div>
   <div class="btns" style="justify-content:flex-end;margin-top:12px"><button class="btn pri" id="rcOk">Selesai</button></div>`, close => {
    $('#rcOk').onclick = () => { close(); render(); };
    if (!w) return;
    $('#dlgBody').querySelectorAll('[data-rc]').forEach(i => i.onchange = () => {
      let o = {}; try { o = JSON.parse(cfg('rpel') || '{}'); } catch (e) { } o[i.dataset.rc] = i.value.trim();
      upsertLocal('config', [{ id: 'rpel', value: JSON.stringify(o) }], { undoLabel: 'ubah pengaturan rapor pelengkap' }); toast('Tersimpan', true);
    });
  });
}
const RP_HDR = { 'status dalam keluarga': 'status', 'anak ke': 'anakKe', 'alamat peserta didik': 'alamatSiswa', 'no. telp rumah (siswa)': 'telp', 'sekolah asal': 'asal', 'nama ayah': 'ayah', 'nama ibu': 'ibu', 'alamat orang tua': 'alamatOrtu', 'no. telp orang tua': 'telpOrtu', 'pekerjaan ayah': 'kerjaAyah', 'pekerjaan ibu': 'kerjaIbu', 'nama wali': 'wali', 'alamat wali': 'alamatWali', 'no. telp wali': 'telpWali', 'pekerjaan wali': 'kerjaWali' };
function rpXls(v) {
  const wb = XLSX.utils.book_new(), m = kelasMap(), H = ['No', 'NISN', 'NIS', 'Nama Peserta Didik', 'Status dalam Keluarga', 'Anak ke', 'Alamat Peserta Didik', 'No. Telp Rumah (Siswa)', 'Sekolah Asal', 'Nama Ayah', 'Nama Ibu', 'Alamat Orang Tua', 'No. Telp Orang Tua', 'Pekerjaan Ayah', 'Pekerjaan Ibu', 'Nama Wali', 'Alamat Wali', 'No. Telp Wali', 'Pekerjaan Wali'];
  lingkup(v).forEach(k => { const w = waliOf(k);
    const ws = XLSX.utils.aoa_to_sheet([['DATA PELENGKAP RAPOR · KELAS ' + k], ['Wali kelas: ' + (w ? w.nama : '')], ['Isi kolom yang kosong, lalu impor kembali lewat tombol Impor Excel wali kelas. Kolom NISN, NIS, dan Nama boleh diperbaiki (data siswa di LIMATA ikut disesuaikan saat diimpor). Kolom kosong tidak menghapus data yang sudah ada.'], H, ...(m[k] || []).map((s, i) => { const x = rpVal(s); return [i + 1, s.nisn, s.nis, s.nama, ...RP_F.map(([f]) => x[f] || '')]; })]);
    ws['!cols'] = [4, 13, 10, 32, 16, 7, 40, 16, 24, 22, 22, 40, 16, 20, 20, 20, 30, 16, 20].map(wch => ({ wch })); XLSX.utils.book_append_sheet(wb, ws, shName(k)); });
  saveFile(`Isian Rapor Pelengkap ${lingkupNama(v)}.xlsx`, xlsxBlob(wb));
}
async function rpImpor(file) {
  const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' }), all = live('siswa'), upd = {}, kor = {}, tak = []; let baris = 0;
  const nD = x => { const d = String(x ?? '').replace(/\D/g, ''); return d ? d.padStart(10, '0') : ''; }, sD = x => String(x ?? '').replace(/\s/g, '');
  wb.SheetNames.forEach(sh => { const a = XLSX.utils.sheet_to_json(wb.Sheets[sh], { header: 1, raw: false, defval: '' }), hi = a.findIndex(r => r.some(c => normH(c) === 'nisn')); if (hi < 0) return;
    const H = a[hi].map(normH), iN = H.indexOf('nisn'), iS = H.indexOf('nis'), iM = H.findIndex(h => /^nama peserta/.test(h));
    const kSh = kelasAll().find(k => shName(k) === sh || normH(k) === normH(sh)) || '';
    a.slice(hi + 1).forEach(r => { const isi = {}; H.forEach((h, j) => { const k = RP_HDR[h], v = String(r[j] ?? '').trim(); if (k && v) isi[k] = v; });
      const nm = iM >= 0 ? String(r[iM]).trim().replace(/\s+/g, ' ') : '', nisn = sD(r[iN]), nis = iS >= 0 ? sD(r[iS]) : '';
      if (!nm && !nisn && !nis) return; baris++;
      const sama = x => !kSh || !x.kelas || x.kelas === kSh;
      const s = (nisn && all.find(x => nD(x.nisn) === nD(nisn))) || (nis && all.find(x => sD(x.nis) === nis && sama(x))) || (nm && all.find(x => normH(x.nama) === normH(nm) && sama(x))) || (nis && all.find(x => sD(x.nis) === nis)) || (nm && all.find(x => normH(x.nama) === normH(nm)));
      if (!s) { tak.push(`${sh} · ${nm || '(tanpa nama)'} · NISN ${nisn || '–'}`); return; }
      /* koreksi data induk: NISN, NIS, nama */
      const b = []; if (nisn && nD(nisn) !== nD(s.nisn)) b.push(['nisn', 'NISN', s.nisn, nisn]); if (nis && nis !== sD(s.nis)) b.push(['nis', 'NIS', s.nis, nis]); if (nm && normH(nm) !== normH(s.nama)) b.push(['nama', 'Nama', s.nama, nm.toUpperCase()]);
      if (b.length) kor[s.id] = { s, b };
      const lama = rpRow(s) || {}, bawaan = { ayah: s.ortu, alamatOrtu: s.alamat, telpOrtu: s.hpOrtu, alamatSiswa: s.alamat };
      Object.keys(isi).forEach(k => { if ((lama[k] || '') === isi[k] || (!lama[k] && (bawaan[k] || '') === isi[k])) delete isi[k]; });
      if (Object.keys(isi).length) upd[s.id] = Object.assign({ id: s.id, hapus: '' }, lama, upd[s.id] || {}, isi); }); });
  const L = Object.values(upd), K = Object.values(kor), bisaK = can('siswa');
  /* NISN baru tidak boleh sudah dipakai siswa lain */
  const dobel = []; K.forEach(x => x.b = x.b.filter(([f, , , v]) => { if (f !== 'nisn') return true; const o = all.find(y => y.id !== x.s.id && nD(y.nisn) === nD(v)); if (o) dobel.push(`${x.s.nama}: NISN ${v} sudah dipakai ${o.nama}`); return !o; }));
  const KK = K.filter(x => x.b.length);
  dialog(`<h2 data-wide>Impor Excel wali kelas</h2><p class="small mut">${esc(file.name)} · ${baris} baris siswa dibaca.</p>
   <p><b>${L.length}</b> siswa dilengkapi/diperbarui data rapor pelengkapnya (baris yang isinya sama dengan LIMATA dilewati).</p>
   ${KK.length ? `<h3>Perbaikan NISN / NIS / nama (${KK.length} siswa)</h3>${bisaK ? '' : '<p class="note small">Akun ini tidak berhak mengubah data induk siswa. Perbaikan di bawah <b>tidak disimpan</b>; mintakan ke TU/Kesiswaan atau Admin.</p>'}
    <div style="max-height:30vh;overflow:auto"><ol class="small" style="padding-left:22px">${KK.map(x => `<li><b>${esc(x.s.nama)}</b> (${esc(x.s.kelas || '–')}): ${x.b.map(([, l, o, v]) => `${l} <s style="color:#a33">${esc(o || '–')}</s> → <b>${esc(v)}</b>`).join('; ')}</li>`).join('')}</ol></div>` : ''}
   ${dobel.length ? `<p class="note small"><b>Tidak diubah</b> karena NISN sudah dipakai siswa lain:<br>${dobel.map(esc).join('<br>')}</p>` : ''}
   ${tak.length ? `<p class="note small"><b>${tak.length} baris tidak cocok</b> dengan siswa mana pun (NISN, NIS, dan nama berbeda) dan dilewati:<br>${tak.slice(0, 30).map(esc).join('<br>')}${tak.length > 30 ? '<br>…' : ''}</p>` : ''}
   <p class="small mut">Isian kosong di Excel tidak menghapus isian yang sudah ada. Setelah diimpor masih bisa dibatalkan dengan Urungkan.</p>
   <div class="btns" style="justify-content:flex-end"><button class="btn" id="riNo">Batal</button><button class="btn pri" id="riOk" ${L.length || (bisaK && KK.length) ? '' : 'disabled'}>Impor</button></div>`, close => {
    $('#riNo').onclick = close; $('#riOk').onclick = () => { close(); const parts = [];
      if (L.length) { upsertLocal('rpel', L, { undoLabel: 'x' }); parts.push(UNDO.pop()); }
      const SK = bisaK ? KK.map(x => { const o = Object.assign({}, x.s); x.b.forEach(([f, , , v]) => o[f] = v); return o; }) : [];
      if (SK.length) { upsertLocal('siswa', SK, { undoLabel: 'x' }); parts.push(UNDO.pop()); }
      pushUndo(`impor Excel wali kelas (${L.length + SK.length} siswa)`, () => parts.reverse().forEach(u => u.fn()));
      render(); toast(`${L.length} siswa dilengkapi${SK.length ? `, ${SK.length} NISN/NIS/nama diperbaiki` : ''}`, true); };
  });
}
function siswaRpel(el) {
  const kls = kelasAll(); if (!kls.length) { el.innerHTML = '<div class="sheet"><p class="mut">Belum ada siswa aktif yang punya kelas.</p></div>'; return; }
  let k = LS.get('rpK', kls[0]); if (!kls.includes(k)) k = kls[0];
  const ss = kelasMap()[k], w = can('rpel'), vS = LS.get('rpS', 'all'), vSok = lingkup(vS).length ? vS : 'all';
  el.innerHTML = `<div class="sheet"><span class="pill">Cover & rapor pelengkap</span>
   <p class="small mut">Lima halaman F4 per siswa: <b>sampul (cover)</b>, identitas sekolah, identitas peserta didik, keterangan pindah keluar, dan pindah masuk. Nama file: <b>${esc(k)}_01_NAMA SISWA.pdf</b> (nomor absen urut abjad). Isian yang tidak ada di Data Siswa (anak ke, sekolah asal, nama ibu, pekerjaan, wali) dilengkapi lewat <b>Lengkapi</b> atau Excel; yang dibiarkan kosong dicetak kosong.</p>
   <div class="row" style="margin:8px 0"><label class="f">Kelas<select id="rpK">${kls.map(x => `<option ${x === k ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
    <div class="btns"><button class="btn sm pri" id="rpCK">Cetak satu kelas</button><button class="btn sm" id="rpPK">Simpan kelas (1 PDF)</button><button class="btn sm" id="rpZK">Simpan kelas (ZIP, 1 PDF per anak)</button><button class="btn sm" id="rpSet">Pengaturan</button><button class="btn sm" id="rpXk">Unduh Excel isian</button>${w ? '<label class="btn sm" style="cursor:pointer">Impor Excel wali kelas<input type="file" id="rpIk" accept=".xlsx,.xls" hidden></label>' : ''}</div></div>
   <details style="margin:6px 0 12px"><summary>Simpan banyak kelas sekaligus · isian lewat Excel</summary>
    <div class="row" style="margin-top:8px"><label class="f">Untuk<select id="rpS">${lingkupOpts(vSok)}</select></label>
    <div class="btns"><button class="btn sm" id="rpZS">ZIP: folder per kelas, 1 PDF per anak</button><button class="btn sm" id="rpZS2">ZIP: 1 PDF per kelas</button><button class="btn sm" id="rpXs">Unduh Excel isian</button>${w ? '<label class="btn sm" style="cursor:pointer">Impor isian Excel<input type="file" id="rpI" accept=".xlsx,.xls" hidden></label>' : ''}</div></div>
    <p class="small mut">Satu sekolah (±1.000 siswa) butuh beberapa menit; biarkan halaman terbuka sampai berkas ZIP tersimpan.</p></details>
   <div class="scroll" style="max-height:62vh"><table><thead><tr><th>No</th><th>NISN / NIS</th><th>Nama</th><th class="c">L/P</th><th>Data tambahan</th><th></th></tr></thead><tbody>
   ${ss.map((s, i) => { const kr = rpKurang(s); return `<tr><td>${i + 1}</td><td class="small">${esc(s.nisn || '–')}<br><span class="mut">${esc(s.nis || '–')}</span></td><td><b>${esc(s.nama)}</b><div class="small mut">${esc(ttlSiswa(s))}</div></td><td class="c">${esc(s.jk)}</td><td>${kr ? `<span class="tag wait">${kr} isian kosong</span>` : '<span class="tag ok">lengkap</span>'}</td>
    <td style="white-space:nowrap"><button class="btn sm" data-a="lihat" data-id="${esc(s.id)}">Lihat</button> <button class="btn sm" data-a="edit" data-id="${esc(s.id)}">${w ? 'Lengkapi' : 'Data'}</button> <button class="btn sm" data-a="cetak1" data-id="${esc(s.id)}">Cetak</button> <button class="btn sm" data-a="pdf1" data-id="${esc(s.id)}">PDF</button></td></tr>`; }).join('')}</tbody></table></div></div>`;
  $('#rpK').onchange = e => { LS.set('rpK', e.target.value); render(); };
  $('#rpS').onchange = e => { LS.set('rpS', e.target.value); };
  const sv = () => $('#rpS').value;
  $('#rpCK').onclick = () => rpAksi('cetakK', k); $('#rpPK').onclick = () => rpAksi('pdfK', k); $('#rpZK').onclick = () => rpAksi('zipK', k);
  $('#rpZS').onclick = () => rpAksi('zipS', sv()); $('#rpZS2').onclick = () => rpAksi('zipSkelas', sv());
  $('#rpXs').onclick = () => rpXls(sv()); $('#rpSet').onclick = rpAtur;
  $('#rpXk').onclick = () => rpXls('k:' + k);
  [$('#rpI'), $('#rpIk')].forEach(inp => inp && (inp.onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) rpImpor(f).catch(er => toast('Gagal membaca file: ' + er.message)); }));
  el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const a = b.dataset.a, id = b.dataset.id; if (a === 'lihat') rpLihat(id); else if (a === 'edit') rpEdit(id); else rpAksi(a, id); });
}
