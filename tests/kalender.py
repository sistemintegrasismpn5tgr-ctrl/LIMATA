"""Kalender sekolah dan nasional dengan data lokal fiktif."""
from pathlib import Path
import os,shutil
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
lib=Path(os.getenv('XLSX_JS',root.parent/'xlsx.js'))
url='http://localhost/index.html'
hook="""
window.ujiKal=()=>{
 const tp='2026/2027',sem='Ganjil';
 Object.assign(S,{id:'k',nama:'Kurikulum',peran:['Kurikulum'],d:{
   config:[{id:'tp',value:tp},{id:'sem',value:sem}],users:[],siswa:[],rombel:[],kalender:[],
   jadwal:[{tp,sem,hari:'Jumat',guruId:'g',mapelId:'m',jam:1}],pengganti:[],absenGuru:[],konfirmasiJP:[]}});
 api=async()=>({ok:true});
 saveFile=async(n,b)=>{window.exported=XLSX.read(await b.arrayBuffer()).SheetNames};
 Object.assign(window,{hariNasional_,hariLibur,hariKerja,jpSlots,slotGuru,agendaKalender,
   bulan:m=>{LS.set('kalM',m);render()}});
 history.replaceState(null,'','#kalender');
 startApp();
};
"""
html=(root/'index.html').read_text().replace('}</script>',hook+'}</script>')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    p=browser.new_page()
    p.set_default_timeout(3500)
    p.clock.set_fixed_time('2026-12-14T09:10:00Z')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html') if r.request.url==url else r.fulfill(path=lib,content_type='text/javascript') if 'xlsx' in r.request.url else r.abort())
    q=p.locator
    for width in (1280,390,320):
        p.set_viewport_size({'width':width,'height':960})
        p.goto(url)
        p.evaluate('localStorage.clear();ujiKal()')
        expect(q('#kaTotal')).to_have_text('22 hari efektif · 9 hari libur')
        assert p.evaluate('document.body.scrollWidth<=innerWidth')
        if os.getenv('KAL_PREVIEW'): q('.sheet:has(#kaTotal)').screenshot(animations='disabled',path=f'{os.environ["KAL_PREVIEW"]}{width}.png')
        for y,n in [(2026,17),(2027,18)]:
            assert p.evaluate(f"hariNasional_({y}).filter(a=>a.jenis==='Libur nasional').length")==n
            assert p.evaluate(f"hariNasional_({y}).filter(a=>a.jenis==='Cuti bersama').length")==8
        assert p.evaluate("hariKerja('2026-12-19',true) && !hariKerja('2026-12-19',false)")
        assert p.evaluate("!jpSlots('2026-12-25').length && !slotGuru('g','2026-12-25').length && slotGuru('g','2026-12-18').length===1")
        assert p.evaluate("agendaKalender('2026-12-29','2027-01-05').some(a=>a.mulai==='2027-01-05')")
        for d in (19,20,25):
            expect(q(f'.kaOff[data-tgl="2026-12-{d}"]')).to_be_visible()
        q('[data-tgl="2026-12-24"]').click()
        expect(q('#kaDetail')).to_contain_text('Hari efektif · Cuti bersama · Natal')
        expect(q('[data-kh]')).to_have_count(0)
        q('#kaNm').fill('Libur sekolah')
        q('#kaJ').select_option('Libur')
        q('#kaGo').click()
        expect(q('#kaTotal')).to_have_text('21 hari efektif · 10 hari libur')
        q('#kaX').click()
        p.wait_for_function("window.exported?.join() === 'Kalender,Nasional 2026'")
        q('#kaN').click()
        expect(q('.kaOff[data-tgl="2027-01-05"]')).to_contain_text('Isra Mikraj')
        p.evaluate("bulan('2026-03')")
        expect(q('#kaTotal')).to_have_text('21 hari efektif · 10 hari libur')
        p.evaluate("bulan('2026-10')")
        q('[data-tgl="2026-10-28"]').click()
        expect(q('#kaDetail')).to_contain_text('Hari efektif · Peringatan · Hari Sumpah Pemuda')
        p.evaluate("bulan('2028-05')")
        expect(q('body')).to_contain_text('Hitungan sementara')
        assert not errors,errors
        print(width,'OK')
