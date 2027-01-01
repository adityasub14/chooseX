/* chooseX: aplikasi penilai
   Setiap perubahan nilai ditulis ke ponsel lebih dulu, baru dikirim lewat CXPData
   Kiriman akhir memakai kunci idempotensi yang ikut disimpan, jadi pengiriman ulang tidak pernah menggandakan penilaian */
(function () {
'use strict';
const D = window.CXPData, KEY = (window.CXDB ? CXDB.ns : 'choosex-') + 'penilai';
const $ = id => document.getElementById(id), view = $('view');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- Bahasa ---------- */
const T = {
id: {
  title: 'Penilai', langA: 'Bahasa', back: 'Kembali', close: 'Tutup', retry: 'Coba lagi', accA: 'Akun',
  joinT: 'Gabung Sesi', joinP: 'Masukkan kode dari admin atau pindai QR di ruangan', codeL: 'Kode sesi', join: 'Gabung', scan: 'Pindai QR',
  demoL: 'Kode contoh', scanT: 'Arahkan kamera ke QR sesi', scanWait: 'Membuka kamera', scanNo: 'Kamera tidak bisa dibuka, izinkan akses kamera atau ketik kodenya', scanBad: 'QR ini bukan kode sesi chooseX',
  eCode: 'Kode terdiri dari CX dan 6 karakter', homeT: 'Sesi Kamu', homeP: n => `Halo ${n}, pilih sesi untuk mulai menilai`, other: 'Gabung sesi lain',
  of: (a, b) => `${a} dari ${b} objek terkirim`, due: d => `Tenggat ${d}`, meter: (a, b) => `${a} dari ${b} terkirim`,
  ses: { scheduled: 'Belum dibuka', active: 'Aktif', paused: 'Dijeda', closed: 'Ditutup', finalized: 'Final' },
  sesN: { scheduled: 'Sesi belum dibuka, penilaian bisa diisi setelah admin mengaktifkannya', paused: 'Sesi sedang dijeda admin, nilai belum bisa diubah', closed: 'Sesi sudah ditutup, nilai tidak bisa diubah', finalized: 'Hasil sudah final, semua nilai terkunci' },
  kind: { person: 'Orang', company: 'Perusahaan', project: 'Proyek', product: 'Produk', other: 'Tim atau lainnya' },
  st: { new: 'Belum dinilai', draft: 'Draf', queued: 'Menunggu', revising: 'Diubah', sent: 'Terkirim', locked: 'Terkunci', conflict: 'Dikecualikan' },
  filled: (a, b) => `${a} dari ${b} kriteria terisi`, cont: n => `Lanjut ke ${n}`, seeR: 'Lihat hasil', allT: 'Semua objek sudah dinilai', allP: 'Terima kasih, tidak ada tugas tersisa di sesi ini',
  wtT: 'Kamu sudah terdaftar', wtP: 'Belum dibuka penyelenggara, sesinya muncul di sini begitu siap dinilai', wtH: n => `Halo ${n}, kamu sudah terdaftar`,
  empty: 'Belum ada objek untuk dinilai', emptyP: 'Objek muncul di sini setelah admin menambahkannya',
  weight: w => `Bobot ${w}%`, val: 'Nilai', dec: 'Kurangi', inc: 'Tambah', range: (a, b) => `Isi nilai dari ${a} sampai ${b}`, step: s => `Nilai naik per ${s}`,
  noneYet: 'belum dinilai', fill: 'Isi nilai', draftB: 'Simpan draf', review: 'Tinjau nilai',
  sv: { idle: 'Tersimpan otomatis saat kamu menilai', wait: 'Menyimpan', saving: 'Menyimpan', saved: t => `Tersimpan ${t}`, kept: 'Draf sudah tersimpan', offline: 'Tersimpan di ponsel, dikirim saat daring', failed: 'Gagal menyimpan ke server, nilai aman di ponsel', device: 'Perubahan disimpan di ponsel sampai dikirim' },
  revT: 'Tinjau Nilai', revP: 'Pastikan semua nilai sudah sesuai sebelum dikirim', miss: n => `${n} kriteria belum dinilai`, est: 'Perkiraan skor berbobot', estN: 'Skor resmi dihitung server',
  edit: 'Ubah nilai', send: 'Kirim penilaian', resend: 'Kirim perubahan', sending: 'Mengirim', sendF: 'Setelah dikirim, nilai hanya bisa diubah lewat penyelenggara', sendN: 'Nilai masih bisa diubah sampai sesi ditutup',
  sentT: 'Penilaian Terkirim', sentP: n => `Nilai untuk ${n} sudah diterima`, yours: 'Skor berbobot darimu', toList: 'Lihat daftar objek',
  qT: 'Menunggu Koneksi', qP: 'Nilai tersimpan di ponsel dan terkirim otomatis begitu kamu daring', qNow: 'Kirim sekarang',
  roSent: 'Penilaian ini sudah terkirim', roLock: 'Penilaian ini terkunci dan tidak bisa diubah', roConf: 'Kamu dikecualikan dari objek ini karena konflik kepentingan',
  revising: 'Kamu sedang mengubah penilaian yang sudah terkirim', undo: 'Batalkan perubahan',
  off: 'Kamu sedang luring, nilai tetap disimpan di ponsel', on: 'Kembali daring', loadT: 'Data belum bisa dimuat', loadP: 'Periksa koneksi lalu coba lagi', loading: 'Memuat',
  noteL: 'Catatan untuk penyelenggara (opsional)', starts: (d, c) => `Sesi dibuka otomatis ${d} pukul ${c}`, nameL: 'Nama', nameS: 'Simpan nama', nameE: 'Nama minimal 2 karakter', nameK: 'Nama disimpan', phB: 'Unggah foto', phC: 'Ganti foto', phD: 'Hapus foto', phK: 'Foto disimpan', phX: 'Foto dihapus', dtT: 'Lengkapi datamu', dtN: (a, b) => `${a} dari ${b} data terisi`, dtB: 'Data saya', phT: 'Tambahkan fotomu', phP: 'Tampil untuk penyelenggara di Galeri Foto', phE: { TYPE: 'Gunakan foto JPG, PNG, atau WebP', SIZE: 'Ukuran foto maksimal 12 MB', READ: 'Foto tidak bisa dibaca, coba foto lain', FULL: 'Ruang simpan browser penuh' },
  accT: 'Akun', swap: 'Ganti akun contoh', reset: 'Ulangi data contoh', out: 'Keluar', del: 'Hapus akun', resetOk: 'Data contoh dikembalikan', joined: n => `Kamu bergabung di ${n}`,
  err: { NETWORK: 'Tidak ada koneksi, coba lagi', CODE_INVALID: 'Kode tidak ditemukan atau sudah kedaluwarsa', NOT_MEMBER: 'Kamu belum terdaftar di sesi ini, hubungi admin', SESSION_NOT_ACTIVE: 'Sesi sudah tidak menerima nilai', EVALUATION_LOCKED: 'Penilaian ini sudah dikunci admin', EVALUATION_ALREADY_SUBMITTED: 'Penilaian ini sudah terkirim dari perangkat lain', REVISION_NOT_ALLOWED: 'Sesi ini tidak mengizinkan perubahan nilai', SCORE_OUT_OF_RANGE: 'Ada nilai di luar rentang', SCORES_INCOMPLETE: 'Lengkapi semua kriteria lebih dulu', CONFLICT_OF_INTEREST: 'Kamu dikecualikan dari objek ini', FORBIDDEN: 'Kamu tidak punya akses ke penilaian ini', other: 'Terjadi kendala, coba lagi' }
},
en: {
  title: 'Evaluator', langA: 'Language', back: 'Back', close: 'Close', retry: 'Try again', accA: 'Account',
  joinT: 'Join a Session', joinP: 'Enter the code from your admin or scan the QR in the room', codeL: 'Session code', join: 'Join', scan: 'Scan QR',
  demoL: 'Sample codes', scanT: 'Point the camera at the session QR', scanWait: 'Opening the camera', scanNo: 'The camera could not open, allow camera access or type the code', scanBad: 'This QR is not a chooseX session code',
  eCode: 'The code is CX followed by 6 characters', homeT: 'Your Sessions', homeP: n => `Hi ${n}, pick a session to start scoring`, other: 'Join another session',
  of: (a, b) => `${a} of ${b} objects submitted`, due: d => `Due ${d}`, meter: (a, b) => `${a} of ${b} submitted`,
  ses: { scheduled: 'Not open yet', active: 'Active', paused: 'Paused', closed: 'Closed', finalized: 'Final' },
  sesN: { scheduled: 'This session is not open yet, scoring starts once the admin activates it', paused: 'The admin paused this session, scores cannot be changed right now', closed: 'This session is closed, scores cannot be changed', finalized: 'Results are final, all scores are locked' },
  kind: { person: 'Person', company: 'Company', project: 'Project', product: 'Product', other: 'Other' },
  st: { new: 'Not scored', draft: 'Draft', queued: 'Waiting', revising: 'Editing', sent: 'Submitted', locked: 'Locked', conflict: 'Excluded' },
  filled: (a, b) => `${a} of ${b} criteria filled`, cont: n => `Continue to ${n}`, seeR: 'See results', allT: 'Every object is scored', allP: 'Thank you, nothing is left to score in this session',
  wtT: 'You are registered', wtP: 'The organiser has not opened it yet, the session appears here once it is ready', wtH: n => `Hi ${n}, you are registered`,
  empty: 'Nothing to score yet', emptyP: 'Objects appear here once the admin adds them',
  weight: w => `Weight ${w}%`, val: 'Score', dec: 'Decrease', inc: 'Increase', range: (a, b) => `Enter a score from ${a} to ${b}`, step: s => `Scores go up by ${s}`,
  noneYet: 'not scored', fill: 'Add score', draftB: 'Save draft', review: 'Review scores',
  sv: { idle: 'Saves automatically as you score', wait: 'Saving', saving: 'Saving', saved: t => `Saved ${t}`, kept: 'Draft already saved', offline: 'Saved on this phone, sent once you are online', failed: 'Could not save to the server, scores are safe on this phone', device: 'Changes stay on this phone until you submit' },
  revT: 'Review Scores', revP: 'Make sure every score is right before you submit', miss: n => `${n} ${n === 1 ? 'criterion' : 'criteria'} not scored`, est: 'Estimated weighted score', estN: 'The server calculates the official score',
  edit: 'Edit scores', send: 'Submit evaluation', resend: 'Submit changes', sending: 'Submitting', sendF: 'After you submit, only the organiser can reopen your scores', sendN: 'You can still change scores until the session closes',
  sentT: 'Evaluation Submitted', sentP: n => `Your scores for ${n} were received`, yours: 'Your weighted score', toList: 'See all objects',
  qT: 'Waiting for Connection', qP: 'Your scores are saved on this phone and will be sent once you are online', qNow: 'Send now',
  roSent: 'This evaluation has been submitted', roLock: 'This evaluation is locked and cannot be changed', roConf: 'You are excluded from this object because of a conflict of interest',
  revising: 'You are editing a submitted evaluation', undo: 'Discard changes',
  off: 'You are offline, scores are still saved on this phone', on: 'Back online', loadT: 'Data could not be loaded', loadP: 'Check your connection and try again', loading: 'Loading',
  noteL: 'Note for the organiser (optional)', starts: (d, c) => `This session opens automatically on ${d} at ${c}`, nameL: 'Name', nameS: 'Save name', nameE: 'Name must be at least 2 characters', nameK: 'Name saved', phB: 'Upload photo', phC: 'Change photo', phD: 'Remove photo', phK: 'Photo saved', phX: 'Photo removed', dtT: 'Complete your details', dtN: (a, b) => `${a} of ${b} details filled`, dtB: 'My details', phT: 'Add your photo', phP: 'Shown to the organiser in the Photo Gallery', phE: { TYPE: 'Use a JPG, PNG, or WebP photo', SIZE: 'The photo must be 12 MB or smaller', READ: 'This photo could not be read, try another one', FULL: 'Browser storage is full' },
  accT: 'Account', swap: 'Switch sample account', reset: 'Reset sample data', out: 'Log out', del: 'Delete account', resetOk: 'Sample data restored', joined: n => `You joined ${n}`,
  err: { NETWORK: 'No connection, try again', CODE_INVALID: 'Code not found or expired', NOT_MEMBER: 'You are not assigned to this session, contact the admin', SESSION_NOT_ACTIVE: 'This session no longer accepts scores', EVALUATION_LOCKED: 'The admin locked this evaluation', EVALUATION_ALREADY_SUBMITTED: 'This evaluation was already submitted from another device', REVISION_NOT_ALLOWED: 'This session does not allow score changes', SCORE_OUT_OF_RANGE: 'A score is out of range', SCORES_INCOMPLETE: 'Score every criterion first', CONFLICT_OF_INTEREST: 'You are excluded from this object', FORBIDDEN: 'You do not have access to this evaluation', other: 'Something went wrong, try again' }
}};
let lang = 'id'; try { lang = localStorage.getItem('choosex-lang') === 'en' ? 'en' : 'id'; } catch (e) {}
const L = k => T[lang][k];
const eMsg = e => L('err')[e && e.message] || L('err').other;
const num = v => String(v).replace('.', ',');
const pct = v => v.toFixed(2).replace('.', ',');
const clock = ms => { const d = new Date(ms); return [d.getHours(), d.getMinutes()].map(n => String(n).padStart(2, '0')).join(':'); };
const day = s => { const [y, m, d] = s.split('-').map(Number); return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'id-ID', { day: 'numeric', month: 'short' }).format(new Date(y, m - 1, d)).replace(/\./g, ''); };
const TITLES = { Evaluator: 'Evaluator', Asesor: 'Assessor', Panelis: 'Panelist', Rater: 'Rater', Reviewer: 'Reviewer', Juri: 'Judge' };

/* ---------- Penyimpanan di ponsel ----------
   S[akun] = { joined:[id sesi], cache:[tugas terakhir], local:{ id tugas:{scores,dirty,revise,submit:{key},err,savedAt} } } */
let S = {}, me = D.me();
const read = () => { try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; } };
/* Foto tidak ikut disimpan, tautannya cepat kedaluwarsa dan ukurannya besar */
const write = () => { try { localStorage.setItem(KEY, JSON.stringify(S, (k, v) => k === 'img' ? undefined : v)); } catch (e) {} };
const U = () => S[me.id] || (S[me.id] = { joined: me.joined.slice(), cache: null, local: {} });
read();
/* myDt: kelengkapan data penilai, null berarti server belum mendukungnya */
let list = null, loadErr = null, myPic = null, myDt = null;
const online = () => navigator.onLine !== false;

/* ---------- Turunan data ---------- */
const byId = id => (list || []).find(a => a.assignment_id === id);
const inSes = sid => (list || []).filter(a => a.session_id === sid);
const loc = a => U().local[a.assignment_id];
const scoresOf = a => { const l = loc(a); return l ? l.scores : a.evaluation ? a.evaluation.scores : {}; };
const noteOf = a => { const l = loc(a); return l && l.note != null ? l.note : a.evaluation && a.evaluation.note || ''; };
const count = a => { const s = scoresOf(a); return a.criteria.filter(c => c.id in s).length; };
const stat = a => {
  const l = loc(a), e = a.evaluation;
  if (a.conflict || (e && e.status === 'excluded')) return 'conflict';
  if ((e && e.status === 'locked') || a.session_status === 'finalized' || a.session_status === 'closed') return 'locked';
  if (l && l.submit) return 'queued';
  if (e && e.status === 'submitted') return l && l.revise && a.can_revise !== false ? 'revising' : 'sent';
  return count(a) ? 'draft' : 'new';
};
const canEdit = a => a.session_status === 'active' && ['new', 'draft', 'revising'].includes(stat(a));
const isDone = a => ['sent', 'queued', 'locked', 'conflict', 'revising'].includes(stat(a));
const nextOf = a => { const g = inSes(a.session_id), i = g.indexOf(a); return a.session_status === 'active' ? g.slice(i + 1).concat(g.slice(0, i)).find(x => !isDone(x)) : null; };
/* Rumus yang sama dengan cx_weighted_score: normalisasi ke 0 sampai 100, kalikan bobot, bulatkan 2 desimal */
const weighted = (a, s) => {
  if (!a.criteria.every(c => c.id in s)) return null;
  const w = a.criteria.reduce((t, c) => t + (s[c.id] - c.min) / (c.max - c.min) * 100 * c.weight, 0) / 100;
  return Math.round((w + Number.EPSILON) * 100 + 1e-7) / 100;
};
const problem = (c, v) => {
  if (!isFinite(v) || v < c.min || v > c.max) return L('range')(num(c.min), num(c.max));
  const k = (v - c.min) / c.step;
  return Math.abs(k - Math.round(k)) > 1e-6 ? L('step')(num(c.step)) : '';
};

/* ---------- Sinkronisasi ----------
   Satu antrean berurutan, supaya draf tidak pernah menyusul kiriman akhir */
let chain = Promise.resolve();
const timers = {}, phase = {};
const queue = fn => (chain = chain.then(fn, fn));
/* Penolakan yang jelas dari server. Kendala lain dianggap sementara: data tetap di antrean dan dicoba lagi */
const final = e => e.message !== 'NETWORK' && e.message !== 'other' && e.message in T.id.err;
const setPhase = (id, p) => { phase[id] = p; paintSave(id); };

function touch(a, cid, v) {
  const id = a.assignment_id, all = U().local;
  const l = all[id] || (all[id] = { scores: Object.assign({}, scoresOf(a)) });
  if (cid === 'note') l.note = v; else if (v == null) delete l.scores[cid]; else l.scores[cid] = v;
  l.err = null;
  if (!l.revise) { l.dirty = true; l.rev = (l.rev || 0) + 1; }
  write();
  if (l.revise) return setPhase(id, 'device');
  setPhase(id, online() ? 'wait' : 'offline');
  clearTimeout(timers[id]); timers[id] = setTimeout(() => pushDraft(id), 900);
}
function pushDraft(id) {
  clearTimeout(timers[id]);
  const uid = me.id;
  return queue(async () => {
    const u = S[uid], l = u && u.local[id];
    if (uid !== me.id || !l || !l.dirty || l.submit || l.revise) return;
    if (!online()) return setPhase(id, 'offline');
    const rev = l.rev, sent = Object.assign({}, l.scores), said = l.note;
    setPhase(id, 'saving');
    try {
      const r = await D.saveDraft(id, sent), a = byId(id);
      if (said != null) await D.saveNote(id, said);
      if (uid !== me.id) return;
      if (a) a.evaluation = { status: 'draft', version: 1, scores: sent, note: said != null ? said : a.evaluation && a.evaluation.note || '' };
      const now = u.local[id];
      if (now) { now.savedAt = Date.parse(r.saved_at) || Date.now(); if (now.rev === rev) now.dirty = false; }
      remember(); setPhase(id, now && now.dirty ? 'wait' : 'saved');
    } catch (e) {
      if (final(e)) { l.err = e.message; l.dirty = false; write(); }
      setPhase(id, online() ? 'failed' : 'offline');
    }
  });
}
function pushSubmit(id, asked) {
  clearTimeout(timers[id]);
  const uid = me.id;
  return queue(async () => {
    const u = S[uid], l = u && u.local[id];
    if (uid !== me.id || !l || !l.submit || !online()) return;
    phase[id] = 'sending'; draw(true);
    try {
      if (l.note != null) await D.saveNote(id, l.note);
      const r = await D.submit(id, l.scores, l.submit.key), a = byId(id);
      if (a) a.evaluation = { status: r.status, version: r.version, scores: l.scores, note: noteOf(a) };
      delete u.local[id]; phase[id] = null; remember();
    } catch (e) {
      phase[id] = null;
      if (final(e)) { delete l.submit; l.err = e.message; write(); }
      if (uid === me.id && (asked || final(e))) toast(eMsg(e), true);
    }
    if (uid === me.id) draw(true);
  });
}
function submit(a) {
  const id = a.assignment_id, all = U().local;
  const l = all[id] || (all[id] = { scores: Object.assign({}, scoresOf(a)) });
  if (l.submit || !a.criteria.every(c => c.id in l.scores && !problem(c, l.scores[c.id]))) return;
  if (a.can_note && l.note == null) l.note = noteOf(a);
  l.submit = { key: uuid() }; l.err = null; write();
  location.replace('#terkirim/' + id);
  pushSubmit(id, true);
}
const uuid = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
function flushAll() {
  const all = U().local;
  Object.keys(all).forEach(id => all[id].submit ? pushSubmit(id) : all[id].dirty && pushDraft(id));
}
const remember = () => { U().cache = list; write(); };

/* Ikut antrean yang sama, supaya data lama dari server tidak menimpa draf yang baru sampai */
/* Sesi yang sudah diikuti tetapi belum dibuka, dan penanda bahwa undangan lewat email sudah dicek */
let waits = [], claimed = false, seen = '';
/* quiet: pemeriksaan berkala, layar hanya digambar ulang bila ada yang berubah */
function load(quiet) {
  const uid = me.id;
  loadErr = null;
  return queue(async () => {
    try {
      let r = await D.assignments(), w = [];
      if (D.waiting) {
        const get = () => D.waiting([...new Set(r.map(a => a.session_id))]);
        w = await get();
        if (!r.length && !w.length && !claimed) { claimed = true; if (await D.claim()) { r = await D.assignments(); w = await get(); } }
      }
      if (uid !== me.id) return;
      const sig = JSON.stringify([r, w], (k, v) => k === 'img' ? undefined : v), same = quiet && sig === seen; seen = sig;
      if (same) return flushAll();
      list = r; waits = w;
      /* Mode live: keanggotaan sesi datang dari server (undangan yang sudah diterima) */
      if (D.live || D.auto && D.auto()) { r.forEach(a => { if (!U().joined.includes(a.session_id)) U().joined.push(a.session_id); }); write(); }
      /* Salinan di ponsel hanya dipakai selama masih ada yang belum sampai ke server */
      const all = U().local;
      Object.keys(all).forEach(id => { const l = all[id]; if (!byId(id) || !(l.dirty || l.submit || l.revise || l.err)) delete all[id]; });
      remember(); flushAll();
    } catch (e) {
      if (uid !== me.id || quiet && list) return;
      if (!list && U().cache) list = U().cache;
      if (!list) loadErr = e.message;
    }
    draw(true);
  });
}

/* ---------- Bagian tampilan ---------- */
const HUE = ['#2f6bff', '#7b5cff', '#c77dff', '#ff8a3d', '#1fb8a6', '#e0527a'];
const initials = n => n.replace(/^(PT|CV)\s+/i, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const hue = n => { let h = 0; for (const c of n) h = (h * 31 + c.charCodeAt(0)) >>> 0; return HUE[h % HUE.length]; };
const face = (n, cls = '', img = '') => `<span class="face ${cls}" style="background:linear-gradient(135deg,${hue(n)},#101828)" aria-hidden="true">${esc(initials(n))}${img ? `<img src="${esc(img)}" alt="">` : ''}</span>`;
const said = a => noteOf(a) ? `<div class="said"><b>${L('noteL')}</b><p>${esc(noteOf(a))}</p></div>` : '';
const starts = a => a.session_status === 'scheduled' && a.session_starts ? L('starts')(day(new Date(a.session_starts).toLocaleDateString('en-CA')), clock(a.session_starts)) : '';
const sesNote = a => starts(a) || L('sesN')[a.session_status];
const bars = (n, on) => Array.from({ length: n }, (_, i) => `<i${i < on ? ' class="f"' : ''}></i>`).join('');
const meter = (d, t) => `<div class="meter" role="meter" aria-valuemin="0" aria-valuemax="${t}" aria-valuenow="${d}" aria-label="${L('meter')(d, t)}">${bars(40, t ? Math.round(d / t * 40) : 0)}</div>`;
const pill = k => `<span class="pill s-${k}">${L('st')[k]}</span>`;
const backBtn = to => `<a class="back" href="${to}">${L('back')}</a>`;
const note = (txt, cls = '') => `<p class="note ${cls}">${txt}</p>`;
const WAVE = `<svg class="wave" viewBox="0 0 420 300" preserveAspectRatio="none" aria-hidden="true"><defs>
<linearGradient id="gA" x1="0" x2="1"><stop stop-color="#2f6bff"/><stop offset="1" stop-color="#4fb4ff"/></linearGradient>
<linearGradient id="gB" x1="0" x2="1"><stop stop-color="#5b5cff"/><stop offset="1" stop-color="#7da2ff"/></linearGradient>
<linearGradient id="gC" x1="0" x2="1"><stop stop-color="#2446d8"/><stop offset="1" stop-color="#6a5cff"/></linearGradient>
<linearGradient id="gD" x1="0" x2="0" y1="0" y2="1"><stop offset=".3" stop-color="#06080d" stop-opacity="0"/><stop offset=".8" stop-color="#06080d"/></linearGradient></defs>
<g class="wv"><path d="M-40 70 C 60 10 160 120 260 60 S 420 10 480 40 L 480 120 C 400 90 330 150 240 120 S 60 120 -40 150 Z" fill="url(#gA)" opacity=".95"/></g>
<g class="wv b"><path d="M-40 110 C 70 60 170 160 270 110 S 430 60 480 90 L 480 160 C 390 140 320 200 230 170 S 60 160 -40 190 Z" fill="url(#gB)" opacity=".9"/></g>
<g class="wv c"><path d="M-40 150 C 80 110 180 200 280 150 S 430 110 480 130 L 480 190 C 380 180 320 230 220 205 S 60 200 -40 225 Z" fill="url(#gC)" opacity=".85"/></g>
<rect width="420" height="300" fill="url(#gD)"/></svg>`;

function vJoin() {
  const codes = D.demo ? D.demo.codes() : [];
  return `<div class="joinhead">${WAVE}<h1 tabindex="-1">${L('joinT')}</h1><p>${L('joinP')}</p></div>
  <form id="fJoin" novalidate>
    <label class="lbl" for="code">${L('codeL')}</label>
    <div class="code"><span aria-hidden="true">CX-</span><input id="code" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" aria-describedby="codeE"></div>
    <p class="err" id="codeE" role="alert"></p>
    <button class="btn" id="bJoin">${L('join')}</button>
    <button type="button" class="btn ghost" data-act="scan">${L('scan')}</button>
  </form>
  ${codes.length ? `<div class="demo"><span>${L('demoL')}</span>${codes.map(c => `<button type="button" data-code="${c.code}"><b>${c.code}</b>${esc(c.title)}</button>`).join('')}</div>` : ''}
  ${U().joined.length ? `<a class="btn text" href="#sesi">${L('homeT')}</a>` : ''}`;
}
const phBtn = () => `<label class="phb"><span>${L(myPic ? 'phC' : 'phB')}</span><input type="file" accept="image/jpeg,image/png,image/webp" data-ph aria-label="${L(myPic ? 'phC' : 'phB')}"></label>`;
const dtOn = () => !!myDt && myPic != null, dtN = () => CXLengkap.count('e', myDt.v, myPic);
function vHome() {
  const ss = U().joined.map(inSes).filter(g => g.length);
  const role = ss.length && ss[0][0].evaluator_title;
  return `<h1 tabindex="-1">${L('homeT')}</h1><p class="lead">${L(ss.length || !waits.length ? 'homeP' : 'wtH')(esc(me.name.split(' ')[0]))}</p>
  ${role ? `<p class="role">${esc(lang === 'en' ? TITLES[role] || role : role)}</p>` : ''}
  ${dtOn() ? (dtN() < 4 ? `<a class="card addp" href="#data"><div class="grow"><b>${L('dtT')}</b><small>${L('dtN')(dtN(), 4)}</small></div><span class="phb">${L('dtB')}</span></a>` : '') : myPic === '' && ss.length ? `<div class="card addp"><div class="grow"><b>${L('phT')}</b><small>${L('phP')}</small></div>${phBtn()}</div>` : ''}
  <div class="stackv">${ss.map(g => { const a = g[0], d = g.filter(x => ['sent', 'locked', 'revising'].includes(stat(x)) && x.evaluation).length;
    return `<a class="card ses" href="#sesi/${a.session_id}"><div class="row"><h2>${esc(a.session_title)}</h2><span class="pill e-${a.session_status}">${L('ses')[a.session_status]}</span></div>
    ${meter(d, g.length)}<div class="row sub"><span>${L('of')(d, g.length)}</span>${a.session_due && a.session_status === 'active' ? `<span>${L('due')(day(a.session_due))}</span>` : ''}</div></a>`; }).join('')}</div>
  ${waits.map(s => `<div class="card ses"><h2>${esc(s.title)}</h2><div class="sub"><b>${L('wtT')}</b><p>${L('wtP')}</p></div></div>`).join('')}
  <a class="btn ghost" href="#gabung">${L('other')}</a>`;
}
function vList(sid) {
  const g = inSes(sid); if (!g.length) return `${backBtn('#sesi')}<h1 tabindex="-1">${L('empty')}</h1><p class="lead">${L('emptyP')}</p>`;
  const a = g[0], open = a.session_status === 'active' && g.find(x => !isDone(x)), done = g.every(isDone);
  const d = g.filter(x => x.evaluation && x.evaluation.status !== 'draft').length;
  return `${backBtn('#sesi')}<h1 tabindex="-1">${esc(a.session_title)}</h1>
  <div class="prog">${meter(d, g.length)}<div class="row sub"><span>${L('of')(d, g.length)}</span>${a.session_due && a.session_status === 'active' ? `<span>${L('due')(day(a.session_due))}</span>` : ''}</div></div>
  ${a.session_status === 'finalized' ? `<a class="btn" href="../hasil/${CXDB.demo ? '?' + CXDB.q : ''}#${encodeURIComponent(CXDB.demo ? a.session_title : a.session_id)}">${L('seeR')}</a>` : ''}
  ${a.session_status !== 'active' ? note(sesNote(a)) : done ? note(`<b>${L('allT')}</b>${L('allP')}`, 'ok') : ''}
  <div class="stackv tight">${g.map(x => { const k = stat(x), sc = ['sent', 'locked'].includes(k) ? weighted(x, scoresOf(x)) : null;
    return `<a class="card obj" href="#nilai/${x.assignment_id}">${face(x.object.name, '', x.object.img)}<div class="grow"><b>${esc(x.object.name)}</b><small>${k === 'draft' || k === 'revising' ? L('filled')(count(x), x.criteria.length) : L('kind')[x.object.kind]}</small></div><div class="end">${sc != null ? `<b class="score">${pct(sc)}</b>` : ''}${pill(k)}</div></a>`; }).join('')}</div>
  ${open ? `<div class="dock"><a class="btn" href="#nilai/${open.assignment_id}">${L('cont')(esc(open.object.name))}</a></div>` : ''}`;
}
const objHead = a => `<div class="objhead">${face(a.object.name, 'lg', a.object.img)}<div class="grow"><h1 tabindex="-1">${esc(a.object.name)}</h1><small>${L('kind')[a.object.kind]}</small></div></div>${a.object.description ? `<p class="lead">${esc(a.object.description)}</p>` : ''}`;
const goLine = (c, v) => `<li><button type="button" data-crit="${esc(c.id)}" aria-label="${esc(c.name)}, ${v == null ? L('noneYet') : num(v)}, ${L('edit')}"><div><b>${esc(c.name)}</b><small>${L('weight')(num(c.weight))}</small></div><strong${v == null ? ' class="none"' : ''}>${v == null ? L('fill') : num(v)}</strong></button></li>`;
const line = (c, v) => `<li><div><b>${esc(c.name)}</b><small>${L('weight')(num(c.weight))}</small></div><strong${v == null ? ' class="none"' : ''}>${v == null ? L('noneYet') : num(v)}</strong></li>`;

function vScore(a) {
  const s = scoresOf(a), k = stat(a), list = '#sesi/' + a.session_id;
  if (!canEdit(a)) {
    const w = weighted(a, s), msg = k === 'locked' && !a.evaluation ? L('sesN')[a.session_status] || L('roLock') : k === 'locked' ? L('roLock') : k === 'conflict' ? L('roConf') : k === 'queued' ? L('qP') : k === 'sent' ? L('roSent') : sesNote(a);
    return `${backBtn(list)}${objHead(a)}${note(msg, k === 'sent' ? 'ok' : '')}
    ${w != null ? `<div class="total"><span>${L('yours')}</span><b>${pct(w)}</b></div>` : ''}
    <ul class="lines">${a.criteria.map(c => line(c, s[c.id])).join('')}</ul>${said(a)}
    ${k === 'sent' && a.session_status === 'active' && a.can_revise !== false ? `<div class="dock"><button class="btn ghost" data-act="revise">${L('edit')}</button></div>` : k === 'queued' ? `<div class="dock"><button class="btn" data-act="now">${L('qNow')}</button></div>` : ''}`;
  }
  return `${backBtn(list)}${objHead(a)}${k === 'revising' ? note(`${L('revising')}<button type="button" class="link" data-act="undo">${L('undo')}</button>`) : ''}
  <div class="stackv" id="crits">${a.criteria.map((c, i) => { const v = s[c.id];
    return `<section class="card crit" data-c="${c.id}"><div class="row"><div class="grow"><h2 id="n${i}">${esc(c.name)}</h2><small>${L('weight')(num(c.weight))}</small></div>
    <div class="stepper"><button type="button" data-d="-1" aria-label="${L('dec')} ${esc(c.name)}">−</button><input inputmode="${c.step % 1 || c.min % 1 ? 'decimal' : 'numeric'}" autocomplete="off" enterkeyhint="next" maxlength="8" placeholder="${L('val')}" aria-labelledby="n${i}" aria-describedby="e${i}" value="${v == null ? '' : num(v)}"><button type="button" data-d="1" aria-label="${L('inc')} ${esc(c.name)}">+</button></div></div>
    <div class="ruler" role="slider" tabindex="0" aria-labelledby="n${i}" aria-valuemin="${c.min}" aria-valuemax="${c.max}"><div class="tk">${bars(51, 0)}</div></div>
    <div class="row ends" aria-hidden="true"><span>${num(c.min)}</span><span>${num(c.max)}</span></div><p class="err" id="e${i}" role="alert"></p></section>`; }).join('')}</div>
  ${a.can_note ? `<div class="noteb"><label for="note">${L('noteL')}</label><textarea id="note" maxlength="1000">${esc(noteOf(a))}</textarea></div>` : ''}
  <div class="dock"><div class="save"><span id="save" role="status"></span><span id="cnt"></span></div><div class="two">${k === 'revising' ? '' : `<button class="btn ghost" data-act="draft">${L('draftB')}</button>`}<a class="btn" href="#tinjau/${a.assignment_id}">${L('review')}</a></div></div>`;
}
function vReview(a) {
  const s = scoresOf(a), miss = a.criteria.length - count(a), w = weighted(a, s), l = loc(a), rev = stat(a) === 'revising';
  return `${backBtn('#nilai/' + a.assignment_id)}<h1 tabindex="-1">${L('revT')}</h1><p class="lead">${L('revP')}</p>
  <div class="card who">${face(a.object.name, '', a.object.img)}<div class="grow"><b>${esc(a.object.name)}</b><small>${esc(a.session_title)}</small></div></div>
  ${l && l.err ? note(L('err')[l.err] || L('err').other, 'bad') : ''}
  ${w != null ? `<div class="total"><span>${L('est')}<small>${L('estN')}</small></span><b>${pct(w)}</b></div>` : note(L('miss')(miss), 'warn')}
  <ul class="lines tap">${a.criteria.map(c => goLine(c, s[c.id])).join('')}</ul>${said(a)}
  <div class="dock"><p class="hint">${online() ? L(a.can_revise === false ? 'sendF' : 'sendN') : L('off')}</p><div class="two"><a class="btn ghost" href="#nilai/${a.assignment_id}">${L('edit')}</a><button class="btn" data-act="send"${w == null ? ' disabled' : ''}>${rev ? L('resend') : L('send')}</button></div></div>`;
}
function vSent(a) {
  const k = stat(a), nx = nextOf(a), s = scoresOf(a), w = weighted(a, s), busy = phase[a.assignment_id] === 'sending', g = inSes(a.session_id), d = g.filter(x => x.evaluation && x.evaluation.status !== 'draft').length;
  if (k === 'queued') return `<div class="done wait${busy ? ' busy' : ''}"><div class="big">${bars(41, 0)}</div><h1 tabindex="-1">${busy ? L('sending') : L('qT')}</h1><p class="lead">${busy ? esc(a.object.name) : L('qP')}</p></div>
    <div class="dock">${busy ? '' : `${nx ? `<a class="btn" href="#nilai/${nx.assignment_id}">${L('cont')(esc(nx.object.name))}</a>` : ''}<button class="btn ghost" data-act="now">${L('qNow')}</button><a class="btn text" href="#sesi/${a.session_id}">${L('toList')}</a>`}</div>`;
  return `<div class="done"><div class="big">${bars(41, Math.round((w || 0) / 100 * 41))}</div><strong class="count" data-n="${w || 0}">${pct(w || 0)}</strong><span class="cap">${L('yours')}</span>
  <h1 tabindex="-1">${L('sentT')}</h1><p class="lead">${L('sentP')(esc(a.object.name))}</p></div>
  ${nx ? `<div class="prog">${meter(d, g.length)}<div class="row sub"><span>${L('of')(d, g.length)}</span></div></div>` : inSes(a.session_id).every(isDone) ? note(`<b>${L('allT')}</b>${L('allP')}`, 'ok') : ''}
  <div class="dock">${nx ? `<a class="btn" href="#nilai/${nx.assignment_id}">${L('cont')(esc(nx.object.name))}</a>` : ''}<a class="btn ${nx ? 'text' : ''}" href="#sesi/${a.session_id}">${L('toList')}</a></div>`;
}
const vLoad = () => `<div class="skel" role="status" aria-label="${L('loading')}"><i class="h"></i><i class="p"></i><i></i><i></i><i></i></div>`;
const vFail = () => `<h1 tabindex="-1">${L('loadT')}</h1><p class="lead">${L('loadP')}</p><button class="btn" data-act="reload">${L('retry')}</button>`;

/* ---------- Rute ---------- */
let last = null, goCrit = null;
/* Kelengkapan data penilai memakai kartu yang sama dengan halaman peserta */
let dtUi = null;
function vData() {
  const fresh = last !== 'data/'; last = 'data/';
  document.documentElement.lang = lang; document.title = 'chooseX - ' + L('dtB');
  if (fresh || !$('dtBox')) {
    view.className = 'v-data in'; view.innerHTML = backBtn('#sesi') + '<div id="dtBox"></div>';
    dtUi = CXLengkap.create($('dtBox'), {
      save: (k, v) => D.saveDetail(k, v),
      photo: async img => { const id = me.id, p = await D.setPhoto(img); if (id === me.id) { myPic = p; shell(); } }
    }, { lang: () => lang });
    const s = (list || []).find(x => U().joined.includes(x.session_id));
    dtUi.set({ kind: 'e', name: me.name, place: s ? s.session_title : '', img: myPic, since: myDt.since, d: myDt });
    scrollTo(0, 0);
  } else dtUi.draw();
}
function draw(soft) {
  const [r, id] = location.hash.slice(1).split('/'), key = r + '/' + (id || '');
  const a = id && byId(id), joined = U().joined;
  let html, name = r;
  if (a && !joined.includes(a.session_id)) return location.replace('#gabung');
  if (r === 'data' && dtOn()) {
    /* Isian yang sedang diketik tidak boleh hilang karena pembaruan latar */
    if (soft && last === 'data/' && dtUi && dtUi.editing()) return;
    return vData();
  }
  if (r === 'gabung' || (!joined.length && !a && !waits.length)) { name = 'gabung'; if (soft && last === 'gabung/') return; html = vJoin(); }
  else if (!list) html = loadErr ? vFail() : vLoad();
  else if (r === 'sesi' && id) { if (!joined.includes(id)) return location.replace('#sesi'); html = vList(id); }
  else if (r === 'nilai' && a) {
    /* Pembaruan latar tidak boleh mengganggu isian yang sedang diketik */
    if (soft && last === key && canEdit(a) && $('crits')) { paintSave(id); return; }
    html = vScore(a);
  }
  else if (r === 'tinjau' && a) { if (!canEdit(a)) return location.replace('#nilai/' + id); html = vReview(a); }
  else if (r === 'terkirim' && a) { if (!['sent', 'queued'].includes(stat(a))) return location.replace((canEdit(a) ? '#tinjau/' : '#nilai/') + id); html = vSent(a); }
  else { name = 'sesi'; html = vHome(); }
  const now = name === 'gabung' ? 'gabung/' : key, fresh = now !== last;
  last = now;
  view.className = 'v-' + name + (fresh ? ' in' : ''); view.innerHTML = html;
  document.documentElement.lang = lang; document.title = 'chooseX - ' + L('title');
  if (name === 'nilai' && a && $('crits')) { a.criteria.forEach(c => paintCrit(a, c)); paintSave(id); }
  if (name === 'terkirim') countUp();
  if (fresh) { scrollTo(0, 0); if (!soft) { const h = view.querySelector('h1'); if (h) h.focus({ preventScroll: true }); } }
  if (goCrit && $('crits')) { const el = box({ id: goCrit }); if (el) { el.scrollIntoView({ block: 'center' }); el.querySelector('input').focus({ preventScroll: true }); } }
  goCrit = null;
}
function countUp() {
  const n = view.querySelector('.count'); if (!n || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const to = +n.dataset.n, t0 = performance.now();
  const f = t => { const p = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - p, 3); n.textContent = pct(to * e); if (p < 1 && n.isConnected) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}

/* ---------- Layar nilai ---------- */
const current = () => { const [r, id] = location.hash.slice(1).split('/'); return ['nilai', 'tinjau', 'terkirim'].includes(r) ? byId(id) : null; };
const box = c => view.querySelector(`.crit[data-c="${CSS.escape(c.id)}"]`);
function paintCrit(a, c) {
  const el = box(c); if (!el) return;
  const v = scoresOf(a)[c.id], r = el.querySelector('.ruler'), t = r.querySelectorAll('i'), n = v == null ? -1 : Math.round((v - c.min) / (c.max - c.min) * (t.length - 1));
  t.forEach((x, i) => x.className = i === n ? 'f cur' : i < n ? 'f' : '');
  el.classList.toggle('set', v != null);
  r.setAttribute('aria-valuenow', v == null ? c.min : v); r.setAttribute('aria-valuetext', v == null ? L('noneYet') : num(v));
  el.querySelector('[data-d="-1"]').disabled = v != null && v <= c.min; el.querySelector('[data-d="1"]').disabled = v != null && v >= c.max;
}
function paintSave(id) {
  const n = $('save'), a = current(); if (!n || !a || a.assignment_id !== id) return;
  const l = loc(a), p = l && l.err ? 'err' : phase[id] === 'saved' && !(l && l.savedAt) ? 'kept' : phase[id] || (l && l.revise ? 'device' : l && l.dirty ? (online() ? 'wait' : 'offline') : l && l.savedAt ? 'saved' : 'idle'), v = L('sv')[p];
  const text = p === 'err' ? eMsg({ message: l.err }) : p === 'saved' ? v(clock(l.savedAt)) : v;
  if (n.textContent !== text) n.textContent = text;
  n.className = 'sv-' + p;
  $('cnt').textContent = `${count(a)}/${a.criteria.length}`;
}
const fault = (el, m) => { el.querySelector('.err').textContent = m; el.classList.toggle('bad', !!m); el.querySelector('input').setAttribute('aria-invalid', String(!!m)); };
const snap = (c, v) => { const k = Math.round((v - c.min) / c.step), top = Math.floor((c.max - c.min) / c.step + 1e-9); return +(c.min + Math.max(0, Math.min(top, k)) * c.step).toFixed(4); };
function setVal(a, c, v) {
  const el = box(c); el.querySelector('input').value = num(v); fault(el, '');
  if (scoresOf(a)[c.id] === v) return;
  touch(a, c.id, v); paintCrit(a, c); paintSave(a.assignment_id);
}
const ctx = t => { const el = t.closest && t.closest('.crit'), a = el && current(); return a ? { el, a, c: a.criteria.find(x => x.id === el.dataset.c) } : null; };
const bump = ({ a, c }, d) => { const v = scoresOf(a)[c.id]; setVal(a, c, snap(c, v == null ? (c.min + c.max) / 2 : v + d * c.step)); };
view.addEventListener('input', e => {
  if (e.target.id === 'code') { const raw = e.target.value.toUpperCase(); e.target.value = cleanCode(raw); $('codeE').textContent = ''; return; }
  const x = ctx(e.target); if (!x) return;
  const raw = e.target.value.trim(), v = /^-?\d+([.,]\d*)?$/.test(raw) ? +raw.replace(',', '.') : NaN, m = raw === '' ? '' : problem(x.c, v);
  fault(x.el, m); touch(x.a, x.c.id, raw === '' || m ? null : v); paintCrit(x.a, x.c); paintSave(x.a.assignment_id);
});
/* Penggaris: usap mendatar atau ketuk. Gulir tegak yang melintas tidak pernah mengubah nilai */
let drag = null;
const rulerSet = (x, clientX) => { const r = x.el.querySelector('.tk').getBoundingClientRect(); setVal(x.a, x.c, snap(x.c, x.c.min + (clientX - r.left) / r.width * (x.c.max - x.c.min))); };
view.addEventListener('pointerdown', e => { const r = e.target.closest('.ruler'); if (!r || e.button) return; drag = { x: ctx(r), px: e.clientX, py: e.clientY, r, on: false }; });
addEventListener('pointermove', e => {
  if (!drag) return;
  if (!drag.on) { if (Math.abs(e.clientX - drag.px) < 6) return; drag.on = true; drag.r.classList.add('hold'); try { drag.r.setPointerCapture(e.pointerId); } catch (_) {} }
  rulerSet(drag.x, e.clientX);
});
const drop = e => { if (!drag) return; if (e.type === 'pointerup' && !drag.on && Math.abs(e.clientY - drag.py) < 8) rulerSet(drag.x, e.clientX); drag.r.classList.remove('hold'); drag = null; };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
view.addEventListener('keydown', e => {
  const x = ctx(e.target); if (!x) return;
  const d = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key] || (e.target.matches('.ruler') && { ArrowRight: 1, ArrowLeft: -1 }[e.key]);
  if (d) { e.preventDefault(); bump(x, d); }
  else if (e.target.matches('.ruler') && (e.key === 'Home' || e.key === 'End')) { e.preventDefault(); setVal(x.a, x.c, snap(x.c, e.key === 'Home' ? x.c.min : x.c.max)); }
  else if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); const n = x.el.nextElementSibling; if (n) { n.scrollIntoView({ block: 'center' }); n.querySelector('input').focus({ preventScroll: true }); } else e.target.blur(); }
});

/* ---------- Gabung sesi ---------- */
const cleanCode = s => { s = s.toUpperCase().replace(/^\s*(CHOOSEX:JOIN:)?CX-/, '').replace(/[^A-Z0-9]/g, ''); return (s.length === 8 && s.startsWith('CX') ? s.slice(2) : s).slice(0, 6); };
async function join(code) {
  const b = $('bJoin'), err = $('codeE'), inp = $('code');
  if (!b || b.disabled) return;
  if (code.length !== 6) { err.textContent = L('eCode'); inp.focus(); return; }
  err.textContent = ''; b.disabled = true; b.classList.add('busy');
  try {
    let r = await D.lookup('CX-' + code);
    if (!r.member && D.claim && await D.claim()) r = await D.lookup('CX-' + code);
    if (!r.member) throw new Error('NOT_MEMBER');
    if (!U().joined.includes(r.session_id)) U().joined.push(r.session_id);
    write(); toast(L('joined')(r.title));
    location.hash = '#sesi/' + r.session_id;
    if (!list || !inSes(r.session_id).length) load();
  } catch (e) { err.textContent = eMsg(e); }
  b.disabled = false; b.classList.remove('busy');
}
view.addEventListener('input', e => { if (e.target.id === 'note') touch(current(), 'note', e.target.value); });
/* Foto yang gagal dimuat dilepas supaya inisialnya terlihat lagi */
document.addEventListener('error', e => { if (e.target.matches && e.target.matches('.face img')) e.target.remove(); else if (e.target.matches && e.target.matches('#acc img')) $('acc').textContent = initials(me.name); }, true);
view.addEventListener('submit', e => { if (e.target.id !== 'fJoin') return; e.preventDefault(); join(cleanCode($('code').value)); });

/* ---------- Pindai QR ---------- */
const dScan = $('dScan'); let stream = null, scanning = 0;
const loadLib = () => window.jsQR ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'jsqr.js'; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('NETWORK')); }; document.head.appendChild(s); });
async function openScan() {
  const run = ++scanning, msg = m => { $('scanM').textContent = m; };
  $('scanX').setAttribute('aria-label', L('close')); msg(L('scanWait')); dScan.showModal();
  let st;
  try {
    [st] = await Promise.all([navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(s => { if (run === scanning) stream = s; else s.getTracks().forEach(t => t.stop()); return s; }), loadLib()]);
  } catch (e) { if (run === scanning) { stopCam(); msg(e.message === 'NETWORK' ? eMsg(e) : L('scanNo')); } return; }
  if (run !== scanning) return;
  const v = $('cam'), cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true });
  v.srcObject = st; await v.play().catch(() => {}); msg(L('scanT'));
  const tick = () => {
    if (run !== scanning) return;
    if (v.videoWidth) {
      const k = Math.min(1, 640 / Math.max(v.videoWidth, v.videoHeight)); cv.width = v.videoWidth * k; cv.height = v.videoHeight * k;
      g.drawImage(v, 0, 0, cv.width, cv.height);
      const q = window.jsQR(g.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height), m = q && codeIn(q.data);
      if (m) { dScan.close(); $('code').value = m; join(m); return; }
      if (q && q.data) msg(L('scanBad'));
    }
    setTimeout(tick, 180);
  };
  tick();
}
const codeIn = s => { const m = /(?:^CHOOSEX:JOIN:|[?&]kode=|^)CX-([A-Z0-9]{6})(?:$|[&#])/i.exec(s.trim()); return m && m[1].toUpperCase(); };
const stopCam = () => { if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; $('cam').srcObject = null; };
dScan.addEventListener('close', () => { scanning++; stopCam(); });
$('scanX').addEventListener('click', () => dScan.close());

/* ---------- Akun ---------- */
const dAcc = $('dAcc');
function openAcc() {
  const demo = D.demo;
  dAcc.innerHTML = `<div class="row"><h2>${L('accT')}</h2><button type="button" class="xbtn" data-act="closeAcc" aria-label="${L('close')}">×</button></div>
  <div class="who">${face(me.name, 'lg', myPic || '')}<div class="grow"><b>${esc(me.name)}</b><small>${esc(me.email)}</small></div></div>
  ${dtOn() ? `<a class="btn ghost" href="#data" data-act="closeAcc">${L('dtB')}</a>` : ''}${myPic == null ? '' : `<div class="two phr">${phBtn()}${myPic ? `<button type="button" class="btn ghost" data-act="phDel">${L('phD')}</button>` : ''}</div>`}
  ${demo ? `<p class="cap left">${L('swap')}</p><div class="stackv tight">${demo.accounts.filter(a => a.id !== me.id).map(a => `<button type="button" class="card obj" data-acc="${a.id}">${face(a.name, '', a.img)}<div class="grow"><b>${esc(a.name)}</b><small>${esc(a.email)}</small></div></button>`).join('')}</div><button type="button" class="btn ghost" data-act="reset">${L('reset')}</button>` : ''}
  ${D.setName ? `<form id="fName" novalidate><label class="lbl" for="nm">${L('nameL')}</label><input id="nm" maxlength="120" autocomplete="name" value="${esc(me.name)}"><p class="err" id="nmE" role="alert"></p><button class="btn ghost">${L('nameS')}</button></form>` : ''}
  <a class="btn text" href="../index.html">${L('out')}</a>${D.live ? `<button type="button" class="btn text del" data-act="delAcc">${L('del')}</button>` : ''}`;
  dAcc.showModal();
}
function restart() { Object.keys(timers).forEach(k => clearTimeout(timers[k])); Object.keys(phase).forEach(k => delete phase[k]); me = D.me(); list = null; last = null; myPic = null; myDt = null; shell(); loadPic(); if (location.hash === '#sesi') draw(); else location.hash = '#sesi'; load(); }
dAcc.addEventListener('submit', async e => {
  e.preventDefault();
  const n = $('nm').value.trim(), b = e.target.querySelector('button');
  if (n.length < 2) { $('nmE').textContent = L('nameE'); $('nm').focus(); return; }
  b.disabled = true; $('nmE').textContent = '';
  try { await D.setName(n); me = D.me(); shell(); draw(true); dAcc.close(); toast(L('nameK')); }
  catch (x) { $('nmE').textContent = eMsg(x); b.disabled = false; }
});
/* Foto penilai. Tombolnya muncul hanya bila sumber data mendukungnya, jadi null berarti disembunyikan */
async function loadPic() { const id = me.id, [p, d] = await Promise.all([D.photo(), D.details()].map(x => x.catch(() => null))); if (id !== me.id) return; myPic = p; myDt = d; shell(); if (list && ['#sesi', '#data', ''].includes(location.hash)) draw(true); }
async function savePic(img, btn) {
  const id = me.id; if (btn) btn.classList.add('busy');
  try { const p = await D.setPhoto(img); if (id !== me.id) return; myPic = p; shell(); last = null; draw(true); if (dAcc.open) { dAcc.close(); openAcc(); } toast(L(img ? 'phK' : 'phX')); }
  catch (e) { if (btn) btn.classList.remove('busy'); toast(L('phE')[e.message] || eMsg(e), true); }
}
document.addEventListener('change', async e => {
  const i = e.target.closest && e.target.closest('[data-ph]'); if (!i) return;
  const b = i.closest('.phb'), f = i.files[0]; if (b.classList.contains('busy')) return;
  let img; try { img = await CXFoto.read(f, D.live ? 640 : 360); } catch (x) { if (x.message !== 'NONE') toast(L('phE')[x.message] || L('phE').READ, true); return; } finally { i.value = ''; }
  savePic(img, b);
});
dAcc.addEventListener('click', e => {
  if (e.target === dAcc) return dAcc.close();
  const c = e.target.closest('[data-acc]'), b = e.target.closest('[data-act]');
  if (c) { dAcc.close(); D.demo.use(c.dataset.acc); restart(); }
  else if (b && b.dataset.act === 'phDel') savePic('', b);
  else if (b && b.dataset.act === 'closeAcc') dAcc.close();
  else if (b && b.dataset.act === 'delAcc') { dAcc.close(); CXHapus.open(lang); }
  else if (b && b.dataset.act === 'reset') { dAcc.close(); D.demo.reset(); delete S[me.id]; write(); restart(); toast(L('resetOk')); }
});

/* ---------- Tindakan ---------- */
view.addEventListener('click', e => {
  const gl = e.target.closest('[data-crit]'); if (gl) { goCrit = gl.dataset.crit; location.hash = '#nilai/' + current().assignment_id; return; }
  const st = e.target.closest('[data-d]'); if (st) { bump(ctx(st), +st.dataset.d); return; }
  const cd = e.target.closest('[data-code]'); if (cd) { $('code').value = cd.dataset.code.slice(3); join($('code').value); return; }
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = current(), k = b.dataset.act;
  if (k === 'scan') openScan();
  else if (k === 'reload') { loadErr = null; draw(); load(); }
  else if (k === 'send') submit(a);
  else if (k === 'now') { if (online()) pushSubmit(a.assignment_id, true); else toast(L('err').NETWORK, true); }
  else if (k === 'draft') {
    const l = loc(a);
    if (l && l.dirty) pushDraft(a.assignment_id); else if (l && l.err) toast(eMsg({ message: l.err }), true);
    else if (a.evaluation) toast(l && l.savedAt ? L('sv').saved(clock(l.savedAt)) : L('sv').kept);
    else { const i = view.querySelector('.crit input'); if (i) i.focus(); }
  }
  else if (k === 'revise') { U().local[a.assignment_id] = { scores: Object.assign({}, a.evaluation.scores), revise: true }; write(); last = null; draw(); }
  else if (k === 'undo') { delete U().local[a.assignment_id]; delete phase[a.assignment_id]; write(); last = null; draw(); }
});
let tt; function toast(m, bad) { const n = $('toast'), dk = view.querySelector('.dock'); n.style.bottom = (dk && getComputedStyle(dk).position === 'sticky' ? dk.offsetHeight : 0) + 14 + 'px'; n.textContent = m; n.className = 'toast on' + (bad ? ' bad' : ''); clearTimeout(tt); tt = setTimeout(() => { n.className = 'toast'; }, 2800); }

/* ---------- Kerangka ---------- */
function shell() {
  document.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === lang)));
  document.querySelector('.seg').setAttribute('aria-label', L('langA'));
  const b = $('acc'); b.innerHTML = myPic ? `<img src="${esc(myPic)}" alt="">` : esc(initials(me.name)); b.setAttribute('aria-label', `${L('accA')} ${me.name}`);
  const o = $('net'); o.textContent = L('off'); o.hidden = online();
}
$('acc').addEventListener('click', openAcc);
document.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => {
  if (lang === b.dataset.l) return; lang = b.dataset.l; try { localStorage.setItem('choosex-lang', lang); } catch (e) {}
  last = null; shell(); draw(); load().then(() => { if ($('crits')) { last = null; draw(true); } });
}));
addEventListener('hashchange', () => { const all = U().local; Object.keys(all).forEach(id => { if (all[id].dirty) pushDraft(id); }); draw(); });
addEventListener('online', () => { shell(); toast(L('on')); if (list) flushAll(); load(); });
addEventListener('offline', () => { shell(); Object.keys(U().local).forEach(id => { if (U().local[id].dirty) setPhase(id, 'offline'); }); draw(true); });
addEventListener('storage', e => {
  /* Tab lain mengubah nilai: pakai isi terbaru supaya tidak saling menimpa */
  if (D.demo && e.key === CXDB.ns + 'data') { load(); return; }
  if (e.key === KEY) { read(); if (!(document.activeElement && document.activeElement.closest('.crit'))) { last = null; draw(true); } return; } if (e.key === 'choosex-lang') { lang = e.newValue === 'en' ? 'en' : 'id'; last = null; shell(); draw(true); } });
/* Koneksi bisa putus tanpa peristiwa offline, jadi yang tertunda dicoba lagi berkala */
setInterval(() => { if (online() && list) flushAll(); if (online() && !document.hidden) load(true); }, 20000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) load(true); });

shell();
const q = codeIn(location.search);
if (q) { history.replaceState(null, '', location.pathname + (window.CXDB && CXDB.demo ? '?' + CXDB.q : '') + '#gabung'); draw(); $('code').value = q; join(q); } else draw(true);
load(); loadPic();
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
