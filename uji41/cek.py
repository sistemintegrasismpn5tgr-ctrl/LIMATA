from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import subprocess,shutil
srv=subprocess.Popen(['node','uji41/cek.cjs','--web'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
try:
    assert 'siap' in srv.stdout.readline()
    assert '13 profil lulus' in srv.stdout.readline()
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=shutil.which('chromium'))
        p=b.new_page(permissions=['clipboard-read','clipboard-write'])
        p.goto('http://127.0.0.1:3000/pasang')
        p.click('#copy')
        expect(p.locator('#status')).to_contain_text('Tersalin')
        assert p.evaluate('navigator.clipboard.readText()')==Path('uji41/LIMATA41.gs.txt').read_text()
        print('Salinan lengkap')
        def rpc(raw):
            srv.stdin.write(raw+'\n')
            srv.stdin.flush()
            return srv.stdout.readline()
        p.expose_function('ujiRpc',rpc)
        p.add_init_script("""window.google={script:{get run(){return {withSuccessHandler(f){this.ok=f;return this},withFailureHandler(f){this.fail=f;return this},permintaan41(raw){window.ujiRpc(raw).then(this.ok,this.fail)}}}}}""")
        def serve(r):
            if r.request.url=='http://localhost/':return r.fulfill(content_type='text/html',path='../uji41.html')
            r.abort()
        p.route('**/*',serve)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        for id in ['g61','g0','g32','g33']:
            p.goto('http://localhost/')
            p.click('[data-akun="'+id+'"]',timeout=6000)
            p.click('#fLogin .pri')
            expect(p.locator('#app')).to_be_visible()
            p.click('#tujuanUji')
            p.wait_for_function('window.ujiSiap()',timeout=8000)
            assert not errors,errors
            print(id,p.locator('#view').inner_text()[:45])
        b.close()
finally:
    srv.stdin.close()
    srv.wait(timeout=5)
