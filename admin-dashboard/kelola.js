/* chooseX: tindakan admin atas sesi, kandidat, penilai, penilaian, dan nilai seri, ditambah panel notifikasi
   Tampilan di berkas ini hanya memanggil ops. Mode live memakai CXlive.ops (server yang memvalidasi dan mencatat audit),
   mode demo memakai DEMO di bawah yang mengubah data contoh di browser */
{
const X=window.CX,esc=X.esc,NS=window.CXDB?CXDB.ns:'choosex-';
const D={
id:{rmB:'Ingatkan',rmA:'Ingatkan semua',ok:'Lanjutkan',why:'Alasan',whyE:'Tulis alasan minimal 5 karakter',load:'Memuat',saved:'Perubahan disimpan',
 edit:'Ubah',editS:'Ubah sesi',dup:'Duplikat',dupT:'Duplikat Sesi',dupP:n=>`${n} peserta, kriteria, dan bobot ikut disalin, nilainya tidak`,dupW:'Peserta yang lanjut',dupA:n=>`Semua, ${n} peserta`,dupO:'Hanya yang teratas',dupN:'Jumlah yang lolos',dupE:n=>`Isi angka 1 sampai ${n}`,dupC:'Kriteria dan bobot ikut disalin, nilainya tidak',dupS:(n,l)=>`${n} peserta lolos: ${l}`,dupM:n=>`${n} peserta belum punya nilai`,dupV:'Sertakan penilai yang sama',dupK:'Sesi diduplikat',dupD:'Statusnya masih draf',del:'Hapus',close:'Tutup sesi',open:'Buka lagi',reopenS:'Buka ulang',
 sT:'Ubah Sesi',rev:'Perubahan nilai setelah dikirim',revO:{until_closed:'Boleh sampai sesi ditutup',admin_approval:'Hanya jika dibuka admin'},quo:'Kuorum penilaian (%)',quoH:'Bagian penilai yang wajib selesai sebelum hasil bisa difinalkan',quoE:'Kuorum harus antara 1 dan 100',save:'Simpan',
 delS:n=>`Hapus sesi ${n}?`,delSP:'Kandidat, kriteria, dan undangan di sesi ini ikut terhapus dan tidak bisa dikembalikan',delSk:'Sesi dihapus',
 closeQ:n=>`Tutup sesi ${n}?`,closeP:'Penilai tidak bisa mengirim atau mengubah nilai lagi',closed:'Sesi ditutup',
 openQ:n=>`Buka lagi sesi ${n}?`,openP:'Penilai bisa mengirim nilai lagi, alasan tercatat di audit',opened:'Sesi dibuka lagi',
 reQ:n=>`Buka ulang hasil ${n}?`,reP:'Status final dicabut dan sesi menjadi Ditutup, alasan tercatat di audit',reK:'Hasil dibuka ulang',
 cT:'Ubah Kandidat',name:'Nama',desc:'Deskripsi',nameE:'Nama minimal 2 karakter',
 delC:n=>`Hapus ${n}?`,delCP:'Semua penilaian untuk kandidat ini ikut terhapus dan tidak bisa dikembalikan',delCk:'Kandidat dihapus',
 evT:'Penilaian per penilai',evN:'Belum ada penilai di sesi ini',
 st:{submitted:'Terkirim',locked:'Terkunci',draft:'Draf',excluded:'Dikecualikan',none:'Belum mulai',conf:'Konflik',hi:'Tertinggi, dibuang',lo:'Terendah, dibuang'},
 reE:'Buka ulang',exE:'Kecualikan',inE:'Pulihkan',
 reEQ:n=>`Buka ulang penilaian ${n}?`,reEP:'Penilaian kembali menjadi draf dan bisa diubah penilai',reEC:'Penilaian kembali menjadi draf, buka lagi sesinya supaya penilai bisa mengubahnya',reEk:'Penilaian dibuka ulang',
 exEQ:n=>`Kecualikan penilaian ${n}?`,exEP:'Nilainya tidak dihitung, riwayatnya tetap tersimpan',exEk:'Penilaian dikecualikan',inEk:'Penilaian dihitung lagi',
 tasks:'Atur tugas',tT:n=>`Tugas ${n}`,tO:{on:'Menilai',off:'Tidak ditugaskan',conflict:'Konflik kepentingan'},tL:'Sudah ada penilaian',tN:'Belum ada kandidat di sesi ini',tK:'Tugas disimpan',
 kick:'Keluarkan',kickQ:(n,s)=>`Keluarkan ${n} dari ${s}?`,kickP:'Penilai tidak bisa lagi membuka sesi ini',kickE:'Penilai ini sudah pernah menilai, jadi kecualikan penilaiannya dari rincian kandidat',kickK:'Penilai dikeluarkan',
 canc:'Batalkan',cancQ:n=>`Batalkan undangan ${n}?`,cancP:'Tautan undangan langsung tidak berlaku',cancK:'Undangan dibatalkan',
 staffQ:(n,s)=>`Cabut akses ${n} ke ${s}?`,staffP:'Hasil sesi ini tidak bisa dibuka lagi olehnya',staffK:'Akses dicabut',
 note:'Catatan',sch:'Jadwalkan',schE:'Ubah jadwal',schT:'Jadwalkan Sesi',schL:'Dibuka otomatis pada',schP:'Kosongkan untuk membatalkan jadwalnya',schF:'Pilih waktu yang belum lewat',schN:'Isi waktunya dulu',schK:'Sesi dijadwalkan',schC:'Jadwal dibatalkan',
 arc:'Arsipkan',arcQ:n=>`Arsipkan sesi ${n}?`,arcP:'Sesi hilang dari semua daftar, hasilnya tetap tersimpan dan bisa dikembalikan',arcK:'Sesi diarsipkan',arcB:'Sesi dikembalikan',
 admQ:n=>`Keluarkan ${n} dari admin?`,admP:'Ia langsung kehilangan akses ke seluruh ruang kerja ini',admK:'Admin dikeluarkan',lvQ:'Keluar dari ruang kerja ini?',lvP:'Kamu tidak bisa membukanya lagi sampai diundang ulang',lv:'Keluar',lvK:'Kamu sudah keluar',
 tie:'Posisi teratas masih seri',tieB:'Tentukan urutan',tieT:'Tentukan Urutan Nilai Seri',tieP:'Sesi akan ditutup dan tidak menerima nilai lagi',tieS:s=>`Skor sama ${s}`,up:'Naikkan',dn:'Turunkan',tieK:'Urutan disimpan',tieN:'Pakai aturan kriteria berbobot tertinggi di Pengaturan untuk memisahkannya',
 nT:'Notifikasi',nC:n=>`${n} perlu dicek`,nCs:n=>`${n} notif`,nNo:'Tidak ada yang perlu ditindaklanjuti',nNew:'Terbaru',nAll:'Buka audit',
 nLate:'Tenggat sudah lewat',nDue:n=>n===0?'Tenggat hari ini':n===1?'Tenggat besok':`Tenggat ${n} hari lagi`,nProg:(a,b)=>`${a} dari ${b} penilaian masuk`,nRdy:'Siap difinalkan',nPend:n=>`${n} undangan belum diterima`,mis:'Belum selesai',misJ:'belum bergabung',misE:'undangan kedaluwarsa',misN:(a,b)=>`${a} dari ${b}`,ord:'Urutan tampil',ordT:'Urutan Tampil',ordK:'Urutan tampil disimpan',hsl:'Lihat hasil',rep:'Buat laporan',nTie:'Nilai teratas seri, perlu keputusan',nNoC:'Sesi aktif belum punya kandidat',nNoE:'Sesi aktif belum punya penilai',nExp:'Undangan kedaluwarsa',nA:n=>`Notifikasi, ${n} perlu ditindaklanjuti`},
en:{rmB:'Remind',rmA:'Remind everyone',ok:'Continue',why:'Reason',whyE:'Write a reason of at least 5 characters',load:'Loading',saved:'Changes saved',
 edit:'Edit',editS:'Edit session',dup:'Duplicate',dupT:'Duplicate Session',dupP:n=>`${n} ${n===1?'participant':'participants'}, criteria, and weights are copied, scores are not`,dupW:'Who moves on',dupA:n=>`Everyone, ${n} ${n===1?'participant':'participants'}`,dupO:'Only the top ranked',dupN:'Number to advance',dupE:n=>`Enter a number from 1 to ${n}`,dupC:'Criteria and weights are copied, scores are not',dupS:(n,l)=>`${n} ${n===1?'participant advances':'participants advance'}: ${l}`,dupM:n=>`${n} without a score yet`,dupV:'Include the same evaluators',dupK:'Session duplicated',dupD:'It is still a draft',del:'Delete',close:'Close session',open:'Open again',reopenS:'Reopen',
 sT:'Edit Session',rev:'Score changes after submission',revO:{until_closed:'Allowed until the session closes',admin_approval:'Only when an admin reopens'},quo:'Evaluation quorum (%)',quoH:'Share of evaluators who must finish before results can be finalized',quoE:'Quorum must be between 1 and 100',save:'Save',
 delS:n=>`Delete the session ${n}?`,delSP:'Its candidates, criteria, and invitations are deleted too and cannot be restored',delSk:'Session deleted',
 closeQ:n=>`Close the session ${n}?`,closeP:'Evaluators can no longer submit or change scores',closed:'Session closed',
 openQ:n=>`Open ${n} again?`,openP:'Evaluators can submit scores again, the reason is recorded in the audit log',opened:'Session open again',
 reQ:n=>`Reopen the results of ${n}?`,reP:'The final status is removed and the session becomes Closed, the reason is recorded in the audit log',reK:'Results reopened',
 cT:'Edit Candidate',name:'Name',desc:'Description',nameE:'Name must be at least 2 characters',
 delC:n=>`Delete ${n}?`,delCP:'Every evaluation of this candidate is deleted too and cannot be restored',delCk:'Candidate deleted',
 evT:'Evaluations by evaluator',evN:'This session has no evaluators yet',
 st:{submitted:'Submitted',locked:'Locked',draft:'Draft',excluded:'Excluded',none:'Not started',conf:'Conflict',hi:'Highest, dropped',lo:'Lowest, dropped'},
 reE:'Reopen',exE:'Exclude',inE:'Restore',
 reEQ:n=>`Reopen the evaluation by ${n}?`,reEP:'It becomes a draft that the evaluator can change',reEC:'It becomes a draft, open the session again so the evaluator can change it',reEk:'Evaluation reopened',
 exEQ:n=>`Exclude the evaluation by ${n}?`,exEP:'Its scores are not counted, the history is kept',exEk:'Evaluation excluded',inEk:'Evaluation counted again',
 tasks:'Assign tasks',tT:n=>`Tasks for ${n}`,tO:{on:'Evaluates',off:'Not assigned',conflict:'Conflict of interest'},tL:'Already has an evaluation',tN:'This session has no candidates yet',tK:'Tasks saved',
 kick:'Remove',kickQ:(n,s)=>`Remove ${n} from ${s}?`,kickP:'The evaluator can no longer open this session',kickE:'This evaluator has already scored, exclude the evaluations from the candidate details instead',kickK:'Evaluator removed',
 canc:'Cancel',cancQ:n=>`Cancel the invitation for ${n}?`,cancP:'The invitation link stops working right away',cancK:'Invitation cancelled',
 staffQ:(n,s)=>`Revoke access to ${s} for ${n}?`,staffP:'They can no longer open the results of this session',staffK:'Access revoked',
 note:'Note',sch:'Schedule',schE:'Change schedule',schT:'Schedule Session',schL:'Opens automatically at',schP:'Leave empty to cancel the schedule',schF:'Pick a time that has not passed',schN:'Pick the time first',schK:'Session scheduled',schC:'Schedule cancelled',
 arc:'Archive',arcQ:n=>`Archive the session ${n}?`,arcP:'It leaves every list, its results are kept and can be restored',arcK:'Session archived',arcB:'Session restored',
 admQ:n=>`Remove ${n} as admin?`,admP:'They lose access to this whole workspace right away',admK:'Admin removed',lvQ:'Leave this workspace?',lvP:'You cannot open it again until you are invited',lv:'Leave',lvK:'You left the workspace',
 tie:'The top position is still tied',tieB:'Decide the order',tieT:'Decide the Order of Tied Scores',tieP:'The session will close and stop accepting scores',tieS:s=>`Same score ${s}`,up:'Move up',dn:'Move down',tieK:'Order saved',tieN:'Use the highest-weight criterion rule in Settings to separate them',
 nT:'Notifications',nC:n=>`${n} to check`,nCs:n=>`${n} notif`,nNo:'Nothing needs your attention',nNew:'Latest',nAll:'Open audit',
 nLate:'The deadline has passed',nDue:n=>n===0?'Due today':n===1?'Due tomorrow':`Due in ${n} days`,nProg:(a,b)=>`${a} of ${b} evaluations received`,nRdy:'Ready to finalize',nPend:n=>`${n} ${n===1?'invitation':'invitations'} not accepted yet`,mis:'Not finished',misJ:'not joined yet',misE:'invitation expired',misN:(a,b)=>`${a} of ${b}`,ord:'Running order',ordT:'Running Order',ordK:'Running order saved',hsl:'View results',rep:'Create report',nTie:'Top score tied, needs a decision',nNoC:'Active session has no candidates',nNoE:'Active session has no evaluators',nExp:'Invitation expired',nA:n=>`Notifications, ${n} need attention`}};
const t=k=>D[X.lang==='en'?'en':'id'][k];
const both=f=>({id:f(D.id,'id'),en:f(D.en,'en')});

/* ---------- Mode demo ---------- */
const nameOf=m=>(X.evs.find(e=>e.e===m)||{n:m}).n;
const when=(at,l)=>new Date(at).toLocaleString(l==='en'?'en-GB':'id-ID',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}).replace(/\./g,':');
const gone=x=>{const i=X.sesi.indexOf(x);X.sesi.splice(i,1);
  for(let k=X.cands.length-1;k>=0;k--)if(X.cands[k].s===x.n)X.cands.splice(k,1);
  [...X.evs,...X.staff].forEach(e=>{e.ss=e.ss.filter(s=>s!==i).map(s=>s>i?s-1:s)});
  for(const l of [X.evs,X.staff])for(let k=l.length-1;k>=0;k--)if(!l[k].ss.length)l.splice(k,1);};
const DEMO={
 can:()=>true,
 async session(x,f){const old=x.n;x.k=f.k;x.due=f.due;x.j=f.j;x.rev=f.rev;x.quo=f.quo;if(!!x.drop!==f.drop){x.drop=f.drop;x.ties=[]}
  if(f.n!==old){CXpages.renameMeta(old,f.n);x.n=f.n;X.cands.forEach(c=>{if(c.s===old)c.s=f.n});X.acts.forEach(a=>{if(a[3]===old)a[3]=f.n})}
  X.log('session',f.n,{id:'mengubah detail sesi',en:'edited the session details'})},
 async status(x,to,why){const from=x.s;x.s=to;X.log(from==='final'?'final':'session',x.n,{id:from==='final'?'membuka ulang hasil sesi':'mengubah status sesi',en:from==='final'?'reopened the session results':'changed the session status'},
   why?{id:'Alasan: '+why,en:'Reason: '+why}:{id:`${X.T.id[from]} \u2192 ${X.T.id[to]}`,en:`${X.T.en[from]} \u2192 ${X.T.en[to]}`})},
 async schedule(x,at){x.at=at||'';X.log('session',x.n,at?{id:'menjadwalkan sesi',en:'scheduled the session'}:{id:'membatalkan jadwal sesi',en:'cancelled the session schedule'},at?{id:when(at,'id'),en:when(at,'en')}:undefined)},
 /* Sesi, kandidat, dan daftar penilainya disimpan utuh supaya bisa dikembalikan persis seperti semula */
 async archive(x){const i=X.sesi.indexOf(x),who=l=>l.filter(e=>e.ss.includes(i)).map(({n,e,st,role})=>({n,e,st,role}));
  X.arsip.unshift({id:'a'+Date.now(),n:x.n,k:x.k,at:Date.now(),x:X.packS(x),c:X.cands.filter(c=>c.s===x.n).map(X.packC),ev:who(X.evs),sf:who(X.staff)});gone(x);X.log('session',x.n,{id:'mengarsipkan sesi',en:'archived the session'})},
 async restoreS(a){if(X.sesi.some(s=>s.n.toLowerCase()===a.n.toLowerCase()))throw new Error(X.L('eDup'));
  X.arsip.splice(X.arsip.indexOf(a),1);const j=X.sesi.push(X.unS(a.x))-1;X.cands.push(...a.c.map(X.mkC));
  a.ev.forEach(p=>{const e=X.evs.find(o=>o.e===p.e);e?e.ss.push(j):X.evs.push(X.mkE({n:p.n,e:p.e,st:p.st,ss:[j]}))});
  a.sf.forEach(p=>{const e=X.staff.find(o=>o.e===p.e&&o.role===p.role);e?e.ss.push(j):X.staff.push({...p,ss:[j]})});
  X.log('session',a.n,{id:'mengembalikan sesi dari arsip',en:'restored the session from the archive'})},
 async delAdmin(p){X.admins.splice(X.admins.indexOf(p),1);X.log('perm','',{id:'mengeluarkan '+p.n,en:'removed '+p.n},{id:'Admin',en:'Admin'})},
 async missing(x){const i=X.sesi.indexOf(x),cs=X.cands.filter(c=>c.s===x.n);
  return X.evs.filter(e=>e.ss.includes(i)).map(e=>{const l=cs.filter(c=>!X.offOf(c,e.e)&&(X.evOf(c,e.e)||{}).st!=='excluded');return{n:e.n,e:e.e,st:e.st,d:l.filter(c=>(X.evOf(c,e.e)||{}).st==='submitted').length,t:l.length}})},
 async order(x,l){const at=X.cands.map((c,i)=>c.s===x.n?i:-1).filter(i=>i>=0);at.forEach((p,k)=>{X.cands[p]=l[k]});X.log('session',x.n,{id:'mengubah urutan tampil',en:'changed the running order'})},
 async delSession(x){gone(x);X.log('session',x.n,{id:'menghapus sesi',en:'deleted the session'})},
 async cand(c,f){c.n=f.n;c.t=f.t;c.desc=f.desc;X.log('session',c.s,{id:'mengubah kandidat '+f.n,en:'edited candidate '+f.n})},
 async delCand(c){X.cands.splice(X.cands.indexOf(c),1);X.log('session',c.s,{id:'menghapus kandidat '+c.n,en:'deleted candidate '+c.n})},
 async detail(c){const i=X.sesi.findIndex(s=>s.n===c.s),fin=X.sesi[i]&&X.sesi[i].s==='final',W0=X.critOf(X.sesi[i]).W,raw=v=>v.v.reduce((a,n,k)=>a+n*W0[k],0),ok=X.okEv(c),use=X.cntEv(c),out=ok.filter(v=>!use.includes(v)).sort((a,b)=>raw(a)-raw(b));
  return X.evs.filter(e=>e.ss.includes(i)&&X.offOf(c,e.e)!=='off').map(e=>{const v=X.evOf(c,e.e),cf=X.offOf(c,e.e)==='conflict';
   return{id:e.e,n:e.n,st:cf?'conf':!v?'none':fin&&v.st==='submitted'?'locked':v.st,v:v&&v.st!=='draft'?v.v:null,sc:v&&v.st!=='draft'?Math.round(v.v.reduce((a,n,k)=>a+n*X.critOf(X.sesi[i]).W[k],0))/100:null,why:v&&v.why||'',note:v&&v.st!=='draft'&&v.note||'',cut:!v||!out.includes(v)?'':out[0]===v?'lo':'hi'}})},
 async reopen(c,r,why){const v=X.evOf(c,r.id);v.st='draft';X.log('final',c.s,{id:`membuka ulang penilaian ${c.n} oleh ${r.n}`,en:`reopened the evaluation of ${c.n} by ${r.n}`},{id:'Alasan: '+why,en:'Reason: '+why})},
 async exclude(c,r,why){const v=X.evOf(c,r.id);v.st='excluded';v.why=why;X.log('final',c.s,{id:`mengecualikan penilaian ${c.n} oleh ${r.n}`,en:`excluded the evaluation of ${c.n} by ${r.n}`},{id:'Alasan: '+why,en:'Reason: '+why})},
 async restore(c,r){const v=X.evOf(c,r.id);v.st='submitted';v.why='';X.log('final',c.s,{id:`memulihkan penilaian ${c.n} oleh ${r.n}`,en:`restored the evaluation of ${c.n} by ${r.n}`})},
 async tasks(e,i){return X.cands.filter(c=>c.s===X.sesi[i].n).map(c=>({c,st:X.offOf(c,e.e)||'on',has:!!X.evOf(c,e.e)}))},
 async setTasks(e,i,l){l.forEach(({c,to})=>{if(to==='on')delete c.off[e.e];else c.off[e.e]=to});X.log('perm',X.sesi[i].n,{id:'mengubah tugas '+e.n,en:'changed the tasks of '+e.n},
   {id:l.map(o=>`${o.c.n}: ${D.id.tO[o.to]}`).join(', '),en:l.map(o=>`${o.c.n}: ${D.en.tO[o.to]}`).join(', ')})},
 async kick(e,i){if(X.cands.some(c=>c.s===X.sesi[i].n&&X.evOf(c,e.e)))throw new Error('HAS_EVAL');drop(X.evs,e,i);CXpages.saveEV();X.log('perm',X.sesi[i].n,{id:'mengeluarkan '+e.n,en:'removed '+e.n})},
 async revoke(p,i){drop(X.evs.includes(p)?X.evs:X.staff,p,i);CXpages.saveEV();X.log('perm',X.sesi[i].n,{id:'membatalkan undangan '+p.n,en:'cancelled the invitation for '+p.n})},
 async unstaff(p,i){drop(X.staff,p,i);X.log('perm',X.sesi[i].n,{id:'mencabut akses '+p.n,en:'revoked access for '+p.n})},
 async tie(x,gs,why){x.ties=gs.map(g=>({pos:g.pos,ids:g.l.map(o=>o.c.id),w:g.w}));if(x.s!=='closed')x.s='closed';X.log('final',x.n,{id:'menentukan urutan nilai seri',en:'decided the order of tied scores'},{id:'Alasan: '+why,en:'Reason: '+why})}
};
const drop=(l,p,i)=>{p.ss=p.ss.filter(s=>s!==i);if(!p.ss.length)l.splice(l.indexOf(p),1)};
if(!X.live&&X.demoStaff)X.staff.push({n:'Sari Handayani',e:'sarih@contoh.id',role:'viewer',ss:[0,4],st:'acc'},{n:'Layar Aula Utama',e:'aula@contoh.id',role:'presenter',ss:[0,1],st:'acc'},{n:'Doni Kurniawan',e:'donik@contoh.id',role:'viewer',ss:[4],st:'sent'});
if(!X.live&&X.demoAdm)X.admins.push({n:'Nara Putri',e:'nara@contoh.id',role:'owner',st:'acc',me:1},...(X.duta?[]:[{n:'Rizky Maulana',e:'rizkym@contoh.id',role:'admin',st:'acc'}]));
const ops=()=>X.live?window.CXlive?CXlive.ops:{can:()=>false}:DEMO;
const errT=e=>e&&e.message==='HAS_EVAL'?t('kickE'):X.live?CXlive.msg(e):String(e&&e.message||e);
const fresh=()=>{if(!X.live){X.redraw();window.CXpages.render()}};

/* ---------- Dialog ---------- */
const mkDlg=(cls,id)=>{const d=document.createElement('dialog');d.className=cls;d.setAttribute('aria-labelledby',id);document.body.appendChild(d);return d};
const dq=mkDlg('ask','askT'),df=mkDlg('kel','kelT'),dn=mkDlg('ntf','ntfT');
const xb=`<button type="button" class="xbtn" data-x aria-label="">×</button>`;
const top=(id,h)=>`<div class="mh"><h3 id="${id}">${esc(h)}</h3>${xb.replace('""',`"${X.L('close')}"`)}</div>`;

/* Tanya sebelum bertindak. run dijalankan selagi dialog terbuka, jadi penolakan server tampil di tempat yang sama */
function ask({q,p,b,reason,danger,done,run}){
 dq.innerHTML=`<form novalidate>${top('askT',q)}<div class="mb"><p class="askp">${esc(p)}</p>${reason?`<label><span>${t('why')}</span><textarea rows="2" maxlength="300"></textarea></label>`:''}<p class="err" role="alert"></p></div>
  <div class="mf"><button class="btn${danger?' danger':''}">${esc(b||t('ok'))}</button></div></form>`;
 const f=dq.querySelector('form'),er=dq.querySelector('.err'),ta=dq.querySelector('textarea'),sb=f.querySelector('.mf .btn');
 dq.querySelector('[data-x]').onclick=()=>dq.close();
 if(ta)ta.oninput=()=>{er.textContent=''};
 f.onsubmit=async e=>{e.preventDefault();const w=ta?ta.value.trim():'';if(ta&&w.length<5){er.textContent=t('whyE');ta.focus();return}
  sb.disabled=true;try{await run(w);dq.close();fresh();X.toast({type:'success',title:done})}catch(x){er.textContent=errT(x)}finally{sb.disabled=false}};
 dq.open||dq.showModal();(ta||sb).focus()}

/* Formulir umum: get membaca isian dan mengembalikan teks galat, run menyimpan */
function form(o){const{h,body,b,run,init,wide}=o;
 df.className='kel'+(wide?' wide':'');
 df.innerHTML=`<form novalidate>${top('kelT',h)}<div class="mb">${body}<p class="err" role="alert"></p></div><div class="mf"><button class="btn">${esc(b||t('save'))}</button></div></form>`;
 const f=df.querySelector('form'),er=df.querySelector('.err'),sb=f.querySelector('.mf .btn');
 df.querySelector('[data-x]').onclick=()=>df.close();f.oninput=()=>{er.textContent=''};
 f.onsubmit=async e=>{e.preventDefault();sb.disabled=true;try{const m=await run(f);if(m){er.textContent=m;return}df.close();fresh();X.toast({type:'success',title:o.done||t('saved')})}catch(x){er.textContent=errT(x)}finally{sb.disabled=false}};
 init&&init(f);df.open||df.showModal()}
const opt=(l,v)=>l.map(([k,n])=>`<option value="${esc(k)}"${k===v?' selected':''}>${esc(n)}</option>`).join('');

/* ---------- Sesi ---------- */
const TI=['Evaluator','Asesor','Panelis','Rater','Reviewer','Juri'];
function editSession(i){
 const x=X.sesi[i],own=x.j&&!TI.includes(x.j)&&!CXpages.titleKey(x.j),jv=own?'custom':CXpages.titleKey(x.j)||x.j||'Evaluator';
 form({h:t('sT'),body:`<label><span>${X.L('fName')}</span><input name="n" maxlength="80" autocomplete="off" value="${esc(x.n)}"></label>
  <div class="row2"><label><span>${X.L('fCat')}</span><select name="k">${opt(X.CATS.map(k=>[k,X.L('c_'+k)]),x.k)}</select></label><label><span>${X.L('thDue')}</span><input name="due" type="date" value="${esc(x.due||'')}"></label></div>
  <label><span>${X.L('fTitle')}</span><select name="j">${opt([...TI.map(k=>[k,CXpages.titleLbl(k)]),['custom',X.L('custom')]],jv)}</select></label>
  <label data-cu${own?'':' hidden'}><span>${X.L('fCustom')}</span><input name="jc" maxlength="30" value="${own?esc(x.j):''}"></label>
  <label><span>${t('rev')}</span><select name="rev">${opt(Object.entries(t('revO')),x.rev==='until_closed'||!x.rev?'until_closed':'admin_approval')}</select></label>
  <label><span>${t('quo')}</span><input name="quo" type="number" min="1" max="100" inputmode="numeric" value="${x.quo||100}"><small class="hint">${t('quoH')}</small></label>
  <label class="dupv"><input type="checkbox" name="drop"${x.drop?' checked':''}><span>${X.L('fDrop')}<small>${X.L('fDropH')}</small></span></label>`,
  init:f=>{f.j.onchange=()=>{f.querySelector('[data-cu]').hidden=f.j.value!=='custom'};f.n.focus()},
  run:async f=>{const n=f.n.value.trim(),q=+f.quo.value,j=f.j.value==='custom'?f.jc.value.trim():f.j.value;
   if(n.length<3)return X.L('e1');if(X.sesi.some(s=>s!==x&&s.n.toLowerCase()===n.toLowerCase()))return X.L('eDup');
   if(j.length<2)return X.L('e3');if(!(q>=1&&q<=100)||q%1)return t('quoE');
   await ops().session(x,{n,k:f.k.value,due:f.due.value,j,rev:f.rev.value,quo:q,drop:f.drop.checked})}})}
/* Sesi berikutnya dalam acara yang sama: peserta, kriteria, dan bobot disalin tanpa nilai. Di mode live penilai tetap diundang lewat server */
function dupSession(i){
 const x=X.sesi[i],K=X.critOf(x),cs=X.cands.filter(c=>c.s===x.n),rk=CXpages.rank(x.n);
 /* Peserta dengan peringkat sama di batas lolos ikut semua, jadi tidak ada yang gugur karena urutan daftar */
 const top=n=>rk.filter(r=>r.r<=rk[Math.min(n,rk.length)-1].r||r.w===rk[Math.min(n,rk.length)-1].w&&r.shared).map(r=>r.c);
 const half=Math.max(1,Math.ceil(rk.length/2));
 form({h:t('dupT'),b:t('dup'),done:t('dupK'),body:`<label><span>${X.L('fName')}</span><input name="n" maxlength="80" autocomplete="off"></label>${rk.length>1?`<div class="row2"><label><span>${t('dupW')}</span><select name="w"><option value="all">${t('dupA')(cs.length)}</option><option value="top">${t('dupO')}</option></select></label><label data-tn hidden><span>${t('dupN')}</span><input name="tn" type="number" min="1" max="${rk.length}" inputmode="numeric" value="${half}"></label></div><p class="askp" data-tl aria-live="polite">${t('dupC')}</p>`:`<p class="askp">${t('dupP')(cs.length)}</p>`}${X.live||!x.ev?'':`<label class="dupv"><input type="checkbox" name="v" checked><span>${t('dupV')}</span></label>`}`,
  init:f=>{f.n.focus();if(!f.w)return;const dr=()=>{const on=f.w.value==='top',n=+f.tn.value,ok=n>=1&&n<=rk.length&&n%1===0,l=on&&ok?top(n):[],no=cs.length-rk.length;f.querySelector('[data-tn]').hidden=!on;
    f.querySelector('[data-tl]').textContent=!on?t('dupC'):ok?t('dupS')(l.length,l.map(c=>c.n).join(', '))+(no?', '+t('dupM')(no):''):t('dupE')(rk.length)};f.w.onchange=dr;f.tn.addEventListener('input',dr)},
  run:async f=>{const n=f.n.value.trim();if(n.length<3)return X.L('e1');if(X.sesi.some(s=>s.n.toLowerCase()===n.toLowerCase()))return X.L('eDup');
   const tn=f.w&&f.w.value==='top'?+f.tn.value:0;if(f.w&&f.w.value==='top'&&!(tn>=1&&tn<=rk.length&&tn%1===0))return t('dupE')(rk.length);
   const go=tn?cs.filter(c=>top(tn).includes(c)):cs;
   const o={n,k:x.k,s:'draft',due:'',t0:tn?go.length:x.t0||cs.length||1,j:x.j,drop:!!x.drop};
   if(X.live)o._tpl=K.N.map((m,k)=>({name:m,weight:K.W[k]}));else o._crit=X.mkCrit([...K.nm.id],[...K.nm.en],[...K.W]);
   X.sesi.push(X.mkS(o));if(f.v&&f.v.checked){const j=X.sesi.length-1;X.evs.forEach(e=>e.ss.includes(i)&&e.ss.push(j))}
   X.log('session',n,{id:'menduplikat sesi '+x.n,en:'duplicated the session '+x.n});
   if(go.length)X.addCands(go.map(c=>({n:c.n,t:c.t,desc:c.desc||'',s:n,...(X.live?{}:{img:c.img})})));else X.redraw()}})}
/* Jadwal buka: di mode live server yang membukanya, jadi dasbor boleh ditutup */
const pad=n=>String(n).padStart(2,'0'),inp=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
function schedule(i){
 const x=X.sesi[i],o={h:t('schT'),done:t('schK'),body:`<p class="askp">${esc(x.n)}</p><label><span>${t('schL')}</span><input name="at" type="datetime-local" min="${inp(new Date())}" value="${x.at?inp(new Date(x.at)):''}">${x.at?`<small class="hint">${t('schP')}</small>`:''}</label>`,
  init:f=>f.at.focus(),run:async f=>{const v=f.at.value,d=v?new Date(v):null;if(!d&&!x.at)return t('schN');if(d&&!(d>new Date()))return t('schF');
   o.done=t(d?'schK':'schC');await ops().schedule(x,d?d.toISOString():null)}};
 form(o)}
const restoreS=a=>ops().restoreS(a).then(()=>{fresh();X.toast({type:'success',title:t('arcB'),desc:a.n})},e=>X.toast({type:'error',title:errT(e),desc:a.n}));
const delAdmin=p=>p.st==='acc'?ask({q:p.me?t('lvQ'):t('admQ')(p.n),p:t(p.me?'lvP':'admP'),b:t(p.me?'lv':'kick'),danger:1,done:t(p.me?'lvK':'admK'),run:()=>ops().delAdmin(p)}):ask({q:t('cancQ')(p.n),p:t('cancP'),b:t('canc'),danger:1,done:t('cancK'),run:()=>ops().delAdmin(p)});
const closeS=()=>document.getElementById('dlgS').close();
function status(i,to){
 const x=X.sesi[i],go=(q,p,b,done,reason)=>ask({q,p,b,done,reason,run:async w=>{await ops().status(x,to,w||null);closeS()}});
 if(to==='closed'&&x.s==='final')go(t('reQ')(x.n),t('reP'),t('reopenS'),t('reK'),true);
 else if(to==='closed')go(t('closeQ')(x.n),t('closeP'),t('close'),t('closed'));
 else if(x.s==='closed')go(t('openQ')(x.n),t('openP'),t('open'),t('opened'),true)}
const hasSub=x=>X.cands.some(c=>c.s===x.n&&(c.a>0||c.x>0||(c.evals||[]).some(v=>v.st!=='draft')));
/* Semua kandidat sudah memenuhi kuorum. Rumusnya sama dengan cx_recompute di server */
const ready=x=>{if(X.live)return !!x._ready||x.t>0&&x.d>=x.t&&x.nc>0;const l=X.cands.filter(c=>c.s===x.n),q=x.quo||100;return l.length>0&&l.every(c=>c.tot>0&&c.a*100>=Math.ceil(c.tot*q))};
const groups=x=>{const g=[];CXpages.rank(x.n).filter(r=>r.shared).forEach(r=>{const o=g.find(k=>k.pos===r.r);o?o.l.push(r):g.push({pos:r.r,w:r.w,l:[r]})});return g};
const topTie=x=>x.s!=='final'&&groups(x).find(g=>g.pos===1)||null;
function acts(i,tie){
 const x=X.sesi[i],box=document.getElementById('sAct'),tb=document.getElementById('sTie'),can=ops().can,B=(k,l,c='ghost')=>`<button type="button" class="btn ${c}" data-k="${k}">${l}</button>`;
 const nc=x.nc,l=x.s==='final'?[B('hsl',t('hsl'),''),B('rep',t('rep')),can('v3')?B('arc',t('arc')):'',B('dup',t('dup')),B('re',t('reopenS'))]:[!hasSub(x)&&can('v2')?B('del',t('del'),'ghost dng'):'',x.s==='on'||x.s==='pause'?B('close',t('close')):x.s==='closed'?B('open',t('open')):'',x.s==='draft'&&can('v3')?B('sch',t(x.at?'schE':'sch')):'',nc>1?B('ord',t('ord')):'',B('dup',t('dup')),B('edit',t('editS'))];
 missing(x);
 box.hidden=false;box.innerHTML=l.join('');
 const st=tie&&ready(x);tb.hidden=!st;tb.innerHTML=st?`<p class="warn">${t('tie')}${can('v2')?'':`, ${t('tieN').toLowerCase()}`}</p>${can('v2')?`<button type="button" class="btn" data-k="tie">${t('tieB')}</button>`:''}`:'';
 const run=e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k,j=X.sesi.findIndex(s=>s===x||x._id&&s._id===x._id);
  if(k==='dup'){closeS();dupSession(j)}
  else if(k==='edit'){closeS();editSession(j)}
  else if(k==='ord'){closeS();orderDlg(j)}
  else if(k==='hsl'){closeS();CXpages.result(j)}
  else if(k==='rep'){closeS();CXpages.report(j)}
  else if(k==='sch'){closeS();schedule(j)}
  else if(k==='arc')ask({q:t('arcQ')(x.n),p:t('arcP'),b:t('arc'),done:t('arcK'),run:async()=>{await ops().archive(X.sesi[j]);closeS()}});
  else if(k==='close')status(j,'closed');else if(k==='open')status(j,'on');else if(k==='re')status(j,'closed');
  else if(k==='tie'){closeS();tieDlg(j)}
  else if(k==='del')ask({q:t('delS')(x.n),p:t('delSP'),b:t('del'),danger:1,done:t('delSk'),run:async()=>{await ops().delSession(X.sesi[j]);closeS()}})};
 box.onclick=run;tb.onclick=run}

/* Siapa yang masih ditunggu. Diambil saat dialog dibuka, dan dilewati bila dialog sudah pindah ke sesi lain */
let misNo=0;
async function missing(x){
 const box=document.getElementById('sMiss'),no=++misNo;box.hidden=true;box.innerHTML='';if(x.s==='final'||x.s==='draft'||!x.nc)return;
 let l;try{l=(await ops().missing(x)).filter(p=>p.st!=='acc'||p.d<p.t)}catch(e){return}
 if(no!==misNo||!l.length)return;
 const go=x.s==='on'?l.filter(p=>p.st==='acc'):[];
 box.innerHTML=`<div class="mish"><h4>${t('mis')}</h4>${go.length>1?`<button type="button" class="mini" data-ra>${t('rmA')}</button>`:''}</div><ul>${l.map((p,i)=>`<li><b>${esc(p.n)}</b><span>${p.st==='sent'?t('misJ'):p.st==='exp'?t('misE'):t('misN')(p.d,p.t)}</span>${x.s==='on'||p.st!=='acc'?`<button type="button" class="mini" data-rm="${i}" aria-label="${t('rmB')} ${esc(p.n)}">${t('rmB')}</button>`:''}</li>`).join('')}</ul>`;box.hidden=false;
 /* Yang belum bergabung butuh tautan undangan baru, yang sudah bergabung cukup pesan pengingat */
 box.onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=l[+b.dataset.rm];closeS();'ra'in b.dataset?CXpages.remind(x,go):p.st==='acc'?CXpages.remind(x,[p]):CXpages.resend(p.e)}}
/* Urutan peserta maju, dipakai mode Panggung dan aplikasi penilai */
function orderDlg(i){
 const x=X.sesi[i],l=X.cands.filter(c=>c.s===x.n);
 const row=(c,k)=>`<li><span class="rk">${k+1}</span>${X.ppHTML(c,0)}<b>${esc(c.n)}</b><button type="button" class="mini" data-i="${k}" data-d="-1" aria-label="${t('up')} ${esc(c.n)}"${k?'':' disabled'}>▲</button><button type="button" class="mini" data-i="${k}" data-d="1" aria-label="${t('dn')} ${esc(c.n)}"${k<l.length-1?'':' disabled'}>▼</button></li>`;
 form({h:t('ordT'),b:t('save'),done:t('ordK'),body:`<p class="askp">${esc(x.n)}</p><div class="tg" id="ords"></div>`,
  init:f=>{const b=f.querySelector('#ords'),dr=()=>{b.innerHTML=`<ol>${l.map(row).join('')}</ol>`};dr();
   b.onclick=e=>{const k=e.target.closest('[data-i]');if(!k)return;const a=+k.dataset.i,z=a+ +k.dataset.d;[l[a],l[z]]=[l[z],l[a]];dr();
    const n=b.querySelector(`[data-i="${z}"][data-d="${k.dataset.d}"]`);(n&&!n.disabled?n:b.querySelector(`[data-i="${z}"]:not(:disabled)`)).focus()}},
  run:()=>ops().order(x,l)})}

/* ---------- Nilai seri ---------- */
function tieDlg(i){
 const x=X.sesi[i],gs=groups(x);if(!gs.length)return;
 const row=(g,gi)=>`<section class="tg"><h4>${t('tieS')(X.fN(g.w))}</h4><ol>${g.l.map((r,k)=>`<li><span class="rk">${g.pos+k}</span>${X.ppHTML(r.c,0)}<b>${esc(r.c.n)}</b><button type="button" class="mini" data-g="${gi}" data-i="${k}" data-d="-1" aria-label="${t('up')} ${esc(r.c.n)}"${k?'':' disabled'}>▲</button><button type="button" class="mini" data-g="${gi}" data-i="${k}" data-d="1" aria-label="${t('dn')} ${esc(r.c.n)}"${k<g.l.length-1?'':' disabled'}>▼</button></li>`).join('')}</ol></section>`;
 form({h:t('tieT'),b:t('save'),done:t('tieK'),body:`<div id="tgs"></div>${x.s==='closed'?'':`<p class="warn">${t('tieP')}</p>`}<label><span>${t('why')}</span><textarea name="why" rows="2" maxlength="300"></textarea></label>`,
  init:f=>{const b=f.querySelector('#tgs'),dr=()=>{b.innerHTML=gs.map(row).join('')};dr();
   b.onclick=e=>{const k=e.target.closest('[data-g]');if(!k)return;const l=gs[+k.dataset.g].l,a=+k.dataset.i,z=a+ +k.dataset.d;[l[a],l[z]]=[l[z],l[a]];dr();
    const n=b.querySelector(`[data-g="${k.dataset.g}"][data-i="${z}"][data-d="${k.dataset.d}"]`);(n&&!n.disabled?n:b.querySelector(`[data-g="${k.dataset.g}"][data-i="${z}"]:not(:disabled)`)).focus()}},
  run:async f=>{const w=f.why.value.trim();if(w.length<5)return t('whyE');await ops().tie(x,gs,w)}})}

/* ---------- Kandidat ---------- */
function editCand(c){
 form({h:t('cT'),body:`<label><span>${t('name')}</span><input name="n" maxlength="60" autocomplete="off" value="${esc(c.n)}"></label>
  <label><span>${X.L('cType')}</span><select name="t">${opt(X.KIND.map(k=>[k,X.L('t_'+k)]),c.t)}</select></label>
  <label><span>${t('desc')}</span><textarea name="d" rows="4" maxlength="600">${esc(c.desc||'')}</textarea></label>`,
  init:f=>f.n.focus(),run:async f=>{const n=f.n.value.trim();if(n.length<2)return t('nameE');
   if(X.cands.some(o=>o!==c&&o.s===c.s&&o.n.toLowerCase()===n.toLowerCase()))return X.L('eCDup');await ops().cand(c,{n,t:f.t.value,desc:f.d.value.trim()})}})}
const delCand=(c,then)=>ask({q:t('delC')(c.n),p:t('delCP'),b:t('del'),danger:1,done:t('delCk'),run:async()=>{await ops().delCand(c);then&&then()}});
/* Daftar penilaian satu kandidat, dipasang di dialog rincian. again menggambar ulang setelah ada perubahan */
async function evals(box,c,again){
 const s=X.sesi.find(o=>o.n===c.s),K=X.critOf(s),lock=!s||s.s==='final';
 box.innerHTML=`<h4>${t('evT')}</h4><p class="hint">${t('load')}</p>`;let l;
 try{l=await ops().detail(c)}catch(e){box.innerHTML=`<h4>${t('evT')}</h4><p class="err">${esc(errT(e))}</p>`;return}
 if(!box.isConnected)return;
 box.innerHTML=`<h4>${t('evT')}</h4>${l.length?l.map((r,i)=>{const open=r.v||r.why||r.note||r.st==='excluded',B=(k,n)=>`<button type="button" class="mini" data-r="${i}" data-k="${k}">${n}</button>`;
  const b=lock?'':r.st==='submitted'||r.st==='locked'?B('reopen',t('reE'))+B('exclude',t('exE')):r.st==='excluded'&&ops().can('v2')?B('restore',t('inE')):'';
  const h=`<b>${esc(r.n)}</b><span class="pill e-${r.cut?'cut':r.st}">${t('st')[r.cut||r.st]}</span><strong>${r.sc!=null?X.fN(r.sc):''}</strong>`;
  return open?`<details class="evr"><summary>${h}</summary><div>${r.why?`<p>${t('why')}: ${esc(r.why)}</p>`:''}${r.v?`<dl>${r.v.map((v,k)=>`<dt>${esc(K.N[k])}</dt><dd>${v==null?'':String(v).replace('.',',')}</dd>`).join('')}</dl>`:''}${r.note?`<p class="evn"><b>${t('note')}</b>${esc(r.note)}</p>`:''}${b?`<div class="btnrow">${b}</div>`:''}</div></details>`:`<div class="evr">${h}</div>`}).join(''):`<p class="hint">${t('evN')}</p>`}`;
 box.onclick=e=>{const b=e.target.closest('[data-r]');if(!b)return;const r=l[+b.dataset.r],k=b.dataset.k;
  if(k==='restore'){b.disabled=true;ops().restore(c,r).then(()=>{fresh();X.toast({type:'success',title:t('inEk')});again()},x=>{b.disabled=false;X.toast({type:'error',title:errT(x)})});return}
  const re=k==='reopen';ask({q:t(re?'reEQ':'exEQ')(r.n),p:t(re?s&&s.s!=='on'?'reEC':'reEP':'exEP'),b:t(re?'reE':'exE'),reason:true,done:t(re?'reEk':'exEk'),run:async w=>{await ops()[k](c,r,w);setTimeout(again)}})}}

/* ---------- Penilai ---------- */
async function tasks(e,i){
 let l;try{l=await ops().tasks(e,i)}catch(x){X.toast({type:'error',title:errT(x)});return}
 form({h:t('tT')(e.n),done:t('tK'),wide:1,body:`<p class="askp">${esc(X.sesi[i].n)}</p>${l.length?`<div class="tks">${l.map((o,k)=>`<label><span class="tkn">${X.ppHTML(o.c,0)}<span><b>${esc(o.c.n)}</b>${o.has?`<small>${t('tL')}</small>`:''}</span></span><select data-i="${k}">${Object.entries(t('tO')).map(([v,n])=>`<option value="${v}"${o.st===v?' selected':''}${v==='off'&&o.has?' disabled':''}>${n}</option>`).join('')}</select></label>`).join('')}</div>`:`<p class="hint">${t('tN')}</p>`}`,
  run:async f=>{const ch=[...f.querySelectorAll('select')].map(s=>({...l[+s.dataset.i],to:s.value})).filter(o=>o.to!==o.st);if(ch.length)await ops().setTasks(e,i,ch)}})}
const kick=(e,i)=>ask({q:t('kickQ')(e.n,X.sesi[i].n),p:t('kickP'),b:t('kick'),danger:1,done:t('kickK'),run:()=>ops().kick(e,i)});
const revoke=(p,i)=>ask({q:t('cancQ')(p.n),p:t('cancP'),b:t('canc'),danger:1,done:t('cancK'),run:()=>ops().revoke(p,i)});
const unstaff=(p,i)=>ask({q:t('staffQ')(p.n,X.sesi[i].n),p:t('staffP'),b:t('kick'),danger:1,done:t('staffK'),run:()=>ops().unstaff(p,i)});

/* ---------- Notifikasi: dihitung dari keadaan sekarang, hilang sendiri begitu ditangani ---------- */
const pref=k=>{try{const s=JSON.parse(localStorage.getItem(NS+'settings'))||{};return s[k]!==false}catch(e){return true}};
function todo(){
 const out=[],d0=new Date();d0.setHours(0,0,0,0);
 X.sesi.forEach((s,i)=>{const go=()=>X.openS(i),add=(h,b,g,hot)=>out.push({h,s:s.n,b,go:g||go,hot});
  if(s.s==='final'||s.s==='draft')return;
  const pd=X.evs.filter(e=>e.st==='sent'&&e.ss.includes(i)).length;
  if(ready(s)){topTie(s)?add(t('nTie'),'',null,1):pd&&s.s!=='closed'?add(t('nPend')(pd),t('nProg')(s.d,s.t)):add(t('nRdy'),'');return}
  if(s.s==='on'&&!s.nc)return add(t('nNoC'),'',()=>X.addCand(i));
  if(s.s==='on'&&!s.ev)return add(t('nNoE'),'',()=>CXpages.invite(i));
  if(s.due&&pref('nDue')){const n=Math.round((X.parseD(s.due)-d0)/864e5);if(n<0)add(t('nLate'),t('nProg')(s.d,s.t),null,1);else if(n<=3)add(t('nDue')(n),t('nProg')(s.d,s.t))}});
 if(pref('nInv'))X.evs.filter(e=>e.st==='exp').forEach(e=>out.push({h:t('nExp'),s:e.n,b:'',go:()=>CXpages.resend(e.e)}));
 return out.sort((a,b)=>(b.hot?1:0)-(a.hot?1:0))}
const count=()=>{const n=X.live&&!(window.CXlive&&CXlive.loaded())?0:todo().length,b=document.getElementById('notif'),c=b.querySelector('.count');c.innerHTML=`<span>${t('nC')(n)}</span><span>${t('nCs')(n)}</span>`;c.hidden=!n;b.setAttribute('aria-label',t('nA')(n))};
function notif(){
 const l=todo(),nw=pref('nSubmit')?X.acts.filter(a=>a[2]==='done').slice(0,4):[];
 dn.innerHTML=`${top('ntfT',t('nT'))}<div class="ntl">${l.length?l.map((o,i)=>`<button type="button" class="nti${o.hot?' hot':''}" data-i="${i}"><b>${esc(o.h)}</b><span>${esc(o.s)}</span>${o.b?`<small>${esc(o.b)}</small>`:''}</button>`).join(''):`<p class="hint">${t('nNo')}</p>`}
  ${nw.length?`<h4>${t('nNew')}</h4><ul class="acts">${nw.map(a=>`<li><span class="avatar">${esc(a[0])}</span><div><p><b>${esc(a[1])}</b> ${esc(X.L('acts').done)}</p><small>${esc(a[3])}</small></div><time>${X.L('ago')(a[4])}</time></li>`).join('')}</ul>`:''}</div>
  <div class="mf"><a class="btn ghost" href="#audit">${t('nAll')}</a></div>`;
 dn.querySelector('[data-x]').onclick=()=>dn.close();dn.querySelector('.mf a').onclick=()=>dn.close();
 dn.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{dn.close();l[+b.dataset.i].go()});
 dn.showModal()}
dn.addEventListener('click',e=>{if(e.target===dn)dn.close()});

/* Mode demo membuka sesi terjadwal sendiri selama halaman ini terbuka */
if(!X.live){const due=()=>{let n=0;X.sesi.forEach(x=>{if(x.s==='draft'&&x.at&&new Date(x.at)<=new Date()){x.s='on';x.at='';n++;X.log('session',x.n,{id:'membuka sesi sesuai jadwal',en:'opened the session on schedule'})}});if(n)fresh()};setInterval(due,15000);addEventListener('load',due)}
window.CXkelola={when,restoreS,delAdmin,ask,status,editSession,acts,ready,topTie,tieDlg,editCand,delCand,evals,tasks,kick,revoke,unstaff,notif,count,L:t,can:k=>ops().can(k)};
}
