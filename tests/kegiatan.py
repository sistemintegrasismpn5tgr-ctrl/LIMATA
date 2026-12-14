"""Agenda dan evaluasi Kesiswaan dengan data fiktif, tanpa akses jaringan."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright,expect

url='http://localhost/index.html'
hook="""
window.start=(role,mode)=>{
 const el=document.createElement('main'); document.body.prepend(el);
 Object.assign(S,{peran:[role],id:'k',d:{config:[],users:[],siswa:[]}});
 const tp=tpAktif(),ex={ekskulId:'e',tp};
 Object.assign(S.d,{
   ksAgenda:[{id:'kag1',tp,judul:'Pentas',tanggal:'2026-10-03',jenis:'OSIS',sumber:'p',status:'Rencana',target:'30',lokasi:'Aula',pj:'Uji',anggaran:'0'}],
   alur:[{id:'al',jenis:'Izin kegiatan siswa',judul:'Pentas',status:'Disetujui'}],
   proker:[{tp,id:'p',nama:'Festival',sekbid:'Seni',anggaran:'10000',status:'Selesai',pj:'Tim'}],
   ekskul:[{id:'e',nama:'Tari',pembinaId:'k',tempat:'Aula'}],
   anggotaEks:[{...ex,siswaId:'s1'},{...ex,siswaId:'s2',nilai:'Baik'}],
   presEks:[{...ex,tanggal:'2026-08-02',hadir:'s1,s1'},{...ex,tanggal:'2025-08-02',hadir:'s2'}],
   prestasi:[{tp,tingkat:'Provinsi',status:'Terverifikasi',siswaId:'s1'},{tp,tingkat:'Nasional',status:'Draft'}]});
 api=async(action,p)=>{window.simpan=p.row;window.sent={action,p};return {ok:false,error:'Simulasi'};};
 (mode==='agenda'?ksAgenda:ekEvaluasi)(el);
};
"""
html=(Path(__file__).resolve().parents[1]/'index.html').read_text().replace('}</script>',hook+'}</script>')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    page=browser.new_page()
    page.set_default_timeout(2500)
    q=page.locator
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html') if r.request.url==url else r.abort())
    def load(role,mode):
        page.goto(url)
        page.evaluate('args=>start(...args)',[role,mode])
    for width in (390,1280):
        page.set_viewport_size(dict(width=width,height=850))
        load('Kesiswaan','agenda')
        q('#kaNew').click()
        q('#agjenis').select_option('OSIS')
        q('#agsumber').select_option('p')
        expect(q('#agjudul')).to_have_value('Festival')
        q('#aglokasi').fill('Rumah seni')
        q('#agtarget').fill('12')
        q('#ksfSave').click()
        assert page.evaluate('simpan.target')=='12'
        q('#ksfClose').click()
        q('[data-ag]').click()
        q('#kaAsk').click()
        expect(q('#faJ')).to_have_value('Izin kegiatan siswa')
        expect(q('#faT')).to_have_value('Pentas')
        q('#faOk').click()
        assert page.evaluate('sent.action')=='ksAgendaIzin'
        assert page.evaluate('sent.p.id')=='kag1'
        load('Kepala Sekolah','agenda')
        expect(q('#kaNew')).to_have_count(0)
        q('#kaP').click()
        expect(q('#pv')).to_contain_text('Pentas')
        load('Kesiswaan','evaluasi')
        assert q('main table').first.locator('tbody td').all_text_contents()[2:]==['2','1','1','1','1']
        expect(q('main').first).to_contain_text('Provinsi')
        expect(q('main').first).not_to_contain_text('Nasional')
        expect(q('main').first).to_contain_text('Seni')
        load('Guru','evaluasi')
        expect(q('main table')).to_have_count(1)
    assert not errors,errors
    browser.close()
    print('Agenda, formulir izin, rekap OSIS, ekskul dan prestasi lulus')
