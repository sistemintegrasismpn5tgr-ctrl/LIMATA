"""Uji alur pemantauan dan pembinaan dengan data lokal."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright, expect

url='http://localhost/index.html'
hook="""
window.uji=(role,monitor)=>{
 const today=todayISO(),el=document.createElement('main');
 document.body.prepend(el);
 Object.assign(S,{id:'petugas',peran:[role],d:{config:[],siswa:[
   {id:'a',nama:'Ayu Uji',kelas:'7A'},{id:'b',nama:'Budi Uji',kelas:'8B'}]}});
 const row={tp:tpAktif(),tanggal:today,kategori:'Kehadiran',pj:'Wali',status:'Direncanakan',oleh:'lain'};
 S.d.ksBina=[
   {...row,id:'kbn1',siswaId:'a',kelas:'7A',target:today},
   {...row,id:'kbn2',siswaId:'b',kelas:'8B',target:'2020-01-01',kategori:'Rujukan BK',pj:'Tim'},
   {...row,id:'kbn3',siswaId:'b',kelas:'8B',target:'2020-01-01',status:'Selesai'}];
 S.d.presensi=S.d.siswa.map(s=>({siswaId:s.id,kelas:s.kelas,tanggal:today,status:'A'}));
 (monitor?ksMonitor:ksBina)(el);
};
"""
html=(Path(__file__).resolve().parents[1]/'index.html').read_text().replace('}</script>',hook+'}</script>')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    page=browser.new_page()
    page.set_default_timeout(3000)
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html') if r.request.url==url else r.abort())
    q=page.locator
    def load(role='Kesiswaan',monitor=False):
        page.goto(url)
        page.evaluate('args=>uji(...args)',[role,monitor])
    for width in (390,1280):
        page.set_viewport_size(dict(width=width,height=850))
        load()
        q('#ksb-due').select_option('Terlewat')
        expect(q('[data-ksb]')).to_have_count(1)
        expect(q('#ksbList')).to_contain_text('Rujukan BK')
        q('#ksb-kelas').select_option('7A')
        expect(q('#ksbP')).to_be_disabled()
        q('#ksbReset').click()
        q('#ksbFind').fill('ayu')
        q('#ksbSum').click()
        expect(q('#pv')).to_contain_text('7A')
        for name in ('Ayu Uji','Budi Uji','8B'):
            expect(q('#pv')).not_to_contain_text(name)
        load(monitor=True)
        q('#ksmAmb').fill('1')
        q('#ksmAmb').blur()
        expect(q('#ksmRepeat button').filter(has_text='Pantau')).to_have_count(1)
        q('#ksmRepeat button').filter(has_text='Pantau').click()
        expect(q('#dlgBody')).to_contain_text('Budi Uji')
        expect(q('#ksbK')).to_have_value('Kehadiran')
    load('Kepala Sekolah')
    expect(q('[data-ksb]')).to_have_count(0)
    expect(q('#ksbNew')).to_have_count(0)
    assert not errors,errors
    browser.close()
    print('Kesiswaan: filter, tenggat, cetak, peran dan pembinaan dari piket lulus')
