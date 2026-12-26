/* chooseX: rincian kandidat dan penilai
   Semua kartu dan baris dengan data-open bisa diklik atau dibuka lewat Enter dan Spasi.
   Tombol di dalam kartu tetap menjalankan tugasnya sendiri */
{
const X=window.CX,esc=X.esc;
const D={
id:{score:'Skor',photo:'Ganti foto',ses:'Sesi',tasks:'Tugas selesai',again:'Kirim ulang',by:(a,b)=>`${a} dari ${b} penilai`,acc:'Diterima',sent:'Terkirim',exp:'Kedaluwarsa'},
en:{score:'Score',photo:'Change photo',ses:'Session',tasks:'Tasks done',again:'Resend',by:(a,b)=>`${a} of ${b} evaluators`,acc:'Accepted',sent:'Sent',exp:'Expired'}};
const t=k=>D[X.lang==='en'?'en':'id'][k];
const dlg=document.createElement('dialog');dlg.className='rinci';dlg.setAttribute('aria-labelledby','rnT');document.body.appendChild(dlg);
const top=(pic,name,sub)=>`<div class="mh"><div class="rnh">${pic}<div><h3 id="rnT">${esc(name)}</h3><small>${sub}</small></div></div><button type="button" class="xbtn" data-x aria-label="${X.L('close')}">×</button></div>`;
const sesRow=i=>{const s=X.sesi[i];return s?`<button type="button" class="rns" data-s="${i}"><b>${esc(s.n)}</b><span class="pill p-${s.s}">${X.L(s.s)}</span></button>`:''};
const show=h=>{dlg.innerHTML=h;if(!dlg.open)dlg.showModal();
  dlg.querySelector('[data-x]').onclick=()=>dlg.close();
  dlg.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{dlg.close();X.openS(+b.dataset.s)})};

function cand(id){
  const c=X.cands.find(x=>x.id===id);if(!c)return;
  const i=X.sesi.findIndex(s=>s.n===c.s),s=X.sesi[i],K=X.critOf(s);
  show(top(X.ppHTML(c,0),c.n,X.L('t_'+c.t))+`<div class="mb">
    <div class="rnk"><b>${c.sc!=null?X.fN(c.sc):'0'}</b><span>${c.sc!=null?X.L(s&&s.s==='final'?'finS':'prov'):X.L('noScore')}</span><span class="r">${t('by')(c.a||0,s?s.ev:0)}</span></div>
    ${c.cr?`<div class="rnc">${c.cr.map((v,k)=>`<div><span>${esc(K.N[k])}</span><i aria-hidden="true"><u style="width:${Math.max(0,Math.min(100,v))}%"></u></i><b>${v}</b></div>`).join('')}</div>`:''}
    ${sesRow(i)}</div>
    <div class="mf"><label class="btn ghost"><span>${t('photo')}</span><input type="file" accept="image/jpeg,image/png,image/webp" class="rnf"></label></div>`);
  dlg.querySelector('.rnf').onchange=async e=>{
    try{c.img=await X.readPhoto(e.target.files[0]);X.redraw();window.CXpages.render();cand(id);X.toast({type:'success',title:X.L('photoOk'),desc:c.n})}
    catch(m){if(m)X.toast({type:'error',title:String(m),desc:c.n})}};
}

function ev(mail){
  const e=X.evs.find(x=>x.e===mail);if(!e)return;
  show(top(`<span class="avatar" style="background:${X.hueOf(e.n)};color:#fff">${esc(X.initials(e.n))}</span>`,e.n,esc(e.e))+`<div class="mb">
    <div class="rnk"><b>${e.d} ${X.L('of')} ${e.tot}</b><span>${t('tasks')}</span><span class="r pill p-${e.st}">${t(e.st)}</span></div>
    ${e.ss.map(sesRow).join('')}</div>${e.st==='acc'?'':`<div class="mf"><button type="button" class="btn" data-again>${t('again')}</button></div>`}`);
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
