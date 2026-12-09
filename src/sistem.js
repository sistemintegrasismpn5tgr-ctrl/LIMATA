/* ===== PEMELIHARAAN: kenaikan kelas & TP baru, arsip, backup, keamanan ===== */
const tpBerikut = tp => { const m = String(tp).match(/(\d{4})\D+(\d{4})/); return m ? `${+m[1] + 1}/${+m[2] + 1}` : tp; };
VIEWS.sistem = el => {
  const TAB = [['naik', 'Kenaikan kelas & TP baru'], ['backup', 'Backup data'], ...(isAdmin() ? [['arsip', 'Arsip data lama'], ['aman', 'Keamanan & riwayat masuk']] : [])];
  let tab = LS.get('syTab', 'naik'); if (!TAB.some(t => t[0] === tab)) tab = 'naik';
  el.innerHTML = `<div class="sheet"><span class="pill">Tahun pelajaran & pemeliharaan</span><div class="chips" id="syT" style="margin:10px 0 12px">${TAB.map(([k, t]) => `<button class="chip ${tab === k ? 'on' : ''}" data-k="${k}">${t}</button>`).join('')}</div><div id="syB"></div></div>`;
  $('#syT').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { LS.set('syTab', b.dataset.k); render(); } };
  ({ naik: syNaik, backup: syBackup, arsip: syArsip, aman: syAman })[tab]($('#syB'));
};
function syNaik(el) {
  const w = can('siswa') && can('rombel') && can('anggota'), tp = tpAktif(), tb = tpBerikut(tp), rb = rombelTP(), map = kelasMap();
  const sudahAda = live('rombel').filter(r => r.tp === tb).length, tinggal = new Set(LS.get('syTinggal', []));
  const tujuan = k => { const m = String(k).match(/^([789])(.*)$/); return !m ? '' : m[1] === '9' ? 'Lulus' : (+m[1] + 1) + m[2]; };
  const baris = rb.map(r => ({ r, ss: map[r.nama] || [], ke: tujuan(r.nama) }));
  el.innerHTML = `<p class="small">Proses akhir tahun pelajaran <b>${esc(tp)}</b> → <b>${esc(tb)}</b>: kelas 7 naik ke 8, kelas 8 naik ke 9 (huruf rombel tetap), kelas 9 berstatus <b>Lulus</b> (masuk data alumni). Rombel ${esc(tb)} dibuat otomatis lengkap dengan penempatan siswa; wali kelas baru diatur sesudahnya di Rombel. Siswa yang tidak naik bisa dicentang supaya tetap di tingkatnya. Seluruh proses bisa dibatalkan dengan Urungkan.</p>
   ${sudahAda ? `<p class="note small">Sudah ada ${sudahAda} rombel untuk TP ${esc(tb)}. Rombel yang namanya sama dipakai ulang, tidak dibuat dobel.</p>` : ''}
   <div class="scroll" style="max-height:52vh"><table><thead><tr><th>Kelas ${esc(tp)}</th><th class="c">Siswa aktif</th><th>Menjadi (${esc(tb)})</th><th>Tidak naik / tinggal kelas</th></tr></thead><tbody>
   ${baris.map(b => `<tr><td><b>${esc(b.r.nama)}</b></td><td class="c">${b.ss.length}</td><td>${b.ke === 'Lulus' ? '<span class="tag ok">Lulus</span>' : esc(b.ke)}</td><td><details><summary class="small">${b.ss.filter(s => tinggal.has(s.id)).length} dicentang</summary><div class="pick" style="max-height:200px">${b.ss.map(s => `<label><input type="checkbox" data-tg="${s.id}" ${tinggal.has(s.id) ? 'checked' : ''}> <span>${esc(s.nama)}</span></label>`).join('')}</div></details></td></tr>`).join('') || '<tr><td colspan="4" class="mut">Belum ada rombel TP ini.</td></tr>'}</tbody></table></div>
   ${w ? `<div class="row" style="gap:10px;margin-top:10px"><label class="small" style="align-self:center"><input type="checkbox" id="syAk" checked> Jadikan ${esc(tb)} tahun pelajaran aktif (semester Ganjil)</label><button class="btn pri" id="syGo">Proses kenaikan kelas</button></div><p class="small mut">Saran: buat <b>Backup data</b> dulu sebelum memproses.</p>` : '<p class="mut small">Diproses oleh Admin Sistem atau Kesiswaan (perlu hak ubah data siswa dan rombel).</p>'}`;
  el.querySelectorAll('[data-tg]').forEach(c => c.onchange = () => { const s = new Set(LS.get('syTinggal', [])); c.checked ? s.add(c.dataset.tg) : s.delete(c.dataset.tg); LS.set('syTinggal', [...s]); });
  if (!w) return;
  $('#syGo').onclick = () => { const tg = new Set(LS.get('syTinggal', [])), nLulus = baris.filter(b => b.ke === 'Lulus').reduce((a, b) => a + b.ss.filter(s => !tg.has(s.id)).length, 0), nNaik = baris.filter(b => b.ke && b.ke !== 'Lulus').reduce((a, b) => a + b.ss.filter(s => !tg.has(s.id)).length, 0);
    dialog(`<h2>Proses kenaikan kelas?</h2><p>${nNaik} siswa naik kelas, ${nLulus} siswa lulus, ${tg.size} siswa tinggal kelas. Rombel ${esc(tb)} dibuat dan siswa ditempatkan.</p><div class="btns" style="justify-content:flex-end"><button class="btn" id="nkX">Batal</button><button class="btn pri" id="nkOk">Proses</button></div>`, close => {
      $('#nkX').onclick = close; $('#nkOk').onclick = () => { close(); const parts = [], rbBaru = {}, ada = live('rombel').filter(r => r.tp === tb), siswaRows = [], ang = [];
        const rombelKe = nama => { if (rbBaru[nama]) return rbBaru[nama]; const r = ada.find(x => x.nama === nama) || { id: uid('rb'), nama, tp: tb, waliId: '', hapus: '' }; rbBaru[nama] = r; return r; };
        baris.forEach(b => { if (!b.ke) return; b.ss.forEach(s => { const ke = tg.has(s.id) ? b.r.nama : b.ke;
          if (ke === 'Lulus') { siswaRows.push(Object.assign({}, s, { status: 'Lulus' })); return; }
          const r = rombelKe(ke); siswaRows.push(Object.assign({}, s, { kelas: ke })); ang.push({ id: s.id + '|' + tb, siswaId: s.id, rombelId: r.id, tp: tb, hapus: '' }); }); });
        rb.filter(r => /^7/.test(r.nama)).forEach(r => rombelKe(r.nama)); /* rombel kelas 7 baru (kosong) untuk siswa baru */
        const R = Object.values(rbBaru).filter(r => !ada.includes(r));
        if (R.length) { upsertLocal('rombel', R, { undoLabel: 'x' }); parts.push(UNDO.pop()); }
        if (siswaRows.length) { upsertLocal('siswa', siswaRows, { undoLabel: 'x' }); parts.push(UNDO.pop()); }
        if (ang.length) { upsertLocal('anggota', ang, { undoLabel: 'x' }); parts.push(UNDO.pop()); }
        if (can('config') && $('#syAk') && $('#syAk').checked !== false) { upsertLocal('config', [{ id: 'tp', value: tb }, { id: 'sem', value: 'Ganjil' }], { undoLabel: 'x' }); parts.push(UNDO.pop()); }
        pushUndo('kenaikan kelas ' + tp, () => parts.reverse().forEach(u => u.fn())); LS.set('syTinggal', []); render(); toast(`Selesai: ${nNaik} naik, ${nLulus} lulus`, true); }; }); };
}
async function backupSemua() { if(S.as){toast('Ekspor diblokir dalam pratinjau');return;} try { toast('Menyiapkan backup lengkap…'); await muatSemua(); } catch (e) { toast('Gagal memuat semua data: ' + e.message); return; } const wb = XLSX.utils.book_new(); let n = 0;
  Object.keys(S.d || {}).sort().forEach(t => { const L = (S.d[t] || []); if (!Array.isArray(L) || !L.length) return; const H = uniq(L.flatMap(r => Object.keys(r))); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([H, ...L.map(r => H.map(h => r[h] ?? ''))]), shName(t)); n += L.length; });
  saveFile(`Backup LIMATA ${todayISO()}.xlsx`, xlsxBlob(wb)); LS.set('backupTerakhir', todayISO()); toast(`${n} baris dibackup`, true); }
function syBackup(el) {
  const t = LS.get('backupTerakhir', ''), hari = t ? Math.round((new Date(todayISO()) - new Date(t)) / 864e5) : null, tabel = Object.keys(S.d || {}).filter(k => Array.isArray(S.d[k]) && S.d[k].length);
  el.innerHTML = `<p class="small">Unduh semua data yang bisa diakses akun ini (${tabel.length} tabel, ${tabel.reduce((a, k) => a + S.d[k].length, 0).toLocaleString('id-ID')} baris) ke satu file Excel, satu lembar per tabel. Data rahasia hanya ikut bila akun Anda memang berhak membacanya (isi catatan BK hanya konselor pemilik; kas hanya peran kas/Kepala Sekolah).</p>
   <p>${t ? `Backup terakhir dari perangkat ini: <b>${tgl2(t)}</b> (${hari} hari lalu).` : 'Belum pernah backup dari perangkat ini.'} ${hari == null || hari > 7 ? '<span class="tag wait">Disarankan backup sekarang</span>' : ''}</p>
   <button class="btn pri" id="buGo">Unduh backup (Excel)</button>
   <p class="small mut" style="margin-top:10px">Data utama tetap tersimpan di Google Sheet sekolah. Untuk cadangan lengkap tingkat server, Admin juga bisa membuat salinan Google Sheet (File → Buat salinan) secara berkala.</p>`;
  $('#buGo').onclick = backupSemua;
}
function syArsip(el) {
  const tp = tpAktif(), m = String(tp).match(/(\d{4})/), batas0 = m ? `${m[1]}-07-01` : todayISO(), T = { presensi: 'Kehadiran siswa (piket)', absenGuru: 'Guru tidak hadir', pengganti: 'Guru pengganti', jurnal: 'Jurnal mengajar', presMapel: 'Presensi per mapel', tatib: 'Tata tertib', kunjungan: 'Kunjungan perpustakaan', jurnalLab: 'Jurnal lab', presEks: 'Presensi ekskul', log: 'Log aktivitas' };
  const hit = (t, b) => (S.d[t] || []).filter(x => String(x.tanggal || x.waktu || '').slice(0, 10) < b).length;
  el.innerHTML = `<p class="small">Supaya LIMATA tetap cepat dibuka, data harian sebelum tanggal batas dipindah ke lembar arsip (<code>nama_tabel_arsip</code>) di Google Sheet yang sama. Data arsip tidak hilang; Admin dan Kepala Sekolah tetap bisa membukanya di bawah. Lakukan setahun sekali setelah TP baru berjalan.</p>
   <div class="row" style="gap:10px;margin:8px 0"><label class="f">Arsipkan data sebelum tanggal<input type="date" id="arB" value="${batas0}"></label><button class="btn pri" id="arGo" style="align-self:end">Arsipkan</button></div>
   <div class="scroll"><table><thead><tr><th>Data</th><th class="c">Baris sekarang</th><th class="c">Akan diarsipkan</th><th></th></tr></thead><tbody>${Object.entries(T).map(([t, l]) => `<tr><td>${l}</td><td class="c">${(S.d[t] || []).length}</td><td class="c" data-ah="${t}">${hit(t, batas0)}</td><td><button class="btn sm" data-ab="${t}">Lihat arsip</button></td></tr>`).join('')}</tbody></table></div>`;
  $('#arB').onchange = () => el.querySelectorAll('[data-ah]').forEach(c => c.textContent = hit(c.dataset.ah, $('#arB').value));
  $('#arGo').onclick = () => { const b = $('#arB').value; dialog(`<h2>Arsipkan data sebelum ${tgl2(b)}?</h2><p>Data dipindah ke lembar arsip di Google Sheet dan tidak lagi dimuat di aplikasi. Tindakan ini tidak bisa diurungkan dari aplikasi (data tetap ada di lembar arsip).</p><div class="btns" style="justify-content:flex-end"><button class="btn" id="aX">Batal</button><button class="btn pri" id="aOk">Arsipkan</button></div>`, close => {
    $('#aX').onclick = close; $('#aOk').onclick = async () => { close(); try { await flush(); const r = await api('arsipkan', { batas: b }); if (!r.ok) throw Error(r.error); await reloadData(); toast('Diarsipkan: ' + (Object.entries(r.hasil).map(([k, v]) => `${k} ${v}`).join(', ') || 'tidak ada'), true); } catch (e) { toast('Gagal: ' + e.message); } }; }); };
  el.querySelectorAll('[data-ab]').forEach(b => b.onclick = async () => { try { const r = await api('bacaArsip', { table: b.dataset.ab }); if (!r.ok) throw Error(r.error); if (!r.rows.length) { toast('Arsip kosong'); return; }
    const wb = XLSX.utils.book_new(), H = Object.keys(r.rows[0]); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([H, ...r.rows.map(x => H.map(h => x[h]))]), shName(b.dataset.ab)); saveFile(`Arsip ${b.dataset.ab}.xlsx`, xlsxBlob(wb)); } catch (e) { toast('Gagal: ' + e.message); } });
}
async function syAman(el) {
  el.innerHTML = `${S.pinAwal ? '<p class="note warn">PIN Admin Sistem masih <b>123456</b> (bawaan). Segera ganti di menu Akun Saya, karena PIN bawaan tertulis di kode yang publik.</p>' : '<p class="note">PIN Admin Sistem sudah bukan PIN bawaan.</p>'}
   <ul class="small"><li>Setelah 5 kali PIN salah, nama tersebut dikunci 15 menit.</li><li>Bila tidak memilih "Ingat saya", aplikasi keluar sendiri setelah 30 menit tanpa aktivitas.</li><li>Setiap kali masuk tercatat di bawah (nama, waktu, perangkat).</li></ul>
   <h3>Riwayat masuk terakhir</h3><div id="amL" class="small mut">Memuat…</div>`;
  try { const r = await api('log', { aksi: 'masuk', jumlah: 100 }); if (!r.ok) throw Error(r.error); const L = r.log.filter(x => x.aksi === 'masuk').slice(0, 100);
    $('#amL').innerHTML = `<div class="scroll" style="max-height:50vh"><table><thead><tr><th>Waktu</th><th>Nama</th><th>Perangkat</th></tr></thead><tbody>${L.map(x => `<tr><td>${esc(x.waktu)}</td><td>${esc(x.oleh)}</td><td class="small mut">${esc(/Android|iPhone|iPad/.test(x.ket) ? 'HP/tablet' : /Windows/.test(x.ket) ? 'Windows' : /Mac/.test(x.ket) ? 'Mac' : x.ket.slice(0, 40))}</td></tr>`).join('') || '<tr><td colspan="3">Belum ada.</td></tr>'}</tbody></table></div>`; } catch (e) { $('#amL').textContent = 'Gagal memuat: ' + e.message; }
}
