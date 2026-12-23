"""Uji perangkat simulasi pada proses baru yang terpisah."""
import shutil,subprocess,os,re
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
            if p.locator('#pilihUji details [data-akun="'+id+'"]').count():p.click('#pilihUji summary')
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
        for id,w,selector in [('g61',1366,'#jdT'),('g60',390,'#akunTugas'),('g0',390,'#wkPantau h2')]:
            p=masuk(id,w)
            expect(p.locator(selector).first).to_be_visible()
            if id=='g60' and os.getenv('TU36'):
                p.click('#kartu33')
                p.locator('[data-terbit]').first.check()
                p.click('#buat33')
                expect(p.locator('#dlgBody tbody b')).to_have_text(re.compile('[0-9]{6}'))
                p.click('#pinOk')
                ready(p)
            if id=='g0':
                expect(p.locator('#wkKelas option')).to_have_count(1)
                expect(p.locator('#wkPantau h2')).to_contain_text('7A · 32 siswa')
                expect(p.locator('#wkPantau')).not_to_contain_text('Simulasi 7B')
                if os.getenv('SHOT'):p.screenshot(path='../wali.png')
                p.click('.wkTabs a[href="#beranda"]')
                expect(p.locator('.jp-summary').first).to_be_visible()
                p.click('.wkTabs a[href="#wali"]')
                for width in [1366,320,390]:
                    p.set_viewport_size({'width':width,'height':850})
                    p.click('#akunToggle')
                    expect(p.locator('#akunPanel')).to_be_visible()
                    assert p.evaluate("()=>{const r=document.querySelector('#akunPanel').getBoundingClientRect();return r.left>=0 && r.right<=innerWidth}")
                    if os.getenv('SHOT'):p.screenshot(path=f'../akun-{width}.png')
                    p.keyboard.press('Escape')
                    expect(p.locator('#akunPanel')).to_be_hidden()
                for role in ['Guru','Wali Kelas','']:
                    p.click('#akunToggle')
                    p.select_option('#fokus31',value=role)
                    expect(p.locator('#akunPanel')).to_be_hidden()
                    expect(p.locator('#akunPeran')).to_have_text(role or 'Guru · Wali Kelas')
                    ready(p)
                p.click('.wkTabs a[href="#wali"]')
                wali=p
                continue
            p.close()
        if os.getenv('TU36'):
            for uid,allowed in [('g64',['b-bos']),('g1',['dapodik-op']),('g2',['tu-siswa','persuratan','surat-tu']),('g3',['kepeg','gaji'])]:
                p=masuk(uid,390)
                for key in ['b-bos','dapodik-op','tu-siswa','persuratan','surat-tu','kepeg','gaji']:
                    expect(p.locator('#nav [data-k="'+key+'"]')).to_have_count(int(key in allowed))
                p.close()
            for uid in ['g66','g62','g63','g65']:
                p=masuk(uid,1366)
                if uid=='g66':
                    expect(p.locator('#view')).to_contain_text('Penugasan fiktif')
                    expect(p.locator('#view [data-ok]')).to_have_count(9)
                    p.locator('#view [data-ok]').first.click()
                    expect(p.locator('#view [data-ok]')).to_have_count(8)
                    expect(p.locator('#view')).to_contain_text('Disetujui')
                p.close()
            print('Lulus · 4 penugasan TU, pimpinan, kesiswaan, BK dan sarpras')
        piket=masuk('g32',1366)
        guru=masuk('g33',390)
        expect(guru.locator('#nav [data-k="pegawai"]')).to_have_count(0)
        expect(guru.locator('.jp-summary').first).to_contain_text('32 hadir')
        piket.context.set_offline(True)
        piket.click('[data-ps="r0-0"][data-k="S"]')
        expect(piket.locator('#sync')).to_contain_text('Belum terkirim')
        guru.click('#reloadBtn')
        expect(guru.locator('.jp-summary').first).to_contain_text('32 hadir')
        piket.context.set_offline(False)
        ready(piket)
        wali.click("#reloadBtn")
        expect(wali.locator("#wkPantau tbody tr").first).to_contain_text("Sakit")
        wali.click('#waliOpen')
        expect(wali.locator('#wkClass option')).to_have_count(1)
        expect(wali.locator('#wkList')).to_contain_text('Sakit')
        wali.click('#wkClose')
        expect(guru.locator(".wkTabs")).to_have_count(0)
        guru.click('#reloadBtn')
        expect(guru.locator('.jp-summary').first).to_contain_text('31 hadir')
        expect(guru.locator('.jp-summary').first).to_contain_text('Simulasi 7A 01')
        guru.locator('[data-ok]').first.click()
        expect(guru.locator('.jp-summary').first).to_contain_text('Sudah dikonfirmasi')
        ready(guru)
        wali.evaluate("location.hash='piket'")
        expect(wali.locator('[data-ps="r0-0"][data-k="A"]')).to_be_visible()
        piket.click('[data-ps="r0-0"][data-k="I"]')
        ready(piket)
        wali.click('[data-ps="r0-0"][data-k="A"]')
        expect(wali.locator('#beda35')).to_contain_text('Izin')
        wali.click('#ikut35')
        ready(wali)
        wali.evaluate("location.hash='wali'")
        expect(wali.locator('#wkPantau tbody tr').first).to_contain_text('Izin')
        print('Lulus · luring, kirim ulang dan rekonsiliasi piket dengan wali')
        guru.click('#akunToggle')
        expect(guru.locator('#fokus31')).to_have_count(0)
        guru.click("#outBtn")
        expect(guru.locator("#daftarUji button:visible")).to_have_count(5)
        assert not errors,errors
        print('Lulus · lima profil, presensi piket ke guru dan konfirmasi')
        b.close()
finally:
    server.terminate()
    server.wait(timeout=5)
