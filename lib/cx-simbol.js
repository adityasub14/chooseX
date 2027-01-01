/* chooseX: simbol gambar sendiri pengganti teks tombol, status, dan keterangan
   Tulisan aslinya tetap ada di halaman untuk pembaca layar, dan muncul sebagai label kecil saat disorot, difokus, atau disentuh
   Menambah simbol: gambar di G (kotak 20x20), lalu pasangkan elemennya di R
   Mode 'o' hanya simbol, mode 't' simbol di depan tulisan. Templat juga boleh memakai data-sy dan data-sm langsung */
window.CXsimbol = (function () {
  'use strict';
  var G = {
    plus: 'M10 4v12M4 10h12',
    person: 'M6.800 6.500a3.200 3.200 0 1 0 6.400 0a3.200 3.200 0 1 0-6.400 0M3.500 17.500c0-7.500 13-7.500 13 0',
    invite: 'M5 6.500a3 3 0 1 0 6 0a3 3 0 1 0-6 0M2 17c0-7 12-7 12 0M16 5v6M13 8h6',
    out1: 'M5 6.500a3 3 0 1 0 6 0a3 3 0 1 0-6 0M2 17c0-7 12-7 12 0M13 8h6',
    team: 'M4.500 6.500a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0M2 16.500c0-6 10-6 10 0M12.500 4.300a2.400 2.400 0 0 1 0 4.500M14.500 11.600c2.200.7 3.500 2.400 3.500 4.900',
    addcard: 'M17 9.500V3.500H3v13h7M6 7.500h8M6 11h4M15 12.500v5M12.500 15h5',
    up: 'M3.500 13v3.500h13V13M10 13V3.500M6 7.500l4-4 4 4',
    down: 'M3.500 13v3.500h13V13M10 3.500V13M6 9l4 4 4-4',
    set: 'M3 6h7M14 6h3M3 14h3M10 14h7M10 4h4v4h-4zM6 12h4v4H6z',
    screen: 'M2.500 3.500h15v10h-15zM10 13.500v3.500M6.500 17h7M7 10.500v-2M10 10.500v-4M13 10.500V9',
    qr: 'M3 3h5.500v5.500H3zM11.500 3H17v5.500h-5.500zM3 11.500h5.500V17H3zM11.500 11.500h2.500V14M17 11.500V14M11.500 17H14M17 16.500v.5',
    pause: 'M7 4v12M13 4v12',
    play: 'M6 3.500l10.500 6.500L6 16.500z',
    stop: 'M5 5h10v10H5z',
    lock: 'M4.500 9h11v8h-11zM7 9V6.500a3 3 0 0 1 6 0V9M10 12v2',
    unlock: 'M4.500 9h11v8h-11zM7 9V5.500a3 3 0 0 1 5.800-1M10 12v2',
    send: 'M17.500 2.500L2.500 8.500l6 3 3 6zM17.500 2.500l-9 9',
    again: 'M16.500 10a6.500 6.500 0 1 1-2-4.700M16.800 2.500v3.700h-3.700',
    undo: 'M4 7.500h8a4.500 4.500 0 0 1 0 9H6.500M7.500 4L4 7.500 7.500 11',
    eye: 'M1.800 10c3.800-7 12.600-7 16.400 0-3.800 7-12.600 7-16.400 0zM7.800 10a2.200 2.200 0 1 0 4.400 0a2.200 2.200 0 1 0-4.400 0',
    eyeoff: 'M1.800 10c3.800-7 12.600-7 16.400 0-3.800 7-12.600 7-16.400 0zM4 16.500l12-13',
    next: 'M3.500 10h13M11.500 5l5 5-5 5',
    back: 'M16.500 10h-13M8.500 5l-5 5 5 5',
    rows: 'M3 5h14M3 10h14M3 15h14',
    cols: 'M3 3.500h3.700v13H3zM8.200 3.500h3.700v8H8.200zM13.400 3.500h3.700v10.500h-3.700z',
    link: 'M8.500 11.500l3-3M9.500 6l2-2a3.200 3.200 0 0 1 4.500 4.500l-2 2M10.500 14l-2 2A3.200 3.200 0 0 1 4 11.500l2-2',
    copy: 'M7 7h10v10H7zM13 7V3H3v10h4',
    save: 'M3.500 3.500h10l3 3v10h-13zM6.500 3.500v4h6v-4M6.500 16.500v-5h7v5',
    photo: 'M2.500 6h4l1.500-2.500h4L13.500 6h4v10.500h-15zM7.200 11a2.800 2.800 0 1 0 5.600 0a2.800 2.800 0 1 0-5.600 0',
    trash: 'M3.500 5.500h13M7.500 5.500v-2.500h5v2.500M5 5.500l.8 11.500h8.400L15 5.500M8.500 9v5M11.500 9v5',
    pen: 'M3.500 16.500l.8-3.800L13.500 3.500l3 3-9.200 9.200zM11.500 5.500l3 3',
    bell: 'M4 14.500h12l-1.500-2V9a4.500 4.500 0 0 0-9 0v3.500zM8.500 17h3M10 4.500v-2',
    find: 'M3 8.500a5.500 5.500 0 1 0 11 0a5.500 5.500 0 1 0-11 0M12.500 12.500L17 17',
    door: 'M11 3H4v14h7M8.500 10h8.500M13.500 6.500L17 10l-3.500 3.500',
    enter: 'M9 3h7v14H9M3 10h8.500M8 6.500l3.500 3.500L8 13.500',
    home: 'M3 9l7-6 7 6v8H3zM8 17v-5h4v5',
    cal: 'M3 4.500h14v12H3zM3 8.500h14M6.500 2.500v3.500M13.500 2.500v3.500',
    card: 'M3 3.500h14v13H3zM5.500 13.500c0-3 5-3 5 0M6.300 8.300a1.700 1.700 0 1 0 3.400 0a1.700 1.700 0 1 0-3.400 0M12.500 8h2M12.500 11.500h2',
    pic: 'M3 3.500h14v13H3zM3 14l4-4.500 3.500 4 2-2.200 4.500 4M12 7.500h1.500',
    bars: 'M2.500 17v-6h5v6M7.500 17V4h5v13M12.500 17V8.500h5V17z',
    doc: 'M4 2.500h8l4 4v11H4zM12 2.500v4h4M7 10h6M7 13.500h6',
    hist: 'M3.500 6.500A7.500 7.500 0 1 1 2.500 10M3 2.500v4h4M10 6v4.500l3 1.500',
    wait: 'M5 2.500h10M5 17.500h10M6 2.500c0 5 8 5 8 15M14 2.500c0 5-8 5-8 15',
    late: 'M3 10a7 7 0 1 0 14 0a7 7 0 1 0-14 0M10 6v4.500h3M4.500 15.500l11-11',
    cup: 'M6 3h8v5.500a4 4 0 0 1-8 0zM6 4.500H3c0 3 1 4.500 3.300 4.800M14 4.500h3c0 3-1 4.500-3.300 4.800M10 12.500V16M6.500 17h7',
    cloud: 'M5.500 15.500a3.500 3.500 0 0 1-.3-7A5 5 0 0 1 14.800 8a3.800 3.800 0 0 1-.3 7.500M10 17v-6.500M7.500 13l2.500-2.500 2.500 2.500',
    stopsign: 'M7 2.500h6L17.500 7v6L13 17.500H7L2.500 13V7zM6.500 10h7',
    firm: 'M4 17V3h8v14M12 8h4.500v9M2.500 17h15M6.500 6.500h3M6.500 10h3M6.500 13.500h3',
    flag: 'M5 17.500v-15M5 3.500h11l-3 3.700 3 3.800H5',
    box: 'M10 2.500l7 3.500v8l-7 3.500L3 14V6zM3 6l7 3.500L17 6M10 9.500v8',
    grid: 'M3 3h6v6H3zM11 3h6v6h-6zM3 11h6v6H3zM11 11h6v6h-6z',
    scale: 'M10 3v14M6.500 17h7M4 6h12M1.500 12L4 6l2.500 6zM13.500 12L16 6l2.500 6z',
    phone: 'M5.500 2h9v16h-9zM8.500 15.500h3',
    nosig: 'M2.500 8c4.500-4 10.500-4 15 0M5.500 11.500c3-2.500 6-2.500 9 0M9 15.500h2M4 17L16 3',
    shield: 'M10 2.500l6.500 2.500v5c0 4-3 6.500-6.500 7.500-3.500-1-6.500-3.500-6.500-7.500V5zM7.500 9h5v4h-5zM8.500 9V7.500h3V9',
    full: 'M3 7.500V3h4.500M12.500 3H17v4.500M17 12.500V17h-4.500M7.500 17H3v-4.500',
    slide: 'M7 5.500L2.500 10 7 14.500M13 5.500l4.500 4.500-4.500 4.500M2.500 10h15',
    skip: 'M4 4l6 6 6-6M4 10l6 6 6-6',
    equal: 'M4 8h12M4 12h12',
    brief: 'M2.500 6.500h15v10h-15zM7 6.500v-3h6v3M2.500 11h15',
    rocket: 'M10 2.500c3.500 2.500 4 6.500 3 10.500H7c-1-4-.5-8 3-10.500zM7 9.500L4 13v3l3-2M13 9.500l3 3.500v3l-3-2M10 15v2.500M8.500 7.500h3',
    hall: 'M2.500 7.500L10 3l7.500 4.500zM4.500 7.500V15M8.200 7.500V15M11.800 7.500V15M15.500 7.500V15M2.500 17h15',
    cap: 'M1.500 7.500L10 3.500l8.500 4-8.500 4zM5 9.500V14c3 2.500 7 2.500 10 0V9.500',
    vote: 'M3 9.500h14V17H3zM7 9.500V3h6v6.500M8.500 13h3',
    bulb: 'M7.500 13.500C2 9.500 5.500 2.500 10 2.500s8 7 2.500 11zM7.500 16h5M10 13.500V9'
  };
  /* Urutan penting: aturan pertama yang cocok dipakai */
  var R = [
    /* Menu dan kepala dasbor */
    ['.gnav a[data-r=beranda]', 'home', 't'], ['.gnav a[data-r=sesi]', 'cal', 't'], ['.gnav a[data-r=kandidat]', 'card', 't'], ['.gnav a[data-r=tim]', 'team', 't'],
    ['.gnav a[data-r=galeri]', 'pic', 't'], ['.gnav a[data-r=hasil]', 'bars', 't'], ['.gnav a[data-r=laporan]', 'doc', 't'], ['.gnav a[data-r=audit]', 'hist', 't'],
    ['.gnav a[data-r=pengaturan]', 'set', 't'], ['.gnav a.out', 'door', 't'],
    ['.bnav a[href="#beranda"]', 'home', 'o'], ['.bnav a[href="#sesi"]', 'cal', 'o'], ['.bnav a[href="#hasil"]', 'bars', 'o'], ['.bnav a[href="#tim"]', 'team', 'o'], ['.bnav [data-more]', 'grid', 'o'],
    ['#notif', 'bell', 'n'], ['.card .ph .link', 'next', 'o'],
    /* Tombol halaman dasbor */
    ['#newBtn,.phead [data-act=new]', 'plus', 'o'], ['.phead [data-act=addc],.ph #addC', 'addcard', 'o'], ['.phead [data-act=imp]', 'up', 'o'], ['.phead [data-act=inv]', 'invite', 'o'],
    ['.phead [data-act=editw],#editW', 'set', 'o'], ['.phead [data-act=present]', 'screen', 'o'], ['[data-act=audx],.mini[data-dl]', 'down', 'o'], ['.phead [data-gask]', 'link', 'o'],
    ['.mini[data-invs],.mini[data-act=adda]', 'invite', 'o'], ['.mini[data-act=addv]', 'eye', 'o'], ['.mini[data-code]', 'qr', 'o'],
    ['.mini[data-tg].pri', 'play', 'o'], ['.mini[data-tg]', 'pause', 'o'], ['.mini[data-to=on]', 'play', 'o'], ['.mini[data-to=pause]', 'pause', 'o'], ['.mini[data-to=closed]', 'stop', 'o'], ['.mini[data-to=final]', 'lock', 'o'],
    ['.mini[data-rm]', 'bell', 'o'], ['.mini[data-ra]', 'bell', 't'], ['.sact [data-k=del]', 'trash', 'o'], ['.sact [data-k=ord]', 'rows', 'o'], ['.sact [data-k=dup]', 'copy', 'o'], ['.sact [data-k=edit]', 'pen', 'o'], ['.sact [data-k=sch]', 'cal', 'o'], ['.sact [data-k=rep]', 'doc', 'o'], ['.klock', 'lock', 'o'], ['.mini[data-resend]', 'again', 'o'], ['.mini[data-da],.mini[data-kk],.mini[data-rk]', 'out1', 'o'], ['.mini[data-tk]', 'rows', 'o'], ['.mini[data-ars]', 'undo', 'o'],
    ['.mini[data-cp],.mini[data-ce]', 'copy', 'o'], ['.mini[data-c],[data-pubc],[data-cl]', 'link', 'o'],
    ['[data-sv=tabel]', 'rows', 'o'], ['[data-sv=papan]', 'cols', 'o'], ['[data-pm=rank]', 'bars', 'o'], ['[data-pm=stage]', 'person', 'o'],
    ['[data-vis=priv]', 'lock', 't'], ['[data-vis=live]', 'eye', 't'], ['[data-vis=final]', 'cup', 't'],
    ['[data-act=sreset]', 'undo', 'o'], ['[data-act=ssave]', 'save', 'o'],
    ['.rinci .mf [data-del]', 'trash', 'o'], ['.rinci .mf [data-pl]', 'link', 'o'], ['.rinci .mf [data-ed]', 'pen', 'o'], ['.rinci .mf label.btn', 'photo', 'o'],
    ['label[for=cFile]', 'photo', 'o'], ['#cRm', 'trash', 'o'],
    /* Status: nama statusnya ada di saringan di atas tabel */
    ['.fchip[data-f=on]', 'play', 't'], ['.fchip[data-f=draft]', 'pen', 't'], ['.fchip[data-f=pause]', 'pause', 't'], ['.fchip[data-f=closed]', 'stop', 't'], ['.fchip[data-f=final]', 'lock', 't'],
    ['.fchip[data-ty=person]', 'person', 't'], ['.fchip[data-ty=company]', 'firm', 't'], ['.fchip[data-ty=project]', 'flag', 't'], ['.fchip[data-ty=product]', 'box', 't'], ['.fchip[data-ty=other]', 'team', 't'],
    ['.fchip[data-af=score]', 'pen', 't'], ['.fchip[data-af=submit]', 'send', 't'], ['.fchip[data-af=perm]', 'person', 't'], ['.fchip[data-af=session]', 'cal', 't'], ['.fchip[data-af=final]', 'lock', 't'],
    ['.ttag.tg-score', 'pen', 'o'], ['.ttag.tg-submit', 'send', 'o'], ['.ttag.tg-perm', 'person', 'o'], ['.ttag.tg-session', 'cal', 'o'], ['.ttag.tg-final', 'lock', 'o'],
    ['.stat[data-tf=all] .num', 'team', 't'], ['.stat[data-tf=acc] .num', 'enter', 't'], ['.stat[data-tf=sent] .num', 'send', 't'], ['.stat[data-tf=exp] .num', 'late', 't'],
    ['.kh .p-on', 'play', 't'], ['.kh .p-draft', 'pen', 't'], ['.kh .p-pause', 'pause', 't'], ['.kh .p-closed', 'stop', 't'], ['.kh .p-final', 'lock', 't'],
    ['.tbl .p-on,#sesi .p-on,.rns .p-on', 'play', 'o'], ['.tbl .p-draft,.rns .p-draft', 'pen', 'o'], ['.tbl .p-pause,.rns .p-pause', 'pause', 'o'], ['.tbl .p-closed,.rns .p-closed', 'stop', 'o'], ['.tbl .p-final,.rns .p-final', 'lock', 'o'],
    ['.tbl .p-acc,.rnk .p-acc', 'enter', 'o'], ['.tbl .p-sent,.staff .p-sent,.rnk .p-sent', 'send', 'o'], ['.tbl .p-exp,.staff .p-exp,.rnk .p-exp', 'late', 'o'],
    ['.toolbar .badge-prov', 'wait', 't'], ['.toolbar .badge-final', 'lock', 't'],
    ['.xfilt [data-k=final]', 'lock', 'o'], ['.xfilt [data-k=draf]', 'pen', 'o'], ['.xfilt [data-k=revisi]', 'unlock', 'o'], ['.xfilt [data-k=tertunda]', 'cloud', 'o'], ['.xfilt [data-k=ditolak]', 'stopsign', 'o'],
    /* Aplikasi penilai */
    ['a.back', 'back', 'o'], ['#bJoin', 'next', 'o'], ['[data-act=scan]', 'qr', 'o'], ['[data-act=draft]', 'save', 'o'], ['.dock [data-act=revise],.dock a.ghost[href^="#nilai/"]', 'pen', 'o'],
    ['.dock [data-act=send]', 'send', 't'], ['.dock [data-act=now]', 'send', 't'], ['.dock a.btn.text[href^="#sesi/"]', 'rows', 'o'], ['#view>a.btn.ghost[href="#gabung"]', 'plus', 'o'],
    ['.card.obj .s-sent', 'send', 'o'], ['.card.obj .s-locked', 'lock', 'o'], ['.card.obj .s-draft', 'pen', 'o'], ['.card.obj .s-new', 'next', 'o'],
    ['.card.ses .e-active', 'play', 'o'], ['.card.ses .e-finalized', 'lock', 'o'], ['.card.ses .e-paused', 'pause', 'o'], ['.card.ses .e-closed', 'stop', 'o'],
    /* Hasil, panduan, masuk, bilah simulasi, toolkit */
    ['[data-full]', 'full', 'o'], ['.btn.home', 'home', 'o'], ['.cxsim .re:not([data-ask])', 'again', 'o'],
    ['.eye[data-on="1"]', 'eyeoff', 'o'], ['.eye', 'eye', 'o'],
    ['.cxa-btn[data-a=copyN],.cxa-btn[data-a=copyA],.cxa-btn[data-a=copyU]', 'copy', 'o'], ['.cxa-btn[data-a=csv]', 'down', 'o'], ['.cxa-btn[data-a=clear],.cxa-btn[data-a=tReset],.cxa-btn[data-a=aRedo]', 'again', 'o'],
    ['.cxa-btn[data-a=aBack]', 'undo', 'o'], ['.cxa-btn[data-a=tFull]', 'full', 'o'], ['.cxa-btn[data-a=addP]', 'invite', 'o'], ['.cxa-btn[data-a=tNext]', 'next', 'o'], ['.cxa-btn.p[data-a=toUndi],.cxa-btn[data-a=toUndi]', 'pen', 'o']
  ];
  function wrap(d, s) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="' + s + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  var svg = function (k) { return wrap(G[k], 'currentColor').replace('<svg ', '<svg class="sym" '); };

  var css = '';
  Object.keys(G).forEach(function (k) { css += '[data-sy=' + k + ']{--sy:url("data:image/svg+xml,' + encodeURIComponent(wrap(G[k], '#000')) + '")}'; });
  css += '[data-sy]::before{content:""!important;display:inline-block!important;position:static!important;flex:none;width:var(--sz,17px)!important;height:var(--sz,17px)!important;margin:0!important;border:0!important;border-radius:0!important;transform:none!important;box-shadow:none!important;vertical-align:-.25em;background:currentColor!important;-webkit-mask:var(--sy) center/contain no-repeat;mask:var(--sy) center/contain no-repeat}' +
    '[data-sm=o]{display:inline-flex!important;align-items:center;justify-content:center;gap:0!important;font-size:0!important;letter-spacing:0!important}' +
    '[data-sm=o] *{font-size:0!important}[data-sm=o][hidden],[data-sm=t][hidden]{display:none!important}' +
    '[data-sm=t]:not(.num){display:inline-flex;align-items:center;gap:7px}[data-sm=t].num::before{margin-right:7px!important}' +
    '.sym{width:20px;height:20px;flex:none}' +
    '#cxtip{position:fixed;inset:auto;margin:0;border:1px solid rgba(143,180,255,.35);padding:6px 10px;border-radius:8px;background:#101a33;color:#fff;font:500 12px/1.35 Inter,sans-serif;letter-spacing:0;max-width:min(260px,calc(100vw - 16px));width:max-content;pointer-events:none;box-shadow:0 8px 24px rgba(0,0,0,.45);z-index:99}' +
    '@media print{#cxtip{display:none!important}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* Pasang simbol. Penanda milik templat (tanpa _sy) tidak pernah diubah */
  var had = [];
  function run() {
    var now = [], seen = new Set();
    R.forEach(function (r) {
      document.querySelectorAll(r[0]).forEach(function (e) {
        if (seen.has(e)) return; seen.add(e); now.push(e);
        if (e.dataset.sy !== r[1]) e.dataset.sy = r[1];
        if (e.dataset.sm !== r[2]) e.dataset.sm = r[2];
      });
    });
    had.forEach(function (e) { if (!seen.has(e)) { delete e.dataset.sy; delete e.dataset.sm; } });
    had = now;
  }

  /* Label kecil */
  var tip = null, cur = null, tm = 0;
  function hide() { clearTimeout(tm); cur = null; if (tip) { if (tip.hidePopover) { try { tip.hidePopover(); } catch (e) {} } tip.style.display = 'none'; } }
  function text(e) { return (e.dataset.tip || e.textContent || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim(); }
  function show(e) {
    var s = text(e); if (!s) return;
    if (!tip) { tip = document.createElement('div'); tip.id = 'cxtip'; tip.setAttribute('aria-hidden', 'true'); if ('popover' in tip) tip.setAttribute('popover', 'manual'); document.body.appendChild(tip); }
    hide(); cur = e; tip.textContent = s; tip.style.display = 'block'; if (tip.showPopover) { try { tip.showPopover(); } catch (x) {} }
    var r = e.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
    tip.style.top = (r.top - h - 8 < 8 ? r.bottom + 8 : r.top - h - 8) + 'px';
  }
  var S = '[data-sm=o],[data-tip]', at = function (e) { return e.target.closest ? e.target.closest(S) : null; };
  document.addEventListener('pointerover', function (e) { if (e.pointerType === 'touch') return; var t = at(e); if (t === cur) return; if (t) show(t); else hide(); });
  document.addEventListener('pointerdown', function (e) { var t = at(e); if (e.pointerType === 'touch' && t) { show(t); tm = setTimeout(hide, 1600); } else hide(); });
  document.addEventListener('focusin', function (e) { var t = at(e); if (t && t.matches(':focus-visible')) show(t); });
  document.addEventListener('focusout', hide);
  addEventListener('scroll', hide, true);

  function start(root) {
    run();
    new MutationObserver(function (l) {
      if (cur && !cur.isConnected) hide();
      if (l.some(function (m) { return m.target !== tip && (m.type === 'attributes' || m.target !== document.body || m.addedNodes[0] !== tip); })) run();
    }).observe(root && root.nodeType === 1 ? root : document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-on', 'data-ask'] });
  }
  /* Halaman depan memasang simbolnya sendiri, jadi tidak perlu diamati terus-menerus */
  if (!window.CXSIMBOL_DIAM) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { start(); }); else start(); }
  return { svg: svg, run: run, hide: hide, watch: start };
})();
