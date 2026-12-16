"""Dua sesi browser memakai satu Code.gs lokal, seluruh trafik eksternal diblokir."""
from pathlib import Path
import os,json, re, shutil, subprocess
from playwright.sync_api import sync_playwright,expect

root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=html.replace('}</script>','window.siapPulang=()=>!sedangMuat()&&!pending()&&!flushing;}</script>')
html,n=re.subn(r'const API_URL = "[^"]*"', 'const API_URL = "/uji"', html)
assert n==1
url='http://localhost/'
server=subprocess.Popen(['node',str(root/'tests/integrasi.cjs'),'--pulang'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
def route(r):
    if r.request.url==url:
        return r.fulfill(body=html,content_type='text/html')
    if r.request.url==url+'uji':
        server.stdin.write(r.request.post_data+'\n')
        server.stdin.flush()
        data=json.loads(server.stdout.readline())
        assert data['ok'],data.get('error')
        return r.fulfill(json=data)
    return r.abort()
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        def login(name,width):
            p=browser.new_page(viewport={'width':width,'height':900},timezone_id='Asia/Jakarta',service_workers='block')
            p.set_default_timeout(6000)
            p.clock.install(time='2026-12-14T02:10:00Z')
            p.route('**/*',route)
            p.goto(url)
            p.select_option('#iUser',label=name)
            p.fill('#iPin','482951')
            p.click('#fLogin .pri')
            expect(p.locator('#app')).to_be_visible()
            return p
        wakil=login('Wakasek Uji',1366)
        guru=login('Guru 0',390)
        wakil.on('dialog',lambda d:d.accept())
        q=wakil.locator
        expect(q('.plRingkas')).to_contain_text('270 JP dijadwalkan')
        q('[data-pl-link]').first.click()
        expect(q('#plJenis')).to_be_visible()
        def capture(k):
            assert wakil.evaluate('document.body.scrollWidth<=innerWidth')
            if os.getenv('PL_PREVIEW'):
                q('.plBox').screenshot(path=root/'docs'/('pulang-'+k+'.png'),style='aside,.toast{visibility:hidden!important}')
        def isi(jenis,waktu,alasan):
            wakil.wait_for_function('window.siapPulang()')
            q('#plJenis').select_option(jenis)
            if jenis=='siswa':
                q('#plSiswa').select_option('r0-1')
                q('#plWaktu').fill(waktu)
            else:q('#plJP').select_option(waktu)
            q('#plKet').fill(alasan)
            capture(jenis)
            q('#plSave').click()
            expect(q('.plRow').filter(has_text=alasan)).to_have_count(1)
        isi('sekolah','12:05','Rapat dinas')
        isi('kelas','10:55','Kegiatan kelas')
        isi('siswa','09:00','Keperluan keluarga')
        expect(q('.plRow')).to_have_count(3)
        for w in (390,320):
            wakil.set_viewport_size({'width':w,'height':920})
            q('[data-pl-edit]').first.click()
            capture(str(w))
        wakil.set_viewport_size({'width':1366,'height':1000})
        guru.click('#reloadBtn')
        expect(guru.locator('#app')).to_be_visible()
        expect(guru.locator('.jp-summary')).to_have_count(2)
        expect(guru.locator('.jp-summary').first).to_contain_text('31 hadir')
        expect(guru.locator('.jp-summary').last).to_contain_text('30 hadir')
        expect(guru.locator('.jp-summary').last).to_contain_text('Murid 1 — Izin')
        expect(guru.locator('#view')).not_to_contain_text('Keperluan keluarga')
        guru.locator('[data-ok]').last.click()
        expect(guru.locator('.jp-summary').last).to_contain_text('Sudah dikonfirmasi')
        wakil.evaluate("location.hash='beranda'")
        expect(q('.plRingkas')).to_contain_text('178 JP dijadwalkan')
        expect(q('.plRingkas')).to_contain_text('92 JP ditiadakan')
        expect(q('.pmGrid')).to_contain_text('Pulang cepat')
        if os.getenv('PL_PREVIEW'):
            q('.plRingkas').screenshot(path=root/'docs/pulang-dashboard.png',style='aside,.toast{visibility:hidden!important}')
        q('[data-pl-link]').first.click()
        q('.plRow').filter(has_text='Rapat dinas').locator('[data-pl-del]').click()
        expect(q('.plRow')).to_have_count(2)
        q('#pkD').fill('2026-12-18')
        expect(q('#plJP option')).to_have_count(5)
        q('#pkD').fill('2026-12-19')
        expect(q('#plForm')).to_have_count(0)
        print('Dua sesi lokal lulus, 30 rombel, 178 JP tersisa, izin individual dan pembatalan.')
        browser.close()
finally:
    server.stdin.close()
    server.wait(timeout=5)
