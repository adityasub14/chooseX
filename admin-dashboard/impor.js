/* chooseX impor kandidat dari CSV: Unggah, Cocokkan kolom, Tinjau, Impor.
   Berkas dibaca di browser dan tidak dikirim ke mana pun. Tidak ada yang tersimpan sebelum langkah Tinjau disetujui. */
{
const X=window.CX,esc=X.esc,MAXR=5000,MAXB=2*1024*1024,SHOW=100;
const KINDS=['person','company','project','product'];
const Q={
id:{title:'Impor Kandidat dari CSV',steps:['Unggah','Cocokkan kolom','Tinjau','Impor'],stepA:(a,b)=>`Langkah ${a} dari 4: ${b}`,
 upT:'Unggah berkas',upP:'CSV dengan judul kolom di baris pertama, maksimal 5000 baris dan 2 MB',drop:'Taruh berkas CSV di sini',or:'atau',choose:'pilih berkas',sample:'Pakai berkas contoh',sampleN:'contoh kandidat',
 mapT:'Cocokkan kolom',mapP:(f,n)=>`${f}, ${n} baris data`,fName:'Nama kandidat atau objek',fKind:'Jenis',fSes:'Sesi',req:'Wajib',none:'Tidak ada di berkas',pick:'Pilih kolom',ex:'Contoh isi',empty:'kosong',
 defK:'Jenis bila kosong atau tidak dikenal',defS:'Sesi bila kosong',
 revT:'Tinjau data',revP:'Hanya baris yang siap yang akan diimpor',all:'Semua',ok:'Siap',skip:'Dilewati',row:'Baris',res:'Keterangan',showing:(a,b)=>`Menampilkan ${a} dari ${b} baris`,noRow:'Tidak ada baris di kelompok ini',
 rShort:'Nama kurang dari 2 karakter',rLong:'Nama lebih dari 60 karakter',rDupF:n=>`Sama dengan baris ${n}`,rDup:'Sudah ada di sesi ini',rNoS:s=>`Sesi "${s}" tidak ditemukan`,rFin:'Sesi sudah final dan terkunci',rKind:'Jenis diisi otomatis',
 doneT:n=>`${n} kandidat berhasil diimpor`,doneP:n=>n?`${n} baris dilewati`:'Semua baris masuk',see:'Lihat kandidat',again:'Impor berkas lain',
 back:'Kembali',toMap:'Cocokkan kolom',toRev:'Tinjau data',doImp:n=>`Impor ${n} kandidat`,close:'Tutup',cancel:'Batal',
 eType:'Gunakan berkas CSV. Dari Excel, pilih Simpan sebagai lalu CSV',eBig:'Ukuran berkas maksimal 2 MB',eRows:n=>`Berkas berisi ${n} baris, maksimal 5000`,eEmpty:'Berkas tidak berisi baris data',eQuote:'Tanda kutip di berkas tidak lengkap, periksa lagi isinya',eRead:'Berkas tidak bisa dibaca, coba berkas lain',eName:'Pilih kolom untuk nama kandidat',eSes:'Belum ada sesi yang bisa menerima kandidat',col:n=>`Kolom ${n}`},
en:{title:'Import Candidates from CSV',steps:['Upload','Map columns','Review','Import'],stepA:(a,b)=>`Step ${a} of 4: ${b}`,
 upT:'Upload a file',upP:'CSV with column headers in the first row, up to 5000 rows and 2 MB',drop:'Drop a CSV file here',or:'or',choose:'choose a file',sample:'Use sample file',sampleN:'sample candidates',
 mapT:'Map columns',mapP:(f,n)=>`${f}, ${n} data rows`,fName:'Candidate or object name',fKind:'Type',fSes:'Session',req:'Required',none:'Not in the file',pick:'Choose a column',ex:'Sample value',empty:'empty',
 defK:'Type when empty or unknown',defS:'Session when empty',
 revT:'Review the data',revP:'Only rows that are ready will be imported',all:'All',ok:'Ready',skip:'Skipped',row:'Row',res:'Notes',showing:(a,b)=>`Showing ${a} of ${b} rows`,noRow:'No rows in this group',
 rShort:'Name is shorter than 2 characters',rLong:'Name is longer than 60 characters',rDupF:n=>`Same as row ${n}`,rDup:'Already in this session',rNoS:s=>`Session "${s}" was not found`,rFin:'Session is final and locked',rKind:'Type filled in automatically',
 doneT:n=>`${n} ${n===1?'candidate':'candidates'} imported`,doneP:n=>n?`${n} ${n===1?'row':'rows'} skipped`:'Every row was added',see:'View candidates',again:'Import another file',
 back:'Back',toMap:'Map columns',toRev:'Review data',doImp:n=>`Import ${n} ${n===1?'candidate':'candidates'}`,close:'Close',cancel:'Cancel',
 eType:'Use a CSV file. In Excel, choose Save as and then CSV',eBig:'The file must be 2 MB or smaller',eRows:n=>`The file has ${n} rows, the limit is 5000`,eEmpty:'The file has no data rows',eQuote:'A quotation mark in the file is not closed, check its contents',eRead:'The file could not be read, try another file',eName:'Choose the column with candidate names',eSes:'No session can accept candidates yet',col:n=>`Column ${n}`}
};
const q=k=>Q[X.lang==='en'?'en':'id'][k];
const norm=s=>String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();

/* Pemisah ditebak dari baris judul: koma, titik koma (Excel Indonesia), atau tab */
function parse(txt){
 txt=txt.replace(/^\uFEFF/,'');const cnt={',':0,';':0,'\t':0};let inQ=false;
 for(const c of txt){if(c==='"')inQ=!inQ;else if(!inQ&&(c==='\n'||c==='\r'))break;else if(!inQ&&c in cnt)cnt[c]++}
 const sep=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0],rows=[];let row=[],v='',i=0,line=1,start=1;inQ=false;
 const end=()=>{row.push(v.trim());v='';if(row.some(x=>x))rows.push({n:start,c:row});row=[]};
 for(;i<txt.length;i++){const c=txt[i];
  if(inQ){if(c==='"'){if(txt[i+1]==='"'){v+='"';i++}else inQ=false}else{if(c==='\n')line++;v+=c}}
  else if(c==='"'&&!v.trim()){v='';inQ=true}
  else if(c===sep){row.push(v.trim());v=''}
  else if(c==='\n'||c==='\r'){if(c==='\r'&&txt[i+1]==='\n')i++;end();line++;start=line}
  else v+=c}
 if(inQ)throw'eQuote';end();return rows}
const decode=buf=>{try{return new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch(e){return new TextDecoder('windows-1252').decode(buf)}};

const KW={person:['orang','person','individu','individual','peserta','people'],company:['perusahaan','company','vendor','pt','cv','badan usaha'],project:['proyek','project'],product:['produk','product','barang']};
const kindOf=s=>{const k=norm(s);return KINDS.find(x=>KW[x].includes(k))||null};
const HEAD={name:['nama','name','kandidat','candidate','objek','object','peserta'],kind:['jenis','type','tipe','kind','kategori'],ses:['sesi','session']};
const guess=(hs,k,used)=>{const n=hs.map(norm);let i=n.findIndex((h,j)=>!used.includes(j)&&HEAD[k].includes(h));if(i<0)i=n.findIndex((h,j)=>!used.includes(j)&&HEAD[k].some(w=>h.split(/[^a-z0-9]+/).includes(w)));return i};

const dlg=document.createElement('dialog');dlg.className='imp';dlg.setAttribute('aria-labelledby','impT');document.body.appendChild(dlg);
let st;const fresh=()=>({step:0,file:'',heads:[],rows:[],map:{name:-1,kind:-1,ses:-1},defK:'person',defS:-1,list:[],f:'all',err:'',done:null});
const openS=()=>X.sesi.map((x,i)=>({x,i})).filter(o=>o.x.s!=='final');

function load(txt,name){
 const all=parse(txt);if(all.length<2)throw'eEmpty';if(all.length-1>MAXR)throw{k:'eRows',v:all.length-1};
 const wide=all.reduce((a,r)=>Math.max(a,r.c.length),0);
 st.heads=Array.from({length:wide},(_,i)=>all[0].c[i]||q('col')(i+1));st.rows=all.slice(1);st.file=name;
 const used=[];for(const k of ['name','kind','ses']){const i=guess(st.heads,k,used);st.map[k]=i;if(i>=0)used.push(i)}
 const o=openS();st.defS=o.length?o[0].i:-1;st.step=1;st.err=''}
async function take(file){
 st.err='';if(!file)return;
 try{if(!/\.(csv|txt|tsv)$/i.test(file.name))throw'eType';if(file.size>MAXB)throw'eBig';
  const buf=await file.arrayBuffer();if(new Uint8Array(buf).includes(0))throw'eType';load(decode(buf),file.name.replace(/\.[^.]+$/,''))}
 catch(e){st.err=typeof e==='string'?q(e):e&&e.k?q(e.k)(e.v):q('eRead')}
 draw()}
const sample=()=>{const o=openS(),s=i=>(o[i%Math.max(1,o.length)]||{x:{n:''}}).x.n;
 return ['Nama;Jenis;Sesi',`PT Cakra Ekspres;Perusahaan;${s(0)}`,`PT Bahari Mitra Angkut;Perusahaan;${s(0)}`,`Nadia Puspita;Orang;${s(1)}`,`Galih Ramadhan;Orang;${s(1)}`,`Cabang Semarang;Proyek;${s(3)}`,`Nadia Puspita;Orang;${s(1)}`,`;Orang;${s(1)}`].join('\n')};

/* Setiap baris diperiksa: nama, sesi, kunci final, dan data ganda */
function check(){
 const have=new Set(X.cands.map(c=>norm(c.s)+'\n'+norm(c.n))),seen=new Map(),by=new Map(X.sesi.map((x,i)=>[norm(x.n),i])),M=st.map;
 st.list=st.rows.map(r=>{const g=i=>i>=0?r.c[i]||'':'',n=g(M.name).replace(/\s+/g,' '),ks=g(M.kind),ss=g(M.ses);
  const k=kindOf(ks),i=ss?(by.has(norm(ss))?by.get(norm(ss)):-1):st.defS,x=X.sesi[i],o={n:r.n,name:n,kind:k||st.defK,si:i,ses:x?x.n:ss,why:'',note:M.kind>=0&&!k?q('rKind'):''};
  if(n.length<2)o.why=q('rShort');else if(n.length>60)o.why=q('rLong');else if(!x)o.why=q('rNoS')(ss);else if(x.s==='final')o.why=q('rFin');
  else{const key=norm(x.n)+'\n'+norm(n);if(have.has(key))o.why=q('rDup');else if(seen.has(key))o.why=q('rDupF')(seen.get(key));else seen.set(key,r.n)}
  return o})}

const btn=(a,l,c='',dis)=>`<button type="button" class="btn ${c}" data-a="${a}"${dis?' disabled':''}>${l}</button>`;
const rail=()=>`<ol class="irail">${q('steps').map((s,i)=>`<li class="${i<st.step?'past':i===st.step?'on':''}"${i===st.step?' aria-current="step"':''}><span>${s}</span></li>`).join('')}</ol>`;
const VIEW=[
 ()=>`<h4 tabindex="-1">${q('upT')}</h4><p class="isub">${q('upP')}</p>
  <div class="idrop"><b>${q('drop')}</b><span>${q('or')} <button type="button" class="ipick" data-a="pick">${q('choose')}</button></span><input type="file" accept=".csv,.txt,.tsv,text/csv" hidden></div>`,
 ()=>{const ex=i=>{const r=i>=0&&st.rows.find(r=>r.c[i]);return r?r.c[i]:q('empty')};
  const one=(k,l,req)=>`<div class="imap"><label for="im-${k}">${l}${req?`<em>${q('req')}</em>`:''}</label><select id="im-${k}" data-m="${k}"><option value="-1">${q(req?'pick':'none')}</option>${st.heads.map((h,i)=>`<option value="${i}"${st.map[k]===i?' selected':''}>${esc(h)}</option>`).join('')}</select><small>${st.map[k]>=0?`${q('ex')}: ${esc(ex(st.map[k]))}`:''}</small></div>`;
  return `<h4 tabindex="-1">${q('mapT')}</h4><p class="isub">${esc(q('mapP')(st.file,st.rows.length))}</p>${one('name',q('fName'),1)}${one('kind',q('fKind'))}${one('ses',q('fSes'))}
  <div class="row2 idef"><label><span>${q('defK')}</span><select data-d="defK">${KINDS.map(k=>`<option value="${k}"${st.defK===k?' selected':''}>${X.L('t_'+k)}</option>`).join('')}</select></label>
  <label><span>${q('defS')}</span><select data-d="defS">${openS().map(o=>`<option value="${o.i}"${st.defS===o.i?' selected':''}>${esc(o.x.n)}</option>`).join('')}</select></label></div>`},
 ()=>{const bad=st.list.filter(o=>o.why).length,c={all:st.list.length,ok:st.list.length-bad,skip:bad},v=st.list.filter(o=>st.f==='all'||(st.f==='ok')===!o.why),s=v.slice(0,SHOW);
  return `<h4 tabindex="-1">${q('revT')}</h4><p class="isub">${q('revP')}</p>
  <div class="fchips" role="group" aria-label="${q('revT')}">${['all','ok','skip'].map(k=>`<button type="button" class="fchip" data-f="${k}" aria-pressed="${st.f===k}">${q(k)}<span class="n">${c[k]}</span></button>`).join('')}</div>
  <div class="ilist" tabindex="0" role="region" aria-label="${q('revT')}">${s.length?`<table><thead><tr><th>${q('row')}</th><th>${X.L('cName')}</th><th>${q('fKind')}</th><th>${q('fSes')}</th><th>${q('res')}</th></tr></thead><tbody>${s.map(o=>`<tr class="${o.why?'no':''}"><td>${o.n}</td><td><b>${esc(o.name)||q('empty')}</b></td><td>${X.L('t_'+o.kind)}</td><td>${esc(o.ses)}</td><td>${o.why?`<span class="iwhy">${esc(o.why)}</span>`:`<span class="iok">${q('ok')}</span>${o.note?`<small>${o.note}</small>`:''}`}</td></tr>`).join('')}</tbody></table>`:`<p class="inone">${q('noRow')}</p>`}</div>
  ${v.length>SHOW?`<p class="isub">${q('showing')(SHOW,v.length)}</p>`:''}`},
 ()=>`<div class="idone"><h4 tabindex="-1">${q('doneT')(st.done.n)}</h4><p class="isub">${q('doneP')(st.done.skip)}</p><ul>${st.done.by.map(([n,c])=>`<li><span>${esc(n)}</span><b>${c}</b></li>`).join('')}</ul></div>`
];
const FOOT=[()=>btn('sample',q('sample'),'ghost',!openS().length)+btn('close',q('cancel'),'ghost'),
 ()=>btn('back',q('back'),'ghost')+btn('rev',q('toRev')),
 ()=>{const n=st.list.filter(o=>!o.why).length;return btn('back',q('back'),'ghost')+btn('go',q('doImp')(n),'',!n)},
 ()=>btn('again',q('again'),'ghost')+btn('see',q('see'))];
function draw(keep){
 dlg.innerHTML=`<div class="mh"><h3 id="impT">${q('title')}</h3><button type="button" class="pillbtn" data-a="close">${q('close')}</button></div>
 <div class="mb">${rail()}<div class="ibody">${VIEW[st.step]()}</div><p class="err" role="alert">${esc(st.err)}</p></div><div class="mf">${FOOT[st.step]()}</div>`;
 if(keep){const n=dlg.querySelector(keep);n&&n.focus()}else{const h=dlg.querySelector('h4');h.setAttribute('aria-label',`${q('stepA')(st.step+1,q('steps')[st.step])}, ${h.textContent}`);h.focus()}}

dlg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
 if(b.dataset.f){st.f=b.dataset.f;draw(`[data-f="${st.f}"]`);return}
 if(a==='close')dlg.close();
 else if(a==='pick')dlg.querySelector('input[type=file]').click();
 else if(a==='sample'){load(sample(),q('sampleN'));draw()}
 else if(a==='back'){st.err='';st.step--;draw()}
 else if(a==='rev'){if(st.map.name<0){st.err=q('eName');draw('#im-name');return}st.err='';st.f='all';check();st.step=2;draw()}
 else if(a==='go'){check();const ok=st.list.filter(o=>!o.why);if(!ok.length){draw();return}
  CXpages.resetKand();X.addCands(ok.map(o=>({n:o.name,t:o.kind,s:X.sesi[o.si].n})));const by=new Map();ok.forEach(o=>by.set(o.ses,(by.get(o.ses)||0)+1));
  st.done={n:ok.length,skip:st.list.length-ok.length,by:[...by]};st.step=3;draw()}
 else if(a==='again'){st=fresh();draw()}
 else if(a==='see'){dlg.close()}});
dlg.addEventListener('change',e=>{const el=e.target;
 if(el.type==='file')take(el.files[0]);
 else if(el.dataset.m){const v=+el.value;for(const k in st.map)if(v>=0&&k!==el.dataset.m&&st.map[k]===v)st.map[k]=-1;st.map[el.dataset.m]=v;st.err='';draw('#im-'+el.dataset.m)}
 else if(el.dataset.d)st[el.dataset.d]=el.dataset.d==='defS'?+el.value:el.value});
/* Berkas yang meleset dari kotak tidak boleh membuat browser meninggalkan halaman */
const over=on=>{const d=dlg.querySelector('.idrop');d&&d.classList.toggle('over',on)};
dlg.addEventListener('dragover',e=>{e.preventDefault();if(st.step===0)over(true)});
dlg.addEventListener('dragleave',e=>{if(!dlg.contains(e.relatedTarget))over(false)});
dlg.addEventListener('drop',e=>{e.preventDefault();over(false);if(st.step===0)take(e.dataTransfer.files[0])});
dlg.addEventListener('close',()=>{dlg.innerHTML='';window.CXpages&&CXpages.render();const b=document.querySelector('[data-act=imp]');b&&b.focus({preventScroll:true})});
window.CXimpor={open(){st=fresh();if(!openS().length)st.err=q('eSes');draw();dlg.showModal();dlg.querySelector('h4').focus()}};
}
