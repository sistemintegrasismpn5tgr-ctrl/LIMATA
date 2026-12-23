"""Tahap 4–8, Chromium lokal dengan data fiktif."""
import os,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
lib=Path(os.getenv('XLSX_JS',root.parent/'xlsx.js'))
url='http://localhost/index.html'
hook="""
window.kurUji=()=>{
 const tp='2026/2027',sem='Ganjil',tanggal=todayISO(),rombelId='r',mapelId='m';
 const x={tp,sem,rombelId,mapelId,guruId:'a',hari:'Senin',jam:'1',jp:1};
 const users=['a','b','c','d','e','f'].map(id=>({nama:'Guru '+id,id,jenis:'Guru'}));
 const students=[{id:'s',nama:'Murid',kelas:'7E'}];
 Object.assign(S,{id:'k',nama:'Kurikulum',peran:['Kurikulum'],d:{
   config:[{id:'tp',value:tp},{id:'sem',value:sem},{id:'supAspek',value:'["Rencana","Evaluasi"]'}],
   siswa:students,users,rombel:[{id:'r',nama:'7E',tp}],mapel:[{id:'m',nama:'IPA',kode:'IPA'}],
   jadwal:[x,{...x,rombelId:'z',guruId:'c'}],tugas:[x,{...x,guruId:'d'},{...x,guruId:'e'}],
   pengganti:[{...x,rombelId:'z',tanggal,penggantiId:'b',id:tanggal+'|z|1'},
     {...x,tanggal:'2026-12-10',penggantiId:'d',id:'2026-12-10|r|1'}],
   konfirmasiJP:[{...x,tanggal,guruId:'b',rombelId:'z',id:tanggal+'|z|1',absen:'[]'}],
   absenGuru:[{tanggal,guruId:'a'}],presensi:[{tanggal,siswaId:'s',status:'S'},{tanggal:'2026-05-01',siswaId:'s',status:'A'}],
   nilai:[{id:nlId('r','m'),data:JSON.stringify({kol:[{n:'Pengukuran',j:'SLM'}],v:{s:[87]}})}],
   supervisi:[{id:'sp1',tp,sem,guruId:'b',tanggal:'2026-12-01',status:'Terjadwal',skor:'[]'}],
   perangkat:[],kalender:[],tt:[],jurnal:[],presMapel:[]}});
 api=async(a,p)=>a==='raporBaca'?{ok:true,students,rows:[],version:''}:{ok:true,n:p?.rows?.length};
 saveFile=async(n,b)=>{window.exported=XLSX.read(await b.arrayBuffer()).SheetNames};
 window.cekNotif=()=>{
   const lama=S.id;S.id='e';
   S.d.pengganti.push({...x,tanggal,penggantiId:'e',id:'baru',ket:'Halaman 25'});
   const isi=hitungNotif().find(n=>n.id==='ganti|baru').ket;
   S.d.pengganti.pop();S.id=lama;return isi;
 };
 window.cekKandidat=()=>kurKandidat(tanggal,x).map(a=>a.g.id);
 window.blokUji=()=>{
   users.forEach((u,i)=>u.nama=['Anisa','Bima','Citra','Dian','Eka','Farah'][i]+' Contoh');
   S.d.absenGuru[0].status='Izin';
   S.d.rombel.push({tp,id:'r2',nama:'8B'});
   S.d.jadwal.push({...x,jam:'2'},{...x,jam:'2',guruId:'e',rombelId:'z'},
     {...x,jam:'4',rombelId:'r2'},{...x,jam:'5',rombelId:'r2'});
   S.d.pengganti.push({...x,tanggal,id:tanggal+'|r|1',tugas:'Ya',ket:'LKS 25'});
   window.hasilBlok=()=>[jamKosong(tanggal),pgHari(tanggal).filter(p=>p.rombelId==='r').map(p=>[p.penggantiId,p.ket]),jpSlots(tanggal).filter(p=>p.guru==='d').length];
   window.cekGanti=()=>{S.d.absenGuru.push({tanggal,guruId:'d',status:'Sakit'});render()};
   window.bacaSaja=()=>{S.peran=['Wali Kelas'];pkGuru($('#pkB'),tanggal,false)};
   window.cekLibur=()=>{S.d.kalender.push({jenis:'Libur',mulai:tanggal,nama:'Libur uji'});const n=pkRencana(tanggal).grup.length;S.d.kalender.pop();return n};
   pilih('jadwal','jdTab','induk');
 };
 window.cekBentrok=()=>{S.d.jadwal.push({...x,guruId:'b'});const pesan=kurBentrok();S.d.jadwal.pop();return pesan};
 window.pilih=(k,tab,v)=>{if(tab)LS.set(tab,v);history.replaceState(null,'','#'+k);render()};
 startApp();
};
"""
html=(root/'index.html').read_text().replace('}</script>',hook+'}</script>')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    p=browser.new_page()
    p.set_default_timeout(3500)
    p.clock.set_fixed_time('2026-12-14T09:10:00Z')
    p.on('pageerror',lambda e:print('JS',e))
    p.on('dialog',lambda d:d.accept())
    p.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html') if r.request.url==url else r.fulfill(path=lib,content_type='text/javascript') if 'xlsx' in r.request.url else r.abort())
    q=p.locator
    for width in (1280,390):
        p.set_viewport_size({'width':width,'height':900})
        p.goto(url)
        p.evaluate('localStorage.clear();kurUji()')
        assert p.evaluate('cekKandidat()')==['e','d','f']
        assert len(p.evaluate('cekBentrok()'))==1
        pesan=p.evaluate('cekNotif()')
        assert all(k in pesan for k in ('7E','IPA','Halaman 25','Jam ke-1'))
        p.evaluate("pilih('piket','pkTab','guru')")
        expect(q('[data-pp] option').nth(1)).to_contain_text('Guru e')
        p.evaluate("pilih('perangkat')")
        q('[aria-label="Cari guru"]').fill('Guru b')
        expect(q('#view tbody tr:visible')).to_have_count(1)
        q('#view tbody tr:visible [data-pa]').first.check()
        expect(q('#view tbody tr:visible [data-pa]').first).to_be_checked()
        p.evaluate("pilih('supervisi')")
        q('[aria-label="Status supervisi"]').select_option('Terlewat')
        q('[data-sv]').first.click()
        q('#spSel').click()
        expect(q('#spSel')).not_to_be_checked()
        q('#spC').fill('Pertahankan')
        q('#spT').fill('Kunjungi')
        q('[data-sk="0"]').select_option('4')
        q('[data-sk="1"]').select_option('3')
        q('#spSel').check()
        expect(q('#spC')).to_have_value('Pertahankan')
        expect(q('#spT')).to_have_value('Kunjungi')
        p.evaluate("pilih('jadwal','jdTab','laporan')")
        q('#kuMulai').fill('2026-12-14')
        assert q('#kuHasil tbody tr').nth(1).locator('td').all_text_contents()[1:5]==['0','1','1','1']
        q('#kuX').click()
        p.wait_for_function('window.exported?.length===3')
        q('#kuP').click()
        expect(q('#pv .rp-page').first).to_contain_text('Guru b')
        q('#pvC').click()
        p.evaluate("pilih('nilai','nlTab','rapor')")
        q('#rs-izin').fill('3')
        q('#rsIsi').click()
        expect(q('#kuPreview')).to_contain_text('IPA 87')
        q('#kuIsi').click()
        expect(q('[aria-label="Nilai 1"]')).to_have_value('87')
        expect(q('#rs-sakit')).to_have_value('1')
        expect(q('#rs-izin')).to_have_value('3')
        expect(q('#rs-alpa')).to_have_value('')
        q('#rsUndo').click()
        expect(q('[aria-label="Nilai 1"]')).to_have_value('')
        expect(q('#rs-izin')).to_have_value('3')
        print('Kurikulum lulus',width)
    for width in (1280,390,320):
        p.set_viewport_size({'width':width,'height':900})
        p.goto(url)
        p.evaluate('localStorage.clear();kurUji();blokUji()')
        q('#jiPiket').click()
        expect(q('.pkBlok')).to_have_count(2)
        expect(q('.pkBlok').first).to_contain_text('JP 1–2')
        expect(q('#pkPanel')).to_contain_text('1 JP hanya tugas')
        assert p.evaluate('cekLibur()')==0
        calon=q('[data-blok="0"]')
        assert calon.locator('option').evaluate_all('a=>a.map(x=>x.value)')==['','d','f']
        calon.select_option('d')
        assert q('#pkPanel').evaluate('e=>e.scrollWidth<=e.clientWidth')
        if os.getenv('PIKET_PREVIEW') and width!=320:
            q('#pkPanel').screenshot(style='aside{visibility:hidden!important}',path=root/'docs'/('piket-'+str(width)+'.png'))
        q('[data-tunjuk="0"]').click()
        expect(q('#pkPanel')).to_contain_text('2 JP dengan pengganti')
        assert p.evaluate('hasilBlok()')==[2,[['d','LKS 25'],['d','']],2]
        p.evaluate('cekGanti()')
        expect(q('#pkPanel')).to_contain_text('2 JP perlu diperiksa')
        assert p.evaluate('hasilBlok()')[0]==3
        q('[data-blok="0"]').select_option('f')
        q('[data-tunjuk="0"]').click()
        assert p.evaluate('hasilBlok()')[1]==[['f','LKS 25'],['f','']]
        p.evaluate('bacaSaja()')
        expect(q('[data-tunjuk]')).to_have_count(0)
        print('Pengganti lulus',width)
    browser.close()
