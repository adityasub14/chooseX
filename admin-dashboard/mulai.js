/* chooseX: panel langkah berikutnya di Beranda
   Memandu satu sesi dari dibuat sampai dibuka untuk dinilai: sesi, kandidat, penilai, aktifkan
   Ruang kerja yang belum punya data hanya menampilkan panel ini, grafik muncul setelah sesi pertama berjalan */
{
const X=window.CX,esc=X.esc,view=document.getElementById('v-beranda'),NS=window.CXDB?CXDB.ns:'choosex-';
const D={
id:{wait:'Menyiapkan ruang kerja',waitP:'Data sedang dimuat dari server',
  h0:'Siapkan sesi penilaian pertamamu',p0:'Ikuti langkah di bawah, tombol biru menunjukkan apa yang perlu dikerjakan sekarang',
  p:n=>n===1?'Tinggal satu langkah lagi sampai penilai bisa mulai':`Tinggal ${n} langkah lagi sampai penilai bisa mulai`,
  done:'Selesai',next:'Sekarang',later:'Buat sesi dulu',hide:'Sembunyikan',list:'Langkah menyiapkan sesi',
  sT:'Buat sesi',sP:'Beri nama kegiatan yang mau dinilai, misalnya lomba, seleksi, atau rekrutmen',sB:'Buat sesi',sE:'Atur kriteria',sD:n=>`${n} kriteria penilaian sudah siap`,
  cT:'Tambah kandidat',cP:'Masukkan orang, tim, atau proyek yang akan dinilai',cB:'Tambah kandidat',cM:'Tambah lagi',cD:n=>`${n} kandidat`,
  iT:'Undang penilai',iP:'Tulis email penilai, lalu kirim undangannya lewat email atau WhatsApp',iB:'Undang penilai',iM:'Undang lagi',iD:(n,j)=>`${n} diundang, ${j} sudah bergabung`,
  aT:'Aktifkan sesi',aP:'Buka sesi supaya penilai bisa mulai memberi nilai',aB:'Aktifkan sesi',aW:'Bisa diaktifkan setelah ada kandidat dan penilai',aD:'Sesi sudah dibuka',
  ok:'Sesi diaktifkan',okP:'Penilai yang sudah bergabung bisa mulai menilai'},
en:{wait:'Preparing your workspace',waitP:'Loading data from the server',
  h0:'Set up your first evaluation session',p0:'Follow the steps below, the blue button shows what to do now',
  p:n=>n===1?'One step left before evaluators can start':`${n} steps left before evaluators can start`,
  done:'Done',next:'Now',later:'Create a session first',hide:'Hide',list:'Session setup steps',
  sT:'Create a session',sP:'Name the activity to be evaluated, such as a competition, selection, or recruitment',sB:'Create session',sE:'Edit criteria',sD:n=>`${n} scoring criteria are ready`,
  cT:'Add candidates',cP:'Enter the people, teams, or projects to be evaluated',cB:'Add candidate',cM:'Add more',cD:n=>`${n} ${n===1?'candidate':'candidates'}`,
  iT:'Invite evaluators',iP:'Enter an evaluator email, then send the invitation by email or WhatsApp',iB:'Invite evaluator',iM:'Invite more',iD:(n,j)=>`${n} invited, ${j} joined`,
  aT:'Activate the session',aP:'Open the session so evaluators can start scoring',aB:'Activate session',aW:'Available once there are candidates and evaluators',aD:'The session is open',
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
  const fresh=X.live&&!all.some(o=>o.ready||o.s.d||o.s.s==='final'||o.s.s==='pause');
  if(cur&&!fresh&&hidden().includes(cur.s._id||cur.s.n))cur=null;
  view.classList.toggle('fresh',fresh);box.hidden=!(fresh||cur);
  if(box.hidden){box.innerHTML='';last='';return}
  let h;
  if(wait)h=`<div class="suh"><div><h1>${t.wait}</h1><p>${t.waitP}</p></div></div>`;
  else{
    const o=cur,st=[
      {k:'new',ok:!!o,T:o?esc(o.s.n):t.sT,P:o?t.sD(X.critOf(o.s).N.length):t.sP,b:o?t.sE:t.sB,a:o?'crit':'new'},
      {k:'cand',ok:!!o&&o.c>0,T:t.cT,P:o&&o.c?t.cD(o.c):t.cP,b:o&&o.c?t.cM:t.cB,a:'cand'},
      {k:'inv',ok:!!o&&o.ev>0,T:t.iT,P:o&&o.ev?t.iD(o.ev,o.join):t.iP,b:o&&o.ev?t.iM:t.iB,a:'inv'},
      {k:'act',ok:!!o&&o.open,T:t.aT,P:o&&o.open?t.aD:o&&o.c&&o.ev?t.aP:t.aW,b:t.aB,a:'act'}];
    const now=st.findIndex(x=>!x.ok),left=st.filter(x=>!x.ok).length,H=fresh?'h1':'h2';
    h=`<div class="suh"><div><${H}>${o?esc(o.s.n):t.h0}</${H}><p>${o?t.p(left):t.p0}</p></div>${fresh?'':`<button type="button" class="mini" data-su="hide">${t.hide}</button>`}</div>
    <ul class="sul" aria-label="${t.list}">${st.map((x,i)=>{const lock=!o&&i>0||x.k==='act'&&!x.ok&&!(o&&o.c&&o.ev),c=x.ok?'ok':i===now?'now':'';
      return `<li class="${c}"${i===now?' aria-current="step"':''}><div class="sut">${x.ok?`<span class="sutag">${t.done}</span>`:i===now?`<span class="sutag on">${t.next}</span>`:''}<b>${i===0&&o?t.sT:x.T}</b><small>${!o&&i>0?t.later:x.P}</small></div>${x.k==='act'&&x.ok?'':`<button type="button" class="btn${i===now?'':' ghost'}" data-su="${x.a}"${lock?' disabled':''}>${x.b}</button>`}</li>`}).join('')}</ul>`;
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
}
