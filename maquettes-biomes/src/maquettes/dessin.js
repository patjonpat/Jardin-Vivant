// MAQUETTES DES BIOMES · 5. LE DESSIN : ce qu'on voit ; il lit l'état sans le changer.
// La carte du monde (paintWorld), les plantes des maquettes, les cercles de chaleur, la braise, les feux follets, le volcan,
// les radeaux, les bulles, les flammes-pétales, les évents, et les modèles de la Tisseuse (drawTisV).
// ---------- la carte du monde ----------
function paintWorld(cv){ const W0=MAP.w, S=4, g=cv.getContext("2d"); cv.width=cv.height=N*S;
  const img=g.createImageData(N,N), D=img.data;
  for(let i=0;i<N*N;i++){ const c=i%N, r=i/N|0, a=W0.alt[i], b=WBK[W0.bio[i]];
    let col;
    if(MAP.view==="bio"){ col=(MAP.night?WB[b].nt:WB[b].col).slice();
      const sh=(W0.alt[Math.max(0,i-N-1)]-W0.alt[Math.min(N*N-1,i+N+1)])*9;   // l'ombrage du relief, lumière du nord-ouest
      const f=b==="mer"?.3:1; for(let k=0;k<3;k++) col[k]+=sh*60*f;
      if(b==="tenebres"){ const k=sm(.6,.95,W0.rid[i]); for(let q=0;q<3;q++) col[q]*=1-.3*k; }   // le fond des plis, plus noir
      if(b==="mer") for(let q=0;q<3;q++) col[q]*=.8+.4*a/.24; }
    else { const v=MAP.view==="alt"?a:MAP.view==="tmp"?W0.tmp[i]:MAP.view==="hum"?W0.hum[i]:MAP.view==="rug"?W0.rug[i]*1.6:W0.soil[i], x=Math.max(0,Math.min(1,v));
      const pal=MAP.view==="tmp"?[[70,110,210],[240,230,200],[220,80,50]]:MAP.view==="hum"?[[214,180,120],[230,230,220],[50,110,170]]:MAP.view==="rug"?[[235,230,220],[120,110,130],[20,20,40]]:MAP.view==="soil"?[[150,140,140],[200,190,150],[70,140,60]]:[[40,90,60],[200,190,150],[250,250,250]];
      const p=x<.5?pal[0].map((q,k)=>q+(pal[1][k]-q)*x*2):pal[1].map((q,k)=>q+(pal[2][k]-q)*(x-.5)*2); col=p; }
    if(MAP.fog){ const d=Math.hypot(c+.5-TX,r+.5-TY); if(d>18){ const k=sm(18,22,d); col=col.map(q=>q*(1-k)+(MAP.night?24:214)*k); } }
    D[i*4]=col[0]; D[i*4+1]=col[1]; D[i*4+2]=col[2]; D[i*4+3]=255; }
  const tmpC=document.createElement("canvas"); tmpC.width=tmpC.height=N; tmpC.getContext("2d").putImageData(img,0,0);
  g.imageSmoothingEnabled=true; g.imageSmoothingQuality="high"; g.drawImage(tmpC,0,0,N*S,N*S);
  // le grain du papier
  const Rr=rng(MAP.seed); g.globalAlpha=MAP.night?.05:.07; for(let k=0;k<5000;k++){ g.fillStyle=Rr()<.5?"#000":"#fff"; g.fillRect(Rr()*N*S,Rr()*N*S,1.4,1.4); } g.globalAlpha=1;
  if(MAP.view==="bio"){
    // les plis des Ténèbres : des traits sombres qui suivent les crêtes du relief
    g.strokeStyle=MAP.night?"rgba(120,220,255,.28)":"rgba(30,30,44,.32)"; g.lineWidth=.9; g.beginPath();
    for(let i=0;i<N*N;i++){ if(WBK[W0.bio[i]]!=="tenebres"||W0.rid[i]<.86) continue; if(MAP.fog&&Math.hypot(i%N+.5-TX,(i/N|0)+.5-TY)>18) continue; const x=(i%N+.5)*S, y=((i/N|0)+.5)*S, a=Math.atan2(W0.alt[i+1]-W0.alt[i-1],W0.alt[i+N]-W0.alt[i-N]);
      g.moveTo(x-Math.cos(a)*S*.9,y-Math.sin(a)*S*.9); g.lineTo(x+Math.cos(a)*S*.9,y+Math.sin(a)*S*.9); }
    g.stroke();
    // les noms des régions, au centre des plus grandes
    if(!MAP.fog){ const seen=new Uint8Array(N*N), lab=[];
      for(let i=0;i<N*N;i++){ if(seen[i]) continue; const b=W0.bio[i], q=[i], cells=[]; seen[i]=1;
        while(q.length){ const j=q.pop(); cells.push(j); const c=j%N, r=j/N|0; for(const [dc,dr] of [[1,0],[-1,0],[0,1],[0,-1]]){ const cc=c+dc, rr=r+dr; if(cc<0||rr<0||cc>=N||rr>=N) continue; const k=rr*N+cc; if(!seen[k]&&W0.bio[k]===b){ seen[k]=1; q.push(k); } } }
        if(cells.length>260&&WBK[b]!=="mer"&&WBK[b]!=="prairie"&&WBK[b]!=="nues"){ let sx=0,sy=0; cells.forEach(j=>{ sx+=j%N; sy+=j/N|0; }); sx/=cells.length; sy/=cells.length;
          let best=cells[0], bd=1e9; cells.forEach(j=>{ const dd=Math.hypot(j%N-sx,(j/N|0)-sy); if(dd<bd){ bd=dd; best=j; } }); lab.push([best%N,best/N|0,WB[WBK[b]].n]); } }
      g.font="italic 15px Georgia,serif"; g.textAlign="center";
      lab.forEach(([c,r,n])=>{ const x=(c+.5)*S, y=(r+.5)*S, w=g.measureText(n).width+12; g.fillStyle=MAP.night?"rgba(10,16,30,.72)":"rgba(255,250,238,.78)"; g.beginPath(); g.roundRect(x-w/2,y-11,w,20,10); g.fill(); g.fillStyle=MAP.night?"#cfeedd":"#3b2a1c"; g.fillText(n,x,y+4); }); }
  }
  // la racine curieuse : elle part de l'arbre, sort de ce qu'il connaît, et peine à l'entrée du premier pli
  if(W0.path.length){ g.lineCap="round"; g.lineJoin="round"; const P=W0.path, n=P.length;
    for(let k=1;k<n;k++){ const f=k/n; g.strokeStyle=MAP.night?`rgba(150,235,255,${.95-.5*f})`:`rgba(92,58,30,${.95-.5*f})`; g.lineWidth=(3.2-2*f); g.beginPath(); g.moveTo(P[k-1][0]*S,P[k-1][1]*S); g.lineTo(P[k][0]*S,P[k][1]*S); g.stroke(); }
    const [lx,ly]=P[n-1]; g.strokeStyle=MAP.night?"#ff8fe0":"#b0402a"; g.lineWidth=2; g.setLineDash([3,3]); g.beginPath(); g.arc(lx*S,ly*S,13,0,7); g.stroke(); g.setLineDash([]);
    g.font="italic 14px Georgia,serif"; g.textAlign="left"; const txt="ici, une racine curieuse se perd", tw=g.measureText(txt).width+12, bx=Math.min(N*S-tw-4,lx*S+16), by=ly*S-22;
    g.fillStyle=MAP.night?"rgba(10,16,30,.85)":"rgba(255,250,238,.9)"; g.beginPath(); g.roundRect(bx,by,tw,20,10); g.fill(); g.fillStyle=MAP.night?"#ffd0f0":"#7a2e1c"; g.fillText(txt,bx+6,by+14); }
  // l'arbre
  const x=TX*S, y=TY*S; g.fillStyle=MAP.night?"#9ff0c8":"#3d6b2a"; g.beginPath(); g.arc(x,y-6,9,0,7); g.fill(); g.fillStyle=MAP.night?"#5aa08a":"#6b4526"; g.fillRect(x-2,y-2,4,9);
  g.font="italic 14px Georgia,serif"; g.textAlign="center"; g.fillStyle=MAP.night?"#cfeedd":"#3b2a1c"; g.fillText("l'arbre",x,y+22);
}

// ---------- les Ténèbres ----------
// les dessins : la Perlière, et ce que l'Héliante a reçu de limon
const _drawPlant=drawPlant; drawPlant=function(sp,g,x,y,t,ph,L){ if(sp!=="per") return _drawPlant(sp,g,x,y,t,ph,L);
  const s=C*(.5+.5*g), neon=L<.5, open=.5+.5*Math.sin(t*.6+ph);
  ctx.save(); ctx.translate(x,y);
  ctx.fillStyle=neon?"#2a2440":"#3a3050"; ctx.strokeStyle=neon?"#8f84d8":"#1e1830"; ctx.lineWidth=Math.max(1,C*.015);
  for(const k of [-1,1]){ ctx.beginPath(); ctx.moveTo(0,-s*.05); ctx.bezierCurveTo(k*s*.42,-s*.02,k*s*.46,-s*(.36+.08*open),k*s*.08,-s*(.5+.06*open)); ctx.quadraticCurveTo(k*s*.18,-s*.2,0,-s*.05); ctx.fill(); ctx.stroke(); }
  const py=-s*.24; glow(0,py,s*.3,"170,200,255",neon?.5:.25); ctx.fillStyle="#d8dcf4"; ctx.beginPath(); ctx.arc(0,py,s*.08,0,7); ctx.fill(); ctx.fillStyle="rgba(255,255,255,.9)"; ctx.beginPath(); ctx.arc(-s*.025,py-s*.03,s*.025,0,7); ctx.fill();
  ctx.restore(); };
const _cell=drawPlantCell; drawPlantCell=function(c,i,x,y,L,t){ CURC=c; _cell(c,i,x,y,L,t); CURC=null; if(c.sp!=="hel"||c.g<1) return;
  const f=c.lim||0; ctx.save(); ctx.strokeStyle="rgba(106,90,134,.35)"; ctx.lineWidth=Math.max(2,C*.05); ctx.beginPath(); ctx.arc(x+C*.18,y+C*.8,C*.08,0,7); ctx.stroke();
  if(f>0){ ctx.strokeStyle="#8f7cc0"; ctx.beginPath(); ctx.arc(x+C*.18,y+C*.8,C*.08,-Math.PI/2,-Math.PI/2+f*6.283); ctx.stroke(); } ctx.restore(); };
// une clairière se voit : un halo doré au sol, au-dessus des auras
const _auras=drawAuras; drawAuras=function(L,t,vis){ _auras(L,t,vis); if(C<LOD_C) return; ctx.save();
  for(const i of vis){ if(!clair(i)) continue; const {x,y}=cellXY(i); ctx.fillStyle=L<.5?"rgba(255,220,150,.07)":"rgba(255,230,170,.12)"; ctx.fillRect(x,y,C,C); }
  ctx.restore(); };
const _cellP=drawPlantCell; drawPlantCell=function(c,i,x,y,L,t){ if(!c.waitLim||C<LOD_C) return _cellP(c,i,x,y,L,t);
  const bx=x+C/2, by=y+C*.86; ctx.save(); ctx.translate(bx,by); ctx.rotate(.18+.03*Math.sin(t*.4)); ctx.scale(.9,.72); ctx.translate(-bx,-by); _cellP(c,i,x,y,L,t); ctx.restore();
  ctx.save(); ctx.strokeStyle="rgba(143,124,192,.75)"; ctx.setLineDash([3,3]); ctx.lineWidth=Math.max(1.5,C*.03); ctx.beginPath(); ctx.arc(x+C*.18,y+C*.8,C*.08,0,7); ctx.stroke(); ctx.restore(); };
// les dessins : une silhouette propre à chacune, posée sur sa base (x,y), à la taille s
let CURC=null;   // la case qu'on dessine (pour les plantes dont l'allure dépend de leur état)
function drawFlore(sp,g,x,y,t,ph,L){ const s=C*.92*(.45+.55*g)*({rgl:1.3,spg:1.3,cou:1.25,tbr:1.25,rds:1.3,fum:1.15}[sp]||1), neon=L<.5; ctx.save(); ctx.translate(x,y); ctx.lineCap="round"; ctx.lineJoin="round";
  if(sp==="fum"){   // trompettes de lichen sur une pierre, qui fument
    ctx.fillStyle=neon?"#3a3436":"#8a8078"; ctx.beginPath(); ctx.ellipse(0,-s*.06,s*.34,s*.1,0,0,7); ctx.fill();
    [[-.2,.3,-.15],[-.05,.46,.05],[.13,.36,.2],[.25,.22,.35]].forEach(([dx,h,a],k)=>{ const bx=dx*s, by=-s*.1, tx=bx+Math.sin(a)*s*h, ty=by-Math.cos(a)*s*h;
      ctx.strokeStyle=neon?"#c89a30":"#d9b44a"; ctx.lineWidth=s*.05; ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(tx,ty); ctx.stroke();
      ctx.fillStyle=neon?"#ffb040":"#f2d64a"; ctx.strokeStyle=neon?"#ff8a20":"#b08a20"; ctx.lineWidth=Math.max(1,s*.012); ctx.beginPath(); ctx.ellipse(tx,ty,s*.075,s*.03,a,0,7); ctx.fill(); ctx.stroke();
      ctx.fillStyle=neon?"#ff6a10":"#7a5a10"; ctx.beginPath(); ctx.ellipse(tx,ty,s*.04,s*.014,a,0,7); ctx.fill();
      if(neon) glow(tx,ty,s*.12,"255,140,40",.4);
      for(let q=0;q<2;q++){ const f=(t*.3+k*.27+q*.5)%1; ctx.strokeStyle=`rgba(${neon?"255,200,150":"255,255,255"},${.5*(1-f)})`; ctx.lineWidth=s*(.02+.03*f); ctx.beginPath(); ctx.moveTo(tx,ty); ctx.quadraticCurveTo(tx+Math.sin(t+k)*s*.08,ty-s*.18*f,tx+Math.sin(t*1.3+k+q)*s*.1,ty-s*.35*f-s*.04); ctx.stroke(); } }); }
  else if(sp==="gvn"){   // une étoile de glace à six pétales sur une tige de verre
    const hy=-s*.78, sw=Math.sin(t*.8+ph)*s*.02;
    ctx.strokeStyle=neon?"rgba(150,230,255,.8)":"rgba(140,190,220,.9)"; ctx.lineWidth=s*.025; ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(-s*.04,-s*.4,sw,hy); ctx.stroke();
    for(const [k,yy] of [[-1,-.25],[1,-.42]]){ ctx.beginPath(); ctx.moveTo(-s*.01,yy*s); ctx.lineTo(k*s*.14,yy*s-s*.08); ctx.moveTo(k*s*.07,yy*s-s*.04); ctx.lineTo(k*s*.07,yy*s-s*.1); ctx.stroke(); }
    if(neon) glow(sw,hy,s*.35,"140,220,255",.45);
    for(let k=0;k<6;k++){ const a=k*Math.PI/3+t*.05; ctx.save(); ctx.translate(sw,hy); ctx.rotate(a);
      ctx.fillStyle=neon?"rgba(170,235,255,.55)":"rgba(225,245,255,.85)"; ctx.strokeStyle=neon?"#9fe8ff":"#7fb6d8"; ctx.lineWidth=Math.max(1,s*.012);
      ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(s*.06,-s*.1); ctx.lineTo(0,-s*.26); ctx.lineTo(-s*.06,-s*.1); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0,-s*.04); ctx.lineTo(0,-s*.22); ctx.moveTo(0,-s*.14); ctx.lineTo(s*.035,-s*.18); ctx.moveTo(0,-s*.14); ctx.lineTo(-s*.035,-s*.18); ctx.stroke(); ctx.restore(); }
    ctx.fillStyle="#ffffff"; ctx.beginPath(); ctx.arc(sw,hy,s*.03,0,7); ctx.fill();
    for(let k=0;k<5;k++){ const f=(t*.15+k/5)%1; ctx.fillStyle=`rgba(230,248,255,${.8*(1-f)})`; ctx.fillRect(sw+(hash(k*3+ph)-.5)*s*.6,hy+f*s*.6,Math.max(1,s*.012),Math.max(1,s*.012)); } }
  else if(sp==="frl"){   // une rosette argentée qui exhale le froid ; de petites clochettes blanches ; une haleine de givre
    const mist=ctx.createRadialGradient(0,-s*.2,0,0,-s*.2,s*.55); mist.addColorStop(0,`rgba(210,240,255,${neon?.35:.45})`); mist.addColorStop(1,"rgba(210,240,255,0)"); ctx.fillStyle=mist; ctx.beginPath(); ctx.arc(0,-s*.2,s*.55,0,7); ctx.fill();
    for(let k=0;k<9;k++){ const a=-Math.PI/2+(k-4)*.36, l=s*(.3+.08*(k%2)); ctx.save(); ctx.rotate(a+Math.PI/2); ctx.fillStyle=neon?"#7fa8c0":"#a9c6d6"; ctx.strokeStyle=neon?"#c8ecff":"#6f93a8"; ctx.lineWidth=Math.max(.8,s*.01);
      ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(s*.09,-l*.5,0,-l); ctx.quadraticCurveTo(-s*.09,-l*.5,0,0); ctx.fill(); ctx.stroke(); ctx.restore(); }
    for(const [dx,h] of [[-.12,.42],[.02,.5],[.15,.4]]){ const sx=dx*s+Math.sin(t*.9+dx*9)*s*.015, sy=-h*s; ctx.strokeStyle=neon?"#c8ecff":"#7f9fb2"; ctx.lineWidth=s*.015; ctx.beginPath(); ctx.moveTo(dx*s*.5,-s*.1); ctx.quadraticCurveTo(dx*s,-h*s*.6,sx,sy); ctx.stroke();
      ctx.fillStyle="#ffffff"; ctx.beginPath(); ctx.moveTo(sx-s*.04,sy); ctx.quadraticCurveTo(sx,sy-s*.09,sx+s*.04,sy); ctx.quadraticCurveTo(sx,sy+s*.02,sx-s*.04,sy); ctx.fill(); if(neon) glow(sx,sy,s*.1,"200,240,255",.4); }
    for(let k=0;k<6;k++){ const f=(t*.25+k/6)%1, a=k*1.05; ctx.fillStyle=`rgba(235,250,255,${.85*(1-f)})`; ctx.beginPath(); ctx.arc(Math.cos(a)*s*.45*f,-s*.45-Math.sin(a)*s*.25*f+f*s*.35,Math.max(1,s*.018),0,7); ctx.fill(); } }
  else if(sp==="vit"){   // des tiges de verre vert, les pieds dans l'acide, des coupes où perle le vitriol
    ctx.fillStyle=neon?"rgba(150,255,190,.25)":"rgba(160,230,190,.35)"; ctx.beginPath(); ctx.ellipse(0,-s*.02,s*.32,s*.07,0,0,7); ctx.fill();
    [[-.16,.55,-.2],[0,.72,0],[.15,.5,.25]].forEach(([dx,h,a],k)=>{ const bx=dx*s, tx=bx+Math.sin(a)*s*h*.5, ty=-s*h;
      ctx.strokeStyle=neon?"rgba(160,255,170,.85)":"rgba(90,160,90,.9)"; ctx.lineWidth=s*.035; ctx.beginPath(); ctx.moveTo(bx,0); ctx.quadraticCurveTo(bx+Math.sin(a)*s*.1,ty*.5,tx,ty); ctx.stroke();
      ctx.strokeStyle=neon?"rgba(220,255,200,.5)":"rgba(255,255,255,.5)"; ctx.lineWidth=s*.01; ctx.beginPath(); ctx.moveTo(bx-s*.008,-s*.05); ctx.quadraticCurveTo(bx+Math.sin(a)*s*.1-s*.008,ty*.5,tx-s*.008,ty+s*.04); ctx.stroke();
      ctx.fillStyle=neon?"rgba(140,240,170,.5)":"rgba(180,230,200,.7)"; ctx.strokeStyle=neon?"#9ff0b0":"#5a9a6a"; ctx.lineWidth=Math.max(1,s*.012);
      ctx.beginPath(); ctx.moveTo(tx-s*.09,ty-s*.06); ctx.quadraticCurveTo(tx,ty+s*.07,tx+s*.09,ty-s*.06); ctx.closePath(); ctx.fill(); ctx.stroke();
      const lv=.5+.5*Math.sin(t*.6+k*2); ctx.fillStyle=`rgba(210,240,70,${.7+.3*lv})`; ctx.beginPath(); ctx.ellipse(tx,ty-s*.045,s*.075,s*.018,0,0,7); ctx.fill(); if(neon) glow(tx,ty-s*.04,s*.12,"210,250,90",.5);
      const f=(t*.5+k*.33)%1; ctx.fillStyle=`rgba(210,240,70,${1-f})`; ctx.beginPath(); ctx.arc(tx+s*.08,ty-s*.04+f*s*.3,Math.max(1,s*.02),0,7); ctx.fill(); }); }
  else if(sp==="cal"){   // une touffe de feuilles bleu-vert, de petites pensées jaunes ; des racines qui luisent de métal
    ctx.strokeStyle=neon?"rgba(200,170,255,.6)":"rgba(140,120,150,.7)"; ctx.lineWidth=Math.max(1,s*.015); for(let k=0;k<4;k++){ ctx.beginPath(); ctx.moveTo((k-1.5)*s*.06,0); ctx.quadraticCurveTo((k-1.5)*s*.15,s*.06,(k-1.5)*s*.22,s*.03); ctx.stroke(); }
    for(let k=0;k<7;k++){ const a=-Math.PI/2+(k-3)*.42; ctx.save(); ctx.rotate(a+Math.PI/2); ctx.fillStyle=neon?"#3f7a72":"#6e9a8a"; ctx.beginPath(); ctx.ellipse(0,-s*.13,s*.05,s*.13,0,0,7); ctx.fill(); ctx.restore(); }
    [[-.16,.36],[.02,.46],[.18,.34],[-.04,.28]].forEach(([dx,h],k)=>{ const x0=dx*s+Math.sin(t*.7+k)*s*.012, y0=-h*s; ctx.strokeStyle=neon?"#5a9a80":"#5f8a64"; ctx.lineWidth=s*.014; ctx.beginPath(); ctx.moveTo(dx*s*.4,-s*.08); ctx.lineTo(x0,y0); ctx.stroke();
      for(let q=0;q<5;q++){ const a=q*Math.PI*2/5-Math.PI/2, big=q<2; ctx.fillStyle=big?(neon?"#ffe070":"#f4cf2a"):(neon?"#ffd040":"#e8b820"); ctx.beginPath(); ctx.ellipse(x0+Math.cos(a)*s*.045,y0+Math.sin(a)*s*.04,s*(big?.05:.04),s*.032,a,0,7); ctx.fill(); }
      ctx.fillStyle=neon?"#5a2a70":"#5a3a20"; ctx.beginPath(); ctx.arc(x0,y0,s*.018,0,7); ctx.fill(); if(neon) glow(x0,y0,s*.1,"255,220,90",.35); }); }
  else if(sp==="cou"){   // un dôme de rosettes coiffé de neige, une chaleur qui couve dessous
    const R=s*.36; const hg=ctx.createRadialGradient(0,-s*.02,0,0,-s*.02,R*1.1); hg.addColorStop(0,`rgba(255,140,60,${neon?.55:.35})`); hg.addColorStop(1,"rgba(255,140,60,0)"); ctx.fillStyle=hg; ctx.beginPath(); ctx.ellipse(0,-s*.02,R*1.1,s*.1,0,0,7); ctx.fill();
    ctx.fillStyle=neon?"#2f5a48":"#5d8a52"; ctx.beginPath(); ctx.moveTo(-R,0); ctx.bezierCurveTo(-R,-s*.42,R,-s*.42,R,0); ctx.closePath(); ctx.fill();
    for(let k=0;k<26;k++){ const u=hash(k*7+1)*2-1, v=hash(k*13+2), xx=u*R*.92, yy=-v*s*.3*Math.sqrt(1-u*u); ctx.fillStyle=neon?"#4f8a6e":"#7cae64"; ctx.beginPath(); ctx.arc(xx,yy,s*.035,0,7); ctx.fill(); ctx.strokeStyle=neon?"#6fb08e":"#a6cf86"; ctx.lineWidth=Math.max(.6,s*.008);
      for(let q=0;q<4;q++){ const a=q*Math.PI/2+k; ctx.beginPath(); ctx.moveTo(xx,yy); ctx.lineTo(xx+Math.cos(a)*s*.03,yy+Math.sin(a)*s*.03); ctx.stroke(); } }
    ctx.fillStyle=neon?"rgba(220,240,255,.9)":"#ffffff"; ctx.beginPath(); ctx.moveTo(-R*.7,-s*.2); ctx.bezierCurveTo(-R*.5,-s*.36,R*.5,-s*.36,R*.72,-s*.19); ctx.bezierCurveTo(R*.4,-s*.22,R*.2,-s*.17,0,-s*.21); ctx.bezierCurveTo(-R*.2,-s*.17,-R*.45,-s*.24,-R*.7,-s*.2); ctx.fill();
    ctx.fillStyle=`rgba(255,150,70,${.6+.3*Math.sin(t*1.5+ph)})`; ctx.beginPath(); ctx.ellipse(0,-s*.015,R*.6,s*.018,0,0,7); ctx.fill(); }
  else if(sp==="rgl"){   // des cercles de lichen sur la roche morte, des disques orangés
    ctx.fillStyle=neon?"#2c2c34":"#b6aea4"; ctx.beginPath(); ctx.moveTo(-s*.42,0); ctx.lineTo(-s*.36,-s*.16); ctx.lineTo(-s*.1,-s*.26); ctx.lineTo(s*.22,-s*.22); ctx.lineTo(s*.42,-s*.08); ctx.lineTo(s*.4,0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle=neon?"#1a1a22":"#8a8278"; ctx.lineWidth=Math.max(1,s*.01); ctx.beginPath(); ctx.moveTo(-s*.1,-s*.26); ctx.lineTo(-s*.04,-s*.1); ctx.lineTo(-s*.14,0); ctx.moveTo(s*.22,-s*.22); ctx.lineTo(s*.14,-s*.08); ctx.stroke();
    [[-.18,-.13,.11],[.12,-.14,.08],[.27,-.06,.05]].forEach(([dx,dy,r],k)=>{ const R=r*s*(1+.04*Math.sin(t*.4+k)); for(let q=3;q>=1;q--){ ctx.strokeStyle=neon?`rgba(140,220,170,${.25*q})`:`rgba(110,140,100,${.3*q})`; ctx.lineWidth=s*.016; ctx.beginPath(); ctx.ellipse(dx*s,dy*s,R*q/3,R*q/3*.55,0,0,7); ctx.stroke(); }
      for(let q=0;q<4;q++){ const a=q*1.7+k; ctx.fillStyle=neon?"#ff9a40":"#d97a2a"; ctx.beginPath(); ctx.ellipse(dx*s+Math.cos(a)*R*.6,dy*s+Math.sin(a)*R*.33,s*.018,s*.012,0,0,7); ctx.fill(); } }); }
  else if(sp==="slr"){   // un éventail de feuilles-miroirs qui suit le soleil et le concentre
    const sun=Math.sin(2*Math.PI*(dayT/DAY_LEN-.25))*.35, fx=sun*s*.4, fy=-s*.95;
    ctx.strokeStyle=neon?"#6a8a7a":"#7a8a5a"; ctx.lineWidth=s*.03; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,-s*.2); ctx.stroke();
    for(let k=-2;k<=2;k++){ const a=k*.42+sun, len=s*(.48-.04*Math.abs(k)), ex=Math.sin(a)*len, ey=-s*.2-Math.cos(a)*len;
      ctx.save(); ctx.translate(0,-s*.2); ctx.rotate(a); const gr=ctx.createLinearGradient(-s*.07,0,s*.07,0); gr.addColorStop(0,neon?"#4a5a6a":"#c8d2d8"); gr.addColorStop(.5,neon?"#9ab0c0":"#ffffff"); gr.addColorStop(1,neon?"#4a5a6a":"#a8b6c0");
      ctx.fillStyle=gr; ctx.strokeStyle=neon?"#6a8090":"#8a9aa6"; ctx.lineWidth=Math.max(1,s*.01); ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(s*.09,-len*.5,0,-len); ctx.quadraticCurveTo(-s*.09,-len*.5,0,0); ctx.fill(); ctx.stroke(); ctx.restore();
      if(!neon&&L>.6){ ctx.strokeStyle="rgba(255,236,150,.35)"; ctx.lineWidth=Math.max(1,s*.008); ctx.beginPath(); ctx.moveTo(ex*.7,-s*.2+(ey+s*.2)*.7); ctx.lineTo(fx,fy); ctx.stroke(); } }
    const lit=L>.6?1:L>.35?.4:.15; glow(fx,fy,s*.22,"255,220,90",.6*lit); ctx.fillStyle=`rgba(255,230,120,${.4+.6*lit})`; ctx.beginPath(); ctx.arc(fx,fy,s*.04*(.7+.3*lit),0,7); ctx.fill(); }
  else if(sp==="rds"){   // une boule de frondes brunes, qui s'ouvre en rosace verte quand elle est mouillée
    const open=.5+.5*Math.sin(t*.35+ph), n=9;
    for(let k=0;k<n;k++){ const a=k/n*Math.PI*2, cl=1-open; ctx.save(); ctx.translate(0,-s*.12); ctx.rotate(a);
      const col=neon?`rgb(${60+30*cl},${90-30*cl},${70-20*cl})`:`rgb(${110+50*cl},${140-40*cl},${70-10*cl})`; ctx.strokeStyle=col; ctx.fillStyle=col; ctx.lineWidth=s*.03;
      const len=s*(.12+.2*open); ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(len*.6,-len*.2*cl,len,-len*(.1+.9*cl)*.6); ctx.stroke();
      for(let q=1;q<4;q++){ const u=q/4; ctx.beginPath(); ctx.ellipse(len*u,-len*u*(.1+.9*cl)*.35,s*.025,s*.012,0,0,7); ctx.fill(); } ctx.restore(); }
    ctx.fillStyle=neon?"#5a4a3a":"#8a6a4a"; ctx.beginPath(); ctx.arc(0,-s*.12,s*.05,0,7); ctx.fill();
    if(open>.6){ ctx.fillStyle=`rgba(170,220,255,${(open-.6)*2})`; for(let k=0;k<3;k++){ ctx.beginPath(); ctx.arc((k-1)*s*.12,-s*.15-hash(k+ph)*s*.05,s*.018,0,7); ctx.fill(); } } }
  else if(sp==="spg"){   // une mousse gonflée, percée de pores, qui perle ; elle gonfle à mesure qu'elle se gorge
    if(CURC&&CURC.sp==="spg") ctx.scale(.8+.35*(CURC.gorge||0),.75+.45*(CURC.gorge||0));
    ctx.fillStyle=neon?"rgba(80,200,220,.25)":"rgba(120,180,210,.35)"; ctx.beginPath(); ctx.ellipse(0,0,s*.42,s*.07,0,0,7); ctx.fill();
    const sw=1+.03*Math.sin(t*.9+ph); ctx.fillStyle=neon?"#2e6a5a":"#6fa070"; ctx.beginPath();
    for(let k=0;k<=24;k++){ const a=Math.PI+k/24*Math.PI, r=s*.34*sw*(1+.12*Math.sin(k*2.3+ph)); ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r*.9-s*.02); } ctx.closePath(); ctx.fill();
    ctx.fillStyle=neon?"#4a9a80":"#8cbf80"; ctx.beginPath(); ctx.ellipse(-s*.08,-s*.2,s*.14,s*.08,-.3,0,7); ctx.fill();
    for(let k=0;k<12;k++){ const u=hash(k*5+3)*2-1, v=hash(k*11+4); ctx.fillStyle=neon?"#123a34":"#3e6a46"; ctx.beginPath(); ctx.ellipse(u*s*.25,-s*.04-v*s*.22*Math.sqrt(1-u*u),s*.022,s*.016,0,0,7); ctx.fill(); }
    for(let k=0;k<3;k++){ const f=(t*.25+k/3)%1, xx=(k-1)*s*.18; ctx.fillStyle=neon?`rgba(140,240,255,${.8*(1-f)})`:`rgba(180,220,255,${.9*(1-f)})`; ctx.beginPath(); ctx.arc(xx,-s*.08+f*s*.1,s*.02,0,7); ctx.fill(); } }
  else if(sp==="tbr"){   // des touffes rousses aux têtes en étoile, sur une motte noire
    ctx.fillStyle=neon?"#1a1210":"#3a2618"; ctx.beginPath(); ctx.ellipse(0,-s*.03,s*.36,s*.08,0,0,7); ctx.fill();
    for(let k=0;k<7;k++){ const bx=(k/6-.5)*s*.56, h=s*(.25+.2*hash(k*3+ph)), sw=Math.sin(t*.9+k+ph)*s*.02, tx=bx+sw, ty=-s*.04-h;
      ctx.strokeStyle=neon?"#7a3a2a":"#9a4a2a"; ctx.lineWidth=s*.022; ctx.beginPath(); ctx.moveTo(bx,-s*.04); ctx.lineTo(tx,ty); ctx.stroke();
      for(let q=0;q<5;q++){ const a=q*Math.PI*2/5+k; ctx.strokeStyle=neon?"#c0603a":"#c8643a"; ctx.lineWidth=s*.02; ctx.beginPath(); ctx.moveTo(tx,ty); ctx.lineTo(tx+Math.cos(a)*s*.055,ty+Math.sin(a)*s*.04); ctx.stroke(); }
      ctx.fillStyle=neon?"#ff9a60":"#e8905a"; ctx.beginPath(); ctx.arc(tx,ty,s*.018,0,7); ctx.fill(); } }
  ctx.restore(); }
const _drawPlantF=drawPlant; drawPlant=function(sp,g,x,y,t,ph,L){ if(FLORE.some(f=>f.sp===sp&&sp!=="per")) return drawFlore(sp,g,x,y,t,ph,L); return _drawPlantF(sp,g,x,y,t,ph,L); };
// son dessin : le bout de la racine pâlit, se tord, hésite ; un froid sombre l'entoure, de petites écailles tombent (le noir qui la gagne)
const _growths=drawGrowths;
drawGrowths=function(L,t){ _growths(L,t); if(!LOST.g||C<LOD_C) return; const p=cellXY(LOST.tip), q=cellXY(LOST.cells[LOST.cells.length-1]);
  const ax=q.x+C*.5, ay=q.y+C*.5, bx=p.x+C*.5, by=p.y+C*.5, neon=L<.5, w=.5+.5*Math.sin(t*1.1);
  ctx.save(); ctx.lineCap="round";
  const hx=(ax+bx)/2, hy=(ay+by)/2, g=ctx.createRadialGradient(hx,hy,0,hx,hy,C*1.1);   // le noir autour de la pointe
  g.addColorStop(0,neon?"rgba(4,6,20,.55)":"rgba(30,32,52,.32)"); g.addColorStop(1,"rgba(0,0,0,0)"); ctx.fillStyle=g; ctx.fillRect(hx-C*1.2,hy-C*1.2,C*2.4,C*2.4);
  // la pointe qui hésite : elle avance, se recourbe sur elle-même, recule
  const ex=ax+(bx-ax)*(.5+.1*w), ey=ay+(by-ay)*(.5+.1*w)-C*.04;
  ctx.strokeStyle=neon?"rgba(170,225,255,.75)":"rgba(176,140,110,.9)"; ctx.lineWidth=Math.max(1.2,C*.045);
  ctx.beginPath(); ctx.moveTo(ax,ay); ctx.quadraticCurveTo((ax+ex)/2,ey+C*.08,ex,ey);
  const k=C*(.12+.04*w); ctx.arc(ex,ey-k,k,Math.PI/2,Math.PI/2-4.2-1.2*w,true); ctx.stroke();
  ctx.lineWidth=Math.max(.8,C*.02); for(const s of [-1,1]){ ctx.beginPath(); ctx.moveTo(ex-C*.18,ey+C*.02); ctx.quadraticCurveTo(ex-C*.24,ey+s*C*.12,ex-C*.32,ey+s*C*.1+Math.sin(t*2+s)*C*.02); ctx.stroke(); }   // des radicelles qui tâtonnent
  for(let k=0;k<8;k++){ const f=((t*.22+k/8)%1), x=ex+(hash(k*7)-.5)*C*.9, y=ey-C*.45+f*C*.8; ctx.fillStyle=neon?`rgba(140,160,240,${.6*(1-f)})`:`rgba(40,40,64,${.45*(1-f)})`; ctx.beginPath(); ctx.arc(x,y,Math.max(1,C*.022),0,7); ctx.fill(); }
  ctx.restore(); };

// ---------- le Marais ----------
ASM_BODY.gdeau=o=>{ const {cx,by,u,t,bl,v,night}=o;   // Vannière : des joncs qui se croisent et se tressent en nasse ; dedans, la graine de tourbe, une goutte d'éponge autour d'un cœur de tourbe
  for(let k=-3;k<=3;k++){ const a=k*.16+Math.sin(t*.7+k)*.03, l=(58+6*Math.cos(k*1.7))*u, tx=cx+Math.sin(a)*l, ty=by-Math.cos(a)*l;
    ctx.strokeStyle=k%2?"#7a8a4a":"#94a45a"; ctx.lineWidth=1.8*u; ctx.lineCap="round"; ctx.beginPath(); ctx.moveTo(cx+k*2*u,by); ctx.quadraticCurveTo(cx+k*7*u,by-28*u,tx,ty); ctx.stroke();
    if(k===-2||k===1){ ctx.fillStyle="#6a4a2a"; ctx.beginPath(); ctx.ellipse(tx,ty-5*u,2.2*u,6*u,a,0,7); ctx.fill(); } }   // deux massettes
  const ny=by-30*u, R=15*u;   // la nasse
  ctx.fillStyle=night>.45?"rgba(40,60,40,.75)":"rgba(150,140,80,.55)"; ctx.beginPath(); ctx.ellipse(cx,ny,R,R*.8,0,0,7); ctx.fill();
  ctx.strokeStyle=night>.45?"#a8c070":"#7a6a30"; ctx.lineWidth=1.2*u;
  for(let q=-3;q<=3;q++){ ctx.beginPath(); ctx.ellipse(cx,ny,Math.abs(q)*R/3.3+1,R*.8,0,0,7); ctx.stroke(); }
  for(let q=-2;q<=2;q++){ const yy=ny+q*R*.3, w=R*Math.sqrt(1-Math.pow(q*.3/.8,2)); ctx.beginPath(); ctx.moveTo(cx-w,yy); for(let p=0;p<=10;p++){ const x=cx-w+p*w/5; ctx.lineTo(x,yy+Math.sin(p*Math.PI+q)*1.2*u); } ctx.stroke(); }
  const gy=ny-R*.95+Math.sin(t*.9)*1.2*u, r=7*u*bl;   // la graine de tourbe, posée sur la nasse
  glow(cx,gy,r*2.6,"120,210,230",.25+.3*v); const g2=ctx.createRadialGradient(cx-r*.3,gy-r*.4,1,cx,gy,r*1.2); g2.addColorStop(0,"rgba(240,255,255,.95)"); g2.addColorStop(1,"rgba(90,170,200,.8)");
  ctx.fillStyle=g2; ctx.beginPath(); ctx.moveTo(cx,gy-r*1.5); ctx.bezierCurveTo(cx+r,gy-r*.3,cx+r,gy+r,cx,gy+r); ctx.bezierCurveTo(cx-r,gy+r,cx-r,gy-r*.3,cx,gy-r*1.5); ctx.fill();
  ctx.fillStyle="#4a2e20"; ctx.beginPath(); ctx.ellipse(cx,gy+r*.3,r*.35,r*.42,0,0,7); ctx.fill();
  const f=(t*.4)%1; ctx.fillStyle=`rgba(150,220,240,${.8*(1-f)})`; ctx.beginPath(); ctx.arc(cx+R*.6,ny+R*.8+f*10*u,1.3*u,0,7); ctx.fill(); };   // une goutte qui tombe
function drawRsp(s,t,ph,neon){
  ctx.fillStyle=neon?"rgba(20,24,20,.8)":"rgba(40,34,30,.55)"; ctx.beginPath(); ctx.ellipse(0,0,s*.44,s*.08,0,0,7); ctx.fill();
  [[-.34,.3],[-.2,.46],[.22,.4],[.36,.26],[.05,.22]].forEach(([dx,h],k)=>{ const x=dx*s, top=-h*s, w=s*.05;   // les tubas : des genoux d'écorce, ouverts au bout
    ctx.fillStyle=neon?"#3a3a30":"#8a7a60"; ctx.beginPath(); ctx.moveTo(x-w,0); ctx.quadraticCurveTo(x-w*1.3,top*.5,x-w*.7,top); ctx.lineTo(x+w*.7,top); ctx.quadraticCurveTo(x+w*1.3,top*.5,x+w,0); ctx.fill();
    ctx.strokeStyle=neon?"#20201a":"#6a5a44"; ctx.lineWidth=Math.max(1,s*.01); for(let q=1;q<4;q++){ ctx.beginPath(); ctx.moveTo(x-w*.9,top*q/4); ctx.lineTo(x+w*.9,top*q/4+s*.01); ctx.stroke(); }
    ctx.fillStyle=neon?"#b6e08a":"#d8d0b0"; ctx.beginPath(); ctx.ellipse(x,top,w*.75,w*.3,0,0,7); ctx.fill();
    ctx.fillStyle=neon?"#1a2a14":"#3a3024"; ctx.beginPath(); ctx.ellipse(x,top,w*.45,w*.16,0,0,7); ctx.fill();
    if(neon) glow(x,top,s*.1,"180,240,120",.35+.2*Math.sin(t*1.3+k));
    const f=(t*.35+k*.23+ph)%1; ctx.strokeStyle=neon?`rgba(190,250,150,${.7*(1-f)})`:`rgba(255,255,255,${.7*(1-f)})`; ctx.lineWidth=Math.max(1,s*.012); ctx.beginPath(); ctx.arc(x+Math.sin(t+k)*s*.02,top-f*s*.22,s*(.015+.03*f),0,7); ctx.stroke(); });
  for(const a of [-2.7,-2.2,-1,-.45]){ ctx.save(); ctx.rotate(a+Math.PI/2); ctx.fillStyle=neon?"#2e5a3a":"#5a8a4a"; ctx.beginPath(); ctx.ellipse(0,-s*.2,s*.06,s*.2,0,0,7); ctx.fill(); ctx.restore(); }   // la rosette couchée
  ctx.strokeStyle=neon?"#5a8a5a":"#6a8a4a"; ctx.lineWidth=s*.02; ctx.beginPath(); ctx.moveTo(-s*.08,-s*.02); ctx.quadraticCurveTo(-s*.12,-s*.3,-s*.1,-s*.56); ctx.stroke();   // un épi de fleurs blanches
  for(let q=0;q<6;q++){ ctx.fillStyle=neon?"#e0ffd0":"#ffffff"; ctx.beginPath(); ctx.arc(-s*.1+(q%2?1:-1)*s*.025,-s*(.36+q*.035),s*.018,0,7); ctx.fill(); } }
const _drawFloreM=drawFlore; drawFlore=function(sp,g,x,y,t,ph,L){ if(sp!=="rsp") return _drawFloreM(sp,g,x,y,t,ph,L); const s=C*.92*(.45+.55*g)*1.5; ctx.save(); ctx.translate(x,y); ctx.lineCap="round"; drawRsp(s,t,ph,L<.5); ctx.restore(); };
// ---------- le dessin du marais : roseaux et rides sur la vase, bulles sur la vase noire, l'îlot qui sèche, les feux follets ----------
const _mapM=drawMapArbre; drawMapArbre=function(L,t){ _mapM(L,t); if(C<LOD_C) return; const neon=L<.45; ctx.save(); ctx.lineCap="round";
  for(const i of visibleCells()){ const tr=state.terrain[i]; if(state.fog[i]||(tr!=="vase"&&tr!=="vasenoire"&&tr!=="butte")) continue; const {x,y}=cellXY(i);
    if(tr==="vase"){ const d=DRY.get(i)||0;
      if(d>0){ const k=sstep(d), R=C*(.2+.5*k); ctx.fillStyle=rgb(mix(TLOOK.butte.b[0],TLOOK.butte.b[1],L)); ctx.globalAlpha=.4+.5*k; ctx.beginPath(); ctx.ellipse(x+C/2,y+C/2,R,R*.85,hash(i)*3,0,7); ctx.fill(); ctx.globalAlpha=1;
        ctx.strokeStyle=neon?"rgba(255,220,160,.35)":"rgba(90,70,40,.45)"; ctx.lineWidth=Math.max(1,C*.012); for(let q=0;q<3;q++){ const a=hash(i*7+q)*6.28; ctx.beginPath(); ctx.moveTo(x+C/2,y+C/2); ctx.lineTo(x+C/2+Math.cos(a)*R*.8,y+C/2+Math.sin(a)*R*.7); ctx.stroke(); } }   // la terre qui craquelle en séchant
      ctx.strokeStyle=neon?"rgba(110,230,210,.35)":"rgba(230,245,235,.45)"; ctx.lineWidth=Math.max(1,C*.02);
      for(let q=0;q<2;q++){ const f=(t*.18+hash(i*3+q))%1; ctx.globalAlpha=1-f; ctx.beginPath(); ctx.ellipse(x+C*(.25+.5*hash(i*5+q)),y+C*(.3+.5*hash(i*9+q)),C*(.05+.12*f),C*(.03+.06*f),0,0,7); ctx.stroke(); } ctx.globalAlpha=1;
      if(hash(i*13)<.45){ const n=2+(hash(i*17)*3|0), bx=x+C*(.2+.6*hash(i*19)), byy=y+C*(.75+.15*hash(i*23));   // des roseaux
        for(let q=0;q<n;q++){ const sw=Math.sin(t*1.1+i+q)*C*.025, h=C*(.3+.25*hash(i*29+q)), xx=bx+(q-n/2)*C*.05; ctx.strokeStyle=neon?"rgba(110,200,150,.7)":"#5d7a44"; ctx.lineWidth=Math.max(1,C*.018); ctx.beginPath(); ctx.moveTo(xx,byy); ctx.quadraticCurveTo(xx,byy-h*.6,xx+sw,byy-h); ctx.stroke(); } } }
    else if(tr==="vasenoire"){ const air=airAt(i);
      ctx.fillStyle=neon?"rgba(120,140,160,.12)":"rgba(140,150,170,.18)"; ctx.beginPath(); ctx.ellipse(x+C*(.3+.4*hash(i*7)),y+C*(.4+.3*hash(i*11)),C*.22,C*.06,hash(i)*2,0,7); ctx.fill();   // un reflet gras
      for(let q=0;q<(air?3:1);q++){ const f=(t*(air?.5:.15)+hash(i*5+q))%1, bx=x+C*(.2+.6*hash(i*13+q)), byy=y+C*(.3+.5*hash(i*17+q));   // des bulles : rares et lourdes sans air, vives avec
        ctx.strokeStyle=air?(neon?`rgba(190,250,150,${.8*(1-f)})`:`rgba(230,240,220,${.8*(1-f)})`):`rgba(120,110,100,${.6*(1-f)})`; ctx.lineWidth=Math.max(1,C*.015); ctx.beginPath(); ctx.arc(bx,byy,C*(.02+.05*f),0,7); ctx.stroke(); }
      if(air){ const g=ctx.createRadialGradient(x+C/2,y+C/2,0,x+C/2,y+C/2,C*.75); g.addColorStop(0,neon?"rgba(150,240,120,.10)":"rgba(225,240,205,.22)"); g.addColorStop(1,"rgba(0,0,0,0)"); ctx.fillStyle=g; ctx.fillRect(x-C*.25,y-C*.25,C*1.5,C*1.5); } }
    else if(tr==="butte"){ ctx.strokeStyle=neon?"rgba(150,210,120,.5)":"#6a8a3a"; ctx.lineWidth=Math.max(1,C*.02);   // l'îlot : de l'herbe courte, de la terre ferme
      for(let q=0;q<3;q++){ const hx=x+C*(.15+.7*hash(i*31+q)), hy=y+C*(.35+.5*hash(i*37+q)); ctx.beginPath(); ctx.moveTo(hx,hy); ctx.lineTo(hx-C*.04,hy-C*.1); ctx.moveTo(hx,hy); ctx.lineTo(hx+C*.03,hy-C*.12); ctx.stroke(); } } }
  ctx.restore(); };
// ce qui a les pieds dans l'eau (vase) ou étouffe (vase noire) : des gouttes ou des bulles au pied, et la plante qui pâlit
const _cellM=drawPlantCell; drawPlantCell=function(c,i,x,y,L,t){ _cellM(c,i,x,y,L,t); if(!c.soak||C<LOD_C) return; ctx.save();
  if(c.soak===1){ ctx.strokeStyle=L<.5?"rgba(120,220,255,.6)":"rgba(70,120,160,.6)"; ctx.lineWidth=Math.max(1,C*.02); for(let q=0;q<2;q++){ const f=(t*.4+q*.5)%1; ctx.globalAlpha=1-f; ctx.beginPath(); ctx.ellipse(x+C/2,y+C*.86,C*(.12+.25*f),C*(.04+.07*f),0,0,7); ctx.stroke(); } }
  else { ctx.fillStyle=L<.5?"rgba(150,140,130,.7)":"rgba(80,70,60,.7)"; for(let q=0;q<3;q++){ const f=(t*.25+q/3)%1; ctx.beginPath(); ctx.arc(x+C*(.35+.15*q),y+C*(.8-.5*f),C*.025*(1-f*.5),0,7); ctx.fill(); } }
  ctx.restore(); };
// les feux follets : la nuit, au-dessus de la vase noire que rien ne fait respirer, le gaz s'allume et dérive
let FF=[];
function drawWisps(L,t){ if(L>.5||C<LOD_C) { FF.length=0; return; } const vis=visibleCells();
  if(FF.length<14&&Math.random()<.08){ const pool=vis.filter(i=>state.terrain[i]==="vasenoire"&&!airAt(i)&&!state.fog[i]); if(pool.length){ const i=pool[Math.random()*pool.length|0], p=cellXY(i); FF.push({x:p.x+C*Math.random(),y:p.y+C*Math.random(),a:0,s:Math.random()*6,life:6+Math.random()*6}); } }
  ctx.save(); for(const f of FF){ f.a+=1/60; f.x+=Math.sin(t*.7+f.s)*C*.004; f.y-=C*.0015; const k=Math.min(1,f.a/1.2,Math.max(0,(f.life-f.a)/1.5)), fl=.7+.3*Math.sin(t*9+f.s*3);
    glow(f.x,f.y,C*.35*k,"150,255,170",.55*k*fl); ctx.fillStyle=`rgba(220,255,210,${.9*k*fl})`; ctx.beginPath(); ctx.arc(f.x,f.y,Math.max(1.5,C*.035),0,7); ctx.fill(); }
  FF=FF.filter(f=>f.a<f.life); ctx.restore(); }
const _thoughtM=drawThought; drawThought=function(L,t){ _thoughtM(L,t); drawWisps(L,t); };

// ---------- la Tisseuse ----------
const _drawPlantT=drawPlant; drawPlant=function(sp,g,x,y,t,ph,L){ if(sp!=="tis") return _drawPlantT(sp,g,x,y,t,ph,L);   // deux tiges tressées, l'une de nuit, l'autre de jour
  const s=C*(.5+.5*g); ctx.save(); ctx.translate(x,y); ctx.lineCap="round";
  for(let k=0;k<2;k++){ ctx.strokeStyle=k?"#d8a640":"#5a4a8a"; ctx.lineWidth=Math.max(1.5,s*.035); ctx.beginPath(); for(let q=0;q<=20;q++){ const p=q/20, yy=-p*s*.7, xx=Math.sin(p*8+k*Math.PI+t*.25)*s*(.03+.04*p); q?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy); } ctx.stroke(); }
  ctx.restore(); };
const _cellT=drawPlantCell; drawPlantCell=function(c,i,x,y,L,t){ _cellT(c,i,x,y,L,t); if(c.sp!=="tis"||C<LOD_C||tisStyleOf(c,i)) return;
  const ax=x+C/2, ay=y+C*.86-C*.68, j=c.web>=0?c.web:tisSide(i), taut=c.web>=0; let bx=ax+C*.9, by=ay+C*.2;
  if(j>=0){ const q=cellXY(j); bx=q.x+C/2; by=q.y+C*.45; }
  const mx=(ax+bx)/2, my=(ay+by)/2+(taut?0:C*.35), nx=-(by-ay), ny=bx-ax, nl=Math.hypot(nx,ny)||1, ux=nx/nl*C*.45, uy=ny/nl*C*.45;
  ctx.save(); ctx.lineWidth=Math.max(.8,C*.012);
  const g=ctx.createLinearGradient(ax,ay,bx,by); g.addColorStop(0,taut?"rgba(255,214,140,.85)":"rgba(170,170,170,.5)"); g.addColorStop(1,taut?"rgba(150,130,240,.85)":"rgba(120,120,140,.5)"); ctx.strokeStyle=g;
  const P=[[ax,ay],[mx+ux,my+uy],[bx,by],[mx-ux,my-uy]];   // le cadre de la toile, puis des rayons et des tours
  ctx.beginPath(); P.forEach(([px,py],k)=>{ k?ctx.lineTo(px,py):ctx.moveTo(px,py); }); ctx.closePath(); ctx.stroke();
  for(const [px,py] of P){ ctx.beginPath(); ctx.moveTo(mx,my); ctx.lineTo(px,py); ctx.stroke(); }
  for(let k=1;k<=3;k++){ const f=k/4; ctx.beginPath(); P.forEach(([px,py],q)=>{ const xx=mx+(px-mx)*f, yy=my+(py-my)*f+(taut?0:C*.04*k); q?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy); }); ctx.closePath(); ctx.stroke(); }
  if(taut){ const nt=L<.5?1:.55; for(let q=0;q<8;q++){ const f=(t*.35+q/8)%1, side=q%2, [px,py]=P[side?2:0], k=side?f:1-f, xx=px+(mx-px)*k, yy=py+(my-py)*k;   // des pulsations qui courent sur la toile, du jour et du noir vers la graine
      glow(xx,yy,C*.12,side?"150,120,255":"255,210,110",.5*nt*(1-Math.abs(.5-f))); ctx.fillStyle=side?`rgba(90,60,160,${.9*nt})`:`rgba(255,225,140,${.9*nt})`; ctx.beginPath(); ctx.arc(xx,yy,Math.max(1.2,C*.022),0,7); ctx.fill(); }
    const pu=.5+.5*Math.sin(t*1.6); for(let q=0;q<10;q++){ const a=q/10*6.283+t*.1, l=C*(.18+.12*pu)*(.6+.4*(c.gp||0)); ctx.strokeStyle=q%2?`rgba(40,20,80,${.35*pu})`:`rgba(255,215,120,${.45*pu})`; ctx.lineWidth=Math.max(1,C*.012); ctx.beginPath(); ctx.moveTo(mx+Math.cos(a)*C*.06,my+Math.sin(a)*C*.06); ctx.lineTo(mx+Math.cos(a)*l,my+Math.sin(a)*l); ctx.stroke(); } }   // un rayonnement, jaune et noir, qui bat avec la graine
  const r=C*(.04+.1*(c.gp||0)), rot=Math.cos(t*.7);   // la graine qui mûrit dans la toile, à moitié nuit, à moitié jour
  if(taut) glow(mx,my,r*3,L<.5?"170,150,255":"255,210,120",.25+.35*(c.gp||0));
  ctx.translate(mx,my); ctx.scale(Math.max(.3,Math.abs(rot)),1); ctx.beginPath(); ctx.ellipse(0,0,r*.75,r,0,0,7); ctx.clip();
  ctx.fillStyle=rot>0?"#3c3458":"#e8b04a"; ctx.fillRect(-r,-r,r,2*r); ctx.fillStyle=rot>0?"#e8b04a":"#3c3458"; ctx.fillRect(0,-r,r,2*r);
  ctx.restore(); };

// ---------- le chaud ----------
const _drawFloreH=drawFlore; drawFlore=function(sp,g,x,y,t,ph,L){ if(sp!=="rbm") return _drawFloreH(sp,g,x,y,t,ph,L);
  const s=C*.92*(.45+.55*g)*1.25, neon=L<.5; ctx.save(); ctx.translate(x,y); ctx.lineCap="round";
  ctx.fillStyle=neon?"rgba(200,220,255,.10)":"rgba(255,255,255,.35)"; ctx.beginPath(); ctx.ellipse(0,-s*.18,s*.48,s*.22,0,0,7); ctx.fill();   // un voile de buée
  ctx.fillStyle=neon?"#3a5a52":"#8aa58e"; ctx.beginPath(); for(let k=0;k<=20;k++){ const a=Math.PI+k/20*Math.PI, r=s*.34*(1+.08*Math.sin(k*3+ph)); ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r*.55); } ctx.closePath(); ctx.fill();
  for(let k=0;k<7;k++){ const a=Math.PI*(1.12+.76*k/6), hx=Math.cos(a)*s*.27, hy=Math.sin(a)*s*.2-s*.04, sw=Math.sin(t*.8+k)*s*.01;   // des houppes roses, ébouriffées
    ctx.strokeStyle=neon?"#ff9ad0":"#e88ab0"; ctx.lineWidth=Math.max(1,s*.014); for(let q=0;q<5;q++){ const b=-Math.PI/2+(q-2)*.35; ctx.beginPath(); ctx.moveTo(hx,hy); ctx.lineTo(hx+sw+Math.cos(b)*s*.07,hy+Math.sin(b)*s*.07); ctx.stroke(); }
    ctx.fillStyle=neon?"#ffd0ea":"#fff0f6"; ctx.beginPath(); ctx.arc(hx+sw,hy-s*.07,s*.013,0,7); ctx.fill(); }
  for(let k=0;k<4;k++){ const f=(t*.2+k/4)%1; ctx.fillStyle=neon?`rgba(170,230,255,${.8*(1-f)})`:`rgba(190,225,255,${.9*(1-f)})`; ctx.beginPath(); ctx.arc((k-1.5)*s*.15,-s*.55+f*s*.4,s*.02,0,7); ctx.fill(); }   // la buée qui retombe
  ctx.restore(); };
// les comportements visibles : trop près, la plante se recroqueville et rougit ; trop loin, elle pâlit et s'affaisse
const _cellH=drawPlantCell; drawPlantCell=function(c,i,x,y,L,t){ const m=heatMood(c,i); if(!m||C<LOD_C) return _cellH(c,i,x,y,L,t);
  const bx=x+C/2, by=y+C*.86; ctx.save(); ctx.translate(bx,by);
  if(m>0){ ctx.rotate(Math.sin(t*3+i)*.05); ctx.scale(.82,.7); } else { ctx.rotate(.22+Math.sin(t*.5+i)*.03); ctx.scale(.95,.78); }
  ctx.translate(-bx,-by); _cellH(c,i,x,y,L,t); ctx.restore(); ctx.save();
  if(m>0){ for(let q=0;q<3;q++){ const f=(t*.5+q/3+hash(i))%1; ctx.strokeStyle=`rgba(${L<.5?"255,120,60":"190,70,30"},${.7*(1-f)})`; ctx.lineWidth=Math.max(1,C*.02); ctx.beginPath(); ctx.moveTo(bx+(q-1)*C*.12,by-C*.35-f*C*.3); ctx.quadraticCurveTo(bx+(q-1)*C*.12+C*.06,by-C*.45-f*C*.3,bx+(q-1)*C*.12,by-C*.55-f*C*.3); ctx.stroke(); }
    ctx.fillStyle=L<.5?"rgba(255,90,40,.18)":"rgba(220,80,30,.16)"; ctx.beginPath(); ctx.ellipse(bx,by-C*.25,C*.32,C*.3,0,0,7); ctx.fill(); }
  else { ctx.fillStyle=L<.5?"rgba(170,200,255,.6)":"rgba(140,170,210,.7)"; for(let q=0;q<5;q++){ ctx.beginPath(); ctx.arc(bx+(hash(i*3+q)-.5)*C*.5,by-C*(.2+.4*hash(i*7+q)),Math.max(1,C*.018),0,7); ctx.fill(); }
    ctx.fillStyle=L<.5?"rgba(20,30,60,.2)":"rgba(200,210,225,.28)"; ctx.beginPath(); ctx.ellipse(bx,by-C*.25,C*.3,C*.3,0,0,7); ctx.fill(); }
  ctx.restore(); };
// le sol dit la chaleur : des cercles doux autour de chaque source, un frémissement au bord brûlant
const _mapH=drawMapArbre; drawMapArbre=function(L,t){ _mapH(L,t); drawFissures(L,t); if(!HOT.length) return; ctx.save();
  for(const h of HOT.concat(HOT_B)){ const cx=GX+h.x*C, cy=GY+h.y*C; if(cx<-8*C||cy<-8*C||cx>W+8*C||cy>H+8*C) continue;
    const g=ctx.createRadialGradient(cx,cy,0,cx,cy,5.4*C), n=L<.5;
    g.addColorStop(0,n?"rgba(255,90,40,.42)":"rgba(230,80,30,.32)"); g.addColorStop(1.5/5.4,n?"rgba(255,110,50,.30)":"rgba(235,110,50,.24)"); g.addColorStop(1.6/5.4,n?"rgba(255,150,60,.20)":"rgba(240,150,70,.18)");
    g.addColorStop(3.2/5.4,n?"rgba(255,170,70,.13)":"rgba(240,170,90,.13)"); g.addColorStop(3.35/5.4,n?"rgba(255,210,120,.07)":"rgba(245,215,140,.09)"); g.addColorStop(1,"rgba(255,220,150,0)");
    ctx.fillStyle=g; ctx.fillRect(cx-5.5*C,cy-5.5*C,11*C,11*C);
    if(C>=LOD_C){ ctx.setLineDash([C*.12,C*.18]); ctx.lineWidth=Math.max(1,C*.015); [[1.5,"255,120,60"],[3.2,"255,170,80"],[5.2,"255,215,140"]].forEach(([R,col])=>{ ctx.strokeStyle=`rgba(${col},${n?.45:.4})`; ctx.beginPath(); ctx.arc(cx,cy,R*C,0,7); ctx.stroke(); }); ctx.setLineDash([]);
      for(let q=0;q<6;q++){ const a=q*1.05+t*.2, f=(t*.6+q/6)%1; ctx.strokeStyle=`rgba(255,240,220,${.35*(1-f)})`; ctx.beginPath(); const px=cx+Math.cos(a)*C*.9, py=cy+Math.sin(a)*C*.6-f*C*.8; ctx.moveTo(px,py); ctx.quadraticCurveTo(px+C*.08,py-C*.15,px,py-C*.3); ctx.stroke(); } } }
  ctx.restore(); };
// les fissures chaudes : une fente sombre dans la roche, une lueur qui y respire
function drawFissures(L,t){ if(!FISS.length) return; ctx.save(); ctx.lineCap="round"; ctx.lineJoin="round";
  for(const F of FISS){ const pts=F.map((i,k)=>{ const q=cellXY(i), h=hash(i*7+3); return [q.x+C/2+(k&&k<F.length-1?(h-.5)*C*.35:0), q.y+C*.55+(k&&k<F.length-1?(hash(i*13+1)-.5)*C*.3:0)]; });
    if(pts.every(([x,y])=>x<-C||y<-C||x>W+C||y>H+C)) continue;
    const path=()=>{ ctx.beginPath(); pts.forEach(([x,y],k)=>k?ctx.lineTo(x,y):ctx.moveTo(x,y)); };
    path(); ctx.strokeStyle=L<.5?"#1a0f0c":"#3a2a22"; ctx.lineWidth=Math.max(3,C*.16); ctx.stroke();
    path(); ctx.strokeStyle=`rgba(255,${L<.5?120:100},40,${.55+.2*Math.sin(t*1.7)})`; ctx.lineWidth=Math.max(1.5,C*.05); ctx.stroke(); }
  ctx.restore(); }
// où est une braise : posée sur une fleur, en l'air entre deux (saut ou vol), ou le long d'une fissure ou d'une liane
function embPos(e){ const N=e.L.nodes, a=cellXY(N[e.k]), bi=N[Math.min(N.length-1,e.k+1)], b=cellXY(bi), air=e.L.m==="hop"||e.L.m==="bug";
  const f=air&&e.ph==="hold"?0:e.s, top=air?C*.28:C*.62, x=a.x+(b.x-a.x)*f+C/2, y=a.y+(b.y-a.y)*f+top-(air?Math.sin(f*Math.PI)*C*(e.L.m==="hop"?.55:.8):0);
  return {x,y,dx:b.x-a.x,dy:b.y-a.y}; }
function drawBeetle(x,y,dx,dy,fly,h,t){ const a=Math.atan2(dy,dx||1e-3), s=Math.max(6,C*.19); ctx.save(); ctx.translate(x,y); ctx.rotate(a);
  if(fly){ ctx.fillStyle="rgba(230,240,255,.45)"; for(const k of [-1,1]){ ctx.beginPath(); ctx.ellipse(-s*.2,k*s*.55*(1+.35*Math.sin(t*40)),s*.75,s*.3,k*.5,0,7); ctx.fill(); } }
  ctx.fillStyle="#3a2418"; ctx.beginPath(); ctx.ellipse(0,0,s*.9,s*.62,0,0,7); ctx.fill(); ctx.beginPath(); ctx.arc(s*.85,0,s*.3,0,7); ctx.fill();
  ctx.strokeStyle="#3a2418"; ctx.lineWidth=Math.max(1,s*.12); for(const k of [-1,1]){ ctx.beginPath(); ctx.moveTo(s*1.05,k*s*.15); ctx.quadraticCurveTo(s*1.4,k*s*.5,s*1.55,k*s*.35); ctx.stroke(); }
  glow(0,0,s*(1+h),"255,140,50",.5); ctx.fillStyle=`rgb(255,${Math.round(120+100*h)},60)`; ctx.beginPath(); ctx.ellipse(-s*.1,0,s*.42,s*.3,0,0,7); ctx.fill();   // la braise, dans la carapace
  ctx.restore(); }
function drawEmbers(L,t){ if(C<LOD_C) return; ctx.save();
  for(const k in SCORCH){ const q=cellXY(+k), a=Math.min(1,SCORCH[k]/2); if(q.x<-C||q.y<-C||q.x>W||q.y>H) continue;   // la liane brûlée
    ctx.fillStyle=`rgba(30,22,18,${.75*a})`; ctx.beginPath(); ctx.ellipse(q.x+C/2,q.y+C*.55,C*.42,C*.24,0,0,7); ctx.fill();
    for(let s=0;s<3;s++){ const f=(t*.5+s/3+hash(+k)*.3)%1; ctx.fillStyle=`rgba(120,110,100,${.35*a*(1-f)})`; ctx.beginPath(); ctx.arc(q.x+C*(.35+.15*s)+Math.sin(t+s)*C*.05,q.y+C*.5-f*C*.9,C*(.08+.12*f),0,7); ctx.fill(); } }
  for(const k in EFLASH){ const q=cellXY(+k); glow(q.x+C/2,q.y+C*.4,C*(.35+.4*EFLASH[k]),"255,170,70",.6*Math.min(1,EFLASH[k])); }   // une fleur qui reçoit la braise
  for(const e of EMB){ let {x,y,dx,dy}=embPos(e); const live=e.h>=.3&&!e.dead;
    if(e.L.kind==="vit"){ glow(x,y,C*.25,"200,240,80",.45); ctx.fillStyle="#c8e84a"; ctx.beginPath(); ctx.moveTo(x,y-C*.12); ctx.quadraticCurveTo(x+C*.08,y,x,y+C*.05); ctx.quadraticCurveTo(x-C*.08,y,x,y-C*.12); ctx.fill(); continue; }
    if(e.L.m==="bug"){ const back=e.ph==="balk"&&e.pt>E_T.bug[1]*.8; drawBeetle(x,y,back?-dx:dx,back?-dy:dy,e.ph!=="hold",e.h,t); continue; }
    if(e.dead){ const f=1-e.dead/1.6; y+=f*C*.35; ctx.globalAlpha=1-f; }
    if(live){ glow(x,y,C*(.22+.25*e.h+.3*e.flash),"255,140,50",.35+.5*e.h); ctx.fillStyle=`rgb(255,${Math.round(110+120*e.h)},${Math.round(40+60*e.h)})`; }
    else ctx.fillStyle=L<.5?"#4a4440":"#3a3430";   // éteinte : une braise ordinaire, sombre
    if(e.shell){ ctx.save(); ctx.strokeStyle="#a8603a"; ctx.lineWidth=Math.max(2,C*.035); ctx.beginPath(); ctx.arc(x,y,Math.max(4,C*.12),0,7); ctx.stroke(); ctx.restore(); }   // la gaine d'argile cuite
    ctx.beginPath(); ctx.arc(x,y,Math.max(3,C*.09),0,7); ctx.fill();
    if(live&&e.L.m!=="hop"){ ctx.strokeStyle=`rgba(255,${Math.round(150+80*e.h)},90,${.5*e.h})`; ctx.lineWidth=Math.max(2,C*.05); ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x-dx*.5,y-dy*.5); ctx.stroke(); }
    if(live&&e.L.m==="hop"&&e.ph==="go") for(let s=1;s<=4;s++){ const f=Math.max(0,e.s-s*.06), q=embPos({...e,s:f}); ctx.fillStyle=`rgba(255,200,110,${.5-.1*s})`; ctx.beginPath(); ctx.arc(q.x,q.y,Math.max(1.5,C*.03),0,7); ctx.fill(); }   // les étincelles du saut
    if(e.flash>0){ ctx.strokeStyle=`rgba(255,220,150,${e.flash})`; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(x,y,C*(.15+.3*(1-e.flash)),0,7); ctx.stroke(); }
    ctx.globalAlpha=1; }
  ctx.restore(); }
const _growthsH=drawGrowths; drawGrowths=function(L,t){ _growthsH(L,t); drawEmbers(L,t); };

// ---------- le froid ----------
// le sol gelé : l'ubac teinté d'ombre bleue ; là où il dégèle, la terre brune et mouillée reparaît ; les graines anciennes
// sous la glace ; les fougères de givre de la nuit
function drawFroidGround(L,t){ if(!GELS.length||C<LOD_C) return; const n=L<.45; ctx.save();
  const lv=[[],[],[],[]];
  for(const i of visibleCells()){ if(state.terrain[i]!=="gel") continue; const q=cellXY(i), v=thawOf(i);
    if(UBAC.has(i)){ ctx.fillStyle=n?"rgba(20,30,70,.28)":"rgba(70,100,150,.18)"; ctx.fillRect(q.x,q.y,C+1,C+1); }
    if(v>.02) lv[Math.min(3,Math.floor(v*4))].push(i);
    else if(hash(i*3)>.7){ ctx.strokeStyle=n?"rgba(160,210,255,.35)":"rgba(255,255,255,.6)"; ctx.lineWidth=Math.max(1,C*.015); const x=q.x+C*hash(i*5), y=q.y+C*hash(i*11);   // un éclat de glace
      ctx.beginPath(); ctx.moveTo(x-C*.08,y); ctx.lineTo(x+C*.08,y); ctx.moveTo(x,y-C*.08); ctx.lineTo(x,y+C*.08); ctx.stroke(); } }
  lv.forEach((L4,k)=>{ if(!L4.length) return; ctx.fillStyle=`rgba(${n?"60,44,34":"126,96,68"},${.25+.18*k})`; ctx.beginPath();   // la terre qui reparaît : des plaques fondues, sans bords de case
    for(const i of L4){ const q=cellXY(i), x=q.x+C*(.5+(hash(i*17)-.5)*.2), y=q.y+C*(.5+(hash(i*29)-.5)*.2), rx=C*(.62+.1*hash(i*41)), ry=C*(.58+.1*hash(i*43)); ctx.moveTo(x+rx,y); ctx.ellipse(x,y,rx,ry,hash(i)*3,0,7); }
    ctx.fill();
    if(k>=2) for(const i of L4){ if(hash(i*53)<.6) continue; const q=cellXY(i); ctx.fillStyle="rgba(200,230,255,.22)"; ctx.beginPath(); ctx.ellipse(q.x+C*(.3+.4*hash(i)),q.y+C*(.35+.3*hash(i+7)),C*.16,C*.05,0,0,7); ctx.fill(); } });   // des flaques de fonte
  for(const A of ANC){ const q=cellXY(A.i), x=q.x+C/2, y=q.y+C*.55; if(x<-C||y<-C||x>W+C||y>H+C) continue;
    if(A.free){ const k=Math.min(1,A.free/2); glow(x,y-C*.1*k,C*(.4+.2*Math.sin(t*3)),"190,230,255",.7); ctx.fillStyle="#e8f6ff"; ctx.strokeStyle="#6aa8d8"; ctx.lineWidth=Math.max(1,C*.025);
      ctx.beginPath(); ctx.ellipse(x,y-C*.1*k,C*.13,C*.18,.3,0,7); ctx.fill(); ctx.stroke(); ctx.strokeStyle="#9fd0f0"; ctx.beginPath(); ctx.moveTo(x,y-C*.1*k-C*.18); ctx.quadraticCurveTo(x+C*.1,y-C*.4,x+C*.05,y-C*.48); ctx.stroke(); continue; }   // la graine de givre, dégagée
    ctx.globalAlpha=.35+.5*A.p; ctx.fillStyle=n?"#1a2a40":"#3a4a5a"; ctx.beginPath(); ctx.ellipse(x,y,C*.12,C*.17,.3,0,7); ctx.fill(); ctx.globalAlpha=1;   // endormie sous la glace
    ctx.strokeStyle=`rgba(${n?"170,220,255":"255,255,255"},${.3+.6*A.p})`; ctx.lineWidth=Math.max(1,C*.02);
    for(let k=0;k<6;k++){ if(k/6>A.p+.05) break; const a=k*1.05+hash(A.i)*3, l=C*(.2+.25*A.p); ctx.beginPath(); ctx.moveTo(x+Math.cos(a)*C*.15,y+Math.sin(a)*C*.15); ctx.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l); ctx.stroke(); }   // la glace se fend
    ctx.strokeStyle=`rgba(190,230,255,${.6})`; ctx.lineWidth=Math.max(2,C*.04); ctx.beginPath(); ctx.arc(x,y,C*.36,-Math.PI/2,-Math.PI/2+A.p*Math.PI*2); ctx.stroke(); }
  for(const G of FROSTG){ if(G.f<=0) continue; const q=cellXY(G.i), x=q.x+C/2, y=q.y+C*.6; if(x<-5*C||y<-5*C||x>W+5*C||y>H+5*C) continue;
    ctx.strokeStyle=n?`rgba(190,235,255,${.75*Math.min(1,G.f*2)})`:`rgba(255,255,255,${.85*Math.min(1,G.f*2)})`; ctx.lineWidth=Math.max(1,C*.02); ctx.lineCap="round";
    const fern=(x0,y0,a,len,dep,s)=>{ const x1=x0+Math.cos(a)*len, y1=y0+Math.sin(a)*len*.7; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x1,y1); ctx.stroke();
      if(dep>0) for(let k=1;k<=3;k++){ const f=k/4, xm=x0+(x1-x0)*f, ym=y0+(y1-y0)*f; fern(xm,ym,a+.9,len*.38,dep-1,s+k); fern(xm,ym,a-.9,len*.38,dep-1,s+k*7); }
      else if(G.melt){ ctx.fillStyle="rgba(200,235,255,.7)"; ctx.beginPath(); ctx.arc(x1,y1,Math.max(1,C*.025),0,7); ctx.fill(); } };
    for(let b=0;b<6;b++) fern(x,y,b*Math.PI/3+hash(G.i)*.5,C*3.4*G.f,2,b); }
  ctx.restore(); }
const _mapG=drawMapArbre; drawMapArbre=function(L,t){ _mapG(L,t); drawFroidGround(L,t); };
// la Givrine dégelée fond : une flaque à son pied, des gouttes
const _cellG=drawPlantCell; drawPlantCell=function(c,i,x,y,L,t){ _cellG(c,i,x,y,L,t); if(c.sp!=="gvn"||C<LOD_C||thawOf(i)<=.5) return;
  ctx.save(); ctx.fillStyle="rgba(120,180,220,.45)"; ctx.beginPath(); ctx.ellipse(x+C/2,y+C*.86,C*.32,C*.08,0,0,7); ctx.fill();
  for(let k=0;k<3;k++){ const f=(t*.7+k/3)%1; ctx.fillStyle=`rgba(170,215,245,${.8*(1-f)})`; ctx.beginPath(); ctx.arc(x+C*(.4+.1*k),y+C*(.35+.45*f),Math.max(1.5,C*.03),0,7); ctx.fill(); } ctx.restore(); };

// ---------- les grottes de glace ----------
// la veine de glace : allumée, une lumière dorée y coule de la lanterne vers la poche ; le bouchon : il se fend, goutte, s'ouvre
function drawGrottes(L,t){ if(C<LOD_C) return; ctx.save();
  for(const V of VEINS){ const pts=V.cells.map(i=>{ const q=cellXY(i); return [q.x+C/2,q.y+C/2]; }); const a=cellXY(V.lan); pts.unshift([a.x+C/2,a.y+C/2]);
    if(pts.every(([x,y])=>x<-C||y<-C||x>W+C||y>H+C)) continue;
    const path=()=>{ ctx.beginPath(); pts.forEach(([x,y],k)=>k?ctx.lineTo(x,y):ctx.moveTo(x,y)); };
    ctx.lineCap="round"; ctx.lineJoin="round";
    path(); ctx.strokeStyle="rgba(190,230,255,.55)"; ctx.lineWidth=C*.5; ctx.stroke();
    path(); ctx.strokeStyle="rgba(235,250,255,.7)"; ctx.lineWidth=C*.12; ctx.stroke();
    if(V.lit) for(let k=0;k<pts.length;k++){ const f=(t*.6-k*.12)%1, a2=.4+.45*Math.max(0,Math.sin(f*Math.PI*2)); glow(pts[k][0],pts[k][1],C*.7,"255,215,140",a2); } }
  if(PLUG.i>=0){ const q=cellXY(PLUG.i), x=q.x, y=q.y, m=Math.min(1,PLUG.m);
    if(plugOpen()){ ctx.fillStyle="rgba(120,180,220,.45)"; ctx.beginPath(); ctx.ellipse(x+C/2,y+C*.7,C*.4,C*.12,0,0,7); ctx.fill();
      ctx.fillStyle=`rgba(200,235,255,${.5*(1.4-PLUG.m)})`; ctx.fillRect(x+C*.05,y+C*.05,C*.9,C*.9*(1.4-PLUG.m)/1.4); }   // le passage ouvert, le givre qui revient par le haut
    else { ctx.strokeStyle="rgba(255,255,255,.8)"; ctx.lineWidth=Math.max(1,C*.025);
      for(let k=0;k<Math.round(m*10);k++){ const a=hash(PLUG.i+k)*6.3, r0=C*.1, r1=C*(.2+.25*hash(k*7)); ctx.beginPath(); ctx.moveTo(x+C/2+Math.cos(a)*r0,y+C/2+Math.sin(a)*r0); ctx.lineTo(x+C/2+Math.cos(a)*r1,y+C/2+Math.sin(a)*r1); ctx.stroke(); }
      if(m>.05) for(let k=0;k<3;k++){ const f=(t*.8+k/3)%1; ctx.fillStyle=`rgba(170,215,245,${.8*(1-f)})`; ctx.beginPath(); ctx.arc(x+C*(.3+.2*k),y+C*(.9+.3*f),Math.max(1.5,C*.03),0,7); ctx.fill(); } } }
  ctx.restore(); }
const _mapGr=drawMapArbre; drawMapArbre=function(L,t){ _mapGr(L,t); drawGrottes(L,t); };
// ---------- le palais des glaces ----------
// dans le noir, on devine à peine les colonnes ; là où la lumière arrive (une veine allumée), elles s'éclairent de l'intérieur,
// le lac gelé reflète la salle, et des éclats de prisme s'allument
const palLit=i=>{ const c0=i%COLS, r0=i/COLS|0; let a=0; for(let dr=-2;dr<=2;dr++) for(let dc=-2;dc<=2;dc++){ const j=(r0+dr)*COLS+c0+dc; if(AURA[j]) a=Math.max(a,AURA[j]*(1-Math.hypot(dc,dr)/4)); } return Math.min(1,a/1.5); };
const mixC=(a,b,l)=>a.map((v,k)=>Math.round(v+(b[k]-v)*l)).join(",");
function drawPalais(L,t){ if(!PAL.cols.length||C<LOD_C) return; ctx.save();
  // le lac gelé : un miroir d'un seul tenant (pas de cases), sombre ; là où la lumière l'atteint, il la renvoie
  if(PAL.e){ const E=PAL.e, x=GX+E.x*C, y=GY+E.y*C;
    ctx.save(); ctx.beginPath(); ctx.ellipse(x,y,E.rx*C,E.ry*C,0,0,7); ctx.clip();
    const g=ctx.createLinearGradient(0,y-E.ry*C,0,y+E.ry*C); g.addColorStop(0,"rgba(14,30,58,.92)"); g.addColorStop(.6,"rgba(28,58,96,.9)"); g.addColorStop(1,"rgba(60,104,150,.9)"); ctx.fillStyle=g; ctx.fillRect(x-E.rx*C,y-E.ry*C,2*E.rx*C,2*E.ry*C);
    for(const i of PAL.lake){ const l=palLit(i); if(l<.05) continue; const q=cellXY(i); glow(q.x+C/2,q.y+C/2,C*1.3,"200,235,255",.35*l); }
    for(let k=0;k<7;k++){ const h=hash(k*13+5), px=x+(h-.5)*E.rx*C*1.6, py=y+(hash(k*7+1)-.5)*E.ry*C*1.4;   // des fêlures qui brillent
      ctx.strokeStyle=`rgba(200,230,255,${.12+.1*Math.sin(t*.7+k)})`; ctx.lineWidth=Math.max(1,C*.02); ctx.beginPath(); ctx.moveTo(px-C*.8,py); ctx.lineTo(px,py+C*.12); ctx.lineTo(px+C*.9,py-C*.05); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle="rgba(190,225,255,.45)"; ctx.lineWidth=Math.max(1.5,C*.05); ctx.beginPath(); ctx.ellipse(x,y,E.rx*C,E.ry*C,0,0,7); ctx.stroke(); }
  // les colonnes : dans le noir, de grandes ombres bleues ; touchées par la lumière, elles s'allument de l'intérieur
  const cols=[...PAL.cols].sort((a,b)=>a-b);
  for(const i of cols){ const q=cellXY(i), x=q.x+C/2, base=q.y+C*.85, l=palLit(i), h=C*(2.8+1.4*hash(i)), w=C*(.34+.12*hash(i*3)); if(x<-2*C||x>W+2*C||base<-C||base-h>H) continue;
    const shape=()=>{ ctx.beginPath(); ctx.moveTo(x-w,base); ctx.bezierCurveTo(x-w*1.1,base-h*.4,x-w*.7,base-h*.7,x-w*.85,base-h); ctx.lineTo(x+w*.85,base-h); ctx.bezierCurveTo(x+w*.7,base-h*.7,x+w*1.1,base-h*.4,x+w,base); ctx.closePath(); };
    if(l>.15) glow(x,base-h*.45,C*(1.4+.8*l),"170,220,255",.3*l);
    ctx.fillStyle=`rgba(0,6,18,.35)`; ctx.beginPath(); ctx.ellipse(x+w*.5,base,w*1.6,C*.18,0,0,7); ctx.fill();   // son pied dans l'ombre
    const g=ctx.createLinearGradient(x-w,0,x+w,0);
    g.addColorStop(0,`rgba(${mixC([24,44,78],[130,190,240],l)},${.75})`); g.addColorStop(.42,`rgba(${mixC([58,92,138],[235,250,255],l)},${.8})`); g.addColorStop(1,`rgba(${mixC([16,30,58],[110,170,225],l)},${.75})`);
    ctx.fillStyle=g; shape(); ctx.fill();
    ctx.strokeStyle=`rgba(${mixC([90,130,180],[255,255,255],l)},${.3+.5*l})`; ctx.lineWidth=Math.max(1,C*.025); ctx.beginPath(); ctx.moveTo(x-w*.3,base-C*.1); ctx.quadraticCurveTo(x-w*.45,base-h*.5,x-w*.25,base-h*.95); ctx.stroke();
    for(let k=0;k<5;k++){ const ix=x-w*.85+k*w*.42, il=C*(.2+.35*hash(i+k*5)); ctx.fillStyle=`rgba(${mixC([70,110,160],[225,248,255],l)},.85)`; ctx.beginPath(); ctx.moveTo(ix-w*.12,base-h); ctx.lineTo(ix,base-h+il); ctx.lineTo(ix+w*.12,base-h); ctx.fill(); }   // des stalactites à son chapiteau
    if(l>.2) for(let k=0;k<4;k++){ const f=(t*.4+hash(i+k*9))%1, a=.8*Math.sin(f*Math.PI)*l, px=x+(hash(i*k+2)-.5)*w*1.6, py=base-h*(.1+.8*hash(i*k+5));   // des éclats de prisme
      ctx.fillStyle=`hsla(${(hash(i+k)*360+t*30)%360},90%,75%,${a})`; ctx.beginPath(); ctx.moveTo(px,py-C*.1); ctx.lineTo(px+C*.04,py); ctx.lineTo(px,py+C*.1); ctx.lineTo(px-C*.04,py); ctx.fill(); }
    if(PAL.e&&PAL.lake.some(j=>j===i+COLS||j===i+2*COLS||j===i+3*COLS)){ ctx.save(); ctx.beginPath(); ctx.ellipse(GX+PAL.e.x*C,GY+PAL.e.y*C,PAL.e.rx*C,PAL.e.ry*C,0,0,7); ctx.clip();   // le reflet dans le lac
      ctx.globalAlpha=.3+.4*l; ctx.translate(0,base*2); ctx.scale(1,-1); ctx.fillStyle=g; shape(); ctx.fill(); ctx.restore(); } }
  ctx.restore(); }
// ---------- quatre palais à comparer (PAL.style) ----------
// A la cathédrale (colonnes et lac miroir), B la grotte bleue (parois creusées en cupules, comme les grottes des glaciers),
// C les orgues de givre (draperies de glace, givre géant au sol), D la géode (des prismes de glace tournés vers le dedans).
// Le sol et les parois sont peints juste après les ombres, sous les plantes ; les colonnes, draperies et cristaux par-dessus.
const palBox=()=>PAL.box, palRect=()=>{ const B=PAL.box; return {x:GX+B.c0*C,y:GY+B.r0*C,w:(B.c1-B.c0+1)*C,h:(B.r1-B.r0+1)*C}; };
const palWall=(c,r)=>{ const B=PAL.box; return c===B.c0||c===B.c1||r===B.r0||r===B.r1; };
const palIn=(c,r)=>{ const B=PAL.box; return B&&c>=B.c0&&c<=B.c1&&r>=B.r0&&r<=B.r1; };
const PAL_FLOOR=[["8,14,34",.86],["10,26,46",.88],["14,20,40",.86],["10,12,30",.88],["8,24,44",.88]];
const PAL_LIT=["200,235,255","120,230,240","235,245,255","200,220,255","130,225,245"];
function drawPalaisSol(L,t){ const B=PAL.box; if(!B||C<LOD_C) return; const st=PAL.style, R=palRect(); if(R.x>W||R.y>H||R.x+R.w<0||R.y+R.h<0) return; ctx.save();
  if(st>=12){ _palT=t; caveSol(L,t,st-12,visibleCells().filter(i=>palIn(i%COLS,i/COLS|0))); ctx.restore(); return; }
  if(st>=5){ _palT=t; PAL_SOLX[st](L,t,palInner(),visibleCells().filter(i=>palIn(i%COLS,i/COLS|0))); ctx.restore(); return; }
  // à l'abri de la lumière : le sol de la salle reste sombre, de jour comme de nuit
  const [fc,fa]=PAL_FLOOR[st]; ctx.fillStyle=`rgba(${fc},${fa})`; ctx.fillRect(R.x+C,R.y+C,R.w-2*C,R.h-2*C);
  const vis=visibleCells().filter(i=>palIn(i%COLS,i/COLS|0));
  for(const i of vis){ const c0=i%COLS, r0=i/COLS|0; if(palWall(c0,r0)) continue; const q=cellXY(i), h=hash(i*31);
    if(st===1||st===4){ if(h>.55&&st===1){ ctx.fillStyle=`rgba(${70+40*h},${80+40*h},${100+40*h},.5)`; ctx.beginPath(); ctx.ellipse(q.x+C*hash(i*3),q.y+C*hash(i*5),C*(.05+.08*h),C*(.04+.05*h),h*3,0,7); ctx.fill(); } }   // la moraine, des cailloux pris dans la glace
    else if(st===2){ if(h>.5){ const l=palLit(i); ctx.strokeStyle=`rgba(220,240,255,${.18+.5*l})`; ctx.lineWidth=Math.max(1,C*.015); const x=q.x+C*hash(i*7), y=q.y+C*hash(i*9), a=h*6;   // le givre géant, des plumes de glace
      for(let k=0;k<3;k++){ const an=a+k*2.1; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+Math.cos(an)*C*.4,y+Math.sin(an)*C*.4); for(let j=1;j<4;j++){ const px=x+Math.cos(an)*C*.1*j, py=y+Math.sin(an)*C*.1*j; ctx.moveTo(px,py); ctx.lineTo(px+Math.cos(an+.7)*C*.08,py+Math.sin(an+.7)*C*.08); ctx.moveTo(px,py); ctx.lineTo(px+Math.cos(an-.7)*C*.08,py+Math.sin(an-.7)*C*.08); } ctx.stroke(); } } }
    else if(st===3){ const l=palLit(i); ctx.strokeStyle=`rgba(${160+80*l},${180+60*l},255,${.1+.35*l})`; ctx.lineWidth=Math.max(1,C*.012); ctx.beginPath(); ctx.moveTo(q.x+C*hash(i),q.y); ctx.lineTo(q.x+C*hash(i+1),q.y+C); ctx.lineTo(q.x+C,q.y+C*hash(i+2)); ctx.stroke(); }   // un sol à facettes
    else if(h>.7){ ctx.strokeStyle="rgba(150,190,230,.12)"; ctx.lineWidth=Math.max(1,C*.012); ctx.beginPath(); ctx.moveTo(q.x,q.y+C*h); ctx.lineTo(q.x+C,q.y+C*hash(i+4)); ctx.stroke(); } }   // la glace polie, quelques lignes
  // là où la lumière de la veine arrive, la glace s'éclaire (un halo doux, pas des cases)
  for(const i of vis){ const l=palLit(i); if(l<.08||palWall(i%COLS,i/COLS|0)) continue; const q=cellXY(i); glow(q.x+C/2,q.y+C/2,C*1.2,PAL_LIT[st],.22*l); }
  // la veine de glace, par-dessus le sol : un filet clair, qui luit quand la lanterne l'allume
  for(const V of VEINS){ if(!V.cells.some(i=>palIn(i%COLS,i/COLS|0))) continue; const pts=V.cells.map(i=>{ const q=cellXY(i); return [q.x+C/2,q.y+C/2]; });
    for(const [w,a] of [[C*.32,V.lit?.18:.06],[C*.12,V.lit?.55:.2],[C*.04,V.lit?.9:.35]]){ ctx.strokeStyle=`rgba(${PAL_LIT[st]},${a})`; ctx.lineWidth=w; ctx.lineCap="round"; ctx.lineJoin="round"; ctx.beginPath(); pts.forEach(([x,y],k)=>k?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.stroke(); }
    if(V.lit) for(let k=0;k<3;k++){ const f=(t*.25+k/3)%1, j=Math.min(pts.length-1,f*(pts.length-1)|0); glow(pts[j][0],pts[j][1],C*.5,PAL_LIT[st],.5); } }   // la lumière qui court
  // les parois : de la glace creusée, plus de roche
  for(const i of vis){ const c0=i%COLS, r0=i/COLS|0; if(!palWall(c0,r0)||state.terrain[i]!=="falaise") continue; const q=cellXY(i), l=palLit(i+(r0===B.r0?COLS:r0===B.r1?-COLS:0)+(c0===B.c0?1:c0===B.c1?-1:0));
    const dx=c0===B.c0?1:c0===B.c1?-1:0, dy=r0===B.r0?1:r0===B.r1?-1:0;   // vers le dedans
    const g=ctx.createLinearGradient(q.x+C/2-dx*C/2,q.y+C/2-dy*C/2,q.x+C/2+dx*C/2,q.y+C/2+dy*C/2);
    const base=[[30,60,110],[20,90,140],[60,90,130],[40,50,110],[20,85,135]][st];
    g.addColorStop(0,`rgba(${base.join(",")},.95)`); g.addColorStop(1,`rgba(${base.map(v=>Math.min(255,v+60+120*l)).join(",")},.9)`);
    ctx.fillStyle=g; ctx.fillRect(q.x-.5,q.y-.5,C+1,C+1);
    const ix=q.x+C/2+dx*C*.5, iy=q.y+C/2+dy*C*.5;   // le bord tourné vers la salle
    if(st===1||st===4){ for(let k=0;k<2;k++){ const ox=dx?0:(k-.5)*C*.5, oy=dy?0:(k-.5)*C*.5; ctx.strokeStyle=`rgba(${160+90*l},${225+30*l},255,${.35+.5*l})`; ctx.lineWidth=Math.max(1,C*.03); ctx.beginPath(); ctx.arc(q.x+C/2+ox,q.y+C/2+oy,C*.26,0,7); ctx.stroke(); } }   // des cupules creusées par l'eau
    else if(st===2){ for(let k=0;k<4;k++){ const p=(k+.5)/4, x=dx?ix:q.x+C*p, y=dy?iy:q.y+C*p, len=C*(.4+.7*hash(i*5+k));   // des stalactites qui pendent de la voûte, vers le dedans
      ctx.fillStyle=`rgba(${200+50*l},${230+25*l},255,${.55+.4*l})`; ctx.beginPath(); ctx.moveTo(x-(dy?C*.07:0),y-(dx?C*.07:0)); ctx.lineTo(x+dx*len,y+dy*len); ctx.lineTo(x+(dy?C*.07:0),y+(dx?C*.07:0)); ctx.fill(); } }
    else if(st===3){ for(let k=0;k<3;k++){ const p=(k+.5)/3, x=dx?ix-dx*C*.2:q.x+C*p, y=dy?iy-dy*C*.2:q.y+C*p, len=C*(.5+.6*hash(i*3+k)), a=Math.atan2(dy,dx)+(hash(i+k)-.5)*.9;   // des prismes plantés dans la paroi
      ctx.save(); ctx.translate(x,y); ctx.rotate(a); const pg=ctx.createLinearGradient(0,-C*.1,0,C*.1); pg.addColorStop(0,`rgba(${150+100*l},${170+80*l},255,.9)`); pg.addColorStop(1,`rgba(${60+90*l},${70+90*l},${170+80*l},.9)`);
      ctx.fillStyle=pg; ctx.beginPath(); ctx.moveTo(0,-C*.09); ctx.lineTo(len*.8,-C*.09); ctx.lineTo(len,0); ctx.lineTo(len*.8,C*.09); ctx.lineTo(0,C*.09); ctx.fill(); ctx.restore(); } }
    else { ctx.strokeStyle=`rgba(200,230,255,${.2+.4*l})`; ctx.lineWidth=Math.max(1,C*.02); ctx.beginPath(); ctx.moveTo(dx?ix:q.x,dy?iy:q.y); ctx.lineTo(dx?ix:q.x+C,dy?iy:q.y+C); ctx.stroke(); } }
  ctx.restore(); }
const _shadowsPal=drawShadows; drawShadows=function(L,t){ _shadowsPal(L,t); drawPalaisSol(L,t); };
// B : des séracs, blocs de glace bleue arrondis ; un bassin de fonte gelé
function drawSeracs(L,t){ for(const i of PAL.cols){ const q=cellXY(i), x=q.x+C/2, y=q.y+C*.7, l=palLit(i), s=C*(.7+.35*hash(i)); if(x<-2*C||x>W+2*C||y<-2*C||y>H+2*C) continue;
    if(l>.15) glow(x,y-s*.4,C*(1.3+.7*l),"90,220,235",.3*l);
    ctx.fillStyle="rgba(0,8,20,.35)"; ctx.beginPath(); ctx.ellipse(x+s*.25,y+s*.15,s*.9,s*.25,0,0,7); ctx.fill();
    const g=ctx.createRadialGradient(x-s*.25,y-s*.7,s*.1,x,y-s*.3,s); g.addColorStop(0,`rgba(${mixC([60,120,170],[200,255,255],l)},.95)`); g.addColorStop(1,`rgba(${mixC([10,40,80],[40,170,200],l)},.92)`);
    ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(x-s*.85,y); ctx.bezierCurveTo(x-s*.95,y-s*.8,x-s*.3,y-s*1.25,x+s*.15,y-s*1.1); ctx.bezierCurveTo(x+s*.8,y-s*.95,x+s*.95,y-s*.3,x+s*.8,y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle=`rgba(${mixC([120,170,210],[230,255,255],l)},${.3+.5*l})`; ctx.lineWidth=Math.max(1,C*.02); for(let k=0;k<3;k++){ ctx.beginPath(); ctx.arc(x-s*.3+k*s*.3,y-s*.55,s*.16,Math.PI*.9,Math.PI*2.1); ctx.stroke(); } }   // ses cupules
  if(PAL.e){ const E=PAL.e, x=GX+E.x*C, y=GY+E.y*C; ctx.save(); ctx.beginPath(); ctx.ellipse(x,y,E.rx*C*.8,E.ry*C*.8,0,0,7); ctx.clip();
    ctx.fillStyle="rgba(10,60,90,.75)"; ctx.fillRect(x-E.rx*C,y-E.ry*C,2*E.rx*C,2*E.ry*C); for(const i of PAL.lake){ const l=palLit(i); if(l>.05){ const q=cellXY(i); glow(q.x+C/2,q.y+C/2,C*1.2,"90,230,240",.4*l); } } ctx.restore();
    ctx.strokeStyle="rgba(150,230,240,.5)"; ctx.lineWidth=Math.max(1.5,C*.05); ctx.beginPath(); ctx.ellipse(x,y,E.rx*C*.8,E.ry*C*.8,0,0,7); ctx.stroke(); } }
// C : des draperies de glace qui tombent de la voûte, des orgues de stalagmites
function drawOrgues(L,t){ for(const i of PAL.cols){ const q=cellXY(i), x=q.x+C/2, base=q.y+C*.9, l=palLit(i), h=C*(2.4+1.2*hash(i)), w=C*(.7+.3*hash(i*5)); if(x<-2*C||x>W+2*C||base<-C||base-h>H) continue;
    if(l>.15) glow(x,base-h*.5,C*(1.5+.8*l),"235,245,255",.3*l);
    for(let k=0;k<6;k++){ const fx=x-w+k*w*.4, wav=Math.sin(t*.3+k+i)*C*.03, len=h*(.6+.4*hash(i*7+k));   // les plis de la draperie
      const g=ctx.createLinearGradient(0,base-h,0,base-h+len); g.addColorStop(0,`rgba(${mixC([70,100,150],[255,255,255],l)},.85)`); g.addColorStop(1,`rgba(${mixC([40,60,110],[190,225,255],l)},.15)`);
      ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(fx-w*.2,base-h); ctx.quadraticCurveTo(fx-w*.15+wav,base-h+len*.6,fx,base-h+len); ctx.quadraticCurveTo(fx+w*.15+wav,base-h+len*.6,fx+w*.2,base-h); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle=`rgba(${mixC([80,110,160],[245,250,255],l)},.9)`; ctx.fillRect(x-w*1.15,base-h-C*.08,w*2.3,C*.12);   // le rebord de la voûte
    for(let k=0;k<3;k++){ const sx=x-w*.6+k*w*.6, sh=C*(.4+.5*hash(i+k*3)); ctx.fillStyle=`rgba(${mixC([60,90,140],[230,245,255],l)},.9)`; ctx.beginPath(); ctx.moveTo(sx-C*.1,base); ctx.lineTo(sx,base-sh); ctx.lineTo(sx+C*.1,base); ctx.fill(); }   // les stalagmites au pied
    if(l>.2) for(let k=0;k<3;k++){ const f=(t*.5+hash(i+k))%1; ctx.fillStyle=`rgba(255,255,255,${.9*Math.sin(f*Math.PI)*l})`; ctx.beginPath(); ctx.arc(x+(hash(i*k+1)-.5)*w*2,base-h*hash(i*k+3),C*.03,0,7); ctx.fill(); } } }
// D : des grappes de prismes, et des arcs-en-ciel là où la lumière les traverse
function drawGeode(L,t){ for(const i of PAL.cols){ const q=cellXY(i), x=q.x+C/2, base=q.y+C*.8, l=palLit(i); if(x<-2*C||x>W+2*C||base<-2*C||base>H+3*C) continue;
    if(l>.15) glow(x,base-C*.8,C*(1.6+.8*l),"210,200,255",.3*l);
    const n=5+(hash(i)*3|0); for(let k=0;k<n;k++){ const a=-Math.PI/2+(k/(n-1)-.5)*1.6+(hash(i*k+1)-.5)*.3, len=C*(.9+1.3*hash(i*3+k)), wd=C*(.1+.06*hash(i+k));
      ctx.save(); ctx.translate(x,base); ctx.rotate(a); const g=ctx.createLinearGradient(0,-wd,0,wd); g.addColorStop(0,`rgba(${mixC([90,90,170],[245,240,255],l)},.92)`); g.addColorStop(.5,`rgba(${mixC([50,60,130],[210,220,255],l)},.92)`); g.addColorStop(1,`rgba(${mixC([30,30,90],[170,170,240],l)},.92)`);
      ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(0,-wd); ctx.lineTo(len*.82,-wd); ctx.lineTo(len,0); ctx.lineTo(len*.82,wd); ctx.lineTo(0,wd); ctx.fill(); ctx.strokeStyle=`rgba(255,255,255,${.15+.5*l})`; ctx.lineWidth=Math.max(1,C*.015); ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(len,0); ctx.stroke(); ctx.restore(); }
    if(l>.25){ ctx.save(); ctx.globalAlpha=.35*l; for(let k=0;k<5;k++){ ctx.strokeStyle=`hsl(${k*60+t*20%60},90%,70%)`; ctx.lineWidth=C*.06; ctx.beginPath(); ctx.arc(x+C*.6,base+C*.3,C*(.9+k*.08),Math.PI*1.1,Math.PI*1.6); ctx.stroke(); } ctx.restore(); } } }   // l'arc-en-ciel
// E (retenu par Jonas) : la cathédrale et la géode, dans le bleu de la grotte B : la salle, le lac miroir, et à la place des
// colonnes de glace, de grosses colonnes de géode, des prismes dressés serrés autour d'un grand
function geodeCol(i,x,base,l,t,g0){ const n=4+(hash(i)*3|0), H0=C*(2.8+1.3*hash(i*3));
  const P=[]; for(let k=0;k<n;k++){ const main=k===0, off=main?0:(k%2?-1:1)*C*(.22+.22*hash(i*k+5)), h=main?H0:H0*(.35+.45*hash(i*7+k)), w=main?C*.32:C*(.13+.1*hash(i+k*3)); P.push({off,h,w,k}); }
  P.sort((a,b)=>b.h-a.h);   // les grands derrière, les petits par-dessus
  for(const p of P){ const cx=x+p.off, w=p.w, h=p.h, tip=w*1.1;
    const g=ctx.createLinearGradient(cx-w,0,cx+w,0); g.addColorStop(0,`rgba(${mixC([14,50,90],[90,200,230],l)},.95)`); g.addColorStop(.35,`rgba(${mixC([40,100,150],[200,250,255],l)},.95)`); g.addColorStop(.5,`rgba(${mixC([30,80,130],[150,230,250],l)},.95)`); g.addColorStop(1,`rgba(${mixC([10,36,70],[60,170,210],l)},.95)`);
    ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(cx-w,base); ctx.lineTo(cx-w,base-h+tip); ctx.lineTo(cx-w*.2,base-h); ctx.lineTo(cx+w*.25,base-h+tip*.15); ctx.lineTo(cx+w,base-h+tip*.9); ctx.lineTo(cx+w,base); ctx.closePath(); ctx.fill();   // un prisme hexagonal, sa pointe taillée
    ctx.strokeStyle=`rgba(${mixC([90,150,200],[255,255,255],l)},${.35+.5*l})`; ctx.lineWidth=Math.max(1,C*.02); ctx.beginPath(); ctx.moveTo(cx-w*.2,base); ctx.lineTo(cx-w*.2,base-h); ctx.moveTo(cx-w,base-h+tip); ctx.lineTo(cx-w*.2,base-h); ctx.lineTo(cx+w,base-h+tip*.9); ctx.stroke(); }   // ses arêtes
  if(l>.2&&!g0) for(let k=0;k<4;k++){ const f=(t*.4+hash(i+k*9))%1, a=.8*Math.sin(f*Math.PI)*l, px=x+(hash(i*k+2)-.5)*C*.9, py=base-H0*(.1+.8*hash(i*k+5));   // des éclats de prisme
    ctx.fillStyle=`hsla(${(hash(i+k)*360+t*30)%360},90%,75%,${a})`; ctx.beginPath(); ctx.moveTo(px,py-C*.1); ctx.lineTo(px+C*.04,py); ctx.lineTo(px,py+C*.1); ctx.lineTo(px-C*.04,py); ctx.fill(); }
  return H0; }
function drawCathGeode(L,t){
  if(PAL.e){ const E=PAL.e, x=GX+E.x*C, y=GY+E.y*C;   // le lac miroir, bleu-vert
    ctx.save(); ctx.beginPath(); ctx.ellipse(x,y,E.rx*C,E.ry*C,0,0,7); ctx.clip();
    const g=ctx.createLinearGradient(0,y-E.ry*C,0,y+E.ry*C); g.addColorStop(0,"rgba(6,28,50,.94)"); g.addColorStop(.6,"rgba(14,56,86,.92)"); g.addColorStop(1,"rgba(30,100,130,.9)"); ctx.fillStyle=g; ctx.fillRect(x-E.rx*C,y-E.ry*C,2*E.rx*C,2*E.ry*C);
    for(const i of PAL.lake){ const l=palLit(i); if(l<.05) continue; const q=cellXY(i); glow(q.x+C/2,q.y+C/2,C*1.3,"130,225,245",.35*l); }
    for(const i of PAL.cols){ if(!PAL.lake.some(j=>j===i+COLS||j===i+2*COLS||j===i+3*COLS)) continue; const q=cellXY(i), base=q.y+C*.85;   // le reflet des colonnes
      ctx.save(); ctx.globalAlpha=.3+.35*palLit(i); ctx.translate(0,base*2); ctx.scale(1,-1); geodeCol(i,q.x+C/2,base,palLit(i),t,1); ctx.restore(); }
    ctx.restore(); ctx.strokeStyle="rgba(140,220,240,.45)"; ctx.lineWidth=Math.max(1.5,C*.05); ctx.beginPath(); ctx.ellipse(x,y,E.rx*C,E.ry*C,0,0,7); ctx.stroke(); }
  for(const i of [...PAL.cols].sort((a,b)=>a-b)){ const q=cellXY(i), x=q.x+C/2, base=q.y+C*.85, l=palLit(i); if(x<-2*C||x>W+2*C||base<-C||base-5*C>H) continue;
    if(l>.15) glow(x,base-C*1.4,C*(1.6+.8*l),"130,225,245",.32*l);
    ctx.fillStyle="rgba(0,6,18,.4)"; ctx.beginPath(); ctx.ellipse(x+C*.2,base,C*.75,C*.18,0,0,7); ctx.fill();
    geodeCol(i,x,base,l,t,0); } }
const _growthsPal=drawGrowths; drawGrowths=function(L,t){ _growthsPal(L,t); if(!PAL.box||C<LOD_C) return; const f=()=>{ ctx.save(); [drawPalais,drawSeracs,drawOrgues,drawGeode,drawCathGeode,drawPalCreuse,drawPalPlans,drawPalRosace,drawPalStrates,null,null,null,(L,t)=>drawCave(L,t,0),(L,t)=>drawCave(L,t,1),(L,t)=>drawCave(L,t,2)][PAL.style](L,t); ctx.restore(); }; PAL_REND?palFx(f,"palcol"):f(); };
// ---------- le lac acide et les terres blessées ----------
// le lac : turquoise, il bouillonne ; sur la rive, la vapeur acide monte en volutes jaunâtres, sauf autour d'une Fraîchelle, où
// elle retombe en gouttes ; une plante brûlée roussit ; la roche que ronge le vitriol se creuse
function drawPoas(L,t){ if(!VAPOR.size||C<LOD_C) return; const n=L<.45; ctx.save();
  for(const i of visibleCells()){ const tr=state.terrain[i];
    if(tr==="acide"){ const q=cellXY(i); for(let k=0;k<2;k++){ const f=(t*.5+hash(i*3+k))%1; ctx.strokeStyle=`rgba(${n?"170,255,220":"235,255,245"},${.6*(1-f)})`; ctx.lineWidth=Math.max(1,C*.015); ctx.beginPath(); ctx.arc(q.x+C*hash(i*7+k),q.y+C*hash(i*11+k),C*(.03+.1*f),0,7); ctx.stroke(); } }
    else if(VAPOR.has(i)){ const q=cellXY(i), cool=coolAt(i);
      if(!cool&&hash(i*19)>.45){ const f=(t*.12+hash(i*5))%1, x=q.x+C*(.2+.6*hash(i*13))+Math.sin(t*.5+i)*C*.15, y=q.y+C*.9-f*C*1.6;   // une volute de vapeur, douce
        glow(x,y,C*(.4+.5*f),n?"200,230,130":"235,240,190",.32*Math.sin(f*Math.PI)); }
      else { const f=(t*.6+hash(i))%1; ctx.fillStyle=`rgba(200,235,255,${.7*(1-f)})`; ctx.beginPath(); ctx.arc(q.x+C*(.3+.4*hash(i*3)),q.y+C*(.1+.7*f),Math.max(1.2,C*.025),0,7); ctx.fill(); }   // la vapeur condensée retombe en gouttes
      const c=state.grid[i]; if(c&&c.t==="p"&&vaporAt(i)&&c.sp!=="frl"){ ctx.fillStyle="rgba(120,70,30,.35)"; ctx.beginPath(); ctx.ellipse(q.x+C/2,q.y+C*.6,C*.38,C*.3,0,0,7); ctx.fill(); } } }   // brûlée
  for(const R of ROCKQ){ if(!R.m||state.terrain[R.i]!=="roche") continue; const q=cellXY(R.i); ctx.fillStyle=`rgba(200,232,74,${.25+.4*R.m})`; ctx.beginPath(); ctx.ellipse(q.x+C*.15,q.y+C*.5,C*.45*R.m,C*.3*R.m,0,0,7); ctx.fill();
    for(let k=0;k<3;k++){ const f=(t*.4+k/3)%1; ctx.fillStyle=`rgba(230,240,180,${.4*(1-f)})`; ctx.beginPath(); ctx.arc(q.x+C*(.2+.2*k),q.y+C*.4-f*C*.6,C*.06*(1+f),0,7); ctx.fill(); } }   // la roche qui se creuse, et fume
  // la Fraîchelle : autour d'elle (une case), le sol est plus frais et humide, d'un brun bleuté plus sombre, avec un peu de rosée ;
  // c'est là, et seulement là, qu'une plante peut vivre au bord du lac
  for(const i of visibleCells()){ const c=state.grid[i]; if(!c||c.t!=="p"||c.sp!=="frl"||!VAPOR.size) continue; const q=cellXY(i), x=q.x+C/2, y=q.y+C/2;
    const g=ctx.createRadialGradient(x,y,C*.3,x,y,C*1.75); g.addColorStop(0,n?"rgba(60,110,150,.42)":"rgba(105,140,160,.4)"); g.addColorStop(.65,n?"rgba(60,110,150,.3)":"rgba(115,150,168,.3)"); g.addColorStop(1,"rgba(115,150,168,0)");
    ctx.fillStyle=g; ctx.beginPath(); for(let k=0;k<=24;k++){ const a=k/24*Math.PI*2, r=C*(1.55+.12*Math.sin(a*3+hash(i)*6)); k?ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r):ctx.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r); } ctx.fill();   // le sol frais et humide
    for(let k=0;k<10;k++){ const tw=.5+.5*Math.sin(t*1.5+k*2.3), a=hash(i*5+k)*7, r=C*1.3*Math.sqrt(hash(i*11+k)); ctx.fillStyle=`rgba(${n?"190,230,255":"240,250,255"},${.7*tw})`; ctx.beginPath(); ctx.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,Math.max(1,C*.022),0,7); ctx.fill(); } }   // la rosée
  if(POAS.open&&POAS.open<6){ for(const i of POAS.hidden){ const q=cellXY(i); glow(q.x+C/2,q.y+C/2,C*.8,"220,200,255",.25*(1-POAS.open/6)); } }
  ctx.restore(); }
// les vestiges de l'usine (dessin à part, pour pouvoir le passer par un autre rendu : pixels, gravure…)
function drawRuins(n,t,XY){
  for(const U of RUINS){ if(U.k==="hangar"||U.k==="cuve"){ drawRuinMore(U,n,t,XY); continue; } const a=XY(U.c0,U.r0);
    if(U.k==="mur"){ const b=XY(U.c1+1,U.r1+1); ctx.fillStyle=n?"rgba(70,60,70,.85)":"rgba(150,138,128,.9)"; ctx.strokeStyle=n?"#2a2430":"#6a5e56"; ctx.lineWidth=Math.max(1,C*.03);
      ctx.beginPath(); ctx.moveTo(a.x,b.y); ctx.lineTo(a.x,a.y+C*.4); for(let x=a.x;x<b.x;x+=C*.5) ctx.lineTo(x+C*.25,a.y+C*(.2+.5*hash(x|0))); ctx.lineTo(b.x,a.y+C*.6); ctx.lineTo(b.x,b.y); ctx.closePath(); ctx.fill(); ctx.stroke();
      for(let x=a.x+C*.6;x<b.x-C*.4;x+=C*1.4){ ctx.fillStyle=n?"rgba(255,200,120,.25)":"rgba(40,34,30,.75)"; ctx.fillRect(x,a.y+C*1.1,C*.6,C*.8); }   // des fenêtres vides
      ctx.strokeStyle=n?"rgba(120,200,140,.8)":"rgba(70,120,60,.9)"; ctx.lineWidth=Math.max(1.5,C*.04); for(let k=0;k<4;k++){ const x=a.x+(b.x-a.x)*hash(k*9+U.c0); ctx.beginPath(); ctx.moveTo(x,b.y); for(let y=b.y;y>a.y+C*.6;y-=C*.3) ctx.lineTo(x+Math.sin(y*.1+k)*C*.12,y); ctx.stroke(); } }   // le lierre
    else if(U.k==="cheminee"){ ctx.fillStyle=n?"#3a3038":"#8a6e5e"; ctx.fillRect(a.x,a.y-C*2.2,C*.8,C*3.2); ctx.fillStyle=n?"#2a2228":"#6a5244"; for(let y=a.y-C*2;y<a.y+C;y+=C*.4) ctx.fillRect(a.x,y,C*.8,C*.04);
      ctx.fillStyle=n?"rgba(120,200,140,.8)":"rgba(80,130,60,.9)"; for(let k=0;k<5;k++){ ctx.beginPath(); ctx.arc(a.x+C*(.1+.6*hash(k*3)),a.y-C*(2.2-.1*k),C*.14,0,7); ctx.fill(); }   // un buisson a poussé en haut
      for(let k=0;k<4;k++){ const f=(t*.15+k/4)%1; ctx.fillStyle=`rgba(${n?"200,210,255":"255,255,255"},${.25*(1-f)})`; ctx.beginPath(); ctx.arc(a.x+C*.4+f*C*.6,a.y-C*2.4-f*C*1.2,C*(.15+.3*f),0,7); ctx.fill(); } }   // un peu de brume, plus de fumée
    else if(U.k==="tuyau"){ const b=XY(U.c1+1,U.r0); ctx.strokeStyle=n?"#4a3a3a":"#8a5a40"; ctx.lineWidth=C*.18; ctx.beginPath(); ctx.moveTo(a.x,a.y+C*.5); ctx.lineTo(b.x,b.y+C*.5); ctx.stroke();
      ctx.strokeStyle=n?"rgba(255,140,90,.4)":"rgba(160,80,40,.6)"; ctx.lineWidth=C*.05; for(let x=a.x+C;x<b.x;x+=C*2.5){ ctx.beginPath(); ctx.moveTo(x,a.y+C*.4); ctx.lineTo(x,a.y+C*.6); ctx.stroke(); }
      ctx.fillStyle=n?"rgba(120,200,140,.7)":"rgba(80,130,60,.85)"; for(let x=a.x+C*.5;x<b.x;x+=C*1.7){ ctx.beginPath(); ctx.ellipse(x,a.y+C*.42,C*.18,C*.08,0,0,7); ctx.fill(); } }   // de la mousse dessus
    else if(U.k==="maree"){ const b=XY(U.c1+1,U.r1+1), cx=(a.x+b.x)/2, cy=(a.y+b.y)/2, rx=(b.x-a.x)/2, ry=(b.y-a.y)/2;   // une flaque irisée, comme une huile sur l'eau
      ctx.save(); ctx.beginPath(); ctx.ellipse(cx,cy,rx,ry,0,0,7); ctx.clip();
      const g=ctx.createRadialGradient(cx,cy,0,cx,cy,rx); g.addColorStop(0,n?"rgba(30,20,50,.75)":"rgba(52,40,62,.7)"); g.addColorStop(1,n?"rgba(40,30,60,.45)":"rgba(80,62,86,.4)"); ctx.fillStyle=g; ctx.fillRect(cx-rx,cy-ry,2*rx,2*ry);
      for(let k=0;k<6;k++){ const f=.25+k*.12, hue=(200+k*45+t*12)%360; ctx.strokeStyle=`hsla(${hue},70%,${n?60:55}%,${.22-.02*k})`; ctx.lineWidth=C*.35;
        ctx.beginPath(); ctx.ellipse(cx+Math.sin(t*.2+k)*C*.3,cy+Math.cos(t*.17+k)*C*.2,rx*f,ry*f,.15*Math.sin(t*.1+k),0,7); ctx.stroke(); }
      ctx.restore(); ctx.strokeStyle=n?"rgba(200,160,255,.3)":"rgba(90,60,90,.35)"; ctx.lineWidth=Math.max(1,C*.02); ctx.beginPath(); ctx.ellipse(cx,cy,rx,ry,0,0,7); ctx.stroke(); } }
}
function drawRuinMore(U,n,t,XY){ const a=XY(U.c0,U.r0);
  if(U.k==="hangar"){ const b=XY(U.c1+1,U.r1+1), w=b.x-a.x, h=b.y-a.y;   // un hangar sans toit : sa charpente, des tôles tombées, du lierre
    ctx.fillStyle=n?"rgba(40,36,44,.7)":"rgba(120,110,104,.55)"; ctx.fillRect(a.x,a.y,w,h);
    ctx.strokeStyle=n?"#5a5060":"#5a4c44"; ctx.lineWidth=Math.max(1.5,C*.07); ctx.strokeRect(a.x,a.y,w,h);
    for(let k=1;k<5;k++){ const x=a.x+w*k/5; ctx.beginPath(); ctx.moveTo(x,a.y); ctx.lineTo(x,b.y); ctx.stroke(); }   // les fermes
    ctx.lineWidth=Math.max(1,C*.035); for(let k=0;k<5;k++){ const x0=a.x+w*k/5, x1=a.x+w*(k+1)/5; if(hash(k+U.c0)>.7) continue; ctx.beginPath(); ctx.moveTo(x0,a.y); ctx.lineTo(x1,b.y); ctx.moveTo(x1,a.y); ctx.lineTo(x0,b.y); ctx.stroke(); }   // les croisillons, certains tombés
    for(let k=0;k<4;k++){ const x=a.x+w*hash(k*5+1), y=a.y+h*hash(k*7+2); ctx.save(); ctx.translate(x,y); ctx.rotate(hash(k)*2-1); ctx.fillStyle=n?"#4a4048":"#9a6a4a"; ctx.fillRect(-C*.5,-C*.2,C,C*.4); ctx.strokeStyle=n?"#2a2228":"#6a4430"; ctx.lineWidth=1; for(let j=-2;j<=2;j++){ ctx.beginPath(); ctx.moveTo(j*C*.2,-C*.2); ctx.lineTo(j*C*.2,C*.2); ctx.stroke(); } ctx.restore(); }   // des tôles ondulées
    ctx.strokeStyle=n?"rgba(120,200,140,.8)":"rgba(70,120,60,.9)"; ctx.lineWidth=Math.max(1.5,C*.05); for(let k=0;k<3;k++){ const x=a.x+w*(k+1)/4; ctx.beginPath(); ctx.moveTo(x,b.y); for(let y=b.y;y>a.y+h*.2;y-=C*.3) ctx.lineTo(x+Math.sin(y*.1+k)*C*.15,y); ctx.stroke(); } }
  else if(U.k==="cuve"){ const b=XY(U.c1+1,U.r1+1), cx=(a.x+b.x)/2, cy=(a.y+b.y)/2, r=(b.x-a.x)/2;   // une cuve rouillée, vue d'en haut, un arbuste dedans
    const g=ctx.createRadialGradient(cx-r*.3,cy-r*.3,r*.1,cx,cy,r); g.addColorStop(0,n?"#5a4a48":"#b07a50"); g.addColorStop(1,n?"#2a2228":"#6a4028"); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,cy,r,0,7); ctx.fill();
    ctx.strokeStyle=n?"#7a6a68":"#4a3020"; ctx.lineWidth=Math.max(1,C*.05); for(const f of [1,.72]){ ctx.beginPath(); ctx.arc(cx,cy,r*f,0,7); ctx.stroke(); }
    ctx.fillStyle=n?"rgba(10,8,14,.8)":"rgba(40,28,20,.8)"; ctx.beginPath(); ctx.arc(cx+r*.2,cy-r*.1,r*.5,0,7); ctx.fill();   // le trou de la rouille
    ctx.fillStyle=n?"rgba(120,200,140,.8)":"rgba(80,130,60,.9)"; for(let k=0;k<6;k++){ ctx.beginPath(); ctx.arc(cx+r*.2+Math.cos(k)*r*.25,cy-r*.1+Math.sin(k*1.7)*r*.25,C*.16,0,7); ctx.fill(); } } }
const ruinRect=XY=>{ let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(const U of RUINS){ const a=XY(U.c0,U.r0), b=XY((U.c1??U.c0)+1,(U.r1??U.r0)+1); x0=Math.min(x0,a.x-C); y0=Math.min(y0,a.y-C*4); x1=Math.max(x1,b.x+C*2); y1=Math.max(y1,b.y+C); } return {x:x0,y:y0,w:x1-x0,h:y1-y0}; };
let RUIN_REND=4; const RUIN_MODES=[null,"pix8","pix16","grav"];
// les terres blessées : le sol aux métaux, irisé ; là où il guérit, la terre brune et l'herbe reviennent ; les vestiges de
// l'usine, adoucis par la nature (lierre, mousse) ; une marée de pollution, une flaque irisée
function drawBlessees(L,t){ if(!METALS.length||C<LOD_C) return; const n=L<.45; ctx.save();
  for(const i of visibleCells()){ if(state.terrain[i]!=="metaux") continue; const q=cellXY(i), v=healOf(i);
    if(v<.98){ const s=.5+.5*Math.sin(t*.5+hash(i)*6); ctx.fillStyle=`rgba(${n?"180,120,220":"190,140,210"},${.12*s*(1-v)})`; ctx.fillRect(q.x,q.y,C+1,C+1); }
    if(v>.02){ ctx.fillStyle=`rgba(${n?"40,50,30":"110,130,70"},${.85*v})`; ctx.beginPath(); ctx.ellipse(q.x+C/2,q.y+C/2,C*.66,C*.62,hash(i)*3,0,7); ctx.fill();
      if(v>.6) for(let k=0;k<3;k++){ const x=q.x+C*(.2+.6*hash(i*7+k)), y=q.y+C*(.4+.5*hash(i*11+k)); ctx.strokeStyle=n?"rgba(120,200,140,.8)":"rgba(80,140,60,.9)"; ctx.lineWidth=Math.max(1,C*.015);
        ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x-C*.03,y-C*.08,x-C*.05,y-C*.14*v); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+C*.03,y-C*.08,x+C*.06,y-C*.12*v); ctx.stroke();
        if(hash(i*17+k)>.75){ ctx.fillStyle=["#f4cf2a","#ffffff","#c890e0"][k]; ctx.beginPath(); ctx.arc(x,y-C*.14*v,C*.03,0,7); ctx.fill(); } } } }   // l'herbe et les fleurs qui reviennent
  const XY=(c,r)=>({x:GX+(HUB[0]+c)*C,y:GY+(HUB[1]+r)*C});
  if(RUINS.length){ const draw=()=>drawRuins(n,t,XY); RUIN_REND===4?drawMetalPixel(n,t,XY):RUIN_REND===1||RUIN_REND===2?drawRuinsPixel(n,t,XY,RUIN_REND===1?8:16):RUIN_REND?fxDraw(ruinRect(XY),RUIN_MODES[RUIN_REND],draw,"ruins"):draw(); }
  ctx.restore(); }
const _mapPB=drawMapArbre; drawMapArbre=function(L,t){ _mapPB(L,t); drawPoas(L,t); drawBlessees(L,t); };
// ---------- les trois propositions (Héliante, Vannière, volcan) ----------
const _cellL=drawPlantCell; drawPlantCell=function(c,i,x,y,L,t){ if(c.sp==="hel"&&c.g>=1&&C>=LOD_C){ const lit=helLit(c), cx=x+C/2, cy=y+C*.45;
    if(lit){ const p=.8+.2*Math.sin(t*1.3+i); glow(cx,cy,C*1.5*p,"255,220,130",L<.5?.32:.2); ctx.save(); ctx.strokeStyle=`rgba(255,230,150,${L<.5?.35:.22})`; ctx.lineWidth=Math.max(1,C*.02);
      for(let q=0;q<8;q++){ const a=q*Math.PI/4+t*.05; ctx.beginPath(); ctx.moveTo(cx+Math.cos(a)*C*.35,cy+Math.sin(a)*C*.35); ctx.lineTo(cx+Math.cos(a)*C*1.2,cy+Math.sin(a)*C*1.2); ctx.stroke(); } ctx.restore(); }
    else { ctx.save(); const bx=x+C/2, by=y+C*.86; ctx.translate(bx,by); ctx.rotate(.15); ctx.scale(.9,.8); ctx.translate(-bx,-by); _cellL(c,i,x,y,L,t); ctx.restore(); return; } }   // à jeun, elle se replie
  _cellL(c,i,x,y,L,t); };
const _drawPlantV=drawPlant; drawPlant=function(sp,g,x,y,t,ph,L){ if(sp!=="van") return _drawPlantV(sp,g,x,y,t,ph,L);   // une touffe de joncs et deux massettes
  const s=C*(.5+.5*g); ctx.save(); ctx.translate(x,y); ctx.lineCap="round";
  for(let k=-3;k<=3;k++){ const a=k*.13+Math.sin(t*.7+k)*.04, l=s*(.55+.12*Math.cos(k*1.7)), tx=Math.sin(a)*l, ty=-Math.cos(a)*l; ctx.strokeStyle=k%2?"#7a8a4a":"#94a45a"; ctx.lineWidth=Math.max(1,s*.025); ctx.beginPath(); ctx.moveTo(k*s*.02,0); ctx.quadraticCurveTo(k*s*.06,-l*.5,tx,ty); ctx.stroke();
    if(k===-2||k===1){ ctx.fillStyle="#6a4a2a"; ctx.beginPath(); ctx.ellipse(tx,ty-s*.04,s*.025,s*.07,a,0,7); ctx.fill(); } }
  ctx.restore(); };
const _cellV=drawPlantCell; drawPlantCell=function(c,i,x,y,L,t){ _cellV(c,i,x,y,L,t); if(c.sp!=="van"||C<LOD_C) return;   // la nasse, couchée entre l'îlot et la vase
  const j=c.web>=0?c.web:vanSide(i), q=j>=0?cellXY(j):{x:x,y:y+C}, mx=(x+q.x)/2+C/2, my=(y+q.y)/2+C*.62+(c.full?0:Math.sin(t*1.2)*C*.03), ang=Math.atan2(q.y-y,q.x-x), R=C*.42, n=L<.5;
  ctx.save(); ctx.translate(mx,my); ctx.rotate(ang);
  ctx.fillStyle=n?"rgba(40,60,40,.8)":"rgba(150,140,80,.75)"; ctx.beginPath(); ctx.ellipse(0,0,R,R*.45,0,0,7); ctx.fill();
  if(c.full){ ctx.fillStyle=n?"#2a1a12":"#4a2e20"; ctx.beginPath(); ctx.ellipse(-R*.15,0,R*.6,R*.3,0,0,7); ctx.fill(); }   // la tourbe dedans
  ctx.strokeStyle=n?"#a8c070":"#7a6a30"; ctx.lineWidth=Math.max(1,C*.015);
  for(let k=-3;k<=3;k++){ ctx.beginPath(); ctx.ellipse(k*R*.25,0,R*.12,R*.45*Math.sqrt(1-Math.pow(k*.25,2)),0,0,7); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0,0,R,R*.45,0,0,7); ctx.stroke();
  if(c.full){ const r=C*(.04+.1*(c.gp||0)); glow(0,0,r*3,"120,210,230",.3); const g2=ctx.createRadialGradient(-r*.3,-r*.4,1,0,0,r*1.2); g2.addColorStop(0,"rgba(240,255,255,.95)"); g2.addColorStop(1,"rgba(90,170,200,.85)");
    ctx.fillStyle=g2; ctx.beginPath(); ctx.arc(0,0,r,0,7); ctx.fill(); ctx.fillStyle="#4a2e20"; ctx.beginPath(); ctx.arc(0,r*.2,r*.4,0,7); ctx.fill(); }
  ctx.restore(); };
const _drawPlantF2=drawPlant; drawPlant=function(sp,g,x,y,t,ph,L){ if(sp!=="fdc") return _drawPlantF2(sp,g,x,y,t,ph,L);
  const s=C*(.5+.5*g), open=CURC&&CURC.fl?1:CURC&&state.terrain[CURI]==="cendre"?Math.min(1,(VOL.ashT||0)/6):0; ctx.save(); ctx.translate(x,y); ctx.lineCap="round";
  ctx.strokeStyle=L<.5?"#5a6a5a":"#6a7a5a"; ctx.lineWidth=Math.max(1,s*.03); ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(-s*.05,-s*.25,0,-s*(.3+.2*open)); ctx.stroke();
  const hy=-s*(.3+.2*open);
  if(open<.05){ ctx.fillStyle=L<.5?"#5a5458":"#8a8480"; ctx.beginPath(); ctx.ellipse(0,hy,s*.05,s*.08,0,0,7); ctx.fill(); }   // le bourgeon gris qui dort
  else { glow(0,hy,s*.3*open,"255,150,60",.35*open); for(let k=0;k<8;k++){ const a=k*Math.PI/4+t*.05; ctx.fillStyle=k%2?"#fff4e8":"#ff9a40"; ctx.beginPath(); ctx.ellipse(Math.cos(a)*s*.1*open,hy+Math.sin(a)*s*.1*open,s*.07*open,s*.03*open,a,0,7); ctx.fill(); }
    ctx.fillStyle="#c84a20"; ctx.beginPath(); ctx.arc(0,hy,s*.04,0,7); ctx.fill(); }
  ctx.restore(); };
let CURI=-1; const _cellF=drawPlantCell; drawPlantCell=function(c,i,x,y,L,t){ CURI=i; CURC=c; _cellF(c,i,x,y,L,t); };
function drawVolcano(L,t){ if(VOL.i<0||C<LOD_C) return; const p=cellXY(VOL.i), cx=p.x+C/2, by=p.y+C*.9, w=C*1.6, h=C*1.25, n=L<.5, R=VOL.ready;
  ctx.save(); ctx.fillStyle=n?"#2a2024":"#7a6458"; ctx.beginPath(); ctx.moveTo(cx-w,by); ctx.quadraticCurveTo(cx-w*.45,by-h*.5,cx-w*.25,by-h); ctx.lineTo(cx+w*.25,by-h); ctx.quadraticCurveTo(cx+w*.45,by-h*.5,cx+w,by); ctx.closePath(); ctx.fill();
  ctx.strokeStyle=n?"#3a2e30":"#5a4840"; ctx.lineWidth=Math.max(1,C*.02); for(let k=-2;k<=2;k++){ ctx.beginPath(); ctx.moveTo(cx+k*w*.08,by-h*.95); ctx.quadraticCurveTo(cx+k*w*.25,by-h*.5,cx+k*w*.45,by); ctx.stroke(); }
  ctx.fillStyle=`rgb(${Math.round(60+180*R)},${Math.round(40+60*R)},30)`; ctx.beginPath(); ctx.ellipse(cx,by-h,w*.25,h*.08,0,0,7); ctx.fill();   // le cratère, qui rougit quand il se prépare
  if(R>0) glow(cx,by-h,C*(.4+.6*R),"255,110,40",.2+.4*R);
  if(R>.25&&VOL.blow<=0&&VOL.ash<=0) for(let q=0;q<3;q++){ const f=(t*.9+q/3)%1, j=Math.sin(t*7+q*2)>.2; if(!j) continue; ctx.strokeStyle=`rgba(255,255,255,${.7*(1-f)})`; ctx.lineWidth=Math.max(2,C*.05*(1-f)); ctx.beginPath(); const sx=cx+(q-1)*w*.12; ctx.moveTo(sx,by-h); ctx.lineTo(sx+Math.sin(t+q)*C*.1,by-h-f*C*1.1); ctx.stroke(); }   // des sauts de vapeur
  if(R>.6) for(let q=0;q<3;q++){ const f=Math.min(1,(R-.6)/.4), side=q-1, x0=cx+side*w*.18, len=h*(.3+.5*f)*(.6+.4*Math.sin(t*.6+q)); ctx.strokeStyle=`rgba(255,${120+40*Math.sin(t*3+q)},40,.85)`; ctx.lineWidth=Math.max(2,C*.04); ctx.beginPath(); ctx.moveTo(x0,by-h); ctx.quadraticCurveTo(x0+side*w*.15,by-h+len*.5,x0+side*w*.25,by-h+len); ctx.stroke(); glow(x0+side*w*.25,by-h+len,C*.15,"255,120,40",.5); }   // des épanchements de lave
  if(VOL.blow>0||(VOL.ash>VOL_ASH-10)){ for(let q=0;q<10;q++){ const f=((t*.25+q/10)%1), x=cx+Math.sin(q*2.3+t*.3)*C*(.3+1.6*f), y=by-h-f*C*2.6; ctx.fillStyle=n?`rgba(120,110,120,${.55*(1-f)})`:`rgba(150,140,140,${.6*(1-f)})`; ctx.beginPath(); ctx.arc(x,y,C*(.2+.5*f),0,7); ctx.fill(); } }   // le souffle, doux
  ctx.restore(); }
const _growthsV=drawGrowths; drawGrowths=function(L,t){ drawVolcano(L,t); _growthsV(L,t); };

// ---------- les mécaniques pour le plaisir ----------
function raftXY(R){ const [c0,r0]=pathRC(R.k), [c1,r1]=pathRC(R.k+1), f=R.p; return [GX+(c0+(c1-c0)*f+.5)*C, GY+(r0+(r1-r0)*f+.5)*C]; }
function drawRafts(L,t){ if(!PATH.length||C<LOD_C) return; const n=L<.5;
  // le courant : des rides qui filent, et des lentilles d'eau qui dérivent (on y lit la route des radeaux)
  ctx.save(); for(let q=0;q<70;q++){ const h=hash(q*3.7), s=(FUN_T*RAFT_V*.85+h*PATH.length)%(PATH.length-1), k=Math.floor(s), f=s-k, [c0,r0]=pathRC(k), [c1,r1]=pathRC(k+1), off=(hash(q*9.1)-.5)*2.2;
    const x=GX+(c0+(c1-c0)*f+.5)*C, y=GY+(r0+(r1-r0)*f+.5+off)*C; if(x<-C||y<-C||x>W+C||y>H+C) continue;
    if(q%3){ for(let d=0;d<3;d++){ ctx.fillStyle=n?"rgba(140,230,150,.75)":"rgba(110,170,70,.9)"; ctx.beginPath(); ctx.arc(x+(hash(q+d)-.5)*C*.12,y+(hash(q*2+d)-.5)*C*.08,C*.03,0,7); ctx.fill(); } }
    else { ctx.strokeStyle=n?"rgba(150,230,255,.35)":"rgba(240,255,255,.55)"; ctx.lineWidth=Math.max(1,C*.015); const a=Math.atan2(r1-r0,c1-c0); ctx.beginPath(); ctx.moveTo(x-Math.cos(a)*C*.18,y-Math.sin(a)*C*.18); ctx.lineTo(x+Math.cos(a)*C*.18,y+Math.sin(a)*C*.18); ctx.stroke(); } }
  // les places de la berge où l'on peut planter un Roseau (toucher pour planter ou retirer)
  for(const i of BANK){ if(state.grid[i]) continue; const {x,y}=cellXY(i); if(x<-C||y<-C||x>W||y>H) continue; ctx.strokeStyle=n?"rgba(160,230,200,.22)":"rgba(70,100,60,.25)"; ctx.setLineDash([C*.06,C*.08]); ctx.lineWidth=Math.max(1,C*.012); ctx.beginPath(); ctx.arc(x+C/2,y+C/2,C*.22,0,7); ctx.stroke(); }
  ctx.setLineDash([]);
  for(const R of RAFTS){ const [x,y]=raftXY(R), bob=Math.sin(t*1.3+R.ph)*C*.03, k=R.stop?Math.min(1,(FUN_T-R.st)/3):0, gr=Math.min(1,(FUN_T-R.born)/2);
    ctx.fillStyle=`rgba(0,0,0,${n?.25:.15})`; ctx.beginPath(); ctx.ellipse(x,y+C*.12,C*.5*gr,C*.22*gr,0,0,7); ctx.fill();
    ctx.fillStyle=n?"#2a4a30":"#7a9a52"; ctx.beginPath(); for(let q=0;q<=16;q++){ const a=q/16*6.283, rr=C*.46*gr*(1+.08*Math.sin(q*3+R.ph)); ctx.lineTo(x+Math.cos(a)*rr,y+bob+Math.sin(a)*rr*.45); } ctx.fill();
    if(k>0){ ctx.strokeStyle=n?`rgba(150,230,120,${.6*k})`:`rgba(80,120,40,${.8*k})`; ctx.lineWidth=Math.max(1,C*.018); for(let q=0;q<7;q++){ const a=q*.9+R.ph, px=x+Math.cos(a)*C*.36, py=y+bob+Math.sin(a)*C*.15; ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(px-C*.03,py-C*.13*k); ctx.moveTo(px,py); ctx.lineTo(px+C*.03,py-C*.15*k); ctx.stroke(); } }   // ancré : il prend racine, des joncs y poussent
    const oldS=S; S=C/150; drawFlore("spg",gr,x-C*.12,y+bob+C*.12,t,R.ph,L); if(R.sp&&gr>.8){ CURC=null; drawPlant(R.sp,.9,x+C*.18,y+bob+C*.08,t,R.ph,L); } S=oldS; }
  ctx.restore(); }
function drawBubbles(L,t){ if(!RSPS.length||C<LOD_C) return; const n=L<.5; ctx.save();
  for(const b of BUBS){ const p=cellXY(b.from), x0=p.x+C/2, y0=p.y+C*.4; let x1=x0, y1=y0-C*1.2; if(b.to>=0){ const q=cellXY(b.to); x1=q.x+C/2; y1=q.y+C*.45; }
    const f=b.f, x=x0+(x1-x0)*f+Math.sin(f*9+b.gen)*C*.06, y=y0+(y1-y0)*f-Math.sin(f*Math.PI)*C*.6, r=C*(.07+.04*Math.sin(t*3+b.gen));
    if(b.to<0&&f>.85){ ctx.globalAlpha=(1-f)/.15; }
    glow(x,y,r*3,n?"190,250,170":"255,255,240",n?.3:.25); const g=ctx.createRadialGradient(x-r*.35,y-r*.35,1,x,y,r); g.addColorStop(0,"rgba(255,255,255,.85)"); g.addColorStop(.7,n?"rgba(170,240,160,.25)":"rgba(210,240,230,.25)"); g.addColorStop(1,n?"rgba(190,255,180,.7)":"rgba(160,200,190,.7)");
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill(); ctx.globalAlpha=1; }
  if(FUN_T-breathT<4){ const k=(FUN_T-breathT)/4, i0=LOTS[0]; if(i0!=null){ const q=cellXY(i0); ctx.strokeStyle=`rgba(255,220,240,${.5*(1-k)})`; ctx.lineWidth=Math.max(1,C*.02); ctx.beginPath(); ctx.ellipse(q.x+C/2-C*3,q.y+C/2,C*9*k,C*4*k,0,0,7); ctx.stroke(); } }
  for(const i of BUBA){ if(state.grid[i]) continue; const {x,y}=cellXY(i); if(x<-C||y<-C||x>W||y>H) continue; ctx.strokeStyle=n?"rgba(255,200,230,.16)":"rgba(140,70,100,.18)"; ctx.setLineDash([C*.05,C*.08]); ctx.lineWidth=Math.max(1,C*.01); ctx.beginPath(); ctx.arc(x+C/2,y+C/2,C*.16,0,7); ctx.stroke(); }
  ctx.restore(); }
const _drawPlantLot=drawPlant; drawPlant=function(sp,g,x,y,t,ph,L){ if(sp!=="lot"||!CURC||CURC.sp!=="lot"||!RSPS.length) return _drawPlantLot(sp,g,x,y,t,ph,L);
  const o=Math.max(0,Math.min(1,(CURC.open||0)>LOT_OPEN-.6?(LOT_OPEN-CURC.open)/.6:(CURC.open||0)/1.2));
  if(o>.05){ glow(x,y-C*.25,C*.6*o,L<.5?"255,150,220":"255,200,230",.35*o); ctx.save(); ctx.translate(x,y); ctx.scale(.6+.4*o,.6+.4*o); ctx.translate(-x,-y); _drawPlantLot(sp,g,x,y,t,ph,L); ctx.restore(); return; }
  const s=C*.9; ctx.save(); ctx.translate(x,y); ctx.fillStyle=L<.5?"#1f5a40":"#4f8a4a"; ctx.beginPath(); ctx.ellipse(0,-s*.05,s*.34,s*.12,0,.25,6.1); ctx.lineTo(0,-s*.05); ctx.fill();   // le nénuphar
  ctx.strokeStyle="#4a6a3a"; ctx.lineWidth=Math.max(1,s*.02); ctx.beginPath(); ctx.moveTo(0,-s*.06); ctx.lineTo(Math.sin(t*.8+ph)*s*.01,-s*.22); ctx.stroke();
  ctx.fillStyle=L<.5?"#c06a9a":"#e89ab8"; ctx.beginPath(); ctx.ellipse(Math.sin(t*.8+ph)*s*.01,-s*.3,s*.06,s*.1,0,0,7); ctx.fill(); ctx.strokeStyle=L<.5?"#ffb0d8":"#c06a8a"; ctx.lineWidth=Math.max(1,s*.012); ctx.beginPath(); ctx.moveTo(0,-s*.4); ctx.lineTo(0,-s*.22); ctx.stroke();   // le bouton fermé
  ctx.restore(); };
// ---------- le foisonnement : le Marais se couvre tout seul de joncs, d'iris, de lentilles d'eau et de petits nénuphars (du décor, sans case ni récolte) ;
// dru autour des îlots qui tiennent, rare près de la vase noire
const _mapFun=drawMapArbre; drawMapArbre=function(L,t){ _mapFun(L,t); if(C<LOD_C) return; const n=L<.45; ctx.save(); ctx.lineCap="round";
  for(const i of visibleCells()){ if(BIOME_MAP[i]!==MARAIS||state.fog[i]||state.grid[i]) continue; const tr=state.terrain[i]; if(tr!=="vase"&&tr!=="butte") continue; const {x,y}=cellXY(i);
    let near=0; for(const d of [0,1,2,3]){ const j=nbr(i,d); if(j>=0&&state.terrain[j]==="vasenoire") near=1; } if(near) continue;
    const h=hash(i*41.7);
    if(tr==="butte"||h<.1){ const n2=tr==="butte"?3:2; for(let q=0;q<n2;q++){ const bx=x+C*(.15+.7*hash(i*43+q)), by=y+C*(.55+.4*hash(i*47+q)), hh=C*(.25+.25*hash(i*53+q)), sw=Math.sin(t*.9+i+q)*C*.03;   // joncs
        ctx.strokeStyle=n?"rgba(120,210,160,.6)":"#6a8a3a"; ctx.lineWidth=Math.max(1,C*.014); ctx.beginPath(); ctx.moveTo(bx,by); ctx.quadraticCurveTo(bx,by-hh*.6,bx+sw,by-hh); ctx.stroke();
        if(hash(i*59+q)<.35){ ctx.fillStyle=n?"#5a3a2a":"#6a4a2a"; ctx.beginPath(); ctx.ellipse(bx+sw*.8,by-hh*.85,C*.02,C*.06,0,0,7); ctx.fill(); } } }
    if(hash(i*61.3)<(tr==="butte"?.3:.06)){ const ix=x+C*(.2+.6*hash(i*67)), iy=y+C*(.5+.3*hash(i*71)), hh=C*.35, sw=Math.sin(t*.7+i)*C*.02, col=hash(i*73)<.6?(n?"#b98cff":"#7a5ac8"):(n?"#ffe27a":"#e8c030");   // un iris
      ctx.strokeStyle=n?"#4a8a6a":"#5a8a3a"; ctx.lineWidth=Math.max(1,C*.016); ctx.beginPath(); ctx.moveTo(ix,iy); ctx.lineTo(ix+sw,iy-hh); ctx.stroke(); ctx.beginPath(); ctx.moveTo(ix-C*.02,iy); ctx.quadraticCurveTo(ix-C*.08,iy-hh*.5,ix-C*.05,iy-hh*.8); ctx.stroke();
      ctx.fillStyle=col; for(let q=0;q<3;q++){ const a=-Math.PI/2+(q-1)*1.1; ctx.beginPath(); ctx.ellipse(ix+sw+Math.cos(a)*C*.04,iy-hh+Math.sin(a)*C*.04,C*.045,C*.022,a,0,7); ctx.fill(); }
      if(n) glow(ix+sw,iy-hh,C*.12,col==="#ffe27a"?"255,226,122":"185,140,255",.25); }
    if(tr==="vase"&&h>.86){ for(let q=0;q<5;q++){ ctx.fillStyle=n?"rgba(130,220,140,.55)":"rgba(110,160,60,.8)"; ctx.beginPath(); ctx.arc(x+C*(.2+.6*hash(i*79+q)),y+C*(.2+.6*hash(i*83+q)),C*.025,0,7); ctx.fill(); } }   // des lentilles d'eau
    if(tr==="vase"&&h>.93){ ctx.fillStyle=n?"#1f5a40":"#5a8a4a"; ctx.beginPath(); ctx.ellipse(x+C*.5,y+C*.6,C*.16,C*.07,hash(i)*2,.3,6.1); ctx.lineTo(x+C*.5,y+C*.6); ctx.fill(); } }   // un petit nénuphar
  ctx.restore(); };
const _drawPlantFl=drawPlant; drawPlant=function(sp,g,x,y,t,ph,L){ if(sp!=="flm") return _drawPlantFl(sp,g,x,y,t,ph,L);
  const s=C*(.55+.6*g), cols=(CURC&&CURC.sp==="flm"&&CURC.cols)||[], on=cols.length>0, n=L<.5; ctx.save(); ctx.translate(x,y); ctx.lineCap="round";
  ctx.strokeStyle=n?"#3a2a2a":"#4a3428"; ctx.lineWidth=Math.max(1.5,s*.04); ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(-s*.06,-s*.25,0,-s*.45); ctx.stroke();
  for(const [a,l] of [[-2.4,.16],[-.7,.14]]){ ctx.fillStyle=n?"#3a3a2a":"#5a5a3a"; ctx.save(); ctx.translate(0,-s*.18); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(s*l*.5,0,s*l*.5,s*.035,0,0,7); ctx.fill(); ctx.restore(); }
  const cx=0, cy=-s*.47, N=6;
  if(on){ const base=FLAME[cols[0]][0]; glow(cx,cy-s*.08,s*.55,(()=>{ const h=parseInt(base.slice(1),16); return `${h>>16},${h>>8&255},${h&255}`; })(),n?.45:.3); }
  for(let q=0;q<N;q++){ const a=-Math.PI/2+(q-(N-1)/2)*.42, fl=.75+.25*Math.sin(t*(7+q)+ph+q*2)+.1*Math.sin(t*13+q), L2=s*(on?.42:.14)*fl, k=on?FLAME[cols[q%cols.length]]:["#a04020","#ff9a50"], px=cx+Math.cos(a)*s*.03, py=cy;
    const tx=px+Math.cos(a)*L2, ty=py+Math.sin(a)*L2-(on?s*.06:0), wv=Math.sin(t*9+q)*s*.02;
    const gr=ctx.createLinearGradient(px,py,tx,ty); gr.addColorStop(0,k[1]); gr.addColorStop(.5,k[0]); gr.addColorStop(1,on?k[0]+"00":"#ff9a5000");
    ctx.fillStyle=gr; ctx.beginPath(); ctx.moveTo(px-Math.sin(a)*s*.045,py+Math.cos(a)*s*.045); ctx.quadraticCurveTo(px+Math.cos(a)*L2*.6+wv-Math.sin(a)*s*.06,py+Math.sin(a)*L2*.6+Math.cos(a)*s*.06,tx+wv,ty);
    ctx.quadraticCurveTo(px+Math.cos(a)*L2*.6+wv+Math.sin(a)*s*.06,py+Math.sin(a)*L2*.6-Math.cos(a)*s*.06,px+Math.sin(a)*s*.045,py-Math.cos(a)*s*.045); ctx.fill(); }
  ctx.fillStyle=on?"#fff4d8":"#c06030"; ctx.beginPath(); ctx.arc(cx,cy,s*.04,0,7); ctx.fill();
  if(on&&cols.includes("fer")) for(let q=0;q<5;q++){ const f=(t*.8+q/5+ph)%1; ctx.fillStyle=`rgba(255,220,120,${1-f})`; ctx.beginPath(); ctx.arc(cx+Math.sin(q*2.3+t)*s*.2*f,cy-s*.1-f*s*.4,Math.max(.8,s*.012),0,7); ctx.fill(); }   // les étincelles du fer
  ctx.restore(); };
// les places autour des Flammèches (toucher pour changer de voisine : rien, Fumerolle, Respirante, Fougère ferreuse, Perlière, Pyrolle)
function drawFlSlots(L,t){ if(!FLSLOT.size||C<LOD_C) return; ctx.save(); const n=L<.5; for(const i of FLSLOT){ if(state.grid[i]) continue; const {x,y}=cellXY(i); if(x<-C||y<-C||x>W||y>H) continue;
    ctx.strokeStyle=n?"rgba(255,190,140,.2)":"rgba(120,70,40,.22)"; ctx.setLineDash([C*.05,C*.08]); ctx.lineWidth=Math.max(1,C*.01); ctx.beginPath(); ctx.arc(x+C/2,y+C/2,C*.18,0,7); ctx.stroke(); } ctx.restore(); }
const _cellVent=drawPlantCell; drawPlantCell=function(c,i,x,y,L,t){ const b=c.t==="p"&&c.g>=1&&HPREF[c.sp]!=null&&inHot(i)&&!heatMood(c,i)?ventBreath(i):0; if(!b||C<LOD_C) return _cellVent(c,i,x,y,L,t);
  const bx=x+C/2, by=y+C*.86, k=1+.07*b; ctx.save(); ctx.translate(bx,by); ctx.scale(1/Math.sqrt(k),k); ctx.translate(-bx,-by); _cellVent(c,i,x,y,L,t); ctx.restore(); };
function drawVents(L,t){ if(C<LOD_C) return; ctx.save(); VENTS.forEach((v,k)=>{ const h=HOT[k]; if(!h) return; const cx=GX+h.x*C, cy=GY+h.y*C; if(cx<-6*C||cy<-6*C||cx>W+6*C||cy>H+6*C) return; const f=v.ph%1, load=f<.82?f/.82:0;
    for(let q=0;q<Math.round(2+6*load);q++){ const a=hash(q*7+k)*6.28, ff=(t*.5+q/8)%1; ctx.fillStyle=`rgba(255,250,240,${.25*load*(1-ff)})`; ctx.beginPath(); ctx.arc(cx+Math.cos(a)*C*.4,cy-ff*C*.6,C*(.05+.06*ff),0,7); ctx.fill(); }   // la vapeur qui s'accumule
    if(v.blow>0){ for(let q=0;q<14;q++){ const ff=((1-v.blow)*1.4+q/14)%1, sp=(hash(q*3+k)-.5)*C*.8*ff; glow(cx+sp,cy-C*.3-ff*C*2.6,C*(.2+.35*ff),"255,250,240",.5*v.blow*(1-ff)); }   // le souffle
      ctx.strokeStyle=`rgba(255,230,200,${.5*v.blow})`; ctx.lineWidth=Math.max(1,C*.02); ctx.beginPath(); ctx.arc(cx,cy,C*(1.5+3.7*(1-v.blow)),0,7); ctx.stroke(); } });
  if(FUN_T-ventChord<3&&HOT.length>1){ const k=(FUN_T-ventChord)/3, a=HOT[0], b=HOT[1]; ctx.strokeStyle=`rgba(255,220,150,${.6*(1-k)})`; ctx.lineWidth=Math.max(1,C*.03); ctx.beginPath(); ctx.moveTo(GX+a.x*C,GY+a.y*C-C); ctx.quadraticCurveTo(GX+(a.x+b.x)/2*C,GY+Math.min(a.y,b.y)*C-C*3,GX+b.x*C,GY+b.y*C-C); ctx.stroke(); }
  ctx.restore(); }
function drawMyc(L,t){ if(!MYC.length||C<LOD_C) return; const n=L<.5; ctx.save();
  for(const m of MYC){ const {x,y}=cellXY(m.i); if(x<-2*C||y<-2*C||x>W+C||y>H+C) continue; const ph=((FUN_T+m.g*.37)%MYC_P)-m.d*MYC_D, pu=ph>=0&&ph<1.2?Math.sin(ph/1.2*Math.PI):0;
    if(pu>0) glow(x+C/2,y+C*.35,C*(.6+.5*pu),"120,230,255",(n?.45:.25)*pu);
    if(m.from>=0){ const p=cellXY(m.from), k=(((FUN_T+m.g*.37)%MYC_P)-(m.d-1)*MYC_D)/MYC_D; if(k>=0&&k<=1){ const px=p.x+C/2+(x-p.x)*k, py=p.y+C*.8+(y-p.y)*k; glow(px,py,C*.18,"150,240,255",n?.7:.45); ctx.fillStyle="rgba(220,255,255,.9)"; ctx.beginPath(); ctx.arc(px,py,Math.max(1,C*.025),0,7); ctx.fill(); } } }
  ctx.restore(); }
const _growthsFun=drawGrowths; drawGrowths=function(L,t){ _growthsFun(L,t); drawVents(L,t); drawRafts(L,t); drawBubbles(L,t); drawFlSlots(L,t); drawMyc(L,t); };

// ---------- la Tisseuse, ses modèles ----------
// ---------- la Tisseuse : quatre autres modèles, moins géométriques (à comparer ; Jonas choisira) ----------
// Même logique pour tous : tendue entre la lumière (côté plante) et le noir (la case voisine), elle luit doré côté jour,
// violet côté nuit ; la graine de crépuscule mûrit dans ce qu'elle tisse (c.gp). Relâchée (c.web<0), tout pâlit et retombe.
const tisStyleOf=(c,i)=>TIS.includes(i)?TIS_STYLE:(c.style||0);   // le modèle de toile d'une Tisseuse (0 : la toile d'origine)
const TIS_NAMES=["Toile (actuelle)","A · Voile de soie","B · Rideau de perles (choisi)","C · Éventail de filaments","D · Nid tissé"];
const TIS_SUBS=["toile en étoile","fils qui flottent, rosée qui luit","fils pendants, perles lumineuses","filaments qui se ramifient","une bourse tressée, la graine dedans"];
let TIS_STYLE=2;   // le modèle de la Tisseuse de la clairière (0 = la toile actuelle)
const tisCol=(f,a)=>{ const r=Math.round(255-(255-150)*f), g=Math.round(214-(214-120)*f), b=Math.round(130+(255-130)*f); return `rgba(${r},${g},${b},${a})`; };   // doré → violet
function tisSeed(x,y,r,t,L,taut,g){ if(taut) glow(x,y,r*3.2,L<.5?"170,150,255":"255,210,120",.25+.35*g);
  const rot=Math.cos(t*.7); ctx.save(); ctx.translate(x,y); ctx.scale(Math.max(.3,Math.abs(rot)),1); ctx.beginPath(); ctx.ellipse(0,0,r*.75,r,0,0,7); ctx.clip();
  ctx.fillStyle=rot>0?"#3c3458":"#e8b04a"; ctx.fillRect(-r,-r,r,2*r); ctx.fillStyle=rot>0?"#e8b04a":"#3c3458"; ctx.fillRect(0,-r,r,2*r); ctx.restore(); }
function drawTisV(st,c,i,x,y,L,t){ const ax=x+C/2, ay=y+C*.86-C*.62, j=c.web>=0?c.web:tisSide(i), taut=c.web>=0, g=c.gp||0, nt=L<.5?1:.6;
  let bx=ax+C, by=ay+C*.25; if(j>=0){ const q=cellXY(j); bx=q.x+C/2; by=q.y+C*.5; }
  const dx=bx-ax, dy=by-ay; ctx.save(); ctx.lineCap="round";
  if(st===1){   // A. le voile de soie : des fils fins qui flottent du haut de la plante jusqu'au noir, la rosée y luit et glisse
    for(let k=0;k<16;k++){ const h=hash(k*7.3+i), h2=hash(k*3.1+i*.7), sx=ax+(h-.5)*C*.12, sy=ay+h2*C*.25, ex=bx+(h2-.5)*C*.7, ey=by+(h-.5)*C*.7,
        sag=C*(taut?.12+.22*h:.45+.2*h), sw=Math.sin(t*.6+k*1.3)*C*.05, mx=(sx+ex)/2+sw, my=(sy+ey)/2+sag;
      const gr=ctx.createLinearGradient(sx,sy,ex,ey); gr.addColorStop(0,taut?tisCol(0,.45*nt+.1):"rgba(170,170,170,.3)"); gr.addColorStop(1,taut?tisCol(1,.45*nt+.1):"rgba(120,120,140,.3)");
      ctx.strokeStyle=gr; ctx.lineWidth=Math.max(.6,C*.008); ctx.beginPath(); ctx.moveTo(sx,sy); ctx.quadraticCurveTo(mx,my,ex,ey); ctx.stroke();
      if(taut) for(let q=0;q<2;q++){ const f=(t*.04+h*.7+q*.5)%1, u=1-f, px=u*u*sx+2*u*f*mx+f*f*ex, py=u*u*sy+2*u*f*my+f*f*ey, pu=.6+.4*Math.sin(t*2+k+q*3);
        glow(px,py,C*.07,f<.5?"255,210,120":"150,120,255",.45*nt*pu); ctx.fillStyle=tisCol(f,.9); ctx.beginPath(); ctx.arc(px,py,Math.max(1,C*.016),0,7); ctx.fill(); } }
    const mx=ax+dx*.5+Math.sin(t*.5)*C*.03, my=ay+dy*.5+C*(taut?.28:.5);   // le cocon, pris dans le voile
    ctx.strokeStyle=taut?"rgba(240,230,210,.5)":"rgba(160,160,160,.4)"; ctx.lineWidth=Math.max(.6,C*.008); for(let k=0;k<5;k++){ ctx.beginPath(); ctx.ellipse(mx,my,C*(.05+.02*g),C*(.08+.04*g),k*.6,0,7); ctx.stroke(); }
    tisSeed(mx,my,C*(.04+.07*g),t,L,taut,g); }
  else if(st===2){   // B. le rideau de perles : une tige-hamac au-dessus de la frontière, des fils pendants semés de perles qui s'allument
    const ex=bx+(Math.abs(dx)<C*.3?C*.75:0), ey=by-C*.4, cx=(ax+ex)/2, cy=Math.min(ay,by)-C*.45, P=f=>{ const u=1-f; return [u*u*ax+2*u*f*cx+f*f*ex, u*u*ay+2*u*f*cy+f*f*ey]; };
    ctx.strokeStyle=taut?(L<.5?"#6a5a8a":"#7a6a4a"):"#8a8a8a"; ctx.lineWidth=Math.max(1.2,C*.025); ctx.beginPath(); ctx.moveTo(ax,ay); ctx.quadraticCurveTo(cx,cy,ex,ey); ctx.stroke();
    for(let k=0;k<11;k++){ const f=.08+k*.085, [px,py]=P(f), h=hash(k*5.7+i), len=C*(taut?.3+.45*h:.15+.2*h)*(k===5?1.25:1), sw=Math.sin(t*.7+k*.9)*C*.04*(taut?1:.4);
      ctx.strokeStyle=taut?tisCol(f,.35+.2*nt):"rgba(160,160,160,.35)"; ctx.lineWidth=Math.max(.6,C*.007); ctx.beginPath(); ctx.moveTo(px,py); ctx.quadraticCurveTo(px+sw*.3,py+len*.5,px+sw,py+len); ctx.stroke();
      if(k===5){ tisSeed(px+sw,py+len+C*.03,C*(.04+.07*g),t,L,taut,g); continue; }
      const nb=3+(h*3|0); for(let q=1;q<=nb;q++){ const v=q/nb, bx2=px+sw*v*v, by2=py+len*v, pu=taut?.5+.5*Math.sin(t*2.2-v*5+k):0;
        if(taut) glow(bx2,by2,C*.06,f<.5?"255,210,120":"130,140,255",.4*nt*pu); ctx.fillStyle=taut?tisCol(f,.55+.4*pu):"rgba(180,180,180,.5)"; ctx.beginPath(); ctx.arc(bx2,by2,Math.max(.9,C*(.01+.008*v)),0,7); ctx.fill(); } } }
  else if(st===3){   // C. l'éventail de filaments : comme un mycélium aérien, il se ramifie vers le noir ; des lueurs y remontent
    const base=Math.atan2(dy,dx), L0=Math.hypot(dx,dy)*.42; let fork=null;
    const br=(px,py,a,len,d,f0)=>{ const h=hash(px*.13+py*.07+d), sw=Math.sin(t*.5+d+h*6)*.06*(taut?1:3), a2=a+sw+(taut?0:.5), qx=px+Math.cos(a2)*len, qy=py+Math.sin(a2)*len+(taut?0:len*.3),
        mx=(px+qx)/2+Math.cos(a2+1.57)*len*.15*(h-.5), my=(py+qy)/2+Math.sin(a2+1.57)*len*.15*(h-.5), f1=Math.min(1,f0+.25);
      ctx.strokeStyle=taut?tisCol(f1,.4+.3*nt):"rgba(160,160,160,.4)"; ctx.lineWidth=Math.max(.6,C*.03*Math.pow(.62,d)); ctx.beginPath(); ctx.moveTo(px,py); ctx.quadraticCurveTo(mx,my,qx,qy); ctx.stroke();
      if(taut){ const f=(t*.35+h+d*.3)%1, u=1-f, lx=u*u*px+2*u*f*mx+f*f*qx, ly=u*u*py+2*u*f*my+f*f*qy; glow(lx,ly,C*.05,f1<.5?"255,210,120":"150,120,255",.5*nt); }
      if(d===0) fork=[qx,qy];
      if(d<4){ const n=d<2?2:2+(h>.5); for(let k=0;k<n;k++) br(qx,qy,a+(k-(n-1)/2)*(.7+.25*h)+(h-.5)*.3,len*.74,d+1,f1); }
      else if(taut){ glow(qx,qy,C*.06,"150,120,255",.55*nt*(.6+.4*Math.sin(t*1.7+h*9))); ctx.fillStyle=tisCol(1,.9); ctx.beginPath(); ctx.arc(qx,qy,Math.max(.8,C*.012),0,7); ctx.fill(); } };
    br(ax,ay,base-.15,L0*.75,0,0);
    if(fork){ ctx.strokeStyle=taut?"rgba(240,225,200,.5)":"rgba(160,160,160,.4)"; ctx.lineWidth=Math.max(.6,C*.008); for(let k=0;k<4;k++){ ctx.beginPath(); ctx.arc(fork[0],fork[1],C*(.07+.03*g),k*1.6+t*.1,k*1.6+t*.1+2.2); ctx.stroke(); } tisSeed(fork[0],fork[1],C*(.04+.07*g),t,L,taut,g); } }
  else if(st===4){   // D. le nid tissé : une tige arquée vers le noir, une bourse tressée qui pend ; la graine luit par l'ouverture
    const hx=ax+dx*.55, hy=Math.min(ay,by)-C*.3, sw=Math.sin(t*.6)*C*.025, nx=hx+sw, ny=hy+C*(taut?.12:.2), W=C*.2, H=C*.42;
    ctx.strokeStyle=L<.5?"#5a5a4a":"#6a6a3a"; ctx.lineWidth=Math.max(1.4,C*.03); ctx.beginPath(); ctx.moveTo(ax,ay+C*.1); ctx.quadraticCurveTo(ax+dx*.2,hy-C*.25,hx,hy); ctx.stroke();
    ctx.lineWidth=Math.max(.8,C*.012); ctx.beginPath(); ctx.moveTo(hx,hy); ctx.lineTo(nx,ny); ctx.stroke();
    const pouch=()=>{ ctx.beginPath(); ctx.moveTo(nx,ny); ctx.bezierCurveTo(nx+W*1.3,ny+H*.25,nx+W*1.1,ny+H*.95,nx+W*.25,ny+H); ctx.lineTo(nx-W*.25,ny+H); ctx.bezierCurveTo(nx-W*1.1,ny+H*.95,nx-W*1.3,ny+H*.25,nx,ny); ctx.closePath(); };
    if(taut) glow(nx,ny+H*.75,C*(.25+.25*g),L<.5?"170,150,255":"255,210,120",(.2+.3*g)*nt);
    ctx.save(); pouch(); const gr=ctx.createLinearGradient(nx-W,0,nx+W,0); gr.addColorStop(0,taut?(L<.5?"#6a5a3a":"#a88a50"):"#8a8a80"); gr.addColorStop(1,taut?(L<.5?"#2a2440":"#4a4060"):"#6a6a70"); ctx.fillStyle=gr; ctx.fill(); ctx.clip();
    ctx.lineWidth=Math.max(.6,C*.009); for(let k=-7;k<=7;k++){ const f=(k+7)/14; ctx.strokeStyle=taut?tisCol(f,.55):"rgba(200,200,200,.4)"; ctx.beginPath(); ctx.moveTo(nx+k*W*.18-W*.6,ny); ctx.quadraticCurveTo(nx+k*W*.18,ny+H*.5,nx+k*W*.18+W*.6,ny+H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(nx+k*W*.18+W*.6,ny); ctx.quadraticCurveTo(nx+k*W*.18,ny+H*.5,nx+k*W*.18-W*.6,ny+H); ctx.stroke(); }
    ctx.restore(); pouch(); ctx.strokeStyle=taut?"rgba(255,230,170,.6)":"rgba(170,170,170,.5)"; ctx.lineWidth=Math.max(.8,C*.012); ctx.stroke();
    ctx.fillStyle="#140e1c"; ctx.beginPath(); ctx.ellipse(nx,ny+H*.88,W*.32,W*.18,0,0,7); ctx.fill();   // l'ouverture
    tisSeed(nx,ny+H*.86,C*(.03+.05*g),t,L,taut,g);
    for(let k=0;k<4;k++){ const h=hash(k*9.1+i), ex=bx+(h-.5)*C*.5, ey=by+(hash(k+3)-.5)*C*.4, sw2=Math.sin(t*.8+k)*C*.04;   // quelques fils lâchés vers le noir, une perle au bout
      ctx.strokeStyle=taut?tisCol(.7,.35+.2*nt):"rgba(160,160,160,.3)"; ctx.lineWidth=Math.max(.5,C*.006); ctx.beginPath(); ctx.moveTo(nx+W*.3,ny+H*.7); ctx.quadraticCurveTo((nx+ex)/2+sw2,(ny+H+ey)/2+C*.1,ex,ey); ctx.stroke();
      if(taut){ const pu=.5+.5*Math.sin(t*1.9+k*2); glow(ex,ey,C*.06,"150,120,255",.5*nt*pu); ctx.fillStyle=tisCol(1,.9); ctx.beginPath(); ctx.arc(ex,ey,Math.max(1,C*.014),0,7); ctx.fill(); } } }
  ctx.restore(); }
const _cellTV=drawPlantCell; drawPlantCell=function(c,i,x,y,L,t){ _cellTV(c,i,x,y,L,t); const s=tisStyleOf(c,i); if(c.sp==="tis"&&s&&C>=LOD_C) drawTisV(s,c,i,x,y,L,t); };
// dans le palais, la lumière de la veine est peinte en halos doux (drawPalaisSol) : pas de cases éclairées en escalier
const _aurasPal=drawAuras; drawAuras=function(L,t,vis){ return _aurasPal(L,t,PAL.box?vis.filter(i=>!palIn(i%COLS,i/COLS|0)):vis); };
// ---------- les terres blessées, lot 1 : les métaux ----------
// l'eau qui lave : le ruisseau, et des gouttes qui courent de la source au bout, et se chargent de violet en passant ;
// le bassin de boues, irisé, qui grandit avec ce qu'il reçoit ; une plante de la prairie salie, qui pâlit
function drawMetaux(L,t){ if(!WASH.length||C<LOD_C) return; const n=L<.45; ctx.save();
  if(BASIN.cells.length){ const x=GX+BASIN.x*C, y=GY+BASIN.y*C, f=.35+.65*BASIN.fill, rx=BASIN.rx*C*f, ry=BASIN.ry*C*f;
    if(x>-6*C&&x<W+6*C&&y>-4*C&&y<H+4*C){ ctx.save(); ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,7); ctx.clip();
      const g=ctx.createRadialGradient(x,y,0,x,y,rx); g.addColorStop(0,n?"rgba(24,16,40,.85)":"rgba(48,38,58,.85)"); g.addColorStop(1,n?"rgba(40,30,60,.6)":"rgba(76,60,84,.6)"); ctx.fillStyle=g; ctx.fillRect(x-rx,y-ry,2*rx,2*ry);
      for(let k=0;k<6;k++){ const ff=.25+k*.12, hue=(200+k*45+t*12)%360; ctx.strokeStyle=`hsla(${hue},70%,${n?60:55}%,${(.24-.02*k)*BASIN.fill+.04})`; ctx.lineWidth=C*.3; ctx.beginPath(); ctx.ellipse(x+Math.sin(t*.2+k)*C*.3,y+Math.cos(t*.17+k)*C*.15,rx*ff,ry*ff,.1*Math.sin(t*.1+k),0,7); ctx.stroke(); }
      ctx.restore(); ctx.strokeStyle=n?"rgba(200,160,255,.3)":"rgba(90,60,90,.4)"; ctx.lineWidth=Math.max(1,C*.025); ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,7); ctx.stroke(); } }
  for(const Lw of WASH){ const on=washOn(Lw), pts=Lw.nodes.map(i=>{ const q=cellXY(i); return [q.x+C/2,q.y+C/2]; });
    ctx.lineCap="round"; ctx.lineJoin="round"; const path=()=>{ ctx.beginPath(); pts.forEach(([x,y],k)=>k?ctx.lineTo(x,y):ctx.moveTo(x,y)); };   // le ruisseau : une berge sombre, l'eau, un reflet qui court
    path(); ctx.strokeStyle=n?"rgba(20,30,50,.6)":"rgba(70,60,50,.45)"; ctx.lineWidth=C*.5; ctx.stroke();
    path(); ctx.strokeStyle=n?"rgba(60,110,170,.95)":"rgba(80,140,190,.95)"; ctx.lineWidth=C*.36; ctx.stroke();
    path(); ctx.strokeStyle=n?"rgba(150,210,255,.5)":"rgba(200,235,255,.6)"; ctx.lineWidth=C*.06; ctx.setLineDash([C*.25,C*.35]); ctx.lineDashOffset=-t*C*.8; ctx.stroke(); ctx.setLineDash([]);
    if(!on) continue; const segs=pts.length-1;
    for(let k=0;k<7;k++){ const f=(t*.18+k/7)%1, s=f*segs, j=Math.min(segs-1,s|0), u=s-j, x=pts[j][0]+(pts[j+1][0]-pts[j][0])*u, y=pts[j][1]+(pts[j+1][1]-pts[j][1])*u;
      ctx.fillStyle=`rgba(${Math.round(110+90*f)},${Math.round(180-80*f)},${Math.round(255-30*f)},.85)`; ctx.beginPath(); ctx.moveTo(x,y-C*.09); ctx.quadraticCurveTo(x+C*.07,y+C*.02,x,y+C*.06); ctx.quadraticCurveTo(x-C*.07,y+C*.02,x,y-C*.09); ctx.fill(); }   // la goutte se charge de violet en descendant
    const e=pts[pts.length-1]; for(let k=0;k<2;k++){ const f=(t*.7+k/2)%1; ctx.strokeStyle=`rgba(${Lw.into==="bassin"?"180,150,220":"200,120,200"},${.6*(1-f)})`; ctx.lineWidth=Math.max(1,C*.02); ctx.beginPath(); ctx.ellipse(e[0],e[1],C*.5*f,C*.25*f,0,0,7); ctx.stroke(); } }   // là où l'eau arrive
  ctx.restore(); }
const _mapMt=drawMapArbre; drawMapArbre=function(L,t){ _mapMt(L,t); drawMetaux(L,t); };
// la Calaminaire qui se charge : ses feuilles virent à l'argent ; pleine, un anneau argenté qui bat ; touchable, une main
const _cellMine=drawPlantCell; drawPlantCell=function(c,i,x,y,L,t){ _cellMine(c,i,x,y,L,t); if(!c.ph||C<LOD_C) return; const ch=c.ch||0, cx=x+C/2, cy=y+C*.55;
  ctx.save(); if(ch>.05){ for(let k=0;k<7;k++){ const a=k/7*Math.PI*2+hash(i)*3, r=C*(.18+.1*hash(i+k)); ctx.fillStyle=`rgba(225,230,242,${.85*ch})`; ctx.beginPath(); ctx.ellipse(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.6,C*.07,C*.035,a,0,7); ctx.fill(); } }
  if(ch>=1){ const b=.5+.5*Math.sin(t*3); ctx.strokeStyle=`rgba(225,230,245,${.4+.4*b})`; ctx.lineWidth=Math.max(1.5,C*.04); ctx.beginPath(); ctx.arc(cx,cy,C*(.48+.05*b),0,7); ctx.stroke(); }
  if(c.got){ ctx.fillStyle=L<.45?"#e6eaf4":"#5a5e6a"; ctx.font=`${Math.round(Math.max(9,C*.16))}px Georgia,serif`; ctx.textAlign="center"; ctx.fillText("×"+c.got,cx+C*.42,y+C*.12); }
  ctx.restore(); };
const _cellDirty=drawPlantCell; drawPlantCell=function(c,i,x,y,L,t){ _cellDirty(c,i,x,y,L,t); if(!c.dirty||C<LOD_C||c.ph) return; ctx.save(); ctx.fillStyle="rgba(140,90,150,.4)"; ctx.beginPath(); ctx.ellipse(x+C/2,y+C*.75,C*.42,C*.24,0,0,7); ctx.fill(); ctx.restore(); };

// ---------- d'autres rendus pour un lieu (essais) : pixels 8 et 16 bits, vitrail, gravure, papier découpé ----------
// fxDraw(rect, mode, draw) : le dessin habituel est fait dans une petite toile hors écran, puis repeint autrement. Seule la
// zone du lieu passe par là : le reste du jeu garde son dessin, pour montrer que l'endroit est radicalement différent.
const FXC=document.createElement("canvas"), FXX=FXC.getContext("2d",{willReadFrequently:true}), FXB=document.createElement("canvas"), FXBX=FXB.getContext("2d");
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.5);
// le rendu est gardé et refait au plus quatre fois par seconde (ou quand la vue bouge) : ces filtres coûtent cher
const FXOUT=new Map();
function fxDraw(R,mode,draw,id){ id=id||mode; const x0=Math.max(0,R.x), y0=Math.max(0,R.y), x1=Math.min(W,R.x+R.w), y1=Math.min(H,R.y+R.h); if(x1<=x0||y1<=y0) return;
  const now=performance.now(), cam=[GX|0,GY|0,C.toFixed(2),x0|0,y0|0,x1|0,y1|0,mode,DPR].join(), O=FXOUT.get(id);
  if(O&&O.cam===cam&&now-O.t<400){ ctx.drawImage(O.cv,0,0,O.cv.width,O.cv.height,O.x,O.y,O.w,O.h); return; }
  const o=O||{cv:document.createElement("canvas")}; FXOUT.set(id,o); o.cam=cam; o.t=now;
  const keepOut=ctx, ocx=o.cv.getContext("2d"); o.x=x0; o.y=y0; o.w=x1-x0; o.h=y1-y0; const dw=Math.ceil(o.w*DPR), dh=Math.ceil(o.h*DPR); if(o.cv.width!==dw||o.cv.height!==dh){ o.cv.width=dw; o.cv.height=dh; }
  ocx.setTransform(1,0,0,1,0,0); ocx.clearRect(0,0,dw,dh); ocx.setTransform(DPR,0,0,DPR,-x0*DPR,-y0*DPR); ctx=ocx;
  try{ fxRender(R,mode,draw,x0,y0,x1,y1); } finally{ ctx=keepOut; }
  ctx.drawImage(o.cv,0,0,dw,dh,o.x,o.y,o.w,o.h); }
function fxRender(R,mode,draw,x0,y0,x1,y1){
  const px={pix8:C/6,pix16:C/12,vit:C/8,grav:C/6,pap:C/7}[mode]||4, k=1/px, w=Math.max(1,Math.ceil((x1-x0)*k)), h=Math.max(1,Math.ceil((y1-y0)*k));
  // la grille des pixels est accrochée à la carte (elle ne glisse pas quand la vue bouge)
  const ox=x0-((x0-GX)%px+px)%px, oy=y0-((y0-GY)%px+px)%px, ww=w+1, hh=h+1;
  if(FXC.width!==ww||FXC.height!==hh){ FXC.width=ww; FXC.height=hh; } FXX.setTransform(1,0,0,1,0,0); FXX.clearRect(0,0,ww,hh); FXX.setTransform(k,0,0,k,-ox*k,-oy*k);
  const keep=ctx; ctx=FXX; try{ draw(); } finally{ ctx=keep; }
  const img=FXX.getImageData(0,0,ww,hh), d=img.data;
  ctx.save();
  if(mode==="pix8"||mode==="pix16"){ const lv=mode==="pix8"?3:7, dith=mode==="pix16";
    for(let y=0;y<hh;y++) for(let x=0;x<ww;x++){ const o=(y*ww+x)*4; if(d[o+3]<110){ d[o+3]=0; continue; } d[o+3]=255; const b=dith?BAYER[(y&3)*4+(x&3)]:0;
      for(let c=0;c<3;c++){ const v=d[o+c]/255*lv+b; d[o+c]=Math.round(Math.max(0,Math.min(lv,Math.round(v)))/lv*255); } }
    FXX.putImageData(img,0,0); ctx.imageSmoothingEnabled=false; ctx.drawImage(FXC,0,0,ww,hh,ox,oy,ww*px,hh*px);
    if(mode==="pix8"){ ctx.strokeStyle="rgba(0,0,0,.12)"; ctx.lineWidth=1; ctx.beginPath(); for(let y=0;y<hh;y++) for(let x=0;x<ww;x++){ const o=(y*ww+x)*4; if(!d[o+3]) continue; const r=o+4; if(x+1<ww&&!d[r+3]){ ctx.moveTo(ox+(x+1)*px,oy+y*px); ctx.lineTo(ox+(x+1)*px,oy+(y+1)*px); } } ctx.stroke(); } }
  else if(mode==="vit"){   // le vitrail : des verres taillés (une grille de triangles qui bougent à peine), un plomb sombre entre eux
    const s=C*.9, cx0=Math.floor((x0-GX)/s)-1, cy0=Math.floor((y0-GY)/s)-1, cx1=Math.ceil((x1-GX)/s)+1, cy1=Math.ceil((y1-GY)/s)+1, P=(i,j)=>[GX+(i+.35*(hash(i*7919+j*131)-.5))*s,GY+(j+.35*(hash(i*131+j*7919+5)-.5))*s];
    const tri=[]; for(let j=cy0;j<cy1;j++) for(let i=cx0;i<cx1;i++){ const a=P(i,j), b=P(i+1,j), c=P(i+1,j+1), e=P(i,j+1); if((i+j)&1){ tri.push([a,b,c],[a,c,e]); } else { tri.push([a,b,e],[b,c,e]); } }
    ctx.lineJoin="round";
    for(const T of tri){ const mx=(T[0][0]+T[1][0]+T[2][0])/3, my=(T[0][1]+T[1][1]+T[2][1])/3, sx=Math.floor((mx-ox)*k), sy=Math.floor((my-oy)*k); if(sx<0||sy<0||sx>=ww||sy>=hh) continue; const o=(sy*ww+sx)*4; if(d[o+3]<60) continue;
      let r=d[o],g=d[o+1],b=d[o+2]; const m=(r+g+b)/3; r=Math.min(255,m+(r-m)*1.6+20); g=Math.min(255,m+(g-m)*1.6+20); b=Math.min(255,m+(b-m)*1.6+30);   // un verre plus franc que la peinture
      ctx.fillStyle=`rgba(${r|0},${g|0},${b|0},${Math.min(1,d[o+3]/255+.15)})`; ctx.beginPath(); ctx.moveTo(...T[0]); ctx.lineTo(...T[1]); ctx.lineTo(...T[2]); ctx.closePath(); ctx.fill();
      ctx.strokeStyle="rgba(18,16,26,.92)"; ctx.lineWidth=Math.max(1.5,C*.06); ctx.stroke();
      ctx.strokeStyle=`rgba(255,255,255,${.08+.15*(m/255)})`; ctx.lineWidth=Math.max(1,C*.02); ctx.beginPath(); ctx.moveTo(T[0][0]*.8+mx*.2,T[0][1]*.8+my*.2); ctx.lineTo(T[1][0]*.8+mx*.2,T[1][1]*.8+my*.2); ctx.stroke(); } }   // un reflet sur le verre
  else if(mode==="grav"){   // la gravure : le papier, et des tailles d'encre d'autant plus serrées que l'endroit est sombre
    ctx.lineCap="round"; const ink=["rgba(60,40,30,.7)","rgba(60,40,30,.8)","rgba(50,30,24,.9)"];
    for(let y=0;y<hh;y++) for(let x=0;x<ww;x++){ const o=(y*ww+x)*4; if(d[o+3]<60) continue; ctx.fillStyle="rgba(240,232,214,.97)"; ctx.fillRect(ox+x*px,oy+y*px,px+.6,px+.6); }
    for(let lvl=0;lvl<3;lvl++){ ctx.strokeStyle=ink[lvl]; ctx.lineWidth=Math.max(1,C*.025); ctx.beginPath();
      for(let y=0;y<hh;y++) for(let x=0;x<ww;x++){ const o=(y*ww+x)*4; if(d[o+3]<60) continue; const lum=(d[o]*.3+d[o+1]*.59+d[o+2]*.11)/255, dk=1-lum, X=ox+x*px, Y=oy+y*px;
        if(lvl===0&&dk>.25){ ctx.moveTo(X,Y+px); ctx.lineTo(X+px,Y); }
        if(lvl===1&&dk>.5){ ctx.moveTo(X,Y); ctx.lineTo(X+px,Y+px); }
        if(lvl===2&&dk>.75){ ctx.moveTo(X,Y+px*.5); ctx.lineTo(X+px,Y+px*.5); } }
      ctx.stroke(); }
    ctx.strokeStyle="rgba(50,30,24,.95)"; ctx.lineWidth=Math.max(1.5,C*.045); ctx.beginPath();   // le trait de contour, là où la clarté change fort
    for(let y=0;y<hh-1;y++) for(let x=0;x<ww-1;x++){ const o=(y*ww+x)*4, l0=d[o]+d[o+1]+d[o+2], l1=d[o+4]+d[o+5]+d[o+6], l2=d[o+ww*4]+d[o+ww*4+1]+d[o+ww*4+2]; if(d[o+3]<60) continue;
      if(Math.abs(l0-l1)>180){ ctx.moveTo(ox+(x+1)*px,oy+y*px); ctx.lineTo(ox+(x+1)*px,oy+(y+1)*px); } if(Math.abs(l0-l2)>180){ ctx.moveTo(ox+x*px,oy+(y+1)*px); ctx.lineTo(ox+(x+1)*px,oy+(y+1)*px); } } ctx.stroke(); }
  else if(mode==="pap"){   // le papier découpé : quatre feuilles de couleur, de la plus sombre à la plus claire, chacune avec son ombre
    const band=v=>v<.22?0:v<.42?1:v<.65?2:3, cols=[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]];
    for(let o=0;o<d.length;o+=4){ if(d[o+3]<60) continue; const b=band((d[o]*.3+d[o+1]*.59+d[o+2]*.11)/255), q=cols[b]; q[0]+=d[o]; q[1]+=d[o+1]; q[2]+=d[o+2]; q[3]++; }
    if(FXB.width!==ww||FXB.height!==hh){ FXB.width=ww; FXB.height=hh; }
    for(let b=0;b<4;b++){ const q=cols[b]; if(!q[3]) continue; const r=q[0]/q[3]|0, g=q[1]/q[3]|0, bl=q[2]/q[3]|0, im=FXBX.createImageData(ww,hh), e=im.data;
      for(let o=0;o<d.length;o+=4){ if(d[o+3]<60) continue; if(band((d[o]*.3+d[o+1]*.59+d[o+2]*.11)/255)>=b){ e[o]=Math.min(255,r+12); e[o+1]=Math.min(255,g+12); e[o+2]=Math.min(255,bl+12); e[o+3]=255; } }
      FXBX.putImageData(im,0,0); ctx.save(); ctx.imageSmoothingEnabled=true; ctx.shadowColor="rgba(0,0,0,.4)"; ctx.shadowBlur=C*.06; ctx.shadowOffsetX=C*.06; ctx.shadowOffsetY=C*.1; ctx.drawImage(FXB,0,0,ww,hh,ox,oy,ww*px,hh*px); ctx.restore(); } }
  ctx.restore(); }
// le palais passé par un autre rendu (sol et parois, puis colonnes)
let PAL_REND=0; const PAL_MODES=[null,"vit","pix16","grav","pap"];
const palFx=(draw,id)=>{ const R=palRect(); fxDraw({x:R.x-C,y:R.y-C*5,w:R.w+2*C,h:R.h+C*6},PAL_MODES[PAL_REND],draw,id); };
const _palSolFx=drawPalaisSol; drawPalaisSol=function(L,t){ if(!PAL_REND||!PAL.box||C<LOD_C) return _palSolFx(L,t); palFx(()=>_palSolFx(L,t),"palsol"); };
// ---------- les vestiges de l'usine en pixels : de vrais petits dessins, point par point (8 bits : peu de couleurs, à plat ;
// 16 bits : plus de nuances, avec une trame), faits une fois et gardés ; seules la fumée et la flaque bougent ----------
const PXR={8:{P:8,ramp:3,dith:0},16:{P:16,ramp:6,dith:1}};
const PXPAL={   // des rampes de couleurs, du plus sombre au plus clair
  brique:["#3a1610","#6e2a1a","#9c3f24","#bf5a32","#d8784a","#e89a68"], joint:["#5a4030","#8a6a50","#b89470","#d8b890"], fenetre:["#0c0a12","#1a1624","#2a2a3c"],
  verre:["#5a7a90","#8ab0c8","#c8e4f0"], lierre:["#163a18","#24602a","#3a8a34","#62b040","#94d060"], rouille:["#3a1c10","#6a3418","#9a5024","#c4702c","#e0944a"],
  acier:["#24262e","#3c404c","#5a6070","#7c8494","#a4acbc","#ccd2dc"], beton:["#3a3834","#55524c","#726e66","#8e8a80","#aaa69a"], huile:["#1a1426","#2a2040"] };
function pxShade(ramp,v,x,y,bits){ const R=PXPAL[ramp], n=Math.min(R.length,PXR[bits].ramp), sub=R.length>n?R.filter((_,k)=>k%Math.ceil(R.length/n)===0||k===R.length-1).slice(-n):R;
  let f=Math.max(0,Math.min(.999,v))*(sub.length-1); if(PXR[bits].dith) f+=BAYER[(y&3)*4+(x&3)]*.9; const k=Math.max(0,Math.min(sub.length-1,Math.round(f))); return sub[k]; }
const PXCACHE=new Map();
function pxSprite(U,bits,t){ const P=PXR[bits].P, w=((U.c1??U.c0)-U.c0+1)*P, up=U.k==="cheminee"?Math.round(2.4*P):0, h=((U.r1??U.r0)-U.r0+1)*P+up;
  const key=U.k+U.c0+","+U.r0+"|"+bits+(U.k==="maree"?"|"+Math.floor(t*4):""); let cv=PXCACHE.get(key); if(cv) return cv;
  cv=document.createElement("canvas"); cv.width=U.k==="cheminee"?P:w; cv.height=h; const g=cv.getContext("2d"), H=(x,y,s)=>hash(x*73+y*977+s*31+U.c0*7+U.r0*13);
  const px=(x,y,col)=>{ if(!col) return; g.fillStyle=col; g.fillRect(x,y,1,1); };
  if(U.k==="mur"){ const brickH=bits===16?4:4, brickW=bits===16?8:8;
    for(let x=0;x<w;x++){ const top=Math.round(P*(.15+.5*H(Math.floor(x/(P/2)),0,1))+ (bits===16?Math.round(H(x,0,2)*2):0));
      for(let y=top;y<h;y++){ const row=Math.floor(y/brickH), off=(row&1)*brickW/2, inJ=y%brickH===0||(x+off)%brickW===0, light=1-y/h*.5-(x/w)*.15;
        let col=inJ?pxShade("joint",.4+.4*light,x,y,bits):pxShade("brique",.25+.55*light+.2*(H(Math.floor((x+off)/brickW),row,3)-.5),x,y,bits);
        if(y<top+2) col=pxShade("brique",.95,x,y,bits);   // le haut cassé, plus clair
        if(bits===16&&H(x,y,4)>.93) col=pxShade("rouille",.4,x,y,bits);
        px(x,y,col); } }
    for(let wx=Math.round(P*.6);wx<w-P*.4;wx+=Math.round(P*1.4)){ const wy=Math.round(P*1.1), ww=Math.round(P*.6), wh=Math.round(P*.8);   // des fenêtres vides, en arc
      for(let y=wy;y<wy+wh;y++) for(let x=wx;x<wx+ww;x++){ const ax=(x-wx-ww/2)/(ww/2), ay=(y-wy)/(ww/2); if(ay<1&&ax*ax+(1-ay)*(1-ay)>1) continue; let col=pxShade("fenetre",.2+.6*(y-wy)/wh,x,y,bits);
        if(bits===16&&H(x,y,5)>.9) col=pxShade("verre",H(x,y,6),x,y,bits); px(x,y,col); }
      for(let x=wx-1;x<=wx+ww;x++) px(x,wy+wh,pxShade("joint",.9,x,0,bits)); }   // l'appui
    for(let k=0;k<4;k++){ let x=Math.round(w*H(k,9,7)); for(let y=h-1;y>P*.6;y--){ x+=Math.round(Math.sin(y*.3+k)*.6); px(x,y,pxShade("lierre",.4,x,y,bits)); if(H(x,y,8)>.55){ const s=bits===16?2:1; for(let dy=0;dy<s;dy++) for(let dx=-s;dx<=s;dx++) px(x+dx,y+dy,pxShade("lierre",.5+.5*H(x+dx,y+dy,9),x+dx,y+dy,bits)); } } } }   // le lierre
  else if(U.k==="cheminee"){ const cw=P, brickH=4;
    for(let y=0;y<h;y++) for(let x=Math.round(cw*.1);x<Math.round(cw*.9);x++){ const row=Math.floor(y/brickH), off=(row&1)*4, inJ=y%brickH===0||(x+off)%8===0, light=1-Math.abs(x/cw-.35)*1.6;
      px(x,y,inJ?pxShade("joint",.3+.4*light,x,y,bits):pxShade("brique",.2+.6*light,x,y,bits)); }
    for(let y=0;y<3;y++) for(let x=0;x<cw;x++) px(x,y+Math.round(P*.15),pxShade("beton",.4+.4*(1-y/3),x,y,bits));   // le couronnement
    for(let k=0;k<14;k++){ const bx=Math.round(cw*(.1+.8*H(k,1,10))), by=Math.round(P*.15*H(k,2,11)), r=bits===16?3:2; for(let dy=-r;dy<=r;dy++) for(let dx=-r;dx<=r;dx++){ if(dx*dx+dy*dy>r*r) continue; const X=bx+dx, Y=by+dy; if(X<0||X>=cw||Y<0) continue; px(X,Y,pxShade("lierre",.3+.7*H(X,Y,12)-dy*.08,X,Y,bits)); } } }   // le buisson au sommet
  else if(U.k==="tuyau"){ const y0=Math.round(P*.35), y1=Math.round(P*.65);
    for(let x=0;x<w;x++){ for(let y=y0;y<=y1;y++){ const v=1-(y-y0)/(y1-y0); let col=pxShade("rouille",.2+.75*v,x,y,bits); if(x%Math.round(P*2.5)<2) col=pxShade("acier",.3+.6*v,x,y,bits); if(bits===16&&H(x,0,13)>.85&&y>y0+2) col=pxShade("rouille",.1,x,y,bits); px(x,y,col); }
      if(H(Math.floor(x/(P*.8)),0,14)>.45){ const mh=bits===16?3:2; for(let y=y0-mh;y<y0+1;y++) if(H(x,y,15)>.25) px(x,y,pxShade("lierre",.4+.5*H(x,y,16),x,y,bits)); } } }   // de la mousse dessus
  else if(U.k==="hangar"){ for(let y=0;y<h;y++) for(let x=0;x<w;x++){ let col=pxShade("beton",.25+.35*H(x>>2,y>>2,17)+.1*(1-y/h),x,y,bits); if(bits===16&&H(x,y,18)>.97) col=pxShade("lierre",.6,x,y,bits); px(x,y,col); }
    for(let k=0;k<5;k++){ const x0=Math.round(w*k/5), x1=Math.round(w*(k+1)/5); if(H(k,0,19)>.7) continue; for(let s=0;s<=h;s++){ const a=Math.round(x0+(x1-x0)*s/h); px(a,s,pxShade("acier",.5,a,s,bits)); px(x1-(a-x0),s,pxShade("acier",.4,a,s,bits)); } }   // croisillons
    for(let k=0;k<=5;k++){ const x=Math.min(w-2,Math.round(w*k/5)); for(let y=0;y<h;y++) for(let d=0;d<(bits===16?3:2);d++) px(x+d,y,pxShade("acier",d===0?.85:.45,x,y,bits)); }   // les fermes
    for(let y=0;y<(bits===16?3:2);y++) for(let x=0;x<w;x++){ px(x,y,pxShade("acier",.8-y*.2,x,y,bits)); px(x,h-1-y,pxShade("acier",.5,x,y,bits)); }
    for(let k=0;k<4;k++){ const cx=Math.round(w*H(k,1,20)), cy=Math.round(h*H(k,2,21)), sw=Math.round(P*.9), sh=Math.round(P*.4);   // des tôles ondulées tombées
      for(let y=0;y<sh;y++) for(let x=0;x<sw;x++){ const X=cx+x-(sw>>1), Y=cy+y-(sh>>1)+Math.round((x-sw/2)*(H(k,3,22)-.5)*.6); if(X<0||Y<0||X>=w||Y>=h) continue; px(X,Y,pxShade("rouille",x%4<2?.75:.35,X,Y,bits)); } }
    for(let k=0;k<3;k++){ let x=Math.round(w*(k+1)/4); for(let y=h-1;y>h*.15;y--){ x+=Math.round(Math.sin(y*.3+k)*.6); px(x,y,pxShade("lierre",.4,x,y,bits)); if(H(x,y,23)>.5) for(let dx=-1;dx<=1;dx++) px(x+dx,y,pxShade("lierre",.5+.4*H(x+dx,y,24),x,y,bits)); } } }
  else if(U.k==="cuve"){ const r=w/2, cx=w/2, cy=h/2; for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const d=Math.hypot(x+.5-cx,y+.5-cy)/r; if(d>1) continue; const lx=(x-cx)/r, ly=(y-cy)/r, v=.55-.35*(lx+ly)*.7-.2*d;
      let col=pxShade("rouille",v,x,y,bits); if(Math.abs(d-.72)<.05||d>.93) col=pxShade("acier",.2+.3*v,x,y,bits);
      const hd=Math.hypot(x-cx-r*.2,y-cy+r*.1)/(r*.5); if(hd<1) col=hd<.75?pxShade("lierre",.3+.6*H(x,y,25),x,y,bits):pxShade("fenetre",.3,x,y,bits);   // le trou, un arbuste dedans
      px(x,y,col); } }
  else if(U.k==="maree"){ const cx=w/2, cy=h/2, hu=["#5a3a8a","#2a6a9a","#3a9a7a","#9a9a3a","#9a5a3a","#8a3a6a"]; for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const d=Math.hypot((x+.5-cx)/(w/2),(y+.5-cy)/(h/2)); if(d>1) continue;
      const b=d*7+Math.floor(t*4)*.5+(PXR[bits].dith?BAYER[(y&3)*4+(x&3)]*.8:0), k=Math.floor(b)%6; px(x,y,d>.92?PXPAL.huile[1]:(Math.floor(b)%2?PXPAL.huile[0]:hu[(k+6)%6])); } }
  if(PXCACHE.size>200) PXCACHE.clear(); PXCACHE.set(key,cv); return cv; }
function drawRuinsPixel(n,t,XY,bits){ const P=PXR[bits].P; ctx.save(); ctx.imageSmoothingEnabled=false;
  for(const U of RUINS){ const a=XY(U.c0,U.r0), cv=pxSprite(U,bits,t), sc=C/P, up=U.k==="cheminee"?2.4*C:0, dx=U.k==="cheminee"?a.x:a.x;
    if(n){ ctx.filter="brightness(.55) saturate(.8)"; } ctx.drawImage(cv,dx,a.y-up,cv.width*sc,cv.height*sc); ctx.filter="none";
    if(U.k==="cheminee") for(let k=0;k<5;k++){ const f=(t*.15+k/5)%1, s=Math.max(2,Math.round(C*(.12+.25*f)/sc))*sc; ctx.fillStyle=`rgba(${n?"200,210,255":"240,240,240"},${.35*(1-f)})`;   // la brume, en carrés
      ctx.fillRect(Math.round((a.x+C*.4+f*C*.7)/sc)*sc,Math.round((a.y-up-f*C*1.4)/sc)*sc,s,s); } }
  ctx.restore(); }
// ---------- quatre nouvelles cathédrales, peintes (PAL.style 5 à 8) ----------
// F la glace creusée (une nef taillée dans un bloc : gradins, coups de pic, niches, piliers laissés dans la masse),
// G les trois plans (des parois en perspective, des colonnes qui montent vers vous, des stalactites et des arches au premier plan,
//   qui glissent plus vite que le sol quand on se déplace), H la rosace (nervures de voûte, piliers gothiques, une rosace de glace
//   qui s'allume avec la veine et jette ses couleurs au sol), I les strates (la glace ancienne en couches, des bulles et des
//   souvenirs pris dedans, des colonnes en sablier, une cascade gelée qui tombe dans le lac).
const PX=(x,y,k)=>[W/2+(x-W/2)*k,H/2+(y-H/2)*k];
const PXV=(x,y,k)=>{ const vy=H*1.8; return [W/2+(x-W/2)*k,vy+(y-vy)*k]; };   // vu de trois quarts : ce qui est plus haut monte à l'écran   // un point vu plus près (k>1) ou plus loin (k<1) que le sol
const palInner=()=>{ const R=palRect(); return {x:R.x+C,y:R.y+C,w:R.w-2*C,h:R.h-2*C}; };
const palWalls=vis=>vis.filter(i=>{ const c0=i%COLS, r0=i/COLS|0; return palWall(c0,r0)&&state.terrain[i]==="falaise"; });
const palInDir=i=>{ const B=PAL.box, c0=i%COLS, r0=i/COLS|0; return [c0===B.c0?1:c0===B.c1?-1:0, r0===B.r0?1:r0===B.r1?-1:0]; };
function palVeinX(col){ for(const V of VEINS){ if(!V.cells.some(i=>palIn(i%COLS,i/COLS|0))) continue; const pts=V.cells.map(i=>{ const q=cellXY(i); return [q.x+C/2,q.y+C/2]; });
    for(const [w,a] of [[C*.32,V.lit?.18:.06],[C*.12,V.lit?.55:.2],[C*.04,V.lit?.9:.35]]){ ctx.strokeStyle=`rgba(${col},${a})`; ctx.lineWidth=w; ctx.lineCap="round"; ctx.lineJoin="round"; ctx.beginPath(); pts.forEach(([x,y],k)=>k?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.stroke(); }
    if(V.lit) for(let k=0;k<3;k++){ const f=(_palT*.25+k/3)%1, j=Math.min(pts.length-1,f*(pts.length-1)|0); glow(pts[j][0],pts[j][1],C*.5,col,.5); } } }
let _palT=0; const veinLit=()=>VEINS.some(V=>V.lit);
const palLitGlow=(vis,col,a)=>{ for(const i of vis){ const l=palLit(i); if(l<.08||palWall(i%COLS,i/COLS|0)) continue; const q=cellXY(i); glow(q.x+C/2,q.y+C/2,C*1.2,col,a*l); } };
const PAL_SOLX={
  // F : un bloc creusé. Le sol garde la trace des outils ; autour du lac, des gradins taillés ; les parois sont épaisses,
  // creusées de cupules et de niches où la lumière s'attarde
  5(L,t,I,vis){ ctx.fillStyle="rgba(8,26,46,.92)"; ctx.fillRect(I.x,I.y,I.w,I.h);
    if(PAL.e){ const E=PAL.e, x=GX+E.x*C, y=GY+E.y*C; for(let k=4;k>=1;k--){ const rx=E.rx*C+k*C*.85, ry=E.ry*C+k*C*.62;
        ctx.fillStyle=`rgba(${12+k*5},${38+k*7},${64+k*8},.55)`; ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,7); ctx.fill();
        ctx.lineWidth=Math.max(1,C*.04); ctx.strokeStyle="rgba(170,225,250,.22)"; ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,Math.PI*1.05,Math.PI*1.95); ctx.stroke();   // l'arête éclairée du gradin
        ctx.strokeStyle="rgba(0,8,20,.4)"; ctx.beginPath(); ctx.ellipse(x,y+C*.05,rx,ry,0,Math.PI*.05,Math.PI*.95); ctx.stroke(); } }
    for(const i of vis){ const c0=i%COLS, r0=i/COLS|0; if(palWall(c0,r0)) continue; const q=cellXY(i), h=hash(i*17), l=palLit(i), a=h*6;   // les coups de pic
      ctx.lineWidth=Math.max(1,C*.03); ctx.strokeStyle=`rgba(${mixC([90,150,200],[220,250,255],l)},${.08+.3*l})`; ctx.beginPath(); ctx.arc(q.x+C*.5,q.y+C*.5,C*(.28+.12*h),a,a+1.1); ctx.stroke();
      ctx.strokeStyle="rgba(0,10,24,.3)"; ctx.beginPath(); ctx.arc(q.x+C*.5+C*.04,q.y+C*.5+C*.04,C*(.28+.12*h),a,a+1.1); ctx.stroke(); }
    palLitGlow(vis,"170,230,255",.24); palVeinX("170,230,255");
    for(const i of palWalls(vis)){ const q=cellXY(i), [dx,dy]=palInDir(i), l=palLit(i+dx+dy*COLS);   // la paroi : de la glace épaisse
      ctx.fillStyle="rgb(10,40,74)"; ctx.fillRect(q.x-.5,q.y-.5,C+1,C+1);
      const ix=q.x+C/2+dx*C/2, iy=q.y+C/2+dy*C/2, g=ctx.createLinearGradient(ix,iy,ix+dx*C*1.3,iy+dy*C*1.3);   // la masse déborde sur la salle, translucide
      g.addColorStop(0,`rgba(${mixC([40,100,160],[160,230,255],l)},.7)`); g.addColorStop(1,"rgba(40,100,160,0)"); ctx.fillStyle=g;
      ctx.fillRect(dx?ix-(dx<0?C*1.3:0):q.x,dy?iy-(dy<0?C*1.3:0):q.y,dx?C*1.3:C,dy?C*1.3:C);
      for(let k=0;k<2;k++){ const ox=dx?0:(k-.5)*C*.5, oy=dy?0:(k-.5)*C*.5, cx=q.x+C/2+ox+dx*C*.15, cy=q.y+C/2+oy+dy*C*.15;   // deux cupules
        const cg=ctx.createRadialGradient(cx-C*.06,cy-C*.06,0,cx,cy,C*.27); cg.addColorStop(0,`rgba(${mixC([60,130,190],[230,250,255],l)},.85)`); cg.addColorStop(1,"rgba(20,60,110,.2)");
        ctx.fillStyle=cg; ctx.beginPath(); ctx.arc(cx,cy,C*.25,0,7); ctx.fill(); }
      if(hash(i*7)>.72){ const ax=q.x+C/2+dx*C*.3, ay=q.y+C/2+dy*C*.3, s=C*.3;   // une niche taillée, et la lumière qui s'y attarde
        ctx.fillStyle="rgba(2,10,24,.85)"; ctx.beginPath(); ctx.ellipse(ax,ay,dx?s*.6:s,dy?s*.6:s,0,0,7); ctx.fill(); if(l>.1) glow(ax,ay,s*1.4,"200,240,255",.7*l); } } },
  // G : le sol au fond, sombre ; les parois sont peintes plus loin, en perspective
  6(L,t,I,vis){ ctx.fillStyle="rgba(4,14,30,.94)"; ctx.fillRect(I.x,I.y,I.w,I.h);
    for(const i of vis){ const c0=i%COLS, r0=i/COLS|0; if(palWall(c0,r0)||hash(i*23)<.94) continue; const q=cellXY(i), h=hash(i*5);   // des éclats tombés de la voûte
      ctx.fillStyle=`rgba(${mixC([40,80,130],[200,240,255],palLit(i))},.6)`; ctx.beginPath(); ctx.moveTo(q.x+C*h,q.y+C*.3); ctx.lineTo(q.x+C*h+C*.18,q.y+C*.45); ctx.lineTo(q.x+C*h+C*.05,q.y+C*.6); ctx.fill(); }
    palLitGlow(vis,"140,220,250",.26); palVeinX("140,220,250");
    for(const i of palWalls(vis)){ const q=cellXY(i); ctx.fillStyle="rgb(6,22,44)"; ctx.fillRect(q.x-.5,q.y-.5,C+1,C+1); } },
  // H : un sol poli, sombre, où tombent les couleurs de la rosace
  7(L,t,I,vis){ ctx.fillStyle="rgba(10,14,34,.92)"; ctx.fillRect(I.x,I.y,I.w,I.h);
    for(const i of vis){ const c0=i%COLS, r0=i/COLS|0; if(palWall(c0,r0)) continue; if((c0+r0)%2) continue; const q=cellXY(i);   // un dallage de glace, à peine
      ctx.strokeStyle=`rgba(${mixC([60,80,140],[220,230,255],palLit(i))},${.1+.25*palLit(i)})`; ctx.lineWidth=Math.max(1,C*.015); ctx.beginPath(); ctx.moveTo(q.x+C/2,q.y); ctx.lineTo(q.x+C,q.y+C/2); ctx.lineTo(q.x+C/2,q.y+C); ctx.lineTo(q.x,q.y+C/2); ctx.closePath(); ctx.stroke(); }
    const R=palRect(), cx=R.x+R.w/2, on=veinLit()?1:.25, py=R.y+R.h*.45;   // les couleurs de la rosace, au sol
    for(let k=0;k<12;k++){ const a0=k/12*Math.PI*2+_palT*.02, a1=a0+Math.PI*2/12; ctx.fillStyle=`hsla(${[200,260,180,300,215,45][k%6]},85%,65%,${.13*on})`;
      ctx.beginPath(); ctx.moveTo(cx,py); ctx.ellipse(cx,py,C*4.2,C*2.4,0,a0,a1); ctx.closePath(); ctx.fill(); }
    palLitGlow(vis,"200,215,255",.22); palVeinX("200,215,255");
    for(const i of palWalls(vis)){ const q=cellXY(i), [dx,dy]=palInDir(i), l=palLit(i+dx+dy*COLS); ctx.fillStyle="rgb(16,22,52)"; ctx.fillRect(q.x-.5,q.y-.5,C+1,C+1);
      const c0=i%COLS, r0=i/COLS|0; if(((dx?r0:c0)%2)) continue; const along=dx?[0,1]:[1,0], ax=q.x+C/2, ay=q.y+C/2;   // des lancettes, fenêtres de glace étroites
      ctx.save(); ctx.translate(ax,ay); ctx.rotate(Math.atan2(dy,dx)+Math.PI/2); ctx.fillStyle=`rgba(${mixC([40,60,130],[190,215,255],l)},.85)`; ctx.strokeStyle=`rgba(220,230,255,${.3+.5*l})`; ctx.lineWidth=Math.max(1,C*.025);
      ctx.beginPath(); ctx.moveTo(-C*.18,C*.45); ctx.lineTo(-C*.18,-C*.1); ctx.quadraticCurveTo(-C*.18,-C*.4,0,-C*.48); ctx.quadraticCurveTo(C*.18,-C*.4,C*.18,-C*.1); ctx.lineTo(C*.18,C*.45); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } },
  // I : la glace ancienne, en couches ; des bulles et des souvenirs de l'ancien jardin pris dedans
  8(L,t,I,vis){ const R=palRect(); ctx.save(); ctx.beginPath(); ctx.rect(R.x,R.y,R.w,R.h); ctx.clip();
    const N=16, yk=(k,x)=>R.y+k*R.h/N+Math.sin((x-R.x)/C*.32+k*1.7)*C*.45+Math.sin((x-R.x)/C*.11+k)*C*.6, BAND=[[18,52,86],[30,74,110],[14,40,72],[40,86,120],[22,60,96],[52,96,128]];
    for(let k=0;k<N;k++){ ctx.fillStyle=`rgba(${BAND[(k*5+3)%BAND.length]},.95)`; ctx.beginPath(); for(let x=R.x-C;x<=R.x+R.w+C;x+=C*.5) ctx.lineTo(x,yk(k,x)); for(let x=R.x+R.w+C;x>=R.x-C;x-=C*.5) ctx.lineTo(x,yk(k+1,x)+1); ctx.fill();
      ctx.strokeStyle=k%3?"rgba(10,20,34,.35)":"rgba(60,48,40,.5)"; ctx.lineWidth=Math.max(1,C*(k%3?.02:.05)); ctx.beginPath(); for(let x=R.x-C;x<=R.x+R.w+C;x+=C*.5) ctx.lineTo(x,yk(k,x)); ctx.stroke(); }   // les lits de poussière
    ctx.fillStyle="rgba(4,12,28,.35)"; ctx.fillRect(R.x,R.y,R.w,R.h);   // la salle, à l'abri
    for(const i of vis){ if(!palIn(i%COLS,i/COLS|0)) continue; const q=cellXY(i), h=hash(i*41);
      if(h>.55){ ctx.strokeStyle="rgba(200,235,255,.35)"; ctx.lineWidth=Math.max(1,C*.015); for(let k=0;k<1+(h*3|0);k++){ ctx.beginPath(); ctx.arc(q.x+C*hash(i+k*3),q.y+C*hash(i*k+7),C*(.03+.04*hash(i+k)),0,7); ctx.stroke(); } }   // des bulles d'air ancien
      if(h>.955&&!palWall(i%COLS,i/COLS|0)){ const x=q.x+C*.5, y=q.y+C*.5, a=hash(i*3)*6;   // un souvenir pris dans la glace : une feuille, une graine
        ctx.save(); ctx.translate(x,y); ctx.rotate(a); ctx.fillStyle=h>.975?"rgba(150,110,60,.75)":"rgba(110,130,60,.7)"; ctx.beginPath(); if(h>.975) ctx.ellipse(0,0,C*.08,C*.13,0,0,7); else ctx.ellipse(0,0,C*.28,C*.1,0,0,7); ctx.fill();
        if(h<=.975){ ctx.strokeStyle="rgba(60,70,30,.7)"; ctx.lineWidth=Math.max(1,C*.015); ctx.beginPath(); ctx.moveTo(-C*.3,0); ctx.lineTo(C*.28,0); ctx.stroke(); }
        ctx.fillStyle="rgba(120,190,230,.3)"; ctx.beginPath(); ctx.ellipse(0,0,C*.36,C*.18,0,0,7); ctx.fill(); ctx.restore(); } }
    ctx.restore();
    palLitGlow(vis,"150,225,245",.26); palVeinX("150,225,245");
    for(const i of palWalls(vis)){ const q=cellXY(i), [dx,dy]=palInDir(i), ix=q.x+C/2+dx*C/2, iy=q.y+C/2+dy*C/2;   // la paroi : les mêmes couches, plus sombres, et une lèvre claire
      ctx.fillStyle="rgba(2,10,24,.5)"; ctx.fillRect(q.x-.5,q.y-.5,C+1,C+1); ctx.strokeStyle=`rgba(170,225,250,${.25+.5*palLit(i+dx+dy*COLS)})`; ctx.lineWidth=Math.max(1,C*.04);
      ctx.beginPath(); ctx.moveTo(dx?ix:q.x,dy?iy:q.y); ctx.lineTo(dx?ix:q.x+C,dy?iy:q.y+C); ctx.stroke(); } } };
// les colonnes, le lac, le premier plan
function palLakeX(lit,deep,edge){ if(!PAL.e) return; const E=PAL.e, x=GX+E.x*C, y=GY+E.y*C;
  ctx.save(); ctx.beginPath(); ctx.ellipse(x,y,E.rx*C,E.ry*C,0,0,7); ctx.clip();
  const g=ctx.createLinearGradient(0,y-E.ry*C,0,y+E.ry*C); g.addColorStop(0,`rgba(${deep[0]},.94)`); g.addColorStop(1,`rgba(${deep[1]},.9)`); ctx.fillStyle=g; ctx.fillRect(x-E.rx*C,y-E.ry*C,2*E.rx*C,2*E.ry*C);
  for(const i of PAL.lake){ const l=palLit(i); if(l<.05) continue; const q=cellXY(i); glow(q.x+C/2,q.y+C/2,C*1.3,lit,.35*l); }
  ctx.restore(); ctx.strokeStyle=`rgba(${edge},.45)`; ctx.lineWidth=Math.max(1.5,C*.05); ctx.beginPath(); ctx.ellipse(x,y,E.rx*C,E.ry*C,0,0,7); ctx.stroke(); }
const palColsOn=()=>[...PAL.cols].sort((a,b)=>a-b).map(i=>{ const q=cellXY(i); return {i,x:q.x+C/2,base:q.y+C*.85,l:palLit(i)}; }).filter(o=>o.x>-3*C&&o.x<W+3*C&&o.base>-C&&o.base-6*C<H);
// F : des piliers laissés dans la masse, ronds, cerclés de coups d'outil, qui se perdent dans la voûte
function drawPalCreuse(L,t){ _palT=t;
  palLakeX("170,230,255",["6,24,46","24,70,104"],"170,225,250");
  if(PAL.e){ const E=PAL.e, x=GX+E.x*C, y=GY+E.y*C; ctx.strokeStyle="rgba(200,240,255,.12)"; ctx.lineWidth=Math.max(1,C*.02); for(let k=1;k<4;k++){ ctx.beginPath(); ctx.ellipse(x,y,E.rx*C*k/4,E.ry*C*k/4,0,0,7); ctx.stroke(); } }
  for(const {i,x,base,l} of palColsOn()){ const w=C*(.42+.12*hash(i)), h=C*(3+1.2*hash(i*3));
    if(l>.12) glow(x,base-h*.4,C*(1.6+.8*l),"170,230,255",.3*l);
    ctx.fillStyle="rgba(0,6,18,.4)"; ctx.beginPath(); ctx.ellipse(x+w*.4,base,w*1.6,C*.2,0,0,7); ctx.fill();
    const g=ctx.createLinearGradient(x-w,0,x+w,0); g.addColorStop(0,`rgba(${mixC([16,50,90],[110,200,240],l)},.95)`); g.addColorStop(.38,`rgba(${mixC([60,120,170],[235,252,255],l)},.95)`); g.addColorStop(1,`rgba(${mixC([10,34,66],[80,170,220],l)},.95)`);
    ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(x-w*1.15,base); ctx.quadraticCurveTo(x-w*.85,base-h*.5,x-w*1.05,base-h); ctx.lineTo(x+w*1.05,base-h); ctx.quadraticCurveTo(x+w*.85,base-h*.5,x+w*1.15,base); ctx.closePath(); ctx.fill();
    ctx.lineWidth=Math.max(1,C*.025); for(let k=1;k<6;k++){ const yy=base-h*k/6, ww=w*(1-.1*Math.sin(k)); ctx.strokeStyle=`rgba(${mixC([120,180,220],[255,255,255],l)},${.18+.4*l})`; ctx.beginPath(); ctx.ellipse(x,yy,ww,C*.08,0,0,Math.PI); ctx.stroke(); }   // les anneaux de taille
    const v=ctx.createLinearGradient(0,base-h,0,base-h*.45); v.addColorStop(0,"rgba(8,26,46,1)"); v.addColorStop(1,"rgba(8,26,46,0)"); ctx.fillStyle=v; ctx.fillRect(x-w*1.3,base-h-1,w*2.6,h*.55);   // il se perd dans la voûte
    if(l>.2) glow(x-w*.2,base-h*.45,w*1.2,"230,250,255",.45*l); } }   // la lumière, prise dans la glace
// G : des colonnes qui montent vers vous (leur sommet est plus près, il glisse plus vite), des parois en perspective,
// et au premier plan, des stalactites et deux arches de glace qui passent au-dessus de la salle
function drawPalPlans(L,t){ _palT=t; const B=PAL.box, K=1.05;
  for(const i of palWalls(visibleCells())){ const q=cellXY(i), [dx,dy]=palInDir(i), l=palLit(i+dx+dy*COLS);   // la face des parois, de leur pied (le sol) à leur crête (plus près)
    const ex=q.x+C/2+dx*C/2, ey=q.y+C/2+dy*C/2, p0=dx?[ex,q.y]:[q.x,ey], p1=dx?[ex,q.y+C]:[q.x+C,ey], t0=PXV(...p0,K), t1=PXV(...p1,K);
    const g=ctx.createLinearGradient(...PXV((p0[0]+p1[0])/2,(p0[1]+p1[1])/2,1),...PXV((p0[0]+p1[0])/2,(p0[1]+p1[1])/2,K)); g.addColorStop(0,`rgba(${mixC([12,44,80],[120,210,240],l)},.95)`); g.addColorStop(1,`rgba(${mixC([40,90,140],[210,245,255],l)},.95)`);
    ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(...p0); ctx.lineTo(...p1); ctx.lineTo(...t1); ctx.lineTo(...t0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle=`rgba(200,240,255,${.25+.4*l})`; ctx.lineWidth=Math.max(1,C*.03); ctx.beginPath(); ctx.moveTo(...t0); ctx.lineTo(...t1); ctx.stroke();
    for(const f of [1.05,1.1]){ const a=PXV(...p0,f), b=PXV(...p1,f); ctx.strokeStyle="rgba(0,12,30,.25)"; ctx.lineWidth=Math.max(1,C*.015); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); } }
  palLakeX("140,220,250",["4,20,40","20,64,100"],"140,220,250");
  if(PAL.e){ const E=PAL.e, x=GX+E.x*C, y=GY+E.y*C; ctx.save(); ctx.beginPath(); ctx.ellipse(x,y,E.rx*C,E.ry*C,0,0,7); ctx.clip();   // dans le lac, les stalactites se reflètent à l'envers
    for(const S of palStal()){ if(Math.hypot((S.x-x)/(E.rx*C),(S.y-y)/(E.ry*C))>1.2) continue; const [rx,ry]=PXV(S.x,S.y,1/S.k); ctx.fillStyle="rgba(120,200,240,.16)"; ctx.beginPath(); ctx.moveTo(rx-S.w,ry); ctx.lineTo(rx,ry+S.w*3); ctx.lineTo(rx+S.w,ry); ctx.fill(); } ctx.restore(); }
  for(const {i,x,base,l} of palColsOn()){ const w=C*(.32+.1*hash(i)), [tx,ty]=PXV(x,base-C*.2,1.1), tw=w*1.25;
    if(l>.12) glow((x+tx)/2,(base+ty)/2,C*(1.5+.8*l),"140,220,250",.3*l);
    const ang=Math.atan2(ty-base,tx-x), nx=-Math.sin(ang), ny=Math.cos(ang);   // le fût, vu d'en haut : il s'allonge vers le bord de l'écran
    const quad=(s0,s1,col)=>{ ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x+nx*w*s0,base+ny*w*s0); ctx.lineTo(x+nx*w*s1,base+ny*w*s1); ctx.lineTo(tx+nx*tw*s1,ty+ny*tw*s1); ctx.lineTo(tx+nx*tw*s0,ty+ny*tw*s0); ctx.closePath(); ctx.fill(); };
    quad(-1,0,`rgba(${mixC([20,60,100],[150,225,250],l)},.95)`); quad(0,1,`rgba(${mixC([50,110,160],[235,252,255],l)},.95)`);
    ctx.fillStyle=`rgba(${mixC([60,120,170],[190,240,255],l*.8)},.95)`; ctx.beginPath(); ctx.ellipse(tx,ty,tw,tw*.8,ang,0,7); ctx.fill(); ctx.strokeStyle=`rgba(220,245,255,${.3+.4*l})`; ctx.lineWidth=Math.max(1,C*.03); ctx.stroke(); }   // son sommet, le plus près de vous
  // le premier plan : deux arches de glace qui passent au-dessus, des stalactites qui pendent vers le sol
  const R=palRect(); for(const [f,k] of [[.3,1.1],[.72,1.13]]){ const y0=R.y+R.h*f; const a=PXV(R.x+C*.5,y0,k), b=PXV(R.x+R.w-C*.5,y0+C*1.5,k), m=PXV(R.x+R.w/2,y0-C*1.2,k), lw=C*.7*k;
    ctx.save(); ctx.lineCap="round"; ctx.strokeStyle="rgba(10,40,70,.42)"; ctx.lineWidth=lw; ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(...m,...b); ctx.stroke();
    ctx.strokeStyle=`rgba(170,230,255,${veinLit()?.35:.18})`; ctx.lineWidth=Math.max(1,C*.05); ctx.beginPath(); ctx.moveTo(a[0],a[1]-lw*.4); ctx.quadraticCurveTo(m[0],m[1]-lw*.4,b[0],b[1]-lw*.4); ctx.stroke(); ctx.restore(); }
  for(const S of palStal()) for(let j=0;j<3;j++){ const ox=(j-1)*S.w*1.3, oy=(j%2)*S.w*.6, [tx,ty]=PXV(S.x+ox,S.y+oy,1+(S.k-1)*(.35+.1*j)), [rx,ry]=PXV(S.x+ox,S.y+oy,S.k), w=S.w*S.k*(j===1?1:.6);   // des grappes de stalactites, de la glace qui pend vers le sol
    const ang=Math.atan2(ty-ry,tx-rx), nx=-Math.sin(ang), ny=Math.cos(ang), g=ctx.createLinearGradient(rx+nx*w,ry+ny*w,rx-nx*w,ry-ny*w);
    g.addColorStop(0,"rgba(150,215,245,.55)"); g.addColorStop(.45,"rgba(40,100,150,.6)"); g.addColorStop(1,"rgba(8,30,60,.7)"); ctx.fillStyle=g;
    ctx.beginPath(); ctx.moveTo(rx+nx*w,ry+ny*w); ctx.quadraticCurveTo(rx+nx*w*.4+(tx-rx)*.6,ry+ny*w*.4+(ty-ry)*.6,tx,ty); ctx.quadraticCurveTo(rx-nx*w*.4+(tx-rx)*.6,ry-ny*w*.4+(ty-ry)*.6,rx-nx*w,ry-ny*w); ctx.closePath(); ctx.fill();
    ctx.strokeStyle=`rgba(210,245,255,${veinLit()?.55:.3})`; ctx.lineWidth=Math.max(1,C*.025); ctx.beginPath(); ctx.moveTo(rx+nx*w*.7,ry+ny*w*.7); ctx.quadraticCurveTo(rx+nx*w*.3+(tx-rx)*.6,ry+ny*w*.3+(ty-ry)*.6,tx,ty); ctx.stroke(); }
  for(let k=0;k<14;k++){ const f=(t*.03+hash(k*9))%1, x=R.x+R.w*hash(k*3), y=R.y+R.h*hash(k*5)-f*C*2, [px,py]=PXV(x,y,1.03+.1*hash(k)); ctx.fillStyle=`rgba(210,240,255,${.5*Math.sin(f*Math.PI)})`; ctx.beginPath(); ctx.arc(px,py,C*.03,0,7); ctx.fill(); } }   // des cristaux qui flottent
const _stalK=new Map(); function palStal(){ const B=PAL.box, key=B.c0+"|"+B.r0; if(_stalK.has(key)) { const L0=_stalK.get(key); return L0.map(s=>({x:GX+s.c*C,y:GY+s.r*C,k:s.k,w:s.w*C})); }
  const L0=[]; for(let k=0;k<12;k++){ const e=hash(k*11)<.5, c=e?(hash(k*3)<.5?B.c0+1.5+hash(k*5)*3:B.c1-1.5-hash(k*5)*3):B.c0+2+hash(k*7)*(B.c1-B.c0-4), r=e?B.r0+2+hash(k*13)*(B.r1-B.r0-4):(hash(k*3)<.5?B.r0+1.5+hash(k*5)*2.5:B.r1-1.5-hash(k*5)*2.5);
    L0.push({c,r,k:1.1+.06*hash(k*17),w:.2+.16*hash(k*19)}); } _stalK.set(key,L0); return palStal(); }
// H : des piliers gothiques (un faisceau de fûts), des nervures de voûte de l'un à l'autre, la rosace au fond et ses rayons
function drawPalRosace(L,t){ _palT=t; const R=palRect(), on=veinLit()?1:.3, cx=R.x+R.w/2, ry=R.y+C*.6;
  palLakeX("200,215,255",["10,14,40","40,50,110"],"200,215,255");
  const cols=palColsOn(); ctx.lineCap="round";
  for(const a of cols){ const near=cols.filter(b=>b!==a).sort((p,q)=>Math.hypot(p.x-a.x,p.base-a.base)-Math.hypot(q.x-a.x,q.base-a.base)).slice(0,2);   // les nervures
    for(const b of near){ if(b.i<a.i) continue; const l=Math.max(a.l,b.l), y0=a.base-C*2.9, y1=b.base-C*2.9, mx=(a.x+b.x)/2, my=Math.min(y0,y1)-C*1.2;
      ctx.strokeStyle=`rgba(${mixC([60,70,130],[230,235,255],l)},${.3+.4*l})`; ctx.lineWidth=Math.max(1.5,C*.07); ctx.beginPath(); ctx.moveTo(a.x,y0); ctx.quadraticCurveTo(mx,my,b.x,y1); ctx.stroke(); } }
  for(const {i,x,base,l} of cols){ const h=C*3, w=C*.36;
    if(l>.12) glow(x,base-h*.5,C*(1.5+.8*l),"200,215,255",.3*l);
    ctx.fillStyle="rgba(0,4,16,.4)"; ctx.beginPath(); ctx.ellipse(x+w*.3,base,w*1.8,C*.2,0,0,7); ctx.fill();
    for(const [o,s] of [[-.62,.42],[.62,.42],[0,.6]]){ const fx=x+o*w, fw=w*s, g=ctx.createLinearGradient(fx-fw,0,fx+fw,0);   // trois fûts serrés
      g.addColorStop(0,`rgba(${mixC([24,30,70],[150,170,240],l)},.96)`); g.addColorStop(.4,`rgba(${mixC([70,80,140],[240,244,255],l)},.96)`); g.addColorStop(1,`rgba(${mixC([16,20,56],[120,140,220],l)},.96)`);
      ctx.fillStyle=g; ctx.beginPath(); ctx.roundRect(fx-fw,base-h,fw*2,h,fw); ctx.fill(); }
    ctx.fillStyle=`rgba(${mixC([80,90,150],[245,248,255],l)},.95)`; ctx.fillRect(x-w*1.2,base-h,w*2.4,C*.14); ctx.fillRect(x-w*1.1,base-C*.12,w*2.2,C*.12);   // chapiteau et base
    ctx.strokeStyle=`rgba(${mixC([70,80,140],[240,244,255],l)},.9)`; ctx.lineWidth=Math.max(1.5,C*.06); ctx.beginPath(); ctx.moveTo(x-w*1.1,base-h); ctx.quadraticCurveTo(x-w*1.4,base-h-C*.6,x-w*2.6,base-h-C*.75); ctx.moveTo(x+w*1.1,base-h); ctx.quadraticCurveTo(x+w*1.4,base-h-C*.6,x+w*2.6,base-h-C*.75); ctx.stroke(); }   // la naissance des arcs
  // la rosace : de la glace taillée en pétales, au fond de la nef ; elle s'allume quand la veine luit
  const rr=C*2.1; for(let k=0;k<6;k++){ const a=k/6*Math.PI*2+Math.PI/2, f=(t*.15+k/6)%1;   // ses rayons, poussière dans la lumière
    const g=ctx.createLinearGradient(cx,ry,cx+Math.cos(a)*C*.2,ry+C*8); g.addColorStop(0,`hsla(${[200,260,180,300,215,45][k]},80%,75%,${.16*on})`); g.addColorStop(1,`hsla(${[200,260,180,300,215,45][k]},80%,75%,0)`);
    ctx.fillStyle=g; const sx=cx+(k-2.5)*C*.55; ctx.beginPath(); ctx.moveTo(sx-C*.2,ry); ctx.lineTo(sx+C*.2,ry); ctx.lineTo(sx+(k-2.5)*C*.6+C*.5,ry+C*8.5); ctx.lineTo(sx+(k-2.5)*C*.6-C*.5,ry+C*8.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle=`rgba(255,250,235,${.5*on*Math.sin(f*Math.PI)})`; ctx.beginPath(); ctx.arc(sx+(k-2.5)*C*.6*f,ry+C*8*f,C*.035,0,7); ctx.fill(); }
  glow(cx,ry,rr*1.6,"200,215,255",.35*on);
  ctx.fillStyle="rgba(10,14,40,.95)"; ctx.beginPath(); ctx.arc(cx,ry,rr,0,7); ctx.fill();
  for(let k=0;k<12;k++){ const a=k/12*Math.PI*2+_palT*.01; ctx.fillStyle=`hsla(${[200,260,180,300,215,45][k%6]},${60+25*on}%,${35+35*on}%,.95)`; ctx.beginPath(); ctx.ellipse(cx+Math.cos(a)*rr*.6,ry+Math.sin(a)*rr*.6,rr*.32,rr*.15,a,0,7); ctx.fill(); }
  ctx.fillStyle=`rgba(${mixC([90,100,170],[255,250,230],on)},.95)`; ctx.beginPath(); ctx.arc(cx,ry,rr*.22,0,7); ctx.fill();
  ctx.strokeStyle=`rgba(230,235,255,${.5+.4*on})`; ctx.lineWidth=Math.max(1.5,C*.05); ctx.beginPath(); ctx.arc(cx,ry,rr,0,7); ctx.stroke(); for(let k=0;k<12;k++){ const a=k/12*Math.PI*2+Math.PI/12; ctx.beginPath(); ctx.moveTo(cx+Math.cos(a)*rr*.24,ry+Math.sin(a)*rr*.24); ctx.lineTo(cx+Math.cos(a)*rr,ry+Math.sin(a)*rr); ctx.stroke(); } }
// I : des colonnes en sablier (une stalactite et une stalagmite qui se rejoignent presque), une cascade gelée dans le lac
function drawPalStrates(L,t){ _palT=t; const R=palRect();
  palLakeX("150,225,245",["10,36,60","40,96,126"],"190,235,250");
  if(PAL.e){ const E=PAL.e, x=GX+E.x*C, top=R.y+C*.5, bot=GY+(E.y-E.ry*.2)*C;   // la cascade gelée, du haut de la paroi jusqu'au lac
    for(let k=0;k<9;k++){ const fx=x+(k-4)*C*.32, wav=Math.sin(k*1.3)*C*.12, g=ctx.createLinearGradient(0,top,0,bot); g.addColorStop(0,"rgba(220,245,255,.85)"); g.addColorStop(1,"rgba(120,200,235,.45)");
      ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(fx-C*.14,top); ctx.bezierCurveTo(fx-C*.1+wav,top+(bot-top)*.4,fx-C*.2-wav,top+(bot-top)*.7,fx-C*.16,bot); ctx.lineTo(fx+C*.16,bot); ctx.bezierCurveTo(fx+C*.2-wav,top+(bot-top)*.7,fx+C*.1+wav,top+(bot-top)*.4,fx+C*.14,top); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle="rgba(255,255,255,.5)"; ctx.lineWidth=Math.max(1,C*.03); for(let k=0;k<4;k++){ ctx.beginPath(); ctx.ellipse(x,bot+C*.1,C*(.8+k*.5),C*(.25+k*.15),0,0,Math.PI); ctx.stroke(); }   // les bourrelets au pied
    if(veinLit()) for(let k=0;k<3;k++){ const f=(t*.2+k/3)%1; glow(x+(k-1)*C*.8,top+(bot-top)*f,C*.4,"220,250,255",.5*Math.sin(f*Math.PI)); } }
  for(const {i,x,base,l} of palColsOn()){ const h=C*(3.2+1*hash(i)), w=C*(.38+.1*hash(i*3)), waist=base-h*(.45+.1*hash(i*5)), gap=C*.08;
    if(l>.12) glow(x,waist,C*(1.5+.8*l),"150,225,245",.32*l);
    ctx.fillStyle="rgba(0,6,18,.4)"; ctx.beginPath(); ctx.ellipse(x+w*.3,base,w*1.8,C*.2,0,0,7); ctx.fill();
    const g=ctx.createLinearGradient(x-w,0,x+w,0); g.addColorStop(0,`rgba(${mixC([20,56,90],[120,210,240],l)},.95)`); g.addColorStop(.4,`rgba(${mixC([60,110,150],[235,252,255],l)},.95)`); g.addColorStop(1,`rgba(${mixC([14,40,70],[90,190,225],l)},.95)`);
    ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(x-w*1.2,base); for(let k=1;k<=5;k++){ const y=base-(base-waist-gap)*k/5, ww=w*1.2*(1-k/5*.85); ctx.quadraticCurveTo(x-ww-C*.08,y+C*.1,x-ww,y); }   // la stalagmite, en bourrelets
    ctx.lineTo(x+w*.18,waist+gap); for(let k=4;k>=0;k--){ const y=base-(base-waist-gap)*k/5, ww=w*1.2*(1-k/5*.85); ctx.quadraticCurveTo(x+ww+C*.08,y-C*.05,x+ww,y); } ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x-w*1.1,base-h); ctx.quadraticCurveTo(x-w*.5,waist-(base-h-waist)*-.3,x-w*.12,waist-gap); ctx.lineTo(x+w*.12,waist-gap); ctx.quadraticCurveTo(x+w*.5,waist-(base-h-waist)*-.3,x+w*1.1,base-h); ctx.closePath(); ctx.fill();   // la stalactite
    if(l>.15) glow(x,waist,C*.3,"255,255,255",.8*l*(.6+.4*Math.sin(t*2+i)));   // la goutte gelée, entre les deux
    } }
// ---------- l'usine en métal, pixels 16 bits (RUIN_REND 4) : de vastes structures d'acier plutôt que des murs de brique ----------
// un portique de levage, la centrale vue à plat (debout, comme l'arbre : tour de refroidissement, salle des turbines, cheminée
// rayée, pylône), un pont de tuyauteries, des sphères de gaz sur leurs pieds, un transformateur ; la nature reprend tout.
PXPAL.rouge=["#4a1a16","#7a2a22","#a8443a","#c46a5c"]; PXPAL.vdg=["#1e3a36","#2e5a52","#4a8276","#74aa9a"]; PXPAL.ciel=["#000000"];
const METAL_RUINS=[{k:"portique",c0:-70,r0:43,c1:-60,r1:47,up:5},{k:"centrale",c0:-58,r0:43,c1:-45,r1:47,up:6},{k:"rack",c0:-70,r0:57,c1:-50,r1:57,up:1},
  {k:"maree",c0:-57,r0:52,c1:-51,r1:55},{k:"spheres",c0:-49,r0:50,c1:-45,r1:54,up:1},{k:"hangar",c0:-70,r0:62,c1:-63,r1:66},{k:"transfo",c0:-58,r0:62,c1:-52,r1:65,up:1}];
function pxMetal(U,t){ const P=16, w=(U.c1-U.c0+1)*P, up=(U.up||0)*P, h=(U.r1-U.r0+1)*P+up, key="M"+U.k+U.c0+","+U.r0;
  let cv=PXCACHE.get(key); if(cv) return cv; cv=document.createElement("canvas"); cv.width=w; cv.height=h; const g=cv.getContext("2d");
  const H=(x,y,s)=>hash(x*73+y*977+s*31+U.c0*7+U.r0*13), sh=(r,v,x,y)=>pxShade(r,v,x,y,16), px=(x,y,col)=>{ if(!col||x<0||y<0||x>=w||y>=h) return; g.fillStyle=col; g.fillRect(x,y,1,1); };
  const rect=(x0,y0,ww,hh,r,f)=>{ for(let y=y0;y<y0+hh;y++) for(let x=x0;x<x0+ww;x++) px(x,y,sh(r,f(x,y),x,y)); };
  const line=(x0,y0,x1,y1,r,v,th=1)=>{ const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))||1; for(let k=0;k<=n;k++){ const x=Math.round(x0+(x1-x0)*k/n), y=Math.round(y0+(y1-y0)*k/n); for(let d=0;d<th;d++) px(x+(Math.abs(y1-y0)>Math.abs(x1-x0)?d:0),y+(Math.abs(y1-y0)>Math.abs(x1-x0)?0:d),sh(H(x,y,1)>.8?"rouille":r,v+(d?-.2:0),x,y)); } };
  const girder=(x0,y0,x1,y1,dep,r)=>{ const nx=x1-x0, ny=y1-y0, L=Math.hypot(nx,ny), ux=nx/L, uy=ny/L, ox=-uy*dep, oy=ux*dep;   // une poutre en treillis
    line(x0,y0,x1,y1,r,.8,2); line(Math.round(x0+ox),Math.round(y0+oy),Math.round(x1+ox),Math.round(y1+oy),r,.5,2);
    const st=dep*1.1; for(let s=0;s<L;s+=st){ const a=[x0+ux*s,y0+uy*s], b=[x0+ux*(s+st/2)+ox,y0+uy*(s+st/2)+oy], c=[x0+ux*Math.min(L,s+st),y0+uy*Math.min(L,s+st)]; line(...a.map(Math.round),...b.map(Math.round),r,.6); line(...b.map(Math.round),...c.map(Math.round),r,.45); } };
  const ivy=(x,y0,y1,s)=>{ for(let y=y0;y>y1;y--){ x+=Math.round(Math.sin(y*.3+s)*.6); px(x,y,sh("lierre",.35,x,y)); if(H(x,y,s)>.45) for(let dx=-2;dx<=2;dx++) if(H(x+dx,y,s+1)>.35) px(x+dx,y,sh("lierre",.4+.5*H(x+dx,y,s+2),x+dx,y)); } };
  const grass=y=>{ for(let x=0;x<w;x++){ const gh=Math.round(H(x,0,40)*5); for(let k=0;k<gh;k++) px(x,y-k,sh("lierre",.3+.12*k+.2*H(x,k,41),x,y-k)); } };
  const G=h-P*.4|0;   // le sol, en bas du dessin
  if(U.k==="centrale"){
    // la tour de refroidissement : un hyperboloïde de béton, taché de coulures
    const cx=48, base=46, waist=30, top=35, th=Math.round(P*6.2), y0=G-th;
    for(let y=y0;y<=G;y++){ const f=(y-y0)/th, hw=f<.62?top+(waist-top)*(f/.62)**.8:waist+(base-waist)*((f-.62)/.38)**1.6;
      for(let x=Math.round(cx-hw);x<=Math.round(cx+hw);x++){ const u=(x-cx)/hw, v=.62-.42*u-.18*Math.abs(u)**3+(y<y0+3?.25:0), streak=H(x>>1,0,2)>.7?.14*(1-f):0; let col=sh("beton",v-streak-(f>.92?.15:0),x,y);
        if(H(x,y>>2,3)>.985) col=sh("rouille",.4,x,y); px(x,y,col); } }
    for(let x=cx-top+3;x<cx+top-3;x++) px(x,y0+1,sh("fenetre",.2,x,y0+1));   // l'ouverture du haut
    for(let k=0;k<7;k++){ const x=Math.round(cx-base+6+k*(base*2-12)/6); for(let y=G-8;y<=G;y++) px(x,y,sh("fenetre",.3,x,y)); }   // les arches du pied
    ivy(cx-20,G,G-th*.55,4); ivy(cx+24,G,G-th*.3,5);
    // la salle des turbines : une charpente d'acier, un bardage ondulé tombé par endroits
    const hx=96, hw2=82, hh=Math.round(P*3.6), hy=G-hh;
    rect(hx,hy,hw2,hh,"fenetre",(x,y)=>.2+.2*(y-hy)/hh);
    for(let x=hx;x<hx+hw2;x++) for(let y=hy;y<G;y++){ const panel=Math.floor((x-hx)/12), gone=H(panel,Math.floor((y-hy)/16),6)>.62; if(gone) continue; px(x,y,sh(H(panel,0,7)>.6?"vdg":"acier",(x%3===0?.35:.6)+.15*(1-(y-hy)/hh)-(H(x,y,8)>.97?.3:0),x,y)); }
    for(let y=hy+10;y<hy+16;y++) for(let x=hx+2;x<hx+hw2-2;x++) px(x,y,(x>>2)%2?sh("verre",.2+.6*H(x>>2,y,9),x,y):sh("acier",.2,x,y));   // une bande de verrières
    for(let x=hx;x<=hx+hw2;x+=12) line(x,hy-2,x,G,"acier",.8,2);   // les poteaux
    girder(hx-2,hy-2,hx+hw2/2,hy-20,6,"acier"); girder(hx+hw2/2,hy-20,hx+hw2+2,hy-2,6,"acier");   // la ferme du toit, nue
    for(let k=0;k<3;k++){ const x=hx+10+k*26; for(let y=hy+4;y<G;y++) if(H(x,y,10)>.4) px(x+Math.round(Math.sin(y*.2)*2),y,sh("rouille",.5,x,y)); }   // des coulures de rouille
    ivy(hx+6,G,hy+8,7); ivy(hx+hw2-10,G,hy+20,8);
    // la cheminée, rayée rouge et blanc, délavée ; un arbre en haut
    const chx=186, chw=9, chh=Math.round(P*7.6); for(let y=G-chh;y<=G;y++){ const band=Math.floor((y-(G-chh))/14)%2; for(let x=chx;x<chx+chw;x++){ const v=.75-.5*(x-chx)/chw; px(x,y,band?sh("beton",v+.1,x,y):sh("rouge",v,x,y)); } }
    for(let y=G-chh+4;y<G;y+=3) px(chx+chw,y,sh("acier",.6,chx+chw,y));   // l'échelle
    for(let k=0;k<20;k++){ const bx=chx+4+Math.round((H(k,1,11)-.5)*16), by=G-chh-2-Math.round(H(k,2,12)*9), r=2+(H(k,3,13)*2|0); for(let dy=-r;dy<=r;dy++) for(let dx=-r;dx<=r;dx++) if(dx*dx+dy*dy<=r*r) px(bx+dx,by+dy,sh("lierre",.25+.7*H(bx+dx,by+dy,14)-dy*.06,bx+dx,by+dy)); }
    // le pylône, les câbles qui pendent
    const py=200, ph=Math.round(P*5.4); line(py,G,py+7,G-ph,"acier",.6,1); line(py+14,G,py+7,G-ph,"acier",.4,1); for(let k=1;k<8;k++){ const y=G-ph*k/8, a=Math.round(py+7*k/8), b=Math.round(py+14-7*k/8); line(a,Math.round(y),b,Math.round(y-ph/8),"acier",.5); line(b,Math.round(y),a,Math.round(y-ph/8),"acier",.35); }
    line(py-6,G-ph+8,py+20,G-ph+8,"acier",.7,2); line(py-3,G-ph+20,py+17,G-ph+20,"acier",.6,1);
    for(const [ax,ay] of [[py-6,G-ph+8],[py+20,G-ph+8]]){ for(let y=ay;y<ay+5;y++) px(ax,y,sh("verre",.7,ax,y)); for(let x=ax-60;x<ax;x++){ const s=(x-(ax-60))/60, y=Math.round(ay+5+Math.sin(s*Math.PI)*10); px(x,y,"#1a1a20"); } }   // les câbles, vers la tour
    grass(G+1); for(let x=0;x<w;x++) for(let y=G+1;y<h;y++) px(x,y,sh("beton",.25+.15*H(x>>3,y,15),x,y));
    grass(G+2); }
  else if(U.k==="portique"){   // un portique de levage, rouillé : deux jambes en treillis, une longue poutre, un crochet
    const top=G-Math.round(P*7.2);
    girder(4,top,w-4,top,9,"rouille"); girder(w-4,top+9,4,top+9,0.1,"rouille");
    for(const lx of [22,w-30]){ girder(lx-8,G,lx,top+9,7,"rouille"); girder(lx+16,G,lx+8,top+9,7,"rouille"); line(lx-10,G,lx+18,G,"acier",.5,3); }
    const tx=Math.round(w*.58); rect(tx-8,top-4,18,12,"acier",(x,y)=>.3+.4*(1-(y-top+4)/12));   // le chariot et sa cabine
    rect(tx-12,top+10,10,9,"acier",(x,y)=>.55); for(let x=tx-11;x<tx-4;x++) px(x,top+13,sh("verre",.6,x,top+13));
    for(let y=top+8;y<G-32;y++) px(tx+2,y,sh("acier",.3,tx+2,y)); for(let k=0;k<6;k++){ const a=k/5*Math.PI; px(tx+2+Math.round(Math.cos(a)*3),G-30+Math.round(Math.sin(a)*4),sh("acier",.7,0,0)); }   // le câble, le crochet
    ivy(20,G,top+20,21); ivy(w-24,G,G-50,22); grass(G+1); }
  else if(U.k==="rack"){   // un pont de tuyauteries sur ses chevalets ; un tuyau rompu
    const y1=G-18; for(let x=6;x<w;x+=P*3){ line(x,G,x,y1-8,"acier",.6,2); line(x+10,G,x+10,y1-8,"acier",.45,2); line(x,y1-8,x+12,y1-8,"acier",.8,2); line(x,y1+2,x+12,y1+2,"acier",.5,1); line(x,G,x+10,y1+2,"acier",.35); }
    const pipe=(y,r,d,gap)=>{ for(let x=0;x<w;x++){ if(gap&&x>gap[0]&&x<gap[1]) continue; for(let k=0;k<d;k++){ const v=.85-.6*k/d; px(x,y+k+(gap&&x>=gap[1]?Math.round((x-gap[1])*.05):0),sh(H(x>>3,y,30)>.8?"rouille":r,v,x,y+k)); } } };
    pipe(y1-14,"acier",6); pipe(y1-6,"rouille",5,[w*.55|0,w*.62|0]); pipe(y1-7,"vdg",4.5|0);
    for(let x=0;x<w;x+=4) if(H(x,0,31)>.6) for(let y=y1-17;y<y1-13;y++) if(H(x,y,32)>.3) px(x,y,sh("lierre",.4+.5*H(x,y,33),x,y));   // de la mousse dessus
    grass(G+1); }
  else if(U.k==="spheres"){   // deux sphères de gaz sur leurs pieds, un escalier qui tourne
    for(const [cx,r] of [[22,17],[58,14]]){ const cy=G-r-14; for(let k=-1;k<=1;k+=.66){ const lx=Math.round(cx+k*r*.85); line(lx,cy,lx,G,"acier",.5,2); }
      for(let y=cy-r;y<=cy+r;y++) for(let x=cx-r;x<=cx+r;x++){ const dx=(x-cx)/r, dy=(y-cy)/r, d=dx*dx+dy*dy; if(d>1) continue; const v=.75-.45*(dx*.7+dy*.7)-.25*d; let col=sh(H(x>>2,y>>2,34)>.88?"rouille":"beton",v,x,y); if(Math.abs(dy)<.05) col=sh("acier",.3,x,y); px(x,y,col); }
      for(let k=0;k<14;k++){ const a=k*.5, x=Math.round(cx+Math.cos(a)*r*1.02), y=Math.round(cy-r+k*2*r/14); px(x,y,sh("acier",.8,x,y)); px(x+1,y,sh("acier",.5,x,y)); } }
    ivy(54,G,G-30,35); grass(G+1); }
  else if(U.k==="transfo"){   // un transformateur : une caisse à ailettes, des isolateurs, un grillage tombé
    const bx=20, bw=50, bh=26, by=G-bh; rect(bx,by,bw,bh,"vdg",(x,y)=>.35+.35*(1-(x-bx)/bw)-((x-bx)%5===0?.25:0));
    for(let k=0;k<3;k++){ const ix=bx+10+k*15; for(let y=by-14;y<by;y++) px(ix+((y&1)?1:0),y,sh(y%3?"verre":"beton",.6,ix,y)); px(ix,by-15,sh("acier",.8,0,0)); }
    for(let x=0;x<w;x++){ if(x>w*.7&&x<w*.85) continue; for(let y=G-20;y<G;y++) if((x+y)%6===0||(x-y+60)%6===0) px(x,y,sh("acier",.35,x,y)); line(x,G-20,x,G-20,"acier",.6); }   // le grillage
    ivy(bx+bw-6,G,by+4,36); ivy(8,G,G-18,37); grass(G+1); }
  else return pxSprite(U,16,t);
  if(PXCACHE.size>200) PXCACHE.clear(); PXCACHE.set(key,cv); return cv; }
const PXNIGHT=new Map();   // la nuit, une copie assombrie et bleuie de chaque dessin (le filtre du canvas n'est pas partout)
function pxNight(cv,key){ let o=PXNIGHT.get(key); if(o) return o; o=document.createElement("canvas"); o.width=cv.width; o.height=cv.height; const g=o.getContext("2d"); g.drawImage(cv,0,0);
  const d=g.getImageData(0,0,o.width,o.height), a=d.data; for(let k=0;k<a.length;k+=4){ a[k]=a[k]*.42; a[k+1]=a[k+1]*.46; a[k+2]=Math.min(255,a[k+2]*.6+18); } g.putImageData(d,0,0); PXNIGHT.set(key,o); return o; }
function drawMetalPixel(n,t,XY){ ctx.save(); ctx.imageSmoothingEnabled=false; const sc=C/16;
  for(const U of METAL_RUINS){ const a=XY(U.c0,U.r0), cv0=pxMetal(U,t), cv=n?pxNight(cv0,"M"+U.k+U.c0+","+U.r0):cv0, up=(U.up||0)*C;
    ctx.drawImage(cv,a.x,a.y-up,cv.width*sc,cv.height*sc);
    if(U.k==="centrale"){ const tx=a.x+48*sc, ty=a.y-up+(cv.height-16*.4-16*6.2)*sc;   // la brume qui monte encore de la tour, à peine
      for(let k=0;k<6;k++){ const f=(t*.06+k/6)%1, s=Math.max(2,Math.round(C*(.25+.5*f)/sc))*sc; ctx.fillStyle=`rgba(${n?"190,200,240":"245,245,245"},${.3*(1-f)*Math.min(1,f*5)})`; ctx.fillRect(Math.round((tx+(hash(k)-.5)*C*1.2+f*C)/sc)*sc,Math.round((ty-f*C*2.2)/sc)*sc,s,s); }
      if(n){ const bx=a.x+(200+7)*sc, by=a.y-up+(cv.height-16*.4-16*5.4)*sc; if(Math.sin(t*2)>0){ ctx.fillStyle="#ff4a3a"; ctx.fillRect(bx-sc,by-2*sc,2*sc,2*sc); } } } }   // un feu de balisage oublié clignote la nuit
  ctx.restore(); }
// ---------- les cavernes montées avec les sprites de Jonas (PAL.style 12 à 14) ----------
// M la caverne bleue (sol de givre, bassin, piliers de glace, corniches à stalactites au nord), N la caverne de cristal (sol sombre
// veiné de violet, forêt de cristaux, un puits de lumière), O le lac souterrain (eau noire et banquise, glace fracturée, arches).
// Les pièces viennent de MQ_ART (assets.js). Chacune a une version sombre ; elle s'éclaire là où la lumière de la veine arrive.
const ART={}; for(const k in MQ_ART){ const [w,h,src]=MQ_ART[k], im=new Image(); im.src=src; ART[k]={w,h,im,dark:null}; }
function artDark(a){ if(a.dark) return a.dark; if(!a.im.complete||!a.im.naturalWidth) return null; const o=document.createElement("canvas"); o.width=a.w; o.height=a.h; const g=o.getContext("2d"); g.drawImage(a.im,0,0,a.w,a.h);
  const d=g.getImageData(0,0,a.w,a.h), p=d.data; for(let i=0;i<p.length;i+=4){ p[i]*=.34; p[i+1]*=.42; p[i+2]=Math.min(255,p[i+2]*.62+8); } g.putImageData(d,0,0); return a.dark=o; }
const hallXY=(c,r)=>{ const B=PAL.box; return [GX+(B.c0-16+c)*C,GY+(B.r0-60+r)*C]; };
const hallI=(c,r)=>{ const B=PAL.box; return Math.round(B.r0-60+Math.min(78,Math.max(61,r-.5)))*COLS+Math.round(B.c0-16+Math.min(40,Math.max(17,c))); };
// une pièce : son pied au point (c,r) de la salle (top : son haut), large de w cases
function artAt(k,c,r,w,o={}){ const a=ART[k]; if(!a||!a.im.complete) return; const [x,y]=hallXY(c,r), W0=w*C, H0=(o.h?o.h*C:W0*a.h/a.w);
  if(x+W0<-C||x-W0>W+C||y+H0<-C*2||y-H0>H+C*2) return; const l=o.lit!=null?o.lit:palLit(hallI(c,r));
  ctx.save(); ctx.translate(x,y); if(o.flip) ctx.scale(-1,1); const ax=-W0/2, ay=o.top?0:o.mid?-H0/2:-H0, dk=artDark(a), A=o.a??1;
  if(dk&&l<.98){ ctx.globalAlpha=A; ctx.drawImage(dk,ax,ay,W0,H0); } if(l>.02||!dk){ ctx.globalAlpha=A*(dk?Math.min(1,l*1.15):1); ctx.drawImage(a.im,ax,ay,W0,H0); }
  ctx.restore(); if(o.glow&&l>.1) glow(x,y-(o.top?-H0*.5:o.mid?0:H0*.45),W0*.8,o.glow,.35*l); }
// une tuile de sol : le centre de la pièce (sans ses coins arrondis), à la taille de la case
function artTile(g,k,x,y,s,dark){ const a=ART[k]; if(!a||!a.im.complete) return; const m=.1, src=dark?artDark(a):a.im; if(!src) return; g.drawImage(src,a.w*m,a.h*m,a.w*(1-2*m),a.h*(1-2*m),x-.5,y-.5,s+1,s+1); }
// le sol d'une caverne : surtout une tuile, parfois une autre ; peint hors écran (sombre partout, clair sous un masque doux
// là où la lumière arrive), gardé tant que la vue et la lumière ne changent pas
const CAVE=[
  {sol:["u001","u001","u001","u001","u027"],mur:"u103",veine:"150,225,255",lac:"u032"},
  {sol:["u028","u028","u028","u028","u016"],mur:"u110",veine:"190,170,255",lac:"u052"},
  {sol:["u002","u002","u002","u002","u001"],mur:"u119",veine:"130,215,250",lac:"u053"}];
const CAVEC={cv:document.createElement("canvas"),lit:document.createElement("canvas"),key:""};
function caveSol(L,t,m,vis){ const S=CAVE[m], R=palRect(), x0=Math.max(0,Math.floor(R.x)), y0=Math.max(0,Math.floor(R.y)), x1=Math.min(W,Math.ceil(R.x+R.w)), y1=Math.min(H,Math.ceil(R.y+R.h)); if(x1<=x0||y1<=y0) return;
  const lsig=PAL.cols.map(i=>Math.round(palLit(i)*8)).join("")+VEINS.map(V=>V.lit?1:0).join(""), key=[m,x0,y0,x1,y1,GX|0,GY|0,C.toFixed(2),lsig].join("|");
  if(key!==CAVEC.key){ CAVEC.key=key; const w=x1-x0, h=y1-y0;
    for(const cv of [CAVEC.cv,CAVEC.lit]){ if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; } }
    const g=CAVEC.cv.getContext("2d"), gl=CAVEC.lit.getContext("2d"); g.clearRect(0,0,w,h); gl.clearRect(0,0,w,h);
    const lakeT=i=>PAL.e&&PAL.lake.includes(i);
    for(const i of vis){ const c0=i%COLS, r0=i/COLS|0, q=cellXY(i), wall=palWall(c0,r0)&&state.terrain[i]==="falaise", k=wall?S.mur:S.sol[hash(i*13)*S.sol.length|0];
      artTile(g,k,q.x-x0,q.y-y0,C,true); if(!wall) artTile(gl,k,q.x-x0,q.y-y0,C,false); }
    if(PAL.e){ const E=PAL.e, ex=GX+E.x*C-x0, ey=GY+E.y*C-y0, a=ART[S.lac]; if(a&&a.im.complete){ const lw=E.rx*C*2.3, lh=E.ry*C*2.7, dk=artDark(a); if(dk) g.drawImage(dk,ex-lw/2,ey-lh/2,lw,lh); gl.drawImage(a.im,ex-lw/2,ey-lh/2,lw,lh); } }
    gl.globalCompositeOperation="destination-in";   // le masque doux de la lumière
    const mk=document.createElement("canvas"); mk.width=w; mk.height=h; const mg=mk.getContext("2d");
    for(const i of vis){ const l=palLit(i); if(l<.04) continue; const q=cellXY(i), cx=q.x+C/2-x0, cy=q.y+C/2-y0, r=C*1.6, gr=mg.createRadialGradient(cx,cy,0,cx,cy,r); gr.addColorStop(0,`rgba(0,0,0,${Math.min(1,l*.9)})`); gr.addColorStop(1,"rgba(0,0,0,0)"); mg.fillStyle=gr; mg.fillRect(cx-r,cy-r,2*r,2*r); }
    gl.drawImage(mk,0,0); gl.globalCompositeOperation="source-over"; g.drawImage(CAVEC.lit,0,0); }
  ctx.drawImage(CAVEC.cv,x0,y0);
  palLitGlow(vis,S.veine,.14); palVeinX(S.veine); }
function drawCave(L,t,m){ const P=[], add=(r,f)=>P.push([r,f]), A=(k,c,r,w,o)=>add(r,()=>artAt(k,c,r,w,o||{}));
  // la voûte au nord : des corniches à stalactites ; au sud, le bord d'une falaise, vu de face
  const nord=[["v018","v019","v020","v021","v022"],["u061","u045","u062","u046","u063"],["v018","v060","v021","v019","v022"]][m];
  for(let k=0;k<9;k++) add(60,()=>artAt(nord[k%nord.length],18.6+k*2.75,59.7,m===1?2.2:3,{top:1,lit:.3+.5*palLit(hallI(18.6+k*2.75,61))}));
  const sud=[["v012","v013","v017","v012"],["v013","v016","v012","v017"],["v066","v067","v069","v066"]][m];
  for(let k=0;k<8;k++) add(80.5,()=>artAt(sud[k%sud.length],19.2+k*3.15,80.6,3.3,{lit:.32}));
  // les colonnes
  const col=[["v025","v026","v027","v028"],["u058","u059","u060","u057"],["u040","u041","u042","u043"]][m];
  PAL.cols.forEach((i,k)=>{ const [c,r]=[i%COLS-(PAL.box.c0-16)+.5,(i/COLS|0)-(PAL.box.r0-60)+.95]; A(col[k%col.length],c,r,m===1?1.4:1.25,{glow:CAVE[m].veine}); });
  if(m===0){   // M : la caverne bleue
    [["v035",38.6,72.8,1.7],["v039",18.6,72.6,1.5,1],["v045",20.6,67.4,1.8],["v046",38.2,67.6,1.8,1],["v047",22.6,76.4,1.2],["v049",31.6,64.6,1],["v053",24.2,64.8,.8],["v048",33.6,74.8,1.1],
     ["u081",26.4,78.2,1.1],["u079",39.4,77.4,1.2],["u082",29,78.4,1],["v057",37.2,75.8,1.3],["u090",21.2,69.4,1],["u094",35.6,69.6,1],["v042",28.4,72.6,.6]].forEach(([k,c,r,w,f])=>A(k,c,r,w,{flip:f,glow:/v03|v04[0-3]|v057/.test(k)?"140,220,255":null}));
    A("v070",36.6,79.3,2.6,{glow:"120,220,255"}); A("v063",18.8,64.6,1.1); }
  else if(m===1){   // N : la caverne de cristal
    [["u070",38.6,73.2,2],["u071",18.6,72.8,1.8,1],["v037",20.6,67.6,1.7],["v036",38.4,67.6,1.7,1],["u072",22.6,76.6,1.4],["u073",33.6,75.2,1.4],["v043",26.4,78.4,1.6],["u086",31.6,64.8,1.1],["v044",24.2,64.8,.55],
     ["v050",29,78.6,1.1],["v052",39.4,77.6,1],["u093",21.2,69.6,.9],["u085",35.6,69.8,1],["u097",37.4,76,1],["v041",28.4,72.8,.7],["u096",35,62.8,1.4]].forEach(([k,c,r,w,f])=>A(k,c,r,w,{flip:f,glow:"190,160,255"}));
    A("v072",28.8,78.9,1.8,{glow:"150,220,255"}); A("u026",36.6,79.4,2.8,{glow:"170,200,255"}); }
  else {   // O : le lac souterrain
    [["u054",23.4,66.6,1.3],["u056",34.2,66.8,1.4],["u055",29,68.6,1],["u077",20.4,67.6,2],["u076",38.4,68,2.1,1],["u088",22.6,76.4,1.6],["u089",33.6,75.6,1.7],["v033",26.6,78.6,2.2],
     ["u079",31.6,64.6,.9],["u083",24.2,64.8,.9],["v055",38.6,73,1.4],["v040",18.6,72.8,.6],["u091",39.4,77.4,1],["v078",29.6,72.6,1.3]].forEach(([k,c,r,w,f])=>A(k,c,r,w,{flip:f,glow:/v055|v078/.test(k)?"130,215,250":null}));
    A("v061",21,75.6,1.5); A("u116",36.6,79.4,2.6,{glow:"120,210,250"}); }
  P.sort((a,b)=>a[0]-b[0]).forEach(([,f])=>f()); }
