"use strict";
// La carte : le sol fondu des terrains, la vue d'ensemble, le brouillard, les ombres et les auras, la vue du milieu.

// ---------- Dessin de la carte ----------
const hash=i=>{ let x=Math.sin(i*127.1+311.7)*43758.5453; return x-Math.floor(x); };
// couleur du sol par biome : [nuit, jour]
const PRAIRIE=[[15,17,38],[224,202,163]];
const groundOf=bi=>bi?BIOMES[bi].ground:PRAIRIE;
// vue d'ensemble : bâtiments en tuiles colorées, tapis en traits, ressources en points
const LOW_COL={ln:"#f0c070",port:"#c8d8f0",j:"#e8e8f0",o:"#a8e0f8",i:"#a8d8e8",t:"#d85ac0",q:"#9a7040",z:"#e0c090",e:"#f2c94c",n:"#9aa0b0",p:"#3f8a3f",d:"#7a7088",w:"#3a7ab8",c:"#c9b46a",m:"#8a5ac8",s:"#b8864a",r:"#6a8a6a",f:"#4a9a9a",x:"#a07a4a",u:"#5a4a3a",v:"#5a4a3a",a:"#4a9ad8",l:"#9a8ab8",y:"#e0a83a",k:"#7a5a3a",g:"#a89a8a"};
function drawLowDetail(G,vis,L){
  for(const i of vis){ const c=G[i]; if(!c) continue; const {x,y}=cellXY(i);
    if(c.t==="b"){ const [dx,dy]=DIRS[c.d]; ctx.strokeStyle=c.pipe?(L<.55?"#4ff":"#7ab4d8"):(L<.55?"#ff46c8":"#c8a070"); ctx.lineWidth=Math.max(2,C*.3);
      ctx.beginPath(); ctx.moveTo(x+C/2-dx*C/2,y+C/2-dy*C/2); ctx.lineTo(x+C/2+dx*C/2,y+C/2+dy*C/2); ctx.stroke();
      if(c.item){ ctx.fillStyle=ITEMS[c.item.type].c; ctx.fillRect(x+C*.3,y+C*.3,C*.4,C*.4); } }
    else if(c.t==="h"){ if(c.main){ ctx.fillStyle="#d85ac0"; ctx.fillRect(x,y,2*C,2*C); } }
    else { ctx.fillStyle=LOW_COL[c.t]||"#888"; ctx.fillRect(x+1,y+1,C-2,C-2); } }
}
// vue d'ensemble (cases petites) : le terrain est dessiné d'un bloc, à partir d'une image d'un pixel par case
const lowCache=document.createElement("canvas"); lowCache.width=COLS; lowCache.height=ROWS;
let lowL=-1, lowT=0;
function drawMapLow(L,t){
  if(Math.abs(L-lowL)>.03||t-lowT>.5){ lowL=L; lowT=t;
    const g=lowCache.getContext("2d"), img=g.createImageData(COLS,ROWS), d=img.data;
    for(let i=0;i<COLS*ROWS;i++){
      const bi=biomeOf(i), Lc=bi==="serre"?Math.min(L,.14):L, tr=state.terrain[i];
      const col=state.fog[i]?mix([16,18,40],[212,202,184],L):tr?mix(TLOOK[tr].b[0],TLOOK[tr].b[1],Lc):mix(groundOf(bi)[0],groundOf(bi)[1],Lc);
      d[i*4]=col[0]; d[i*4+1]=col[1]; d[i*4+2]=col[2]; d[i*4+3]=255;
    }
    g.putImageData(img,0,0);
  }
  ctx.save(); ctx.imageSmoothingEnabled=false; ctx.drawImage(lowCache,GX,GY,COLS*C,ROWS*C); ctx.restore();
  ctx.strokeStyle=`rgba(80,240,255,${.15+.5*(1-L)})`; ctx.lineWidth=2; ctx.strokeRect(GX-2,GY-2,COLS*C+4,ROWS*C+4);
}
function drawMap(L,t){
  if(C<LOD_C){ drawMapLow(L,t); return; }
  drawMapArbre(L,t);   // l'Arbre-monde : terrain fondu, sans damier ni contour (plus bas)
}
// brouillard : un parchemin uni le jour, un ciel étoilé la nuit ; des nuages adoucissent seulement la lisière
function drawFog(cells,L,t){
  const n=1-L, night=n>.45;
  ctx.fillStyle=rgb(mix([16,18,40],[212,202,184],L));
  cells.forEach(i=>{ const {x,y}=cellXY(i); ctx.fillRect(x-.5,y-.5,C+1,C+1); });
  cells.forEach(i=>{ const {x,y}=cellXY(i), c=i%COLS, r=Math.floor(i/COLS);
    const edge=DIRS.some(([dx,dy])=>{ const nc=c+dx, nr=r+dy; return nc>=0&&nr>=0&&nc<COLS&&nr<ROWS&&!state.fog[nr*COLS+nc]; });
    if(edge){ ctx.fillStyle=night?"rgba(40,46,90,.55)":"rgba(226,218,202,.85)";
      for(let k=0;k<2;k++){ ctx.beginPath(); ctx.arc(x+C*(.25+.5*hash(i+k*5)),y+C*(.25+.5*hash(i*3+k)),C*(.38+.12*hash(i+k)),0,7); ctx.fill(); } }
    else if(!night&&hash(i*7)<.25){ ctx.strokeStyle="rgba(150,130,100,.18)"; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(x+C*hash(i),y+C*hash(i+1),C*.3,0,Math.PI); ctx.stroke(); }
    if(night&&hash(i*13)<.3){ ctx.fillStyle=`rgba(255,255,255,${.35+.35*Math.sin(t*2+i)})`; ctx.fillRect(x+C*hash(i*3),y+C*hash(i*5),1.5,1.5); } });
}
function drawExpedition(L,t){ drawExp(state.exp,L,t,1); drawExp(state.exp2,L,t,.8); }   // l'escargot, et son cousin (un peu plus petit)
function drawExp(e,L,t,k){
  if(!e) return;
  if(!e.done){ const {x,y}=cellXY(e.to); ctx.font=`${Math.round(C*.6)}px sans-serif`; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText("🚩",x+C/2,y+C/2+Math.sin(t*3)*2); ctx.textBaseline="alphabetic"; }
  const p=expPos(e); drawSnail(GX+p.c*C,GY+p.r*C+C*.2+Math.sin(t*6+k*3)*1.5,p.dir,Math.max(.4,C/50)*k);
}
// aperçu des cases qu'une expédition révélerait
let previewFor=-1, previewCells=[];
function drawRevealPreview(i,L,t){
  if(i!==previewFor){ previewFor=i; previewCells=revealCells(i); }
  const night=L<.55, a=.5+.12*Math.sin(t*3);
  ctx.fillStyle=night?`rgba(80,240,255,${a*.6})`:`rgba(232,150,60,${a*.75})`;
  ctx.strokeStyle=night?"rgba(160,255,250,.9)":"rgba(150,80,20,.75)"; ctx.lineWidth=1.2;
  previewCells.forEach(j=>{ const {x,y}=cellXY(j); ctx.fillRect(x+2,y+2,C-4,C-4); ctx.strokeRect(x+2,y+2,C-4,C-4); });
}

// ---------- 1.7 : le terrain fondu, la vie qui s'installe, des milieux plus riches ----------
// Ni damier ni contour : chaque terrain s'estompe en approchant de ses bords (sa part de cases semblables autour de lui),
// en taches rondes qui se chevauchent. Une prairie qui vient de naître apparaît en fondu (meadowBorn).
const meadowBorn={};
const sstep=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
function terrainK(i,tr){ const c0=i%COLS, r0=i/COLS|0; let n=0; for(let dr=-2;dr<=2;dr++) for(let dc=-2;dc<=2;dc++){ const cc=c0+dc, rr=r0+dr; if(cc>=0&&rr>=0&&cc<COLS&&rr<ROWS&&state.terrain[rr*COLS+cc]===tr) n++; } return n/25; }
// la vitalité du jardin : plantes mûres et prairies ; elle fait venir la vie (fleurs sauvages, coccinelles, lapin, hérisson, libellules)
let vitT=-9, vital=0, lifeCells=[];
function vitality(){ const now=performance.now(); if(now-vitT<2000) return vital; vitT=now; let p=0; for(const c of state.grid) if(c&&((c.t==="p"&&c.g>=1&&c.sp!=="prim")||(c.t==="m"&&c.plant))) p++;
  vital=Math.min(1,(p+(state.meadowCells||0)*.35)/24); return vital; }
function drawMapArbre(L,t){
  const neon=L<.45, fogged=[], cells=[], V=vitality(), now=performance.now();
  ctx.fillStyle=rgb(mix([12,14,32],[226,204,166],L)); ctx.fillRect(0,0,W,H);
  for(const i of visibleCells()){ const {x,y}=cellXY(i); if(!onScreen(x,y)) continue; if(state.fog[i]){ fogged.push(i); continue; }
    const G=groundOf(biomeOf(i)); ctx.fillStyle=rgb(mix(G[0],G[1],L)); ctx.fillRect(x-.5,y-.5,C+1,C+1); if(state.terrain[i]) cells.push(i); }
  if(!lowFx) for(const i of visibleCells()){ if(hash(i*3)>.16||state.fog[i]) continue; const {x,y}=cellXY(i), cx=x+C*hash(i*5), cy=y+C*hash(i*9), R=C*(.6+hash(i)*.9);   // le sol : quelques lavis doux
    const g=ctx.createRadialGradient(cx,cy,0,cx,cy,R); g.addColorStop(0,neon?"rgba(80,90,140,.08)":hash(i*17)<.5?"rgba(120,90,50,.06)":"rgba(255,255,255,.08)"); g.addColorStop(1,"rgba(0,0,0,0)"); ctx.fillStyle=g; ctx.fillRect(cx-R,cy-R,2*R,2*R); }
  // le sol nu : du vrai sol, mat et sans vie, avec son grain, des cailloux et quelques fissures
  if(C>=22) for(const i of visibleCells()){ if(state.fog[i]||state.terrain[i]) continue; const {x,y}=cellXY(i), G=groundOf(biomeOf(i)), base=mix(G[0],G[1],L), dk=base.map(v=>Math.max(0,v-38)).join(","), lt=base.map(v=>Math.min(255,v+22)).join(","), h=hash(i*43);
    ctx.fillStyle=`rgba(${dk},.32)`; for(let q=0;q<4;q++) ctx.fillRect(x+C*hash(i*5+q*7),y+C*hash(i*9+q*3),Math.max(1,C*.022),Math.max(1,C*.022));
    if(h<.3){ const n=h<.1?2:1; for(let q=0;q<n;q++){ const px=x+C*(.2+.6*hash(i*13+q)), py=y+C*(.25+.6*hash(i*17+q)), r=C*(.035+.035*hash(i*19+q));
      ctx.fillStyle=`rgba(${dk},.18)`; ctx.beginPath(); ctx.ellipse(px+r*.25,py+r*.35,r*1.15,r*.75,0,0,7); ctx.fill();
      ctx.fillStyle=rgb(mix(base.map(v=>v-25),[150,140,128],.35)); ctx.beginPath(); ctx.ellipse(px,py,r*1.15,r*.8,hash(i+q)*3,0,7); ctx.fill();
      ctx.fillStyle=`rgba(${lt},.55)`; ctx.beginPath(); ctx.ellipse(px-r*.3,py-r*.3,r*.4,r*.25,0,0,7); ctx.fill(); } }
    else if(h>.86){ ctx.strokeStyle=`rgba(${dk},.4)`; ctx.lineWidth=Math.max(.8,C*.012); ctx.beginPath(); let px=x+C*(.2+.3*hash(i*3)), py=y+C*(.3+.4*hash(i*7)); ctx.moveTo(px,py);
      for(let q=0;q<4;q++){ px+=C*(.08+.06*hash(i*11+q)); py+=C*(hash(i*13+q)-.5)*.14; ctx.lineTo(px,py); if(q===1){ ctx.moveTo(px,py); ctx.lineTo(px+C*.05,py+C*.07); ctx.moveTo(px,py); } } ctx.stroke(); } }
  // les terrains : des formes peintes, nettes mais irrégulières (des taches rondes qui se fondent en une seule forme), cernées d'un liseré
  const kOf=new Map(), byT={}; for(const i of cells) (byT[state.terrain[i]]=byT[state.terrain[i]]||[]).push(i);
  for(const tr in byT){
    const col=mix(TLOOK[tr].b[0],TLOOK[tr].b[1],L), circ=[];
    const rects=[];
    for(const i of byT[tr]){ const {x,y}=cellXY(i), grow=meadowBorn[i]?Math.min(1,(now-meadowBorn[i])/1600):1, k=sstep(terrainK(i,tr)*1.35); kOf.set(i,k*grow);
      const same=[0,1,2,3].map(d=>{ const j=nbr(i,d); return j>=0&&state.terrain[j]===tr; }), cx=x+C/2, cy=y+C/2, g=.25+.75*grow;
      if(grow>=1&&same.every(Boolean)){ rects.push([x,y]); continue; }   // au cœur de la région : plein, sans trou
      circ.push([cx+(hash(i*7)-.5)*C*.12,cy+(hash(i*11)-.5)*C*.12,C*(.5+.05*hash(i*13))*g,i]);
      same.forEach((v,d)=>{ if(v) circ.push([cx+DIRS[d][0]*C*.5,cy+DIRS[d][1]*C*.5,C*.5*g,i]); });   // on se soude aux voisines
      for(let q=0;q<2;q++){ const a=hash(i*17+q)*6.283, rr=C*(.42+.08*hash(i*19+q)); circ.push([cx+Math.cos(a)*rr*.8,cy+Math.sin(a)*rr*.8,C*(.14+.1*hash(i*23+q))*g,i]); } }   // de petites irrégularités au bord
    const rim=Math.max(1.5,C*.045), ore=tr==="quartz"||!!TLOOK[tr].ore;
    if(ore){   // un gisement : le cœur plein empiète sur une bordure plus pâle, où la matière s'épuise peu à peu
      const sameN=i=>[0,1,2,3].filter(d=>{ const j=nbr(i,d); return j>=0&&state.terrain[j]===tr; }).length, kc=i=>sameN(i)>=3?1:0, inner=circ.filter(c=>kc(c[3]));   // le cœur : les cases bien entourées
      ctx.fillStyle=`rgba(${col.join(",")},.42)`; ctx.beginPath(); for(const [cx,cy,r] of circ){ ctx.moveTo(cx+r,cy); ctx.arc(cx,cy,r,0,7); } for(const [x,y] of rects) ctx.rect(x-.5,y-.5,C+1,C+1); ctx.fill();
      ctx.fillStyle=`rgba(${col.join(",")},.32)`; ctx.beginPath(); for(const [cx,cy,r,i] of circ){ if(kc(i)) continue; const R=r*.75; ctx.moveTo(cx+R,cy); ctx.arc(cx+(hash(i*3)-.5)*C*.1,cy,R,0,7); } ctx.fill();
      ctx.fillStyle=TLOOK[tr].rim[neon?0:1]; ctx.beginPath(); for(const [cx,cy,r] of inner){ const R=r*.92+rim; ctx.moveTo(cx+R,cy); ctx.arc(cx,cy,R,0,7); } for(const [x,y] of rects){ const R=C*(.64+.08*hash(x*.37+y*.11))+rim; ctx.moveTo(x+C/2+R,y+C/2); ctx.arc(x+C/2,y+C/2,R,0,7); } ctx.fill();
      ctx.fillStyle=rgb(col); ctx.beginPath(); for(const [cx,cy,r] of inner){ ctx.moveTo(cx+r*.92,cy); ctx.arc(cx,cy,r*.92,0,7); } for(const [x,y] of rects){ const R=C*(.64+.08*hash(x*.37+y*.11)); ctx.moveTo(x+C/2+R,y+C/2); ctx.arc(x+C/2,y+C/2,R,0,7); } ctx.fill(); }
    else { ctx.fillStyle=TLOOK[tr].rim[neon?0:1]; ctx.beginPath(); for(const [cx,cy,r] of circ){ const R=r+rim; ctx.moveTo(cx+R,cy); ctx.arc(cx,cy,R,0,7); } ctx.fill();
    ctx.fillStyle=rgb(col); ctx.beginPath(); for(const [cx,cy,r] of circ){ ctx.moveTo(cx+r,cy); ctx.arc(cx,cy,r,0,7); } for(const [x,y] of rects) ctx.rect(x-.5,y-.5,C+1,C+1); ctx.fill(); }
    for(const [x,y] of rects){ const i=idx(Math.round((x-GX)/C),Math.round((y-GY)/C)); circ.push([x+C/2,y+C/2,C*.5,i]); }
    // la matière : des lavis plus clairs et plus sombres, comme une peinture à l'eau
    ctx.fillStyle=`rgba(${col.map(v=>Math.min(255,v+24)).join(",")},.5)`; ctx.beginPath(); for(const [cx,cy,r,i] of circ){ if(hash(i*29)>.45) continue; const rr=r*(.35+.2*hash(i*31)); ctx.moveTo(cx+rr-r*.2,cy-r*.15); ctx.ellipse(cx-r*.2,cy-r*.15,rr,rr*.6,hash(i)*3,0,7); } ctx.fill();
    ctx.fillStyle=`rgba(${col.map(v=>Math.max(0,v-26)).join(",")},.35)`; ctx.beginPath(); for(const [cx,cy,r,i] of circ){ if(hash(i*37)>.35) continue; const rr=r*(.25+.2*hash(i*41)); ctx.moveTo(cx+r*.25+rr,cy+r*.2); ctx.ellipse(cx+r*.25,cy+r*.2,rr,rr*.55,hash(i*2)*3,0,7); } ctx.fill(); }
  const life=[];
  for(const i of cells){ const tr=state.terrain[i], {x,y}=cellXY(i), k=kOf.get(i); if(k<.05||false) continue;   // aux abords d'un minéral, les éclats (drawOutcrop) suffisent ctx.save(); ctx.globalAlpha=Math.min(1,.45+.75*k); ctx.lineCap="round";
    if(tr==="fertile"){ const rooted=rootAt(i);
      ctx.strokeStyle=neon?"rgba(90,255,160,.4)":"rgba(52,104,40,.55)"; ctx.lineWidth=Math.max(1,C*.025); ctx.beginPath();
      for(let q=0;q<3;q++){ const hx=x+C*(.15+.7*hash(i*3+q)), hy=y+C*(.35+.5*hash(i*7+q)), sw=Math.sin(t*1.3+i+q)*C*.015; ctx.moveTo(hx,hy); ctx.lineTo(hx-C*.04+sw,hy-C*.13); ctx.moveTo(hx,hy); ctx.lineTo(hx+sw,hy-C*.17); ctx.moveTo(hx,hy); ctx.lineTo(hx+C*.04+sw,hy-C*.11); } ctx.stroke();
      const nf=rooted?(hash(i*17)<.2+.6*V?1+(hash(i*19)<V?1:0):0):(hash(i*17)<.12?1:0);   // des fleurs sauvages, plus nombreuses quand le jardin vit
      for(let q=0;q<nf;q++){ const fx=x+C*(.2+.6*hash(i*29+q)), fy=y+C*(.25+.55*hash(i*31+q)), col=neon?["#ff8fe0","#8ff","#ffe08a"][(i+q)%3]:["#fff3b0","#ffd0e8","#ffffff","#cfd8ff"][(i+q)%4], r=Math.max(1.2,C*.028);
        for(let p=0;p<5;p++){ const a=p*1.2566+i; ctx.fillStyle=col; ctx.beginPath(); ctx.arc(fx+Math.cos(a)*r,fy+Math.sin(a)*r,r*.75,0,7); ctx.fill(); } ctx.fillStyle="#f2c94c"; ctx.beginPath(); ctx.arc(fx,fy,r*.55,0,7); ctx.fill(); }
      if(rooted&&!state.grid[i]){ if(hash(i*41)<.06*V&&L>.4){ const a=t*.6+i, lx=x+C*.5+Math.cos(a)*C*.18, ly=y+C*.6+Math.sin(a)*C*.1;   // une coccinelle
          ctx.fillStyle="#c8322a"; ctx.beginPath(); ctx.arc(lx,ly,Math.max(1.5,C*.03),0,7); ctx.fill(); ctx.fillStyle="#1a1a1a"; ctx.beginPath(); ctx.arc(lx+C*.02,ly,Math.max(.8,C*.012),0,7); ctx.fill(); }
        life.push(i); } }
    else if(tr==="nappe"){ ctx.strokeStyle=neon?"rgba(80,240,255,.5)":"rgba(255,255,255,.5)"; ctx.lineWidth=Math.max(1,C*.03);
      for(let q=0;q<3;q++){ const ox=((t*.1+hash(i+q*7))%1)*C*.5; ctx.beginPath(); ctx.arc(x+C*.22+ox,y+C*(.3+q*.24),C*.09,Math.PI*1.15,Math.PI*1.85); ctx.stroke(); }
      for(let q=0;q<2;q++){ const tw=Math.max(0,Math.sin(t*2.2+i*1.7+q*3)); if(tw>.6){ ctx.fillStyle=`rgba(255,255,255,${(tw-.6)*2})`; ctx.beginPath(); ctx.arc(x+C*(.2+.6*hash(i*13+q)),y+C*(.2+.6*hash(i*17+q)),Math.max(1,C*.02),0,7); ctx.fill(); } }   // des reflets qui scintillent
      if(rootAt(i)&&V>.2&&hash(i*23)<.3*V){ const px=x+C*(.3+.4*hash(i*29)), py=y+C*(.4+.3*hash(i*31)), r=C*.12;   // des nénuphars, quand la vie est venue
        ctx.fillStyle=neon?"rgba(60,170,110,.8)":"#5d9a52"; ctx.beginPath(); ctx.moveTo(px,py); ctx.arc(px,py,r,.3+hash(i)*6,.3+hash(i)*6+5.6); ctx.closePath(); ctx.fill(); if(hash(i*37)<.5){ ctx.fillStyle="#f4a6c6"; ctx.beginPath(); ctx.arc(px+r*.2,py-r*.2,r*.3,0,7); ctx.fill(); } } }
    else if(tr==="humus"){ for(let q=0;q<4;q++){ const tw=.4+.6*Math.abs(Math.sin(t*1.1+i*1.9+q)), px=x+C*(.15+.7*hash(i*5+q)), py=y+C*(.2+.6*hash(i*11+q));   // un humus sombre où des spores luisent
        glow(px,py,C*.1,"110,240,255",(neon?.55:.25)*tw); ctx.fillStyle=`rgba(170,250,255,${(neon?.9:.5)*tw})`; ctx.beginPath(); ctx.arc(px,py,Math.max(1,C*.018),0,7); ctx.fill(); }
      ctx.fillStyle="rgba(90,120,70,.6)"; for(let q=0;q<3;q++){ ctx.beginPath(); ctx.arc(x+C*(.2+.6*hash(i*13+q)),y+C*(.3+.5*hash(i*17+q)),C*.04,0,7); ctx.fill(); } }
    else if(tr==="quartz"){ for(let q=0;q<2;q++){ const hx=x+C*(.25+.5*hash(i*5+q)), hy=y+C*(.5+.3*hash(i*11+q)), s=C*(.06+.05*hash(i+q)); ctx.fillStyle=neon?"#d9c0ff":"#f1ecfa"; ctx.beginPath(); ctx.moveTo(hx,hy-s*2.4); ctx.lineTo(hx-s,hy); ctx.lineTo(hx+s,hy); ctx.closePath(); ctx.fill();
        const tw=Math.max(0,Math.sin(t*1.5+i*2.3+q*4)); if(tw>.85){ const g=(tw-.85)/.15; ctx.strokeStyle=`rgba(255,255,255,${g})`; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(hx-s,hy-s*2); ctx.lineTo(hx+s,hy-s*2); ctx.moveTo(hx,hy-s*3); ctx.lineTo(hx,hy-s); ctx.stroke(); } } }   // un éclat de lumière sur un cristal
    else if(TLOOK[tr].ore){ for(let q=0;q<3;q++){ const u=.2+.6*hash(i*5+q), v=.3+.5*hash(i*11+q), rr=C*(.05+.04*hash(i+q*3)); ctx.fillStyle=TLOOK[tr].ore; ctx.beginPath(); ctx.ellipse(x+C*u,y+C*v,rr*1.2,rr,hash(i+q),0,7); ctx.fill();
        ctx.fillStyle="rgba(255,255,255,.3)"; ctx.beginPath(); ctx.arc(x+C*u-rr*.3,y+C*v-rr*.3,rr*.35,0,7); ctx.fill(); }
      if(tr==="fer"){ ctx.strokeStyle="rgba(150,70,40,.35)"; ctx.lineWidth=Math.max(1,C*.02); ctx.beginPath(); ctx.moveTo(x+C*.2,y+C*(.3+.3*hash(i))); ctx.quadraticCurveTo(x+C*.5,y+C*.5,x+C*.8,y+C*(.4+.3*hash(i*3))); ctx.stroke(); }   // une trace de rouille
      if(tr==="argile"){ ctx.strokeStyle="rgba(110,60,30,.3)"; ctx.lineWidth=1; ctx.beginPath(); const ax=x+C*.5, ay=y+C*.55; for(let q=0;q<3;q++){ const a=hash(i*7+q)*6.28; ctx.moveTo(ax,ay); ctx.lineTo(ax+Math.cos(a)*C*.25,ay+Math.sin(a)*C*.18); } ctx.stroke(); } }   // la glaise craquelée
    ctx.restore(); }
  drawTreeRoots(L,t); drawWarmth(L,t); drawFog(fogged,L,t);
  const lant=state.tech.lanterne&&L<.45;   // les lanternes de l'arbre : la nuit, tout ce qui dort sous la brume scintille
  for(const i of fogged){ const tr=state.terrain[i]; if(!(tr==="quartz"||(lant&&tr&&(TLOOK[tr].ore||tr==="nappe")))||hubDist(i%COLS,i/COLS|0)>(lant?24:16)) continue; const tw=Math.max(0,Math.sin(t*1.4+i*2.1)); if(tw<.55) continue;   // quelque chose de clair scintille sous la brume
    const {x,y}=cellXY(i), px=x+C*(.3+.4*hash(i)), py=y+C*(.3+.4*hash(i*3)), a=(tw-.55)/.45, r=C*.12*a; glow(px,py,C*.3,neon?"200,180,255":"255,255,255",.5*a);
    ctx.strokeStyle=`rgba(255,255,255,${a})`; ctx.lineWidth=Math.max(1,C*.02); ctx.beginPath(); ctx.moveTo(px-r,py); ctx.lineTo(px+r,py); ctx.moveTo(px,py-r*1.4); ctx.lineTo(px,py+r*1.4); ctx.stroke(); }
  if(guideOn()) for(const i of cells){ if(state.terrain[i]!=="fertile"||state.grid[i]||!rootAt(i)) continue; const {x,y}=cellXY(i), p=.5+.5*Math.sin(t*2.4);   // les premiers pas : l'herbe à son pied luit doucement
    ctx.strokeStyle=neon?`rgba(200,255,220,${.25+.35*p})`:`rgba(255,250,210,${.35+.4*p})`; ctx.lineWidth=Math.max(1.5,C*.04); ctx.beginPath(); ctx.arc(x+C/2,y+C*.6,C*(.22+.05*p),0,7); ctx.stroke(); }
  // un lapin, puis un hérisson, se promènent dans les prairies enracinées quand la vie y est assez forte (ils dorment la nuit)
  if(life.length>=4&&L>.4&&C>=24) [[.25,"lapin"],[.55,"herisson"]].forEach(([need,k],m)=>{ if(V<need) return;
    const slot=Math.floor(t/7+m*3.1), f=(t/7+m*3.1)-slot, e=f<.55?0:sstep((f-.55)/.45), a=life[Math.floor(hash(slot*13+m)*life.length)], b=life[Math.floor(hash((slot+1)*13+m)*life.length)];
    const A=cellXY(a), B=cellXY(b), px=A.x+(B.x-A.x)*e+C/2, py=A.y+(B.y-A.y)*e+C*.65, hop=k==="lapin"&&e>0&&e<1?Math.abs(Math.sin(e*Math.PI*6))*C*.06:0, dir=B.x>=A.x?1:-1;
    ctx.save(); ctx.translate(px,py-hop); ctx.scale(dir,1); ctx.fillStyle="rgba(60,40,20,.18)"; ctx.beginPath(); ctx.ellipse(0,C*.06+hop,C*.12,C*.03,0,0,7); ctx.fill();
    if(k==="lapin"){ ctx.fillStyle="#b08a68"; ctx.beginPath(); ctx.ellipse(0,0,C*.1,C*.07,0,0,7); ctx.fill(); ctx.beginPath(); ctx.arc(C*.09,-C*.05,C*.05,0,7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(C*.08,-C*.13,C*.015,C*.05,-.2,0,7); ctx.fill(); ctx.beginPath(); ctx.ellipse(C*.11,-C*.12,C*.015,C*.05,.2,0,7); ctx.fill(); ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(-C*.1,-C*.01,C*.025,0,7); ctx.fill(); }
    else { ctx.fillStyle="#6a5040"; ctx.beginPath(); ctx.ellipse(0,0,C*.11,C*.065,0,Math.PI,0); ctx.fill(); ctx.strokeStyle="#4a3428"; ctx.lineWidth=1; for(let q=0;q<7;q++){ const a=Math.PI+q*.45; ctx.beginPath(); ctx.moveTo(Math.cos(a)*C*.08,Math.sin(a)*C*.05); ctx.lineTo(Math.cos(a)*C*.13,Math.sin(a)*C*.09); ctx.stroke(); }
      ctx.fillStyle="#c8a888"; ctx.beginPath(); ctx.ellipse(C*.1,-C*.01,C*.04,C*.03,0,0,7); ctx.fill(); ctx.fillStyle="#1a1a1a"; ctx.beginPath(); ctx.arc(C*.135,-C*.01,C*.01,0,7); ctx.fill(); }
    ctx.restore(); });
}

// les premiers pas : tant qu'aucune pousse n'a pris sur l'herbe, celle-ci luit doucement
let guideT=-9, guideV=false;
function guideOn(){ const now=performance.now(); if(now-guideT<1000) return guideV; guideT=now;
  guideV=state.wish.n<=1&&!state.grid.some(c=>c&&c.t==="p"&&(c.sp!=="prim"||c.meta)); return guideV; }

// ---------- le milieu (1.18) : la vue du milieu, et le sommeil des plantes ----------
// une petite image d'un pixel par case, repeinte toutes les deux secondes au plus, et agrandie avec lissage : ce qui manque à chaque case
const envCanvas=document.createElement("canvas"); envCanvas.width=COLS; envCanvas.height=ROWS; let envPaintT=-1e9;
const ENV_COL={heat:[90,150,255],water:[240,150,40],lux:[140,90,220],soil:[130,125,120]};
function paintEnv(){ const g=envCanvas.getContext("2d"), img=g.createImageData(COLS,ROWS), d=img.data, N=COLS*ROWS, heat=new Float32Array(N);
  state.grid.forEach((c,i)=>{ if(!c||c.t!=="p"||c.g<1||c.meta) return; const S=SPECIES[c.sp]; if(!S||!S.heat) return; const c0=i%COLS, r0=i/COLS|0;   // la chaleur des braises, comme heatVec
    for(let dr=-HEAT_R;dr<=HEAT_R;dr++) for(let dc=-HEAT_R;dc<=HEAT_R;dc++){ if(!dr&&!dc) continue; const cc=c0+dc, rr=r0+dr; if(cc<0||rr<0||cc>=COLS||rr>=ROWS) continue;
      const dd=Math.max(Math.abs(dc),Math.abs(dr)); heat[rr*COLS+cc]+=S.heat*Math.max(0,1-(dd-1)/HEAT_R); } });
  for(let i=0;i<N;i++){ if(state.fog[i]){ d[i*4+3]=0; continue; } const e=envAt(i,Math.min(1,heat[i]));
    const sev={heat:e[1]===0?1:e[1]===1?.4:0, water:e[2]===0?1:0, lux:e[0]===0?1:e[0]===1?.8:0, soil:e[3]===0?.9:0};
    let k=null, v=0; for(const q in sev) if(sev[q]>v){ v=sev[q]; k=q; }
    if(!k){ d[i*4+3]=0; continue; } const col=ENV_COL[k]; d[i*4]=col[0]; d[i*4+1]=col[1]; d[i*4+2]=col[2]; d[i*4+3]=Math.round(210*v); }
  g.putImageData(img,0,0); }
function drawEnvView(L,t){ const now=performance.now(); if(now-envPaintT>2000){ envPaintT=now; paintEnv(); }
  ctx.save(); ctx.fillStyle=L<.5?"rgba(10,16,30,.55)":"rgba(250,244,228,.62)"; ctx.fillRect(0,0,W,H);   // un voile calme les couleurs des sols, pour que le milieu se lise
  ctx.imageSmoothingEnabled=true; ctx.globalAlpha=1; ctx.drawImage(envCanvas,GX,GY,COLS*C,ROWS*C); ctx.restore();
  ctx.save(); ctx.font="italic 13px Georgia,serif"; ctx.textAlign="center"; const tx=W<560?"Bleu froid · orange sec · violet ombre · gris stérile":"Le milieu : bleu le froid, orange la sécheresse, violet l'ombre, gris le sol stérile.", w=ctx.measureText(tx).width+20;
  ctx.fillStyle=L<.5?"rgba(14,24,40,.8)":"rgba(255,250,236,.88)"; ctx.beginPath(); ctx.roundRect(W/2-w/2,H-118,w,24,12); ctx.fill(); ctx.fillStyle=L<.5?"#cfeedd":"#3b2a1c"; ctx.fillText(tx,W/2,H-101); ctx.restore(); }
// les ombres suspendues (1.20) : la falaise en relief, l'ombre fixe à ses pieds, la nuit noire des grottes, le jour qui tombe des puits
function drawShadows(L,t){ if(C<LOD_C) return; const neon=L<.55, lv={1:[],2:[]}, pts=[], cl=[];
  for(const i of visibleCells()){ if(state.fog[i]) continue; const sh=shadeAt(i), tr=state.terrain[i];
    if(tr==="falaise") cl.push(i); else if(sh===1||sh===2) lv[sh].push(i); else if(sh===3) pts.push(i); }
  // l'ombre : des taches rondes qui se fondent (une seule couche par niveau, pour que l'ombre reste égale)
  const blob=(list,deep)=>{ if(!list.length) return; ctx.beginPath();
    for(const i of list){ const {x,y}=cellXY(i), cx=x+C/2, cy=y+C/2, same=[0,1,2,3].every(d=>{ const j=nbr(i,d); return j>=0&&(shadeAt(j)>=(deep?2:1)&&shadeAt(j)!==3||state.terrain[j]==="falaise"); });
      if(same) ctx.rect(x-.5,y-.5,C+1,C+1); else { const r=C*(.68+.06*hash(i*7)); ctx.moveTo(cx+r,cy); ctx.arc(cx+(hash(i*3)-.5)*C*.1,cy+(hash(i*5)-.5)*C*.1,r,0,7); } }
    ctx.fill(); };
  ctx.fillStyle=neon?"rgba(4,6,20,.3)":"rgba(40,34,62,.2)"; blob(lv[1].concat(lv[2]),false);
  ctx.fillStyle=neon?"rgba(0,0,8,.6)":"rgba(12,10,26,.56)"; blob(lv[2],true);
  for(const i of lv[2]) if(hash(i*17)<.3){ const {x,y}=cellXY(i); ctx.fillStyle=`rgba(150,255,220,${.12+.1*Math.sin(t*.8+i)})`; ctx.beginPath(); ctx.arc(x+C*hash(i*19),y+C*hash(i*23),Math.max(1,C*.02),0,7); ctx.fill(); }   // des spores qui flottent
  // la falaise en relief : des strates, son front quand elle domine le sol, et l'ombre qu'elle porte
  for(const i of cl){ const {x,y}=cellXY(i), below=nbr(i,1), open=below>=0&&state.terrain[below]!=="falaise";
    ctx.fillStyle=neon?"rgba(120,255,230,.13)":"rgba(255,255,255,.13)"; for(let q=0;q<3;q++) ctx.fillRect(x+C*hash(i*7+q)*.6,y+C*(.15+.22*q),C*(.25+.25*hash(i*3+q)),Math.max(1,C*.035));
    if(open){ ctx.fillStyle=neon?"rgba(10,12,28,.9)":"rgba(56,50,62,.9)"; ctx.beginPath(); ctx.moveTo(x-C*.05,y+C*.62); for(let q=0;q<=6;q++) ctx.lineTo(x+C*q/6,y+C*(.6+.16*hash(i*11+q))); ctx.lineTo(x+C*1.05,y+C*.62); ctx.quadraticCurveTo(x+C*1.02,y+C*.98,x+C*.9,y+C);
        ctx.lineTo(x+C*.1,y+C); ctx.quadraticCurveTo(x-C*.02,y+C*.98,x-C*.05,y+C*.62); ctx.fill();
      const g=ctx.createLinearGradient(0,y+C,0,y+C*1.6); g.addColorStop(0,neon?"rgba(0,0,10,.4)":"rgba(30,24,40,.26)"); g.addColorStop(1,"rgba(0,0,0,0)"); ctx.fillStyle=g; ctx.fillRect(x,y+C,C,C*.6); }
    if(neon&&hash(i*13)<.2){ ctx.fillStyle=`rgba(120,255,230,${.35+.3*Math.sin(t*1.3+i)})`; ctx.beginPath(); ctx.arc(x+C*hash(i*5),y+C*hash(i*9)*.6,Math.max(1,C*.025),0,7); ctx.fill(); } }   // des mousses qui luisent
  // le puits : le jour qui tombe par l'ouverture de la voûte, en rayon oblique qui s'efface vers le haut
  for(const i of pts){ const {x,y}=cellXY(i), day=L>.5, cx=x+C/2, cy=y+C/2;
    glow(cx,cy,C*.95,day?"255,236,170":"170,210,255",day?.5:.18);
    const g=ctx.createLinearGradient(0,y+C,0,y-C*1.4); g.addColorStop(0,day?"rgba(255,242,192,.3)":"rgba(207,228,255,.1)"); g.addColorStop(1,"rgba(255,242,192,0)");
    ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(x+C*.12,y+C*.92); ctx.quadraticCurveTo(cx,y+C*1.02,x+C*.88,y+C*.92); ctx.lineTo(x+C*.6,y-C*1.4); ctx.lineTo(x-C*.2,y-C*1.4); ctx.fill();
    ctx.fillStyle=day?"#fff2c0":"#cfe4ff"; for(let q=0;q<4;q++){ const k=(t*.07+q/4+hash(i+q))%1; ctx.globalAlpha=(day?.6:.25)*Math.sin(k*Math.PI); ctx.beginPath(); ctx.arc(x+C*(.2+.5*hash(i*3+q))-k*C*.2,y+C*.9-k*C*1.9,Math.max(1,C*.02),0,7); ctx.fill(); }   // des poussières dans le rayon
    ctx.globalAlpha=1; } }
// les auras : la lueur chaude des lanternes et des photophores sur les cases qu'elles éclairent
function drawAuras(L,t,vis){ if(C<LOD_C) return; const G=state.grid;
  for(const i of vis){ const c=G[i]; if(!c) continue; const lan=lanLit(c), ph=c.t==="tb"&&c.glow; if(!lan&&!ph) continue; const {x,y}=cellXY(i), R=(lan?LAN_R:PH_R)+.6;
    glow(x+C/2,y+C/2,C*R,lan?"255,200,120":"200,240,255",(L<.5?.34:.2)*(lan?.6+.4*Math.min(1,c.oil):1)*(.9+.1*Math.sin(t*1.4+i))); } }
