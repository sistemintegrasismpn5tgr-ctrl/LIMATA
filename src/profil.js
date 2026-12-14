/* ===== DIGITAL PROFILE: satu layar ringkasan lintas bidang untuk siswa & pegawai (data tetap dari tabel asal, sesuai hak akses) ===== */
async function pastikanTabel(T) { if (!S.raw) return; const perlu = T.filter(t => S.tersedia && S.tersedia.has(t) && (!(t in S.raw) || BELUM.has(S.raw[t]))); if (!perlu.length) return; const r = await api('getAll', { tabel: perlu }); if (r.ok) gabungMuat(r.data, perlu); }
const hitungStatus = (L, f) => L.reduce((o, x) => { const k = x[f || 'status'] || '-'; o[k] = (o[k] || 0) + 1; return o; }, {});
const ringkasStatus = o => Object.entries(o).map(([k, v]) => `${k}: ${v}`).join(' · ') || '–';
async function profilSiswa(id) {
  toast('Memuat profil…'); try { await pastikanTabel(['presensi', 'konfirmasiJP', 'presMapel', 'tatib', 'prestasi', 'anggotaEks', 'ekskul', 'mutasi', 'dokumen', 'suratMeta', 'suratTU', 'siswaAdm', 'rpel']); } catch (e) { }
  const s = live('siswa').find(x => x.id === id); if (!s) { toast('Siswa tidak ditemukan'); return; }
  const tp = tpAktif(), wk = s.kelas ? waliOf(s.kelas) : null, r = live('rpel').find(x => x.id === id) || null;
  const pres = live('presensi').filter(x => x.siswaId === id), presM = jpRekap().filter(x => x.siswaId === id), tb = live('tatib').filter(x => x.siswaId === id && x.status !== 'Ditolak'), poin = tb.filter(x => x.status === 'Terverifikasi').reduce((a, x) => a + (+x.poin || 0), 0);
  const pr = live('prestasi').filter(x => x.siswaId === id), ek = live('anggotaEks').filter(x => x.siswaId === id).map(a => (live('ekskul').find(e => e.id === a.ekskulId) || {}).nama).filter(Boolean);
  const mt = live('mutasi').filter(x => x.siswaId === id), dk = live('dokumen').filter(d => d.refId === id), meta = Object.fromEntries(live('suratMeta').map(m => [m.id, m])), sr = live('suratTU').filter(x => (meta[x.id] || {}).refId === id);
  const blok = (j, isi) => `<h3 style="margin:12px 0 4px">${j}</h3>${isi}`;
  const html = `<h2>${esc(s.nama)}</h2><p class="small mut">Profil digital siswa · ${esc(s.status || 'Aktif')} · TP ${esc(tp)}</p>
   <table class="small" style="width:100%">${[['Kelas / wali kelas', `${s.kelas || '-'}${wk ? ' · ' + wk.nama : ''}`], ['NIS / NISN', `${s.nis || '-'} / ${s.nisn || '-'}`], ['L/P · agama', `${s.jk || '-'} · ${s.agama || '-'}`], ['Tempat, tgl lahir', [s.tempatLahir, s.tglLahir ? tgl2(s.tglLahir) : ''].filter(Boolean).join(', ') || '-'], ['Orang tua', s.ortu || (r && (r.ayah || r.ibu)) || '-'], ['Kontak orang tua', (r && r.telpOrtu) || s.hpOrtu || '-']].map(([a, b]) => `<tr><td class="mut" style="width:40%">${a}</td><td><b>${esc(b)}</b></td></tr>`).join('')}</table>
   ${blok('Kehadiran', `<p class="small">Harian (piket): ${esc(ringkasStatus(hitungStatus(pres)))}<br>Per jam pelajaran: ${esc(ringkasStatus(hitungStatus(presM)).replace('X:', 'Tidak di kelas:'))}</p>`)}
   ${blok('Tata tertib', `<p class="small">${tb.length} catatan · <b>${poin}</b> poin terverifikasi${tb.length ? '<br>' + tb.slice(-3).reverse().map(x => `${esc(tgl2(x.tanggal))} ${esc(x.jenis)}`).join('<br>') : ''}</p>`)}
   ${blok('Prestasi & ekstrakurikuler', `<p class="small">${pr.map(x => `${esc(x.juara || '')} ${esc(x.lomba || '')} (${esc(x.tingkat || '')})`).join('<br>') || 'Belum ada prestasi tercatat.'}<br>Ekskul: ${esc(ek.join(', ') || '–')}</p>`)}
   ${blok('Administrasi', `<p class="small">Mutasi: ${mt.map(m => `${esc(m.jenis)} ${esc(tgl2(m.tanggal))}`).join(', ') || '–'}<br>Surat: ${sr.map(x => `${esc(x.nomor)} (${esc(x.perihal)})`).join('; ') || '–'}<br>Dokumen digital: ${dk.map(d => esc(d.judul)).join(', ') || '–'}</p>`)}
   <p class="small mut">Catatan BK tidak ditampilkan di profil (rahasia konselor).</p>
   <div class="btns" style="justify-content:flex-end;margin-top:10px">${MENU.some(m => m.k === 'piket' && lihatMenu(m)) && s.kelas ? '<button class="btn" id="psP">Dasbor piket</button>' : ''}${bisaSub('kesiswaan') ? '<button class="btn" id="psI">Lembar buku induk</button>' : ''}<button class="btn" id="psC">Cetak profil</button><button class="btn pri" id="psX">Tutup</button></div>`;
  dialog(html, close => { $('#psX').onclick = close;
    $('#psP') && ($('#psP').onclick = () => { close(); LS.set('pkTab', 'siswa'); LS.set('pkK', s.kelas); LS.set('pkSorot', s.id); location.hash = 'piket'; render(); });
    $('#psI') && ($('#psI').onclick = () => { close(); pratinjau('Lembar buku induk', [lembarInduk(s)]); });
    $('#psC').onclick = () => { const isi = $('#dlgBody').cloneNode(true); isi.querySelectorAll('.btns').forEach(b => b.remove()); close(); pratinjau('Profil siswa', [halaman(`${kopImg()}<p class="jd">PROFIL SISWA</p>${isi.innerHTML}`)]); }; });
}
async function profilPegawai(id) {
  toast('Memuat profil…'); try { await pastikanTabel(['tugas', 'tt', 'jadwal', 'hadirPeg', 'pegRiwayat', 'pk', 'absenGuru', 'dokumen']); } catch (e) { }
  const g = pegById(id); if (!g) return; const tp = tpAktif(), mp = Object.fromEntries(live('mapel').map(m => [m.id, m.kode || m.nama])), rb = Object.fromEntries(live('rombel').map(r => [r.id, r.nama]));
  const tg = live('tugas').filter(t => t.guruId === id && t.tp === tp), jp = tg.reduce((a, t) => a + (+t.jp || 0), 0), tt = live('tt').filter(t => t.guruId === id && t.tp === tp), ab = live('absenGuru').filter(a => a.guruId === id && String(a.tanggal).startsWith(todayISO().slice(0, 4)));
  const rek = live('hadirPeg').filter(r => r.pegawaiId === id), cuti = live('pegRiwayat').filter(r => r.pegawaiId === id && ['cuti', 'izin'].includes(r.jenis)), dk = live('dokumen').filter(d => d.modul === 'pegawai' && d.refId === id), perk = typeof perkiraanPeg === 'function' ? perkiraanPeg(g).filter(x => x.tgl) : [];
  const ed = can('profil') || bisaSub('kepegawaian');
  dialog(`<h2>${esc(g.nama)}</h2><p class="small mut">Profil digital pegawai · ${esc(g.jenis || '')} · ${esc(g.status || '')}</p>
   <table class="small" style="width:100%">${[['NIP', g.nip || '-'], ['Pangkat/gol', g.pangkat || g.gol || '-'], ['Jabatan', g.jabatan || g.jabatanAkun || '-'], ['Pendidikan', [g.pendidikan, g.jurusan].filter(Boolean).join(' ') || '-']].map(([a, b]) => `<tr><td class="mut" style="width:40%">${a}</td><td><b>${esc(b)}</b></td></tr>`).join('')}</table>
   <h3 style="margin:12px 0 4px">Tugas TP ${esc(tp)}</h3><p class="small">${tg.length ? `${jp} JP: ` + tg.map(t => `${esc(mp[t.mapelId] || '')} ${esc(rb[t.rombelId] || '')}`).join(', ') : 'Belum ada tugas mengajar.'}<br>Tugas tambahan: ${esc(tt.map(t => t.jenis || t.peran).filter(Boolean).join(', ') || '–')}</p>
   <h3 style="margin:12px 0 4px">Kehadiran & cuti</h3><p class="small">Tercatat tidak hadir (piket) tahun ini: ${esc(ringkasStatus(hitungStatus(ab)))}<br>Rekap bulanan: ${rek.length ? rek.slice(-3).map(r => `${esc(blnPanjang(r.bulan))} H${esc(r.H || 0)}`).join(', ') : '–'}<br>Cuti/izin: ${cuti.length ? esc(ringkasStatus(hitungStatus(cuti))) : '–'}</p>
   ${perk.length ? `<h3 style="margin:12px 0 4px">Pengingat kepegawaian (perkiraan)</h3><p class="small">${perk.map(x => `${esc(x.label)}: ${esc(tgl2(x.tgl))}`).join('<br>')}</p>` : ''}
   <h3 style="margin:12px 0 4px">Dokumen digital</h3><p class="small">${dk.map(d => esc(d.judul)).join(', ') || '–'}</p>
   <div class="btns" style="justify-content:flex-end;margin-top:10px">${ed ? '<button class="btn" id="ppE">Ubah data</button>' : ''}<button class="btn" id="ppR">Personal record</button><button class="btn pri" id="ppX">Tutup</button></div>`, close => {
    $('#ppX').onclick = close; $('#ppE') && ($('#ppE').onclick = () => { close(); formProf(id, g.jenis === 'Tendik' ? 'Tendik' : 'Guru'); }); $('#ppR').onclick = () => { close(); pratinjau('Personal record', [gPR(g)]); }; });
}
