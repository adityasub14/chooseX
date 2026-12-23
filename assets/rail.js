/* Tombol samping halaman depan, memakai teks dan fungsi yang ada di index.html */
(function(){
  const TX={
    id:{nav:'Pintasan halaman',open:'Buka pintasan',close:'Tutup pintasan',sub:'Pintasan halaman',steps:'Tampilkan langkah',opener:'Malam final',
      dash:'Dasbor demo',seen:n=>`Terbaca ${n}%`,go:'Buka',acc:'Akun',accS:'Masuk ke chooseX',top:'Kembali ke atas'},
    en:{nav:'Page shortcuts',open:'Open shortcuts',close:'Close shortcuts',sub:'Page shortcuts',steps:'Show steps',opener:'Final night',
      dash:'Dashboard',seen:n=>`${n}% read`,go:'Open',acc:'Account',accS:'Sign in to chooseX',top:'Back to top'}};
  const X=k=>TX[lang][k];
  /* gambar kecil diambil dari bentuk bagian halamannya sendiri */
  const G={
    kenal:'<path d="M3 4.5h14v9H9l-4 3.5v-3.5H3z"/><path d="M6.5 9h7"/>',
    lapangan:'<path d="M3 3h14v8H3z"/><path d="M6.5 8.5v-2M10 8.5V5.5M13.5 8.5V7"/><path d="M3 17v-2.5h3V17M8.5 17v-2.5h3V17M14 17v-2.5h3V17"/>',
    transparan:'<path d="M2.5 4h15v12h-15z"/><path class="f" d="M10 4h7.5v12H10z"/><path d="M10 1.5v17M5 8h2.5M5 12h2.5"/>',
    opener:'<path d="M2.5 17V12h5V7h5v3h5v7z"/><path d="M10 4V2M6.5 4.5l-1-1.5M13.5 4.5l1-1.5"/>',
    mengapa:'<path d="M6 5l9-2 2.5 11-9 2z"/><path d="M5.5 8L2.5 9l2.5 8.5 5-1.2M9 7.5l4.5-1M9.7 10.7l3-.7"/>',
    'cara-kerja':'<path d="M2.5 17h3.8v-4h3.8V9h3.8V5h3.6"/><path d="M2.5 9l5-5M4.5 4h3v3"/>',
    fitur:'<path d="M3 3h8v6H3zM14 3h3v6h-3zM3 12h3v5H3zM9 12h8v5H9z"/>',
    penggunaan:'<path d="M10 2l7 4v8l-7 4-7-4V6z"/><path d="M10 10l7-4M10 10L3 6M10 10v8"/>',
    live:'<path d="M2 3.5h11.5v8H2zM5 14.5h5"/><path d="M12.5 8.5H18v8.5h-5.5z" fill="none"/><path d="M4.5 9V7M7 9V5.5"/>',
    dash:'<path d="M3 4.5h14M3 10h9.5M3 15.5h6"/><path d="M17 8.5v3M13 14v3"/>',
    penilai:'<path d="M5.5 2h9v16h-9z"/><path d="M7.8 7h4.4M7.8 13h4.4M10.8 5.5v3M8.8 11.5v3"/>',
    daftar:'<path d="M3 4h9v12H3zM5.5 8h4M5.5 11.5h2.5"/><path d="M15.5 7v6M12.5 10h6"/>',
    kategori:'<path d="M3 5h14M3 10h10M3 15h6"/>',
    naik:'<path d="M10 17V5M5 9.5L10 4.5l5 5M4 2h12"/>'};
  const svg=k=>`<svg viewBox="0 0 20 20" aria-hidden="true">${G[k]}</svg>`;
  const ITEMS=[['kenal',()=>L('nKenal')],['lapangan',()=>L('nArena')],['transparan',()=>L('kSplit')],['opener',()=>X('opener')],['mengapa',()=>L('kWhy')],
    ['cara-kerja',()=>L('nHow')],['fitur',()=>L('nFeat')],['penggunaan',()=>L('nUse')],['live',()=>'chooseX Live']];
  const small=matchMedia('(max-width:1100px),(max-height:559px)');
  const logo=document.querySelector('.brand img').src;
  let act='',open=false,sub=false,lock=0;

  const rail=document.createElement('aside');rail.className='rail wait';rail.id='rail';
  const tip=document.createElement('div');tip.className='rtip';tip.setAttribute('aria-hidden','true');
  const fab=document.createElement('button');fab.type='button';fab.className='rfab';fab.innerHTML=`<img src="${logo}" alt="">`;
  document.querySelector('main').after(fab,rail,tip);
  rail.innerHTML=`<div class="rmain">
    <div class="rhead"><button type="button" class="rlogo" aria-controls="rail"><img src="${logo}" alt=""></button><div class="rname rt"><b>chooseX</b><small></small></div><button type="button" class="rclose rt"><i class="chev r"></i></button></div>
    <nav class="rlist"><span class="rblob"></span>${ITEMS.map(([id],i)=>`<div class="rrow" style="--i:${i}"><a class="ritem" href="#${id}" data-id="${id}"><span class="rg">${svg(id)}</span><span class="rt"></span></a>${id==='cara-kerja'?'<button type="button" class="rchev rt" aria-expanded="false"><i class="chev"></i></button><div class="rsub"><div></div></div>':''}</div>`).join('')}</nav>
    <a class="rdash" href="admin-dashboard/index.html" style="--i:9"><span class="rring"><svg class="pr" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.9"/><circle cx="18" cy="18" r="15.9" pathLength="100"/></svg>${svg('dash')}</span><span class="rt"><span></span><small></small></span><span class="rt go"></span></a>
    <a class="racc" href="auth/index.html" style="--i:10"><span class="rface"><img alt=""></span><span class="rt"><span></span><small></small></span></a>
  </div><div class="rspine"><a class="main" href="auth/index.html#daftar">${svg('daftar')}</a><div class="racts"></div><span class="rvert" aria-hidden="true"></span></div>`;
  const q=s=>rail.querySelector(s),list=q('.rlist'),blob=q('.rblob'),subBox=q('.rsub'),chev=q('.rchev'),links=[...rail.querySelectorAll('.ritem')];
  const face=q('.rface img');face.src=$('ichar').src;
  const label=id=>{const it=ITEMS.find(i=>i[0]===id);return it?it[1]():'chooseX'};

  /* penanda putih: sisi depan bergerak lebih cepat sehingga memanjang saat berpindah */
  let a=0,b=0,raf=0,last=0,until=0,ready=false;
  function move(now){
    raf=0;const el=links.find(l=>l.dataset.id===act);if(!el||!open)return;
    const t=el.parentNode.offsetTop,e=t+36,dt=Math.min(50,now-last||16);last=now;
    if(!ready){a=t;b=e;ready=true}
    const down=t>a,k=x=>1-Math.exp(-dt/x);
    a+=(t-a)*k(down?105:48);b+=(e-b)*k(down?48:105);
    if(Math.abs(t-a)+Math.abs(e-b)<.4){a=t;b=e}
    blob.style.top=a+'px';blob.style.height=b-a+'px';
    if(a!==t||b!==e||now<until)raf=requestAnimationFrame(move);
  }
  function kick(){until=performance.now()+500;if(!raf){last=performance.now();raf=requestAnimationFrame(move)}}

  const ACT={
    kategori:()=>`<button type="button" data-cat>${svg('kategori')}</button>`,
    dash:()=>`<a href="admin-dashboard/index.html">${svg('dash')}</a>`,
    penilai:()=>`<a href="penilai/index.html">${svg('penilai')}</a>`,
    naik:()=>`<a href="#top">${svg('naik')}</a>`};
  const actName={kategori:()=>L('catOpen'),dash:()=>L('toDash'),penilai:()=>L('toEval'),naik:()=>X('top')};
  let actKey='';
  function spine(){
    const ks=[...(act==='lapangan'||act==='penggunaan'?['kategori']:[]),'dash','penilai',...(act==='kenal'?[]:['naik'])],key=ks.join();
    if(key!==actKey){actKey=key;q('.racts').innerHTML=ks.map(k=>ACT[k]()).join('')}
    [...q('.racts').children].forEach((e,i)=>{e.style.setProperty('--i',i);e.setAttribute('aria-label',actName[ks[i]]())});
    q('.rvert').textContent=label(act);
  }
  function setAct(id){
    if(id===act)return;act=id;
    links.forEach(l=>{const on=l.dataset.id===id;l.classList.toggle('on',on);on?l.setAttribute('aria-current','true'):l.removeAttribute('aria-current')});
    blob.classList.toggle('show',!!id);spine();kick();
    const el=links.find(l=>l.dataset.id===id);
    if(el&&open){const t=el.parentNode.offsetTop;if(t<list.scrollTop+10)list.scrollTop=t-14;else if(t+50>list.scrollTop+list.clientHeight)list.scrollTop=t+50-list.clientHeight}
  }
  function setSub(v){sub=v;subBox.classList.toggle('show',v);chev.setAttribute('aria-expanded',String(v));kick()}
  function subState(){[...subBox.firstElementChild.children].forEach((b,i)=>i===step?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'))}
  function setOpen(v,focus){
    open=v;rail.classList.toggle('open',v);fab.classList.toggle('off',v);links.forEach(l=>l.style.removeProperty('--s'));
    [q('.rlogo'),fab].forEach(e=>e.setAttribute('aria-expanded',String(v)));names();hideTip();
    if(v){ready=false;kick();if(focus)(small.matches?q('.rclose'):q('.rlogo')).focus({preventScroll:true})}
    else if(focus)(small.matches?fab:q('.rlogo')).focus({preventScroll:true});
  }
  function names(){
    q('.rlogo').setAttribute('aria-label',X(open?'close':'open'));q('.rclose').setAttribute('aria-label',X('close'));fab.setAttribute('aria-label',X('open'));
  }
  function text(){
    list.setAttribute('aria-label',X('nav'));q('.rname small').textContent=X('sub');chev.setAttribute('aria-label',X('steps'));names();
    links.forEach(l=>{const t=label(l.dataset.id);l.querySelector('.rt').textContent=t;l.setAttribute('aria-label',t)});
    subBox.firstElementChild.innerHTML=L('steps').map(s=>`<button type="button">${s[0]}</button>`).join('');subState();
    q('.rdash .rt span').textContent=X('dash');q('.rdash').setAttribute('aria-label',L('toDash'));q('.go').textContent=X('go');
    q('.racc .rt span').textContent=X('acc');q('.racc small').textContent=X('accS');q('.racc').setAttribute('aria-label',X('accS'));
    q('.rspine .main').setAttribute('aria-label',L('signup'));
    spine();progress();
  }
  function progress(){
    const h=document.documentElement.scrollHeight-innerHeight,n=Math.round(clamp(h>0?scrollY/h:0,0,1)*100);
    q('.pr circle:last-child').style.strokeDashoffset=100-n;q('.rdash small').textContent=X('seen')(n);
  }
  function spy(){
    progress();if(performance.now()<lock)return;
    let id='kenal';for(const[k]of ITEMS)if($(k).getBoundingClientRect().top<=innerHeight*.45)id=k;
    setAct(id);
  }
  function jump(id){setAct(id);lock=performance.now()+1600}
  let sr=0;addEventListener('scroll',()=>{if(!sr)sr=requestAnimationFrame(()=>{sr=0;spy()})},{passive:true});
  addEventListener('scrollend',()=>{lock=0;spy()});
  addEventListener('wheel',()=>{lock=0},{passive:true});addEventListener('touchmove',()=>{lock=0},{passive:true});

  /* membesar mengikuti kursor saat ramping */
  list.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;
    const it=e.target.closest('.ritem');if(it){const r=it.getBoundingClientRect();it.style.setProperty('--mx',e.clientX-r.left+'px');it.style.setProperty('--my',e.clientY-r.top+'px')}
    if(open)return;
    links.forEach(l=>{const r=l.getBoundingClientRect(),d=(e.clientY-r.top-r.height/2)/38;l.style.setProperty('--s',(1+.26*Math.exp(-d*d)).toFixed(3))});
  });
  list.addEventListener('pointerleave',()=>links.forEach(l=>l.style.removeProperty('--s')));
  const hideTip=()=>tip.classList.remove('show');
  function showTip(e){
    const el=e.target.closest('a,button');
    if(!el||(open&&!el.closest('.rspine'))||(e.type==='focusin'&&!el.matches(':focus-visible'))){hideTip();return}
    const r=el.getBoundingClientRect();tip.textContent=el.getAttribute('aria-label');tip.style.top=r.top+r.height/2+'px';
    tip.style.right=innerWidth-(open?r.left:rail.getBoundingClientRect().left)+10+'px';tip.classList.add('show');
  }
  rail.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')showTip(e)});rail.addEventListener('focusin',showTip);
  rail.addEventListener('pointerleave',hideTip);rail.addEventListener('focusout',hideTip);

  fab.addEventListener('click',e=>{e.stopPropagation();setOpen(true,true)});
  rail.addEventListener('click',e=>{
    const t=e.target.closest('a,button');if(!t)return;
    if(t.matches('.rlogo')){setOpen(!open,true);return}
    if(t.matches('.rclose')){setOpen(false,true);return}
    if(t===chev){setSub(!sub);return}
    if(t.matches('.ritem')){const id=t.dataset.id;jump(id);if(id==='cara-kerja'&&open){setSub(true);if(small.matches)setOpen(false)}else if(small.matches)setOpen(false);return}
    if(t.closest('.rsub')){pickStep([...t.parentNode.children].indexOf(t));jump('cara-kerja');$('cara-kerja').scrollIntoView();if(small.matches)setOpen(false);return}
    if(t.matches('[data-cat]')){e.stopPropagation();setOpen(false);if($('catpanel').hidden)$('catbtn').click();jump('lapangan');$('catbar').scrollIntoView({block:'start'});$('catbtn').focus({preventScroll:true});return}
    if(t.getAttribute('href')==='#top'){jump('kenal');if(small.matches)setOpen(false)}
  });
  document.addEventListener('click',e=>{if(open&&!rail.contains(e.target))setOpen(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open)setOpen(false,true)});
  new MutationObserver(subState).observe($('steps'),{subtree:true,attributes:true,attributeFilter:['aria-selected']});
  new MutationObserver(text).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  small.addEventListener('change',()=>setOpen(false));
  addEventListener('resize',()=>{hideTip();spy()});

  text();spy();setOpen(false);
  setTimeout(()=>{rail.classList.remove('wait');rail.classList.add('rise');setTimeout(()=>rail.classList.remove('rise'),1300)},500);
})();
