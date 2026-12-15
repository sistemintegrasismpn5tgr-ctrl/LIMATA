"""Uji poster jadwal per guru memakai data contoh."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import os,shutil
root=Path(__file__).resolve().parents[1]
url='http://localhost/index.html'
hook="""
window.ujiPoster=()=>{
 const tp='2026/2027',sem='Ganjil',guruId='g',mapelId='ipa',x={tp,sem,guruId,mapelId};
 const per=Object.fromEntries(HARI_ALL.map(h=>[h,{jp:h==='Jumat'?5:9}]));
 const jadwal=[];
 for(const [hari,kelas] of [['Selasa','IIIJJ  HH'],['Rabu','JJJHHH'],['Kamis','    II']])
   Array.from(kelas).forEach((r,i)=>{if(r!==' ')jadwal.push({...x,hari,jam:String(i+1),rombelId:r})});
 Object.assign(S,{id:'k',nama:'Kurikulum',peran:['Kurikulum'],d:{
 config:[{id:'tp',value:tp},{id:'sem',value:sem},{id:'jadwalWaktu',value:JSON.stringify({per})}],
 users:[{id:guruId,nama:'Guru Contoh, S.Pd.'},{id:'b',nama:'Guru Dua'}],siswa:[],kalender:[],
 rombel:['I','J','H'].map(id=>({id,nama:'9'+id,tp})),mapel:[{id:'ipa',nama:'IPA'},{id:'m',nama:'Matematika',kode:'MTK'}],
 tugas:[{...x,jp:15},{...x,guruId:'b',jp:1}],jadwal:[...jadwal,{...jadwal[0],guruId:'b',mapelId:'m'}, {...jadwal[1],guruId:'b'}]}});
 LS.set('jdTab','guru');LS.set('jdG','g');history.replaceState(null,'','#jadwal');startApp();
};
"""
html=(root/'index.html').read_text().replace('}</script>',hook+'}</script>')
def route(r):
    if r.request.url==url:return r.fulfill(body=html,content_type='text/html')
    if r.request.url.startswith('http://localhost/assets/'):return r.fulfill(path=root/'assets'/r.request.url.split('/')[-1])
    r.abort()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    p=browser.new_page()
    p.set_default_timeout(3000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.route('**/*',route)
    q=p.locator
    for w in [1280,390,320]:
        p.set_viewport_size({'width':w,'height':900})
        p.goto(url)
        p.evaluate('localStorage.clear();ujiPoster()')
        expect(q('#psPNG')).to_be_enabled()
        expect(q('#psInfo')).to_contain_text('Sains · 15 JP')
        assert p.evaluate('document.fonts.check("24px PosterLima")')
        assert p.evaluate('document.body.scrollWidth<=innerWidth'),w
        with p.expect_download() as dl:q('#psPNG').click()
        if w==1280 and os.getenv('POSTER'):dl.value.save_as(os.environ['POSTER'])
        q('#psPrint').click()
        expect(q('#pv .rp-page.land img')).to_have_count(1)
        q('#pvC').click()
        q('#jdG').select_option('b')
        expect(q('#psInfo')).to_contain_text('2 JP')
        q('#psMapel').select_option('m')
        expect(q('#psInfo')).to_contain_text('Matematika · 1 JP')
        for v in q('#psTema option').all_text_contents()[1:]:
            q('#psTema').select_option(v)
            expect(q('#psInfo')).to_contain_text('Tema '+v)
        assert not errors,errors
        print(w,'OK')
