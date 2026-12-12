"use strict";
// Lire les flux : le mycélium, la mise en lumière d'une plante touchée, la vue des flux, les tresses des lianes.

// ---------- Mycélium ----------
const mycoCenter=i=>{ const q=cellXY(i), h=state.grid[i]&&state.grid[i].t==="h"; return {x:q.x+(h?C:C/2),y:q.y+(h?C:C/2)}; };

// ---------- le mycélium : filaments pâles entre les plantes qui peuvent se nourrir, lueur qui court quand une matière passe ----------
// le filament d'une plante à l'autre : il longe le sol entre leurs pieds, en plongeant un peu (à la manière du prototype de la vitrine)
function mycoPts(a,b){ const p=cellXY(a), q=cellXY(b), ax=p.x+C/2, ay=p.y+C*.86, bx=q.x+C/2, by=q.y+C*.86, d=Math.hypot(bx-ax,by-ay)||1, sag=C*.25+d*.08;
  return [[ax,ay],[ax+(bx-ax)*.25,ay+(by-ay)*.25+sag*.7],[(ax+bx)/2,(ay+by)/2+sag],[ax+(bx-ax)*.75,ay+(by-ay)*.75+sag*.7],[bx,by]]; }
function mycoAt(M,q){ const n=M.length-1, k=Math.min(n-1,Math.floor(q*n)), f=q*n-k, p=M[k], r=M[k+1]; return [p[0]+(r[0]-p[0])*f, p[1]+(r[1]-p[1])*f+Math.sin(f*Math.PI)*C*.05]; }
function mycoThread(M,L,t,seed,lit){ const night=L<.5;
  for(let s=0;s<3;s++){ ctx.strokeStyle=night?`rgba(235,255,245,${(.34+.3*lit)*(s?.7:1)})`:`rgba(252,246,230,${(.32+.3*lit)*(s?.7:1)})`; ctx.lineWidth=Math.max(.8,C*(s?.007:.014)); ctx.beginPath();
    for(let k=0;k<=24;k++){ const p=mycoAt(M,k/24), o=Math.sin(k*.9+s*2.1+seed)*C*(.015+s*.012)+Math.sin(k*.27+s+seed)*C*.02; k?ctx.lineTo(p[0],p[1]+o):ctx.moveTo(p[0],p[1]+o); } ctx.stroke(); }
  for(let k=1;k<5;k++){ const p=mycoAt(M,k/5); ctx.fillStyle=night?"rgba(220,255,240,.55)":"rgba(251,246,230,.75)"; ctx.beginPath(); ctx.arc(p[0],p[1],Math.max(1,C*.016),0,7); ctx.fill(); } }
let relayL=[], relayT=-9;
// les bourgeons de relais : sur chaque liane qui relie deux plantes déjà à portée du mycélium (recalculés chaque seconde)
function relayBuds(){ const now=performance.now()/1000; if(now-relayT<1) return relayL; relayT=now; relayL=[];
  const ids=Object.keys(state.links||{}).filter(relayOk); if(!ids.length) return relayL;
  const cells={}; state.grid.forEach((c,i)=>{ if(c&&c.t==="b"&&c.L&&ids.includes(String(c.L))) (cells[c.L]=cells[c.L]||[]).push(i); });
  for(const id of ids){ const L=cells[id]; if(L&&L.length) relayL.push({id:+id,i:L[Math.floor(L.length/2)]}); }
  return relayL; }
const relayAt=i=>relayBuds().find(r=>r.i===i)||null;
function drawMyco(L,t,vis){
  if(C<LOD_C) return; const G=state.grid, R=mycoR(), seen=new Set();
  ctx.save(); ctx.lineCap="round";
  for(const i of vis){ const c=G[i]; if(!mycoSrc(c,i)) continue; const it=c.t==="tb"?bulbMain(c):c.t==="m"?recOut(c.rec):MAKES[c.sp][0], c0=i%COLS, r0=i/COLS|0;
    for(let dr=-R;dr<=R;dr++) for(let dc=-R;dc<=R;dc++){ const cc=c0+dc, rr=r0+dr; if((!dr&&!dc)||cc<0||rr<0||cc>=COLS||rr>=ROWS) continue; const j=rr*COLS+cc;
      if(!rootAt(j)||!mycoCould(G[j],it)) continue; const key=Math.min(i,j)+"-"+Math.max(i,j); if(seen.has(key)) continue; seen.add(key);
      mycoThread(mycoPts(i,j),L,t,(i*7+j)%11,0); } }
  // une matière qui passe : une lueur de sa couleur file le long du filament, et un nodule s'allume à l'arrivée
  for(const P of mycoPulses){ const M=mycoPts(P.a,P.b), q=Math.min(1,P.t), p=mycoAt(M,q), col=hexRgb(ITEMS[P.it].c).join(",");
    mycoThread(M,L,t,(P.a*7+P.b)%11,1-q*.5); glow(p[0],p[1],C*.2,col,.7); ctx.fillStyle="#fff6c8"; ctx.beginPath(); ctx.arc(p[0],p[1],Math.max(2,C*.03),0,7); ctx.fill();
    if(q>=1) glow(M[4][0],M[4][1]-C*.3,C*.4,col,.4); }
  // le bourgeon de relais : un petit bouton pâle sur la liane, qui palpite doucement (le toucher laisse la place au mycélium)
  for(const r of relayBuds()){ const {x,y}=cellXY(r.i); if(!onScreen(x,y)) continue; const cx=x+C/2, cy=y+C*.3, p=.5+.5*Math.sin(t*2.4+r.i);
    glow(cx,cy,C*.3,L<.5?"200,255,235":"255,246,210",.35+.25*p); ctx.fillStyle=L<.5?"#dffff2":"#fbf6e6"; ctx.strokeStyle="rgba(120,150,110,.8)"; ctx.lineWidth=Math.max(1,C*.02);
    ctx.beginPath(); ctx.ellipse(cx,cy,C*.11*(1+.12*p),C*.14*(1+.12*p),0,0,7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle="rgba(110,160,90,.9)"; ctx.beginPath(); ctx.moveTo(cx,cy+C*.1); ctx.lineTo(cx,cy+C*.2); ctx.stroke(); }
  ctx.restore();
}
function tickMycoPulses(dt){ for(const P of mycoPulses) P.t+=dt/Math.max(.6,mycoT()*.5); mycoPulses=mycoPulses.filter(P=>P.t<1.25); }

// ---------- lire les flux (1.16) ----------
// flowMode : 0 la vue habituelle ; 1 la vue des flux (tout le réseau en lumière, comme une radiographie) ; 2 la vue du milieu (1.18) ; 3 le jardin seul (lianes et filaments effacés)
let flowMode=3, flowT=0;   // le jeu s'ouvre toujours sur le jardin seul (choix de Jonas, déc. 2026) ; flowT : quand la vue a changé (la légende du jardin seul s'efface ensuite)
let focus=null;   // une plante touchée : ses liens en lumière, le reste estompé ({i, t0, out, into, myOut, myIn})
function setFocus(i){ focus=Object.assign({i,t0:performance.now()},flowsOf(i)); }
const FOCUS_T=9000;
const cellC=j=>{ const q=cellXY(j); return [q.x+C/2,q.y+C/2]; };
// la couleur d'une liane : ce qu'elle porte (sa liaison), sinon un vert de tige
function laneCol(c){ const l=c&&c.L&&state.links?state.links[c.L]:null, it=l&&l.item; return it&&ITEMS[it]?hexRgb(ITEMS[it].c).join(","):"140,220,120"; }
// un chemin de liane en lumière : un trait qui luit, et des tirets qui avancent dans le sens du flux
function glowPath(cells,col,a,t){ if(cells.length<2) return; ctx.save(); ctx.lineCap="round"; ctx.lineJoin="round";
  const P=cells.map(cellC); const line=()=>{ ctx.beginPath(); P.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); };
  ctx.strokeStyle=`rgba(${col},${.25*a})`; ctx.lineWidth=Math.max(4,C*.32); line(); ctx.stroke();
  ctx.strokeStyle=`rgba(${col},${.9*a})`; ctx.lineWidth=Math.max(2,C*.09); line(); ctx.stroke();
  ctx.setLineDash([Math.max(3,C*.12),Math.max(6,C*.38)]); ctx.lineDashOffset=-t*C*1.6; ctx.strokeStyle=`rgba(255,255,255,${.85*a})`; ctx.lineWidth=Math.max(1.5,C*.05); line(); ctx.stroke();
  ctx.restore(); }
function ringAt(j,col,a){ const [x,y]=cellC(j); ctx.strokeStyle=`rgba(${col},${a})`; ctx.lineWidth=Math.max(2,C*.05); ctx.beginPath(); ctx.arc(x,y,C*.48,0,7); ctx.stroke(); }
// un voile sur tout l'écran, percé autour des cases données
function veil(holes,col){ ctx.save(); ctx.fillStyle=col; ctx.beginPath(); ctx.rect(0,0,W,H); for(const j of holes){ const [x,y]=cellC(j); ctx.moveTo(x+C*.75,y); ctx.arc(x,y,C*.75,0,Math.PI*2,true); } ctx.fill("evenodd"); ctx.restore(); }
function drawFocus(L,t){
  if(!focus) return; const age=performance.now()-focus.t0; if(age>FOCUS_T||!state.grid[focus.i]){ focus=null; return; }
  const a=Math.min(1,age/250,(FOCUS_T-age)/900), F=focus, ends=new Set([F.i]);
  F.out.forEach(P=>ends.add(P.sink)); F.into.forEach(P=>ends.add(P.cells[0])); F.myOut.forEach(j=>ends.add(j)); F.myIn.forEach(j=>ends.add(j));
  ctx.save(); ctx.globalAlpha=a; veil([...ends],L<.5?"rgba(6,10,24,.5)":"rgba(250,244,228,.55)"); ctx.restore();
  const outC="255,214,110", inC="120,230,255";   // ce qu'elle donne : doré ; ce qui la nourrit : bleu
  F.into.forEach(P=>glowPath(P.cells,inC,a,t)); F.out.forEach(P=>glowPath(P.cells,outC,a,t));
  F.myIn.forEach(j=>{ ctx.save(); ctx.globalAlpha=a; mycoThread(mycoPts(j,F.i),L,t,(j*7+F.i)%11,1); ctx.restore(); ringAt(j,inC,.8*a); });
  F.myOut.forEach(j=>{ ctx.save(); ctx.globalAlpha=a; mycoThread(mycoPts(F.i,j),L,t,(F.i*7+j)%11,1); ctx.restore(); ringAt(j,outC,.8*a); });
  F.out.forEach(P=>ringAt(P.sink,outC,.8*a)); F.into.forEach(P=>ringAt(P.cells[0],inC,.8*a)); ringAt(F.i,"255,255,255",a);
}
// la vue des flux : un voile de nuit, toutes les lianes en lumière à la couleur de ce qu'elles portent, et le mycélium
function drawFluxView(L,t,vis){
  if(flowMode!==1) return; const G=state.grid;
  ctx.save(); ctx.fillStyle=L<.5?"rgba(4,8,22,.62)":"rgba(14,22,40,.55)"; ctx.fillRect(0,0,W,H); ctx.restore();
  ctx.save(); ctx.lineCap="round";
  for(const i of vis){ const c=G[i]; if(!c) continue; const [x,y]=cellC(i);
    if(c.t==="b"){ const col=laneCol(c), [dx,dy]=DIRS[c.d]; ctx.strokeStyle=`rgba(${col},.95)`; ctx.lineWidth=Math.max(2,C*.1);
      ctx.beginPath(); ctx.moveTo(x-dx*C/2,y-dy*C/2); ctx.lineTo(x+dx*C/2,y+dy*C/2); ctx.stroke();
      const q=((t*.8+hash(i)*.3)%1)-.5; glow(x+dx*C*q,y+dy*C*q,C*.14,col,.8); }
    else if(c.t==="r"||c.t==="x"||c.t==="u"||c.t==="v"){ ctx.fillStyle=`rgba(${laneCol(c)},.9)`; ctx.beginPath(); ctx.arc(x,y,C*.12,0,7); ctx.fill(); }
    else if(c.t==="p"||c.t==="m"||c.t==="tb"){ const it=c.t==="tb"?bulbMain(c):c.t==="m"?(c.rec?recOut(c.rec):null):MAKES[c.sp]?MAKES[c.sp][0]:null, col=it&&ITEMS[it]?hexRgb(ITEMS[it].c).join(","):"200,255,220";
      glow(x,y,C*.45,col,.55); ctx.fillStyle=`rgba(${col},1)`; ctx.beginPath(); ctx.arc(x,y,C*.12,0,7); ctx.fill(); } }
  ctx.restore();
  const R=mycoR(); ctx.save(); ctx.lineCap="round"; const seen=new Set();   // le mycélium, bien visible
  for(const i of vis){ const c=G[i]; if(!mycoSrc(c,i)) continue; const it=c.t==="tb"?bulbMain(c):c.t==="m"?recOut(c.rec):MAKES[c.sp][0], c0=i%COLS, r0=i/COLS|0;
    for(let dr=-R;dr<=R;dr++) for(let dc=-R;dc<=R;dc++){ const cc=c0+dc, rr=r0+dr; if((!dr&&!dc)||cc<0||rr<0||cc>=COLS||rr>=ROWS) continue; const j=rr*COLS+cc;
      if(!rootAt(j)||!mycoCould(G[j],it)) continue; const key=Math.min(i,j)+"-"+Math.max(i,j); if(seen.has(key)) continue; seen.add(key); mycoThread(mycoPts(i,j),0,t,(i*7+j)%11,1); } }
  ctx.restore();
}
// des lianes voisines et parallèles se tressent : des vrilles les attachent l'une à l'autre, comme une seule tige plus épaisse
function drawBraids(L,t,vis){
  if(C<LOD_C||flowMode===3) return; const G=state.grid, night=L<.5;
  ctx.save(); ctx.lineCap="round";
  for(const i of vis){ const c=G[i]; if(!c||c.t!=="b"||c.pipe) continue; const side=c.d%2?0:1, j=nbr(i,side), q=j>=0?G[j]:null;
    if(!q||q.t!=="b"||q.pipe||q.d%2!==c.d%2) continue;
    const [ax,ay]=cellC(i), [bx,by]=cellC(j), along=DIRS[c.d%2?1:0];
    if(hash(i*7)<.35) continue;   // pas une échelle : des vrilles irrégulières, une par case au plus
    for(let k=0;k<1;k++){ const o=(hash(i*5)-.5)*.5*C, ph=hash(i*3+k)*6.28, x0=ax+along[0]*o, y0=ay+along[1]*o, x1=bx+along[0]*o, y1=by+along[1]*o, w=Math.sin(t*.8+ph)*C*.06;
      ctx.strokeStyle=night?"rgba(120,230,170,.6)":"rgba(79,138,68,.7)"; ctx.lineWidth=Math.max(1.2,C*.03);
      ctx.beginPath(); ctx.moveTo(x0,y0); ctx.bezierCurveTo(x0+along[0]*C*.22+w,y0+along[1]*C*.22+w,x1-along[0]*C*.22-w,y1-along[1]*C*.22-w,x1,y1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x0,y0); ctx.bezierCurveTo(x0-along[0]*C*.22-w,y0-along[1]*C*.22-w,x1+along[0]*C*.22+w,y1+along[1]*C*.22+w,x1,y1); ctx.stroke();
      leafC((x0+x1)/2,(y0+y1)/2,ph,C*.12,night?"#4fae7a":"#6fb35f"); } }
  ctx.restore();
}
