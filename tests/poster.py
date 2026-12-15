"""Uji poster jadwal per guru memakai data contoh."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import os,shutil
root=Path(__file__).resolve().parents[1]
url='http://localhost/index.html'
hook="""
window.ujiPoster=()=>{
 const tp='2026/2027',sem='Ganjil',guruId='g',mapelId='ipa',x={tp,sem,guruId,mapelId};
 const per=Object.fromEntries(HARI_ALL.map(h=>[h,{jp:h==='Jumat'?6:8}]));
 const jadwal=[];
 for(const [hari,kelas] of [['Selasa','IIIJJ  HH'],['Rabu','JJJHHH'],['Kamis','    II']])
   Array.from(kelas).forEach((r,i)=>{if(r!==' ')jadwal.push({...x,hari,jam:String(i+1),rombelId:r})});
 Object.assign(S,{id:'k',nama:'Kurikulum',peran:['Kurikulum'],d:{
 config:[{id:'tp',value:tp},{id:'sem',value:sem},{id:'jadwalWaktu',value:JSON.stringify({per})}],
 users:[{id:guruId,nama:'Guru Contoh, S.Pd.'},{id:'b',nama:'Guru Dua'}],siswa:[],kalender:[],
 rombel:['I','J','H'].map(id=>({id,nama:'9'+id,tp})),mapel:[{id:'ipa',nama:'IPA'},{id:'m',nama:'Matematika',kode:'MTK'}],
 tugas:[{...x,jp:15},{...x,guruId:'b',jp:1}],jadwal:[...jadwal,{...jadwal[0],guruId:'b',mapelId:'m'}, {...jadwal[1],guruId:'b'}]}});
 window.waktuKelas=baris_waktu;
 window.contohKelas=()=>{
   const kode=['MTK','IPA','B.Ind','IPS','PJOK','B.Ing','PAI','Seni','PPKn','TIK','BK'];
   const rombelId='7E';
   S.d.rombel.push({id:rombelId,nama:'7E',tp,waliId:'g'},{id:'kosong',nama:'7F',tp});
   S.d.profil=[];
   kode.forEach((k,i)=>{
     const id='u'+i;
     S.d.users.push({id,nama:['Anisa Maharani, S.Pd.','Dimas Pradana, S.Pd.','Ayu Puspitasari, S.Pd., M.Pd.','Raka Surya, S.Pd.','Muhammad Aditya Pratama Wijaya, S.Pd., M.Or.','Dian Lestari, S.Pd.','Arif Rahman, S.Pd.I.','Indah Permata, S.Sn.','Rina Aprilia, S.Pd.','Bayu Saputra, S.Kom.','Nia Anggraini, S.Pd.'][i]});
     S.d.profil.push({id,data:JSON.stringify({kode:'G'+String(i+1).padStart(2,'0')})});
     S.d.mapel.push({id:k,nama:k,kode:k});
     S.d.tugas.push({...x,rombelId,guruId:id,mapelId:k,jp:4});
   });
   const hariJP=['002221155','444330077','661115599','888223377','0022a'];
   hariJP.forEach((urutan,i)=>Array.from(urutan).forEach((v,j)=>{
     const n=parseInt(v,16),hari=HARI_ALL[i];
     S.d.jadwal.push({...x,id:jdId(rombelId,hari,j+1),hari,jam:String(j+1),rombelId,guruId:'u'+n,mapelId:kode[n]});
   }));
   LS.set('jdK',rombelId);LS.set('jdTab','kelas');render();
 };
 LS.set('jdTab','guru');LS.set('jdG','g');history.replaceState(null,'','#jadwal');startApp();
};
"""
html=(root/'index.html').read_text().replace('}</script>',hook+'}</script>')
def route(r):
    if r.request.url==url:return r.fulfill(body=html,content_type='text/html')
    if r.request.url.startswith('http://localhost/assets/'):return r.fulfill(path=root/'assets'/r.request.url.split('/')[-1])
    r.abort()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    p=browser.new_page()
    p.set_default_timeout(3000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.route('**/*',route)
    q=p.locator
    for w in [1280,390,320]:
        p.set_viewport_size({'width':w,'height':900})
        p.goto(url)
        p.evaluate('localStorage.clear();ujiPoster()')
        expect(q('#psPNG')).to_be_enabled()
        expect(q('#psInfo')).to_contain_text('Sains · 15 JP')
        assert p.evaluate('document.fonts.check("24px PosterLima")')
        assert p.evaluate('document.body.scrollWidth<=innerWidth'),w
        with p.expect_download() as dl:q('#psPNG').click()
        if w==1280 and os.getenv('POSTER'):dl.value.save_as(os.environ['POSTER'])
        q('#psPrint').click()
        expect(q('#pv .rp-page.land img')).to_have_count(1)
        q('#pvC').click()
        q('#jdG').select_option('b')
        expect(q('#psInfo')).to_contain_text('2 JP')
        q('#psMapel').select_option('m')
        expect(q('#psInfo')).to_contain_text('Matematika · 1 JP')
        for v in q('#psTema option').all_text_contents()[1:]:
            q('#psTema').select_option(v)
            expect(q('#psInfo')).to_contain_text('Tema '+v)
        assert p.evaluate("waktuKelas('Jumat',true).map(b=>b.w)") == ['07.00–07.40','07.40–08.15','08.15–08.50','08.50–09.25','09.25–09.50','09.50–10.15','10.15–10.50','10.50–11.25']
        assert p.evaluate("waktuKelas('Kamis',true).slice(-7).map(b=>b.w)") == ['10.20–10.55','10.55–11.30','11.30–12.05','12.05–12.40','12.40–13.15','13.15–13.50','13.50–14.25']
        for day,name in zip(['Senin','Selasa','Rabu','Kamis','Jumat'],['Upacara Bendera','Literasi Budaya','Kepramukaan','Budaya Membaca','Pengajian']):
            slots=p.evaluate('h=>waktuKelas(h)',day)
            assert slots[0]['ket']==name
            assert [x['j'] for x in slots if x['t']=='jp']==list(range(1,6 if day=='Jumat' else 10))
            assert [x['w'] for x in slots[:5]]==['07.00–07.40','07.40–08.15','08.15–08.50','08.50–09.25','09.25–09.50']
            assert slots[5]['t']=='mbg'
            if day!='Jumat':
                assert [x['w'] for x in slots[5:]]==['09.50–10.20','10.20–10.55','10.55–11.30','11.30–12.05','12.05–12.40','12.40–13.15','13.15–13.50','13.50–14.25']
        p.evaluate("""()=>{
          window.cetakTeks=[];
          const asli=CanvasRenderingContext2D.prototype.fillText;
          CanvasRenderingContext2D.prototype.fillText=function(t,x,y,max){
            if(this.canvas.closest('#jdPoster'))cetakTeks.push([t,x,this.textAlign,this.font,this.measureText(t).width,max]);
            return asli.apply(this,arguments);
          };
          contohKelas();
        }""")
        expect(q('#psInfo')).to_contain_text('Ruang kelas · 41 JP')
        teks=p.evaluate('cetakTeks')
        assert sum(t[0]=='KET' for t in teks)==5
        assert all(t[1:3]==[162.5,'center'] for t in teks if '–' in str(t[0]) and '.' in str(t[0]))
        assert any(t[0]=='Bahasa Indonesia' and '18px' in t[3] for t in teks)
        assert sum(t[0]=='PJOK' for t in teks)==3
        assert sum(t[0]=='Pendidikan Pancasila' for t in teks)==3
        for nama in ('Pendidikan Agama Islam dan Budi Pekerti','Muhammad Aditya Pratama Wijaya, S.Pd., M.Or.'):
            assert any(t[0]==nama and ' 18px ' not in ' '+t[3] and t[4]<=t[5]+1 for t in teks)
        expect(q('#jdPoster canvas')).to_have_attribute('aria-label','Jadwal Kelas 7E. Rincian ada di tabel berikut.')
        assert p.evaluate('document.body.scrollWidth<=innerWidth'),w
        with p.expect_download() as dl:q('#psPNG').click()
        assert dl.value.suggested_filename=='Jadwal Kelas 7E.png'
        if w==1280 and os.getenv('KELAS'):dl.value.save_as(os.environ['KELAS'])
        q('#psPrint').click()
        expect(q('#pv .rp-page.folio-kelas img')).to_have_count(1)
        expect(q('#pv .pvbar')).to_contain_text('1 halaman · Folio/F4')
        if w==1280:
            p.evaluate("window.print=()=>{window.cetakFolio=true}")
            q('#pvP').click()
            p.wait_for_function('window.cetakFolio')
            pdf=p.pdf(prefer_css_page_size=True,print_background=True)
            if os.getenv('FOLIO'):Path(os.environ['FOLIO']).write_bytes(pdf)
            p.evaluate("window.dispatchEvent(new Event('afterprint'))")
        q('#pvC').click()
        expect(q('#psJam')).to_have_count(0)
        expect(q('#psInfo')).to_contain_text('Senin–Kamis 9 JP, Jumat 5 JP.')
        assert p.evaluate("document.querySelector('#jdPoster canvas').height===3806")
        q('#psTema').select_option('Sains')
        expect(q('#psInfo')).to_contain_text('Sains · 41 JP')
        q('#jdK').select_option('kosong')
        expect(q('#psPNG')).to_have_count(0)
        q('#jdK').select_option('7E')
        expect(q('#psInfo')).to_contain_text('Sains · 41 JP')
        assert not errors,errors
        print(w,'OK')
