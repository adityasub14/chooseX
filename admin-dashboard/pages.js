/* chooseX: halaman menu. Dirender di #v-page dengan rute hash (#sesi, #kandidat, #tim, #hasil, #laporan, #audit, #pengaturan).
   Memakai state dan helper dari index.html lewat window.CX. Pola komponen mengikuti Arc UI (filter toolbar, sortable table,
   avatar group, tabs, switch, timeline, progress) dan Bencho (stepper, chip legenda, toast dengan aksi). */
{
const X=window.CX,$=id=>document.getElementById(id),esc=X.esc;
const host=$('v-page'),dash=$('v-beranda');

/* ---------- Kamus / dictionary ---------- */
const P={
id:{
 arsF:'Arsip',arsB:'Kembalikan',opensAt:d=>`Dibuka ${d}`,arsAt:'Hasil final',admT:'Admin Ruang Kerja',addA:'Undang admin',invA:'Undang Admin',admH:'Admin bisa mengatur semua sesi, kandidat, dan tim di ruang kerja ini',rOwn:'Pemilik',rAdm:'Admin',you:'Kamu',eAdm:'Email ini sudah ada di daftar admin',linkNoteV:'Bagikan pesan atau tautan ini kepadanya',lvB:'Keluar',rmA:'Keluarkan',
 invMsgA:(n,o,l,e)=>`Halo ${n},\n\n${o} mengundang kamu menjadi admin di chooseX\n\nBuka tautan ini untuk menerimanya:\n${l}\n\nMasuk atau daftar dengan email ${e}, tautan berlaku 7 hari`,
 tabAcc:'Akun',sWs:'Ruang kerja',aName:'Nama kamu',aMail:'Email',aPw:'Kata sandi',aOld:'Kata sandi sekarang',aNew:'Kata sandi baru',aPwB:'Ganti kata sandi',aOut:'Perangkat lain',aOutB:'Keluarkan semua',aNameK:'Nama disimpan',aPwK:'Kata sandi diganti',aOutK:'Perangkat lain sudah dikeluarkan',aNameE:'Nama minimal 2 karakter',aPwE:'Kata sandi minimal 8 karakter',aOldE:'Isi kata sandi sekarang',
 aDel:'Hapus akun',pubT:'Tautan publik',pubP:'Siapa pun yang punya tautan ini bisa melihat nama, peringkat, dan skor peserta tanpa masuk',pubL:'Tautan hasil',pubO:'Buka',pubOn:'Tautan publik aktif',pubOff:'Tautan publik dimatikan, tautan lama tidak berlaku lagi',pubM:(n,l)=>`Hasil ${n}\n${l}`,
 emailsQ:'Email, bisa lebih dari satu',emailsH:'Pisahkan dengan koma atau baris baru, setiap orang masuk dengan emailnya sendiri',eBad:e=>`Email ini belum benar: ${e}`,eMany:n=>`Maksimal ${n} email sekali kirim`,manyT:'Undangan Dibuat',mSent:'Email terkirim',mReady:'Siap dibagikan',mSkip:'Sudah diundang',mRole:'Punya peran lain',mFail:'Gagal',mNoMail:'Email gagal',mProg:(a,b)=>`Memproses ${a} dari ${b}`,mNote:(a,b)=>`${a} dari ${b} undangan sudah dibuat`,mAll:'Salin semua tautan',
 addV:'Beri akses hasil',ses1:'sesi',staffT:'Akses Hasil',thRole:'Peran',rEval:'Penilai',rView:'Penonton',rPres:'Presenter',role:'Peran',roleH:{evaluator:'Memberi nilai lewat aplikasi penilai',viewer:'Melihat hasil sesuai visibilitas sesi',presenter:'Menampilkan hasil di layar, termasuk saat visibilitas Privat'},emailA:'Email',emailVH:'Ia harus masuk dengan email ini',revokeA:'Cabut',cancelA:'Batalkan',invV:'Undang ke Hasil',eRole:'Email ini sudah punya peran lain di sesi tersebut',
 invMsgV:(n,o,ss,l,e)=>`Halo ${n},\n\n${o} memberi kamu akses ke hasil penilaian ${ss.join(', ')}\n\nBuka tautan ini untuk melihatnya:\n${l}\n\nMasuk atau daftar dengan email ${e}, tautan berlaku 7 hari`,
 needOn:'Aktifkan sesi dulu sebelum menutupnya',closedMv:'Sesi yang ditutup hanya bisa dibuka lagi atau difinalkan',tieDone:'Seri, urutan sudah diputuskan admin',tieB:'Tentukan urutan',openV:'Buka halaman hasil',closeB:'Tutup sesi',closed:'Sesi ditutup',openB:'Buka lagi',
 expA:'Unduh CSV',audMore:'Tampilkan yang lebih lama',audLoad:'Memuat',audFail:'Audit gagal dimuat, coba lagi',notifN:'Berlaku untuk panel notifikasi di browser ini',
 rSum:'Ringkasan',rEvs:'Penilaian selesai',
 sesiT:'Sesi Penilaian',
 kandT:'Kandidat & Objek',
 timT:t=>`Tim ${t}`,
 hasilT:'Hasil Penilaian',
 lapT:'Laporan',
 audT:'Audit',
 setT:'Pengaturan',
 impB:'Impor CSV',more:n=>`Tampilkan lagi, tersisa ${n}`,search:'Cari',all:'Semua',allS:'Semua sesi',
 thCode:'Kode sesi',thEval:'Penilai',thAct:'Aksi',codeB:'Kode & QR',activate:'Aktifkan',pauseB:'Jeda',locked:'Terkunci',
 emptyT:'Tidak ada yang cocok',noSes:'Belum ada sesi',noSesP:'Buat sesi lebih dulu di halaman Sesi Penilaian',noAct:'Belum ada aktivitas',codeNew:'Belum dibuka',
 codeT:'Kode Sesi',validUntil:'Berlaku sampai',status:'Status',active:'Aktif',revoked:'Dicabut',copy:'Salin kode',revoke:'Cabut & buat baru',
 qrNote:'Penilai tetap harus masuk dan terdaftar di sesi ini',qrDemo:'QR ini membuka aplikasi penilai simulasi',copied:'Kode disalin',copyFail:'Tidak bisa menyalin otomatis, salin manual kodenya',
 revokedT:'Kode lama dicabut',revokedD:(c,h)=>`Kode baru ${c} berlaku ${h} jam`,activated:'Sesi diaktifkan',paused:'Sesi dijeda',vTable:'Tabel',vBoard:'Papan',vA:'Tampilan',boardA:'Papan status sesi, seret kartu untuk mengubah status',emptyCol:'Seret sesi ke sini',emptyColT:'Belum ada sesi',dueL:'Tenggat',evL:n=>`${n} penilai`,lockT:'Sesi final terkunci',lockD:'Membuka ulang butuh izin admin dan tercatat di audit',noDraft:'Sesi sudah punya pengajuan, jadi tidak bisa kembali ke draf',toDraft:'Sesi dikembalikan ke draf',finVia:'Finalisasi dilakukan dengan menggeser tombol di jendela detail',moveTo:'Pindahkan ke',finB:'Finalkan',qrFail:'QR belum bisa dimuat, periksa koneksi internet',
 evalBy:(a,b)=>`${a} dari ${b} penilai`,type:'Jenis',
 titleLbl:'Sebutan penilai',customT:'Sebutan kustom',
 invite:t=>`Undang ${t}`,stTotal:'penilai',stAcc:'sudah bergabung',stSent:'menunggu jawaban',stExp:'undangan kedaluwarsa',
 thPerson:'Nama',thSess:'Sesi',thInv:'Undangan',thProg2:'Tugas selesai',acc:'Diterima',sent:'Terkirim',exp:'Kedaluwarsa',
 resend:'Kirim ulang',copyLink:'Salin tautan',
 invT:t=>`Undang ${t}`,invB:'Undang',noEvT:'Belum ada penilai',invNoS:'Undangan selalu terhubung ke satu sesi, jadi buat sesi dulu',emailQ:'Email penilai',forS:'Untuk sesi',invMore:'Undang penilai lain',invLater:'Penilai baru bisa menilai setelah sesi diaktifkan',mailT:'Undangan Terkirim',email:'Email',name:'Nama (opsional)',method:'Cara undang',viaLink:'Tautan',viaEmail:'Email',
 eEmail:'Masukkan email yang valid',eSess:'Pilih minimal satu sesi',eDup:'Email ini sudah diundang ke sesi tersebut',
 send:'Buat undangan',sendE:'Kirim email',sending:'Memproses',invAgain:'Kirim Ulang Undangan',invReady:'Undangan Siap',
 viaWa:'WhatsApp',phone:'Nomor WhatsApp (opsional)',ePhone:'Nomor WhatsApp belum benar',
 emailH:'Penilai harus masuk dengan email ini',againH:'Tautan lama tidak berlaku lagi',
 rmT:'Ingatkan Penilai',rmL:'Pesan pengingat',rmM:(n,s,k,d,l)=>`Halo${n?' '+n:''},\n\nPenilaian untuk sesi ${s} belum selesai${k?', masih ada '+k+' peserta yang menunggu nilai darimu':''}${d?'\n\nTenggatnya '+d:''}\n\nBuka di sini untuk melanjutkan:\n${l}`,openWa:'Buka WhatsApp',copyMsg:'Salin pesan',copiedS:'Tersalin',msgL:'Pesan undangan',
 mailOk:e=>`Email undangan sudah dikirim ke ${e}`,mailDemo:'Mode contoh, email tidak benar-benar dikirim',
 waNote:'Pesan sudah terisi, tinggal tekan kirim di WhatsApp',linkNote:'Bagikan pesan atau tautan ini ke penilai',
 mailErr:{EMAIL_NOT_CONFIGURED:'Email belum terkirim karena layanan email belum dipasang, kirim lewat WhatsApp atau salin tautannya',INVITE_LIMIT:'Email belum terkirim karena batas kirim hari ini sudah tercapai, kirim lewat WhatsApp atau salin tautannya',other:'Email belum terkirim, kirim lewat WhatsApp atau salin tautannya'},
 invMsg:(n,o,r,ss,l,e)=>`Halo ${n},\n\n${o} mengundang kamu menjadi ${r} di sesi ${ss.join(', ')}\n\nBuka tautan ini untuk mulai menilai:\n${l}\n\nMasuk atau daftar dengan email ${e}, tautan berlaku 7 hari`,
 session:'Sesi',prov:'Sementara',fin:'Final',visibility:'Visibilitas hasil',vPriv:'Privat',vLive:'Langsung',vFinal:'Final saja',
 vPrivD:'Hanya admin dan pengguna berwenang',vLiveD:'Hasil sementara terlihat oleh penonton yang diizinkan, penilai baru melihatnya setelah final',visOk:'Visibilitas hasil disimpan',vFinalD:'Hasil dipublikasikan setelah finalisasi',
 present:'Mode presentasi',vRank:'Peringkat',vStage:'Panggung',stNow:'Sedang tampil',stOrd:(a,b)=>`Peserta ke ${a} dari ${b}`,stNext:n=>`Berikutnya ${n}`,stLast:'Peserta terakhir',stWait:'Menunggu nilai panelis',stIn:(a,b)=>`${a} dari ${b} penilai sudah mengirim`,stProv:'Skor sementara',stFull:'Skor',stPrev:'Peserta sebelumnya',stNextB:'Peserta berikutnya',stNone:'Belum ada peserta di sesi ini',gab:'Gabungan beberapa sesi',gabT:'Hasil Gabungan',gabS:'Sesi yang digabung',gabP:'Peserta dicocokkan dari namanya, jadi tulis nama yang sama di setiap sesi',gabW:n=>`Bobot ${n}`,gabE:n=>`Total bobot sekarang ${n}%, harus tepat 100%`,gabMin:'Pilih minimal dua sesi',gabNo:'Belum ada peserta yang dinilai di semua sesi terpilih',gabTot:'Skor gabungan',gabPart:'Belum lengkap',gabPartN:(a,b)=>`${a} dari ${b} sesi`,gabX:'Unduh Excel',thRank:'Peringkat',thCand:'Kandidat',thScore:'Skor berbobot',thCrit:'Per kriteria',thSub:'Pengajuan',
 tieNote:m=>m==='tie1'?'Seri, peringkat bersama':m==='tie3'?'Seri, menunggu keputusan admin':'Seri, dipisah kriteria berbobot tertinggi',sharedRank:'Peringkat bersama',
 rulesT:'Aturan perhitungan',
 rule1:'Skor tiap penilai dihitung berbobot, jumlah (skor kriteria x bobot) dibagi 100, dan total bobot wajib 100%',
 rule2:'Skor akhir adalah rata-rata skor berbobot dari penilai yang sudah mengajukan, dengan bobot penilai sama',
 rule3:n=>`${n===2?'Skor dan peringkat memakai 2 desimal':`Skor ditampilkan dengan ${n} desimal, sedangkan peringkat selalu dihitung dari 2 desimal`}, dan skor yang sama mengikuti aturan peringkat seri di Pengaturan`,
 ruleD:'Nilai tertinggi dan terendah tiap peserta tidak ikut rata-rata, berlaku mulai 3 penilaian',dropB:'Tanpa nilai tertinggi dan terendah',
 rule4:'Penilaian yang belum lengkap tidak dihitung sebagai final',
 noCand:'Belum ada skor di sesi ini',lastUpd:'Terakhir diperbarui',progressL:'Terkumpul',exit:'Keluar',
 repNew:'Buat laporan baru',fmt:'Format',include:'Isi laporan',iScore:'Skor',iRank:'Peringkat',iCrit:'Kriteria & bobot',iProg:'Progres penilaian',iAudit:'Ringkasan audit',
 gen:'Buat laporan',genning:'Membuat laporan',history:'Riwayat laporan',dl:'Unduh',eInc:'Pilih minimal satu isi laporan',
 repDone:'Laporan siap',rTitle:'Laporan Penilaian',rMade:(d,h)=>`Dibuat ${d} pukul ${h}`,rPage:(a,b)=>`Halaman ${a} dari ${b}`,rOf:'dari',rProvNote:'Belum final, angka masih bisa berubah',rScoreT:'Skor per kriteria',rWeight:'Bobot',rCrit:'Kriteria',rTime:'Waktu',rWho:'Pelaku',rWhat:'Kegiatan',rNoAudit:'Belum ada catatan audit untuk sesi ini',rTask:'Penilaian selesai',rObj:'Kandidat dinilai penuh',dlOk:'Laporan diunduh',
 liveSt:'Status sesi',prev:'Sebelumnya',next:'Berikutnya',pageOf:(a,b)=>`Halaman ${a} dari ${b}`,dlFail:'Laporan gagal dibuat, coba lagi',
 repEmpty:'Belum ada laporan',
 tScore:'Skor',tSubmit:'Pengajuan',tPerm:'Izin',tSession:'Sesi',tFinal:'Finalisasi',today:'Hari ini',yesterday:'Kemarin',
 tabGen:'Umum',tabScore:'Penilaian',tabNotif:'Notifikasi',save:'Simpan perubahan',reset:'Kembalikan',savedS:'Pengaturan disimpan',resetS:'Pengaturan dikembalikan',
 sOrg:'Nama organisasi',sLang:'Bahasa antarmuka',
 sOrgE:'Nama organisasi minimal 2 karakter',sScaleL:'Berlaku untuk sesi baru',sTieL:'Berlaku untuk sesi yang belum final',
 sTz:'Zona waktu',
 sScale:'Skala skor maksimum',sDec:'Desimal pembulatan',sDecD:'Peringkat tetap memakai 2 desimal',
 sTie:'Aturan peringkat seri',tie1:'Peringkat bersama',tie2:'Kriteria berbobot tertinggi',tie3:'Keputusan manual admin',
 sVis:'Visibilitas default',
 sExp:'Masa berlaku kode sesi (jam)',
 nSubmit:'Penilaian yang baru masuk',nDue:'Tenggat yang mendekat atau lewat',
 nInv:'Undangan yang kedaluwarsa',
 dec:'Kurangi',inc:'Tambah'
},
en:{
 arsF:'Archive',arsB:'Restore',opensAt:d=>`Opens ${d}`,arsAt:'Final results',admT:'Workspace Admins',addA:'Invite admin',invA:'Invite an Admin',admH:'Admins can manage every session, candidate, and team member in this workspace',rOwn:'Owner',rAdm:'Admin',you:'You',eAdm:'This email is already in the admin list',linkNoteV:'Share this message or link with them',lvB:'Leave',rmA:'Remove',
 invMsgA:(n,o,l,e)=>`Hello ${n},\n\n${o} invited you to be an admin on chooseX\n\nOpen this link to accept:\n${l}\n\nLog in or sign up with ${e}, the link is valid for 7 days`,
 tabAcc:'Account',sWs:'Workspace',aName:'Your name',aMail:'Email',aPw:'Password',aOld:'Current password',aNew:'New password',aPwB:'Change password',aOut:'Other devices',aOutB:'Log out all',aNameK:'Name saved',aPwK:'Password changed',aOutK:'Other devices were logged out',aNameE:'Name must be at least 2 characters',aPwE:'Password must be at least 8 characters',aOldE:'Enter your current password',
 aDel:'Delete account',pubT:'Public link',pubP:'Anyone with this link can see the names, ranks, and scores of the participants without logging in',pubL:'Results link',pubO:'Open',pubOn:'Public link is on',pubOff:'Public link is off, the old link no longer works',pubM:(n,l)=>`Results of ${n}\n${l}`,
 emailsQ:'Email, one or more',emailsH:'Separate them with commas or new lines, everyone logs in with their own email',eBad:e=>`This email does not look right: ${e}`,eMany:n=>`At most ${n} emails at a time`,manyT:'Invitations Created',mSent:'Email sent',mReady:'Ready to share',mSkip:'Already invited',mRole:'Has another role',mFail:'Failed',mNoMail:'Email failed',mProg:(a,b)=>`Processing ${a} of ${b}`,mNote:(a,b)=>`${a} of ${b} invitations created`,mAll:'Copy all links',
 addV:'Give results access',ses1:'sessions',staffT:'Results Access',thRole:'Role',rEval:'Evaluator',rView:'Viewer',rPres:'Presenter',role:'Role',roleH:{evaluator:'Scores in the evaluator app',viewer:'Sees results according to the session visibility',presenter:'Shows results on a screen, even when visibility is Private'},emailA:'Email',emailVH:'They must log in with this email',revokeA:'Revoke',cancelA:'Cancel',invV:'Invite to Results',eRole:'This email already has another role in that session',
 invMsgV:(n,o,ss,l,e)=>`Hello ${n},\n\n${o} gave you access to the evaluation results of ${ss.join(', ')}\n\nOpen this link to see them:\n${l}\n\nLog in or sign up with ${e}, the link is valid for 7 days`,
 needOn:'Activate the session before closing it',closedMv:'A closed session can only be opened again or finalized',tieDone:'Tied, order decided by an admin',tieB:'Decide the order',openV:'Open results page',closeB:'Close session',closed:'Session closed',openB:'Open again',
 expA:'Download CSV',audMore:'Show older records',audLoad:'Loading',audFail:'The audit log could not be loaded, try again',notifN:'Applies to the notification panel in this browser',
 rSum:'Summary',rEvs:'Evaluations completed',
 sesiT:'Evaluation Sessions',
 kandT:'Candidates & Objects',
 timT:t=>`${t} Team`,
 hasilT:'Results',
 lapT:'Reports',
 audT:'Audit',
 setT:'Settings',
 impB:'Import CSV',more:n=>`Show more, ${n} left`,search:'Search',all:'All',allS:'All sessions',
 thCode:'Session code',thEval:'Evaluators',thAct:'Actions',codeB:'Code & QR',activate:'Activate',pauseB:'Pause',locked:'Locked',
 emptyT:'Nothing matches',noSes:'No sessions yet',noSesP:'Create a session first on the Evaluation Sessions page',noAct:'No activity yet',codeNew:'Not opened yet',
 codeT:'Session Code',validUntil:'Valid until',status:'Status',active:'Active',revoked:'Revoked',copy:'Copy code',revoke:'Revoke and renew',
 qrNote:'Evaluators must still sign in and be assigned to this session',qrDemo:'This QR opens the simulated evaluator app',copied:'Code copied',copyFail:'Could not copy automatically, copy the code manually',
 revokedT:'Old code revoked',revokedD:(c,h)=>`New code ${c} is valid for ${h} hours`,activated:'Session activated',paused:'Session paused',vTable:'Table',vBoard:'Board',vA:'View',boardA:'Session status board, drag a card to change its status',emptyCol:'Drag a session here',emptyColT:'No sessions yet',dueL:'Deadline',evL:n=>`${n} evaluators`,lockT:'Final sessions are locked',lockD:'Reopening needs admin permission and is recorded in the audit log',noDraft:'This session already has submissions, so it cannot go back to draft',toDraft:'Session moved back to draft',finVia:'Finalize by sliding the button in the detail window',moveTo:'Move to',finB:'Finalize',qrFail:'The QR could not load, check your internet connection',
 evalBy:(a,b)=>`${a} of ${b} evaluators`,type:'Type',
 titleLbl:'Evaluator title',customT:'Custom title',
 invite:t=>`Invite ${t}`,stTotal:'invited',stAcc:'joined',stSent:'waiting to accept',stExp:'invitations expired',
 thPerson:'Name',thSess:'Sessions',thInv:'Invitation',thProg2:'Tasks done',acc:'Accepted',sent:'Sent',exp:'Expired',
 resend:'Resend',copyLink:'Copy link',
 invT:t=>`Invite ${t}`,invB:'Invite',noEvT:'No evaluators yet',invNoS:'Every invitation belongs to a session, so create a session first',emailQ:'Evaluator email',forS:'For session',invMore:'Invite another evaluator',invLater:'Evaluators can only score once the session is active',mailT:'Invitation Sent',email:'Email',name:'Name (optional)',method:'Invite by',viaLink:'Link',viaEmail:'Email',
 eEmail:'Enter a valid email',eSess:'Choose at least one session',eDup:'This email is already invited to that session',
 send:'Create invitation',sendE:'Send email',sending:'Working',invAgain:'Resend Invitation',invReady:'Invitation Ready',
 viaWa:'WhatsApp',phone:'WhatsApp number (optional)',ePhone:'That WhatsApp number does not look right',
 emailH:'The evaluator must log in with this email',againH:'The old link stops working',
 rmT:'Remind Evaluators',rmL:'Reminder message',rmM:(n,s,k,d,l)=>`Hello${n?' '+n:''},\n\nThe evaluation for ${s} is not finished yet${k?', '+k+(k===1?' participant is':' participants are')+' still waiting for your scores':''}${d?'\n\nIt is due '+d:''}\n\nOpen this to continue:\n${l}`,openWa:'Open WhatsApp',copyMsg:'Copy message',copiedS:'Copied',msgL:'Invitation message',
 mailOk:e=>`Invitation email sent to ${e}`,mailDemo:'Sample mode, no email is actually sent',
 waNote:'The message is filled in, just press send in WhatsApp',linkNote:'Share this message or link with the evaluator',
 mailErr:{EMAIL_NOT_CONFIGURED:'The email was not sent because the email service is not set up yet, use WhatsApp or copy the link',INVITE_LIMIT:'The email was not sent because the daily limit was reached, use WhatsApp or copy the link',other:'The email was not sent, use WhatsApp or copy the link'},
 invMsg:(n,o,r,ss,l,e)=>`Hello ${n},\n\n${o} invited you as ${r} for ${ss.join(', ')}\n\nOpen this link to start evaluating:\n${l}\n\nLog in or sign up with ${e}, the link is valid for 7 days`,
 session:'Session',prov:'Provisional',fin:'Final',visibility:'Result visibility',vPriv:'Private',vLive:'Live',vFinal:'Final only',
 vPrivD:'Only admins and authorized users',vLiveD:'Provisional results visible to permitted viewers, evaluators see them once final',visOk:'Result visibility saved',vFinalD:'Results published after finalization',
 present:'Presentation mode',vRank:'Ranking',vStage:'Stage',stNow:'On stage now',stOrd:(a,b)=>`Participant ${a} of ${b}`,stNext:n=>`Up next ${n}`,stLast:'Last participant',stWait:'Waiting for the scores',stIn:(a,b)=>`${a} of ${b} evaluators submitted`,stProv:'Provisional score',stFull:'Score',stPrev:'Previous participant',stNextB:'Next participant',stNone:'No participants in this session yet',gab:'Several sessions combined',gabT:'Combined Results',gabS:'Sessions to combine',gabP:'Participants are matched by name, so use the same name in every session',gabW:n=>`Weight of ${n}`,gabE:n=>`Total weight is ${n}%, it must be exactly 100%`,gabMin:'Choose at least two sessions',gabNo:'No participant has scores in every chosen session yet',gabTot:'Combined score',gabPart:'Incomplete',gabPartN:(a,b)=>`${a} of ${b} sessions`,gabX:'Download Excel',thRank:'Rank',thCand:'Candidate',thScore:'Weighted score',thCrit:'Per criterion',thSub:'Submissions',
 tieNote:m=>m==='tie1'?'Tied, shared rank':m==='tie3'?'Tied, awaiting an admin decision':'Tied, separated by the highest-weight criterion',sharedRank:'Shared rank',
 rulesT:'Calculation rules',
 rule1:'Each evaluator score is weighted, the sum of (criterion score x weight) divided by 100, and weights must total 100%',
 rule2:'The final score averages the weighted scores of evaluators who submitted, with equal evaluator weights',
 rule3:n=>`${n===2?'Scores and rankings use 2 decimals':`Scores are shown with ${n} decimal${n===1?'':'s'}, while rankings always use 2 decimals`}, and equal scores follow the tie rule set in Settings`,
 ruleD:'The highest and lowest scores of each participant are left out of the average, from 3 evaluations on',dropB:'Highest and lowest dropped',
 rule4:'Incomplete evaluations are never treated as final',
 noCand:'No scores in this session yet',lastUpd:'Last updated',progressL:'Submitted',exit:'Exit',
 repNew:'Create a new report',fmt:'Format',include:'Report contents',iScore:'Scores',iRank:'Rankings',iCrit:'Criteria & weights',iProg:'Evaluation progress',iAudit:'Audit summary',
 gen:'Create report',genning:'Creating report',history:'Report history',dl:'Download',eInc:'Choose at least one content item',
 repDone:'Report ready',rTitle:'Evaluation Report',rMade:(d,h)=>`Created ${d} at ${h}`,rPage:(a,b)=>`Page ${a} of ${b}`,rOf:'of',rProvNote:'Not final yet, figures may still change',rScoreT:'Scores by criterion',rWeight:'Weight',rCrit:'Criterion',rTime:'Time',rWho:'Person',rWhat:'Activity',rNoAudit:'No audit records for this session yet',rTask:'Evaluations completed',rObj:'Candidates fully scored',dlOk:'Report downloaded',
 liveSt:'Session status',prev:'Previous',next:'Next',pageOf:(a,b)=>`Page ${a} of ${b}`,dlFail:'The report could not be created, try again',
 repEmpty:'No reports yet',
 tScore:'Score',tSubmit:'Submission',tPerm:'Permission',tSession:'Session',tFinal:'Finalization',today:'Today',yesterday:'Yesterday',
 tabGen:'General',tabScore:'Scoring',tabNotif:'Notifications',save:'Save changes',reset:'Restore',savedS:'Settings saved',resetS:'Settings restored',
 sOrg:'Organization name',sLang:'Interface language',
 sOrgE:'Organization name needs at least 2 characters',sScaleL:'Applies to new sessions',sTieL:'Applies to sessions that are not final',
 sTz:'Time zone',
 sScale:'Maximum score',sDec:'Rounding decimals',sDecD:'Rankings still use 2 decimals',
 sTie:'Tie ranking rule',tie1:'Shared rank',tie2:'Highest-weight criterion',tie3:'Manual admin decision',
 sVis:'Default visibility',
 sExp:'Session code validity (hours)',
 nSubmit:'Newly received evaluations',nDue:'Deadlines approaching or passed',
 nInv:'Expired invitations',
 dec:'Decrease',inc:'Increase'
}};
const t=k=>{const d=P[X.lang]||P.id;return k in d?d[k]:X.L(k)};
const RULES=d=>['rule1','rule2',...(d?['ruleD']:[]),'rule3','rule4'];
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
const head=(title,btns='')=>`<section class="phead"><h1>${title}</h1><div class="acts2">${btns}</div></section>`;
const blank=(a,b)=>`<div class="empty"><b>${t(a)}</b>${b?t(b):''}</div>`;
const empty=()=>blank('emptyT');
const sortTh=(key,label,st)=>`<th${st.k===key?` aria-sort="${st.d>0?'ascending':'descending'}"`:''}><button type="button" class="sort" data-sort="${key}">${label}<span class="ar" aria-hidden="true">${st.k===key?(st.d>0?'\u25B2':'\u25BC'):''}</span></button></th>`;
const parseD=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const S={sesi:{q:'',f:'all',sort:{k:'due',d:1},v:'tabel'},kand:{q:'',s:'all',ty:'all',n:60},tim:{q:'',f:'all'},hasil:{s:0},aud:{q:'',f:'all'},set:{tab:'gen'},lapFmt:'pdf'};

/* ---------- Data tambahan / extra sample data ---------- */
const meta=new Map();
const sMeta=x=>{if(!meta.has(x.n)){const r=seed(x.n);const m0=x.m0||{};meta.set(x.n,{code:m0.code||mkCode(r),exp:m0.exp?new Date(m0.exp):new Date(Date.now()+(6+Math.floor(r()*18))*36e5),vis:m0.vis||'live',pub:!!m0.pub})}return meta.get(x.n)};
/* Mode live: kode asli dibuat server saat dialog Kode & QR dibuka, jadi tabel tidak menampilkan kode karangan */
const codeOf=x=>X.live?(window.CXlive&&CXlive.known(x))||t('codeNew'):sMeta(x).code;
/* Daftar penilai dipakai bersama dengan Beranda (X.evs). Jumlah tugas dihitung dari kandidat di setiap sesi */
const EV=X.evs,saveEV=()=>X.redraw();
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
if(X.duta)AUD.splice(0,AUD.length,
 [0,'19:42','SU','Sari Utami','submit','Unjuk Bakat',{id:'mengajukan penilaian Elvira Natasya',en:'submitted the evaluation for Elvira Natasya'},{id:'',en:''}],
 [0,'19:41','HP','Hadi Prasetyo','submit','Unjuk Bakat',{id:'mengajukan penilaian Elvira Natasya',en:'submitted the evaluation for Elvira Natasya'},{id:'',en:''}],
 [0,'19:00','NP','Nara Putri','session','Unjuk Bakat',{id:'mengaktifkan sesi',en:'activated the session'},{id:'Status Draf \u2192 Aktif',en:'Status Draft \u2192 Active'}],
 [2,'16:30','NP','Nara Putri','final','Wawancara',{id:'memfinalkan hasil sesi',en:'finalized the session results'},{id:'40 dari 40 penilaian lengkap, hasil dikunci',en:'40 of 40 evaluations complete, results locked'}]);
if(!X.live&&X.savedAud())AUD.splice(0,AUD.length,...X.savedAud());
const REP=store.get('reports',[]);

/* ---------- Halaman: Sesi Penilaian ---------- */
function pSesi(){
 const st=S.sesi,all=X.sesi.map((x,i)=>({...x,i,m:sMeta(x),code:codeOf(x)}));
 if(st.f==='arsip'&&!X.arsip.length)st.f='all';
 const ars=X.arsip.filter(a=>a.n.toLowerCase().includes(st.q.toLowerCase()));
 const cnt=k=>k==='arsip'?X.arsip.length:k==='all'?all.length:all.filter(x=>x.s===k).length;
 let rows=all.filter(x=>(st.f==='all'||x.s===st.f)&&x.n.toLowerCase().includes(st.q.toLowerCase()));
 const so={name:x=>x.n.toLowerCase(),status:x=>x.s,prog:x=>x.t?x.d/x.t:0,due:x=>x.due||'9999',ev:x=>x.ev};
 rows.sort((a,b)=>{const A=so[st.sort.k](a),B=so[st.sort.k](b);return(A>B?1:A<B?-1:0)*st.sort.d});
 host.innerHTML=head(t('sesiT'),`<button class="btn" data-act="new">${X.L('newS')}</button>`)+
 `<section class="card"><div class="toolbar"><input type="search" id="sq" placeholder="${t('search')}" value="${esc(st.q)}" aria-label="${t('search')}">
  ${st.v==='papan'?'':`<div class="fchips" role="group">${['all','on','draft','pause','closed','final',...(X.arsip.length?['arsip']:[])].filter(k=>k!=='closed'||cnt(k)).map(k=>`<button type="button" class="fchip" data-f="${k}" aria-pressed="${st.f===k}">${k==='all'?t('all'):k==='arsip'?t('arsF'):X.L(k)}<span class="n">${cnt(k)}</span></button>`).join('')}</div>`}
  <div class="seg" role="group" aria-label="${t('vA')}"><button type="button" data-sv="tabel" aria-pressed="${st.v!=='papan'}">${t('vTable')}</button><button type="button" data-sv="papan" aria-pressed="${st.v==='papan'}">${t('vBoard')}</button></div></div>
  ${st.v==='papan'?board(all.filter(x=>x.n.toLowerCase().includes(st.q.toLowerCase()))):st.f==='arsip'?(ars.length?`<div class="tscroll"><table class="tbl"><thead><tr><th>${X.L('thName')}</th><th>${X.L('thStatus')}</th><th style="text-align:right">${t('thAct')}</th></tr></thead><tbody>${ars.map(a=>`<tr><td><b>${esc(a.n)}</b><small>${esc(X.L('c_'+a.k))}</small></td><td><span class="pill p-final">${t('arsAt')}</span></td><td><div class="rowbtns"><button class="mini" data-ars="${esc(a.id)}">${t('arsB')}</button></div></td></tr>`).join('')}</tbody></table></div>`:empty()):rows.length?`<div class="tscroll"><table class="tbl"><thead><tr>${sortTh('name',X.L('thName'),st.sort)}${sortTh('status',X.L('thStatus'),st.sort)}${sortTh('prog',X.L('thProg'),st.sort)}<th class="hide-sm">${t('thCode')}</th>${sortTh('ev',t('thEval'),st.sort)}${sortTh('due',X.L('thDue'),st.sort)}<th style="text-align:right">${t('thAct')}</th></tr></thead><tbody>
  ${rows.map(x=>`<tr tabindex="0" data-open="ses" data-i="${x.i}"><td><b>${esc(x.n)}</b><small>${esc(X.L('c_'+x.k))}</small></td><td><span class="pill p-${x.s}">${X.stL(x)}</span>${x.s==='draft'&&x.at?`<small class="when">${t('opensAt')(CXkelola.when(x.at,X.lang))}</small>`:''}</td><td>${X.ticks(x.d,x.t,24)}</td>
   <td class="hide-sm"><span class="code">${x.code}</span></td><td>${x.ev}</td><td class="due">${x.due?X.fD(parseD(x.due)):X.L('noDue')}</td>
   <td><div class="rowbtns">${x.s==='final'?'':`<button class="mini" data-invs="${x.i}">${t('invB')}</button>`}<button class="mini" data-code="${x.i}">${t('codeB')}</button>${x.s==='final'?`<span class="klock">${t('locked')}</span>`:x.s==='on'?`<button class="mini" data-tg="${x.i}">${t('pauseB')}</button>`:`<button class="mini pri" data-tg="${x.i}">${t(x.s==='closed'?'openB':'activate')}</button>`}</div></td></tr>`).join('')}
  </tbody></table></div>`:empty()}</section>`;
 const q=$('sq');q.addEventListener('input',()=>{st.q=q.value;pSesi();const n=$('sq');n.focus();n.setSelectionRange(n.value.length,n.value.length)});
}
/* Papan status sesi (kanban): seret kartu antar kolom, atau pakai tombol Pindahkan ke */
const COLS=['draft','on','pause','closed','final'];
const NEXT={draft:['on'],on:['pause','closed'],pause:['on','closed'],closed:['on','final'],final:[]};
function board(list){
 return `<div class="kb" role="region" aria-label="${t('boardA')}">${COLS.map(k=>{const xs=list.filter(x=>x.s===k);
  return `<div class="kcol" data-col="${k}"><div class="kh"><span class="pill p-${k}">${X.L(k)}</span><span class="kn">${xs.length} ${t("ses1")}</span></div>
  <div class="kl">${xs.map(x=>{const pc=x.t?Math.round(x.d/x.t*100):0;return `<article class="kc${k==='final'?' lock':''}" draggable="${k!=='final'}" data-ks="${x.i}" tabindex="0" role="button" data-open="ses" data-i="${x.i}" aria-label="${esc(x.n)}, ${X.L(k)}">
   <div class="kt"><span class="kcat">${esc(X.L('c_'+x.k))}</span><span class="code">${x.code}</span></div>
   <b>${esc(x.n)}</b>
   <div class="kp"><div class="kbar"><i style="width:${pc}%"></i></div><span>${x.d} ${X.L("of")} ${x.t}</span></div>
   ${x.s==='draft'&&x.at?`<div class="km"><span>${t('opensAt')(CXkelola.when(x.at,X.lang))}</span></div>`:''}<div class="km"><span>${t('evL')(x.ev)}</span><span>${t('dueL')} ${x.due?X.fS(parseD(x.due)):X.L('noDue')}</span></div>
   <div class="kf">${x.s==='final'?'':`<button class="mini" data-invs="${x.i}">${t('invB')}</button>`}${k==='final'?`<span class="klock">${t('locked')}</span>`:NEXT[k].map(n=>`<button class="mini${n==='on'?' pri':''}" data-mv="${x.i}" data-to="${n}" aria-label="${t('moveTo')} ${X.L(n)}">${t(k==='closed'&&n==='on'?'openB':{on:'activate',pause:'pauseB',closed:'closeB',final:'finB'}[n])}</button>`).join('')}</div>
  </article>`}).join('')}<div class="kdrop">${t(matchMedia('(hover:hover)').matches?'emptyCol':'emptyColT')}</div></div></div>`}).join('')}</div>`;
}
const setS=(x,to)=>{const f=x.s;x.s=to;x.at='';X.log('session',x.n,{id:'mengubah status sesi',en:'changed the session status'},{id:`${X.T.id[f]} \u2192 ${X.T.id[to]}`,en:`${X.T.en[f]} \u2192 ${X.T.en[to]}`})};
const moveS=(i,to)=>{const x=X.sesi[i];if(!x||x.s===to)return;
 if(x.s==='final'){toast({type:'error',title:t('lockT'),desc:t('lockD')});return}
 if(to==='closed'&&x.s==='draft'){toast({type:'error',title:t('needOn'),desc:x.n});return}
 if(to==='closed'||x.s==='closed'&&to==='on'){CXkelola.status(i,to);return}
 if(x.s==='closed'&&to!=='final'){toast({type:'error',title:t('closedMv'),desc:x.n});return}
 if(to==='final'){X.openS(i);$('dlgS').addEventListener('close',()=>{X.redraw();if(route()==='sesi')pSesi()},{once:true});toast({title:t('finVia'),desc:x.n});return}
 if(to==='draft'){if(x.d>0){toast({type:'error',title:t('noDraft'),desc:x.n});return}setS(x,'draft');X.redraw();pSesi();toast({type:'success',title:t('toDraft'),desc:x.n});return}
 setS(x,to);X.redraw();pSesi();toast({type:'success',title:t(to==='on'?'activated':'paused'),desc:x.n})};
let dragI=null;
host.addEventListener('dragstart',e=>{const c=e.target.closest&&e.target.closest('.kc[data-ks]');if(!c||c.classList.contains('lock'))return;dragI=+c.dataset.ks;c.classList.add('drag');e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',String(dragI))}catch(_){}});
host.addEventListener('dragend',()=>{dragI=null;host.querySelectorAll('.kc.drag,.kcol.over').forEach(n=>n.classList.remove('drag','over'))});
host.addEventListener('dragover',e=>{const col=e.target.closest&&e.target.closest('.kcol');if(!col||dragI==null)return;e.preventDefault();host.querySelectorAll('.kcol.over').forEach(n=>n!==col&&n.classList.remove('over'));col.classList.add('over')});
host.addEventListener('drop',e=>{const col=e.target.closest&&e.target.closest('.kcol');if(!col||dragI==null)return;e.preventDefault();const i=dragI;dragI=null;moveS(i,col.dataset.col)});

let qrLib=null;
const loadQR=()=>qrLib||(qrLib=new Promise((ok,no)=>{if(window.QRCode)return ok();const s=document.createElement('script');s.src='../lib/qrcode.js';s.onload=ok;s.onerror=()=>{qrLib=null;no()};document.head.appendChild(s)}));
const dlgCode=document.createElement('dialog');dlgCode.setAttribute('aria-labelledby','codeT');document.body.appendChild(dlgCode);
async function openCode(i){
 const x=X.sesi[i];let m=sMeta(x);
 if(X.live&&window.CXlive){try{m=await CXlive.code(x,false)}catch(e){toast({type:'error',title:CXlive.msg(e),desc:x.n});return}if(route()==='sesi')pSesi()}
 const paint=()=>{dlgCode.innerHTML=`<div class="mh"><div><h3 id="codeT">${t('codeT')}</h3><p class="hint" style="margin:2px 0 0">${esc(x.n)}</p></div><button type="button" class="xbtn" data-x aria-label="${X.L('close')}">×</button></div>
  <div class="mb"><div class="codebig">${m.code}</div><div class="qrbox" id="qr" role="img" aria-label="QR ${m.code}"></div><p class="hint" style="text-align:center;margin:0">${t(window.CXDB&&CXDB.demo?'qrDemo':'qrNote')}</p>
  <dl class="kv"><dt>${t('status')}</dt><dd>${x.s==='final'?t('locked'):t('active')}</dd><dt>${t('validUntil')}</dt><dd>${X.fD(m.exp)} ${m.exp.toLocaleTimeString(X.lang==='en'?'en-GB':'id-ID',{hour:'2-digit',minute:'2-digit'}).replace('.',':')}</dd></dl>
  <div class="btnrow"><button type="button" class="btn" data-cp>${t('copy')}</button>${x.s==='final'?'':`<button type="button" class="btn ghost" data-rv>${t('revoke')}</button>`}</div></div>`;
  dlgCode.querySelector('[data-x]').onclick=()=>dlgCode.close();
  dlgCode.querySelector('[data-cp]').onclick=()=>copy(m.code,t('copied'));
  const rv=dlgCode.querySelector('[data-rv]');if(rv)rv.onclick=async()=>{if(X.live&&window.CXlive){try{m=await CXlive.code(x,true)}catch(e){toast({type:'error',title:CXlive.msg(e),desc:x.n});return}}else{m.code=rndCode();m.exp=new Date(Date.now()+store.get('settings',DEF).exp*36e5)}paint();toast({type:'success',title:t('revokedT'),desc:t('revokedD')(m.code,SET.exp)});if(route()==='sesi')pSesi()};
  loadQR().then(()=>{const b=$('qr');if(!b)return;b.innerHTML='';new QRCode(b,{text:new URL((window.CXDB&&CXDB.demo?'../penilai/?'+CXDB.q+'&kode=':'../auth/?kode=')+m.code,location.href).href,width:192,height:192,colorDark:'#0a0d14',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.M})}).catch(()=>{const b=$('qr');if(b){b.textContent=t('qrFail');b.style.cssText='color:#0a0d14;font-size:13px;text-align:center;padding:16px'}});
 };
 paint();dlgCode.showModal();
}

/* ---------- Halaman: Kandidat & Objek ---------- */
function pKand(){
 const st=S.kand,ss=X.sesi.map(x=>x.n);
 const types=X.KIND.filter(k=>st.ty===k||X.cands.some(c=>c.t===k));
 const rows=X.cands.filter(c=>(st.s==='all'||c.s===st.s)&&(st.ty==='all'||c.t===st.ty)&&c.n.toLowerCase().includes(st.q.toLowerCase())).sort((a,b)=>(b.fresh?1:0)-(a.fresh?1:0)||(b.sc??-1)-(a.sc??-1));
 host.innerHTML=head(t('kandT'),`<button class="btn ghost" data-act="imp">${t('impB')}</button><button class="btn" data-act="addc">${X.L('addC')}</button>`)+
 `<section class="card"><div class="toolbar"><input type="search" id="kq" placeholder="${t('search')}" value="${esc(st.q)}" aria-label="${t('search')}">
  <select id="ks" aria-label="${t('session')}"><option value="all">${t('allS')}</option>${ss.map(n=>`<option${st.s===n?' selected':''}>${esc(n)}</option>`).join('')}</select>
  <div class="fchips" role="group" aria-label="${t('type')}">${['all',...types].map(k=>`<button type="button" class="fchip" data-ty="${k}" aria-pressed="${st.ty===k}">${k==='all'?t('all'):X.L('t_'+k)}</button>`).join('')}</div></div>
  ${rows.length?`<div class="cgrid" id="kgrid" style="padding-top:16px">${rows.slice(0,st.n).map(c=>{const so=X.sesi.find(x=>x.n===c.s),tot=c.tot||0,a=c.a||0;
   return `<div class="ctile" role="button" tabindex="0" data-open="cand" data-id="${c.id}">${X.ppHTML(c,0)}<div class="cinfo"><b>${esc(c.n)}</b><small class="tysy"><span data-sy="${{person:'person',company:'firm',project:'flag',product:'box'}[c.t]||'team'}" data-sm="o">${X.L('t_'+c.t)}</span>${esc(c.s)}</small></div>
   <div class="sc">${c.sc!=null?`<b>${nfx(c.sc)}</b>${X.stS(so&&so.s==='final')}`:`<small>${X.L('noScore')}</small>`}<span class="rank" style="background:none;color:var(--mute);font-weight:500" data-sy="person" data-sm="t" data-tip="${t('evalBy')(a,tot)}" role="img" aria-label="${t('evalBy')(a,tot)}">${a}/${tot}</span></div></div>`}).join('')}</div>${rows.length>st.n?`<div class="kmore"><button class="btn ghost" data-act="kmore">${t('more')(rows.length-st.n)}</button></div>`:''}`:empty()}</section>`;
 const q=$('kq');q.addEventListener('input',()=>{st.q=q.value;pKand();const n=$('kq');n.focus();n.setSelectionRange(n.value.length,n.value.length)});
 $('ks').addEventListener('change',e=>{st.s=e.target.value;pKand()});
}

/* ---------- Halaman: Tim Penilai ---------- */
const TITLES=['Evaluator','Asesor','Panelis','Rater','Reviewer','Juri'];
const TL={Asesor:'Assessor',Panelis:'Panelist',Juri:'Judge'},titleLbl=k=>X.lang==='en'?TL[k]||k:k;
const titleKey=v=>TITLES.find(k=>k===v||TL[k]===v)||(v==='Penilai'?'Evaluator':'');
const curTitle=()=>{const k=store.get('title','Evaluator');return k==='custom'?(store.get('titleCustom','')||'Evaluator'):titleLbl(k)};
/* Tanpa sebutan khusus, halaman memakai kata Penilai seperti di menu */
/* Sebutan di pesan undangan mengikuti sesinya, misalnya Juri, selama semua sesi yang dipilih memakai sebutan yang sama */
const wordOf=l=>{const j=l[0]&&l[0].j;return j&&j!=='Evaluator'&&l.every(x=>x.j===j)?titleLbl(titleKey(j)||j):evWord()};
const evWord=()=>{const c=curTitle();return c==='Evaluator'&&X.lang!=='en'?'Penilai':c};
function pTim(){
 const st=S.tim,T0=evWord(),k=store.get('title','Evaluator');
 const cnt=s=>s==='all'?EV.length:EV.filter(e=>e.st===s).length;
 const rows=EV.map((e,i)=>({...e,i})).filter(e=>(st.f==='all'||e.st===st.f)&&(e.n+e.e).toLowerCase().includes(st.q.toLowerCase()));
 host.innerHTML=head(t('timT')(T0),EV.length?`<button class="btn" data-act="inv">${t('invite')(T0)}</button>`:'')+
 (EV.length?`<section class="strip" role="group" aria-label="${t('thInv')}">${[['stTotal','all'],['stAcc','acc'],['stSent','sent'],['stExp','exp']].map(([l,s])=>`<button type="button" class="card stat" data-tf="${s}" aria-pressed="${st.f===s}"><span class="num"><b>${cnt(s)}</b> ${t(l)}</span></button>`).join('')}</section>
<section class="card"><div class="toolbar"><input type="search" id="tq" placeholder="${t('search')}" value="${esc(st.q)}" aria-label="${t('search')}"></div>
  ${rows.length?`<div class="tscroll"><table class="tbl"><thead><tr><th>${t('thPerson')}</th><th class="hide-sm">${t('thSess')}</th><th>${t('thInv')}</th><th class="hide-sm">${t('thProg2')}</th><th style="text-align:right">${t('thAct')}</th></tr></thead><tbody>
  ${rows.map(e=>`<tr tabindex="0" data-open="ev" data-e="${esc(e.e)}"><td><div class="person">${X.avHTML(e)}<div><b>${esc(e.n)}</b><small>${esc(e.e)}</small></div></div></td>
   <td class="hide-sm"><div class="schips">${e.ss.map(s=>X.sesi[s]?`<span class="schip">${esc(X.sesi[s].n)}</span>`:'').join('')}</div></td>
   <td><span class="pill p-${e.st}">${t(e.st)}</span></td><td class="hide-sm">${X.ticks(e.d,e.tot,20)}</td>
   <td><div class="rowbtns">${e.st!=='acc'?`<button class="mini pri" data-resend="${e.i}">${t('resend')}</button>`:''}</div></td></tr>`).join('')}
  </tbody></table></div>`:empty()}</section>
`:`<section class="card noev"><b>${t('noEvT')}</b><button class="btn" data-act="inv">${t('invite')(T0)}</button></section>`)+(X.sesi.length?staffCard():'')+admCard()+`<section class="card"><div class="ph"><h2>${t('titleLbl')}</h2></div>
   <div class="tbody"><div class="titles" role="group" aria-label="${t('titleLbl')}">${[...TITLES,'custom'].map(x=>`<button type="button" class="fchip" data-title="${x}" aria-pressed="${k===x}">${x==='custom'?X.L('custom'):titleLbl(x)}</button>`).join('')}</div>
   ${k==='custom'?`<label><span>${t('customT')}</span><input id="tcust" maxlength="30" value="${esc(store.get('titleCustom',''))}"></label>`:''}</div></section>`;
 const q=$('tq');if(q)q.addEventListener('input',()=>{st.q=q.value;pTim();const n=$('tq');n.focus();n.setSelectionRange(n.value.length,n.value.length)});
 const tc=$('tcust');if(tc)tc.addEventListener('change',()=>{store.set('titleCustom',tc.value.trim());pTim();saveTitle()});
}
/* Penonton dan presenter: hanya membuka halaman hasil, tidak pernah menilai */
const staffCard=()=>{const l=X.staff;return `<section class="card"><div class="ph"><h2>${t('staffT')}</h2><button class="mini" data-act="addv">${t('addV')}</button></div>${l.length?`<ul class="staff">${l.map((p,k)=>`<li><span class="avatar" style="background:${X.hueOf(p.n)};color:#fff">${esc(X.initials(p.n))}</span><div><b>${esc(p.n)}</b><small>${esc(p.e)}</small></div><span class="pill p-draft">${t(p.role==='presenter'?'rPres':'rView')}</span>${p.st==='acc'?'':`<span class="pill p-${p.st}">${t(p.st)}</span>`}<div class="sacc">${p.ss.filter(i=>X.sesi[i]).map(i=>`<span class="schip">${esc(X.sesi[i].n)}${p.st==='acc'||CXkelola.can('v2')?`<button type="button" class="chx" data-rs="${p.st==='acc'?'x':'r'}|${k}|${i}" aria-label="${t(p.st==='acc'?'revokeA':'cancelA')} ${esc(p.n)}, ${esc(X.sesi[i].n)}">×</button>`:''}</span>`).join('')}</div></li>`).join('')}</ul>`:''}</section>`};
/* Admin tambahan memakai ruang kerja yang sama. Hanya pemilik yang bisa mengundang dan mengeluarkan */
const admCard=()=>{const l=X.admins,own=!X.live||X.role==='owner';if(!l.length||!CXkelola.can('v3'))return'';
 return `<section class="card"><div class="ph"><h2>${t('admT')}</h2>${own?`<button class="mini" data-act="adda">${t('addA')}</button>`:''}</div><ul class="staff">${l.map((p,k)=>`<li><span class="avatar" style="background:${X.hueOf(p.n)};color:#fff">${esc(X.initials(p.n))}</span><div><b>${esc(p.n)}</b><small>${esc(p.e)}</small></div>${p.me?`<span class="pill p-on">${t('you')}</span>`:''}<span class="pill p-draft">${t(p.role==='owner'?'rOwn':'rAdm')}</span>${p.st==='acc'?'':`<span class="pill p-${p.st}">${t(p.st)}</span>`}${p.role==='owner'||!own&&!p.me?'':`<button class="mini" data-da="${k}" aria-label="${t(p.me?'lvB':p.st==='acc'?'rmA':'cancelA')} ${esc(p.n)}">${t(p.me?'lvB':p.st==='acc'?'rmA':'cancelA')}</button>`}</li>`).join('')}</ul></section>`};
const dlgInv=document.createElement('dialog');dlgInv.setAttribute('aria-labelledby','invT');document.body.appendChild(dlgInv);
/* 0812, 62812, dan +62 812 menjadi 62812 untuk wa.me. Kosong berarti admin memilih kontak sendiri */
const waNum=v=>{let n=v.replace(/[\s().-]/g,'');if(!n)return'';if(!/^\+?\d+$/.test(n))return null;n=n[0]==='+'?n.slice(1):n.startsWith('00')?n.slice(2):n[0]==='0'?'62'+n.slice(1):n[0]==='8'?'62'+n:n;return/^[1-9]\d{8,14}$/.test(n)?n:null};
const waUrl=(n,msg)=>`https://wa.me/${n}?text=${encodeURIComponent(msg)}`;
/* Sesi yang baru dibuat mungkin masih disimpan, jadi tunggu sampai punya id dari server */
const liveIds=async l=>{for(let k=0;k<50;k++){const ids=l.map(o=>o._id||(X.sesi.find(x=>x.n===o.n&&x._id)||{})._id);if(ids.every(Boolean))return ids;await new Promise(r=>setTimeout(r,160))}throw new Error('SESSION_NOT_FOUND')};
/* row terisi = kirim ulang undangan yang belum diterima, email dan sesinya sudah pasti */
/* pre = nomor sesi yang langsung dipilih. Kalau hanya ada satu sesi terbuka, sesi itu dipakai tanpa bertanya */
function openInv(row,pre,role='evaluator'){
 const adm=role==='admin',see=!adm&&role!=='evaluator',mailOk=!see&&!adm||!X.live||CXkelola.can('v3');let m=mailOk?'email':'wa',busy=false;const T0=evWord(),list=X.sesi.slice(),again=!!row,many=!again&&!adm,lb=s=>`<span class="invl">${s}</span>`;
 const open=list.map((x,i)=>i).filter(i=>see||list[i].s!=='final'),mine=again?row.ss.filter(i=>list[i]):open.length===1?open:[];
 if(!again&&!adm&&!open.length){
  dlgInv.innerHTML=`<div class="mh"><h3 id="invT">${t('invT')(T0)}</h3><button type="button" class="xbtn" data-x aria-label="${X.L('close')}">×</button></div><div class="mb"><p class="invnote">${t('invNoS')}</p></div><div class="mf"><button type="button" class="btn" data-ns>${X.L('newS')}</button></div>`;
  dlgInv.querySelector('[data-x]').onclick=()=>dlgInv.close();
  dlgInv.querySelector('[data-ns]').onclick=()=>{dlgInv.close();X.newSession()};
  if(!dlgInv.open)dlgInv.showModal();dlgInv.querySelector('[data-ns]').focus();return}
 const sel=open.includes(pre)?pre:-1;
 dlgInv.innerHTML=`<form novalidate><div class="mh"><h3 id="invT">${again?t('invAgain'):adm?t('invA'):see?t('invV'):t('invT')(T0)}</h3><button type="button" class="xbtn" data-x aria-label="${X.L('close')}">×</button></div>
  <div class="mb"><label><span>${t(many?'emailsQ':see||adm?'emailA':'emailQ')}</span>${many?`<textarea id="ie" rows="2" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>`:`<input id="ie" type="email" autocomplete="off" autocapitalize="off" value="${again?esc(row.e):''}"${again?' readonly':''}>`}<small class="hint">${t(many?'emailsH':see||adm?'emailVH':'emailH')}</small></label>
  ${see?`<div>${lb(t('role'))}<div class="ways two" role="group" aria-label="${t('role')}">${[['viewer','rView'],['presenter','rPres']].map(([k,l])=>`<button type="button" data-r="${k}" aria-pressed="${k===role}"><b>${t(l)}</b><small>${t('roleH')[k]}</small></button>`).join('')}</div></div>`:''}
  ${again?'':`<label id="inL"><span>${t('name')}</span><input id="in" maxlength="60" autocomplete="off"></label>`}
  ${adm?`<p class="hint" style="margin:0">${t('admH')}</p>`:`<div>${lb(t('forS'))}<div class="checks">${mine.length?mine.map(i=>`<span class="schip">${esc(list[i].n)}</span>`).join(''):open.map(i=>`<label class="check"><input type="checkbox" value="${i}"${i===sel?' checked':''}>${esc(list[i].n)}</label>`).join('')}</div></div>`}
  <div>${lb(t('method'))}<div class="ways" role="group" aria-label="${t('method')}">${[['email','viaEmail'],['wa','viaWa'],['link','viaLink']].slice(mailOk?0:1).map(([k,l])=>`<button type="button" data-m="${k}" aria-pressed="${k===m}"><b>${t(l)}</b></button>`).join('')}</div></div>
  <label id="iwL"${m==='wa'?'':' hidden'}><span>${t('phone')}</span><input id="iw" type="tel" inputmode="tel" autocomplete="off"></label>
  ${again?`<p class="hint" style="margin:0">${t('againH')}</p>`:''}
  <p class="err" id="ierr" role="alert"></p></div>
  <div class="mf"><button class="btn" type="submit" id="isub">${t(m==='email'?'sendE':'send')}</button></div></form>`;
 const q=s=>dlgInv.querySelector(s),err=(s,f)=>{q('#ierr').textContent=s;f&&f.focus()};
 dlgInv.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>dlgInv.close());
 dlgInv.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{if(busy)return;m=b.dataset.m;dlgInv.querySelectorAll('[data-m]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));q('#iwL').hidden=m!=='wa'||many&&mails(q('#ie').value).length>1;q('#isub').textContent=t(m==='email'?'sendE':'send');err('')});
 dlgInv.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{role=b.dataset.r;dlgInv.querySelectorAll('[data-r]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});
 const form=q('form');
 /* Nama dan nomor WhatsApp hanya masuk akal untuk satu orang */
 form.oninput=()=>{err('');if(many){const n=mails(q('#ie').value).length>1;q('#inL').hidden=n;q('#iwL').hidden=n||m!=='wa'}};
 form.onsubmit=async ev=>{ev.preventDefault();if(busy)return;
  const ml=many?mails(q('#ie').value):[];if(ml.length>1)return sendMany(ml);
  const e=(ml[0]||{e:q('#ie').value.trim().toLowerCase()}).e;let ss=mine.length?mine:[...dlgInv.querySelectorAll('.checks input:checked')].map(c=>+c.value);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e))return err(t('eEmail'),q('#ie'));
  if(!adm&&!ss.length)return err(t('eSess'));
  if(adm){if(X.admins.some(p=>p.e.toLowerCase()===e))return err(t('eAdm'),q('#ie'))}
  else if(!again){const at=l=>new Set(l.filter(x=>x.e.toLowerCase()===e).flatMap(x=>x.ss)),oth=at(see?EV:X.staff);if(ss.some(i=>oth.has(i)))return err(t('eRole'),q('#ie'));const has=at(see?X.staff:EV);ss=ss.filter(i=>!has.has(i));if(!ss.length)return err(t('eDup'))}
  const num=m==='wa'?waNum(q('#iw').value):'';if(num===null)return err(t('ePhone'),q('#iw'));
  const nm=again?row.n:q('#in').value.trim()||(ml[0]||{}).n||nameFrom(e);
  busy=true;err('');const sb=q('#isub'),lbl=sb.textContent;sb.disabled=true;sb.textContent=t('sending');
  let link,mail=null;
  try{
   if(X.live){const r=adm?await window.CXlive.inviteAdmin({email:e,name:nm}):await window.CXlive.invite({email:e,name:nm,role,sessions:await liveIds(ss.map(i=>list[i]))});link=r.link;if(m==='email')mail=await window.CXlive.inviteEmail(r.tokens)}
   else if(adm){X.admins.push({n:nm,e,role:'admin',st:'sent'});X.log('perm','',{id:'mengundang '+nm,en:'invited '+nm},{id:P.id.rAdm,en:P.en.rAdm});saveEV();link=new URL('../admin-dashboard/?'+CXDB.q,location.href).href}
   else link=demoInv(e,nm,ss)
  }catch(x){busy=false;sb.disabled=false;sb.textContent=lbl;return err(window.CXlive?window.CXlive.msg(x):String(x.message||x))}
  if(location.hash==='#tim')pTim();
  if(form.isConnected)invDone({m,e,num,link,mail,msg:adm?t('invMsgA')(nm,X.L('team'),link,e):see?t('invMsgV')(nm,X.L('team'),ss.map(i=>list[i].n),link,e):t('invMsg')(nm,X.L('team'),wordOf(ss.map(i=>list[i])),ss.map(i=>list[i].n),link,e),see,adm,later:!see&&!adm&&ss.some(i=>(X.sesi.find(x=>x.n===list[i].n)||list[i]).s!=='on')});
 };
 /* Mode contoh: undangan hanya dicatat di browser ini */
 function demoInv(e,nm,ss){
  if(see){const ex=X.staff.find(x=>x.e===e&&x.role===role);if(ex)ex.ss=[...new Set([...ex.ss,...ss])];else X.staff.unshift({n:nm,e,ss,role,st:'sent'});X.log('perm',list[ss[0]].n,{id:'mengundang '+nm,en:'invited '+nm},{id:P.id[role==='viewer'?'rView':'rPres'],en:P.en[role==='viewer'?'rView':'rPres']});return new URL('../hasil/?'+CXDB.q,location.href).href}
  X.log('perm',list[ss[0]].n,{id:'mengundang '+nm,en:'invited '+nm});const ex=EV.find(x=>x.e===e);if(ex){ex.ss=[...new Set([...ex.ss,...ss])];if(again)ex.st='sent'}else EV.unshift(X.mkE({n:nm,e,ss,st:'sent',d:0}));saveEV();return new URL('../penilai/?'+CXDB.q,location.href).href}
 /* Banyak email: satu tautan per orang, dibuat berurutan. Yang gagal tidak menghentikan yang lain */
 async function sendMany(ml){
  const bad=ml.find(x=>!mailOkRe.test(x.e));if(bad)return err(t('eBad')(bad.e.slice(0,60)),q('#ie'));
  if(ml.length>MAXM)return err(t('eMany')(MAXM),q('#ie'));
  const ss=mine.length?mine:[...dlgInv.querySelectorAll('.checks input:checked')].map(c=>+c.value);if(!ss.length)return err(t('eSess'));
  const rl=role,m1=m,sb=q('#isub'),lbl=sb.textContent,mode=dlgInv.querySelectorAll('textarea,.checks input,.ways button');
  busy=true;err('');sb.disabled=true;mode.forEach(x=>x.disabled=true);
  const out=[];let noMail='',ids=null;
  try{
   if(X.live)ids=await liveIds(ss.map(i=>list[i]));
   const at=(l,e)=>new Set(l.filter(x=>x.e.toLowerCase()===e).flatMap(x=>x.ss));
   for(const p of ml){
    sb.textContent=t('mProg')(out.length+1,ml.length);
    const o={e:p.e,n:p.n||nameFrom(p.e),st:'mReady'},oth=at(see?EV:X.staff,p.e),has=at(see?X.staff:EV,p.e),my=ss.filter(i=>!has.has(i));out.push(o);
    if(ss.some(i=>oth.has(i))){o.st='mRole';continue}if(!my.length){o.st='mSkip';continue}
    try{
     if(X.live){const r=await CXlive.invite({email:o.e,name:o.n,role:rl,sessions:my.map(i=>ids[ss.indexOf(i)]),quiet:true});o.link=r.link;
      if(m1==='email'){const c=noMail||await CXlive.inviteEmail(r.tokens);o.st=c?'mNoMail':'mSent';o.why=c;if(c==='INVITE_LIMIT'||c==='EMAIL_NOT_CONFIGURED')noMail=c;else if(!c)await new Promise(r=>setTimeout(r,450))}}
     else o.link=demoInv(o.e,o.n,my);
     o.msg=see?t('invMsgV')(o.n,X.L('team'),my.map(i=>list[i].n),o.link,o.e):t('invMsg')(o.n,X.L('team'),wordOf(my.map(i=>list[i])),my.map(i=>list[i].n),o.link,o.e)
    }catch(x){o.st='mFail';o.why=X.live?CXlive.msg(x):String(x.message||x);if(x.message==='NETWORK'||x.message==='NOT_AUTHENTICATED'){ml.slice(out.length).forEach(z=>out.push({e:z.e,n:z.n||nameFrom(z.e),st:'mFail',why:o.why}));break}}
   }
  }catch(x){busy=false;sb.disabled=false;sb.textContent=lbl;mode.forEach(y=>y.disabled=false);return err(X.live?CXlive.msg(x):String(x.message||x))}
  if(X.live)await CXlive.load().catch(()=>{});
  if(location.hash==='#tim')pTim();
  if(form.isConnected)manyDone(out,see,m1)
 }
 if(!dlgInv.open)dlgInv.showModal();(again?q('[data-m]'):q('#ie')).focus();
}
const MAXM=50,mailOkRe=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const nameFrom=e=>e.split('@')[0].replace(/[._-]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
/* Menerima daftar email biasa, "Nama <email>", dan tempelan dua kolom dari Excel. Email kembar digabung */
function mails(s){const o=new Map();
 s.split(/[\n,;]+/).forEach(g=>{g=g.trim();if(!g)return;const k=(g.match(/@/g)||[]).length,h=k===1&&/^(.*?)[\s<("']*([^\s<>()"']+@[^\s<>()"']+)[>)"']*\s*(.*)$/.exec(g);
  (h?[{n:(h[1]||h[3]).replace(/["'<>]/g,'').trim().slice(0,60),e:h[2]}]:k>1?g.split(/\s+/).map(e=>({n:'',e:e.replace(/[<>()]/g,'')})):[{n:'',e:g}]).forEach(x=>{const e=x.e.toLowerCase();if(!o.has(e))o.set(e,{n:x.n,e})})});
 return[...o.values()]}
const copyTo=(b,txt)=>b.onclick=async()=>{const old=b.dataset.t||(b.dataset.t=b.textContent);try{await navigator.clipboard.writeText(txt);b.textContent=t('copiedS');setTimeout(()=>{b.textContent=old},2200)}catch(x){toast({type:'error',title:t('copyFail'),desc:''})}};
function manyDone(out,see,m){
 const ok=out.filter(o=>o.link),why=(out.find(o=>o.why)||{}).why;
 dlgInv.innerHTML=`<div class="mh"><h3 id="invT">${t('manyT')}</h3><button type="button" class="xbtn" data-x aria-label="${X.L('close')}">×</button></div>
  <div class="mb"><p class="invnote" role="status">${t('mNote')(ok.length,out.length)}</p>${why?`<p class="invnote bad">${esc(t('mailErr')[why]||(m==='email'&&out.some(o=>o.st==='mNoMail')?t('mailErr').other:why))}</p>`:''}
  <ul class="invl2">${out.map((o,i)=>`<li><div><b>${esc(o.n)}</b><small>${esc(o.e)}</small></div><span class="pill p-${/^(mSent|mReady)$/.test(o.st)?'acc':/^(mFail|mNoMail)$/.test(o.st)?'exp':'draft'}">${t(o.st)}</span>${o.link?`<span class="acts"><a class="mini" target="_blank" rel="noopener noreferrer" data-w="${i}">${t('viaWa')}</a><button type="button" class="mini" data-c="${i}">${t('copyLink')}</button></span>`:''}</li>`).join('')}</ul></div>
  <div class="mf invf">${ok.length?`<button type="button" class="btn ghost" data-all>${t('mAll')}</button>`:''}<button type="button" class="btn" data-x>${X.L('close')}</button></div>`;
 const all=s=>dlgInv.querySelectorAll(s);
 all('[data-x]').forEach(b=>b.onclick=()=>dlgInv.close());
 all('[data-w]').forEach(a=>{a.href=waUrl('',out[+a.dataset.w].msg);a.setAttribute('aria-label',`${t('viaWa')} ${out[+a.dataset.w].n}`)});
 all('[data-c]').forEach(b=>{copyTo(b,out[+b.dataset.c].link);b.setAttribute('aria-label',`${t('copyLink')} ${out[+b.dataset.c].n}`)});
 const a=all('[data-all]')[0];if(a)copyTo(a,ok.map(o=>`${o.n} (${o.e})\n${o.link}`).join('\n\n'));
 all('.mf .btn')[0].focus();
}
/* Pengingat untuk penilai yang sudah bergabung. Satu orang disapa namanya, beberapa orang mendapat satu pesan untuk grup */
function remind(x,l){
 const one=l.length===1?l[0]:null,msg=t('rmM')(one?one.n:'',x.n,one?one.t-one.d:0,x.due?X.fD(parseD(x.due)):'',new URL(X.live?'../penilai/':'../penilai/?'+CXDB.q,location.href).href);
 dlgInv.innerHTML=`<div class="mh"><h3 id="invT">${t('rmT')}</h3><button type="button" class="xbtn" data-x aria-label="${X.L('close')}">×</button></div>
  <div class="mb"><p class="invnote">${esc(l.map(p=>p.n).join(', '))}</p><label><span>${t('rmL')}</span><textarea id="rmx" rows="9"></textarea></label></div>
  <div class="mf invf"><button type="button" class="btn ghost" data-cm>${t('copyMsg')}</button><a class="btn" target="_blank" rel="noopener noreferrer">${t('openWa')}</a></div>`;
 const q=s=>dlgInv.querySelector(s),ta=q('#rmx'),a=q('.mf a'),tel=one&&waNum(one.tel||'')||'',up=()=>{a.href=waUrl(tel,ta.value);copyTo(q('[data-cm]'),ta.value)};
 ta.value=msg;ta.oninput=up;up();q('[data-x]').onclick=()=>dlgInv.close();if(!dlgInv.open)dlgInv.showModal();a.focus()}
/* Langkah kedua: hasil pengiriman dan pesan siap bagikan. Tautan WhatsApp dibuka lewat klik langsung agar tidak diblokir browser */
function invDone({m,e,num,link,mail,msg,later,see,adm}){
 const bad=m==='email'&&X.live&&mail,ok=m==='email'&&!bad;
 const note=ok?(X.live?t('mailOk')(e):t('mailDemo')):bad?(t('mailErr')[mail]||t('mailErr').other):t(m==='wa'?'waNote':see||adm?'linkNoteV':'linkNote');
 const wa=`<a class="btn${m==='link'?' ghost':''}" id="iwa" target="_blank" rel="noopener noreferrer">${t('openWa')}</a>`;
 dlgInv.innerHTML=`<div class="mh"><h3 id="invT">${t(ok&&X.live?'mailT':'invReady')}</h3><button type="button" class="xbtn" data-x aria-label="${X.L('close')}">×</button></div>
  <div class="mb"><p class="invnote${bad?' bad':''}" role="status">${esc(note)}</p>${later?`<p class="hint" style="margin:0">${t('invLater')}</p>`:''}<div${ok?' hidden':''}><span class="invl">${t('msgL')}</span><div class="invmsg" tabindex="0"></div></div></div>
  <div class="mf invf"><button type="button" class="btn ghost" data-cl>${t('copyLink')}</button><button type="button" class="btn ghost" data-cm${ok?' hidden':''}>${t('copyMsg')}</button>${ok?'':wa}<button type="button" class="btn${ok?'':' ghost'}" data-again>${t(adm?'addA':see?'addV':'invMore')}</button></div>`;
 const q=s=>dlgInv.querySelector(s);q('.invmsg').textContent=msg;if(!ok)q('#iwa').href=waUrl(num,msg);
 q('[data-x]').onclick=()=>dlgInv.close();
 q('[data-again]').onclick=()=>openInv(null,undefined,adm?'admin':see?'viewer':undefined);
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
  list.forEach(x=>{const same=k=>list.some(y=>y!==x&&k(y));x.r=x.c._rank;x.tie=same(y=>y.w===x.w);x.shared=same(y=>y.c._rank===x.r);x.dec=!!x.c._dec;x.tm=TIE[ses&&ses._tie]||'tie2'});
  return list;
 }
 list.forEach((x,i)=>{const p=list[i-1];x.tie=!!(p&&p.w===x.w)||!!(list[i+1]&&list[i+1].w===x.w);x.r=tm!=='tie2'&&p&&p.w===x.w?p.r:i+1;x.shared=x.tie&&(tm!=='tie2'||list.some(y=>y!==x&&y.w===x.w&&y.cs[top]===x.cs[top]));x.tm=tm});
 if(tm==='tie2')list.forEach((x,i)=>{const p=list[i-1];if(x.shared&&p&&p.w===x.w&&p.cs[top]===x.cs[top])x.r=p.r});
 /* Keputusan admin berlaku selama skor kelompoknya belum berubah */
 ((ses||{}).ties||[]).forEach(g=>{const l=list.filter(x=>g.ids.includes(x.c.id));if(l.length!==g.ids.length||l.some(x=>x.w!==g.w||x.r!==g.pos))return;l.forEach(x=>{x.r=g.pos+g.ids.indexOf(x.c.id);x.shared=false;x.dec=true})});
 list.sort((a,b)=>a.r-b.r);
 return list;
}
/* ---------- Hasil gabungan ----------
   Satu acara sering terdiri dari beberapa sesi dengan peserta yang sama. Skor akhir tiap sesi dikalikan bobot sesinya.
   Peserta yang belum punya skor di semua sesi terpilih tidak ikut diperingkat.
   Pilihan sesi dan bobot disimpan di server, atau di browser ini pada mode demo dan database yang belum diperbarui */
const gKey=x=>x._id||x.n;
const evenW=n=>Array.from({length:n},(_,i)=>Math.floor(100/n)+(i<100%n?1:0));
function gabCfg(){
 const all=X.sesi,g8=X.live&&X.gab&&X.gab.parts.length?X.gab.parts:null,sv=g8?{k:g8.map(o=>o.id).filter(q=>all.some(x=>x._id===q)),w:Object.fromEntries(g8.filter(o=>all.some(x=>x._id===o.id)).map(o=>[o.id,o.w]))}:store.get('gabung',null);let k=sv&&Array.isArray(sv.k)?sv.k.filter(q=>all.some(x=>gKey(x)===q)):null;
 if(!k){const by=new Map();X.cands.forEach(c=>{const q=c.n.trim().toLowerCase();by.set(q,(by.get(q)||new Set()).add(c.s))});
  const sh=new Set();by.forEach(s=>s.size>1&&s.forEach(n=>sh.add(n)));const l=all.filter(x=>sh.has(x.n)),got=l.filter(x=>x.d>0);k=(got.length>1?got:l).map(gKey)}
 const w=sv&&sv.w&&k.every(q=>Number.isFinite(sv.w[q]))&&k.length===Object.keys(sv.w).length?k.map(q=>sv.w[q]):evenW(k.length);
 return{ss:k.map(q=>all.find(x=>gKey(x)===q)),w}}
const saveGab=(ss,w)=>X.live&&CXkelola.can('v8')?CXlive.setGab(ss.map((x,i)=>({id:x._id,w:w[i]}))):store.set('gabung',{k:ss.map(gKey),w:Object.fromEntries(ss.map((x,i)=>[gKey(x),w[i]]))});
function gabList(g){
 const m=new Map();g.ss.forEach((x,i)=>X.cands.forEach(c=>{if(c.s!==x.n)return;const q=c.n.trim().toLowerCase();if(!m.has(q))m.set(q,{c,per:g.ss.map(()=>null)});const o=m.get(q);o.per[i]=c.sc;if(c.img&&!o.c.img)o.c=c}));
 const rows=[...m.values()],ok=rows.filter(o=>o.per.every(v=>v!=null)),part=rows.filter(o=>o.per.some(v=>v==null));
 ok.forEach(o=>{o.w=Math.round(o.per.reduce((a,v,i)=>a+v*g.w[i],0)+1e-7)/100});ok.sort((a,b)=>b.w-a.w||a.c.n.localeCompare(b.c.n));
 ok.forEach((o,i)=>{const p=ok[i-1];o.r=p&&p.w===o.w?p.r:i+1;o.shared=ok.some(y=>y!==o&&y.w===o.w)});
 const sum=g.w.reduce((a,b)=>a+b,0);
 return{ok:g.ss.length>1&&sum===100?ok:[],part,sum,fin:g.ss.length>1&&g.ss.every(x=>x.s==='final')}}
const sesPick=()=>`<select id="hs" aria-label="${t('session')}">${X.sesi.map((x,i)=>`<option value="${i}"${!S.hasil.g&&i===S.hasil.s?' selected':''}>${esc(x.n)}</option>`).join('')}${X.sesi.length>1?`<option value="g"${S.hasil.g?' selected':''}>${t('gab')}</option>`:''}</select>`;
const bindPick=()=>$('hs').addEventListener('change',e=>{S.hasil.g=e.target.value==='g';if(!S.hasil.g)S.hasil.s=+e.target.value;pHasil();$('hs').focus()});
function pGab(){
 const g=gabCfg(),r=gabList(g),bad=g.ss.length<2?t('gabMin'):r.sum!==100?t('gabE')(r.sum):'';
 host.innerHTML=head(t('gabT'),r.ok.length?`<button class="btn ghost" data-act="gabx">${t('gabX')}</button><button class="btn" data-act="present">${t('present')}</button>`:'')+
 `<section class="card"><div class="toolbar">${sesPick()}<span class="${r.fin?'badge-final':'badge-prov'}">${r.fin?t('fin'):t('prov')}</span></div>
  <div class="gab"><h2>${t('gabS')}</h2><p>${t('gabP')}</p><div class="gabl">${X.sesi.map((x,i)=>{const k=g.ss.indexOf(x);return `<div class="gabi${k<0?'':' on'}"><label><input type="checkbox" data-gs="${i}"${k<0?'':' checked'}><span>${esc(x.n)}</span></label>${k<0?'':`<span class="gabw"><input type="number" min="1" max="100" inputmode="numeric" data-gw="${i}" value="${g.w[k]}" aria-label="${esc(t('gabW')(x.n))}">%</span>`}</div>`}).join('')}</div>
  <p class="err" role="alert">${bad}</p></div>
  ${bad?'':r.ok.length?`<div class="tscroll"><table class="tbl ranks"><thead><tr><th>${t('thRank')}</th><th>${t('thCand')}</th><th>${t('gabTot')}</th>${g.ss.map((x,i)=>`<th class="hide-sm">${esc(x.n)} ${g.w[i]}%</th>`).join('')}</tr></thead><tbody>${r.ok.map(o=>`<tr><td><div class="rk${o.r===1?' top':''}">${o.shared?'='+o.r:o.r}</div></td><td><div class="person">${X.ppHTML(o.c,0)}<div><b>${esc(o.c.n)}</b>${o.shared?`<small class="tie">${t('sharedRank')}</small>`:''}</div></div></td><td><span class="wscore">${nfx(o.w)}</span></td>${o.per.map(v=>`<td class="hide-sm">${nfx(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:`<div class="empty"><b>${t('gabNo')}</b></div>`}
  ${!bad&&r.part.length?`<div class="gabp"><h2>${t('gabPart')}</h2><div class="chips">${r.part.map(o=>`<span class="chip">${esc(o.c.n)}, ${t('gabPartN')(o.per.filter(v=>v!=null).length,g.ss.length)}</span>`).join('')}</div></div>`:''}
 </section>${r.fin&&r.ok.length&&(!X.live||CXkelola.can('v8'))?pubCard(null):''}`;
 bindPick();const pc=host.querySelector('[data-pubc]');if(pc)copyTo(pc,pubLink(null));
}
/* Mengubah pilihan membagi rata bobot lagi, mengubah satu bobot membiarkan yang lain */
host.addEventListener('change',e=>{const d=e.target.dataset;if(!d||d.gs==null&&d.gw==null)return;const g=gabCfg(),x=X.sesi[+(d.gs??d.gw)];
 if(d.gs!=null){const ss=X.sesi.filter(s=>s===x?e.target.checked:g.ss.includes(s));saveGab(ss,evenW(ss.length))}
 else saveGab(g.ss,g.w.map((w,i)=>g.ss[i]===x?Math.max(0,Math.min(100,Math.round(+e.target.value)||0)):w));
 pGab();const n=host.querySelector(d.gs!=null?`[data-gs="${d.gs}"]`:`[data-gw="${d.gw}"]`);n&&n.focus()});
function gabXls(){
 const g=gabCfg(),r=gabList(g),H=s=>({v:s,s:1}),num=v=>v==null?'':{v,s:2};
 saveAs(CXreport.xlsx([{name:t('gabT').slice(0,31),w:[12,36,18,...g.ss.map(()=>20)],freeze:1,rows:[[t('thRank'),t('thCand'),t('gabTot'),...g.ss.map((x,i)=>`${x.n} ${g.w[i]}%`)].map(H),
  ...r.ok.map(o=>[o.shared?`${o.r} (${t('sharedRank')})`:o.r,o.c.n,num(o.w),...o.per.map(num)]),...r.part.map(o=>['',o.c.n,t('gabPart'),...o.per.map(num)])]}]),`${t('gabT')} ${new Date().toLocaleDateString('en-CA')}.xlsx`)}
function pHasil(){
 if(S.hasil.g&&X.sesi.length>1)return pGab();S.hasil.g=false;
 const ses=X.sesi[S.hasil.s]||X.sesi[0];if(!ses){host.innerHTML=head(t('hasilT'))+`<section class="card">${blank('noSes','noSesP')}</section>`;return}
 const vis=visOf(ses),fin=ses.s==='final',list=rankList(ses.n),K=X.critOf(ses),N=K.N;
 host.innerHTML=head(t('hasilT'),`${CXkelola.topTie(ses)&&CXkelola.ready(ses)&&CXkelola.can('v2')?`<button class="btn ghost" data-act="tie">${t('tieB')}</button>`:''}<button class="btn ghost" data-act="editw">${X.L('setW')}</button><button class="btn" data-act="present">${t('present')}</button>`)+
 `<section class="card"><div class="toolbar">${sesPick()}
  <span class="${fin?'badge-final':'badge-prov'}">${fin?t('fin'):t('prov')}</span>
  ${ses.drop?`<span class="pill e-cut">${t('dropB')}</span>`:''}
  <span class="tmeta">${t('progressL')}: ${ses.d} ${X.L("of")} ${ses.t}</span></div>
  <div class="ph" style="padding-bottom:6px"><h2>${t('visibility')}</h2>
  <div class="seg" role="group" aria-label="${t('visibility')}">${['priv','live','final'].map(v=>`<button type="button" data-vis="${v}" title="${t(v==='priv'?'vPrivD':v==='live'?'vLiveD':'vFinalD')}" aria-pressed="${vis===v}">${t(v==='priv'?'vPriv':v==='live'?'vLive':'vFinal')}</button>`).join('')}</div></div>
  ${list.length?`<div class="tscroll"><table class="tbl ranks"><thead><tr><th>${t('thRank')}</th><th>${t('thCand')}</th><th>${t('thScore')}</th><th class="hide-sm">${t('thCrit')}</th><th class="hide-sm">${t('thSub')}</th></tr></thead><tbody>
  ${list.map(x=>{const tot=x.c.tot||0;return `<tr tabindex="0" data-open="cand" data-id="${x.c.id}"><td><div class="rk${x.r===1?' top':''}">${x.shared?'='+x.r:x.r}</div></td>
   <td><div class="person">${X.ppHTML(x.c,0)}<div><b>${esc(x.c.n)}</b><small>${X.L('t_'+x.c.t)}</small>${x.tie?`<small class="tie">${x.dec?t('tieDone'):t('tieNote')(x.tm)}</small>`:''}</div></div></td>
   <td><span class="wscore">${nfx(x.w)}</span></td>
   <td class="hide-sm"><div class="crit" role="img" aria-label="${x.cs.map((v,i)=>`${esc(N[i])} ${v}`).join(', ')}">${x.cs.map((v,i)=>`<i title="${esc(N[i])} ${v}" style="height:${v*.3}px;background:${K.C[i]}"></i>`).join('')}</div></td>
   <td class="hide-sm">${X.ticks(x.c.a||0,tot,16)}</td></tr>`}).join('')}</tbody></table></div>
  <div class="chips rleg">${N.map((n,i)=>`<span class="chip"><i style="background:${K.C[i]}"></i>${esc(n)} ${K.W[i]}%</span>`).join('')}</div>`:`<div class="empty"><b>${t('noCand')}</b></div>`}
 </section>
 ${fin&&list.length&&CXkelola.can('v7')?pubCard(ses):''}<details class="card fold"><summary>${t('rulesT')}</summary><div class="rules">${RULES(ses.drop).map(k=>`<p>${ruleT(k)}</p>`).join('')}</div></details>`;
 bindPick();const pc=host.querySelector('[data-pubc]');if(pc)copyTo(pc,pubLink(ses));
}
/* Tautan publik hanya ada untuk hasil final. Tokennya acak dan dibuat server, mematikannya membuat tautan lama tidak berlaku */
/* x kosong berarti hasil gabungan */
const pubOn=x=>!x?X.live?!!(X.gab&&X.gab.token):!!store.get('gabPub',0):X.live?!!x._pub:!!sMeta(x).pub;
const pubLink=x=>new URL(X.live?`../hasil/#p=${x?x._pub:X.gab.token}`:`../hasil/?${CXDB.q}#p=${x?encodeURIComponent(x.n):'*'}`,location.href).href;
function pubCard(x){const on=pubOn(x),l=on?pubLink(x):'';
 return `<section class="card"><div class="ph"><h2>${t('pubT')}</h2><button type="button" class="switch" role="switch" data-pub aria-checked="${on}" aria-label="${t('pubT')}"></button></div><div class="tbody publ"><p class="hint">${t('pubP')}</p>${on?`<div class="pubr"><input readonly value="${esc(l)}" aria-label="${t('pubL')}"><button type="button" class="btn ghost" data-pubc>${t('copyLink')}</button><a class="btn ghost" target="_blank" rel="noopener noreferrer" href="${esc(waUrl('',t('pubM')(x?x.n:t('gabT'),l)))}">${t('viaWa')}</a><a class="btn ghost" target="_blank" rel="noopener" href="${esc(l)}">${t('pubO')}</a></div>`:''}</div></section>`}
async function pubSet(x,b){const on=!pubOn(x);b.disabled=true;
 try{if(!x){if(X.live){const g=gabCfg();CXlive.setGab(g.ss.map((s,i)=>({id:s._id,w:g.w[i]})));await CXlive.setGabPublic(on)}else{store.set('gabPub',on?1:0);snap()}}else if(X.live)await CXlive.setPublic(x._id,on);else{sMeta(x).pub=on;X.redraw()}toast({type:'success',title:t(on?'pubOn':'pubOff'),desc:x?x.n:t('gabT')})}
 catch(e){toast({type:'error',title:CXlive.msg(e),desc:x?x.n:t('gabT')})}
 if(route()==='hasil')pHasil()}
const pres=document.createElement('div');pres.className='present';pres.hidden=true;pres.setAttribute('role','dialog');pres.setAttribute('aria-modal','true');document.body.appendChild(pres);
function openPresent(){
 presPg=0;presFs=false;if(S.hasil.g)presM='rank';presM==='stage'?stGo(0):drawPresent();pres.hidden=false;wake();clearInterval(presT);presT=setInterval(()=>presM==='rank'&&turn(1),12000);bot();pres.querySelector('[data-x]').focus();document.getElementById('app').inert=true;
 try{pres.requestFullscreen&&pres.requestFullscreen().then(()=>{if(pres.hidden&&document.fullscreenElement)document.exitFullscreen()}).catch(()=>{})}catch(e){}
}
const PER=6;let presM='rank',presJ='';let presFs=false,presPg=0,presT=0,presIdle=0;
/* Panggung: peserta maju bergiliran. Urutannya mengikuti urutan kandidat di sesi, peserta yang sedang tampil diingat per sesi */
const stCands=ses=>X.cands.filter(c=>c.s===ses.n),cKey=c=>c._id||c.id;
const stAt=(ses,l)=>{const k=(store.get('panggung',{})||{})[gKey(ses)],i=l.findIndex(c=>cKey(c)===k);if(i>=0)return i;const j=l.findIndex(c=>!(c.tot>0&&c.a>=c.tot));return j<0?0:j};
const stGo=d=>{const ses=X.sesi[S.hasil.s]||X.sesi[0],l=stCands(ses);if(!l.length)return;const i=Math.max(0,Math.min(l.length-1,stAt(ses,l)+d));store.set('panggung',{...store.get('panggung',{}),[gKey(ses)]:cKey(l[i])});drawPresent();bot()};
function stageHTML(ses){
 const l=stCands(ses);if(!l.length)return `<div class="none"><b>${t('stNone')}</b></div>`;
 const i=stAt(ses,l),c=l[i],K=X.critOf(ses),tot=c.tot||0,n=c.a||0,full=tot>0&&n>=tot,j=cKey(c)+'|'+n+'|'+c.sc,hot=presJ&&presJ!==j&&presJ.split('|')[0]===String(cKey(c));presJ=j;
 return `<div class="stage"><div class="stp">${X.ppHTML(c,0)}<div><small>${t('stNow')}</small><h3>${esc(c.n)}</h3><p>${t('stOrd')(i+1,l.length)}</p></div></div>
  <div class="sts${hot?' hot':''}" aria-live="polite">${c.sc!=null?`<small>${t(full?'stFull':'stProv')}</small><b>${nfx(c.sc)}</b>`:`<em>${t('stWait')}</em>`}<div class="stk" aria-hidden="true">${tot<=20?Array.from({length:tot},(_,k)=>`<i${k<n?' class="f"':''}></i>`).join(''):''}</div><span>${t('stIn')(n,tot)}</span></div>
  <div class="stc">${K.N.map((m,k)=>{const v=c.cr?c.cr[k]:null;return `<div><span>${esc(m)}</span><div class="barp"><i style="width:${v==null?0:Math.max(0,Math.min(100,v))}%"></i></div><b>${v==null?'':String(v).replace('.',',')}</b></div>`}).join('')}</div></div>`}
/* Simulasi saja: panelis contoh mengirim nilai satu per satu untuk peserta yang sedang di panggung, jadi layar terlihat hidup.
   Akun yang dipakai pengunjung di aplikasi penilai dilewati, nilainya menunggu pengunjung sendiri */
let botT=0;
function bot(){
 clearTimeout(botT);if(X.live||pres.hidden||presM!=='stage'||S.hasil.g)return;const ses=X.sesi[S.hasil.s]||X.sesi[0];if(ses.s!=='on')return;
 botT=setTimeout(()=>{if(pres.hidden||presM!=='stage')return;const l=stCands(ses),c=l[stAt(ses,l)],si=X.sesi.indexOf(ses);if(!c||si<0)return;
  const nil=store.get('nilai',null),mine=nil&&nil.acc,e=X.evs.find(v=>v.ss.includes(si)&&v.e!==mine&&!X.offOf(c,v.e)&&!X.evOf(c,v.e));if(!e)return;
  const r=seed(c.n+e.e+ses.n),b=74+seed(c.n)()*16;e.st='acc';c.evals.push({e:e.e,v:X.critOf(ses).W.map(()=>Math.round(Math.max(55,Math.min(99,b+r()*10-5)))),st:'submitted'});
  X.acts.unshift([X.initials(e.n),e.n,'done',ses.n,'now']);X.acts.splice(30);logA('submit',ses.n,{id:'mengajukan penilaian '+c.n,en:'submitted the evaluation for '+c.n},null,e.n);X.redraw();drawPresent();bot()},1500)}
function drawPresent(){
 const fa=pres.contains(document.activeElement)&&document.activeElement.dataset,fk=fa&&Object.keys(fa)[0],fv=fk&&fa[fk];drawPres();
 if(fk){const n=pres.querySelector(`[data-${fk}="${CSS.escape(fv)}"]`)||pres.querySelector('[data-x]');n&&!n.disabled?n.focus():pres.querySelector('[data-x]').focus()}}
function drawPres(){
 const gb=S.hasil.g,G=gb?gabCfg():null,R=gb?gabList(G):null,ses=gb?{n:t('gabT'),s:R.fin?'final':'on',d:G.ss.reduce((a,x)=>a+x.d,0),t:G.ss.reduce((a,x)=>a+x.t,0)}:X.sesi[S.hasil.s]||X.sesi[0],stg=!gb&&presM==='stage';
 const fin=ses.s==='final',list=gb?R.ok:rankList(ses.n),org=orgN();
 const pgs=Math.max(1,Math.ceil(list.length/PER));presPg=Math.min(presPg,pgs-1);
 const view=list.slice(presPg*PER,presPg*PER+PER),now=hm(new Date()),pc=ses.t?Math.round(ses.d/ses.t*100):0;
 pres.innerHTML=`<div class="top"><img src="${document.querySelector('.brand img').src}" alt=""><div class="tt"><small>${esc(org)}</small><h2>${esc(ses.n)}</h2></div>
  <div class="meta"><span class="${fin?'badge-final':'badge-prov'}">${fin?t('fin'):t('prov')}</span>${fin?'':`<span class="pill p-${ses.s}" aria-label="${t('liveSt')}: ${X.L(ses.s)}">${X.L(ses.s)}</span>`}${gb?'':`<div class="seg" role="group" aria-label="${t('present')}">${['rank','stage'].map(k=>`<button type="button" data-pm="${k}" aria-pressed="${presM===k}">${t(k==='rank'?'vRank':'vStage')}</button>`).join('')}</div>`}<button type="button" class="pillbtn px" data-x aria-label="${t('exit')}">×</button></div></div>
  ${stg?stageHTML(ses):view.length?`<ol class="rows">${view.map(x=>`<li class="row${x.r===1?' lead':''}"><span class="n">${x.shared?'='+x.r:x.r}</span>${X.ppHTML(x.c,0)}<div class="who"><b>${esc(x.c.n)}</b>${x.shared?`<small>${t('sharedRank')}</small>`:''}<div class="barp" aria-hidden="true"><i style="width:${Math.max(0,Math.min(100,x.w)).toFixed(1)}%"></i></div></div><span class="s">${nfx(x.w)}</span></li>`).join('')}</ol>`:`<div class="none"><b>${t('noCand')}</b></div>`}
  <div class="foot"><div class="prog"><span>${t('progressL')}</span><div class="pbar" role="progressbar" aria-label="${t('progressL')}" aria-valuemin="0" aria-valuemax="${ses.t}" aria-valuenow="${ses.d}"><i style="width:${pc}%"></i></div><b>${ses.d} ${X.L("of")} ${ses.t}</b></div>
  ${stg?stFoot(ses):pgs>1?`<div class="pgr"><button type="button" class="pillbtn" data-pg="-1" aria-label="${t('prev')}">‹</button><span>${t('pageOf')(presPg+1,pgs)}</span><button type="button" class="pillbtn" data-pg="1" aria-label="${t('next')}">›</button></div>`:''}
  <div class="inf"><span>${t('lastUpd')} ${now}</span></div></div>`;
 pres.setAttribute('aria-label',`${t('present')}, ${ses.n}`);pres.querySelector('[data-x]').onclick=closePresent;
 pres.querySelectorAll('[data-pg]').forEach(b=>b.onclick=()=>turn(+b.dataset.pg,true));
 pres.querySelectorAll('[data-pm]').forEach(b=>b.onclick=()=>{presM=b.dataset.pm;presJ='';presM==='stage'?stGo(0):drawPresent()});
 pres.querySelectorAll('[data-sg]').forEach(b=>b.onclick=()=>stGo(+b.dataset.sg));
 pres.dataset.pgs=stg?1:pgs;
}
const stFoot=ses=>{const l=stCands(ses),i=stAt(ses,l);return l.length?`<div class="pgr"><button type="button" class="pillbtn" data-sg="-1" aria-label="${t('stPrev')}"${i?'':' disabled'}>‹</button><span>${l[i+1]?esc(t('stNext')(l[i+1].n)):t('stLast')}</span><button type="button" class="pillbtn" data-sg="1" aria-label="${t('stNextB')}"${l[i+1]?'':' disabled'}>›</button></div>`:''};
/* Lebih dari enam kandidat dibagi per halaman dan berganti tiap 12 detik, berhenti begitu dipindah manual */
const turn=(d,hand)=>{const n=+pres.dataset.pgs||1;if(n<2)return;if(hand)clearInterval(presT);const f=document.activeElement&&document.activeElement.dataset.pg;
 presPg=(presPg+d+n)%n;drawPresent();const b=pres.querySelector(f?`[data-pg="${f}"]`:'[data-x]');b&&b.focus()},step=d=>presM==='stage'&&!S.hasil.g?stGo(d):turn(d,true);
/* Tombol dan kursor menghilang saat tidak dipakai supaya layar proyektor bersih */
const wake=()=>{pres.classList.remove('idle');clearTimeout(presIdle);if(!pres.hidden)presIdle=setTimeout(()=>pres.classList.add('idle'),4000)};
['pointermove','pointerdown','keydown'].forEach(e=>pres.addEventListener(e,wake));
function closePresent(){if(pres.hidden)return;pres.hidden=true;clearInterval(presT);clearTimeout(presIdle);clearTimeout(botT);if(route()==='hasil')pHasil();document.getElementById('app').inert=false;setTimeout(presFocus,60);try{document.fullscreenElement&&document.exitFullscreen()}catch(e){}}
addEventListener('keydown',e=>{if(pres.hidden)return;if(e.key==='Escape')closePresent();else if(e.key==='ArrowRight'||e.key==='PageDown')step(1);else if(e.key==='ArrowLeft'||e.key==='PageUp')step(-1)});
const presFocus=()=>{const b=host.querySelector('[data-act=present]');if(b&&pres.hidden)b.focus({preventScroll:true})};
/* Hanya keluar layar penuh dari sesi presentasi yang sedang terbuka yang boleh menutupnya */
document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement){presFs=true;return}if(presFs||pres.hidden){presFs=false;closePresent();presFocus()}});

/* ---------- Halaman: Laporan ---------- */
function pLap(){
 const inc=store.get('repInc',['score','rank','crit','prog']);
 host.innerHTML=head(t('lapT'))+
 `<div class="grid2"><section class="card"><div class="ph"><h2>${t('repNew')}</h2></div><form class="rform" id="rf" novalidate>
  <label><span>${t('session')}</span><select id="rs">${X.sesi.map((x,i)=>`<option value="${i}"${i===S.lapS?' selected':''}>${esc(x.n)}</option>`).join('')}</select></label>
  <div><span class="hint" style="display:block;margin-bottom:6px;color:#c3cad8;font-weight:500;font-size:13px">${t('fmt')}</span><div class="seg" role="group" aria-label="${t('fmt')}"><button type="button" data-fmt="pdf" aria-pressed="${S.lapFmt==='pdf'}">PDF</button><button type="button" data-fmt="xls" aria-pressed="${S.lapFmt==='xls'}">Excel</button></div></div>
  <div><span class="hint" style="display:block;margin-bottom:6px;color:#c3cad8;font-weight:500;font-size:13px">${t('include')}</span><div class="checks">${[['score','iScore'],['rank','iRank'],['crit','iCrit'],['prog','iProg'],['audit','iAudit']].map(([k,l])=>`<label class="check"><input type="checkbox" value="${k}"${inc.includes(k)?' checked':''}>${t(l)}</label>`).join('')}</div></div>
  <div id="rprog" hidden><div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="${t('genning')}"><i></i></div><small class="hint">${t('genning')}</small></div>
  <p class="err" id="rerr" role="alert"></p>
  <div><button class="btn" type="submit">${t('gen')}</button></div></form></section>
 <section class="card"><div class="ph"><h2>${t('history')}</h2></div>${REP.length?`<ul class="rlist">${REP.map((r,i)=>`<li><span class="fmt ${r.f}">${r.f==='pdf'?'PDF':'XLSX'}</span><div><b>${esc(r.n)}</b><small>${X.fD(new Date(r.at))}, ${r.inc.map(k=>t({score:'iScore',rank:'iRank',crit:'iCrit',prog:'iProg',audit:'iAudit'}[k])).join(', ')}</small></div><button class="mini" data-dl="${i}">${t('dl')}</button></li>`).join('')}</ul>`:blank('repEmpty')}</section></div>`;
 $('rf').addEventListener('submit',e=>{e.preventDefault();const sel=[...document.querySelectorAll('#rf .checks input:checked')].map(c=>c.value);
  if(!sel.length){$('rerr').textContent=t('eInc');return}if(!X.sesi.length){$('rerr').textContent=t('noSesP');return}$('rerr').textContent='';store.set('repInc',sel);
  const si=+$('rs').value,bar=document.querySelector('#rprog i'),pb=document.querySelector('#rprog .progress');$('rprog').hidden=false;let p=0;
  const btn=e.target.querySelector('button[type=submit]');btn.disabled=true;
  const au=X.live&&sel.includes('audit')?CXlive.audit(null,X.sesi[si]._id).then(r=>CXlive.auditRows(r,hm)).catch(()=>null):null;
  const tm=setInterval(async()=>{p+=8+Math.random()*14;if(p>=100){p=100;clearInterval(tm);
const al=await au,at=Date.now();REP.unshift({n:`${X.sesi[si].n} ${new Date(at).toLocaleDateString('en-CA')}`,s:si,sn:X.sesi[si].n,f:S.lapFmt,inc:sel,at,snap:snapshot(si,at,al)});REP.splice(12);saveREP();
   toast({type:'success',title:t('repDone'),desc:REP[0].n,action:{label:t('dl'),run:()=>download(0)},ms:9000});pLap();return}
   bar.style.width=p+'%';pb.setAttribute('aria-valuenow',Math.round(p))},120)});
}
/* Isi laporan disalin saat dibuat, jadi unduhan berikutnya tetap sama walau skor berubah.
   Di mode live salinannya tidak ditulis ke penyimpanan browser karena berisi skor asli */
const saveREP=()=>store.set('reports',X.live?REP.map(({snap,...r})=>r):REP);
function snapshot(si,at,aud){
 const ses=X.sesi[si],cs=X.cands.filter(c=>c.s===ses.n),tm=X.live?TIE[ses._tie]||'tie2':(store.get('settings',DEF)||{}).tie||'tie2',K=X.critOf(ses),ev=X.evs.filter(e=>e.ss.includes(si));
 return{lang:X.lang,org:orgN(),name:ses.n,cat:X.L('c_'+ses.k),due:ses.due?X.fD(parseD(ses.due)):'',st:ses.s,dec:X.decN(),
  made:[X.fD(new Date(at)),hm(new Date(at))],W:[...K.W],N:[...K.N],tie:t(tm),drop:!!ses.drop,
  prog:[ses.d,ses.t,cs.filter(c=>c.tot&&c.a>=c.tot).length,cs.length,ev.length],
  rows:rankList(ses.n).map(x=>[x.r,x.shared,x.c.n,x.c.t,x.w,[...x.cs],x.tie&&!x.shared?x.dec?'tieDone':'tieNote':'',x.tm]),wait:cs.filter(c=>c.sc==null).map(c=>[c.n,c.t]),
  audit:aud?aud.map(a=>[`${X.fD(new Date(at-a[0]*864e5))} ${a[1]}`,a[3],a[6][X.lang],a[7][X.lang]]):X.live?X.acts.filter(a=>a[3]===ses.n).map(a=>[X.L('ago')(a[4]),a[1],X.L('acts')[a[2]]||'',''])
   :AUD.filter(a=>a[5]===ses.n).map(a=>[`${X.fD(new Date(at-a[0]*864e5))} ${a[1]}`,a[3],a[6][X.lang],a[7][X.lang]])};
}
const snapOf=r=>{if(r.snap)return r.snap;const i=X.sesi.findIndex(x=>x.n===r.sn),k=i>=0?i:r.sn==null&&X.sesi[r.s]?r.s:-1;if(k<0)throw new Error('sesi tidak ada');return snapshot(k,Date.now())};
const saveAs=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)};
async function download(i){
 const r=REP[i];if(!r)return;
 try{const q=snapOf(r),l=k=>k in P[q.lang]?P[q.lang][k]:X.T[q.lang][k],has=k=>r.inc.includes(k),fn=v=>X.fN(v,q.dec),kind=k=>l('t_'+k);
  const file=r.n.replace(/[^\p{L}\p{N}\- ]+/gu,'').trim()||'chooseX',rk=x=>x[1]?`${x[0]} (${l('sharedRank')})`:String(x[0]),tieT=x=>x[6]?` (${x[6]==='tieDone'?l('tieDone'):l('tieNote')(x[7])})`:'';
  if(r.f==='pdf'){
   const col=(h,w,o)=>({h,w,...o}),num={a:'r'},B={b:1};
   const rule=RULES(q.drop).map(k=>{const v=P[q.lang][k];return typeof v==='function'?v(q.dec):v});
   saveAs(await CXreport.pdf({name:q.name,org:q.org,final:q.st==='final',badge:l(q.st==='final'?'fin':'prov'),
    sub:[q.cat,q.due&&`${l('dueL')} ${q.due}`,l('evL')(q.prog[4])].filter(Boolean).join(', '),made:`${l('rMade')(...q.made)}, chooseX`,
    l:{title:l('rTitle'),provNote:l('rProvNote'),of:l('rOf'),prog:l('iProg'),rank:l('iRank'),score:l('rScoreT'),crit:l('iCrit'),audit:l('iAudit'),none:l('noCand'),noAudit:l('rNoAudit'),rules:l('rulesT'),page:l('rPage')},
    prog:has('prog')&&[[l('rTask'),q.prog[0],q.prog[1]],[l('rObj'),q.prog[2],q.prog[3]]],
    rank:has('rank')&&{cols:[col(l('thRank'),1.5,B),col(l('thCand'),4),col(l('cType'),1.8,{c:'566074'}),col(l('thScore'),1.8,{...num,...B})],
     rows:[...q.rows.map(x=>[rk(x),x[2]+tieT(x),kind(x[3]),fn(x[4])]),...q.wait.map(x=>['',x[0],kind(x[1]),l('noScore')])]},
    score:has('score')&&{cols:[col(l('thCand'),2.4),...q.N.map(n=>col(n,1.75,num)),col(l('thScore'),1.5,{...num,...B})],rows:q.rows.map(x=>[x[2],...q.N.map((_,k)=>x[5][k]==null?'':String(x[5][k]).replace('.',',')),fn(x[4])])},
    crit:has('crit')&&{cols:[col(l('rCrit'),5),col(l('rWeight'),1,{...num,...B})],rows:q.N.map((n,k)=>[n,`${String(q.W[k]).replace('.',',')}%`])},
    audit:has('audit')&&{cols:[col(l('rTime'),1.9,{c:'566074'}),col(l('rWho'),1.7,B),col(l('rWhat'),5)],rows:q.audit.map(a=>[a[0],a[1],a[3]?`${a[2]}, ${a[3]}`:a[2]])},
    rules:[...rule,`${l('sTie')}: ${q.tie}`]}),file+'.pdf');
  }else{
   const H=s=>({v:s,s:1}),N=v=>typeof v==='number'?v:v==null?'':v,pct=v=>({v:v/100,s:v%1?4:3}),num=v=>({v:+(+v).toFixed(q.dec),s:q.dec===0?5:q.dec===1?6:q.dec===3?7:2}),sheets=[];
   sheets.push({name:l('rSum'),w:[26,34,12],rows:[[H(l('rTitle')),''],[l('session'),q.name],[l('sOrg'),q.org],[l('status'),l(q.st==='final'?'fin':'prov')],[l('dueL'),q.due],[l('thEval'),q.prog[4]],[l('sTie'),q.tie],...(q.drop?[[X.T[q.lang].fDrop,l('ruleD')]]:[]),['',''],
    ...(has('prog')?[[l('rTask'),q.prog[0],`${l('rOf')} ${q.prog[1]}`],[l('rObj'),q.prog[2],`${l('rOf')} ${q.prog[3]}`]]:[])]});
   if(has('rank')||has('score'))sheets.push({name:l(has('rank')?'iRank':'iScore'),w:[12,36,16,16,...q.N.map(()=>20)],freeze:1,rows:[[l('thRank'),l('thCand'),l('cType'),l('thScore'),...(has('score')?q.N:[])].map(H),
    ...q.rows.map(x=>[x[1]?rk(x):x[0],x[2]+tieT(x),kind(x[3]),num(x[4]),...(has('score')?x[5].map(N):[])]),...q.wait.map(x=>['',x[0],kind(x[1]),l('noScore')])]});
   if(has('crit'))sheets.push({name:l('rCrit'),w:[40,12],freeze:1,rows:[[H(l('rCrit')),H(l('rWeight'))],...q.N.map((n,k)=>[n,pct(q.W[k])])]});
   if(has('audit'))sheets.push({name:'Audit',w:[22,24,60],freeze:1,rows:[[H(l('rTime')),H(l('rWho')),H(l('rWhat'))],...q.audit.map(a=>[a[0],a[1],a[3]?`${a[2]}, ${a[3]}`:a[2]])]});
   saveAs(CXreport.xlsx(sheets),file+'.xlsx')}
  toast({type:'success',title:t('dlOk'),desc:r.n});
 }catch(e){console.error(e);toast({type:'error',title:t('dlFail'),desc:r.n})}
}

/* ---------- Halaman: Audit ---------- */
/* Tindakan di mode demo. Baris baru selalu di atas, kunci hari 0 berarti hari ini */
const logA=(kind,ses,txt,det,who='Nara Putri')=>{AUD.unshift([0,hm(new Date()),X.initials(who),who,kind,ses||'',txt,det||{id:'',en:''}]);if(route()==='audit')pAud()};
/* Mode live: jejak audit dibaca dari server per 200 baris, yang lebih lama dimuat saat diminta */
const AL={rows:null,raw:[],more:false,busy:false,bad:false,stale:false};
async function audLoad(older){
 if(AL.busy){AL.again=true;return}AL.busy=true;AL.bad=false;
 try{const l=await CXlive.audit(older?AL.raw[AL.raw.length-1].id:null);AL.raw=older?AL.raw.concat(l):l;AL.more=l.length===200;AL.rows=await CXlive.auditRows(AL.raw,hm)}
 catch(e){AL.bad=true;if(older)toast({type:'error',title:t('audFail')})}
 AL.busy=false;AL.stale=false;if(route()==='audit')pAud();if(AL.again){AL.again=false;audLoad()}}
const audMore=()=>{const o=!!AL.raw.length;AL.bad=false;audLoad(o);pAud()};
const audRows=()=>{const st=S.aud,q=st.q.toLowerCase();return(X.live?AL.rows||[]:AUD).filter(a=>(st.f==='all'||a[4]===st.f)&&(a[3]+a[5]+a[6][X.lang]+a[7][X.lang]).toLowerCase().includes(q))};
/* Nama yang diawali tanda rumus tidak boleh dijalankan Excel */
const safe=s=>/^[=+\-@\t\r]/.test(s)?"'"+s:s;
const audCsv=()=>{const d0=X.live?CXlive.wall(new Date()):new Date(),l=[[t('rTime'),t('rWho'),t('session'),t('rWhat'),t('type'),'Detail'],...audRows().map(a=>{const d=new Date(d0);d.setDate(d.getDate()-a[0]);
  return[`${d.toLocaleDateString('en-CA')} ${a[1]}`,a[3],a[5],a[6][X.lang],t({score:'tScore',submit:'tSubmit',perm:'tPerm',session:'tSession',final:'tFinal'}[a[4]]),a[7][X.lang]]})];
 saveAs(new Blob(['\uFEFF'+l.map(r=>r.map(v=>`"${safe(String(v)).replace(/"/g,'""')}"`).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}),`${t('audT')} ${new Date().toLocaleDateString('en-CA')}.csv`)};
/* Halaman hasil simulasi membaca salinan ini, bentuknya sama dengan jawaban server */
function snap(){if(X.live)return;try{localStorage.setItem(NS+'hasil',JSON.stringify({org:orgN(),dec:X.decN(),at:Date.now(),sessions:X.sesi.map(x=>{const l=rankList(x.n);return{title:x.n,status:x.s,vis:visOf(x),pub:!!sMeta(x).pub,done:x.d,total:x.t,crit:X.critOf(x).W.map((w,k)=>({id:'c'+k,w,name:{id:X.critOf(x).nm.id[k],en:X.critOf(x).nm.en[k]}})),
  items:[...l.map(o=>({name:o.c.n,kind:o.c.t,score:o.w,rank:o.r,dec:!!o.dec,done:o.c.a,assigned:o.c.tot,cr:o.cs})),...X.cands.filter(c=>c.s===x.n&&c.sc==null).map(c=>({name:c.n,kind:c.t,score:null,rank:null,done:0,assigned:c.tot,cr:null}))]}}),gab:snapG()}))}catch(e){}}
/* Salinan hasil gabungan untuk tautan publik di mode demo */
function snapG(){if(!pubOn(null))return null;const g=gabCfg(),r=gabList(g);return{title:'*',status:r.fin?'final':'on',vis:'live',crit:g.ss.map((x,i)=>({id:'c'+i,w:g.w[i],name:{id:x.n,en:x.n}})),items:r.ok.map(o=>({name:o.c.n,score:o.w,rank:o.r,dec:false,done:o.c.a,assigned:o.c.tot,cr:o.per}))}}
function pAud(){
 const LV=X.live,LOG=LV?AL.rows||[]:AUD;if(LV&&!AL.rows&&!AL.busy&&!AL.bad)audLoad();
 const st=S.aud,types=['score','submit','perm','session','final'],tl={score:'tScore',submit:'tSubmit',perm:'tPerm',session:'tSession',final:'tFinal'};
 const rows=LOG.filter(a=>(st.f==='all'||a[4]===st.f)&&(a[3]+a[5]+a[6][X.lang]+a[7][X.lang]).toLowerCase().includes(st.q.toLowerCase()));
 const days=[...new Set(rows.map(a=>a[0]))];
 const dayLbl=d=>d===0?t('today'):d===1?t('yesterday'):X.fD(new Date(Date.now()-d*864e5));
 host.innerHTML=head(t('audT'),rows.length?`<button class="btn ghost" data-act="audx">${t('expA')}</button>`:'')+
 `<section class="card"><div class="toolbar"><input type="search" id="aq" placeholder="${t('search')}" value="${esc(st.q)}" aria-label="${t('search')}">
  <div class="fchips" role="group">${['all',...types].map(k=>`<button type="button" class="fchip" data-af="${k}" aria-pressed="${st.f===k}">${k==='all'?t('all'):t(tl[k])}<span class="n">${k==='all'?LOG.length:LOG.filter(a=>a[4]===k).length}</span></button>`).join('')}</div></div>
  ${rows.length?days.map(d=>`<div class="tday"><h3>${dayLbl(d)}</h3><ol class="tl">${rows.filter(a=>a[0]===d).map(a=>`<li><span class="avatar" style="background:${X.hueOf(a[3])};color:#fff">${esc(a[2])}</span><div><p><b>${esc(a[3])}</b> ${esc(a[6][X.lang])}<span class="ttag tg-${a[4]}">${t(tl[a[4]])}</span></p>${a[5]?`<div class="det">${esc(a[5])}</div>`:''}${a[7][X.lang]?`<div class="det">${esc(a[7][X.lang])}</div>`:''}</div><time>${a[1]}</time></li>`).join('')}</ol></div>`).join(''):LV&&!AL.rows?`<p class="empty">${t(AL.bad?'audFail':'audLoad')}</p>`:LOG.length?empty():blank('noAct')}
 ${LV&&(AL.more||AL.bad)?`<div class="kmore"><button class="btn ghost" data-act="audm"${AL.busy?' disabled':''}>${t(AL.bad?'retry':'audMore')}</button></div>`:''}</section>`;
 const q=$('aq');q.addEventListener('input',()=>{st.q=q.value;pAud();const n=$('aq');n.focus();n.setSelectionRange(n.value.length,n.value.length)});
}

/* ---------- Halaman: Pengaturan ---------- */
const DEF={org:X.live||X.duta?'':'Tim Operasional',tz:'Asia/Jakarta',scale:100,dec:2,tie:'tie2',vis:'live',exp:24,nSubmit:true,nDue:true,nInv:true};
let SET={...DEF,...store.get('settings',{})};
/* Mode live: nama organisasi mengikuti ruang kerja di server selama belum diganti di Pengaturan */
function orgN(){return SET.org||X.L('team')}
const STL={scale:'sScale',dec:'sDec',exp:'sExp'};
const sw=k=>`<button type="button" class="switch" role="switch" data-sw="${k}" aria-checked="${!!SET[k]}" aria-label="${t(k)}"></button>`;
const stepper=(k,min,max)=>`<span class="stepper"><button type="button" data-st="${k}" data-d="-1" aria-label="${t('dec')} ${t(STL[k])}">\u2212</button><input type="number" id="set-${k}" min="${min}" max="${max}" value="${SET[k]}" inputmode="numeric" data-sti="${k}" aria-label="${t(STL[k])}"><button type="button" data-st="${k}" data-d="1" aria-label="${t('inc')} ${t(STL[k])}">+</button></span>`;
const srow=(l,d,ctl)=>`<div class="srow"><div><b>${t(l)}</b>${d?`<small>${t(d)}</small>`:''}</div><div>${ctl}</div></div>`;
const LIM={scale:[10,1000],dec:[0,3],exp:[1,168]};
function pSet(){
 /* Mode live hanya menampilkan pengaturan yang benar-benar dijalankan server */
 const V=X.live,tab=S.set.tab,tabs=tabKeys.map(k=>[k,{gen:'tabGen',score:'tabScore',notif:'tabNotif',acc:'tabAcc'}[k]]);
 const EXP=srow('sExp','',stepper('exp',1,168)),body={
  gen:(X.orgs&&X.orgs.length>1?srow('sWs','',`<select id="set-ws" aria-label="${t('sWs')}">${X.orgs.map(o=>`<option value="${esc(o.id)}"${o.id===X.orgId?' selected':''}>${esc(o.name)}</option>`).join('')}</select>`):'')+srow('sOrg','',`<input id="set-org" aria-label="${t('sOrg')}" maxlength="60" value="${esc(orgN())}">`)+
   srow('sLang','',`<div class="seg" role="group"><button type="button" data-lang2="id" aria-pressed="${X.lang==='id'}">Indonesia</button><button type="button" data-lang2="en" aria-pressed="${X.lang==='en'}">English</button></div>`)+
   srow('sTz','',`<select id="set-tz" aria-label="${t('sTz')}">${['Asia/Jakarta','Asia/Makassar','Asia/Jayapura'].map(z=>`<option${SET.tz===z?' selected':''}>${z}</option>`).join('')}</select>`)+EXP,
  score:srow('sScale',V?'sScaleL':'',stepper('scale',10,1000))+srow('sDec','sDecD',stepper('dec',0,3))+
   srow('sTie',V?'sTieL':'',`<select id="set-tie" aria-label="${t('sTie')}">${['tie1','tie2','tie3'].map(v=>`<option value="${v}"${SET.tie===v?' selected':''}>${t(v)}</option>`).join('')}</select>`)+
   srow('sVis','',`<select id="set-vis" aria-label="${t('sVis')}">${[['priv','vPriv'],['live','vLive'],['final','vFinal']].map(([v,l])=>`<option value="${v}"${SET.vis===v?' selected':''}>${t(l)}</option>`).join('')}</select>`),
  notif:srow('nDue','',sw('nDue'))+srow('nInv','',sw('nInv'))+srow('nSubmit','',sw('nSubmit')),
  acc:X.live&&X.me?accBody():''
 };
 host.innerHTML=head(t('setT'))+
 `<section class="card"><div class="tabs" role="tablist">${tabs.map(([k,l])=>`<button type="button" role="tab" id="tab-${k}" aria-controls="panel" aria-selected="${tab===k}" tabindex="${tab===k?0:-1}" data-tab="${k}">${t(l)}</button>`).join('')}</div>
  <div class="spanel" id="panel" role="tabpanel" aria-labelledby="tab-${tab}">${body[tab]}</div>
  ${tab==='notif'||tab==='acc'?'':`<div class="sfoot"><button type="button" class="btn ghost" data-act="sreset">${t('reset')}</button><button type="button" class="btn" data-act="ssave">${t('save')}</button></div>`}</section>`;
 const bind=(id,k,num)=>{const el=$(id);if(el)el.addEventListener('change',()=>{SET[k]=num?+el.value:el.value})};
 const ws=$('set-ws');if(ws)ws.addEventListener('change',()=>CXlive.useOrg(ws.value));
 if(tab==='acc')accBind();
 bind('set-org','org');bind('set-tz','tz');bind('set-tie','tie');bind('set-vis','vis');
 host.querySelectorAll('[data-sti]').forEach(el=>el.addEventListener('change',()=>{const k=el.dataset.sti,[a,b]=LIM[k];const v=Math.max(a,Math.min(b,parseInt(el.value,10)||a));SET[k]=v;el.value=v}));
}
/* Akun hanya ada di mode live. Penyimpanan memakai Supabase Auth lewat CXlive */
function accBody(){const M=X.me,inp=(id,l,ty,ac)=>`<label><span>${t(l)}</span><input id="${id}" type="${ty}" autocomplete="${ac}" maxlength="120"></label>`;
 return `<form id="acN" class="srow" novalidate><div><b>${t('aName')}</b></div><div class="acf"><input id="acn" aria-label="${t('aName')}" autocomplete="name" maxlength="120" value="${esc(M.name)}"><button class="btn ghost">${t('save')}</button><p class="err" role="alert"></p></div></form>`+
  srow('aMail','',`<span class="acm">${esc(M.email)}</span>`)+
  (M.pw?`<form id="acP" class="srow" novalidate><div><b>${t('aPw')}</b></div><div class="acf"><input type="email" autocomplete="username" value="${esc(M.email)}" hidden>${inp('aco','aOld','password','current-password')}${inp('acw','aNew','password','new-password')}<button class="btn ghost">${t('aPwB')}</button><p class="err" role="alert"></p></div></form>`:'')+
  `<form id="acO" class="srow" novalidate><div><b>${t('aOut')}</b></div><div class="acf"><button class="btn ghost">${t('aOutB')}</button><p class="err" role="alert"></p></div></form>`+srow('aDel','',`<div class="acf"><button type="button" class="btn ghost danger" data-act="delacc">${t('aDel')}</button></div>`)}
function accBind(){const go=(id,ok,fn)=>{const f=$(id);if(!f)return;const er=f.querySelector('.err'),b=f.querySelector('button');f.oninput=()=>{er.textContent=''};
  f.onsubmit=async e=>{e.preventDefault();b.disabled=true;er.textContent='';try{const m=await fn();if(m){er.textContent=m;return}toast({type:'success',title:t(ok)});if(route()==='pengaturan')pSet()}catch(x){er.textContent=CXlive.msg(x)}finally{b.disabled=false}}};
 go('acN','aNameK',async()=>{const n=$('acn').value.trim();if(n.length<2)return t('aNameE');await CXlive.account.name(n)});
 go('acP','aPwK',async()=>{const o=$('aco').value,n=$('acw').value;if(!o)return t('aOldE');if(n.length<8)return t('aPwE');await CXlive.account.password(o,n)});
 go('acO','aOutK',()=>CXlive.account.others())}
const tabKeys=['gen','score','notif',...(X.live?['acc']:[])];
/* Mode live: nilai dari server menimpa isian di browser hanya bila di server memang berubah */
const VIS={private:'priv',live:'live',final_only:'final'},key=(o,v)=>Object.keys(o).find(k=>o[k]===v);
let orgJ='';
function setOrg(o){
 const j=JSON.stringify([o.name,o.timezone,o.evaluator_title,o.settings]);if(j===orgJ)return;orgJ=j;
 const s=o.settings||{},tt=o.evaluator_title==='Penilai'?'Evaluator':o.evaluator_title;
 const nk=({nSubmit,nDue,nInv})=>({nSubmit,nDue,nInv});
 SET={...DEF,...nk(SET),org:o.name,tz:o.timezone,scale:s.score_max||DEF.scale,dec:s.decimals!=null?s.decimals:DEF.dec,tie:TIE[s.tie_rule]||DEF.tie,vis:VIS[s.visibility]||DEF.vis,exp:s.code_hours||DEF.exp};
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
const PAGES={sesi:[pSesi,'sesiT'],kandidat:[pKand,'kandT'],tim:[pTim,null],galeri:[()=>CXgaleri.draw(host),null],hasil:[pHasil,'hasilT'],laporan:[pLap,'lapT'],audit:[pAud,'audT'],pengaturan:[pSet,'setT']};
const route=()=>{const h=location.hash.slice(1);return PAGES[h]?h:'beranda'};
function render(){
 const r=route(),menu=X.L('menu'),idx=['beranda',...Object.keys(PAGES)].indexOf(r);
 document.querySelectorAll('#nav a').forEach(a=>{const on=a.getAttribute('href')==='#'+r;a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 document.title='chooseX - '+(r==='beranda'?X.L('title'):menu[idx]);
 dash.hidden=r!=='beranda';host.hidden=r==='beranda';
 /* Sebelum data server tiba, halaman kosong akan terlihat seperti belum ada sesi */
 if(r!=='beranda'&&X.live&&!(window.CXlive&&CXlive.loaded()))host.innerHTML=head(menu[idx])+`<section class="card"><div class="empty" role="status"><b>${X.lang==='en'?'Loading':'Memuat'}</b></div></section>`;
 else if(r!=='beranda')PAGES[r][0]();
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
 else if(d.pub!=null)pubSet(S.hasil.g?null:X.sesi[S.hasil.s]||X.sesi[0],b);
 else if(d.act==='delacc')CXHapus.open(X.lang);
 else if(d.act==='gabx')gabXls();
 else if(d.act==='tie')CXkelola.tieDlg(X.sesi[S.hasil.s]?S.hasil.s:0);
 else if(d.act==='adda')openInv(null,undefined,'admin');
 else if(d.da)CXkelola.delAdmin(X.admins[+d.da]);
 else if(d.ars)CXkelola.restoreS(X.arsip.find(a=>a.id===d.ars));
 else if(d.act==='addv')openInv(null,undefined,'viewer');
 else if(d.act==='audx')audCsv();
 else if(d.act==='audm')audMore();
 else if(d.rs){const [r,p,i]=d.rs.split('|');const o=X.staff[+p];r==='x'?CXkelola.unstaff(o,+i):CXkelola.revoke(o,+i)}
 else if(d.act==='editw')X.editW(S.hasil.s);
 else if(d.act==='ssave'){const o=$('set-org');if(o)SET.org=o.value.trim()||DEF.org;if(X.live)return void saveSet('savedS',b);store.set('settings',SET);X.redraw();toast({type:'success',title:t('savedS')})}
 else if(d.act==='sreset'){SET={...DEF,...(X.live?{org:X.L('team')}:{})};if(X.live)return void saveSet('resetS',b);store.set('settings',SET);X.redraw();pSet();toast({title:t('resetS')})}
 else if(d.f){S.sesi.f=d.f;pSesi()}
 else if(d.sv){S.sesi.v=d.sv;pSesi()}
 else if(d.mv){moveS(+d.mv,d.to)}
 else if(d.sort){const s=S.sesi.sort;s.d=s.k===d.sort?-s.d:1;s.k=d.sort;pSesi()}
 else if(d.code)openCode(+d.code);
 else if(d.tg){const x=X.sesi[+d.tg];if(x.s==='closed')return CXkelola.status(+d.tg,'on');setS(x,x.s==='on'?'pause':'on');X.redraw();pSesi();toast({type:'success',title:t(x.s==='on'?'activated':'paused'),desc:x.n})}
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
 /* Pilihan notifikasi hanya untuk browser ini dan langsung tersimpan */
 else if(d.sw){SET[d.sw]=!SET[d.sw];b.setAttribute('aria-checked',String(SET[d.sw]));store.set('settings',{...store.get('settings',{}),[d.sw]:SET[d.sw]});CXkelola.count()}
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
window.CXpages={remind,result:i=>{S.hasil.g=false;S.hasil.s=i;location.hash==='#hasil'?pHasil():location.hash='#hasil'},report:i=>{S.lapS=i;location.hash==='#laporan'?pLap():location.hash='#laporan'},meta:x=>{const m=sMeta(x);return{code:m.code,exp:+m.exp,vis:m.vis,pub:!!m.pub}},aud:()=>AUD.slice(0,60),stale:()=>{meta.clear();const a=X.savedAud();a&&AUD.splice(0,AUD.length,...a)},rank:rankList,titleKey,titleLbl,word:evWord,saveEV,log:logA,renameMeta:(a,b)=>{if(meta.has(a)){meta.set(b,meta.get(a));meta.delete(a)}AUD.forEach(r=>{if(r[5]===a)r[5]=b})},audReset:()=>{AL.stale=true;if(route()==='audit')audLoad()},snap,preset:(p,v)=>{if(p==='sesi'){S.sesi.f=v;S.sesi.v='tabel';S.sesi.q=''}else if(p==='tim'){S.tim.f=v;S.tim.q=''}},resend:mail=>openInv(EV.find(e=>e.e===mail)),invite:i=>openInv(null,i),setOrg,presetTitle,VIS,resetKand:()=>{S.kand={q:'',s:'all',ty:'all',n:60}},render:()=>{render0();drawBnav();if(!pres.hidden){drawPresent()}}};
addEventListener('hashchange',drawBnav);
drawBnav();
X.redraw();
render();
}
