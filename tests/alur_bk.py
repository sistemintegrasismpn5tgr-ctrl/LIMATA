"""Uji antarmuka laporan BK dengan API fiktif lokal dan Chromium."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
url = 'http://localhost/index.html'
hook = """
window.simulasi=(role,statuses)=>{
  Object.assign(S,{id:role,peran:[role],as:''});
  cur='bk-terusan';
  window.saved=[];
  const rows=statuses.map((status,i)=>({
    id:'uji'+i,versi:'1',nama:'Fiktif '+i,kelas:'8A',tanggal:'2026-12-14',
    konselor:'BK',tujuan:'TU',jenis:'Laporan tindak lanjut',status,
    review:JSON.stringify({keputusan:'Revisi',catatan:'Periksa <tanggal>'})
  }));
  api=async(action,p)=>{
    if(action==='bkTerusanData')return {ok:true,rows};
    if(action==='bkTerusanSimpan')saved.push(p.row);
    return {ok:true};
  };
  const main=document.createElement('main');
  document.body.prepend(main);
  VIEWS[cur](main);
};
"""
html = (root/'index.html').read_text().replace('}</script>', hook+'}</script>')
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page()
    page.set_default_timeout(3000)
    page.route('**/*', lambda r: r.fulfill(body=html,content_type='text/html')
               if r.request.url == url else r.abort())
    q = page.locator

    def buka(role, statuses, n):
        page.goto(url)
        page.evaluate('args=>simulasi(...args)', [role,statuses])
        expect(q('[data-bkd]')).to_have_count(len(statuses))
        q('#bkdMine').check()
        expect(q('[data-bkd]')).to_have_count(n)
        q('[data-bkd]').first.click()

    buka('Kepala Sekolah',['Disetujui','Diajukan'],1)
    expect(q('#bdNext')).to_have_value('')
    q('#bdDo').click()
    expect(q('#bdNext')).to_be_focused()
    q('#bdNext').select_option('Revisi')
    q('#bdDo').click()
    expect(q('#bdNote')).to_be_focused()
    assert page.evaluate('saved.length') == 0
    q('#bdNote').fill('Periksa tanggal')
    q('#bdDo').click()
    expect(q('#bkdMine')).to_be_checked()
    assert page.evaluate('saved.map(x=>[x.id,x.status])') == [['uji1','Revisi']]
    buka('BK',['Diajukan','Revisi','Draf','Disetujui','Ditolak'],3)
    q('#bdEdit').click()
    expect(q('#dlgBody')).to_contain_text('Periksa <tanggal>')
    expect(q('#bdSt')).to_have_value('Draf')
    buka('TU',['Ditindaklanjuti','Diteruskan','Diterima'],2)
    expect(q('#bdNext')).to_have_value('Diterima')
    q('#bdNote').fill('Berkas diterima')
    q('#bdDo').click()
    assert page.evaluate('saved[0].hasilTerima') == 'Berkas diterima'
    browser.close()
    print('Lulus: keputusan KS, revisi BK, penerimaan TU dan filter tindakan.')
