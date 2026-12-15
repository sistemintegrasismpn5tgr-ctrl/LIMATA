"""Simulasi lokal presensi dan pantauan kelas."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]
hook="""
window.demo=()=>{
 const t=todayISO(),tp='2026/2027',sem='Ganjil',hari=hariDari(t);
 Object.assign(S,{id:'g',nama:'Guru Uji',peran:['Guru'],d:{
 config:[{id:'tp',value:tp},{id:'sem',value:sem}],users:[{id:'g',nama:'Guru Uji',peran:'Guru'},{id:'h',nama:'Guru Dua',peran:'Guru'}],
 siswa:['Ayu','Budi','Citra'].map(nama=>({id:nama,nama,kelas:'7A'})),
 rombel:[{tp,id:'r',nama:'7A',waliId:'w'},{tp,id:'z',nama:'8C'}],mapel:[{id:'m',nama:'Matematika',kode:'MTK'}],
 jadwal:['r','z'].flatMap(rombelId=>['3','4'].map(jam=>({id:rombelId+jam,jam,tp,sem,hari,rombelId,mapelId:'m',guruId:rombelId==='r'?'g':'h'}))),
 pengganti:[],kalender:[],presensi:[{siswaId:'Ayu',status:'S',tanggal:t}],presMapel:[],jurnal:[],konfirmasiJP:[],
 absenGuru:[{tanggal:t,guruId:'h'}],perangkat:[],supervisi:[],nilai:[]}});
 api=async(action,p)=>{
 if(action!=='konfirmasiJP')throw Error(action);
 window.sent=p;
 return {ok:true,rows:p.jam.map(jam=>({id:jrId(t,p.rid,jam),tanggal:t,jam,rombelId:p.rid,mapelId:p.mid,guruId:'g',versi:'1',absen:'[["Ayu","S"]]'}))};
 };
 startApp();
};
window.rowsJP=()=>S.d.konfirmasiJP;
window.spyJP=()=>{window.baseJP=api;window.currentJP=()=>S.id;window.dataJP=()=>S.d;window.setApi=f=>api=f};
window.role=(r,id)=>{S.peran=[r];S.id=id;startApp()};
"""
url='http://localhost/index.html'
html=(root/'index.html').read_text().replace('}</script>',hook+'}</script>')
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'))
    p=b.new_page()
    p.clock.set_fixed_time('2026-12-14T09:10:00Z')
    p.set_default_timeout(3000)
    p.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html') if r.request.url==url else r.fulfill(path=root/'assets'/r.request.url.split('/')[-1]) if r.request.url.startswith('http://localhost/assets/') else r.abort())
    q=p.locator
    for w in (1280,390,320):
        p.set_viewport_size(dict(width=w,height=870))
        p.goto(url)
        p.evaluate('demo()')
        expect(q('.jp-summary')).to_contain_text('Ayu — Sakit')
        expect(q('[data-ok]')).to_have_count(1)
        if w==390:
            q('[data-edit]').click()
            q('.jp-form select').nth(1).select_option('X')
            q('.jp-card .btn.pri').click()
            assert p.evaluate('sent.ubah')==[['Budi','X']]
        else:q('[data-ok]').click()
        assert p.evaluate('sent.jam')==[3,4]
        expect(q('.jp-summary')).to_have_count(2)
        p.evaluate("role('Kurikulum','k')")
        expect(q('.jp-banner')).to_contain_text('8C perlu guru pengganti')
        expect(q('.jp-banner')).to_contain_text('1 dari 2')
        assert p.evaluate("document.body.scrollWidth<=innerWidth")
        q('[data-status="Menunggu"]').click()
        expect(q('.jp-list details')).to_have_count(0)
        q('[data-status="Dikonfirmasi"]').click()
        expect(q('.jp-list details')).to_have_count(1)
        q('[data-level]').select_option('8')
        expect(q('.jp-list details')).to_have_count(0)
        if w==390:
            q('#menuHp').click()
            q('[data-jp-search]').fill('supervisi')
            expect(q('.admin-menu-dialog a:visible')).to_have_count(1)
            q('[data-jp-search]').fill('beranda')
            q('.admin-menu-dialog a:visible').click()
        q('[data-piket]').click()
        expect(q('#pkT .on')).to_contain_text('Guru tidak hadir')
        p.evaluate("role('Wali Kelas','w')")
        q('#pkT [data-k=siswa]').click()
        expect(q('[data-ps]')).not_to_have_count(0)
        if w==390:
            p.goto(url)
            p.evaluate('demo()')
            q('.jp-card > select').select_option('4')
            q('[data-ok]').click()
            assert p.evaluate('sent.jam')==[4]
            expect(q('[data-ok]')).to_have_count(1)
        print('Lulus',w)
    b.close()

# Dua sesi berbeda berbagi penyimpanan fiktif. Jam browser dimajukan tanpa menunggu satu menit.
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'))
    def client():
        p=b.new_page(timezone_id='Asia/Jakarta')
        p.clock.install(time='2026-12-14T02:10:00Z')
        p.set_default_timeout(3000)
        p.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html') if r.request.url==url else r.abort())
        p.goto(url)
        p.evaluate('demo()')
        return p
    guru=client()
    wakil=client()
    wakil.evaluate("role('Kurikulum','k')")
    q=wakil.locator
    expect(q('.jp-banner')).to_contain_text('0 dari 2')
    wakil.evaluate("""()=>{
      spyJP(); const base=baseJP;
      window.server={absenGuru:dataJP().absenGuru,pengganti:[],konfirmasiJP:[]};
      window.total=0;
      setApi(async(a,p)=>{
        if(a!=='pantauJP')return base(a,p);
        total++;
        if(window.gagal)throw Error('putus');
        if(window.tunda)await new Promise(resolve=>window.lanjut=resolve);
        return {ok:true,tanggal:p.tanggal,id:currentJP(),data:structuredClone(server)};
      });
    }""")
    q('[data-level]').select_option('7')
    q('.jp-list summary').click()
    guru.locator('[data-ok]').click()
    expect(guru.locator('.jp-summary')).to_have_count(2)
    wakil.evaluate('rows=>server.konfirmasiJP=rows',guru.evaluate('window.rowsJP()'))
    wakil.clock.fast_forward(61000)
    expect(q('.jp-banner')).to_contain_text('1 dari 2')
    expect(q('[data-level]')).to_have_value('7')
    expect(q('.jp-list details[open]')).to_have_count(1)
    expect(q('[data-jp-info]')).to_contain_text('Dicek')
    q('select[aria-label="Jam pelajaran"]').select_option('4')
    q('[data-level]').select_option('8')
    wakil.evaluate("server.pengganti=[{tanggal:'2026-12-14',rombelId:'z',mapelId:'m',guruId:'h',penggantiId:'g',jam:'4'}]")
    wakil.clock.fast_forward(61000)
    expect(q('.jp-list')).to_contain_text('Perlu pengganti')
    expect(q('.pmGrid')).to_contain_text('Periksa ulang')
    wakil.evaluate("dataJP().users.push({id:'cad',nama:'Guru Cadangan',jenis:'Guru'});server.pengganti[0].penggantiId='cad'")
    wakil.clock.fast_forward(61000)
    expect(q('.jp-list')).to_contain_text('Menunggu')
    expect(q('select[aria-label="Jam pelajaran"]')).to_have_value('4')
    wakil.evaluate("window.gagal=true")
    q('[data-jp-refresh]').click()
    expect(q('[data-jp-info]')).to_contain_text('Belum bisa')
    expect(q('.jp-banner')).to_contain_text('1 dari 2')
    wakil.evaluate("window.gagal=false;window.tunda=true;server.pengganti=[]")
    q('[data-jp-refresh]').click()
    wakil.wait_for_function('!!window.lanjut')
    q('[data-status="Menunggu"]').click()
    wakil.evaluate('lanjut()')
    expect(q('.jp-list')).to_contain_text('Menunggu')
    wakil.evaluate('window.tunda=false')
    q('[data-jp-refresh]').click()
    expect(q('.jp-list details')).to_have_count(0)
    # Kurikulum sekaligus guru. Jangan timpa perubahan yang belum disimpan.
    wakil.evaluate("role('Kurikulum','g')")
    q('#jpMine [data-edit]').first.click()
    q('#jpMine .jp-form select').nth(1).select_option('X')
    before=wakil.evaluate('total')
    wakil.clock.fast_forward(61000)
    assert wakil.evaluate('total')==before
    expect(q('#jpMine .jp-form select').nth(1)).to_have_value('X')
    expect(q('[data-jp-info]')).to_contain_text('ditunda')
    q('#jpMine button').filter(has_text='Batal').click()
    wakil.context.set_offline(True)
    q('[data-jp-refresh]').click()
    expect(q('[data-jp-info]')).to_contain_text('Luring')
    wakil.context.set_offline(False)
    expect(q('[data-jp-info]')).to_contain_text('Dicek')
    before=wakil.evaluate('total')
    wakil.evaluate("window.location.hash='piket'")
    expect(q('#pkT')).to_be_visible()
    wakil.clock.fast_forward(61000)
    assert wakil.evaluate('total')==before
    b.close()
    print('Lulus pembaruan dua sesi, filter, kegagalan jaringan dan respons terlambat')
