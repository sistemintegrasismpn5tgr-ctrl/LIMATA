"""Periksa integritas keluaran lokal. Tidak mengubah status uji lapangan."""
from pathlib import Path
import fitz, hashlib, zipfile
root=Path(__file__).resolve().parents[1]
P=root/'docs/panduan32'
with open(P/'sha256.txt') as f:
    for line in f:
        h,file=line.strip().split('  ')
        assert hashlib.sha256((root/file).read_bytes()).hexdigest()==h,file
def periksa(pdf):
    for page in pdf:
        assert abs(page.rect.width*25.4/72-215)<0.1
        assert abs(page.rect.height*25.4/72-330)<0.1
        text=page.get_text()
        assert 'LIMATA' in text and 'data fiktif' in text
        assert not any(x in text for x in ['482951','PRIVAT-UJI','https://script.google.com','Terjadi kesalahan'])
        for x,y,u,v,*_ in page.get_text('words'):
            assert 0<=x<u<=page.rect.width and 0<=y<v<=page.rect.height
book=fitz.open(P/'LIMATA.pdf')
periksa(book)
roles=[s.split('|')[0] for s in (P/'peran.txt').read_text().splitlines()]
assert len(book)==41 and len(roles)==19
links=book[0].get_links()
assert len(links)==19
with zipfile.ZipFile(P/'Per-peran.zip') as z:
    assert len(z.namelist())==38 and not z.testzip()
    for i,role in enumerate(roles,1):
        begin=links[i-1]['page']
        assert role in book[begin].get_text()
        for folder in ['Panduan','Lembar-cepat']:
            b=fitz.open(stream=z.read(f'{folder}/{i:02d}-{role.replace(" ","-")}.pdf'),filetype='pdf')
            periksa(b)
            offset=int(folder=='Lembar-cepat')
            assert len(b)==(1 if offset else 3 if i in (1,5) else 2)
            for n,p in enumerate(b):
                assert p.get_text()==book[begin+offset+n].get_text()
                assert role in p.get_text()
print('Lulus lokal · 41 halaman F4, 19 tautan, 19 panduan, 19 lembar cepat dan sidik berkas.')
