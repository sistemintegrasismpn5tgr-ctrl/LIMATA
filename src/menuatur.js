/* ===== DYNAMIC MENU BUILDER & MATRIKS HAK AKSES ===== */
/* catatan baca khusus di server (penyaringan per peran) — ditampilkan di matriks agar mudah diaudit */
const BACA_KHUSUS = { gaji: 'KS, Bendahara, TU-kepegawaian; pegawai hanya slip final miliknya', bk: 'Konselor pemilik catatan; KS/Admin hanya ringkasan', kas: 'Humas, Petugas/Pemeriksa Kas, KS', pegRiwayat: 'TU-kepegawaian & KS; lainnya hanya miliknya', hadirPeg: 'TU-kepegawaian & KS; lainnya hanya miliknya', siswaAdm: 'TU-kesiswaan, KS, Kesiswaan', dapodikCek: 'TU-dapodik, KS, Admin', rpel: 'Sesuai rombel/wali/peran berwenang', siswa: 'Biodata sensitif disaring per peran', nilai: 'Guru pengampu, wali, kurikulum, KS', disposisi: 'Penerima, TU, KS, Admin', supervisi: 'Kurikulum/KS/Admin; guru hanya miliknya', dokumen: 'Sesuai akses dokumen (pribadi/peran/semua)', suratTU: 'TU, KS, Admin', suratHumas: 'Humas, TU, KS', skenario: 'Kurikulum, KS, Admin', pengajuan: 'Admin & KS; lainnya miliknya', suratMeta: 'TU, KS, Admin, Humas' };
VIEWS['menu-atur'] = el => {
  const tab = LS.get('maTab', 'menu'), w = can('config');
  el.innerHTML = `<div class="sheet"><span class="pill">Menu & hak akses</span>${tabsHTML('maT', [['menu', 'Penyusun menu'], ['matriks', 'Matriks hak akses'], ['peran', 'Ringkasan per peran']], tab)}<div id="maB"></div></div>`;
  pasangTabs(el, 'maT', 'maTab'); ({ menu: maMenu, matriks: maMatriks, peran: maPeran })[tab]($('#maB'), w);
};
function maMenu(el, w) {
  const A = menuAtur(), L = menuTampil(), U = A.uji || {}, um = U.menu || UJI_MENU;
  el.innerHTML = `<div class="note ${U.aktif ? 'warn' : ''}" style="margin-bottom:10px"><label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" id="maU" ${U.aktif ? 'checked' : ''} ${w ? '' : 'disabled'} style="width:18px;height:18px;min-height:0"> Mode uji coba bertahap</label>
    <p class="small" style="margin:4px 0 6px">Saat aktif, guru dan peran lain hanya melihat menu yang dicentang. Admin Sistem, Kepala Sekolah, dan Kurikulum tetap melihat semua menu. Data tidak berubah; matikan kapan saja untuk membuka semua menu.</p>
    <div class="pick" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:2px;max-height:180px">${L.filter(m => !m.sep).map(m => `<label class="small"><input type="checkbox" data-mu2="${esc(m.k)}" ${um.includes(m.k) ? 'checked' : ''} ${w ? '' : 'disabled'}> ${esc(judulMenu(m))}</label>`).join('')}</div>
    ${w ? '<div class="btns" style="margin-top:6px"><button class="btn sm pri" id="maUS">Simpan mode uji coba</button></div>' : ''}</div>`+`<p class="small mut">Ubah nama, urutan, sembunyikan, atau atur peran yang melihat setiap menu. <b>Ini hanya tampilan menu</b> — hak baca/tulis data tetap diperiksa server, sehingga menu yang dibuka untuk peran lain tidak otomatis membuka data rahasia. Menu bertanda 🔒 (rahasia) tidak bisa dibuka untuk peran lain. ${w ? '' : 'Hanya Admin/Kepala Sekolah yang bisa menyimpan.'}</p>
   <div class="scroll" style="max-height:62vh"><table><thead><tr><th>Urutan</th><th>Menu</th><th>Nama tampil</th><th>Peran yang melihat</th><th>Sembunyi</th></tr></thead><tbody>
   ${L.map(m => m.sep ? `<tr><td colspan="5" style="background:#f6f3ea"><b>${esc(m.sep)}</b></td></tr>` : `<tr data-mk="${esc(m.k)}"><td style="white-space:nowrap"><button class="btn sm" data-mu="${esc(m.k)}" data-d="-1" ${w ? '' : 'disabled'}>↑</button><button class="btn sm" data-mu="${esc(m.k)}" data-d="1" ${w ? '' : 'disabled'}>↓</button></td>
     <td class="small">${m.kunci ? '🔒 ' : ''}${esc(m.t)}</td><td><input data-ml="${esc(m.k)}" value="${esc((A.label || {})[m.k] || '')}" placeholder="${esc(m.t)}" ${w ? '' : 'disabled'}></td>
     <td class="small"><button class="btn sm" data-mp="${esc(m.k)}" ${w && !m.kunci ? '' : 'disabled'}>${esc(rMenu(m).length >= PERAN.length ? 'Semua peran' : rMenu(m).join(', '))}</button>${(A.peran || {})[m.k] ? ' <span class="tag wait">diubah</span>' : ''}</td>
     <td class="c"><input type="checkbox" data-ms="${esc(m.k)}" ${(A.sembunyi || []).includes(m.k) ? 'checked' : ''} ${w ? '' : 'disabled'}></td></tr>`).join('')}</tbody></table></div>
   ${w ? '<div class="btns" style="margin-top:8px"><button class="btn pri" id="maS">Simpan nama & sembunyi</button><button class="btn" id="maR">Kembalikan susunan bawaan</button></div>' : ''}`;
  const simpan = (A2, lbl) => { simpanBaris('config', [{ id: 'menuAtur', value: JSON.stringify(A2) }], lbl || 'atur menu'); startApp(); render(); };
  $('#maUS') && ($('#maUS').onclick = () => { const A2 = menuAtur(); A2.uji = { aktif: $('#maU').checked, menu: [...el.querySelectorAll('[data-mu2]:checked')].map(c => c.dataset.mu2) }; simpan(A2, A2.uji.aktif ? 'aktifkan mode uji coba' : 'matikan mode uji coba'); toast(A2.uji.aktif ? 'Mode uji coba aktif: ' + A2.uji.menu.length + ' menu untuk guru' : 'Semua menu dibuka kembali', true); });
  el.querySelectorAll('[data-mu]').forEach(b => b.onclick = () => { const k = b.dataset.mu, blok = []; let cur = []; menuTampil().forEach(m => { if (m.sep) { blok.push(cur); cur = []; } else cur.push(m.k); }); blok.push(cur);
    const g = blok.find(x => x.includes(k)), i = g.indexOf(k), j = i + +b.dataset.d; if (j < 0 || j >= g.length) return; [g[i], g[j]] = [g[j], g[i]]; const A2 = menuAtur(); A2.urut = A2.urut || {}; g.forEach((x, n) => A2.urut[x] = n); simpan(A2, 'urutkan menu'); });
  el.querySelectorAll('[data-mp]').forEach(b => b.onclick = () => { const m = MENU.find(x => x.k === b.dataset.mp), cur = rMenu(m);
    dialog(`<h2>Peran yang melihat: ${esc(m.t)}</h2><p class="small mut">Bawaan: ${esc(m.r.length >= PERAN.length ? 'semua peran' : m.r.join(', '))}. Admin Sistem selalu melihat menu tidak rahasia.</p><div class="pick" style="max-height:45vh">${PERAN.map(r => `<label><input type="checkbox" data-pr="${esc(r)}" ${cur.includes(r) ? 'checked' : ''}> <span>${esc(r)}</span></label>`).join('')}</div>
     <div class="btns" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="mpB">Kembali ke bawaan</button><button class="btn pri" id="mpOk">Simpan</button></div>`, close => {
      $('#mpB').onclick = () => { const A2 = menuAtur(); if (A2.peran) delete A2.peran[m.k]; close(); simpan(A2, 'peran menu bawaan'); };
      $('#mpOk').onclick = () => { const r = $$('[data-pr]:checked').map(c => c.dataset.pr); if (!r.length) { toast('Pilih minimal satu peran'); return; } const A2 = menuAtur(); A2.peran = A2.peran || {}; A2.peran[m.k] = r; close(); simpan(A2, 'peran menu'); }; }); });
  $('#maS') && ($('#maS').onclick = () => { const A2 = menuAtur(); A2.label = {}; $$('[data-ml]').forEach(i => { if (i.value.trim()) A2.label[i.dataset.ml] = i.value.trim().slice(0, 60); }); A2.sembunyi = $$('[data-ms]:checked').map(c => c.dataset.ms); simpan(A2); toast('Tersimpan', true); });
  $('#maR') && ($('#maR').onclick = async () => { if (await ask('Kembalikan menu bawaan?', 'Nama, urutan, peran, dan menu tersembunyi kembali ke bawaan.', 'Kembalikan')) simpan({}, 'menu bawaan'); });
}
function maMatriks(el) {
  const T = Object.keys(TULIS).sort(), P = PERAN.filter(r => r !== 'Admin Sistem');
  el.innerHTML = `<p class="small mut">✎ = boleh menulis (diperiksa server). Kolom "Baca khusus" = penyaringan baca di server; tabel lain dapat dibaca semua pengguna yang masuk. Admin Sistem dapat menulis sebagian besar tabel non-rahasia, tetapi tidak otomatis membaca BK, kas, gaji, dan dokumen pribadi.</p>
   <button class="btn sm" id="maX" style="margin-bottom:6px">Unduh matriks (Excel)</button>
   <div class="scroll" style="max-height:62vh"><table class="small"><thead><tr><th>Tabel</th>${P.map(r => `<th style="writing-mode:vertical-rl;transform:rotate(180deg);max-height:130px">${esc(r)}</th>`).join('')}<th>Baca khusus</th></tr></thead><tbody>
   ${T.map(t => `<tr><td><b>${esc(t)}</b></td>${P.map(r => `<td class="c">${TULIS[t].includes(r) ? '✎' : ''}</td>`).join('')}<td>${esc(BACA_KHUSUS[t] || '')}</td></tr>`).join('')}</tbody></table></div>`;
  $('#maX').onclick = () => { const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Tabel', ...P, 'Baca khusus'], ...T.map(t => [t, ...P.map(r => TULIS[t].includes(r) ? 'tulis' : ''), BACA_KHUSUS[t] || ''])]), 'Tulis data');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Menu', 'Kunci', ...PERAN], ...MENU.filter(m => m.k).map(m => [m.t, m.kunci ? 'ya' : '', ...PERAN.map(r => (m.kunci ? rMenu(m).includes(r) : r === 'Admin Sistem' || rMenu(m).includes(r)) ? 'lihat' : '')])]), 'Lihat menu');
    XLSX.writeFile(wb, `Matriks_hak_akses_${todayISO()}.xlsx`); };
}
function maPeran(el) {
  const r = LS.get('maR', 'Guru');
  const menu = MENU.filter(m => m.k && (m.kunci ? rMenu(m).includes(r) : r === 'Admin Sistem' || rMenu(m).includes(r))), tulis = Object.keys(TULIS).filter(t => TULIS[t].includes(r)).sort();
  el.innerHTML = `<label class="f" style="max-width:300px">Peran<select id="maRp">${optHtml(PERAN, r)}</select></label>
   <div class="grid2" style="gap:14px;margin-top:10px"><div><h3 style="margin:0 0 4px">Menu yang terlihat (${menu.length})</h3><ul class="small" style="margin:0 0 0 18px">${menu.map(m => `<li>${m.kunci ? '🔒 ' : ''}${esc(judulMenu(m))}</li>`).join('')}</ul></div>
    <div><h3 style="margin:0 0 4px">Data yang boleh ditulis (${tulis.length})</h3><ul class="small" style="margin:0 0 0 18px">${tulis.map(t => `<li>${esc(t)}${BACA_KHUSUS[t] ? ` <span class="mut">— baca: ${esc(BACA_KHUSUS[t])}</span>` : ''}</li>`).join('')}</ul></div></div>
   <p class="small mut" style="margin-top:8px">Untuk memeriksa tampilan sebenarnya, Admin dapat memakai "Lihat sebagai" di panel akun.</p>`;
  $('#maRp').onchange = e => { LS.set('maR', e.target.value); render(); };
}
