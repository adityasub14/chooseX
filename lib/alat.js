/* Alat Cepat: lima alat yang dibuka dari tombol samping halaman depan
   Memakai lang, T dan WTS dari index.html, semua data tersimpan di peramban pengunjung */
window.CXalat=(function(){
  const TX={
    id:{title:{nilai:'Hitung Nilai',bobot:'Racik Kriteria',undi:'Undi Urutan',timer:'Timer Tampil',adu:'Adu Pilihan'},
      close:'Tutup',tools:'Alat Cepat',p:'Peserta',crit:'Kriteria',rank:'Peringkat',addP:'Tambah peserta',addC:'Tambah kriteria',del:n=>`Hapus ${n}`,
      name:'Nama peserta',cname:'Nama kriteria',weight:n=>`Bobot ${n}`,bad:'Nilai harus angka 0 sampai 100',part:'Belum lengkap',
      copy:'Salin hasil',csv:'Unduh CSV',clear:'Kosongkan nilai',cleared:'Nilai dikosongkan',removed:'Sudah dihapus',swapped:'Kriteria diganti',changed:'Nilai peserta yang diganti ikut hilang',undo:'Urungkan',copied:'Hasil tersalin',nocopy:'Peramban menolak menyalin',
      score:'Nilai',tpl:'Pilih kegiatan',use:'Pakai di Hitung Nilai',lines:'Satu nama per baris',draw:'Undi',again:'Undi lagi',result:'Hasil undian',grp:n=>n<2?'Tanpa grup':`${n} grup`,grpL:'Jumlah grup',less:'Kurangi',more:'Tambah',G:n=>`Grup ${n}`,
      need:'Isi minimal dua nama',toTimer:'Lanjut ke timer',start:'Mulai',pause:'Jeda',go:'Lanjut',reset:'Ulang',next:'Berikutnya',sound:'Bunyi',full:'Layar penuh',warn:'Hampir habis',over:'Lewat waktu',min:n=>`${n} menit`,
      ask:'Mana yang lebih unggul?',back:'Kembali',redo:'Ulangi',edit:'Ubah peserta',final:'Urutan pilihanmu'},
    en:{title:{nilai:'Score Calculator',bobot:'Criteria Mixer',undi:'Draw the Order',timer:'Stage Timer',adu:'Head to Head'},
      close:'Close',tools:'Quick tools',p:'Participant',crit:'Criterion',rank:'Ranking',addP:'Add participant',addC:'Add criterion',del:n=>`Remove ${n}`,
      name:'Participant name',cname:'Criterion name',weight:n=>`Weight of ${n}`,bad:'Scores must be numbers from 0 to 100',part:'Incomplete',
      copy:'Copy results',csv:'Download CSV',clear:'Clear scores',cleared:'Scores cleared',removed:'Removed',swapped:'Criteria replaced',changed:'Scores of replaced names are gone too',undo:'Undo',copied:'Results copied',nocopy:'The browser refused to copy',
      score:'Score',tpl:'Choose an activity',use:'Use in Score Calculator',lines:'One name per line',draw:'Draw',again:'Draw again',result:'Draw result',grp:n=>n<2?'No groups':`${n} groups`,grpL:'Number of groups',less:'Fewer',more:'More',G:n=>`Group ${n}`,
      need:'Enter at least two names',toTimer:'Continue to timer',start:'Start',pause:'Pause',go:'Resume',reset:'Reset',next:'Next',sound:'Sound',full:'Full screen',warn:'Almost up',over:'Over time',min:n=>`${n} minutes`,
      ask:'Which one is stronger?',back:'Back',redo:'Start over',edit:'Edit participants',final:'Your order'}};
  const X=k=>TX[lang][k];
  const G={
    nilai:'<path d="M3 3h14v14H3zM3 8h14M8 3v14"/><path d="M11 14.500v-2M14 14.500v-4"/>',
    bobot:'<path d="M10 3v14M6.500 17h7M4 6h12"/><path d="M1.500 12L4 6l2.500 6zM13.500 12L16 6l2.500 6z"/>',
    undi:'<path d="M3.500 9.500h13L15 17.500H5z"/><path d="M6 9.500v-6h3.500v6M11.500 9.500l1.300-6.500 3 .6-1.200 5.900"/>',
    timer:'<path d="M4 11.500a6 6 0 1 0 12 0 6 6 0 1 0-12 0"/><path d="M10 11.500V8M8 2.500h4M10 2.500v3M15 5.200l1.500 1.500"/>',
    adu:'<path d="M2.500 4.500H8v11H2.500zM12 4.500h5.500v11H12z"/><path class="f" d="M12 4.500h5.500v11H12z"/><path d="M4.500 8.500H6M4.500 11.500H6"/>'};
  const IDS=Object.keys(G),svg=k=>`<svg viewBox="0 0 20 20" aria-hidden="true">${G[k]}</svg>`;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt=n=>n.toFixed(2).replace('.',',');
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const MAXP=40,MAXC=8,MINW=5,KEY='choosex-alat';

  /* ---------- Data bersama ---------- */
  const uid=()=>Math.random().toString(36).slice(2,9);
  const tplC=k=>{const a=T.id.acts.find(x=>x.k===k);return a.c.map((n,i)=>({id:uid(),n,w:WTS[i],t:[k,i]}))};
  const fresh=()=>({p:['A','B','C','D'].map(d=>({id:uid(),n:'',d})),c:tplC('pitch'),s:{},order:null,g:1,adu:null});
  function valid(o){
    return o&&Array.isArray(o.p)&&o.p.length<=MAXP&&o.p.every(x=>x&&typeof x.id==='string'&&typeof x.n==='string')
      &&Array.isArray(o.c)&&o.c.length>0&&o.c.length<=MAXC&&o.c.every(x=>x&&typeof x.id==='string'&&typeof x.n==='string'&&Number.isInteger(x.w)&&x.w>=0)&&o.c.reduce((a,x)=>a+x.w,0)===100
      &&o.s&&typeof o.s==='object'&&(o.order===null||Array.isArray(o.order))&&(o.adu===null||(Array.isArray(o.adu.ids)&&Array.isArray(o.adu.a)))&&o.g>=1&&o.g<=8;
  }
  let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
  if(!valid(S))S=fresh();
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
  const pn=p=>p.d?`${X('p')} ${p.d}`:p.n;
  const cn=c=>{const a=c.t&&T[lang].acts.find(x=>x.k===c.t[0]);return a?a.c[c.t[1]]:c.n};
  const people=()=>S.order?[...S.p].sort((a,b)=>S.order.indexOf(a.id)-S.order.indexOf(b.id)):S.p;
  /* bobot dibagi bulat, minimal 5 persen, jumlahnya selalu tepat 100 */
  function share(total,ws){
    const n=ws.length,free=total-MINW*n,base=ws.map(w=>Math.max(0,w-MINW)),sum=base.reduce((a,b)=>a+b,0);
    const raw=base.map(b=>free*(sum?b/sum:1/n)),out=raw.map(Math.floor);let left=free-out.reduce((a,b)=>a+b,0);
    raw.map((r,i)=>[r-out[i],i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).slice(0,left).forEach(([,i])=>out[i]++);
    return out.map(x=>x+MINW);
  }
  function num(v){v=String(v??'').trim();if(!v)return null;if(!/^\d{1,3}([.,]\d{1,2})?$/.test(v))return NaN;const n=+v.replace(',','.');return n<=100?n:NaN}
  function ranking(){
    const rows=people().map(p=>{let t=0,ok=true;S.c.forEach(c=>{const n=num((S.s[p.id]||{})[c.id]);if(n===null||isNaN(n))ok=false;else t+=n*c.w});return{p,ok,v:ok?Math.round(t+1e-7)/100:0}});
    const done=rows.filter(r=>r.ok).sort((a,b)=>b.v-a.v);
    done.forEach((r,i)=>r.r=i&&done[i-1].v===r.v?done[i-1].r:i+1);
    return[...done,...rows.filter(r=>!r.ok)];
  }
  function rnd(n){const u=new Uint32Array(1),lim=4294967296-4294967296%n;do crypto.getRandomValues(u);while(u[0]>=lim);return u[0]%n}
  function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}

  /* ---------- Panel ---------- */
  const scrim=document.createElement('div');scrim.className='cxa-scrim';scrim.hidden=true;
  const el=document.createElement('section');el.className='cxa';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-labelledby','cxaT');
  el.innerHTML=`<div class="cxa-h"><h2 id="cxaT" tabindex="-1"></h2><div class="cxa-tabs" role="group">${IDS.map(k=>`<button type="button" data-t="${k}">${svg(k)}</button>`).join('')}</div><button type="button" class="cxa-x">×</button></div><div class="cxa-b"></div>`;
  const toast=document.createElement('div');toast.className='cxa-toast';toast.hidden=true;toast.setAttribute('role','status');
  document.body.append(scrim,el,toast);
  const q=s=>el.querySelector(s),body=q('.cxa-b');
  let cur='',back=null,onChange=()=>{},tt=0;
  function say(msg,snap){
    clearTimeout(tt);toast.innerHTML=`<span>${esc(msg)}</span>${snap?`<button type="button">${X('undo')}</button>`:''}`;toast.hidden=false;
    if(snap)toast.querySelector('button').onclick=()=>{S=JSON.parse(snap);save();toast.hidden=true;draw()};
    tt=setTimeout(()=>toast.hidden=true,snap?7000:2200);
  }
  const snap=()=>JSON.stringify(S);
  function lock(v){
    document.querySelectorAll('body>header,main,body>footer,.tomain').forEach(e=>e.inert=v);
    const d=document.documentElement,w=innerWidth-d.clientWidth;
    document.body.style.paddingRight=v&&w?w+'px':'';d.style.overflow=v?'hidden':'';
  }
  function open(k){
    if(!VIEW[k])return;
    if(!cur){back=document.activeElement;lock(true)}
    stopRoll();cur=k;scrim.hidden=el.hidden=false;draw();body.scrollTop=0;q('#cxaT').focus({preventScroll:true});onChange(k);
  }
  function close(){
    if(!cur)return;stopRoll();cur='';scrim.hidden=el.hidden=true;lock(false);onChange('');
    if(back&&back.isConnected)back.focus({preventScroll:true});
  }
  function draw(){
    if(!cur)return;
    q('#cxaT').textContent=X('title')[cur];q('.cxa-x').setAttribute('aria-label',X('close'));q('.cxa-tabs').setAttribute('aria-label',X('tools'));
    el.querySelectorAll('[data-t]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.t===cur));b.setAttribute('aria-label',X('title')[b.dataset.t])});
    body.classList.toggle('one',cur==='timer'||cur==='adu');VIEW[cur]();
  }
  async function copy(t){try{await navigator.clipboard.writeText(t);say(X('copied'))}catch(e){say(X('nocopy'))}}

  /* ---------- Hitung Nilai ---------- */
  function vNilai(){
    const d=S.p.length<2?' disabled':'';
    body.innerHTML=`<div class="cxa-l"><table class="cxa-tb"><thead><tr><th>${X('p')}</th>${S.c.map(c=>`<th>${esc(cn(c))}<b>${c.w}%</b></th>`).join('')}<th></th></tr></thead><tbody>${people().map(p=>`<tr data-p="${esc(p.id)}"><td><input data-n maxlength="40" value="${esc(pn(p))}" aria-label="${X('name')}"></td>${S.c.map(c=>`<td><span>${esc(cn(c))} ${c.w}%</span><input data-c="${esc(c.id)}" inputmode="decimal" maxlength="6" autocomplete="off" value="${esc((S.s[p.id]||{})[c.id]??'')}" aria-label="${esc(cn(c))}, ${esc(pn(p))}"></td>`).join('')}<td><button type="button" class="cxa-del" data-a="delP" aria-label="${esc(X('del')(pn(p)))}"${d}>×</button></td></tr>`).join('')}</tbody></table>
      <div class="cxa-err" role="alert"></div>
      <div class="cxa-row"><button type="button" class="cxa-btn" data-a="addP"${S.p.length>=MAXP?' disabled':''}>${X('addP')}</button><button type="button" class="cxa-btn" data-a="toBobot">${X('title').bobot}</button><button type="button" class="cxa-btn" data-a="clear">${X('clear')}</button></div></div>
      <div class="cxa-r"><h3>${X('rank')}</h3><ol class="cxa-rk">${S.p.map(p=>`<li data-r="${esc(p.id)}"><i></i><span></span><b></b></li>`).join('')}</ol>
      <div class="cxa-row cxa-foot"><button type="button" class="cxa-btn p" data-a="copyN">${X('copy')}</button><button type="button" class="cxa-btn" data-a="csv">${X('csv')}</button></div></div>`;
    rankLive();
  }
  function rankLive(){
    const rs=ranking(),ol=q('.cxa-rk');ol.style.height=rs.length*52-6+'px';let bad=false;
    rs.forEach((r,i)=>{const li=[...ol.children].find(x=>x.dataset.r===r.p.id);li.style.transform=`translateY(${i*52}px)`;li.style.setProperty('--v',r.v);
      li.className=r.ok?(r.r===1?'top':''):'no';li.children[0].textContent=r.ok?r.r:'';li.children[1].textContent=pn(r.p);li.children[2].textContent=r.ok?fmt(r.v):X('part')});
    /* baris bergeser lewat transform, jadi urutannya diberitahukan ke pembaca layar */
    body.querySelectorAll('[data-c]').forEach(x=>{const b=Number.isNaN(num(x.value));x.setAttribute('aria-invalid',String(b));bad=bad||b});
    rs.forEach((r,i)=>[...ol.children].find(x=>x.dataset.r===r.p.id).setAttribute('aria-posinset',i+1));
    q('.cxa-err').textContent=bad?X('bad'):'';
    const none=!rs.some(r=>r.ok);el.querySelectorAll('[data-a=copyN],[data-a=csv]').forEach(b=>b.disabled=none);
    q('[data-a=clear]').disabled=![...body.querySelectorAll('[data-c]')].some(x=>x.value);
  }
  function csv(){
    const cell=v=>{v=String(v);if(/^[=+\-@\t]/.test(v))v="'"+v;return`"${v.replace(/"/g,'""')}"`};
    const rows=[[X('rank'),X('p'),...S.c.map(c=>`${cn(c)} ${c.w}%`),X('score')],...ranking().map(r=>[r.ok?r.r:'',pn(r.p),...S.c.map(c=>String((S.s[r.p.id]||{})[c.id]??'').replace('.',',')),r.ok?fmt(r.v):X('part')])];
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(cell).join(';')).join('\r\n')],{type:'text/csv'}));a.download='choosex-nilai.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  }

  /* ---------- Racik Kriteria ---------- */
  let base=null;
  function vBobot(){
    const t=S.c.every((c,i)=>c.t&&c.t[0]===S.c[0].t?.[0]&&c.t[1]===i)&&S.c.length===4?S.c[0].t[0]:'';
    body.innerHTML=`<div class="cxa-l"><div class="cxa-split" aria-hidden="true">${S.c.map((c,i)=>`<div class="${i>2?'d':''}" style="--k:${i}"></div>`).join('')}</div>
      ${S.c.map(c=>`<div class="cxa-cr" data-k="${esc(c.id)}"><input data-cn maxlength="40" value="${esc(cn(c))}" aria-label="${X('cname')}"><input type="range" min="${S.c.length>1?MINW:100}" max="100" step="1"><b></b><button type="button" class="cxa-del" data-a="delC" aria-label="${esc(X('del')(cn(c)))}"${S.c.length<2?' disabled':''}>×</button></div>`).join('')}
      <div class="cxa-row cxa-foot"><button type="button" class="cxa-btn" data-a="addC"${S.c.length>=MAXC?' disabled':''}>${X('addC')}</button><button type="button" class="cxa-btn p" data-a="toNilai">${X('use')}</button></div></div>
      <div class="cxa-r"><h3>${X('tpl')}</h3><div class="cxa-tpl">${T[lang].acts.map(a=>`<button type="button" data-tpl="${a.k}" aria-pressed="${a.k===t}">${esc(a.n)}</button>`).join('')}</div></div>`;
    weights();
  }
  function weights(){
    S.c.forEach((c,i)=>{const r=body.querySelectorAll('.cxa-cr')[i],s=q('.cxa-split').children[i],g=r.querySelector('[type=range]');
      s.style.setProperty('--w',c.w);s.textContent=c.w+'%';g.value=c.w;g.style.setProperty('--p',S.c.length>1?(c.w-MINW)/(100-MINW)*100+'%':'100%');
      g.setAttribute('aria-label',X('weight')(cn(c)));g.setAttribute('aria-valuetext',c.w+'%');r.querySelector('b').textContent=c.w+'%'});
  }
  function setW(id,v){
    const n=S.c.length;if(n<2){weights();return}
    if(!base)base=S.c.map(c=>c.w);
    const i=S.c.findIndex(c=>c.id===id);v=Math.max(MINW,Math.min(100-MINW*(n-1),v));
    const o=share(100-v,base.filter((_,j)=>j!==i));S.c.forEach((c,j)=>c.w=j===i?v:o.shift());weights();save();
  }

  /* ---------- Undi Urutan ---------- */
  let roll=0,before='';
  function stopRoll(){clearInterval(roll);roll=0}
  function groups(){const p=people(),g=Math.min(S.g,p.length);if(g<2)return[p];return Array.from({length:g},(_,i)=>p.filter((_,j)=>j%g===i))}
  function vUndi(){
    body.innerHTML=`<div class="cxa-l"><label class="lbl" for="cxaN">${X('lines')}</label><textarea id="cxaN" spellcheck="false">${esc(S.p.map(pn).join('\n'))}</textarea><div class="cxa-err" role="alert"></div>
      <div class="cxa-row"><span class="cxa-stp" role="group" aria-label="${X('grpL')}"><button type="button" data-a="gL" aria-label="${X('less')}">−</button><output></output><button type="button" data-a="gM" aria-label="${X('more')}">+</button></span><button type="button" class="cxa-btn p" data-a="draw"></button></div></div>
      <div class="cxa-r"><h3></h3><div class="res" aria-live="polite"></div><div class="cxa-row"><button type="button" class="cxa-btn" data-a="copyU">${X('copy')}</button><button type="button" class="cxa-btn" data-a="toTimer">${X('toTimer')}</button></div></div>`;
    before=snap();undiLive();
  }
  function undiLive(){
    const ok=S.p.length>1;q('.cxa-stp output').textContent=X('grp')(S.g);
    const b=q('[data-a=draw]');b.textContent=X(S.order?'again':'draw');b.disabled=!ok||!!roll;q('.cxa-err').textContent=ok?'':X('need');
    q('[data-a=gL]').disabled=S.g<2||!!roll;q('[data-a=gM]').disabled=S.g>=8||S.g>=S.p.length||!!roll;
    q('.cxa-r h3').textContent=S.order?X('result'):X('p');
    q('.res').innerHTML=groups().map((g,i,a)=>`${a.length>1?`<h4>${X('G')(i+1)}</h4>`:''}<ol class="cxa-ol">${g.map((p,j)=>`<li><i>${j+1}</i><span>${esc(pn(p))}</span></li>`).join('')}</ol>`).join('');
    el.querySelectorAll('[data-a=copyU],[data-a=toTimer]').forEach(x=>x.disabled=!S.order||!!roll);
  }
  function names(text){
    const lines=text.split('\n').map(s=>s.trim().slice(0,40)).filter(Boolean).slice(0,MAXP),rest=[...S.p];
    const out=lines.map(n=>{const i=rest.findIndex(p=>pn(p)===n);return i<0?n:rest.splice(i,1)[0]});
    const fresh=out.filter(x=>typeof x==='string').length;
    /* satu nama yang sedang diketik ulang tetap memakai nilai lamanya */
    S.p=out.map(x=>typeof x!=='string'?x:fresh===1&&rest.length===1?{id:rest[0].id,n:x}:{id:uid(),n:x});
    if(S.order){const ids=S.p.map(p=>p.id);S.order=ids.every(i=>S.order.includes(i))?S.order.filter(i=>ids.includes(i)):null}
    S.g=Math.max(1,Math.min(S.g,S.p.length));save();undiLive();
  }
  function drawLots(){
    S.order=shuffle(S.p.map(p=>p.id));tm.who=0;save();
    if(calm){undiLive();return}
    const t0=performance.now();roll=1;undiLive();const lis=[...body.querySelectorAll('.cxa-ol span')],fin=lis.map(s=>s.textContent),step=Math.min(170,2000/lis.length);
    q('.res').setAttribute('aria-live','off');lis.forEach(s=>s.parentNode.classList.add('roll'));
    roll=setInterval(()=>{const done=Math.floor((performance.now()-t0-600)/step);
      lis.forEach((s,i)=>{const li=s.parentNode;if(i<=done){if(li.classList.contains('roll')){li.classList.remove('roll');li.classList.add('set');s.textContent=fin[i]}}else s.textContent=fin[rnd(fin.length)]});
      if(done>=lis.length-1){stopRoll();q('.res').setAttribute('aria-live','polite');const b=q('[data-a=draw]');b.disabled=false;b.textContent=X('again');q('[data-a=gL]').disabled=S.g<2;q('[data-a=gM]').disabled=S.g>=8||S.g>=S.p.length;el.querySelectorAll('[data-a=copyU],[data-a=toTimer]').forEach(x=>x.disabled=false)}},60);
  }

  /* ---------- Timer Tampil ---------- */
  const tm={dur:300,left:300,end:0,on:false,who:0,sound:true,rang:false,int:0,ac:null,wake:null};
  const secs=()=>tm.on?(tm.end-Date.now())/1000:tm.left;
  function vTimer(){
    body.innerHTML=`<div class="cxa-tm"><div class="cxa-who"></div><div class="cxa-dial"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.9"/><circle cx="18" cy="18" r="15.9" pathLength="100"/></svg><div><b role="timer"></b><small role="status"></small></div></div>
      <div class="cxa-row"><button type="button" class="cxa-btn p" data-a="tGo"></button><button type="button" class="cxa-btn" data-a="tReset">${X('reset')}</button><button type="button" class="cxa-btn" data-a="tNext">${X('next')}</button></div>
      <div class="cxa-row set">${[1,3,5,7,10,15].map(n=>`<button type="button" class="cxa-btn" data-min="${n}" aria-label="${X('min')(n)}">${n}:00</button>`).join('')}<span class="cxa-stp"><button type="button" data-a="tL" aria-label="${X('less')} 0:30">−</button><output></output><button type="button" data-a="tM" aria-label="${X('more')} 0:30">+</button></span></div>
      <div class="cxa-row"><button type="button" class="cxa-btn" data-a="tSound" aria-pressed="${tm.sound}">${X('sound')}</button>${document.fullscreenEnabled?`<button type="button" class="cxa-btn" data-a="tFull">${X('full')}</button>`:''}</div></div>`;
    timerLive();
  }
  const mmss=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
  function timerLive(){
    const s=secs(),over=s<=0,warnAt=tm.dur>60?30:10;
    if(tm.on&&over&&!tm.rang){tm.rang=true;beep(3)}
    if(cur!=='timer'||!q('.cxa-tm'))return;
    const w=q('.cxa-tm'),warn=!over&&s<=warnAt&&s<tm.dur,p=people();tm.who=Math.min(tm.who,Math.max(0,p.length-1));
    w.classList.toggle('over',over);w.classList.toggle('warn',warn);
    q('.cxa-who').textContent=p[tm.who]?pn(p[tm.who]):'';q('.cxa-dial b').textContent=over?'+'+mmss(Math.floor(-s)):mmss(Math.ceil(s));
    const st=over?X('over'):warn?X('warn'):'',sm=q('.cxa-dial small');if(sm.textContent!==st)sm.textContent=st;
    q('.cxa-dial circle:last-child').style.strokeDashoffset=over?0:100-Math.max(0,s/tm.dur)*100;
    q('[data-a=tGo]').textContent=X(tm.on?'pause':tm.left<tm.dur?'go':'start');q('[data-a=tNext]').disabled=tm.who>=p.length-1;
    q('.set output').textContent=mmss(tm.dur);el.querySelectorAll('[data-min]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.min*60===tm.dur)));
    el.querySelectorAll('.set button').forEach(b=>b.disabled=tm.on);
  }
  function beep(n){
    if(!tm.sound||!tm.ac)return;
    for(let i=0;i<n;i++){const o=tm.ac.createOscillator(),g=tm.ac.createGain(),t=tm.ac.currentTime+i*.35;o.frequency.value=880;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.3,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.28);o.connect(g).connect(tm.ac.destination);o.start(t);o.stop(t+.3)}
  }
  function run(v){
    if(v===tm.on)return;
    if(v){tm.end=Date.now()+tm.left*1000;tm.on=true;try{tm.ac=tm.ac||new AudioContext();tm.ac.resume()}catch(e){}
      tm.int=setInterval(timerLive,200);navigator.wakeLock?.request('screen').then(w=>{if(tm.on)tm.wake=w;else w.release()}).catch(()=>{})}
    else{tm.left=secs();tm.on=false;clearInterval(tm.int);tm.wake?.release().catch(()=>{});tm.wake=null}
  }
  function setDur(s){run(false);tm.dur=tm.left=Math.max(30,Math.min(5940,s));tm.rang=false;timerLive()}

  /* ---------- Adu Pilihan ---------- */
  /* disisipkan dengan pencarian biner, jadi pertanyaannya sedikit dan urutannya selalu konsisten */
  function duel(){
    const now=S.p.map(p=>p.id);
    if(!S.adu||S.adu.ids.length!==now.length||!now.every(i=>S.adu.ids.includes(i))){S.adu={ids:shuffle(now),a:[]};save()}
    const{ids,a}=S.adu,sorted=[ids[0]];let k=0;
    for(let i=1;i<ids.length;i++){let lo=0,hi=sorted.length;
      while(lo<hi){const m=(lo+hi)>>1;if(k>=a.length)return{x:ids[i],y:sorted[m],done:i};if(a[k++])hi=m;else lo=m+1}
      sorted.splice(lo,0,ids[i])}
    return{sorted};
  }
  const byId=id=>pn(S.p.find(p=>p.id===id));
  function vAdu(){
    if(S.p.length<2){body.innerHTML=`<div class="cxa-ad"><h3>${X('need')}</h3><button type="button" class="cxa-btn p" data-a="toUndi">${X('edit')}</button></div>`;return}
    const d=duel(),n=S.adu.a.length,foot=`<div class="cxa-row"><button type="button" class="cxa-btn" data-a="aBack"${n?'':' disabled'}>${X('back')}</button>${n?`<button type="button" class="cxa-btn" data-a="aRedo">${X('redo')}</button>`:''}<button type="button" class="cxa-btn" data-a="toUndi">${X('edit')}</button></div>`;
    if(d.sorted){body.innerHTML=`<div class="cxa-ad"><h3>${X('final')}</h3><ol class="cxa-ol">${d.sorted.map((id,i)=>`<li><i>${i+1}</i><span>${esc(byId(id))}</span></li>`).join('')}</ol><button type="button" class="cxa-btn p" data-a="copyA">${X('copy')}</button>${foot}</div>`;return}
    const pair=[[d.x,1],[d.y,0]];if(n%2)pair.reverse();
    body.innerHTML=`<div class="cxa-ad"><h3>${X('ask')}</h3><div class="cxa-vs">${pair.map(([id,v])=>`<button type="button" data-win="${v}">${esc(byId(id))}</button>`).join('')}</div><div class="cxa-bar" aria-hidden="true"><i style="width:${d.done/S.p.length*100}%"></i></div>${foot}</div>`;
  }
  function pick(v,focus){S.adu.a.push(v);save();vAdu();if(focus)(q('[data-win]')||q('[data-a=copyA]')).focus({preventScroll:true})}

  const VIEW={nilai:vNilai,bobot:vBobot,undi:vUndi,timer:vTimer,adu:vAdu};
  const list=(h,a)=>[h,...a.map((n,i)=>`${i+1} ${n}`)].join('\n');
  const ACT={
    addP(){let i=0;const used=new Set(S.p.map(p=>p.d));while(i<25&&used.has(String.fromCharCode(65+i)))i++;const d=String.fromCharCode(65+i);
      const p=used.has(d)?{id:uid(),n:`${X('p')} ${S.p.length+1}`}:{id:uid(),n:'',d};S.p.push(p);if(S.order)S.order.push(p.id);save();draw();const x=[...body.querySelectorAll('[data-n]')].pop();x.focus();x.select()},
    delP(b){const s=snap(),id=b.closest('tr').dataset.p;S.p=S.p.filter(p=>p.id!==id);if(S.order)S.order=S.order.filter(i=>i!==id);delete S.s[id];S.g=Math.min(S.g,S.p.length);save();draw();say(X('removed'),s)},
    clear(){const s=snap();S.s={};save();draw();say(X('cleared'),s)},
    csv,copyN(){copy([X('rank'),...ranking().map(r=>r.ok?`${r.r} ${pn(r.p)} ${fmt(r.v)}`:`${pn(r.p)} ${X('part')}`)].join('\n'))},
    toBobot(){open('bobot')},toNilai(){open('nilai')},toUndi(){open('undi')},toTimer(){open('timer')},
    addC(){const w=share(100-Math.max(MINW,Math.round(100/(S.c.length+1))),S.c.map(c=>c.w));S.c.forEach((c,i)=>c.w=w[i]);S.c.push({id:uid(),n:`${X('crit')} ${S.c.length+1}`,w:100-w.reduce((a,b)=>a+b,0)});save();draw();const x=[...body.querySelectorAll('[data-cn]')].pop();x.focus();x.select()},
    delC(b){const s=snap(),id=b.closest('.cxa-cr').dataset.k;S.c=S.c.filter(c=>c.id!==id);const w=share(100,S.c.map(c=>c.w));S.c.forEach((c,i)=>c.w=w[i]);save();draw();say(X('removed'),s)},
    gL(){S.g--;save();undiLive()},gM(){S.g++;save();undiLive()},draw:drawLots,
    copyU(){copy(groups().map((g,i,a)=>list(a.length>1?X('G')(i+1):X('result'),g.map(pn))).join('\n\n'))},
    tGo(){run(!tm.on);timerLive()},tReset(){setDur(tm.dur)},tNext(){tm.who++;setDur(tm.dur)},tL(){setDur(tm.dur-30)},tM(){setDur(tm.dur+30)},
    tSound(b){tm.sound=!tm.sound;b.setAttribute('aria-pressed',String(tm.sound))},
    tFull(){document.fullscreenElement?document.exitFullscreen():q('.cxa-tm').requestFullscreen().catch(()=>{})},
    aBack(){S.adu.a.pop();save();vAdu()},aRedo(){const s=snap();S.adu=null;save();vAdu();say(X('redo'),s)},
    copyA(){copy(list(X('final'),duel().sorted.map(byId)))}};

  el.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.matches('.cxa-x'))close();
    else if(b.dataset.t)open(b.dataset.t);
    else if(b.dataset.a)ACT[b.dataset.a](b);
    else if(b.dataset.min)setDur(b.dataset.min*60);
    else if(b.dataset.win)pick(+b.dataset.win,e.detail===0);
    else if(b.dataset.tpl){const s=snap(),had=Object.values(S.s).some(o=>Object.values(o).some(Boolean))||S.c.some(c=>!c.t);S.c=tplC(b.dataset.tpl);S.s={};save();draw();q(`[data-tpl="${b.dataset.tpl}"]`).focus({preventScroll:true});if(had)say(X('swapped'),s)}
  });
  el.addEventListener('input',e=>{
    const x=e.target;
    if(x.matches('[data-c]')){const id=x.closest('tr').dataset.p;(S.s[id]=S.s[id]||{})[x.dataset.c]=x.value.trim();save();rankLive()}
    else if(x.matches('[data-n]')){const p=S.p.find(p=>p.id===x.closest('tr').dataset.p);if(x.value.trim()){p.n=x.value.trim();delete p.d;save();rankLive()}}
    else if(x.matches('[data-cn]')){const c=S.c.find(c=>c.id===x.closest('.cxa-cr').dataset.k);if(x.value.trim()){c.n=x.value.trim();delete c.t;save();weights()}}
    else if(x.type==='range')setW(x.closest('.cxa-cr').dataset.k,+x.value);
    else if(x.id==='cxaN'){stopRoll();names(x.value)}
  });
  el.addEventListener('change',e=>{
    const x=e.target;base=null;
    if(x.matches('[data-n]')&&!x.value.trim())x.value=pn(S.p.find(p=>p.id===x.closest('tr').dataset.p));
    if(x.matches('[data-cn]')&&!x.value.trim())x.value=cn(S.c.find(c=>c.id===x.closest('.cxa-cr').dataset.k));
    if(x.id==='cxaN'){const o=JSON.parse(before),lost=o.p.some(p=>!S.p.some(n=>n.id===p.id)&&Object.values(o.s[p.id]||{}).some(Boolean));if(lost)say(X('changed'),before);before=snap()}
  });
  /* Enter turun ke peserta berikutnya, seperti di lembar kerja */
  el.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&e.target.matches('[data-c]')){const n=e.target.closest('tr').nextElementSibling;if(n)[...n.querySelectorAll('[data-c]')].find(x=>x.dataset.c===e.target.dataset.c).focus()}
  });
  document.addEventListener('keydown',e=>{
    if(!cur)return;
    if(e.key==='Escape'&&!e.defaultPrevented&&!document.fullscreenElement)close();
    if(cur==='adu'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){const b=body.querySelectorAll('[data-win]')[e.key==='ArrowLeft'?0:1];if(b){e.preventDefault();pick(+b.dataset.win,true)}}
  });
  scrim.addEventListener('click',close);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&tm.on)navigator.wakeLock?.request('screen').then(w=>{if(tm.on)tm.wake=w;else w.release()}).catch(()=>{})});
  new MutationObserver(()=>{stopRoll();draw()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  return{ids:IDS,svg,title:k=>X('title')[k],open,close,on:f=>{onChange=f}};
})();
