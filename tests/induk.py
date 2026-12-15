"""Jadwal induk, Chromium lokal. Seluruh jadwal dan nama fiktif."""
import os,shutil,tempfile,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
lib=Path(os.getenv('XLSX_JS',root.parent/'xlsx.js'))
url='http://localhost/index.html'
hook="""
window.ujiAntrean=async()=>{
 clearTimeout(flushT); Q={};
 const check=(v,m)=>{if(!v)throw Error(m)};
 const row=S.d.jadwal[0], edit=guruId=>upsertLocal('jadwal',[{...row,guruId}]);
 const simpan=api, tanya=ask;
 let jawab;
 api=()=>new Promise(resolve=>jawab=resolve);
 edit('a');
 const kirim=flush();
 edit('b');
 jawab({ok:true,n:1});await kirim;
 check(Q.jadwal[row.id]._jadwalBase===jadwalSnapshot({...row,guruId:'a'}),'Basis edit kedua');
 const tolak=flush();
 upsertLocal('jadwal',[{...row,id:'baru'}]);
 jawab({ok:false,error:'Konflik uji'});await tolak;
 check(!Q.jadwal.baru._jadwalTolak && !dapatDikirim('jadwal'),'Antrean campuran');
 ask=async()=>true;
 const muat=jdPulihkanAntrean();
 await Promise.resolve();
 edit('c');
 jawab({ok:true,data:{jadwal:[]}});await muat;
 check(LS.get(qKey(),{}).jadwal[row.id].guruId==='c','Draf baru hilang');
 check(S.d.jadwal[0].guruId==='c','Tampilan tertimpa');
 clearTimeout(flushT);api=simpan;ask=tanya;
};
window.indukUji=()=>{
 const tp='2026/2027',sem='Ganjil';
 const rombel=Array.from({length:24},(_,i)=>({tp,id:'r'+i,nama:(7+Math.floor(i/8))+String.fromCharCode(65+i%8)}));
 const mapel=['MTK','IPA','IPS','BIN','PJOK','BIG','PAI','SB'].map((kode,i)=>({kode,id:'m'+i,nama:MAPEL_STD.find(x=>x[0]===kode)[1]}));
 const users=['Anisa','Bagas','Dian','Fajar','Gita','Hana','Irfan','Joko','Laila','Nisa','Putri','Raka','Sari','Taufik','Wulan','Yusuf','Arum','Bima','Citra','Dewi','Eka','Farah','Gilang','Hadi'].map((nama,i)=>({nama:nama+' Contoh',id:'g'+i,jenis:'Guru'}));
 Object.assign(S,{id:'k',nama:'Kurikulum',peran:['Kurikulum'],d:{config:[{id:'tp',value:tp},{id:'sem',value:sem}],rombel,mapel,users,tugas:[],jadwal:[],siswa:[],kalender:[],profil:users.map((g,i)=>({id:g.id,data:JSON.stringify({kode:'G'+(i+1)})}))}});
 for(const [i,r] of rombel.entries()){
   for(let j=1;j<=8;j++){
     const n=(i+Math.floor((j-1)/2))%24;
     const row={tp,sem,hari:'Senin',jam:String(j),rombelId:r.id,guruId:'g'+n,mapelId:'m'+(n%8),id:jdId(r.id,'Senin',j)};
     if(j%2)S.d.tugas.push({...row,jp:2});
     if(i===0&&j===8||i===1&&j===3||i===23&&j===5)continue;
     if(i===3&&j===4){row.guruId='g3';row.mapelId='m3'}
     S.d.jadwal.push(row);
   }
 }
 S.d.jadwal.find(x=>x.rombelId==='r2'&&x.jam==='4').guruId='g3';
 api=async()=>({ok:true});window.jiRows=()=>jadwalAktif();
 window.cekRole=()=>{S.peran=['Kepala Sekolah'];jdInduk($('#jdB'),false)};
 LS.set('jdTab','induk');history.replaceState(null,'','#jadwal');startApp();
};
"""
html=(root/'index.html').read_text().replace('}</script>',hook+'}</script>')
def route(r):
    u=r.request.url
    if u==url:return r.fulfill(body=html,content_type='text/html')
    if 'xlsx' in u:return r.fulfill(path=lib,content_type='text/javascript')
    if u.startswith('http://localhost/assets/'):return r.fulfill(path=root/'assets'/u.split('/')[-1])
    r.abort()
with sync_playwright() as pw,tempfile.TemporaryDirectory() as tmp:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    p=browser.new_page()
    p.set_default_timeout(4000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.route('**/*',route)
    q=p.locator
    def at(r,j,h='Senin'):return q(f'[data-slot$="|r{r}|{h}|{j}"]')
    def pilih(k,v):q(f'[data-ji="{k}"]').select_option(v)
    def file(rows):
        data=p.evaluate("""rows=>{const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Hari','Jam','Kelas','Mapel','Guru'],...rows]),'Daftar');return [...new Uint8Array(XLSX.write(wb,{bookType:'xlsx',type:'array'}))]}""",rows)
        q('#jiFile').set_input_files(dict(name='uji.xlsx',mimeType='application/octet-stream',buffer=bytes(data)))
    for w in (1440,1280,390,320):
        p.set_viewport_size({'width':w,'height':1000})
        p.goto(url)
        p.evaluate('localStorage.clear();indukUji()')
        expect(q('.jiScroll thead th[scope=col]')).to_have_count(25)
        expect(q('.jiScroll tbody tr')).to_have_count(8)
        expect(q('.jiScroll thead th').nth(1)).to_have_text('7A')
        expect(q('.jiScroll tbody tr').nth(1).locator('th')).to_contain_text('JP 2')
        assert p.evaluate('document.body.scrollWidth<=innerWidth'),w
        expect(q('.jiBad')).to_have_count(2)
        if os.getenv('INDUK') and w!=320:
            if w==390:
                p.add_style_tag(content='@media screen{.app .top,aside{visibility:hidden!important}}')
            q('.ji').screenshot(path=os.environ['INDUK']+str(w)+'.png',animations='disabled')
        pilih('tingkat','7')
        expect(q('.jiScroll thead th')).to_have_count(9)
        pilih('kelas','r0')
        at(0,1).click();at(0,3).click()
        expect(q('#jiHint')).to_contain_text('Bentrok')
        expect(at(0,1)).to_contain_text('MTK')
        if w==1440:
            at(0,8).scroll_into_view_if_needed()
            at(0,7).drag_to(at(0,8),steps=12)
        else:at(0,7).click();at(0,8).click()
        expect(at(0,8)).to_contain_text('BIN')
        q('#jiUndo').click()
        expect(at(0,7)).to_contain_text('BIN')
        pilih('hari','')
        at(0,1).click();at(0,1,'Selasa').click()
        expect(at(0,1,'Selasa')).to_contain_text('MTK')
        q('#jiUndo').click()
        q('#jiReset').click()
        pilih('guru','g3')
        expect(q('.jiBad')).to_have_count(2)
        q('#jiReset').click()
        if w==1440:
            with p.expect_download() as dl:q('#jiX').click()
            q('#jiFile').set_input_files(dl.value.path())
            expect(q('#jiHint')).to_contain_text('Tidak ada perubahan')
            row=['Selasa',1,'7A','MTK','Anisa Contoh']
            file([['Senin',8,'7A','IPA','Bagas Contoh']])
            expect(q('#jiHint')).to_contain_text('Bentrok')
            file([row,row])
            expect(q('#jiHint')).to_contain_text('dua kali')
            file([row,['Selasa',2,'7A','IPA','Pengajar lain']])
            expect(q('#jiHint')).to_contain_text('Baris 3')
            file([row])
            expect(q('#jiYes')).to_be_visible()
            q('#jiNo').click()
            assert not p.evaluate("jiRows().some(x=>x.hari==='Selasa')")
            file([row,['Selasa',2,'7A','IPA','Bagas Contoh']]);q('#jiYes').click()
            pilih('hari','')
            at(0,3).click();at(0,1,'Selasa').click()
            expect(q('#jiHint')).to_contain_text('Bentrok')
            at(0,2,'Selasa').click();at(0,1,'Selasa').click()
            expect(at(0,1,'Selasa')).to_contain_text('IPA')
            expect(at(0,2,'Selasa')).to_contain_text('MTK')
            q('#jiUndo').click()
            pilih('hari','Selasa')
            expect(at(0,1,'Selasa')).to_contain_text('MTK')
            q('#jiUndo').click()
            expect(at(0,1,'Selasa')).not_to_contain_text('MTK')
            q('#jiReset').click()
            for paper in ('F4','A3'):
                q('#jiPaper').select_option(paper)
                q('#jiPrint').click()
                expect(q('#pv .jiPage')).to_have_count(1 if paper=='A3' else 2)
                expect(q('#pv .jiPage').first.locator('thead th').nth(1)).to_have_text('7A')
                expect(q('#pv .jiPage').first.locator('tbody tr')).to_have_count(8)
                p.evaluate('window.print=()=>{window.printed=true};window.printed=false')
                q('#pvP').click()
                p.wait_for_function('window.printed')
                path=Path(tmp)/(paper+'.pdf')
                p.pdf(path=path,prefer_css_page_size=True,print_background=True)
                info=subprocess.check_output(['pdfinfo',path],text=True)
                print([x for x in info.splitlines() if x.startswith(('Pages','Page size'))])
                assert int(info.split('Pages:')[1].split()[0])==(1 if paper=='A3' else 2)
                assert abs(float(info.split('Page size:')[1].split()[0])-(935 if paper=='F4' else 1191))<2
                p.evaluate("window.dispatchEvent(new Event('afterprint'))")
                q('#pvC').click()
        q('#jdT [data-k=batas]').click()
        q('#jbG').select_option('g1')
        expect(q('#jbGMax')).to_be_visible()
        q('#jdT [data-k=kunci]').click()
        expect(q('#jkKelas')).to_be_visible()
        q('#jdT [data-k=piket]').click()
        expect(q('#jpkApply')).to_be_disabled()
        q('#jdT [data-k=susun]').click()
        q('#jsAll').click();q('#jaOk').click()
        expect(q('#jsNo')).to_be_visible(timeout=15000)
        q('#jsNo').click()
        q('#jdT [data-k=induk]').click()
        p.evaluate('ujiAntrean()')
        p.evaluate('cekRole()')
        expect(q('#jiFile')).to_have_count(0)
        expect(q('.jiSlot[draggable=true]')).to_have_count(0)
        assert not errors,errors
        print(w,'OK')
