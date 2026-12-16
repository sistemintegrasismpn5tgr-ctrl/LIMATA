/* ===== CATATAN OSIS: akun pengurus OSIS (siswa) + pengelolaan akun oleh pembina ===== */
const OSIS_JENIS_DEF = ['Terlambat datang', 'Kaos kaki tidak sesuai', 'Sepatu tidak sesuai', 'Tidak memakai gesper', 'Tidak memakai topi (upacara)', 'Tidak memakai kacu', 'Memakai aksesoris', 'Kerudung tidak sesuai aturan'];
const pengurusOsis = () => !!(S.peran && S.peran.includes('Pengurus OSIS'));
function osisJenis() { let a = []; try { a = JSON.parse(cfg('osisJenis') || '[]'); } catch (e) { } return Array.isArray(a) && a.length ? a : OSIS_JENIS_DEF; }
/* jenis + poin untuk pengurus: hanya jenis yang ada di daftar tata tertib sekolah */
const osisJenisPoin = () => { const J = TB().jenis; return osisJenis().map(n => J.find(j => j[0] === n)).filter(Boolean); };
const jamSekarang = () => new Date().toTimeString().slice(0, 5);

VIEWS['osis-catat'] = el => {
  const JP = osisJenisPoin(), sel = LS.get('ocJ', JP.length ? JP[0][0] : ''), jn = JP.find(j => j[0] === sel) || JP[0];
  const hari = todayISO(), saya = live('tatib').filter(x => x.pencatat === S.nama && x.tanggal === hari).sort((a, b) => String(b.jam || '').localeCompare(String(a.jam || '')));
  const kls = kelasAll(), q = LS.get('ocQ', ''), k = LS.get('ocK', '');
  const daftar = (q.trim().length >= 2 ? siswaAktif().filter(s => s.nama.toLowerCase().includes(q.trim().toLowerCase())) : k ? (kelasMap()[k] || []) : []).slice(0, 60);
  const sudah = new Set(saya.filter(x => x.jenis === (jn || [])[0]).map(x => x.siswaId));
  el.innerHTML = `<div class="sheet oc">
   <span class="pill">Catatan OSIS · ${esc(tglID(hari))}</span>
   <p class="small mut" style="margin:6px 0 10px">1) Pilih jenis pelanggaran → 2) cari nama atau pilih kelas → 3) ketuk nama siswa. Catatan langsung tersimpan sebagai <b>Draft</b> dan diverifikasi Kesiswaan.</p>
   ${JP.length ? `<div class="chips oc-j">${JP.map(([n]) => `<button class="chip ${jn && jn[0] === n ? 'on' : ''}" data-j="${esc(n)}">${esc(n)}</button>`).join('')}</div>` : '<p class="note warn">Belum ada jenis catatan untuk pengurus. Hubungi pembina OSIS.</p>'}
   <div class="row" style="gap:8px;margin:10px 0"><label class="f" style="flex:2;min-width:180px">Cari nama siswa<input id="ocQ" value="${esc(q)}" placeholder="ketik minimal 2 huruf" autocomplete="off"></label>
    <label class="f" style="flex:1;min-width:110px">atau kelas<select id="ocK"><option value="">—</option>${optHtml(kls, k)}</select></label></div>
   <div class="oc-list">${daftar.length ? daftar.map(s => `<button class="oc-s ${sudah.has(s.id) ? 'sudah' : ''}" data-s="${esc(s.id)}" ${sudah.has(s.id) ? 'disabled' : ''}><b>${esc(s.nama)}</b><span>${esc(s.kelas || '')}${sudah.has(s.id) ? ' · sudah dicatat' : ''}</span></button>`).join('') : `<p class="small mut">${q.trim().length >= 2 ? 'Nama tidak ditemukan.' : 'Ketik nama atau pilih kelas.'}</p>`}</div>
   <h3 style="margin:16px 0 6px">Catatan saya hari ini (${saya.length})</h3>
   ${saya.length ? `<div class="scroll"><table><thead><tr><th>Jam</th><th>Siswa</th><th>Jenis</th><th></th></tr></thead><tbody>${saya.map(x => `<tr><td>${esc(x.jam || '')}</td><td><b>${esc(sNama(x.siswaId))}</b><div class="small mut">${esc(x.kelas)}</div></td><td class="small">${esc(x.jenis)}</td><td style="white-space:nowrap"><span class="tag ${x.status === 'Terverifikasi' ? 'ok' : x.status === 'Ditolak' ? 'no' : 'wait'}">${esc(x.status || 'Draft')}</span>${(x.status || 'Draft') === 'Draft' ? ` <button class="btn sm" data-h="${esc(x.id)}">Hapus</button>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<p class="small mut">Belum ada.</p>'}
  </div>`;
  el.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { LS.set('ocJ', b.dataset.j); render(); });
  const qi = $('#ocQ'); let t; qi.oninput = () => { clearTimeout(t); t = setTimeout(() => { LS.set('ocQ', qi.value); render(); const n = $('#ocQ'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 300); };
  $('#ocK').onchange = e => { LS.set('ocK', e.target.value); LS.set('ocQ', ''); render(); };
  el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
    if (!jn) return; const s = siswaAktif().find(x => x.id === b.dataset.s); if (!s) return;
    simpanBaris('tatib', [{ id: uid('tb'), tp: tpAktif(), tanggal: hari, jam: jamSekarang(), siswaId: s.id, kelas: s.kelas, jenis: jn[0], poin: String(jn[1]), ket: '', pencatat: S.nama, status: 'Draft', verifikator: '' }], 'catat ' + jn[0]);
    render(); toast(`${s.nama} – ${jn[0]} tercatat`, true);
  });
  el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { const x = live('tatib').find(r => r.id === b.dataset.h); if (!x) return; simpanBaris('tatib', [Object.assign({}, x, { hapus: '1' })], 'hapus catatan OSIS'); render(); toast('Catatan dihapus', true); });
};

/* ===== Pembina: akun pengurus OSIS & jenis catatan yang boleh dicatat pengurus ===== */
function ksAkunOsis(el) {
  if (!(isAdmin() || has('OSIS', 'Kesiswaan'))) { el.innerHTML = '<p class="mut">Hanya pembina OSIS, Kesiswaan, atau Admin.</p>'; return; }
  if (!('akunOsis' in S.d)) { el.innerHTML = '<p class="note">Menu ini butuh Code.gs versi terbaru.</p>'; return; }
  const A = live('akunOsis'), sm = Object.fromEntries(live('siswa').map(s => [s.id, s])), q = LS.get('aoQ', '');
  const cari = q.trim().length >= 2 ? siswaAktif().filter(s => s.nama.toLowerCase().includes(q.trim().toLowerCase()) && !A.some(a => a.siswaId === s.id)).slice(0, 12) : [];
  const J = TB().jenis.map(j => j[0]), pilih = osisJenis();
  el.innerHTML = `<p class="small mut">Pengurus OSIS (siswa) masuk ke LIMATA dengan <b>NIS/NISN + PIN</b> lewat tautan "Masuk sebagai pengurus OSIS" di halaman masuk. Nama siswa tidak muncul di daftar nama. Mereka hanya bisa mencatat jenis pelanggaran yang dicentang di bawah untuk <b>hari ini</b>; semua catatan masuk sebagai Draft dan diverifikasi Kesiswaan di tab Riwayat &amp; verifikasi.</p>
   <div class="row" style="gap:8px;align-items:end;margin:8px 0"><label class="f" style="min-width:240px">Tambah pengurus — cari nama siswa<input id="aoQ" value="${esc(q)}" autocomplete="off"></label><label class="f">Jabatan<input id="aoJ" placeholder="mis. Sekbid Kedisiplinan" style="min-width:200px"></label></div>
   ${cari.length ? `<div class="pick" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:4px;margin-bottom:8px">${cari.map(s => `<button class="btn" data-ab="${esc(s.id)}" style="justify-content:flex-start">＋ ${esc(s.nama)} <span class="mut small">&nbsp;${esc(s.kelas || '')}</span></button>`).join('')}</div>` : ''}
   <div class="scroll"><table><thead><tr><th>Nama</th><th>Kelas</th><th>NIS / NISN (untuk masuk)</th><th>Jabatan</th><th>Status</th><th>Aksi</th></tr></thead><tbody>
   ${A.length ? A.map(a => { const s = sm[a.siswaId] || {}; return `<tr><td><b>${esc(s.nama || '(siswa terhapus)')}</b></td><td>${esc(s.kelas || '')}</td><td>${esc(s.nis || s.nisn || '–')}</td><td><input data-aj="${esc(a.id)}" value="${esc(a.jabatan || '')}" style="min-width:160px"></td><td><span class="tag ${a.aktif === '0' ? 'no' : 'ok'}">${a.aktif === '0' ? 'Nonaktif' : 'Aktif'}</span></td>
     <td style="white-space:nowrap"><button class="btn sm" data-ar="${esc(a.id)}">PIN baru</button><button class="btn sm" data-aa="${esc(a.id)}">${a.aktif === '0' ? 'Aktifkan' : 'Nonaktifkan'}</button><button class="btn sm" data-ah="${esc(a.id)}">Hapus</button></td></tr>`; }).join('') : '<tr><td colspan="6" class="mut">Belum ada akun pengurus.</td></tr>'}</tbody></table></div>
   <h3 style="margin:16px 0 6px">Jenis yang boleh dicatat pengurus OSIS</h3>
   <div class="pick" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:4px">${J.map(n => `<label><input type="checkbox" data-oj="${esc(n)}" ${pilih.includes(n) ? 'checked' : ''} > ${esc(n)}</label>`).join('')}</div>
   <div class="btns" style="margin-top:8px"><button class="btn" id="aoS">Simpan jenis</button></div>`;
  const qi = $('#aoQ'); let t; qi.oninput = () => { clearTimeout(t); t = setTimeout(() => { LS.set('aoQ', qi.value); render(); const n = $('#aoQ'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 300); };
  const kirim = async (body, pesan) => { if (S.as) { toast('Pratinjau: tindakan server diblokir'); return; } try { const r = await api('akunOsis', body); if (!r.ok) throw Error(r.error); const L = S.d.akunOsis; const i = L.findIndex(x => x.id === r.row.id); i >= 0 ? (L[i] = r.row) : L.push(r.row); render();
      if (r.pin) { const s = sm[r.row.siswaId] || {}; dialog(`<h2>${esc(pesan)}</h2><p>Berikan kepada <b>${esc(s.nama || '')}</b> (${esc(s.kelas || '')}):</p><div class="note" style="font-size:18px">NIS/NISN: <b>${esc(s.nis || s.nisn || '')}</b><br>PIN: <b style="letter-spacing:3px">${esc(r.pin)}</b>${r.kode?'<br>Kode aktivasi <b>'+esc(r.kode)+'</b>':''}</div><p class="small mut">Wajib ganti PIN saat pertama masuk. Cara masuk: buka LIMATA → "Masuk sebagai pengurus OSIS" → isi NIS/NISN dan PIN. Kalau lupa, tekan "PIN baru".</p>`); }
      else toast(pesan); } catch (e) { toast('Gagal: ' + e.message); } };
  el.querySelectorAll('[data-ab]').forEach(b => b.onclick = () => { LS.set('aoQ', ''); kirim({ op: 'buat', siswaId: b.dataset.ab, jabatan: $('#aoJ').value.trim() }, 'Akun pengurus OSIS dibuat'); });
  el.querySelectorAll('[data-ar]').forEach(b => b.onclick = () => kirim({ op: 'reset', id: b.dataset.ar }, 'PIN baru dibuat'));
  el.querySelectorAll('[data-aa]').forEach(b => b.onclick = () => { const a = A.find(x => x.id === b.dataset.aa); kirim({ op: 'aktif', id: a.id, aktif: a.aktif === '0' }, a.aktif === '0' ? 'Akun diaktifkan' : 'Akun dinonaktifkan'); });
  el.querySelectorAll('[data-ah]').forEach(b => b.onclick = async () => { if (await ask('Hapus akun pengurus?', 'Siswa tidak bisa masuk lagi. Catatan yang sudah dibuat tetap tersimpan.', 'Hapus')) kirim({ op: 'hapus', id: b.dataset.ah }, 'Akun dihapus'); });
  el.querySelectorAll('[data-aj]').forEach(i => i.onchange = () => kirim({ op: 'jabatan', id: i.dataset.aj, jabatan: i.value.trim() }, 'Jabatan disimpan'));
  $('#aoS').onclick = async () => { const v = [...el.querySelectorAll('[data-oj]:checked')].map(c => c.dataset.oj); if (!v.length) { toast('Centang minimal satu jenis'); return; } if (S.as) { toast('Pratinjau: tindakan server diblokir'); return; }
    try { const r = await api('akunOsis', { op: 'jenis', jenis: v }); if (!r.ok) throw Error(r.error); const C = S.d.config, i = C.findIndex(c => c.id === 'osisJenis'), row = { id: 'osisJenis', value: JSON.stringify(v) }; i >= 0 ? (C[i] = row) : C.push(row); render(); toast('Jenis catatan pengurus disimpan'); } catch (e) { toast('Gagal: ' + e.message); } };
};
