/* chooseX komponen tambahan untuk Beranda dan header.
   Semua angka dihitung dari data yang sama di index.html (window.CX), jadi tetap cocok dengan halaman lain. */
{
const X=window.CX;if(!X)throw new Error('CX belum siap');
const $=id=>document.getElementById(id),esc=X.esc;
const nd=s=>String(s).replace(/\./g,'');
const U={
id:{sideMin:'Ciutkan',sideMinA:'Ciutkan menu samping',sidePin:'Sematkan',sidePinA:'Sematkan menu samping',q:'Cari sesi, kandidat, atau penilai',qS:'Cari',qA:'Pencarian cepat',gA:'Tindakan',tA:'Buka',aInv:'Undang penilai',aNew:'Buat sesi baru',aCand:'Tambah kandidat',gP:'Halaman',gS:'Sesi',gC:'Kandidat',gE:'Penilai',none:q=>`Tidak ada yang cocok dengan “${q}”`,
  tP:'Halaman',tS:'Sesi',tC:'Kandidat',tE:'Penilai',
  wkT:'Aktivitas Penilaian',wkP:'Skor masuk tujuh hari terakhir, semua sesi',wkP20:'Skor masuk 20 hari terakhir, semua sesi',range:'Rentang',r7:'7 hari',r20:'20 hari',tot20:'skor masuk dalam 20 hari',hover:'Arahkan ke kapsul untuk melihat rincian per status',tap:'Ketuk kapsul untuk melihat rincian per status',filt:'Saring status',lgPast20:'Hari lain',lgRoom20:'Ruang sampai hari tersibuk',wkA:'Grafik kapsul skor masuk',
  up:'naik dari tujuh hari sebelumnya',dn:'turun dari tujuh hari sebelumnya',flat:'sama dengan tujuh hari sebelumnya',scores:'skor',
  lgNow:'Hari ini',lgPast:'Hari sebelumnya',lgRoom:'Ruang sampai puncak pekan',
  fnT:'Alur Penilai',fnP:'Dari undangan sampai seluruh tugas tuntas',onlyAct:'Hanya sesi aktif',
  fn:['Diundang','Bergabung','Mulai mengajukan','Tugas tuntas'],ofInv:p=>`${p}% dari diundang`,cv:p=>`${p}% lanjut`,people:'orang',
  hmT:'Peta Skor per Kriteria',hmP:'Rata-rata skor tiap kriteria, makin terang makin tinggi',hmTop:n=>`, 10 teratas dari ${n} kandidat`,hmS:'Pilih sesi',cand:'Kandidat',final:'Skor akhir',
  na:'belum',lo:'Rendah',hi:'Tinggi',evd:n=>`${n} penilai mengajukan`,noC:'Sesi ini belum punya kandidat'},
en:{sideMin:'Collapse',sideMinA:'Collapse the sidebar',sidePin:'Pin',sidePinA:'Pin the sidebar',q:'Search sessions, candidates, or evaluators',qS:'Search',qA:'Quick search',gA:'Actions',tA:'Open',aInv:'Invite evaluator',aNew:'Create new session',aCand:'Add candidate',gP:'Pages',gS:'Sessions',gC:'Candidates',gE:'Evaluators',none:q=>`Nothing matches “${q}”`,
  tP:'Page',tS:'Session',tC:'Candidate',tE:'Evaluator',
  wkT:'Evaluation Activity',wkP:'Scores received in the last seven days, all sessions',wkP20:'Scores received in the last 20 days, all sessions',range:'Range',r7:'7 days',r20:'20 days',tot20:'scores received in 20 days',hover:'Hover a capsule to see the breakdown by status',tap:'Tap a capsule to see the breakdown by status',filt:'Filter status',lgPast20:'Other days',lgRoom20:'Room to the busiest day',wkA:'Capsule chart of scores received',
  up:'up from the previous seven days',dn:'down from the previous seven days',flat:'same as the previous seven days',scores:'scores',
  lgNow:'Today',lgPast:'Earlier days',lgRoom:'Room to the week peak',
  fnT:'Evaluator Flow',fnP:'From invitation to every assignment done',onlyAct:'Active sessions only',
  fn:['Invited','Joined','Started submitting','All done'],ofInv:p=>`${p}% of invited`,cv:p=>`${p}% moved on`,people:'people',
  hmT:'Score Map by Criterion',hmP:'Average score per criterion, brighter means higher',hmTop:n=>`, top 10 of ${n} candidates`,hmS:'Choose session',cand:'Candidate',final:'Final score',
  na:'none',lo:'Low',hi:'High',evd:n=>`${n} evaluators submitted`,noC:'This session has no candidates yet'}
};
const L=k=>U[X.lang==='en'?'en':'id'][k];
const hint=()=>L(matchMedia('(hover:hover)').matches?'hover':'tap');
const loc=()=>X.lang==='en'?'en-GB':'id-ID';
const num=v=>X.fN(v);

/* ---------- Badge menu ---------- */
const badges=()=>{
  const b={sesi:[X.sesi.filter(s=>s.s==='on').length],kandidat:[X.cands.filter(c=>c.sc==null).length,'warn'],tim:[X.evs.filter(e=>e.st==='sent').length]};
  document.querySelectorAll('#nav a[data-r]').forEach(a=>{let el=a.querySelector('.nbadge');const v=b[a.dataset.r];
    if(!v||!v[0]){el&&el.remove();return}
    if(!el){el=document.createElement('span');el.className='nbadge'+(v[1]?' '+v[1]:'');el.setAttribute('aria-hidden','true');a.appendChild(el)}
    el.textContent=v[0]>99?'99+':v[0]});
};

/* ---------- Menu samping bisa diciutkan (desktop) ---------- */
const app=$('app'),side=$('side');
let mini=false;try{mini=localStorage.getItem('choosex-side')==='mini'}catch(e){}
const sbtn=document.createElement('button');sbtn.type='button';sbtn.className='sidebtn';side.querySelector('.brand').after(sbtn);
const sideSet=()=>{app.classList.toggle('slim',mini);document.body.classList.toggle('side-mini',mini);
  sbtn.textContent=L(mini?'sidePin':'sideMin');sbtn.setAttribute('aria-label',L(mini?'sidePinA':'sideMinA'));sbtn.setAttribute('aria-pressed',String(mini));
  dispatchEvent(new Event('resize'))};
sbtn.addEventListener('click',()=>{mini=!mini;app.classList.remove('open');try{localStorage.setItem('choosex-side',mini?'mini':'full')}catch(e){}sideSet()});
side.addEventListener('click',e=>{if(mini&&e.target.closest('nav a'))app.classList.remove('open')});

/* ---------- Pencarian cepat ---------- */
const sbox=$('xsearch');
sbox.innerHTML=`<div class="box"><input type="search" id="xq" role="combobox" aria-expanded="false" aria-controls="xpop" aria-autocomplete="list" autocomplete="off" spellcheck="false"><kbd aria-hidden="true">/</kbd></div><div class="pop" id="xpop" role="listbox" hidden></div>`;
const q=$('xq'),pop=$('xpop');let opts=[],sel=0;
const fold=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const hl=(t,k)=>{const i=fold(t).indexOf(k);if(i<0||!k)return esc(t);return esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+k.length))+'</mark>'+esc(t.slice(i+k.length))};
const ROUTES=['beranda','sesi','kandidat','tim','hasil','laporan','audit','pengaturan'];
const index=()=>[
  ...[['aInv',()=>CXpages.invite()],['aNew',()=>X.newSession()],['aCand',()=>X.addCand()]].map(([k,go])=>({g:'gA',t:'tA',n:L(k),m:'',go})),
  ...X.L('menu').map((n,i)=>({g:'gP',t:'tP',n,m:'',go:()=>{location.hash='#'+ROUTES[i]}})),
  ...X.sesi.map((s,i)=>({g:'gS',t:'tS',n:s.n,m:`${X.L('c_'+s.k)}, ${X.L(s.s)}`,go:()=>X.openS(i)})),
  ...X.cands.map(c=>({g:'gC',t:'tC',n:c.n,m:c.s,go:()=>{location.hash='#kandidat'}})),
  ...X.evs.map(e=>({g:'gE',t:'tE',n:e.n,m:e.e,go:()=>{location.hash='#tim'}}))];
const paint=()=>{
  const k=fold(q.value.trim());
  if(!k){pop.hidden=true;q.setAttribute('aria-expanded','false');opts=[];return}
  const groups={};for(const o of index()){if(fold(o.n).includes(k)||fold(o.m).includes(k)){(groups[o.g]=groups[o.g]||[]);if(groups[o.g].length<4)groups[o.g].push(o)}}
  opts=[];let h='';
  for(const g of ['gA','gP','gS','gC','gE'])if(groups[g]){h+=`<div class="grp" role="presentation">${L(g)}</div>`;
    for(const o of groups[g]){const i=opts.push(o)-1;h+=`<button type="button" class="opt" role="option" id="xo${i}" data-o="${i}" aria-selected="${i===sel}"><div><b>${hl(o.n,k)}</b>${o.m?`<small>${hl(o.m,k)}</small>`:''}</div><span class="tg">${L(o.t)}</span></button>`}}
  if(!opts.length)h=`<div class="none">${esc(L('none')(q.value.trim()))}</div>`;
  sel=Math.min(sel,Math.max(0,opts.length-1));
  pop.innerHTML=h;pop.hidden=false;q.setAttribute('aria-expanded','true');mark()};
const mark=()=>{pop.querySelectorAll('.opt').forEach(b=>b.setAttribute('aria-selected',String(+b.dataset.o===sel)));
  const a=$('xo'+sel);if(a){q.setAttribute('aria-activedescendant',a.id);a.scrollIntoView({block:'nearest'})}else q.removeAttribute('aria-activedescendant')};
const pick=i=>{const o=opts[i];if(!o)return;q.value='';paint();q.blur();o.go()};
q.addEventListener('input',()=>{sel=0;paint()});
q.addEventListener('focus',()=>{if(q.value.trim())paint()});
q.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'&&opts.length){e.preventDefault();sel=(sel+1)%opts.length;mark()}
  else if(e.key==='ArrowUp'&&opts.length){e.preventDefault();sel=(sel-1+opts.length)%opts.length;mark()}
  else if(e.key==='Enter'){e.preventDefault();pick(sel)}
  else if(e.key==='Escape'){if(q.value){q.value='';paint()}else q.blur()}});
pop.addEventListener('mousedown',e=>e.preventDefault());
pop.addEventListener('click',e=>{const b=e.target.closest('.opt');if(b)pick(+b.dataset.o)});
pop.addEventListener('mousemove',e=>{const b=e.target.closest('.opt');if(b&&+b.dataset.o!==sel){sel=+b.dataset.o;mark()}});
q.addEventListener('blur',()=>setTimeout(()=>{pop.hidden=true;q.setAttribute('aria-expanded','false')},120));
addEventListener('keydown',e=>{const t=e.target,typing=t.closest&&t.closest('input,textarea,select,[contenteditable]');
  if((e.key==='/'&&!typing)||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')){if(document.querySelector('dialog[open]'))return;e.preventDefault();q.focus();q.select()}});

/* ---------- Aktivitas penilaian: grafik kapsul (gabungan grafik lama) ---------- */
let rng=7;const on={};
const drawWeek=()=>{
  const ser=X.SERK.map(([k],i)=>[k,X.L('ser')[i]]);ser.forEach(([k])=>{if(!(k in on))on[k]=1});
  const keys=ser.filter(([k])=>on[k]),all=X.build('hari'),sum=r=>keys.reduce((a,[k])=>a+r[k],0);
  const wk=all.slice(-rng),prev=rng===7?all.slice(-14,-7):[],v=wk.map(sum),tot=v.reduce((a,b)=>a+b,0),pt=prev.reduce((a,r)=>a+sum(r),0);
  const max=Math.max(...v,1),peak=v.indexOf(max),ch=rng===7&&pt?Math.round((tot-pt)/pt*100):null;
  const wd=d=>nd(new Intl.DateTimeFormat(loc(),{weekday:'short'}).format(d)),fd=d=>X.fS(d);
  const lab=(r,i)=>rng===7?wd(r.d):(i===0||i===rng-1||i%5===4?fd(r.d):'');
  const cls=ch>0?'':ch<0?' dn':'',txt=ch==null?L('tot20'):ch>0?L('up'):ch<0?L('dn'):L('flat');
  $('xWeek').innerHTML=`<div class="ph"><div><h2>${L('wkT')}</h2><p>${L(rng===7?'wkP':'wkP20')}</p></div>
    <div class="seg" role="group" aria-label="${L('range')}"><button type="button" data-g="7" aria-pressed="${rng===7}">${L('r7')}</button><button type="button" data-g="20" aria-pressed="${rng===20}">${L('r20')}</button></div></div>
  <div class="xbig"><b>${tot}</b><span class="trend${cls}">${ch?`<em>${Math.abs(ch)}%</em>`:''}${txt}</span></div>
  <div class="pills${rng>7?' many':''}" style="grid-template-columns:repeat(${rng},minmax(0,1fr))" role="group" aria-label="${esc(L('wkA')+': '+wk.map((r,i)=>`${fd(r.d)} ${v[i]}`).join(', '))}">${wk.map((r,i)=>{const h=Math.max(v[i]/max*100,v[i]?8:0).toFixed(1);
    return `<div role="img" class="pl${i===rng-1?' now':''}${i===peak?' peak':''}" tabindex="0" data-x="${i}" style="--h:${h}%" aria-label="${esc(fd(r.d))}: ${v[i]} ${L('scores')}"><span class="bub">${v[i]}${rng===7?' '+L('scores'):''}</span><div class="tr"><i style="--k:${rng>7?i/3:i}" data-h="${h}%"></i></div><span>${esc(lab(r,i))}</span></div>`}).join('')}</div>
  <p class="xtip" id="xTip" aria-live="polite">${hint()}</p>
  <div class="xfilt" role="group" aria-label="${L('filt')}">${ser.map(([k,n])=>`<button type="button" class="chip" data-k="${k}" aria-pressed="${!!on[k]}">${esc(n)}</button>`).join('')}</div>
  <div class="xfoot"><span><i style="background:#2f6bff"></i>${L('lgNow')}</span><span><i style="background:#2e4378"></i>${L(rng===7?'lgPast':'lgPast20')}</span><span><i class="hz"></i>${L(rng===7?'lgRoom':'lgRoom20')}</span></div>`;
  const card=$('xWeek'),tip=$('xTip');
  const show=i=>{const r=wk[i];tip.innerHTML=`<b>${esc(fd(r.d))}</b> ${keys.map(([k,n])=>`${esc(n)} ${r[k]}`).join(', ')}`};
  card.querySelectorAll('.pl').forEach(p=>{const i=+p.dataset.x;p.onmouseenter=()=>show(i);p.onfocus=()=>show(i)});
  card.querySelector('.pills').onmouseleave=()=>{tip.textContent=hint()};
  card.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{rng=+b.dataset.g;drawWeek()});
  card.querySelectorAll('.xfilt .chip').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(on[k]&&Object.values(on).filter(Boolean).length===1)return;on[k]=on[k]?0:1;drawWeek()});
  grow(card);
};

/* ---------- Alur penilai ---------- */
let onlyAct=false;
const drawFunnel=()=>{
  const base=onlyAct?X.evs.filter(e=>e.ss.some(i=>X.sesi[i]&&X.sesi[i].s==='on')):X.evs;
  const s=[base.length,base.filter(e=>e.st==='acc').length,base.filter(e=>e.d>0).length,base.filter(e=>e.tot>0&&e.d>=e.tot).length];
  const p=n=>s[0]?Math.round(n/s[0]*100):0;
  $('xFunnel').innerHTML=`<div class="ph"><div><h2>${L('fnT')}</h2><p>${L('fnP')}</p></div>
    <button type="button" class="xsw" role="switch" aria-checked="${onlyAct}" id="xAct"><span class="t" aria-hidden="true"></span>${L('onlyAct')}</button></div>
  <div class="fun">${s.map((n,i)=>`<div class="fs"><span class="lb">${L('fn')[i]}</span><b>${n}</b><small>${i?L('ofInv')(p(n)):L('people')}</small>
    <div class="bar" role="img" aria-label="${esc(L('fn')[i])}: ${n}, ${p(n)}%"><i style="--k:${i}" data-h="${p(n)}%"></i></div>
    <span class="cv">${L('cv')(s[i-1]?Math.round(n/s[i-1]*100):0)}</span></div>`).join('')}</div><div style="height:24px"></div>`;
  $('xAct').onclick=()=>{onlyAct=!onlyAct;drawFunnel()};
  grow($('xFunnel'));
};

/* ---------- Peta skor kriteria ---------- */
let hs=-1;
const drawHeat=()=>{
  const S=X.sesi;if(hs<0||hs>=S.length){const n=S.map(x=>X.cands.filter(c=>c.s===x.n&&c.cr).length);hs=n.indexOf(Math.max(...n))}
  const every=X.cands.filter(c=>c.s===S[hs].n).sort((a,b)=>(b.sc??-1)-(a.sc??-1)),cs=every.slice(0,10),K=X.critOf(S[hs]),w=K.N;
  const vs=cs.flatMap(c=>c.cr||[]),lo=Math.min(...vs),hi=Math.max(...vs);
  const a=v=>(hi>lo?.14+.8*(v-lo)/(hi-lo):.6).toFixed(2);
  const cols=`grid-template-columns:minmax(150px,1.6fr) repeat(${w.length},minmax(64px,1fr)) minmax(80px,1fr)`;
  $('xHeat').innerHTML=`<div class="ph"><div><h2>${L('hmT')}</h2><p>${L('hmP')}${every.length>10?L('hmTop')(every.length):''}</p></div>
    <select class="xsel" id="xHs" aria-label="${L('hmS')}">${S.map((x,i)=>`<option value="${i}"${i===hs?' selected':''}>${esc(x.n)}</option>`).join('')}</select></div>
  <div class="hwrap" tabindex="0">${cs.length?`<div class="hm" style="${cols}" role="table" aria-label="${esc(L('hmT')+', '+S[hs].n)}">
    <div class="hrw" role="row"><div class="hh" role="columnheader">${L('cand')}</div>${w.map((n,i)=>`<div class="hh c" role="columnheader">${esc(n)} ${K.W[i]}%</div>`).join('')}<div class="hh c" role="columnheader">${L('final')}</div></div>
    ${cs.map(c=>`<div class="hrw" role="row"><div class="rn" role="rowheader"><b title="${esc(c.n)}">${esc(c.n)}</b><small>${L('evd')(c.a)}</small></div>${
      c.cr?c.cr.map((v,i)=>`<div class="cl" role="cell" style="--a:${a(v)}" title="${esc(c.n)}, ${esc(w[i])}: ${v}">${v}</div>`).join('')+`<div class="cl tot" role="cell">${num(c.sc)}</div>`
          :w.map(()=>`<div class="cl na" role="cell">${L('na')}</div>`).join('')+`<div class="cl na" role="cell">${L('na')}</div>`}</div>`).join('')}
  </div>`:`<p class="none" style="color:var(--mute);padding:8px 0 4px">${L('noC')}</p>`}</div>
  <div class="hscale" aria-hidden="true"><span>${L('lo')}${vs.length?' '+lo:''}</span><i></i><span>${L('hi')}${vs.length?' '+hi:''}</span></div>`;
  $('xHs').onchange=e=>{hs=+e.target.value;drawHeat()};
};

/* Batang tumbuh dari nol setelah digambar */
const grow=root=>requestAnimationFrame(()=>requestAnimationFrame(()=>root.querySelectorAll('[data-h]').forEach(i=>{i.style.height=i.dataset.h})));

const ph=()=>{q.placeholder=L(innerWidth<600?'qS':'q')};addEventListener('resize',ph);
const render=()=>{ph();sideSet();q.setAttribute('aria-label',L('qA'));badges();drawWeek();drawFunnel();drawHeat();window.CXmulai&&CXmulai.render()};
window.CXui={render};
render();
addEventListener('hashchange',()=>{if((location.hash.slice(1)||'beranda')==='beranda'){drawWeek();drawFunnel()}});
}
