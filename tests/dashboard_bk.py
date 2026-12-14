"""Uji Dashboard BK di Chromium dengan data fiktif lokal."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright, expect

url = 'http://localhost/index.html'
hook = """
window.buka=(as='')=>{
  Object.assign(S,{id:'k',peran:['BK'],as,d:{bk:[],siswa:[]}});
  const s={id:'a',nama:'Siswa Uji',nis:'123',kelas:'8A'};
  const x={siswaId:'a',tanggal:'2026-10-03'};
  const c={id:'c',judul:'Contoh',kategori:'Pendampingan',siswa:JSON.stringify([{...s,peran:'Saksi'}]),konselor:'k',status:'Terbuka',tanggal:'2026-09-01'};
  api=async action=>action==='getAll'?{ok:true,data:{
    siswa:[s,{...s,id:'b',nama:'Lain',nis:'456'}],anggota:[{...x,rombelId:'r',tp:'2025/2026'}],
    rombel:[{id:'r',nama:'7B'}],bk:[],ksBina:[{...x,kategori:'Rujukan BK',tindakan:'Pantau'}],
    presensi:[{...x,status:'T'}],tatib:[{...x,jenis:'Jangan tampil',status:'Diajukan'}],
    prestasi:[{...x,lomba:'Catur',status:'Terverifikasi'}]
  }}:{ok:true,kasus:[c,{...c,konselor:'lain',id:'z',kategori:'Rahasia lain'}],
    tahap:[{kasusId:'c',jenis:'Home visit',hasil:'<uji>',target:'2020-01-01',tanggal:'2019-12-31'}],
    program:[{konselor:'k',jenis:'Jadwal layanan',judul:'Pertemuan',tanggal:'2030-05-01'}]};
  const main=document.createElement('main');document.body.prepend(main);VIEWS.bk(main);
};
"""
root = Path(__file__).resolve().parents[1]
html = (root/'index.html').read_text().replace('}</script>',hook+'}</script>')
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page()
    page.set_default_timeout(2500)
    page.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html') if r.request.url==url else r.abort())
    q = page.locator
    for width in (390,1280):
        page.set_viewport_size(dict(width=width,height=850))
        page.goto(url)
        page.evaluate('buka()')
        q('#bkDash').click()
        expect(q('[data-agenda]')).to_have_count(3)
        q('[data-agenda]').filter(has_text='Rujukan BK').click()
        h = q('#bhHistory')
        for text in ('Terlambat 1','Catur','7B','Saksi','Home visit','<uji>','Pantau'):
            expect(h).to_contain_text(text)
        for text in ('Rahasia lain','Jangan tampil'):
            expect(h).not_to_contain_text(text)
        q('#bhQ').fill('456')
        expect(h).to_be_empty()
        q('#bhS').select_option('b')
        expect(h).to_contain_text('Belum ada riwayat')
        q('#bhMonth').fill('2026-09')
        q('#bhSemester' if width==390 else '#bhMonthly').click()
        expect(q('#pv')).to_contain_text('2026-07 sampai 2026-12' if width==390 else '2026-09')
        expect(q('#pv')).not_to_contain_text('Siswa Uji')
        expect(q('#pv tr').filter(has_text='Kasus baru')).to_contain_text('1')
    page.goto(url)
    page.evaluate("buka('BK')")
    expect(q('#bkDash')).to_have_count(0)
    browser.close()
    print('Dashboard BK lulus di layar ponsel, desktop dan mode pratinjau.')
