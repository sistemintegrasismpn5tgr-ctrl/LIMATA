"""Pantauan JP kurikulum dengan jadwal dan guru fiktif."""
from pathlib import Path
import os,shutil,tempfile,subprocess
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
lib=Path(os.getenv('XLSX_JS',root.parent/'xlsx.js'))
url='http://localhost/index.html'
hook="""
window.pantau=()=>{
 const tp='2026/2027',sem='Ganjil',tanggal='2026-12-14';
 const rombel=Array.from({length:30},(_,i)=>({id:'r'+i,nama:(7+Math.floor(i/10))+String.fromCharCode(65+i%10),tp}));
 const users=Array.from({length:32},(_,i)=>({id:'g'+i,nama:['Anisa','Bima','Citra','Dian','Eka','Farah','Gita','Hadi'][i]||'Guru '+(i+1),jenis:'Guru'}));
 const mapel=['IPA','MTK','BIN','IPS','PJOK','PAI'].map(kode=>({nama:kode,kode,id:kode}));
 const jadwal=[],pengganti=[],konfirmasiJP=[];
 for(const hari of hariAktif())for(const [i,r] of rombel.entries())for(let j=1;j<=jpHari(hari);j++){
   const n=(i+Math.floor((j-1)/2))%30;
   const x={hari,jam:String(j),tp,sem,rombelId:r.id,mapelId:mapel[n%6].id,guruId:'g'+n};
   jadwal.push(x);
   if(hari!=='Senin')continue;
   const a={...x,id:jrId(tanggal,r.id,j),tanggal};
   if(n===1&&j<3)pengganti.push({...a,penggantiId:'g30'});
   if(n===1&&j===3)pengganti.push({...a,tugas:'Ya'});
   if(j<=2&&i!==3)konfirmasiJP.push({...a,guruId:n===1?'g30':x.guruId});
 }
 Object.assign(S,{id:'k',nama:'Kurikulum',peran:['Kurikulum'],d:{
 config:[{id:'tp',value:tp},{id:'sem',value:sem}],users,rombel,mapel,jadwal,pengganti,konfirmasiJP,
 absenGuru:[{tanggal,guruId:'g1'}],kalender:[{mulai:'2026-12-16',jenis:'Libur',nama:'Libur uji'}],
 siswa:[],presensi:[],presMapel:[],jurnal:[],perangkat:[],supervisi:[],nilai:[]}});
 saveFile=async(n,b)=>{const wb=XLSX.read(await b.arrayBuffer());window.buku=wb.SheetNames.map(k=>XLSX.utils.sheet_to_json(wb.Sheets[k],{header:1}))};
 window.ujiCek=()=>{S.d.absenGuru.push({tanggal,guruId:'g30'});const n=pmHari(tanggal).filter(x=>x.cek).length;S.d.absenGuru.pop();return n};
 window.segarkan=()=>jpDashboard($('#jpDash'),tanggal);
 startApp();
}
"""
html=(root/'index.html').read_text().replace('}</script>',hook+'}</script>')
def route(r):
    u=r.request.url
    if u==url:return r.fulfill(body=html,content_type='text/html')
    if 'xlsx' in u:return r.fulfill(path=lib,content_type='text/javascript')
    if u.startswith('http://localhost/assets/'):return r.fulfill(path=root/'assets'/u.split('/')[-1])
    r.abort()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    p=browser.new_page()
    p.clock.set_fixed_time('2026-12-14T09:10:00Z')
    p.set_default_timeout(10000)
    p.route('**/*',route)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    q=p.locator
    for w in (1280,390,320):
        p.set_viewport_size({'width':w,'height':950})
        p.goto(url)
        p.evaluate('localStorage.clear();pantau()')
        def capture(name):
            if w!=320 and os.getenv('PM_PREVIEW'):
                q('[data-pm-panel]').screenshot(path=root/'docs'/('pantauan-'+name+str(w)+'.png'),style='aside{visibility:hidden!important}.pmGrid{max-height:none!important}')
        expect(q('.pmGrid tbody tr')).to_have_count(9)
        expect(q('.pmGrid thead th')).to_have_count(31)
        assert q('.pmGrid thead th').all_text_contents()[1:]==[str(n)+c for n in (7,8,9) for c in 'ABCDEFGHIJ']
        assert q('.pmAngka b').all_text_contents()==['270','58','2','1','6']
        assert p.evaluate('ujiCek()')==2
        assert p.evaluate('document.body.scrollWidth<=innerWidth')
        capture('hari')
        q('[data-pm=aksi]').click()
        expect(q('.pmAksi div')).to_have_count(7)
        if w==1280:capture('aksi')
        q('[aria-label="Kelas pantauan"]').select_option('r0')
        p.evaluate('segarkan()')
        expect(q('.pmAksi div')).to_have_count(2)
        q('[data-pm=pekan]').click()
        assert q('.pmAngka b').first.inner_text()=='32'
        q('[aria-label="Kelas pantauan"]').select_option('')
        assert q('.pmAngka b').first.inner_text()=='960'
        expect(q('.pmIsi')).to_contain_text('Libur uji')
        assert p.evaluate('document.body.scrollWidth<=innerWidth')
        if w==1280:
            capture('pekan')
            q('[data-pmx]').click()
            p.wait_for_function('window.buku')
            assert p.evaluate('buku.map(x=>x.length)')==[34,6,961]
            assert p.evaluate('buku[0][31][1]')==960
            q('[data-pmp]').click()
            expect(q('#pv .rp-page.land')).to_have_count(2)
            p.evaluate('window.print=()=>{window.printed=true}')
            q('#pvP').click()
            p.wait_for_function('window.printed')
            with tempfile.TemporaryDirectory() as d:
                path=Path(d)/'uji.pdf'
                p.pdf(path=path,prefer_css_page_size=True)
                info=subprocess.check_output(['pdfinfo',path],text=True)
                assert int(info.split('Pages:')[1].split()[0])==2,info
                assert abs(float(info.split('Page size:')[1].split()[0])-935)<2
            p.evaluate("window.dispatchEvent(new Event('afterprint'))")
            q('#pvC').click()
        q('[data-pm=hari]').click()
        q('[aria-label="Tanggal pantauan"]').fill('2026-12-18')
        expect(q('.pmGrid tbody tr')).to_have_count(5)
        assert q('.pmAngka b').first.inner_text()=='150'
        q('[aria-label="Tanggal pantauan"]').fill('2026-12-19')
        expect(q('.pmGrid')).to_have_count(0)
        expect(q('[data-pmx]')).to_have_count(0)
        assert not errors,errors
        print(w,'OK')
    browser.close()
