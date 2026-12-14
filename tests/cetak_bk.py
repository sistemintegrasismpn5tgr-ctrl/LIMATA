"""Uji cetak lokal. Memerlukan playwright, pymupdf dan Chromium."""
from pathlib import Path
import shutil
import fitz
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
index = 'http://localhost/index.html'
html = (root / 'index.html').read_text().replace('}</script>', 'window.uji={bkdPrint,BKD_JENIS};}</script>')
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page()
    def local(route):
        url = route.request.url
        if url == index:
            route.fulfill(body=html, content_type='text/html')
        elif url.startswith('http://localhost/assets/'):
            route.fulfill(path=root / 'assets' / url.split('/')[-1])
        else:
            route.abort()
    page.route('**/*', local)
    page.goto(index)
    page.evaluate('window.print=()=>{}')
    cases = [(j,'Contoh hasil klarifikasi.') for j in page.evaluate('uji.BKD_JENIS')]
    cases += [('SP 1', ('W'*73+'\n')*12), ('SP 2','Perlu pemantauan. '*90),
              ('SP 3','X'*3000)]
    for i, (jenis, isi) in enumerate(cases,1):
        page.evaluate("""([jenis,isi,i])=>uji.bkdPrint({jenis, nama:'Siswa Fiktif',kelas:'8A',
          id:'DRAF-01',nomor:i==11?'':'UJI-01',tanggal:'2026-12-14',status:'Draf',tujuan:'TU',
          ringkasan:isi,tindakan:'Evaluasi pekan depan.'})""", [jenis,isi,i])
        page.locator('#pvP').evaluate('b=>b.click()')
        page.wait_for_selector('body.pr')
        n = page.locator('#printArea .rp-page').count()
        pdf = page.pdf(prefer_css_page_size=True)
        doc = fitz.open(stream=pdf,filetype='pdf')
        assert n == len(doc)
        for k, sheet in enumerate(doc,1):
            w,h = (v*25.4/72 for v in (sheet.rect.width,sheet.rect.height))
            assert abs(w-215)<1 and abs(h-330)<1
            body = sheet.get_text()
            assert f'Halaman {k}/{n}' in body and 'DRAF' in body
            assert ('DRAF-01' if i==11 else 'UJI-01') in body
            assert sheet.get_images()
        full = ''.join(p.get_text() for p in doc)
        token = {10:'W',11:'pemantauan.',12:'X'}.get(i,isi)
        assert full.count(token) == isi.count(token)
        assert full.count('Evaluasi pekan depan.') == 1 and 'Format rancangan' in full
        print(jenis,n,'halaman')
        page.evaluate("window.dispatchEvent(new Event('afterprint'))")
        doc.close()
    browser.close()
