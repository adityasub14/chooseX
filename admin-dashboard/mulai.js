/* chooseX: panel langkah berikutnya di Beranda
   Memandu satu sesi dari dibuat sampai dibuka untuk dinilai: sesi, kandidat, penilai, aktifkan
   Ruang kerja yang belum punya data hanya menampilkan panel ini, grafik muncul setelah sesi pertama berjalan */
{
const X=window.CX,esc=X.esc,view=document.getElementById('v-beranda'),NS=window.CXDB?CXDB.ns:'choosex-';
const D={
id:{wait:'Menyiapkan ruang kerja',
  h0:'Siapkan sesi penilaian pertamamu',
  p:n=>`Tinggal ${n} langkah lagi`,
  done:'Selesai',hide:'Sembunyikan',list:'Langkah menyiapkan sesi',
  sT:'Buat sesi',sB:'Buat sesi',sE:'Atur kriteria',sD:n=>`${n} kriteria`,
  cT:'Tambah kandidat',cB:'Tambah kandidat',cM:'Tambah lagi',cD:n=>`${n} kandidat`,
  iT:'Undang penilai',iB:'Undang penilai',iM:'Undang lagi',iD:(n,j)=>`${n} diundang, ${j} sudah bergabung`,
  aT:'Aktifkan sesi',aB:'Aktifkan sesi',aW:'Perlu kandidat dan penilai dulu',aD:'Sesi sudah dibuka',
  ok:'Sesi diaktifkan',okP:'Penilai yang sudah bergabung bisa mulai menilai'},
en:{wait:'Preparing your workspace',
  h0:'Set up your first evaluation session',
  p:n=>`${n} ${n===1?'step':'steps'} left`,
  done:'Done',hide:'Hide',list:'Session setup steps',
  sT:'Create a session',sB:'Create session',sE:'Edit criteria',sD:n=>`${n} criteria`,
  cT:'Add candidates',cB:'Add candidate',cM:'Add more',cD:n=>`${n} ${n===1?'candidate':'candidates'}`,
  iT:'Invite evaluators',iB:'Invite evaluator',iM:'Invite more',iD:(n,j)=>`${n} invited, ${j} joined`,
  aT:'Activate the session',aB:'Activate session',aW:'Needs candidates and evaluators first',aD:'The session is open',
  ok:'Session activated',okP:'Evaluators who have joined can start scoring'}};
const box=document.createElement('section');box.className='card setup';box.id='setup';box.hidden=true;
view.querySelector('.hero').after(box);
const hidden=()=>{try{return JSON.parse(localStorage.getItem(NS+'setup-hide'))||[]}catch(e){return[]}};
const info=(s,i)=>{const ev=X.evs.filter(e=>e.ss.includes(i)),c=X.cands.filter(k=>k.s===s.n).length;
  return{s,i,c,ev:ev.length,join:ev.filter(e=>e.st==='acc').length,open:s.s==='on',ready:s.s==='on'&&c>0&&ev.length>0}};
/* Sesi terbaru yang belum siap dinilai. Sesi yang dijeda atau sudah punya nilai tidak dianggap sedang disiapkan */
const current=()=>X.sesi.map(info).filter(o=>(o.s.s==='draft'||o.s.s==='on')&&!o.ready&&!o.s.d).pop()||null;
let cur=null,last='';
function render(){
  const t=D[X.lang==='en'?'en':'id'],wait=X.live&&!(window.CXlive&&CXlive.loaded());
  const all=X.sesi.map(info);cur=wait?null:current();
  /* Belum ada satu pun sesi yang berjalan: sembunyikan statistik dan grafik yang masih nol */
  const fresh=X.live&&!all.some(o=>o.ready||o.s.d||o.s.s==='final'||o.s.s==='pause'||o.s.s==='closed');
  if(cur&&!fresh&&hidden().includes(cur.s._id||cur.s.n))cur=null;
  view.classList.toggle('fresh',fresh);box.hidden=!(fresh||cur);
  if(box.hidden){box.innerHTML='';last='';return}
  let h;
  if(wait)h=`<div class="suh"><div><h1>${t.wait}</h1></div></div>`;
  else{
    const o=cur,st=[
      {k:'new',ok:!!o,T:o?esc(o.s.n):t.sT,P:o?t.sD(X.critOf(o.s).N.length):'',b:o?t.sE:t.sB,a:o?'crit':'new'},
      {k:'cand',ok:!!o&&o.c>0,T:t.cT,P:o&&o.c?t.cD(o.c):'',b:o&&o.c?t.cM:t.cB,a:'cand'},
      {k:'inv',ok:!!o&&o.ev>0,T:t.iT,P:o&&o.ev?t.iD(o.ev,o.join):'',b:o&&o.ev?t.iM:t.iB,a:'inv'},
      {k:'act',ok:!!o&&o.open,T:t.aT,P:o&&o.open?t.aD:o&&o.c&&o.ev?'':t.aW,b:t.aB,a:'act'}];
    const now=st.findIndex(x=>!x.ok),left=st.filter(x=>!x.ok).length,H=fresh?'h1':'h2';
    h=`<div class="suh"><div><${H}>${o?esc(o.s.n):t.h0}</${H}>${o?`<p>${t.p(left)}</p>`:''}</div>${fresh?'':`<button type="button" class="mini" data-su="hide">${t.hide}</button>`}</div>
    <ul class="sul" aria-label="${t.list}">${st.map((x,i)=>{const lock=!o&&i>0||x.k==='act'&&!x.ok&&!(o&&o.c&&o.ev),c=x.ok?'ok':i===now?'now':'';
      return `<li class="${c}"${i===now?' aria-current="step"':''}><div class="sut">${x.ok?`<span class="sutag">${t.done}</span>`:''}<b>${i===0&&o?t.sT:x.T}</b>${x.P&&(o||i===0)?`<small>${x.P}</small>`:''}</div>${x.k==='act'&&x.ok?'':`<button type="button" class="btn${i===now?'':' ghost'}" data-su="${x.a}"${lock?' disabled':''}>${x.b}</button>`}</li>`}).join('')}</ul>`;
  }
  if(h===last)return;last=h;
  const f=box.contains(document.activeElement);box.innerHTML=h;
  if(f){const n=box.querySelector('.now .btn');n&&n.focus({preventScroll:true})}
}
box.addEventListener('click',e=>{const b=e.target.closest('[data-su]');if(!b)return;const a=b.dataset.su,i=cur?cur.i:-1;
  if(a==='new')X.newSession();
  else if(a==='crit')X.editW(i);
  else if(a==='cand')X.addCand(i);
  else if(a==='inv')CXpages.invite(i);
  else if(a==='act'){const s=cur.s,t=D[X.lang==='en'?'en':'id'];s.s='on';X.redraw();X.toast({type:'success',title:t.ok,desc:t.okP})}
  else if(a==='hide'){try{localStorage.setItem(NS+'setup-hide',JSON.stringify([...hidden(),cur.s._id||cur.s.n].slice(-50)))}catch(x){}render()}});
window.CXmulai={render,show(){if(location.hash&&location.hash!=='#beranda')location.hash='#beranda';requestAnimationFrame(()=>{render();if(!box.hidden)box.scrollIntoView({block:'nearest'})})}};
render();
/* Tautan "Buat sesi" dari halaman depan dan Panduan membawa jenis seleksinya, dibuka sekali lalu dihapus dari alamat */
{const u=new URL(location.href),k=u.searchParams.get('tpl');
 if(k!=null){history.replaceState(null,'',location.pathname+(window.CXDB&&CXDB.demo?'?'+CXDB.q:'')+location.hash);if(!X.live&&CXTPL.get(k).k===k)X.newSession(k)}}
}
