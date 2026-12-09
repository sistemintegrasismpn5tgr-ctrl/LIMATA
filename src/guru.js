/* ===== Data Guru, Tendik & DUK (setara Sistem Wakasek) ===== */
const GOL = [['', '—'], ['II/a', 'II/a Pengatur Muda'], ['II/b', 'II/b Pengatur Muda Tk. I'], ['II/c', 'II/c Pengatur'], ['II/d', 'II/d Pengatur Tk. I'], ['III/a', 'III/a Penata Muda'], ['III/b', 'III/b Penata Muda Tk. I'], ['III/c', 'III/c Penata'], ['III/d', 'III/d Penata Tk. I'], ['IV/a', 'IV/a Pembina'], ['IV/b', 'IV/b Pembina Tk. I'], ['IV/c', 'IV/c Pembina Utama Muda'], ['IV/d', 'IV/d Pembina Utama Madya'], ['IV/e', 'IV/e Pembina Utama'], ['PPPK IX', 'PPPK Gol. IX'], ['PPPK X', 'PPPK Gol. X'], ['PPPK XI', 'PPPK Gol. XI'], ['PPPK XII', 'PPPK Gol. XII'], ['PPPK XIII', 'PPPK Gol. XIII']];
const golRank = g => GOL.findIndex(x => x[0] === g);
const JAB = ['', 'Guru Ahli Pertama', 'Guru Ahli Muda', 'Guru Ahli Madya', 'Guru Ahli Utama', 'Guru Pertama (non-ASN)'];
const PEND = ['', 'SD', 'SMP', 'SMA', 'SMEA', 'SMK', 'D3', 'S1', 'S1 / A4', 'S2', 'S3'];
const RE_LUAR_DUK = /Non-DUK|Non Dapodik/i;
const ST_GURU = ['', 'PNS', 'PPPK', 'PPPK Paruh Waktu', 'GTY', 'GTT/Honorer', 'Guru Agama (Non-DUK)', 'Non Dapodik'];
const ST_TENDIK = ['', 'PNS', 'P3K', 'P3K PW', 'Honorer'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const MK_F = [['tmtKerja', 'Mulai bekerja (cadangan bila masa kerja kosong)', 'date'], ['mkTahun', 'Masa kerja keseluruhan — tahun', 'number'], ['mkBulan', 'Masa kerja keseluruhan — bulan', 'number'], ['mkPer', 'Masa kerja di atas berlaku per bulan', 'month'], ['catatanMutasi', 'Catatan mutasi (asal sekolah)'], ['urutDUK', 'No. urut DUK (kosongkan = otomatis)', 'number']];
function fGuru() {
  const mp = live('mapel').slice().sort((a, b) => a.nama.localeCompare(b.nama, 'id')).map(m => [m.kode, m.nama]);
  return [['nuptk', 'NUPTK'], ['jk', 'L/P', ['', 'L', 'P']], ['status', 'Status kepegawaian', ST_GURU], ['kode', 'Kode guru'], ['pangkat', 'Pangkat, gol. ruang (tulisan di DUK, mis. Pembina, IV/a)'], ['gol', 'Golongan (untuk urutan DUK)', GOL], ['tmtGol', 'TMT golongan', 'date'], ['jabatan', 'Jabatan fungsional', JAB], ['tmtJabatan', 'TMT jabatan', 'date'], ['tempatLahir', 'Tempat lahir'], ['tglLahir', 'Tanggal lahir', 'date'], ['pendidikan', 'Tingkat ijazah', PEND], ['ptNama', 'Nama perguruan tinggi'], ['lulusTahun', 'Tahun lulus'], ['jurusan', 'Jurusan / mapel ijazah'], ...MK_F, ['mapelUtama', 'Mapel utama', [['', '—'], ...mp]], ['sertifikasi', 'Sertifikasi pendidik', ['', 'Belum', 'Sudah']], ['siswaAsuh', 'Jumlah siswa asuh (guru wali, Lampiran V)', 'number'], ['hp', 'No. HP'], ['tugasLain', 'Catatan', 'textarea']];
}
const fTendik = () => [['jk', 'L/P', ['', 'L', 'P']], ['status', 'Status kepegawaian', ST_TENDIK], ['pangkat', 'Pangkat, gol. ruang (mis. V atau ---)'], ['gol', 'Golongan (untuk urutan)', GOL], ['tmtGol', 'TMT golongan', 'date'], ['jabatan', 'Jabatan'], ['tmtJabatan', 'TMT jabatan', 'date'], ['tempatLahir', 'Tempat lahir'], ['tglLahir', 'Tanggal lahir', 'date'], ['pendidikan', 'Tingkat ijazah', PEND], ['ptNama', 'Nama sekolah / perguruan tinggi'], ['lulusTahun', 'Tahun lulus'], ['jurusan', 'Jurusan'], ...MK_F, ['hp', 'No. HP']];

function prof(id) { const r = live('profil').find(x => x.id === id); try { return r ? JSON.parse(r.data || '{}') : {}; } catch (e) { return {}; } }
/* pegawai + profil digabung; nama & NIP dari akun pegawai */
function pegawaiP(jenis) {
  return (S.d.users || []).filter(u => u.aktif !== '0' && (u.jenis || 'Guru') === jenis).map(u => { const p = prof(u.id); return Object.assign({}, p, { id: u.id, nama: u.nama, nip: u.nip, jabatanAkun: u.jabatan, jabatan: p.jabatan || (jenis === 'Tendik' ? u.jabatan : ''), jenis }); });
}
function simpanProf(id, patch, label) {
  const lama = live('profil').find(x => x.id === id), d = Object.assign(prof(id), patch);
  Object.keys(d).forEach(k => { if (d[k] === '' || d[k] == null) delete d[k]; });
  upsertLocal('profil', [Object.assign({}, lama || {}, { id, data: JSON.stringify(d), hapus: '' })], { undoLabel: label });
}
const isKepsek = g => live('tt').some(t => t.guruId === g.id && t.kategori === 'Kepala Sekolah' && t.tp === tpAktif()) || (cfg('kepsek') && normH(cfg('kepsek')) === normH(g.nama));

/* --- perhitungan DUK --- */
const perEnd = per => { const [y, m] = per.split('-').map(Number); return new Date(y, m, 0); };
const perL = per => { const [y, m] = per.split('-'); return BULAN[+m - 1] + ' ' + y; };
function mkAt(g, per) {
  const e = perEnd(per);
  if (g.mkTahun !== '' && g.mkTahun != null && g.mkPer) { const [y, m] = g.mkPer.split('-').map(Number), add = (e.getFullYear() - y) * 12 + (e.getMonth() + 1 - m), t = (+g.mkTahun || 0) * 12 + (+g.mkBulan || 0) + add; return t < 0 ? null : [Math.floor(t / 12), t % 12]; }
  if (!g.tmtKerja) return null; const a = new Date(g.tmtKerja); if (isNaN(a)) return null;
  let t = (e.getFullYear() - a.getFullYear()) * 12 + (e.getMonth() - a.getMonth()); if (e.getDate() < a.getDate()) t--; return t < 0 ? null : [Math.floor(t / 12), t % 12];
}
function usiaAt(d, per) { if (!d) return ''; const a = new Date(d), b = perEnd(per); if (isNaN(a)) return ''; let y = b.getFullYear() - a.getFullYear(); if (b.getMonth() < a.getMonth() || (b.getMonth() === a.getMonth() && b.getDate() < a.getDate())) y--; return y; }
const dmy = d => { if (!d) return ''; const x = String(d).split('-'); return x.length === 3 ? x[2] + '-' + x[1] + '-' + x[0] : d; };
const pangkatDUK = g => g.pangkat || (String(g.gol || '').startsWith('PPPK ') ? g.gol.slice(5) : ((GOL.find(x => x[0] === g.gol) || [])[1] || '').replace(/^(\S+) (.*)$/, '$2, $1'));
const ketDUK = g => ({ PPPK: 'P3K', 'PPPK Paruh Waktu': 'P3K PW' })[g.status] || g.status || '';
/* guru agama non-Islam: tetap guru pengajar, tapi dipisah & jarang dilibatkan dalam kegiatan */
const RE_AGAMA_NI = /kristen|katol|kathol|protestan|hindu|budd?ha|konghucu|khonghucu|kong hu cu/i;
function agamaNIAuto() { const mp = {}; live('mapel').forEach(m => { mp[m.id] = m.nama || ''; mp[m.kode] = m.nama || ''; }); const per = {};
  tugasAktif().forEach(t => (per[t.guruId] = per[t.guruId] || []).push(mp[t.mapelId] || ''));
  const s = new Set(); guruList().forEach(g => { const ms = per[g.id], p = prof(g.id) || {}; if (/Agama/i.test(p.status || '') || (ms && ms.length ? ms.every(n => RE_AGAMA_NI.test(n)) : RE_AGAMA_NI.test((mp[p.mapelUtama] || p.mapelUtama || '') + ' ' + (p.jurusan || '')))) s.add(g.id); }); return s; }
function agamaNIAtur() { try { const o = JSON.parse(cfg('guruAgamaNI') || '{}'); return { ya: o.ya || [], tidak: o.tidak || [] }; } catch (e) { return { ya: [], tidak: [] }; } }
function agamaNISet() { const s = agamaNIAuto(), a = agamaNIAtur(); a.ya.forEach(i => s.add(i)); a.tidak.forEach(i => s.delete(i)); return s; }
const isAgamaNI = id => agamaNISet().has(id);
const LABEL_KEGIATAN = { piket: 'Piket', rapat: 'Rapat', panitia: 'Panitia / POKJA', pengawas: 'Pengawas ujian', pengganti: 'Guru pengganti', rutin: 'Kegiatan rutin / tim' };
const idKeterlibatan = id => 'keterlibatan:' + id;
function aturanKeterlibatan(id) {
  const row = live('config').find(c => c.id === idKeterlibatan(id));
  try { return JSON.parse(row?.value || '{}') || {}; }
  catch (e) { return {}; }
}
function guruKegiatan(kegiatan) {
  const lama = agamaNISet();
  return guruList().filter(g => eligible(aturanKeterlibatan(g.id), kegiatan, !lama.has(g.id)));
}
function formKeterlibatan(g, jenis) {
  const aturan = aturanKeterlibatan(g.id), w = can('config');
  dialog(`<h2>Keterlibatan · ${esc(g.nama)}</h2>
    <p class="small mut">Pengaturan ini dipakai saat memilih calon untuk kegiatan baru. Pilihan manual tetap tersedia pada modul yang mendukungnya.</p>
    <div class="grid2">${activities.map(k => `<label class="f">${LABEL_KEGIATAN[k]}<select data-ikut="${k}" ${w ? '' : 'disabled'}>${optHtml([['', 'Ikuti pengaturan lama'], ['ya', 'Masuk daftar calon'], ['tidak', 'Di luar daftar calon']], typeof aturan[k] === 'boolean' ? (aturan[k] ? 'ya' : 'tidak') : '')}</select></label>`).join('')}</div>
    <div class="btns" style="justify-content:flex-end;margin-top:12px"><button class="btn" id="ikutX">Kembali</button>${w ? '<button class="btn pri" id="ikutOk">Simpan</button>' : ''}</div>`, close => {
    const kembali = () => { close(); formProf(g.id, jenis); };
    $('#ikutX').onclick = kembali;
    if (w) $('#ikutOk').onclick = () => {
      const value = {};
      $$('[data-ikut]').forEach(s => { if (s.value) value[s.dataset.ikut] = s.value === 'ya'; });
      upsertLocal('config', [{ id: idKeterlibatan(g.id), value: JSON.stringify(value) }], { undoLabel: 'ubah keterlibatan ' + g.nama });
      kembali();
    };
  });
}
/* pisahkan daftar: [utama, agama non-Islam] */
const pisahNI = list => { const s = agamaNISet(); return [list.filter(g => !s.has(g.id)), list.filter(g => s.has(g.id))]; };
const LBL_NI = 'Guru agama non-Islam (jarang dilibatkan)';
function optGuru(list, sel, kosong) { const [a, b] = pisahNI(list), o = g => `<option value="${esc(g.id)}" ${g.id === sel ? 'selected' : ''}>${esc(g.nama)}</option>`;
  return (kosong != null ? `<option value="">${esc(kosong)}</option>` : '') + a.map(o).join('') + (b.length ? `<optgroup label="${LBL_NI}">${b.map(o).join('')}</optgroup>` : ''); }
function aturAgamaNI() {
  const auto = agamaNIAuto(), s = agamaNISet(), w = can('config');
  dialog(`<h2>Guru agama non-Islam</h2><p class="small mut">Yang dicentang tetap tercatat sebagai guru pengajar mapelnya, tetapi dipisahkan di daftar guru dan <b>tidak otomatis diikutkan</b> pada kepanitiaan, jadwal piket, pengawas ujian, guru pengganti, dan peserta rapat. Tanda <i>otomatis</i> = terdeteksi dari mapel yang diajar.</p>
   <div class="pick" style="max-height:50vh;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr))">${guruList().map(g => `<label><input type="checkbox" data-ni="${esc(g.id)}" ${s.has(g.id) ? 'checked' : ''} ${w ? '' : 'disabled'}> <span>${esc(g.nama)}${auto.has(g.id) ? ' <i class="small mut">otomatis</i>' : ''}</span></label>`).join('')}</div>
   <div class="btns" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="niX">Tutup</button>${w ? '<button class="btn pri" id="niOk">Simpan</button>' : ''}</div>`, close => {
    $('#niX').onclick = close;
    $('#niOk') && ($('#niOk').onclick = () => { const ya = [], tidak = []; $$('[data-ni]').forEach(c => { const id = c.dataset.ni; if (c.checked && !auto.has(id)) ya.push(id); if (!c.checked && auto.has(id)) tidak.push(id); });
      close(); upsertLocal('config', [{ id: 'guruAgamaNI', value: JSON.stringify({ ya, tidak }) }], { undoLabel: 'atur guru agama non-Islam' }); render(); toast('Tersimpan', true); }); });
}
function dukData() {
  const jabR = j => JAB.indexOf(j || ''), grp = g => /PNS/.test(g.status || '') && g.gol ? 0 : /PPPK|P3K/.test(g.status || '') ? 1 : 2;
  const cmp = (a, b) => (grp(a) - grp(b)) || (golRank(b.gol) - golRank(a.gol)) || String(a.tmtGol || '9').localeCompare(String(b.tmtGol || '9')) || (jabR(b.jabatan) - jabR(a.jabatan)) || String(a.tmtKerja || '9').localeCompare(String(b.tmtKerja || '9')) || String(a.tglLahir || '9').localeCompare(String(b.tglLahir || '9'));
  const urut = list => { const ks = list.filter(isKepsek), rest = list.filter(g => !ks.includes(g)); return [...ks, ...rest.filter(g => +g.urutDUK > 0).sort((a, b) => a.urutDUK - b.urutDUK), ...rest.filter(g => !(+g.urutDUK > 0)).sort(cmp)]; };
  const G = pegawaiP('Guru'); return { pend: urut(G.filter(g => !RE_LUAR_DUK.test(g.status || ''))), tend: urut(pegawaiP('Tendik')), luar: G.filter(g => RE_LUAR_DUK.test(g.status || '')).sort(urutNama) };
}
const DUK_HEAD = ['NO URUT', 'NAMA', 'TEMPAT, TGL LAHIR', 'NIP', 'GOL RUANG', 'TMT PANGKAT', 'JABATAN', 'TMT JABATAN', 'MASA KERJA (TAHUN)', 'MASA KERJA (BULAN)', 'NAMA PENDIDIKAN', 'LULUS TAHUN', 'TINGKAT IJAZAH', 'MAPEL / JURUSAN', 'USIA', 'CATATAN MUTASI', 'KETERANGAN'];
function dukRow(g, per, i) { const mk = mkAt(g, per); return [i + 1, g.nama, [g.tempatLahir, tglPanjang(g.tglLahir)].filter(Boolean).join(', '), g.nip || '', pangkatDUK(g), dmy(g.tmtGol), g.jabatan || '', dmy(g.tmtJabatan), mk ? mk[0] : '', mk ? mk[1] : '', g.ptNama || '', g.lulusTahun || '', g.pendidikan || '', g.jurusan || '', usiaAt(g.tglLahir, per), g.catatanMutasi || '', ketDUK(g)]; }
function dukCetak(list, per, judul) {
  const head = `<colgroup><col style="width:8mm"><col><col style="width:25mm"><col style="width:20mm"><col style="width:17mm"><col style="width:26mm"><col style="width:17mm"><col style="width:9mm"><col style="width:9mm"><col style="width:36mm"><col style="width:12mm"><col style="width:13mm"><col style="width:26mm"><col style="width:10mm"><col style="width:22mm"><col style="width:17mm"></colgroup>
   <thead><tr><th rowspan="2">NO</th><th rowspan="2">NAMA<br>NIP</th><th rowspan="2">TEMPAT<br>TGL LAHIR</th><th colspan="2">PANGKAT</th><th colspan="2">JABATAN</th><th colspan="2">MASA KERJA</th><th colspan="4">PENDIDIKAN</th><th rowspan="2">USIA</th><th rowspan="2">CATATAN<br>MUTASI</th><th rowspan="2">KETE-<br>RANGAN</th></tr>
   <tr><th>GOL/<br>RUANG</th><th>TMT</th><th>NAMA</th><th>TMT</th><th>THN</th><th>BLN</th><th>NAMA SEKOLAH /<br>PERGURUAN TINGGI</th><th>LULUS<br>TAHUN</th><th>TINGKAT<br>IJAZAH</th><th>JURUSAN /<br>MAPEL</th></tr>
   <tr class="no">${Array.from({ length: 16 }, (_, i) => `<th>${i + 1}</th>`).join('')}</tr></thead>`;
  const body = list.map((g, i) => { const mk = mkAt(g, per), c = v => `<td class="c">${esc(String(v ?? ''))}</td>`;
    return `<tr><td class="c">${i + 1}</td><td><div class="nm">${fitNm(g.nama, 30, 8.5)}</div><div class="np">NIP. ${esc(g.nip || '-')}</div></td><td class="c">${esc(g.tempatLahir || '')}<br>${esc(dmy(g.tglLahir))}</td>${c(pangkatDUK(g))}${c(dmy(g.tmtGol))}${c(g.jabatan)}${c(dmy(g.tmtJabatan))}${c(mk ? mk[0] : '')}${c(mk ? mk[1] : '')}<td>${esc(g.ptNama || '')}</td>${c(g.lulusTahun)}${c(g.pendidikan)}<td>${esc(g.jurusan || '')}</td>${c(usiaAt(g.tglLahir, per))}<td>${esc(g.catatanMutasi || '')}</td>${c(ketDUK(g))}</tr>`; }).join('');
  return halaman(`${kopImg()}<p class="jd">DAFTAR URUT KEPANGKATAN ${judul} ${esc(String(cfg('sekolah')).toUpperCase())}</p><p class="jd">PERIODE : ${esc(perL(per).toUpperCase())}</p><div style="height:6px"></div><table class="t dukp">${head}<tbody>${body}</tbody></table>${ttdKepsek()}`, true);
}
function dukXls(per) {
  const { pend, tend } = dukData(), wb = XLSX.utils.book_new();
  const sh = (j, l) => { const ws = XLSX.utils.aoa_to_sheet([[`DAFTAR URUT KEPANGKATAN ${j} ${String(cfg('sekolah')).toUpperCase()}`], ['PERIODE : ' + perL(per).toUpperCase()], [], DUK_HEAD, ...l.map((g, i) => dukRow(g, per, i))]);
    ws['!cols'] = [6, 34, 26, 21, 18, 12, 22, 12, 8, 8, 32, 8, 10, 24, 6, 22, 12].map(wch => ({ wch })); l.forEach((g, i) => { const a = ws['D' + (i + 5)]; if (a) { a.t = 's'; a.z = '@'; } }); return ws; };
  XLSX.utils.book_append_sheet(wb, sh('TENAGA PENDIDIK', pend), 'Pendidik'); if (tend.length) XLSX.utils.book_append_sheet(wb, sh('TENAGA KEPENDIDIKAN', tend), 'Kependidikan');
  saveFile(`DUK ${perL(per)}.xlsx`, xlsxBlob(wb));
}

/* --- tampilan --- */
const bisaProf = () => can('profil');
VIEWS.guru = el => {
  const T = [['guru', 'Data Guru'], ['tendik', 'Data Tendik'], ['duk', 'DUK (Daftar Urut Kepangkatan)']], tab = LS.get('gTab', 'guru');
  el.innerHTML = `<div class="chips noprint" id="gTabs" style="margin-bottom:12px">${T.map(([k, t]) => `<button class="chip ${tab === k ? 'on' : ''}" data-t="${k}">${t}</button>`).join('')}</div><div id="gBody"></div>`;
  $('#gTabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { LS.set('gTab', b.dataset.t); render(); } };
  (tab === 'duk' ? guruDUK : guruData)($('#gBody'), tab === 'tendik' ? 'Tendik' : 'Guru');
};
function lengkapDUK(g) { const need = ['status', 'tglLahir', 'tempatLahir', 'pendidikan', 'ptNama', 'lulusTahun']; if (/PNS/.test(g.status || '')) need.push('gol', 'tmtGol', 'jabatan', 'tmtJabatan'); if (!g.tmtKerja && !(g.mkTahun !== undefined && g.mkTahun !== '' && g.mkPer)) need.push('mk'); return need.filter(k => k === 'mk' || !String(g[k] || '').trim()).length; }
function guruData(el, jenis) {
  const w = bisaProf(), q = LS.get('gQ', ''), list = pegawaiP(jenis).sort(urutNama).filter(g => !q || normH(g.nama + ' ' + g.nip + ' ' + (g.kode || '')).includes(normH(q)));
  const mp = Object.fromEntries(live('mapel').map(m => [m.kode, m.nama]));
  el.innerHTML = `<div class="sheet"><span class="pill">Data ${jenis === 'Guru' ? 'guru' : 'tenaga kependidikan'} · ${pegawaiP(jenis).length} orang</span>
   ${w ? viewNote(jenis) : viewOnly('profil')}
   <div class="row" style="margin:8px 0 10px"><label class="f">Cari<input id="gQ" value="${esc(q)}" placeholder="nama / NIP${jenis === 'Guru' ? ' / kode' : ''}"></label>
    <div class="btns">${w ? `<button class="btn sm" id="gTpl">Unduh Excel isian</button><label class="btn sm" style="cursor:pointer">Impor Excel<input type="file" id="gImp" accept=".xlsx,.xls" hidden></label>` : ''}${jenis === 'Guru' ? '<button class="btn sm" id="gNI">Guru agama non-Islam</button>' : ''}<span class="mut small">Klik baris untuk ${w ? 'mengisi data kepegawaian' : 'melihat data'}.</span></div></div>
   <div class="scroll" style="max-height:64vh"><table><thead><tr><th>Nama</th><th>NIP</th><th>Status</th>${jenis === 'Guru' ? '<th>Kode</th><th>Gol.</th><th>Mapel utama</th><th>Sertifikasi</th>' : '<th>Jabatan</th><th>Pendidikan</th>'}<th>Data DUK</th></tr></thead><tbody>
   ${(jenis === 'Guru' ? pisahNI(list) : [list, []]).map((L, ix) => (ix && L.length ? `<tr><td colspan="8" style="background:#f6f3ea"><b>${LBL_NI}</b> <span class="small mut">· ${L.length} orang · tetap guru pengajar mapelnya</span></td></tr>` : '') + L.map(g => { const k = lengkapDUK(g); return `<tr class="click" data-g="${esc(g.id)}"><td><b>${esc(g.nama)}</b>${isKepsek(g) ? ' <span class="tag ok">Kepala Sekolah</span>' : ''} <span class="small" style="color:var(--deep)">✎ edit</span></td><td class="small">${esc(g.nip)}</td><td>${esc(g.status || '')}${RE_LUAR_DUK.test(g.status || '') ? ' <span class="tag wait">tidak masuk DUK</span>' : ''}</td>${jenis === 'Guru' ? `<td>${esc(g.kode || '')}</td><td>${esc(g.gol || '')}</td><td>${esc(mp[g.mapelUtama] || g.mapelUtama || '')}</td><td>${esc(g.sertifikasi || '')}</td>` : `<td>${esc(g.jabatan || '')}</td><td>${esc(g.pendidikan || '')}</td>`}<td>${k ? `<span class="tag wait">${k} isian kosong</span>` : '<span class="tag ok">lengkap</span>'}</td></tr>`; }).join('')).join('') || '<tr><td colspan="8" class="mut">Belum ada data. Tambahkan pegawai di menu Pegawai & Akun.</td></tr>'}</tbody></table></div></div>`;
  $('#gQ').oninput = e => { LS.set('gQ', e.target.value); clearTimeout(window._gq); window._gq = setTimeout(() => { render(); const i = $('#gQ'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 350); };
  el.querySelectorAll('tr[data-g]').forEach(tr => tr.onclick = () => formProf(tr.dataset.g, jenis));
  $('#gNI') && ($('#gNI').onclick = aturAgamaNI);
  if (!w) return;
  $('#gTpl').onclick = () => profXls(jenis);
  $('#gImp').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) profImpor(f, jenis).catch(er => toast('Gagal membaca file: ' + er.message)); };
}
const viewNote = jenis => `<p class="small mut">Isian tersimpan otomatis dan bisa dibatalkan dengan <b>Urungkan</b>. Nama dan NIP diubah di menu <b>Pegawai & Akun</b>${has('TU') || isAdmin() ? ' (atau langsung di formulir ini)' : ''}. Data ini dipakai untuk DUK${jenis === 'Guru' ? ', pembagian tugas, dan SK' : ''}.</p>`;
function formProf(id, jenis) {
  const g = pegawaiP(jenis).find(x => x.id === id); if (!g) return; const w = bisaProf(), wAkun = isAdmin() || has('TU'), F = jenis === 'Guru' ? fGuru() : fTendik();
  const inp = ([k, l, t]) => { const v = g[k] ?? '';
    if (!w) { const o = Array.isArray(t) ? (t.find(x => (Array.isArray(x) ? x[0] : x) === v) || v) : v; return `<label class="f">${esc(l)}<b style="color:var(--ink)">${esc((Array.isArray(o) ? o[1] : o) || '–')}</b></label>`; }
    if (Array.isArray(t)) return `<label class="f">${esc(l)}<select data-pk="${k}">${t.map(o => { const [a, b] = Array.isArray(o) ? o : [o, o || '—']; return `<option value="${esc(a)}" ${a === v ? 'selected' : ''}>${esc(b)}</option>`; }).join('')}${v && !t.some(o => (Array.isArray(o) ? o[0] : o) === v) ? `<option selected>${esc(v)}</option>` : ''}</select></label>`;
    if (t === 'textarea') return `<label class="f" style="grid-column:1/-1">${esc(l)}<textarea data-pk="${k}">${esc(v)}</textarea></label>`;
    return `<label class="f">${esc(l)}<input data-pk="${k}" type="${t || 'text'}" value="${esc(v)}"${t === 'number' ? ' min="0"' : ''}></label>`; };
  dialog(`<h2>${esc(g.nama)}</h2><p class="small mut">${w ? 'Setiap isian tersimpan otomatis. Bisa dibatalkan dengan <b>Urungkan</b>.' : 'Hanya-lihat.'}</p>
   ${jenis === 'Guru' ? `<label style="display:flex;flex-wrap:nowrap;gap:10px;margin:0 0 12px;cursor:pointer;padding:8px 10px;border:1.5px dashed var(--line);border-radius:10px;align-items:flex-start"><input type="checkbox" id="pfNI" style="flex:none;width:18px;height:18px;margin-top:2px" ${isAgamaNI(id) ? 'checked' : ''} ${can('config') ? '' : 'disabled'}><span><b>Pisahkan dari kegiatan</b> (guru agama non-Islam)<br><span class="small mut">Tidak otomatis masuk daftar hadir rapat, kepanitiaan, piket, pengawas ujian, dan guru pengganti. Tetap tercatat sebagai guru pengajar.${can('config') ? '' : ' Hanya Admin/Kepala Sekolah/Kurikulum yang bisa mengubah.'}</span></span></label>` : ''}
   <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">
    ${wAkun ? `<label class="f" style="grid-column:1/-1">Nama lengkap & gelar<input id="pfN" value="${esc(g.nama)}"></label><label class="f">NIP<input id="pfNip" value="${esc(g.nip)}" inputmode="numeric"></label>` : `<label class="f">NIP<b style="color:var(--ink)">${esc(g.nip || '–')}</b></label>`}
    ${F.map(inp).join('')}</div>
   <div class="btns" style="justify-content:flex-end;margin-top:12px"><button class="btn" id="pfIkut">Keterlibatan kegiatan</button><button class="btn pri" id="pfOk">Selesai</button></div>`, close => {
    $('#pfOk').onclick = () => { close(); render(); };
    $('#pfIkut').onclick = () => { close(); formKeterlibatan(g, jenis); };
    $('#pfNI') && ($('#pfNI').onchange = e => { const a = agamaNIAtur(), auto = agamaNIAuto().has(id); a.ya = a.ya.filter(x => x !== id); a.tidak = a.tidak.filter(x => x !== id);
      if (e.target.checked && !auto) a.ya.push(id); if (!e.target.checked && auto) a.tidak.push(id);
      upsertLocal('config', [{ id: 'guruAgamaNI', value: JSON.stringify(a) }], { undoLabel: 'ubah pemisahan kegiatan ' + g.nama }); toast('Tersimpan', true); });
    if (wAkun) [['#pfN', 'nama'], ['#pfNip', 'nip']].forEach(([s, k]) => $(s).onchange = async e => { const v = e.target.value.trim().replace(/\s+/g, ' '); if (!v && k === 'nama') return; const u = (S.d.users || []).find(x => x.id === id); await kirimPegawai([{ id, nama: k === 'nama' ? v : u.nama, [k]: v }]); });
    if (!w) return;
    $('#dlgBody').querySelectorAll('[data-pk]').forEach(i => i.onchange = () => { const k = i.dataset.pk; simpanProf(id, { [k]: i.value.trim() }, `ubah ${F.find(f => f[0] === k)[1].toLowerCase()} ${g.nama}`); g[k] = i.value.trim(); toast('Tersimpan', true); });
  });
}
function profXls(jenis) {
  const F = jenis === 'Guru' ? fGuru() : fTendik(), list = pegawaiP(jenis).sort(urutNama), lbl = f => f[1] + (f[2] === 'date' ? ' (tttt-bb-hh)' : f[2] === 'month' ? ' (tttt-bb)' : '');
  const ws = XLSX.utils.aoa_to_sheet([['Nama', 'NIP', ...F.map(lbl)], ...list.map(g => [g.nama, g.nip, ...F.map(f => g[f[0]] ?? '')])]);
  ws['!cols'] = [{ wch: 34 }, { wch: 21 }, ...F.map(() => ({ wch: 16 }))]; list.forEach((g, i) => { const a = ws['B' + (i + 2)]; if (a) { a.t = 's'; a.z = '@'; } });
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, jenis); saveFile(`Isian Data ${jenis} LIMATA.xlsx`, xlsxBlob(wb));
}
async function profImpor(file, jenis) {
  const F = jenis === 'Guru' ? fGuru() : fTendik(), rows = await readSheet(file), peg = pegawaiP(jenis), ok = [], tak = [];
  const kol = F.map(f => [f[0], normH(f[1]).replace(/\s*\(.*$/, '')]);
  rows.forEach(r => {
    const nip = String(pickCol(r, /^nip$/)).replace(/\D/g, ''), nm = pickCol(r, /^nama/);
    const g = (nip && peg.find(x => String(x.nip).replace(/\D/g, '') === nip)) || peg.find(x => normH(x.nama) === normH(nm));
    if (!g) { if (nm) tak.push(nm); return; }
    const patch = {}; kol.forEach(([k, h]) => { const c = Object.keys(r).find(x => x.replace(/\s*\(.*$/, '') === h); if (!c) return; let v = String(r[c] ?? '').trim(); if (!v) return;
      const f = F.find(x => x[0] === k); if (f[2] === 'date') v = normTgl(v) || v; if (f[2] === 'month') v = v.slice(0, 7); if (k === 'jk') v = normJK(v);
      if (Array.isArray(f[2]) && k === 'gol') { const m = GOL.find(o => o[0].toLowerCase() === v.toLowerCase() || o[1].toLowerCase() === v.toLowerCase()); if (m) v = m[0]; }
      if (Array.isArray(f[2]) && k === 'mapelUtama') { const m = live('mapel').find(o => o.kode.toLowerCase() === v.toLowerCase() || normH(o.nama) === normH(v)); if (m) v = m.kode; }
      if (String(g[k] ?? '') !== v) patch[k] = v; });
    if (Object.keys(patch).length) ok.push({ g, patch });
  });
  dialog(`<h2>Impor data ${jenis.toLowerCase()}</h2><p><b>${ok.length}</b> orang akan diperbarui datanya (dari ${rows.length} baris).</p>${tak.length ? `<p class="note small"><b>${tak.length} nama tidak ditemukan</b> di Pegawai & Akun dan dilewati: ${tak.slice(0, 20).map(esc).join(', ')}${tak.length > 20 ? ', …' : ''}. Tambahkan dulu di menu Pegawai & Akun bila memang pegawai baru.</p>` : ''}<p class="small mut">Kolom kosong di Excel tidak menghapus data yang sudah ada. Bisa dibatalkan dengan Urungkan.</p>
   <div class="btns" style="justify-content:flex-end"><button class="btn" id="giNo">Batal</button><button class="btn pri" id="giOk" ${ok.length ? '' : 'disabled'}>Impor</button></div>`, close => {
    $('#giNo').onclick = close;
    $('#giOk').onclick = () => { close(); upsertLocal('profil', ok.map(({ g, patch }) => { const lama = live('profil').find(x => x.id === g.id); return Object.assign({}, lama || {}, { id: g.id, data: JSON.stringify(Object.assign(prof(g.id), patch)), hapus: '' }); }), { undoLabel: `impor data ${ok.length} ${jenis.toLowerCase()}` }); render(); toast(`${ok.length} orang diperbarui`, true); };
  });
}
function guruDUK(el) {
  let per = LS.get('dukPer', ''); if (!/^\d{4}-\d{2}$/.test(per)) per = todayISO().slice(0, 7);
  const { pend, tend, luar } = dukData();
  const tabel = l => `<div class="scroll" style="max-height:60vh"><table class="small"><thead><tr>${DUK_HEAD.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${l.map((g, i) => `<tr class="click" data-g="${esc(g.id)}" data-j="${g.jenis}">${dukRow(g, per, i).map((v, j) => `<td${j === 1 ? '' : ' style="white-space:nowrap"'}>${j === 1 ? `<b>${esc(v)}</b>${isKepsek(g) ? ' <span class="tag ok">KS</span>' : ''}` : esc(String(v))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  el.innerHTML = `<div class="sheet"><span class="pill">DUK · periode ${esc(perL(per))}</span>
   <div class="row" style="margin:6px 0 10px"><label class="f">Periode<input type="month" id="dkP" value="${per}"></label><div class="btns"><button class="btn sm pri" id="dkC">Lihat & cetak</button><button class="btn sm" id="dkX">Unduh Excel</button></div></div>
   <p class="small mut">No. 1 selalu Kepala Sekolah, lalu sesuai <b>No. urut DUK</b> di data guru; yang belum bernomor diurutkan otomatis (golongan → TMT → jabatan → masa kerja → usia). Masa kerja dan usia dihitung per akhir periode. Guru berstatus <b>Non Dapodik</b> atau <b>Guru Agama (Non-DUK)</b> tidak ikut. Klik baris untuk mengubah data.</p>
   <h3 style="margin:12px 0 6px">Tenaga pendidik <span class="small mut">${pend.length} orang</span></h3>${pend.length ? tabel(pend) : '<p class="mut">Belum ada data guru.</p>'}
   <h3 style="margin:16px 0 6px">Tenaga kependidikan <span class="small mut">${tend.length} orang</span></h3>${tend.length ? tabel(tend) : '<p class="mut">Belum ada data tenaga kependidikan.</p>'}
   ${luar.length ? `<h3 style="margin:16px 0 6px">Tidak masuk DUK <span class="small mut">${luar.length} orang · Non Dapodik / Guru Agama (Non-DUK) · tidak ikut daftar hadir rapat</span></h3><div class="btns">${luar.map(x => `<button class="btn sm" data-luar="${esc(x.id)}">${esc(x.nama)} · <span class="mut">${esc(x.status)}</span></button>`).join('')}</div>` : ''}</div>`;
  el.querySelectorAll('[data-luar]').forEach(b => b.onclick = () => formProf(b.dataset.luar, 'Guru'));
  $('#dkP').onchange = e => { LS.set('dukPer', e.target.value); render(); };
  $('#dkC').onclick = () => pratinjau('DUK ' + perL(per), [dukCetak(pend, per, 'TENAGA PENDIDIK'), ...(tend.length ? [dukCetak(tend, per, 'TENAGA KEPENDIDIKAN')] : [])], { xlsx: () => dukXls(per) });
  $('#dkX').onclick = () => dukXls(per);
  el.querySelectorAll('tr[data-g]').forEach(tr => tr.onclick = () => formProf(tr.dataset.g, tr.dataset.j));
}
