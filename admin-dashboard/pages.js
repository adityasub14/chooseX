/* chooseX: halaman menu. Dirender di #v-page dengan rute hash (#sesi, #kandidat, #tim, #hasil, #laporan, #audit, #pengaturan).
   Memakai state dan helper dari index.html lewat window.CX. Pola komponen mengikuti Arc UI (filter toolbar, sortable table,
   avatar group, tabs, switch, timeline, progress) dan Bencho (stepper, chip legenda, toast dengan aksi). */
{
const X=window.CX,$=id=>document.getElementById(id),esc=X.esc;
const host=$('v-page'),dash=$('v-beranda');

/* ---------- Kamus / dictionary ---------- */
const P={
id:{
 sesiT:'Sesi Penilaian',sesiP:'Kelola sesi, kode masuk, dan status penilaian',
 kandT:'Kandidat & Objek',kandP:'Semua orang, perusahaan, proyek, atau produk yang dinilai',
 timT:t=>`Tim ${t}`,timP:'Undang penilai, pantau status undangan, dan atur sebutannya',
 hasilT:'Hasil Penilaian',hasilP:'Peringkat berbobot yang dihitung di server dari skor yang sah',
 lapT:'Laporan',lapP:'Buat laporan PDF atau Excel berisi skor, peringkat, kriteria, dan progres',
 audT:'Audit',audP:'Jejak perubahan skor, pengajuan, izin, sesi, dan finalisasi',
 setT:'Pengaturan',setP:'Atur organisasi, aturan penilaian, keamanan, dan notifikasi',
 search:'Cari',all:'Semua',allS:'Semua sesi',results:n=>`${n} hasil`,
 thCode:'Kode sesi',thEval:'Penilai',thAct:'Aksi',detail:'Detail',codeB:'Kode & QR',activate:'Aktifkan',pauseB:'Jeda',locked:'Terkunci',
 emptyT:'Tidak ada yang cocok',emptyP:'Ubah kata kunci atau filter untuk melihat data lain',
 codeT:'Kode Sesi',validUntil:'Berlaku sampai',status:'Status',active:'Aktif',revoked:'Dicabut',copy:'Salin kode',revoke:'Cabut & buat baru',
 qrNote:'QR hanya membuka halaman masuk. Penilai tetap harus login dan terdaftar di sesi ini',copied:'Kode disalin',copyFail:'Tidak bisa menyalin otomatis, salin manual kodenya',
 revokedT:'Kode lama dicabut',revokedD:c=>`Kode baru ${c} berlaku 24 jam`,activated:'Sesi diaktifkan',paused:'Sesi dijeda',vTable:'Tabel',vBoard:'Papan',vA:'Tampilan',boardA:'Papan status sesi, seret kartu untuk mengubah status',emptyCol:'Seret sesi ke sini',emptyColT:'Belum ada sesi',dueL:'Tenggat',evL:n=>`${n} penilai`,lockT:'Sesi final terkunci',lockD:'Membuka ulang butuh izin admin dan tercatat di audit',noDraft:'Sesi sudah punya pengajuan, jadi tidak bisa kembali ke draf',toDraft:'Sesi dikembalikan ke draf',finVia:'Finalisasi dilakukan dengan menggeser tombol di jendela detail',moveTo:'Pindahkan ke',finB:'Finalkan',qrFail:'QR belum bisa dimuat, periksa koneksi internet',
 evalBy:(a,b)=>`Dinilai ${a} dari ${b} penilai`,type:'Jenis',
 titleLbl:'Sebutan penilai',titleHint:'Sebutan hanya mengubah label di seluruh aplikasi, tidak mengubah hak akses',customT:'Sebutan kustom',
 invite:t=>`Undang ${t}`,stTotal:t=>`Total ${t}`,stAcc:'Undangan diterima',stSent:'Menunggu jawaban',stExp:'Kedaluwarsa',
 liveNow:'Sedang menilai sekarang',liveP:n=>`${n} orang aktif dalam 10 menit terakhir`,
 thPerson:'Nama',thSess:'Sesi',thInv:'Undangan',thProg2:'Tugas selesai',acc:'Diterima',sent:'Terkirim',exp:'Kedaluwarsa',
 resend:'Kirim ulang',copyLink:'Salin tautan',resent:'Undangan dikirim ulang',linkCopied:'Tautan undangan disalin',
 invT:t=>`Undang ${t} Baru`,email:'Email',name:'Nama (opsional)',method:'Cara undang',viaLink:'Tautan',viaEmail:'Email',
 eEmail:'Masukkan email yang valid',eSess:'Pilih minimal satu sesi',eDup:'Email ini sudah diundang ke sesi tersebut',
 invited:'Undangan dibuat',invitedD:(e,m)=>m==='link'?`Tautan untuk ${e} siap dibagikan`:`Email undangan dikirim ke ${e}`,send:'Kirim undangan',
 session:'Sesi',prov:'Hasil sementara',fin:'Hasil final',visibility:'Visibilitas hasil',vPriv:'Privat',vLive:'Langsung',vFinal:'Final saja',
 vPrivD:'Hanya admin dan pengguna berwenang',vLiveD:'Hasil sementara terlihat oleh penonton yang diizinkan',vFinalD:'Hasil dipublikasikan setelah finalisasi',
 present:'Mode presentasi',thRank:'Peringkat',thCand:'Kandidat',thScore:'Skor berbobot',thCrit:'Per kriteria',thSub:'Pengajuan',
 tieNote:m=>m==='tie1'?'Seri, peringkat bersama':m==='tie3'?'Seri, menunggu keputusan admin':'Seri, dipisah kriteria berbobot tertinggi',sharedRank:'Peringkat bersama',
 rulesT:'Aturan perhitungan',
 rule1:'Skor tiap penilai dihitung berbobot, jumlah (skor kriteria x bobot) dibagi 100, dan total bobot wajib 100%',
 rule2:'Skor akhir adalah rata-rata skor berbobot dari penilai yang sudah mengajukan, dengan bobot penilai sama',
 rule3:'Dibulatkan 2 desimal, skor yang sama ditangani sesuai aturan peringkat seri di Pengaturan',
 rule4:'Penilaian yang belum lengkap tidak dihitung sebagai final',
 noCand:'Belum ada kandidat di sesi ini',lastUpd:'Terakhir diperbarui',progressL:'Progres pengajuan',exit:'Keluar',
 confid:'Identitas dan skor tiap penilai tidak ditampilkan',
 repNew:'Buat laporan baru',fmt:'Format',include:'Isi laporan',iScore:'Skor',iRank:'Peringkat',iCrit:'Kriteria & bobot',iProg:'Progres penilaian',iAudit:'Ringkasan audit',
 gen:'Buat laporan',genning:'Membuat laporan',history:'Riwayat laporan',dl:'Unduh',eInc:'Pilih minimal satu isi laporan',
 repDone:'Laporan siap',pdfLater:'File PDF akan dibuat oleh server pada tahap backend',dlFail:'Unduhan diblokir di pratinjau ini. Buka file index.html di komputer untuk mengunduh',
 repEmpty:'Belum ada laporan',repEmptyP:'Laporan yang kamu buat akan muncul di sini',
 tScore:'Skor',tSubmit:'Pengajuan',tPerm:'Izin',tSession:'Sesi',tFinal:'Finalisasi',today:'Hari ini',yesterday:'Kemarin',
 tabGen:'Umum',tabScore:'Penilaian',tabSec:'Keamanan',tabNotif:'Notifikasi',save:'Simpan perubahan',reset:'Kembalikan',savedS:'Pengaturan disimpan',resetS:'Pengaturan dikembalikan',
 sOrg:'Nama organisasi',sOrgD:'Tampil di laporan dan mode presentasi',sLang:'Bahasa antarmuka',sLangD:'Bisa juga diganti dari tombol ID / EN di kanan atas',
 sTz:'Zona waktu',sTzD:'Dipakai untuk tenggat dan riwayat',
 sScale:'Skala skor maksimum',sScaleD:'Skor di luar 0 sampai batas ini ditolak',sDec:'Desimal pembulatan',sDecD:'Jumlah angka di belakang koma pada skor akhir',
 sTie:'Aturan peringkat seri',sTieD:'Cara memisahkan kandidat dengan skor sama',tie1:'Peringkat bersama',tie2:'Kriteria berbobot tertinggi',tie3:'Keputusan manual admin',
 sVis:'Visibilitas default',sVisD:'Dipakai saat membuat sesi baru',sAuto:'Simpan otomatis draf',sAutoD:'Draf penilai disimpan tiap beberapa detik',
 sLogin:'Wajib login untuk QR',sLoginD:'QR sesi tidak pernah melewati autentikasi',sExp:'Masa berlaku kode sesi (jam)',sExpD:'Kode otomatis kedaluwarsa setelah waktu ini',
 s2fa:'Verifikasi dua langkah untuk admin',s2faD:'Wajib kode tambahan saat admin masuk',sReopen:'Buka ulang butuh alasan',sReopenD:'Alasan dicatat di audit setiap kali penilaian dibuka ulang',
 nSubmit:'Penilaian diajukan',nSubmitD:'Kabari admin saat penilai mengajukan skor',nDue:'Tenggat mendekat',nDueD:'Pengingat 24 jam sebelum tenggat sesi',
 nInv:'Undangan diterima',nInvD:'Kabari saat penilai menerima undangan',nSync:'Gagal sinkron',nSyncD:'Kabari saat skor penilai tertunda karena offline',
 dec:'Kurangi',inc:'Tambah'
},
en:{
 sesiT:'Evaluation Sessions',sesiP:'Manage sessions, join codes, and evaluation status',
 kandT:'Candidates & Objects',kandP:'Every person, company, project, or product being evaluated',
 timT:t=>`${t} Team`,timP:'Invite evaluators, track invitation status, and set their title',
 hasilT:'Results',hasilP:'Weighted rankings calculated on the server from valid scores',
 lapT:'Reports',lapP:'Create PDF or Excel reports with scores, rankings, criteria, and progress',
 audT:'Audit',audP:'Trail of score changes, submissions, permissions, sessions, and finalization',
 setT:'Settings',setP:'Configure organization, scoring rules, security, and notifications',
 search:'Search',all:'All',allS:'All sessions',results:n=>`${n} results`,
 thCode:'Session code',thEval:'Evaluators',thAct:'Actions',detail:'Details',codeB:'Code & QR',activate:'Activate',pauseB:'Pause',locked:'Locked',
 emptyT:'Nothing matches',emptyP:'Change the keyword or filter to see other data',
 codeT:'Session Code',validUntil:'Valid until',status:'Status',active:'Active',revoked:'Revoked',copy:'Copy code',revoke:'Revoke and renew',
 qrNote:'The QR only opens the sign-in page. Evaluators must still sign in and be assigned to this session',copied:'Code copied',copyFail:'Could not copy automatically, copy the code manually',
 revokedT:'Old code revoked',revokedD:c=>`New code ${c} is valid for 24 hours`,activated:'Session activated',paused:'Session paused',vTable:'Table',vBoard:'Board',vA:'View',boardA:'Session status board, drag a card to change its status',emptyCol:'Drag a session here',emptyColT:'No sessions yet',dueL:'Deadline',evL:n=>`${n} evaluators`,lockT:'Final sessions are locked',lockD:'Reopening needs admin permission and is recorded in the audit log',noDraft:'This session already has submissions, so it cannot go back to draft',toDraft:'Session moved back to draft',finVia:'Finalize by sliding the button in the detail window',moveTo:'Move to',finB:'Finalize',qrFail:'The QR could not load, check your internet connection',
 evalBy:(a,b)=>`Scored by ${a} of ${b} evaluators`,type:'Type',
 titleLbl:'Evaluator title',titleHint:'The title only changes labels across the app, not permissions',customT:'Custom title',
 invite:t=>`Invite ${t}`,stTotal:t=>`Total ${t}s`,stAcc:'Invitations accepted',stSent:'Awaiting reply',stExp:'Expired',
 liveNow:'Scoring right now',liveP:n=>`${n} people active in the last 10 minutes`,
 thPerson:'Name',thSess:'Sessions',thInv:'Invitation',thProg2:'Tasks done',acc:'Accepted',sent:'Sent',exp:'Expired',
 resend:'Resend',copyLink:'Copy link',resent:'Invitation resent',linkCopied:'Invitation link copied',
 invT:t=>`Invite New ${t}`,email:'Email',name:'Name (optional)',method:'Invite by',viaLink:'Link',viaEmail:'Email',
 eEmail:'Enter a valid email',eSess:'Choose at least one session',eDup:'This email is already invited to that session',
 invited:'Invitation created',invitedD:(e,m)=>m==='link'?`A link for ${e} is ready to share`:`Invitation email sent to ${e}`,send:'Send invitation',
 session:'Session',prov:'Provisional results',fin:'Final results',visibility:'Result visibility',vPriv:'Private',vLive:'Live',vFinal:'Final only',
 vPrivD:'Only admins and authorized users',vLiveD:'Provisional results visible to permitted viewers',vFinalD:'Results published after finalization',
 present:'Presentation mode',thRank:'Rank',thCand:'Candidate',thScore:'Weighted score',thCrit:'Per criterion',thSub:'Submissions',
 tieNote:m=>m==='tie1'?'Tied, shared rank':m==='tie3'?'Tied, awaiting an admin decision':'Tied, separated by the highest-weight criterion',sharedRank:'Shared rank',
 rulesT:'Calculation rules',
 rule1:'Each evaluator score is weighted, the sum of (criterion score x weight) divided by 100, and weights must total 100%',
 rule2:'The final score averages the weighted scores of evaluators who submitted, with equal evaluator weights',
 rule3:'Rounded to 2 decimals, equal scores follow the tie rule set in Settings',
 rule4:'Incomplete evaluations are never treated as final',
 noCand:'No candidates in this session yet',lastUpd:'Last updated',progressL:'Submission progress',exit:'Exit',
 confid:'Individual evaluator identities and scores are not shown',
 repNew:'Create a new report',fmt:'Format',include:'Report contents',iScore:'Scores',iRank:'Rankings',iCrit:'Criteria & weights',iProg:'Evaluation progress',iAudit:'Audit summary',
 gen:'Create report',genning:'Creating report',history:'Report history',dl:'Download',eInc:'Choose at least one content item',
 repDone:'Report ready',pdfLater:'PDF files will be created by the server in the backend phase',dlFail:'Downloads are blocked in this preview. Open index.html on your computer to download',
 repEmpty:'No reports yet',repEmptyP:'Reports you create will show up here',
 tScore:'Score',tSubmit:'Submission',tPerm:'Permission',tSession:'Session',tFinal:'Finalization',today:'Today',yesterday:'Yesterday',
 tabGen:'General',tabScore:'Scoring',tabSec:'Security',tabNotif:'Notifications',save:'Save changes',reset:'Restore',savedS:'Settings saved',resetS:'Settings restored',
 sOrg:'Organization name',sOrgD:'Shown on reports and presentation mode',sLang:'Interface language',sLangD:'You can also switch with the ID / EN button at the top right',
 sTz:'Time zone',sTzD:'Used for deadlines and history',
 sScale:'Maximum score',sScaleD:'Scores outside 0 to this limit are rejected',sDec:'Rounding decimals',sDecD:'Digits after the decimal point in final scores',
 sTie:'Tie ranking rule',sTieD:'How candidates with equal scores are separated',tie1:'Shared rank',tie2:'Highest-weight criterion',tie3:'Manual admin decision',
 sVis:'Default visibility',sVisD:'Used when creating a new session',sAuto:'Auto save drafts',sAutoD:'Evaluator drafts are saved every few seconds',
 sLogin:'Require sign-in for QR',sLoginD:'Session QR codes never bypass authentication',sExp:'Session code validity (hours)',sExpD:'Codes expire automatically after this time',
 s2fa:'Two-step verification for admins',s2faD:'Require an extra code when admins sign in',sReopen:'Reopening requires a reason',sReopenD:'The reason is logged in the audit trail every time an evaluation is reopened',
 nSubmit:'Evaluation submitted',nSubmitD:'Notify admins when an evaluator submits scores',nDue:'Deadline approaching',nDueD:'Reminder 24 hours before a session deadline',
 nInv:'Invitation accepted',nInvD:'Notify when an evaluator accepts an invitation',nSync:'Sync failed',nSyncD:'Notify when evaluator scores are pending due to offline use',
 dec:'Decrease',inc:'Increase'
}};
const t=k=>{const d=P[X.lang]||P.id;return k in d?d[k]:X.L(k)};
const store={get(k,d){try{const v=localStorage.getItem('choosex-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('choosex-'+k,JSON.stringify(v))}catch(e){}}};
const toast=X.toast,nfx=(v,d=2)=>v.toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:false});
const seed=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);return((h^=h>>>16)>>>0)/4294967296}};
const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const mkCode=r=>'CX-'+Array.from({length:6},()=>ABC[Math.floor(r()*ABC.length)]).join('');
const rndCode=()=>{const a=new Uint32Array(6);crypto.getRandomValues(a);return 'CX-'+[...a].map(v=>ABC[v%ABC.length]).join('')};
const titleNow=()=>{const tt=store.get('title','Evaluator');return tt==='custom'?(store.get('titleCustom','')||'Evaluator'):tt};
const copy=async(txt,ok)=>{try{await navigator.clipboard.writeText(txt);toast({type:'success',title:ok,desc:txt})}catch(e){toast({type:'error',title:t('copyFail'),desc:txt})}};
const head=(title,desc,btns='')=>`<section class="phead"><div><h1>${title}</h1><p>${desc}</p></div><div class="acts2">${btns}</div></section>`;
const empty=()=>`<div class="empty"><b>${t('emptyT')}</b>${t('emptyP')}</div>`;
const sortTh=(key,label,st)=>`<th${st.k===key?` aria-sort="${st.d>0?'ascending':'descending'}"`:''}><button type="button" class="sort" data-sort="${key}">${label}<span class="ar" aria-hidden="true">${st.k===key?(st.d>0?'\u25B2':'\u25BC'):''}</span></button></th>`;
const parseD=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const S={sesi:{q:'',f:'all',sort:{k:'due',d:1},v:'tabel'},kand:{q:'',s:'all',ty:'all'},tim:{q:'',f:'all'},hasil:{s:0},aud:{q:'',f:'all'},set:{tab:'gen'},lapFmt:'pdf'};

/* ---------- Data tambahan / extra sample data ---------- */
const meta=new Map();
const sMeta=x=>{if(!meta.has(x.n)){const r=seed(x.n);meta.set(x.n,{code:mkCode(r),exp:new Date(Date.now()+(6+Math.floor(r()*18))*36e5),vis:'live'})}return meta.get(x.n)};
/* Daftar penilai dipakai bersama dengan Beranda (X.evs). Jumlah tugas dihitung dari kandidat di setiap sesi */
const EV=X.evs;if(!X.live){const sv=store.get('evaluators2',null);if(Array.isArray(sv)&&sv.length)EV.splice(0,EV.length,...sv.map(o=>X.mkE({n:o.n,e:o.e,ss:o.ss||[],st:o.st,d:o.d||0})))}
const saveEV=()=>{if(!X.live)store.set('evaluators2',EV.map(({n,e,ss,st,d})=>({n,e,ss,st,d})));X.redraw()};
const AUD=[
 [0,'09:42','RP','Raka Pratama','score','Seleksi Vendor Logistik',{id:'mengubah skor PT Sinar Logistik',en:'changed the score for PT Sinar Logistik'},{id:'Kualitas layanan 82 \u2192 86',en:'Service quality 82 \u2192 86'}],
 [0,'09:40','RP','Raka Pratama','submit','Seleksi Vendor Logistik',{id:'mengajukan penilaian Lintas Kargo Nusantara',en:'submitted the evaluation for Lintas Kargo Nusantara'},{id:'Skor berbobot 82,15',en:'Weighted score 82,15'}],
 [0,'09:15','NP','Nara Putri','session','Audit Layanan Cabang',{id:'mengaktifkan sesi',en:'activated the session'},{id:'Status Draf \u2192 Aktif',en:'Status Draft \u2192 Active'}],
 [0,'08:57','NP','Nara Putri','perm','Rekrutmen Analis Data',{id:'menambahkan 3 penilai',en:'added 3 evaluators'},{id:'Dewi Lestari, Intan Permata, Citra Wulandari',en:'Dewi Lestari, Intan Permata, Citra Wulandari'}],
 [0,'08:30','AS','Arif Santoso','final','Promosi Supervisor Area',{id:'membuka ulang penilaian Bagas Prasetyo',en:'reopened the evaluation for Bagas Prasetyo'},{id:'Alasan: salah input skor kepemimpinan',en:'Reason: wrong leadership score entered'}],
 [1,'16:20','DL','Dewi Lestari','submit','Rekrutmen Analis Data',{id:'mengajukan penilaian Maya Anindita',en:'submitted the evaluation for Maya Anindita'},{id:'Skor berbobot 79,30',en:'Weighted score 79,30'}],
 [1,'14:05','NP','Nara Putri','session','Seleksi Vendor Logistik',{id:'mengubah bobot kriteria',en:'changed the criteria weights'},{id:'Harga penawaran 30% \u2192 25%, Kualitas layanan 30% \u2192 35%',en:'Bid price 30% \u2192 25%, Service quality 30% \u2192 35%'}],
 [1,'11:48','NP','Nara Putri','perm','Audit Layanan Cabang',{id:'mencabut kode sesi lama',en:'revoked the old session code'},{id:'Kode baru dibuat, berlaku 24 jam',en:'New code created, valid for 24 hours'}],
 [3,'15:30','NP','Nara Putri','final','Kompetisi Inovasi Produk',{id:'memfinalkan hasil sesi',en:'finalized the session results'},{id:'9 dari 9 penilaian lengkap, hasil dikunci',en:'9 of 9 evaluations complete, results locked'}],
 [3,'10:02','BS','Bima Saputra','score','Kompetisi Inovasi Produk',{id:'menyimpan draf penilaian',en:'saved an evaluation draft'},{id:'Disimpan otomatis',en:'Saved automatically'}],
 [3,'09:12','NP','Nara Putri','session','Kompetisi Inovasi Produk',{id:'membuat sesi baru',en:'created a new session'},{id:'Sebutan penilai: Juri',en:'Evaluator title: Judge'}]
];
const REP=store.get('reports',[]);

/* ---------- Halaman: Sesi Penilaian ---------- */
function pSesi(){
 const st=S.sesi,all=X.sesi.map((x,i)=>({...x,i,m:sMeta(x)}));
 const cnt=k=>k==='all'?all.length:all.filter(x=>x.s===k).length;
 let rows=all.filter(x=>(st.f==='all'||x.s===st.f)&&x.n.toLowerCase().includes(st.q.toLowerCase()));
 const so={name:x=>x.n.toLowerCase(),status:x=>x.s,prog:x=>x.t?x.d/x.t:0,due:x=>x.due||'9999',ev:x=>x.ev};
 rows.sort((a,b)=>{const A=so[st.sort.k](a),B=so[st.sort.k](b);return(A>B?1:A<B?-1:0)*st.sort.d});
 host.innerHTML=head(t('sesiT'),t('sesiP'),`<button class="btn" data-act="new">${X.L('newS')}</button>`)+
 `<section class="card"><div class="toolbar"><input type="search" id="sq" placeholder="${t('search')}" value="${esc(st.q)}" aria-label="${t('search')}">
  ${st.v==='papan'?'':`<div class="fchips" role="group">${['all','on','draft','pause','final'].map(k=>`<button type="button" class="fchip" data-f="${k}" aria-pressed="${st.f===k}">${k==='all'?t('all'):X.L(k)}<span class="n">${cnt(k)}</span></button>`).join('')}</div>`}
  <span class="tmeta">${t('results')(st.v==='papan'?all.filter(x=>x.n.toLowerCase().includes(st.q.toLowerCase())).length:rows.length)}</span>
  <div class="seg" role="group" aria-label="${t('vA')}"><button type="button" data-sv="tabel" aria-pressed="${st.v!=='papan'}">${t('vTable')}</button><button type="button" data-sv="papan" aria-pressed="${st.v==='papan'}">${t('vBoard')}</button></div></div>
  ${st.v==='papan'?board(all.filter(x=>x.n.toLowerCase().includes(st.q.toLowerCase()))):rows.length?`<div class="tscroll"><table class="tbl"><thead><tr>${sortTh('name',X.L('thName'),st.sort)}${sortTh('status',X.L('thStatus'),st.sort)}${sortTh('prog',X.L('thProg'),st.sort)}<th class="hide-sm">${t('thCode')}</th>${sortTh('ev',t('thEval'),st.sort)}${sortTh('due',X.L('thDue'),st.sort)}<th style="text-align:right">${t('thAct')}</th></tr></thead><tbody>
  ${rows.map(x=>`<tr><td><b>${esc(x.n)}</b><small>${esc(X.L('c_'+x.k))}</small></td><td><span class="pill p-${x.s}">${X.L(x.s)}</span></td><td>${X.ticks(x.d,x.t,24)}</td>
   <td class="hide-sm"><span class="code">${x.m.code}</span></td><td>${x.ev}</td><td class="due">${x.due?X.fD(parseD(x.due)):X.L('noDue')}</td>
   <td><div class="rowbtns"><button class="mini" data-det="${x.i}">${t('detail')}</button><button class="mini" data-code="${x.i}">${t('codeB')}</button>${x.s==='final'?`<span class="klock">${t('locked')}</span>`:x.s==='on'?`<button class="mini" data-tg="${x.i}">${t('pauseB')}</button>`:`<button class="mini pri" data-tg="${x.i}">${t('activate')}</button>`}</div></td></tr>`).join('')}
  </tbody></table></div>`:empty()}</section>`;
 const q=$('sq');q.addEventListener('input',()=>{st.q=q.value;pSesi();const n=$('sq');n.focus();n.setSelectionRange(n.value.length,n.value.length)});
}
/* Papan status sesi (kanban): seret kartu antar kolom, atau pakai tombol Pindahkan ke */
const COLS=['draft','on','pause','final'];
const NEXT={draft:['on'],on:['pause','final'],pause:['on','final'],final:[]};
function board(list){
 return `<div class="kb" role="region" aria-label="${t('boardA')}">${COLS.map(k=>{const xs=list.filter(x=>x.s===k);
  return `<div class="kcol" data-col="${k}"><div class="kh"><span class="pill p-${k}">${X.L(k)}</span><span class="kn">${xs.length}</span></div>
  <div class="kl">${xs.map(x=>{const pc=x.t?Math.round(x.d/x.t*100):0;return `<article class="kc${k==='final'?' lock':''}" draggable="${k!=='final'}" data-ks="${x.i}" tabindex="0" aria-label="${esc(x.n)}, ${X.L(k)}">
   <div class="kt"><span class="kcat">${esc(X.L('c_'+x.k))}</span><span class="code">${x.m.code}</span></div>
   <b>${esc(x.n)}</b>
   <div class="kp"><div class="kbar"><i style="width:${pc}%"></i></div><span>${x.d}/${x.t}</span></div>
   <div class="km"><span>${t('evL')(x.ev)}</span><span>${t('dueL')} ${x.due?X.fS(parseD(x.due)):X.L('noDue')}</span></div>
   <div class="kf"><button class="mini" data-det="${x.i}">${t('detail')}</button>${k==='final'?`<span class="klock">${t('locked')}</span>`:NEXT[k].map(n=>`<button class="mini${n==='on'?' pri':''}" data-mv="${x.i}" data-to="${n}" aria-label="${t('moveTo')} ${X.L(n)}">${t({on:'activate',pause:'pauseB',final:'finB'}[n])}</button>`).join('')}</div>
  </article>`}).join('')}<div class="kdrop">${t(matchMedia('(hover:hover)').matches?'emptyCol':'emptyColT')}</div></div></div>`}).join('')}</div>`;
}
const moveS=(i,to)=>{const x=X.sesi[i];if(!x||x.s===to)return;
 if(x.s==='final'){toast({type:'error',title:t('lockT'),desc:t('lockD')});return}
 if(to==='final'){X.openS(i);$('dlgS').addEventListener('close',()=>{X.redraw();if(route()==='sesi')pSesi()},{once:true});toast({title:t('finVia'),desc:x.n});return}
 if(to==='draft'){if(x.d>0){toast({type:'error',title:t('noDraft'),desc:x.n});return}x.s='draft';X.redraw();pSesi();toast({type:'success',title:t('toDraft'),desc:x.n});return}
 x.s=to;X.redraw();pSesi();toast({type:'success',title:t(to==='on'?'activated':'paused'),desc:x.n})};
let dragI=null;
host.addEventListener('dragstart',e=>{const c=e.target.closest&&e.target.closest('.kc[data-ks]');if(!c||c.classList.contains('lock'))return;dragI=+c.dataset.ks;c.classList.add('drag');e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',String(dragI))}catch(_){}});
host.addEventListener('dragend',()=>{dragI=null;host.querySelectorAll('.kc.drag,.kcol.over').forEach(n=>n.classList.remove('drag','over'))});
host.addEventListener('dragover',e=>{const col=e.target.closest&&e.target.closest('.kcol');if(!col||dragI==null)return;e.preventDefault();host.querySelectorAll('.kcol.over').forEach(n=>n!==col&&n.classList.remove('over'));col.classList.add('over')});
host.addEventListener('drop',e=>{const col=e.target.closest&&e.target.closest('.kcol');if(!col||dragI==null)return;e.preventDefault();const i=dragI;dragI=null;moveS(i,col.dataset.col)});

let qrLib=null;
const loadQR=()=>qrLib||(qrLib=new Promise((ok,no)=>{if(window.QRCode)return ok();const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';s.onload=ok;s.onerror=()=>{qrLib=null;no()};document.head.appendChild(s)}));
const dlgCode=document.createElement('dialog');dlgCode.setAttribute('aria-labelledby','codeT');document.body.appendChild(dlgCode);
async function openCode(i){
 const x=X.sesi[i];let m=sMeta(x);
 if(X.live&&window.CXlive){try{m=await CXlive.code(x,false)}catch(e){toast({type:'error',title:CXlive.msg(e),desc:x.n});return}}
 const paint=()=>{dlgCode.innerHTML=`<div class="mh"><div><h3 id="codeT">${t('codeT')}</h3><p class="hint" style="margin:2px 0 0">${esc(x.n)}</p></div><button type="button" class="pillbtn" data-x>${X.L('close')}</button></div>
  <div class="mb"><div class="codebig">${m.code}</div><div class="qrbox" id="qr" role="img" aria-label="QR ${m.code}"></div><p class="hint" style="text-align:center;margin:0">${t('qrNote')}</p>
  <dl class="kv"><dt>${t('status')}</dt><dd>${x.s==='final'?t('locked'):t('active')}</dd><dt>${t('validUntil')}</dt><dd>${X.fD(m.exp)} ${m.exp.toLocaleTimeString(X.lang==='en'?'en-GB':'id-ID',{hour:'2-digit',minute:'2-digit'}).replace('.',':')}</dd></dl>
  <div class="btnrow"><button type="button" class="btn" data-cp>${t('copy')}</button>${x.s==='final'?'':`<button type="button" class="btn ghost" data-rv>${t('revoke')}</button>`}</div></div>`;
  dlgCode.querySelector('[data-x]').onclick=()=>dlgCode.close();
  dlgCode.querySelector('[data-cp]').onclick=()=>copy(m.code,t('copied'));
  const rv=dlgCode.querySelector('[data-rv]');if(rv)rv.onclick=async()=>{if(X.live&&window.CXlive){try{m=await CXlive.code(x,true)}catch(e){toast({type:'error',title:CXlive.msg(e),desc:x.n});return}}else{m.code=rndCode();m.exp=new Date(Date.now()+store.get('settings',DEF).exp*36e5)}paint();toast({type:'success',title:t('revokedT'),desc:t('revokedD')(m.code)});if(route()==='sesi')pSesi()};
  loadQR().then(()=>{const b=$('qr');if(!b)return;b.innerHTML='';new QRCode(b,{text:new URL('../auth/?kode='+m.code,location.href).href,width:192,height:192,colorDark:'#0a0d14',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.M})}).catch(()=>{const b=$('qr');if(b){b.textContent=t('qrFail');b.style.cssText='color:#0a0d14;font-size:13px;text-align:center;padding:16px'}});
 };
 paint();dlgCode.showModal();
}

/* ---------- Halaman: Kandidat & Objek ---------- */
function pKand(){
 const st=S.kand,ss=X.sesi.map(x=>x.n);
 const types=['person','company','project','product'];
 const rows=X.cands.filter(c=>(st.s==='all'||c.s===st.s)&&(st.ty==='all'||c.t===st.ty)&&c.n.toLowerCase().includes(st.q.toLowerCase())).sort((a,b)=>(b.sc??-1)-(a.sc??-1));
 host.innerHTML=head(t('kandT'),t('kandP'),`<button class="btn" data-act="addc">${X.L('addC')}</button>`)+
 `<section class="card"><div class="toolbar"><input type="search" id="kq" placeholder="${t('search')}" value="${esc(st.q)}" aria-label="${t('search')}">
  <select id="ks" aria-label="${t('session')}"><option value="all">${t('allS')}</option>${ss.map(n=>`<option${st.s===n?' selected':''}>${esc(n)}</option>`).join('')}</select>
  <div class="fchips" role="group" aria-label="${t('type')}">${['all',...types].map(k=>`<button type="button" class="fchip" data-ty="${k}" aria-pressed="${st.ty===k}">${k==='all'?t('all'):X.L('t_'+k)}</button>`).join('')}</div>
  <span class="tmeta">${t('results')(rows.length)}</span></div>
  ${rows.length?`<div class="cgrid" id="kgrid" style="padding-top:16px">${rows.map(c=>{const so=X.sesi.find(x=>x.n===c.s),tot=so?so.ev:0,a=c.a||0;
   return `<div class="ctile"><label>${X.ppHTML(c,1)}</label><div class="cinfo"><b>${esc(c.n)}</b><small>${X.L('t_'+c.t)}</small><small>${esc(c.s)}</small></div>
   <div class="sc">${c.sc!=null?`<b>${nfx(c.sc)}</b><small>${X.L(so&&so.s==='final'?'finS':'prov')}</small>`:`<small>${X.L('noScore')}</small>`}<span class="rank" style="background:none;color:var(--mute);font-weight:500">${t('evalBy')(a,tot)}</span></div></div>`}).join('')}</div>`:empty()}</section>`;
 const q=$('kq');q.addEventListener('input',()=>{st.q=q.value;pKand();const n=$('kq');n.focus();n.setSelectionRange(n.value.length,n.value.length)});
 $('ks').addEventListener('change',e=>{st.s=e.target.value;pKand()});
 const g=$('kgrid');if(g)g.addEventListener('change',async e=>{const inp=e.target.closest('input[data-c]');if(!inp)return;const c=X.cands.find(x=>x.id===+inp.dataset.c);
  try{c.img=await X.readPhoto(inp.files[0]);X.redraw();pKand();toast({type:'success',title:X.L('photoOk'),desc:c.n})}catch(m){if(m)toast({type:'error',title:m,desc:c.n})}});
}

/* ---------- Halaman: Tim Penilai ---------- */
const TITLES=['Evaluator','Asesor','Panelis','Rater','Reviewer','Juri'];
const titleLbl=k=>X.lang==='en'?({Asesor:'Assessor',Panelis:'Panelist',Juri:'Judge'}[k]||k):k;
const curTitle=()=>{const k=store.get('title','Evaluator');return k==='custom'?(store.get('titleCustom','')||'Evaluator'):titleLbl(k)};
function pTim(){
 const st=S.tim,T0=curTitle(),k=store.get('title','Evaluator');
 const cnt=s=>s==='all'?EV.length:EV.filter(e=>e.st===s).length;
 const rows=EV.map((e,i)=>({...e,i})).filter(e=>(st.f==='all'||e.st===st.f)&&(e.n+e.e).toLowerCase().includes(st.q.toLowerCase()));
 const live=EV.filter(e=>e.st==='acc'&&e.d<e.tot);
 host.innerHTML=head(t('timT')(T0),t('timP'),`<button class="btn" data-act="inv">${t('invite')(T0)}</button>`)+
 `<section class="strip">${[[t('stTotal')(T0),EV.length],[t('stAcc'),cnt('acc')],[t('stSent'),cnt('sent')],[t('stExp'),cnt('exp')]].map(([l,n])=>`<div class="card stat"><div class="lbl">${l}</div><div class="num">${String(n).padStart(2,'0')}</div></div>`).join('')}</section>
 <div class="grid2 even">
  <section class="card"><div class="ph"><div><h2>${t('titleLbl')}</h2><p>${t('titleHint')}</p></div></div>
   <div class="tbody"><div class="titles" role="group" aria-label="${t('titleLbl')}">${[...TITLES,'custom'].map(x=>`<button type="button" class="fchip" data-title="${x}" aria-pressed="${k===x}">${x==='custom'?X.L('custom'):titleLbl(x)}</button>`).join('')}</div>
   ${k==='custom'?`<label><span>${t('customT')}</span><input id="tcust" maxlength="30" value="${esc(store.get('titleCustom',''))}" placeholder="${X.L('phCustom')}"></label>`:''}</div></section>
  <section class="card"><div class="ph"><div><h2>${t('liveNow')}</h2><p>${t('liveP')(live.length)}</p></div></div>
   <div class="live"><div class="agroup">${live.slice(0,5).map(e=>`<span class="avatar" title="${esc(e.n)}" style="background:${X.hueOf(e.n)};color:#fff">${esc(X.initials(e.n))}</span>`).join('')}${live.length>5?`<span class="avatar more">+${live.length-5}</span>`:''}</div>
   <small>${live.slice(0,3).map(e=>esc(e.n)).join(', ')}${live.length>3?` +${live.length-3}`:''}</small></div></section>
 </div>
 <section class="card"><div class="toolbar"><input type="search" id="tq" placeholder="${t('search')}" value="${esc(st.q)}" aria-label="${t('search')}">
  <div class="fchips" role="group">${['all','acc','sent','exp'].map(s=>`<button type="button" class="fchip" data-tf="${s}" aria-pressed="${st.f===s}">${s==='all'?t('all'):t(s)}<span class="n">${cnt(s)}</span></button>`).join('')}</div>
  <span class="tmeta">${t('results')(rows.length)}</span></div>
  ${rows.length?`<div class="tscroll"><table class="tbl"><thead><tr><th>${t('thPerson')}</th><th class="hide-sm">${t('thSess')}</th><th>${t('thInv')}</th><th class="hide-sm">${t('thProg2')}</th><th style="text-align:right">${t('thAct')}</th></tr></thead><tbody>
  ${rows.map(e=>`<tr><td><div class="person"><span class="avatar" style="background:${X.hueOf(e.n)};color:#fff">${esc(X.initials(e.n))}</span><div><b>${esc(e.n)}</b><small>${esc(e.e)}</small></div></div></td>
   <td class="hide-sm"><div class="schips">${e.ss.map(s=>X.sesi[s]?`<span class="schip">${esc(X.sesi[s].n)}</span>`:'').join('')}</div></td>
   <td><span class="pill p-${e.st}">${t(e.st)}</span></td><td class="hide-sm">${X.ticks(e.d,e.tot,20)}</td>
   <td><div class="rowbtns">${e.st!=='acc'?`<button class="mini" data-copyl="${e.i}">${t('copyLink')}</button><button class="mini pri" data-resend="${e.i}">${t('resend')}</button>`:''}</div></td></tr>`).join('')}
  </tbody></table></div>`:empty()}</section>`;
 const q=$('tq');q.addEventListener('input',()=>{st.q=q.value;pTim();const n=$('tq');n.focus();n.setSelectionRange(n.value.length,n.value.length)});
 const tc=$('tcust');if(tc)tc.addEventListener('change',()=>{store.set('titleCustom',tc.value.trim());pTim()});
}
const invLink=e=>location.href.split('#')[0]+'#undangan-'+seed(e.e+e.st)().toString(36).slice(2,10).toUpperCase();
const dlgInv=document.createElement('dialog');dlgInv.setAttribute('aria-labelledby','invT');document.body.appendChild(dlgInv);
function openInv(){
 let m='link';const T0=curTitle();
 dlgInv.innerHTML=`<form novalidate><div class="mh"><h3 id="invT">${t('invT')(T0)}</h3><button type="button" class="pillbtn" data-x>${X.L('close')}</button></div>
  <div class="mb"><label><span>${t('email')}</span><input id="ie" type="email" autocomplete="off" placeholder="${t('email')}"></label>
  <label><span>${t('name')}</span><input id="in" maxlength="60" autocomplete="off"></label>
  <div><span class="hint" style="display:block;margin-bottom:6px;color:#c3cad8;font-weight:500;font-size:13px">${t('session')}</span><div class="checks">${X.sesi.map((x,i)=>x.s==='final'?'':`<label class="check"><input type="checkbox" value="${i}">${esc(x.n)}</label>`).join('')}</div></div>
  <div><span class="hint" style="display:block;margin-bottom:6px;color:#c3cad8;font-weight:500;font-size:13px">${t('method')}</span><div class="seg" role="group"><button type="button" data-m="link" aria-pressed="true">${t('viaLink')}</button><button type="button" data-m="email" aria-pressed="false">${t('viaEmail')}</button></div></div>
  <p class="err" id="ierr" role="alert"></p></div>
  <div class="mf"><button type="button" class="btn ghost" data-x>${X.L('cancel')}</button><button class="btn" type="submit">${t('send')}</button></div></form>`;
 dlgInv.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>dlgInv.close());
 dlgInv.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{m=b.dataset.m;dlgInv.querySelectorAll('[data-m]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});
 dlgInv.querySelector('form').onsubmit=ev=>{ev.preventDefault();const e=$('ie').value.trim().toLowerCase(),ss=[...dlgInv.querySelectorAll('.checks input:checked')].map(c=>+c.value);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)){$('ierr').textContent=t('eEmail');$('ie').focus();return}
  if(!ss.length){$('ierr').textContent=t('eSess');return}
  const ex=EV.find(x=>x.e===e);if(ex&&ss.every(s=>ex.ss.includes(s))){$('ierr').textContent=t('eDup');return}
  const nm=$('in').value.trim()||e.split('@')[0].replace(/[._-]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
  if(ex){ex.ss=[...new Set([...ex.ss,...ss])]}else EV.unshift(X.mkE({n:nm,e,ss,st:'sent',d:0}));
  saveEV();dlgInv.close();pTim();
  const row=EV.find(x=>x.e===e);toast({type:'success',title:t('invited'),desc:t('invitedD')(e,m),action:m==='link'?{label:t('copyLink'),run:()=>copy(invLink(row),t('linkCopied'))}:null,ms:8000})};
 dlgInv.showModal();$('ie').focus();
}

/* ---------- Halaman: Hasil Penilaian ---------- */
const critScores=c=>c.cr||X.W.map(()=>0);
function rankList(sn){
 const list=X.cands.filter(c=>c.s===sn&&c.sc!=null).map(c=>{const cs=critScores(c);return{c,cs,w:c.sc}});
 const top=X.W.indexOf(Math.max(...X.W));
 list.sort((a,b)=>b.w-a.w||b.cs[top]-a.cs[top]);
 const tm=(store.get('settings',DEF)||{}).tie||'tie2';
 list.forEach((x,i)=>{const p=list[i-1];x.tie=!!(p&&p.w===x.w)||!!(list[i+1]&&list[i+1].w===x.w);x.r=tm!=='tie2'&&p&&p.w===x.w?p.r:i+1;x.shared=x.tie&&tm!=='tie2';x.tm=tm});
 return list;
}
function pHasil(){
 const ses=X.sesi[S.hasil.s]||X.sesi[0];if(!ses){host.innerHTML='';return}
 const m=sMeta(ses),fin=ses.s==='final',list=rankList(ses.n),max=Math.max(...list.map(x=>x.w),100),N=X.L('w');
 host.innerHTML=head(t('hasilT'),t('hasilP'),`<button class="btn ghost" data-act="editw">${X.L('setW')}</button><button class="btn" data-act="present">${t('present')}</button>`)+
 `<section class="card"><div class="toolbar"><select id="hs" aria-label="${t('session')}">${X.sesi.map((x,i)=>`<option value="${i}"${i===S.hasil.s?' selected':''}>${esc(x.n)}</option>`).join('')}</select>
  <span class="${fin?'badge-final':'badge-prov'}">${fin?t('fin'):t('prov')}</span>
  <span class="tmeta">${t('progressL')}: ${ses.d}/${ses.t}</span></div>
  <div class="ph" style="padding-bottom:6px"><div><h2>${t('visibility')}</h2><p>${t(m.vis==='priv'?'vPrivD':m.vis==='live'?'vLiveD':'vFinalD')}</p></div>
  <div class="seg" role="group" aria-label="${t('visibility')}">${['priv','live','final'].map(v=>`<button type="button" data-vis="${v}" aria-pressed="${m.vis===v}">${t(v==='priv'?'vPriv':v==='live'?'vLive':'vFinal')}</button>`).join('')}</div></div>
  ${list.length?`<div class="tscroll"><table class="tbl ranks"><thead><tr><th>${t('thRank')}</th><th>${t('thCand')}</th><th>${t('thScore')}</th><th class="hide-sm">${t('thCrit')}</th><th class="hide-sm">${t('thSub')}</th></tr></thead><tbody>
  ${list.map(x=>{const tot=ses.ev;return `<tr><td><div class="rk${x.r===1?' top':''}">${x.shared?'='+x.r:x.r}</div></td>
   <td><div class="person">${X.ppHTML(x.c,0)}<div><b>${esc(x.c.n)}</b><small>${X.L('t_'+x.c.t)}</small>${x.tie?`<small class="tie">${t('tieNote')(x.tm)}</small>`:''}</div></div></td>
   <td><span class="wscore">${nfx(x.w)}</span></td>
   <td class="hide-sm"><div class="crit" role="img" aria-label="${x.cs.map((v,i)=>`${N[i]} ${v}`).join(', ')}">${x.cs.map((v,i)=>`<i title="${N[i]} ${v}" style="height:${v*.3}px;background:${X.WC[i]}"></i>`).join('')}</div></td>
   <td class="hide-sm">${X.ticks(x.c.a||0,tot,16)}</td></tr>`}).join('')}</tbody></table></div>
  <div class="chips rleg">${N.map((n,i)=>`<span class="chip"><i style="background:${X.WC[i]}"></i>${n} ${X.W[i]}%</span>`).join('')}</div>`:`<div class="empty"><b>${t('noCand')}</b></div>`}
 </section>
 <section class="card"><div class="ph"><h2>${t('rulesT')}</h2></div><div class="rules">${['rule1','rule2','rule3','rule4'].map(k=>`<p>${t(k)}</p>`).join('')}</div></section>`;
 $('hs').addEventListener('change',e=>{S.hasil.s=+e.target.value;pHasil()});
}
const pres=document.createElement('div');pres.className='present';pres.hidden=true;pres.setAttribute('role','dialog');pres.setAttribute('aria-modal','true');document.body.appendChild(pres);
function openPresent(){
 drawPresent();pres.hidden=false;pres.querySelector('[data-x]').focus();document.getElementById('app').inert=true;
 try{pres.requestFullscreen&&pres.requestFullscreen().catch(()=>{})}catch(e){}
}
function drawPresent(){
 const ses=X.sesi[S.hasil.s]||X.sesi[0],fin=ses.s==='final',list=rankList(ses.n),max=Math.max(...list.map(x=>x.w),1),org=store.get('settings',DEF).org;
 const now=new Date().toLocaleTimeString(X.lang==='en'?'en-GB':'id-ID',{hour:'2-digit',minute:'2-digit'}).replace('.',':');
 pres.innerHTML=`<div class="top"><img src="data:image/png;base64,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" alt=""><div><small style="color:#7d889c">${esc(org)}</small><h2>${esc(ses.n)}</h2></div>
  <div class="meta"><span class="${fin?'badge-final':'badge-prov'}">${fin?t('fin'):t('prov')}</span><span>${t('progressL')} ${ses.d}/${ses.t}</span><button type="button" class="pillbtn" data-x>${t('exit')}</button></div></div>
  <div class="rows">${list.slice(0,8).map(x=>`<div class="row"><span class="n">${x.shared?'='+x.r:x.r}</span>${X.ppHTML(x.c,0)}<div><b>${esc(x.c.n)}</b><div class="barp"><i style="width:${(x.w/max*100).toFixed(1)}%"></i></div></div><span class="s">${nfx(x.w)}</span></div>`).join('')||`<div class="empty"><b>${t('noCand')}</b></div>`}</div>
  <div class="foot"><span>${t('lastUpd')} ${now}</span><span>${t('confid')}</span><span>chooseX</span></div>`;
 pres.setAttribute('aria-label',`${t('present')}, ${ses.n}`);pres.querySelector('[data-x]').onclick=closePresent;
}
function closePresent(){if(pres.hidden)return;pres.hidden=true;document.getElementById('app').inert=false;setTimeout(presFocus,60);try{document.fullscreenElement&&document.exitFullscreen()}catch(e){}}
addEventListener('keydown',e=>{if(e.key==='Escape'&&!pres.hidden)closePresent()});
const presFocus=()=>{const b=host.querySelector('[data-act=present]');if(b&&pres.hidden)b.focus({preventScroll:true})};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement){closePresent();presFocus()}});

/* ---------- Halaman: Laporan ---------- */
function pLap(){
 const inc=store.get('repInc',['score','rank','crit','prog']);
 host.innerHTML=head(t('lapT'),t('lapP'))+
 `<div class="grid2"><section class="card"><div class="ph"><h2>${t('repNew')}</h2></div><form class="rform" id="rf" novalidate>
  <label><span>${t('session')}</span><select id="rs">${X.sesi.map((x,i)=>`<option value="${i}">${esc(x.n)}</option>`).join('')}</select></label>
  <div><span class="hint" style="display:block;margin-bottom:6px;color:#c3cad8;font-weight:500;font-size:13px">${t('fmt')}</span><div class="seg" role="group" aria-label="${t('fmt')}"><button type="button" data-fmt="pdf" aria-pressed="${S.lapFmt==='pdf'}">PDF</button><button type="button" data-fmt="xls" aria-pressed="${S.lapFmt==='xls'}">Excel</button></div></div>
  <div><span class="hint" style="display:block;margin-bottom:6px;color:#c3cad8;font-weight:500;font-size:13px">${t('include')}</span><div class="checks">${[['score','iScore'],['rank','iRank'],['crit','iCrit'],['prog','iProg'],['audit','iAudit']].map(([k,l])=>`<label class="check"><input type="checkbox" value="${k}"${inc.includes(k)?' checked':''}>${t(l)}</label>`).join('')}</div></div>
  <div id="rprog" hidden><div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="${t('genning')}"><i></i></div><small class="hint">${t('genning')}</small></div>
  <p class="err" id="rerr" role="alert"></p>
  <div><button class="btn" type="submit">${t('gen')}</button></div></form></section>
 <section class="card"><div class="ph"><h2>${t('history')}</h2></div>${REP.length?`<ul class="rlist">${REP.map((r,i)=>`<li><span class="fmt ${r.f}">${r.f==='pdf'?'PDF':'XLSX'}</span><div><b>${esc(r.n)}</b><small>${X.fD(new Date(r.at))}, ${r.inc.map(k=>t({score:'iScore',rank:'iRank',crit:'iCrit',prog:'iProg',audit:'iAudit'}[k])).join(', ')}</small></div><button class="mini" data-dl="${i}">${t('dl')}</button></li>`).join('')}</ul>`:`<div class="empty"><b>${t('repEmpty')}</b>${t('repEmptyP')}</div>`}</section></div>`;
 $('rf').addEventListener('submit',e=>{e.preventDefault();const sel=[...document.querySelectorAll('#rf .checks input:checked')].map(c=>c.value);
  if(!sel.length){$('rerr').textContent=t('eInc');return}$('rerr').textContent='';store.set('repInc',sel);
  const si=+$('rs').value,bar=document.querySelector('#rprog i'),pb=document.querySelector('#rprog .progress');$('rprog').hidden=false;let p=0;
  const btn=e.target.querySelector('button[type=submit]');btn.disabled=true;
  const tm=setInterval(()=>{p+=8+Math.random()*14;if(p>=100){p=100;clearInterval(tm);
   REP.unshift({n:`${X.sesi[si].n} ${new Date().toLocaleDateString('en-CA')}`,s:si,f:S.lapFmt,inc:sel,at:Date.now()});REP.splice(12);store.set('reports',REP);
   toast({type:'success',title:t('repDone'),desc:REP[0].n});pLap();return}
   bar.style.width=p+'%';pb.setAttribute('aria-valuenow',Math.round(p))},120)});
}
function download(i){
 const r=REP[i];if(r.f==='pdf'){toast({title:t('pdfLater'),desc:r.n});return}
 const ses=X.sesi[r.s]||X.sesi[0],list=rankList(ses.n),N=X.L('w');
 /* Nama yang diawali tanda rumus tidak boleh dijalankan Excel */
 const safe=s=>/^[=+\-@\t\r]/.test(s)?"'"+s:s;
 const rows=[[t('thRank'),t('thCand'),X.L('cType'),t('thScore'),...N.map((n,i)=>`${n} (${X.W[i]}%)`)]];
 list.forEach(x=>rows.push([x.shared?`${x.r} (${t('sharedRank')})`:x.r,safe(x.c.n),X.L('t_'+x.c.t),nfx(x.w),...x.cs]));
 if(r.inc.includes('prog'))rows.push([],[t('progressL'),`${ses.d}/${ses.t}`]);
 const csv='\uFEFF'+rows.map(rw=>rw.map(v=>{const s=String(v);return /[",;\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s}).join(';')).join('\r\n');
 try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download=r.n.replace(/[^\w\- ]+/g,'').trim()+'.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);}catch(e){toast({type:'error',title:t('dlFail')})}
}

/* ---------- Halaman: Audit ---------- */
function pAud(){
 const st=S.aud,types=['score','submit','perm','session','final'],tl={score:'tScore',submit:'tSubmit',perm:'tPerm',session:'tSession',final:'tFinal'};
 const rows=AUD.filter(a=>(st.f==='all'||a[4]===st.f)&&(a[3]+a[5]+a[6][X.lang]+a[7][X.lang]).toLowerCase().includes(st.q.toLowerCase()));
 const days=[...new Set(rows.map(a=>a[0]))];
 const dayLbl=d=>d===0?t('today'):d===1?t('yesterday'):X.fD(new Date(Date.now()-d*864e5));
 host.innerHTML=head(t('audT'),t('audP'))+
 `<section class="card"><div class="toolbar"><input type="search" id="aq" placeholder="${t('search')}" value="${esc(st.q)}" aria-label="${t('search')}">
  <div class="fchips" role="group">${['all',...types].map(k=>`<button type="button" class="fchip" data-af="${k}" aria-pressed="${st.f===k}">${k==='all'?t('all'):t(tl[k])}<span class="n">${k==='all'?AUD.length:AUD.filter(a=>a[4]===k).length}</span></button>`).join('')}</div>
  <span class="tmeta">${t('results')(rows.length)}</span></div>
  ${rows.length?days.map(d=>`<div class="tday"><h3>${dayLbl(d)}</h3><ol class="tl">${rows.filter(a=>a[0]===d).map(a=>`<li><span class="avatar" style="background:${X.hueOf(a[3])};color:#fff">${a[2]}</span><div><p><b>${esc(a[3])}</b> ${esc(a[6][X.lang])}<span class="ttag tg-${a[4]}">${t(tl[a[4]])}</span></p><div class="det">${esc(a[5])}</div><div class="det">${esc(a[7][X.lang])}</div></div><time>${a[1]}</time></li>`).join('')}</ol></div>`).join(''):empty()}
 </section>`;
 const q=$('aq');q.addEventListener('input',()=>{st.q=q.value;pAud();const n=$('aq');n.focus();n.setSelectionRange(n.value.length,n.value.length)});
}

/* ---------- Halaman: Pengaturan ---------- */
const DEF={org:'Tim Operasional',tz:'Asia/Jakarta',scale:100,dec:2,tie:'tie2',vis:'live',auto:true,login:true,exp:24,tfa:true,reopen:true,nSubmit:true,nDue:true,nInv:false,nSync:true};
let SET={...DEF,...store.get('settings',{})};
const SWL={auto:'sAuto',login:'sLogin',tfa:'s2fa',reopen:'sReopen'},STL={scale:'sScale',dec:'sDec',exp:'sExp'};
const sw=(k,lock)=>`<button type="button" class="switch" role="switch" data-sw="${k}" aria-checked="${lock||!!SET[k]}"${lock?' disabled':''} aria-label="${t(SWL[k]||k)}"></button>`;
const stepper=(k,min,max)=>`<span class="stepper"><button type="button" data-st="${k}" data-d="-1" aria-label="${t('dec')} ${t(STL[k])}">\u2212</button><input type="number" id="set-${k}" min="${min}" max="${max}" value="${SET[k]}" inputmode="numeric" data-sti="${k}" aria-label="${t(STL[k])}"><button type="button" data-st="${k}" data-d="1" aria-label="${t('inc')} ${t(STL[k])}">+</button></span>`;
const srow=(l,d,ctl)=>`<div class="srow"><div><b>${t(l)}</b><small>${t(d)}</small></div><div>${ctl}</div></div>`;
const LIM={scale:[10,1000],dec:[0,3],exp:[1,168]};
function pSet(){
 const tab=S.set.tab,tabs=[['gen','tabGen'],['score','tabScore'],['sec','tabSec'],['notif','tabNotif']];
 const body={
  gen:srow('sOrg','sOrgD',`<input id="set-org" aria-label="${t('sOrg')}" maxlength="60" value="${esc(SET.org)}">`)+
   srow('sLang','sLangD',`<div class="seg" role="group"><button type="button" data-lang2="id" aria-pressed="${X.lang==='id'}">Indonesia</button><button type="button" data-lang2="en" aria-pressed="${X.lang==='en'}">English</button></div>`)+
   srow('sTz','sTzD',`<select id="set-tz" aria-label="${t('sTz')}">${['Asia/Jakarta','Asia/Makassar','Asia/Jayapura'].map(z=>`<option${SET.tz===z?' selected':''}>${z}</option>`).join('')}</select>`),
  score:srow('sScale','sScaleD',stepper('scale',10,1000))+srow('sDec','sDecD',stepper('dec',0,3))+
   srow('sTie','sTieD',`<select id="set-tie" aria-label="${t('sTie')}">${['tie1','tie2','tie3'].map(v=>`<option value="${v}"${SET.tie===v?' selected':''}>${t(v)}</option>`).join('')}</select>`)+
   srow('sVis','sVisD',`<select id="set-vis" aria-label="${t('sVis')}">${[['priv','vPriv'],['live','vLive'],['final','vFinal']].map(([v,l])=>`<option value="${v}"${SET.vis===v?' selected':''}>${t(l)}</option>`).join('')}</select>`)+
   srow('sAuto','sAutoD',sw('auto')),
  sec:srow('sLogin','sLoginD',sw('login',true))+srow('sExp','sExpD',stepper('exp',1,168))+srow('s2fa','s2faD',sw('tfa'))+srow('sReopen','sReopenD',sw('reopen')),
  notif:srow('nSubmit','nSubmitD',sw('nSubmit'))+srow('nDue','nDueD',sw('nDue'))+srow('nInv','nInvD',sw('nInv'))+srow('nSync','nSyncD',sw('nSync'))
 };
 host.innerHTML=head(t('setT'),t('setP'))+
 `<section class="card"><div class="tabs" role="tablist">${tabs.map(([k,l])=>`<button type="button" role="tab" id="tab-${k}" aria-controls="panel" aria-selected="${tab===k}" tabindex="${tab===k?0:-1}" data-tab="${k}">${t(l)}</button>`).join('')}</div>
  <div class="spanel" id="panel" role="tabpanel" aria-labelledby="tab-${tab}">${body[tab]}</div>
  <div class="sfoot"><button type="button" class="btn ghost" data-act="sreset">${t('reset')}</button><button type="button" class="btn" data-act="ssave">${t('save')}</button></div></section>`;
 const bind=(id,k,num)=>{const el=$(id);if(el)el.addEventListener('change',()=>{SET[k]=num?+el.value:el.value})};
 bind('set-org','org');bind('set-tz','tz');bind('set-tie','tie');bind('set-vis','vis');
 host.querySelectorAll('[data-sti]').forEach(el=>el.addEventListener('change',()=>{const k=el.dataset.sti,[a,b]=LIM[k];const v=Math.max(a,Math.min(b,parseInt(el.value,10)||a));SET[k]=v;el.value=v}));
}
const tabKeys=['gen','score','sec','notif'];

/* ---------- Router + event delegation ---------- */
const PAGES={sesi:[pSesi,'sesiT'],kandidat:[pKand,'kandT'],tim:[pTim,null],hasil:[pHasil,'hasilT'],laporan:[pLap,'lapT'],audit:[pAud,'audT'],pengaturan:[pSet,'setT']};
const route=()=>{const h=location.hash.slice(1);return PAGES[h]?h:'beranda'};
function render(){
 const r=route(),menu=X.L('menu'),idx=['beranda',...Object.keys(PAGES)].indexOf(r);
 document.querySelectorAll('#nav a').forEach(a=>{const on=a.getAttribute('href')==='#'+r;a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 $('crumbB').textContent=menu[idx]||menu[0];
 document.title='chooseX - '+(r==='beranda'?X.L('title'):menu[idx]);
 dash.hidden=r!=='beranda';host.hidden=r==='beranda';
 if(r!=='beranda')PAGES[r][0]();
}
let lastR=route();
addEventListener('hashchange',()=>{const r=route();render();if(r!==lastR){scrollTo(0,0);lastR=r;document.getElementById('app').classList.remove('open')}});
/* Halaman digambar ulang setelah aksi, jadi fokus keyboard dikembalikan ke tombol yang sama */
let refT=0;
const refocus=b=>{if(document.activeElement!==document.body||document.querySelector('dialog[open]')||!pres.hidden)return;
 const s=Object.entries(b.dataset).map(([k,v])=>`[data-${k}="${CSS.escape(v)}"]`).join('');const n=s&&host.querySelector('button'+s);if(n)n.focus({preventScroll:true})};
host.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;clearTimeout(refT);refT=setTimeout(()=>refocus(b));
 if(d.act==='new')X.newSession();
 else if(d.act==='addc')X.addCand();
 else if(d.act==='inv')openInv();
 else if(d.act==='present')openPresent();
 else if(d.act==='editw')X.editW();
 else if(d.act==='ssave'){const o=$('set-org');if(o)SET.org=o.value.trim()||DEF.org;store.set('settings',SET);X.redraw();toast({type:'success',title:t('savedS')})}
 else if(d.act==='sreset'){SET={...DEF};store.set('settings',SET);X.redraw();pSet();toast({title:t('resetS')})}
 else if(d.f){S.sesi.f=d.f;pSesi()}
 else if(d.sv){S.sesi.v=d.sv;pSesi()}
 else if(d.mv){moveS(+d.mv,d.to)}
 else if(d.sort){const s=S.sesi.sort;s.d=s.k===d.sort?-s.d:1;s.k=d.sort;pSesi()}
 else if(d.det)X.openS(+d.det);
 else if(d.code)openCode(+d.code);
 else if(d.tg){const x=X.sesi[+d.tg];x.s=x.s==='on'?'pause':'on';X.redraw();pSesi();toast({type:'success',title:t(x.s==='on'?'activated':'paused'),desc:x.n})}
 else if(d.ty){S.kand.ty=d.ty;pKand()}
 else if(d.title){store.set('title',d.title);pTim()}
 else if(d.tf){S.tim.f=d.tf;pTim()}
 else if(d.resend){const ev=EV[+d.resend];ev.st='sent';saveEV();pTim();toast({type:'success',title:t('resent'),desc:ev.e})}
 else if(d.copyl)copy(invLink(EV[+d.copyl]),t('linkCopied'));
 else if(d.vis){sMeta(X.sesi[S.hasil.s]).vis=d.vis;pHasil()}
 else if(d.fmt){S.lapFmt=d.fmt;host.querySelectorAll('[data-fmt]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))}
 else if(d.dl)download(+d.dl);
 else if(d.af){S.aud.f=d.af;pAud()}
 else if(d.tab){S.set.tab=d.tab;pSet();$('tab-'+d.tab).focus()}
 else if(d.lang2){const l=document.querySelector(`.lang button[data-l="${d.lang2}"]`);if(l)l.click()}
 else if(d.sw){SET[d.sw]=!SET[d.sw];b.setAttribute('aria-checked',String(SET[d.sw]))}
 else if(d.st){const k=d.st,[a,c]=LIM[k];SET[k]=Math.max(a,Math.min(c,SET[k]+(+d.d)*(e.shiftKey?5:1)));$('set-'+k).value=SET[k]}
});
host.addEventListener('keydown',e=>{const tb=e.target.closest('[role=tab]');if(!tb)return;const i=tabKeys.indexOf(tb.dataset.tab);let n=null;
 if(e.key==='ArrowRight')n=(i+1)%4;else if(e.key==='ArrowLeft')n=(i+3)%4;else if(e.key==='Home')n=0;else if(e.key==='End')n=3;
 if(n!=null){e.preventDefault();S.set.tab=tabKeys[n];pSet();$('tab-'+tabKeys[n]).focus()}});
['dlg','dlgC','dlgS','dlgW'].forEach(id=>{const d=$(id);if(d)d.addEventListener('close',()=>{if(route()!=='beranda')render()})});
/* Label sel tabel untuk tampilan kartu di HP */
const label=()=>host.querySelectorAll('table.tbl').forEach(tb=>{const hs=[...tb.querySelectorAll('thead th')].map(th=>((th.querySelector('.sort')||{}).firstChild||th).textContent.trim());
 tb.querySelectorAll('tbody tr').forEach(tr=>[...tr.children].forEach((td,i)=>{if(hs[i])td.dataset.l=hs[i]}))});
new MutationObserver(label).observe(host,{childList:true,subtree:true});
/* Navigasi bawah untuk HP */
const BN=[['beranda',0],['sesi',1],['hasil',4],['tim',3]];
const bnav=document.createElement('nav');bnav.className='bnav';bnav.setAttribute('aria-label','Navigasi cepat');document.body.appendChild(bnav);
const drawBnav=()=>{bnav.setAttribute('aria-label',X.lang==='en'?'Quick navigation':'Navigasi cepat');const m=X.L('menu'),r=route(),short={id:['Beranda','Sesi','Hasil','Tim'],en:['Home','Sessions','Results','Team']}[X.lang==='en'?'en':'id'];
 bnav.innerHTML=BN.map(([h],i)=>`<a href="#${h}"${r===h?' class="on" aria-current="page"':''}>${short[i]}</a>`).join('')+`<button type="button" class="${['beranda','sesi','hasil','tim'].includes(r)?'':'on'}" data-more>${X.lang==='en'?'More':'Lainnya'}</button>`;
 bnav.querySelector('[data-more]').onclick=()=>document.getElementById('app').classList.add('open')};
const render0=render;
window.CXpages={render:()=>{render0();drawBnav();if(!pres.hidden){drawPresent();pres.querySelector('[data-x]').focus()}}};
addEventListener('hashchange',drawBnav);
drawBnav();
X.redraw();
render();
}
