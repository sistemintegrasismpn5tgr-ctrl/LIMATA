"""Uji perangkat simulasi pada proses baru yang terpisah."""
import shutil,subprocess,os
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parent
server=subprocess.Popen(['node',str(root/'server.cjs')],env={**os.environ,'PORT':'0','HOST':'127.0.0.1'},stdout=subprocess.PIPE,text=True)
try:
    url='http://127.0.0.1:'+server.stdout.readline().strip().split()[-1]+'/'
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=shutil.which('chromium'))
        errors=[]
        def ready(p):
            for _ in range(100):
                if p.evaluate("()=>window.ujiSiap && window.ujiSiap()"):break
                p.wait_for_timeout(100)
            else:raise AssertionError(errors or "Belum siap")
            expect(p.locator('#view')).not_to_contain_text('Terjadi kesalahan')
            assert not errors,errors
        def masuk(id,width):
            p=b.new_page(viewport={'width':width,'height':850},timezone_id='Asia/Jakarta')
            p.set_default_timeout(6500)
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.on('request',lambda r:errors.append(r.url[:50]) if not r.url.startswith((url,'data:','blob:')) else None)
            p.goto(url)
            if width==390 and os.getenv('SHOT'):p.screenshot(path='../masuk-t11.png')
            p.click('[data-akun="'+id+'"]')
            expect(p.locator('#daftarUji button:visible')).to_have_count(1)
            p.click('#fLogin .pri')
            expect(p.locator('#app')).to_be_visible()
            ready(p)
            print(id, p.locator('#view').inner_text()[:95],flush=True)
            assert p.evaluate("document.body.scrollWidth<=innerWidth"),id
            p.click('#tujuanUji')
            p.wait_for_timeout(250)
            ready(p)
            return p
        for id,w,selector in [('g61',1366,'#jdT'),('g60',390,'#akunTugas'),('g0',390,'#view table')]:
            p=masuk(id,w)
            expect(p.locator(selector).first).to_be_visible()
            p.close()
        piket=masuk('g32',1366)
        guru=masuk('g33',390)
        expect(guru.locator('#nav [data-k="pegawai"]')).to_have_count(0)
        expect(guru.locator('.jp-summary').first).to_contain_text('32 hadir')
        piket.click('[data-ps="r0-0"][data-k="S"]')
        ready(piket)
        guru.click('#reloadBtn')
        expect(guru.locator('.jp-summary').first).to_contain_text('31 hadir')
        expect(guru.locator('.jp-summary').first).to_contain_text('Simulasi 7A 01')
        guru.locator('[data-ok]').first.click()
        expect(guru.locator('.jp-summary').first).to_contain_text('Sudah dikonfirmasi')
        ready(guru)
        guru.click("#outBtn")
        expect(guru.locator("#daftarUji button:visible")).to_have_count(5)
        assert not errors,errors
        print('Lulus · lima profil, presensi piket ke guru dan konfirmasi')
        b.close()
finally:
    server.terminate()
    server.wait(timeout=5)
