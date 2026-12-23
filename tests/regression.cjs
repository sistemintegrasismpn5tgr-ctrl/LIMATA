const assert=require('node:assert/strict'), fs=require('node:fs'),vm=require('node:vm');
const g=fs.readFileSync('Code.gs','utf8'),c=fs.readFileSync('src/core.js','utf8');
const tugas=[{tp:'2026/2027',sem:'Ganjil',rombelId:'r',mapelId:'m',guruId:'g'}],rombel=[{id:'r',tp:'2026/2027',waliId:'w'}],anggota=[{tp:'2026/2027',rombelId:'r',siswaId:'s'}];
const row={id:'2026/2027|Ganjil|r|m',...tugas[0],data:JSON.stringify({kol:[{n:'TP1',j:'SLM'}],v:{s:[85]},desk:{}})};
const bk=[{id:'b',tp:'2026/2027',konselor:'bk1',masalah:'rahasia',status:'Proses'}];
const tables={tugas,rombel,anggota,nilai:[],bk,users:[{id:'bk1',nama:'BK Satu'}]};
const ctx=vm.createContext({baca_:t=>tables[t]||[],bersih_:r=>({...r})});
vm.runInContext(g.slice(g.indexOf('function ambil_'),g.indexOf('/* ===== Penyimpanan'))+g.slice(g.indexOf('function milikBK_')),ctx);
const role=(id,peran,nama=id)=>({id,peran:[peran],nama});
assert.equal(ctx.aksesNilai_(row,role('g','Guru'),true),true);
assert.equal(ctx.aksesNilai_(row,role('x','Guru'),false),false);
assert.equal(ctx.aksesNilai_(row,role('w','Wali Kelas'),false),true);
assert.equal(ctx.aksesNilai_(row,role('w','Wali Kelas'),true),false);
assert.equal(ctx.aksesNilai_(row,role('ks','Kepala Sekolah'),false),true);
assert.equal(ctx.aksesNilai_(row,role('o','OSIS'),false),false);
assert.equal(ctx.validasiNilai_([row],role('g','Guru'))[0].guruId,'g');
assert.throws(()=>ctx.validasiNilai_([row],role('x','Guru')));
assert.throws(()=>ctx.validasiNilai_([{...row,data:JSON.stringify({kol:[{n:'TP',j:'SLM'}],v:{s:[101]},desk:{}})}],role('g','Guru')));
assert.throws(()=>ctx.validasiNilai_([{...row,data:JSON.stringify({kol:[{n:'TP',j:'SLM'}],v:{asing:[80]},desk:{}})}],role('g','Guru')));
assert.equal(ctx.ambil_(role('ks','Kepala Sekolah')).bk.length,0);
assert.equal(ctx.ambil_(role('adm','Admin Sistem')).bk.length,0);
assert.equal(ctx.ambil_(role('bk1','BK','BK Satu')).bk.length,1);
assert.throws(()=>ctx.validasiBK_([{id:'b'}],role('bk2','BK')));
const kas={id:'k',tanggal:'2026-12-08',dana:'Dana Sosial',arah:'Masuk',kategori:'Sumbangan',uraian:'Uji',kelas:'',jumlah:'1000',bukti:'',batch:'',hapus:'',status:'Draft',pencatat:'A',pemeriksa:''};
tables.kas=[];
assert.equal(ctx.validasiKas_([kas],role('a','Humas','A'))[0].status,'Draft');
assert.throws(()=>ctx.validasiKas_([{...kas,status:'Terverifikasi'}],role('a','Pemeriksa Kas','A')));
assert.throws(()=>ctx.validasiKas_([{...kas,jumlah:'-1'}],role('a','Humas','A')));
assert.throws(()=>ctx.validasiKas_([kas],role('a','Admin Sistem','A')));
tables.kas=[kas];
assert.throws(()=>ctx.validasiKas_([{...kas,status:'Terverifikasi'}],role('a','Pemeriksa Kas','A')));
assert.throws(()=>ctx.validasiKas_([{...kas,status:'Terverifikasi',jumlah:'2000'}],role('b','Pemeriksa Kas','B')));
assert.equal(ctx.validasiKas_([{...kas,status:'Terverifikasi'}],role('b','Pemeriksa Kas','B'))[0].pemeriksa,'B');
tables.kas=[{...kas,status:'Terverifikasi',pemeriksa:'B'}];
assert.throws(()=>ctx.validasiKas_([{...tables.kas[0],hapus:'1'}],role('b','Kepala Sekolah','B')));
assert.throws(()=>ctx.validasiKas_([{...tables.kas[0],jumlah:'2000'}],role('b','Kepala Sekolah','B')));

for(const pin of ['123456','000000','987654','121212','12','abcdef'])assert.equal(ctx.pinLayak_(pin),false);
assert.equal(ctx.pinLayak_('483719'),true);
const murid={id:'s',nama:'Siswa Uji',kelas:'7A',nis:'1',nisn:'2',alamat:'Rahasia',hpOrtu:'0800',ortu:'Wali',agama:'Islam'};
assert.equal(ctx.siswaAman_(murid,role('o','OSIS'),rombel,anggota).alamat,undefined);
assert.equal(ctx.siswaAman_(murid,role('o','OSIS'),rombel,anggota).nisn,undefined);
assert.equal(ctx.siswaAman_(murid,role('g','Guru'),rombel,anggota).nis,'1');
assert.equal(ctx.siswaAman_(murid,role('g','Guru'),rombel,anggota).hpOrtu,undefined);
assert.equal(ctx.siswaAman_(murid,role('w','Wali Kelas'),rombel,anggota).alamat,'Rahasia');
assert.equal(ctx.siswaAman_(murid,role('x','Wali Kelas'),rombel,anggota).alamat,undefined);
assert.equal(ctx.siswaAman_(murid,role('tu','TU'),rombel,anggota).alamat,'Rahasia');
assert.throws(()=>ctx.validasiRpel_([{id:'s'}],role('x','Wali Kelas')));
assert.equal(ctx.validasiRpel_([{id:'s'}],role('w','Wali Kelas'))[0].id,'s');

const barang={id:'as1',unit:'Lab IPA',kode:'A1',nama:'Mikroskop',jumlah:'2',baik:'2',rusakRingan:'0',rusakBerat:'0',hapus:''};
tables.aset=[barang];tables.pinjam=[];tables.kerusakan=[];
assert.throws(()=>ctx.validasiSarpras_('aset',[{...barang,jumlah:'1'}],role('ipa','Lab IPA')));
assert.throws(()=>ctx.validasiSarpras_('aset',[barang],role('kom','Lab Komputer')));
assert.throws(()=>ctx.validasiSarpras_('aset',[{...barang,id:'as2'}],role('ipa','Lab IPA')));
const loan={id:'pj1',unit:'Lab IPA',asetId:'as1',peminjamId:'s',jumlah:'2',tglPinjam:'2026-12-08',tglKembali:'2026-12-15',status:'Dipinjam'};
assert.equal(ctx.validasiSarpras_('pinjam',[loan],role('ipa','Lab IPA'))[0].jumlah,'2');
tables.pinjam=[loan];
assert.throws(()=>ctx.validasiSarpras_('pinjam',[{...loan,id:'pj2'}],role('ipa','Lab IPA')));
assert.throws(()=>ctx.validasiSarpras_('aset',[{...barang,hapus:'1'}],role('ipa','Lab IPA')));
const damage={id:'kr1',unit:'Lab IPA',asetId:'as1',tanggal:'2026-12-08',status:'Dilaporkan',uraian:'Uji',tingkat:'Rusak ringan'};
assert.equal(ctx.validasiSarpras_('kerusakan',[damage],role('g','Guru'))[0].status,'Dilaporkan');
tables.kerusakan=[damage];assert.throws(()=>ctx.validasiSarpras_('kerusakan',[{...damage,status:'Selesai'}],role('ipa','Lab IPA')));
tables.siswa=[murid];tables.tatib=[];
const tb={id:'tb1',tp:'2026/2027',tanggal:'2026-12-08',siswaId:'s',kelas:'7A',jenis:'Terlambat',poin:'2',status:'Draft',pencatat:'OSIS'};
assert.equal(ctx.validasiKesiswaan_('tatib',[tb],role('o','OSIS','OSIS'))[0].status,'Draft');
assert.throws(()=>ctx.validasiKesiswaan_('tatib',[{...tb,status:'Terverifikasi'}],role('o','OSIS','OSIS')));
tables.tatib=[tb];assert.throws(()=>ctx.validasiKesiswaan_('tatib',[{...tb,poin:'100'}],role('o','OSIS','OSIS')));
assert.equal(ctx.validasiKesiswaan_('tatib',[{...tb,status:'Terverifikasi'}],role('k','Kesiswaan','Waka'))[0].verifikator,'Waka');

tables.ruangAset=[];const ruang={id:'ra1',unit:'Lab IPA',kode:'R1',nama:'Lab IPA',kapasitas:'32'};
assert.equal(ctx.validasiRuang_([ruang],role('ipa','Lab IPA'))[0].nama,'Lab IPA');
assert.throws(()=>ctx.validasiRuang_([ruang],role('kom','Lab Komputer')));
assert.throws(()=>ctx.validasiRuang_([{...ruang,kapasitas:'-2'}],role('ipa','Lab IPA')));
tables.ruangAset=[ruang];assert.throws(()=>ctx.validasiRuang_([{...ruang,id:'ra2'}],role('ipa','Lab IPA')));
tables.aset=[{...barang,lokasi:'Lab IPA'}];assert.throws(()=>ctx.validasiRuang_([{...ruang,nama:'Lab baru'}],role('ipa','Lab IPA')));
const sp=vm.createContext({});const spSource=fs.readFileSync('src/sarpras.js','utf8');vm.runInContext(spSource.slice(spSource.indexOf('function spNormLokasi'),spSource.indexOf('function spRuang')),sp);
const kelompok=sp.spKelompokRuang([{...barang,lokasi:' lab ipa '},{...barang,id:'as2',lokasi:''}], [ruang],'Lab IPA');
assert.equal(kelompok.length,2);assert.equal(kelompok.find(x=>x.key==='lab ipa').aset.length,1);

tables.rawatAset=[];tables.aset=[barang];const raw={id:'raw1',unit:'Lab IPA',asetId:'as1',rencana:'2026-12-08',jenis:'Periksa',status:'Direncanakan',hasil:'',tanggalSelesai:''};
assert.equal(ctx.validasiRawat_([raw],role('ipa','Lab IPA'))[0].status,'Direncanakan');
assert.throws(()=>ctx.validasiRawat_([raw],role('kom','Lab Komputer')));
assert.throws(()=>ctx.validasiRawat_([{...raw,asetId:'salah'}],role('ipa','Lab IPA')));
tables.rawatAset=[raw];assert.throws(()=>ctx.validasiRawat_([{...raw,status:'Selesai'}],role('ipa','Lab IPA')));
const selesai={...raw,status:'Selesai',tanggalSelesai:'2026-12-08',hasil:'Diuji baik'};assert.equal(ctx.validasiRawat_([selesai],role('ipa','Lab IPA'))[0].hasil,'Diuji baik');
tables.rawatAset=[selesai];assert.throws(()=>ctx.validasiRawat_([{...selesai,hasil:'diubah'}],role('ipa','Lab IPA')));
vm.runInContext(spSource.slice(spSource.indexOf('function spRiwayatAset'),spSource.indexOf('function spTabelRingkas')),sp);
assert.equal(sp.spRiwayatAset('as1','Lab IPA',{rawatAset:[raw,{...raw,unit:'Lab Komputer'}]}).rawat.length,1);

const kasSrc=fs.readFileSync('src/kas.js','utf8');const buku=vm.createContext({nRp:Number});vm.runInContext(kasSrc.slice(kasSrc.indexOf('function kasBukuRows'),kasSrc.indexOf('function kasBukuDialog')),buku);
const lr=buku.kasBukuRows({awal:150,rows:[{id:'1',tanggal:'2026-12-01',arah:'Saldo awal',jumlah:50},{id:'2',tanggal:'2026-12-02',arah:'Masuk',jumlah:30},{id:'3',tanggal:'2026-12-03',arah:'Keluar',jumlah:20}]});
assert.equal(lr[0][6],100);assert.equal(lr[1][6],150);assert.equal(lr[3][6],160);assert.equal(lr[1][4],0);

tables.suratHumas=[];const sh={id:'sh1',jenis:'Undangan',tanggal:'2026-12-08',pihak:'Komite',perihal:'Rapat',isi:'Undangan rapat',status:'Draft'};
assert.equal(ctx.validasiSuratHumas_(sh,role('h','Humas')).pembuatId,'h');
assert.throws(()=>ctx.validasiSuratHumas_({...sh,status:'Disetujui'},role('h','Humas')));
tables.suratHumas=[{...sh,pembuatId:'h',pembuat:'h',status:'Diajukan'}];
assert.throws(()=>ctx.validasiSuratHumas_({...sh,status:'Diperiksa TU'},role('tu','TU')));
tables.config=[{id:'subTU',value:JSON.stringify({tugas:{tu:['persuratan']}})}];
assert.equal(ctx.validasiSuratHumas_({...sh,status:'Diperiksa TU'},role('tu','TU')).status,'Diperiksa TU');
assert.throws(()=>ctx.validasiSuratHumas_({...sh,status:'Disetujui'},role('ks','Kepala Sekolah')));
tables.suratHumas[0].status='Diperiksa TU';assert.equal(ctx.validasiSuratHumas_({...sh,status:'Disetujui'},role('ks','Kepala Sekolah')).status,'Disetujui');
assert.throws(()=>ctx.validasiSuratHumas_({...sh,status:'Disetujui',isi:'diganti'},role('ks','Kepala Sekolah')));

vm.runInContext(kasSrc.slice(kasSrc.indexOf('function kasDonatData'),kasSrc.indexOf('function kasDonatRender')),buku);
const don=buku.kasDonatData([{rows:[{status:'Terverifikasi',arah:'Keluar',kategori:'A',jumlah:40},{status:'Terverifikasi',arah:'Keluar',kategori:'B',jumlah:20},{status:'Draft',arah:'Keluar',kategori:'B',jumlah:100},{status:'Terverifikasi',arah:'Saldo awal',jumlah:500}]}]);assert.equal(don[2][0].label,'A');assert.equal(don[0][0].n,60);assert.equal(don[2][1].rows.length,1);
tables.adminHumas=[];const ha={id:'ha1',jenis:'Kemitraan',tanggal:'2026-12-08',nama:'Mitra',tujuan:'Kerja sama',status:'Usulan'};assert.equal(ctx.validasiAdminHumas_(ha,role('h','Humas')).pencatatId,'h');assert.throws(()=>ctx.validasiAdminHumas_(ha,role('ks','Kepala Sekolah')));assert.throws(()=>ctx.validasiAdminHumas_({...ha,akhir:'2026-12-01'},role('h','Humas')));

tables.adminHumas=[];assert.equal(ctx.validasiAdminHumas_({...ha,jenis:'Agenda Humas',status:'Terjadwal'},role('h','Humas')).jenis,'Agenda Humas');
tables.publikasiHumas=[];const pub={id:'hp1',judul:'Kegiatan',tanggal:'2026-12-08',kanal:'Website',isi:'Naskah',izin:'Belum diperiksa',status:'Draft',tautan:''};
assert.equal(ctx.validasiPublikasiHumas_(pub,role('h','Humas')).pembuatId,'h');
tables.publikasiHumas=[{...pub,pembuatId:'h'}];assert.throws(()=>ctx.validasiPublikasiHumas_({...pub,status:'Diajukan'},role('h','Humas')));
const diajukan={...pub,status:'Diajukan',izin:'Tidak memuat identitas pribadi'};assert.equal(ctx.validasiPublikasiHumas_(diajukan,role('h','Humas')).status,'Diajukan');
tables.publikasiHumas=[{...diajukan,pembuatId:'h'}];assert.throws(()=>ctx.validasiPublikasiHumas_({...diajukan,status:'Disetujui'},role('h','Kepala Sekolah')));
const disetujui=ctx.validasiPublikasiHumas_({...diajukan,status:'Disetujui'},role('ks','Kepala Sekolah'));assert.equal(disetujui.peninjauId,'ks');
tables.publikasiHumas=[disetujui];assert.throws(()=>ctx.validasiPublikasiHumas_({...disetujui,status:'Terbit'},role('h','Humas')));
assert.equal(ctx.validasiPublikasiHumas_({...disetujui,status:'Terbit',tautan:'https://example.org/kegiatan'},role('h','Humas')).status,'Terbit');

tables.layananHumas=[];const lay={id:'hl1',jenis:'Pengaduan',tanggal:'2026-12-08',topik:'Pelayanan',uraian:'Masukan umum',status:'Diterima'};
assert.equal(ctx.validasiLayananHumas_(lay,role('h','Humas')).pencatatId,'h');
assert.throws(()=>ctx.validasiLayananHumas_(lay,role('ks','Kepala Sekolah')));
assert.throws(()=>ctx.validasiLayananHumas_({...lay,status:'Selesai'},role('h','Humas')));
tables.layananHumas=[lay];assert.throws(()=>ctx.validasiLayananHumas_({...lay,status:'Selesai'},role('h','Humas')));
assert.equal(ctx.validasiLayananHumas_({...lay,status:'Selesai',tindak:'Ditangani'},role('h','Humas')).status,'Selesai');
const sv={...lay,id:'sv1',jenis:'Survei',status:'Tercatat',nilai:'4'};assert.equal(ctx.validasiLayananHumas_(sv,role('h','Humas')).nilai,'4');
assert.throws(()=>ctx.validasiLayananHumas_({...sv,nilai:'6'},role('h','Humas')));
assert.equal(ctx.ringkasLayananHumas_([sv]).rata,null);assert.equal(ctx.ringkasLayananHumas_(Array(5).fill(sv)).rata,4);

tables.sopHumas=[];const sop={id:'sop1',kode:'H-01',judul:'Layanan',versi:'1',tujuan:'Pelayanan',langkah:'Catat dan tindak lanjut',penanggung:'Humas',status:'Draft'};
assert.equal(ctx.validasiSopHumas_(sop,role('h','Humas')).pembuatId,'h');
assert.throws(()=>ctx.validasiSopHumas_({...sop,status:'Disetujui'},role('h','Humas')));
tables.sopHumas=[{...sop,pembuatId:'h',status:'Diajukan'}];assert.throws(()=>ctx.validasiSopHumas_({...sop,status:'Disetujui'},role('h','Kepala Sekolah')));
assert.equal(ctx.validasiSopHumas_({...sop,status:'Disetujui'},role('ks','Kepala Sekolah')).status,'Disetujui');
assert.throws(()=>ctx.validasiSopHumas_({...sop,id:'sop2'},role('h','Humas')));
const vs=fs.readFileSync('src/views.js','utf8'),hc=vm.createContext({});vm.runInContext(vs.slice(vs.indexOf('function humasLaporanRows'),vs.indexOf("VIEWS['humas-laporan']")),hc);
assert.equal(hc.humasLaporanRows([{jenis:'Program kerja',tanggal:'2026-12-08'},{jenis:'Buku tamu',tanggal:'2026-12-08'},{jenis:'Program kerja',tanggal:'2026-11-01'}],'2026-12-01','2026-12-31').length,1);

/* Tata Usaha: subbidang, gaji rahasia, pengajuan cuti, formula injection */
ctx.waktu_=()=>'2026-12-09 08:00';
tables.config=[];tables.gaji=[];tables.pegRiwayat=[];
const tu=(id,p)=>({id,peran:p,nama:id});
assert.equal(ctx.subTU_(tu('t1',['TU'])).length,0);
assert.equal(ctx.bolehGaji_(tu('t1',['TU'])),false);
tables.config=[{id:'subTU',value:JSON.stringify({koordinator:'k1',tugas:{t1:['persuratan']}})}];
assert.equal(JSON.stringify(ctx.subTU_(tu('t1',['TU']))),'["persuratan"]');
assert.equal(ctx.subTU_(tu('k1',['TU'])).length,6);
assert.equal(ctx.bolehGaji_(tu('t1',['TU'])),false);
assert.equal(ctx.bolehGaji_(tu('b1',['Bendahara'])),true);
assert.equal(ctx.bolehGaji_(tu('a1',['Admin Sistem'])),false);
const gj={id:'gaji|2026-12|p1',periode:'2026-12',jenis:'gaji',pegawaiId:'p1',data:'{"bersih":1}',status:'Draf',alasan:''};
assert.throws(()=>ctx.validasiTU_('gaji',[gj],tu('t1',['TU'])));
assert.equal(ctx.validasiTU_('gaji',[gj],tu('k1',['TU']))[0].status,'Draf');
assert.throws(()=>ctx.validasiTU_('gaji',[{...gj,status:'Final'}],tu('k1',['TU'])));
assert.equal(ctx.validasiTU_('gaji',[{...gj,status:'Final'}],tu('ks',['Kepala Sekolah']))[0].status,'Final');
tables.gaji=[{...gj,status:'Final'}];
assert.throws(()=>ctx.validasiTU_('gaji',[{...gj,status:'Final',data:'{"bersih":2}'}],tu('ks',['Kepala Sekolah'])));
assert.throws(()=>ctx.validasiTU_('gaji',[{...gj,status:'Final',hapus:'1'}],tu('ks',['Kepala Sekolah'])));
assert.equal(ctx.validasiTU_('gaji',[{...gj,status:'Draf',alasan:'koreksi',data:'{"bersih":2}'}],tu('ks',['Kepala Sekolah']))[0].status,'Draf');
const ct={id:'c1',pegawaiId:'g1',jenis:'cuti',tanggal:'2026-12-10',data:'{}',status:'Diajukan'};
assert.equal(ctx.validasiTU_('pegRiwayat',[ct],tu('g1',['Guru']))[0].status,'Diajukan');
assert.throws(()=>ctx.validasiTU_('pegRiwayat',[{...ct,status:'Disetujui'}],tu('g1',['Guru'])));
assert.throws(()=>ctx.validasiTU_('pegRiwayat',[{...ct,pegawaiId:'g2'}],tu('g1',['Guru'])));
assert.throws(()=>ctx.validasiTU_('pegRiwayat',[{...ct,jenis:'pangkat'}],tu('g1',['Guru'])));
tables.gaji=[{...gj,status:'Final',pegawaiId:'g1'},{...gj,id:'x',pegawaiId:'g2',status:'Final'},{...gj,id:'y',pegawaiId:'g1',status:'Draf'}];
assert.equal(ctx.ambil_(tu('g1',['Guru'])).gaji.length,1);
assert.equal(ctx.ambil_(tu('adm',['Admin Sistem'])).gaji.length,0);
const kb=g.slice(g.indexOf('function keBaris_'),g.indexOf('\n',g.indexOf('function keBaris_')));const kc=vm.createContext({kolom_:()=>['id','a']});vm.runInContext(kb,kc);
assert.equal(kc.keBaris_('x',{id:'1',a:'=IMPORTXML(1)'})[1],"'=IMPORTXML(1)");
assert.equal(kc.keBaris_('x',{id:'1',a:'-5'})[1],'-5');

/* lazy loading: ambil_ hanya membaca tabel yang diminta */
{ const dibaca=[];const asli=ctx.baca_;ctx.baca_=t=>{dibaca.push(t);return asli(t);};
  const d=ctx.ambil_(tu('g1',['Guru']),['rapat']);
  assert.equal(JSON.stringify(Object.keys(d)),'["rapat"]');
  assert.ok(!dibaca.includes('gaji')&&!dibaca.includes('nilai')&&!dibaca.includes('jurnal'));
  assert.ok(ctx.daftarAmbil_.includes('gaji')&&ctx.daftarAmbil_.length>50);
  ctx.baca_=asli; }

/* Document Center: akses dokumen */
{ const d=(o)=>Object.assign({id:'d',pemilik:'u1',akses:'pribadi',kategori:'Lainnya',modul:'',refId:''},o);
  assert.equal(ctx.bolehDok_(d({}),tu('u1',['Guru'])),true);
  assert.equal(ctx.bolehDok_(d({}),tu('u2',['Admin Sistem'])),false);
  assert.equal(ctx.bolehDok_(d({modul:'pegawai',refId:'u3'}),tu('u3',['Guru'])),true);
  assert.equal(ctx.bolehDok_(d({akses:'peran:TU'}),tu('u4',['TU'])),true);
  assert.equal(ctx.bolehDok_(d({akses:'peran:TU'}),tu('u5',['Guru'])),false);
  assert.equal(ctx.bolehDok_(d({akses:'peran:TU',kategori:'Keuangan'}),tu('u4',['TU'])),false);
  ctx.PERAN=['Guru','TU','Kepala Sekolah']; assert.equal(ctx.aksesDok_('peran:TU,Hacker'),'peran:TU'); assert.equal(ctx.aksesDok_('x'),'pribadi');
  tables.dokumen=[d({fileId:'rahasia'})]; assert.equal(ctx.ambil_(tu('u1',['Guru']),['dokumen']).dokumen[0].fileId,undefined); }

/* Smart Workflow: transisi diperiksa server */
{ tables.alur=[];tables.config=[];ctx.PERAN=['Guru','TU','Kepala Sekolah','Sarpras','Bendahara','Kesiswaan','Kurikulum','Admin Sistem'];
  const baru=ctx.validasiAlur_([{id:'a1',jenis:'Pengadaan / perbaikan barang',judul:'Proyektor',isi:'rusak',status:'Diajukan',tahap:'5'}],tu('g1',['Guru']))[0];
  assert.equal(baru.status,'Diajukan');assert.equal(baru.tahap,'0');assert.equal(baru.pengaju,'g1');
  tables.alur=[baru];
  assert.throws(()=>ctx.validasiAlur_([{...baru,status:'Diajukan',tahap:'1'}],tu('b1',['Bendahara'])));
  assert.throws(()=>ctx.validasiAlur_([{...baru,status:'Revisi',catatan:''}],tu('s1',['Sarpras'])));
  const t1=ctx.validasiAlur_([{...baru,status:'Diajukan',tahap:'1'}],tu('s1',['Sarpras']))[0];assert.equal(t1.tahap,'1');assert.equal(t1.status,'Diajukan');
  tables.alur=[t1];const t2=ctx.validasiAlur_([{...t1,status:'Diajukan',tahap:'2'}],tu('b1',['Bendahara']))[0];
  tables.alur=[t2];const t3=ctx.validasiAlur_([{...t2,status:'Disetujui'}],tu('k1',['Kepala Sekolah']))[0];assert.equal(t3.status,'Disetujui');
  tables.alur=[t3];assert.throws(()=>ctx.validasiAlur_([{...t3,status:'Revisi',catatan:''}],tu('k1',['Kepala Sekolah'])));
  assert.throws(()=>ctx.validasiAlur_([{...t3,judul:'ubah'}],tu('g1',['Guru'])));
  assert.throws(()=>ctx.validasiAlur_([{...t3,hapus:'1'}],tu('g1',['Guru'])));
  assert.equal(ctx.validasiAlur_([{...t3,status:'Arsip'}],tu('g1',['Guru']))[0].status,'Arsip');
  assert.equal(JSON.parse(ctx.validasiAlur_([{...t3,status:'Revisi',catatan:'harga salah'}],tu('k1',['Kepala Sekolah']))[0].riwayat).length,5); }

(async()=>{let response={ok:false,error:'denied'};const q=vm.createContext({S:{as:''},Q:{siswa:{a:{id:'a'}}},flushing:false,TOLAK:{},panelTolak:()=>{},setSync:()=>{},scheduleFlush:()=>{},toast:()=>{},LS:{set:()=>true},qKey:()=>'',pending:()=>1,api:async()=>response});vm.runInContext(c.slice(c.indexOf('function dapatDikirim('),c.indexOf('function setSync(')),q);await q.flush();assert.equal(q.Q.siswa.a.id,'a');assert.equal(q.TOLAK.siswa,'denied');response={ok:true,n:1};await q.flush();assert.equal(q.Q.siswa.a.id,'a','tidak dikirim ulang sebelum diputuskan');q.TOLAK={};response={ok:true,n:0};await q.flush();assert.equal(q.Q.siswa.a.id,'a');response={ok:true,n:1};await q.flush();assert.equal(Object.keys(q.Q.siswa).length,0);console.log('107 pemeriksaan regresi: lulus');})().catch(e=>{console.error(e);process.exitCode=1});

/* Pengurus OSIS (siswa): login NIS + PIN, data terbatas, hanya catat jenis OSIS hari ini sebagai Draft */
{ const hari='2026-12-10', T={siswa:[{id:'s1',nis:'1234',nisn:'0099',nama:'Siswa Satu',kelas:'7A',ortu:'RAHASIA',hpOrtu:'0812',alamat:'Jl. X',hapus:''}],akunOsis:[{id:'os1',siswaId:'s1',pinHash:'os1#246810',aktif:'1',hapus:''}],
    config:[{id:'tp',value:'2026/2027'},{id:'menuAtur',value:'{}'},{id:'tatib',value:'{}'}],rombel:[{id:'r7',nama:'7A',tp:'2026/2027',waliId:'w',hapus:''}],anggota:[],tatib:[{id:'x',pencatat:'Guru Lain',tanggal:hari,jenis:'Terlambat datang'},{id:'y',pencatat:'Siswa Satu (OSIS)',tanggal:hari,jenis:'Terlambat datang'}],bk:[{id:'b'}]};
  const o=vm.createContext({baca_:t=>T[t]||[],bersih_:r=>({...r}),hash_:(id,pin)=>id+'#'+pin,TZ:'Asia/Jakarta',Utilities:{formatDate:(d,z,f)=>f==='yyyy-MM-dd'&&Math.abs(Date.now()-d)<6e4?hari:'2026-11-26'}});
  vm.runInContext(g.slice(g.indexOf('/* ===== Akun pengurus OSIS'),g.indexOf('/** Simpan/perbarui pegawai'))+g.slice(g.indexOf('function tanggalSah_'),g.indexOf('function validasiSarpras_')),o);
  const masukOsis=(no,pin)=>(o.calonOsis_(no).find(c=>c.hash===o.hash_(c.id,pin))||{}).user||null;
  assert.equal(masukOsis('1234','000000'),null); assert.equal(masukOsis('9999','246810'),null);
  const os=masukOsis('0099','246810'); assert.deepEqual([os.nama,os.peran[0],os.osis],['Siswa Satu (OSIS)','Pengurus OSIS',true]);
  T.akunOsis[0].aktif='0'; assert.equal(masukOsis('1234','246810'),null); T.akunOsis[0].aktif='1';
  const D=o.dataOsis_(os); assert.deepEqual(Object.keys(D).sort(),['anggota','config','rombel','siswa','tatib']);
  assert.equal(D.siswa[0].hpOrtu,undefined); assert.equal(D.siswa[0].alamat,undefined); assert.equal(D.siswa[0].ortu,undefined);
  assert.deepEqual(D.tatib.map(x=>x.id),['y']); assert.ok(!D.config.some(c=>c.id==='menuAtur'));
  const c={id:'tbN',tp:'2026/2027',tanggal:hari,siswaId:'s1',kelas:'7A',jenis:'Terlambat datang',poin:'2',status:'Draft'};
  assert.equal(o.validasiKesiswaan_('tatib',[c],os)[0].pencatat,'Siswa Satu (OSIS)');
  assert.throws(()=>o.validasiKesiswaan_('tatib',[{...c,jenis:'Berkelahi',poin:'50'}],os));
  assert.throws(()=>o.validasiKesiswaan_('tatib',[{...c,tanggal:'2026-12-01'}],os));
  assert.throws(()=>o.validasiKesiswaan_('tatib',[{...c,status:'Terverifikasi'}],os));
  assert.throws(()=>o.validasiKesiswaan_('tatib',[{...c,poin:'40'}],os));
  assert.throws(()=>o.validasiKesiswaan_('prestasi',[{...c,lomba:'x'}],os));
  assert.ok(/siapa\.osis[\s\S]{0,400}upsert'[\s\S]{0,40}tatib/.test(g),'aksi pengurus OSIS dibatasi di handle_'); }
