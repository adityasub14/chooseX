/* chooseX: isi simulasi Seleksi Duta Mahasiswa (?demo=duta)
   Tiga sesi, delapan peserta yang sama, lima panelis. Dipakai dasbor simulasi sebagai data awal,
   aplikasi penilai dan halaman hasil membaca salinan yang disimpan dasbor */
(function () {
  'use strict';
  var dueIn = function (n) { var d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA'); };
  var people = ['Alya Maharani', 'Bagus Pradana', 'Cindy Oktavia', 'Daffa Ramadhan', 'Elvira Natasya', 'Farhan Akbar', 'Gita Permatasari', 'Hafiz Nugraha'];
  var panel = [['Rina Kartika', 'rinakartika@contoh.id'], ['Joko Santoso', 'jokosantoso@contoh.id'], ['Dewi Anggraini', 'dewianggraini@contoh.id'], ['Hadi Prasetyo', 'hadiprasetyo@contoh.id'], ['Sari Utami', 'sariutami@contoh.id']];
  var sessions = [
    { n: 'Wawancara', s: 'final', due: dueIn(-2), W: [30, 30, 25, 15], id: ['Wawasan kampus', 'Komunikasi', 'Kepribadian', 'Bahasa Inggris'], en: ['Campus knowledge', 'Communication', 'Personality', 'English'] },
    { n: 'Unjuk Bakat', s: 'on', due: dueIn(0), W: [35, 30, 20, 15], id: ['Kreativitas', 'Penguasaan panggung', 'Teknik', 'Pesan yang disampaikan'], en: ['Creativity', 'Stage presence', 'Technique', 'Message'] },
    { n: 'Grand Final', s: 'on', due: dueIn(1), W: [35, 30, 20, 15], id: ['Gagasan program', 'Jawaban atas pertanyaan', 'Pembawaan diri', 'Dampak bagi kampus'], en: ['Programme idea', 'Answers to questions', 'Poise', 'Impact on campus'] }
  ];
  /* Nilai dasar peserta per sesi, lalu tiap panelis dan kriteria bergeser sedikit supaya terlihat wajar */
  var BASE = [[88, 82, 85, 79, 86, 81, 84, 77], [84, 87, 80, 82, 89, 85, 83, 78], [89, 84, 82, 80, 88, 86, 81, 79]];
  var score = function (s, p, e) {
    return sessions[s].W.map(function (_, k) { return Math.max(60, Math.min(98, BASE[s][p] + ((p * 7 + e * 5 + k * 3 + s * 11 + p * e + k * e) % 11) - 5)); });
  };
  /* Banyaknya panelis yang sudah mengirim untuk peserta p di sesi s. Di Unjuk Bakat, peserta kelima sedang tampil dan nilai Rina belum masuk */
  var sent = function (s, p) { return s === 0 ? [0, 1, 2, 3, 4] : s === 1 ? (p < 4 ? [0, 1, 2, 3, 4] : p === 4 ? [1, 2, 3, 4] : []) : []; };
  window.CXDUTA = {
    org: { id: 'Panitia Duta Mahasiswa', en: 'Student Ambassador Committee' }, title: 'Panelis', me: panel[0][1],
    people: people, panel: panel, sessions: sessions, score: score, sent: sent
  };
})();
