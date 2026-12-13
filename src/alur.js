/* ===== SMART WORKFLOW: pengajuan → verifikasi → persetujuan → koreksi → arsip (transisi diperiksa server) ===== */
const ALUR_DEF = {
  'Pengadaan / perbaikan barang': [{ peran: 'Sarpras', aksi: 'Verifikasi kebutuhan' }, { peran: 'Bendahara', aksi: 'Verifikasi anggaran' }, { peran: 'Kepala Sekolah', aksi: 'Persetujuan' }],
  'Izin kegiatan siswa': [{ peran: 'Kesiswaan', aksi: 'Verifikasi' }, { peran: 'Kepala Sekolah', aksi: 'Persetujuan' }],
  'Permohonan surat': [{ peran: 'TU', aksi: 'Verifikasi & penyiapan' }, { peran: 'Kepala Sekolah', aksi: 'Persetujuan' }],
  'Usulan program / kegiatan': [{ peran: 'Kurikulum', aksi: 'Verifikasi' }, { peran: 'Kepala Sekolah', aksi: 'Persetujuan' }],
  'Perbaikan data': [{ peran: 'TU', aksi: 'Verifikasi & perbaikan' }]
};
function jenisAlur() { const c = cfgObj('alurJenis'), o = Object.assign({}, ALUR_DEF); Object.keys(c).forEach(k => { if (Array.isArray(c[k]) && c[k].length) o[k] = c[k]; else if (c[k] === null) delete o[k]; }); return o; }
const langkahA = x => { try { return JSON.parse(x.langkah || '[]'); } catch (e) { return []; } };
const riwA = x => { try { return JSON.parse(x.riwayat || '[]'); } catch (e) { return []; } };
const giliranSaya = x => { if (x.status !== 'Diajukan') return false; const st = langkahA(x)[+x.tahap || 0]; return !!st && has(st.peran); };
async function segarkanTabel(t) { try { await flush(); const r = await api('getAll', { tabel: [t] }); if (r.ok) { S.d[t] = r.data[t] || []; terapkanQ(t); render(); } } catch (e) { } }
function simpanAlur(row, label) { upsertLocal('alur', [row], { undoLabel: label }); render(); setTimeout(() => segarkanTabel('alur'), 400); }
/* tindakan lain yang menunggu saya di modul lain (tautan, tanpa duplikasi data) */
function tugasModulLain() { const L = [];
  if (bisaSub('kepegawaian')) { const n = live('pegRiwayat').filter(r => r.status === 'Diajukan').length; if (n) L.push([`${n} pengajuan cuti/izin`, 'kepeg', 'Kepegawaian']); }
  if (has('Kepala Sekolah')) { const n = [...new Set(live('gaji').filter(r => r.status === 'Verifikasi').map(r => r.periode))].length; if (n) L.push([`${n} periode gaji/insentif menunggu finalisasi`, 'gaji', 'Keuangan']); const s = live('suratHumas').filter(x => x.status === 'Diperiksa TU').length; if (s) L.push([`${s} surat Humas menunggu persetujuan`, 'surat-humas', 'Humas']); }
  if (has('TU')) { const s = live('suratHumas').filter(x => x.status === 'Diajukan').length; if (s) L.push([`${s} draft surat Humas perlu diperiksa`, 'surat-humas', 'Humas']); }
  if (has('Kesiswaan')) { const n = live('tatib').filter(x => (x.status || 'Draft') === 'Draft').length; if (n) L.push([`${n} pelanggaran menunggu verifikasi`, 'kesiswaan', 'Kesiswaan']); }
  if (isAdmin() || has('Kepala Sekolah')) { const n = live('pengajuan').filter(q => q.status === 'Menunggu').length; if (n) L.push([`${n} pengajuan peran`, 'setuju', 'Sistem']); }
  return L; }
VIEWS.alur = el => {
  if (perluGS(el, 'alur')) return;
  const tab = LS.get('alTab', 'masuk'), A = live('alur'), pimpin = has('Kepala Sekolah') || isAdmin();
  const tabs = [['masuk', `Perlu tindakan saya (${A.filter(giliranSaya).length})`], ['saya', 'Pengajuan saya'], ...(pimpin ? [['semua', 'Semua pengajuan']] : []), ['arsip', 'Arsip'], ...(can('config') ? [['jenis', 'Jenis & tahapan']] : [])];
  el.innerHTML = `<div class="sheet"><span class="pill">Smart Workflow</span><p class="small mut" style="margin:6px 0">Pengajuan berjenjang: diajukan → diverifikasi → disetujui, dengan revisi, penolakan beralasan, koreksi setelah disetujui, dan arsip. Setiap langkah tercatat dan diperiksa server sesuai peran.</p>
   ${tabsHTML('alT', tabs, tab)}<div class="btns" style="margin-bottom:8px"><button class="btn pri" id="alN">+ Pengajuan baru</button></div><div id="alB"></div></div>`;
  pasangTabs(el, 'alT', 'alTab'); $('#alN').onclick = () => formAlur(null);
  const B = $('#alB');
  if (tab === 'jenis') { alurJenisUI(B); return; }
  const L = (tab === 'masuk' ? A.filter(giliranSaya) : tab === 'saya' ? A.filter(x => x.pengaju === S.id && x.status !== 'Arsip') : tab === 'arsip' ? A.filter(x => x.status === 'Arsip') : A.filter(x => x.status !== 'Arsip')).sort((a, b) => String(b.tanggal).localeCompare(a.tanggal) || String(b.id).localeCompare(a.id));
  const lain = tab === 'masuk' ? tugasModulLain() : [];
  B.innerHTML = `${lain.length ? `<div class="card" style="--c:#fff;--cd:var(--line);margin-bottom:8px"><b>Juga menunggu Anda di modul lain</b>${lain.map(([t, k, g]) => `<a class="notif-i baru" href="#${k}"><b>${esc(t)}</b><span>${esc(g)}</span></a>`).join('')}</div>` : ''}
   <div class="scroll" style="max-height:60vh"><table><thead><tr><th>Tanggal</th><th>Jenis</th><th>Judul</th><th>Pengaju</th><th>Tahap</th><th>Status</th><th></th></tr></thead><tbody>
   ${L.map(x => { const Lk = langkahA(x), th = +x.tahap || 0; return `<tr><td>${esc(tgl2(x.tanggal))}</td><td class="small">${esc(x.jenis)}</td><td><b>${esc(x.judul)}</b></td><td class="small">${esc(x.pengajuNama)}</td><td class="small">${x.status === 'Diajukan' && Lk[th] ? `${th + 1}/${Lk.length} · ${esc(Lk[th].peran)}` : `${Math.min(th, Lk.length)}/${Lk.length}`}</td><td><span class="tag ${x.status === 'Disetujui' ? 'ok' : x.status === 'Ditolak' ? 'bad' : 'wait'}">${esc(x.status)}</span></td><td><button class="btn sm ${giliranSaya(x) ? 'pri' : ''}" data-ab="${x.id}">${giliranSaya(x) ? 'Tindak' : 'Buka'}</button></td></tr>`; }).join('') || '<tr><td colspan="7" class="mut">Tidak ada.</td></tr>'}</tbody></table></div>`;
  B.querySelectorAll('[data-ab]').forEach(b => b.onclick = () => detailAlur(A.find(x => x.id === b.dataset.ab)));
};
function formAlur(x) { const J = jenisAlur(), jenis = Object.keys(J);
  dialog(`<h2>${x ? 'Perbaiki & ajukan ulang' : 'Pengajuan baru'}</h2>${x && x.catatan ? `<p class="small" style="color:#8a5a00">Catatan: ${esc(x.catatan)}</p>` : ''}<div class="grid2" style="gap:10px"><label class="f" style="grid-column:1/-1">Jenis<select id="faJ" ${x ? 'disabled' : ''}>${optHtml(jenis, x ? x.jenis : jenis[0])}</select></label>
   <p class="small mut" id="faL" style="grid-column:1/-1;margin:0"></p><label class="f" style="grid-column:1/-1">Judul<input id="faT" value="${esc(x ? x.judul : '')}"></label><label class="f" style="grid-column:1/-1">Uraian (kebutuhan, waktu, biaya, alasan)<textarea id="faI" rows="5">${esc(x ? x.isi : '')}</textarea></label>
   <label class="f" style="grid-column:1/-1">Lampiran (judul dokumen di Document Center, opsional)<input id="faD" value="${esc(x ? x.refDok : '')}"></label></div>
   <div class="btns" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="faX">Batal</button><button class="btn pri" id="faOk">Ajukan</button></div>`, close => {
    const tunjuk = () => { const L = J[$('#faJ').value] || []; $('#faL').textContent = 'Tahapan: ' + L.map((l, i) => `${i + 1}. ${l.aksi} (${l.peran})`).join(' → '); }; tunjuk(); $('#faJ').onchange = tunjuk; $('#faX').onclick = close;
    $('#faOk').onclick = () => { const judul = $('#faT').value.trim(); if (!judul) { toast('Isi judul'); return; } close();
      if (x) simpanAlur(Object.assign({}, x, { judul, isi: $('#faI').value.trim(), refDok: $('#faD').value.trim(), status: 'Diajukan', tahap: '0', catatan: '' }), 'ajukan ulang');
      else simpanAlur({ id: uid('al'), jenis: $('#faJ').value, judul, isi: $('#faI').value.trim(), refDok: $('#faD').value.trim(), pengaju: S.id, pengajuNama: S.nama, tahap: '0', status: 'Diajukan', langkah: JSON.stringify(J[$('#faJ').value]), catatan: '', riwayat: '[]', tanggal: todayISO(), hapus: '' }, 'pengajuan baru'); };
  }); }
function detailAlur(x) { const terkait=String(x.id||'').startsWith('spk|'); const L = langkahA(x), th = +x.tahap || 0, R = riwA(x), giliran = giliranSaya(x), milik = x.pengaju === S.id, bolehKoreksi = x.status === 'Disetujui' && (has('Kepala Sekolah') || (L.length && has(L[L.length - 1].peran)));
  dialog(`<h2>${esc(x.judul)}</h2>${terkait?'<p class="note small">Terhubung ke verifikasi kebutuhan kelas. Revisi diajukan kembali melalui Sarpras; realisasi dicatat di sana setelah persetujuan lengkap.</p>':''}<p class="small mut">${esc(x.jenis)} · diajukan ${esc(x.pengajuNama)} · ${esc(tgl2(x.tanggal))}</p><div style="white-space:pre-wrap;margin:6px 0 10px">${esc(x.isi || '')}</div>${x.refDok ? `<p class="small">Lampiran: <b>${esc(x.refDok)}</b> (cari di Document Center)</p>` : ''}
   <ol style="margin:0 0 8px 18px">${L.map((l, i) => `<li class="small" style="margin:2px 0">${esc(l.aksi)} — <b>${esc(l.peran)}</b> ${i < th || x.status === 'Disetujui' || (x.status === 'Arsip' && i < th) ? '<span class="tag ok">selesai</span>' : i === th && x.status === 'Diajukan' ? '<span class="tag wait">menunggu</span>' : ''}</li>`).join('')}</ol>
   <p>Status: <span class="tag ${x.status === 'Disetujui' ? 'ok' : 'wait'}">${esc(x.status)}</span>${x.catatan ? ` · <span class="small">${esc(x.catatan)}</span>` : ''}</p>
   ${giliran || bolehKoreksi || (milik && ['Disetujui', 'Ditolak'].includes(x.status)) ? '<label class="f">Catatan / alasan<input id="daC" placeholder="wajib untuk revisi, tolak, koreksi"></label>' : ''}
   <div class="btns" style="margin-top:8px">${giliran ? `<button class="btn pri" id="daS">${esc(L[th].aksi)}: setujui</button><button class="btn" id="daR">Minta revisi</button><button class="btn" id="daT">Tolak</button>` : ''}${!terkait && milik && x.status === 'Revisi' ? '<button class="btn pri" id="daE">Perbaiki & ajukan ulang</button>' : ''}${bolehKoreksi ? '<button class="btn" id="daK">Koreksi (buka kembali)</button>' : ''}${!terkait && ['Disetujui', 'Ditolak'].includes(x.status) && (milik || has('Kepala Sekolah') || isAdmin()) ? '<button class="btn" id="daA">Arsipkan</button>' : ''}${!terkait && milik && th === 0 && ['Diajukan', 'Revisi'].includes(x.status) ? '<button class="btn" id="daH">Batalkan pengajuan</button>' : ''}<button class="btn" id="daP">Cetak</button><button class="btn" id="daX">Tutup</button></div>
   <details style="margin-top:10px"><summary class="small">Riwayat (${R.length})</summary><table class="small">${R.slice().reverse().map(r => `<tr><td>${esc(r.w)}</td><td>${esc(r.o)}</td><td>${esc(r.a)}</td><td>${esc(r.c || '')}</td></tr>`).join('')}</table></details>`, close => {
    const cat = () => ($('#daC') ? $('#daC').value.trim() : ''), perlu = () => { const c = cat(); if (!c) { toast('Isi catatan/alasan'); return null; } return c; };
    $('#daX').onclick = close;
    $('#daS') && ($('#daS').onclick = () => { close(); const akhir = th + 1 >= L.length; simpanAlur(Object.assign({}, x, { status: akhir ? 'Disetujui' : 'Diajukan', tahap: String(th + 1), catatan: cat() }), 'setujui pengajuan'); });
    $('#daR') && ($('#daR').onclick = () => { const c = perlu(); if (!c) return; close(); simpanAlur(Object.assign({}, x, { status: 'Revisi', catatan: c }), 'minta revisi'); });
    $('#daT') && ($('#daT').onclick = () => { const c = perlu(); if (!c) return; close(); simpanAlur(Object.assign({}, x, { status: 'Ditolak', catatan: c }), 'tolak pengajuan'); });
    $('#daK') && ($('#daK').onclick = () => { const c = perlu(); if (!c) return; close(); simpanAlur(Object.assign({}, x, { status: 'Revisi', tahap: '0', catatan: c }), 'koreksi pengajuan'); });
    $('#daA') && ($('#daA').onclick = () => { close(); simpanAlur(Object.assign({}, x, { status: 'Arsip' }), 'arsipkan pengajuan'); });
    $('#daE') && ($('#daE').onclick = () => { close(); formAlur(x); });
    $('#daH') && ($('#daH').onclick = () => { close(); simpanAlur(Object.assign({}, x, { hapus: '1' }), 'batalkan pengajuan'); });
    $('#daP').onclick = () => { close(); pratinjau('Lembar pengajuan', [halaman(`${kopImg()}<p class="jd">LEMBAR ${esc(String(x.jenis).toUpperCase())}</p><table class="lmp" style="margin:3mm 0">${[['Judul', x.judul], ['Pengaju', x.pengajuNama], ['Tanggal', tglPanjang(x.tanggal)], ['Status', x.status]].map(([a, b]) => `<tr><td style="width:35mm">${a}</td><td>:</td><td>${esc(b || '')}</td></tr>`).join('')}</table><p style="white-space:pre-wrap">${esc(x.isi || '')}</p>
      <table class="bt" style="margin-top:4mm"><thead><tr><th>Tahap</th><th>Peran</th><th>Hasil</th></tr></thead><tbody>${L.map((l, i) => { const h = R.filter(r => String(r.a).startsWith(l.aksi)).pop(); return `<tr><td>${esc(l.aksi)}</td><td>${esc(l.peran)}</td><td>${h ? esc(h.o + ' · ' + h.w) : ''}</td></tr>`; }).join('')}</tbody></table>`)]); };
  }); }
function alurJenisUI(el) { const J = jenisAlur();
  el.innerHTML = `<p class="small mut">Atur jenis pengajuan dan tahapannya (urut). Format per baris: <code>Peran | Nama tahap</code>. Peran harus nama peran LIMATA.</p>${Object.entries(J).map(([k, L], i) => `<div class="card" style="--c:#fff;--cd:var(--line);margin:6px 0"><input data-jn="${i}" value="${esc(k)}" style="font-weight:700;width:100%"><textarea data-jl="${i}" rows="${L.length + 1}" style="width:100%;margin-top:4px;font-family:monospace">${esc(L.map(l => `${l.peran} | ${l.aksi}`).join('\n'))}</textarea><button class="btn sm" data-jh="${i}">Hapus jenis</button></div>`).join('')}
   <div class="btns"><button class="btn" id="jnA">+ Jenis baru</button><button class="btn pri" id="jnS">Simpan</button></div>`;
  let D = Object.entries(J).map(([k, L]) => [k, L]);
  const baca = () => D.map((d, i) => [$(`[data-jn="${i}"]`) ? $(`[data-jn="${i}"]`).value.trim() : d[0], $(`[data-jl="${i}"]`) ? $(`[data-jl="${i}"]`).value.split('\n').map(s => s.split('|').map(x => x.trim())).filter(a => a[0] && PERAN.includes(a[0])).map(a => ({ peran: a[0], aksi: a[1] || 'Verifikasi' })) : d[1]]);
  const simpan = E => { const o = {}; Object.keys(ALUR_DEF).forEach(k => { if (!E.some(e => e[0] === k)) o[k] = null; }); E.filter(e => e[0] && e[1].length).forEach(e => o[e[0]] = e[1]); simpanBaris('config', [{ id: 'alurJenis', value: JSON.stringify(o) }], 'atur jenis pengajuan'); render(); toast('Tersimpan', true); };
  $('#jnA').onclick = () => { D = baca(); D.push(['Jenis baru', [{ peran: 'Kepala Sekolah', aksi: 'Persetujuan' }]]); simpan(D); };
  el.querySelectorAll('[data-jh]').forEach(b => b.onclick = () => { D = baca(); D.splice(+b.dataset.jh, 1); simpan(D); });
  $('#jnS').onclick = () => simpan(baca()); }
