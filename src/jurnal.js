/* ===== JURNAL MENGAJAR & PRESENSI PER JAM PELAJARAN ===== */
const ST_MP = [['S', 'Sakit'], ['I', 'Izin'], ['A', 'Alpa'], ['D', 'Dispensasi']];
const jrTgl = () => LS.get('jrD', '') || todayISO();
VIEWS.jurnal = el => {
  if (perluGS(el, 'jurnal')) return;
  const TAB = [...('konfirmasiJP' in S.d ? [['konfirmasi','Konfirmasi hari ini']] : []), ['isi', 'Jurnal opsional'], ['riwayat', 'Riwayat saya'], ...(isAdmin() || has('Kurikulum', 'Kepala Sekolah') ? [['pantau', 'Pantauan kelas']] : []), ...(kelasWali().length || isAdmin() || has('Kurikulum') ? [['wali', 'Rekap kehadiran kelas']] : [])];
  let tab = LS.get('jrTab', TAB[0][0]); if (!TAB.some(t => t[0] === tab)) tab = 'isi';
  el.innerHTML = `<div class="sheet"><span class="pill">Kehadiran & jurnal</span><div class="chips" id="jrT" style="margin:10px 0 12px">${TAB.map(([k, t]) => `<button class="chip ${tab === k ? 'on' : ''}" data-k="${k}">${t}</button>`).join('')}</div><div id="jrB"></div></div>`;
  $('#jrT').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { LS.set('jrTab', b.dataset.k); render(); } };
  ({ konfirmasi: jpGuru, isi: jrIsi, riwayat: jrRiwayat, pantau: jrPantau, wali: jrWali })[tab]($('#jrB'));
};
const jrId = (t, rid, jam) => `${t}|${rid}|${jam}`;
function jrIsi(el) {
  const t = jrTgl(), h = hariDari(t), adm = isAdmin() || has('Kurikulum');
  const gs = adm ? uniq(jadwalAktif().map(x => x.guruId)).map(id => (S.d.users || []).find(u => u.id === id)).filter(Boolean).sort(urutNama) : [];
  const gid = adm ? (LS.get('jrG', '') || S.id) : S.id, rbN = Object.fromEntries(rombelTP().map(r => [r.id, r.nama])), W = baris_waktu(h);
  /* jadwal sendiri + jam saat menjadi guru pengganti */
  const sl = hariLibur(t) ? [] : jadwalAktif().filter(x => x.guruId === gid && x.hari === h).map(x => ({ rid: x.rombelId, mid: x.mapelId, jam: x.jam, ganti: false }))
    .concat(('pengganti' in S.d ? pgHari(t) : []).filter(x => x.penggantiId === gid).map(x => ({ rid: x.rombelId, mid: x.mapelId, jam: x.jam, ganti: true, asal: x.guruId })))
    .sort((a, b) => a.jam - b.jam);
  let cur = LS.get('jrS', ''); if (!sl.some(x => x.rid + '|' + x.jam === cur)) cur = sl[0] ? sl[0].rid + '|' + sl[0].jam : '';
  const libur = 'kalender' in S.d ? hariLibur(t) : null;
  el.innerHTML = `<div class="row" style="gap:10px;margin-bottom:8px"><label class="f">Tanggal<input type="date" id="jrD" value="${t}"></label>${adm ? `<label class="f">Guru<select id="jrG">${optHtml(gs.map(g => [g.id, g.nama]), gid)}</select></label>` : ''}<span class="small" style="align-self:end">${esc(h)}${libur ? ` · <span class="tag wait">${esc(libur.nama)}</span>` : ''}</span></div>
   ${sl.length ? `<div class="chips" id="jrS" style="margin-bottom:10px">${sl.map(x => { const j = live('jurnal').find(y => y.id === jrId(t, x.rid, x.jam)); return `<button class="chip ${x.rid + '|' + x.jam === cur ? 'on' : ''}" data-k="${x.rid}|${x.jam}">Jam ${x.jam} · ${esc(rbN[x.rid] || '?')} ${esc(kodeMapel(x.mid))}${x.ganti ? ' (pengganti)' : ''} ${j ? '✓' : ''}</button>`; }).join('')}</div><div id="jrF"></div>` : `<p class="mut">Tidak ada jam mengajar ${adm && gid !== S.id ? 'guru ini' : 'Anda'} pada hari ${esc(h)} menurut Jadwal Pelajaran.</p>`}`;
  $('#jrD').onchange = e => { LS.set('jrD', e.target.value === todayISO() ? '' : e.target.value); render(); };
  $('#jrG') && ($('#jrG').onchange = e => { LS.set('jrG', e.target.value); render(); });
  $('#jrS') && ($('#jrS').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { LS.set('jrS', b.dataset.k); render(); } });
  if (!cur) return;
  const x = sl.find(y => y.rid + '|' + y.jam === cur), jid = jrId(t, x.rid, x.jam), J = live('jurnal').find(y => y.id === jid) || {}, rnama = rbN[x.rid], ss = kelasMap()[rnama] || [];
  const P = {}; live('presMapel').filter(p => p.jurnalId === jid).forEach(p => P[p.siswaId] = p);
  const piket = {}; ('presensi' in S.d ? presHari(t) : []).forEach(p => piket[p.siswaId] = p.status);
  const w = gid === S.id || adm, simpanJ = o => upsertLocal('jurnal', [Object.assign({ id: jid, tanggal: t, jam: String(x.jam), rombelId: x.rid, mapelId: x.mid, guruId: gid, materi: '', catatan: '', hapus: '' }, J, o)], { undoLabel: 'isi jurnal' });
  $('#jrF').innerHTML = `<div class="card" style="--c:#fff;--cd:var(--line)"><b style="font-size:1.05rem">${esc(rnama)} · ${esc(mapelOf(x.mid).nama || '')} · jam ${x.jam} (${esc((W.find(r => r.j === +x.jam) || {}).w || '')})</b>${x.ganti ? `<div class="small mut">Menggantikan ${esc(userName(x.asal))}</div>` : ''}
    <div class="grid2" style="gap:10px;margin-top:8px"><label class="f">Materi / tujuan pembelajaran<textarea id="jrM" rows="2" ${w ? '' : 'disabled'}>${esc(J.materi || '')}</textarea></label><label class="f">Catatan kelas<textarea id="jrC" rows="2" ${w ? '' : 'disabled'}>${esc(J.catatan || '')}</textarea></label></div>
    <p class="small mut" style="margin:8px 0 4px">Presensi: siswa yang tidak diklik dianggap hadir. Tanda dari guru piket hari ini ditampilkan sebagai bantuan.</p>
    <div class="scroll" style="max-height:48vh"><table><tbody>${ss.map((s, i) => { const p = P[s.id]; return `<tr><td style="width:30px">${i + 1}</td><td>${esc(s.nama)}${piket[s.id] && piket[s.id] !== 'T' ? ` <span class="tag wait" title="dicatat guru piket">${esc(stNama(piket[s.id]))}</span>` : ''}</td><td style="white-space:nowrap">${ST_MP.map(([k, l]) => w ? `<button class="chip ${p && p.status === k ? 'on' : ''}" data-pm="${s.id}" data-k="${k}" title="${l}" style="padding:4px 8px;min-width:32px">${k}</button>` : (p && p.status === k ? `<span class="tag wait">${l}</span>` : '')).join(' ')}</td></tr>`; }).join('')}</tbody></table></div>
    <p class="small" style="margin-top:6px">Hadir ${ss.length - Object.keys(P).filter(k => P[k].status).length} dari ${ss.length} · ${ST_MP.map(([k, l]) => `${l} ${Object.values(P).filter(p => p.status === k).length}`).join(' · ')}</p></div>`;
  if ('konfirmasiJP' in S.d) {
    const card=$('#jrF .card');
    card.querySelectorAll('p,.scroll').forEach(a=>a.remove());
    card.insertAdjacentHTML('beforeend','<p class="small">Presensi siswa tersedia di tab Konfirmasi hari ini.</p>');
  }
  if (!w) return;
  $('#jrM').onchange = e => { simpanJ({ materi: e.target.value.trim() }); toast('Tersimpan', true); };
  $('#jrC').onchange = e => { simpanJ({ catatan: e.target.value.trim() }); toast('Tersimpan', true); };
  $('#jrF').querySelectorAll('[data-pm]').forEach(b => b.onclick = () => { const sid = b.dataset.pm, k = b.dataset.k, lama = P[sid], batal = lama && lama.status === k, parts = [];
    if (!J.id) { simpanJ({}); parts.push(UNDO.pop()); }
    upsertLocal('presMapel', [{ id: jid + '|' + sid, jurnalId: jid, tanggal: t, siswaId: sid, rombelId: x.rid, mapelId: x.mid, status: batal ? '' : k, hapus: batal ? '1' : '' }], { undoLabel: 'x' }); parts.push(UNDO.pop());
    pushUndo('presensi ' + sNama(sid), () => parts.reverse().forEach(u => u.fn())); render(); });
}
function jrRiwayat(el) {
  const L = live('jurnal').filter(j => j.guruId === S.id).sort((a, b) => String(b.tanggal).localeCompare(a.tanggal) || b.jam - a.jam), rbN = Object.fromEntries(rombelTP().map(r => [r.id, r.nama])), rekap = jpRekap(), abs = id => rekap.filter(p => p.jurnalId === id && p.status).length;
  el.innerHTML = `<div class="btns" style="margin-bottom:8px"><button class="btn sm" id="jrX">Unduh Excel</button><button class="btn sm" id="jrP">Cetak jurnal bulan ini (F4)</button></div>
   <div class="scroll" style="max-height:60vh"><table><thead><tr><th>Tanggal</th><th>Jam</th><th>Kelas</th><th>Mapel</th><th>Materi</th><th class="c">Tidak hadir</th><th>Catatan</th></tr></thead><tbody>${L.map(j => `<tr><td class="small">${tgl2(j.tanggal)}</td><td>${esc(j.jam)}</td><td>${esc(rbN[j.rombelId] || '')}</td><td>${esc(kodeMapel(j.mapelId))}</td><td class="small">${esc(j.materi)}</td><td class="c">${abs(j.id) || ''}</td><td class="small">${esc(j.catatan)}</td></tr>`).join('') || '<tr><td colspan="7" class="mut">Belum ada.</td></tr>'}</tbody></table></div>`;
  const xl = () => { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Tanggal', 'Jam', 'Kelas', 'Mapel', 'Materi', 'Tidak hadir', 'Catatan'], ...L.map(j => [j.tanggal, +j.jam, rbN[j.rombelId], mapelOf(j.mapelId).nama, j.materi, abs(j.id), j.catatan])]), 'Jurnal'); saveFile(`Jurnal Mengajar ${S.nama}.xlsx`, xlsxBlob(wb)); };
  $('#jrX').onclick = xl;
  $('#jrP').onclick = () => { const B = L.filter(j => periodeOk(j.tanggal, 'bln')).reverse(), me = (S.d.users || []).find(u => u.id === S.id) || {};
    pratinjau('Jurnal mengajar', [halaman(`${kopImg()}<p class="jd">JURNAL MENGAJAR GURU</p><p class="jd">BULAN ${esc(new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }).toUpperCase())}</p><p style="font-size:11pt">Nama: ${esc(S.nama)} · NIP. ${esc(me.nip || '-')}</p>
     <table class="t kn"><thead><tr><th style="width:8mm">NO</th><th style="width:24mm">TANGGAL</th><th style="width:10mm">JAM</th><th style="width:14mm">KELAS</th><th style="width:16mm">MAPEL</th><th>MATERI / TUJUAN PEMBELAJARAN</th><th style="width:18mm">TIDAK HADIR</th><th>CATATAN</th></tr></thead><tbody>${B.map((j, i) => `<tr><td class="c">${i + 1}</td><td class="c">${tgl2(j.tanggal)}</td><td class="c">${esc(j.jam)}</td><td class="c">${esc(rbN[j.rombelId] || '')}</td><td class="c">${esc(kodeMapel(j.mapelId))}</td><td>${esc(j.materi)}</td><td class="c">${abs(j.id) || '-'}</td><td>${esc(j.catatan)}</td></tr>`).join('') || '<tr><td colspan="8" class="c">Belum ada</td></tr>'}</tbody></table>`
     + ttdDua('Mengetahui,<br>Kepala Sekolah,', cfg('kepsek'), cfg('nipKepsek'), `${esc(cfg('kota') || 'Tangerang')}, ${tglHariIni()}<br>Guru Mata Pelajaran,`, S.nama, me.nip), true)], { xlsx: xl }); };
}
function jrPantau(el) {
  if('konfirmasiJP' in S.d)return jpDashboard(el);
  const t = jrTgl(), h = hariDari(t), J = hariLibur(t) ? [] : jadwalAktif().filter(x => x.hari === h), isi = new Set(live('jurnal').filter(j => j.tanggal === t).map(j => j.rombelId + '|' + j.jam)), by = {};
  J.forEach(x => { const o = by[x.guruId] = by[x.guruId] || { n: 0, isi: 0 }; o.n++; if (isi.has(x.rombelId + '|' + x.jam)) o.isi++; });
  const R = Object.entries(by).sort((a, b) => (a[1].isi / a[1].n) - (b[1].isi / b[1].n));
  el.innerHTML = `<div class="row" style="gap:10px;margin-bottom:8px"><label class="f">Tanggal<input type="date" id="jpD" value="${t}"></label><span class="small" style="align-self:end">${esc(h)} · ${J.length} jam terjadwal · ${[...isi].length} jurnal terisi</span></div>
   <div class="scroll" style="max-height:60vh"><table><thead><tr><th>Guru</th><th class="c">Jam terjadwal</th><th class="c">Jurnal terisi</th><th></th></tr></thead><tbody>${R.map(([g, o]) => `<tr><td>${esc(userName(g))}</td><td class="c">${o.n}</td><td class="c">${o.isi}</td><td><span class="tag ${o.isi >= o.n ? 'ok' : o.isi ? 'wait' : 'no'}">${o.isi >= o.n ? 'lengkap' : o.isi ? 'sebagian' : 'belum'}</span></td></tr>`).join('') || '<tr><td colspan="4" class="mut">Tidak ada jadwal di hari ini.</td></tr>'}</tbody></table></div>`;
  $('#jpD').onchange = e => { LS.set('jrD', e.target.value === todayISO() ? '' : e.target.value); render(); };
}
function jrWali(el) {
  const kls = isAdmin() || has('Kurikulum') ? kelasAll() : kelasWali(); if (!kls.length) { el.innerHTML = '<p class="mut">Anda belum tercatat sebagai wali kelas.</p>'; return; }
  let k = LS.get('jwK', kls[0]); if (!kls.includes(k)) k = kls[0]; const per = LS.get('jwP', 'bln'), ss = kelasMap()[k] || [];
  const PM = jpRekap().filter(p => p.status && periodeOk(p.tanggal, per)), PK = ('presensi' in S.d ? live('presensi') : []).filter(p => p.status && periodeOk(p.tanggal, per));
  el.innerHTML = `<div class="row" style="gap:10px;margin-bottom:8px"><label class="f">Kelas<select id="jwK">${optHtml(kls, k)}</select></label><label class="f">Periode<select id="jwP">${optHtml(PER_OPS, per)}</select></label></div>
   <p class="small mut">Kolom "hari" dari catatan piket dan wali kelas (per hari). Kolom "jam pelajaran" dari presensi guru mapel (per jam).</p>
   <div class="scroll" style="max-height:60vh"><table><thead><tr><th>Nama</th><th class="c">Sakit (hari)</th><th class="c">Izin (hari)</th><th class="c">Alpa (hari)</th><th class="c">Terlambat</th><th class="c">Tidak hadir (jam pelajaran)</th></tr></thead><tbody>
   ${ss.map(s => { const a = PK.filter(p => p.siswaId === s.id), b = PM.filter(p => p.siswaId === s.id); const n = k2 => a.filter(p => p.status === k2).length || ''; return `<tr><td>${esc(s.nama)}</td><td class="c">${n('S')}</td><td class="c">${n('I')}</td><td class="c">${n('A')}</td><td class="c">${n('T')}</td><td class="c">${b.length ? `<details><summary>${b.length} JP</summary>${b.map(p=>esc(p.tanggal)+' · Jam '+esc(p.jam||String(p.jurnalId).split('|').pop())+' · '+esc(mapelOf(p.mapelId).nama||'')+' · '+esc(jpStatus[p.status]||p.status)).join('<br>')}</details>` : ''}</td></tr>`; }).join('')}</tbody></table></div>`;
  $('#jwK').onchange = e => { LS.set('jwK', e.target.value); render(); }; $('#jwP').onchange = e => { LS.set('jwP', e.target.value); render(); };
}

/* ===== KALENDER AKADEMIK ===== */
const KAL_JENIS = [['Libur', '#c0392b'], ['Ujian/Asesmen', '#8e44ad'], ['Kegiatan sekolah', '#1d6b34'], ['Rapat', '#c99a00'], ['Lainnya', '#5d6d7e']];
function hariLibur(t, tanpaAkhirPekan = false) {
  return live('kalender').find(k => k.jenis === 'Libur' && k.mulai <= t && (k.selesai || k.mulai) >= t) || liburRI_(t, tanpaAkhirPekan);
}
const kalSumber = {
  2026:'https://www.kemenkopmk.go.id/pemerintah-tetapkan-17-hari-libur-nasional-dan-8-hari-cuti-bersama-tahun-2026',
  2027:'https://www.kemenkopmk.go.id/sites/default/files/pengumuman/2026-09/SKB%20Libur%20Nasional%20dan%20Cuti%20Bersama%20Tahun%202027.pdf'
};
const labelAgenda = k => k.nasional ? k.jenis + ' · ' + k.nama : k.nama;
function agendaKalender(t, akhir=t) {
  const tahun = uniq([t.slice(0,4), akhir.slice(0,4)]);
  const sekolah = live('kalender');
  return sekolah.concat(tahun.flatMap(hariNasional_).filter(e => !sekolah.some(k =>
    k.mulai===e.mulai && k.jenis==='Libur' && e.jenis==='Libur nasional' && normH(k.nama)===normH(e.nama))));
}
const kalWarna = j => ({'Libur nasional':'#b32342','Cuti bersama':'#965100','Peringatan':'#5545be'}[j] || (KAL_JENIS.find(x => x[0] === j) || KAL_JENIS[4])[1]);
VIEWS.kalender = el => {
  if (perluGS(el, 'kalender')) return;
  const w = can('kalender'), ym = LS.get('kalM', todayISO().slice(0, 7)), [Y, M] = ym.split('-').map(Number), d1 = new Date(Y, M - 1, 1), nHari = new Date(Y, M, 0).getDate(), off = (d1.getDay() + 6) % 7;
  const urut = (a,b) => String(a.mulai).localeCompare(b.mulai);
  const E = live('kalender').sort(urut);
  const bulanIni = agendaKalender(ym).filter(e => String(e.mulai).slice(0, 7) <= ym && String(e.selesai || e.mulai).slice(0, 7) >= ym).sort(urut);
  let libur = 0;
  const sel = '<div></div>'.repeat(off) + Array.from({length:nHari}, (_,i) => {
    const t = ym+'-'+pad(i+1), tutup = hariLibur(t), ev = bulanIni.filter(k=>k.mulai<=t && (k.selesai||k.mulai)>=t);
    if(tutup) libur++;
    const detail = [tglID(t),tutup?'Libur':'Hari efektif',...ev.map(labelAgenda)].join(' · ');
    return `<button type="button" data-tgl="${t}" class="kaDay${tutup?' kaOff':''}" ${t===todayISO()?'aria-current="date"':''} aria-label="${esc(detail)}">
      <b>${i+1}</b>${tutup?'<small>Libur</small>':''}
      ${ev.map(e=>`<span style="--ink:${kalWarna(e.jenis)}">${esc(e.jenis==='Cuti bersama' ? 'Cuti · '+e.nama : e.nama)}</span>`).join('')}
    </button>`;
  }).join('');
  el.innerHTML = `<div class="sheet"><span class="pill">Kalender akademik · TP ${esc(tpAktif())}</span>
   <div class="row kaNav"><button class="btn sm" id="kaP" aria-label="Bulan sebelumnya">‹</button><b>${d1.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</b><button class="btn sm" id="kaN" aria-label="Bulan berikutnya">›</button><button class="btn sm" id="kaT">Bulan ini</button>
   <strong id="kaTotal">${nHari-libur} hari efektif · ${libur} hari libur</strong></div>
   <div class="kaGrid">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((h,i) => `<b class="${i>4?'kaOff':''}">${h}</b>`).join('')}${sel}</div>
   <p id="kaDetail" aria-live="polite">Pilih tanggal untuk melihat agenda.</p>
   <div class="small"><b style="color:#b32342">● Libur</b>　<b style="color:#5545be">● Peringatan</b>　<b style="color:#965100">● Cuti bersama</b></div>
   <p class="small">Sekolah Senin–Jumat. Peringatan dan cuti bersama tetap dihitung efektif kecuali ditandai libur oleh sekolah.
   ${kalSumber[Y]?`<a href="${kalSumber[Y]}" target="_blank" rel="noopener">Libur dan cuti ${Y} · Kemenko PMK ↗</a>`:'<b>SKB tahun ini belum tersedia di aplikasi. Hitungan sementara hanya mencakup libur bertanggal tetap, akhir pekan, dan libur sekolah.</b>'}</p>
   ${w ? `<h3 style="margin-top:14px">Tambah agenda</h3><div class="row" style="gap:8px;flex-wrap:wrap"><label class="f">Mulai<input type="date" id="kaM" value="${ym}-01"></label><label class="f">Selesai<input type="date" id="kaS"></label><label class="f">Jenis<select id="kaJ">${optHtml(KAL_JENIS.map(x => x[0]), 'Kegiatan sekolah')}</select></label><label class="f">Nama agenda<input id="kaNm" style="min-width:240px"></label><button class="btn pri" id="kaGo" style="align-self:end">Simpan</button><label class="btn" style="align-self:end;cursor:pointer">Impor Excel<input type="file" id="kaI" accept=".xlsx,.xls" hidden></label></div>` : ''}
   <h3 style="margin-top:14px">Agenda bulan ini</h3><div class="scroll"><table><thead><tr><th>Tanggal</th><th>Jenis</th><th>Agenda</th><th></th></tr></thead><tbody>${bulanIni.map(e => `<tr><td class="small">${tgl2(e.mulai)}${e.selesai && e.selesai !== e.mulai ? ' – ' + tgl2(e.selesai) : ''}</td><td><span style="color:${kalWarna(e.jenis)}">●</span> ${esc(e.jenis)}</td><td>${esc(e.nama)}</td><td>${w && !e.nasional ? `<button class="btn sm" data-kh="${e.id}">Hapus</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="4" class="mut">Tidak ada.</td></tr>'}</tbody></table></div>
   <div class="btns" style="margin-top:8px"><button class="btn sm" id="kaX">Unduh Excel (semua agenda)</button></div></div>`;
  el.querySelectorAll('[data-tgl]').forEach(b=>b.onclick=()=>{
    el.querySelector('[data-tgl][aria-pressed]')?.removeAttribute('aria-pressed');
    b.setAttribute('aria-pressed','true');
    $('#kaDetail').textContent=b.getAttribute('aria-label');
    if(w) $('#kaM').value=b.dataset.tgl;
  });
  const geser = n => { const d = new Date(Y, M - 1 + n, 1); LS.set('kalM', `${d.getFullYear()}-${pad(d.getMonth() + 1)}`); render(); };
  $('#kaP').onclick = () => geser(-1); $('#kaN').onclick = () => geser(1); $('#kaT').onclick = () => { LS.set('kalM', todayISO().slice(0, 7)); render(); };
  $('#kaX').onclick = () => {
    const wb = XLSX.utils.book_new();
    const sheet = (nama,rows) => XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Mulai','Selesai','Jenis','Agenda'], ...rows.map(e=>[e.mulai,e.selesai,e.jenis,e.nama])]),nama);
    sheet('Kalender',E);
    sheet('Nasional '+Y,hariNasional_(Y).sort(urut));
    saveFile('Kalender Akademik.xlsx', xlsxBlob(wb));
  };
  if (!w) return;
  el.querySelectorAll('[data-kh]').forEach(b => b.onclick = () => { upsertLocal('kalender', [Object.assign({}, E.find(e => e.id === b.dataset.kh), { hapus: '1' })], { undoLabel: 'hapus agenda' }); render(); });
  $('#kaGo').onclick = () => { const n = $('#kaNm').value.trim(), m = $('#kaM').value; if (!n || !m) { toast('Isi tanggal dan nama agenda'); return; } upsertLocal('kalender', [{ id: uid('kl'), mulai: m, selesai: $('#kaS').value || m, jenis: $('#kaJ').value, nama: n, ket: '', hapus: '' }], { undoLabel: 'tambah agenda' }); render(); toast('Tersimpan', true); };
  $('#kaI').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const wb = XLSX.read(await f.arrayBuffer(), { type: 'array', cellDates: true }), a = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: '', dateNF: 'yyyy-mm-dd' }), hi = a.findIndex(r => r.some(c => normH(c) === 'mulai'));
    if (hi < 0) { toast('Kolom Mulai tidak ditemukan (unduh Excel dulu sebagai contoh)'); return; } const H = a[hi].map(normH), c = l => H.indexOf(l), rows = a.slice(hi + 1).map(r => ({ id: uid('kl'), mulai: normTgl(r[c('mulai')]), selesai: normTgl(r[c('selesai')]) || normTgl(r[c('mulai')]), jenis: KAL_JENIS.map(x => x[0]).find(j => normH(j) === normH(r[c('jenis')])) || 'Lainnya', nama: String(r[c('agenda')] || '').trim(), ket: '', hapus: '' })).filter(r => r.mulai && r.nama);
    upsertLocal('kalender', rows, { undoLabel: `impor ${rows.length} agenda` }); render(); toast(`${rows.length} agenda diimpor`, true); } catch (er) { toast('Gagal: ' + er.message); } };
};

/* ===== SUPERVISI AKADEMIK ===== */
const SUP_DEF = ['Perencanaan: modul ajar memuat tujuan, asesmen, dan langkah yang jelas', 'Pembukaan: apersepsi dan penyampaian tujuan', 'Penguasaan materi dan keterkaitan dengan kehidupan nyata', 'Pembelajaran berpusat pada murid / pembelajaran mendalam', 'Pemanfaatan media dan teknologi', 'Pengelolaan kelas dan iklim belajar', 'Asesmen formatif dan umpan balik', 'Diferensiasi sesuai kebutuhan murid', 'Penutup: refleksi dan tindak lanjut', 'Pengelolaan waktu'];
function supAspek() { try { const a = JSON.parse(cfg('supAspek') || 'null'); if (Array.isArray(a) && a.length) return a; } catch (e) { } return SUP_DEF; }
const supPred = v => v == null ? '' : v >= 91 ? 'Amat Baik' : v >= 81 ? 'Baik' : v >= 71 ? 'Cukup' : 'Perlu Pembinaan';
function supNilai(x) { let s = []; try { s = JSON.parse(x.skor || '[]'); } catch (e) { } const A = supAspek(), v = A.map((_, i) => nNum(s[i])).filter(n => n > 0); return { s, n: v.length ? Math.round(v.reduce((a, b) => a + b, 0) / (v.length * 4) * 1000) / 10 : null }; }
VIEWS.supervisi = el => {
  if (perluGS(el, 'supervisi')) return;
  const w = can('supervisi'), luas=w||has('Kurikulum','Kepala Sekolah','Admin Sistem'), A = supAspek(), L = live('supervisi').filter(x => x.tp === tpAktif() && x.sem === semAktif()&&(luas||x.guruId===S.id)), gs = luas ? guruList() : guruList().filter(g => g.id === S.id);
  let sel = LS.get('supSel', ''); const X = L.find(x => x.id === sel);
  el.innerHTML = `<div class="sheet"><span class="pill">Supervisi akademik · TP ${esc(tpAktif())} · ${esc(semAktif())}</span>
   <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin:10px 0"><div class="stat"><b>${uniq(L.filter(x => x.status === 'Selesai').map(x => x.guruId)).length} / ${gs.length}</b><span>guru sudah disupervisi</span></div><div class="stat"><b>${L.filter(x => x.status !== 'Selesai').length}</b><span>terjadwal</span></div><div class="stat"><b>${(() => { const v = L.map(x => supNilai(x).n).filter(n => n != null); return v.length ? r1(v.reduce((a, b) => a + b, 0) / v.length) : '–'; })()}</b><span>rata-rata nilai</span></div></div>
   ${w ? `<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px"><label class="f">Guru<select id="spG">${optHtml(gs.map(g => [g.id, g.nama]), '')}</select></label><label class="f">Tanggal<input type="date" id="spD" value="${todayISO()}"></label><label class="f">Jenis<select id="spJ">${optHtml(['Observasi pembelajaran', 'Supervisi administrasi/perangkat', 'Pendampingan pembelajaran mendalam'], 'Observasi pembelajaran')}</select></label><label class="f">Supervisor<input id="spS" value="${esc(S.nama)}"></label><button class="btn pri" id="spGo" style="align-self:end">Jadwalkan</button><button class="btn" id="spA" style="align-self:end">Ubah instrumen</button></div>` : ''}
   <div class="scroll" style="max-height:40vh"><table><thead><tr><th>Tanggal</th><th>Guru</th><th>Jenis</th><th>Supervisor</th><th class="c">Nilai</th><th>Status</th><th></th></tr></thead><tbody>${L.sort((a, b) => String(a.tanggal).localeCompare(b.tanggal)).map(x => { const n = supNilai(x).n; return `<tr${x.id === sel ? ' style="background:#eef6f0"' : ''}><td class="small">${tgl2(x.tanggal)}</td><td>${esc(userName(x.guruId))}</td><td class="small">${esc(x.jenis)}</td><td class="small">${esc(x.supervisor)}</td><td class="c">${n ?? ''} ${n != null ? `<span class="small mut">${supPred(n)}</span>` : ''}</td><td><span class="tag ${x.status === 'Selesai' ? 'ok' : 'wait'}">${esc(x.status || 'Terjadwal')}</span></td><td><button class="btn sm" data-sv="${x.id}">${w ? 'Isi/ubah' : 'Lihat'}</button> <button class="btn sm" data-sc="${x.id}">Cetak</button></td></tr>`; }).join('') || '<tr><td colspan="7" class="mut">Belum ada.</td></tr>'}</tbody></table></div>
   <div class="btns" style="margin-top:6px"><button class="btn sm" id="spX">Unduh rekap Excel</button></div><div id="spF"></div></div>`;
  kurSupervisi(el,L,gs,w);
  $('#spX').onclick = () => { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Tanggal', 'Guru', 'Jenis', 'Supervisor', ...A, 'Nilai', 'Predikat', 'Catatan', 'Tindak lanjut', 'Status'], ...L.map(x => { const v = supNilai(x); return [x.tanggal, userName(x.guruId), x.jenis, x.supervisor, ...A.map((_, i) => v.s[i] ?? ''), v.n ?? '', supPred(v.n), x.catatan, x.tindak, x.status]; })]), 'Supervisi'); saveFile('Rekap Supervisi.xlsx', xlsxBlob(wb)); };
  el.querySelectorAll('[data-sv]').forEach(b => b.onclick = () => { LS.set('supSel', b.dataset.sv); render(); });
  el.querySelectorAll('[data-sc]').forEach(b => b.onclick = () => pratinjau('Hasil supervisi', [gSupervisi(L.find(x => x.id === b.dataset.sc))]));
  if (w) { $('#spGo').onclick = () => {
    if(!$('#spG').value||!$('#spD').value)return toast('Pilih guru dan tanggal.');
    if(L.some(x=>x.tanggal===$('#spD').value&&x.guruId===$('#spG').value&&x.jenis===$('#spJ').value))return toast('Jadwal guru dan jenis supervisi ini sudah ada pada tanggal tersebut.');
    upsertLocal('supervisi', [{ id: uid('sp'), tp: tpAktif(), sem: semAktif(), guruId: $('#spG').value, tanggal: $('#spD').value || todayISO(), jenis: $('#spJ').value, supervisor: $('#spS').value.trim(), skor: '[]', nilai: '', catatan: '', tindak: '', status: 'Terjadwal', hapus: '' }], { undoLabel: 'jadwalkan supervisi' }); render(); toast('Terjadwal', true); };
    $('#spA').onclick = () => dialog(`<h2>Instrumen supervisi</h2><p class="small mut">Satu aspek per baris, skor 1–4.</p><textarea id="saT" rows="12" style="width:100%">${esc(A.join('\n'))}</textarea><div class="btns" style="justify-content:space-between;margin-top:8px"><button class="btn" id="saR">Bawaan</button><span><button class="btn" id="saN">Batal</button> <button class="btn pri" id="saOk">Simpan</button></span></div>`, close => { $('#saN').onclick = close; $('#saR').onclick = () => $('#saT').value = SUP_DEF.join('\n'); $('#saOk').onclick = () => { close(); upsertLocal('config', [{ id: 'supAspek', value: JSON.stringify($('#saT').value.split('\n').map(x => x.trim()).filter(Boolean)) }], { undoLabel: 'ubah instrumen supervisi' }); render(); }; }); }
  if (!X) return; const v = supNilai(X); let draft=X; const set = o => { draft={...draft,...o};upsertLocal('supervisi', [draft], { undoLabel: 'isi supervisi' }); };
  $('#spF').innerHTML = `<div class="card" style="--c:#fff;--cd:var(--line);margin-top:12px"><b style="font-size:1.05rem">${esc(userName(X.guruId))} · ${tgl2(X.tanggal)} · ${esc(X.jenis)}</b>
   <table style="margin-top:8px"><thead><tr><th>Aspek</th><th class="c">Skor (1–4)</th></tr></thead><tbody>${A.map((a, i) => `<tr><td class="small">${i + 1}. ${esc(a)}</td><td class="c">${w ? `<select data-sk="${i}" style="min-height:30px">${optHtml(['', '1', '2', '3', '4'], String(v.s[i] ?? ''))}</select>` : esc(v.s[i] ?? '')}</td></tr>`).join('')}</tbody></table>
   <p>Nilai: <b>${v.n ?? '–'}</b> ${supPred(v.n)}</p><div class="grid2" style="gap:10px"><label class="f">Catatan / temuan<textarea id="spC" rows="3" ${w ? '' : 'disabled'}>${esc(X.catatan)}</textarea></label><label class="f">Rencana tindak lanjut<textarea id="spT" rows="3" ${w ? '' : 'disabled'}>${esc(X.tindak)}</textarea></label></div>
   ${w ? `<div class="btns" style="margin-top:8px"><label class="small"><input type="checkbox" id="spSel" ${X.status === 'Selesai' ? 'checked' : ''}> Supervisi selesai</label><button class="btn sm" id="spH">Hapus</button></div>` : ''}</div>`;
  if (!w) return;
  $('#spF').querySelectorAll('[data-sk]').forEach(s => s.onchange = () => { const a = v.s.slice(); a[+s.dataset.sk] = s.value ? +s.value : ''; const n = supNilai({ skor: JSON.stringify(a) }).n; set({ skor: JSON.stringify(a), nilai: n == null ? '' : String(n),status:s.value?X.status:'Terjadwal' }); render(); });
  $('#spC').onchange = e => { set({ catatan: e.target.value.trim() }); toast('Tersimpan', true); }; $('#spT').onchange = e => { set({ tindak: e.target.value.trim() }); toast('Tersimpan', true); };
  $('#spSel').onchange = e => {
    if(e.target.checked&&!A.every((_,i)=>[1,2,3,4].includes(+v.s[i]))){e.target.checked=false;return toast('Lengkapi skor semua aspek sebelum menyelesaikan supervisi.')}
    set({ status: e.target.checked ? 'Selesai' : 'Terjadwal' }); render(); }; $('#spH').onclick = () => { set({ hapus: '1' }); LS.set('supSel', ''); render(); };
};
function gSupervisi(x) { const A = supAspek(), v = supNilai(x), g = (S.d.users || []).find(u => u.id === x.guruId) || {};
  return halaman(`${kopImg()}<p class="jd">INSTRUMEN ${esc(String(x.jenis).toUpperCase())}</p><p class="jd">${judulTP()} · SEMESTER ${esc(String(semAktif()).toUpperCase())}</p><div style="height:6px"></div>
   <table class="lmp" style="font-size:11pt"><tr><td>Nama guru</td><td>:</td><td>${esc(g.nama)}</td></tr><tr><td>NIP</td><td>:</td><td>${esc(g.nip || '-')}</td></tr><tr><td>Hari, tanggal</td><td>:</td><td>${esc(tglID(x.tanggal))}</td></tr></table>
   <table class="t kn" style="margin-top:6px"><thead><tr><th style="width:8mm">NO</th><th>ASPEK YANG DIAMATI</th><th style="width:10mm">1</th><th style="width:10mm">2</th><th style="width:10mm">3</th><th style="width:10mm">4</th></tr></thead><tbody>${A.map((a, i) => `<tr><td class="c">${i + 1}</td><td>${esc(a)}</td>${[1, 2, 3, 4].map(n => `<td class="c">${+v.s[i] === n ? '✓' : ''}</td>`).join('')}</tr>`).join('')}<tr><td colspan="2" style="text-align:right"><b>Nilai (jumlah skor ÷ skor maksimal × 100)</b></td><td colspan="4" class="c"><b>${v.n ?? ''}</b></td></tr><tr><td colspan="2" style="text-align:right"><b>Predikat</b></td><td colspan="4" class="c">${supPred(v.n)}</td></tr></tbody></table>
   <p style="font-size:11pt;margin-top:8px"><b>Catatan:</b> ${esc(x.catatan || '-')}</p><p style="font-size:11pt"><b>Tindak lanjut:</b> ${esc(x.tindak || '-')}</p>`
   + ttdDua('Guru yang disupervisi,', g.nama, g.nip, `${esc(cfg('kota') || 'Tangerang')}, ${esc(new Date(x.tanggal + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }))}<br>Supervisor,`, x.supervisor, ''));
}
