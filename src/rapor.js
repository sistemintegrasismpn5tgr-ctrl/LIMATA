/* Rapor semester F4. Jangan simpan nilai atau berkas unggahan di localStorage. */
const rsDefault=['Pendidikan Agama Islam dan Budi Pekerti','Pendidikan Pancasila','Bahasa Indonesia','Matematika (Umum)','Ilmu Pengetahuan Alam (IPA)','Ilmu Pengetahuan Sosial (IPS)','Bahasa Inggris','Pendidikan Jasmani, Olahraga, dan Kesehatan','Seni, Budaya, dan Prakarya','Informatika','Koding dan Kecerdasan Artifisial'];
const rsExtra={koku:'Kokurikuler',sakit:'Sakit',izin:'Izin',alpa:'Tanpa Keterangan',catatan:'Catatan Wali Kelas',tanggapan:'Tanggapan Orang Tua'};
const rsMeta={sekolah:'Sekolah',alamat:'Alamat',fase:'Fase',kota:'Kota',tanggal:'Tanggal rapor',wali:'Wali kelas',nip:'NIP wali kelas',kepsek:'Kepala sekolah',nipKS:'NIP kepala sekolah'};
const rsNorm=x=>String(x??'').trim().toLowerCase().replace(/[^a-z0-9]/g,'');
const rsNum=(v,days=false)=>{
 const raw=String(v??'').trim().replace(',','.');
 if(raw&&(!(days?/^\d{1,3}$/:/^\d{1,3}(\.\d{1,2})?$/).test(raw)||!days&&+raw>100))throw Error(days?'Gunakan jumlah hari bulat 0–999.':'Nilai harus 0–100 dengan maksimal dua desimal.');
 return raw;
};
function rsExcel(students,records){
 const subjects=uniq(students.flatMap(s=>records.get(s.id).mapel.map(m=>m.nama)));
 const n=Math.max(2,...students.map(s=>records.get(s.id).eks.length));
 const head=['NIS','NISN','Nama',...subjects.flatMap(m=>['Nilai '+m,'Capaian '+m]),...Object.values(rsExtra)];
 for(let i=1;i<=n;i++)head.push('Ekskul '+i,'Keterangan Ekskul '+i);
 const rows=students.map(s=>{
   const r=records.get(s.id);
   return [String(s.nis||''),String(s.nisn||''),s.nama,...subjects.flatMap(m=>{
     const x=r.mapel.find(v=>v.nama===m);return [x?.nilai??'',x?.capaian||''];
   }),...Object.keys(rsExtra).map(k=>r[k]),...r.eks.flatMap(e=>[e.nama,e.ket])];
 });
 const sheet=XLSX.utils.aoa_to_sheet([head,...rows]);
 sheet['!cols']=head.map(h=>({wch:Math.max(18,Math.min(55,h.length+6))}));
 const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,sheet,'Leger');
 return wb;
}
function rsParse(sheet,students,records,subjects,options={}){
 const grid=XLSX.utils.sheet_to_json(sheet,{header:1,defval:'',raw:true,blankrows:true});
 const idx=options.header!=null?options.header:grid.findIndex(row=>row.some(v=>['nisn','nis','nama','namasiswa','namamurid','namapesertadidik'].includes(rsNorm(v))));
 if(!Number.isInteger(idx)||idx<0||!grid[idx])throw Error('Judul kolom NIS, NISN atau Nama tidak ditemukan.');
 const cols={},used=new Set(),ignored=[],aliases=new Map();
 for(const m of subjects)for(const a of [m.nama,m.kode].filter(Boolean))aliases.set(rsNorm(a),m.nama);
 for(const o of records.values())for(const m of o.mapel)aliases.set(rsNorm(m.nama),m.nama);
 const extra=Object.fromEntries(Object.entries(rsExtra).map(([k,v])=>[rsNorm(v),k]));
 const fields=grid[idx].map((value,i)=>{
   const text=String(options.columns?.[i]??value).trim(),key=rsNorm(text);
   if(!key||['no','nomor','jumlah','total','ratarata','peringkat','ranking'].includes(key))return;
   const id=['nama','namasiswa','namamurid','namapesertadidik'].includes(key)?'nama':['nis','nisn'].includes(key)?key:null;
   if(id){if(id in cols)throw Error('Kolom ganda: '+text);cols[id]=i;return;}
   let f;
   const eks=key.match(/^(keterangan)?(ekskul|ekstrakurikuler)(\d+)$/);
   if(extra[key]||['alpha','alpa'].includes(key))f={k:extra[key]||'alpa'};
   else if(eks&&+eks[3]>=1&&+eks[3]<=15)f={index:+eks[3]-1,k:eks[1]?'ket':'nama'};
   else{
     const match=text.match(/^(nilai(?: akhir)?|capaian(?: kompetensi)?|deskripsi)\s*[:\-]?\s+(.+)$/i);
     const label=match?match[2].trim():text;
     const nama=aliases.get(rsNorm(label))||(match?label:null);
     if(!nama){ignored.push(text);return;}
     f={nama,k:match&&!/^nilai/i.test(match[1])?'capaian':'nilai'};
   }
   const token=JSON.stringify(f);
   if(used.has(token))throw Error('Kolom ganda: '+text);
   used.add(token);return f;
 });
 if(!used.size)throw Error('Kolom tidak dikenali. Gunakan template atau judul seperti Nilai IPA dan Capaian IPA.');
 const changes=[],seen=new Set(),errors=[];
 grid.slice(idx+1).forEach((row,j)=>{
   const line=idx+j+2;
   const get=k=>String(row[cols[k]]??'').trim();
   const ids=['nisn','nis'].filter(k=>get(k));
   if(!ids.length&&!get('nama')&&!row.some(v=>String(v).trim()))return;
   try{
     const offset=XLSX.utils.decode_range(sheet['!ref']).s;
     for(let i=0;i<fields.length;i++){
       if(!fields[i]&&!Object.values(cols).includes(i))continue;
       const addr=XLSX.utils.encode_cell({r:offset.r+line-1,c:offset.c+i}),cell=sheet[addr];
       if(cell&&(cell.t==='e'||cell.f&&cell.v==null))throw Error('Periksa sel '+addr+'. Perbaiki rumus dan simpan ulang di Excel.');
     }
     let matches=students;
     for(const k of ids)matches=matches.filter(s=>s[k]&&String(s[k]).replace(/^0+/,'')===get(k).replace(/^0+/,''));
     if(get('nama'))matches=matches.filter(s=>normH(s.nama)===normH(get('nama')));
     if((!ids.length&&!get('nama'))||matches.length!==1)throw Error('Identitas tidak cocok atau tidak unik.');
     const s=matches[0];
     if(seen.has(s.id))throw Error('Siswa berulang.');
     seen.add(s.id);
     const data=JSON.parse(JSON.stringify(records.get(s.id)));
     let changed=0,overwrite=0;const diff=[];
     fields.forEach((f,i)=>{
       if(!f||!String(row[i]??'').trim())return;
       let dest=data,v=String(row[i]).trim();
       if(f.nama){
         dest=data.mapel.find(m=>rsNorm(m.nama)===rsNorm(f.nama));
         if(!dest){dest={nama:f.nama,nilai:'',capaian:''};data.mapel.push(dest);}
       }else if(f.index!=null){
         while(data.eks.length<=f.index)data.eks.push({nama:'',ket:''});
         dest=data.eks[f.index];
       }
       if(f.k==='nilai'||['sakit','izin','alpa'].includes(f.k))v=rsNum(v,f.k!=='nilai');
       if(dest[f.k]!==v){if(dest[f.k])overwrite++;
         diff.push([s.nama,grid[idx][i],dest[f.k]||'—',v]);changed++;dest[f.k]=v;}
     });
     if(changed)changes.push({s,data,changed,overwrite,diff});
   }catch(e){errors.push('Baris '+line+' · '+e.message);}
 });
 return {changes,errors,ignored};
}

function rsPending(){
 return !!document.querySelector('#rsPanel[data-dirty="1"]')&&!!S.d&&!S.as;
}
function rsLeave(){
 if(!rsPending())return true;
 if($('#rsEdit')?.disabled){toast('Tunggu penyimpanan rapor selesai.');return false;}
 return confirm('Perubahan rapor belum disimpan. Tinggalkan halaman dan buang perubahan?');
}
function rsView(el){
 const wide=has('Kurikulum','Admin Sistem'),classes=rombelTP().filter(r=>wide||has('Kepala Sekolah')||r.waliId===S.id);
 if(!classes.length){el.textContent='Belum ada kelas yang dapat dibuka.';return;}
 el.innerHTML='<div class="btns">'+ksfSel('rsClass','Kelas',classes.map(c=>[c.id,c.nama]),classes[0].id)+'<button class="btn" id="rsLoad">Muat kelas</button></div><div id="rsPanel"></div>';
 const panel=$('#rsPanel'),owner=S.id;
 let generation=0,dirty=false,rid='';
 const valid=()=>el.isConnected&&S.id===owner&&!S.as;
 async function load(){
   if(!valid())return;
   if(dirty&&!confirm('Muat ulang dan lepaskan perubahan yang belum disimpan?')){$('#rsClass').value=rid;return;}
   const cls=classes.find(c=>c.id===$('#rsClass').value);
   const seq=++generation;
   dirty=false;delete panel.dataset.dirty;panel.textContent='';
   if(!cls)return;
   rid=cls.id;
   const period={rid,tp:tpAktif(),sem:semAktif()},write=wide||has('Wali Kelas')&&cls.waliId===owner;
   panel.textContent='Memuat rapor…';
   try{
     const res=await api('raporBaca',period);
     if(!valid()||seq!==generation)return;
     if(!res.ok)throw Error(res.error||'Perbarui Code.gs terlebih dahulu.');
     const students=res.students.sort(urutNama);
     if(!students.length){panel.textContent='Belum ada siswa aktif di kelas ini.';return;}
     const teacher=(S.d.users||[]).find(x=>x.id===cls.waliId)||{};
     const saved=new Map(res.rows.map(x=>[x.sid,x.data]));
     const meta=saved.get('')||{sekolah:cfg('sekolah'),alamat:cfg('alamat'),fase:'D',kota:cfg('kota'),tanggal:'',wali:teacher.nama||'',nip:teacher.nip||'',kepsek:cfg('kepsek'),nipKS:cfg('nipKepsek')};
     const subjects=live('mapel').filter(m=>tugasAktif().some(t=>t.rombelId===rid&&t.mapelId===m.id));
     const list=subjects.length?subjects.map(m=>m.nama):rsDefault;
     const records=new Map(students.map(s=>[s.id,saved.get(s.id)||{mapel:list.map(nama=>({nama,nilai:'',capaian:''})),eks:[{nama:'',ket:''},{nama:'',ket:''}],koku:'',catatan:'',tanggapan:'',sakit:'',izin:'',alpa:''}]));
     let version=res.version,busy=false,undo=null;
     const modified=new Set(),prefix='Rapor '+cls.nama+' · '+period.sem;
     panel.innerHTML=`<p class="note small">Rapor F4 · ${students.length} siswa. Perubahan hanya untuk rapor semester. Simpan sebelum berpindah menu. Sel kosong pada Excel tidak menimpa isian. ${subjects.length?'':'Daftar mapel awal mengikuti contoh 7E. Periksa dan sesuaikan.'}</p>
       <div class="btns"><button class="btn" id="rsExcel">Unduh leger kelas (.xlsx)</button>
       ${write?'<label class="f">Impor leger Excel<input id="rsFile" type="file" accept=".xls,.xlsx"></label><button class="btn" id="rsIsi">Isi dari LIMATA</button><button class="btn pri" id="rsSave" disabled>Simpan perubahan</button><button class="btn" id="rsUndo" disabled>Urungkan impor</button>':''}</div>
       <p id="rsStatus" role="status"></p>
       <details><summary>Identitas sekolah dan tanda tangan</summary><fieldset id="rsMeta" class="grid2" style="min-width:0;border:0" ${write?'':'disabled'}>${Object.entries(rsMeta).map(([k,l])=>ksfInput('rsm'+k,l,meta[k],k==='tanggal'?'date':'text')).join('')}</fieldset></details>
       <div class="btns">${ksfSel('rsStudent','Murid',students.map(s=>[s.id,s.nama+' · '+(s.nis||s.nisn||'')]),students[0].id)}
       <button class="btn" id="rsOne">Cetak siswa</button><button class="btn" id="rsAll">Cetak satu kelas</button></div>
       <div class="btns"><button class="btn sm" id="rsPrev">← Sebelumnya</button><button class="btn sm" id="rsNext">Berikutnya →</button>
       <button class="btn sm" id="rsGap">Cari yang belum lengkap</button></div>
       <p class="note small" id="rsProgress" role="status"></p>
       <fieldset style="min-width:0;border:0;padding:0" id="rsEdit" ${write?'':'disabled'}></fieldset>`;
     $('#rsStudent').options[0].remove();
     const status=$('#rsStatus'),editor=$('#rsEdit'),current=()=>$('#rsStudent').value;
     function issues(r){
       const missing=[];
       for(const m of r.mapel){
         if(!m.nama.trim())missing.push('Nama mapel kosong');
         if(!String(m.nilai).trim())missing.push('Nilai '+m.nama);
         else try{rsNum(m.nilai);}catch(e){missing.push('Nilai tidak valid '+m.nama);}
         if(!m.capaian.trim())missing.push('Capaian '+m.nama);
       }
       return missing;
     }
     const selector=$('#rsStudent');
     function progress(){
       const i=selector.selectedIndex,gaps=issues(records.get(current()));
       const count=students.filter(s=>issues(records.get(s.id)).length===0).length;
       $('#rsProgress').textContent='Nilai dan capaian lengkap untuk '+count+' dari '+students.length+' siswa. '+
         (gaps.length?'Periksa '+gaps.slice(0,3).join(', ')+(gaps.length>3?' dan '+(gaps.length-3)+' lainnya.':'.'):'Nilai dan capaian siswa ini lengkap.');
       $('#rsPrev').disabled=i===0;$('#rsNext').disabled=i===students.length-1;
       $('#rsGap').disabled=count===students.length;
     }
     function step(delta,gap=false){
       if(busy)return;
       for(let i=1;i<=students.length;i++){
         const n=(selector.selectedIndex+delta*i+students.length)%students.length;
         if(!gap||issues(records.get(students[n].id)).length){selector.selectedIndex=n;edit();return;}
       }
     }
     $('#rsPrev').onclick=()=>step(-1);$('#rsNext').onclick=()=>step(1);$('#rsGap').onclick=()=>step(1,true);
     function mark(sid){
       if(sid)modified.add(sid);
       dirty=true;panel.dataset.dirty='1';$('#rsSave').disabled=false;progress();
       status.textContent='Belum disimpan · '+modified.size+' siswa berubah. Cetak memakai isi terbaru.';
     }
     function edit(){
       const sid=current(),r=records.get(sid);
       editor.innerHTML='<h3>Nilai akhir dan capaian kompetensi</h3><div class="scroll"><table><thead><tr><th>Mapel</th><th>Nilai</th><th>Capaian kompetensi</th><th></th></tr></thead><tbody>'+
         r.mapel.map((m,i)=>`<tr><td><input aria-label="Mapel ${i+1}" style="min-width:145px" value="${esc(m.nama)}"></td><td><input aria-label="Nilai ${i+1}" style="width:78px" inputmode="decimal" value="${esc(m.nilai)}"></td><td style="width:55%"><textarea aria-label="Capaian ${i+1}" style="width:100%;min-width:190px" rows="3">${esc(m.capaian)}</textarea></td><td><button class="btn sm" data-del="${i}">Hapus</button></td></tr>`).join('')+
         '</tbody></table></div><button class="btn sm" id="rsAdd">+ Mapel</button>'+ksfArea('rs-koku',rsExtra.koku,r.koku)+
         '<h3>Ekstrakurikuler</h3>'+r.eks.map((x,i)=>'<div class="grid2">'+ksfInput('re'+i,'Ekskul '+(i+1),x.nama)+ksfInput('rk'+i,'Keterangan',x.ket)+'</div>').join('')+
         '<button class="btn sm" id="rsEks">+ Ekskul</button><div class="btns">'+['sakit','izin','alpa'].map(k=>ksfInput('rs-'+k,rsExtra[k]+' (hari)',r[k],'number')).join('')+'</div>'+
         ['catatan','tanggapan'].map(k=>ksfArea('rs-'+k,rsExtra[k],r[k])).join('');
       progress();if(!write)return;
       function bind(node,obj,k){node.oninput=()=>{obj[k]=node.value;mark(sid);};}
       editor.querySelectorAll('tbody tr').forEach((tr,i)=>{
         tr.querySelectorAll('input,textarea').forEach((n,j)=>bind(n,r.mapel[i],['nama','nilai','capaian'][j]));
         tr.querySelector('button').onclick=()=>{if(r.mapel.length>1&&confirm('Hapus mapel ini dari rapor siswa terpilih?')){r.mapel.splice(i,1);mark(sid);edit();}};
       });
       Object.keys(rsExtra).forEach(k=>bind($('#rs-'+k),r,k));
       r.eks.forEach((x,i)=>{bind($('#re'+i),x,'nama');bind($('#rk'+i),x,'ket');});
       $('#rsAdd').onclick=()=>{if(r.mapel.length<40){r.mapel.push({nama:'',nilai:'',capaian:''});mark(sid);edit();}};
       $('#rsEks').onclick=()=>{if(r.eks.length<15){r.eks.push({nama:'',ket:''});mark(sid);edit();}};
     }
     function check(s){
       const r=records.get(s.id),names=new Set();
       try{
         for(const m of r.mapel){
           const key=rsNorm(m.nama);
           if(!key||names.has(key))throw Error('Mapel kosong atau ganda.');
           names.add(key);m.nilai=rsNum(m.nilai);
         }
         for(const k of ['sakit','izin','alpa'])rsNum(r[k],true);
       }catch(e){throw Error(s.nama+' · '+e.message);}
     }
     $('#rsStudent').onchange=edit;edit();
     $('#rsExcel').onclick=()=>saveFile(prefix+'.xlsx',xlsxBlob(rsExcel(students,records)));
     function print(selected){
       try{
         selected.forEach(check);
         const blanks=selected.filter(s=>records.get(s.id).mapel.some(m=>m.nilai===''||!m.capaian.trim())).length;
         if((blanks||!meta.tanggal)&&!confirm('Nilai/capaian belum lengkap pada '+blanks+' rapor.'+(!meta.tanggal?' Tanggal rapor kosong.':'')+' Tetap pratinjau?'))return;
         pratinjau(prefix,selected.flatMap(s=>rsPages(s,records.get(s.id),meta,cls.nama,period)));
       }catch(e){status.textContent=e.message;}
     }
     $('#rsOne').onclick=()=>print(students.filter(s=>s.id===current()));
     $('#rsAll').onclick=()=>print(students);
     if(!write)return;
     for(const k of Object.keys(rsMeta))$('#rsm'+k).oninput=e=>{meta[k]=e.target.value;mark();};
     $('#rsIsi').onclick=async()=>{
       if(busy||!valid())return;
       const button=$('#rsIsi');
       button.disabled=true;
       try{
         await pastikanTabel(['nilai','presensi']);
         if(!valid()||seq!==generation||busy)return;
         if(['nilai','presensi'].some(k=>!Array.isArray(S.d[k])||BELUM.has(S.d[k])))throw Error('Nilai atau presensi belum termuat.');
         dialog(`<h2>Isi bagian kosong · ${esc(cls.nama)}</h2>
           <p>Nilai dihitung dari komponen buku nilai yang tersedia sesuai bobot aktif. Mapel dicocokkan berdasarkan nama. Periksa kembali nilai dan deskripsi sebelum menyimpan.</p>
           <label><input type="checkbox" id="kuNilai" checked> Nilai dan capaian</label>
           <label><input type="checkbox" id="kuPres" checked> Sakit, izin dan alpa harian · ${kurRentang().join(' – ')}</label>
           <p class="small">Presensi per jam, terlambat, dispensasi dan hari tanpa catatan tidak ditambahkan. Isian lama tetap dipertahankan.</p>
           <div id="kuPreview"></div><div class="btns"><button class="btn" id="kuBatal">Batal</button><button class="btn pri" id="kuIsi">Terapkan ke draf</button></div>`,close=>{
           let changes=[];
           function preview(){
             changes=kurIsian(students,records,rid,subjects,$('#kuNilai').checked,$('#kuPres').checked);
             $('#kuIsi').disabled=!changes.length;
             $('#kuPreview').innerHTML='<p>'+changes.length+' siswa akan diperbarui.</p><div class="scroll" style="max-height:35vh">'+changes.map(x=>'<p><b>'+esc(x.s.nama)+'</b> · '+esc(x.detail.join(', '))+'</p>').join('')+'</div>';
           }
           $('#kuBatal').onclick=close;
           $('#kuNilai').onchange=$('#kuPres').onchange=preview;
           $('#kuIsi').onclick=()=>{
             if(busy||!valid()||seq!==generation)return;
             undo={rows:changes.map(x=>[x.s.id,records.get(x.s.id)]),changed:new Set(modified)};
             for(const x of changes){records.set(x.s.id,x.data);modified.add(x.s.id)}
             $('#rsUndo').disabled=false;close();mark();edit();
           };
           preview();
         });
       }catch(e){status.textContent=e.message}
       finally{button.disabled=false}
     };
     $('#rsUndo').onclick=()=>{
       if(!undo||busy||!confirm('Kembalikan isian siswa yang terkena impor terakhir? Edit setelah impor untuk siswa tersebut juga akan dibatalkan.'))return;
       for(const [sid,old] of undo.rows){
         records.set(sid,old);
         if(!undo.changed.has(sid))modified.delete(sid);
       }
       dirty=modified.size>0||JSON.stringify(meta)!==initialMeta;
       panel.dataset.dirty=dirty?'1':'0';
       $('#rsSave').disabled=!dirty;$('#rsUndo').disabled=true;
       status.textContent='Impor dibatalkan.'+(dirty?' Masih ada perubahan yang belum disimpan.':'');
       undo=null;edit();
     };
     let initialMeta=JSON.stringify(meta);
     $('#rsSave').onclick=async()=>{
       if(busy||!valid())return;
       busy=true;
       const controls=el.querySelectorAll('#rsClass,#rsLoad,#rsFile,#rsStudent,#rsEdit,#rsMeta,#rsSave,#rsIsi');
       controls.forEach(n=>n.disabled=true);
       try{
         students.filter(s=>modified.has(s.id)).forEach(check);
         const rows=[...modified].map(sid=>({sid,data:records.get(sid)}));
         const result=await api('raporSimpan',{...period,meta,rows,version});
         if(!result.ok)throw Error(result.error);
         version=result.version;modified.clear();dirty=false;delete panel.dataset.dirty;
         initialMeta=JSON.stringify(meta);undo=null;if(valid())$('#rsUndo').disabled=true;status.textContent='Rapor tersimpan di server.';
       }catch(e){status.textContent='Belum tersimpan. '+e.message;}
       finally{busy=false;controls.forEach(n=>n.disabled=false);if(valid())$('#rsSave').disabled=!dirty;}
     };
     $('#rsFile').onchange=async e=>{
       const file=e.target.files[0];e.target.value='';if(!file)return;
       try{
         const wb=XLSX.read(await file.arrayBuffer(),{type:'array'});
         if(!valid()||seq!==generation||busy)return;
         dialog('<h2 data-wide>Periksa impor leger</h2>'+ksfSel('rsSheet','Lembar Excel',wb.SheetNames,wb.SheetNames[0])+`<details id="rsMapping"><summary>Sesuaikan baris judul dan kolom</summary>
           <label class="f">Nomor baris judul<input id="rsHeader" type="number" min="1"></label>
           <p>Ganti judul untuk impor ini saja. Gunakan NIS, NISN, Nama, Nilai [mapel], Capaian [mapel] atau kosongkan untuk melewati kolom.</p>
           <div class="scroll" style="max-height:28vh" id="rsColumns"></div><button class="btn" id="rsMap">Periksa ulang</button></details><div id="rsReview"></div><div class="btns"><button class="btn pri" id="rsApply">Terapkan ke editor</button><button class="btn" id="rsCancel">Batal</button></div>`,close=>{
           $('#rsCancel').onclick=close;
           let options={};
           const review=()=>{
             const btn=$('#rsApply'),box=$('#rsReview');btn.disabled=true;
             try{
               const {changes,errors,ignored}=rsParse(wb.Sheets[$('#rsSheet').value],students,records,subjects,options);
               box.innerHTML='<p>'+changes.length+' siswa berubah · '+errors.length+' kesalahan. Sel kosong dilewati. Periksa sebelum menyimpan.</p>'+
                 (ignored.length?'<p>Kolom diabaikan: '+esc(ignored.join(', '))+'</p>':'')+
                 '<div class="scroll" style="max-height:42vh">'+errors.map(x=>'<p>'+esc(x)+'</p>').join('')+
                 lwSpTabel(['Nama','Perubahan','Menimpa isian lama'],changes.map(x=>[x.s.nama,x.changed,x.overwrite]))+'</div>'+(changes.length?'<details id="rsDiff"><summary>Lihat perubahan per sel</summary><div class="scroll" style="max-height:35vh"></div></details>':'');
               const details=$('#rsDiff');
               if(details)details.ontoggle=()=>{
                 if(details.open&&!details.lastChild.firstChild)details.lastChild.innerHTML=lwSpTabel(['Nama','Kolom','Sebelumnya','Sesudah'],changes.flatMap(x=>x.diff));
               };
               btn.disabled=!!errors.length||!changes.length;
               btn.onclick=()=>{
                 if(!valid()||busy||seq!==generation)return;
                 undo={rows:changes.map(x=>[x.s.id,records.get(x.s.id)]),changed:new Set(modified)};
                 $('#rsUndo').disabled=false;
                 for(const x of changes){records.set(x.s.id,x.data);modified.add(x.s.id);}
                 mark();
                 $('#rsStudent').value=changes[0].s.id;edit();close();
               };
             }catch(err){box.textContent=err.message;}
           };
           const columns=()=>{
             $('#rsApply').disabled=true;
             const sheet=wb.Sheets[$('#rsSheet').value];
             if(!sheet){$('#rsColumns').innerHTML='';return;}
             const grid=XLSX.utils.sheet_to_json(sheet,{header:1,defval:'',blankrows:true});
             const row=grid[Number($('#rsHeader').value)-1]||[];
             $('#rsColumns').innerHTML=row.map((v,i)=>ksfInput('rsc'+i,XLSX.utils.encode_col(i)+' · '+(v||'Tanpa judul'),v)).join('');
           };
           const choose=()=>{
             options={};const sheet=wb.Sheets[$('#rsSheet').value];
             const grid=sheet?XLSX.utils.sheet_to_json(sheet,{header:1,defval:'',blankrows:true}):[];
             const idx=grid.findIndex(row=>row.some(v=>['nisn','nis','nama','namasiswa','namamurid','namapesertadidik'].includes(rsNorm(v))));
             $('#rsHeader').value=Math.max(1,idx+1);columns();review();
           };
           $('#rsHeader').oninput=columns;
           $('#rsColumns').oninput=()=>$('#rsApply').disabled=true;
           $('#rsMap').onclick=()=>{
             options={header:Number($('#rsHeader').value)-1,columns:$$('#rsColumns input').map(n=>n.value)};
             review();
           };
           $('#rsSheet').onchange=choose;choose();
         });
       }catch(err){status.textContent='Impor gagal. '+err.message;}
     };
   }catch(e){if(seq===generation)panel.textContent=e.message;}
 }
 $('#rsClass').onchange=load;$('#rsLoad').onclick=load;load();
}

// Ukur setiap bagian dalam format cetak agar baris tidak terpotong.
function rsPages(s,r,m,kelas,{tp,sem}){
 const pageList=[],stage=document.createElement('div');
 stage.style.cssText='position:absolute;left:-20000px;top:0;visibility:hidden';
 document.body.append(stage);
 const semester=/ganjil|gasal|^1$/i.test(sem)?'1':/genap|^2$/i.test(sem)?'2':sem;
 const header=[['Nama Murid',s.nama,'Kelas',kelas],['NIS/NISN',[s.nis,s.nisn].join(' / '),'Fase',m.fase],['Sekolah',m.sekolah,'Semester',semester],['Alamat',m.alamat,'Tahun Ajaran',tp]];
 const head='<div class="rsHead">'+header.flatMap(row=>row.map((v,i)=>'<div>'+(i%2?': ':'')+esc(v)+'</div>')).join('')+'</div>';
 let sheet,body,table;
 function next(){
   sheet=document.createElement('div');sheet.className='rp-page rsPaper';
   sheet.innerHTML='<div style="height:307mm"><div>'+head+(pageList.length?'':'<div class="rsTitle">LAPORAN HASIL BELAJAR</div>')+'</div></div><div class="rsFoot"><span>'+esc([kelas,s.nama,s.nis].join('  |  '))+'</span><span>Halaman　: '+(pageList.length+1)+'</span></div>';
   stage.append(sheet);pageList.push(sheet);body=sheet.firstChild.firstChild;table=null;
 }
 const over=()=>body.getBoundingClientRect().height>body.parentNode.getBoundingClientRect().height-2;
 function row(m,i){
   if(!table){
     body.insertAdjacentHTML('beforeend','<table class="rsGrades"><colgroup><col style="width:10mm"><col style="width:40mm"><col style="width:20mm"><col></colgroup><thead><tr><th>No</th><th>Mata Pelajaran</th><th>Nilai Akhir</th><th>Capaian Kompetensi</th></tr></thead><tbody></tbody></table>');
     table=body.lastChild.tBodies[0];
   }
   table.insertAdjacentHTML('beforeend','<tr>'+[i+1,m.nama,m.nilai,m.capaian].map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>');
 }
 function add(html){
   body.insertAdjacentHTML('beforeend','<div class="rsBlock">'+html+'</div>');
   if(over()){
     const block=body.lastChild;block.remove();next();body.append(block);
     if(over())throw Error('Bagian rapor terlalu panjang untuk F4. Ringkas isian '+s.nama+'.');
   }
 }
 const box=(title,content,h)=>'<table><tr><th>'+title+'</th></tr><tr><td style="height:'+h+'mm">'+esc(content)+'</td></tr></table>';
 try{
   next();
   r.mapel.forEach((m,i)=>{
     row(m,i);
     if(over()){
       table.lastChild.remove();if(!table.rows.length)table.parentNode.remove();
       next();row(m,i);
       if(over())throw Error('Capaian terlalu panjang untuk F4: '+s.nama+' · '+m.nama);
     }
   });
   if(pageList.length===1)next();
   add(box('Kokurikuler',r.koku,25));
   for(let i=0;i<r.eks.length;i+=2){
     add('<table><colgroup><col style="width:8mm"><col style="width:50mm"><col></colgroup><tr><th>No</th><th>Ekstrakurikuler</th><th>Keterangan</th></tr>'+r.eks.slice(i,i+2).map((x,j)=>'<tr><td>'+(i+j+1)+'</td><td>'+esc(x.nama)+'</td><td>'+esc(x.ket)+'</td></tr>').join('')+'</table>');
   }
   add('<div style="display:grid;grid-template-columns:53mm 1fr;gap:5mm"><table><colgroup><col style="width:32mm"><col></colgroup><tr><th colspan="2">Ketidakhadiran</th></tr>'+['sakit','izin','alpa'].map(k=>'<tr><td style="height:7mm">'+rsExtra[k]+'</td><td>: '+esc(r[k]||'—')+'　hari</td></tr>').join('')+'</table>'+box('Catatan Wali Kelas',r.catatan,21)+'</div>');
   add(box('Tanggapan Orang Tua/Wali Murid',r.tanggapan,22));
   const sign=(name,nip)=>'<div style="margin-top:17mm"><u>'+esc(name||'................................')+'</u><br>NIP　'+esc(nip)+'</div>';
   add('<div class="rsSign"><div style="padding-top:4mm">Orang Tua Murid<div style="margin-top:17mm">.....................................</div></div><div style="justify-self:center">'+esc(m.kota+(m.tanggal?', '+tglPanjang(m.tanggal):''))+'<br>Wali Kelas'+sign(m.wali,m.nip)+'</div><div style="grid-column:1/-1;text-align:center;margin-top:4mm">Kepala Sekolah'+sign(m.kepsek,m.nipKS)+'</div></div>');
   return pageList.map(x=>x.outerHTML);
 }finally{stage.remove();}
}
