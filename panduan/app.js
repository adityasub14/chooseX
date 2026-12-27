/* chooseX: halaman panduan
   Teks dua bahasa dan simulasi kecil Seleksi Duta Mahasiswa: pengunjung menjadi panelis di ponsel, layar di sebelahnya adalah proyektor.
   Rumusnya sama dengan produk: nilai kali bobot kriteria, dirata-ratakan antar panelis, lalu skor sesi dikali bobot sesi.
   Semua berjalan di halaman ini dan tidak ada yang dikirim ke server */
(function () {
'use strict';
var $ = function (id) { return document.getElementById(id); };
var DEMO = '../admin-dashboard/index.html?demo=duta';
var T = {
id: {
  title: 'Panduan', home: 'Beranda', up: 'Daftar', priv: 'Kebijakan privasi', lang: 'Bahasa',
  h1: 'Tiga sesi, peserta bergiliran, juara yang bisa dijelaskan', lead: 'Ambil kursi panelis di contoh Seleksi Duta Mahasiswa ini, lalu lihat nilaimu muncul di layar yang ditonton semua orang',
  cLap: 'Panitia mengatur acara dari laptop', cHp: 'Panelis menilai dari ponsel', jury: 'Lima panelis duduk di meja juri, masing-masing memegang ponsel', you: 'Kamu', done: 'Terkirim',
  phone: 'Ponsel kamu, panelis kelima', proj: 'Layar proyektor yang dilihat penonton', ses: ['Wawancara', 'Unjuk Bakat', 'Grand Final'], org: 'Seleksi Duta Mahasiswa',
  crit: [['Wawasan kampus', 'Komunikasi', 'Kepribadian'], ['Kreativitas', 'Penguasaan panggung', 'Teknik'], ['Gagasan program', 'Jawaban', 'Pembawaan diri']],
  w: 'Bobot', send: 'Kirim penilaian', sent: 'Nilai darimu terkirim', wait: 'Menunggu panelis lain', next: function (n) { return 'Panggil ' + n; }, see: 'Lihat peringkat sesi', skip: 'Isi otomatis sisa sesi ini',
  doneS: function (s) { return s + ' selesai'; }, go: function (s) { return 'Lanjut ke ' + s; }, reveal: 'Umumkan juara', again: 'Ulangi',
  prov: 'Sementara', fin: 'Final', now: 'Sedang tampil', ord: function (a, b) { return 'Peserta ke ' + a + ' dari ' + b; }, waiting: 'Menunggu nilai panelis', psc: 'Skor sementara', sc: 'Skor', inn: function (a) { return a + ' dari 5 panelis sudah mengirim'; },
  rank: function (s) { return 'Peringkat ' + s; }, champ: 'Duta Mahasiswa terpilih', tie: 'Peringkat bersama', tieH: 'Skor teratas seri', comb: 'Gabungan 3 sesi', yours: 'Sekarang coba dengan acaramu sendiri', open: 'Buka dasbor acara ini', own: 'Buat acara sendiri',
  hStep: 'Menjalankannya di acaramu',
  phases: [
    ['Sebelum acara', [
      ['Buat sesi pertama', 'Beri nama sesuai babaknya, lalu pilih jenis seleksinya supaya kriterianya langsung terisi', 'Lihat papan sesi', '#sesi'],
      ['Atur kriteria dan bobot', 'Ubah nama dan bobotnya sesuai aturanmu, totalnya harus tepat 100%', '', ''],
      ['Masukkan peserta', 'Ketik satu per satu atau impor CSV, urutan di daftar menjadi urutan tampil', 'Lihat daftar peserta', '#kandidat'],
      ['Duplikat untuk babak berikutnya', 'Buka sesinya lalu tekan Duplikat, bawa semua peserta atau hanya yang peringkatnya teratas', '', ''],
      ['Undang panelis', 'Kirim lewat email, WhatsApp, atau tautan, satu undangan bisa untuk ketiga sesi', 'Lihat tim panelis', '#tim'],
      ['Uji layar', 'Buka mode presentasi di laptop yang tersambung ke proyektor dan cek dari kursi paling belakang', '', '']]],
    ['Saat acara', [
      ['Tampilkan Panggung', 'Di halaman Hasil, buka mode presentasi lalu pilih Panggung untuk menampilkan satu peserta', 'Lihat halaman hasil', '#hasil'],
      ['Panggil peserta', 'Tekan panah kanan di keyboard atau pointer presentasi untuk pindah ke peserta berikutnya', '', ''],
      ['Panelis menilai dari ponsel', 'Skor di layar berubah setiap kali satu panelis mengirim nilainya', 'Coba aplikasi penilai', '../penilai/index.html?demo=duta#sesi'],
      ['Jeda antar babak', 'Pindah ke tampilan Peringkat supaya penonton melihat posisi sementara', '', '']]],
    ['Setelah acara', [
      ['Finalkan setiap sesi', 'Semua nilai terkunci dan statusnya berubah menjadi Final', '', ''],
      ['Gabungkan ketiga sesi', 'Pilih Gabungan beberapa sesi di halaman Hasil, lalu tentukan bobot tiap babak', 'Lihat halaman hasil', '#hasil'],
      ['Umumkan juara', 'Tampilkan hasil gabungan di proyektor lewat mode presentasi', '', ''],
      ['Simpan arsipnya', 'Unduh PDF atau Excel berisi skor, peringkat, dan kriteria', 'Lihat laporan', '#laporan']]]],
  hKind: 'Untuk seleksi yang lain', kR: 'Babak', kJ: 'Yang menilai', kS: 'Di layar', kC: 'Kriteria awal', kGo: 'Buat sesi seperti ini',
  kinds: {
    rekrut: ['Tes teknis untuk semua pelamar, lalu wawancara untuk 5 teratas', 'Calon atasan, rekan satu tim, dan HR, masing-masing menilai sendiri', 'Tidak perlu proyektor, atur visibilitas ke Privat supaya hasilnya tidak terbuka untuk penonton'],
    pitch: ['Penyisihan untuk semua tim, lalu final untuk 4 teratas', 'Investor dan mentor, tandai Konflik kepentingan untuk juri yang punya hubungan dengan tim', 'Panggung saat tim presentasi, Peringkat saat jeda antar tim'],
    jabatan: ['Seleksi berkas, presentasi, lalu wawancara, digabung dengan bobot tiap babak', 'Panitia seleksi dengan rubrik yang sama, nilai yang sudah terkirim bisa diatur agar hanya admin yang membukanya lagi', 'Atur visibilitas ke Final saja, hasilnya baru terbuka setelah dikunci'],
    silat: ['Satu sesi untuk setiap kelas atau kategori umur, atlet tampil bergiliran', 'Juri di sisi gelanggang, nilai tertinggi dan terendah dibuang otomatis mulai 3 juri', 'Panggung selama atlet tampil, skornya sudah tanpa nilai tertinggi dan terendah'],
    beasiswa: ['Nilai berkas lebih dulu, lalu undang peringkat atas ke wawancara', 'Dosen dan alumni, pembagian tugasnya bisa berbeda untuk setiap pendaftar', 'Atur visibilitas ke Final saja, lalu bagikan PDF hasilnya'],
    vendor: ['Satu sesi cukup, vendor dinilai dari dokumen dan presentasi', 'Tim pengadaan, keuangan, dan pengguna, supaya harga tidak menang sendirian', 'Tampilkan skor per kriteria saat rapat keputusan, lalu simpan PDF sebagai lampiran']
  },
  hNeed: 'Yang perlu disiapkan', need: [['', 'Perangkat', 'Akun', 'Yang dilihat'],
    ['Panitia', 'Laptop yang tersambung ke proyektor', 'Perlu', 'Semua sesi, nilai, dan riwayat perubahan'],
    ['Panelis', 'Ponsel masing-masing', 'Perlu, masuk dengan email yang diundang', 'Peserta yang ditugaskan dan nilainya sendiri'],
    ['Penonton', 'Tidak ada', 'Tidak perlu', 'Nama peserta, skor gabungan, dan peringkat di proyektor']],
  hFaq: 'Yang sering ditanyakan panitia', faq: [
    ['Berapa biaya memakai chooseX', 'HARGA'],
    ['Apakah panelis bisa melihat nilai panelis lain', 'Tidak, aplikasi penilai hanya menampilkan nilainya sendiri. Di proyektor yang tampil hanya nilai gabungan tanpa nama panelis'],
    ['Bagaimana kalau internet panelis putus', 'Nilai tersimpan di ponsel dan terkirim sendiri begitu tersambung lagi, tanpa tercatat dua kali'],
    ['Bagaimana kalau panelis salah memasukkan nilai', 'Panelis bisa mengubahnya selama sesi belum ditutup, kecuali panitia mengatur perubahan harus lewat admin. Setiap perubahan tercatat di audit'],
    ['Bagaimana kalau ada panelis yang berhalangan', 'Panitia bisa menurunkan kuorum sesi atau melepas tugas panelis itu, jadi sesi tetap bisa difinalkan'],
    ['Bagaimana kalau dua peserta nilainya sama', 'Untuk satu sesi, pilih peringkat bersama, kriteria berbobot tertinggi, atau keputusan admin. Di hasil gabungan keduanya mendapat peringkat bersama'],
    ['Apakah nilai bisa disembunyikan dulu dari penonton', 'Bisa, proyektor hanya menampilkan yang dibuka panitia. Akun penonton mengikuti pilihan Privat, Live, atau Hanya final di setiap sesi'],
    ['Apakah hanya untuk duta mahasiswa', 'Tidak, alur yang sama cocok untuk lomba, audisi, rekrutmen, pitching, dan pemilihan vendor'],
    ['Ke mana kalau butuh bantuan', 'Tulis ke team@gunungkebun.com']],
  hEnd: 'Babak pertamamu bisa siap hari ini', pEnd: 'Coba dulu tanpa akun, atau langsung buat ruang kerjamu', dash: 'Buka dasbor contoh'
},
en: {
  title: 'Guide', home: 'Home', up: 'Sign up', priv: 'Privacy policy', lang: 'Language',
  h1: 'Three rounds, one stage, a winner you can explain', lead: 'Take a panelist seat in this Student Ambassador selection and watch your scores appear on the screen everyone sees',
  cLap: 'The organiser runs it from a laptop', cHp: 'Panelists score on their phones', jury: 'Five panelists at the judging table, each holding a phone', you: 'You', done: 'Sent',
  phone: 'Your phone, fifth panelist', proj: 'The projector the audience sees', ses: ['Interview', 'Talent Show', 'Grand Final'], org: 'Student Ambassador Selection',
  crit: [['Campus knowledge', 'Communication', 'Personality'], ['Creativity', 'Stage presence', 'Technique'], ['Programme idea', 'Answers', 'Poise']],
  w: 'Weight', send: 'Submit evaluation', sent: 'Your score is in', wait: 'Waiting for the other panelists', next: function (n) { return 'Call ' + n; }, see: 'See the round ranking', skip: 'Fill in the rest of this round',
  doneS: function (s) { return s + ' is done'; }, go: function (s) { return 'Continue to ' + s; }, reveal: 'Announce the winner', again: 'Restart',
  prov: 'Provisional', fin: 'Final', now: 'On stage now', ord: function (a, b) { return 'Participant ' + a + ' of ' + b; }, waiting: 'Waiting for the scores', psc: 'Provisional score', sc: 'Score', inn: function (a) { return a + ' of 5 panelists submitted'; },
  rank: function (s) { return s + ' ranking'; }, champ: 'The new Student Ambassador', tie: 'Shared rank', tieH: 'The top score is tied', comb: '3 rounds combined', yours: 'Now try it with your own event', open: 'Open this event in the dashboard', own: 'Create your own event',
  hStep: 'Running it at your event',
  phases: [
    ['Before the event', [
      ['Create the first session', 'Name it after the round, then choose the type of selection so the criteria fill in', 'See the session board', '#sesi'],
      ['Set criteria and weights', 'Change the names and weights to match your rules, the total must be exactly 100%', '', ''],
      ['Add the participants', 'Type them in or import a CSV, the order in the list becomes the running order', 'See the participant list', '#kandidat'],
      ['Duplicate for the next round', 'Open the session and press Duplicate, bring every participant or only the top ranked', '', ''],
      ['Invite the panelists', 'Send by email, WhatsApp, or link, one invitation can cover all three sessions', 'See the panel', '#tim'],
      ['Test the screen', 'Open presentation mode on the laptop connected to the projector and check it from the back row', '', '']]],
    ['During the event', [
      ['Show the Stage view', 'On the Results page, open presentation mode and choose Stage to show one participant', 'See the results page', '#hasil'],
      ['Call the participants', 'Press the right arrow on the keyboard or a presenter remote to move to the next participant', '', ''],
      ['Panelists score on their phones', 'The score on screen changes every time a panelist submits', 'Try the evaluator app', '../penilai/index.html?demo=duta#sesi'],
      ['Between rounds', 'Switch to the Ranking view so the audience sees the provisional standings', '', '']]],
    ['After the event', [
      ['Finalize every session', 'All scores are locked and the status changes to Final', '', ''],
      ['Combine the three sessions', 'Choose Several sessions combined on the Results page, then set the weight of each round', 'See the results page', '#hasil'],
      ['Announce the winner', 'Show the combined results on the projector with presentation mode', '', ''],
      ['Keep the records', 'Download a PDF or Excel file with scores, rankings, and criteria', 'See the reports', '#laporan']]]],
  hKind: 'For other selections', kR: 'Rounds', kJ: 'Who scores', kS: 'On screen', kC: 'Starting criteria', kGo: 'Create a session like this',
  kinds: {
    rekrut: ['A technical test for every applicant, then interviews for the top 5', 'The hiring manager, a teammate, and HR, each scoring on their own', 'No projector needed, set visibility to Private so viewers cannot open the results'],
    pitch: ['A preliminary round for every team, then a final for the top 4', 'Investors and mentors, mark a Conflict of interest for judges with ties to a team', 'Stage view during each pitch, Ranking view between teams'],
    jabatan: ['Document screening, presentation, then interview, combined with a weight for each round', 'The selection committee with one shared rubric, submitted scores can be set so only an admin reopens them', 'Set visibility to Final only, the results open once they are locked'],
    silat: ['One session for each class or age group, athletes perform in turn', 'Judges around the arena, the highest and lowest scores are dropped automatically from 3 judges on', 'Stage view while an athlete performs, the score already leaves out the highest and lowest'],
    beasiswa: ['Score the documents first, then invite the top ranks to an interview', 'Lecturers and alumni, each applicant can have different reviewers', 'Set visibility to Final only, then share the PDF results'],
    vendor: ['One session is enough, vendors are scored on documents and a presentation', 'Procurement, finance, and the users, so price does not win on its own', 'Show the score per criterion in the decision meeting, then keep the PDF as an attachment']
  },
  hNeed: 'What to prepare', need: [['', 'Device', 'Account', 'What they see'],
    ['Organiser', 'A laptop connected to the projector', 'Needed', 'All sessions, scores, and the change history'],
    ['Panelists', 'Their own phone', 'Needed, signed in with the invited email', 'Their assigned participants and their own scores'],
    ['Audience', 'None', 'Not needed', 'Participant names, combined scores, and rankings on the projector']],
  hFaq: 'What organisers often ask', faq: [
    ['How much does chooseX cost', 'HARGA'],
    ['Can panelists see each other\u2019s scores', 'No, the evaluator app only shows their own scores. The projector only shows the combined score without panelist names'],
    ['What if a panelist loses connection', 'Scores stay on the phone and are sent once it reconnects, never counted twice'],
    ['What if a panelist enters a wrong score', 'They can change it until the session closes, unless the organiser requires an admin to reopen it. Every change is kept in the audit log'],
    ['What if a panelist cannot attend', 'Lower the session quorum or unassign that panelist, and the session can still be finalized'],
    ['What if two participants have the same score', 'Within one session, choose a shared rank, the highest-weight criterion, or an admin decision. In the combined results both get a shared rank'],
    ['Can scores be hidden from the audience at first', 'Yes, the projector only shows what the organiser opens. Viewer accounts follow the Private, Live, or Final only setting of each session'],
    ['Is it only for student ambassadors', 'No, the same flow fits competitions, auditions, recruitment, pitching, and vendor selection'],
    ['Where can I get help', 'Write to team@gunungkebun.com']],
  hEnd: 'Your first round can be ready today', pEnd: 'Try it without an account first, or create your workspace right away', dash: 'Open the sample dashboard'
}};
var lang = 'id'; try { if (localStorage.getItem('choosex-lang') === 'en') lang = 'en'; } catch (e) {}
var L = function (k) { return T[lang][k]; };
var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

/* ---------- Simulasi ---------- */
var P = ['Alya Maharani', 'Bagus Pradana', 'Cindy Oktavia', 'Elvira Natasya'], HUE = ['#1f9e8f', '#c46a2e', '#6b57d9', '#c2486b'];
var CW = [[40, 35, 25], [40, 35, 25], [45, 30, 25]], SW = [30, 30, 40], N = P.length;
var BASE = [[86, 82, 84, 83], [80, 87, 82, 88], [87, 83, 85, 86]];
var other = function (r, p, e) { return CW[r].map(function (_, k) { return BASE[r][p] + ((p * 7 + e * 5 + k * 3 + r * 11 + e * k) % 9) - 4; }); };
var S, tm = 0, seen = false;
var r2 = function (v) { return Math.round(v * 100 + 1e-7) / 100; }, num = function (v) { return v.toFixed(2).replace('.', ','); };
var weigh = function (r, v) { return r2(v.reduce(function (a, x, k) { return a + x * CW[r][k]; }, 0) / 100); };
function reset() { clearTimeout(tm); S = { r: 0, p: 0, view: 'stage', mine: [80, 80, 80], in: [[], [], []].map(function () { return P.map(function () { return []; }); }), me: [[], [], []], hot: '' }; }
/* Lembar nilai yang sudah masuk untuk satu peserta: panelis lain ditambah nilai pengunjung */
var sheets = function (r, p) { var l = S.in[r][p].map(function (e) { return other(r, p, e); }); if (S.me[r][p]) l.push(S.me[r][p]); return l; };
var avg = function (r, p) { var l = sheets(r, p); return l.length ? r2(l.reduce(function (a, v) { return a + weigh(r, v); }, 0) / l.length) : null; };
function ranked(f) { var l = P.map(function (n, p) { return { n: n, p: p, w: f(p) }; }).sort(function (a, b) { return b.w - a.w; }); l.forEach(function (o, i) { o.r = i && l[i - 1].w === o.w ? l[i - 1].r : i + 1; }); l.forEach(function (o) { o.tie = l.some(function (x) { return x !== o && x.w === o.w; }); }); return l; }
var total = function (p) { return r2(SW.reduce(function (a, w, r) { return a + avg(r, p) * w; }, 0) / 100); };
/* Panelis lain mengirim satu per satu selama panggung terlihat */
function tick() {
  clearTimeout(tm); if (!seen || S.view !== 'stage') return;
  var l = S.in[S.r][S.p]; if (l.length >= 4) return;
  tm = setTimeout(function () { l.push(l.length); proj(); if (S.me[S.r][S.p]) phone(); tick(); }, l.length ? 1500 : 1100);
}
var ini = function (n) { return n.split(' ').map(function (w) { return w[0]; }).join(''); };
var face = function (p) { return '<span class="face" aria-hidden="true" style="background:linear-gradient(135deg,' + HUE[p] + ',#101828)">' + ini(P[p]) + '</span>'; };
var list = function (l, sub, from) { return '<ol class="rank">' + l.slice(from || 0).map(function (o, i) { return '<li style="--i:' + i + '"' + (o.r === 1 ? ' class="lead"' : '') + '><span class="n">' + o.r + '</span>' + face(o.p) + '<div><b>' + P[o.p] + '</b>' + (o.tie ? '<small>' + L('tie') + '</small>' : sub ? '<small>' + sub(o) + '</small>' : '') + '</div><span class="s">' + num(o.w) + '</span></li>'; }).join('') + '</ol>'; };
function proj() {
  var r = S.r, p = S.p, h, fin = S.view === 'win', head = function (t, tag) { return '<div class="ph"><div><small>' + L('org') + '</small><h3>' + t + '</h3></div><span class="tag' + (tag === 'fin' ? ' fin' : '') + '">' + L(tag) + '</span></div>'; };
  if (S.view === 'stage') {
    var sh = sheets(r, p), n = sh.length, a = avg(r, p), k = r + '-' + p + '-' + n, hot = S.hot && S.hot !== k && n ? ' class="hot"' : ''; S.hot = k;
    h = head(L('ses')[r], 'prov') + '<div class="on1"><div class="who">' + face(p) + '<div><small class="now">' + L('now') + '</small><h3>' + P[p] + '</h3><p>' + L('ord')(p + 1, N) + '</p></div></div><div class="box">' +
      (a == null ? '<em>' + L('waiting') + '</em>' : '<span>' + L(n === 5 ? 'sc' : 'psc') + '</span><b' + hot + '>' + num(a) + '</b>') +
      '<div class="tk" aria-hidden="true">' + [0, 1, 2, 3, 4].map(function (i) { return '<i' + (i < n ? ' class="f"' : '') + '></i>'; }).join('') + '</div><span>' + L('inn')(n) + '</span></div></div><div class="bars">' +
      L('crit')[r].map(function (c, i) { var v = n ? Math.round(sh.reduce(function (t, x) { return t + x[i]; }, 0) / n) : 0; return '<div><span>' + c + '</span><b>' + (n ? v : '') + '</b><i><u style="width:' + v + '%"></u></i></div>'; }).join('') + '</div>';
  } else if (S.view === 'rank') h = head(L('rank')(L('ses')[r]), 'fin') + list(ranked(function (q) { return avg(r, q); }));
  else {
    var l = ranked(total), w = l[0];
    var per = function (o) { return L('ses').map(function (s, i) { return s + ' ' + num(avg(i, o.p)); }).join(', '); };
    h = head(L('comb'), 'fin') + (w.tie ? '<div class="win"><h3>' + L('tieH') + '</h3></div>' + list(l, per) : '<div class="win">' + face(w.p) + '<p>' + L('champ') + '</p><h3>' + w.n + '</h3><b>' + num(w.w) + '</b><p>' + per(w) + '</p></div>' + list(l, per, 1));
  }
  $('proj').innerHTML = h; jury();
}
/* Label di atas panelis kartun menyala saat nilainya masuk, tanpa menampilkan nilainya karena antar panelis memang tertutup */
function jury() {
  var st = S.view === 'stage', l = S.in[S.r][S.p], me = !!S.me[S.r][S.p];
  $('jury').innerHTML = [0, 1, 2, 3, 4].map(function (i) { var on = st && (i < 4 ? l.indexOf(i) >= 0 : me); return '<span style="--x:' + [15.3, 32.7, 50, 67.7, 85][i] + '%" class="' + (on ? 'on' : i === 4 ? 'you' : '') + '">' + (on ? L('done') : i === 4 ? L('you') : '') + '</span>'; }).join('');
}
function phone() {
  var r = S.r, p = S.p, h, b = function (a, t, c) { return '<button type="button" class="' + (c || 'btn') + '" data-a="' + a + '">' + t + '</button>'; };
  if (S.view === 'stage' && !S.me[r][p]) h = '<h3>' + P[p] + '</h3><small>' + L('ses')[r] + '</small>' + L('crit')[r].map(function (c, i) {
    return '<div class="cr"><div><label for="r' + i + '">' + c + '<small>' + L('w') + ' ' + CW[r][i] + '%</small></label><output id="o' + i + '">' + S.mine[i] + '</output></div><input type="range" id="r' + i + '" data-i="' + i + '" min="0" max="100" value="' + S.mine[i] + '" style="--p:' + S.mine[i] + '%"></div>'; }).join('') + '<div class="pact">' + b('send', L('send')) + b('skip', L('skip'), 'txt') + '</div>';
  else if (S.view === 'stage') {
    var all = sheets(r, p).length === 5;
    h = '<h3>' + P[p] + '</h3><div class="sent"><b>' + num(weigh(r, S.me[r][p])) + '</b><span>' + L('sent') + '</span></div><div class="pact">' + (all ? b('next', p < N - 1 ? L('next')(P[p + 1]) : L('see')) : '<button type="button" class="btn" disabled>' + L('wait') + '</button>') + (p < N - 1 ? b('skip', L('skip'), 'txt') : '') + '</div>';
  } else if (S.view === 'rank') h = '<div class="sent"><h3>' + L('doneS')(L('ses')[r]) + '</h3></div><div class="pact">' + b('next', r < 2 ? L('go')(L('ses')[r + 1]) : L('reveal')) + '</div>';
  else h = '<div class="sent"><h3>' + L('yours') + '</h3></div><div class="pact"><a class="btn" href="../admin-dashboard/index.html?demo">' + L('own') + '</a><a class="btn ghost" href="' + DEMO + '">' + L('open') + '</a></div>';
  $('phone').innerHTML = h;
}
function tabs() { $('tabs').innerHTML = L('ses').map(function (s, i) { var on = i === S.r && S.view !== 'win'; return '<span style="--x:' + [15.3, 32.7, 50, 67.7, 85][i] + '%" class="' + (on ? 'on' : i < S.r || S.view === 'win' ? 'past' : '') + '"' + (on ? ' aria-current="step"' : '') + '>' + s + '</span>'; }).join('') + '<button type="button" data-a="reset">' + L('again') + '</button>'; }
function draw(focus) { tabs(); proj(); phone(); tick(); if (focus) { var n = $('phone').querySelector('input,button:not(:disabled),a'); if (n) n.focus({ preventScroll: true }); } }
$('sim').addEventListener('input', function (e) { var i = e.target.dataset.i; if (i == null) return; S.mine[i] = +e.target.value; $('o' + i).textContent = e.target.value; e.target.style.setProperty('--p', e.target.value + '%'); });
$('sim').addEventListener('click', function (e) {
  var b = e.target.closest('[data-a]'); if (!b) return; var a = b.dataset.a, r = S.r;
  if (a === 'send') S.me[r][S.p] = S.mine.slice();
  else if (a === 'next') {
    S.mine = [80, 80, 80];
    if (S.view === 'stage') { if (S.p < N - 1) S.p++; else S.view = 'rank'; }
    else if (r < 2) { S.r++; S.p = 0; S.view = 'stage'; } else S.view = 'win';
  } else if (a === 'skip') { for (var p = 0; p < N; p++) { S.in[r][p] = [0, 1, 2, 3]; if (!S.me[r][p]) S.me[r][p] = p === S.p ? S.mine.slice() : other(r, p, 4); } S.view = 'rank'; }
  else if (a === 'reset') reset();
  draw(true);
  /* Di ponsel proyektor ada di atas, jadi perubahan besar dibawa ke pandangan */
  if (a !== 'send' && $('proj').getBoundingClientRect().top < 60) $('sim').scrollIntoView({ block: 'start' });
});
new IntersectionObserver(function (l) { seen = l[0].isIntersecting; seen ? tick() : clearTimeout(tm); }, { threshold: .2 }).observe($('sim'));

/* ---------- Jenis seleksi lain ---------- */
var kind = 'rekrut';
function kinds() {
  var d = L('kinds')[kind], x = CXTPL.get(kind);
  $('kbar').innerHTML = Object.keys(L('kinds')).map(function (k) { return '<button type="button" data-kind="' + k + '" aria-pressed="' + (k === kind) + '">' + CXTPL.get(k).n[lang] + '</button>'; }).join('');
  $('kbox').innerHTML = '<dl>' + ['kR', 'kJ', 'kS'].map(function (k, i) { return '<div><dt>' + L(k) + '</dt><dd>' + d[i] + '</dd></div>'; }).join('') + '</dl><div class="kc"><b>' + L('kC') + '</b>' +
    x[lang].map(function (n, i) { return '<div><span>' + n + '</span><strong>' + x.W[i] + '%</strong><i><u style="width:' + x.W[i] / Math.max.apply(null, x.W) * 100 + '%"></u></i></div>'; }).join('') + '<a class="btn" href="../admin-dashboard/index.html?demo&tpl=' + kind + '">' + L('kGo') + '</a></div>';
}
$('kbar').addEventListener('click', function (e) { var b = e.target.closest('[data-kind]'); if (!b) return; kind = b.dataset.kind; kinds(); $('kbar').querySelector('[aria-pressed=true]').focus(); });

/* ---------- Isi halaman ---------- */
function page() {
  $('juryImg').alt = L('jury');
  document.documentElement.lang = lang; document.title = 'chooseX - ' + L('title');
  document.querySelectorAll('[data-t]').forEach(function (n) { n.textContent = L(n.dataset.t); });
  document.querySelectorAll('[data-l]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.l === lang)); }); $('seg').setAttribute('aria-label', L('lang'));
  $('phases').innerHTML = L('phases').map(function (f) { return '<div class="phase"><h3>' + f[0] + '</h3><ul class="steps">' + f[1].map(function (s) { return '<li><b>' + s[0] + '</b><p>' + s[1] + '</p>' + (s[2] ? '<a href="' + (s[3][0] === '#' ? DEMO + s[3] : s[3]) + '">' + s[2] + '</a>' : '') + '</li>'; }).join('') + '</ul></div>'; }).join('');
  kinds();
  var d = L('need');
  $('need').innerHTML = '<thead><tr>' + d[0].map(function (h) { return h ? '<th scope="col">' + h + '</th>' : '<td></td>'; }).join('') + '</tr></thead><tbody>' + d.slice(1).map(function (r) { return '<tr><th scope="row">' + r[0] + '</th>' + r.slice(1).map(function (c, i) { return '<td data-l="' + d[0][i + 1] + '">' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  $('faq').innerHTML = L('faq').map(function (q) { return '<details><summary>' + esc(q[0]) + '</summary><p' + (q[1] === 'HARGA' ? ' data-harga="baris">' : '>' + esc(q[1]).split('. ').join('<br>')) + '</p></details>'; }).join('');
  if (window.CXHARGA) CXHARGA.draw();
}
document.addEventListener('click', function (e) { var b = e.target.closest('[data-l]'); if (!b || b.tagName !== 'BUTTON') return; lang = b.dataset.l; try { localStorage.setItem('choosex-lang', lang); } catch (x) {} page(); draw(); });
reset(); page(); draw();
})();
