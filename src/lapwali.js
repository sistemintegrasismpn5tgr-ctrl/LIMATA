/* ===== LAPORAN WALI KELAS → PRESENTASI RAPAT (sekolah → angkatan → kelas) + catatan rapat per kelas =====
   Sumber: impor jawaban Google Form "Laporan Wali Kelas" (Excel/CSV atau tempel dari Sheet) atau diisi langsung di LIMATA. */
const LW_ANGKA = [['awalL', /awal.*laki/i], ['awalP', /awal.*perempuan/i], ['masukL', /masuk.*laki/i], ['masukP', /masuk.*perempuan/i], ['keluarL', /keluar.*laki/i], ['keluarP', /keluar.*perempuan/i], ['akhirL', /akhir.*laki/i], ['akhirP', /akhir.*perempuan/i]];
const LW_TEKS = [['wali', /nama wali/i], ['nip', /^nip/i], ['catMutasi', /catatan mutasi/i], ['absen', /ketidakhadiran/i], ['nilaiLengkap', /kelengkapan nilai/i], ['mapelBelum', /belum masuk/i], ['kktp', /kktp/i], ['perhatian', /perhatian khusus/i], ['positif', /perkembangan positif/i], ['prestasi', /prestasi/i], ['koku', /^penilaian kokurikuler/i], ['kokuKet', /keterangan kokurikuler/i], ['pramuka', /pramuka/i], ['ekskulRapor', /ekstrakurikuler sudah masuk/i], ['raporKet', /keterangan kesiapan/i], ['kasus', /kasus khusus/i], ['kendala', /kendala/i], ['usulan', /usulan/i]];
const LW_RAPOR = [['nilai', 'Nilai seluruh mapel', /nilai seluruh/i], ['deskripsi', 'Deskripsi capaian', /deskripsi/i], ['kehadiran', 'Kehadiran', /\[kehadiran/i], ['koku', 'Kokurikuler', /\[kokurikuler/i], ['ekskul', 'Ekstrakurikuler', /\[ekstrakurikuler/i], ['catatan', 'Catatan wali kelas', /\[catatan wali/i]];
const LW_LIST = [['absen', 'Ketidakhadiran tinggi'], ['kktp', 'Belum mencapai KKTP'], ['perhatian', 'Perlu perhatian khusus'], ['kasus', 'Kasus khusus'], ['prestasi', 'Prestasi']];
const lwBaris = t => String(t || '').split(/\n|;(?=\s*[A-Z])/).map(s => s.trim().replace(/^\d+[.)]\s*/, '')).filter(s => s && !/^(tidak ada|tdk ada|nihil|-+|0|belum ada|kosong)\.?$/i.test(s));
const lwN = v => +String(v || '').replace(/[^\d]/g, '') || 0;
const lwSemester = () => `${cfg('tp') || ''}|${cfg('sem') || ''}`;
function lwData() { const [tp, sem] = lwSemester().split('|'); return live('lapWali').filter(x => x.tp === tp && x.sem === sem).map(x => { let d = {}; try { d = JSON.parse(x.data || '{}'); } catch (e) { } return Object.assign({ _r: x, kelas: x.kelas, catatanRapat: x.catatan || '' }, d); }).sort((a, b) => sortKelas(a.kelas, b.kelas)); }
const lwAngkatan = k => (String(k).match(/^(VII|VIII|IX|\d+)/i) || [''])[0].toUpperCase().replace('VIII', '8').replace('VII', '7').replace('IX', '9');
/* baris tabel (header → nilai) dari Google Form menjadi data kelas; mengambil jawaban terbaru per kelas */
function lwDariBaris(H, R) {
  const d = { rapor: {} }, candidates = [], put = (key,v) => { if(v && !d[key]) d[key]=v; };
  const num = {'l akhir':'akhirL','p akhir':'akhirP','l masuk':'masukL','p masuk':'masukP','l keluar':'keluarL','p keluar':'keluarP','l awal':'awalL','p awal':'awalP'};
  const fields = {'wali kelas':'wali','keterangan mutasi':'catMutasi','kondisi akademik':'nilaiLengkap','kasus perlu keputusan rapat':'kasus','kendala utama':'kendala','usulan rapat':'usulan','kendala rapor':'raporKet','respons orang tua':'responsOrtu','kendala komunikasi':'kendalaKomunikasi','kebutuhan sarpras':'kebutuhanSarpras','rencana semester genap':'rencanaGenap','dukungan bidang':'dukunganBidang'};
  H.forEach((h,i) => {
    const v = R[i] == null ? '' : String(R[i]).trim(), hs = String(h).trim(), key=hs.toLowerCase().replace(/\s+/g,' ');
    if (!v) return;
    if (/^kelas(?:\s*[-–—]\s*wali kelas)?$/i.test(hs)) {
      const m=v.match(/^\s*(?:kelas\s*)?(VIII|VII|IX|[789])\s*[.-]?\s*([A-J])(?=\s|$|[-–—:])/i);
      if(m){const kelas=m[1].toUpperCase().replace('VIII','8').replace('VII','7').replace('IX','9')+m[2].toUpperCase(); candidates.push(kelas); const nama=v.slice(m[0].length).replace(/^\s*[-–—:]\s*/,'').trim();put('wali',nama);}
      return;
    }
    if (/^(timestamp|stempel waktu|cap waktu)/i.test(hs)) {d.waktu=v;return;}
    if(num[key]){d[num[key]]=lwN(v);return;}
    if(fields[key]){put(fields[key],v);return;}
    if(/^kondisi (kelas|sarana)\s*\[/i.test(hs)){const k=key.startsWith('kondisi kelas')?'kondisiKelas':'kondisiSarana';(d[k]||(d[k]={}))[hs.match(/\[(.*?)\]/)[1]]=v;return;}
    if(/^kelengkapan rapor\s*\[nilai mapel\]/i.test(hs)){d.rapor.nilai=v;return;}
    const rap=LW_RAPOR.find(r=>r[2].test(hs));if(rap&&/\[/.test(hs)){d.rapor[rap[0]]=v;return;}
    const a=LW_ANGKA.find(x=>x[1].test(hs));if(a&&/jumlah|mutasi/i.test(hs)){d[a[0]]=lwN(v);return;}
    const t=LW_TEKS.find(x=>x[1].test(hs));if(t)put(t[0],v);
  });
  const kelas=[...new Set(candidates)]; if(kelas.length===1)d.kelas=kelas[0];
  if(d.rapor.koku&&!d.koku)d.koku=d.rapor.koku;
  if(d.rapor.ekskul&&!d.ekskulRapor)d.ekskulRapor=d.rapor.ekskul;
  return d;
}
function lwParse(aoa) { const H = aoa[0] || [], rows = aoa.slice(1).filter(r => r.some(c => String(c || '').trim())), per = Object.create(null);
  rows.forEach(r => { const d = lwDariBaris(H, r); if (d.kelas) per[d.kelas] = d; }); return Object.values(per); }
let LW_TARIK = 0, LW_ST = '· diambil otomatis saat menu ini dibuka';
const lwKelas = () => [...new Set([...kelasAll(), ...live('rombel').filter(r => r.tp === tpAktif() && !r.hapus).map(r => r.nama)])].filter(Boolean).sort(sortKelas);
VIEWS.lapwali = el => {
  if (perluGS(el, 'lapWali')) return;
  const D = lwData(), w = can('lapWali'), penuh = can('lapWali') && has('Kurikulum', 'Kepala Sekolah', 'Admin Sistem');
  el.innerHTML = `<div class="sheet"><span class="pill">Laporan wali kelas · rapat ${esc(cfg('sem') || '')} ${esc(cfg('tp') || '')}</span>
   <p class="small mut" style="margin:6px 0">Hasil laporan wali kelas langsung jadi bahan presentasi rapat dinas: <b>kondisi sekolah → per angkatan → per kelas</b>, lengkap dengan kolom catatan rapat untuk setiap kelas (tersimpan otomatis). Tidak perlu membuat PPT.</p>
   <div class="btns" style="margin:8px 0"><button class="btn pri" id="lwPres" ${D.length ? '' : 'disabled'}>▶ Mulai presentasi rapat</button>${penuh ? '<button class="btn" id="lwTarik">🔄 Ambil dari Google Form</button><button class="btn" id="lwImp">Impor dari Google Form (Excel/CSV)</button><button class="btn" id="lwTempel">Tempel dari Google Sheet</button>' : ''}${w ? '<button class="btn" id="lwIsi">Isi / ubah laporan satu kelas</button>' : ''}${D.length ? '<button class="btn" id="lwCetak">Cetak bahan rapat</button><button class="btn" id="lwNotul">Cetak catatan rapat</button>' : ''}</div>
   ${penuh ? `<p class="small" style="margin:0 0 8px">${cfg('lwFormSheet') ? `Tersambung ke spreadsheet jawaban form <span class="mut" id="lwSt">${LW_ST}</span> · <a href="#" id="lwSam">ganti link</a>` : `<b>Belum tersambung ke Google Form.</b> <a href="#" id="lwSam">Sambungkan sekarang</a> supaya jawaban wali kelas masuk otomatis.`}</p>` : ''}
   <div class="scroll" style="max-height:58vh"><table><thead><tr><th>Kelas</th><th>Wali kelas</th><th>Siswa akhir</th><th>Absen tinggi</th><th>Belum KKTP</th><th>Perhatian</th><th>Kasus</th><th>Rapor siap</th><th>Catatan rapat</th></tr></thead><tbody>
   ${D.map(d => { const siap = LW_RAPOR.filter(r => /sudah/i.test(d.rapor && d.rapor[r[0]] || '')).length; return `<tr><td><b>${esc(d.kelas)}</b></td><td class="small">${esc(d.wali || '')}</td><td>${(d.akhirL || 0) + (d.akhirP || 0)}</td><td>${lwBaris(d.absen).length}</td><td>${lwBaris(d.kktp).length}</td><td>${lwBaris(d.perhatian).length}</td><td>${lwBaris(d.kasus).length}</td><td><span class="tag ${siap === LW_RAPOR.length ? 'ok' : 'wait'}">${siap}/${LW_RAPOR.length}</span></td><td class="small">${esc((d.catatanRapat || '').slice(0, 60))}${(d.catatanRapat || '').length > 60 ? '…' : ''}</td></tr>`; }).join('') || '<tr><td colspan="9" class="mut">Belum ada laporan. Sambungkan Google Form (sekali saja), maka jawaban wali kelas masuk otomatis setiap menu ini dibuka.</td></tr>'}</tbody></table></div>
   <p class="small mut">${D.length} kelas masuk.${D.length ? ' Kelas yang belum: ' + esc(lwKelas().filter(k => !D.some(d => d.kelas === k)).join(', ') || '–') : ''}</p></div>`;
  $('#lwPres') && ($('#lwPres').onclick = () => lwPresentasi(0));
  $('#lwIsi') && ($('#lwIsi').onclick = () => lwForm());
  $('#lwCetak') && ($('#lwCetak').onclick = () => pratinjau('Bahan rapat laporan wali kelas', lwSlides().map(s => halaman(`<div class="lw-cetak">${s.html}</div>`, true))));
  $('#lwNotul') && ($('#lwNotul').onclick = () => pratinjau('Catatan rapat per kelas', [halaman(`${kopImg()}<p class="jd">CATATAN RAPAT — KONDISI KELAS</p><p class="jd" style="margin-bottom:3mm">SEMESTER ${esc((cfg('sem') || '').toUpperCase())} TAHUN PELAJARAN ${esc(cfg('tp') || '')}</p><table class="bt" style="font-size:10.5pt"><thead><tr><th style="width:18mm">Kelas</th><th style="width:45mm">Wali kelas</th><th>Catatan / tindak lanjut rapat</th></tr></thead><tbody>${D.map(d => `<tr><td class="c">${esc(d.kelas)}</td><td>${esc(d.wali || '')}</td><td style="white-space:pre-wrap">${esc(d.catatanRapat || '')}</td></tr>`).join('')}</tbody></table>${ttdKepsek()}`)]));
  const simpanImpor = (L, diam) => { if (!L.length) { diam || toast('Tidak ada baris dengan kolom "Kelas" yang terbaca'); return; } const [tp, sem] = lwSemester().split('|'), lama = Object.fromEntries(lwData().map(d => [d.kelas, d])), bersih = d => { const x = JSON.parse(JSON.stringify(Object.assign({}, d, { _r: 0, catatanRapat: 0 }))); return JSON.stringify(Object.keys(x).filter(k => !['_r', 'catatanRapat'].includes(k)).sort().map(k => [k, x[k]])); };
    if (diam) L = L.filter(d => !lama[d.kelas] || bersih(lama[d.kelas]) !== bersih(d)); if (!L.length) { LW_ST = '· sudah terbaru (dicek ' + new Date().toTimeString().slice(0, 5) + ')'; $('#lwSt') && ($('#lwSt').textContent = LW_ST); return; }
    LW_ST = '· diperbarui ' + new Date().toTimeString().slice(0, 5); simpanBaris('lapWali', L.map(d => ({ id: `${tp}|${sem}|${d.kelas}`, tp, sem, kelas: d.kelas, data: JSON.stringify(d), catatan: (lama[d.kelas] || {}).catatanRapat || '', hapus: '' })), 'impor laporan wali kelas'); render(); toast(`${L.length} kelas ${diam ? 'baru/berubah dari Google Form' : 'diimpor'}: ${L.map(d => d.kelas).join(', ')}`, true); };
  const tarik = diam => api('lapWaliTarik').then(r => { if (!r.ok) throw Error(r.error); simpanImpor(lwParse(r.aoa), diam); if (!diam) toast(`Data diambil dari "${r.nama}"`, true); LW_TARIK = Date.now(); }).catch(e => { LW_ST = '· gagal mengambil'; $('#lwSt') && ($('#lwSt').textContent = LW_ST); diam ? toast(e.message) : dialog(`<h2>Belum bisa mengambil</h2><p>${esc(e.message)}</p>`); });
  $('#lwTarik') && ($('#lwTarik').onclick = () => cfg('lwFormSheet') ? (toast('Mengambil jawaban Google Form…'), tarik(false)) : $('#lwSam').click());
  $('#lwSam') && ($('#lwSam').onclick = ev => { ev.preventDefault(); dialog(`<h2>Sambungkan Google Form</h2><p class="small">1. Buka Google Form laporan wali kelas → tab <b>Jawaban</b> → <b>Tautkan ke Spreadsheet</b> / <b>Lihat di Spreadsheet</b>.<br>2. Di spreadsheet itu klik <b>Bagikan</b>, tambahkan akun sekolah <b>${esc(cfg('akunSekolah') || 'sistemintegrasismpn5tgr@gmail.com')}</b> sebagai <b>Pelihat</b>.<br>3. Salin link spreadsheet dari address bar, tempel di bawah.</p><label class="f">Link spreadsheet jawaban form<input id="lwU" value="${esc(cfg('lwFormSheet') || '')}" placeholder="https://docs.google.com/spreadsheets/d/..."></label><div class="btns" style="justify-content:flex-end;margin-top:8px"><button class="btn pri" id="lwUOk">Simpan &amp; ambil data</button></div>`, close => {
    $('#lwUOk').onclick = () => { const u = $('#lwU').value.trim(); if (!/[-\w]{25,}/.test(u)) { toast('Link spreadsheet belum benar'); return; } simpanBaris('config', [{ id: 'lwFormSheet', value: u }], 'sambungkan Google Form laporan wali'); close(); render(); setTimeout(() => (toast('Mengambil jawaban Google Form…'), tarik(false)), 1500); }; }); });
  if (penuh && cfg('lwFormSheet') && !BELUM.has(S.d.lapWali) && Date.now() - LW_TARIK > 120000) { LW_TARIK = Date.now(); tarik(true); }
  $('#lwImp') && ($('#lwImp').onclick = () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.xlsx,.xls,.csv'; i.onchange = async () => { const f = i.files[0]; if (!f) return; try { const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' }), ws = wb.Sheets[wb.SheetNames[0]]; simpanImpor(lwParse(XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' }))); } catch (e) { toast('Gagal membaca file: ' + e.message); } }; i.click(); });
  $('#lwTempel') && ($('#lwTempel').onclick = () => dialog(`<h2>Tempel dari Google Sheet</h2><p class="small mut">Di Google Sheet jawaban form: klik kotak pojok kiri atas (pilih semua) → Ctrl+C, lalu tempel di sini (Ctrl+V).</p><textarea id="lwT" rows="10" style="width:100%"></textarea><div class="btns" style="justify-content:flex-end;margin-top:8px"><button class="btn pri" id="lwTOk">Impor</button></div>`, close => {
    $('#lwTOk').onclick = () => { const t = $('#lwT').value; if (!t.trim()) return; const wb = XLSX.read(t, { type: 'string', raw: true }), ws = wb.Sheets[wb.SheetNames[0]]; close(); simpanImpor(lwParse(XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' }))); }; }));
};
/* isi langsung di LIMATA (untuk kelas yang belum mengisi form, atau wali kelas) */
function lwForm(kelasAwal) {
  const D = lwData(), penuh = can('lapWali') && has('Kurikulum', 'Kepala Sekolah', 'Admin Sistem'), kls = penuh ? lwKelas() : live('rombel').filter(r => r.tp === tpAktif() && r.waliId === S.id).map(r => r.nama);
  if (!kls.length) { toast('Anda belum tercatat sebagai wali kelas'); return; }
  const k0 = kelasAwal || kls[0], d = D.find(x => x.kelas === k0) || { rapor: {} }, wk = waliOf(k0);
  const area = (k, l, ph) => `<label class="f" style="grid-column:1/-1">${l}<textarea data-lw="${k}" rows="3" placeholder="${esc(ph || 'Satu siswa per baris; tulis Tidak ada bila tidak ada')}">${esc(d[k] || '')}</textarea></label>`;
  dialog(`<h2 data-wide>Laporan wali kelas</h2><div class="grid2" style="gap:10px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr))"><label class="f">Kelas<select id="lwK">${optHtml(kls, k0)}</select></label><label class="f">Wali kelas<input data-lw="wali" value="${esc(d.wali || (wk && wk.nama) || '')}"></label>
   ${LW_ANGKA.map(([k]) => `<label class="f">${{ awalL: 'Awal L', awalP: 'Awal P', masukL: 'Masuk L', masukP: 'Masuk P', keluarL: 'Keluar L', keluarP: 'Keluar P', akhirL: 'Akhir L', akhirP: 'Akhir P' }[k]}<input data-lwn="${k}" type="number" min="0" value="${esc(d[k] ?? '')}"></label>`).join('')}
   ${area('catMutasi', 'Catatan mutasi', 'Nama – tanggal – alasan')}${area('absen', 'B. Ketidakhadiran tinggi', 'Nama – S/I/A – tindak lanjut')}<label class="f">Kelengkapan nilai<select data-lw="nilaiLengkap">${optHtml(['', 'Lengkap', 'Belum lengkap'], d.nilaiLengkap || '')}</select></label><label class="f" style="grid-column:span 2">Mapel belum masuk<input data-lw="mapelBelum" value="${esc(d.mapelBelum || '')}"></label>
   ${area('kktp', 'C. Belum mencapai KKTP', 'Nama – mapel – remedial sudah/belum')}${area('perhatian', 'D. Perlu perhatian khusus', 'Nama – masalah – penanganan – status')}${area('positif', 'Perkembangan positif kelas', ' ')}${area('prestasi', 'E. Prestasi', 'Nama – jenis – tingkat – peringkat')}
   <label class="f">Kokurikuler<select data-lw="koku">${optHtml(['', 'Selesai', 'Belum selesai'], d.koku || '')}</select></label><label class="f" style="grid-column:span 2">Keterangan kokurikuler<input data-lw="kokuKet" value="${esc(d.kokuKet || '')}"></label>${area('pramuka', 'Belum ikut Pramuka', ' ')}<label class="f">Nilai ekskul di e-Rapor<select data-lw="ekskulRapor">${optHtml(['', 'Sudah', 'Belum'], d.ekskulRapor || '')}</select></label>
   <div style="grid-column:1/-1"><b class="small">G. Kesiapan rapor</b><div class="pick" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">${LW_RAPOR.map(([k, l]) => `<label><input type="checkbox" data-lwr="${k}" ${/sudah/i.test(d.rapor && d.rapor[k] || '') ? 'checked' : ''}> <span>${l}</span></label>`).join('')}</div></div>
   ${area('raporKet', 'Keterangan kesiapan rapor', ' ')}${area('kasus', 'H. Kasus khusus', 'Nama – masalah – usulan')}${area('kendala', 'I. Kendala', ' ')}${area('usulan', 'Usulan semester berikutnya', ' ')}</div>
   <div class="btns" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="lwX">Batal</button><button class="btn pri" id="lwOk">Simpan</button></div>`, close => {
    $('#lwK').onchange = e => { close(); lwForm(e.target.value); }; $('#lwX').onclick = close;
    $('#lwOk').onclick = () => { const o = Object.assign({}, d, { kelas: $('#lwK').value, rapor: {} }); delete o._r; delete o.catatanRapat; $$('[data-lw]').forEach(i => o[i.dataset.lw] = i.value.trim()); $$('[data-lwn]').forEach(i => o[i.dataset.lwn] = lwN(i.value)); $$('[data-lwr]').forEach(c => o.rapor[c.dataset.lwr] = c.checked ? 'Sudah' : 'Belum');
      const [tp, sem] = lwSemester().split('|'); close(); simpanBaris('lapWali', [{ id: `${tp}|${sem}|${o.kelas}`, tp, sem, kelas: o.kelas, data: JSON.stringify(o), catatan: d.catatanRapat || '', hapus: '' }], 'laporan wali kelas ' + o.kelas); render(); toast('Tersimpan', true); };
  });
}
/* ---------- ringkasan & slide ---------- */
function lwRingkas(L) { const s = k => L.reduce((a, d) => a + (+d[k] || 0), 0), n = k => L.reduce((a, d) => a + lwBaris(d[k]).length, 0);
  const mapel = {}; L.forEach(d => String(d.mapelBelum || '').split(/,|\n/).map(x => x.trim()).filter(x => x && !/^(tidak|-)/i.test(x)).forEach(m => mapel[m] = (mapel[m] || 0) + 1));
  return { kelas: L.length, awal: s('awalL') + s('awalP'), akhir: s('akhirL') + s('akhirP'), akhirL: s('akhirL'), akhirP: s('akhirP'), masuk: s('masukL') + s('masukP'), keluar: s('keluarL') + s('keluarP'), absen: n('absen'), kktp: n('kktp'), perhatian: n('perhatian'), kasus: n('kasus'), prestasi: n('prestasi'), pramuka: n('pramuka'),
    nilaiBelum: L.filter(d => /belum/i.test(d.nilaiLengkap || '')).map(d => d.kelas), kokuBelum: L.filter(d => /belum/i.test(d.koku || '')).map(d => d.kelas), ekskulBelum: L.filter(d => /belum/i.test(d.ekskulRapor || '')).map(d => d.kelas),
    rapor: LW_RAPOR.map(([k, l]) => [l, L.filter(d => /sudah/i.test((d.rapor || {})[k] || '')).length]), mapel: Object.entries(mapel).sort((a, b) => b[1] - a[1]) }; }
const lwBar = (label, v, max, warna) => `<div class="lw-bar"><span>${esc(label)}</span><div><i style="width:${max ? Math.round(v / max * 100) : 0}%;background:${warna || '#9b8ce0'}"></i></div><b>${v}</b></div>`;
function lwRingkasHTML(judul, sub, L, tabelKelas) { const R = lwRingkas(L), maxK = Math.max(1, ...L.map(d => Math.max(lwBaris(d.absen).length, lwBaris(d.kktp).length, lwBaris(d.perhatian).length, lwBaris(d.kasus).length)));
  const kartu = (v, l, c) => `<div class="lw-k ${c || ''}"><b>${v}</b><span>${l}</span></div>`;
  return `<div class="lw-judul"><h1>${esc(judul)}</h1><p>${esc(sub)}</p></div>
   <div class="lw-kartu">${kartu(R.akhir, `siswa (L ${R.akhirL} · P ${R.akhirP})`)}${kartu(`+${R.masuk} / −${R.keluar}`, 'mutasi masuk / keluar')}${kartu(R.absen, 'siswa ketidakhadiran tinggi', R.absen ? 'w' : '')}${kartu(R.kktp, 'siswa belum mencapai KKTP', R.kktp ? 'w' : '')}${kartu(R.perhatian, 'perlu perhatian khusus', R.perhatian ? 'w' : '')}${kartu(R.kasus, 'kasus khusus', R.kasus ? 'b' : '')}${kartu(R.prestasi, 'prestasi', 'ok')}</div>
   <div class="lw-2"><div><h3>Kesiapan rapor (${R.kelas} kelas)</h3>${R.rapor.map(([l, v]) => lwBar(l, v, R.kelas, v === R.kelas ? '#7cc4a0' : '#f0b37e')).join('')}
     <p class="small">${R.nilaiBelum.length ? `Nilai belum lengkap: <b>${esc(R.nilaiBelum.join(', '))}</b>` : 'Nilai semua kelas lengkap.'}${R.kokuBelum.length ? `<br>Kokurikuler belum selesai: <b>${esc(R.kokuBelum.join(', '))}</b>` : ''}${R.ekskulBelum.length ? `<br>Nilai ekskul belum masuk: <b>${esc(R.ekskulBelum.join(', '))}</b>` : ''}</p>
     ${R.mapel.length ? `<h3>Mapel paling sering belum masuk</h3>${R.mapel.slice(0, 6).map(([m, v]) => lwBar(m, v, R.mapel[0][1], '#e89a9a')).join('')}` : ''}</div>
    <div>${tabelKelas ? `<h3>Perbandingan kelas</h3><table class="lw-t"><thead><tr><th>Kelas</th><th>Siswa</th><th>Absen</th><th>KKTP</th><th>Perhatian</th><th>Kasus</th><th>Rapor</th></tr></thead><tbody>${L.map(d => { const siap = LW_RAPOR.filter(r => /sudah/i.test((d.rapor || {})[r[0]] || '')).length, sel = v => `<td class="${v >= 3 ? 'tinggi' : v ? 'ada' : ''}">${v}</td>`; return `<tr><td><b>${esc(d.kelas)}</b></td><td>${(d.akhirL || 0) + (d.akhirP || 0)}</td>${sel(lwBaris(d.absen).length)}${sel(lwBaris(d.kktp).length)}${sel(lwBaris(d.perhatian).length)}${sel(lwBaris(d.kasus).length)}<td>${siap}/${LW_RAPOR.length}</td></tr>`; }).join('')}</tbody></table>`
      : `<h3>Sebaran per kelas</h3><div class="lw-sebar${L.length > 12 ? ' dua' : ''}">${L.map(d => lwBar(d.kelas, lwBaris(d.absen).length + lwBaris(d.kktp).length + lwBaris(d.perhatian).length + lwBaris(d.kasus).length, maxK * 4)).join('')}</div><p class="small mut">Jumlah siswa bermasalah (absen + KKTP + perhatian + kasus) per kelas.</p>`}</div></div>`; }
function lwKelasHTML(d) { const R = d.rapor || {}, daftar = (k, l) => { const L = lwBaris(d[k]); return `<div class="lw-list"><h3>${l} <span>${L.length}</span></h3>${L.length ? `<ol>${L.slice(0, 8).map(x => `<li>${esc(x)}</li>`).join('')}${L.length > 8 ? `<li class="mut">… ${L.length - 8} lagi</li>` : ''}</ol>` : '<p class="mut">Tidak ada</p>'}</div>`; };
  return `<div class="lw-judul"><h1>Kelas ${esc(d.kelas)}</h1><p>Wali kelas: ${esc(d.wali || '-')} · ${(d.akhirL || 0) + (d.akhirP || 0)} siswa (L ${d.akhirL || 0} · P ${d.akhirP || 0})${(d.masukL || d.masukP || d.keluarL || d.keluarP) ? ` · mutasi +${(d.masukL || 0) + (d.masukP || 0)} / −${(d.keluarL || 0) + (d.keluarP || 0)}` : ''}</p></div>
   <div class="lw-3">${daftar('absen', 'Ketidakhadiran tinggi')}${daftar('kktp', 'Belum mencapai KKTP')}${daftar('perhatian', 'Perlu perhatian khusus')}${daftar('kasus', 'Kasus khusus')}${daftar('prestasi', 'Prestasi')}
    <div class="lw-list"><h3>Kesiapan rapor</h3>${LW_RAPOR.map(([k, l]) => `<div class="small">${/sudah/i.test(R[k] || '') ? '✅' : '⬜'} ${l}</div>`).join('')}<div class="small" style="margin-top:4px">Nilai: <b>${esc(d.nilaiLengkap || '-')}</b>${d.mapelBelum ? ` (${esc(d.mapelBelum)})` : ''} · Kokurikuler: <b>${esc(d.koku || '-')}</b> · Ekskul: <b>${esc(d.ekskulRapor || '-')}</b></div></div></div>
   ${d.kondisiKelas || d.kondisiSarana || d.kebutuhanSarpras || d.rencanaGenap || d.dukunganBidang || d.responsOrtu || d.kendalaKomunikasi || d.raporKet || d.catMutasi ? `<div class="lw-2"><div><h3>Kondisi kelas & komunikasi</h3>${Object.entries(d.kondisiKelas||{}).map(([k,v])=>`<div class="small"><b>${esc(k)}:</b> ${esc(v)}</div>`).join('')}${[['Respons orang tua',d.responsOrtu],['Kendala komunikasi',d.kendalaKomunikasi],['Mutasi',d.catMutasi],['Kendala rapor',d.raporKet]].filter(x=>x[1]).map(([k,v])=>`<div class="small"><b>${k}:</b> ${esc(v)}</div>`).join('')}</div><div><h3>Sarana & tindak lanjut</h3>${Object.entries(d.kondisiSarana||{}).map(([k,v])=>`<div class="small"><b>${esc(k)}:</b> ${esc(v)}</div>`).join('')}${[['Kebutuhan sarpras',d.kebutuhanSarpras],['Rencana semester genap',d.rencanaGenap],['Dukungan bidang',d.dukunganBidang]].filter(x=>x[1]).map(([k,v])=>`<div class="small"><b>${k}:</b> ${esc(v)}</div>`).join('')}</div></div>` : ''}
   ${d.positif || d.kendala || d.usulan ? `<p class="small" style="margin-top:6px">${d.positif ? `<b>Positif:</b> ${esc(d.positif)} ` : ''}${d.kendala ? `<br><b>Kendala:</b> ${esc(d.kendala)} ` : ''}${d.usulan ? `<br><b>Usulan:</b> ${esc(d.usulan)}` : ''}</p>` : ''}`; }
function lwSlides() { const D = lwData(), S1 = [], ang = [...new Set(D.map(d => lwAngkatan(d.kelas)))].sort();
  S1.push({ judul: 'Sekolah', html: lwRingkasHTML(`Kondisi ${cfg('sekolah') || 'Sekolah'}`, `Laporan wali kelas · semester ${cfg('sem') || ''} ${cfg('tp') || ''} · ${D.length} dari ${lwKelas().length || D.length} kelas melapor`, D, false) });
  ang.forEach(a => { const L = D.filter(d => lwAngkatan(d.kelas) === a); S1.push({ judul: 'Kelas ' + a, html: lwRingkasHTML(`Angkatan kelas ${a}`, `${L.length} rombel`, L, true) });
    L.forEach(d => S1.push({ judul: d.kelas, kelas: d.kelas, html: lwKelasHTML(d) })); });
  S1.push({ judul: 'Catatan', html: `<div class="lw-judul"><h1>Catatan rapat</h1><p>Rangkuman tindak lanjut per kelas</p></div><table class="lw-t"><tbody>${D.map(d => `<tr><td style="width:70px"><b>${esc(d.kelas)}</b></td><td style="white-space:pre-wrap;text-align:left">${esc(d.catatanRapat || '–')}</td></tr>`).join('')}</tbody></table>` });
  return S1; }
/* Morph berbasis FLIP: kartu yang sama bergerak dari posisi sebelumnya, konten baru masuk halus. */
function lwMorphNodes(root) {
  const map = new Map(), slide = root.querySelector('.lw-slide');
  if (!slide) return map;
  const add = (key, el) => { if (el) map.set(key, el); };
  add('judul', slide.querySelector('.lw-judul'));
  const keys = ['siswa','mutasi','absen','kktp','perhatian','kasus','prestasi'];
  slide.querySelectorAll('.lw-kartu .lw-k').forEach((el, n) => add(keys[n], el));
  const listKeys = ['absen','kktp','perhatian','kasus','prestasi','rapor'];
  slide.querySelectorAll('.lw-3 .lw-list').forEach((el, n) => add(listKeys[n], el));
  return map;
}
function lwMorphSnapshot(root) {
  const map = new Map();
  lwMorphNodes(root).forEach((el, key) => map.set(key, el.getBoundingClientRect()));
  return map;
}
function lwMorphPlay(root, before) {
  if (!before.size || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  const timing = { duration: 430, easing: 'cubic-bezier(.22,.8,.25,1)' };
  lwMorphNodes(root).forEach((el, key) => {
    if (typeof el.animate !== 'function') return;
    const a = before.get(key), b = el.getBoundingClientRect();
    if (!a || !a.width || !a.height || !b.width || !b.height) {
      el.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}], timing); return;
    }
    const sx = Math.max(.65, Math.min(1.45, a.width / b.width)), sy = Math.max(.65, Math.min(1.45, a.height / b.height));
    el.animate([{transformOrigin:'top left',transform:'translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px) scale('+sx+','+sy+')',opacity:.78},{transformOrigin:'top left',transform:'none',opacity:1}], timing);
  });
  root.querySelectorAll('.lw-slide .lw-2, .lw-slide > .lw-t, .lw-slide > p').forEach(el => {
    if (typeof el.animate === 'function') el.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}], timing);
  });
}
/* ---------- mode presentasi layar penuh ---------- */
function lwPresentasi(mulai) {
  let S1 = lwSlides(), i = Math.max(0, Math.min(mulai || 0, S1.length - 1));
  const p = document.createElement('div'); p.id = 'lwP'; p.className = 'lw-pres'; document.body.append(p);
  const bisaCatat = can('lapWali') && has('Kurikulum', 'Kepala Sekolah', 'Admin Sistem');
  p.innerHTML = '<header class="lw-brand"><img src="assets/logo-kota.png" alt="Lambang Kota Tangerang"><img src="assets/logo-smpn5.png" alt="Logo SMP Negeri 5 Tangerang"><div><strong>SMP Negeri 5 Tangerang</strong><span>Rapat evaluasi · Laporan wali kelas</span></div></header><div class="lw-stage"></div>';
  const stage = p.querySelector('.lw-stage');
  const tampil = () => { const old = p.querySelector('#lwC'); if (old) old.blur(); const before = lwMorphSnapshot(stage); S1 = lwSlides(); const s = S1[i], d = s.kelas ? lwData().find(x => x.kelas === s.kelas) : null;
    stage.innerHTML = `<div class="lw-top"><select id="lwLompat">${S1.map((x, j) => `<option value="${j}" ${j === i ? 'selected' : ''}>${j + 1}. ${esc(x.judul)}</option>`).join('')}</select><span>${i + 1} / ${S1.length}</span><button class="btn sm" id="lwFs">Layar penuh</button><button class="btn sm" id="lwTutup">Tutup ✕</button></div>
     <div class="lw-slide">${s.html}</div>
     ${d ? `<div class="lw-cat"><label><b>Catatan rapat kelas ${esc(d.kelas)}</b> ${bisaCatat ? '<span class="small mut">(tersimpan otomatis)</span>' : ''}</label><textarea id="lwC" rows="3" ${bisaCatat ? '' : 'disabled'} placeholder="Ketik keputusan / tindak lanjut untuk kelas ini…">${esc(d.catatanRapat || '')}</textarea></div>` : ''}
     <div class="lw-nav"><button class="btn" id="lwPrev" ${i ? '' : 'disabled'}>‹ Sebelumnya</button><button class="btn pri" id="lwNext" ${i < S1.length - 1 ? '' : 'disabled'}>Berikutnya ›</button></div>`;
    p.scrollTop = 0; lwMorphPlay(stage, before);
    $('#lwPrev').onclick = () => { i--; tampil(); }; $('#lwNext').onclick = () => { i++; tampil(); }; $('#lwLompat').onchange = e => { i = +e.target.value; tampil(); };
    $('#lwTutup').onclick = tutup; $('#lwFs').onclick = () => { (document.fullscreenElement ? document.exitFullscreen() : p.requestFullscreen()).catch(() => { }); };
    const c = $('#lwC'); if (c && bisaCatat) { let tm; const simpan = () => { const r = d._r; simpanBaris('lapWali', [Object.assign({}, r, { catatan: c.value })], 'catatan rapat ' + d.kelas); r.catatan = c.value; };
      c.oninput = () => { clearTimeout(tm); tm = setTimeout(simpan, 800); }; c.onblur = () => { clearTimeout(tm); if ((d._r.catatan || '') !== c.value) simpan(); }; } };
  const kunci = e => { if (!$('#lwP')) { document.removeEventListener('keydown', kunci); return; } if (/TEXTAREA|SELECT|INPUT/.test(document.activeElement.tagName)) return;
    if (['ArrowRight', 'PageDown', ' '].includes(e.key) && i < S1.length - 1) { e.preventDefault(); i++; tampil(); } else if (['ArrowLeft', 'PageUp'].includes(e.key) && i > 0) { e.preventDefault(); i--; tampil(); } else if (e.key === 'Escape' && !document.fullscreenElement) tutup(); };
  const tutup = () => { const c = $('#lwC'); if (c) c.blur(); if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); p.remove(); document.removeEventListener('keydown', kunci); render(); };
  document.addEventListener('keydown', kunci); tampil();
}
