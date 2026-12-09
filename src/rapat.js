/* ===== RAPAT: daftar hadir (blanko kosong, terisi urut DUK, centang di aplikasi) & notulen ===== */
const ST_RAPAT = ['Hadir', 'Izin', 'Sakit', 'Dinas Luar', 'Tanpa Keterangan'];
const bisaRapat = () => isAdmin() || has('Kepala Sekolah', 'Kurikulum', 'Kesiswaan', 'TU', 'Humas', 'Sarpras');
/* peserta urut DUK: kepala sekolah, guru (DUK), lalu tendik (DUK) */
function pesertaDUK(lingkup, denganNI) { const D = dukData(), s = denganNI ? new Set() : agamaNISet(), pend = D.pend.filter(g => !s.has(g.id)).concat(denganNI ? D.luar : []); return lingkup === 'guru' ? pend : lingkup === 'tendik' ? D.tend : [...pend, ...D.tend]; }
function calonRapat(lingkup) {
  const { pend, tend, luar } = dukData(), lama = agamaNISet();
  const calonGuru = pend.filter(g => eligible(aturanKeterlibatan(g.id), 'rapat', !lama.has(g.id)))
    .concat(luar.filter(g => eligible(aturanKeterlibatan(g.id), 'rapat', false)));
  const calonTendik = tend.filter(g => eligible(aturanKeterlibatan(g.id), 'rapat', true));
  return lingkup === 'guru' ? calonGuru : lingkup === 'tendik' ? calonTendik : [...calonGuru, ...calonTendik];
}
/* daftar hadir versi cetak disimpan di tabel rapat dengan peserta 'cetak|kosong|40' atau 'cetak|nama|semua|1' */
const isCetakRapat = r => String(r.peserta || '').startsWith('cetak|');
function infoCetak(r) { const [, jenis, a, b] = String(r.peserta).split('|'); return jenis === 'kosong' ? { jenis, baris: +a || 40 } : { jenis: 'nama', lingkup: a || 'semua', ni: b === '1' }; }
function pesertaRapat(r) { if (isCetakRapat(r)) return []; let p = r.peserta || 'semua'; if (['semua', 'guru', 'tendik'].includes(p)) return pesertaDUK(p); let ids = []; try { ids = JSON.parse(p); } catch (e) { } const all = pesertaDUK('semua', true); return all.filter(g => ids.includes(g.id)); }
const hadirRapat = rid => { const m = {}; live('hadirRapat').filter(h => h.rapatId === rid).forEach(h => m[h.userId] = h); return m; };
VIEWS.rapat = el => {
  if (perluGS(el, 'rapat')) return;
  const w = bisaRapat(), RC = live('rapat').filter(isCetakRapat).sort((a, b) => String(b.tanggal || '').localeCompare(a.tanggal || '') || String(b.id).localeCompare(a.id)), R = live('rapat').filter(x => !isCetakRapat(x)).sort((a, b) => String(b.tanggal).localeCompare(a.tanggal) || String(b.mulai).localeCompare(a.mulai)); let id = LS.get('rpSel', ''); const r = R.find(x => x.id === id) || R[0];
  el.innerHTML = `<div class="sheet"><span class="pill">Rapat & daftar hadir</span>
   <div class="row" style="gap:8px;flex-wrap:wrap;margin:10px 0"><button class="btn" id="raK">Cetak blanko daftar hadir kosong</button><button class="btn" id="raD">Cetak daftar hadir berisi nama (urut DUK)</button>${w ? '<button class="btn pri" id="raN">+ Rapat baru (centang di aplikasi)</button>' : ''}</div>
   ${R.length ? `<div class="chips" id="raL" style="margin-bottom:10px">${R.slice(0, 30).map(x => `<button class="chip ${r && x.id === r.id ? 'on' : ''}" data-k="${x.id}">${tgl2(x.tanggal)} · ${esc(x.acara)}</button>`).join('')}</div><div id="raB"></div>` : '<p class="mut">Belum ada rapat yang dicatat di aplikasi.</p>'}</div>
   <div class="sheet" style="margin-top:14px"><span class="pill">Riwayat daftar hadir cetak</span><p class="small mut" style="margin:6px 0 8px">Setiap daftar hadir cetak (blanko kosong maupun berisi nama) tersimpan di sini${w ? '' : ' (hanya petugas rapat yang bisa menyimpan)'} — tinggal cetak ulang tanpa mengetik lagi.</p>
   ${RC.length ? `<div class="scroll" style="max-height:45vh"><table><thead><tr><th>Tanggal</th><th>Acara</th><th>Waktu · Tempat</th><th>Jenis</th><th></th></tr></thead><tbody>${RC.map(x => { const c = infoCetak(x); return `<tr><td style="white-space:nowrap">${x.tanggal ? esc(tgl2(x.tanggal)) : '<span class="mut">–</span>'}</td><td><b>${esc(x.acara || '(tanpa judul)')}</b></td><td class="small">${esc([x.mulai, x.tempat].filter(Boolean).join(' · '))}</td><td class="small">${c.jenis === 'kosong' ? `Blanko kosong · ${c.baris} baris` : `Berisi nama · ${{ semua: 'guru & tendik', guru: 'guru', tendik: 'tendik' }[c.lingkup] || c.lingkup}${c.ni ? ' + guru agama non-Islam' : ''}`}</td><td style="white-space:nowrap"><button class="btn sm pri" data-rcp="${x.id}">Cetak</button>${w ? `<button class="btn sm" data-rcu="${x.id}">Ubah</button><button class="btn sm" data-rch="${x.id}">Hapus</button>` : ''}</td></tr>`; }).join('')}</tbody></table></div>` : '<p class="mut small">Belum ada.</p>'}</div>`;
  $('#raK').onclick = () => rapatCetakDialog('kosong'); $('#raD').onclick = () => rapatCetakDialog('nama');
  el.querySelectorAll('[data-rcp]').forEach(b => b.onclick = () => { const x = RC.find(y => y.id === b.dataset.rcp); if (x) cetakRiwayat(x); });
  el.querySelectorAll('[data-rcu]').forEach(b => b.onclick = () => { const x = RC.find(y => y.id === b.dataset.rcu); if (x) rapatCetakDialog(infoCetak(x).jenis, x); });
  el.querySelectorAll('[data-rch]').forEach(b => b.onclick = () => { const x = RC.find(y => y.id === b.dataset.rch); if (!x) return; upsertLocal('rapat', [Object.assign({}, x, { hapus: '1' })], { undoLabel: 'hapus daftar hadir ' + (x.acara || '') }); render(); toast('Dihapus — bisa dibatalkan dengan Urungkan', true); });
  $('#raN') && ($('#raN').onclick = () => rapatForm(null));
  $('#raL') && ($('#raL').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { LS.set('rpSel', b.dataset.k); render(); } });
  if (r) rapatDetail($('#raB'), r, w);
};
function rapatForm(r) { const o = r || { tanggal: todayISO(), mulai: '13.00', selesai: '', tempat: 'Ruang Rapat', acara: '', pimpinan: cfg('kepsek'), peserta: 'semua' };
  const lingkup = ['semua', 'guru', 'tendik'].includes(o.peserta) ? o.peserta : 'pilih'; let ids = []; try { ids = JSON.parse(o.peserta); } catch (e) { }
  dialog(`<h2 data-wide>${r ? 'Ubah' : 'Rapat baru'}</h2><div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px">
    <label class="f" style="grid-column:1/-1">Acara / agenda rapat<input id="rfA" value="${esc(o.acara)}" placeholder="mis. Rapat dinas awal semester"></label><label class="f">Tanggal<input type="date" id="rfT" value="${esc(o.tanggal)}"></label><label class="f">Mulai<input id="rfM" value="${esc(o.mulai)}"></label><label class="f">Selesai<input id="rfS" value="${esc(o.selesai)}"></label><label class="f">Tempat<input id="rfP" value="${esc(o.tempat)}"></label><label class="f">Pimpinan rapat<input id="rfK" value="${esc(o.pimpinan)}"></label>
    <label class="f">Peserta<select id="rfL">${optHtml([['semua', 'Semua guru & tendik'], ['guru', 'Guru saja'], ['tendik', 'Tendik saja'], ['pilih', 'Pilih sendiri']], lingkup)}</select></label><label class="f" id="rfNIw" style="display:${lingkup === 'pilih' ? 'none' : 'flex'};flex-direction:row;align-items:center;gap:6px;align-self:end"><input type="checkbox" id="rfNI"> Sertakan guru agama non-Islam</label></div>
   <div id="rfPilih" class="pick" style="max-height:30vh;display:${lingkup === 'pilih' ? 'grid' : 'none'};grid-template-columns:repeat(auto-fill,minmax(230px,1fr));margin-top:8px">${pisahNI(pesertaDUK('semua', true)).map((L, ix) => (ix && L.length ? `<div class="small mut" style="grid-column:1/-1;padding:6px 2px 2px"><b>${LBL_NI}</b></div>` : '') + L.map(g => `<label><input type="checkbox" data-rp="${g.id}" ${ids.includes(g.id) ? 'checked' : ''}> <span>${esc(g.nama)}</span></label>`).join('')).join('')}</div>
   <div class="btns" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="rfX">Batal</button><button class="btn pri" id="rfOk">Simpan</button></div>`, close => {
    $('#rfL').onchange = e => { const pl = e.target.value === 'pilih'; $('#rfPilih').style.display = pl ? 'grid' : 'none'; $('#rfNIw').style.display = pl || e.target.value === 'tendik' ? 'none' : 'flex'; }; $('#rfX').onclick = close;
    $('#rfOk').onclick = () => {
      const a = $('#rfA').value.trim();
      if (!a) { toast('Isi acara rapat'); return; }
      const L = $('#rfL').value, sertakan = L !== 'tendik' && $('#rfNI').checked;
      let p = L;
      if (L === 'pilih') p = JSON.stringify($$('[data-rp]:checked').map(c => c.dataset.rp));
      else if (!r || L !== lingkup || sertakan) {
        const calon = sertakan ? pesertaDUK(L, true) : calonRapat(L);
        p = JSON.stringify(calon.map(g => g.id));
      }
      close();
      const id = r ? r.id : uid('ra'); upsertLocal('rapat', [Object.assign({ id, notulen: '', hapus: '' }, r || {}, { acara: a, tanggal: $('#rfT').value || todayISO(), mulai: $('#rfM').value.trim(), selesai: $('#rfS').value.trim(), tempat: $('#rfP').value.trim(), pimpinan: $('#rfK').value.trim(), peserta: p })], { undoLabel: r ? 'ubah rapat' : 'rapat baru' }); LS.set('rpSel', id); render(); }; }); }
function rapatDetail(el, r, w) {
  const P = pesertaRapat(r), H = hadirRapat(r.id), n = s => P.filter(g => (H[g.id] || {}).status === s).length, belum = P.filter(g => !(H[g.id] || {}).status).length, saya = P.find(g => g.id === S.id);
  el.innerHTML = `<div class="card" style="--c:#fff;--cd:var(--line)"><div class="row" style="justify-content:space-between"><div><b style="font-size:1.05rem">${esc(r.acara)}</b><div class="small mut">${esc(tglID(r.tanggal))} · ${esc(r.mulai)}${r.selesai ? '–' + esc(r.selesai) : ''} · ${esc(r.tempat)} · pimpinan ${esc(r.pimpinan || '-')}</div></div>
    <div class="btns">${w ? '<button class="btn sm" id="rdU">Ubah</button><button class="btn sm" id="rdH">Hapus</button>' : ''}<button class="btn sm pri" id="rdC">Cetak daftar hadir</button><button class="btn sm" id="rdX">Excel</button></div></div>
    ${saya && !w ? `<div class="note" style="margin-top:8px">Kehadiran Anda: <b>${esc((H[S.id] || {}).status || 'belum diisi')}</b> ${r.tanggal === todayISO() && !(H[S.id] || {}).status ? '<button class="btn sm pri" id="rdSaya">Saya hadir (masukkan kode)</button>' : ''}<div class="small mut" style="margin-top:4px">Kode hadir 4 angka ditampilkan petugas di ruang rapat dan berganti tiap menit.</div></div>` : ''}
    <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(105px,1fr));gap:8px;margin:10px 0">${ST_RAPAT.map(s => `<div class="stat"><b>${n(s)}</b><span>${s.toLowerCase()}</span></div>`).join('')}<div class="stat"><b${belum ? ' style="color:var(--bad)"' : ''}>${belum}</b><span>belum diisi</span></div></div>
    ${w ? `<div class="btns" style="margin-bottom:6px">${r.tanggal === todayISO() ? '<button class="btn sm pri" id="rdKode">Tampilkan kode hadir (layar/proyektor)</button>' : ''}<button class="btn sm" id="rdAll">Tandai semua yang belum diisi: Hadir</button></div><div class="small mut" style="margin-bottom:6px">Tanda <span class="tag wait">mandiri</span> = peserta mengisi sendiri dengan kode. Bila ternyata tidak ada di ruangan, klik status lain untuk mengoreksi.</div>` : ''}
    <div class="scroll" style="max-height:52vh"><table><thead><tr><th>No</th><th>Nama / NIP</th><th style="text-align:center">Jabatan</th><th>Kehadiran</th><th>Waktu</th></tr></thead><tbody>
    ${P.map((g, i) => { const h = H[g.id] || {}; return `<tr><td>${i + 1}</td><td><b>${esc(g.nama)}</b><div class="small mut">${esc(g.nip || '-')}</div></td><td class="small" style="text-align:center">${esc(g.jabatan || g.jabatanAkun || '')}</td><td style="white-space:nowrap">${w ? ST_RAPAT.map(s => `<button class="chip ${h.status === s ? 'on' : ''}" data-rh="${g.id}" data-s="${s}" style="padding:4px 8px;font-size:.75rem">${s === 'Tanpa Keterangan' ? 'TK' : s === 'Dinas Luar' ? 'DL' : s}</button>`).join(' ') : `<span class="tag ${h.status === 'Hadir' ? 'ok' : h.status ? 'wait' : ''}">${esc(h.status || '–')}</span>`}</td><td class="small mut">${esc(h.waktu || '')}${/^mandiri/.test(h.oleh || '') ? ' <span class="tag wait">mandiri</span>' : ''}</td></tr>`; }).join('')}</tbody></table></div>
    <label class="f" style="margin-top:10px">Notulen / hasil rapat<textarea id="rdN" rows="6" ${w ? '' : 'disabled'} placeholder="Pokok bahasan, keputusan, tindak lanjut…">${esc(r.notulen || '')}</textarea></label>${r.notulen || w ? '<button class="btn sm" id="rdNc" style="margin-top:6px">Cetak notulen (F4)</button>' : ''}</div>`;
  const waktu = () => new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  $('#rdC').onclick = () => pratinjau('Daftar hadir rapat', [gDaftarHadir({ judul: r.acara, tanggal: r.tanggal, waktu: `${r.mulai}${r.selesai ? ' – ' + r.selesai : ''} WIB`, tempat: r.tempat, pimpinan: r.pimpinan, peserta: P, hadir: H })], { xlsx: () => rapatExcel(r, P, H) });
  $('#rdX').onclick = () => rapatExcel(r, P, H);
  $('#rdNc') && ($('#rdNc').onclick = () => pratinjau('Notulen rapat', [gNotulen(r, P, H)]));
  $('#rdSaya') && ($('#rdSaya').onclick = () => rapatIsiKode(r));
  if (!w) return;
  $('#rdU').onclick = () => rapatForm(r); $('#rdH').onclick = () => { upsertLocal('rapat', [Object.assign({}, r, { hapus: '1' })], { undoLabel: 'hapus rapat' }); LS.set('rpSel', ''); render(); };
  el.querySelectorAll('[data-rh]').forEach(b => b.onclick = () => { const uidG = b.dataset.rh, s = b.dataset.s, lama = H[uidG], batal = lama && lama.status === s;
    upsertLocal('hadirRapat', [{ id: r.id + '|' + uidG, rapatId: r.id, userId: uidG, status: batal ? '' : s, waktu: batal ? '' : waktu(), oleh: S.nama, hapus: batal ? '1' : '' }], { undoLabel: 'kehadiran ' + userName(uidG) }); render(); });
  $('#rdKode') && ($('#rdKode').onclick = () => rapatTampilKode(r));
  $('#rdAll').onclick = () => { const rows = P.filter(g => !(H[g.id] || {}).status).map(g => ({ id: r.id + '|' + g.id, rapatId: r.id, userId: g.id, status: 'Hadir', waktu: waktu(), oleh: S.nama, hapus: '' })); if (!rows.length) return; upsertLocal('hadirRapat', rows, { undoLabel: `tandai ${rows.length} hadir` }); render(); };
  $('#rdN').onchange = e => { upsertLocal('rapat', [Object.assign({}, r, { notulen: e.target.value })], { undoLabel: 'ubah notulen' }); toast('Tersimpan', true); };
}
/* verifikasi hadir mandiri: kode 4 angka berganti tiap menit, hanya terlihat di ruang rapat */
function rapatIsiKode(r) {
  if (!navigator.onLine) { toast('Perlu internet untuk mengisi kehadiran dengan kode'); return; }
  dialog(`<h2>Kehadiran: ${esc(r.acara)}</h2><p class="small mut">Masukkan 4 angka kode hadir yang ditampilkan petugas di ruang rapat.</p>
   <input id="rkK" inputmode="numeric" maxlength="4" autocomplete="off" style="font-size:2rem;letter-spacing:.5em;text-align:center;width:100%" placeholder="····">
   <div class="btns" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="rkX">Batal</button><button class="btn pri" id="rkOk">Kirim</button></div>`, close => {
    const inp = $('#rkK'); inp.focus(); $('#rkX').onclick = close;
    const kirim = async () => { const k = inp.value.replace(/\D/g, ''); if (k.length !== 4) { toast('Kode 4 angka'); return; } $('#rkOk').disabled = true;
      try { const res = await api('hadirSendiri', { rapatId: r.id, kode: k }); if (!res.ok) throw new Error(res.error); S.d.hadirRapat = (S.d.hadirRapat || []).filter(x => x.id !== res.row.id).concat([res.row]); close(); render(); toast('Kehadiran tercatat', true); }
      catch (e) { $('#rkOk').disabled = false; toast(e.message || String(e)); inp.select(); } };
    $('#rkOk').onclick = kirim; inp.onkeydown = e => { if (e.key === 'Enter') kirim(); }; });
}
function rapatTampilKode(r) {
  let t = null, sisa = 0, hidup = true;
  dialog(`<h2 data-wide>Kode hadir · ${esc(r.acara)}</h2><p class="mut" style="text-align:center">Buka LIMATA → Rapat → pilih rapat ini → <b>Saya hadir</b>, lalu ketik kode:</p>
   <div id="rtK" style="font-size:clamp(4rem,18vw,9rem);font-weight:800;letter-spacing:.15em;text-align:center;line-height:1.1">····</div>
   <div id="rtS" class="mut" style="text-align:center">memuat…</div><div class="btns" style="justify-content:center;margin-top:12px"><button class="btn" id="rtL">Layar penuh</button><button class="btn pri" id="rtX">Tutup</button></div>`, close => {
    const muat = async () => { if (!hidup) return; try { const res = await api('kodeRapat', { rapatId: r.id }); if (!res.ok) throw new Error(res.error); $('#rtK').textContent = res.kode; sisa = res.sisa; } catch (e) { $('#rtS').textContent = e.message || String(e); sisa = 10; } };
    const tik = () => { if (!hidup || !$('#dlg').classList.contains('show') || !$('#rtK')) { hidup = false; clearInterval(t); return; } sisa--; if (sisa <= 0) { sisa = 99; muat(); } else $('#rtS').textContent = `berganti dalam ${sisa} detik · kode sebelumnya masih berlaku 1 menit`; };
    muat(); t = setInterval(tik, 1000);
    $('#rtL').onclick = () => { const d = $('#dlgBody'); d.style.background = '#fff'; d.requestFullscreen && d.requestFullscreen().catch(() => { }); };
    $('#rtX').onclick = () => { hidup = false; clearInterval(t); document.fullscreenElement && document.exitFullscreen().catch(() => { }); close(); render(); };
  });
}
function rapatExcel(r, P, H) { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([[`DAFTAR HADIR ${r.acara}`], [tglID(r.tanggal) + ' · ' + r.tempat], [], ['No', 'Nama', 'NIP', 'Jabatan', 'Kehadiran', 'Waktu'], ...P.map((g, i) => [i + 1, g.nama, g.nip || '', g.jabatan || g.jabatanAkun || '', (H[g.id] || {}).status || '', (H[g.id] || {}).waktu || ''])]), 'Daftar hadir'); saveFile(`Daftar Hadir ${r.acara} ${r.tanggal}.xlsx`, xlsxBlob(wb)); }
/* blanko: kosong (baris kosong), nama (urut DUK, tanda tangan zig-zag), atau hasil centang aplikasi */
function gDaftarHadir(o) {
  const P = o.peserta || [], kosong = !P.length, n = kosong ? (o.baris || 40) : P.length, H = o.hadir;
  const rows = Array.from({ length: n }, (_, i) => { const g = P[i] || {}, st = H ? (H[g.id] || {}).status : '', ttd = `<td style="padding-left:${i % 2 ? '24mm' : '2mm'}">${i + 1}.${H && st && st !== 'Hadir' ? ` <i style="font-size:9pt">(${esc(st)})</i>` : ''}</td>`;
    return `<tr><td class="c">${i + 1}</td><td class="nm">${kosong ? '' : `${fitNama(g.nama, 36, 11)}<br><span class="np">NIP. ${esc(g.nip || '-')}</span>`}</td><td class="c">${kosong ? '' : esc(g.jabatan || g.jabatanAkun || '')}</td>${ttd}</tr>`; }).join('');
  const info = [['Hari, tanggal', o.tanggal ? tglID(o.tanggal) : ''], ['Waktu', o.waktu || ''], ['Tempat', o.tempat || ''], ['Acara', o.judul || '']];
  const nH = H ? P.filter(g => (H[g.id] || {}).status === 'Hadir').length : null;
  return halaman(`${kopImg()}<p class="jd">DAFTAR HADIR RAPAT</p><div style="height:6px"></div>
   <table class="lmp" style="font-size:12pt">${info.map(([a, b]) => `<tr><td style="width:35mm">${a}</td><td>:</td><td>${esc(b) || '…………………………………………………………'}</td></tr>`).join('')}</table>
   <table class="t dh" style="margin-top:8px"><colgroup><col style="width:10mm"><col style="width:${kosong ? 70 : 78}mm"><col style="width:${kosong ? 45 : 37}mm"><col></colgroup><thead><tr><th>NO</th><th>NAMA${kosong ? '' : ' / NIP'}</th><th>JABATAN</th><th>TANDA TANGAN</th></tr></thead><tbody>${rows}</tbody></table>
   ${nH != null ? `<p style="font-size:11pt;margin-top:4px">Hadir ${nH} dari ${P.length} orang (${ST_RAPAT.slice(1).map(s => `${s.toLowerCase()} ${P.filter(g => (H[g.id] || {}).status === s).length}`).join(', ')}).</p>` : ''}
   <div class="ttd1"><div>${esc(cfg('kota') || 'Tangerang')}, ${o.tanggal ? esc(new Date(o.tanggal + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })) : '……………………'}<br>${o.pimpinan && o.pimpinan !== cfg('kepsek') ? 'Pimpinan Rapat,' : 'Kepala Sekolah,'}<div class="sp"></div>${esc(o.pimpinan || cfg('kepsek') || '……………………………………')}${!o.pimpinan || o.pimpinan === cfg('kepsek') ? `<br>NIP. ${esc(cfg('nipKepsek') || '')}` : ''}</div></div>`);
}
function cetakRiwayat(x) { const c = infoCetak(x), o = { judul: x.acara || '', tanggal: x.tanggal || '', waktu: x.mulai || '', tempat: x.tempat || '', pimpinan: x.pimpinan || cfg('kepsek') };
  if (c.jenis === 'kosong') o.baris = c.baris; else o.peserta = pesertaDUK(c.lingkup, c.ni); pratinjau('Daftar hadir rapat', [gDaftarHadir(o)]); }
function rapatCetakDialog(jenis, rec) { const c = rec ? infoCetak(rec) : {};
  dialog(`<h2>${jenis === 'kosong' ? 'Blanko daftar hadir kosong' : 'Daftar hadir berisi nama (urut DUK)'}</h2><p class="small mut">Isian di bawah boleh dikosongkan; akan tercetak titik-titik untuk ditulis tangan.</p>
   <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px"><label class="f" style="grid-column:1/-1">Acara<input id="cdA" value="${esc(rec ? rec.acara : '')}"></label><label class="f">Tanggal<input type="date" id="cdT" value="${esc(rec ? rec.tanggal : '')}"></label><label class="f">Waktu<input id="cdW" placeholder="mis. 13.00 WIB – selesai" value="${esc(rec ? rec.mulai : '')}"></label><label class="f">Tempat<input id="cdP" value="${esc(rec ? rec.tempat : '')}"></label>
    ${jenis === 'kosong' ? '<label class="f">Jumlah baris<input id="cdN" type="number" value="${c.baris || 40}" min="5" max="150"></label>' : `<label class="f">Peserta<select id="cdL">${optHtml([['semua', 'Semua guru & tendik'], ['guru', 'Guru saja'], ['tendik', 'Tendik saja']], c.lingkup || 'semua')}</select></label><label class="f" style="flex-direction:row;align-items:center;gap:6px;align-self:end"><input type="checkbox" id="cdNI" ${c.ni ? 'checked' : ''}> Sertakan guru agama non-Islam</label>`}</div>
   <div class="btns" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="cdX">Batal</button><button class="btn pri" id="cdOk">${bisaRapat() ? 'Simpan & lihat' : 'Lihat & cetak'}</button></div>${bisaRapat() ? '<p class="small mut" style="margin-top:6px">Tersimpan di <b>Riwayat daftar hadir cetak</b> agar bisa dicetak ulang.</p>' : ''}`, close => {
    $('#cdX').onclick = close; $('#cdOk').onclick = () => { const o = { judul: $('#cdA').value.trim(), tanggal: $('#cdT').value, waktu: $('#cdW').value.trim(), tempat: $('#cdP').value.trim(), pimpinan: (rec && rec.pimpinan) || cfg('kepsek') };
      let pes; if (jenis === 'kosong') { o.baris = Math.min(150, Math.max(5, nNum($('#cdN').value) || 40)); pes = `cetak|kosong|${o.baris}`; }
      else { const L = $('#cdL').value, ni = $('#cdNI').checked; o.peserta = pesertaDUK(L, ni); pes = `cetak|nama|${L}|${ni ? 1 : 0}`; }
      close();
      if (bisaRapat()) upsertLocal('rapat', [{ id: rec ? rec.id : uid('rc'), tanggal: o.tanggal, mulai: o.waktu, selesai: '', tempat: o.tempat, acara: o.judul, pimpinan: o.pimpinan, peserta: pes, notulen: '', hapus: '' }], { undoLabel: rec ? 'ubah daftar hadir cetak' : 'simpan daftar hadir cetak' });
      render(); pratinjau('Daftar hadir rapat', [gDaftarHadir(o)]); }; });
}
function gNotulen(r, P, H) { const nH = P.filter(g => (H[g.id] || {}).status === 'Hadir').length;
  return halaman(`${kopImg()}<p class="jd">NOTULEN RAPAT</p><div style="height:6px"></div><table class="lmp" style="font-size:12pt">${[['Acara', r.acara], ['Hari, tanggal', tglID(r.tanggal)], ['Waktu', `${r.mulai}${r.selesai ? ' – ' + r.selesai : ''} WIB`], ['Tempat', r.tempat], ['Pimpinan rapat', r.pimpinan], ['Peserta', `${nH} orang hadir dari ${P.length} undangan`]].map(([a, b]) => `<tr><td style="width:38mm">${a}</td><td>:</td><td>${esc(b || '')}</td></tr>`).join('')}</table>
   <p style="font-size:12pt;margin-top:10px"><b>Hasil rapat:</b></p><div style="font-size:12pt;white-space:pre-line;text-align:justify;min-height:120mm">${esc(r.notulen || '')}</div>`
   + ttdDua('Notulis,', '', '', `${esc(cfg('kota') || 'Tangerang')}, ${esc(new Date(r.tanggal + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }))}<br>Pimpinan Rapat,`, r.pimpinan, r.pimpinan === cfg('kepsek') ? cfg('nipKepsek') : ''));
}
