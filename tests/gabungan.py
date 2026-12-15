"""Jadwal dan piket 24 rombel dengan Code.gs lokal. Tanpa koneksi luar."""
from pathlib import Path
import json, re, shutil, subprocess
from playwright.sync_api import sync_playwright,expect

root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html,n=re.subn(r'const API_URL = "[^"]*"', 'const API_URL = "/uji"', html)
assert n==1
url='http://localhost/'
server=subprocess.Popen(['node',str(root/'tests/gabungan.cjs'),'browser'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
writes=[]
def route(r):
    if r.request.url==url:
        return r.fulfill(body=html,content_type='text/html')
    if r.request.url==url+'uji':
        server.stdin.write(r.request.post_data+'\n')
        server.stdin.flush()
        data=json.loads(server.stdout.readline())
        assert data['ok'],data.get('error')
        req=json.loads(r.request.post_data)
        if req["action"] in ("upsert","simpanPiketJadwal"): writes.append(req)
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
            p.fill('#iPin','846271')
            p.click('#fLogin .pri')
            expect(p.locator('#app')).to_be_visible()
            return p
        p=login('UJI K',1280)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        q=p.locator
        p.evaluate("location.hash='jadwal'")
        try:
            q('#jdT [data-k=susun]').click()
            for attempt in range(3):
                q('#jsAll').click()
                q('#jaOk').click()
                expect(q('#jsApply')).to_be_visible(timeout=20000)
                info=q('#jsRincian').inner_text()
                print(info[:150])
                if 'belum lengkap' not in info: break
                q('#jsNo').click()
            else: raise AssertionError('Tiga pencarian belum lengkap')
            assert not writes
            q('#jsApply').click()
            expect(q('#sync')).to_contain_text('Tersimpan',timeout=15000)
            assert sum(len(x['rows']) for x in writes if x.get('table')=='jadwal')==861
            q('#jdT [data-k=piket]').click()
            expect(q('#jpkApply')).to_be_enabled()
            q('#jpkApply').click()
            assert not any(x['action']=='simpanPiketJadwal' for x in writes)
            q('#dYes').click()
            expect(q('#jdB')).to_contain_text('25 penugasan',timeout=15000)
            team=writes[-1]['team']
            assert len(team)==len(set(x['id'] for x in team))==25
            assert not {"k","g0_0"}.intersection(x["id"] for x in team)
            assert not errors,errors
            print('Lulus: 864 JP termasuk 3 terkunci, 25 petugas setelah konfirmasi.')
        except Exception:
            print(errors,q('#toastMsg').text_content(),q('#view').inner_text()[:400])
            raise
        browser.close()
finally:
    server.stdin.close()
    server.wait(timeout=5)
