/* ===== TATA USAHA · dasar: subbidang, template dokumen, persuratan terpusat ===== */
const SUB_TU = [['kepegawaian', 'Kepegawaian'], ['kesiswaan', 'Administrasi Kesiswaan TU'], ['dapodik', 'Operator Dapodik'], ['bos', 'Operator BOS'], ['bop', 'Operator BOP'], ['persuratan', 'Persuratan & Pengarsipan']];
function cfgObj(id) { try { return JSON.parse(cfg(id) || '{}') || {}; } catch (e) { return {}; } }
/* cermin subTU_ di server: Kepala Sekolah & Koordinator TU semua; TU tanpa penugasan semua (kompatibel); Admin hanya Dapodik */
function subTU() {
  const all = SUB_TU.map(x => x[0]);
  if (has('Kepala Sekolah')) return all;
  if (!has('TU')) return isAdmin() ? ['dapodik'] : [];
  const c = cfgObj('subTU'), m = c.tugas || {};
  if (c.koordinator === S.id || !Object.keys(m).length) return all;
  return (m[S.id] || []).filter(x => all.includes(x));
}
const bisaSub = k => !S.as && subTU().includes(k);
const isKoordTU = () => has('Kepala Sekolah') || isAdmin() || (has('TU') && (cfgObj('subTU').koordinator === S.id || !Object.keys(cfgObj('subTU').tugas || {}).length));
const pegSemua = () => { const D = dukData(); return [...D.pend, ...D.tend, ...(D.luar || [])]; };
const pegById = id => pegSemua().find(g => g.id === id) || (S.d.users || []).find(u => u.id === id) || null;
const hariIniISO = () => todayISO();
const BULAN_ID = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const blnPanjang = b => { const [y, m] = String(b).split('-'); return `${BULAN_ID[+m - 1] || ''} ${y}`; };
function tabsHTML(id, list, cur) { return `<div class="chips" id="${id}" style="margin:10px 0">${list.map(([k, l]) => `<button class="chip ${k === cur ? 'on' : ''}" data-t="${k}">${esc(l)}</button>`).join('')}</div>`; }
function pasangTabs(el, id, key) { const t = el.querySelector('#' + id); if (t) t.onclick = e => { const b = e.target.closest('[data-t]'); if (b) { LS.set(key, b.dataset.t); render(); } }; }
const simpanBaris = (t, rows, label) => upsertLocal(t, rows, { undoLabel: label });

/* ---------- Template dokumen (DRAF sampai format resmi diberikan) ---------- */
const TPL_DEF = {
  'surat-tugas': { nama: 'Surat Tugas', kategori: 'pegawai', judul: 'SURAT TUGAS', isi: 'Kepala {{sekolah}} menugaskan kepada:\n{{identitas}}\nuntuk {{keperluan}} pada {{waktuKegiatan}} bertempat di {{tempat}}.\n\nDemikian surat tugas ini dibuat untuk dilaksanakan dengan penuh tanggung jawab.' },
  'suket-pegawai': { nama: 'Surat Keterangan Pegawai', kategori: 'pegawai', judul: 'SURAT KETERANGAN', isi: 'Yang bertanda tangan di bawah ini Kepala {{sekolah}} menerangkan bahwa:\n{{identitas}}\nadalah benar pegawai pada {{sekolah}} dan masih aktif bertugas sampai dengan saat ini. Surat keterangan ini dibuat untuk {{keperluan}}.\n\nDemikian surat keterangan ini dibuat untuk dipergunakan sebagaimana mestinya.' },
  'izin-cuti': { nama: 'Surat Izin / Cuti Pegawai', kategori: 'pegawai', judul: 'SURAT IZIN {{jenisCuti}}', isi: 'Diberikan {{jenisCuti}} kepada:\n{{identitas}}\nselama {{lama}} hari kerja, terhitung mulai tanggal {{mulai}} sampai dengan {{selesai}}, dengan alasan {{alasan}}.\nSelama menjalankan cuti/izin, alamat yang bersangkutan: {{alamatCuti}}.\n\nDemikian surat ini dibuat untuk dipergunakan sebagaimana mestinya.' },
  'pengantar': { nama: 'Surat Pengantar Usulan (KGB/Pangkat/Pensiun/Mutasi)', kategori: 'pegawai', judul: 'SURAT PENGANTAR', isi: 'Bersama ini kami sampaikan berkas usulan {{proses}} atas nama:\n{{identitas}}\ndengan kelengkapan berkas sebagai berikut:\n{{kelengkapan}}\n\nDemikian kami sampaikan, atas perhatiannya kami ucapkan terima kasih.' },
  'skumptk': { nama: 'SKUMPTK (Keterangan untuk Tunjangan Keluarga)', kategori: 'pegawai', judul: 'SURAT KETERANGAN UNTUK MENDAPATKAN PEMBAYARAN TUNJANGAN KELUARGA', isi: 'Yang bertanda tangan di bawah ini:\n{{identitas}}\nmenerangkan dengan sesungguhnya bahwa saya mempunyai tanggungan keluarga sebagai berikut:\n{{tabelKeluarga}}\nKeterangan ini saya buat dengan sesungguhnya dan apabila tidak benar saya bersedia dituntut sesuai ketentuan yang berlaku.', ttd: 'pegawai' },
  'suket-aktif': { nama: 'Surat Keterangan Aktif Siswa', kategori: 'siswa', judul: 'SURAT KETERANGAN AKTIF SEKOLAH', isi: 'Kepala {{sekolah}} menerangkan bahwa:\n{{identitasSiswa}}\nadalah benar siswa {{sekolah}} kelas {{kelas}} Tahun Pelajaran {{tp}} dan masih aktif mengikuti pembelajaran. Surat keterangan ini dibuat untuk {{keperluan}}.\n\nDemikian surat keterangan ini dibuat untuk dipergunakan sebagaimana mestinya.' },
  'suket-pindah': { nama: 'Surat Keterangan Pindah Siswa', kategori: 'siswa', judul: 'SURAT KETERANGAN PINDAH SEKOLAH', isi: 'Kepala {{sekolah}} menerangkan bahwa:\n{{identitasSiswa}}\nsesuai permohonan orang tua/wali, siswa tersebut pindah ke {{tujuan}} terhitung tanggal {{tanggalPindah}} dengan alasan {{alasan}}.\n\nDemikian surat keterangan ini dibuat untuk dipergunakan sebagaimana mestinya.' },
  'skl': { nama: 'Surat Keterangan Lulus', kategori: 'siswa', judul: 'SURAT KETERANGAN LULUS', isi: 'Kepala {{sekolah}} menerangkan bahwa:\n{{identitasSiswa}}\ndinyatakan LULUS dari {{sekolah}} Tahun Pelajaran {{tp}}. Surat keterangan ini berlaku sementara sampai ijazah diterbitkan.\n\nDemikian surat keterangan ini dibuat untuk dipergunakan sebagaimana mestinya.' },
  'surat-umum': { nama: 'Surat Umum', kategori: 'umum', judul: '', isi: '{{isi}}', jenisSurat: 'dinas' },
  'lembar-pembatas': { nama: 'Lembar Pembatas Dokumen Pegawai', kategori: 'pegawai', judul: '{{dokumen}}', isi: '{{nama}}\nNIP. {{nip}}', kop: false, ttd: 'tidak' },
  'daftar-hadir-pegawai': { nama: 'Daftar Hadir Manual Pegawai', kategori: 'pegawai', judul: 'DAFTAR HADIR PEGAWAI', isi: '', kertas: 'F4', orientasi: 'landscape', ulangKepala: true }
};
const TPL_BAKU = { kertas: 'F4', orientasi: 'portrait', margin: '10,16,10,16', font: 'Times New Roman', ukuran: 12, kop: true, ttd: 'kepsek', ttdJabatan: '', ttdNama: '', ttdNip: '', ulangKepala: true, nomor: true };
function tplRow(kode) { return live('template').filter(t => t.kode === kode).sort((a, b) => (+b.versi || 0) - (+a.versi || 0))[0] || null; }
function tpl(kode) { const r = tplRow(kode); let d = {}; try { d = r ? JSON.parse(r.data || '{}') : {}; } catch (e) { }
  return Object.assign({ kode }, TPL_BAKU, TPL_DEF[kode] || {}, d, { versi: r ? +r.versi || 1 : 0, resmi: !!(r && r.status === 'Resmi') }); }
function varsSekolah() { return { sekolah: cfg('sekolah') || 'SMP Negeri 5 Tangerang', kota: cfg('kota') || 'Tangerang', tp: cfg('tp') || '', kepsek: cfg('kepsek') || '', nipKepsek: cfg('nipKepsek') || '', tanggal: tglPanjang(todayISO()) }; }
function identitasPeg(g) { if (!g) return ''; const rows = [['Nama', g.nama], ['NIP', g.nip || '-'], ['Pangkat, gol. ruang', g.pangkat || g.gol || '-'], ['Jabatan', g.jabatan || g.jabatanAkun || '-'], ['Unit kerja', cfg('sekolah') || 'SMP Negeri 5 Tangerang']];
  return `<table class="lmp" style="margin:4px 0 4px 10mm">${rows.map(([a, b]) => `<tr><td style="width:45mm">${a}</td><td style="width:4mm">:</td><td>${esc(b || '')}</td></tr>`).join('')}</table>`; }
function identitasSiswa(s) { if (!s) return ''; const rows = [['Nama', s.nama], ['NIS / NISN', `${s.nis || '-'} / ${s.nisn || '-'}`], ['Tempat, tanggal lahir', [s.tempatLahir, s.tglLahir ? tglPanjang(s.tglLahir) : ''].filter(Boolean).join(', ') || '-'], ['Jenis kelamin', s.jk === 'P' ? 'Perempuan' : s.jk === 'L' ? 'Laki-laki' : '-'], ['Kelas', s.kelas || '-'], ['Nama orang tua/wali', s.ortu || '-']];
  return `<table class="lmp" style="margin:4px 0 4px 10mm">${rows.map(([a, b]) => `<tr><td style="width:50mm">${a}</td><td style="width:4mm">:</td><td>${esc(b || '')}</td></tr>`).join('')}</table>`; }
const HTML_VARS = ['identitas', 'identitasSiswa', 'tabelKeluarga', 'kelengkapan', 'tabel'];
function isiTpl(teks, vars) { return String(teks || '').replace(/\{\{(\w+)\}\}/g, (m, k) => { const v = vars[k]; if (v == null || v === '') return HTML_VARS.includes(k) ? '' : '……………'; return HTML_VARS.includes(k) ? String(v) : esc(String(v)); }); }
/* satu dokumen dari template → html halaman; vars: variabel; nomor: nomor surat */
function renderTpl(kode, vars, nomor) {
  const t = tpl(kode), v = Object.assign(varsSekolah(), vars || {}), land = t.orientasi === 'landscape', [mt, mr, mb, ml] = String(t.margin || '10,16,10,16').split(',').map(n => +n || 0);
  const par = isiTpl(t.isi, v).split(/\n{2,}/).map(p => `<p style="text-align:justify;margin:0 0 6px;line-height:1.5">${p.replace(/\n/g, '<br>')}</p>`).join('');
  const ttd = t.ttd === 'tidak' ? '' : t.ttd === 'pegawai' ? `<div class="ttd1"><div>${esc(v.kota)}, ${esc(v.tanggal)}<br>Yang menerangkan,<div class="sp"></div>${esc(v.nama || '……………………')}<br>NIP. ${esc(v.nip || '')}</div></div>`
    : t.ttd === 'custom' ? `<div class="ttd1"><div>${esc(v.kota)}, ${esc(v.tanggal)}<br>${esc(t.ttdJabatan || '')},<div class="sp"></div>${esc(t.ttdNama || '……………………')}<br>${t.ttdNip ? 'NIP. ' + esc(t.ttdNip) : ''}</div></div>`
    : `<div class="ttd1"><div>${esc(v.kota)}, ${esc(v.tanggal)}<br>Kepala Sekolah,<div class="sp"></div>${esc(v.kepsek || '……………………')}<br>NIP. ${esc(v.nipKepsek || '')}</div></div>`;
  const judul = isiTpl(t.judul, v);
  const html = `${t.resmi ? '' : '<div class="drafmark noprint-x">DRAF</div>'}${t.kop ? kopImg() : ''}${judul ? `<p class="jd" style="text-decoration:underline;margin-top:8px">${judul}</p>` : ''}${t.nomor && nomor !== false ? `<p style="text-align:center;margin:0 0 10px">Nomor: ${esc(nomor || '……………………')}</p>` : ''}
   <div style="font-family:'${esc(t.font)}',serif;font-size:${+t.ukuran || 12}pt">${par}</div>${ttd}`;
  const cls = `rp-page dk${land ? ' land' : ''}${t.kertas === 'A4' ? ' a4' : ''}`;
  return `<div class="${cls}" style="padding:${mt}mm ${mr}mm ${mb}mm ${ml}mm;font-family:'${esc(t.font)}',serif">${html}</div>`;
}
/* nomor surat terpusat (server, dengan kunci) */
async function ambilNomor({ kode, tanggal, pihak, perihal, kategori, modul, refId, templateId }) {
  if (S.as) { toast('Mode pratinjau: tidak disimpan'); return null; }
  const r = await api('ambilNomorSurat', { kode, tanggal, pihak, perihal, kategori, modul, refId, templateId });
  if (!r.ok) throw Error(r.error);
  S.d.suratTU = (S.d.suratTU || []).concat([r.surat]);
  S.d.suratMeta = (S.d.suratMeta || []).concat([{ id: r.surat.id, kategori, klasifikasi: String(kode).split('–')[0].trim(), modul: modul || '', refId: refId || '', templateId: templateId || '' }]);
  return r.surat.nomor;
}
/* dialog standar: buat surat dari template (opsional ambil nomor), lalu pratinjau */
function dialogSurat({ kode, judul, kategori, vars, refId, modul, pihak, perihal, fields }) {
  const t = tpl(kode), N = NOMOR();
  dialog(`<h2>${esc(judul || t.nama)}</h2>${t.resmi ? '' : '<p class="small" style="color:#c0392b">Template masih <b>DRAF</b> — sesuaikan di menu Template Dokumen bila format resmi sudah ada.</p>'}
   <div class="grid2" style="gap:10px">${(fields || []).map(([k, l, tp, v]) => tp === 'textarea' ? `<label class="f" style="grid-column:1/-1">${esc(l)}<textarea data-sv="${k}" rows="3">${esc(v || '')}</textarea></label>` : `<label class="f">${esc(l)}<input data-sv="${k}" type="${tp || 'text'}" value="${esc(v || '')}"></label>`).join('')}
    <label class="f">Tujuan / pihak<input id="dsP" value="${esc(pihak || '')}"></label><label class="f">Perihal<input id="dsH" value="${esc(perihal || t.nama)}"></label>
    ${t.nomor ? `<label class="f">Kode klasifikasi<select id="dsK">${optHtml(N.kode, LS.get('nkK', N.kode[0]))}</select></label><label class="f" style="flex-direction:row;align-items:center;gap:6px;align-self:end"><input type="checkbox" id="dsN" ${bisaSub('persuratan') ? 'checked' : 'disabled'}> Ambil nomor surat resmi (tercatat di register)</label>` : ''}</div>
   <div class="btns" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="dsX">Batal</button><button class="btn pri" id="dsOk">Buat & pratinjau</button></div>`, close => {
    $('#dsX').onclick = close;
    $('#dsOk').onclick = async () => { const v = Object.assign({}, vars || {}); $$('[data-sv]').forEach(i => { v[i.dataset.sv] = i.type === 'date' ? (i.value ? tglPanjang(i.value) : '') : i.value.trim(); });
      let nomor = ''; const ambil = $('#dsN') && $('#dsN').checked;
      if (ambil) { $('#dsOk').disabled = true; try { nomor = await ambilNomor({ kode: $('#dsK').value, tanggal: todayISO(), pihak: $('#dsP').value.trim() || '-', perihal: $('#dsH').value.trim() || t.nama, kategori: kategori || t.kategori, modul: modul || kode, refId: refId || '', templateId: kode }); } catch (e) { $('#dsOk').disabled = false; toast(e.message); return; } }
      close(); pratinjau(t.nama, [renderTpl(kode, v, nomor)]); };
  });
}

/* ---------- Pengelola template ---------- */
VIEWS.template = el => {
  if (perluGS(el, 'template')) return;
  const w = can('template'), kode = LS.get('tplSel', 'surat-tugas'), t = tpl(kode), r = tplRow(kode); let riw = []; try { riw = JSON.parse(r && r.riwayat || '[]'); } catch (e) { }
  const semua = Object.keys(Object.assign({}, TPL_DEF, Object.fromEntries(live('template').map(x => [x.kode, 1]))));
  el.innerHTML = `<div class="sheet"><span class="pill">Template dokumen</span>
   <p class="small mut" style="margin:6px 0">Dokumen yang format resminya belum ada memakai template <b style="color:#c0392b">DRAF</b>. Bila format resmi diberikan, ubah di sini lalu tandai <b>Resmi</b> — modul tidak perlu dibangun ulang. Variabel ditulis <code>{{nama}}</code>.</p>
   <div class="row" style="gap:10px;flex-wrap:wrap;align-items:end"><label class="f">Template<select id="tpS">${semua.map(k => `<option value="${esc(k)}" ${k === kode ? 'selected' : ''}>${esc((tpl(k).nama || k))} ${tpl(k).resmi ? '· Resmi' : '· DRAF'}</option>`).join('')}</select></label>
    <span class="small mut">Versi ${t.versi || 0}${r ? ' · ' + esc(r.status || 'DRAF') : ' · bawaan'}</span>${w ? '<button class="btn sm" id="tpNew">+ Template baru</button>' : ''}</div>
   <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-top:10px">
    <label class="f" style="grid-column:1/-1">Nama template<input data-tf="nama" value="${esc(t.nama || '')}"></label>
    <label class="f" style="grid-column:1/-1">Judul dokumen<input data-tf="judul" value="${esc(t.judul || '')}"></label>
    <label class="f">Kategori<select data-tf="kategori">${optHtml([['pegawai', 'Persuratan pegawai'], ['siswa', 'Persuratan siswa'], ['umum', 'Persuratan umum']], t.kategori || 'umum')}</select></label>
    <label class="f">Ukuran kertas<select data-tf="kertas">${optHtml(['F4', 'A4'], t.kertas)}</select></label><label class="f">Orientasi<select data-tf="orientasi">${optHtml([['portrait', 'Tegak'], ['landscape', 'Mendatar']], t.orientasi)}</select></label>
    <label class="f">Margin (atas,kanan,bawah,kiri mm)<input data-tf="margin" value="${esc(t.margin)}"></label><label class="f">Jenis huruf<select data-tf="font">${optHtml(['Times New Roman', 'Arial', 'Bookman Old Style', 'Cambria', 'Calibri'], t.font)}</select></label><label class="f">Ukuran huruf (pt)<input data-tf="ukuran" type="number" min="8" max="16" value="${esc(t.ukuran)}"></label>
    <label class="f">Kop sekolah<select data-tf="kop">${optHtml([['1', 'Pakai kop'], ['', 'Tanpa kop']], t.kop ? '1' : '')}</select></label><label class="f">Nomor surat<select data-tf="nomor">${optHtml([['1', 'Ada'], ['', 'Tidak ada']], t.nomor ? '1' : '')}</select></label><label class="f">Ulangi kepala tabel<select data-tf="ulangKepala">${optHtml([['1', 'Ya'], ['', 'Tidak']], t.ulangKepala ? '1' : '')}</select></label>
    <label class="f">Penandatangan<select data-tf="ttd">${optHtml([['kepsek', 'Kepala Sekolah'], ['pegawai', 'Pegawai ybs.'], ['custom', 'Lainnya (isi di bawah)'], ['tidak', 'Tanpa tanda tangan']], t.ttd)}</select></label>
    <label class="f">Jabatan penanda tangan (lainnya)<input data-tf="ttdJabatan" value="${esc(t.ttdJabatan || '')}"></label><label class="f">Nama<input data-tf="ttdNama" value="${esc(t.ttdNama || '')}"></label><label class="f">NIP<input data-tf="ttdNip" value="${esc(t.ttdNip || '')}"></label>
    <label class="f" style="grid-column:1/-1">Isi dokumen<textarea data-tf="isi" rows="9" style="font-family:monospace">${esc(t.isi || '')}</textarea></label></div>
   <p class="small mut">Variabel otomatis: {{sekolah}} {{kota}} {{tp}} {{kepsek}} {{tanggal}} {{nama}} {{nip}} {{identitas}} {{identitasSiswa}} {{kelas}} {{keperluan}} {{tabelKeluarga}} {{kelengkapan}} … Baris kosong = paragraf baru. Format nomor surat diatur di Layanan TU.</p>
   <div class="btns" style="margin-top:8px"><button class="btn" id="tpPv">Pratinjau</button>${w ? '<button class="btn pri" id="tpSv">Simpan sebagai versi baru (DRAF)</button><button class="btn" id="tpRs">Simpan & tandai Resmi</button>' : ''}${w && r ? '<button class="btn" id="tpRst">Kembali ke bawaan</button>' : ''}</div>
   ${riw.length ? `<details style="margin-top:10px"><summary class="small">Riwayat perubahan (${riw.length})</summary><table class="small">${riw.slice().reverse().map(x => `<tr><td>${esc(x.w)}</td><td>${esc(x.o)}</td><td>versi ${esc(x.v)}</td><td>${esc(x.s || '')}</td></tr>`).join('')}</table></details>` : ''}</div>`;
  $('#tpS').onchange = e => { LS.set('tplSel', e.target.value); render(); };
  const baca = () => { const d = {}; $$('[data-tf]').forEach(i => { const k = i.dataset.tf; d[k] = ['kop', 'nomor', 'ulangKepala'].includes(k) ? !!i.value : k === 'ukuran' ? +i.value || 12 : i.value; }); return d; };
  $('#tpPv').onclick = () => { const d = baca(), bak = tplRow; const sementara = { kode, versi: String((t.versi || 0) + 1), data: JSON.stringify(d), status: 'DRAF' };
    const asli = S.d.template; S.d.template = (asli || []).concat([Object.assign({ id: 'tmp' }, sementara)]); try { pratinjau('Pratinjau template', [renderTpl(kode, { nama: 'NAMA CONTOH, S.Pd.', nip: '19800101 200501 1 001', identitas: identitasPeg({ nama: 'NAMA CONTOH, S.Pd.', nip: '19800101 200501 1 001', pangkat: 'Penata, III/c', jabatan: 'Guru Ahli Muda' }), identitasSiswa: identitasSiswa({ nama: 'SISWA CONTOH', nis: '1234', nisn: '0012345678', kelas: '8A', jk: 'L' }) }, '000/000/SMPN5/0000')]); } finally { S.d.template = asli; } };
  const simpan = st => { const d = baca(); simpanBaris('template', [{ id: 'tpl|' + kode + '|' + ((t.versi || 0) + 1), kode, nama: d.nama, versi: String((t.versi || 0) + 1), data: JSON.stringify(d), status: st, riwayat: '', hapus: '' }], 'simpan template ' + d.nama); render(); toast('Versi baru tersimpan', true); };
  $('#tpSv') && ($('#tpSv').onclick = () => simpan('DRAF')); $('#tpRs') && ($('#tpRs').onclick = () => simpan('Resmi'));
  $('#tpRst') && ($('#tpRst').onclick = () => { simpanBaris('template', live('template').filter(x => x.kode === kode).map(x => Object.assign({}, x, { hapus: '1' })), 'kembalikan template bawaan'); render(); });
  $('#tpNew') && ($('#tpNew').onclick = () => { const k = prompt('Kode template baru (huruf kecil, tanpa spasi), mis. surat-undangan'); if (!k || !/^[a-z0-9-]{3,40}$/.test(k)) return; simpanBaris('template', [{ id: 'tpl|' + k + '|1', kode: k, nama: k, versi: '1', data: JSON.stringify({ nama: k, judul: k.toUpperCase(), isi: '{{isi}}', kategori: 'umum' }), status: 'DRAF', riwayat: '', hapus: '' }], 'template baru'); LS.set('tplSel', k); render(); });
};

/* ---------- Persuratan TU: pegawai, siswa, umum (register tunggal suratTU + suratMeta) ---------- */
VIEWS.persuratan = el => {
  if (perluGS(el, 'suratMeta')) return;
  const tab = LS.get('psTab', 'semua'), meta = Object.fromEntries(live('suratMeta').map(m => [m.id, m])), q = LS.get('psQ', '');
  const kat = x => (meta[x.id] || {}).kategori || ((live('suratHumas') || []).some(h => h.id === x.id) ? 'humas' : 'umum');
  let L = live('suratTU').slice().sort((a, b) => String(b.tanggal).localeCompare(a.tanggal) || String(b.nomor).localeCompare(a.nomor));
  if (tab !== 'semua' && tab !== 'masuk') L = L.filter(x => x.arah === 'Keluar' && kat(x) === tab); if (tab === 'masuk') L = L.filter(x => x.arah === 'Masuk');
  if (q) { const w = normCari(q).split(/\s+/).filter(Boolean); L = L.filter(x => w.every(a => normCari(`${x.nomor} ${x.pihak} ${x.perihal} ${x.tanggal}`).includes(a))); }
  const sur = bisaSub('persuratan');
  el.innerHTML = `<div class="sheet"><span class="pill">Persuratan & pengarsipan</span>
   <p class="small mut" style="margin:6px 0">Satu register untuk seluruh surat sekolah. Nomor surat keluar diambil terpusat di server sehingga tidak ada nomor ganda walau beberapa petugas mengambil bersamaan. Surat Humas tetap melalui menu Persuratan Humas (pemeriksaan TU & persetujuan Kepala Sekolah).</p>
   ${tabsHTML('psT', [['semua', 'Semua'], ['pegawai', 'Persuratan pegawai'], ['siswa', 'Persuratan siswa'], ['umum', 'Persuratan umum'], ['humas', 'Humas'], ['masuk', 'Surat masuk']], tab)}
   <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px"><input id="psQ" type="search" placeholder="Cari nomor, tujuan, perihal…" value="${esc(q)}" style="flex:1;min-width:220px">
    ${sur ? '<button class="btn pri" id="psNew">+ Surat keluar baru (dari template)</button>' : ''}<a class="btn" href="#surat-tu">Register & surat masuk</a><a class="btn" href="#tu">Disposisi</a><a class="btn" href="#template">Template</a></div>
   <div class="scroll" style="max-height:60vh"><table><thead><tr><th>Tanggal</th><th>Nomor</th><th>Arah</th><th>Kategori</th><th>Tujuan / asal</th><th>Perihal</th></tr></thead><tbody>
   ${L.slice(0, 300).map(x => `<tr><td style="white-space:nowrap">${esc(tgl2(x.tanggal))}</td><td><b>${esc(x.nomor)}</b></td><td>${esc(x.arah)}</td><td class="small">${esc({ pegawai: 'Pegawai', siswa: 'Siswa', umum: 'Umum', humas: 'Humas' }[kat(x)] || '')}</td><td>${esc(x.pihak)}</td><td>${esc(x.perihal)}</td></tr>`).join('') || '<tr><td colspan="6" class="mut">Belum ada surat.</td></tr>'}</tbody></table></div>
   <p class="small mut">${L.length} surat${L.length > 300 ? ' (300 terbaru ditampilkan; persempit dengan pencarian)' : ''}.</p></div>`;
  pasangTabs(el, 'psT', 'psTab');
  let tm; $('#psQ').oninput = e => { clearTimeout(tm); tm = setTimeout(() => { LS.set('psQ', e.target.value); render(); setTimeout(() => { const i = $('#psQ'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 0); }, 350); };
  $('#psNew') && ($('#psNew').onclick = () => { const kats = Object.keys(Object.assign({}, TPL_DEF, Object.fromEntries(live('template').map(x => [x.kode, 1])))).filter(k => tpl(k).kategori === (tab === 'siswa' || tab === 'pegawai' ? tab : 'umum') || tab === 'semua');
    dialog(`<h2>Pilih template</h2><div class="btns" style="flex-direction:column;align-items:stretch">${kats.map(k => `<button class="btn" data-pk="${esc(k)}">${esc(tpl(k).nama)} ${tpl(k).resmi ? '' : '<span class="tag wait">DRAF</span>'}</button>`).join('')}</div>`, close => {
      $$('[data-pk]').forEach(b => b.onclick = () => { close(); const k = b.dataset.pk; dialogSurat({ kode: k, kategori: tpl(k).kategori, fields: [['isi', 'Isi surat (untuk template umum)', 'textarea', ''], ['keperluan', 'Keperluan', 'text', '']] }); }); }); });
};
