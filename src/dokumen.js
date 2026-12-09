/* ===== DOCUMENT CENTER: arsip digital PDF/scan di Google Drive sekolah, klasifikasi, pencarian, versi, akses ===== */
const KAT_DOK = ['Kepegawaian', 'Kesiswaan', 'Kurikulum', 'Persuratan', 'Keuangan', 'Sarpras', 'Humas', 'Rapat & notulen', 'SK & peraturan', 'SOP & panduan', 'Lainnya'];
const AKSES_DOK = [['pribadi', 'Pribadi (pengunggah & pegawai ybs.)'], ['semua', 'Semua pengguna LIMATA'], ['peran:Kepala Sekolah', 'Pimpinan'], ['peran:TU', 'Tata Usaha'], ['peran:Kurikulum', 'Kurikulum'], ['peran:Kesiswaan', 'Kesiswaan'], ['peran:Humas', 'Humas'], ['peran:Sarpras', 'Sarpras']];
const ukuranTeks = n => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
const versiTerakhir = L => { const m = {}; L.forEach(d => { const k = d.induk || d.id; if (!m[k] || (+d.versi || 1) > (+m[k].versi || 1)) m[k] = d; }); return Object.values(m); };
function bacaBase64(file) { return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => no(r.error); r.readAsDataURL(file); }); }
async function bukaDok(id, unduh) {
  try { toast('Membuka dokumen…'); const r = await api('bukaDokumen', { id }); if (!r.ok) throw Error(r.error);
    const bin = atob(r.data), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const blob = new Blob([u8], { type: r.mime }); if (unduh || !/pdf|image/.test(r.mime)) { saveFile(r.nama, blob); return; }
    const url = URL.createObjectURL(blob), w = window.open(url, '_blank'); if (!w) saveFile(r.nama, blob); setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch (e) { toast(e.message || String(e)); }
}
/* dialog unggah yang bisa dipakai modul lain: dialogUnggah({ modul, refId, kategori, klasifikasi, judul, akses, induk, sesudah }) */
function dialogUnggah(o = {}) {
  if (S.as) { toast('Mode pratinjau: tidak bisa mengunggah'); return; }
  dialog(`<h2>${o.induk ? 'Unggah versi baru' : 'Unggah dokumen'}</h2><p class="small mut">PDF, JPG/PNG (hasil scan/foto), DOCX, XLSX · maks. 8 MB. Berkas tersimpan di Google Drive akun sekolah dan hanya bisa dibuka lewat LIMATA sesuai hak akses.</p>
   <div class="grid2" style="gap:10px"><label class="f" style="grid-column:1/-1">Berkas<input type="file" id="duF" accept=".pdf,.jpg,.jpeg,.png,.webp,.docx,.xlsx,application/pdf,image/*"></label>
    <label class="f" style="grid-column:1/-1">Judul<input id="duJ" value="${esc(o.judul || '')}" ${o.induk ? 'readonly' : ''}></label>
    <label class="f">Kategori<select id="duK" ${o.induk ? 'disabled' : ''}>${optHtml(KAT_DOK, o.kategori || 'Lainnya')}</select></label><label class="f">Klasifikasi / jenis<input id="duC" value="${esc(o.klasifikasi || '')}" placeholder="mis. SK pangkat, 800, Ijazah"></label>
    <label class="f" style="grid-column:1/-1">Siapa yang boleh membuka<select id="duA">${optHtml(AKSES_DOK, o.akses || 'pribadi')}</select></label>
    <label class="f" style="grid-column:1/-1">Keterangan<input id="duKet"></label></div>
   <div class="btns" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="duX">Batal</button><button class="btn pri" id="duOk">Unggah</button></div>`, close => {
    $('#duX').onclick = close;
    $('#duF').onchange = e => { const f = e.target.files[0]; if (f && !$('#duJ').value) $('#duJ').value = f.name.replace(/\.[^.]+$/, ''); };
    $('#duOk').onclick = async () => { const f = $('#duF').files[0]; if (!f) { toast('Pilih berkas'); return; } if (f.size > 8 * 1048576) { toast('Maksimal 8 MB — kompres PDF/foto dulu'); return; }
      const mime = f.type || (/\.pdf$/i.test(f.name) ? 'application/pdf' : ''); $('#duOk').disabled = true; $('#duOk').textContent = 'Mengunggah…';
      try { const data = await bacaBase64(f), r = await api('unggahDokumen', { data, mime, nama: f.name, judul: $('#duJ').value.trim(), kategori: $('#duK').value, klasifikasi: $('#duC').value.trim(), akses: $('#duA').value, ket: $('#duKet').value.trim(), modul: o.modul || '', refId: o.refId || '', induk: o.induk || '' });
        if (!r.ok) throw Error(r.error); S.d.dokumen = (S.d.dokumen || []).concat([r.dok]); close(); toast('Dokumen tersimpan', true); o.sesudah ? o.sesudah(r.dok) : render();
      } catch (e) { $('#duOk').disabled = false; $('#duOk').textContent = 'Unggah'; toast(e.message || String(e)); } };
  });
}
async function ubahDok(d, perubahan) { try { const r = await api('ubahDokumen', Object.assign({ id: d.id }, perubahan)); if (!r.ok) throw Error(r.error); const L = S.d.dokumen || [], i = L.findIndex(x => x.id === d.id); if (i >= 0) L[i] = r.dok; render(); return r.dok; } catch (e) { toast(e.message || String(e)); } }
VIEWS.dokumen = el => {
  if (perluGS(el, 'dokumen')) return;
  const semua = live('dokumen'), kat = LS.get('dcK', ''), q = LS.get('dcQ', ''), w = normCari(q).split(/\s+/).filter(Boolean), pegN = id => (pegById(id) || {}).nama || '', sisN = id => (live('siswa').find(s => s.id === id) || {}).nama || '';
  let L = versiTerakhir(semua).filter(d => !kat || d.kategori === kat);
  if (w.length) L = L.filter(d => cocokKata(`${d.judul} ${d.klasifikasi} ${d.ket} ${d.nama} ${d.kategori} ${pegN(d.refId)} ${sisN(d.refId)} ${d.tanggal}`, w));
  L.sort((a, b) => String(b.tanggal).localeCompare(a.tanggal));
  const jumlah = Object.fromEntries(KAT_DOK.map(k => [k, versiTerakhir(semua).filter(d => d.kategori === k).length]));
  el.innerHTML = `<div class="sheet"><span class="pill">Document Center</span>
   <p class="small mut" style="margin:6px 0">Arsip digital sekolah (PDF/scan) di Google Drive akun sekolah. Hanya dokumen yang boleh Anda buka yang tampil; berkas dibuka lewat LIMATA, bukan tautan publik. Mengunggah berkas dengan judul yang sama lewat <b>Versi baru</b> menyimpan riwayat versi.</p>
   <div class="row" style="gap:8px;flex-wrap:wrap;margin:6px 0"><input id="dcQ" type="search" placeholder="Cari judul, klasifikasi, nama pegawai/siswa, tanggal…" value="${esc(q)}" style="flex:1;min-width:220px"><button class="btn pri" id="dcU">+ Unggah dokumen</button></div>
   <div class="chips" id="dcK" style="margin:6px 0"><button class="chip ${!kat ? 'on' : ''}" data-t="">Semua (${versiTerakhir(semua).length})</button>${KAT_DOK.filter(k => jumlah[k]).map(k => `<button class="chip ${k === kat ? 'on' : ''}" data-t="${esc(k)}">${esc(k)} (${jumlah[k]})</button>`).join('')}</div>
   <div class="scroll" style="max-height:60vh"><table><thead><tr><th>Tanggal</th><th>Judul</th><th>Kategori · klasifikasi</th><th>Terkait</th><th>Akses</th><th>Versi</th><th></th></tr></thead><tbody>
   ${L.slice(0, 300).map(d => { const vs = semua.filter(x => (x.induk || x.id) === (d.induk || d.id)).length, bisaUbah = d.pemilik === S.id || has('Kepala Sekolah') || isAdmin() || bisaSub('persuratan'); return `<tr><td style="white-space:nowrap">${esc(tgl2(d.tanggal))}</td><td><b>${esc(d.judul)}</b><div class="small mut">${esc(d.nama)} · ${ukuranTeks(+d.ukuran || 0)}</div></td><td class="small">${esc(d.kategori)}${d.klasifikasi ? ' · ' + esc(d.klasifikasi) : ''}</td><td class="small">${esc(pegN(d.refId) || sisN(d.refId) || '')}</td><td class="small">${esc((AKSES_DOK.find(a => a[0] === d.akses) || [0, d.akses])[1])}</td><td>v${esc(d.versi || 1)}${vs > 1 ? ` <button class="btn sm" data-dv="${esc(d.induk || d.id)}">${vs} versi</button>` : ''}</td>
     <td style="white-space:nowrap"><button class="btn sm pri" data-db="${d.id}">Buka</button><button class="btn sm" data-dd="${d.id}">Unduh</button><button class="btn sm" data-dn="${d.id}">Versi baru</button>${bisaUbah ? `<button class="btn sm" data-de="${d.id}">Ubah</button><button class="btn sm" data-dh="${d.id}">Hapus</button>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="7" class="mut">Belum ada dokumen.</td></tr>'}</tbody></table></div>
   <p class="small mut">${L.length} dokumen${L.length > 300 ? ' (300 terbaru ditampilkan; persempit dengan pencarian)' : ''}.</p></div>`;
  let tm; $('#dcQ').oninput = e => { clearTimeout(tm); tm = setTimeout(() => { LS.set('dcQ', e.target.value); render(); const i = $('#dcQ'); i && (i.focus(), i.setSelectionRange(i.value.length, i.value.length)); }, 350); };
  pasangTabs(el, 'dcK', 'dcK'); $('#dcU').onclick = () => dialogUnggah({ kategori: kat || 'Lainnya' });
  const cari = id => semua.find(d => d.id === id);
  el.querySelectorAll('[data-db]').forEach(b => b.onclick = () => bukaDok(b.dataset.db)); el.querySelectorAll('[data-dd]').forEach(b => b.onclick = () => bukaDok(b.dataset.dd, true));
  el.querySelectorAll('[data-dn]').forEach(b => b.onclick = () => { const d = cari(b.dataset.dn); dialogUnggah({ induk: d.induk || d.id, judul: d.judul, kategori: d.kategori, klasifikasi: d.klasifikasi, akses: d.akses, modul: d.modul, refId: d.refId }); });
  el.querySelectorAll('[data-dh]').forEach(b => b.onclick = async () => { const d = cari(b.dataset.dh); if (!await ask('Hapus dokumen?', `"${d.judul}" disembunyikan dari Document Center. Berkas di Drive tidak dihapus permanen dan bisa dipulihkan Admin.`, 'Hapus')) return; ubahDok(d, { hapus: '1' }); });
  el.querySelectorAll('[data-de]').forEach(b => b.onclick = () => { const d = cari(b.dataset.de);
    dialog(`<h2>Ubah keterangan dokumen</h2><div class="grid2" style="gap:10px"><label class="f" style="grid-column:1/-1">Judul<input id="deJ" value="${esc(d.judul)}"></label><label class="f">Kategori<select id="deK">${optHtml(KAT_DOK, d.kategori)}</select></label><label class="f">Klasifikasi<input id="deC" value="${esc(d.klasifikasi || '')}"></label><label class="f" style="grid-column:1/-1">Akses<select id="deA">${optHtml(AKSES_DOK, d.akses)}</select></label><label class="f" style="grid-column:1/-1">Keterangan<input id="deKet" value="${esc(d.ket || '')}"></label></div>
     <div class="btns" style="justify-content:flex-end;margin-top:10px"><button class="btn pri" id="deOk">Simpan</button></div>`, close => { $('#deOk').onclick = () => { close(); ubahDok(d, { judul: $('#deJ').value.trim(), kategori: $('#deK').value, klasifikasi: $('#deC').value.trim(), akses: $('#deA').value, ket: $('#deKet').value.trim() }); }; }); });
  el.querySelectorAll('[data-dv]').forEach(b => b.onclick = () => { const V = semua.filter(x => (x.induk || x.id) === b.dataset.dv).sort((a, c) => (+c.versi || 1) - (+a.versi || 1));
    dialog(`<h2>Riwayat versi</h2><table>${V.map(v => `<tr><td>v${esc(v.versi || 1)}</td><td>${esc(tgl2(v.tanggal))}</td><td class="small">${esc(v.nama)} · ${ukuranTeks(+v.ukuran || 0)}</td><td><button class="btn sm" data-vb="${v.id}">Buka</button></td></tr>`).join('')}</table>`, () => { $$('[data-vb]').forEach(x => x.onclick = () => bukaDok(x.dataset.vb)); }); });
};
