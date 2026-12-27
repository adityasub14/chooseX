/* chooseX: jenis seleksi siap pakai untuk dialog Buat Sesi dan halaman Panduan
   Nama dan kriterianya sama dengan papan nilai di halaman depan (acts di index.html), ubah keduanya bersamaan
   cat = kategori sesi, j = sebutan penilai, t = jenis peserta */
window.CXTPL = {
 groups: { biz: { id: "Perusahaan", en: "Companies" }, startup: { id: "Startup", en: "Startups" }, gov: { id: "Instansi pemerintah", en: "Government" }, sport: { id: "Cabang olahraga", en: "Sports" }, edu: { id: "Pendidikan", en: "Education" } },
 base: { k: '', cat: 'gen', j: '', t: 'person', n: { id: 'Umum', en: 'General' }, W: [30, 25, 20, 15, 10],
    id: ['Kualitas', 'Manfaat', 'Kesesuaian', 'Kelayakan', 'Penyajian'], en: ['Quality', 'Benefit', 'Relevance', 'Feasibility', 'Presentation'] },
 list: [
  { k: 'rekrut', g: 'biz', cat: 'recr', j: 'Panelis', t: 'person', n: { id: 'Rekrutmen karyawan', en: 'Hiring' }, W: [30, 30, 20, 20],
    id: ['Kompetensi teknis','Komunikasi','Pemecahan masalah','Kecocokan budaya'], en: ['Technical skill','Communication','Problem solving','Culture fit'] },
  { k: 'kinerja', g: 'biz', cat: 'hr', j: 'Evaluator', t: 'person', n: { id: 'Penilaian kinerja', en: 'Performance review' }, W: [30, 30, 20, 20],
    id: ['Pencapaian target','Kualitas kerja','Kolaborasi','Inisiatif'], en: ['Targets met','Work quality','Collaboration','Initiative'] },
  { k: 'vendor', g: 'biz', cat: 'proc', j: 'Evaluator', t: 'company', n: { id: 'Pemilihan vendor', en: 'Vendor selection' }, W: [30, 30, 20, 20],
    id: ['Kualitas','Harga','Layanan','Pengalaman'], en: ['Quality','Price','Service','Experience'] },
  { k: 'pitch', g: 'startup', cat: 'comp', j: 'Juri', t: 'company', n: { id: 'Pitching startup', en: 'Startup pitching' }, W: [30, 30, 20, 20],
    id: ['Masalah dan solusi','Model bisnis','Kekuatan tim','Traksi'], en: ['Problem and solution','Business model','Team strength','Traction'] },
  { k: 'hackathon', g: 'startup', cat: 'comp', j: 'Juri', t: 'other', n: { id: 'Hackathon dan demo day', en: 'Hackathon and demo day' }, W: [30, 30, 20, 20],
    id: ['Inovasi','Kualitas teknis','Dampak','Presentasi'], en: ['Innovation','Technical quality','Impact','Presentation'] },
  { k: 'jabatan', g: 'gov', cat: 'recr', j: 'Panelis', t: 'person', n: { id: 'Seleksi jabatan', en: 'Leadership selection' }, W: [30, 30, 20, 20],
    id: ['Kompetensi manajerial','Integritas','Wawasan kebijakan','Presentasi'], en: ['Managerial skill','Integrity','Policy insight','Presentation'] },
  { k: 'inovasi', g: 'gov', cat: 'comp', j: 'Juri', t: 'project', n: { id: 'Lomba inovasi daerah', en: 'Regional innovation awards' }, W: [30, 30, 20, 20],
    id: ['Kebaruan','Manfaat publik','Keberlanjutan','Kemudahan ditiru'], en: ['Novelty','Public benefit','Sustainability','Replicability'] },
  { k: 'silat', g: 'sport', cat: 'sport', j: 'Juri', t: 'person', n: { id: 'Pencak silat', en: 'Pencak silat' }, W: [30, 30, 20, 20],
    id: ['Teknik','Kekuatan','Kecepatan','Penghayatan'], en: ['Technique','Power','Speed','Expression'] },
  { k: 'senam', g: 'sport', cat: 'sport', j: 'Juri', t: 'person', n: { id: 'Senam', en: 'Gymnastics' }, W: [30, 30, 20, 20],
    id: ['Tingkat kesulitan','Eksekusi','Artistik','Pendaratan'], en: ['Difficulty','Execution','Artistry','Landing'] },
  { k: 'duta', g: 'edu', cat: 'edu', j: 'Panelis', t: 'person', n: { id: 'Duta mahasiswa', en: 'Student ambassador' }, W: [30, 30, 20, 20],
    id: ['Wawasan kampus','Komunikasi','Kepribadian','Kreativitas'], en: ['Campus knowledge','Communication','Personality','Creativity'] },
  { k: 'beasiswa', g: 'edu', cat: 'edu', j: 'Panelis', t: 'person', n: { id: 'Seleksi beasiswa', en: 'Scholarship selection' }, W: [30, 30, 20, 20],
    id: ['Prestasi akademik','Wawancara','Esai motivasi','Kepemimpinan'], en: ['Academic record','Interview','Motivation essay','Leadership'] },
  { k: 'akademik', g: 'edu', cat: 'edu', j: 'Juri', t: 'person', n: { id: 'Lomba akademik', en: 'Academic contests' }, W: [30, 30, 20, 20],
    id: ['Ketepatan jawaban','Penalaran','Kecepatan','Presentasi'], en: ['Answer accuracy','Reasoning','Speed','Presentation'] },
  { k: 'pramuka', g: 'edu', cat: 'edu', j: 'Juri', t: 'other', n: { id: 'Pramuka', en: 'Scouts' }, W: [30, 30, 20, 20],
    id: ['Tali temali','Semaphore','Kerja regu','Baris berbaris'], en: ['Knot tying','Semaphore','Teamwork','Drill'] },
  { k: 'pmr', g: 'edu', cat: 'edu', j: 'Juri', t: 'other', n: { id: 'PMR', en: 'Youth Red Cross' }, W: [30, 30, 20, 20],
    id: ['Pertolongan pertama','Teknik tandu','Kecepatan','Ketepatan'], en: ['First aid','Stretcher technique','Speed','Accuracy'] },
  { k: 'seni', g: 'edu', cat: 'edu', j: 'Juri', t: 'person', n: { id: 'Seni dan pentas', en: 'Arts and performance' }, W: [30, 30, 20, 20],
    id: ['Penguasaan materi','Ekspresi','Kreativitas','Penampilan'], en: ['Mastery','Expression','Creativity','Performance'] },
  { k: 'paskibra', g: 'edu', cat: 'edu', j: 'Juri', t: 'person', n: { id: 'Paskibra', en: 'Flag team' }, W: [30, 30, 20, 20],
    id: ['Sikap sempurna','Langkah tegap','Kekompakan','Ketegasan'], en: ['Posture','Marching step','Cohesion','Command clarity'] }
 ],
 get: function (k) { return this.list.filter(function (x) { return x.k === k; })[0] || this.base; },
 /* Mengenali jenis seleksi dari nama kriterianya, dipakai untuk menebak jenis peserta */
 match: function (names) { var s = names.join('|'); return this.list.filter(function (x) { return x.id.join('|') === s || x.en.join('|') === s; })[0] || null; }
};
