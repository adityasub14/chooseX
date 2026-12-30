/* chooseX: rincian kandidat dan penilai
   Semua kartu dan baris dengan data-open bisa diklik atau dibuka lewat Enter dan Spasi.
   Tombol di dalam kartu tetap menjalankan tugasnya sendiri */
{
const X=window.CX,esc=X.esc;
const D={
id:{score:'Skor',photo:'Ganti foto',edit:'Ubah',del:'Hapus',ses:'Sesi',tasks:'Tugas selesai',again:'Kirim ulang',by:(a,b)=>`${a} dari ${b} penilai`,acc:'Diterima',sent:'Terkirim',exp:'Kedaluwarsa'},
en:{score:'Score',photo:'Change photo',edit:'Edit',del:'Delete',ses:'Session',tasks:'Tasks done',again:'Resend',by:(a,b)=>`${a} of ${b} evaluators`,acc:'Accepted',sent:'Sent',exp:'Expired'}};
const t=k=>D[X.lang==='en'?'en':'id'][k];
const dlg=document.createElement('dialog');dlg.className='rinci rlebar';dlg.setAttribute('aria-labelledby','rnT');document.body.appendChild(dlg);
const K=()=>window.CXkelola;
const top=(pic,name,sub)=>`<div class="mh"><div class="rnh">${pic}<div><h3 id="rnT">${esc(name)}</h3><small>${sub}</small></div></div><button type="button" class="xbtn" data-x aria-label="${X.L('close')}">×</button></div>`;
const sesRow=i=>{const s=X.sesi[i];return s?`<button type="button" class="rns" data-s="${i}"><b>${esc(s.n)}</b><span class="pill p-${s.s}">${X.stL(s)}</span></button>`:''};
const show=h=>{dlg.innerHTML=h;if(!dlg.open)dlg.showModal();
  dlg.querySelector('[data-x]').onclick=()=>dlg.close();
  dlg.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{dlg.close();X.openS(+b.dataset.s)})};

function cand(id){
  const c=X.cands.find(x=>x.id===id);if(!c)return;
  const i=X.sesi.findIndex(s=>s.n===c.s),s=X.sesi[i],W=X.critOf(s),lock=!s||s.s==='final';
  /* Data live dimuat ulang setelah tindakan, jadi kandidat dicari lagi lewat id servernya */
  const again=()=>{const n=c._id?X.cands.find(x=>x._id===c._id):c;if(n&&dlg.open&&dlg.dataset.c===String(c._id||c.id))cand(n.id)};
  dlg.dataset.c=String(c._id||c.id);
  show(top(X.ppHTML(c,0),c.n,X.L('t_'+c.t))+`<div class="mb">
    <div class="rnk"><b>${c.sc!=null?X.fN(c.sc):'0'}</b><span>${c.sc!=null?X.L(s&&s.s==='final'?'finS':'prov'):X.L('noScore')}</span><span class="r">${t('by')(c.a||0,c.tot||0)}</span></div>
    ${c.desc?`<p class="rnd">${esc(c.desc)}</p>`:''}
    ${c.cr?`<div class="rnc">${c.cr.map((v,k)=>`<div><span>${esc(W.N[k])}</span><i aria-hidden="true"><u style="width:${Math.max(0,Math.min(100,v))}%"></u></i><b>${v}</b></div>`).join('')}</div>`:''}
    ${CXgaleri.info(c,'c')}
    <div class="evs"></div>
    ${sesRow(i)}</div>
    <div class="mf">${lock?'':`<button type="button" class="btn ghost dng" data-del>${t('del')}</button>`}<label class="btn ghost"><span>${t('photo')}</span><input type="file" accept="image/jpeg,image/png,image/webp" class="rnf"></label>${CXgaleri.can()&&s&&(!X.live||c._id)?`<button type="button" class="btn ghost" data-pl>${CXgaleri.L('lk')}</button>`:''}${lock?'':`<button type="button" class="btn" data-ed>${t('edit')}</button>`}</div>`);
  K().evals(dlg.querySelector('.evs'),c,again);
  const e=dlg.querySelector('[data-ed]'),d=dlg.querySelector('[data-del]');
  const pl=dlg.querySelector('[data-pl]');if(pl)pl.onclick=()=>{dlg.close();CXgaleri.ask(s,c.id)};
  if(e)e.onclick=()=>{dlg.close();K().editCand(c)};if(d)d.onclick=()=>K().delCand(c,()=>dlg.close());
  dlg.querySelector('.rnf').onchange=async e=>{
    try{c.img=await X.readPhoto(e.target.files[0]);X.redraw();window.CXpages.render();cand(id);X.toast({type:'success',title:X.L('photoOk'),desc:c.n})}
    catch(m){if(m)X.toast({type:'error',title:String(m),desc:c.n})}};
}

function ev(mail){dlg.dataset.c='';
  const e=X.evs.find(x=>x.e===mail);if(!e)return;
  show(top(X.avHTML(e),e.n,esc(e.e))+`<div class="mb">
    <div class="rnk"><b>${e.d} ${X.L('of')} ${e.tot}</b><span>${t('tasks')}</span><span class="r pill p-${e.st}">${t(e.st)}</span></div>
    ${CXgaleri.info(e,'e')}
    ${e.ss.map(i=>{const s=X.sesi[i];if(!s)return'';const b=s.s==='final'?'':e.st==='acc'?`<button type="button" class="mini" data-tk="${i}">${K().L('tasks')}</button><button type="button" class="mini" data-kk="${i}">${K().L('kick')}</button>`:K().can('v2')?`<button type="button" class="mini" data-rk="${i}">${K().L('canc')}</button>`:'';return `<div class="evw">${sesRow(i)}${b?`<div class="btnrow">${b}</div>`:''}</div>`}).join('')}</div>${e.st==='acc'?'':`<div class="mf"><button type="button" class="btn" data-again>${t('again')}</button></div>`}`);
  dlg.querySelectorAll('[data-tk],[data-kk],[data-rk]').forEach(b=>b.onclick=()=>{const d=b.dataset;dlg.close();d.tk?K().tasks(e,+d.tk):d.kk?K().kick(e,+d.kk):K().revoke(e,+d.rk)});
  const b=dlg.querySelector('[data-again]');if(b)b.onclick=()=>{dlg.close();window.CXpages.resend(mail)};
}

const run=el=>{const d=el.dataset;
  if(d.open==='cand')cand(+d.id);
  else if(d.open==='ev')ev(d.e);
  else if(d.open==='ses'){const i=d.i!=null?+d.i:X.sesi.findIndex(s=>s.n===d.n);if(X.sesi[i])X.openS(i)}};
document.addEventListener('click',e=>{
  const go=e.target.closest('a[data-go]');if(go){window.CXpages.preset(go.getAttribute('href').slice(1),go.dataset.go);return}
  const el=e.target.closest('[data-open]');if(!el||e.target.closest('button,a,input,select,label'))return;
  run(el)});
document.addEventListener('keydown',e=>{
  if(e.key!=='Enter'&&e.key!==' ')return;const el=e.target.closest('[data-open]');
  if(!el||e.target.closest('button,a,input,select,label'))return;e.preventDefault();run(el)});
window.CXrinci={cand,ev};
}
