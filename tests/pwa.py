"""LIMATA sebagai aplikasi: terpasang, terbuka tanpa internet, versi baru, dan penolakan server. Data fiktif, tanpa server sekolah."""
from pathlib import Path
import http.server, json, re, shutil, subprocess, tempfile, threading
from playwright.sync_api import sync_playwright, expect
akar=Path(__file__).resolve().parents[1]; tmp=Path(tempfile.mkdtemp())
for f in ['index.html','sw.js','manifest.json']: shutil.copy(akar/f,tmp/f)
shutil.copytree(akar/'assets',tmp/'assets')
h=(tmp/'index.html').read_text(); h,n=re.subn(r'const API_URL = "[^"]*"','const API_URL = "/uji"',h); assert n==1
h=h.replace('}</script>','Object.assign(window,{S,LS,upsertLocal,pending,flush,getQ:()=>Q});}</script>'); (tmp/'index.html').write_text(h)
srv=subprocess.Popen(['node',str(akar/'tests/penerimaan.cjs')],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a): super().__init__(*a,directory=str(tmp))
    def log_message(s,*a): pass
    def do_POST(s):
        srv.stdin.write(s.rfile.read(int(s.headers['Content-Length'])).decode()+'\n'); srv.stdin.flush(); b=srv.stdout.readline().encode()
        s.send_response(200); s.send_header('Content-Type','application/json'); s.send_header('Content-Length',str(len(b))); s.end_headers(); s.wfile.write(b)
web=http.server.HTTPServer(('127.0.0.1',0),H); threading.Thread(target=web.serve_forever,daemon=True).start()
url=f'http://localhost:{web.server_port}/'
m=json.loads((akar/'manifest.json').read_text()); assert m['id'] and m['display']=='standalone' and any(i.get('purpose')=='maskable' for i in m['icons'])
for i in m['icons']: assert (akar/i['src']).exists()
import hashlib; assert hashlib.sha256((akar/'index.html').read_bytes()).hexdigest()[:12] in (akar/'sw.js').read_text(), 'Jalankan build.sh'
try:
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=shutil.which('chromium')); c=b.new_context(viewport={'width':390,'height':844}); p=c.new_page(); er=[]
        p.on('pageerror',lambda e:er.append(str(e))); p.goto(url); p.evaluate('navigator.serviceWorker.ready.then(()=>1)'); p.reload()
        p.wait_for_function('navigator.serviceWorker.controller')
        kunci=p.evaluate("caches.keys().then(async k=>(await Promise.all(k.map(async n=>(await (await caches.open(n)).keys()).map(r=>r.url)))).flat())")
        assert kunci and not any('/uji' in k for k in kunci), 'Data server tidak boleh disimpan'
        c.set_offline(True); p.reload(); expect(p.locator('#fLogin')).to_be_visible()
        p.fill('#iUser','Simulasi Guru'); p.fill('#iPin','482951'); p.click('#fLogin .pri'); expect(p.locator('#loginMsg')).to_contain_text('Tidak ada sambungan internet')
        c.set_offline(False); p.click('#fLogin .pri'); expect(p.locator('#app')).to_be_visible()
        # Penolakan server: tidak diulang terus, bisa dibuang
        p.evaluate("upsertLocal('nilai',[{id:'x',tp:'x',sem:'x',rombelId:'x',mapelId:'x',data:'{}',hapus:''}])")
        expect(p.locator('#tolakB')).to_be_visible(timeout=8000); p.wait_for_timeout(9000); assert p.evaluate('pending()')==1
        p.click('[data-tbu=nilai]'); p.click('#dYes'); expect(p.locator('#tolakB')).to_have_count(0); assert p.evaluate('pending()')==0
        # Versi baru: ada pemberitahuan, tidak memuat ulang sendiri
        s=(tmp/'sw.js').read_text(); (tmp/'sw.js').write_text(re.sub(r"const VERSI = '[^']*'","const VERSI = 'ujibaru'",s))
        p.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.update())"); expect(p.locator('#versiBaru')).to_be_visible(timeout=8000)
        for _ in range(30):
            if p.evaluate("caches.keys()")==['limata-ujibaru']: break
            p.wait_for_timeout(100)
        else: raise AssertionError('Salinan versi lama belum dibersihkan')
        expect(p.locator('#app')).to_be_visible(); assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.evaluate('window.lama=1'); p.click('#versiBaru button'); p.wait_for_function('!window.lama'); expect(p.locator('#versiBaru')).to_have_count(0); expect(p.locator('#app')).to_be_visible(); assert not er,er
        b.close(); print('LULUS: aplikasi terpasang, luring, penolakan server dan versi baru.')
finally:
    web.shutdown(); srv.stdin.close(); srv.wait(timeout=5)
