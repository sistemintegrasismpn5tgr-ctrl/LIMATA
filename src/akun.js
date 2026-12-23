/* ===== PEGAWAI & AKUN ===== */
const JENIS = ['Guru', 'Tendik'];
VIEWS.pegawai = el => {
  const adm = isAdmin(), tu = has('TU'), w = adm || tu;
  const us = (S.d.users || []).slice().sort((a, b) => (b.aktif !== '0') - (a.aktif !== '0') || urutNama(a, b));
  const fP = LS.get('pP', ''), q = LS.get('pQ', '');
  const rows = us.filter(u => (!fP || peranOf(u).includes(fP) || (fP === '(tanpa akun)' && !peranOf(u).length)) && (!q || normH(u.nama + ' ' + u.nip).includes(normH(q))));
  const tunggu = live('pengajuan').filter(q => q.status === 'Menunggu');
  const batches = uniq(us.filter(u => u.batch && u.aktif !== '0').map(u => u.batch)).sort().reverse();
  el.innerHTML = `${adm && tunggu.length ? `<div class="sheet"><span class="pill">Pengajuan peran menunggu Kepala Sekolah (${tunggu.length})</span><table><thead><tr><th>Pegawai</th><th>Peran</th><th>Diajukan</th><th>Alasan</th><th></th></tr></thead><tbody>${tunggu.map(x => `<tr><td>${esc(userName(x.userId))}</td><td><b>${esc(x.peran)}</b></td><td class="small">${esc(x.pengaju)} · ${esc(x.inputPada || '')}</td><td class="small">${esc(x.alasan)}</td><td><button class="btn sm" data-qbatal="${esc(x.id)}">Batalkan</button></td></tr>`).join('')}</tbody></table></div>` : ''}
  <div class="sheet"><span class="pill">Pegawai & akun · ${us.filter(u => u.aktif !== '0').length} aktif</span>
   ${w ? `<div class="btns" style="margin-bottom:10px"><button class="btn pri sm" id="pAdd">+ Tambah pegawai</button>${adm && !S.as ? '<button class="btn sm" id="akunTugas">Buat akun dari penugasan</button><button class="btn sm" id="kartu33">Terbitkan PIN pegawai berperan</button>' : ''}<label class="btn sm" style="cursor:pointer">Impor pegawai dari Excel<input type="file" id="pImp" accept=".xlsx,.xls,.csv" hidden></label><button class="btn sm" id="pTpl">Unduh format Excel</button>${adm && !S.as ? '<button class="btn sm" id="pPinAll">Setel ulang semua PIN ke 123456</button>' : ''}</div><p class="small mut" style="margin:-4px 0 10px">Nama pengguna: nama lengkap tanpa gelar, huruf kecil, tanpa spasi.</p>` : '<div class="note small" style="margin-bottom:12px">Peran Anda dapat melihat data ini. Data pegawai dikelola <b>TU</b>; peran dan PIN oleh <b>Admin Sistem</b>.</div>'}
   <p class="small mut">${adm ? 'Satu pegawai bisa punya beberapa peran. Peran BK, keuangan, dan Kepala Sekolah menunggu persetujuan Kepala Sekolah. PIN akun BK dan Kepala Sekolah tidak dibuat ulang oleh Admin. PIN 6 angka dibuat otomatis saat pegawai pertama kali diberi peran dan hanya tampil sekali.' : tu ? 'TU mengelola data pegawai. Peran dan PIN diatur oleh Admin Sistem.' : ''}</p>
   <div class="row" style="margin-bottom:10px"><label class="f">Cari<input id="pQ" value="${esc(q)}" placeholder="nama / NIP"></label><label class="f">Peran<select id="pP"><option value="">Semua</option>${PERAN.concat(['(tanpa akun)']).map(r => `<option ${r === fP ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select></label></div>
   <div class="scroll" style="max-height:65vh"><table><thead><tr><th>Nama</th><th>NIP</th><th>Jabatan</th><th>Jenis</th><th>Peran di LIMATA</th><th>Status</th></tr></thead><tbody>
   ${rows.map(u => `<tr class="click" data-u="${esc(u.id)}" ${u.aktif === '0' ? 'style="opacity:.55"' : ''}><td><b>${esc(u.nama)}</b>${u.id === S.id ? ' <span class="small mut">(Anda)</span>' : ''}</td><td class="small">${esc(u.nip)}</td><td class="small">${esc(u.jabatan)}</td><td>${esc(u.jenis || 'Guru')}</td><td><div class="chips">${peranOf(u).map(r => `<span class="tag">${esc(r)}</span>`).join('') || '<span class="small mut">belum punya akun</span>'}${tunggu.filter(x => x.userId === u.id).map(x => `<span class="tag wait">${esc(x.peran)} · menunggu</span>`).join('')}</div></td><td>${u.aktif === '0' ? '<span class="tag no">nonaktif</span>' : peranOf(u).length ? (u.adaPin ? '<span class="tag ok">bisa masuk</span>' : '<span class="tag wait">belum ada PIN</span>') : '<span class="tag">data saja</span>'}${!S.as && has('Kepala Sekolah') && u.id !== S.id && u.aktif !== '0' && peranOf(u).some(r => r === 'BK' || r === 'Kepala Sekolah') ? ` <button class="btn sm" data-bkpin="${esc(u.id)}">Buat PIN baru</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="6" class="mut">Belum ada pegawai.</td></tr>'}</tbody></table></div>
   ${w && batches.length ? `<details style="margin-top:14px"><summary>Riwayat impor pegawai (${batches.length})</summary>${batches.map(b => `<p class="row">${esc(b.replace(/^imp-/, '').replace('T', ' ').slice(0, 16))} · ${us.filter(u => u.batch === b && u.aktif !== '0').length} pegawai <button class="btn sm dan" data-pb="${esc(b)}">Batalkan impor ini</button></p>`).join('')}</details>` : ''}</div>`;
  $('#pQ').onchange = e => { LS.set('pQ', e.target.value); render(); };
  $('#pP').onchange = e => { LS.set('pP', e.target.value); render(); };
  el.querySelectorAll('tr[data-u]').forEach(tr => tr.onclick = () => w ? editPegawai(us.find(u => u.id === tr.dataset.u)) : null);
  el.querySelectorAll('[data-qbatal]').forEach(b => b.onclick = async () => { try { const r = await api('batalPengajuan', { id: b.dataset.qbatal }); if (!r.ok) throw new Error(r.error); await reloadData(); toast('Pengajuan dibatalkan'); } catch (e) { toast('Gagal: ' + e.message); } });
  el.querySelectorAll('[data-bkpin]').forEach(b => b.onclick = async () => { const u = us.find(x => x.id === b.dataset.bkpin); if (!await ask('Buat PIN baru untuk ' + u.nama + '?', 'PIN lama tidak berlaku lagi. Serahkan PIN sementara langsung kepada yang bersangkutan.', 'Buat PIN')) return; try { const r = await api('resetPin', { id: u.id }); if (!r.ok) throw new Error(r.error); await reloadData(); tampilPin([{ id: u.id, nama: u.nama, pin: r.pin }]); } catch (e) { toast('Gagal: ' + e.message); } });
  if (!w) return;
  if(adm && !S.as)$('#kartu33').onclick=async()=>{
    try {
      const r=await api('terbitKartu');
      if(!r.ok)throw Error(r.error);
      const calon=r.calon;
      dialog(`<h2>PIN pegawai berperan</h2><p>${calon.length} pegawai aktif memiliki peran dan belum punya PIN. Identitas ganda dilewati. Pilih hanya pemilik yang sudah diverifikasi.</p>
      <div class="scroll" style="max-height:45vh">${calon.map((x,i)=>`<label class="chk"><input type="checkbox" value="${i}" data-terbit> ${esc(x.nama)} · ${esc(x.peran)}</label>`).join('')}</div>
      <button class="btn pri" id="buat33" disabled>Terbitkan kartu pilihan</button>`,close=>{
        const btn=$('#buat33'), pilih=()=>$$('[data-terbit]:checked').map(el=>calon[+el.value]);
        $$('[data-terbit]').forEach(el=>el.onchange=()=>{btn.disabled=!pilih().length;});
        btn.onclick=async()=>{
          btn.disabled=true;
          try{
            const hasil=await api('terbitKartu',{pilih:pilih()});
            if(!hasil.ok)throw Error(hasil.error);
            close();tampilPin(hasil.pin);
          }catch(e){btn.disabled=false;toast(e.message);}
        };
      });
    }catch(e){toast(e.message);}
  };
  if(adm && !S.as)$('#akunTugas').onclick=pratinjauAkun;
  $('#pAdd').onclick = () => editPegawai(null);
  $('#pPinAll') && ($('#pPinAll').onclick = async () => {
    if (!await ask('Setel ulang PIN semua pegawai ke 123456?', 'Semua akun pegawai (termasuk Kepala Sekolah dan BK) memakai PIN 123456 dan wajib membuat PIN sendiri saat pertama masuk. Semua perangkat yang diingat ikut keluar. Tidak bisa dibatalkan.', 'Setel ulang')) return;
    try { const r = await api('resetSemuaPin', { konfirmasi: 'SETEL ULANG' }); if (!r.ok) throw new Error(r.error); await reloadData(); toast(r.n + ' akun memakai PIN 123456 dan wajib menggantinya saat masuk'); } catch (e) { toast('Gagal: ' + e.message); }
  });
  $('#pTpl').onclick = () => { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Nama', 'NIP', 'Jabatan', 'Jenis (Guru/Tendik)'], ['CONTOH PEGAWAI, S.Pd.', '000000000000000000', 'Guru IPA', 'Guru']]), 'Pegawai'); saveFile('Format Impor Pegawai LIMATA.xlsx', xlsxBlob(wb)); };
  $('#pImp').onchange = async e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) imporPegawai(f); };
  el.querySelectorAll('[data-pb]').forEach(b => b.onclick = async () => { if (!await ask('Batalkan impor pegawai ini?', 'Pegawai dari impor itu dinonaktifkan (tidak dihapus), dan bisa diaktifkan lagi satu per satu oleh Admin Sistem.', 'Batalkan impor')) return; try { const r = await api('batalBatchPegawai', { batch: b.dataset.pb }); if (!r.ok) throw new Error(r.error); await reloadData(); toast(r.n + ' pegawai dinonaktifkan'); } catch (er) { toast('Gagal: ' + er.message); } });
};
async function kirimPegawai(list, batch) {
  try { const r = await api('simpanPegawai', { pegawai: list, batch: batch || '' }); if (!r.ok) throw new Error(r.error); if(!r.pin.length)await reloadData();
    if (r.diajukan.length) toast('Diajukan ke Kepala Sekolah: ' + r.diajukan.join('; '));
    if (r.pin.length) tampilPin(r.pin); else if (!r.diajukan.length) toast('Tersimpan');
    return true; } catch (e) { toast('Gagal: ' + e.message); return false; }
}
function editPegawai(u) {
  const adm = isAdmin(), baru = !u; u = u || { nama: '', nip: '', jabatan: '', jenis: 'Guru', peran: '', aktif: '1' };
  const jaga = peranOf(u).some(r => r === 'BK' || r === 'Kepala Sekolah');
  const mine = peranOf(u), tunggu = live('pengajuan').filter(x => x.status === 'Menunggu' && x.userId === u.id).map(x => x.peran);
  dialog(`<h2>${baru ? 'Pegawai baru' : esc(u.nama)}</h2>
   <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px"><label class="f">Nama + gelar<input id="eN" value="${esc(u.nama)}"></label><label class="f">NIP<input id="eNip" value="${esc(u.nip)}" inputmode="numeric"></label><label class="f">Jabatan<input id="eJ" value="${esc(u.jabatan)}" placeholder="mis. Guru IPA"></label><label class="f">Jenis<select id="eJn">${JENIS.map(j => `<option ${(u.jenis || 'Guru') === j ? 'selected' : ''}>${j}</option>`).join('')}</select></label></div>
   ${adm ? `<h3 style="margin:14px 0 6px">Peran di LIMATA</h3><div class="chips">${PERAN.map(r => `<label class="chk"><input type="checkbox" value="${esc(r)}" ${mine.includes(r) ? 'checked' : ''}> ${esc(r)}${SENSITIF.includes(r) ? ' <span class="lock">rahasia/keuangan</span>' : ''}${tunggu.includes(r) ? ' <span class="tag wait">menunggu</span>' : ''}</label>`).join('')}</div>
   <label class="f" style="margin-top:8px">Catatan (opsional, masuk log)<input id="eAl" placeholder="mis. SK pembagian tugas no. ..."></label>` : ''}
   <div class="btns" style="justify-content:space-between;margin-top:14px"><div class="btns">${adm && !baru ? `${jaga ? '' : `<button class="btn sm" id="ePin">${u.adaPin ? 'Buat PIN baru' : 'Buat PIN'}</button>`}<button class="btn sm ${u.aktif === '0' ? '' : 'dan'}" id="eAkt">${u.aktif === '0' ? 'Aktifkan lagi' : 'Nonaktifkan'}</button>` : ''}</div><div class="btns"><button class="btn" id="eNo">Batal</button><button class="btn pri" id="eOk">Simpan</button></div></div>`, close => {
    $('#eNo').onclick = close;
    $('#eOk').onclick = async () => { const nama = $('#eN').value.trim(); if (!nama) { toast('Nama wajib diisi'); return; } const g = { id: u.id, nama, nip: $('#eNip').value.trim(), jabatan: $('#eJ').value.trim(), jenis: $('#eJn').value }; if (adm) { g.peran = $$('#dlgBody .chk input:checked').map(i => i.value).join(', '); g.alasan = $('#eAl').value.trim(); } close(); await kirimPegawai([g]); };
    $('#ePin') && ($('#ePin').onclick = async () => { if (!peranOf(u).length) { toast('Beri peran dulu, simpan, lalu buat PIN'); return; } close(); if (u.adaPin && !await ask('Buat PIN baru untuk ' + u.nama + '?', 'PIN lama tidak berlaku lagi.', 'Buat PIN')) return; try { const r = await api('resetPin', { id: u.id }); if (!r.ok) throw new Error(r.error); tampilPin([{ id:u.id,nama:u.nama,pin:r.pin,kode:r.kode }]); } catch (e) { toast('Gagal: ' + e.message); } });
    $('#eAkt') && ($('#eAkt').onclick = async () => { close(); if (u.aktif !== '0' && !await ask('Nonaktifkan ' + u.nama + '?', 'Pegawai tidak bisa masuk LIMATA, tetapi datanya tetap tersimpan dan bisa diaktifkan lagi.', 'Nonaktifkan')) return; await kirimPegawai([{ id: u.id, nama: u.nama, aktif: u.aktif === '0' ? '1' : '0' }]); });
  });
}
async function imporPegawai(files) {
  let raw = []; try { for (const f of files) raw = raw.concat(await readSheet(f)); } catch (e) { toast('File tidak bisa dibaca: ' + e.message); return; }
  if (!raw.length) { toast('Kolom "Nama" tidak ditemukan. Gunakan format Excel dari tombol Unduh format.'); return; }
  const ada = S.d.users || [], seen = new Set();
  const rows = raw.map(o => { const g = { nama: pickCol(o, /^nama/), nip: pickCol(o, /^nip/), jabatan: pickCol(o, /^jabatan/), jenis: /tendik|tata usaha|staf|staff/i.test(pickCol(o, /^jenis/)) ? 'Tendik' : 'Guru' }; let err = ''; if (!g.nama) err = 'Nama kosong'; else if (seen.has(normH(g.nama))) err = 'Ganda di file'; else if (ada.some(u => normH(u.nama) === normH(g.nama))) err = 'Sudah terdaftar (NIP/jabatan diperbarui)'; seen.add(normH(g.nama)); return { g, err, baris: o.__baris }; });
  const baru = rows.filter(r => !r.err), upd = rows.filter(r => /diperbarui/.test(r.err));
  dialog(`<h2>Preview impor pegawai</h2><p><b>${baru.length}</b> pegawai baru · <b>${upd.length}</b> diperbarui · <b>${rows.length - baru.length - upd.length}</b> dilewati. Peran dan PIN diatur setelahnya oleh Admin Sistem.</p>
   <div class="scroll" style="max-height:52vh"><table><thead><tr><th>Baris</th><th>Nama</th><th>NIP</th><th>Jabatan</th><th>Jenis</th><th>Keterangan</th></tr></thead><tbody>${rows.map(r => `<tr class="${r.err && !/diperbarui/.test(r.err) ? 'rowerr' : ''}"><td>${r.baris}</td><td>${esc(r.g.nama)}</td><td class="small">${esc(r.g.nip)}</td><td class="small">${esc(r.g.jabatan)}</td><td>${esc(r.g.jenis)}</td><td class="small">${esc(r.err || 'Baru')}</td></tr>`).join('')}</tbody></table></div>
   <div class="btns" style="justify-content:flex-end;margin-top:12px"><button class="btn" id="ipNo">Batal</button>${baru.length + upd.length ? `<button class="btn pri" id="ipOk">Simpan</button>` : ''}</div>`, close => {
    $('#ipNo').onclick = close;
    $('#ipOk') && ($('#ipOk').onclick = async () => { close(); if (await kirimPegawai(baru.concat(upd).map(r => r.g), 'imp-' + new Date().toISOString().slice(0, 19))) toast(`${baru.length} pegawai baru, ${upd.length} diperbarui`); });
  });
}
async function pratinjauAkun(){
  try{
    const r=await api('akunTugas');
    if(!r.ok)throw Error(r.error);
    const {tp,sem,calon}=r;
    dialog(`<h2>Akun dari penugasan</h2>
      <p>${esc(tp)} · ${esc(sem)} · ${calon.length} calon akun</p>
      <p class="small">Periksa penugasan sebelum membuat PIN. Pegawai nonaktif, pemilik PIN, pemilik peran, dan pengajuan yang masih menunggu dilewati.</p>
      <label><input type="checkbox" id="semua31"> Pilih semua</label>
      <div class="scroll" style="max-height:43vh">${calon.map((u,i)=>`<label style="display:flex;gap:12px;padding:10px;border-bottom:1px solid #dde4ed"><input type="checkbox" data-pilih31="${i}"><span><b>${esc(u.nama)}</b><br>${esc(u.peran)} ${esc(u.kelas)}</span></label>`).join('')||'Tidak ada akun baru untuk periode ini.'}</div>
      <p role="alert" id="hasil31"></p><div class="btns"><button class="btn" id="batalAkun">Batal</button><button class="btn pri" id="buat31" disabled>Buat akun</button></div>`,close=>{
      const boxes=[...document.querySelectorAll('[data-pilih31]')],all=$('#semua31'),btn=$('#buat31');
      const pilihan=()=>boxes.filter(x=>x.checked).map(x=>calon[x.dataset.pilih31]);
      function update(){
        const n=pilihan().length;
        btn.disabled=!n; btn.textContent=`Buat ${n} akun dan PIN`;
        all.checked=n>0&&n===boxes.length;all.indeterminate=n>0&&!all.checked;
      }
      boxes.forEach(x=>x.onchange=update);
      all.onchange=()=>{boxes.forEach(x=>x.checked=all.checked);update();};
      $('#batalAkun').onclick=close;
      btn.onclick=async()=>{
        const pilih=pilihan();
        if(!pilih.length||!confirm(`Aktifkan ${pilih.length} akun sesuai peran yang dipilih? PIN hanya tampil sekali.`))return;
        btn.disabled=true;
        try{
          const hasil=await api('akunTugas',{tp,sem,pilih});
          if(!hasil.ok)throw Error(hasil.error);
          tampilPin(hasil.pin);
        }catch(e){toast(e.message);close();}
      };
    });
  }catch(e){toast(e.message);}
}
function cetakAkses(list,link){
  const w=window.open('','_blank');
  if(!w)return toast('Izinkan jendela cetak untuk LIMATA.');
  w.opener=null;
  w.document.write(`<!doctype html><html lang="id"><meta charset="utf-8"><title>Kartu akses LIMATA</title><style>
    @page{size:215mm 330mm;margin:12mm}
    body{margin:0;color:#203760;font:10pt Arial,sans-serif}
    section{display:flex;gap:4mm;break-inside:avoid;margin-bottom:4mm}
    article{width:92mm;min-height:52mm;box-sizing:border-box;padding:4mm;border:1px dashed #63779c;overflow-wrap:anywhere}
    header{font-size:9pt;border-bottom:1px solid #cad5eb;padding-bottom:2mm}
    h3{margin:2mm 0} strong{letter-spacing:2px} small{display:block;margin-top:2mm}
  </style><body>${list.map((p,i)=>`${i%2?'':'<section>'}<article><header><b>LIMATA</b> · SMP NEGERI 5 TANGERANG</header>
    <h3>${esc(p.nama)}</h3>ID pegawai &nbsp; <b>${esc(p.id||'–')}</b><br>PIN awal &nbsp; <strong>${esc(p.pin)}</strong>
    <small>${esc(link)}</small><small>Rahasia · Ganti PIN saat pertama masuk.<br>Serahkan langsung kepada pemilik akun.</small></article>${i%2||i===list.length-1?'</section>':''}`).join('')}</body></html>`);
  w.document.close();w.onafterprint=()=>w.close();w.print();
}
function tampilPin(list, pesan){
  const link=location.origin+location.pathname;
  dialog(`<h2>Kartu akses LIMATA</h2><p>PIN awal hanya tampil sekali. Cocokkan identitas pemilik dan serahkan kartu secara pribadi. Jangan bagikan daftar PIN ke grup. Pemilik akun wajib mengganti PIN sebelum masuk.</p>${pesan ? `<p class="note warn">${esc(pesan)}</p>` : ''}
    <div class="scroll" style="max-height:48vh"><table><thead><tr><th>Nama</th><th>ID pegawai</th><th>PIN awal</th></tr></thead><tbody>${list.map(p=>`<tr><td>${esc(p.nama)}</td><td>${esc(p.id||'–')}</td><td><b>${esc(p.pin)}</b></td></tr>`).join('')}</tbody></table></div>
    <div class="btns"><button class="btn pri" id="cetak31">Cetak kartu F4</button><button class="btn" id="pinX">Unduh Excel</button><button class="btn" id="pinC">Salin teks pribadi</button><button class="btn" id="pinOk">Selesai</button></div>`,close=>{
    $('#pinX').onclick = () => { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(list.map(p => ({ Nama: p.nama, 'ID pegawai':p.id, PIN: p.pin, Link: link }))), 'PIN'); saveFile('PIN LIMATA.xlsx', xlsxBlob(wb)); };
    $('#pinC').onclick = async () => { const t = list.map(p => `Yth. ${p.nama}\nLIMATA SMPN 5 Tangerang: ${link}\nID pegawai: ${p.id}\nPIN awal: ${p.pin} (wajib diganti saat masuk)`).join('\n\n'); try { await navigator.clipboard.writeText(t); toast('Teks disalin'); } catch (e) { toast('Tidak bisa menyalin otomatis'); } };
    $('#cetak31').onclick=()=>cetakAkses(list,link);
    $('#pinOk').onclick=()=>{close();$('#dlgBody').replaceChildren();reloadData().catch(e=>toast(e.message));};
  });
}

/* ===== PERSETUJUAN PERAN (Kepala Sekolah) ===== */
VIEWS.setuju = el => {
  const all = live('pengajuan').slice().sort((a, b) => (b.status === 'Menunggu') - (a.status === 'Menunggu') || String(b.inputPada).localeCompare(a.inputPada));
  el.innerHTML = `<div class="sheet"><span class="pill">Persetujuan peran</span><p class="small mut">Peran BK dan keuangan (Bendahara, Petugas Kas, Pemeriksa Kas), serta peran yang diberikan Admin Sistem untuk akunnya sendiri, baru aktif setelah Bapak/Ibu setujui. Pengajuan untuk akun Bapak/Ibu sendiri tidak bisa disetujui sendiri.</p>
   <div class="scroll"><table><thead><tr><th>Pegawai</th><th>Peran</th><th>Diajukan oleh</th><th>Alasan</th><th>Status</th><th></th></tr></thead><tbody>${all.map(q => `<tr><td><b>${esc(userName(q.userId))}</b></td><td>${esc(q.peran)}</td><td class="small">${esc(q.pengaju)}<br>${esc(q.inputPada || '')}</td><td class="small">${esc(q.alasan) || '–'}</td><td><span class="tag ${q.status === 'Disetujui' ? 'ok' : q.status === 'Menunggu' ? 'wait' : 'no'}">${esc(q.status)}</span>${q.pemutus ? `<br><span class="small mut">${esc(q.pemutus)}</span>` : ''}</td><td>${q.status === 'Menunggu' && !S.as && has('Kepala Sekolah') && q.userId !== S.id && String(q.pengaju||'').trim().toLowerCase() !== String(S.nama||'').trim().toLowerCase() ? `<div class="btns"><button class="btn pri sm" data-ok="${esc(q.id)}">Setujui</button><button class="btn sm dan" data-no="${esc(q.id)}">Tolak</button></div>` : ''}</td></tr>`).join('') || '<tr><td colspan="6" class="mut">Belum ada pengajuan.</td></tr>'}</tbody></table></div></div>`;
  const putus = async (id, setuju) => { try { const r = await api('putusPengajuan', { id, setuju }); if (!r.ok) throw new Error(r.error); await reloadData(); toast('Pengajuan ' + r.status.toLowerCase()); if (r.pin && r.pin.length) tampilPin(r.pin, 'Serahkan PIN sementara ini langsung kepada yang bersangkutan, jangan lewat Admin. PIN lamanya tidak berlaku lagi dan ia akan diminta membuat PIN sendiri saat masuk.'); } catch (e) { toast('Gagal: ' + e.message); } };
  el.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => putus(b.dataset.ok, true));
  el.querySelectorAll('[data-no]').forEach(b => b.onclick = async () => { if (await ask('Tolak pengajuan ini?', 'Admin Sistem bisa mengajukan ulang bila perlu.', 'Tolak')) putus(b.dataset.no, false); });
};

/* ===== LOG AKTIVITAS ===== */
VIEWS.log = el => {
  const st = VIEWS.log.st = VIEWS.log.st || { mulai: 0, cari: '', jml: 100 };
  el.innerHTML = `<div class="sheet"><span class="pill">Log aktivitas (audit)</span><p class="small mut">Catatan siapa melakukan apa, terbaru di atas. Pencarian & halaman diproses di server agar ringan. Isi catatan BK tidak pernah ditampilkan di sini.</p>
   <div class="row" style="gap:8px;flex-wrap:wrap;margin:6px 0"><input id="lgQ" type="search" placeholder="Cari nama, aksi, tabel, tanggal…" value="${esc(st.cari)}" style="flex:1;min-width:200px"><button class="btn sm" id="lgP">‹ Lebih baru</button><span id="lgI" class="small mut"></span><button class="btn sm" id="lgN">Lebih lama ›</button><button class="btn sm" id="lgX">Unduh CSV halaman ini</button></div><div id="lgB" class="mut">Memuat…</div></div>`;
  let tm; $('#lgQ').oninput = e => { clearTimeout(tm); tm = setTimeout(() => { st.cari = e.target.value.trim(); st.mulai = 0; render(); setTimeout(() => { const i = $('#lgQ'); i && (i.focus(), i.setSelectionRange(i.value.length, i.value.length)); }, 0); }, 450); };
  $('#lgP').onclick = () => { st.mulai = Math.max(0, st.mulai - st.jml); render(); }; $('#lgN').onclick = () => { st.mulai += st.jml; render(); };
  api('log', { mulai: st.mulai, jumlah: st.jml, cari: st.cari }).then(r => { if (!r.ok) throw new Error(r.error); r.total != null && ($('#lgI').textContent = `${Math.min(r.total, st.mulai + 1)}–${Math.min(r.total, st.mulai + st.jml)} dari ${r.total}`); $('#lgP').disabled = st.mulai <= 0; $('#lgN').disabled = r.total != null && st.mulai + st.jml >= r.total;
    $('#lgX').onclick = () => saveFile(`Log_${todayISO()}.csv`, new Blob(['\ufeffWaktu;Oleh;Aksi;Keterangan\n' + r.log.map(l => [l.waktu, l.oleh, l.aksi, l.ket].map(v => '"' + String(v || '').replace(/"/g, '""').replace(/^[=+@-]/, "'$&") + '"').join(';')).join('\n')], { type: 'text/csv' })); if (!r.ok) throw new Error(r.error); $('#lgB').innerHTML = `<div class="scroll" style="max-height:70vh"><table><thead><tr><th>Waktu</th><th>Oleh</th><th>Aksi</th><th>Keterangan</th></tr></thead><tbody>${r.log.map(l => `<tr><td class="small">${esc(l.waktu)}</td><td>${esc(l.oleh)}</td><td>${esc(l.aksi)}</td><td class="small">${esc(l.ket)}</td></tr>`).join('') || '<tr><td colspan="4">Belum ada.</td></tr>'}</tbody></table></div>`; }).catch(e => { const b = $('#lgB'); if (b) b.textContent = 'Gagal memuat: ' + e.message; });
};

/* ===== PENGATURAN SEKOLAH ===== */
VIEWS.atur = el => {
  const F = [['tp', 'Tahun pelajaran aktif', '2026/2027'], ['sem', 'Semester aktif', ''], ['sekolah', 'Nama sekolah', ''], ['npsn', 'NPSN', ''], ['nss', 'NSS', ''], ['alamat', 'Alamat sekolah', ''], ['telepon', 'Telepon', ''], ['email', 'Pos-el', ''], ['kota', 'Kota (tempat tanda tangan)', ''], ['kepsek', 'Nama kepala sekolah', ''], ['nipKepsek', 'NIP kepala sekolah', ''], ['kop1', 'Kop baris 1', ''], ['kop2', 'Kop baris 2', '']];
  el.innerHTML = `<div class="sheet"><span class="pill">Pengaturan sekolah</span><img class="kop" src="assets/kop.png" alt="Kop SMP Negeri 5 Tangerang"><p class="small mut">Tersimpan otomatis dan dipakai semua bidang (dokumen cetak, rombel, dan tahun pelajaran). Isian bawaan diambil dari kop sekolah; ubah bila ada yang berganti.</p>
   ${isAdmin() ? '<div class="note" style="margin-bottom:14px">Punya data di Sistem Wakasek? <button class="btn pri sm" id="mgOpen">Pindahkan data dari Sistem Wakasek</button></div>' : ''}
   <div class="grid2">${F.map(([k, l, ph]) => k === 'sem' ? `<label class="f">${l}<select data-c="sem"><option value="">— pilih —</option>${['Ganjil', 'Genap'].map(s => `<option ${cfg('sem') === s ? 'selected' : ''}>${s}</option>`).join('')}</select></label>` : `<label class="f">${l}<input data-c="${k}" value="${esc(cfg(k))}" placeholder="${esc(ph)}"></label>`).join('')}</div></div>`;
  $('#mgOpen') && ($('#mgOpen').onclick = bukaMigrasi);
  el.querySelectorAll('[data-c]').forEach(i => i.onchange = () => { const k = i.dataset.c; let v = i.value.trim(); if (k === 'tp') v = v.replace(/\s/g, '').replace('-', '/'); upsertLocal('config', [{ id: k, value: v }], { undoLabel: 'ubah pengaturan' }); if (k === 'tp' || k === 'sem') startApp(); toast('Tersimpan', true); });
};

/* ===== AKUN SAYA ===== */
VIEWS.akun = el => {
  const q = live('pengajuan').filter(x => x.userId === S.id && x.status === 'Menunggu');
  el.innerHTML = `<div class="sheet" style="max-width:560px"><span class="pill">Akun saya</span><p><b>${esc(S.nama)}</b></p><div class="chips" style="margin-bottom:10px">${S.peran.map(r => `<span class="tag">${esc(r)}</span>`).join('')}${q.map(x => `<span class="tag wait">${esc(x.peran)} · menunggu persetujuan</span>`).join('')}</div>
   <p class="small mut">Menu di samping muncul sesuai peran Anda. Bila tugas Anda memerlukan peran lain, hubungi Admin Sistem.</p>
   <h3 style="margin:16px 0 8px">Ganti PIN</h3><form id="pinF" class="row" style="flex-direction:column;align-items:stretch;max-width:320px"><label class="f">PIN baru (6–8 angka)<span class="pw"><input id="pin1" type="password" inputmode="numeric" autocomplete="new-password"><button type="button" class="eye">Lihat</button></span></label><label class="f">Ulangi PIN baru<input id="pin2" type="password" inputmode="numeric" autocomplete="new-password"></label><button class="btn pri">Simpan PIN</button></form></div>`;
  $('#pinF').onsubmit = async e => { e.preventDefault(); const a = $('#pin1').value.trim(), b = $('#pin2').value.trim(); if (!/^\d{6,8}$/.test(a)) { toast('PIN harus 6–8 angka'); return; } if (a !== b) { toast('Ulangan PIN tidak sama'); return; } try { const r = await api('gantiPin', { baru: a }); if (!r.ok) throw new Error(r.error); S.pin = a; simpanDev(r.dev); if (r.tok) { S.tok = r.tok; if (LS.get('ingat', {}).tok) LS.set('ingat', { user: S.nama, tok: r.tok }); } const au = LS.get('auth', {}); LS.set('auth', au.user ? { user: au.user } : {}); toast('PIN berhasil diganti'); $('#pinF').reset(); } catch (er) { toast('Gagal: ' + er.message); } };
};

/* ===== Mulai ===== */
(async () => {
  const au = LS.get('auth', {});
  // Hapus PIN yang tersimpan dari versi lama; pengguna wajib memasukkan PIN kembali.
  LS.set('auth', au.user ? { user: au.user } : {});
  /* perangkat yang diingat: langsung masuk tanpa PIN */
  const ig = LS.get('ingat', {});
  if (ig.user && ig.tok && S.url) {
    S.tok = ig.tok; $('#login').hidden = false; loadNama(); $('#loginMsg').textContent = 'Masuk otomatis…';
    try { await doLogin(ig.user, '', true); LS.set('ingat', { user: S.nama, tok: S.tok }); $('#loginMsg').textContent = ''; startApp(); return; }
    catch (e) { S.tok = ''; if (/salah|PIN|Terlalu/i.test(e.message)) LS.set('ingat', {}); $('#loginMsg').textContent = /salah|PIN/i.test(e.message) ? 'PIN akun ini sudah diganti. Masuk lagi dengan PIN baru.' : pesanJaringan(e); if (!/salah|PIN|Terlalu/i.test(e.message)) addEventListener('online', () => location.reload(), { once: true }); return; }
  }
  $('#login').hidden = false; loadNama();
})();
