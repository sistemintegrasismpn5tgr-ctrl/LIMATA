/* ===== PINDAH DATA DARI SISTEM WAKASEK (file cadangan JSON) ===== */
function bukaMigrasi() {
  dialog(`<h2>Pindahkan data dari Sistem Wakasek</h2><ol class="small"><li>Di Sistem Wakasek: <b>Pengaturan → Cadangan data → Unduh cadangan</b> (file <code>cadangan-wakasek-….json</code>).</li><li>Pilih file itu di bawah. Ringkasan isinya ditampilkan dulu; belum ada yang disimpan.</li></ol>
   <label class="btn pri" style="cursor:pointer;margin-top:6px">Pilih file cadangan (.json)<input type="file" id="mgF" accept=".json,application/json" hidden></label><div id="mgB" style="margin-top:12px"></div>
   <div class="btns" style="justify-content:flex-end;margin-top:12px"><button class="btn" id="mgNo">Tutup</button></div>`, close => {
    $('#mgNo').onclick = close;
    $('#mgF').onchange = async e => { const f = e.target.files[0]; if (!f) return; let j; try { j = JSON.parse(await f.text()); } catch (er) { $('#mgB').innerHTML = '<p class="note bad">File bukan cadangan JSON yang valid.</p>'; return; }
      if (!j || !j.data || !j.data.guru) { $('#mgB').innerHTML = '<p class="note bad">File ini bukan cadangan Sistem Wakasek (tidak ada data guru).</p>'; return; }
      const n = k => Object.keys(j.data[k] || {}).length;
      $('#mgB').innerHTML = `<div class="note">Cadangan dibuat ${esc((j.dibuat || '').slice(0, 10) || '–')} · TP ${esc(j.cfg && j.cfg.tahun || '–')} ${esc(j.cfg && j.cfg.semester || '')}</div>
        <table><tbody>${[['Guru', 'guru'], ['Tenaga kependidikan', 'tendik'], ['Mata pelajaran', 'mapel'], ['Kelas / rombel', 'kelas'], ['Siswa', 'siswa'], ['Pembagian tugas mengajar', 'tugas'], ['Tugas tambahan & kepanitiaan', 'tt'], ['Tugas TU', 'tu'], ['Penilaian kinerja', 'pk']].map(([l, k]) => `<tr><td>${l}</td><td class="n"><b>${n(k)}</b></td></tr>`).join('')}</tbody></table>
        <p class="small mut">Data dimasukkan ke TP aktif LIMATA (<b>${esc(tpAktif())}</b>, semester <b>${esc(semAktif())}</b>). Pegawai, siswa (NIS/NISN), mapel (kode), dan rombel yang sudah ada dicocokkan, tidak digandakan. Peran dan PIN yang sudah ada tidak berubah.</p>
        <button class="btn pri" id="mgGo">Pindahkan sekarang</button> <span class="small" id="mgS"></span>`;
      $('#mgGo').onclick = async () => { $('#mgGo').disabled = true; try { const r = await jalankanMigrasi(j, t => { const x = $('#mgS'); if (x) x.textContent = t; }); $('#mgB').innerHTML = `<div class="note">Selesai. ${esc(r)}</div><p class="small mut">Data sedang dikirim ke server (lihat status di kanan atas). Jangan tutup halaman sampai tertulis <b>Tersimpan ✓</b>.</p>`; render(); }
        catch (er) { $('#mgS').textContent = 'Gagal: ' + er.message; $('#mgGo').disabled = false; } };
    };
  });
}
async function jalankanMigrasi(j, info) {
  const D = j.data, V = o => Object.entries(o || {}).map(([id, x]) => Object.assign({ id }, x)), tp = tpAktif(), sem = semAktif(), hasil = [];
  /* 1. pegawai */
  info('Memindahkan pegawai…');
  const peg = V(D.guru).map(g => ({ idLama: 'g:' + g.id, nama: g.nama, nip: g.nip, jabatan: g.jabatan || '', jenis: 'Guru', src: g })).concat(V(D.tendik).map(g => ({ idLama: 't:' + g.id, nama: g.nama, nip: g.nip, jabatan: g.jabatan || '', jenis: 'Tendik', src: g }))).filter(g => g.nama);
  const r = await api('imporPegawai', { pegawai: peg.map(({ src, ...x }) => x) }); if (!r.ok) throw new Error(r.error);
  const P = r.peta; await reloadData(); hasil.push(peg.length + ' pegawai');
  /* 2. profil kepegawaian */
  const PF = ['nuptk', 'jk', 'status', 'kode', 'pangkat', 'gol', 'tmtGol', 'tmtJabatan', 'tempatLahir', 'tglLahir', 'pendidikan', 'ptNama', 'lulusTahun', 'jurusan', 'sertifikasi', 'hp', 'urutDUK', 'siswaAsuh', 'tugasLain', 'jabatan', 'tmtKerja', 'mkTahun', 'mkBulan', 'mkPer', 'catatanMutasi', 'kode'];
  const mpLama = Object.fromEntries(V(D.mapel).map(m => [m.id, m]));
  upsertLocal('profil', peg.filter(g => P[g.idLama]).map(g => { const o = {}; PF.forEach(k => { if (g.src[k] != null && g.src[k] !== '') o[k] = g.src[k]; }); if (g.src.mapelUtama && mpLama[g.src.mapelUtama]) o.mapelUtama = mpLama[g.src.mapelUtama].kode === 'INF' ? 'TIK' : mpLama[g.src.mapelUtama].kode; const ada = live('profil').find(x => x.id === P[g.idLama]); let lama = {}; try { lama = ada ? JSON.parse(ada.data || '{}') : {}; } catch (e) { } return { id: P[g.idLama], data: JSON.stringify(Object.assign(o, lama)), hapus: '' }; }));
  /* 3. mapel */
  info('Mata pelajaran…'); const MP = {}, mBaru = [];
  V(D.mapel).forEach(m => { const kode = (m.kode === 'INF' ? 'TIK' : m.kode || '').toUpperCase(); let x = live('mapel').find(y => y.kode && y.kode === kode) || mBaru.find(y => y.kode === kode);
    if (!x) { x = { id: uid('m'), kode, nama: m.nama, kelompok: m.kelompok || 'Umum', jp7: String(m.jp7 ?? ''), jp8: String(m.jp8 ?? ''), jp9: String(m.jp9 ?? ''), hapus: '' }; mBaru.push(x); }
    else if (!x.jp7 && !x.jp8 && !x.jp9) { x = Object.assign({}, x, { jp7: String(m.jp7 ?? ''), jp8: String(m.jp8 ?? ''), jp9: String(m.jp9 ?? '') }); mBaru.push(x); }
    MP[m.id] = x.id; });
  if (mBaru.length) upsertLocal('mapel', mBaru); hasil.push(V(D.mapel).length + ' mapel');
  /* 4. kelas -> rombel */
  info('Rombel & wali kelas…'); const RB = {}, rBaru = [];
  V(D.kelas).forEach(k => { const nama = normKelas(k.nama); let x = live('rombel').find(y => y.tp === tp && y.nama === nama) || rBaru.find(y => y.nama === nama);
    const wali = k.waliId ? P['g:' + k.waliId] || '' : '';
    if (!x) { x = { id: uid('rb'), nama, tp, waliId: wali, hapus: '' }; rBaru.push(x); } else if (wali && !x.waliId) { x = Object.assign({}, x, { waliId: wali }); rBaru.push(x); }
    RB[k.id] = x; });
  if (rBaru.length) upsertLocal('rombel', rBaru); hasil.push(V(D.kelas).length + ' rombel');
  /* 5. siswa + penempatan */
  info('Siswa…'); const sBaru = [], aBaru = [], ada = live('siswa'), byNis = {}, byNisn = {}; ada.forEach(s => { if (s.nis) byNis[s.nis] = s; if (s.nisn) byNisn[s.nisn] = s; });
  V(D.siswa).forEach(s => { if (!s.nama) return; const nis = String(s.nis ?? '').trim(), nisn = String(s.nisn ?? '').trim(), rb = RB[s.kelasId], st = /mutasi/i.test(s.status || '') ? 'Mutasi' : /lulus/i.test(s.status || '') ? 'Lulus' : /keluar/i.test(s.status || '') ? 'Keluar' : 'Aktif';
    const old = (nis && byNis[nis]) || (nisn && byNisn[nisn]);
    const o = Object.assign({ id: uid('s'), batch: 'wakasek', hapus: '' }, old || {}, { nis: nis || (old && old.nis) || '', nisn: nisn || (old && old.nisn) || '', nama: String(s.nama).toUpperCase().replace(/\s+/g, ' ').trim(), jk: normJK(s.jk), agama: normAgama(s.agama), tempatLahir: s.tempatLahir || (old && old.tempatLahir) || '', tglLahir: normTgl(s.tglLahir) || (old && old.tglLahir) || '', ortu: s.ortu || (old && old.ortu) || '', hpOrtu: s.hp || (old && old.hpOrtu) || '', alamat: s.alamat || (old && old.alamat) || '', kelas: rb ? rb.nama : (old && old.kelas) || '', status: st });
    sBaru.push(o); if (rb && st === 'Aktif') aBaru.push({ id: o.id + '|' + tp, siswaId: o.id, rombelId: rb.id, tp, hapus: '' }); });
  if (sBaru.length) upsertLocal('siswa', sBaru); if (aBaru.length) upsertLocal('anggota', aBaru); hasil.push(sBaru.length + ' siswa');
  /* 6. pembagian tugas mengajar */
  info('Pembagian tugas…'); const tBaru = [], kunci = new Set(live('tugas').filter(t => t.tp === tp && t.sem === sem).map(t => t.mapelId + '|' + t.rombelId));
  V(D.tugas).forEach(t => { const g = P['g:' + t.guruId], m = MP[t.mapelId], rb = RB[t.kelasId]; if (!g || !m || !rb || kunci.has(m + '|' + rb.id)) return; kunci.add(m + '|' + rb.id);
    const mm = mBaru.find(x => x.id === m) || live('mapel').find(x => x.id === m) || {}; tBaru.push({ id: uid('tg'), tp, sem, guruId: g, mapelId: m, rombelId: rb.id, jp: String(t.jp !== '' && t.jp != null ? t.jp : (mm['jp' + jenjangOf(rb.nama)] || '0')), hapus: '' }); });
  if (tBaru.length) upsertLocal('tugas', tBaru); hasil.push(tBaru.length + ' tugas mengajar');
  /* 7. tugas tambahan */
  info('Tugas tambahan…'); const xBaru = [];
  V(D.tt).forEach(t => { const g = P['g:' + t.guruId] || P['t:' + t.guruId]; if (!g || !t.kategori) return; xBaru.push(ttBaru({ guruId: g, kategori: t.kategori, jenis: t.kategori === 'Wali Kelas' && t.kelasId && RB[t.kelasId] ? 'Wali Kelas ' + RB[t.kelasId].nama : t.jenis || '', peran: t.peran || '', jam: t.jam === '' || t.jam == null ? '' : String(t.jam), ket: t.ket || '', berperan: t.berperan || '', nilai: t.nilai === '' || t.nilai == null ? '' : String(t.nilai), kelasId: t.kelasId && RB[t.kelasId] ? RB[t.kelasId].id : '' })); });
  if (xBaru.length) upsertLocal('tt', xBaru); hasil.push(xBaru.length + ' tugas tambahan');
  /* 8. tugas TU */
  const uBaru = V(D.tu).map(u => ({ id: uid('tu'), urut: String(u.urut ?? ''), nama: u.nama || '', nip: u.nip || '', jabatan: u.jabatan || '', tugas: u.tugas || '', fungsi: u.fungsi || '', ket: u.ket || '', hapus: '' }));
  if (uBaru.length) upsertLocal('tu', uBaru); hasil.push(uBaru.length + ' baris tugas TU');
  /* 9. penilaian kinerja */
  const kBaru = V(D.pk).map(k => { const g = P['g:' + k.id]; return g ? { id: g + '|' + tp + '|' + sem, tp, sem, guruId: g, skor: JSON.stringify(k.catatan ? { s: k.skor || [], c: k.catatan } : (k.skor || [])), hapus: '' } : null; }).filter(Boolean);
  if (kBaru.length) upsertLocal('pk', kBaru);
  /* 10. referensi & pengaturan */
  const C = j.cfg || {}, conf = [];
  if (C.ref) conf.push({ id: 'refTT', value: JSON.stringify(C.ref) });
  [['kepsek', 'kepsek'], ['nipKepsek', 'nipKepsek']].forEach(([a, b]) => { if (C[a] && !((S.d.config || []).find(c => c.id === b) || {}).value) conf.push({ id: b, value: String(C[a]) }); });
  if (conf.length) upsertLocal('config', conf);
  return 'Dipindahkan: ' + hasil.join(', ') + '.';
}
