/* chooseX: halaman Galeri Foto. Daftar nama di kiri, kartu foto peserta dan penilai di panel bercahaya di kanan
   Peserta melengkapi foto dan datanya lewat tautan pribadi (foto/), penilai lewat Data saya di aplikasi penilai
   Isian dt berbentuk {asal:'...', kontak:'...'}, hanya admin yang bisa membacanya */
{
const X=window.CX,esc=X.esc,NS=window.CXDB?CXDB.ns:'choosex-';
const D={
id:{h:'Galeri Foto',ask:'Minta foto',ses:'Pilih sesi',all:'Semua',ppl:'Peserta',one:'Peserta',name:'Nama',photo:'Foto',st:'Status',has:'Ada foto',no:'Belum ada',
  sum:(a,t,b)=>`${a} peserta, ${b} ${t.toLowerCase()}`,cnt:(a,b)=>`${a} dari ${b} sudah ada foto`,pT:'Peserta yang dinilai',eT:t=>`${t} yang menilai`,
  noP:'Belum ada peserta di sesi ini',noE:t=>`Belum ada ${t.toLowerCase()} di sesi ini`,noS:'Belum ada sesi',addP:'Tambah kandidat',addE:'Undang',newS:'Buat Sesi Baru',more:n=>`Tampilkan lagi, tersisa ${n}`,wait:'Belum bergabung',
  aT:'Minta Foto',aP:'Setiap peserta punya tautan sendiri, tanpa perlu akun',copy:'Salin',copyAll:'Salin semua',wa:'WhatsApp',aE:t=>`Untuk ${t.toLowerCase()}`,aEp:'Mereka mengunggah foto sendiri di aplikasi penilai lewat menu Akun',
  fail:'Tautan foto gagal dibuat, coba lagi',copied:'Tautan disalin',copiedN:n=>`${n} tautan disalin`,copyFail:'Tidak bisa menyalin otomatis',full:'Semua peserta sudah punya foto',lk:'Tautan foto',
  msg:(n,s,l)=>`Halo ${n},\n\nUnggah fotomu untuk ${s} lewat tautan ini:\n${l}\n\nTautan ini khusus untukmu dan berlaku 30 hari`,
  msgAll:s=>`Unggah foto untuk ${s}, buka tautan sesuai namamu, berlaku 30 hari`,
  ask5:'Minta data',aT5:'Minta Kelengkapan Data',aEp5:'Mereka mengisinya sendiri di aplikasi penilai lewat menu Data saya',lk5:'Tautan data',full5:'Data semua peserta sudah lengkap',fail5:'Tautan data gagal dibuat, coba lagi',
  dt:(a,b)=>`${a} dari ${b} data`,cnt5:(a,b)=>`${a} dari ${b} orang sudah lengkap`,inf:'Kelengkapan data',emp:'Belum diisi',
  msg5:(n,s,l)=>`Halo ${n},\n\nLengkapi foto dan datamu untuk ${s} lewat tautan ini:\n${l}\n\nTautan ini khusus untukmu dan berlaku 30 hari`,
  msgAll5:s=>`Lengkapi foto dan data untuk ${s}, buka tautan sesuai namamu, berlaku 30 hari`,
  msgE5:(s,l)=>`Halo,\n\nLengkapi foto dan datamu untuk ${s}. Buka aplikasi penilai, lalu pilih Data saya:\n${l}`,
  msgE:(s,l)=>`Halo,\n\nTambahkan fotomu untuk ${s}. Buka aplikasi penilai, tekan inisial di kanan atas, lalu pilih Unggah foto:\n${l}`},
en:{h:'Photo Gallery',ask:'Request photos',ses:'Choose a session',all:'All',ppl:'Participants',one:'Participant',name:'Name',photo:'Photo',st:'Status',has:'Has photo',no:'No photo',
  sum:(a,t,b)=>`${a} participants, ${b} ${t.toLowerCase()}`,cnt:(a,b)=>`${a} of ${b} have a photo`,pT:'Being evaluated',eT:t=>`Evaluating as ${t.toLowerCase()}`,
  noP:'No participants in this session yet',noE:t=>`No ${t.toLowerCase()} in this session yet`,noS:'No sessions yet',addP:'Add candidate',addE:'Invite',newS:'Create New Session',more:n=>`Show more, ${n} left`,wait:'Not joined yet',
  aT:'Request Photos',aP:'Each participant has their own link, no account needed',copy:'Copy',copyAll:'Copy all',wa:'WhatsApp',aE:t=>`For each ${t.toLowerCase()}`,aEp:'They upload their own photo in the evaluator app, from the Account menu',
  fail:'The photo links could not be created, try again',copied:'Link copied',copiedN:n=>`${n} links copied`,copyFail:'Could not copy automatically',full:'Every participant has a photo',lk:'Photo link',
  msg:(n,s,l)=>`Hello ${n},\n\nUpload your photo for ${s} with this link:\n${l}\n\nThis link is only for you and is valid for 30 days`,
  msgAll:s=>`Upload your photo for ${s}, open the link next to your name, valid for 30 days`,
  ask5:'Request details',aT5:'Request Details',aEp5:'They fill these in themselves in the evaluator app, under My details',lk5:'Details link',full5:'Every participant is complete',fail5:'The details links could not be created, try again',
  dt:(a,b)=>`${a} of ${b} details`,cnt5:(a,b)=>`${a} of ${b} people are complete`,inf:'Details',emp:'Not filled yet',
  msg5:(n,s,l)=>`Hello ${n},\n\nComplete your photo and details for ${s} with this link:\n${l}\n\nThis link is only for you and is valid for 30 days`,
  msgAll5:s=>`Complete your photo and details for ${s}, open the link next to your name, valid for 30 days`,
  msgE5:(s,l)=>`Hello,\n\nComplete your photo and details for ${s}. Open the evaluator app, then choose My details:\n${l}`,
  msgE:(s,l)=>`Hello,\n\nAdd your photo for ${s}. Open the evaluator app, tap your initials at the top right, then choose Upload photo:\n${l}`}};
const t=k=>D[X.lang==='en'?'en':'id'][k];
const S={s:null,f:'all',n:60};
const can=()=>!!window.CXkelola&&CXkelola.can('v4'),can5=()=>!!window.CXkelola&&CXkelola.can('v5');
/* Database yang belum diperbarui hanya mengenal foto, jadi teksnya tetap soal foto */
const tk=k=>can5()?t(k+'5'):t(k);
const G=CXLengkap,sum=(o,k)=>G.count(k,o.dt,o.img),full=(o,k)=>can5()?sum(o,k)===G.FIELDS[k].length:!!o.img;
const info=(o,k)=>{if(!can5())return'';const N=G.T[X.lang==='en'?'en':'id'],v=o.dt||{};
  return `<div class="gin5"><h4><span>${t('inf')}</span><span>${t('dt')(sum(o,k),G.FIELDS[k].length)}</span></h4><dl>${G.FIELDS[k].map(f=>{const x=f==='foto'?o.img&&N.hasFoto:v[f];return `<dt>${N[f]}</dt><dd${x?'':' class="no"'}>${!x?t('emp'):f==='kontak'?`<a target="_blank" rel="noopener" href="${esc(G.wa(x))}">${esc(x)}</a>`:esc(x)}</dd>`}).join('')}</dl></div>`};
const word=x=>{const w=x&&x.j||CXpages.word();return w==='Evaluator'&&X.lang!=='en'?'Penilai':CXpages.titleLbl(w)};
const cur=()=>{let x=X.sesi.find(s=>s.n===S.s);if(!x){x=X.focusS()||X.sesi[0];S.s=x?x.n:null}return x};
/* Warna latar kartu tanpa foto mengikuti warna inisial orang itu */
const pic=(o,big)=>o.img?`<img src="${esc(o.img)}" alt=""${big?' loading="lazy"':''}>`:`<span class="gin" style="--h:${X.hueOf(o.n)}">${esc(X.initials(o.n))}</span>`;
const at=(o,k)=>k==='c'?`data-open="cand" data-id="${o.id}"`:`data-open="ev" data-e="${esc(o.e)}"`;
const key=(o,k)=>k==='c'?'c'+o.id:'e'+o.e;
const card=(o,k,sub)=>`<div class="gcard" role="button" tabindex="0" ${at(o,k)} data-g="${esc(key(o,k))}"><div class="gph">${pic(o,1)}</div><b>${esc(o.n)}</b><small>${esc(sub)}</small></div>`;
const row=(o,k)=>`<div class="grow" role="button" tabindex="0" ${at(o,k)} data-g="${esc(key(o,k))}"><b>${esc(o.n)}</b><span class="gth">${pic(o)}</span><span class="pill ${full(o,k)?'p-on':'p-pause'}">${can5()?t('dt')(sum(o,k),G.FIELDS[k].length):t(o.img?'has':'no')}</span></div>`;

function draw(host){
  const x=cur();
  if(!x){host.innerHTML=`<section class="phead"><h1>${t('h')}</h1></section><section class="card noev"><b>${t('noS')}</b><button class="btn" data-act="new">${t('newS')}</button></section>`;return}
  const i=X.sesi.indexOf(x),W=word(x),cs=X.cands.filter(c=>c.s===x.n),es=X.evs.filter(e=>e.ss.includes(i)),P=S.f!=='e',E=S.f!=='c';
  const list=[...(P?cs.map(c=>[c,'c']):[]),...(E?es.map(e=>[e,'e']):[])],got=list.filter(l=>full(...l)).length,show=cs.slice(0,S.n);
  const subC=c=>c.desc||(c.t==='person'?t('one'):X.L('t_'+c.t)),subE=e=>e.st==='acc'?W:t('wait');
  host.innerHTML=`<section class="phead"><h1>${t('h')}</h1><div class="acts2"><select id="gSes" aria-label="${t('ses')}">${X.sesi.map(s=>`<option${s===x?' selected':''}>${esc(s.n)}</option>`).join('')}</select>${can()&&(cs.length||es.length)?`<button class="btn" data-gask>${tk('ask')}</button>`:''}</div></section>
  <div class="gal"><section class="glist"><div class="ghd"><span>${t('name')}</span><span>${t('photo')}</span><span>${t('st')}</span></div>${list.slice(0,S.n).map(l=>row(...l)).join('')}</section>
  <section class="gpan"><div class="gtop"><div class="gtabs" role="group">${[['all',t('all')],['c',t('ppl')],['e',W]].map(([k,l])=>`<button type="button" data-gf="${k}" aria-pressed="${S.f===k}">${esc(l)}</button>`).join('')}</div><span>${tk('cnt')(got,list.length)}</span></div>
    <div class="gtt"><h2>${esc(x.n)}</h2><p>${esc(t('sum')(cs.length,W,es.length))}</p></div>
    ${P?`<div class="gsec"><h3>${t('pT')}</h3></div>${cs.length?`<div class="ggrid">${show.map(c=>card(c,'c',subC(c))).join('')}</div>${cs.length>S.n?`<button type="button" class="btn ghost" data-gmore>${t('more')(cs.length-S.n)}</button>`:''}`:`<div class="gno"><p>${t('noP')}</p>${x.s==='final'?'':`<button type="button" class="btn" data-gadd="${i}">${t('addP')}</button>`}</div>`}`:''}
    ${E?`<div class="gsec"><h3>${esc(t('eT')(W))}</h3></div>${es.length?`<div class="ggrid">${es.map(e=>card(e,'e',subE(e))).join('')}</div>`:`<div class="gno"><p>${esc(t('noE')(W))}</p>${x.s==='final'?'':`<button type="button" class="btn" data-invs="${i}">${t('addE')}</button>`}</div>`}`:''}
  </section></div>`;
  host.querySelector('#gSes').onchange=e=>{S.s=e.target.value;S.n=60;draw(host)};
  host.querySelectorAll('[data-gf]').forEach(b=>b.onclick=()=>{S.f=b.dataset.gf;draw(host);const n=host.querySelector(`[data-gf="${S.f}"]`);n&&n.focus()});
  const on=(q,f)=>{const b=host.querySelector(q);if(b)b.onclick=f};
  on('[data-gmore]',()=>{S.n+=60;draw(host)});on('[data-gadd]',()=>X.addCand(i));on('[data-gask]',()=>ask(x));
  /* Baris dan kartu orang yang sama menyala bersama */
  const lit=e=>{const g=e.target.closest&&e.target.closest('[data-g]'),k=g&&e.type!=='mouseleave'?g.dataset.g:null;host.querySelectorAll('[data-g]').forEach(n=>n.classList.toggle('hot',n.dataset.g===k))};
  const box=host.querySelector('.gal');box.onmouseover=lit;box.onmouseleave=lit;
}

/* ---------- Tautan foto ---------- */
const dlg=document.createElement('dialog');dlg.className='kel wide';dlg.setAttribute('aria-labelledby','gaT');document.body.appendChild(dlg);
const base=p=>new URL('../'+p,location.href.split(/[?#]/)[0]).href;
async function links(x){
  if(!X.live){const o={};X.cands.forEach(c=>{if(c.s===x.n)o[c.id]=base('foto/')+'?'+CXDB.q+'#'+c.id});return o}
  const r=await CXlive.photoLinks(x._id),o={};X.cands.forEach(c=>{if(r[c._id])o[c.id]=base('foto/')+'#'+r[c._id]});return o}
const copy=async(txt,ok)=>{try{await navigator.clipboard.writeText(txt);X.toast({type:'success',title:ok})}catch(e){X.toast({type:'error',title:t('copyFail')})}};
const wa=m=>'https://wa.me/?text='+encodeURIComponent(m);
/* only = satu peserta, dipakai dari rincian kandidat */
async function ask(x,only){
  let l;try{l=await links(x)}catch(e){X.toast({type:'error',title:X.live&&CXlive.msg?CXlive.msg(e):tk('fail')});return}
  const cs=X.cands.filter(c=>c.s===x.n&&l[c.id]&&(only?c.id===only:!full(c,'c'))),W=word(x),app=base('penilai/')+(X.live?'':'?'+CXDB.q);
  const line=c=>`<li><span class="gth">${pic(c)}</span><b>${esc(c.n)}</b><a class="mini" target="_blank" rel="noopener" href="${esc(wa(tk('msg')(c.n,x.n,l[c.id])))}" aria-label="${t('wa')} ${esc(c.n)}">${t('wa')}</a><button type="button" class="mini" data-cp="${c.id}" aria-label="${t('copy')} ${esc(c.n)}">${t('copy')}</button></li>`;
  const em=tk('msgE')(x.n,app+(can5()?'#data':''));
  dlg.innerHTML=`<div class="mh"><h3 id="gaT">${tk(only?'lk':'aT')}</h3><button type="button" class="xbtn" data-x aria-label="${X.L('close')}">×</button></div>
  <div class="mb gask"><div class="gah"><p>${cs.length?t('aP'):tk('full')}</p>${cs.length>1?`<button type="button" class="mini pri" data-ca>${t('copyAll')}</button>`:''}</div>${cs.length?`<ul>${cs.map(line).join('')}</ul>`:''}
  ${only?'':`<h4>${esc(t('aE')(W))}</h4><div class="gah"><p>${tk('aEp')}</p><a class="mini" target="_blank" rel="noopener" href="${esc(wa(em))}">${t('wa')}</a><button type="button" class="mini" data-ce>${t('copy')}</button></div>`}</div>`;
  dlg.querySelector('[data-x]').onclick=()=>dlg.close();
  dlg.querySelectorAll('[data-cp]').forEach(b=>b.onclick=()=>copy(l[b.dataset.cp],t('copied')));
  const a=dlg.querySelector('[data-ca]'),e=dlg.querySelector('[data-ce]');
  if(a)a.onclick=()=>copy(tk('msgAll')(x.n)+'\n\n'+cs.map(c=>c.n+'\n'+l[c.id]).join('\n\n'),t('copiedN')(cs.length));
  if(e)e.onclick=()=>copy(em,t('copied'));
  if(!dlg.open)dlg.showModal();
}
window.CXgaleri={draw,ask,can,L:tk,info,title:()=>t('h')};
}
