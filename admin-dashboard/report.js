/* chooseX laporan PDF: dibuat langsung di browser, tanpa server dan tanpa pustaka luar.
   Teks tetap bisa dipilih dan dicari. window.CXreport.pdf(d) menerima data siap cetak dan mengembalikan Blob. */
{
const W=595.28,H=841.89,M=44,CW=W-M*2;
const INK='0a0f1c',MUTE='566074',BLUE='2458e6',LINE='dfe5f0',SOFT='f3f6fc',NIGHT='080d18';

/* Lebar huruf Helvetica (kode 32 sampai 126) untuk mengukur teks */
const REG='278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584'.split(' ').map(Number);
const BLD='278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584'.split(' ').map(Number);
const base=c=>c.normalize('NFD')[0];
/* Huruf di luar Latin diganti agar berkas tetap sah */
const clean=s=>[...String(s).replace(/\u2192/g,'>').replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/[\u2013\u2014\u2212]/g,'-').replace(/\s+/g,' ').normalize('NFC')]
  .map(c=>{const n=c.charCodeAt(0);if((n>=32&&n<127)||(n>=192&&n<256))return c;const b=base(c),k=b.charCodeAt(0);return b.length===1&&k>=32&&k<127?b:'?'}).join('');
const width=(s,z,b)=>[...s].reduce((a,c)=>{let k=c.charCodeAt(0);if(k>126)k=base(c).charCodeAt(0);return a+((b?BLD:REG)[k-32]||556)},0)*z/1000;
const wrap=(s,z,b,max)=>{const out=[];let l='';
  for(let w of clean(s).split(' ')){
    while(width(w,z,b)>max){let k=w.length;while(k>1&&width(w.slice(0,k),z,b)>max)k--;if(l){out.push(l);l=''}out.push(w.slice(0,k));w=w.slice(k)}
    const n=l?l+' '+w:w;if(width(n,z,b)>max){out.push(l);l=w}else l=n}
  if(l||!out.length)out.push(l);return out};
const f=n=>String(+n.toFixed(2)),rgb=h=>[0,2,4].map(i=>f(parseInt(h.slice(i,i+2),16)/255)).join(' ');
const hex=s=>'<'+[...s].map(c=>c.charCodeAt(0).toString(16).padStart(2,'0')).join('')+'>';

const logo=()=>new Promise(ok=>{const src=document.querySelector('.brand img'),im=new Image();
  im.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=144;const g=c.getContext('2d');g.fillStyle='#'+NIGHT;g.fillRect(0,0,144,144);g.drawImage(im,0,0,144,144);ok(atob(c.toDataURL('image/jpeg',.92).split(',')[1]))}catch(e){ok('')}};
  im.onerror=()=>ok('');src?im.src=src.src:ok('')});

async function pdf(d){
  const L=d.l,img=await logo(),pages=[];let p,y;
  const rect=(x,t,w,h,c)=>p.push(`${rgb(c)} rg ${f(x)} ${f(H-t-h)} ${f(w)} ${f(h)} re f`);
  const text=(x,t,s,z,o={})=>{s=clean(s);const w=width(s,z,o.b);if(o.a==='r')x-=w;else if(o.a==='c')x-=w/2;
    p.push(`BT /${o.b?'F2':'F1'} ${z} Tf ${rgb(o.c||INK)} rg ${f(x)} ${f(H-t)} Td ${hex(s)} Tj ET`)};
  const page=()=>{p=[];pages.push(p);
    if(pages.length===1){rect(0,0,W,92,NIGHT);if(img)p.push(`q 40 0 0 40 ${M} ${f(H-66)} cm /Im Do Q`);
      text(M+(img?52:0),52,'chooseX',20,{b:1,c:'ffffff'});text(W-M,43,L.title,12,{b:1,c:'ffffff',a:'r'});text(W-M,59,d.org,9,{c:'b9c6e0',a:'r'});y=92}
    else{text(M,40,d.name,9,{b:1});text(W-M,40,'chooseX',9,{c:MUTE,a:'r'});rect(M,50,CW,.8,LINE);y=68}};
  const need=h=>{if(y+h>H-64){page();return true}return false};
  const h2=(s,h=70)=>{need(h);y+=30;text(M,y,s,13,{b:1});y+=12};

  /* Tabel: kolom {h, w (bagian lebar), a (rata), b (tebal)}. Judul kolom diulang di halaman baru */
  const table=(cols,rows)=>{const tw=cols.reduce((a,c)=>a+c.w,0);let x=M;cols.forEach(c=>{c.x=x;c.pw=c.w/tw*CW;x+=c.pw});
    const at=c=>c.a==='r'?c.x+c.pw-8:c.a==='c'?c.x+c.pw/2:c.x+8;
    const head=()=>{const ls=cols.map(c=>wrap(c.h,8,1,c.pw-10)),h=Math.max(...ls.map(l=>l.length))*10+12;rect(M,y,CW,h,SOFT);
      cols.forEach((c,i)=>ls[i].forEach((l,k)=>text(at(c),y+15+k*10,l,8,{b:1,c:MUTE,a:c.a})));y+=h};
    need(60);head();
    rows.forEach(r=>{const ls=r.map((v,i)=>wrap(v,9.5,cols[i].b,cols[i].pw-14)),h=Math.max(...ls.map(l=>l.length))*12+13;
      if(need(h))head();
      ls.forEach((l,i)=>l.forEach((s,k)=>text(at(cols[i]),y+17+k*12,s,9.5,{b:cols[i].b,c:cols[i].c,a:cols[i].a})));
      y+=h;rect(M,y-.6,CW,.6,LINE)})};

  page();
  y+=40;wrap(d.name,22,1,CW).forEach((l,i)=>{if(i)y+=26;text(M,y,l,22,{b:1})});
  y+=18;text(M,y,d.sub,10,{c:MUTE});y+=16;
  {const s=clean(d.badge),w=width(s,9,1)+20;rect(M,y,w,20,d.final?'e4ecff':'fff1cf');text(M+10,y+13.5,s,9,{b:1,c:d.final?BLUE:'7a5200'});
   if(!d.final)text(M+w+10,y+13.5,L.provNote,9,{c:MUTE});y+=20}

  if(d.prog){h2(L.prog);const g=12,w=(CW-g*2)/3;need(66);
    d.prog.forEach(([n,a,b],i)=>{const x=M+i*(w+g);rect(x,y,w,58,SOFT);text(x+12,y+18,n,8.5,{c:MUTE});text(x+12,y+38,`${a} ${L.of} ${b}`,14,{b:1});
      rect(x+12,y+46,w-24,4,LINE);if(b&&a)rect(x+12,y+46,(w-24)*Math.min(1,a/b),4,BLUE)});y+=58}
  if(d.rank){h2(L.rank,90);d.rank.rows.length?table(d.rank.cols,d.rank.rows):(y+=8,text(M,y+6,L.none,10,{c:MUTE}),y+=14)}
  if(d.score){h2(L.score,90);d.score.rows.length?table(d.score.cols,d.score.rows):(y+=8,text(M,y+6,L.none,10,{c:MUTE}),y+=14)}
  if(d.crit){h2(L.crit,Math.min(600,80+d.crit.rows.length*26));table(d.crit.cols,d.crit.rows)}
  if(d.audit){h2(L.audit,90);d.audit.rows.length?table(d.audit.cols,d.audit.rows):(y+=8,text(M,y+6,L.noAudit,10,{c:MUTE}),y+=14)}
  h2(L.rules,60+d.rules.length*26);d.rules.forEach(r=>wrap(r,9,0,CW).forEach((l,i,a)=>{need(14);y+=i?12:15;text(M,y,l,9,{c:MUTE})}));

  pages.forEach((q,i)=>{p=q;rect(M,H-44,CW,.8,LINE);text(M,H-28,d.made,8,{c:MUTE});text(W-M,H-28,L.page(i+1,pages.length),8,{c:MUTE,a:'r'})});

  /* Susun berkas PDF: setiap karakter = satu byte */
  const obj=[],add=s=>obj.push(s),n=pages.length,first=img?7:6;
  add('<< /Type /Catalog /Pages 2 0 R >>');
  add(`<< /Type /Pages /Count ${n} /Kids [${pages.map((_,i)=>`${first+i*2} 0 R`).join(' ')}] >>`);
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  add(`<< /Title ${hex(clean(`${L.title} ${d.name}`))} /Producer (chooseX) >>`);
  if(img)add(`<< /Type /XObject /Subtype /Image /Width 144 /Height 144 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.length} >>\nstream\n${img}\nendstream`);
  pages.forEach((q,i)=>{const s=q.join('\n');
    add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>${img?' /XObject << /Im 6 0 R >>':''} >> /Contents ${first+i*2+1} 0 R >>`);
    add(`<< /Length ${s.length} >>\nstream\n${s}\nendstream`)});
  let out='%PDF-1.4\n%\xe2\xe3\xcf\xd3\n';const off=[];
  obj.forEach((o,i)=>{off.push(out.length);out+=`${i+1} 0 obj\n${o}\nendobj\n`});
  const xr=out.length;out+=`xref\n0 ${obj.length+1}\n0000000000 65535 f \n${off.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<< /Size ${obj.length+1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${xr}\n%%EOF`;
  return new Blob([Uint8Array.from(out,c=>c.charCodeAt(0)&255)],{type:'application/pdf'});
}
window.CXreport={pdf};
}
