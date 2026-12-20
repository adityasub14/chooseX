/* chooseX HUD: gerak dan komponen dari video referensi, dipasang di atas dasbor yang sudah ada */
{
const $=id=>document.getElementById(id);
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;

/* Garis progres saat pindah halaman */
const bar=document.createElement('div');bar.className='hudbar';bar.setAttribute('aria-hidden','true');document.body.appendChild(bar);
const runBar=()=>{bar.className='hudbar';void bar.offsetWidth;bar.classList.add('go');setTimeout(()=>bar.classList.add('done'),720)};

/* Garis kontur bergerak di latar */
const cv=document.createElement('canvas');cv.className='hudlines';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);
const ctx=cv.getContext('2d');let W=0,H=0,t0=performance.now();
const size=()=>{const d=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0)};
size();addEventListener('resize',size);
const draw=now=>{
  if(document.hidden){requestAnimationFrame(draw);return}
  const t=(now-t0)/1000,N=W<700?9:16;ctx.clearRect(0,0,W,H);
  for(let k=0;k<N;k++){
    const base=H*(.28+k/N*.72),amp=18+k*2.2,ph=k*.55;
    ctx.beginPath();
    for(let x=0;x<=W;x+=14){const y=base+Math.sin(x/260+t*.18+ph)*amp+Math.sin(x/90-t*.11+k)*4;x?ctx.lineTo(x,y):ctx.moveTo(x,y)}
    ctx.strokeStyle=`rgba(77,134,255,${.035+.05*(k/N)})`;ctx.lineWidth=1;ctx.stroke();
  }
  requestAnimationFrame(draw);
};
requestAnimationFrame(draw);

/* Judul halaman muncul per kata */
const reveal=()=>{
  const v=[...document.querySelectorAll('.view')].find(x=>!x.hidden&&x.offsetParent!==null)||document;
  const h=v.querySelector('.phead h1, .hero h1');if(!h)return;
  const txt=h.textContent.trim();if(!txt)return;
  h.innerHTML=txt.split(/\s+/).map((w,i)=>`<span class="hw" style="animation-delay:${i*.08}s">${w.replace(/[<&]/g,c=>c==='<'?'&lt;':'&amp;')}</span>`).join(' ');
};

/* Ticker live di bawah, diambil dari aktivitas terbaru */
const tick=document.createElement('div');tick.className='hudtick';tick.setAttribute('aria-hidden','true');
tick.innerHTML='<span class="lv"><b>LIVE</b></span><div class="tr"></div>';document.body.appendChild(tick);
const fillTick=()=>{
  let items=[];const X=window.CX;
  try{if(X&&X.acts)items=X.acts.slice(0,8).map(a=>[a[1],(X.L('acts')||{})[a[2]]||'',a[3],a[4]==='now'?(X.lang==='en'?'now':'baru'):String(a[4]||'')])}catch(e){}
  const e=s=>String(s).replace(/[<&]/g,c=>c==='<'?'&lt;':'&amp;');
  if(!items.length)return;
  const one=items.map(i=>`<span class="it"><b>${e(i[0])}</b><span>${e(i[1])}</span><span class="o">${e(i[2])}</span><em>${e(i[3])}</em></span><span class="sp"></span>`).join('');
  tick.querySelector('.tr').innerHTML=one+one+one+one;
};

/* Cincin HUD bersegmen di statistik progres */
const ring=(pct)=>{const n=36,r=38,c=43;let s='';for(let i=0;i<n;i++){const a0=(i/n)*Math.PI*2-Math.PI/2,a1=a0+(Math.PI*2/n)*.62;
  s+=`<path class="${i/n<pct/100?'seg1':'seg0'}" d="M${c+r*Math.cos(a0)} ${c+r*Math.sin(a0)} A${r} ${r} 0 0 1 ${c+r*Math.cos(a1)} ${c+r*Math.sin(a1)}" fill="none" stroke-width="4"/>`}
  return `<svg viewBox="0 0 86 86">${s}<g class="rot"><circle cx="43" cy="43" r="30" fill="none" stroke="rgba(143,180,255,.25)" stroke-width="1" stroke-dasharray="14 9"/></g></svg><b>${pct}%</b>`};
/* Panjang garis dari data asli: persen di kartu, bagian dari angka kartu, atau porsi dari kartu pertama di grup */
const nOf=el=>parseInt(String(el&&el.textContent||'').replace(/\D/g,''),10);
const statPct=(st,num)=>{
  const g=st.querySelector('small b.g');if(g){const v=parseInt(g.textContent,10);if(isFinite(v))return v}
  const n=nOf(num),b=st.querySelector('small b');const bv=nOf(b);
  if(b&&isFinite(bv)&&n>0&&bv<=n)return Math.round(bv/n*100);
  const first=st.parentElement&&st.parentElement.querySelector('.stat .num');const f=nOf(first);
  if(first&&first!==num&&f>0&&isFinite(n))return Math.min(100,Math.round(n/f*100));
  return 100};
const decorateStats=()=>{
  document.querySelectorAll('.stat').forEach(st=>{
    const num=st.querySelector('.num');
    if(num&&!st.querySelector('.hline')){const l=document.createElement('span');l.className='hline';l.innerHTML='<i></i>';num.after(l);
      const pct=statPct(st,num);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{l.firstChild.style.width=pct+'%'}))}
    const g=st.querySelector('small b.g');
    if(g&&!st.querySelector('.hring')){const pct=parseInt(g.textContent,10);if(isFinite(pct)){const r=document.createElement('div');r.className='hring';r.setAttribute('aria-hidden','true');r.innerHTML=ring(pct);st.appendChild(r);st.classList.add('has-ring')}}
  });
};

/* Cincin dekoratif di hero beranda */
const hero=document.querySelector('.hero');
if(hero&&!hero.querySelector('.horb')){const o=document.createElement('div');o.className='horb';o.setAttribute('aria-hidden','true');o.innerHTML='<i></i><i></i><i></i>';hero.prepend(o)}

/* Kartu kandidat miring mengikuti kursor */
if(fine){
  document.addEventListener('pointermove',e=>{const c=e.target.closest&&e.target.closest('.ctile');if(!c)return;
    const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    c.classList.add('tilt');c.style.transform=`perspective(700px) rotateX(${-y*7}deg) rotateY(${x*9}deg) translateY(-2px)`},{passive:true});
  document.addEventListener('pointerout',e=>{const c=e.target.closest&&e.target.closest('.ctile');if(c&&!c.contains(e.relatedTarget)){c.style.transform='';c.classList.remove('tilt')}});
}

/* Hasil: baris naik bergantian, bar kriteria tersusun keping demi keping */
const animateResults=()=>{
  document.querySelectorAll('.ranks tbody tr:not(.hud-done)').forEach((tr,i)=>{tr.classList.add('hud-done','hud-rise');tr.style.animationDelay=(i*.07)+'s'});
  document.querySelectorAll('.crit:not(.hud-done)').forEach(c=>{c.classList.add('hud-done','apart');
    c.querySelectorAll('i').forEach((i,k)=>{i.style.transform=`translateY(${(k%2?-1:1)*(10+k*3)}px) rotate(${(k%2?-1:1)*20}deg)`;i.style.transitionDelay=(.15+k*.07)+'s'});
    requestAnimationFrame(()=>requestAnimationFrame(()=>{c.classList.remove('apart');c.querySelectorAll('i').forEach(i=>i.style.transform='')}))});
};

/* Pengaturan: indikator tab yang meluncur */
const placeTabs=()=>{
  document.querySelectorAll('.tabs').forEach(tb=>{
    let p=tb.querySelector('.tabpill');if(!p){p=document.createElement('span');p.className='tabpill';p.setAttribute('aria-hidden','true');tb.appendChild(p)}
    const on=tb.querySelector('button[aria-selected=true]');if(!on){p.style.width='0';return}
    p.style.width=on.offsetWidth+'px';p.style.transform=`translateX(${on.offsetLeft}px)`;
  });
};

/* Pasang ulang setiap kali halaman atau isinya berubah */
let q=0;const refresh=()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;decorateStats();animateResults();placeTabs()})};
new MutationObserver(refresh).observe(document.querySelector('.content')||document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-selected','hidden']});
addEventListener('resize',placeTabs);
addEventListener('hashchange',()=>{runBar();setTimeout(reveal,30);refresh()});
document.querySelectorAll('.seg.lang button').forEach(b=>b.addEventListener('click',()=>setTimeout(()=>{reveal();fillTick();refresh()},30)));
fillTick();reveal();refresh();runBar();
}
