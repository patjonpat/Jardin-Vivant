"use strict";
// Les liaisons : lianes, ruisseaux, nœuds, ponts, passages souterrains, et ce qui y circule ; l'aperçu d'une liaison.

function drawOutArrow(x,y,d,L,ghost){
  const cx=x+C/2, cy=y+C/2, [dx,dy]=DIRS[d], ex=cx+dx*C*.46, ey=cy+dy*C*.46, s=Math.max(4,C*.13), px=-dy, py=dx;
  ctx.beginPath(); ctx.moveTo(ex+dx*s*.6,ey+dy*s*.6); ctx.lineTo(ex-dx*s*.5+px*s*.7,ey-dy*s*.5+py*s*.7); ctx.lineTo(ex-dx*s*.5-px*s*.7,ey-dy*s*.5-py*s*.7); ctx.closePath();
  ctx.fillStyle=ghost?"rgba(140,255,170,.85)":L<.55?"#ff46c8":"#fff8e8"; ctx.fill();
  ctx.strokeStyle="rgba(40,30,20,.6)"; ctx.lineWidth=1; ctx.stroke();
}
// entrée ou sortie de tapis souterrain : une arche orientée dans le sens du passage
function drawTunnel(c,x,y,L,t,i){
  drawBurrow(c,x,y,L,t);
}
// socle d'un bâtiment : une dalle avec ombre portée, tranche plus sombre et reflet sur le dessus
function boxBg(x,y,col){
  const r=Math.max(3,C*.16), h=Math.max(2,C*.08), m=Math.max(2,C*.07);
  ctx.fillStyle="rgba(0,0,0,.24)"; ctx.beginPath(); ctx.roundRect(x+m+1,y+m+h+2,C-2*m,C-2*m,r); ctx.fill();          // ombre
  ctx.fillStyle=col; ctx.beginPath(); ctx.roundRect(x+m,y+m+h,C-2*m,C-2*m-h,r); ctx.fill();
  ctx.fillStyle="rgba(0,0,0,.38)"; ctx.fill();                                                                       // tranche
  ctx.fillStyle=col; ctx.beginPath(); ctx.roundRect(x+m,y+m,C-2*m,C-2*m-h,r); ctx.fill();                            // dessus
  const g=ctx.createLinearGradient(0,y+m,0,y+C-m-h); g.addColorStop(0,"rgba(255,255,255,.26)"); g.addColorStop(.6,"rgba(255,255,255,0)"); g.addColorStop(1,"rgba(0,0,0,.12)");
  ctx.fillStyle=g; ctx.fill();
  ctx.strokeStyle="rgba(20,14,10,.4)"; ctx.lineWidth=1; ctx.stroke();
}
// forme d'un tapis : la direction de déplacement à son entrée (inT) et sa direction de sortie (out)
// forme d'un tapis : d'où il reçoit (inT, sens de marche à l'entrée) et où il va (out).
// Sans tapis qui le nourrit, il part du bâtiment qui y dépose (tout droit par l'arrière, ou en coude par un flanc) ;
// s'il n'est nourri par rien, il commence au milieu de sa case (cap), sans bout de ruban ouvert sur le vide.
// un pont (ou une enfilade de ponts) en k que traverse, dans la direction t, ce qu'y verse une production ou un répartiteur
function bridgeFed(k,t){
  for(let s=0;s<8;s++){ const b=nbr(k,(t+2)%4), q=b>=0?state.grid[b]:null; if(!q) return false;
    if(q.t==="x"){ k=b; continue; }
    return ((OUT_T.has(q.t)||q.t==="f")&&(q.o||0)===t)||rPushes(q,t); }
  return false;
}
function beltShape(i,c){
  const t=beltInDir(i);
  if(t>=0&&t!==c.d){ // un tapis arrive par le flanc ; si une production verse aussi par l'arrière, la ligne reste droite et le tapis s'y raccorde en T
    const b=nbr(i,(c.d+2)%4), q=b>=0?state.grid[b]:null;
    if(q&&((OUT_T.has(q.t)||q.t==="f")&&(q.o||0)===c.d||rPushes(q,c.d))) return {inT:c.d,out:c.d};
  }
  const back=(c.d+2)%4, feeds=d=>{ const j=nbr(i,d), q=j>=0?state.grid[j]:null, to=(d+2)%4;
    return !!q&&(((OUT_T.has(q.t)||q.t==="f")&&(q.o||0)===to)||rPushes(q,to)||(q.t==="v"&&q.d===to)||(q.t==="x"&&bridgeFed(j,to))); };
  // un coude qui reçoit aussi par le flanc d'en face : un carrefour, les deux entrées se rejoignent au centre
  if(t>=0&&t!==c.d){ const j=nbr(i,t), q=j>=0?state.grid[j]:null; if(feeds(t)||(q&&q.t==="b"&&q.d===(t+2)%4)) return {inT:t,out:c.d,hub:true}; }
  if(t>=0) return {inT:t,out:c.d};
  if(feeds(back)) return {inT:c.d,out:c.d};
  for(const d of [(c.d+1)%4,(c.d+3)%4]) if(feeds(d)) return {inT:(d+2)%4,out:c.d};
  { const bj=nbr(i,back), bq=bj>=0?state.grid[bj]:null; if(bq&&bq.t==="x") return {inT:c.d,out:c.d}; }   // derrière, un pont : le ruban s'y raccorde, sans bout arrondi
  return {inT:c.d,out:c.d,cap:true};
}
// position à l'écran d'une ressource à l'avancement p (0 à 1) sur le tapis : tout droit, ou en quart de cercle dans un virage
function beltPos(i,c,x,y,p){
  const {inT,out,hub}=beltShape(i,c), cx=x+C/2, cy=y+C/2, [ox,oy]=DIRS[out];
  if(inT===out) return {x:cx+ox*(p-.5)*C,y:cy+oy*(p-.5)*C};
  if(hub){ const [ix,iy]=DIRS[inT]; return p<.5?{x:cx+ix*(p-.5)*C,y:cy+iy*(p-.5)*C}:{x:cx+ox*(p-.5)*C,y:cy+oy*(p-.5)*C}; }
  const [ix,iy]=DIRS[inT], kx=cx-ix*C/2+ox*C/2, ky=cy-iy*C/2+oy*C/2, a=p*Math.PI/2;
  return {x:kx+(-ox*Math.cos(a)+ix*Math.sin(a))*C/2,y:ky+(-oy*Math.cos(a)+iy*Math.sin(a))*C/2};
}
// tapis en ruban continu d'un bord de case à l'autre, avec de vrais virages et des chevrons qui défilent
function drawBelt(c,x,y,L,t,i){
  // tapis : un ruban de lin cousu ; tuyau : un fin tube de verre où filent des bulles. Néons fins la nuit.
  const n=1-L, neon=n>.45, {inT,out,cap,hub}=beltShape(i,c), cx=x+C/2, cy=y+C/2, [ox,oy]=DIRS[out], pipe=!!c.pipe;
  const w=C*(pipe?.32:.4), e=Math.max(1,C*.03);
  const path=()=>{ ctx.beginPath();
    if(cap){ ctx.moveTo(cx,cy); ctx.lineTo(cx+ox*C/2,cy+oy*C/2); }
    else if(inT===out){ ctx.moveTo(cx-ox*C/2,cy-oy*C/2); ctx.lineTo(cx+ox*C/2,cy+oy*C/2); }
    else if(hub){ const [ix,iy]=DIRS[inT]; ctx.moveTo(cx-ix*C/2,cy-iy*C/2); ctx.lineTo(cx,cy); ctx.lineTo(cx+ox*C/2,cy+oy*C/2); }
    else { const [ix,iy]=DIRS[inT], kx=cx-ix*C/2+ox*C/2, ky=cy-iy*C/2+oy*C/2, a0=Math.atan2(-oy,-ox);
      let da=Math.atan2(iy,ix)-a0; while(da>Math.PI) da-=2*Math.PI; while(da<-Math.PI) da+=2*Math.PI;
      ctx.arc(kx,ky,C/2,a0,a0+da,da<0); } };
  // embranchements : ce qui entre par un flanc (jonction, production, répartiteur) se raccorde en T, sans couture
  const sides=[]; for(let d=0;d<4;d++){ if(d===out||d===(inT+2)%4) continue; const j=nbr(i,d), q=j>=0?state.grid[j]:null; if(!q) continue; const to=(d+2)%4;
    if(rPushes(q,to)||((OUT_T.has(q.t)||q.t==="f")&&(q.o||0)===to)||((q.t==="b"||q.t==="v")&&q.d===to&&beltInDir(i)===to)) sides.push(d); }
  const allP=()=>{ path(); for(const d of sides){ const [dx,dy]=DIRS[d]; ctx.moveTo(cx+dx*C/2,cy+dy*C/2); ctx.lineTo(cx,cy); } };
  const seg=(p0,p1)=>{ const a=beltPos(i,c,x,y,p0), b=beltPos(i,c,x,y,p1); return [a,Math.atan2(b.y-a.y,b.x-a.x)]; };
  const flow=t*beltSpeed()*(pipe?PIPE_SPEED:1)*C;
  ctx.save(); ctx.beginPath(); ctx.rect(x-.5,y-.5,C+1,C+1); ctx.clip(); ctx.lineCap=cap?"round":"butt"; ctx.lineJoin="round";
  // ombre douce, légèrement décalée vers le bas
  if(pipe) natStream(i,c,x,y,w,cap,L,t); else { for(const d of sides){ const [dx,dy]=DIRS[d]; natLane(()=>{ ctx.beginPath(); ctx.moveTo(cx+dx*C/2,cy+dy*C/2); ctx.lineTo(cx,cy); },w,false,L,t,false); } natVine(i,c,x,y,w,cap,L,t); } natBeltDeco(i,c,x,y,w,cap,L,t);
  ctx.restore();
  natEnds(i,c,x,y,w,inT,out,cap,L,t);   // l'Arbre-monde : la liane sort de la plante et s'enroule à l'arrivée ; l'eau suinte et s'infiltre
}
function drawItem(type,x,y,L,r=C*.19){ paintItem(ctx,type,x,y,r,L<.55?10*(1-L):0); }
function progressBar(x,y,f,col){ ctx.fillStyle="rgba(0,0,0,.35)"; ctx.fillRect(x+C*.18,y+C-6,C*.64,3); ctx.fillStyle=col; ctx.fillRect(x+C*.18,y+C-6,C*.64*Math.min(1,f),3); }
// côtés raccordés d'un répartiteur en i : {d, in (une ressource y entre), pipe (le voisin est un tuyau)}
function splitConns(i,c){
  const out=[];
  for(let d=0;d<4;d++){ const j=nbr(i,d), n=j>=0?state.grid[j]:null; if(!n) continue; const back=(d+2)%4;
    const feeds=(((n.t==="b"||n.t==="v")&&n.d===back)||((OUT_T.has(n.t)||n.t==="f")&&(n.o||0)===back))&&(!c.ins||c.ins.includes(d));   // côtés fermés : pas d'amorce
    if(feeds||(canReceive({t:"r"},d,n)&&rPushes(c,d))) out.push({d,in:feeds,pipe:!!n.pipe||n.t==="w"}); }
  return out;
}
// un ruban (lin ou verre) d'un bord de la case à un autre, droit ou en coude ; la couture ou les bulles vont de a vers b
function ribbon(x,y,a,b,w,pipe,L,t){
  const cx=x+C/2, cy=y+C/2, [ax,ay]=DIRS[a], [bx,by]=DIRS[b], x0=cx+ax*C/2, y0=cy+ay*C/2, x1=cx+bx*C/2, y1=cy+by*C/2;
  const n=1-L, neon=n>.45, e=Math.max(1,C*.03);
  const p=()=>{ ctx.beginPath(); ctx.moveTo(x0,y0); if((a+2)%4===b) ctx.lineTo(x1,y1); else ctx.quadraticCurveTo(cx,cy,x1,y1); };
  natLane(p,w,pipe,L,t);
}
function drawSplit(c,x,y,L,t=0,i=-1){
  const cx=x+C/2, cy=y+C/2, n=1-L, neon=n>.45, cs=i>=0?splitConns(i,c):[];
  const pipe=!!c.pipe||(cs.length>0&&cs.every(k=>k.pipe||k.in&&cs.some(o=>o.pipe)));   // verre s'il ne touche que des tuyaux
  const ins=cs.filter(k=>k.in), outs=cs.filter(k=>!k.in);
  // un nœud de liane : la tige passe, ou se ramifie depuis un bourgeon
  if(c.L&&ins.length===1&&outs.length===1){ const pp=!!c.pipe||ins[0].pipe||outs[0].pipe; ribbon(x,y,ins[0].d,outs[0].d,C*(pp?.32:.4),pp,L,t); if(C>=22) vineKnot(cx,cy,C*.08,pp,L,t); }
  else { for(const k of cs){ const [dx,dy]=DIRS[k.d]; lane(cx,cy,cx+dx*C/2,cy+dy*C/2,C*(k.pipe?.32:.4),k.pipe,L,t,true); } vineKnot(cx,cy,C*.15,pipe,L,t); }
  if(c.hold) drawItem(c.hold,cx,cy,L,C*.1);
}
// pont : un passage horizontal en dessous, un passage vertical par-dessus (avec son ombre),
// et des chevrons dans le sens de chaque ligne qui y entre
function drawCross(x,y,L,i){
  const cx=x+C/2, cy=y+C/2, n=1-L, neon=n>.45, t=performance.now()/1000;
  const isPipe=d=>{ const j=nbr(i,d), q=j>=0?state.grid[j]:null; return !!q&&!!q.pipe; };
  // une liane en enjambe une autre : celle du dessous, puis celle du dessus avec son ombre
  const ph=isPipe(0)||isPipe(2), pv=isPipe(1)||isPipe(3);
  lane(x,cy,x+C,cy,C*(ph?.32:.4),ph,L,t,true);
  ctx.save(); ctx.strokeStyle="rgba(30,20,10,.25)"; ctx.lineWidth=C*.2; ctx.lineCap="round"; ctx.beginPath(); ctx.moveTo(cx+C*.05,y); ctx.quadraticCurveTo(cx+C*.12,cy+C*.05,cx+C*.05,y+C); ctx.stroke(); ctx.restore();
  natLane(()=>{ ctx.beginPath(); ctx.moveTo(cx,y); ctx.quadraticCurveTo(cx-C*.08,cy-C*.04,cx,y+C); },C*(pv?.32:.4),pv,L,t);
}
// un bout de ruban droit (lin ou verre), utilisé par les ponts et les répartiteurs
function lane(x0,y0,x1,y1,w,pipe,L,t,flowOn){
  const n=1-L, neon=n>.45, e=Math.max(1,C*.03);
  const p=()=>{ ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x1,y1); };
  natLane(p,w,pipe,L,t,flowOn);
}

// aperçu d'une liaison : le départ encadré, puis le chemin prévu vers la case visée, avec son prix
function drawLinkPreview(G,L){
  const a=cellXY(linkSrc); ctx.strokeStyle="#ffd36a"; ctx.lineWidth=3; ctx.strokeRect(a.x+2,a.y+2,C-4,C-4);
  if(hover<0||hover===linkSrc) return;
  const hp=cellXY(hover), S=G[linkSrc], D=G[hover];
  if(!linkDstOk(D)) return;
  const now=performance.now();
  if(!linkPrev||linkPrev.a!==linkSrc||linkPrev.b!==hover||now-linkPrev.t>600) linkPrev={a:linkSrc,b:hover,t:now,plan:planLink(linkSrc,hover,linkPend&&linkPend.b===hover?linkAvoid:null)};
  const P=linkPrev.plan;
  if(P.err){ ctx.strokeStyle="rgba(255,110,110,.9)"; ctx.lineWidth=2; ctx.setLineDash([5,4]); ctx.strokeRect(hp.x+2,hp.y+2,C-4,C-4); ctx.setLineDash([]); return; }
  const ok=true, col="rgba(140,255,170,.9)";
  ctx.setLineDash([5,4]); ctx.lineWidth=2;
  for(const b of P.belts){ const q=cellXY(b.i); ctx.fillStyle=ok?"rgba(140,255,170,.16)":"rgba(255,190,110,.16)"; ctx.fillRect(q.x+3,q.y+3,C-6,C-6); ctx.strokeStyle=col; ctx.strokeRect(q.x+3,q.y+3,C-6,C-6); drawOutArrow(q.x,q.y,b.d,L,true); }
  for(const b of P.bridges){ const q=cellXY(b.i); ctx.strokeStyle="rgba(255,200,120,.95)"; ctx.strokeRect(q.x+1,q.y+1,C-2,C-2); }
  for(const tn of P.tunnels||[]){ for(const k of [tn.u,tn.v]){ const q=cellXY(k); ctx.strokeStyle="rgba(200,160,110,.95)"; ctx.strokeRect(q.x+1,q.y+1,C-2,C-2); }   // souterrain : l'entrée, la sortie, et le trajet caché en pointillés fins
    const p=cellXY(tn.u), r=cellXY(tn.v); ctx.save(); ctx.setLineDash([2,6]); ctx.beginPath(); ctx.moveTo(p.x+C/2,p.y+C/2); ctx.lineTo(r.x+C/2,r.y+C/2); ctx.stroke(); ctx.restore(); }
  for(const o of [...(P.junctions||[]),...(P.splitters||[])]){ const q=cellXY(o.i); ctx.strokeStyle="rgba(160,220,160,.95)"; ctx.strokeRect(q.x+1,q.y+1,C-2,C-2); }
  ctx.setLineDash([]);
  ctx.strokeStyle=col; ctx.lineWidth=3; ctx.strokeRect(hp.x+2,hp.y+2,C-4,C-4);
}
// ---------- L'Arbre-monde : lianes, ruisseaux, l'arbre à l'air libre, ses racines vivantes ----------
// une liaison dans l'Arbre-monde : une liane pour les solides (la sève y file en gouttes dorées), un ruisseau pour les liquides
function natLane(p,w,pipe,L,t,flow=true){
  const n=1-L, neon=n>.45; ctx.save(); ctx.lineCap="round"; ctx.lineJoin="round"; ctx.setLineDash([]);
  if(pipe){   // une veine humide dans la terre : pas de canal, un sol assombri où perlent des gouttes qui filent
    ctx.strokeStyle=neon?"rgba(40,90,120,.22)":"rgba(96,76,52,.16)"; ctx.lineWidth=w*1.6; p(); ctx.stroke();
    ctx.strokeStyle=neon?"rgba(60,150,200,.25)":"rgba(84,104,120,.2)"; ctx.lineWidth=w*.9; p(); ctx.stroke();
    ctx.strokeStyle=neon?"rgba(90,190,230,.22)":"rgba(70,96,118,.18)"; ctx.lineWidth=w*.35; p(); ctx.stroke();

  } else {
    if(neon){ ctx.shadowColor="#5f9"; ctx.shadowBlur=5*n; }
    ctx.strokeStyle=neon?"rgba(60,170,110,.95)":"rgb(74,118,58)"; ctx.lineWidth=w*.2; p(); ctx.stroke(); ctx.shadowBlur=0;
    ctx.strokeStyle=neon?"rgba(140,255,190,.5)":"rgba(140,186,100,.8)"; ctx.lineWidth=Math.max(1,w*.06); p(); ctx.stroke();
  }
  ctx.restore();
}
// les ornements d'une case de liane : une vrille qui s'enroule, deux feuilles, parfois une fleur ; au ruisseau, des galets et un roseau
function natBeltDeco(i,c,x,y,w,cap,L,t){
  const neon=L<.55, p0=cap?.5:0, P=q=>vinePos(i,c,x,y,p0+(1-p0)*q);
  const nrm=q=>{ const a=P(Math.max(0,q-.02)), b=P(Math.min(1,q+.02)), dx=b.x-a.x, dy=b.y-a.y, l=Math.hypot(dx,dy)||1; return [-dy/l,dx/l,Math.atan2(dy,dx)]; };
  ctx.save(); ctx.lineCap="round";
  if(c.pipe){ if(C<26){ ctx.restore(); return; }
    for(let k=0;k<3;k++){ const q=.15+.7*hash(i*3+k), s=hash(i*5+k)<.5?1:-1, [nx,ny]=nrm(q), a=P(q);   // un peu de mousse là où la terre est humide
      ctx.fillStyle=neon?"rgba(110,240,170,.35)":"rgba(104,150,80,.55)"; ctx.beginPath(); ctx.arc(a.x+nx*s*w*.5,a.y+ny*s*w*.5,C*.03,0,7); ctx.fill(); }
    if(hash(i*11)<.25){ const a=P(.6), [nx,ny]=nrm(.6), bx=a.x+nx*w*.55, by=a.y+ny*w*.55, sw=Math.sin(t*1.4+i)*C*.02;
      ctx.strokeStyle=neon?"rgba(90,220,160,.8)":"#5f8a4a"; ctx.lineWidth=Math.max(1,C*.025); ctx.beginPath(); ctx.moveTo(bx,by); ctx.quadraticCurveTo(bx,by-C*.15,bx+sw,by-C*.3); ctx.stroke();
      ctx.fillStyle=neon?"#c08a5a":"#8a5a35"; ctx.beginPath(); ctx.ellipse(bx+sw,by-C*.3,C*.025,C*.06,0,0,7); ctx.fill(); }
    ctx.restore(); return; }
  if(C<20){ ctx.restore(); return; }
  [[.3,1],[.75,-1]].forEach(([q,s],k)=>{ if(cap&&q<.3) return; const a=P(q), [nx,ny,an]=nrm(q), sw=Math.sin(t*1.2+i+k)*.15, len=w*(.55+.25*hash(i*7+k));
    ctx.save(); ctx.translate(a.x+nx*s*w*.12,a.y+ny*s*w*.12); ctx.rotate(an+s*(1.05+sw));
    ctx.fillStyle=k?(neon?"rgba(90,220,150,.85)":"#6fb35f"):(neon?"rgba(70,200,130,.85)":"#5d9a52");
    ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(len*.5,-len*.34,len,0); ctx.quadraticCurveTo(len*.5,len*.34,0,0); ctx.fill();
    ctx.strokeStyle="rgba(255,255,255,.25)"; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(len*.85,0); ctx.stroke(); ctx.restore(); });
  // des fleurs, plus nombreuses sur une liane très fréquentée ; et les abeilles, une fois venues, la butinent
  const busy=Math.min(1,(c.tr||0)/30);
  if(!c.pipe&&C>=26) for(let k=1;k<3;k++) if(hash(i*13+k*7)<busy*.8){ const a=P(.2+.6*hash(i*31+k)), [nx,ny]=nrm(.5), s=k%2?1:-1, fx=a.x+nx*s*w*.3, fy=a.y+ny*s*w*.3;
    for(let q=0;q<5;q++){ const an=q*1.2566+k; ctx.fillStyle=neon?"rgba(255,170,230,.9)":["#ffd0e8","#fff3b0","#ffffff"][(i+k)%3]; ctx.beginPath(); ctx.arc(fx+Math.cos(an)*C*.03,fy+Math.sin(an)*C*.03,C*.026,0,7); ctx.fill(); }
    ctx.fillStyle="#f2c94c"; ctx.beginPath(); ctx.arc(fx,fy,C*.018,0,7); ctx.fill(); }
  if(state.tech.abeilles&&!c.pipe&&(c.tr||0)>8&&hash(i*41)<.5){ const an=t*(1.4+hash(i)*.6)+i, bx=x+C/2+Math.cos(an)*C*.3, by=y+C/2+Math.sin(an*1.6)*C*.22;
    ctx.fillStyle="#f2c94c"; ctx.beginPath(); ctx.ellipse(bx,by,C*.04,C*.027,0,0,7); ctx.fill(); ctx.fillStyle="#3a2a10"; ctx.fillRect(bx-C*.005,by-C*.027,C*.011,C*.054);
    ctx.fillStyle="rgba(255,255,255,.75)"; ctx.beginPath(); ctx.ellipse(bx,by-C*.035,C*.028,C*.016,Math.sin(t*40),0,7); ctx.fill(); }
  if(hash(i*13)<.18&&C>=26){ const a=P(.52), [nx,ny]=nrm(.52), fx=a.x-nx*w*.3, fy=a.y-ny*w*.3, col=["#ffd0e8","#fff3b0","#ffffff","#d9c8ff"][i%4];
    for(let k=0;k<5;k++){ const an=k*1.2566+t*.1; ctx.fillStyle=neon?"rgba(255,170,230,.9)":col; ctx.beginPath(); ctx.arc(fx+Math.cos(an)*C*.035,fy+Math.sin(an)*C*.035,C*.03,0,7); ctx.fill(); }
    ctx.fillStyle="#f2c94c"; ctx.beginPath(); ctx.arc(fx,fy,C*.022,0,7); ctx.fill(); }
  ctx.restore();
}
// une liane vivante : deux brins tressés qui se croisent en nœuds (au bord et au milieu de chaque case) ;
// un nœud se gonfle quand une récolte y passe, comme si la liane la poussait de proche en proche
// la liane ondule : elle s'écarte doucement de l'axe au milieu de chaque case (jamais aux bords, pour rester continue)
const vineAmp=i=>(hash(i*19)<.5?1:-1)*C*(.05+.08*hash(i*23));
function vinePos(i,c,x,y,p){ const a=beltPos(i,c,x,y,p); if(c.pipe) return a;
  const b=beltPos(i,c,x,y,Math.min(1,p+.02)), b0=beltPos(i,c,x,y,Math.max(0,p-.02)), dx=b.x-b0.x, dy=b.y-b0.y, l=Math.hypot(dx,dy)||1, o=Math.sin(p*Math.PI)*vineAmp(i);
  return {x:a.x-dy/l*o,y:a.y+dx/l*o}; }
// elle s'épaissit à force de servir ; une liane qui a beaucoup servi puis plus du tout pâlit un peu (sans rien perdre)
const vineThick=c=>1+.6*Math.min(1,(c.tr||0)/25), vineFaded=c=>(c.mx||0)>8&&(c.tr||0)<.5;
const vineEase=p=>{ const u=p*2, k=Math.floor(u), f=u-k; let e=f<.3?0:(f-.3)/.7; e=e*e*(3-2*e); return Math.min(1,(k+e)/2); };
function natVine(i,c,x,y,w,cap,L,t){
  w*=vineThick(c); const fd=vineFaded(c);
  const neon=L<.55, p0=cap?.5:0, P=q=>vinePos(i,c,x,y,p0+(1-p0)*q);
  const nrm=q=>{ const a=P(Math.max(0,q-.02)), b=P(Math.min(1,q+.02)), dx=b.x-a.x, dy=b.y-a.y, l=Math.hypot(dx,dy)||1; return [-dy/l,dx/l,Math.atan2(dy,dx)]; };
  const ip=c.item?vineEase(c.item.p):-9, k=cap?1:2, a1=w*(.09+.06*hash(i*3)), a2=w*(.18+.08*hash(i*5));
  const strand=(amp,width,col)=>{ ctx.strokeStyle=col; ctx.lineWidth=width; ctx.beginPath();
    for(let j=0;j<=16;j++){ const q=j/16, a=P(q), [nx,ny]=nrm(q), pa=p0+(1-p0)*q, sw=Math.max(0,1-Math.abs(pa-ip)/.18), o=Math.sin(q*Math.PI*k)*amp*(1+.9*sw);
      j?ctx.lineTo(a.x+nx*o,a.y+ny*o):ctx.moveTo(a.x+nx*o,a.y+ny*o); } ctx.stroke(); };
  ctx.save(); ctx.lineCap="round"; ctx.lineJoin="round";
  if(!neon){ ctx.save(); ctx.translate(0,C*.04); strand(a1,w*.2,"rgba(60,40,20,.12)"); ctx.restore(); }
  if(neon){ ctx.shadowColor="#5f9"; ctx.shadowBlur=5; }
  strand(a1,w*.2,neon?"rgba(60,170,110,.95)":fd?"#7d8a50":"#4a7a3c"); ctx.shadowBlur=0;
  strand(-a2,Math.max(1,w*.1),neon?"rgba(130,240,170,.85)":fd?"#a3a865":"#6f9e4e");
  // les nœuds : là où les brins se croisent ; ils se gonflent au passage d'une récolte
  for(const kp of cap?[.5,1]:[0,.5,1]){ const q=(kp-p0)/(1-p0), a=P(q), [,,an]=nrm(q), sw=Math.max(0,1-Math.abs(kp-ip)/.2);
    ctx.save(); ctx.translate(a.x,a.y); ctx.rotate(an); ctx.fillStyle=neon?"rgba(50,140,95,1)":"#41693a";
    ctx.beginPath(); ctx.ellipse(0,0,w*(.15+.08*sw),w*(.12+.1*sw),0,0,7); ctx.fill();
    ctx.fillStyle=neon?"rgba(170,255,200,.5)":"rgba(170,210,120,.6)"; ctx.beginPath(); ctx.ellipse(-w*.03,-w*.04,w*.05,w*.035,0,0,7); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
// l'eau dans l'Arbre-monde : une terre humide qui serpente, sans bords ; quelques gouttes y scintillent en filant
function natStream(i,c,x,y,w,cap,L,t){
  const neon=L<.55, p0=cap?.5:0, P=q=>beltPos(i,c,x,y,p0+(1-p0)*q);
  const nrm=q=>{ const a=P(Math.max(0,q-.03)), b=P(Math.min(1,q+.03)), dx=b.x-a.x, dy=b.y-a.y, l=Math.hypot(dx,dy)||1; return [-dy/l,dx/l]; };
  const band=(amp,k,width,col)=>{ ctx.strokeStyle=col; ctx.lineWidth=width; ctx.beginPath();
    for(let j=0;j<=14;j++){ const q=j/14, a=P(q), [nx,ny]=nrm(q), o=Math.sin(q*Math.PI*k)*amp; j?ctx.lineTo(a.x+nx*o,a.y+ny*o):ctx.moveTo(a.x+nx*o,a.y+ny*o); } ctx.stroke(); };
  ctx.save(); ctx.lineCap="round"; ctx.lineJoin="round";
  const s1=hash(i*7)<.5?1:-1;
  band(w*.25*s1,1,w*1.5,neon?"rgba(40,90,120,.18)":"rgba(96,76,52,.12)");
  band(-w*.18*s1,2,w*.9,neon?"rgba(60,150,200,.2)":"rgba(80,100,118,.16)");
  band(w*.12*s1,1,w*.4,neon?"rgba(100,200,240,.2)":"rgba(90,120,140,.16)");
  band(w*.1*s1,1,Math.max(1.5,w*.22),neon?"rgba(120,225,255,.75)":"rgba(70,140,200,.7)");   // le filet d'eau, lisible sur tous les sols (l'humus sombre compris)
  band(w*.1*s1,1,Math.max(1,w*.08),neon?"rgba(220,250,255,.7)":"rgba(225,242,255,.75)");
  for(let k=0;k<2;k++){ const f=((t*beltSpeed()*PIPE_SPEED*.9+hash(i*3+k))%1), a=P(f), [nx,ny]=nrm(f), o=Math.sin(f*Math.PI*(k+1))*w*.2*(k?-s1:s1), al=Math.sin(f*Math.PI)*(.5+.5*Math.sin(t*6+i+k));
    ctx.fillStyle=neon?`rgba(190,250,255,${al})`:`rgba(240,250,255,${al})`; ctx.beginPath(); ctx.arc(a.x+nx*o,a.y+ny*o,Math.max(1,w*.09),0,7); ctx.fill(); }
  ctx.restore();
}
// la récolte portée par une liane : elle attend à un nœud, puis glisse au suivant dans un renflement de la tige
function drawVineItem(i,c,x,y,L){
  const pe=vineEase(c.item.p), q=vinePos(i,c,x,y,pe), a=vinePos(i,c,x,y,Math.max(0,pe-.03)), b=vinePos(i,c,x,y,Math.min(1,pe+.03)), an=Math.atan2(b.y-a.y,b.x-a.x), f=(c.item.p*2)%1, mv=f>.3?Math.sin((f-.3)/.7*Math.PI):0;
  ctx.save(); ctx.translate(q.x,q.y); ctx.rotate(an); ctx.fillStyle=L<.55?"rgba(60,170,110,.9)":"#4f8240";
  ctx.beginPath(); ctx.ellipse(0,0,C*(.17+.05*mv),C*(.15-.02*mv),0,0,7); ctx.fill(); ctx.restore();
  drawItem(c.item.type,q.x,q.y,L,C*.13);
}
// un nœud de liane (répartiteur) : un bourgeon d'où partent les tiges ; sur un ruisseau, une petite vasque
function vineKnot(cx,cy,r,pipe,L,t){
  const neon=L<.55; ctx.save();
  if(pipe){ ctx.fillStyle=neon?"rgba(24,50,70,.95)":"rgba(128,110,72,.55)"; ctx.beginPath(); ctx.arc(cx,cy,r*1.1,0,7); ctx.fill();
    ctx.fillStyle=neon?"rgba(40,150,210,.9)":"rgb(110,176,218)"; ctx.beginPath(); ctx.arc(cx,cy,r*.85,0,7); ctx.fill();
    ctx.strokeStyle="rgba(255,255,255,.6)"; ctx.lineWidth=1; const k=(t*.6)%1; ctx.beginPath(); ctx.arc(cx,cy,r*.8*k,0,7); ctx.stroke(); ctx.restore(); return; }
  for(let k=0;k<4;k++){ const a=k*Math.PI/2+.6+Math.sin(t*.8+k)*.12; ctx.save(); ctx.translate(cx,cy); ctx.rotate(a);
    ctx.fillStyle=k%2?(neon?"rgba(90,220,150,.9)":"#6fb35f"):(neon?"rgba(70,200,130,.9)":"#5d9a52");
    ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(r*.8,-r*.5,r*1.5,0); ctx.quadraticCurveTo(r*.8,r*.5,0,0); ctx.fill(); ctx.restore(); }
  ctx.fillStyle=neon?"rgba(60,170,110,1)":"#4f8a44"; ctx.beginPath(); ctx.arc(cx,cy,r*.62,0,7); ctx.fill();
  ctx.fillStyle=neon?"rgba(255,230,140,.9)":"#f2d45c"; ctx.beginPath(); ctx.arc(cx-r*.15,cy-r*.15,r*.22,0,7); ctx.fill();
  ctx.restore();
}
// une liane qui passe sous la terre : un terrier, un peu de terre retournée
function drawBurrow(c,x,y,L,t){
  const cx=x+C/2, cy=y+C*.55, neon=L<.55;
  ctx.fillStyle=neon?"rgba(60,40,70,.9)":"rgb(150,112,74)"; ctx.beginPath(); ctx.ellipse(cx,cy,C*.34,C*.24,0,0,7); ctx.fill();
  ctx.fillStyle=neon?"rgb(6,6,14)":"rgb(52,36,24)"; ctx.beginPath(); ctx.ellipse(cx,cy+C*.02,C*.2,C*.13,0,0,7); ctx.fill();
  ctx.strokeStyle=neon?"rgba(110,230,160,.8)":"#5d9a52"; ctx.lineWidth=Math.max(1,C*.04); ctx.lineCap="round";
  const [dx,dy]=DIRS[c.t==="u"?(c.d+2)%4:c.d]; ctx.beginPath(); ctx.moveTo(cx+dx*C*.5,cy+dy*C*.5-C*.05); ctx.quadraticCurveTo(cx+dx*C*.25,cy+dy*C*.25-C*.12,cx,cy-C*.02); ctx.stroke();
  if(c.t==="u"&&c.q.length&&C>=26){ ctx.fillStyle=neon?"#fff":"#3a2a1a"; ctx.font=`bold ${Math.round(C*.2)}px sans-serif`; ctx.textAlign="center"; ctx.fillText(c.q.length,x+C*.22,y+C*.3); }
}

// ---------- 1.7.1 : des lianes et des ruisseaux qui naissent et finissent naturellement ----------
// au départ, la liane sort du pied de la plante (une tige qui rampe, une feuille) ; à l'arrivée, elle s'amincit et s'enroule
// au pied de ce qu'elle nourrit. L'eau, elle, suinte d'une petite source humide et s'infiltre en éventail au pied de sa destination.
const NAT_THRU=new Set(["b","r","x","u","v"]);
function natBase(j,q,ex,ey){ if(q.t==="h"){ const h=cellXY(idx(HUB[0],HUB[1])), hx=h.x+C, hy=h.y+C*1.42, a=Math.atan2((ey-hy)/.33,ex-hx); return [hx+Math.cos(a)*C*.8,hy+Math.sin(a)*C*.26]; }   // l'arbre : le bord de son tertre, du côté d'où l'on arrive
  const p=cellXY(j); return [p.x+C/2,p.y+C*.84]; }
function natEnds(i,c,x,y,w,inT,out,cap,L,t){
  const cx=x+C/2, cy=y+C/2, neon=L<.55, pipe=!!c.pipe;
  const ends=[]; const back=nbr(i,(inT+2)%4), qb=back>=0?state.grid[back]:null;
  if(!cap&&qb&&!NAT_THRU.has(qb.t)) ends.push({from:true,j:back,q:qb,ex:cx-DIRS[inT][0]*C/2,ey:cy-DIRS[inT][1]*C/2});
  const fw=nbr(i,out), qf=fw>=0?state.grid[fw]:null;
  if(qf&&!NAT_THRU.has(qf.t)) ends.push({from:false,j:fw,q:qf,ex:cx+DIRS[out][0]*C/2,ey:cy+DIRS[out][1]*C/2});
  if(!ends.length) return;
  ctx.save(); ctx.lineCap="round";
  for(const E of ends){ const [bx,by]=natBase(E.j,E.q,E.ex,E.ey), mx=(E.ex+bx)/2+(hash(i*7)-.5)*C*.25, my=Math.max(E.ey,by)+C*.08;
    if(pipe){   // l'eau : une source qui suinte au départ, un éventail humide qui s'infiltre à l'arrivée
      ctx.strokeStyle=neon?"rgba(60,150,200,.25)":"rgba(80,100,118,.2)"; ctx.lineWidth=w*.8; ctx.beginPath(); ctx.moveTo(E.ex,E.ey); ctx.quadraticCurveTo(mx,my,bx,by); ctx.stroke();
      const R=C*(E.from?.28:.4), g=ctx.createRadialGradient(bx,by,0,bx,by,R); g.addColorStop(0,neon?"rgba(60,170,230,.35)":"rgba(84,110,130,.3)"); g.addColorStop(1,"rgba(84,110,130,0)"); ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(bx,by,R,R*.45,0,0,7); ctx.fill();
      for(let k=0;k<3;k++){ const q=((t*.5+k/3+hash(i+k))%1), a=Math.sin(q*Math.PI); ctx.fillStyle=neon?`rgba(190,250,255,${a})`:`rgba(240,250,255,${a*.9})`;
        const px=E.from?bx+(E.ex-bx)*q:E.ex+(bx-E.ex)*q, py=E.from?by+(E.ey-by)*q:E.ey+(by-E.ey)*q; ctx.beginPath(); ctx.arc(px,py+Math.sin(q*Math.PI)*C*.05,Math.max(1,w*.08),0,7); ctx.fill(); }
      continue; }
    // la liane : une tige qui s'effile vers la plante, posée sur le sol
    const col=neon?"rgba(60,170,110,.95)":"#4a7a3c", col2=neon?"rgba(130,240,170,.85)":"#6f9e4e";
    for(let s=0;s<6;s++){ const f0=s/6, f1=(s+1)/6, P=f=>{ const u=1-f; return [u*u*E.ex+2*u*f*mx+f*f*bx, u*u*E.ey+2*u*f*my+f*f*by]; }, a=P(f0), b=P(f1);
      ctx.strokeStyle=col; ctx.lineWidth=Math.max(1,w*.2*(1-f0*.65)); ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); ctx.stroke(); }
    ctx.strokeStyle=col2; ctx.lineWidth=Math.max(.8,w*.07); ctx.beginPath(); ctx.moveTo(E.ex,E.ey); ctx.quadraticCurveTo(mx+C*.04,my-C*.04,bx,by); ctx.stroke();
    if(E.from){ leafC(bx+(E.ex-bx)*.3,by+(E.ey-by)*.3,Math.atan2(E.ey-by,E.ex-bx)-1.1,C*.13,neon?"rgba(90,220,150,.85)":"#6fb35f"); }   // une feuille là où elle sort du pied
    else { ctx.strokeStyle=col2; ctx.lineWidth=Math.max(.8,w*.06); const r0=C*.06;   // elle s'enroule au pied de ce qu'elle nourrit
      for(const s of [-1,1]){ ctx.beginPath(); for(let k=0;k<=14;k++){ const a=k/14*Math.PI*1.6, r=r0*(1-k/18); const px=bx+s*C*.07+Math.cos(a*s)*r, py=by-C*.02+Math.sin(a)*r*.6; k?ctx.lineTo(px,py):ctx.moveTo(px,py); } ctx.stroke(); } } }
  ctx.restore();
}
