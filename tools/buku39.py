"""Jalankan dari akar repo setelah manual32.py. Semua contoh memakai data emulator."""
import os,json,zipfile,fitz
from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor as C
from reportlab.lib.utils import simpleSplit,ImageReader
from reportlab.lib.units import mm

P=Path('docs/panduan39')
A=Path(os.environ.get('MANUAL32','../capture39'))
data=[x.split('|') for x in (P/'peran.txt').read_text().splitlines()]
assert len(data)==19
for f,t in [('R','Regular'),('B','Bold')]:
    fm.registerFont(TTFont(f,'/usr/share/fonts/truetype/open-sans/OpenSans-'+t+'.ttf'))
W,H=215*mm,330*mm
navy='#172D56';vio='#5546B3';ink='#263F5C';line='#D6DFEF';pale='#F1F4FC';mut='#45607E';red='#B2354D';white='#FFFFFF'
c=Canvas(str(P/'LIMATA.pdf'),pagesize=(W,H),pageCompression=1)
c.setTitle('LIMATA • Panduan penggunaan per peran')
c.setAuthor('SMP Negeri 5 Tangerang')
def box(x,y,w,h,color,r=10):
    c.setFillColor(C(color));c.roundRect(x,H-y-h,w,h,r,stroke=0,fill=1)
def txt(x,y,s,z=12,b=False,col=ink):
    f='B' if b else 'R'
    assert x+fm.stringWidth(s,f,z)<W-15,(s,x,z)
    c.setFont(f,z);c.setFillColor(C(col));c.drawString(x,H-y,s)
def para(x,y,s,w,z=12,b=False,col=ink):
    for t in simpleSplit(s,'B' if b else 'R',z,w):
        txt(x,y,t,z,b,col);y+=z*1.42
    return y
def num(x,y,n,color=vio):
    c.setFillColor(C(color));c.circle(x,H-y,11,stroke=0,fill=1)
    txt(x-3.4,y+4,str(n),11,True,white)
def page(title,tag,bookmark):
    c.bookmarkPage(bookmark,fit='XYZ',left=0,top=H,zoom=0);c.addOutlineEntry(title+' / '+tag,bookmark)
    c.drawImage('assets/logo-smpn5.png',36,H-58,34,36,mask='auto',preserveAspectRatio=True)
    txt(79,36,'LIMATA',14,True,navy);txt(79,51,'SMP NEGERI 5 TANGERANG',9,True,mut)
    txt(W-38-fm.stringWidth(tag,'B',10),43,tag,10,True,vio)
    box(36,68,W-72,1,line,0);txt(36,109,title,26,True,navy)
    box(36,881,W-72,1,line,0);txt(36,902,'Contoh menggunakan data fiktif    /    Edisi uji tahap 39    /    F4',9,False,mut)
    txt(W-170,902,'SMPN 5  •  TANGERANG',9,True,vio)
def pic(file,x,y,w,h):
    img=ImageReader(str(A/(file+'.png')))
    a,b=img.getSize();k=min(w/a,h/b);xx=x+(w-a*k)/2
    box(xx-1,y-1,a*k+2,b*k+2,line,3)
    c.drawImage(img,xx,H-y-b*k,a*k,b*k)
    return xx,k
def note(y,label,s):
    box(36,y,W-72,852-y,pale)
    txt(51,y+23,label,11,True,vio)
    assert para(51,y+44,s,W-102,11.3)<=873
def steps(lines,x,y,w,z=12,gap=11):
    for i,s in enumerate(lines,1):
        num(x+11,y-4,i)
        y=para(x+33,y,s,w-33,z)+gap
    return y
page('Panduan penggunaan LIMATA','DAFTAR ISI','isi')
txt(36,139,'Pilih peran untuk membuka cara masuk dan lembar cepatnya.',13)
txt(36,162,'Gunakan alamat resmi yang diberikan sekolah. Jangan bagikan PIN kepada siapa pun.',11,False,mut)
for i,row in enumerate(data,1):
    y=186+(i-1)*34
    if i%2:box(36,y,W-72,31,pale,6)
    txt(45,y+20,'%02d'%i,10,True,vio);txt(70,y+20,row[0],11,True,navy)
    txt(237,y+20,row[2],10.4,False,ink)
    c.linkRect('',f'a{i}',(36,H-y-31,W-36,H-y),relative=0,thickness=0)
txt(36,861,'Setiap lembar cepat dapat dicetak terpisah. Ukuran kertas 215 × 330 mm.',10,False,mut)
c.showPage()
parts=[]
for i,(role,menu,task,a,b,d,tip) in enumerate(data,1):
    start=c.getPageNumber()-1
    siswa=i==10
    page(role,'01   /   CARA MASUK',f'a{i}')
    txt(36,139,'Masuk dengan akun '+('pengurus siswa' if siswa else 'pegawai'),15,True,vio)
    xx,k=pic('osis' if siswa else 'login',36,162,236,340)
    for n,yy in enumerate(([279,353,436] if siswa else [271,412,492]),1):
        num(xx+418*k,162+yy*k,n,red)
    lines=['Pilih Masuk sebagai pengurus OSIS. Isi NIS atau NISN yang terdaftar.' if siswa else 'Ketik NIP atau ID pada kartu akses. Anda juga dapat memilih nama dari daftar.',
    'Ketik PIN dari kartu pribadi lalu tekan Masuk. Di perangkat bersama, matikan Ingat nama saja.' if not siswa else 'Ketik PIN dari kartu pengurus lalu tekan Masuk.',
    'Saat aktivasi, isi kode 12 karakter dari kartu jika diminta. Buat PIN pribadi 6 angka, hindari angka berurutan atau berulang. Ulangi PIN lalu pilih Simpan dan masuk. Selanjutnya gunakan PIN pribadi.']
    assert steps(lines,293,184,280,11.8,15)<493
    txt(36,527,'Catatan OSIS' if siswa else 'Beranda dan pilihan menu',14,True,navy)
    pic('m10' if siswa else 'd'+str(i),36,544,W-72,180)
    t='Pengurus siswa hanya dapat membuka Catatan OSIS. Hubungi Kesiswaan jika identitas atau akses tidak sesuai.' if siswa else 'Buka '+menu+'. Jika merangkap tugas, klik nama di kanan atas lalu Ganti peran. Pilih Semua peran saya untuk kembali.'
    if i==6:t='Buka tab Wali Kelas di Beranda untuk memantau rombel. Jika Anda juga mengajar, klik nama di kanan atas lalu Ganti peran untuk kembali ke Guru.'
    if i==11:t='Menu TU mengikuti pembagian tugas. Contoh ini untuk persuratan. Petugas Dapodik, BOS/BOP dan kepegawaian hanya membuka bidang yang ditugaskan.'
    if i==5:t='Gunakan akun Guru pada hari piket yang ditetapkan. Buka Dasbor Guru Piket dan pastikan nama Anda tertera sebagai petugas.'
    if i==1:t='Gunakan akun pegawai berperan Admin Sistem. Akun utama khusus pengelola memakai PIN pribadi yang disetel pemilik Apps Script. Buka Pegawai & Akun.'
    if i==9:t='Pilih peran OSIS melalui akun pegawai. Buka Ekstrakurikuler & OSIS. Jalur pengurus siswa hanya tersedia untuk mencatat tata tertib.'
    assert para(36,745,t,W-72,11.6)<810
    box(36,808,W-72,57,pale)
    para(48,828,'Jika terkunci, tunggu 15 menit setelah 5 kesalahan. Lupa PIN? Hubungi '+('Kesiswaan' if siswa else 'Admin Sistem')+'. Setelah tersimpan, klik nama di kanan atas lalu Keluar.',W-96,11)
    c.showPage()
    quick=c.getPageNumber()-1
    page(role,'02   /   LEMBAR CEPAT',f'b{i}')
    txt(36,139,menu,13,True,vio)
    txt(36,164,task,16,True,navy)
    xx,k=pic('m'+str(i),36,185,W-72,270)
    x,y,w,h=json.loads((A/f'pos{i}.json').read_text())
    left=xx+x*k-2
    bottom=H-185-(y+h)*k-2
    c.setStrokeColor(C(red));c.setLineWidth(1.4)
    c.roundRect(left,bottom,w*k+4,h*k+4,4,stroke=1,fill=0)
    mid=bottom+2+h*k/2
    c.line(left-12,mid,left-2,mid)
    c.line(left-6,mid-3,left-2,mid);c.line(left-6,mid+3,left-2,mid)
    y=steps([a,b,d],36,489,W-72,12.4,12)
    assert y<716,(i,y)
    note(713,'Yang perlu diperhatikan',tip)
    txt(36,871,('Masuk dengan NIS/NISN pengurus' if siswa else 'Masuk dengan NIP atau ID pegawai')+' dan PIN  •  Periksa hasil sebelum memilih Keluar.',10,False,mut)
    c.showPage()
    if i in (1,5):
        page(role,'03   /   CONTOH',f'c{i}')
        txt(36,147,'Meninjau calon akun' if i==1 else 'Izin pulang satu siswa',17,True,vio)
        pic('calon' if i==1 else 'pulang',36,175,W-72,287)
        items=['Pastikan tahun pelajaran dan semester sesuai. Jika peran sudah ada dan PIN belum dibuat, pilih Aktivasi pegawai berperan. Untuk pegawai tanpa peran, gunakan Buat akun dari penugasan.','Periksa penugasan dan kelas sebelum mencentang. Untuk tugas khusus, buka nama pegawai di Pegawai & Akun dan ikuti persetujuan yang berlaku.','Periksa jumlah akun pada tombol. Jika koneksi terputus, muat ulang daftar pegawai sebelum mengulangi pembuatan akun.'] if i==1 else ['Pilih tanggal yang benar. Di tab Pulang cepat, pilih Izin siswa lalu tentukan kelas dan nama.','Masukkan waktu WIB dan alasan seperlunya. Tekan Simpan catatan dan baca konfirmasi sebelum menyetujui.','Periksa catatan pada tanggal itu. Gunakan Ubah untuk koreksi atau Batalkan jika siswa tidak jadi pulang.']
        steps(items,36,497,W-72,12.3,14)
        note(715,'Pemeriksaan akhir','Pastikan kartu diserahkan kepada pegawai yang benar. Jaga kerahasiaan kode sekali pakai. Singkirkan salinan yang tidak diperlukan.' if i==1 else 'Jika izin mulai pukul 09.00 ketika JP 3 berlangsung, izin otomatis berlaku mulai JP 4. Guru dapat mengoreksi JP yang sedang berjalan.')
        c.showPage()
    parts.append((role,start,quick,c.getPageNumber()-2))
c.save()
doc=fitz.open(P/'LIMATA.pdf')
assert len(doc[0].get_links())==19
with zipfile.ZipFile(P/'Per-peran.zip','w',zipfile.ZIP_DEFLATED) as z:
    for i,(name,start,q,end) in enumerate(parts,1):
        for folder,a,b in [('Panduan',start,end),('Lembar-cepat',q,q)]:
            f=fitz.open()
            f.insert_pdf(doc,from_page=a,to_page=b)
            z.writestr(f'{folder}/{i:02d}-{name.replace(" ","-")}.pdf',f.tobytes(garbage=4,deflate=True))
print(len(doc),'halaman')
