"""Tahap 21–25, tiga ukuran layar. Seluruh data fiktif."""
import os,shutil,subprocess,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
url='http://localhost/index.html'
hook="""
window.uji25=()=>{
 const tp='2026/2027',sem='Ganjil';
 const rombel=Array.from({length:30},(_,i)=>({id:'r'+i,nama:(7+Math.floor(i/10))+String.fromCharCode(65+i%10),tp}));
 const users=rombel.map((_,i)=>({id:'g'+i,nama:'Guru '+i,jenis:'Guru'}));
 const mapel=['IPA','Matematika','Bahasa Indonesia','PJOK','Pendidikan Pancasila'].map((nama,i)=>({nama,id:'m'+i,kode:['IPA','MTK','BIN','PJOK','PP'][i]}));
 const jadwal=[],siswa=[],tugas=[],nilai=[],konfirmasiJP=[];
 for(const [i,r] of rombel.entries()){
   const dasar={tp,sem,rombelId:r.id};
   for(let k=0;k<32;k++)siswa.push({id:r.id+'s'+k,kelas:r.nama,nama:'Uji '+k});
   for(const [k,m] of mapel.entries()){
     tugas.push({...dasar,mapelId:m.id,guruId:'g'+i,jp:k===0?9:8});
     const v={};for(let q=0;q<32;q++)v[r.id+'s'+q]=[q===0?0:85,i%4===1&&k===1&&q<2?'':78];
     nilai.push({...dasar,mapelId:m.id,id:[tp,sem,r.id,m.id].join('|'),data:JSON.stringify({kol:[{j:'SLM'},{j:'SAS'}],v})});
   }
   for(const hari of hariAktif())for(let j=1;j<=jpHari(hari);j++){
     const x={...dasar,hari,jam:String(j),mapelId:'m'+((j-1)%5),guruId:'g'+i};
     jadwal.push(x);
     if(hari==='Senin'&&i<24)konfirmasiJP.push({...x,tanggal:'2026-12-07',id:jrId('2026-12-07',r.id,j)});
   }
 }
 Object.assign(S,{id:'k',nama:'Kurikulum',peran:['Kurikulum'],d:{config:[{id:'tp',value:tp},{id:'sem',value:sem}],rombel,users,siswa,mapel,tugas,jadwal,nilai,konfirmasiJP,versiJadwal:[],kalender:[{jenis:'Libur',nama:'Libur uji',mulai:'2026-12-16'}],pengganti:[],absenGuru:[],presensi:[],perangkat:[],supervisi:[],jurnal:[],presMapel:[]}});
 api=async(a,p)=>{
   if(a==='terbitJadwal')return {ok:true,parts:[{...p,urut:'0',no:String(p.no+1),jumlah:'1230',oleh:'Uji'}]};
   if(a==='statusRaporKur')return {ok:true,rows:rombel.map((r,i)=>({rid:r.id,jumlah:32,lengkap:i%3?32:29,tanggal:'2026-12-20'}))};
   throw Error(a)
 };
 saveFile=async(n,b)=>{const wb=XLSX.read(await b.arrayBuffer());window.buku=wb.SheetNames.map(k=>XLSX.utils.sheet_to_json(wb.Sheets[k],{header:1}))};
 window.cek25=()=>[evKalender('2026-12-14','2026-12-20').jp,evKalender('2026-12-07','2026-12-13').jp,evKalender('2026-12-25','2026-12-27').jp];
 window.revisi=()=>{jadwal[0].mapelId='m3';render()};
 window.versi=()=>['2026-12-07','2026-12-14'].map(t=>jpSlots(t)[0].mid);
 window.akses=()=>{jadwal[0].mapelId='m2';S.peran=['Guru'];render();return jadwalAktif().find(x=>x.hari==='Senin'&&x.jam==='1'&&x.rombelId==='r0').mapelId};
 LS.set('jdTab','evaluasi');history.replaceState(null,'','#jadwal');startApp();
}
"""
html=(root/'index.html').read_text().replace('}</script>',hook+'}</script>')
def route(r):
    u=r.request.url
    if u==url:return r.fulfill(body=html,content_type='text/html')
    if 'xlsx' in u:return r.fulfill(path=Path(os.getenv('XLSX_JS',root.parent/'xlsx.js')),content_type='text/javascript')
    if u.startswith('http://localhost/assets/'):return r.fulfill(path=root/'assets'/u.split('/')[-1])
    r.abort()
with sync_playwright() as pw,tempfile.TemporaryDirectory() as tmp:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    p=browser.new_page(timezone_id='Asia/Jakarta')
    p.set_default_timeout(10000)
    p.clock.set_fixed_time('2026-12-14T09:10:00Z')
    p.route('**/*',route)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('dialog',lambda d:d.accept())
    q=p.locator
    for w in (1280,390,320):
        p.set_viewport_size({'width':w,'height':930})
        p.goto(url)
        p.evaluate('localStorage.clear();uji25()')
        def tab(k):q('[data-evtab="'+k+'"]').click()
        def capture(k):
            assert p.evaluate('document.body.scrollWidth<=innerWidth'),(k,w)
            if os.getenv('EV_PREVIEW') and (w==1280 or w==390 and k=='lap'):
                q('.ev').screenshot(path=root/'docs'/('evaluasi-'+k+str(w)+'.png'),style='aside,.toast{visibility:hidden!important}')
        assert p.evaluate('cek25()')==[32,41,0]
        q('#evTerbit').click()
        expect(q('.evLog')).to_have_count(1)
        p.evaluate('revisi()')
        q('.evLog summary').click()
        expect(q('.evLog tbody tr')).to_have_count(1)
        capture('versi')
        q('#evTerbit').click()
        expect(q('.evLog')).to_have_count(2)
        assert p.evaluate('versi()')==['m0','m3']
        tab('jp')
        expect(q('#evIsi .pmAngka')).to_contain_text('216 JP dikonfirmasi')
        capture('jp')
        q('#evKelas').select_option('r0')
        expect(q('#evIsi .pmAngka')).to_contain_text('9 JP dikonfirmasi')
        tab('hari')
        expect(q('#evIsi')).to_contain_text('Libur uji')
        capture('hari')
        q('#evSem').check()
        assert q('#evIsi tbody tr').count()>=26
        tab('nilai')
        expect(q('#evIsi')).to_contain_text('Belum lengkap')
        expect(q('#evIsi tbody tr').first).to_contain_text('5 / 5')
        q('#evKelas').select_option('')
        expect(q('#evIsi')).to_contain_text('20 / 30')
        capture('nilai')
        tab('lap')
        expect(q('#evX')).to_be_enabled()
        capture('lap')
        if w==1280:
            q('#evX').click()
            p.wait_for_function('window.buku')
            assert p.evaluate('buku.map(x=>x.length)')==[36,156,11,36]
            q('#evPrint').click()
            p.evaluate('window.print=()=>{window.printed=true}')
            q('#pvP').click()
            p.wait_for_function('window.printed')
            path=Path(tmp)/'lap.pdf'
            p.pdf(path=path,prefer_css_page_size=True)
            info=subprocess.check_output(['pdfinfo',path],text=True)
            print([x for x in info.splitlines() if x.startswith(('Pages','Page size'))])
            assert int(info.split('Pages:')[1].split()[0])==7
            assert abs(float(info.split('Page size:')[1].split()[0])-935)<2
            p.evaluate("window.dispatchEvent(new Event('afterprint'))")
            q('#pvC').click()
        assert p.evaluate('akses()')=='m3'
        expect(q('[data-k="evaluasi"]')).to_have_count(0)
        assert not errors,errors
        print(w,'OK')
    browser.close()
