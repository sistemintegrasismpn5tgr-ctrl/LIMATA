/* ===== SK Pembagian Tugas + Lampiran I–VI (setara Sistem Wakasek) ===== */
const ORD = ['Kesatu', 'Kedua', 'Ketiga', 'Keempat', 'Kelima', 'Keenam', 'Ketujuh', 'Kedelapan', 'Kesembilan', 'Kesepuluh', 'Kesebelas', 'Kedua belas', 'Ketiga belas'];
const SKT_DEF = {
  noSK: '', tglSK: '', tempatSK: '', noSKPokja: '',
  tentang: 'PEMBAGIAN TUGAS DALAM KEGIATAN PROSES BELAJAR MENGAJAR, TUGAS TAMBAHAN GURU, BIMBINGAN & KONSELING (BK), KEPANITIAAN, GURU WALI DAN TATA USAHA',
  dinas: 'Dinas Pendidikan Kota Tangerang', provinsi: 'Provinsi Banten', pengawas: 'ARUM PURI S., S. Si., M. Pd.', nipPengawas: '19781218 200801 2 004',
  menimbang: 'Bahwa proses belajar mengajar merupakan inti dari penyelenggaraan pendidikan yang harus dilaksanakan secara efektif, efisien, dan berkesinambungan;\nBahwa untuk menjamin keterlaksanaan kegiatan pembelajaran, bimbingan dan konseling, serta tugas tambahan secara optimal, perlu ditetapkan pembagian tugas guru secara tertib dan formal;\nBahwa berdasarkan hasil rapat dewan guru dan staf TU, perlu menetapkan Surat Keputusan tentang Pembagian Tugas Tahun Pelajaran {TP} sebagai dasar pelaksanaan tugas.',
  mengingat: 'Undang-undang No. 20 Tahun 2003, tentang Sistem Pendidikan Nasional\nUndang-undang No. 14 Tahun 2005, tentang Guru dan Dosen\nUndang-Undang Nomor 23 Tahun 2014 tentang Pemerintahan Daerah\nPeraturan Pemerintah Nomor 4 Tahun 2022 tentang Perubahan atas PP No. 57 Tahun 2021 tentang Standar Nasional Pendidikan\nPermenPANRB Nomor 21 Tahun 2024 tentang Jabatan Fungsional Guru\nPeraturan BKN Nomor 3 Tahun 2023 tentang Angka Kredit, Kenaikan Pangkat, dan Jenjang Jabatan Fungsional\nPermendikdasmen Nomor 11 Tahun 2025 tentang Pemenuhan Beban Kerja Guru\nKalender Pendidikan Tahun Pelajaran {TP} Dinas Pendidikan Kota Tangerang',
  menetapkan: 'Pembagian tugas dalam kegiatan Akademik Tahun Pelajaran {TP}',
  diktum: 'Pembagian tugas guru dalam Kegiatan Proses Belajar Mengajar seperti tersebut pada lampiran I Surat Keputusan ini.\nMenugaskan guru untuk melaksanakan tugas tambahan seperti tersebut pada lampiran II Surat Keputusan ini.\nPembagian tugas guru dalam kegiatan proses Bimbingan dan Konseling (BK) seperti tersebut pada lampiran III Surat Keputusan ini.\nMenugaskan guru untuk melaksanakan tugas dalam kepanitiaan seperti tersebut pada lampiran IV Surat Keputusan ini.\nPembagian tugas guru dalam kegiatan guru wali seperti tersebut pada lampiran V Surat Keputusan ini.\nPembagian tugas guru dan staf tata usaha dalam pembagian tugas tenaga administrasi seperti tersebut pada lampiran VI Surat Keputusan ini.\nMasing-masing guru melaporkan pelaksanaan tugasnya secara tertulis dan berkala kepada Kepala Sekolah.\nApabila terdapat kekeliruan dalam Keputusan ini, akan diperbaiki sebagaimana mestinya.\nKeputusan ini mulai berlaku sejak tanggal ditetapkan.',
  tembusan: 'Kepala Dinas Pendidikan Kota Tangerang\nYang bersangkutan untuk dilaksanakan\nArsip'
};
const SKT_LBL = [['noSK', 'Nomor SK'], ['tglSK', 'Tanggal SK (mis. 13 Juli 2026)'], ['tempatSK', 'Ditetapkan di (kosong = kota sekolah)'], ['noSKPokja', 'Nomor SK POKJA (terpisah)'], ['dinas', 'Nama dinas'], ['provinsi', 'Provinsi'], ['pengawas', 'Nama pengawas pembina'], ['nipPengawas', 'NIP pengawas'], ['tentang', 'Tentang', 3], ['menimbang', 'Menimbang (satu butir per baris)', 5], ['mengingat', 'Mengingat (satu butir per baris)', 8], ['menetapkan', 'Menetapkan', 2], ['diktum', 'Diktum Kesatu, Kedua, … (satu per baris)', 8], ['tembusan', 'Tembusan (satu per baris)', 3]];
function SKT() { let o = {}; try { o = JSON.parse(cfg('skTeks') || '{}'); } catch (e) { } const t = Object.assign({}, SKT_DEF, o); t.tempatSK = t.tempatSK || cfg('kota') || 'Tangerang'; return t; }
const TPd = () => tpAktif().replace(/\s*\/\s*/, ' - ');
const baris = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean);
const tpRep = s => String(s).replace(/\{TP\}/g, TPd());
const kodeNum = g => { const m = String(g.kode || '').match(/\d+/); return m ? +m[0] : 999; };
const golTxt = g => String(g.gol || '').replace(/^PPPK\s*/, '') || '-';
function orangMap() { const m = {}; pegawaiP('Guru').concat(pegawaiP('Tendik')).forEach(g => m[g.id] = g); return m; }
function dukNoMap() { const m = {}; dukData().pend.forEach((g, i) => m[g.id] = i + 1); return m; }

/* kepala lampiran (rata kiri) + judul */
function skHead(lamp, judul, extra = '', nomor) { const T = SKT();
  return `${'' /* tanpa kop: lampiran menyatu dengan SK */}<table class="lmp"><tr><td>Lampiran ${esc(lamp)}</td><td>:</td><td>Surat Keputusan Kepala ${esc(cfg('sekolah'))}</td></tr><tr><td>Nomor</td><td>:</td><td>${esc(nomor || T.noSK || '……………………')}</td></tr><tr><td>Tanggal</td><td>:</td><td>${esc(T.tglSK || '……………………')}</td></tr></table>
   <p class="jd" style="margin-top:10px">${esc(judul)}</p>${extra}<p class="jd">TAHUN PELAJARAN ${esc(TPd())}</p><div style="height:8px"></div>`; }
const ttdSK = () => { const T = SKT(); return `<div class="ttd1"><div>${esc(T.tempatSK)}, ${esc(T.tglSK || '……………………')}<br>Kepala Sekolah,<div class="sp"></div>${esc(cfg('kepsek') || '……………………………………')}<br>NIP. ${esc(cfg('nipKepsek') || '')}</div></div>`; };

function gCoverSK() { const T = SKT(), th = (String(T.tglSK).match(/\d{4}/) || [tpAktif().slice(0, 4)])[0];
  return halaman(`<div class="skcov"><div class="a">SURAT KEPUTUSAN<br>KEPALA ${esc(String(cfg('sekolah')).toUpperCase())}</div><div>Nomor : ${esc(T.noSK || '……………………')}</div><div>Tentang</div><div class="b">${esc(T.tentang.toUpperCase())}</div><div>TAHUN PELAJARAN ${esc(TPd())}</div>
   <img src="assets/logo-kota.png" alt=""><div class="c2">${esc(T.dinas.toUpperCase())}<br>${esc(th)}</div></div>`); }
function gIsiSK() { const T = SKT();
  const list = (arr, mark) => arr.map((x, i) => `<tr><td class="mk">${mark(i)}</td><td class="jt">${esc(tpRep(x))}</td></tr>`).join('');
  const blok = (lbl, inner) => `<tr><td class="lb">${lbl}</td><td class="tt">:</td><td><table class="in">${inner}</table></td></tr>`;
  return halaman(`<div class="skisi">${kopImg()}<p class="jd">SURAT KEPUTUSAN<br>KEPALA ${esc(String(cfg('sekolah')).toUpperCase())}<br>${esc(T.dinas.toUpperCase())}</p><p style="text-align:center">Nomor : ${esc(T.noSK || '……………………')}</p>
   <p style="text-align:center;margin-top:4px">Tentang :</p><p class="jd" style="margin:0 12mm">${esc(T.tentang.toUpperCase())}<br>TAHUN PELAJARAN ${esc(TPd())}</p>
   <p style="text-align:center;margin-top:8px">Dengan Rahmat Tuhan Yang Maha Esa</p><p style="text-align:center">Kepala ${esc(cfg('sekolah'))}, ${esc(T.dinas)}<br>${esc(T.provinsi)}</p><div style="height:6px"></div>
   <table class="skb">${blok('Menimbang', list(baris(T.menimbang), i => String.fromCharCode(97 + i) + '.'))}<tr><td colspan="3" style="height:4px"></td></tr>${blok('Mengingat', list(baris(T.mengingat), i => (i + 1) + '.'))}</table>
   <p class="jd" style="margin:8px 0 4px;letter-spacing:2px">MEMUTUSKAN</p>
   <table class="skb"><tr><td class="lb">Menetapkan</td><td class="tt">:</td><td class="jt">${esc(tpRep(T.menetapkan))}</td></tr>${baris(T.diktum).map((x, i) => `<tr><td class="lb">${ORD[i] || (i + 1)}</td><td class="tt">:</td><td class="jt">${esc(tpRep(x))}</td></tr>`).join('')}</table>
   <div class="ttd2 sk"><div><br>Mengetahui :<br>Pengawas Pembina,<div class="sp"></div>${esc(T.pengawas)}<br>NIP. ${esc(T.nipPengawas)}</div><div><table class="in"><tr><td>Ditetapkan di</td><td>:</td><td>${esc(T.tempatSK)}</td></tr><tr><td>Pada tanggal</td><td>:</td><td>${esc(T.tglSK || '……………………')}</td></tr></table>Kepala Sekolah,<div class="sp"></div>${esc(cfg('kepsek') || '……………………………………')}<br>NIP. ${esc(cfg('nipKepsek') || '')}</div></div>
   <div style="margin-top:4px;font-size:10pt;line-height:1.1">Tembusan:<br>${baris(T.tembusan).map((x, i) => `${i + 1}. ${esc(x)}`).join('<br>')}</div></div>`); }

function gLampI() {
  const rb = rombelTP(), B = hitungBeban().filter(b => b.ajar.length), O = orangMap();
  const T = [7, 8, 9].map(t => rb.filter(r => +jenjangOf(r.nama) === t)).filter(x => x.length);
  B.sort((a, b) => kodeNum(O[a.g.id] || {}) - kodeNum(O[b.g.id] || {}) || urutNama(a.g, b.g));
  const rows = B.map((b, i) => { const g = O[b.g.id] || b.g, jp = {}; b.ajar.forEach(a => jp[a.r.id] = (jp[a.r.id] || 0) + a.jp);
    const mp = uniq(b.ajar.map(a => a.m.nama).filter(Boolean)).join(', '), tamb = b.tamb.filter(x => x.hitung).map(x => x.nama).join(', ');
    return `<tr><td class="c">${i + 1}</td><td class="nm">${fitNm(g.nama, 28, 7.5)}<br><span class="np">NIP. ${esc(g.nip || '-')}</span></td><td class="c">${esc(golTxt(g))}</td><td>${esc(g.jabatan || '')}</td><td>${esc(mp)}</td>${rb.map(r => `<td class="c">${jp[r.id] || ''}</td>`).join('')}<td class="c"><b>${b.jtm}</b></td><td>${esc(tamb)}</td><td class="c">${b.ekuiv || ''}</td><td class="c"><b>${b.total}</b></td></tr>`; }).join('');
  return halaman(skHead('I', 'PEMBAGIAN TUGAS GURU DALAM PROSES BELAJAR MENGAJAR') + `<table class="t l1"><colgroup><col style="width:6mm"><col style="width:44mm"><col style="width:9mm"><col style="width:20mm"><col style="width:24mm">${rb.map(() => '<col>').join('')}<col style="width:8mm"><col style="width:32mm"><col style="width:8mm"><col style="width:9mm"></colgroup>
   <thead><tr><th rowspan="2">No.</th><th rowspan="2">NAMA / NIP</th><th rowspan="2">GOL/ RUANG</th><th rowspan="2">JENIS GURU</th><th rowspan="2">MATA PELAJARAN</th>${T.map(L => `<th colspan="${L.length}">KELAS ${ROMAWI[jenjangOf(L[0].nama)]}</th>`).join('')}<th rowspan="2">JUM JAM</th><th rowspan="2">TUGAS TAMBAHAN</th><th rowspan="2">TAM-<br>BAHAN</th><th rowspan="2">BEBAN KERJA</th></tr>
   <tr>${rb.map(r => `<th>${esc(String(r.nama).replace(/^[789]/, ''))}</th>`).join('')}</tr></thead><tbody>${rows || `<tr><td colspan="${9 + rb.length}" class="c">Belum ada pembagian tugas mengajar</td></tr>`}</tbody></table>` + ttdSK(), true);
}
/* kelompok lampiran dari Referensi tugas tambahan */
function lampGroups() { const R = REF(), out = [];
  R.kategori.forEach(k => { if (k.lamp === 'IV' || k.lamp === 'POKJA') uniq([...(R.jenis[k.nama] || []), ...ttAktif().filter(t => t.kategori === k.nama).map(t => t.jenis)]).forEach(j => out.push({ id: k.nama + '|' + j, label: `${k.lamp} – ${j}`, k, j })); else out.push({ id: k.nama, label: `${k.lamp} – ${k.nama}`, k }); });
  return out; }
function lampData(G) {
  let rows = ttAktif().filter(t => t.kategori === G.k.nama && (!G.j || t.jenis === G.j));
  if (G.k.nama === 'Wali Kelas' && !rows.length) rows = rombelTP().filter(r => r.waliId).map(r => ({ guruId: r.waliId, jenis: 'Wali Kelas ' + r.nama, peran: '', ket: '', jam: '' }));
  const D = dukNoMap(), kd = t => D[t.guruId] || 999;
  if (G.j) rows.sort((a, b) => PERAN_ORD(a.peran) - PERAN_ORD(b.peran) || kd(a) - kd(b));
  else { const ord = jenisOpsi(G.k.nama); rows.sort((a, b) => { const ia = ord.indexOf(a.jenis), ib = ord.indexOf(b.jenis); return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib) || String(a.jenis).localeCompare(b.jenis, 'id', { numeric: true }) || kd(a) - kd(b); }); }
  return rows;
}
function gLampTT(G) {
  const rows = lampData(G), O = orangMap(), pok = G.k.lamp === 'POKJA';
  const judul = `PEMBAGIAN TUGAS TAMBAHAN GURU SEBAGAI ${G.k.judul}${!G.j && G.k.sub ? ' ' + G.k.sub : ''}`;
  return halaman(skHead(pok ? 'SK POKJA' : G.k.lamp, judul, (G.j ? `<p class="jd">${esc(G.j.toUpperCase())}</p>` : '') + `<p class="jd">${esc(String(cfg('sekolah')).toUpperCase())}</p>`, pok ? SKT().noSKPokja : '') +
   `<table class="t"><colgroup><col style="width:10mm"><col><col style="width:42mm"><col style="width:52mm"><col style="width:26mm"></colgroup><thead><tr><th>No</th><th>Nama / NIP</th><th>Pangkat, Gol / Jabatan</th><th>${G.j ? 'Tugas dalam ' + (pok ? 'Tim' : 'Panitia') : 'Tugas Tambahan'}</th><th>Keterangan</th></tr></thead><tbody>
   ${rows.map((t, i) => { const g = O[t.guruId] || {}; return `<tr><td class="c">${i + 1}</td><td class="nm">${fitNm(g.nama || '', 30, 11)}<br><span class="np">NIP. ${esc(g.nip || '-')}</span></td><td class="c">${esc(g.pangkat || pangkatDUK(g) || '-')}<br><span class="np">${esc(g.jabatan || '')}</span></td><td>${esc(G.j ? (t.peran || 'Anggota') : t.jenis + (t.peran ? ' (' + t.peran + ')' : ''))}</td><td class="c">${esc(t.ket || (nNum(t.jam) ? t.jam + ' jam' : ''))}</td></tr>`; }).join('') || '<tr><td colspan="5" class="c">Belum ada data</td></tr>'}</tbody></table>` + ttdSK());
}
function gLampV() {
  const O = orangMap(), D = dukNoMap(), gl = Object.values(O).filter(g => g.jenis === 'Guru' && +g.siswaAsuh > 0).sort((a, b) => (+a.urutDUK || D[a.id] || 999) - (+b.urutDUK || D[b.id] || 999) || kodeNum(a) - kodeNum(b));
  const mp = Object.fromEntries(live('mapel').map(m => [m.kode, m.nama])), tot = gl.reduce((s, g) => s + (+g.siswaAsuh || 0), 0);
  return halaman(skHead('V', 'PEMBAGIAN TUGAS GURU WALI') + `<table class="t"><colgroup><col style="width:10mm"><col><col style="width:18mm"><col style="width:34mm"><col style="width:36mm"><col style="width:22mm"></colgroup><thead><tr><th>No.</th><th>NAMA / NIP</th><th>GOL/ RUANG</th><th>JENIS GURU</th><th>MATA PELAJARAN</th><th>JUMLAH SISWA ASUH</th></tr></thead><tbody>
   ${gl.map((g, i) => `<tr><td class="c">${i + 1}</td><td class="nm">${fitNm(g.nama, 30, 11)}<br><span class="np">NIP. ${esc(g.nip || '-')}</span></td><td class="c">${esc(golTxt(g))}</td><td>${esc(g.jabatan || '')}</td><td>${esc(mp[g.mapelUtama] || '')}</td><td class="c">${esc(g.siswaAsuh)}</td></tr>`).join('') || '<tr><td colspan="6" class="c">Isi "Jumlah siswa asuh" di menu Guru, Tendik & DUK</td></tr>'}
   <tr><td colspan="5" style="text-align:right"><b>Jumlah</b></td><td class="c"><b>${tot}</b></td></tr></tbody></table>` + ttdSK());
}
function gLampVI() {
  const rows = live('tu').sort((a, b) => nNum(a.urut) - nNum(b.urut) || a.nama.localeCompare(b.nama, 'id')), grp = [];
  rows.forEach(r => { const k = (r.urut || '') + '|' + normH(r.nama), last = grp[grp.length - 1]; if (last && last.k === k) last.items.push(r); else grp.push({ k, r, items: [r] }); });
  const body = grp.map((g, gi) => g.items.map((it, ii) => `<tr>${ii === 0 ? `<td class="c" rowspan="${g.items.length}">${gi + 1}</td><td rowspan="${g.items.length}">${esc(g.r.nama)}</td><td rowspan="${g.items.length}" class="c">${esc(g.r.nip || '')}</td><td rowspan="${g.items.length}">${esc(g.r.jabatan || '')}</td>` : ''}<td>${esc(it.tugas || '')}</td><td style="white-space:pre-line">${esc(it.fungsi || '')}</td><td style="white-space:pre-line">${esc(it.ket || '')}</td></tr>`).join('')).join('');
  return halaman(skHead('VI', 'DAFTAR PEMBAGIAN TUGAS TENAGA ADMINISTRASI', `<p class="jd">${esc(String(cfg('sekolah')).toUpperCase())}</p>`) + `<table class="t l6"><colgroup><col style="width:9mm"><col style="width:48mm"><col style="width:40mm"><col style="width:38mm"><col style="width:40mm"><col><col style="width:40mm"></colgroup><thead><tr><th>NO</th><th>NAMA</th><th>NIP</th><th>JABATAN</th><th>TUGAS TAMBAHAN</th><th>TUGAS & FUNGSI</th><th>KET</th></tr></thead><tbody>${body || '<tr><td colspan="7" class="c">Isi di menu Tugas Tambahan → Tugas TU</td></tr>'}</tbody></table>` + ttdSK(), true);
}
function lampList() { const gr = lampGroups(), by = r => gr.filter(x => x.k.lamp === r), tt = G => ({ id: G.id, label: G.label + (G.k.lamp === 'POKJA' ? ' (SK terpisah)' : ''), f: () => gLampTT(G), n: () => lampData(G).length, pokja: G.k.lamp === 'POKJA' });
  return [{ id: '__cover', label: 'Cover SK', f: gCoverSK, n: -1 }, { id: '__sk', label: 'Isi Surat Keputusan', f: gIsiSK, n: -1 }, { id: '__I', label: 'I – Pembagian tugas mengajar (KBM)', f: gLampI, n: () => hitungBeban().filter(b => b.ajar.length).length },
    ...by('II').map(tt), ...by('III').map(tt), ...by('IV').map(tt),
    { id: '__V', label: 'V – Guru wali', f: gLampV, n: () => pegawaiP('Guru').filter(g => +g.siswaAsuh > 0).length }, { id: '__VI', label: 'VI – Tenaga administrasi (TU)', f: gLampVI, n: () => live('tu').length },
    ...gr.filter(x => !['II', 'III', 'IV'].includes(x.k.lamp)).map(tt)]; }
const skLengkap = () => lampList().filter(x => !x.pokja && (x.n === -1 || x.n() > 0)).map(x => x.f());

function skExcel() {
  const wb = XLSX.utils.book_new(), O = orangMap(), rb = rombelTP();
  const B = hitungBeban().filter(b => b.ajar.length).sort((a, b) => kodeNum(O[a.g.id] || {}) - kodeNum(O[b.g.id] || {}) || urutNama(a.g, b.g));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['LAMPIRAN I · PEMBAGIAN TUGAS GURU DALAM PROSES BELAJAR MENGAJAR · TP ' + tpAktif()], [], ['No', 'Nama', 'NIP', 'Gol', 'Jenis guru', 'Mapel', ...rb.map(r => r.nama), 'Jum jam', 'Tugas tambahan', 'Tambahan', 'Beban kerja'],
    ...B.map((b, i) => { const g = O[b.g.id] || b.g, jp = {}; b.ajar.forEach(a => jp[a.r.id] = (jp[a.r.id] || 0) + a.jp); return [i + 1, g.nama, g.nip, golTxt(g), g.jabatan || '', uniq(b.ajar.map(a => a.m.nama)).join(', '), ...rb.map(r => jp[r.id] || ''), b.jtm, b.tamb.filter(x => x.hitung).map(x => x.nama).join(', '), b.ekuiv || '', b.total]; })]), 'Lampiran I');
  const tt = []; lampGroups().forEach(G => lampData(G).forEach((t, i) => { const g = O[t.guruId] || {}; tt.push([G.k.lamp, G.k.nama, G.j || t.jenis, i + 1, g.nama, g.nip, g.pangkat || pangkatDUK(g), t.peran || '', t.ket || (nNum(t.jam) ? t.jam + ' jam' : '')]); }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Lampiran', 'Kategori', 'Tugas / panitia', 'No', 'Nama', 'NIP', 'Pangkat/Gol', 'Peran', 'Keterangan'], ...tt]), 'Lampiran II-IV');
  saveFile(`Lampiran SK Pembagian Tugas ${tpAktif().replace('/', '-')}.xlsx`, xlsxBlob(wb));
}
VIEWS.sk = el => {
  const L = lampList(); let cur = LS.get('skL', '__cover'); if (!L.find(x => x.id === cur)) cur = '__cover'; const X = L.find(x => x.id === cur), T = SKT(), w = has('Kurikulum', 'Kepala Sekolah') || isAdmin();
  const cnt = x => x.n === -1 ? '' : ` (${x.n()})`;
  el.innerHTML = `<div class="sheet"><span class="pill">SK pembagian tugas · TP ${esc(tpAktif())} · Semester ${esc(semAktif())}</span>
   ${!T.noSK || !T.tglSK ? `<p class="note small">Nomor dan tanggal SK belum diisi. Klik <b>Nomor & teks SK</b>.</p>` : `<p class="small mut">Nomor ${esc(T.noSK)} · tanggal ${esc(T.tglSK)}</p>`}
   <div class="row" style="margin:8px 0"><label class="f">Dokumen<select id="skL" style="max-width:440px">${L.map(x => `<option value="${esc(x.id)}" ${x.id === cur ? 'selected' : ''}>${esc(x.label)}${cnt(x)}</option>`).join('')}</select></label>
    <div class="btns"><button class="btn sm" id="skV">Lihat & cetak dokumen ini</button><button class="btn sm pri" id="skAll">SK lengkap (cover + SK + Lampiran I–VI)</button><button class="btn sm" id="skX">Unduh Excel lampiran</button>${w ? '<button class="btn sm" id="skT">Nomor & teks SK</button>' : ''}</div></div>
   <p class="small mut">SK lengkap memuat cover, isi SK, lalu semua lampiran yang sudah berisi data (lampiran POKJA tidak ikut karena SK-nya terpisah). Lampiran I dan VI tercetak mendatar. Isi lampiran diambil dari Pembagian Tugas, Tugas Tambahan (termasuk Tugas TU), Rombel (wali kelas), dan data Guru & DUK (pangkat, jabatan, siswa asuh).</p>
   <div class="preview" style="max-height:62vh">${X.f()}</div></div>`;
  $('#skL').onchange = e => { LS.set('skL', e.target.value); render(); };
  $('#skV').onclick = () => pratinjau(X.label, [X.f()], { xlsx: skExcel });
  $('#skAll').onclick = () => pratinjau('SK Pembagian Tugas lengkap', skLengkap(), { xlsx: skExcel });
  $('#skX').onclick = skExcel;
  $('#skT') && ($('#skT').onclick = skTeks);
};
function skTeks() {
  const T = SKT();
  dialog(`<h2>Nomor & teks SK</h2><p class="small mut">Tersimpan otomatis. Tulis <b>{TP}</b> untuk tahun pelajaran aktif. Kosongkan sebuah isian untuk kembali ke teks bawaan.</p>
   <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">${SKT_LBL.map(([k, l, r]) => r ? `<label class="f" style="grid-column:1/-1">${esc(l)}<textarea data-sk="${k}" rows="${r}">${esc(T[k])}</textarea></label>` : `<label class="f">${esc(l)}<input data-sk="${k}" value="${esc(T[k])}"></label>`).join('')}</div>
   <div class="btns" style="justify-content:flex-end;margin-top:12px"><button class="btn pri" id="skOk">Selesai</button></div>`, close => {
    $('#skOk').onclick = () => { close(); render(); };
    $('#dlgBody').querySelectorAll('[data-sk]').forEach(i => i.onchange = () => { let o = {}; try { o = JSON.parse(cfg('skTeks') || '{}'); } catch (e) { } const v = i.value.trim(); if (v) o[i.dataset.sk] = v; else delete o[i.dataset.sk];
      upsertLocal('config', [{ id: 'skTeks', value: JSON.stringify(o) }], { undoLabel: 'ubah teks SK' }); toast('Tersimpan', true); });
  });
}
