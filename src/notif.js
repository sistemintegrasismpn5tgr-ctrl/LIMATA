/* ===== SMART NOTIFICATION: pemberitahuan terpusat lintas bidang, dihitung di perangkat dari data yang boleh dibaca peran =====
   Tidak menambah tabel di server. Status "sudah dibaca" disimpan per pengguna di perangkat (bukan data rahasia). */
const NOTIF_TABEL = () => { const t = ['alur', 'rapat', 'hadirRapat', 'disposisi', 'pegRiwayat', 'pengganti', 'jadwal', 'jurnal', 'kalender'];
  if (has('Kepala Sekolah', 'Bendahara') || bisaSub('kepegawaian')) t.push('gaji', 'hadirPeg');
  if (has('Humas', 'TU', 'Kepala Sekolah')) t.push('suratHumas');
  if (has('Kesiswaan', 'Kepala Sekolah')) t.push('tatib');
  if (has('Sarpras', 'Lab IPA', 'Lab Komputer', 'Perpustakaan', 'Kepala Sekolah')) t.push('kerusakan', 'pinjam');
  if (bisaSub('dapodik')) t.push('dapodikCek');
  return t; };
function hitungNotif() {
  const N = [], t = todayISO(), add = (id, tingkat, judul, ket, link, bidang) => N.push({ id, tingkat, judul, ket, link, bidang }), ada = k => S.d && k in S.d;
  const besok = isoLokal(new Date(Date.now() + 864e5));
  if (ada('alur')) { live('alur').filter(giliranSaya).forEach(x => add('alur|' + x.id + '|' + x.tahap, 2, `Menunggu tindakan Anda: ${x.judul}`, `${x.jenis} · dari ${x.pengajuNama}`, 'alur', 'Pengajuan'));
    live('alur').filter(x => x.pengaju === S.id && ['Revisi', 'Disetujui', 'Ditolak'].includes(x.status)).forEach(x => add('alurs|' + x.id + '|' + x.status, x.status === 'Revisi' ? 2 : 1, `Pengajuan Anda ${x.status.toLowerCase()}: ${x.judul}`, x.catatan || '', 'alur', 'Pengajuan')); }
  if (S.pinAwal) add('pin', 3, 'Ganti PIN awal', 'Demi keamanan, segera ganti PIN Anda.', 'akun', 'Akun');
  if (ada('rapat')) live('rapat').filter(r => (r.tanggal === t || r.tanggal === besok) && !isCetakRapat(r)).forEach(r => { if (!pesertaRapat(r).some(g => g.id === S.id)) return; const h = hadirRapat(r.id)[S.id];
    add('rapat|' + r.id, r.tanggal === t ? 3 : 2, `Rapat ${r.tanggal === t ? 'hari ini' : 'besok'}: ${r.acara || ''}`, `${r.mulai || ''} ${r.tempat || ''}${r.tanggal === t && !(h && h.status) ? ' · isi kehadiran dengan kode' : ''}`, 'rapat', 'Rapat'); });
  if (ada('disposisi')) live('disposisi').filter(d => d.status !== 'Selesai' && String(d.kepada).split(',').includes(S.id)).forEach(d => add('disp|' + d.id, 2, 'Disposisi untuk Anda' + (d.batas ? ' (batas ' + tgl2(d.batas) + ')' : ''), d.ringkas || d.instruksi || '', 'tu', 'Persuratan'));
  if (ada('pengganti') && !hariLibur(t)) live('pengganti').filter(p => p.tanggal === t && p.penggantiId === S.id && plJPBerlaku(p)).forEach(p => add('ganti|' + p.id, 3, 'Anda guru pengganti hari ini', `Kelas ${rombelTP().find(r=>r.id===p.rombelId)?.nama||'–'} · ${kodeMapel(p.mapelId)} · Jam ke-${p.jam} · ${p.ket||(p.tugas==='Ya'?'Ada tugas dari guru mapel':p.tugas==='Tidak'?'Tidak ada tugas':'Tugas belum dicatat')}`, 'beranda', 'Piket'));
  if (ada('pegRiwayat')) {
    live('pegRiwayat').filter(r => r.pegawaiId === S.id && ['cuti', 'izin'].includes(r.jenis) && ['Disetujui', 'Ditolak'].includes(r.status) && r.tanggal >= t).forEach(r => add('cuti|' + r.id + '|' + r.status, 1, `Pengajuan cuti/izin ${r.status.toLowerCase()}`, tgl2(r.tanggal), 'kepeg-saya', 'Kepegawaian'));
    if (bisaSub('kepegawaian')) { const aju = live('pegRiwayat').filter(r => r.status === 'Diajukan').length; if (aju) add('cutiaju|' + aju, 2, `${aju} pengajuan cuti/izin menunggu keputusan`, '', 'kepeg', 'Kepegawaian');
      const A = aturPeg(), dekat = pegSemua().flatMap(g => perkiraanPeg(g).map(x => Object.assign({ g }, x))).filter(x => x.tgl && selisihHari(x.tgl) >= 0 && selisihHari(x.tgl) <= 31);
      dekat.forEach(x => add(`peg|${x.jenis}|${x.g.id}|${x.tgl}`, 2, `${x.label}: ${x.g.nama}`, 'Perkiraan ' + tgl2(x.tgl) + ' — siapkan berkas', 'kepeg', 'Kepegawaian'));
      const prev = blnSebelum(t.slice(0, 7));
      if (ada('hadirPeg') && +t.slice(8) >= 3 && !live('hadirPeg').some(r => r.bulan === prev && r.pegawaiId !== 'ARSIP')) add('rekap|' + prev, 2, `Rekap kehadiran pegawai ${blnPanjang(prev)} belum diisi`, '', 'kepeg', 'Kepegawaian'); } }
  if (ada('gaji') && has('Kepala Sekolah')) { const v = live('gaji').filter(r => r.status === 'Verifikasi'), per = [...new Set(v.map(r => r.periode))]; per.forEach(p => add('gajiv|' + p, 2, `Gaji/insentif ${p} menunggu finalisasi`, `${v.filter(r => r.periode === p).length} baris`, 'gaji', 'Keuangan')); }
  if (ada('suratHumas')) { const L = live('suratHumas');
    if (has('TU')) L.filter(x => x.status === 'Diajukan').forEach(x => add('shtu|' + x.id, 2, 'Draft surat Humas perlu diperiksa', x.perihal || '', 'surat-humas', 'Humas'));
    if (has('Kepala Sekolah')) L.filter(x => x.status === 'Diperiksa TU').forEach(x => add('shks|' + x.id, 2, 'Surat Humas menunggu persetujuan', x.perihal || '', 'surat-humas', 'Humas'));
    if (has('Humas')) L.filter(x => x.status === 'Revisi').forEach(x => add('shrv|' + x.id, 2, 'Surat Humas perlu direvisi', x.catatan || x.perihal || '', 'surat-humas', 'Humas')); }
  if (ada('tatib') && has('Kesiswaan')) { const d = live('tatib').filter(x => (x.status || 'Draft') === 'Draft').length; if (d) add('tatib|' + d, 1, `${d} catatan pelanggaran menunggu verifikasi`, '', 'kesiswaan', 'Kesiswaan'); }
  if (ada('kerusakan') && has('Sarpras', 'Kepala Sekolah')) { const k = live('kerusakan').filter(x => x.status === 'Dilaporkan').length; if (k) add('rusak|' + k, 2, `${k} laporan kerusakan baru`, '', 'sarpras', 'Sarpras'); }
  if (ada('pinjam') && has('Sarpras', 'Perpustakaan', 'Lab IPA', 'Lab Komputer')) { const lw = live('pinjam').filter(x => x.status === 'Dipinjam' && x.tglKembali && x.tglKembali < t).length; if (lw) add('pinjam|' + lw, 2, `${lw} peminjaman lewat batas kembali`, '', 'sarpras', 'Sarpras'); }
  if (ada('dapodikCek') && bisaSub('dapodik')) { try { const n = cekDapodik().filter(x => !['Sudah diperbaiki', 'Diabaikan'].includes(statusIsu(x.id).status)).length; if (n) add('dapo|' + n, 1, `${n} temuan data Dapodik perlu diperbaiki`, '', 'dapodik-op', 'Dapodik'); } catch (e) { } }
  if (isAdmin()) { const b = LS.get('backupTerakhir', ''), hari = b ? Math.round((new Date(t) - new Date(b)) / 864e5) : 999; if (hari > 7) add('backup|' + t.slice(0, 7), 2, b ? `Backup terakhir ${hari} hari lalu` : 'Belum pernah backup', 'Unduh backup lengkap secara berkala.', 'sistem', 'Sistem');
    const aj = live('pengajuan').filter(q => q.status === 'Menunggu').length; if (aj) add('aju|' + aj, 2, `${aj} pengajuan peran menunggu`, '', 'setuju', 'Sistem'); }
  if (ada('kalender')) agendaKalender(besok).filter(k => k.mulai === besok && k.jenis !== 'Libur').forEach(k => add('kal|' + k.id, 1, 'Agenda besok: ' + labelAgenda(k), k.jenis || '', 'kalender', 'Kalender'));
  return N.sort((a, b) => b.tingkat - a.tingkat);
}
const notifBaca = () => new Set(LS.get('notifBaca:' + S.id, []));
function perbaruiLonceng() { const b = $('#notifBtn'); if (!b || !S.d) return; let N = []; try { N = hitungNotif(); } catch (e) { console.warn(e); } const baca = notifBaca(), n = N.filter(x => !baca.has(x.id)).length;
  b.innerHTML = `🔔${n ? `<span class="notif-n">${n > 99 ? '99+' : n}</span>` : ''}`; b.title = n ? `${n} pemberitahuan baru` : 'Pemberitahuan'; }
function pasangLonceng() {
  if ($('#notifBtn')) { perbaruiLonceng(); return; }
  const b = document.createElement('button'); b.className = 'btn sm'; b.id = 'notifBtn'; b.setAttribute('aria-label', 'Pemberitahuan'); $('#undoBtn').before(b);
  b.onclick = () => bukaNotif();
  /* muat tabel sumber pemberitahuan di latar setelah aplikasi tampil (tidak menghambat pembukaan) */
  setTimeout(() => { NOTIF_TABEL().forEach(t => { if (S.d) void S.d[t]; }); setTimeout(perbaruiLonceng, 2500); }, 1500);
  perbaruiLonceng();
}
function bukaNotif() {
  NOTIF_TABEL().forEach(t => { if (S.d) void S.d[t]; });
  const tampil = () => { const N = hitungNotif(), baca = notifBaca(), grup = [...new Set(N.map(x => x.bidang))];
    return `<h2>Pemberitahuan</h2>${N.length ? grup.map(g => `<h3 style="margin:10px 0 4px">${esc(g)}</h3>${N.filter(x => x.bidang === g).map(x => `<a class="notif-i ${baca.has(x.id) ? '' : 'baru'} t${x.tingkat}" href="#${esc(x.link)}" data-ni="${esc(x.id)}"><b>${esc(x.judul)}</b>${x.ket ? `<span>${esc(x.ket)}</span>` : ''}</a>`).join('')}`).join('') : '<p class="mut">Tidak ada pemberitahuan. 👍</p>'}
     <div class="btns" style="justify-content:flex-end;margin-top:10px">${N.length ? '<button class="btn" id="nbSemua">Tandai semua dibaca</button>' : ''}<button class="btn pri" id="nbX">Tutup</button></div>`; };
  dialog(tampil(), close => { const pasang = () => { $('#nbX').onclick = close; $('#nbSemua') && ($('#nbSemua').onclick = () => { LS.set('notifBaca:' + S.id, hitungNotif().map(x => x.id).slice(-500)); close(); perbaruiLonceng(); });
      $$('[data-ni]').forEach(a => a.onclick = () => { const s = notifBaca(); s.add(a.dataset.ni); LS.set('notifBaca:' + S.id, [...s].slice(-500)); close(); setTimeout(perbaruiLonceng, 50); }); }; pasang();
    setTimeout(() => { if ($('#nbX') && !sedangMuat()) { $('#dlgBody').innerHTML = tampil(); pasang(); } }, 2500); });
}
