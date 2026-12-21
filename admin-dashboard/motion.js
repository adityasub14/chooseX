/* chooseX: gerak halus ala Framer (indikator menu yang meluncur, masuk bertahap, angka menghitung naik).
   Semua gerak dimatikan bila pengguna memilih "kurangi gerakan". */
{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const nav=document.getElementById('nav');

/* Indikator menu aktif yang meluncur (seperti layoutId di Framer Motion) */
const placePill=()=>{
  let pill=nav.querySelector('.navpill');
  if(!pill){pill=document.createElement('span');pill.className='navpill';pill.setAttribute('aria-hidden','true');nav.prepend(pill)}
  const on=nav.querySelector('a.on');
  if(!on){pill.style.opacity='0';return}
  /* Tepi depan bergerak duluan, tepi belakang menyusul, jadi kapsul meregang lalu menyusut */
  const top=on.offsetTop,bot=nav.clientHeight-top-on.offsetHeight,prev=+(pill.dataset.top||top),down=top>prev;
  const fast=reduce?'0s':'.32s cubic-bezier(.22,1,.36,1)',slow=reduce?'0s':'.58s cubic-bezier(.22,1,.36,1)';
  pill.style.transition=`top ${down?slow:fast},bottom ${down?fast:slow},opacity .2s`;
  pill.style.opacity='1';pill.style.top=top+'px';pill.style.bottom=bot+'px';pill.dataset.top=top;
};
new MutationObserver(placePill).observe(nav,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
addEventListener('resize',placePill);

/* Batang grafik tumbuh bergiliran */
const stack=document.getElementById('stack');
const stagger=()=>stack.querySelectorAll('.col').forEach((c,i)=>c.querySelectorAll('i').forEach(x=>x.style.setProperty('--c',i)));
if(stack){new MutationObserver(stagger).observe(stack,{childList:true});stagger()}

/* Angka menghitung naik */
const countUp=el=>{
  const raw=el.textContent.trim(),m=raw.match(/^(\D*)([\d.,]+)(\D*)$/);if(!m)return;
  const pad=m[2].length,sep=m[2].includes('.')&&!m[2].includes(',')?'.':'';
  const end=parseInt(m[2].replace(/[.,]/g,''),10);if(!end)return;
  const t0=performance.now(),dur=1100;
  const step=now=>{const p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,4),v=Math.round(end*e);
    let s=String(v);if(!sep)s=s.padStart(Math.min(pad,2),'0');else s=v.toLocaleString('id-ID');
    el.textContent=m[1]+s+m[3];if(p<1)requestAnimationFrame(step);else el.textContent=raw};
  requestAnimationFrame(step);
};

/* Masuk bertahap saat halaman dibuka */
const enter=()=>{
  if(reduce)return;
  const view=document.querySelector('.content > .view:not([hidden])');if(!view)return;
  [...view.children].forEach((el,i)=>{el.classList.remove('rise');void el.offsetWidth;el.style.setProperty('--i',Math.min(i,8));el.classList.add('rise')});
  view.querySelectorAll('.stat .num, #tot').forEach(countUp);
  view.querySelectorAll('.ticks').forEach(tk=>{tk.classList.add('fill');tk.querySelectorAll('i.f').forEach((x,k)=>x.style.setProperty('--k',k))});
};
addEventListener('hashchange',()=>{placePill();enter()});
requestAnimationFrame(()=>{placePill();enter()});
}
