/* ===== TATA USAHA · KEPEGAWAIAN (memakai data induk pegawai yang sama: users + profil) ===== */
const RIW_F = {
  pangkat: { l: 'Riwayat kepangkatan', f: [['gol', 'Golongan', GOL.map(x => x[0])], ['pangkat', 'Pangkat'], ['tmt', 'TMT', 'date'], ['noSK', 'Nomor SK'], ['tglSK', 'Tanggal SK', 'date'], ['pejabat', 'Pejabat penetap']] },
  jabatan: { l: 'Riwayat jabatan', f: [['jabatan', 'Jabatan'], ['tmt', 'TMT', 'date'], ['noSK', 'Nomor SK'], ['tglSK', 'Tanggal SK', 'date'], ['unit', 'Unit kerja']] },
  pendidikan: { l: 'Riwayat pendidikan', f: [['jenjang', 'Jenjang', PEND], ['nama', 'Nama sekolah / PT'], ['jurusan', 'Jurusan'], ['lulus', 'Tahun lulus'], ['noIjazah', 'Nomor ijazah']] },
  pelatihan: { l: 'Riwayat pelatihan', f: [['nama', 'Nama diklat / pelatihan'], ['penyelenggara', 'Penyelenggara'], ['mulai', 'Mulai', 'date'], ['selesai', 'Selesai', 'date'], ['jp', 'Jumlah JP', 'number'], ['sertifikat', 'No. sertifikat']] },
  keluarga: { l: 'Keluarga (untuk SKUMPTK)', f: [['hubungan', 'Hubungan', ['Suami', 'Istri', 'Anak kandung', 'Anak tiri', 'Anak angkat']], ['nama', 'Nama'], ['tglLahir', 'Tanggal lahir', 'date'], ['tglNikah', 'Tanggal nikah (pasangan)', 'date'], ['pekerjaan', 'Pekerjaan / sekolah'], ['tanggungan', 'Masuk tanggungan', ['Ya', 'Tidak']], ['ket', 'Keterangan (mis. cerai, meninggal, bekerja)']] }
};
const DOK_DEF = ['SK CPNS / SK pengangkatan', 'SK PNS / PPPK', 'SK pangkat terakhir', 'SK jabatan fungsional terakhir', 'SK KGB terakhir', 'Ijazah & transkrip terakhir', 'KTP', 'Kartu Keluarga', 'NPWP', 'Kartu pegawai (Karpeg)', 'Karis / Karsu', 'Kartu Taspen', 'BPJS Kesehatan', 'Sertifikat pendidik', 'SKP / penilaian kinerja terakhir', 'Akta kelahiran anak'];
const JENIS_CUTI = ['Cuti Tahunan', 'Cuti Sakit', 'Cuti Alasan Penting', 'Cuti Melahirkan', 'Cuti Besar', 'Cuti di Luar Tanggungan Negara', 'Izin'];
const ST_PROSES = ['Pemantauan', 'Persiapan berkas', 'Berkas lengkap', 'Diusulkan', 'Selesai', 'Batal'];
function aturPeg() { const o = cfgObj('aturPeg'); return { kgb: +o.kgb || 2, kp: +o.kp || 4, pensiunGuru: +o.pensiunGuru || 60, pensiunTendik: +o.pensiunTendik || 58, ingat: +o.ingat || 3, sabtu: o.sabtu === '1', kuota: +o.kuota || 12, dok: Array.isArray(o.dok) && o.dok.length ? o.dok : DOK_DEF }; }
const riw = (pid, jenis) => live('pegRiwayat').filter(r => r.pegawaiId === pid && (!jenis || r.jenis === jenis)).map(r => { let d = {}; try { d = JSON.parse(r.data || '{}'); } catch (e) { } return Object.assign({ _r: r }, d, { id: r.id, tanggal: r.tanggal, status: r.status }); });
const tambahTh = (iso, th) => { if (!iso) return ''; const d = new Date(iso + 'T00:00:00'); d.setFullYear(d.getFullYear() + th); return d.toISOString().slice(0, 10); };
const selisihHari = iso => Math.round((new Date(iso + 'T00:00:00') - new Date(todayISO() + 'T00:00:00')) / 864e5);
const bisaKepeg = () => bisaSub('kepegawaian');

/* hari kerja (Senin–Jumat, Sabtu bila dikonfigurasi), tanpa libur kalender */
function hariKerja(iso, sabtu) { const d = new Date(iso + 'T00:00:00').getDay(); if (d === 0 || (d === 6 && !sabtu)) return false; return !hariLibur(iso); }
function hitungHariKerja(a, b, sabtu) { if (!a || !b || b < a) return 0; let n = 0; for (let d = new Date(a + 'T00:00:00'); d <= new Date(b + 'T00:00:00'); d.setDate(d.getDate() + 1)) { const iso = d.toISOString().slice(0, 10); if (hariKerja(iso, sabtu)) n++; } return n; }

/* ---------- perkiraan KGB, kenaikan pangkat, pensiun (bukan penetapan resmi) ---------- */
function perkiraanPeg(g) {
  const A = aturPeg(), asn = /PNS|PPPK|CPNS/i.test(g.status || '') || !!(g.nip && g.nip.replace(/\D/g, '').length >= 18), out = [];
  if (!asn) return out;
  const kgbAkhir = riw(g.id, 'kgb').filter(x => x.status === 'Selesai' && x.tmt).map(x => x.tmt).sort().pop() || g.tmtKgb || g.tmtGol;
  if (kgbAkhir) out.push({ jenis: 'kgb', label: 'Kenaikan Gaji Berkala', tgl: tambahTh(kgbAkhir, A.kgb), dasar: 'KGB/TMT terakhir ' + tgl2(kgbAkhir) });
  else out.push({ jenis: 'kgb', label: 'Kenaikan Gaji Berkala', tgl: '', dasar: 'Data TMT belum lengkap' });
  const tmtGol = riw(g.id, 'pangkat').map(x => x.tmt).filter(Boolean).sort().pop() || g.tmtGol;
  out.push({ jenis: 'kp', label: 'Kenaikan pangkat', tgl: tmtGol ? tambahTh(tmtGol, A.kp) : '', dasar: tmtGol ? 'TMT golongan ' + tgl2(tmtGol) + ' (perkiraan reguler, cek angka kredit)' : 'TMT golongan belum diisi' });
  const lahir = g.tglLahir || (g.nip && /^\d{8}/.test(g.nip.replace(/\s/g, '')) ? (n => `${n.slice(0, 4)}-${n.slice(4, 6)}-${n.slice(6, 8)}`)(g.nip.replace(/\s/g, '')) : '');
  if (lahir) { const bup = g.jenis === 'Tendik' ? A.pensiunTendik : A.pensiunGuru, t = tambahTh(lahir, bup), d = new Date(t + 'T00:00:00'); d.setMonth(d.getMonth() + 1, 1); out.push({ jenis: 'pensiun', label: 'Pensiun (BUP ' + bup + ' th)', tgl: d.toISOString().slice(0, 10), dasar: 'Lahir ' + tgl2(lahir) }); }
  return out;
}

/* ---------- daftar hadir manual pegawai: F4 mendatar, tanggal mendatar, rekap H DL S I A ---------- */
function gDaftarHadirPeg(bulan, opsi = {}) {
  const [y, m] = bulan.split('-').map(Number), nHari = new Date(y, m, 0).getDate(), A = aturPeg(), sabtu = opsi.sabtu ?? A.sabtu;
  const D = dukData(), P = [...D.pend, ...D.tend, ...(opsi.luar ? D.luar || [] : [])];
  const hari = Array.from({ length: nHari }, (_, i) => { const iso = `${y}-${String(m).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`; return { n: i + 1, iso, libur: !hariKerja(iso, sabtu) }; });
  const R = opsi.rekap ? Object.fromEntries(live('hadirPeg').filter(r => r.bulan === bulan).map(r => [r.pegawaiId, r])) : {};
  const wTgl = Math.max(5, Math.min(7.2, (308 - 8 - 62 - 5 * 7) / nHari));
  const head = `<thead><tr><th rowspan="2" style="width:8mm">NO</th><th rowspan="2" style="width:62mm">NAMA / NIP</th><th colspan="${nHari}">TANGGAL</th><th colspan="5">REKAP</th></tr>
   <tr>${hari.map(h => `<th class="${h.libur ? 'lb' : ''}" style="width:${wTgl.toFixed(2)}mm">${h.n}</th>`).join('')}${['H', 'DL', 'S', 'I', 'A'].map(k => `<th style="width:7mm">${k}</th>`).join('')}</tr></thead>`;
  const body = P.map((g, i) => { const r = R[g.id] || {}; return `<tr><td class="c">${i + 1}</td><td class="nm"><div class="nm1">${esc(g.nama)}</div><div class="nip">NIP. ${esc(g.nip || '-')}</div></td>${hari.map(h => `<td class="${h.libur ? 'lb' : ''}"></td>`).join('')}${['H', 'DL', 'S', 'I', 'A'].map(k => `<td class="c">${esc(r[k] || '')}</td>`).join('')}</tr>`; }).join('');
  const ttd = `<div class="ttd1" style="margin-top:6mm"><div>${esc(cfg('kota') || 'Tangerang')}, ${tglPanjang(`${y}-${String(m).padStart(2, '0')}-${String(nHari).padStart(2, '0')}`)}<br>Mengetahui,<br>Kepala Sekolah,<div class="sp"></div>${esc(cfg('kepsek') || '……………………')}<br>NIP. ${esc(cfg('nipKepsek') || '')}</div></div>`;
  return halaman(`<p class="jd" style="margin:0">DAFTAR HADIR PEGAWAI</p><p class="jd" style="margin:0">${esc((cfg('sekolah') || 'SMP NEGERI 5 TANGERANG').toUpperCase())}</p><p class="jd" style="margin:0 0 4mm">BULAN ${esc(blnPanjang(bulan).toUpperCase())}</p>
   <table class="dhp">${head}<tbody>${body || `<tr><td colspan="${nHari + 7}" class="c">Belum ada data pegawai.</td></tr>`}</tbody></table>
   <p class="small" style="font-size:8pt;margin:2mm 0 0">Keterangan: H = hadir, DL = dinas luar, S = sakit, I = izin, A = tanpa keterangan. Kolom abu-abu = hari libur${sabtu ? '' : ' / Sabtu'} / Minggu.</p>${ttd}`, true);
}

/* ---------- tampilan Kepegawaian ---------- */
const KP_TABS = [['data', 'Database & kelengkapan'], ['pr', 'Personal record'], ['riwayat', 'Riwayat'], ['dokumen', 'Dokumen & pembatas'], ['cuti', 'Cuti & izin'], ['hadir', 'Daftar hadir & rekap'], ['proses', 'KGB · Pangkat · Pensiun · Mutasi'], ['skumptk', 'SKUMPTK'], ['surat', 'Surat tugas & keterangan'], ['tenggat', 'Monitoring tenggat'], ['atur', 'Pengaturan']];
VIEWS.kepeg = el => {
  if (perluGS(el, 'pegRiwayat')) return;
  if (!bisaKepeg()) { VIEWS['kepeg-saya'](el); return; }
  const tab = LS.get('kpTab', 'data');
  el.innerHTML = `<div class="sheet"><span class="pill">Kepegawaian</span><p class="small mut" style="margin:6px 0">Memakai data induk pegawai yang sama (menu Guru, Tendik & DUK). Tidak ada data ganda — riwayat & dokumen menempel pada pegawai yang sama.</p>${tabsHTML('kpT', KP_TABS, tab)}<div id="kpB"></div></div>`;
  pasangTabs(el, 'kpT', 'kpTab');
  (KP_VIEW[tab] || KP_VIEW.data)($('#kpB'));
};
const KP_VIEW = {};
function pilihPegHTML(id, sel, kosong) { const D = dukData(), o = g => `<option value="${esc(g.id)}" ${g.id === sel ? 'selected' : ''}>${esc(g.nama)}</option>`;
  return `<select id="${id}">${kosong ? `<option value="">${esc(kosong)}</option>` : ''}<optgroup label="Guru (urut DUK)">${D.pend.map(o).join('')}</optgroup><optgroup label="Tendik">${D.tend.map(o).join('')}</optgroup>${(D.luar || []).length ? `<optgroup label="Tidak masuk DUK">${D.luar.map(o).join('')}</optgroup>` : ''}</select>`; }
function lengkapPeg(g) { const k = [['nip', 'NIP'], ['gol', 'Golongan'], ['tmtGol', 'TMT golongan'], ['jabatan', 'Jabatan'], ['tglLahir', 'Tanggal lahir'], ['pendidikan', 'Ijazah'], ['jk', 'L/P']], kurang = k.filter(([f]) => !g[f]).map(x => x[1]);
  const dk = dokPeg(g.id), A = aturPeg(), ada = A.dok.filter(x => (dk[x] || {}).ada).length; return { kurang, pData: Math.round((k.length - kurang.length) / k.length * 100), pDok: Math.round(ada / A.dok.length * 100), dokKurang: A.dok.filter(x => !(dk[x] || {}).ada) }; }
function dokPeg(pid) { const r = live('pegRiwayat').find(x => x.id === 'dok|' + pid); let it = {}; try { it = r ? (JSON.parse(r.data || '{}').items || {}) : {}; } catch (e) { }
  live('dokumen').filter(d => d.modul === 'pegawai' && d.refId === pid && d.klasifikasi).forEach(d => { it[d.klasifikasi] = Object.assign({}, it[d.klasifikasi], { ada: true, arsip: true }); }); return it; }

KP_VIEW.data = el => {
  const P = pegSemua(), q = LS.get('kpQ', ''), w = normCari(q).split(/\s+/).filter(Boolean), L = w.length ? P.filter(g => cocokKata(`${g.nama} ${g.nip || ''}`, w)) : P;
  el.innerHTML = `<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px"><input id="kpQ" type="search" placeholder="Cari nama / NIP…" value="${esc(q)}" style="flex:1;min-width:200px"><a class="btn" href="#guru">Ubah data induk (Guru, Tendik & DUK)</a><button class="btn" id="kpDuk">Cetak DUK</button></div>
   <div class="scroll" style="max-height:62vh"><table><thead><tr><th>No</th><th>Nama / NIP</th><th>Status</th><th>Gol</th><th>Jabatan</th><th>Data</th><th>Dokumen</th><th></th></tr></thead><tbody>
   ${L.map((g, i) => { const k = lengkapPeg(g); return `<tr><td>${i + 1}</td><td><b>${esc(g.nama)}</b><div class="small mut">${esc(g.nip || '-')}</div></td><td class="small">${esc(g.status || '')}</td><td>${esc(g.gol || '')}</td><td class="small">${esc(g.jabatan || g.jabatanAkun || '')}</td>
     <td><span class="tag ${k.pData === 100 ? 'ok' : 'wait'}" title="${esc(k.kurang.join(', '))}">${k.pData}%</span></td><td><span class="tag ${k.pDok === 100 ? 'ok' : 'wait'}">${k.pDok}%</span></td><td style="white-space:nowrap"><button class="btn sm" data-ed="${g.id}" data-j="${g.jenis}">Edit</button><button class="btn sm" data-pr="${g.id}">PR</button></td></tr>`; }).join('')}</tbody></table></div>`;
  let tm; $('#kpQ').oninput = e => { clearTimeout(tm); tm = setTimeout(() => { LS.set('kpQ', e.target.value); render(); const i = $('#kpQ'); i && (i.focus(), i.setSelectionRange(i.value.length, i.value.length)); }, 300); };
  el.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => formProf(b.dataset.ed, b.dataset.j === 'Tendik' ? 'Tendik' : 'Guru'));
  el.querySelectorAll('[data-pr]').forEach(b => b.onclick = () => pratinjau('Personal record', [gPR(pegById(b.dataset.pr))]));
  $('#kpDuk').onclick = () => { LS.set('gTab', 'duk'); location.hash = 'guru'; };
};
function tabelRiw(g, jenis) { const F = RIW_F[jenis].f, L = riw(g.id, jenis).sort((a, b) => String(a.tmt || a.mulai || a.lulus || '').localeCompare(b.tmt || b.mulai || b.lulus || ''));
  return `<p style="font-weight:700;margin:5mm 0 1mm">${esc(RIW_F[jenis].l.toUpperCase())}</p><table class="bt" style="font-size:10pt"><thead><tr><th style="width:8mm">No</th>${F.map(f => `<th>${esc(f[1])}</th>`).join('')}</tr></thead><tbody>${L.map((x, i) => `<tr><td class="c">${i + 1}</td>${F.map(([k, , t]) => `<td${t === 'date' ? ' class="c"' : ''}>${esc(t === 'date' && x[k] ? tgl2(x[k]) : x[k] || '')}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${F.length + 1}" class="c">–</td></tr>`}</tbody></table>`; }
function gPR(g) { if (!g) return ''; const id = [['Nama', g.nama], ['NIP', g.nip], ['NUPTK', g.nuptk], ['Tempat, tanggal lahir', [g.tempatLahir, g.tglLahir ? tglPanjang(g.tglLahir) : ''].filter(Boolean).join(', ')], ['Jenis kelamin', g.jk === 'P' ? 'Perempuan' : g.jk === 'L' ? 'Laki-laki' : ''], ['Status kepegawaian', g.status], ['Pangkat, gol. ruang / TMT', [g.pangkat || g.gol, g.tmtGol ? tgl2(g.tmtGol) : ''].filter(Boolean).join(' / ')], ['Jabatan / TMT', [g.jabatan || g.jabatanAkun, g.tmtJabatan ? tgl2(g.tmtJabatan) : ''].filter(Boolean).join(' / ')], ['Pendidikan terakhir', [g.pendidikan, g.jurusan, g.ptNama, g.lulusTahun].filter(Boolean).join(', ')], ['Sertifikasi', g.sertifikasi], ['Masa kerja', g.mkTahun ? `${g.mkTahun} th ${g.mkBulan || 0} bl` : '']];
  return halaman(`${kopImg()}<p class="jd">PERSONAL RECORD PEGAWAI</p><table class="lmp" style="font-size:11pt;margin-top:3mm">${id.map(([a, b]) => `<tr><td style="width:55mm">${a}</td><td style="width:4mm">:</td><td>${esc(b || '-')}</td></tr>`).join('')}</table>
   ${['pangkat', 'jabatan', 'pendidikan', 'pelatihan', 'keluarga'].map(j => tabelRiw(g, j)).join('')}<p class="small" style="margin-top:4mm">Dicetak ${tglPanjang(todayISO())} dari LIMATA.</p>`); }
KP_VIEW.pr = el => {
  const sel = LS.get('kpPeg', '') || (pegSemua()[0] || {}).id || '';
  el.innerHTML = `<div class="row" style="gap:8px;flex-wrap:wrap;align-items:end"><label class="f">Pegawai${pilihPegHTML('kpPg', sel)}</label><button class="btn pri" id="kpPr1">Cetak personal record</button><button class="btn" id="kpPrA">Cetak semua (kolektif)</button></div><div id="kpPrv" style="margin-top:10px"></div>`;
  cariSelect($('#kpPg'), 'cari pegawai…');
  $('#kpPg').onchange = e => LS.set('kpPeg', e.target.value);
  $('#kpPr1').onclick = () => pratinjau('Personal record', [gPR(pegById($('#kpPg').value))]);
  $('#kpPrA').onclick = () => pratinjau('Personal record semua pegawai', pegSemua().map(gPR));
};
KP_VIEW.riwayat = el => {
  const sel = LS.get('kpPeg', '') || (pegSemua()[0] || {}).id || '', jenis = LS.get('kpRj', 'pangkat'), g = pegById(sel), F = RIW_F[jenis].f, L = g ? riw(g.id, jenis) : [];
  el.innerHTML = `<div class="row" style="gap:8px;flex-wrap:wrap;align-items:end"><label class="f">Pegawai${pilihPegHTML('kpPg', sel)}</label>${tabsHTML('kpRj', Object.entries(RIW_F).map(([k, v]) => [k, v.l]), jenis)}</div>
   <div class="scroll"><table><thead><tr>${F.map(f => `<th>${esc(f[1])}</th>`).join('')}<th></th></tr></thead><tbody>${L.map(x => `<tr>${F.map(([k, , t]) => `<td>${esc(t === 'date' && x[k] ? tgl2(x[k]) : x[k] || '')}</td>`).join('')}<td style="white-space:nowrap"><button class="btn sm" data-ru="${x.id}">Ubah</button><button class="btn sm" data-rh="${x.id}">Hapus</button></td></tr>`).join('') || `<tr><td colspan="${F.length + 1}" class="mut">Belum ada ${esc(RIW_F[jenis].l.toLowerCase())}.</td></tr>`}</tbody></table></div>
   <button class="btn pri" id="kpRa" style="margin-top:8px">+ Tambah</button>${jenis === 'pangkat' || jenis === 'jabatan' ? '<p class="small mut">Data terbaru di sini tidak otomatis mengubah data induk; perbarui juga Golongan/TMT di data induk bila SK baru sudah terbit.</p>' : ''}`;
  cariSelect($('#kpPg'), 'cari pegawai…'); $('#kpPg').onchange = e => { LS.set('kpPeg', e.target.value); render(); };
  el.querySelector('#kpRj').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { LS.set('kpRj', b.dataset.t); render(); } };
  const form = x => formRiw(g, jenis, x);
  $('#kpRa').onclick = () => g && form(null);
  el.querySelectorAll('[data-ru]').forEach(b => b.onclick = () => form(L.find(x => x.id === b.dataset.ru)));
  el.querySelectorAll('[data-rh]').forEach(b => b.onclick = () => { const x = L.find(y => y.id === b.dataset.rh); simpanBaris('pegRiwayat', [Object.assign({}, x._r, { hapus: '1' })], 'hapus riwayat'); render(); });
};
function formRiw(g, jenis, x, sesudah) { const F = RIW_F[jenis].f;
  dialog(`<h2>${esc(RIW_F[jenis].l)} · ${esc(g.nama)}</h2><div class="grid2" style="gap:10px">${F.map(([k, l, t]) => Array.isArray(t) ? `<label class="f">${esc(l)}<select data-rf="${k}">${optHtml(['', ...t.filter(Boolean)], (x || {})[k] || '')}</select></label>` : `<label class="f">${esc(l)}<input data-rf="${k}" type="${t || 'text'}" value="${esc((x || {})[k] || '')}"></label>`).join('')}</div>
   <div class="btns" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="rfX">Batal</button><button class="btn pri" id="rfOk">Simpan</button></div>`, close => {
    $('#rfX').onclick = close;
    $('#rfOk').onclick = () => { const d = {}; $$('[data-rf]').forEach(i => d[i.dataset.rf] = i.value.trim()); close();
      simpanBaris('pegRiwayat', [{ id: x ? x.id : uid('pr'), pegawaiId: g.id, jenis, tanggal: d.tmt || d.mulai || d.tglLahir || todayISO(), data: JSON.stringify(d), status: '', hapus: '' }], 'simpan ' + RIW_F[jenis].l.toLowerCase()); render(); sesudah && sesudah(); };
  }); }
KP_VIEW.dokumen = el => {
  const A = aturPeg(), P = pegSemua(), hanyaKurang = LS.get('kpDk', '') === '1';
  const L = hanyaKurang ? P.filter(g => lengkapPeg(g).pDok < 100) : P;
  el.innerHTML = `<p class="small mut">Centang dokumen yang sudah ada di map/arsip pegawai. Daftar dokumen bisa diubah di tab Pengaturan.</p>
   <div class="row" style="gap:8px;flex-wrap:wrap;margin:6px 0"><label class="row" style="gap:6px"><input type="checkbox" id="kpDk" ${hanyaKurang ? 'checked' : ''}> Hanya yang belum lengkap</label><button class="btn" id="kpLp">Cetak lembar pembatas…</button><button class="btn" id="kpCk">Cetak checklist kelengkapan</button></div>
   <div class="scroll" style="max-height:62vh"><table class="small"><thead><tr><th>Nama</th>${A.dok.map((d, i) => `<th title="${esc(d)}" style="writing-mode:vertical-rl;transform:rotate(180deg);max-height:150px;font-weight:600">${esc(d)}</th>`).join('')}<th>%</th><th>Arsip</th></tr></thead><tbody>
   ${L.map(g => { const dk = dokPeg(g.id), k = lengkapPeg(g); return `<tr><td style="white-space:nowrap"><b>${esc(g.nama)}</b></td>${A.dok.map(d => `<td class="c"><input type="checkbox" data-dk="${g.id}" data-d="${esc(d)}" ${(dk[d] || {}).ada ? 'checked' : ''} ${(dk[d] || {}).arsip ? 'disabled title="Ada arsip digital"' : ''}>${(dk[d] || {}).arsip ? '<span title="arsip digital">📄</span>' : ''}</td>`).join('')}<td><span class="tag ${k.pDok === 100 ? 'ok' : 'wait'}">${k.pDok}%</span></td><td><button class="btn sm" data-du="${g.id}">Unggah</button></td></tr>`; }).join('')}</tbody></table></div>`;
  $('#kpDk').onchange = e => { LS.set('kpDk', e.target.checked ? '1' : ''); render(); };
  el.querySelectorAll('[data-du]').forEach(b => b.onclick = () => { const g = pegById(b.dataset.du); dialog(`<h2>Unggah dokumen · ${esc(g.nama)}</h2><label class="f">Jenis dokumen<select id="duJn">${optHtml(A.dok, A.dok[0])}</select></label><div class="btns" style="justify-content:flex-end;margin-top:10px"><button class="btn pri" id="duLanjut">Lanjut pilih berkas</button></div>`, close => {
    $('#duLanjut').onclick = () => { const j = $('#duJn').value; close(); dialogUnggah({ modul: 'pegawai', refId: g.id, kategori: 'Kepegawaian', klasifikasi: j, judul: `${j} – ${g.nama}`, akses: 'peran:TU' }); }; }); });
  el.querySelectorAll('[data-dk]').forEach(c => c.onchange = () => { const pid = c.dataset.dk, it = dokPeg(pid); it[c.dataset.d] = { ada: c.checked, w: todayISO() };
    simpanBaris('pegRiwayat', [{ id: 'dok|' + pid, pegawaiId: pid, jenis: 'dokumen', tanggal: todayISO(), data: JSON.stringify({ items: it }), status: '', hapus: '' }], 'ubah checklist dokumen'); });
  $('#kpCk').onclick = () => pratinjau('Checklist kelengkapan dokumen', P.map(g => { const dk = dokPeg(g.id); return halaman(`${kopImg()}<p class="jd">CHECKLIST KELENGKAPAN DOKUMEN KEPEGAWAIAN</p><table class="lmp" style="margin:3mm 0"><tr><td style="width:30mm">Nama</td><td>:</td><td>${esc(g.nama)}</td></tr><tr><td>NIP</td><td>:</td><td>${esc(g.nip || '-')}</td></tr></table>
     <table class="bt"><thead><tr><th style="width:10mm">No</th><th>Dokumen</th><th style="width:25mm">Ada</th><th style="width:45mm">Keterangan</th></tr></thead><tbody>${A.dok.map((d, i) => `<tr><td class="c">${i + 1}</td><td>${esc(d)}</td><td class="c">${(dk[d] || {}).ada ? '✓' : ''}</td><td></td></tr>`).join('')}</tbody></table>`); }));
  $('#kpLp').onclick = () => dialog(`<h2>Lembar pembatas dokumen</h2><p class="small mut">Satu halaman per dokumen, untuk sekat map arsip pegawai.</p><label class="f">Pegawai${pilihPegHTML('lpP', '', 'Semua pegawai')}</label>
     <div class="pick" style="max-height:40vh;margin-top:8px">${A.dok.map(d => `<label><input type="checkbox" data-lp="${esc(d)}" checked> <span>${esc(d)}</span></label>`).join('')}</div><div class="btns" style="justify-content:flex-end;margin-top:10px"><button class="btn pri" id="lpOk">Pratinjau</button></div>`, close => {
    $('#lpOk').onclick = () => { const pid = $('#lpP').value, docs = $$('[data-lp]:checked').map(c => c.dataset.lp), PP = pid ? [pegById(pid)] : pegSemua(); close();
      pratinjau('Lembar pembatas', PP.flatMap(g => docs.map(d => halaman(`<div style="display:flex;flex-direction:column;justify-content:center;align-items:center;min-height:300mm;text-align:center"><div style="border:3px double #000;padding:18mm 14mm;width:150mm"><div style="font-size:26pt;font-weight:700;line-height:1.25">${esc(d.toUpperCase())}</div><div style="margin-top:14mm;font-size:16pt">${esc(g.nama)}</div><div style="font-size:13pt">NIP. ${esc(g.nip || '-')}</div><div style="margin-top:10mm;font-size:11pt">${esc(cfg('sekolah') || 'SMP Negeri 5 Tangerang')}</div></div></div>`)))); }; });
};
KP_VIEW.cuti = el => {
  const A = aturPeg(), th = LS.get('kpCth', todayISO().slice(0, 4)), L = live('pegRiwayat').filter(r => (r.jenis === 'cuti' || r.jenis === 'izin') && String(r.tanggal).startsWith(th)).map(r => Object.assign({ _r: r }, JSON.parse(r.data || '{}'), { id: r.id, status: r.status, pegawaiId: r.pegawaiId })).sort((a, b) => String(b.mulai).localeCompare(a.mulai));
  const terpakai = pid => L.filter(x => x.pegawaiId === pid && x.jenisCuti === 'Cuti Tahunan' && x.status === 'Disetujui').reduce((s, x) => s + (+x.lama || 0), 0);
  el.innerHTML = `<div class="row" style="gap:8px;flex-wrap:wrap;align-items:end;margin-bottom:8px"><label class="f">Tahun<input id="kpCth" type="number" value="${esc(th)}" style="width:100px"></label><button class="btn pri" id="kpCn">+ Catat cuti / izin</button><span class="small mut">Kuota cuti tahunan ${A.kuota} hari kerja (bisa diubah di Pengaturan). Pegawai juga bisa mengajukan sendiri dari menu Kepegawaian Saya.</span></div>
   <div class="scroll" style="max-height:60vh"><table><thead><tr><th>Pegawai</th><th>Jenis</th><th>Tanggal</th><th>Lama</th><th>Alasan</th><th>Status</th><th>Sisa cuti th.</th><th></th></tr></thead><tbody>
   ${L.map(x => { const g = pegById(x.pegawaiId) || {}; return `<tr><td><b>${esc(g.nama || '?')}</b></td><td>${esc(x.jenisCuti)}</td><td class="small">${esc(tgl2(x.mulai))} – ${esc(tgl2(x.selesai))}</td><td>${esc(x.lama)} hr</td><td class="small">${esc(x.alasan || '')}</td><td><span class="tag ${x.status === 'Disetujui' ? 'ok' : 'wait'}">${esc(x.status)}</span></td><td>${A.kuota - terpakai(x.pegawaiId)}</td>
    <td style="white-space:nowrap">${x.status === 'Diajukan' ? `<button class="btn sm pri" data-cs="${x.id}" data-v="Disetujui">Setujui</button><button class="btn sm" data-cs="${x.id}" data-v="Ditolak">Tolak</button>` : ''}<button class="btn sm" data-cc="${x.id}">Cetak surat</button><button class="btn sm" data-ch="${x.id}">Hapus</button></td></tr>`; }).join('') || '<tr><td colspan="8" class="mut">Belum ada cuti/izin tahun ini.</td></tr>'}</tbody></table></div>`;
  $('#kpCth').onchange = e => { LS.set('kpCth', e.target.value); render(); };
  $('#kpCn').onclick = () => formCuti(null, true);
  el.querySelectorAll('[data-cs]').forEach(b => b.onclick = () => { const x = L.find(y => y.id === b.dataset.cs); simpanBaris('pegRiwayat', [Object.assign({}, x._r, { status: b.dataset.v })], 'putuskan cuti'); render(); });
  el.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { const x = L.find(y => y.id === b.dataset.ch); simpanBaris('pegRiwayat', [Object.assign({}, x._r, { hapus: '1' })], 'hapus cuti'); render(); });
  el.querySelectorAll('[data-cc]').forEach(b => b.onclick = () => { const x = L.find(y => y.id === b.dataset.cc), g = pegById(x.pegawaiId);
    dialogSurat({ kode: 'izin-cuti', kategori: 'pegawai', refId: x.id, modul: 'cuti', pihak: g ? g.nama : '', perihal: x.jenisCuti, vars: { nama: g && g.nama, nip: g && g.nip, identitas: identitasPeg(g), jenisCuti: String(x.jenisCuti).toUpperCase(), lama: x.lama, mulai: tglPanjang(x.mulai), selesai: tglPanjang(x.selesai), alasan: x.alasan, alamatCuti: x.alamat } }); });
};
function formCuti(x, petugas) { const A = aturPeg();
  dialog(`<h2>${x ? 'Ubah' : 'Catat'} cuti / izin</h2><div class="grid2" style="gap:10px">${petugas ? `<label class="f" style="grid-column:1/-1">Pegawai${pilihPegHTML('fcP', x ? x.pegawaiId : '')}</label>` : ''}
   <label class="f">Jenis<select id="fcJ">${optHtml(JENIS_CUTI, x ? x.jenisCuti : 'Cuti Tahunan')}</select></label><label class="f">Mulai<input type="date" id="fcM" value="${esc(x ? x.mulai : todayISO())}"></label><label class="f">Selesai<input type="date" id="fcS" value="${esc(x ? x.selesai : todayISO())}"></label>
   <label class="f">Lama (hari kerja)<input id="fcL" type="number" min="0" value="${esc(x ? x.lama : 1)}"></label><label class="f" style="grid-column:1/-1">Alasan<input id="fcA" value="${esc(x ? x.alasan : '')}"></label><label class="f" style="grid-column:1/-1">Alamat selama cuti<input id="fcAl" value="${esc(x ? x.alamat : '')}"></label></div>
   <div class="btns" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="fcX">Batal</button><button class="btn pri" id="fcOk">${petugas ? 'Simpan' : 'Ajukan'}</button></div>`, close => {
    petugas && cariSelect($('#fcP'), 'cari pegawai…');
    const hit = () => { $('#fcL').value = hitungHariKerja($('#fcM').value, $('#fcS').value, A.sabtu); }; $('#fcM').onchange = hit; $('#fcS').onchange = hit; $('#fcX').onclick = close;
    $('#fcOk').onclick = () => { const pid = petugas ? $('#fcP').value : S.id; if (!pid) { toast('Pilih pegawai'); return; } const d = { jenisCuti: $('#fcJ').value, mulai: $('#fcM').value, selesai: $('#fcS').value, lama: $('#fcL').value, alasan: $('#fcA').value.trim(), alamat: $('#fcAl').value.trim() };
      if (!d.mulai || !d.selesai || d.selesai < d.mulai) { toast('Periksa tanggal'); return; } close();
      simpanBaris('pegRiwayat', [{ id: x ? x.id : uid('ct'), pegawaiId: pid, jenis: d.jenisCuti === 'Izin' ? 'izin' : 'cuti', tanggal: d.mulai, data: JSON.stringify(d), status: petugas ? (x ? x.status : 'Disetujui') : 'Diajukan', hapus: '' }], petugas ? 'catat cuti' : 'ajukan cuti'); render(); toast(petugas ? 'Tersimpan' : 'Pengajuan terkirim ke TU', true); };
  }); }
KP_VIEW.hadir = el => {
  const bulan = LS.get('kpBl', todayISO().slice(0, 7)), A = aturPeg(), D = dukData(), P = [...D.pend, ...D.tend], R = Object.fromEntries(live('hadirPeg').filter(r => r.bulan === bulan).map(r => [r.pegawaiId, r]));
  const arsip = live('hadirPeg').filter(r => r.pegawaiId === 'ARSIP').sort((a, b) => b.bulan.localeCompare(a.bulan)), aBln = arsip.find(r => r.bulan === bulan);
  el.innerHTML = `<div class="row" style="gap:8px;flex-wrap:wrap;align-items:end"><label class="f">Bulan<input type="month" id="kpBl" value="${esc(bulan)}"></label><label class="row" style="gap:6px;align-self:end"><input type="checkbox" id="kpSb" ${A.sabtu ? 'checked' : ''} ${can('config') ? '' : 'disabled'}> Sabtu hari kerja</label>
    <button class="btn pri" id="kpDh">Cetak daftar hadir kosong (F4 mendatar)</button><button class="btn" id="kpDhR">Cetak dengan rekap</button></div>
   <p class="small mut" style="margin:6px 0">Urut DUK · nama & NIP satu sel · tanggal 1–${new Date(+bulan.slice(0, 4), +bulan.slice(5, 7), 0).getDate()} mendatar · libur abu-abu (kalender akademik) · kepala tabel berulang di tiap halaman · pengesahan Kepala Sekolah di halaman terakhir. Dibuat di perangkat Anda, tidak membebani server.</p>
   <h3 style="margin:12px 0 4px">Rekap kehadiran ${esc(blnPanjang(bulan))} ${aBln ? '<span class="tag ok">diarsipkan</span>' : ''}</h3>
   <div class="btns"><button class="btn sm" id="kpIsi">Isi otomatis dari catatan piket (DL/S/I/A)</button><button class="btn sm" id="kpArs">${aBln ? 'Perbarui arsip' : 'Arsipkan bulan ini'}</button><button class="btn sm" id="kpThn">Rekap tahunan ${bulan.slice(0, 4)}</button></div>
   <div class="scroll" style="max-height:52vh;margin-top:6px"><table><thead><tr><th>No</th><th>Nama</th>${['H', 'DL', 'S', 'I', 'A'].map(k => `<th style="width:60px">${k}</th>`).join('')}</tr></thead><tbody>
   ${P.map((g, i) => { const r = R[g.id] || {}; return `<tr><td>${i + 1}</td><td>${esc(g.nama)}</td>${['H', 'DL', 'S', 'I', 'A'].map(k => `<td><input data-hp="${g.id}" data-k="${k}" value="${esc(r[k] || '')}" inputmode="numeric" style="width:52px;min-height:30px"></td>`).join('')}</tr>`; }).join('')}</tbody></table></div>
   ${arsip.length ? `<p class="small" style="margin-top:8px">Arsip: ${arsip.map(a => `<button class="chip" data-ab="${a.bulan}">${esc(blnPanjang(a.bulan))}</button>`).join(' ')}</p>` : ''}`;
  $('#kpBl').onchange = e => { LS.set('kpBl', e.target.value); render(); };
  $('#kpSb').onchange = e => { const o = cfgObj('aturPeg'); o.sabtu = e.target.checked ? '1' : ''; simpanBaris('config', [{ id: 'aturPeg', value: JSON.stringify(o) }], 'atur hari Sabtu'); render(); };
  $('#kpDh').onclick = () => pratinjau('Daftar hadir pegawai ' + blnPanjang(bulan), [gDaftarHadirPeg(bulan)]);
  $('#kpDhR').onclick = () => pratinjau('Daftar hadir pegawai ' + blnPanjang(bulan), [gDaftarHadirPeg(bulan, { rekap: true })]);
  const simpanR = (pid, k, v) => { const r = Object.assign({ id: bulan + '|' + pid, bulan, pegawaiId: pid, H: '', DL: '', S: '', I: '', A: '', ket: '', hapus: '' }, R[pid] || {}); r[k] = v; R[pid] = r; simpanBaris('hadirPeg', [r], 'rekap kehadiran'); };
  el.querySelectorAll('[data-hp]').forEach(i => i.onchange = () => { const v = i.value.replace(/\D/g, '').slice(0, 2); i.value = v; simpanR(i.dataset.hp, i.dataset.k, v); });
  $('#kpIsi').onclick = () => { const [y, m] = bulan.split('-').map(Number), n = new Date(y, m, 0).getDate(); let hk = 0; for (let d = 1; d <= n; d++) if (hariKerja(`${bulan}-${String(d).padStart(2, '0')}`, A.sabtu)) hk++;
    const AB = live('absenGuru').filter(a => String(a.tanggal).startsWith(bulan)), map = { 'Dinas Luar': 'DL', 'Sakit': 'S', 'Izin': 'I', 'Tanpa Keterangan': 'A' }, rows = [];
    P.forEach(g => { const c = { DL: 0, S: 0, I: 0, A: 0 }; AB.filter(a => a.guruId === g.id).forEach(a => { const k = map[a.status]; if (k) c[k]++; });
      const r = Object.assign({ id: bulan + '|' + g.id, bulan, pegawaiId: g.id, ket: '', hapus: '' }, R[g.id] || {}, { H: String(Math.max(0, hk - c.DL - c.S - c.I - c.A)), DL: String(c.DL), S: String(c.S), I: String(c.I), A: String(c.A) }); rows.push(r); });
    simpanBaris('hadirPeg', rows, 'isi rekap dari piket'); render(); toast(`Terisi: ${hk} hari kerja; silakan periksa dengan daftar hadir manual`, true); };
  $('#kpArs').onclick = () => { simpanBaris('hadirPeg', [{ id: bulan + '|ARSIP', bulan, pegawaiId: 'ARSIP', H: '', DL: '', S: '', I: '', A: '', ket: JSON.stringify({ oleh: S.nama, w: todayISO(), n: P.length, sabtu: A.sabtu }), hapus: '' }], 'arsip daftar hadir'); render(); toast('Diarsipkan — bisa dicetak ulang kapan saja', true); };
  el.querySelectorAll('[data-ab]').forEach(b => b.onclick = () => { LS.set('kpBl', b.dataset.ab); render(); });
  $('#kpThn').onclick = () => { const th = bulan.slice(0, 4), H = live('hadirPeg').filter(r => r.bulan.startsWith(th) && r.pegawaiId !== 'ARSIP'), sum = (pid, k) => H.filter(r => r.pegawaiId === pid).reduce((s, r) => s + (+r[k] || 0), 0);
    pratinjau('Rekap kehadiran tahunan ' + th, [halaman(`${kopImg()}<p class="jd">REKAP KEHADIRAN PEGAWAI TAHUN ${th}</p><table class="bt" style="font-size:10pt;margin-top:3mm"><thead><tr><th style="width:9mm">No</th><th>Nama / NIP</th>${['H', 'DL', 'S', 'I', 'A'].map(k => `<th style="width:14mm">${k}</th>`).join('')}</tr></thead><tbody>${P.map((g, i) => `<tr><td class="c">${i + 1}</td><td>${esc(g.nama)}<br><span style="font-size:8.5pt">NIP. ${esc(g.nip || '-')}</span></td>${['H', 'DL', 'S', 'I', 'A'].map(k => `<td class="c">${sum(g.id, k) || ''}</td>`).join('')}</tr>`).join('')}</tbody></table>${ttdKepsek()}`)]); };
};
KP_VIEW.proses = el => {
  const A = aturPeg(), P = pegSemua(), batas = A.ingat * 31, perk = P.flatMap(g => perkiraanPeg(g).map(x => Object.assign({ g }, x))).filter(x => x.tgl).sort((a, b) => a.tgl.localeCompare(b.tgl));
  const proses = live('pegRiwayat').filter(r => ['kgb', 'kp', 'pensiun', 'mutasi'].includes(r.jenis)).map(r => Object.assign({ _r: r }, JSON.parse(r.data || '{}'), { id: r.id, jenis: r.jenis, status: r.status, pegawaiId: r.pegawaiId })).sort((a, b) => String(b._r.tanggal).localeCompare(a._r.tanggal));
  const LBL = { kgb: 'KGB', kp: 'Kenaikan pangkat', pensiun: 'Pensiun', mutasi: 'Mutasi' };
  el.innerHTML = `<p class="small" style="color:#8a5a00;margin:4px 0">Tanggal di bawah adalah <b>perkiraan pengingat</b> berdasarkan data & aturan yang bisa diubah di Pengaturan (KGB tiap ${A.kgb} th, pangkat reguler tiap ${A.kp} th, BUP guru ${A.pensiunGuru} th / tendik ${A.pensiunTendik} th) — <b>bukan penetapan kelayakan resmi</b>. Kelayakan tetap mengikuti SK & ketentuan BKN/BKPSDM.</p>
   <h3 style="margin:10px 0 4px">Pengingat ${A.ingat} bulan ke depan</h3><div class="scroll" style="max-height:35vh"><table><thead><tr><th>Perkiraan</th><th>Pegawai</th><th>Proses</th><th>Dasar</th><th></th></tr></thead><tbody>
   ${perk.filter(x => selisihHari(x.tgl) <= batas).map(x => `<tr><td style="white-space:nowrap">${esc(tgl2(x.tgl))} ${selisihHari(x.tgl) < 0 ? '<span class="tag wait">lewat</span>' : ''}</td><td><b>${esc(x.g.nama)}</b></td><td>${esc(x.label)}</td><td class="small mut">${esc(x.dasar)}</td><td><button class="btn sm" data-mp="${x.g.id}" data-j="${x.jenis}">Mulai proses</button></td></tr>`).join('') || '<tr><td colspan="5" class="mut">Tidak ada pengingat dalam rentang ini.</td></tr>'}</tbody></table></div>
   <h3 style="margin:12px 0 4px">Proses berjalan & riwayat pengajuan</h3><button class="btn sm pri" id="kpMn">+ Proses baru (termasuk mutasi)</button>
   <div class="scroll" style="max-height:40vh;margin-top:6px"><table><thead><tr><th>Pegawai</th><th>Proses</th><th>TMT / tujuan</th><th>Berkas</th><th>Status</th><th></th></tr></thead><tbody>
   ${proses.map(x => { const g = pegById(x.pegawaiId) || {}, ck = x.cek || {}, nC = Object.values(ck).filter(Boolean).length, nT = (x.syarat || []).length; return `<tr><td><b>${esc(g.nama || '?')}</b></td><td>${esc(LBL[x.jenis])}</td><td class="small">${esc([x.tmt ? tgl2(x.tmt) : '', x.tujuan].filter(Boolean).join(' · '))}</td><td>${nC}/${nT}</td><td><span class="tag ${x.status === 'Selesai' ? 'ok' : 'wait'}">${esc(x.status)}</span></td>
     <td style="white-space:nowrap"><button class="btn sm" data-pu="${x.id}">Buka</button><button class="btn sm" data-pp="${x.id}">Surat pengantar</button></td></tr>`; }).join('') || '<tr><td colspan="6" class="mut">Belum ada proses.</td></tr>'}</tbody></table></div>`;
  el.querySelectorAll('[data-mp]').forEach(b => b.onclick = () => formProses(null, b.dataset.mp, b.dataset.j));
  $('#kpMn').onclick = () => formProses(null, '', 'kgb');
  el.querySelectorAll('[data-pu]').forEach(b => b.onclick = () => formProses(proses.find(x => x.id === b.dataset.pu)));
  el.querySelectorAll('[data-pp]').forEach(b => b.onclick = () => { const x = proses.find(y => y.id === b.dataset.pp), g = pegById(x.pegawaiId), ck = x.cek || {};
    dialogSurat({ kode: 'pengantar', kategori: 'pegawai', refId: x.id, modul: 'proses-' + x.jenis, pihak: 'Kepala BKPSDM / Dinas Pendidikan', perihal: 'Usulan ' + LBL[x.jenis], vars: { nama: g && g.nama, nip: g && g.nip, identitas: identitasPeg(g), proses: LBL[x.jenis].toLowerCase(), kelengkapan: `<ol style="margin:2px 0 2px 10mm">${(x.syarat || []).map(s => `<li>${esc(s)} ${ck[s] ? '(ada)' : '(belum)'}</li>`).join('')}</ol>` } }); });
};
const SYARAT = { kgb: ['SK pangkat terakhir', 'SK KGB terakhir', 'SKP 2 tahun terakhir', 'Surat pengantar'], kp: ['SK pangkat terakhir', 'SK jabatan fungsional', 'PAK / angka kredit', 'SKP 2 tahun terakhir', 'Ijazah (bila penyesuaian)', 'Surat pengantar'], pensiun: ['SK CPNS', 'SK PNS', 'SK pangkat terakhir', 'SK KGB terakhir', 'Kartu pegawai', 'KK & akta nikah', 'Akta anak', 'Pas foto', 'Surat pernyataan tidak pernah dijatuhi hukuman disiplin', 'Surat pengantar'], mutasi: ['Surat permohonan', 'Surat lolos butuh', 'Surat persetujuan sekolah tujuan', 'SK pangkat terakhir', 'SKP terakhir', 'Surat pengantar'] };
function formProses(x, pid, jenis) { const j = x ? x.jenis : jenis, sy = x ? x.syarat || SYARAT[j] : SYARAT[j], ck = x ? x.cek || {} : {};
  dialog(`<h2>${x ? 'Proses' : 'Proses baru'}</h2><div class="grid2" style="gap:10px"><label class="f" style="grid-column:1/-1">Pegawai${pilihPegHTML('fpP', x ? x.pegawaiId : pid)}</label>
   <label class="f">Jenis<select id="fpJ" ${x ? 'disabled' : ''}>${optHtml([['kgb', 'Kenaikan Gaji Berkala'], ['kp', 'Kenaikan pangkat'], ['pensiun', 'Pensiun'], ['mutasi', 'Mutasi pegawai']], j)}</select></label><label class="f">TMT (rencana/ditetapkan)<input type="date" id="fpT" value="${esc(x ? x.tmt || '' : '')}"></label>
   <label class="f">Tujuan / keterangan (mutasi: sekolah tujuan)<input id="fpU" value="${esc(x ? x.tujuan || '' : '')}"></label><label class="f">Status<select id="fpS">${optHtml(ST_PROSES, x ? x.status : 'Persiapan berkas')}</select></label>
   <label class="f">No. SK (bila terbit)<input id="fpK" value="${esc(x ? x.noSK || '' : '')}"></label></div>
   <p style="margin:10px 0 4px"><b>Checklist persyaratan</b> <span class="small mut">(daftar bisa ditambah)</span></p><div class="pick" id="fpC">${sy.map(s => `<label><input type="checkbox" data-sy="${esc(s)}" ${ck[s] ? 'checked' : ''}> <span>${esc(s)}</span></label>`).join('')}</div>
   <div class="row" style="gap:6px;margin-top:6px"><input id="fpAdd" placeholder="Tambah syarat…"><button class="btn sm" id="fpAddB">Tambah</button></div>
   <div class="btns" style="justify-content:flex-end;margin-top:10px">${x ? '<button class="btn" id="fpH">Hapus</button>' : ''}<button class="btn" id="fpX">Batal</button><button class="btn pri" id="fpOk">Simpan</button></div>`, close => {
    cariSelect($('#fpP'), 'cari pegawai…'); $('#fpX').onclick = close;
    $('#fpJ').onchange = e => { if (!x) $('#fpC').innerHTML = SYARAT[e.target.value].map(s => `<label><input type="checkbox" data-sy="${esc(s)}"> <span>${esc(s)}</span></label>`).join(''); };
    $('#fpAddB').onclick = () => { const v = $('#fpAdd').value.trim(); if (!v) return; $('#fpC').insertAdjacentHTML('beforeend', `<label><input type="checkbox" data-sy="${esc(v)}"> <span>${esc(v)}</span></label>`); $('#fpAdd').value = ''; };
    $('#fpH') && ($('#fpH').onclick = () => { close(); simpanBaris('pegRiwayat', [Object.assign({}, x._r, { hapus: '1' })], 'hapus proses'); render(); });
    $('#fpOk').onclick = () => { const p = $('#fpP').value; if (!p) { toast('Pilih pegawai'); return; } const syarat = $$('[data-sy]').map(c => c.dataset.sy), cek = Object.fromEntries($$('[data-sy]').map(c => [c.dataset.sy, c.checked]));
      const d = { tmt: $('#fpT').value, tujuan: $('#fpU').value.trim(), noSK: $('#fpK').value.trim(), syarat, cek }; close();
      simpanBaris('pegRiwayat', [{ id: x ? x.id : uid('ps'), pegawaiId: p, jenis: x ? x.jenis : $('#fpJ').value, tanggal: d.tmt || todayISO(), data: JSON.stringify(d), status: $('#fpS').value, hapus: '' }], 'simpan proses kepegawaian'); render(); };
  }); }
KP_VIEW.skumptk = el => {
  const sel = LS.get('kpPeg', '') || (pegSemua()[0] || {}).id || '', g = pegById(sel), K = g ? riw(g.id, 'keluarga') : [];
  el.innerHTML = `<div class="row" style="gap:8px;flex-wrap:wrap;align-items:end"><label class="f">Pegawai${pilihPegHTML('kpPg', sel)}</label><button class="btn" id="kpKa">+ Anggota keluarga</button><button class="btn pri" id="kpSk">Cetak SKUMPTK</button></div>
   <div class="scroll" style="margin-top:8px"><table><thead><tr><th>Hubungan</th><th>Nama</th><th>Tgl lahir</th><th>Tgl nikah</th><th>Pekerjaan / sekolah</th><th>Tanggungan</th><th>Ket.</th><th></th></tr></thead><tbody>
   ${K.map(x => `<tr><td>${esc(x.hubungan)}</td><td><b>${esc(x.nama)}</b></td><td>${esc(x.tglLahir ? tgl2(x.tglLahir) : '')}</td><td>${esc(x.tglNikah ? tgl2(x.tglNikah) : '')}</td><td>${esc(x.pekerjaan || '')}</td><td>${esc(x.tanggungan || '')}</td><td class="small">${esc(x.ket || '')}</td><td style="white-space:nowrap"><button class="btn sm" data-ku="${x.id}">Ubah</button><button class="btn sm" data-kh="${x.id}">Hapus</button></td></tr>`).join('') || '<tr><td colspan="8" class="mut">Belum ada data keluarga.</td></tr>'}</tbody></table></div>
   <p class="small mut">Perubahan tanggungan (anak lahir, bekerja, menikah, cerai, meninggal) dicatat dengan mengubah data; riwayat perubahan tersimpan otomatis di log & jejak data.</p>`;
  cariSelect($('#kpPg'), 'cari pegawai…'); $('#kpPg').onchange = e => { LS.set('kpPeg', e.target.value); render(); };
  $('#kpKa').onclick = () => g && formRiw(g, 'keluarga', null);
  el.querySelectorAll('[data-ku]').forEach(b => b.onclick = () => formRiw(g, 'keluarga', K.find(x => x.id === b.dataset.ku)));
  el.querySelectorAll('[data-kh]').forEach(b => b.onclick = () => { const x = K.find(y => y.id === b.dataset.kh); simpanBaris('pegRiwayat', [Object.assign({}, x._r, { hapus: '1' })], 'hapus anggota keluarga'); render(); });
  $('#kpSk').onclick = () => { if (!g) return; const T = K.filter(x => x.tanggungan !== 'Tidak');
    const tab = `<table class="bt" style="font-size:10.5pt;margin:2mm 0"><thead><tr><th style="width:8mm">No</th><th>Nama</th><th>Hubungan</th><th>Tanggal lahir</th><th>Tanggal nikah</th><th>Pekerjaan / sekolah</th><th>Keterangan</th></tr></thead><tbody>${T.map((x, i) => `<tr><td class="c">${i + 1}</td><td>${esc(x.nama)}</td><td>${esc(x.hubungan)}</td><td class="c">${esc(x.tglLahir ? tgl2(x.tglLahir) : '')}</td><td class="c">${esc(x.tglNikah ? tgl2(x.tglNikah) : '')}</td><td>${esc(x.pekerjaan || '')}</td><td>${esc(x.ket || '')}</td></tr>`).join('') || '<tr><td colspan="7" class="c">–</td></tr>'}</tbody></table>`;
    dialogSurat({ kode: 'skumptk', kategori: 'pegawai', refId: g.id, modul: 'skumptk', pihak: 'BKPSDM', perihal: 'SKUMPTK ' + g.nama, vars: { nama: g.nama, nip: g.nip, identitas: identitasPeg(g), tabelKeluarga: tab } }); };
};
KP_VIEW.surat = el => {
  el.innerHTML = `<p class="small mut">Pilih pegawai lalu jenis surat. Nomor diambil terpusat dari register (tidak akan ganda). Format mengikuti menu Template Dokumen (DRAF sampai format resmi ditetapkan).</p>
   <div class="row" style="gap:8px;flex-wrap:wrap;align-items:end"><label class="f">Pegawai${pilihPegHTML('kpPg', LS.get('kpPeg', ''))}</label><button class="btn pri" id="kpSt">Surat tugas</button><button class="btn" id="kpSu">Surat keterangan pegawai</button><button class="btn" id="kpSt2">Surat tugas kolektif…</button></div>`;
  cariSelect($('#kpPg'), 'cari pegawai…'); $('#kpPg').onchange = e => LS.set('kpPeg', e.target.value);
  const g = () => pegById($('#kpPg').value);
  $('#kpSt').onclick = () => { const p = g(); if (!p) return; dialogSurat({ kode: 'surat-tugas', kategori: 'pegawai', refId: p.id, modul: 'surat-tugas', pihak: p.nama, perihal: 'Surat tugas', vars: { nama: p.nama, nip: p.nip, identitas: identitasPeg(p) }, fields: [['keperluan', 'Untuk (kegiatan)', 'text'], ['waktuKegiatan', 'Hari/tanggal kegiatan', 'text'], ['tempat', 'Tempat', 'text']] }); };
  $('#kpSu').onclick = () => { const p = g(); if (!p) return; dialogSurat({ kode: 'suket-pegawai', kategori: 'pegawai', refId: p.id, modul: 'suket-pegawai', pihak: p.nama, perihal: 'Surat keterangan', vars: { nama: p.nama, nip: p.nip, identitas: identitasPeg(p) }, fields: [['keperluan', 'Keperluan', 'text']] }); };
  $('#kpSt2').onclick = () => dialog(`<h2>Surat tugas kolektif</h2><p class="small mut">Satu surat per pegawai terpilih, masing-masing nomor sendiri bila diambil.</p><div class="pick" style="max-height:40vh">${pegSemua().map(p => `<label><input type="checkbox" data-sk="${p.id}"> <span>${esc(p.nama)}</span></label>`).join('')}</div>
    <div class="grid2" style="gap:10px;margin-top:8px"><label class="f">Untuk (kegiatan)<input id="skK"></label><label class="f">Hari/tanggal<input id="skW"></label><label class="f">Tempat<input id="skT"></label><label class="f" style="flex-direction:row;align-items:center;gap:6px;align-self:end"><input type="checkbox" id="skN" ${bisaSub('persuratan') ? '' : 'disabled'}> Ambil nomor resmi</label></div>
    <div class="btns" style="justify-content:flex-end;margin-top:10px"><button class="btn pri" id="skOk">Buat</button></div>`, close => {
    $('#skOk').onclick = async () => { const ids = $$('[data-sk]:checked').map(c => c.dataset.sk); if (!ids.length) return; const v = { keperluan: $('#skK').value, waktuKegiatan: $('#skW').value, tempat: $('#skT').value }, ambil = $('#skN').checked; $('#skOk').disabled = true; const pages = [];
      for (const id of ids) { const p = pegById(id); let nomor = ''; if (ambil) { try { nomor = await ambilNomor({ kode: NOMOR().kode[0], tanggal: todayISO(), pihak: p.nama, perihal: 'Surat tugas: ' + v.keperluan, kategori: 'pegawai', modul: 'surat-tugas', refId: id, templateId: 'surat-tugas' }); } catch (e) { toast(e.message); break; } }
        pages.push(renderTpl('surat-tugas', Object.assign({ nama: p.nama, nip: p.nip, identitas: identitasPeg(p) }, v), nomor)); }
      close(); pratinjau('Surat tugas kolektif', pages); }; });
};
KP_VIEW.tenggat = el => {
  const A = aturPeg(), P = pegSemua(), it = [];
  P.forEach(g => { perkiraanPeg(g).forEach(x => { if (x.tgl && selisihHari(x.tgl) <= A.ingat * 31) it.push({ tgl: x.tgl, g, apa: x.label, jenis: 'perkiraan' }); else if (!x.tgl) it.push({ tgl: '', g, apa: x.label + ': ' + x.dasar, jenis: 'data' }); });
    const k = lengkapPeg(g); if (k.kurang.length) it.push({ tgl: '', g, apa: 'Data induk belum lengkap: ' + k.kurang.join(', '), jenis: 'data' }); if (k.pDok < 100) it.push({ tgl: '', g, apa: `Dokumen belum lengkap (${k.dokKurang.length}): ${k.dokKurang.slice(0, 4).join(', ')}${k.dokKurang.length > 4 ? '…' : ''}`, jenis: 'dokumen' }); });
  live('pegRiwayat').filter(r => r.status === 'Diajukan').forEach(r => it.push({ tgl: r.tanggal, g: pegById(r.pegawaiId) || { nama: '?' }, apa: 'Pengajuan cuti/izin menunggu keputusan', jenis: 'cuti' }));
  const bl = todayISO().slice(0, 7), prev = (() => { const d = new Date(bl + '-01T00:00:00'); d.setMonth(d.getMonth() - 1); return d.toISOString().slice(0, 7); })();
  if (!live('hadirPeg').some(r => r.bulan === prev && r.pegawaiId !== 'ARSIP')) it.push({ tgl: '', g: { nama: 'Semua pegawai' }, apa: `Rekap kehadiran ${blnPanjang(prev)} belum diisi`, jenis: 'hadir' });
  live('pegRiwayat').filter(r => ['kgb', 'kp', 'pensiun', 'mutasi'].includes(r.jenis) && !['Selesai', 'Batal'].includes(r.status)).forEach(r => it.push({ tgl: r.tanggal, g: pegById(r.pegawaiId) || { nama: '?' }, apa: `Proses ${r.jenis.toUpperCase()} masih "${r.status}"`, jenis: 'proses' }));
  const f = LS.get('kpTg', ''), L = it.filter(x => !f || x.jenis === f).sort((a, b) => (a.tgl || '9999').localeCompare(b.tgl || '9999'));
  el.innerHTML = `${tabsHTML('kpTg', [['', 'Semua (' + it.length + ')'], ['perkiraan', 'KGB/pangkat/pensiun'], ['proses', 'Proses berjalan'], ['cuti', 'Pengajuan cuti'], ['hadir', 'Rekap hadir'], ['data', 'Data belum lengkap'], ['dokumen', 'Dokumen']], f)}
   <div class="scroll" style="max-height:62vh"><table><thead><tr><th>Tanggal</th><th>Pegawai</th><th>Hal</th></tr></thead><tbody>${L.map(x => `<tr><td style="white-space:nowrap">${x.tgl ? esc(tgl2(x.tgl)) + (selisihHari(x.tgl) < 0 ? ' <span class="tag wait">lewat</span>' : '') : '<span class="mut">–</span>'}</td><td>${esc(x.g.nama)}</td><td class="small">${esc(x.apa)}</td></tr>`).join('') || '<tr><td colspan="3" class="mut">Tidak ada.</td></tr>'}</tbody></table></div>`;
  pasangTabs(el, 'kpTg', 'kpTg');
};
KP_VIEW.atur = el => {
  const A = aturPeg(), w = can('config');
  el.innerHTML = `<p class="small mut">Aturan pengingat (bukan penetapan resmi). ${w ? '' : 'Hanya Admin, Kepala Sekolah, atau Kurikulum yang bisa mengubah.'}</p>
   <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px">${[['kgb', 'KGB tiap (tahun)'], ['kp', 'Kenaikan pangkat reguler tiap (tahun)'], ['pensiunGuru', 'BUP guru (tahun)'], ['pensiunTendik', 'BUP tendik (tahun)'], ['ingat', 'Ingatkan (bulan sebelumnya)'], ['kuota', 'Kuota cuti tahunan (hari)']].map(([k, l]) => `<label class="f">${l}<input type="number" data-ap="${k}" value="${esc(A[k])}" ${w ? '' : 'disabled'}></label>`).join('')}</div>
   <label class="f" style="margin-top:10px">Daftar dokumen kepegawaian (satu per baris)<textarea id="apDok" rows="8" ${w ? '' : 'disabled'}>${esc(A.dok.join('\n'))}</textarea></label>
   ${w ? '<button class="btn pri" id="apOk" style="margin-top:8px">Simpan</button>' : ''}`;
  $('#apOk') && ($('#apOk').onclick = () => { const o = cfgObj('aturPeg'); $$('[data-ap]').forEach(i => o[i.dataset.ap] = i.value); o.dok = $('#apDok').value.split('\n').map(s => s.trim()).filter(Boolean); simpanBaris('config', [{ id: 'aturPeg', value: JSON.stringify(o) }], 'atur kepegawaian'); render(); toast('Tersimpan', true); });
};

/* ---------- Kepegawaian Saya: setiap pegawai melihat data & mengajukan cuti ---------- */
VIEWS['kepeg-saya'] = el => {
  if (perluGS(el, 'pegRiwayat')) return;
  const g = pegById(S.id), C = riw(S.id).filter(x => x._r.jenis === 'cuti' || x._r.jenis === 'izin').sort((a, b) => String(b.mulai).localeCompare(a.mulai)), H = live('hadirPeg').filter(r => r.pegawaiId === S.id).sort((a, b) => b.bulan.localeCompare(a.bulan)).slice(0, 12);
  const gaji = live('gaji').filter(r => r.pegawaiId === S.id && ['Final', 'Arsip'].includes(r.status)).sort((a, b) => b.periode.localeCompare(a.periode)).slice(0, 12);
  el.innerHTML = `<div class="sheet"><span class="pill">Kepegawaian saya</span>
   ${g ? `<p style="margin:8px 0"><b>${esc(g.nama)}</b> · NIP ${esc(g.nip || '-')} · ${esc(g.pangkat || g.gol || '')} · ${esc(g.jabatan || g.jabatanAkun || '')}</p><div class="btns"><button class="btn" id="ksPr">Lihat personal record saya</button><button class="btn pri" id="ksC">Ajukan cuti / izin</button><button class="btn" id="ksU">Unggah dokumen saya</button><a class="btn" href="#dokumen">Document Center</a></div>` : '<p class="mut">Akun Anda belum terhubung dengan data pegawai.</p>'}
   <h3 style="margin:14px 0 4px">Pengajuan cuti & izin</h3><table><thead><tr><th>Jenis</th><th>Tanggal</th><th>Lama</th><th>Status</th><th></th></tr></thead><tbody>${C.map(x => `<tr><td>${esc(x.jenisCuti)}</td><td class="small">${esc(tgl2(x.mulai))} – ${esc(tgl2(x.selesai))}</td><td>${esc(x.lama)} hr</td><td><span class="tag ${x.status === 'Disetujui' ? 'ok' : 'wait'}">${esc(x.status)}</span></td><td>${x.status === 'Diajukan' ? `<button class="btn sm" data-kb="${x.id}">Batalkan</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="5" class="mut">Belum ada.</td></tr>'}</tbody></table>
   <h3 style="margin:14px 0 4px">Rekap kehadiran</h3><table><thead><tr><th>Bulan</th>${['H', 'DL', 'S', 'I', 'A'].map(k => `<th>${k}</th>`).join('')}</tr></thead><tbody>${H.filter(r => r.pegawaiId !== 'ARSIP').map(r => `<tr><td>${esc(blnPanjang(r.bulan))}</td>${['H', 'DL', 'S', 'I', 'A'].map(k => `<td>${esc(r[k] || '')}</td>`).join('')}</tr>`).join('') || '<tr><td colspan="6" class="mut">Belum ada rekap.</td></tr>'}</tbody></table>
   ${gaji.length ? `<h3 style="margin:14px 0 4px">Slip / rekap penghasilan (final)</h3><div class="btns">${gaji.map(r => `<button class="btn sm" data-sg="${r.id}">${esc(r.jenis === 'insentif' ? 'Insentif' : 'Gaji')} ${esc(r.periode)}</button>`).join('')}</div>` : ''}</div>`;
  $('#ksPr') && ($('#ksPr').onclick = () => pratinjau('Personal record', [gPR(g)]));
  $('#ksC') && ($('#ksC').onclick = () => formCuti(null, false));
  $('#ksU') && ($('#ksU').onclick = () => { const A = aturPeg(); dialog(`<h2>Unggah dokumen saya</h2><p class="small mut">Dokumen akan dibaca petugas kepegawaian TU untuk kelengkapan berkas Anda.</p><label class="f">Jenis dokumen<select id="duJn">${optHtml([...A.dok, 'Lainnya'], A.dok[0])}</select></label><div class="btns" style="justify-content:flex-end;margin-top:10px"><button class="btn pri" id="duLanjut">Lanjut pilih berkas</button></div>`, close => {
    $('#duLanjut').onclick = () => { const j = $('#duJn').value; close(); dialogUnggah({ modul: 'pegawai', refId: S.id, kategori: 'Kepegawaian', klasifikasi: j === 'Lainnya' ? '' : j, judul: `${j} – ${S.nama}`, akses: 'peran:TU' }); }; }); });
  el.querySelectorAll('[data-kb]').forEach(b => b.onclick = () => { const x = C.find(y => y.id === b.dataset.kb); simpanBaris('pegRiwayat', [Object.assign({}, x._r, { hapus: '1' })], 'batalkan pengajuan cuti'); render(); });
  el.querySelectorAll('[data-sg]').forEach(b => b.onclick = () => typeof slipGaji === 'function' && pratinjau('Slip', [slipGaji(gaji.find(r => r.id === b.dataset.sg))]));
};
