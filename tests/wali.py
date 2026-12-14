"""Kendali kelas dengan data fiktif dan Chromium lokal."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright, expect

hook = """
window.start=role=>{
  Object.assign(S,{id:'w',peran:[role],d:{lapWali:[],siswa:[],rombel:[]}});
  api=async()=>({ok:true,data:{
    today:'2026-12-14',tp:tpAktif(),sem:semAktif(),kelas:[{id:'r',nama:'7A'}],
    siswa:[{id:'a',nama:'Ayu Uji',kelas:'7A',nis:'01'},{id:'b',nama:'Budi Uji',kelas:'7A',nis:'02'}],
    nilai:[{rid:'r',nama:'IPA',kol:[{j:'SLM'}],v:{a:[62]}}],
    presensi:[{siswaId:'a',status:'A'}],tatib:[],prestasi:[],
    bina:[{siswaId:'a',kategori:'Rujukan BK',status:'Direncanakan',oleh:'w'}]
  }});
  const main=document.createElement('main');document.body.prepend(main);VIEWS.lapwali(main);
};
"""
url='http://localhost/index.html'
html=(Path(__file__).resolve().parents[1]/'index.html').read_text().replace('}</script>',hook+'}</script>')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    page=browser.new_page()
    page.set_default_timeout(3000)
    page.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html') if r.request.url==url else r.abort())
    q=page.locator
    for w in (390,1280):
        page.set_viewport_size(dict(width=w,height=850))
        page.goto(url)
        page.evaluate("start('Wali Kelas')")
        q('#waliOpen').click()
        expect(q('#wkList')).to_contain_text('Belum ada nilai')
        q('#wkOnly').check()
        expect(q('[data-wk]')).to_have_count(1)
        q('[data-wk]').click()
        for word in ('IPA · 62','Rujukan BK','Konfirmasi ketidakhadiran'):
            expect(q('#wkInfo')).to_contain_text(word)
        if w==390:
            q('#wkNew').click()
            expect(q('#dlgBody')).to_contain_text('Ayu Uji')
            q('#ksbK').select_option('Rujukan BK')
        else:
            q('#wkPrint').click()
            expect(q('#pv')).to_contain_text('PERKEMBANGAN KELAS 7A')
            expect(q('#pv')).not_to_contain_text('Ayu Uji')
    page.goto(url)
    page.evaluate("start('BK')")
    expect(q('#waliOpen')).to_have_count(0)
    browser.close()
    print('Kendali kelas lulus di ponsel dan desktop')
