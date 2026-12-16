"""Sepuluh peran memakai satu Code.gs lokal, seluruh trafik eksternal diblokir."""
from pathlib import Path
import json, re, shutil, subprocess
from playwright.sync_api import sync_playwright,expect

root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=html.replace('}</script>','window.siapUji=()=>!sedangMuat()&&!pending()&&!flushing;}</script>')
html,n=re.subn(r'const API_URL = "[^"]*"', 'const API_URL = "/uji"', html)
assert n==1
url='http://localhost/'
server=subprocess.Popen(['node',str(root/'tests/penerimaan.cjs')],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
def route(r):
    if r.request.url==url:
        return r.fulfill(body=html,content_type='text/html')
    if r.request.url==url+'uji':
        server.stdin.write(r.request.post_data+'\n')
        server.stdin.flush()
        data=json.loads(server.stdout.readline())
        assert data['ok'] or data.get('wajib'),data.get('error')
        return r.fulfill(json=data)
    return r.abort()
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        def login(name,width):
            p=browser.new_page(viewport={'width':width,'height':900},timezone_id='Asia/Jakarta',service_workers='block')
            p.set_default_timeout(15000)
            p.clock.install(time='2026-12-14T02:10:00Z')
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.route('**/*',route)
            p.goto(url)
            p.select_option('#iUser',label=name)
            p.fill('#iPin','482951')
            p.click('#fLogin .pri')
            expect(p.locator('#app')).to_be_visible()
            return p
        kasus={
            'Admin Sistem':['piket','jadwal'],
            'Kurikulum':['jadwal','piket'],
            'Guru':['jurnal','jadwal'],
            'Wali Kelas':['piket','lapwali'],
            'BK':['bk','piket'],
            'Sarpras':['sarpras'],
            'Kesiswaan':['kesiswaan','ekskul','piket'],
            'Humas':['surat-humas'],
            'TU':['surat-tu','surat-humas'],
            'Kepala Sekolah':['jadwal','sarpras','surat-tu','surat-humas']
        }
        for i,(peran,menu) in enumerate(kasus.items()):
            errors=[]
            p=login('Simulasi '+peran,390 if i%2 else 1366)
            q=p.locator
            def siap():
                p.wait_for_function('window.siapUji()')
                expect(q('#view')).not_to_contain_text('Terjadi kesalahan')
                assert len(q('#view').inner_text().strip())>20,peran
                assert not errors,(peran,errors)
            siap()
            if peran=='Guru':
                for rahasia in ('bk','surat-humas','surat-tu'):
                    expect(q('#nav a[data-k="'+rahasia+'"]')).to_have_count(0)
                p.evaluate("location.hash='surat-tu'")
                p.wait_for_timeout(150)
                expect(q('#view')).not_to_contain_text('Register Surat Masuk')
            for k in menu:
                expect(q('#nav a[data-k="'+k+'"]').first).to_be_attached()
                p.evaluate('k=>location.hash=k',k)
                p.wait_for_function('k=>document.querySelector("#nav a.on")?.dataset.k===k',arg=k)
                siap()
                if k=='lapwali':
                    q('#waliOpen').click()
                    expect(q('#wkClass option')).to_have_count(1)
                    expect(q('#wkClass option')).to_have_text('7A')
                if k=='sarpras' and peran=='Sarpras':
                    q('#spT [data-k=lapwali-sp]').click()
                    q('#spVerBuka').click()
                    expect(q('#spvBody tbody tr')).to_have_count(30)
                    expect(q('#spvBody')).to_contain_text('9J')
                    expect(q('#spvBody')).not_to_contain_text('PRIVAT-UJI')
                if k=='piket':
                    q('#pkT [data-k=pulang]').click()
                    siap()
                    expect(q('#plForm')).to_have_count(0 if peran=='BK' else 1)
                if k=='jadwal':
                    expect(q('#jdT [data-k=evaluasi]')).to_have_count(0 if peran=='Guru' else 1)
                if k=='surat-tu':expect(q('#view')).to_contain_text('Register Surat Masuk')
                if k=='surat-humas':expect(q('#view')).to_contain_text('Persuratan Humas')
            assert not errors,(peran,errors)
            print(peran,'lulus',len(menu),'menu')
            p.close()
        errors=[]
        p=login('Simulasi Admin Sistem',1366)
        p.on('dialog',lambda d:d.accept())
        p.evaluate("location.hash='pegawai'")
        p.click('#akunTugas')
        p.check('#semua31')
        p.click('#buat31')
        expect(p.locator('#pinOk')).to_be_visible()
        pin=p.locator('#dlgBody tbody b').inner_text()
        assert len(pin)==6
        kode=p.locator(".kode33").inner_text()
        assert len(kode)==12
        p.evaluate("() => {const buka=window.open.bind(window);window.open=(...args)=>{const w=buka(...args);w.print=()=>w.document.title='Cetak uji';return w}}")
        with p.expect_popup() as pop:
            p.click('#cetak31')
        kartu=pop.value
        expect(kartu).to_have_title('Cetak uji')
        expect(kartu.locator('article')).to_contain_text('p31')
        expect(kartu.locator('article')).to_contain_text(pin)
        expect(kartu.locator('article')).to_contain_text(kode)
        kartu.close()
        p.click('#pinOk')
        expect(p.locator('#dlgBody')).to_be_empty()
        p.close()
        p=browser.new_page(viewport={'width':390,'height':844})
        p.route('**/*',route)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto(url)
        p.fill('#iPeg','p31')
        p.fill('#iPin',pin)
        p.click('#fLogin .pri')
        expect(p.locator('#awalForm')).to_be_visible()
        expect(p.locator('#app')).not_to_be_visible()
        baru='583914' if pin!='583914' else '945236'
        p.fill("#kode33",kode)
        p.fill('#baru31',baru)
        p.fill('#ulang31',baru)
        p.click('#awalForm .pri')
        expect(p.locator('#app')).to_be_visible()
        p.click('#akunToggle')
        p.select_option('#fokus31',label='Guru')
        expect(p.locator('#nav a[data-k="lapwali"]')).to_have_count(0)
        p.click('#akunToggle')
        p.select_option('#fokus31',label='Wali Kelas')
        expect(p.locator('#nav a[data-k="lapwali"]')).to_be_attached()
        assert not errors,errors
        print('Kartu akses dan aktivasi di ponsel lulus')
        browser.close()
finally:
    server.stdin.close()
    server.wait(timeout=5)
