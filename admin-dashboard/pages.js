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
 timT:t=>`Tim ${t}`,timP:'Undang penilai dan pantau siapa saja yang sudah bergabung',
 hasilT:'Hasil Penilaian',hasilP:'Peringkat berbobot yang dihitung di server dari skor yang sah',
 lapT:'Laporan',lapP:'Buat laporan PDF atau Excel berisi skor, peringkat, kriteria, dan progres',
 audT:'Audit',audP:'Jejak perubahan skor, pengajuan, izin, sesi, dan finalisasi',
 setT:'Pengaturan',setP:'Atur organisasi, aturan penilaian, keamanan, dan notifikasi',setPL:'Atur organisasi, aturan penilaian, dan keamanan, tersimpan di server untuk semua admin',
 impB:'Impor CSV',more:n=>`Tampilkan lagi, tersisa ${n}`,search:'Cari',all:'Semua',allS:'Semua sesi',results:n=>`${n} hasil`,
 thCode:'Kode sesi',thEval:'Penilai',thAct:'Aksi',detail:'Detail',codeB:'Kode & QR',activate:'Aktifkan',pauseB:'Jeda',locked:'Terkunci',
 emptyT:'Tidak ada yang cocok',emptyP:'Ubah kata kunci atau filter untuk melihat data lain',noSes:'Belum ada sesi',noSesP:'Buat sesi lebih dulu di halaman Sesi Penilaian',noAct:'Belum ada aktivitas',noActP:'Perubahan sesi, undangan, dan penilaian akan tercatat di sini',codeNew:'Belum dibuka',
 codeT:'Kode Sesi',validUntil:'Berlaku sampai',status:'Status',active:'Aktif',revoked:'Dicabut',copy:'Salin kode',revoke:'Cabut & buat baru',
 qrNote:'QR hanya membuka halaman masuk. Penilai tetap harus login dan terdaftar di sesi ini',qrDemo:'Di simulasi, QR ini langsung membuka aplikasi penilai dengan data contoh',copied:'Kode disalin',copyFail:'Tidak bisa menyalin otomatis, salin manual kodenya',
 revokedT:'Kode lama dicabut',revokedD:(c,h)=>`Kode baru ${c} berlaku ${h} jam`,activated:'Sesi diaktifkan',paused:'Sesi dijeda',vTable:'Tabel',vBoard:'Papan',vA:'Tampilan',boardA:'Papan status sesi, seret kartu untuk mengubah status',emptyCol:'Seret sesi ke sini',emptyColT:'Belum ada sesi',dueL:'Tenggat',evL:n=>`${n} penilai`,lockT:'Sesi final terkunci',lockD:'Membuka ulang butuh izin admin dan tercatat di audit',noDraft:'Sesi sudah punya pengajuan, jadi tidak bisa kembali ke draf',toDraft:'Sesi dikembalikan ke draf',finVia:'Finalisasi dilakukan dengan menggeser tombol di jendela detail',moveTo:'Pindahkan ke',finB:'Finalkan',qrFail:'QR belum bisa dimuat, periksa koneksi internet',
 evalBy:(a,b)=>`Dinilai ${a} dari ${b} penilai`,type:'Jenis',
 titleLbl:'Sebutan penilai',titleHint:'Sebutan hanya mengubah label di seluruh aplikasi, tidak mengubah hak akses',customT:'Sebutan kustom',
 invite:t=>`Undang ${t}`,stTotal:t=>`Total ${t}`,stAcc:'Undangan diterima',stSent:'Menunggu jawaban',stExp:'Kedaluwarsa',
 liveNow:'Sedang menilai sekarang',liveP:n=>`${n} orang aktif dalam 10 menit terakhir`,
 thPerson:'Nama',thSess:'Sesi',thInv:'Undangan',thProg2:'Tugas selesai',acc:'Diterima',sent:'Terkirim',exp:'Kedaluwarsa',
 resend:'Kirim ulang',copyLink:'Salin tautan',
 invT:t=>`Undang ${t}`,invB:'Undang',noEvT:'Belum ada penilai',noEvP:'Undang penilai lewat email, WhatsApp, atau tautan, lalu status mereka muncul di sini',invNoS:'Undangan selalu terhubung ke satu sesi, jadi buat sesi dulu',emailQ:'Email penilai',emailPh:'nama@email.com',forS:'Untuk sesi',dEmail:'Kami kirim langsung ke emailnya',dWa:'Pesan sudah terisi, kamu yang kirim',dLink:'Salin lalu bagikan sendiri',invMore:'Undang penilai lain',invLater:'Penilai sudah bisa bergabung, tetapi baru bisa menilai setelah sesi diaktifkan',mailT:'Undangan Terkirim',email:'Email',name:'Nama (opsional)',method:'Cara undang',viaLink:'Tautan',viaEmail:'Email',
 eEmail:'Masukkan email yang valid',eSess:'Pilih minimal satu sesi',eDup:'Email ini sudah diundang ke sesi tersebut',
 send:'Buat undangan',sendE:'Kirim email',sending:'Memproses',invAgain:'Kirim Ulang Undangan',invReady:'Undangan Siap',
 viaWa:'WhatsApp',phone:'Nomor WhatsApp (opsional)',phoneH:'Kosongkan untuk memilih kontak di WhatsApp',ePhone:'Nomor WhatsApp belum benar, contoh 0812 3456 7890',
 emailH:'Penilai harus masuk dengan email ini',againH:'Tautan lama tidak berlaku lagi setelah undangan baru dibuat',
 openWa:'Buka WhatsApp',copyMsg:'Salin pesan',copiedS:'Tersalin',msgL:'Pesan undangan',
 mailOk:e=>`Email undangan sudah dikirim ke ${e}`,mailDemo:'Mode contoh, email tidak benar-benar dikirim',
 waNote:'Pesan sudah terisi, tinggal tekan kirim di WhatsApp',linkNote:'Bagikan pesan atau tautan ini ke penilai',
 mailErr:{EMAIL_NOT_CONFIGURED:'Email belum terkirim karena layanan email belum dipasang, kirim lewat WhatsApp atau salin tautannya',INVITE_LIMIT:'Email belum terkirim karena batas kirim hari ini sudah tercapai, kirim lewat WhatsApp atau salin tautannya',other:'Email belum terkirim, kirim lewat WhatsApp atau salin tautannya'},
 invMsg:(n,o,r,ss,l,e)=>`Halo ${n},\n\n${o} mengundang kamu menjadi ${r} di sesi ${ss.join(', ')}\n\nBuka tautan ini untuk mulai menilai:\n${l}\n\nMasuk atau daftar dengan email ${e}, tautan berlaku 7 hari`,
 session:'Sesi',prov:'Hasil sementara',fin:'Hasil final',visibility:'Visibilitas hasil',vPriv:'Privat',vLive:'Langsung',vFinal:'Final saja',
 vPrivD:'Hanya admin dan pengguna berwenang',vLiveD:'Hasil sementara terlihat oleh penonton yang diizinkan, penilai baru melihatnya setelah final',visOk:'Visibilitas hasil disimpan',vFinalD:'Hasil dipublikasikan setelah finalisasi',
 present:'Mode presentasi',thRank:'Peringkat',thCand:'Kandidat',thScore:'Skor berbobot',thCrit:'Per kriteria',thSub:'Pengajuan',
 tieNote:m=>m==='tie1'?'Seri, peringkat bersama':m==='tie3'?'Seri, menunggu keputusan admin':'Seri, dipisah kriteria berbobot tertinggi',sharedRank:'Peringkat bersama',
 rulesT:'Aturan perhitungan',
 rule1:'Skor tiap penilai dihitung berbobot, jumlah (skor kriteria x bobot) dibagi 100, dan total bobot wajib 100%',
 rule2:'Skor akhir adalah rata-rata skor berbobot dari penilai yang sudah mengajukan, dengan bobot penilai sama',
 rule3:n=>`${n===2?'Skor dan peringkat memakai 2 desimal':`Skor ditampilkan dengan ${n} desimal, sedangkan peringkat selalu dihitung dari 2 desimal`}, dan skor yang sama mengikuti aturan peringkat seri di Pengaturan`,
 rule4:'Penilaian yang belum lengkap tidak dihitung sebagai final',
 noCand:'Belum ada kandidat di sesi ini',lastUpd:'Terakhir diperbarui',progressL:'Progres pengajuan',exit:'Keluar',
 confid:'Identitas dan skor tiap penilai tidak ditampilkan',
 repNew:'Buat laporan baru',fmt:'Format',include:'Isi laporan',iScore:'Skor',iRank:'Peringkat',iCrit:'Kriteria & bobot',iProg:'Progres penilaian',iAudit:'Ringkasan audit',
 gen:'Buat laporan',genning:'Membuat laporan',history:'Riwayat laporan',dl:'Unduh',eInc:'Pilih minimal satu isi laporan',
 repDone:'Laporan siap',rTitle:'Laporan Penilaian',rMade:(d,h)=>`Dibuat ${d} pukul ${h}`,rPage:(a,b)=>`Halaman ${a} dari ${b}`,rOf:'dari',rProvNote:'Belum final, angka masih bisa berubah',rScoreT:'Skor per kriteria',rWeight:'Bobot',rCrit:'Kriteria',rTime:'Waktu',rWho:'Pelaku',rWhat:'Kegiatan',rNoAudit:'Belum ada catatan audit untuk sesi ini',rTask:'Penilaian selesai',rObj:'Kandidat dinilai penuh',dlOk:'Laporan diunduh',
 liveSt:'Status sesi',prev:'Sebelumnya',next:'Berikutnya',pageOf:(a,b)=>`Halaman ${a} dari ${b}`,dlFail:'Laporan gagal dibuat, coba lagi',
 repEmpty:'Belum ada laporan',repEmptyP:'Laporan yang kamu buat akan muncul di sini',
 tScore:'Skor',tSubmit:'Pengajuan',tPerm:'Izin',tSession:'Sesi',tFinal:'Finalisasi',today:'Hari ini',yesterday:'Kemarin',
 tabGen:'Umum',tabScore:'Penilaian',tabSec:'Keamanan',tabNotif:'Notifikasi',save:'Simpan perubahan',reset:'Kembalikan',savedS:'Pengaturan disimpan',resetS:'Pengaturan dikembalikan',
 sOrg:'Nama organisasi',sOrgD:'Tampil di laporan dan mode presentasi',sLang:'Bahasa antarmuka',sLangD:'Bisa juga diganti dari tombol ID / EN di kanan atas',
 sOrgE:'Nama organisasi minimal 2 karakter',sTzL:'Dipakai untuk jam di riwayat aktivitas',sScaleL:'Berlaku untuk sesi baru, skor di luar 0 sampai batas ini ditolak server',sTieL:'Cara memisahkan kandidat dengan skor sama, berlaku untuk semua sesi yang belum final',
 sTz:'Zona waktu',sTzD:'Dipakai untuk tenggat dan riwayat',
 sScale:'Skala skor maksimum',sScaleD:'Skor di luar 0 sampai batas ini ditolak',sDec:'Desimal pembulatan',sDecD:'Mengubah skor yang tampil, peringkat tetap dihitung dari 2 desimal',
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
 timT:t=>`${t} Team`,timP:'Invite evaluators and see who has joined',
 hasilT:'Results',hasilP:'Weighted rankings calculated on the server from valid scores',
 lapT:'Reports',lapP:'Create PDF or Excel reports with scores, rankings, criteria, and progress',
 audT:'Audit',audP:'Trail of score changes, submissions, permissions, sessions, and finalization',
 setT:'Settings',setP:'Configure organization, scoring rules, security, and notifications',setPL:'Configure organization, scoring rules, and security, saved on the server for every admin',
 impB:'Import CSV',more:n=>`Show more, ${n} left`,search:'Search',all:'All',allS:'All sessions',results:n=>`${n} results`,
 thCode:'Session code',thEval:'Evaluators',thAct:'Actions',detail:'Details',codeB:'Code & QR',activate:'Activate',pauseB:'Pause',locked:'Locked',
 emptyT:'Nothing matches',emptyP:'Change the keyword or filter to see other data',noSes:'No sessions yet',noSesP:'Create a session first on the Evaluation Sessions page',noAct:'No activity yet',noActP:'Session changes, invitations, and evaluations will be recorded here',codeNew:'Not opened yet',
 codeT:'Session Code',validUntil:'Valid until',status:'Status',active:'Active',revoked:'Revoked',copy:'Copy code',revoke:'Revoke and renew',
 qrNote:'The QR only opens the sign-in page. Evaluators must still sign in and be assigned to this session',qrDemo:'In the simulation, this QR opens the evaluator app with sample data',copied:'Code copied',copyFail:'Could not copy automatically, copy the code manually',
 revokedT:'Old code revoked',revokedD:(c,h)=>`New code ${c} is valid for ${h} hours`,activated:'Session activated',paused:'Session paused',vTable:'Table',vBoard:'Board',vA:'View',boardA:'Session status board, drag a card to change its status',emptyCol:'Drag a session here',emptyColT:'No sessions yet',dueL:'Deadline',evL:n=>`${n} evaluators`,lockT:'Final sessions are locked',lockD:'Reopening needs admin permission and is recorded in the audit log',noDraft:'This session already has submissions, so it cannot go back to draft',toDraft:'Session moved back to draft',finVia:'Finalize by sliding the button in the detail window',moveTo:'Move to',finB:'Finalize',qrFail:'The QR could not load, check your internet connection',
 evalBy:(a,b)=>`Scored by ${a} of ${b} evaluators`,type:'Type',
 titleLbl:'Evaluator title',titleHint:'The title only changes labels across the app, not permissions',customT:'Custom title',
 invite:t=>`Invite ${t}`,stTotal:t=>`Total ${t}s`,stAcc:'Invitations accepted',stSent:'Awaiting reply',stExp:'Expired',
 liveNow:'Scoring right now',liveP:n=>`${n} people active in the last 10 minutes`,
 thPerson:'Name',thSess:'Sessions',thInv:'Invitation',thProg2:'Tasks done',acc:'Accepted',sent:'Sent',exp:'Expired',
 resend:'Resend',copyLink:'Copy link',
 invT:t=>`Invite ${t}`,invB:'Invite',noEvT:'No evaluators yet',noEvP:'Invite evaluators by email, WhatsApp, or link, then track their status here',invNoS:'Every invitation belongs to a session, so create a session first',emailQ:'Evaluator email',emailPh:'name@email.com',forS:'For session',dEmail:'We send it straight to their inbox',dWa:'The message is ready, you send it',dLink:'Copy it and share it yourself',invMore:'Invite another evaluator',invLater:'Evaluators can join now, but can only score once the session is active',mailT:'Invitation Sent',email:'Email',name:'Name (optional)',method:'Invite by',viaLink:'Link',viaEmail:'Email',
 eEmail:'Enter a valid email',eSess:'Choose at least one session',eDup:'This email is already invited to that session',
 send:'Create invitation',sendE:'Send email',sending:'Working',invAgain:'Resend Invitation',invReady:'Invitation Ready',
 viaWa:'WhatsApp',phone:'WhatsApp number (optional)',phoneH:'Leave empty to pick a contact in WhatsApp',ePhone:'That WhatsApp number does not look right, for example +62 812 3456 7890',
 emailH:'The evaluator must log in with this email',againH:'The old link stops working once a new invitation is created',
 openWa:'Open WhatsApp',copyMsg:'Copy message',copiedS:'Copied',msgL:'Invitation message',
 mailOk:e=>`Invitation email sent to ${e}`,mailDemo:'Sample mode, no email is actually sent',
 waNote:'The message is filled in, just press send in WhatsApp',linkNote:'Share this message or link with the evaluator',
 mailErr:{EMAIL_NOT_CONFIGURED:'The email was not sent because the email service is not set up yet, use WhatsApp or copy the link',INVITE_LIMIT:'The email was not sent because the daily limit was reached, use WhatsApp or copy the link',other:'The email was not sent, use WhatsApp or copy the link'},
 invMsg:(n,o,r,ss,l,e)=>`Hello ${n},\n\n${o} invited you as ${r} for ${ss.join(', ')}\n\nOpen this link to start evaluating:\n${l}\n\nLog in or sign up with ${e}, the link is valid for 7 days`,
 session:'Session',prov:'Provisional results',fin:'Final results',visibility:'Result visibility',vPriv:'Private',vLive:'Live',vFinal:'Final only',
 vPrivD:'Only admins and authorized users',vLiveD:'Provisional results visible to permitted viewers, evaluators see them once final',visOk:'Result visibility saved',vFinalD:'Results published after finalization',
 present:'Presentation mode',thRank:'Rank',thCand:'Candidate',thScore:'Weighted score',thCrit:'Per criterion',thSub:'Submissions',
 tieNote:m=>m==='tie1'?'Tied, shared rank':m==='tie3'?'Tied, awaiting an admin decision':'Tied, separated by the highest-weight criterion',sharedRank:'Shared rank',
 rulesT:'Calculation rules',
 rule1:'Each evaluator score is weighted, the sum of (criterion score x weight) divided by 100, and weights must total 100%',
 rule2:'The final score averages the weighted scores of evaluators who submitted, with equal evaluator weights',
 rule3:n=>`${n===2?'Scores and rankings use 2 decimals':`Scores are shown with ${n} decimal${n===1?'':'s'}, while rankings always use 2 decimals`}, and equal scores follow the tie rule set in Settings`,
 rule4:'Incomplete evaluations are never treated as final',
 noCand:'No candidates in this session yet',lastUpd:'Last updated',progressL:'Submission progress',exit:'Exit',
 confid:'Individual evaluator identities and scores are not shown',
 repNew:'Create a new report',fmt:'Format',include:'Report contents',iScore:'Scores',iRank:'Rankings',iCrit:'Criteria & weights',iProg:'Evaluation progress',iAudit:'Audit summary',
 gen:'Create report',genning:'Creating report',history:'Report history',dl:'Download',eInc:'Choose at least one content item',
 repDone:'Report ready',rTitle:'Evaluation Report',rMade:(d,h)=>`Created ${d} at ${h}`,rPage:(a,b)=>`Page ${a} of ${b}`,rOf:'of',rProvNote:'Not final yet, figures may still change',rScoreT:'Scores by criterion',rWeight:'Weight',rCrit:'Criterion',rTime:'Time',rWho:'Person',rWhat:'Activity',rNoAudit:'No audit records for this session yet',rTask:'Evaluations completed',rObj:'Candidates fully scored',dlOk:'Report downloaded',
 liveSt:'Session status',prev:'Previous',next:'Next',pageOf:(a,b)=>`Page ${a} of ${b}`,dlFail:'The report could not be created, try again',
 repEmpty:'No reports yet',repEmptyP:'Reports you create will show up here',
 tScore:'Score',tSubmit:'Submission',tPerm:'Permission',tSession:'Session',tFinal:'Finalization',today:'Today',yesterday:'Yesterday',
 tabGen:'General',tabScore:'Scoring',tabSec:'Security',tabNotif:'Notifications',save:'Save changes',reset:'Restore',savedS:'Settings saved',resetS:'Settings restored',
 sOrg:'Organization name',sOrgD:'Shown on reports and presentation mode',sLang:'Interface language',sLangD:'You can also switch with the ID / EN button at the top right',
 sOrgE:'Organization name needs at least 2 characters',sTzL:'Used for times in the activity history',sScaleL:'Applies to new sessions, the server rejects scores outside 0 to this limit',sTieL:'How candidates with equal scores are separated, applies to every session that is not final',
 sTz:'Time zone',sTzD:'Used for deadlines and history',
 sScale:'Maximum score',sScaleD:'Scores outside 0 to this limit are rejected',sDec:'Rounding decimals',sDecD:'Changes the scores shown, rankings still use 2 decimals',
 sTie:'Tie ranking rule',sTieD:'How candidates with equal scores are separated',tie1:'Shared rank',tie2:'Highest-weight criterion',tie3:'Manual admin decision',
 sVis:'Default visibility',sVisD:'Used when creating a new session',sAuto:'Auto save drafts',sAutoD:'Evaluator drafts are saved every few seconds',
 sLogin:'Require sign-in for QR',sLoginD:'Session QR codes never bypass authentication',sExp:'Session code validity (hours)',sExpD:'Codes expire automatically after this time',
 s2fa:'Two-step verification for admins',s2faD:'Require an extra code when admins sign in',sReopen:'Reopening requires a reason',sReopenD:'The reason is logged in the audit trail every time an evaluation is reopened',
 nSubmit:'Evaluation submitted',nSubmitD:'Notify admins when an evaluator submits scores',nDue:'Deadline approaching',nDueD:'Reminder 24 hours before a session deadline',
 nInv:'Invitation accepted',nInvD:'Notify when an evaluator accepts an invitation',nSync:'Sync failed',nSyncD:'Notify when evaluator scores are pending due to offline use',
 dec:'Decrease',inc:'Increase'
}};
const t=k=>{const d=P[X.lang]||P.id;return k in d?d[k]:X.L(k)};
const ruleT=k=>{const r=t(k);return typeof r==='function'?r(X.decN()):r};
const hm=d=>d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
const NS=window.CXDB?CXDB.ns:'choosex-',store={get(k,d){try{const v=localStorage.getItem(NS+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(NS+k,JSON.stringify(v))}catch(e){}}};
const toast=X.toast,nfx=X.fN;
const seed=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);return((h^=h>>>16)>>>0)/4294967296}};
const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const mkCode=r=>'CX-'+Array.from({length:6},()=>ABC[Math.floor(r()*ABC.length)]).join('');
const rndCode=()=>{const a=new Uint32Array(6);crypto.getRandomValues(a);return 'CX-'+[...a].map(v=>ABC[v%ABC.length]).join('')};
const titleNow=()=>{const tt=store.get('title','Evaluator');return tt==='custom'?(store.get('titleCustom','')||'Evaluator'):tt};
const copy=async(txt,ok)=>{try{await navigator.clipboard.writeText(txt);toast({type:'success',title:ok,desc:txt})}catch(e){toast({type:'error',title:t('copyFail'),desc:txt})}};
const head=(title,desc,btns='')=>`<section class="phead"><div><h1>${title}</h1><p>${desc}</p></div><div class="acts2">${btns}</div></section>`;
const blank=(a,b)=>`<div class="empty"><b>${t(a)}</b>${t(b)}</div>`;
const empty=()=>`<div class="empty"><b>${t('emptyT')}</b>${t('emptyP')}</div>`;
const sortTh=(key,label,st)=>`<th${st.k===key?` aria-sort="${st.d>0?'ascending':'descending'}"`:''}><button type="button" class="sort" data-sort="${key}">${label}<span class="ar" aria-hidden="true">${st.k===key?(st.d>0?'\u25B2':'\u25BC'):''}</span></button></th>`;
const parseD=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const S={sesi:{q:'',f:'all',sort:{k:'due',d:1},v:'tabel'},kand:{q:'',s:'all',ty:'all',n:60},tim:{q:'',f:'all'},hasil:{s:0},aud:{q:'',f:'all'},set:{tab:'gen'},lapFmt:'pdf'};

/* ---------- Data tambahan / extra sample data ---------- */
const meta=new Map();
const sMeta=x=>{if(!meta.has(x.n)){const r=seed(x.n);meta.set(x.n,{code:mkCode(r),exp:new Date(Date.now()+(6+Math.floor(r()*18))*36e5),vis:'live'})}return meta.get(x.n)};
/* Mode live: kode asli dibuat server saat dialog Kode & QR dibuka, jadi tabel tidak menampilkan kode karangan */
const codeOf=x=>X.live?(window.CXlive&&CXlive.known(x))||t('codeNew'):sMeta(x).code;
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
 const st=S.sesi,all=X.sesi.map((x,i)=>({...x,i,m:sMeta(x),code:codeOf(x)}));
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
   <td class="hide-sm"><span class="code">${x.code}</span></td><td>${x.ev}</td><td class="due">${x.due?X.fD(parseD(x.due)):X.L('noDue')}</td>
   <td><div class="rowbtns">${x.s==='final'?'':`<button class="mini" data-invs="${x.i}">${t('invB')}</button>`}<button class="mini" data-det="${x.i}">${t('detail')}</button><button class="mini" data-code="${x.i}">${t('codeB')}</button>${x.s==='final'?`<span class="klock">${t('locked')}</span>`:x.s==='on'?`<button class="mini" data-tg="${x.i}">${t('pauseB')}</button>`:`<button class="mini pri" data-tg="${x.i}">${t('activate')}</button>`}</div></td></tr>`).join('')}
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
   <div class="kt"><span class="kcat">${esc(X.L('c_'+x.k))}</span><span class="code">${x.code}</span></div>
   <b>${esc(x.n)}</b>
   <div class="kp"><div class="kbar"><i style="width:${pc}%"></i></div><span>${x.d}/${x.t}</span></div>
   <div class="km"><span>${t('evL')(x.ev)}</span><span>${t('dueL')} ${x.due?X.fS(parseD(x.due)):X.L('noDue')}</span></div>
   <div class="kf">${x.s==='final'?'':`<button class="mini" data-invs="${x.i}">${t('invB')}</button>`}<button class="mini" data-det="${x.i}">${t('detail')}</button>${k==='final'?`<span class="klock">${t('locked')}</span>`:NEXT[k].map(n=>`<button class="mini${n==='on'?' pri':''}" data-mv="${x.i}" data-to="${n}" aria-label="${t('moveTo')} ${X.L(n)}">${t({on:'activate',pause:'pauseB',final:'finB'}[n])}</button>`).join('')}</div>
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
 if(X.live&&window.CXlive){try{m=await CXlive.code(x,false)}catch(e){toast({type:'error',title:CXlive.msg(e),desc:x.n});return}if(route()==='sesi')pSesi()}
 const paint=()=>{dlgCode.innerHTML=`<div class="mh"><div><h3 id="codeT">${t('codeT')}</h3><p class="hint" style="margin:2px 0 0">${esc(x.n)}</p></div><button type="button" class="pillbtn" data-x>${X.L('close')}</button></div>
  <div class="mb"><div class="codebig">${m.code}</div><div class="qrbox" id="qr" role="img" aria-label="QR ${m.code}"></div><p class="hint" style="text-align:center;margin:0">${t(window.CXDB&&CXDB.demo?'qrDemo':'qrNote')}</p>
  <dl class="kv"><dt>${t('status')}</dt><dd>${x.s==='final'?t('locked'):t('active')}</dd><dt>${t('validUntil')}</dt><dd>${X.fD(m.exp)} ${m.exp.toLocaleTimeString(X.lang==='en'?'en-GB':'id-ID',{hour:'2-digit',minute:'2-digit'}).replace('.',':')}</dd></dl>
  <div class="btnrow"><button type="button" class="btn" data-cp>${t('copy')}</button>${x.s==='final'?'':`<button type="button" class="btn ghost" data-rv>${t('revoke')}</button>`}</div></div>`;
  dlgCode.querySelector('[data-x]').onclick=()=>dlgCode.close();
  dlgCode.querySelector('[data-cp]').onclick=()=>copy(m.code,t('copied'));
  const rv=dlgCode.querySelector('[data-rv]');if(rv)rv.onclick=async()=>{if(X.live&&window.CXlive){try{m=await CXlive.code(x,true)}catch(e){toast({type:'error',title:CXlive.msg(e),desc:x.n});return}}else{m.code=rndCode();m.exp=new Date(Date.now()+store.get('settings',DEF).exp*36e5)}paint();toast({type:'success',title:t('revokedT'),desc:t('revokedD')(m.code,SET.exp)});if(route()==='sesi')pSesi()};
  loadQR().then(()=>{const b=$('qr');if(!b)return;b.innerHTML='';new QRCode(b,{text:new URL((window.CXDB&&CXDB.demo?'../penilai/?demo&kode=':'../auth/?kode=')+m.code,location.href).href,width:192,height:192,colorDark:'#0a0d14',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.M})}).catch(()=>{const b=$('qr');if(b){b.textContent=t('qrFail');b.style.cssText='color:#0a0d14;font-size:13px;text-align:center;padding:16px'}});
 };
 paint();dlgCode.showModal();
}

/* ---------- Halaman: Kandidat & Objek ---------- */
function pKand(){
 const st=S.kand,ss=X.sesi.map(x=>x.n);
 const types=['person','company','project','product'];
 const rows=X.cands.filter(c=>(st.s==='all'||c.s===st.s)&&(st.ty==='all'||c.t===st.ty)&&c.n.toLowerCase().includes(st.q.toLowerCase())).sort((a,b)=>(b.fresh?1:0)-(a.fresh?1:0)||(b.sc??-1)-(a.sc??-1));
 host.innerHTML=head(t('kandT'),t('kandP'),`${X.live?'':`<button class="btn ghost" data-act="imp">${t('impB')}</button>`}<button class="btn" data-act="addc">${X.L('addC')}</button>`)+
 `<section class="card"><div class="toolbar"><input type="search" id="kq" placeholder="${t('search')}" value="${esc(st.q)}" aria-label="${t('search')}">
  <select id="ks" aria-label="${t('session')}"><option value="all">${t('allS')}</option>${ss.map(n=>`<option${st.s===n?' selected':''}>${esc(n)}</option>`).join('')}</select>
  <div class="fchips" role="group" aria-label="${t('type')}">${['all',...types].map(k=>`<button type="button" class="fchip" data-ty="${k}" aria-pressed="${st.ty===k}">${k==='all'?t('all'):X.L('t_'+k)}</button>`).join('')}</div>
  <span class="tmeta">${t('results')(rows.length)}</span></div>
  ${rows.length?`<div class="cgrid" id="kgrid" style="padding-top:16px">${rows.slice(0,st.n).map(c=>{const so=X.sesi.find(x=>x.n===c.s),tot=so?so.ev:0,a=c.a||0;
   return `<div class="ctile"><label>${X.ppHTML(c,1)}</label><div class="cinfo"><b>${esc(c.n)}</b><small>${X.L('t_'+c.t)}</small><small>${esc(c.s)}</small></div>
   <div class="sc">${c.sc!=null?`<b>${nfx(c.sc)}</b><small>${X.L(so&&so.s==='final'?'finS':'prov')}</small>`:`<small>${X.L('noScore')}</small>`}<span class="rank" style="background:none;color:var(--mute);font-weight:500">${t('evalBy')(a,tot)}</span></div></div>`}).join('')}</div>${rows.length>st.n?`<div class="kmore"><button class="btn ghost" data-act="kmore">${t('more')(rows.length-st.n)}</button></div>`:''}`:empty()}</section>`;
 const q=$('kq');q.addEventListener('input',()=>{st.q=q.value;pKand();const n=$('kq');n.focus();n.setSelectionRange(n.value.length,n.value.length)});
 $('ks').addEventListener('change',e=>{st.s=e.target.value;pKand()});
 const g=$('kgrid');if(g)g.addEventListener('change',async e=>{const inp=e.target.closest('input[data-c]');if(!inp)return;const c=X.cands.find(x=>x.id===+inp.dataset.c);
  try{c.img=await X.readPhoto(inp.files[0]);X.redraw();pKand();toast({type:'success',title:X.L('photoOk'),desc:c.n})}catch(m){if(m)toast({type:'error',title:m,desc:c.n})}});
}

/* ---------- Halaman: Tim Penilai ---------- */
const TITLES=['Evaluator','Asesor','Panelis','Rater','Reviewer','Juri'];
const titleLbl=k=>X.lang==='en'?({Asesor:'Assessor',Panelis:'Panelist',Juri:'Judge'}[k]||k):k;
const curTitle=()=>{const k=store.get('title','Evaluator');return k==='custom'?(store.get('titleCustom','')||'Evaluator'):titleLbl(k)};
/* Tanpa sebutan khusus, halaman memakai kata Penilai seperti di menu */
const evWord=()=>{const c=curTitle();return c==='Evaluator'&&X.lang!=='en'?'Penilai':c};
function pTim(){
 const st=S.tim,T0=evWord(),k=store.get('title','Evaluator');
 const cnt=s=>s==='all'?EV.length:EV.filter(e=>e.st===s).length;
 const rows=EV.map((e,i)=>({...e,i})).filter(e=>(st.f==='all'||e.st===st.f)&&(e.n+e.e).toLowerCase().includes(st.q.toLowerCase()));
 const live=EV.filter(e=>e.st==='acc'&&e.d<e.tot);
 host.innerHTML=head(t('timT')(T0),t('timP'),EV.length?`<button class="btn" data-act="inv">${t('invite')(T0)}</button>`:'')+
 (EV.length?`<section class="strip">${[[t('stTotal')(T0),EV.length],[t('stAcc'),cnt('acc')],[t('stSent'),cnt('sent')],[t('stExp'),cnt('exp')]].map(([l,n])=>`<div class="card stat"><div class="lbl">${l}</div><div class="num">${String(n).padStart(2,'0')}</div></div>`).join('')}</section>
<section class="card"><div class="toolbar"><input type="search" id="tq" placeholder="${t('search')}" value="${esc(st.q)}" aria-label="${t('search')}">
  <div class="fchips" role="group">${['all','acc','sent','exp'].map(s=>`<button type="button" class="fchip" data-tf="${s}" aria-pressed="${st.f===s}">${s==='all'?t('all'):t(s)}<span class="n">${cnt(s)}</span></button>`).join('')}</div>
  <span class="tmeta">${t('results')(rows.length)}</span></div>
  ${rows.length?`<div class="tscroll"><table class="tbl"><thead><tr><th>${t('thPerson')}</th><th class="hide-sm">${t('thSess')}</th><th>${t('thInv')}</th><th class="hide-sm">${t('thProg2')}</th><th style="text-align:right">${t('thAct')}</th></tr></thead><tbody>
  ${rows.map(e=>`<tr><td><div class="person"><span class="avatar" style="background:${X.hueOf(e.n)};color:#fff">${esc(X.initials(e.n))}</span><div><b>${esc(e.n)}</b><small>${esc(e.e)}</small></div></div></td>
   <td class="hide-sm"><div class="schips">${e.ss.map(s=>X.sesi[s]?`<span class="schip">${esc(X.sesi[s].n)}</span>`:'').join('')}</div></td>
   <td><span class="pill p-${e.st}">${t(e.st)}</span></td><td class="hide-sm">${X.ticks(e.d,e.tot,20)}</td>
   <td><div class="rowbtns">${e.st!=='acc'?`<button class="mini pri" data-resend="${e.i}">${t('resend')}</button>`:''}</div></td></tr>`).join('')}
  </tbody></table></div>`:empty()}</section>
`:`<section class="card noev"><b>${t('noEvT')}</b><p>${t('noEvP')}</p><button class="btn" data-act="inv">${t('invite')(T0)}</button></section>`)+`<div class="grid2 even">
  <section class="card"><div class="ph"><div><h2>${t('titleLbl')}</h2><p>${t('titleHint')}</p></div></div>
   <div class="tbody"><div class="titles" role="group" aria-label="${t('titleLbl')}">${[...TITLES,'custom'].map(x=>`<button type="button" class="fchip" data-title="${x}" aria-pressed="${k===x}">${x==='custom'?X.L('custom'):titleLbl(x)}</button>`).join('')}</div>
   ${k==='custom'?`<label><span>${t('customT')}</span><input id="tcust" maxlength="30" value="${esc(store.get('titleCustom',''))}" placeholder="${X.L('phCustom')}"></label>`:''}</div></section>
  <section class="card"${EV.length?'':' hidden'}><div class="ph"><div><h2>${t('liveNow')}</h2><p>${t('liveP')(live.length)}</p></div></div>
   <div class="live"><div class="agroup">${live.slice(0,5).map(e=>`<span class="avatar" title="${esc(e.n)}" style="background:${X.hueOf(e.n)};color:#fff">${esc(X.initials(e.n))}</span>`).join('')}${live.length>5?`<span class="avatar more">+${live.length-5}</span>`:''}</div>
   <small>${live.slice(0,3).map(e=>esc(e.n)).join(', ')}${live.length>3?` +${live.length-3}`:''}</small></div></section>
 </div>`;
 const q=$('tq');if(q)q.addEventListener('input',()=>{st.q=q.value;pTim();const n=$('tq');n.focus();n.setSelectionRange(n.value.length,n.value.length)});
 const tc=$('tcust');if(tc)tc.addEventListener('change',()=>{store.set('titleCustom',tc.value.trim());pTim();saveTitle()});
}
const dlgInv=document.createElement('dialog');dlgInv.setAttribute('aria-labelledby','invT');document.body.appendChild(dlgInv);
/* 0812, 62812, dan +62 812 menjadi 62812 untuk wa.me. Kosong berarti admin memilih kontak sendiri */
const waNum=v=>{let n=v.replace(/[\s().-]/g,'');if(!n)return'';if(!/^\+?\d+$/.test(n))return null;n=n[0]==='+'?n.slice(1):n.startsWith('00')?n.slice(2):n[0]==='0'?'62'+n.slice(1):n[0]==='8'?'62'+n:n;return/^[1-9]\d{8,14}$/.test(n)?n:null};
const waUrl=(n,msg)=>`https://wa.me/${n}?text=${encodeURIComponent(msg)}`;
/* Sesi yang baru dibuat mungkin masih disimpan, jadi tunggu sampai punya id dari server */
const liveIds=async l=>{for(let k=0;k<50;k++){const ids=l.map(o=>o._id||(X.sesi.find(x=>x.n===o.n&&x._id)||{})._id);if(ids.every(Boolean))return ids;await new Promise(r=>setTimeout(r,160))}throw new Error('SESSION_NOT_FOUND')};
/* row terisi = kirim ulang undangan yang belum diterima, email dan sesinya sudah pasti */
/* pre = nomor sesi yang langsung dipilih. Kalau hanya ada satu sesi terbuka, sesi itu dipakai tanpa bertanya */
function openInv(row,pre){
 let m='email',busy=false;const T0=evWord(),list=X.sesi.slice(),again=!!row,lb=s=>`<span class="invl">${s}</span>`;
 const open=list.map((x,i)=>i).filter(i=>list[i].s!=='final'),mine=again?row.ss.filter(i=>list[i]):open.length===1?open:[];
 if(!again&&!open.length){
  dlgInv.innerHTML=`<div class="mh"><h3 id="invT">${t('invT')(T0)}</h3><button type="button" class="pillbtn" data-x>${X.L('close')}</button></div><div class="mb"><p class="invnote">${t('invNoS')}</p></div><div class="mf"><button type="button" class="btn" data-ns>${X.L('newS')}</button></div>`;
  dlgInv.querySelector('[data-x]').onclick=()=>dlgInv.close();
  dlgInv.querySelector('[data-ns]').onclick=()=>{dlgInv.close();X.newSession()};
  if(!dlgInv.open)dlgInv.showModal();dlgInv.querySelector('[data-ns]').focus();return}
 const sel=open.includes(pre)?pre:-1;
 dlgInv.innerHTML=`<form novalidate><div class="mh"><h3 id="invT">${again?t('invAgain'):t('invT')(T0)}</h3><button type="button" class="pillbtn" data-x>${X.L('close')}</button></div>
  <div class="mb"><label><span>${t('emailQ')}</span><input id="ie" type="email" autocomplete="off" autocapitalize="off" placeholder="${t('emailPh')}" value="${again?esc(row.e):''}"${again?' readonly':''}><small class="hint">${t('emailH')}</small></label>
  ${again?'':`<label><span>${t('name')}</span><input id="in" maxlength="60" autocomplete="off"></label>`}
  <div>${lb(t('forS'))}<div class="checks">${mine.length?mine.map(i=>`<span class="schip">${esc(list[i].n)}</span>`).join(''):open.map(i=>`<label class="check"><input type="checkbox" value="${i}"${i===sel?' checked':''}>${esc(list[i].n)}</label>`).join('')}</div></div>
  <div>${lb(t('method'))}<div class="ways" role="group" aria-label="${t('method')}">${[['email','viaEmail','dEmail'],['wa','viaWa','dWa'],['link','viaLink','dLink']].map(([k,l,d])=>`<button type="button" data-m="${k}" aria-pressed="${k===m}"><b>${t(l)}</b><small>${t(d)}</small></button>`).join('')}</div></div>
  <label id="iwL" hidden><span>${t('phone')}</span><input id="iw" type="tel" inputmode="tel" autocomplete="off" placeholder="0812 3456 7890"><small class="hint">${t('phoneH')}</small></label>
  ${again?`<p class="hint" style="margin:0">${t('againH')}</p>`:''}
  <p class="err" id="ierr" role="alert"></p></div>
  <div class="mf"><button type="button" class="btn ghost" data-x>${X.L('cancel')}</button><button class="btn" type="submit" id="isub">${t('sendE')}</button></div></form>`;
 const q=s=>dlgInv.querySelector(s),err=(s,f)=>{q('#ierr').textContent=s;f&&f.focus()};
 dlgInv.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>dlgInv.close());
 dlgInv.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{if(busy)return;m=b.dataset.m;dlgInv.querySelectorAll('[data-m]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));q('#iwL').hidden=m!=='wa';q('#isub').textContent=t(m==='email'?'sendE':'send');err('')});
 const form=q('form');
 form.oninput=()=>err('');
 form.onsubmit=async ev=>{ev.preventDefault();if(busy)return;
  const e=q('#ie').value.trim().toLowerCase();let ss=mine.length?mine:[...dlgInv.querySelectorAll('.checks input:checked')].map(c=>+c.value);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e))return err(t('eEmail'),q('#ie'));
  if(!ss.length)return err(t('eSess'));
  if(!again){const has=new Set(EV.filter(x=>x.e.toLowerCase()===e).flatMap(x=>x.ss));ss=ss.filter(i=>!has.has(i));if(!ss.length)return err(t('eDup'))}
  const num=m==='wa'?waNum(q('#iw').value):'';if(num===null)return err(t('ePhone'),q('#iw'));
  const nm=again?row.n:q('#in').value.trim()||e.split('@')[0].replace(/[._-]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
  busy=true;err('');const sb=q('#isub'),lbl=sb.textContent;sb.disabled=true;sb.textContent=t('sending');
  let link,mail=null;
  try{
   if(X.live){const r=await window.CXlive.invite({email:e,name:nm,sessions:await liveIds(ss.map(i=>list[i]))});link=r.link;if(m==='email')mail=await window.CXlive.inviteEmail(r.tokens)}
   else{const ex=EV.find(x=>x.e===e);if(ex){ex.ss=[...new Set([...ex.ss,...ss])];if(again)ex.st='sent'}else EV.unshift(X.mkE({n:nm,e,ss,st:'sent',d:0}));saveEV();link=new URL('../penilai/?demo',location.href).href}
  }catch(x){busy=false;sb.disabled=false;sb.textContent=lbl;return err(window.CXlive?window.CXlive.msg(x):String(x.message||x))}
  if(location.hash==='#tim')pTim();
  if(form.isConnected)invDone({m,e,num,link,mail,msg:t('invMsg')(nm,X.L('team'),T0,ss.map(i=>list[i].n),link,e),later:ss.some(i=>(X.sesi.find(x=>x.n===list[i].n)||list[i]).s!=='on')});
 };
 if(!dlgInv.open)dlgInv.showModal();(again?q('[data-m]'):q('#ie')).focus();
}
/* Langkah kedua: hasil pengiriman dan pesan siap bagikan. Tautan WhatsApp dibuka lewat klik langsung agar tidak diblokir browser */
function invDone({m,e,num,link,mail,msg,later}){
 const bad=m==='email'&&X.live&&mail,ok=m==='email'&&!bad;
 const note=ok?(X.live?t('mailOk')(e):t('mailDemo')):bad?(t('mailErr')[mail]||t('mailErr').other):t(m==='wa'?'waNote':'linkNote');
 const wa=`<a class="btn${m==='link'?' ghost':''}" id="iwa" target="_blank" rel="noopener noreferrer">${t('openWa')}</a>`;
 dlgInv.innerHTML=`<div class="mh"><h3 id="invT">${t(ok&&X.live?'mailT':'invReady')}</h3><button type="button" class="pillbtn" data-x>${X.L('close')}</button></div>
  <div class="mb"><p class="invnote${bad?' bad':''}" role="status">${esc(note)}</p>${later?`<p class="hint" style="margin:0">${t('invLater')}</p>`:''}<div${ok?' hidden':''}><span class="invl">${t('msgL')}</span><div class="invmsg" tabindex="0"></div></div></div>
  <div class="mf invf"><button type="button" class="btn ghost" data-cl>${t('copyLink')}</button><button type="button" class="btn ghost" data-cm${ok?' hidden':''}>${t('copyMsg')}</button>${ok?'':wa}<button type="button" class="btn${ok?'':' ghost'}" data-again>${t('invMore')}</button></div>`;
 const q=s=>dlgInv.querySelector(s);q('.invmsg').textContent=msg;if(!ok)q('#iwa').href=waUrl(num,msg);
 q('[data-x]').onclick=()=>dlgInv.close();
 q('[data-again]').onclick=()=>openInv();
 const cp=(b,txt,done)=>b.onclick=async()=>{const old=b.textContent;try{await navigator.clipboard.writeText(txt);b.textContent=done;setTimeout(()=>{b.textContent=old},2200)}catch(x){const r=document.createRange();r.selectNodeContents(q('.invmsg'));const s=getSelection();s.removeAllRanges();s.addRange(r)}};
 cp(q('[data-cl]'),link,t('copiedS'));cp(q('[data-cm]'),msg,t('copiedS'));
 (ok?q('[data-again]'):m==='link'?q('[data-cl]'):q('#iwa')).focus();
}

/* ---------- Halaman: Hasil Penilaian ---------- */
const critScores=(c,K)=>c.cr||K.W.map(()=>0);
const TIE={shared:'tie1',criteria:'tie2',manual:'tie3'};
const visOf=x=>X.live?x._vis:sMeta(x).vis;
function rankList(sn){
 const ses=X.sesi.find(x=>x.n===sn),K=X.critOf(ses);
 const list=X.cands.filter(c=>c.s===sn&&c.sc!=null).map(c=>{const cs=critScores(c,K);return{c,cs,w:c.sc}});
 const top=K.W.indexOf(Math.max(...K.W));
 list.sort((a,b)=>b.w-a.w||b.cs[top]-a.cs[top]);
 const tm=(store.get('settings',DEF)||{}).tie||'tie2';
 if(X.live){ /* Peringkat dari server, sudah memakai aturan seri sesi ini */
  list.sort((a,b)=>(a.c._rank||1e9)-(b.c._rank||1e9));
  list.forEach(x=>{const same=k=>list.some(y=>y!==x&&k(y));x.r=x.c._rank;x.tie=same(y=>y.w===x.w);x.shared=same(y=>y.c._rank===x.r);x.tm=TIE[ses&&ses._tie]||'tie2'});
  return list;
 }
 list.forEach((x,i)=>{const p=list[i-1];x.tie=!!(p&&p.w===x.w)||!!(list[i+1]&&list[i+1].w===x.w);x.r=tm!=='tie2'&&p&&p.w===x.w?p.r:i+1;x.shared=x.tie&&tm!=='tie2';x.tm=tm});
 return list;
}
function pHasil(){
 const ses=X.sesi[S.hasil.s]||X.sesi[0];if(!ses){host.innerHTML=head(t('hasilT'),t('hasilP'),'')+`<section class="card">${blank('noSes','noSesP')}</section>`;return}
 const vis=visOf(ses),fin=ses.s==='final',list=rankList(ses.n),K=X.critOf(ses),N=K.N;
 host.innerHTML=head(t('hasilT'),t('hasilP'),`<button class="btn ghost" data-act="editw">${X.L('setW')}</button><button class="btn" data-act="present">${t('present')}</button>`)+
 `<section class="card"><div class="toolbar"><select id="hs" aria-label="${t('session')}">${X.sesi.map((x,i)=>`<option value="${i}"${i===S.hasil.s?' selected':''}>${esc(x.n)}</option>`).join('')}</select>
  <span class="${fin?'badge-final':'badge-prov'}">${fin?t('fin'):t('prov')}</span>
  <span class="tmeta">${t('progressL')}: ${ses.d}/${ses.t}</span></div>
  <div class="ph" style="padding-bottom:6px"><div><h2>${t('visibility')}</h2><p>${t(vis==='priv'?'vPrivD':vis==='live'?'vLiveD':'vFinalD')}</p></div>
  <div class="seg" role="group" aria-label="${t('visibility')}">${['priv','live','final'].map(v=>`<button type="button" data-vis="${v}" aria-pressed="${vis===v}">${t(v==='priv'?'vPriv':v==='live'?'vLive':'vFinal')}</button>`).join('')}</div></div>
  ${list.length?`<div class="tscroll"><table class="tbl ranks"><thead><tr><th>${t('thRank')}</th><th>${t('thCand')}</th><th>${t('thScore')}</th><th class="hide-sm">${t('thCrit')}</th><th class="hide-sm">${t('thSub')}</th></tr></thead><tbody>
  ${list.map(x=>{const tot=ses.ev;return `<tr><td><div class="rk${x.r===1?' top':''}">${x.shared?'='+x.r:x.r}</div></td>
   <td><div class="person">${X.ppHTML(x.c,0)}<div><b>${esc(x.c.n)}</b><small>${X.L('t_'+x.c.t)}</small>${x.tie?`<small class="tie">${t('tieNote')(x.tm)}</small>`:''}</div></div></td>
   <td><span class="wscore">${nfx(x.w)}</span></td>
   <td class="hide-sm"><div class="crit" role="img" aria-label="${x.cs.map((v,i)=>`${esc(N[i])} ${v}`).join(', ')}">${x.cs.map((v,i)=>`<i title="${esc(N[i])} ${v}" style="height:${v*.3}px;background:${K.C[i]}"></i>`).join('')}</div></td>
   <td class="hide-sm">${X.ticks(x.c.a||0,tot,16)}</td></tr>`}).join('')}</tbody></table></div>
  <div class="chips rleg">${N.map((n,i)=>`<span class="chip"><i style="background:${K.C[i]}"></i>${esc(n)} ${K.W[i]}%</span>`).join('')}</div>`:`<div class="empty"><b>${t('noCand')}</b></div>`}
 </section>
 <section class="card"><div class="ph"><h2>${t('rulesT')}</h2></div><div class="rules">${['rule1','rule2','rule3','rule4'].map(k=>`<p>${ruleT(k)}</p>`).join('')}</div></section>`;
 $('hs').addEventListener('change',e=>{S.hasil.s=+e.target.value;pHasil()});
}
const pres=document.createElement('div');pres.className='present';pres.hidden=true;pres.setAttribute('role','dialog');pres.setAttribute('aria-modal','true');document.body.appendChild(pres);
function openPresent(){
 presPg=0;presFs=false;drawPresent();pres.hidden=false;wake();clearInterval(presT);presT=setInterval(()=>turn(1),12000);pres.querySelector('[data-x]').focus();document.getElementById('app').inert=true;
 try{pres.requestFullscreen&&pres.requestFullscreen().then(()=>{if(pres.hidden&&document.fullscreenElement)document.exitFullscreen()}).catch(()=>{})}catch(e){}
}
const PER=6;let presFs=false,presPg=0,presT=0,presIdle=0;
function drawPresent(){
 const ses=X.sesi[S.hasil.s]||X.sesi[0],fin=ses.s==='final',list=rankList(ses.n),org=orgN();
 const pgs=Math.max(1,Math.ceil(list.length/PER));presPg=Math.min(presPg,pgs-1);
 const view=list.slice(presPg*PER,presPg*PER+PER),now=hm(new Date()),pc=ses.t?Math.round(ses.d/ses.t*100):0;
 pres.innerHTML=`<div class="top"><img src="${document.querySelector('.brand img').src}" alt=""><div class="tt"><small>${esc(org)}</small><h2>${esc(ses.n)}</h2></div>
  <div class="meta"><span class="${fin?'badge-final':'badge-prov'}">${fin?t('fin'):t('prov')}</span>${fin?'':`<span class="pill p-${ses.s}" aria-label="${t('liveSt')}: ${X.L(ses.s)}">${X.L(ses.s)}</span>`}<button type="button" class="pillbtn" data-x>${t('exit')}</button></div></div>
  ${view.length?`<ol class="rows">${view.map(x=>`<li class="row${x.r===1?' lead':''}"><span class="n">${x.shared?'='+x.r:x.r}</span>${X.ppHTML(x.c,0)}<div class="who"><b>${esc(x.c.n)}</b>${x.shared?`<small>${t('sharedRank')}</small>`:''}<div class="barp" aria-hidden="true"><i style="width:${Math.max(0,Math.min(100,x.w)).toFixed(1)}%"></i></div></div><span class="s">${nfx(x.w)}</span></li>`).join('')}</ol>`:`<div class="none"><b>${t('noCand')}</b></div>`}
  <div class="foot"><div class="prog"><span>${t('progressL')}</span><div class="pbar" role="progressbar" aria-label="${t('progressL')}" aria-valuemin="0" aria-valuemax="${ses.t}" aria-valuenow="${ses.d}"><i style="width:${pc}%"></i></div><b>${ses.d}/${ses.t}</b></div>
  ${pgs>1?`<div class="pgr"><button type="button" class="pillbtn" data-pg="-1">${t('prev')}</button><span>${t('pageOf')(presPg+1,pgs)}</span><button type="button" class="pillbtn" data-pg="1">${t('next')}</button></div>`:''}
  <div class="inf"><span>${t('lastUpd')} ${now}</span><span>${t('confid')}</span></div></div>`;
 pres.setAttribute('aria-label',`${t('present')}, ${ses.n}`);pres.querySelector('[data-x]').onclick=closePresent;
 pres.querySelectorAll('[data-pg]').forEach(b=>b.onclick=()=>turn(+b.dataset.pg,true));
 pres.dataset.pgs=pgs;
}
/* Lebih dari enam kandidat dibagi per halaman dan berganti tiap 12 detik, berhenti begitu dipindah manual */
const turn=(d,hand)=>{const n=+pres.dataset.pgs||1;if(n<2)return;if(hand)clearInterval(presT);const f=document.activeElement&&document.activeElement.dataset.pg;
 presPg=(presPg+d+n)%n;drawPresent();(pres.querySelector(f?`[data-pg="${f}"]`:'[data-x]')).focus()};
/* Tombol dan kursor menghilang saat tidak dipakai supaya layar proyektor bersih */
const wake=()=>{pres.classList.remove('idle');clearTimeout(presIdle);if(!pres.hidden)presIdle=setTimeout(()=>pres.classList.add('idle'),4000)};
['pointermove','pointerdown','keydown'].forEach(e=>pres.addEventListener(e,wake));
function closePresent(){if(pres.hidden)return;pres.hidden=true;clearInterval(presT);clearTimeout(presIdle);document.getElementById('app').inert=false;setTimeout(presFocus,60);try{document.fullscreenElement&&document.exitFullscreen()}catch(e){}}
addEventListener('keydown',e=>{if(pres.hidden)return;if(e.key==='Escape')closePresent();else if(e.key==='ArrowRight'||e.key==='PageDown')turn(1,true);else if(e.key==='ArrowLeft'||e.key==='PageUp')turn(-1,true)});
const presFocus=()=>{const b=host.querySelector('[data-act=present]');if(b&&pres.hidden)b.focus({preventScroll:true})};
/* Hanya keluar layar penuh dari sesi presentasi yang sedang terbuka yang boleh menutupnya */
document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement){presFs=true;return}if(presFs||pres.hidden){presFs=false;closePresent();presFocus()}});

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
  if(!sel.length){$('rerr').textContent=t('eInc');return}if(!X.sesi.length){$('rerr').textContent=t('noSesP');return}$('rerr').textContent='';store.set('repInc',sel);
  const si=+$('rs').value,bar=document.querySelector('#rprog i'),pb=document.querySelector('#rprog .progress');$('rprog').hidden=false;let p=0;
  const btn=e.target.querySelector('button[type=submit]');btn.disabled=true;
  const tm=setInterval(()=>{p+=8+Math.random()*14;if(p>=100){p=100;clearInterval(tm);
const at=Date.now();REP.unshift({n:`${X.sesi[si].n} ${new Date(at).toLocaleDateString('en-CA')}`,s:si,sn:X.sesi[si].n,f:S.lapFmt,inc:sel,at,snap:snapshot(si,at)});REP.splice(12);saveREP();
   toast({type:'success',title:t('repDone'),desc:REP[0].n,action:{label:t('dl'),run:()=>download(0)},ms:9000});pLap();return}
   bar.style.width=p+'%';pb.setAttribute('aria-valuenow',Math.round(p))},120)});
}
/* Isi laporan disalin saat dibuat, jadi unduhan berikutnya tetap sama walau skor berubah.
   Di mode live salinannya tidak ditulis ke penyimpanan browser karena berisi skor asli */
const saveREP=()=>store.set('reports',X.live?REP.map(({snap,...r})=>r):REP);
function snapshot(si,at){
 const ses=X.sesi[si],cs=X.cands.filter(c=>c.s===ses.n),tm=X.live?TIE[ses._tie]||'tie2':(store.get('settings',DEF)||{}).tie||'tie2',K=X.critOf(ses),ev=X.evs.filter(e=>e.ss.includes(si));
 return{lang:X.lang,org:orgN(),name:ses.n,cat:X.L('c_'+ses.k),due:ses.due?X.fD(parseD(ses.due)):'',st:ses.s,dec:X.decN(),
  made:[X.fD(new Date(at)),hm(new Date(at))],W:[...K.W],N:[...K.N],tie:t(tm),
  prog:[ses.d,ses.t,cs.filter(c=>ses.ev&&c.a>=ses.ev).length,cs.length,ev.length],
  rows:rankList(ses.n).map(x=>[x.r,x.shared,x.c.n,x.c.t,x.w,[...x.cs]]),wait:cs.filter(c=>c.sc==null).map(c=>[c.n,c.t]),
  audit:X.live?X.acts.filter(a=>a[3]===ses.n).map(a=>[X.L('ago')(a[4]),a[1],X.L('acts')[a[2]]||'',''])
   :AUD.filter(a=>a[5]===ses.n).map(a=>[`${X.fD(new Date(at-a[0]*864e5))} ${a[1]}`,a[3],a[6][X.lang],a[7][X.lang]])};
}
const snapOf=r=>{if(r.snap)return r.snap;const i=X.sesi.findIndex(x=>x.n===r.sn),k=i>=0?i:r.sn==null&&X.sesi[r.s]?r.s:-1;if(k<0)throw new Error('sesi tidak ada');return snapshot(k,Date.now())};
const saveAs=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)};
async function download(i){
 const r=REP[i];if(!r)return;
 try{const q=snapOf(r),l=k=>k in P[q.lang]?P[q.lang][k]:X.T[q.lang][k],has=k=>r.inc.includes(k),fn=v=>X.fN(v,q.dec),kind=k=>l('t_'+k);
  const file=r.n.replace(/[^\p{L}\p{N}\- ]+/gu,'').trim()||'chooseX',rk=x=>x[1]?`${x[0]} (${l('sharedRank')})`:String(x[0]);
  if(r.f==='pdf'){
   const col=(h,w,o)=>({h,w,...o}),num={a:'r'},B={b:1};
   const rule=['rule1','rule2','rule3','rule4'].map(k=>{const v=P[q.lang][k];return typeof v==='function'?v(q.dec):v});
   saveAs(await CXreport.pdf({name:q.name,org:q.org,final:q.st==='final',badge:l(q.st==='final'?'fin':'prov'),
    sub:[q.cat,q.due&&`${l('dueL')} ${q.due}`,l('evL')(q.prog[4])].filter(Boolean).join(', '),made:`${l('rMade')(...q.made)}, chooseX`,
    l:{title:l('rTitle'),provNote:l('rProvNote'),of:l('rOf'),prog:l('iProg'),rank:l('iRank'),score:l('rScoreT'),crit:l('iCrit'),audit:l('iAudit'),none:l('noCand'),noAudit:l('rNoAudit'),rules:l('rulesT'),page:l('rPage')},
    prog:has('prog')&&[[l('rTask'),q.prog[0],q.prog[1]],[l('rObj'),q.prog[2],q.prog[3]]],
    rank:has('rank')&&{cols:[col(l('thRank'),1.5,B),col(l('thCand'),4),col(l('cType'),1.8,{c:'566074'}),col(l('thScore'),1.8,{...num,...B})],
     rows:[...q.rows.map(x=>[rk(x),x[2],kind(x[3]),fn(x[4])]),...q.wait.map(x=>['',x[0],kind(x[1]),l('noScore')])]},
    score:has('score')&&{cols:[col(l('thCand'),2.4),...q.N.map(n=>col(n,1.75,num)),col(l('thScore'),1.5,{...num,...B})],rows:q.rows.map(x=>[x[2],...q.N.map((_,k)=>x[5][k]==null?'':String(x[5][k]).replace('.',',')),fn(x[4])])},
    crit:has('crit')&&{cols:[col(l('rCrit'),5),col(l('rWeight'),1,{...num,...B})],rows:q.N.map((n,k)=>[n,`${String(q.W[k]).replace('.',',')}%`])},
    audit:has('audit')&&{cols:[col(l('rTime'),1.9,{c:'566074'}),col(l('rWho'),1.7,B),col(l('rWhat'),5)],rows:q.audit.map(a=>[a[0],a[1],a[3]?`${a[2]}, ${a[3]}`:a[2]])},
    rules:[...rule,`${l('sTie')}: ${q.tie}`]}),file+'.pdf');
  }else{
   /* Nama yang diawali tanda rumus tidak boleh dijalankan Excel */
   const safe=s=>/^[=+\-@\t\r]/.test(s)?"'"+s:s;
   const rows=[[l('thRank'),l('thCand'),l('cType'),l('thScore'),...q.N.map((n,k)=>`${n} (${q.W[k]}%)`)]];
   q.rows.forEach(x=>rows.push([rk(x),safe(x[2]),kind(x[3]),fn(x[4]),...x[5]]));
   if(has('prog'))rows.push([],[l('progressL'),`${q.prog[0]} ${l('rOf')} ${q.prog[1]}`]);
   const csv='\uFEFF'+rows.map(rw=>rw.map(v=>{const s=String(v);return /[",;\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s}).join(';')).join('\r\n');
   saveAs(new Blob([csv],{type:'text/csv;charset=utf-8'}),file+'.csv')}
  toast({type:'success',title:t('dlOk'),desc:r.n});
 }catch(e){console.error(e);toast({type:'error',title:t('dlFail'),desc:r.n})}
}

/* ---------- Halaman: Audit ---------- */
/* Mode live memakai audit dari server, data contoh hanya untuk simulasi */
const audLive=()=>{const wall=window.CXlive?CXlive.wall:d=>d,d0=wall(new Date());d0.setHours(0,0,0,0);const k={done:'submit',reopen:'final',fin:'final',excl:'final',tie:'final',inv:'perm',join:'perm',code:'perm'};
 return X.acts.map(a=>{const d=wall(new Date(a[4])),s=new Date(d);s.setHours(0,0,0,0);const w=X.L('acts')[a[2]]||'';return[Math.round((d0-s)/864e5),hm(d),a[0],a[1],k[a[2]]||'session',a[3],{id:w,en:w},{id:'',en:''}]})};
function pAud(){
 const LOG=X.live?audLive():AUD;
 const st=S.aud,types=['score','submit','perm','session','final'],tl={score:'tScore',submit:'tSubmit',perm:'tPerm',session:'tSession',final:'tFinal'};
 const rows=LOG.filter(a=>(st.f==='all'||a[4]===st.f)&&(a[3]+a[5]+a[6][X.lang]+a[7][X.lang]).toLowerCase().includes(st.q.toLowerCase()));
 const days=[...new Set(rows.map(a=>a[0]))];
 const dayLbl=d=>d===0?t('today'):d===1?t('yesterday'):X.fD(new Date(Date.now()-d*864e5));
 host.innerHTML=head(t('audT'),t('audP'))+
 `<section class="card"><div class="toolbar"><input type="search" id="aq" placeholder="${t('search')}" value="${esc(st.q)}" aria-label="${t('search')}">
  <div class="fchips" role="group">${['all',...types].map(k=>`<button type="button" class="fchip" data-af="${k}" aria-pressed="${st.f===k}">${k==='all'?t('all'):t(tl[k])}<span class="n">${k==='all'?LOG.length:LOG.filter(a=>a[4]===k).length}</span></button>`).join('')}</div>
  <span class="tmeta">${t('results')(rows.length)}</span></div>
  ${rows.length?days.map(d=>`<div class="tday"><h3>${dayLbl(d)}</h3><ol class="tl">${rows.filter(a=>a[0]===d).map(a=>`<li><span class="avatar" style="background:${X.hueOf(a[3])};color:#fff">${esc(a[2])}</span><div><p><b>${esc(a[3])}</b> ${esc(a[6][X.lang])}<span class="ttag tg-${a[4]}">${t(tl[a[4]])}</span></p><div class="det">${esc(a[5])}</div>${a[7][X.lang]?`<div class="det">${esc(a[7][X.lang])}</div>`:''}</div><time>${a[1]}</time></li>`).join('')}</ol></div>`).join(''):LOG.length?empty():blank('noAct','noActP')}
 </section>`;
 const q=$('aq');q.addEventListener('input',()=>{st.q=q.value;pAud();const n=$('aq');n.focus();n.setSelectionRange(n.value.length,n.value.length)});
}

/* ---------- Halaman: Pengaturan ---------- */
const DEF={org:X.live?'':'Tim Operasional',tz:'Asia/Jakarta',scale:100,dec:2,tie:'tie2',vis:'live',auto:true,login:true,exp:24,tfa:true,reopen:true,nSubmit:true,nDue:true,nInv:false,nSync:true};
let SET={...DEF,...store.get('settings',{})};
/* Mode live: nama organisasi mengikuti ruang kerja di server selama belum diganti di Pengaturan */
function orgN(){return SET.org||X.L('team')}
const SWL={auto:'sAuto',login:'sLogin',tfa:'s2fa',reopen:'sReopen'},STL={scale:'sScale',dec:'sDec',exp:'sExp'};
const sw=(k,lock)=>`<button type="button" class="switch" role="switch" data-sw="${k}" aria-checked="${lock||!!SET[k]}"${lock?' disabled':''} aria-label="${t(SWL[k]||k)}"></button>`;
const stepper=(k,min,max)=>`<span class="stepper"><button type="button" data-st="${k}" data-d="-1" aria-label="${t('dec')} ${t(STL[k])}">\u2212</button><input type="number" id="set-${k}" min="${min}" max="${max}" value="${SET[k]}" inputmode="numeric" data-sti="${k}" aria-label="${t(STL[k])}"><button type="button" data-st="${k}" data-d="1" aria-label="${t('inc')} ${t(STL[k])}">+</button></span>`;
const srow=(l,d,ctl)=>`<div class="srow"><div><b>${t(l)}</b><small>${t(d)}</small></div><div>${ctl}</div></div>`;
const LIM={scale:[10,1000],dec:[0,3],exp:[1,168]};
function pSet(){
 /* Mode live hanya menampilkan pengaturan yang benar-benar dijalankan server */
 const V=X.live,tab=S.set.tab,tabs=tabKeys.map(k=>[k,{gen:'tabGen',score:'tabScore',sec:'tabSec',notif:'tabNotif'}[k]]);
 const body={
  gen:srow('sOrg','sOrgD',`<input id="set-org" aria-label="${t('sOrg')}" maxlength="60" value="${esc(orgN())}">`)+
   srow('sLang','sLangD',`<div class="seg" role="group"><button type="button" data-lang2="id" aria-pressed="${X.lang==='id'}">Indonesia</button><button type="button" data-lang2="en" aria-pressed="${X.lang==='en'}">English</button></div>`)+
   srow('sTz',V?'sTzL':'sTzD',`<select id="set-tz" aria-label="${t('sTz')}">${['Asia/Jakarta','Asia/Makassar','Asia/Jayapura'].map(z=>`<option${SET.tz===z?' selected':''}>${z}</option>`).join('')}</select>`),
  score:srow('sScale',V?'sScaleL':'sScaleD',stepper('scale',10,1000))+srow('sDec','sDecD',stepper('dec',0,3))+
   srow('sTie',V?'sTieL':'sTieD',`<select id="set-tie" aria-label="${t('sTie')}">${['tie1','tie2','tie3'].map(v=>`<option value="${v}"${SET.tie===v?' selected':''}>${t(v)}</option>`).join('')}</select>`)+
   srow('sVis','sVisD',`<select id="set-vis" aria-label="${t('sVis')}">${[['priv','vPriv'],['live','vLive'],['final','vFinal']].map(([v,l])=>`<option value="${v}"${SET.vis===v?' selected':''}>${t(l)}</option>`).join('')}</select>`)+
   srow('sAuto','sAutoD',sw('auto',V)),
  sec:srow('sLogin','sLoginD',sw('login',true))+srow('sExp','sExpD',stepper('exp',1,168))+(V?'':srow('s2fa','s2faD',sw('tfa')))+srow('sReopen','sReopenD',sw('reopen',V)),
  notif:srow('nSubmit','nSubmitD',sw('nSubmit'))+srow('nDue','nDueD',sw('nDue'))+srow('nInv','nInvD',sw('nInv'))+srow('nSync','nSyncD',sw('nSync'))
 };
 host.innerHTML=head(t('setT'),t(V?'setPL':'setP'))+
 `<section class="card"><div class="tabs" role="tablist">${tabs.map(([k,l])=>`<button type="button" role="tab" id="tab-${k}" aria-controls="panel" aria-selected="${tab===k}" tabindex="${tab===k?0:-1}" data-tab="${k}">${t(l)}</button>`).join('')}</div>
  <div class="spanel" id="panel" role="tabpanel" aria-labelledby="tab-${tab}">${body[tab]}</div>
  <div class="sfoot"><button type="button" class="btn ghost" data-act="sreset">${t('reset')}</button><button type="button" class="btn" data-act="ssave">${t('save')}</button></div></section>`;
 const bind=(id,k,num)=>{const el=$(id);if(el)el.addEventListener('change',()=>{SET[k]=num?+el.value:el.value})};
 bind('set-org','org');bind('set-tz','tz');bind('set-tie','tie');bind('set-vis','vis');
 host.querySelectorAll('[data-sti]').forEach(el=>el.addEventListener('change',()=>{const k=el.dataset.sti,[a,b]=LIM[k];const v=Math.max(a,Math.min(b,parseInt(el.value,10)||a));SET[k]=v;el.value=v}));
}
const tabKeys=X.live?['gen','score','sec']:['gen','score','sec','notif'];
/* Mode live: nilai dari server menimpa isian di browser hanya bila di server memang berubah */
const VIS={private:'priv',live:'live',final_only:'final'},key=(o,v)=>Object.keys(o).find(k=>o[k]===v);
let orgJ='';
function setOrg(o){
 const j=JSON.stringify([o.name,o.timezone,o.evaluator_title,o.settings]);if(j===orgJ)return;orgJ=j;
 const s=o.settings||{},tt=o.evaluator_title==='Penilai'?'Evaluator':o.evaluator_title;
 SET={...DEF,org:o.name,tz:o.timezone,scale:s.score_max||DEF.scale,dec:s.decimals!=null?s.decimals:DEF.dec,tie:TIE[s.tie_rule]||DEF.tie,vis:VIS[s.visibility]||DEF.vis,exp:s.code_hours||DEF.exp};
 store.set('settings',SET);
 store.set('title',TITLES.includes(tt)?tt:'custom');if(!TITLES.includes(tt))store.set('titleCustom',tt);
}
async function saveSet(ok,b){
 if(SET.org.trim().length<2){toast({type:'error',title:t('sOrgE')});return}
 b.disabled=true;
 try{await CXlive.saveSettings({p_name:SET.org.trim(),p_timezone:SET.tz,p_settings:{score_max:SET.scale,decimals:SET.dec,tie_rule:key(TIE,SET.tie),visibility:key(VIS,SET.vis),code_hours:SET.exp}});toast({type:'success',title:t(ok)});if(route()==='pengaturan')pSet()}
 catch(e){toast({type:'error',title:CXlive.msg(e)})}
 finally{b.disabled=false}
}
const saveTitle=async()=>{const v=titleNow();if(!X.live||(store.get('title')==='custom'&&store.get('titleCustom','').length<2))return;
 try{await CXlive.saveSettings({p_evaluator_title:v})}catch(e){orgJ='';toast({type:'error',title:CXlive.msg(e)});CXlive.load().catch(()=>{})}};
const presetTitle=()=>{const s=$('fJudul'),k=store.get('title','Evaluator'),i=TITLES.indexOf(k);s.selectedIndex=i<0?TITLES.length:i;$('customWrap').hidden=i>=0;$('fCustom').value=i<0?store.get('titleCustom',''):''};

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
 else if(d.act==='imp')CXimpor.open();
 else if(d.act==='kmore'){S.kand.n+=60;pKand()}
 else if(d.act==='inv')openInv();
 else if(d.invs)openInv(null,+d.invs);
 else if(d.act==='present')openPresent();
 else if(d.act==='editw')X.editW(S.hasil.s);
 else if(d.act==='ssave'){const o=$('set-org');if(o)SET.org=o.value.trim()||DEF.org;if(X.live)return void saveSet('savedS',b);store.set('settings',SET);X.redraw();toast({type:'success',title:t('savedS')})}
 else if(d.act==='sreset'){SET={...DEF,...(X.live?{org:X.L('team')}:{})};if(X.live)return void saveSet('resetS',b);store.set('settings',SET);X.redraw();pSet();toast({title:t('resetS')})}
 else if(d.f){S.sesi.f=d.f;pSesi()}
 else if(d.sv){S.sesi.v=d.sv;pSesi()}
 else if(d.mv){moveS(+d.mv,d.to)}
 else if(d.sort){const s=S.sesi.sort;s.d=s.k===d.sort?-s.d:1;s.k=d.sort;pSesi()}
 else if(d.det)X.openS(+d.det);
 else if(d.code)openCode(+d.code);
 else if(d.tg){const x=X.sesi[+d.tg];x.s=x.s==='on'?'pause':'on';X.redraw();pSesi();toast({type:'success',title:t(x.s==='on'?'activated':'paused'),desc:x.n})}
 else if(d.ty){S.kand.ty=d.ty;pKand()}
 else if(d.title){store.set('title',d.title);pTim();saveTitle()}
 else if(d.tf){S.tim.f=d.tf;pTim()}
 else if(d.resend)openInv(EV[+d.resend]);
 else if(d.vis){const x=X.sesi[S.hasil.s];if(!X.live){sMeta(x).vis=d.vis;pHasil()}
  else if(x._vis!==d.vis){x._vis=d.vis;pHasil();CXlive.setVis(x._id,key(VIS,d.vis)).then(()=>toast({type:'success',title:t('visOk'),desc:x.n}),e=>{toast({type:'error',title:CXlive.msg(e),desc:x.n});CXlive.load().catch(()=>{})})}}
 else if(d.fmt){S.lapFmt=d.fmt;host.querySelectorAll('[data-fmt]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))}
 else if(d.dl)download(+d.dl);
 else if(d.af){S.aud.f=d.af;pAud()}
 else if(d.tab){S.set.tab=d.tab;pSet();$('tab-'+d.tab).focus()}
 else if(d.lang2){const l=document.querySelector(`.lang button[data-l="${d.lang2}"]`);if(l)l.click()}
 else if(d.sw){SET[d.sw]=!SET[d.sw];b.setAttribute('aria-checked',String(SET[d.sw]))}
 else if(d.st){const k=d.st,[a,c]=LIM[k];SET[k]=Math.max(a,Math.min(c,SET[k]+(+d.d)*(e.shiftKey?5:1)));$('set-'+k).value=SET[k]}
});
host.addEventListener('keydown',e=>{const tb=e.target.closest('[role=tab]');if(!tb)return;const i=tabKeys.indexOf(tb.dataset.tab);let n=null;
 if(e.key==='ArrowRight')n=(i+1)%tabKeys.length;else if(e.key==='ArrowLeft')n=(i+tabKeys.length-1)%tabKeys.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabKeys.length-1;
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
window.CXpages={invite:i=>openInv(null,i),setOrg,presetTitle,VIS,resetKand:()=>{S.kand={q:'',s:'all',ty:'all',n:60}},render:()=>{render0();drawBnav();if(!pres.hidden){drawPresent();pres.querySelector('[data-x]').focus()}}};
addEventListener('hashchange',drawBnav);
drawBnav();
X.redraw();
render();
}
