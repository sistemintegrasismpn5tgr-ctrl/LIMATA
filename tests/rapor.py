"""Uji impor Excel, penyuntingan dan F4. Sediakan XLSX_JS sesuai versi di head.html."""
import os, shutil, base64
from pathlib import Path
import fitz
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
lib=Path(os.getenv('XLSX_JS',root.parent/'xlsx.js'))
url='http://localhost/index.html'
hook="""
window.go=()=>{
 const el=document.createElement('section');document.body.prepend(el);el.className='rsTest';
 Object.assign(S,{peran:['Wali Kelas'],id:'w',d:{rombel:[{id:'r',nama:'7E',waliId:'w',tp:'2026/2027'}],
 config:[{id:'tp',value:'2026/2027'},{id:'sem',value:'Ganjil'}],nilai:[],users:[],tugas:[],mapel:[]}});
 const students=Array.from({length:32},(_,i)=>({id:'s'+i,nis:String(100+i),nisn:'00123'+i,nama:'Murid Contoh '+(i+1)}));
 let rows=[],version='';
 api=async(a,p)=>{
   if(a==='raporBaca')return {ok:true,students,rows:structuredClone(rows),version};
   if(a==='raporSimpan'){rows=structuredClone([...p.rows,{sid:'',data:p.meta}]);version='1';return {ok:true,version};}
   throw Error(a)
 };
 rsView(el);
 window.testGuard=()=>{
   const old=window.confirm;
   window.confirm=()=>false;
   const blocked=rsPending()&&!rsLeave();
   if(blocked){
     cur='nilai';
     history.replaceState(null,'','#beranda');
     render();
     if(location.hash!=='#nilai')throw Error('Perubahan tidak dilindungi');
   }
   window.confirm=old;return blocked;
 };
 window.print=()=>{};
};
window.badExcel=()=>{
 const sheet=XLSX.utils.aoa_to_sheet([['Nama','Nilai IPA'],['Murid','']]);
 sheet.B2={t:'e',v:7,f:'1/0'};
 const result=rsParse(sheet,[{id:'a',nama:'Murid'}],new Map([['a',{mapel:[]}]]),[]);
 return result.errors.join(' ');
};
window.file=(bad=false)=>{
 const rows=[['No','NISN','Nama',...rsDefault.flatMap(n=>['Nilai '+n,'Capaian '+n]),'Sakit']];
 for(let i=0;i<32;i++)rows.push([i+1,'00123'+i,'Murid Contoh '+(i+1),...rsDefault.flatMap((n,j)=>[j?82:0,'Menguasai materi dan mampu menjelaskan kembali konsep yang dipelajari dalam kegiatan di kelas. '.repeat(j===0?7:3)]),0]);
 if(bad){rows.push(rows[1]);rows[2][3]=104;}
 const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(rows),'Leger');
 return XLSX.write(wb,{type:'base64',bookType:'xlsx'});
};
"""
html=(root/'index.html').read_text().replace('}</script>',hook+'}</script>')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    page=browser.new_page()
    page.set_default_timeout(15000)
    page.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html') if r.request.url==url else r.fulfill(path=lib,content_type='text/javascript') if r.request.url.endswith('xlsx.full.min.js') else r.abort())
    page.on('pageerror',lambda e:print(e))
    page.on('dialog',lambda d:d.accept())
    page.goto(url)
    page.evaluate('go()')
    assert 'B2' in page.evaluate('badExcel()')
    q=page.locator
    for bad in (True,False):
        q('#rsFile').set_input_files(dict(name='kelas.xlsx',mimeType='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer=base64.b64decode(page.evaluate('file',bad))))
        if bad:
            expect(q('#rsApply')).to_be_disabled()
            expect(q('#rsReview')).to_contain_text('2 kesalahan')
            q('#rsCancel').click()
    q('#rsMapping summary').click()
    q('#rsc3').fill('Nilai Pendidikan Agama Islam dan Budi Pekerti')
    expect(q('#rsApply')).to_be_disabled()
    q('#rsMap').click()
    q('#rsMapping summary').click()
    q('#rsApply').click()
    n=q('[aria-label="Nilai 1"]')
    expect(n).to_have_value('0')
    expect(q('#rsProgress')).to_contain_text('32 dari 32')
    assert page.evaluate('testGuard()')
    q('#rsUndo').click()
    expect(n).to_have_value('')
    expect(q('#rsSave')).to_be_disabled()
    expect(q('#rsProgress')).to_contain_text('0 dari 32')
    q('#rsFile').set_input_files(dict(name='ulang.xlsx',mimeType='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer=base64.b64decode(page.evaluate('file',False))))
    q('#rsApply').click()
    q('#rsNext').click()
    n.fill('')
    expect(q('#rsProgress')).to_contain_text('31 dari 32')
    q('#rsPrev').click()
    q('#rsGap').click()
    expect(n).to_have_value('')
    n.fill('0')
    q('#rsPrev').click()
    n.fill('97')
    q('#rs-catatan').fill('Pertahankan semangat belajar.')
    q('#rsPanel summary').click()
    q('#rsmtanggal').fill('2026-12-18')
    q('#rsSave').click()
    expect(q('#rsStatus')).to_contain_text('tersimpan')
    expect(q('#rsUndo')).to_be_disabled()
    assert not page.evaluate('testGuard()')
    q('#rsLoad').click()
    expect(n).to_have_value('97')
    with page.expect_download() as download:
        q('#rsExcel').click()
    q('#rsFile').set_input_files(dict(name='ulang.xlsx',mimeType='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer=download.value.path().read_bytes()))
    expect(q('#rsReview')).to_contain_text('0 siswa berubah · 0 kesalahan')
    q('#rsCancel').click()
    q('#rsOne').click()
    expect(q('#pv .rsPaper')).to_have_count(2)
    expect(q('#pv .rsPaper').first).to_contain_text('Koding dan Kecerdasan')
    expect(q('#pv .rsPaper').last).to_contain_text('Kokurikuler')
    q('#pvC').click()
    last=q('[aria-label="Capaian 11"]')
    initial=last.input_value()
    last.fill('Materi fiktif. '*140)
    q('#rsOne').click()
    expect(q('#pv .rsPaper').first).not_to_contain_text('Koding dan Kecerdasan')
    expect(q('#pv .rsPaper').nth(1)).to_contain_text('Koding dan Kecerdasan')
    q('#pvC').click()
    last.fill(initial)
    q('#rsAll').click()
    expect(q('#pv .rsPaper')).to_have_count(64)
    q('#pvP').evaluate('b=>b.click()')
    page.wait_for_selector('body.pr')
    page.add_style_tag(content='@media print{.rsTest{display:none}}')
    pdf=page.pdf(prefer_css_page_size=True)
    d=fitz.open(stream=pdf,filetype='pdf')
    print('PDF',len(d))
    assert len(d)==64
    import re
    names=[re.search(r'Murid Contoh [0-9]+',p.get_text())[0] for p in d]
    assert names[::2]==names[1::2] and len(set(names))==32
    for i,p in enumerate(d):
        text=p.get_text()
        assert abs(p.rect.width-609.45)<2 and abs(p.rect.height-935.43)<2
        assert 'Murid Contoh ' in text and 'Halaman' in text
        assert ('Kepala Sekolah' if i%2 else 'LAPORAN HASIL BELAJAR') in text
    assert '97' in d[0].get_text() and 'Pertahankan' in d[1].get_text()
    if os.getenv('REVIEW'):Path(os.environ['REVIEW']).write_bytes(pdf)
    browser.close()
    print('Lulus: impor, kesalahan, sunting, simpan, buka ulang, cetak kelas.')
