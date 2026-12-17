"""Simulasi panduan dari satu Code.gs lokal, seluruh trafik eksternal diblokir."""
from pathlib import Path
import json, re, shutil, subprocess
from playwright.sync_api import sync_playwright,expect

root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=html.replace('}</script>','window.siapUji=()=>!sedangMuat()&&!pending()&&!flushing;}</script>')
html,n=re.subn(r'const API_URL = "[^"]*"', 'const API_URL = "/uji"', html)
assert n==1
url='http://localhost/'
server=subprocess.Popen(['node',str(root/'tests/penerimaan.cjs'),'--manual'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
def route(r):
    if r.request.url==url:
        return r.fulfill(body=html,content_type='text/html')
    if r.request.url==url+'uji':
        server.stdin.write(r.request.post_data+'\n')
        server.stdin.flush()
        data=json.loads(server.stdout.readline())
        assert data['ok'] or data.get('wajib'),data.get('error')
        return r.fulfill(json=data)
    if r.request.url.startswith(url+'assets/'):
        path=root/'assets'/r.request.url.split('/')[-1]
        if path.is_file():return r.fulfill(path=path)
    return r.abort()
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        import os,tempfile
        temp=tempfile.TemporaryDirectory()
        out=Path(os.environ.get('MANUAL32',temp.name))
        out.mkdir(exist_ok=True,parents=True)
        cases=['Admin Sistem|pegawai','Kepala Sekolah|kepsek','Kurikulum|jadwal|jdT|waktu','Guru|jurnal','Piket|piket','Wali Kelas|lapwali','BK|bk','Kesiswaan|kesiswaan','OSIS|ekskul|ekT|osis','Pengurus OSIS|osis-catat','TU|surat-tu','Humas|surat-humas','Sarpras|sarpras|spT|lapwali-sp','Perpustakaan|sarpras|spT|kunjung','Lab IPA|sarpras|spT|jurnal','Lab Komputer|sarpras|spT|jurnal','Bendahara|gaji','Petugas Kas|kas','Pemeriksa Kas|kaslap']
        fails=[]
        for i,case in enumerate(cases,1):
            if os.getenv('ONLY') and str(i) not in os.environ['ONLY'].split(','):continue
            name,key,*tab=case.split('|')
            p=browser.new_page(viewport={'width':1230,'height':900},timezone_id='Asia/Jakarta',service_workers='block',reduced_motion='reduce')
            errors=[]
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.set_default_timeout(9000)
            p.clock.install(time='2026-12-14T02:10:00Z')
            p.route('**/*',route)
            q=p.locator
            def ready():
                p.wait_for_function('window.siapUji()')
                expect(q('#view')).not_to_contain_text('Terjadi kesalahan')
                assert not errors,errors
            def snap(label):
                ready()
                p.wait_for_timeout(320)
                v=q('#view')
                t=v.inner_text()
                assert len(t)>20 and 'PRIVAT-UJI' not in t,t[:80]
                (out/(label+'.txt')).write_text(t)
                b=v.bounding_box()
                p.screenshot(path=out/(label+'.png'),clip=dict(x=b['x'],y=b['y'],width=b['width'],height=min(b['height'],470)))
            try:
                p.goto(url)
                if i==1:q('#login .sheet').screenshot(path=out/'login.png')
                if i==10:
                    p.click('#osisMasuk')
                    q('#login .sheet').screenshot(path=out/'osis.png')
                    p.fill('#iNis','9900')
                else:p.select_option('#iUser',label='Simulasi '+name)
                p.fill('#iPin','482951')
                p.click('#fLogin .pri')
                expect(q('#app')).to_be_visible()
                if i!=10:
                    snap('d'+str(i))
                    expect(q('#akunNama')).to_contain_text(name)
                    p.click('#akunToggle')
                    expect(q('#who')).to_contain_text(name)
                    p.keyboard.press('Escape')
                    if i!=6:expect(q('#aksi34 a[href="#'+key+'"]')).to_be_visible()
                    else:expect(q('#waliOpen')).to_be_visible()
                else:expect(q('#nav a')).to_have_count(1)
                expect(q('#nav a[data-k="'+key+'"]').first).to_be_attached()
                p.evaluate('k=>location.hash=k',key)
                p.wait_for_function('k=>location.hash==="#"+k && window.siapUji()',arg=key)
                p.wait_for_timeout(250)
                ready()
                if tab:
                    q('#'+tab[0]+' [data-k="'+tab[1]+'"]').click()
                    ready()
                if os.getenv('LAYOUT37'):
                    for w,h in [(320,640),(390,844),(768,1024),(844,390),(1024,768),(1366,768)]:
                        p.set_viewport_size(dict(width=w,height=h))
                        p.wait_for_timeout(80)
                        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(w,'overflow',p.evaluate('document.documentElement.scrollWidth'))
                        p.click('#akunToggle')
                        panel=q('#akunPanel').bounding_box()
                        assert panel['x']>=-1 and panel['x']+panel['width']<=w+1 and panel['y']+panel['height']<=h+1,(w,panel)
                        q('#outBtn').scroll_into_view_if_needed()
                        expect(q('#outBtn')).to_be_in_viewport()
                        p.keyboard.press('Escape')
                    p.set_viewport_size(dict(width=1230,height=900))
                    p.wait_for_timeout(200)
                snap('m'+str(i))
                labels=['Buat akun dari penugasan','Kehadiran hari ini','Waktu pelajaran','Konfirmasi sesuai','Kehadiran siswa','Kendali kelas','+ Catatan layanan','Riwayat & verifikasi','Program kerja OSIS','Terlambat datang','+ Catat surat','+ Draft surat','Kebutuhan kelas (rapat)','Kunjungan','Jurnal penggunaan lab','Jurnal penggunaan lab','Gaji bulanan','Catat transaksi','Buku kas']
                target=q('#view').get_by_text(labels[i-1],exact=True).first
                if i==2:target=q('#view').get_by_text(re.compile('Kehadiran hari ini',re.I)).first
                expect(target).to_be_visible(timeout=2500)
                v=q('#view').bounding_box()
                b=target.bounding_box()
                (out/f'pos{i}.json').write_text(json.dumps([b['x']-v['x'],b['y']-v['y'],b['width'],b['height']]))
                if i==10:
                    assert 'Catatan OSIS' in q('#view').inner_text()
                elif i==4:
                    expect(q('#view')).to_contain_text('Konfirmasi sesuai')
                elif i==6:
                    expect(q('#view')).to_contain_text('Kendali kelas')
                if i==5:
                    q('#pkT [data-k=pulang]').click()
                    expect(q('#plForm')).to_be_visible()
                    snap('pulang')
                if i==1:
                    p.click('#akunTugas')
                    expect(q('#semua31')).to_be_visible()
                    q('#dlgBody').screenshot(path=out/'calon.png')
                print(i,name,'OK')
            except Exception as e:
                print(i,name,str(e)[:220],errors)
                fails.append(name)
            finally:p.close()
        browser.close()
        assert not fails,fails
finally:
    server.stdin.close()
    server.wait(timeout=5)
