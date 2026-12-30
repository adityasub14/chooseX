/* chooseX: kebijakan privasi dua bahasa. Isinya harus selalu cocok dengan data yang benar-benar disimpan */
(function () {
'use strict';
var MAIL = 'team@gunungkebun.com';
var T = {
id: {
  title: 'Kebijakan Privasi', home: 'Beranda', up: 'Daftar', guide: 'Panduan', lang: 'Bahasa', h1: 'Kebijakan Privasi', at: 'Berlaku sejak 30 Desember 2026',
  isi: [
    ['Data yang kami simpan', ['Saat kamu membuat akun, kami menyimpan nama, email, dan kata sandi dalam bentuk teracak yang tidak bisa dibaca siapa pun', 'Penyelenggara mengisi data acara, yaitu nama sesi, kriteria, nama peserta, deskripsi, foto, serta nama dan email orang yang diundang', 'Peserta bisa mengunggah fotonya sendiri lewat tautan pribadi, dan penilai lewat aplikasi penilai. Foto dipotong persegi, lalu lokasi dan data kameranya dibuang sebelum dikirim', 'Peserta bisa mengisi asal, nomor WhatsApp, dan profil singkat lewat tautan yang sama. Penilai bisa mengisi keahlian, instansi, dan nomor WhatsApp', 'Penilai mengisi nilai, dan setiap perubahan dicatat bersama nama pelaku dan waktunya']],
    ['Untuk apa data dipakai', ['Data dipakai untuk menjalankan penilaian, menghitung hasil, mengirim kode masuk dan undangan, serta menjaga keamanan akun', 'Kami tidak menjual data dan tidak memasang iklan']],
    ['Siapa yang bisa melihat', ['Penyelenggara melihat seluruh isi ruang kerjanya, termasuk nilai dari setiap penilai', 'Penilai melihat peserta yang ditugaskan dan nilainya sendiri. Hasil akhir baru terlihat bila dibuka penyelenggara', 'Penonton dan presenter hanya melihat hasil sesi yang dibagikan kepada mereka', 'Foto peserta dilihat penyelenggara, penilai, penonton, dan presenter di sesinya. Foto penilai hanya dilihat penyelenggara dan pemiliknya', 'Data isian lain, termasuk nomor WhatsApp, hanya dilihat penyelenggara dan pemiliknya']],
    ['Layanan yang membantu kami', ['Database, akun, dan foto disimpan di Supabase dengan server di Mumbai, India', 'Email dikirim lewat Resend, dan halaman situs disajikan lewat GitHub Pages', 'Halaman kami memuat huruf dari Google Fonts dan pustaka dari jsDelivr dan cdnjs, jadi alamat IP kamu ikut terlihat oleh layanan tersebut']],
    ['Yang tersimpan di perangkatmu', ['Browser menyimpan sesi masuk, pilihan bahasa, dan nilai yang belum terkirim supaya tidak hilang saat internet putus', 'Data di mode simulasi hanya ada di browser kamu dan tidak pernah dikirim ke server']],
    ['Berapa lama disimpan', ['Data acara disimpan selama ruang kerja masih dipakai. Penyelenggara bisa menghapus peserta kapan saja, dan menghapus sesi selama belum ada nilainya', 'Undangan yang tidak diterima tidak berlaku lagi setelah 7 hari', 'Tautan foto dan data peserta berlaku 30 hari sejak terakhir dibagikan. Foto yang diganti atau dihapus langsung tidak tampil, dan berkasnya dibuang saat dasbor penyelenggara dibuka lagi']],
    ['Hak kamu', ['Kamu bisa meminta salinan, perbaikan, atau penghapusan data dengan menulis ke ' + MAIL + ' dari email akunmu', 'Kalau kamu peserta yang dinilai dan tidak punya akun, tulis nama acaranya supaya kami bisa menghubungi penyelenggaranya']],
    ['Perubahan dan kontak', ['Kalau kebijakan ini berubah, tanggal di bagian atas ikut diperbarui', 'Pertanyaan apa pun bisa dikirim ke ' + MAIL]]]
},
en: {
  title: 'Privacy Policy', home: 'Home', up: 'Sign up', guide: 'Guide', lang: 'Language', h1: 'Privacy Policy', at: 'Effective 30 December 2026',
  isi: [
    ['What we store', ['When you create an account, we store your name, your email, and your password in a scrambled form nobody can read', 'Organisers enter event data, which means session names, criteria, participant names, descriptions, photos, and the names and emails of the people they invite', 'Participants can upload their own photo with a personal link, and evaluators can do so in the evaluator app. Photos are cropped to a square, and location and camera data are removed before sending', 'Participants can add their origin, WhatsApp number, and a short profile with the same link. Evaluators can add their expertise, institution, and WhatsApp number', 'Evaluators enter scores, and every change is recorded with who made it and when']],
    ['What we use it for', ['Data is used to run evaluations, calculate results, send login codes and invitations, and keep accounts secure', 'We do not sell data and we show no ads']],
    ['Who can see it', ['Organisers see everything in their workspace, including the scores of each evaluator', 'Evaluators see their assigned participants and their own scores. Final results appear only when the organiser opens them', 'Viewers and presenters only see the results of sessions shared with them', 'Participant photos are seen by the organisers, evaluators, viewers, and presenters of that session. Evaluator photos are seen only by the organisers and their owner', 'The other details, including WhatsApp numbers, are seen only by the organisers and their owner']],
    ['Services that help us', ['The database, accounts, and photos are stored with Supabase on servers in Mumbai, India', 'Emails are sent through Resend, and the pages are served by GitHub Pages', 'Our pages load fonts from Google Fonts and libraries from jsDelivr and cdnjs, so those services see your IP address']],
    ['What stays on your device', ['Your browser keeps your login session, language choice, and scores that have not been sent, so nothing is lost when the connection drops', 'Simulation data exists only in your browser and is never sent to a server']],
    ['How long we keep it', ['Event data is kept while the workspace is in use. Organisers can delete participants at any time, and sessions as long as they have no scores', 'Invitations that are not accepted stop working after 7 days', 'Participant photo and details links are valid for 30 days after they were last shared. A replaced or removed photo disappears right away, and its file is deleted the next time the organiser opens the dashboard']],
    ['Your rights', ['You can ask for a copy, a correction, or deletion of your data by writing to ' + MAIL + ' from your account email', 'If you were evaluated and have no account, include the event name so we can reach its organiser']],
    ['Changes and contact', ['When this policy changes, the date at the top is updated too', 'Any question can be sent to ' + MAIL]]]
}};
var lang = 'id'; try { if (localStorage.getItem('choosex-lang') === 'en') lang = 'en'; } catch (e) {}
function draw() {
  var t = T[lang];
  document.documentElement.lang = lang; document.title = 'chooseX - ' + t.title;
  document.querySelectorAll('[data-t]').forEach(function (n) { n.textContent = t[n.dataset.t]; });
  document.querySelectorAll('[data-l]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.l === lang)); });
  document.getElementById('seg').setAttribute('aria-label', t.lang);
  document.getElementById('isi').innerHTML = t.isi.map(function (s) { return '<section><h2>' + s[0] + '</h2>' + s[1].map(function (p) { return '<p>' + p.split('. ').join('<br>').replace(MAIL, '<a href="mailto:' + MAIL + '">' + MAIL + '</a>') + '</p>'; }).join('') + '</section>'; }).join('');
}
document.addEventListener('click', function (e) { var b = e.target.closest('button[data-l]'); if (!b) return; lang = b.dataset.l; try { localStorage.setItem('choosex-lang', lang); } catch (x) {} draw(); });
draw();
})();
