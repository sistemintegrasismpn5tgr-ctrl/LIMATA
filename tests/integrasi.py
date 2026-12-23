"""Dua sesi browser memakai satu Code.gs lokal, seluruh trafik eksternal diblokir."""
from pathlib import Path
import json, re, shutil, subprocess
from playwright.sync_api import sync_playwright,expect

root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html,n=re.subn(r'const API_URL = "[^"]*"', 'const API_URL = "/uji"', html)
assert n==1
url='http://localhost/'
server=subprocess.Popen(['node',str(root/'tests/integrasi.cjs')],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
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
            p.fill('#iUser',name)
            p.fill('#iPin','482951')
            p.click('#fLogin .pri')
            expect(p.locator('#app')).to_be_visible()
            return p
        wakil=login('Wakasek Uji',1366)
        guru=login('Guru 0',390)
        banner=wakil.locator('.jp-banner')
        expect(banner).to_contain_text('0 dari 30')
        expect(guru.locator('.jp-summary')).to_contain_text('31 hadir dari 32')
        guru.locator('[data-ok]').click()
        expect(guru.locator('.jp-summary')).to_have_count(2)
        # Muatan data susulan dapat menggambar ulang panel dan memulai lagi hitungan satu menit.
        wakil.clock.run_for(3000)
        wakil.wait_for_timeout(300)
        wakil.clock.run_for(61000)
        expect(banner).to_contain_text('1 dari 30')
        wakil.select_option('[aria-label="Jam pelajaran"]','4')
        expect(banner).to_contain_text('1 dari 30')
        guru.click('#reloadBtn')
        expect(guru.locator('.jp-summary')).to_have_count(2)
        print('Lulus login, presensi piket, simpan 2 JP, sinkronisasi dashboard dan muat ulang.')
        wakil.on('dialog',lambda d:d.accept())
        wakil.click('[data-ev]')
        expect(wakil.locator('#evTerbit')).to_be_visible()
        wakil.click('#evTerbit')
        expect(wakil.locator('.evLog')).to_have_count(1)
        wakil.click('[data-evtab=nilai]')
        expect(wakil.locator('#evX')).to_be_enabled()
        expect(wakil.locator('#evIsi tbody tr')).to_have_count(30)
        wakil.click('#reloadBtn')
        expect(wakil.locator('.evLog summary').first).to_contain_text('Versi 1')
        guru.click('#reloadBtn')
        expect(guru.locator('.jp-summary')).to_have_count(2)
        print('Versi jadwal, rekap rapor dan muat ulang dua akun lulus.')
        browser.close()
finally:
    server.stdin.close()
    server.wait(timeout=5)
