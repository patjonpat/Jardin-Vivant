"use strict";
// L'écran : le canvas et sa qualité, le ciel, les collines, la météo, la faune, les particules et la caméra.
// Le dessin lit l'état du jeu sans jamais le changer.

// ---------- Canvas ----------
const cv = document.getElementById("c"); let ctx = cv.getContext("2d");   // let : les vignettes de la barre se peignent un instant sur un autre canvas
// qualité graphique (réglée par main.js selon la vitesse de l'appareil) : finesse du canvas, zoom en dessous duquel
// on passe en vue d'ensemble, et halos lumineux (shadowBlur, coûteux sur téléphone)
let W,H,DPR,S, DPR_MAX=2, LOD_C=18, lowFx=false;
function sizeCanvas(){
  DPR=Math.min(window.devicePixelRatio||1,DPR_MAX);
  W=innerWidth; H=innerHeight;
  cv.width=W*DPR; cv.height=H*DPR;
  ctx.setTransform(DPR,0,0,DPR,0,0);
  S=Math.max(.55,Math.min(W/900,H/650));
  applyFx();
}
function resize(){ sizeCanvas(); fitCam(); }
// sans halos : le flou est neutralisé sur ce canvas, sans toucher aux 30 endroits qui le demandent
function applyFx(){
  const d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,"shadowBlur");
  if(lowFx){ d.set.call(ctx,0); Object.defineProperty(ctx,"shadowBlur",{configurable:true,get(){ return 0; },set(){}}); }
  else delete ctx.shadowBlur;
}
const grainPat=(()=>{ const c=document.createElement("canvas"); c.width=c.height=128; const g=c.getContext("2d");
  for(let i=0;i<900;i++){ g.fillStyle=Math.random()<.5?"rgba(120,90,50,.09)":"rgba(255,255,255,.08)"; g.fillRect(Math.random()*128,Math.random()*128,1+Math.random()*2,1+Math.random()*2); }
  return ctx.createPattern(c,"repeat"); })();

const lerp=(a,b,t)=>a+(b-a)*t;
const mix=(c1,c2,t)=>c1.map((v,i)=>Math.round(lerp(v,c2[i],t)));
const rgb=c=>`rgb(${c[0]},${c[1]},${c[2]})`;

function light(){ return .5+.5*Math.cos(2*Math.PI*(dayT/DAY_LEN-.25)); } // 1 = plein jour

// ---------- Décor ----------
const stars = Array.from({length:70},()=>({x:Math.random(),y:Math.random()*.55,r:Math.random()*1.4+.3,p:Math.random()*6}));
function drawSky(L,t){
  const top = mix([18,24,52],[120,180,226],L), bot = mix([44,52,90],[250,232,200],L);
  const g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,rgb(top)); g.addColorStop(.7,rgb(bot)); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  const warm = Math.max(0,1-Math.abs(L-.5)*3.2);
  if(warm>0){ ctx.fillStyle=`rgba(255,150,90,${warm*.28})`; ctx.fillRect(0,0,W,H); }
  if(L<.6){
    ctx.fillStyle="#fff";
    stars.forEach(s=>{ ctx.globalAlpha=(.6-L)*1.6*(.6+.4*Math.sin(t*1.5+s.p)); ctx.beginPath(); ctx.arc(s.x*W,s.y*H,s.r,0,7); ctx.fill(); });
    ctx.globalAlpha=1;
  }
  // soleil / lune
  const a = 2*Math.PI*(dayT/DAY_LEN-.25);
  const sx = W*.5 + Math.sin(a)*W*.42, sy = H*.62 - Math.cos(a)*H*.5;
  const day = L>.45;
  const gr = ctx.createRadialGradient(sx,sy,0,sx,sy,90*S);
  gr.addColorStop(0, day?"rgba(255,244,200,.9)":"rgba(220,230,255,.8)");
  gr.addColorStop(1,"rgba(255,255,255,0)");
  ctx.fillStyle=gr; ctx.fillRect(sx-100*S,sy-100*S,200*S,200*S);
  ctx.fillStyle=day?"#fff6d0":"#eef2ff"; ctx.beginPath(); ctx.arc(sx,sy,14*S,0,7); ctx.fill();
}
function hills(L){
  const cols=[[mix([20,40,50],[140,190,130],L),.58,.012,2.1],[mix([16,36,42],[104,166,110],L),.64,.02,1.3]];
  cols.forEach(([c,y,amp,fr],i)=>{
    ctx.fillStyle=rgb(c); ctx.beginPath(); ctx.moveTo(0,H);
    for(let x=0;x<=W;x+=12) ctx.lineTo(x,H*y+Math.sin(x/W*fr*6+i*2)*H*amp*3);
    ctx.lineTo(W,H); ctx.fill();
  });
  const g=ctx.createLinearGradient(0,H*.6,0,H);
  g.addColorStop(0,rgb(mix([18,40,36],[96,156,98],L))); g.addColorStop(1,rgb(mix([10,24,24],[64,116,76],L)));
  ctx.fillStyle=g; ctx.fillRect(0,H*.66,W,H);
}

// ---------- Faune ----------
const butterflies = Array.from({length:4},(_,i)=>({x:Math.random()*innerWidth,y:innerHeight*(.3+Math.random()*.3),tx:0,ty:0,c:["#ff9ec7","#ffd36a","#9ad6ff","#c9a6ff"][i],p:Math.random()*9}));
const fireflies = Array.from({length:16},()=>({x:Math.random(),y:.4+Math.random()*.55,p:Math.random()*9,s:.3+Math.random()*.7}));
const snail = {x:0.1,dir:1};
let pointer={x:-999,y:-999};

function updateFauna(dt,t){
  butterflies.forEach(b=>{
    if(Math.hypot(b.tx-b.x,b.ty-b.y)<30||!b.tx){ b.tx=Math.random()*W; b.ty=H*(.25+Math.random()*.4); }
    let ax=(b.tx-b.x), ay=(b.ty-b.y); const d=Math.hypot(ax,ay)||1;
    const pd=Math.hypot(b.x-pointer.x,b.y-pointer.y);
    let sp=40*S; if(pd<90){ ax=b.x-pointer.x; ay=b.y-pointer.y; sp=130*S; }
    b.x+=ax/d*sp*dt+Math.sin(t*3+b.p)*18*dt; b.y+=ay/d*sp*dt+Math.cos(t*2.3+b.p)*22*dt;
  });
  snail.x+=snail.dir*dt*.004; if(snail.x>.92){snail.dir=-1} if(snail.x<.08){snail.dir=1}
}
function drawFauna(L,t){
  if(L>.35) butterflies.forEach(b=>{
    ctx.globalAlpha=Math.min(1,(L-.35)*3); const w=Math.abs(Math.sin(t*10+b.p))*7*S+1.5;
    ctx.fillStyle=b.c; ctx.beginPath(); ctx.ellipse(b.x-w/2,b.y,w,5*S,-.4,0,7); ctx.ellipse(b.x+w/2,b.y,w,5*S,.4,0,7); ctx.fill();
    ctx.fillStyle="#3a2a2a"; ctx.fillRect(b.x-1,b.y-4*S,2,8*S); ctx.globalAlpha=1;
  });
  if(L<.6) fireflies.forEach(f=>{
    const x=(f.x+Math.sin(t*.3*f.s+f.p)*.03)*W, y=(f.y+Math.cos(t*.4*f.s+f.p)*.02)*H;
    const a=(.6-L)*1.4*(.5+.5*Math.sin(t*2*f.s+f.p)); glow(x,y,14*S,"255,240,140",Math.max(0,a));
  });
  // escargot (quand il n'est pas en expédition)
  if(!state.exp&&!state.exp2) drawSnail(snail.x*W,GY-4,snail.dir,S);
}
function drawSnail(sx,sy,dir,sc){
  ctx.save(); ctx.translate(sx,sy); ctx.scale(dir*sc,sc);
  ctx.fillStyle="#d9b38a"; ctx.beginPath(); ctx.ellipse(0,0,22,6,0,0,7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(20,-6,3,9,.2,0,7); ctx.fill();
  ctx.strokeStyle="#d9b38a"; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(22,-12); ctx.lineTo(25,-18); ctx.moveTo(19,-12); ctx.lineTo(17,-18); ctx.stroke();
  ctx.fillStyle="#b87e56"; ctx.beginPath(); ctx.arc(-4,-10,12,0,7); ctx.fill();
  ctx.strokeStyle="#8a5a3a"; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(-4,-10,7,0,5); ctx.arc(-4,-10,3,0,4); ctx.stroke();
  ctx.restore();
}

// ---------- Particules ----------
function burst(x,y,col,n=10,up=true){
  for(let i=0;i<n;i++) fx.push({x,y,vx:(Math.random()-.5)*90,vy:-(up?30:0)-Math.random()*70,life:1,col,r:2+Math.random()*2.5});
}
function ripple(x,y,col="255,255,255"){ fx.push({ring:true,x,y,r:6,life:1,col}); }
function updateFx(dt){
  for(let i=fx.length-1;i>=0;i--){ const p=fx[i]; p.life-=dt*(p.ring?1.1:.9); if(p.life<=0){fx.splice(i,1);continue;}
    if(p.ring) p.r+=dt*90*S; else {p.x+=p.vx*dt; p.y+=p.vy*dt; if(!p.txt) p.vy+=90*dt;} }
}
function drawFx(){
  fx.forEach(p=>{
    if(p.txt){ ctx.font=`bold ${Math.max(12,C*.3)}px Georgia,serif`; ctx.textAlign="center"; ctx.fillStyle=`rgba(${p.col},${Math.min(1,p.life*1.5)})`; ctx.strokeStyle=`rgba(40,30,20,${Math.min(1,p.life)*.6})`; ctx.lineWidth=3; ctx.strokeText(p.txt,p.x,p.y); ctx.fillText(p.txt,p.x,p.y); return; }
    if(p.ring){ ctx.strokeStyle=`rgba(${p.col},${p.life*.7})`; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(p.x,p.y,p.r,p.r*.35,0,0,7); ctx.stroke(); }
    else { ctx.fillStyle=`rgba(${p.col},${p.life})`; ctx.beginPath(); ctx.arc(p.x,p.y,p.r*S*p.life+.5,0,7); ctx.fill(); }
  });
}


// ---------- Caméra ----------
// cadre la caméra sur la zone explorée (avec une case de marge)
function fitCam(){
  const top=92, bottom=W<640?190:150, aw=W-16, ah=Math.max(120,H-top-bottom);
  let c0=COLS,c1=0,r0=ROWS,r1=0;
  state.fog.forEach((f,i)=>{ if(f) return; const c=i%COLS, r=Math.floor(i/COLS); c0=Math.min(c0,c); c1=Math.max(c1,c); r0=Math.min(r0,r); r1=Math.max(r1,r); });
  if(c1<c0){ c0=0;c1=COLS-1;r0=0;r1=ROWS-1; }
  c0=Math.max(0,c0-1); r0=Math.max(0,r0-1); c1=Math.min(COLS-1,c1+1); r1=Math.min(ROWS-1,r1+1);
  const w=c1-c0+1, h=r1-r0+1;
  C=Math.max(16,Math.min(aw/w,ah/h,90)); GX=(W-w*C)/2-c0*C; GY=top+(ah-h*C)/2-r0*C;
}
function clampCam(){ const mw=COLS*C, mh=ROWS*C; GX=Math.min(W-80,Math.max(80-mw,GX)); GY=Math.min(H-80,Math.max(80-mh,GY)); }
function zoomAt(px,py,f){ const nc=Math.max(9,Math.min(110,C*f)), k=nc/C; GX=px-(px-GX)*k; GY=py-(py-GY)*k; C=nc; clampCam(); }
const cellAt=(px,py)=>{ const c=Math.floor((px-GX)/C), r=Math.floor((py-GY)/C); return (c<0||c>=COLS||r<0||r>=ROWS)?-1:r*COLS+c; };
const cellXY=i=>({x:GX+(i%COLS)*C,y:GY+Math.floor(i/COLS)*C});
// indices des cases visibles à l'écran, avec une marge de 2 cases (plantes hautes, Cœur 2×2)
function visRange(){
  return {c0:Math.max(0,Math.floor(-GX/C)-2),c1:Math.min(COLS-1,Math.floor((W-GX)/C)+2),r0:Math.max(0,Math.floor(-GY/C)-2),r1:Math.min(ROWS-1,Math.floor((H-GY)/C)+2)};
}
function visibleCells(){
  const {c0,c1,r0,r1}=visRange(), out=[];
  for(let r=r0;r<=r1;r++) for(let c=c0;c<=c1;c++) out.push(r*COLS+c);
  return out;
}
const onScreen=(x,y,w=C,h=C)=>x+w>-4&&y+h>-4&&x<W+4&&y<H+4;
// météo : voile sombre, pluie, éclairs, brume ; étoiles filantes la nuit (on peut les attraper)
let flash=0; const drops=Array.from({length:120},()=>({x:Math.random(),y:Math.random(),s:.6+Math.random()*.6}));
const shooting=[]; let nextStar=8;
function drawWeather(L,t,dt){
  const W=state.weather, k=W&&W.kind;
  if(k==="pluie"||k==="orage"){
    ctx.fillStyle=`rgba(30,40,60,${k==="orage"?.28:.16})`; ctx.fillRect(0,0,W_(),H);
    ctx.strokeStyle=L<.55?"rgba(170,210,255,.45)":"rgba(90,120,170,.45)"; ctx.lineWidth=1.2; ctx.beginPath();
    drops.forEach(d=>{ d.y=(d.y+dt*1.3*d.s)%1; const x=((d.x+d.y*.12)%1)*W_(), y=d.y*H; ctx.moveTo(x,y); ctx.lineTo(x-3,y+12*d.s); }); ctx.stroke();
    if(k==="orage"){ if(Math.random()<dt*.12) flash=1; if(flash>0){ ctx.fillStyle=`rgba(255,255,255,${flash*.55})`; ctx.fillRect(0,0,W_(),H); flash-=dt*3; } }
  } else if(k==="brume"){
    for(let b=0;b<4;b++){ const y=H*(.25+b*.18)+Math.sin(t*.2+b)*20, x=((t*12*(b%2?1:-1)+b*300)%(W_()+600))-300;
      const g=ctx.createLinearGradient(0,y-60,0,y+60); g.addColorStop(0,"rgba(255,255,255,0)"); g.addColorStop(.5,`rgba(240,244,250,${L<.55?.12:.28})`); g.addColorStop(1,"rgba(255,255,255,0)");
      ctx.fillStyle=g; ctx.fillRect(x-200,y-60,W_()+400,120); }
  }
  // étoiles filantes
  if(L<NIGHT){ nextStar-=dt; if(nextStar<=0){ nextStar=18+Math.random()*25; shooting.push({x:W_()*(.2+Math.random()*.7),y:H*(.08+Math.random()*.3),vx:-(220+Math.random()*120),vy:90+Math.random()*60,life:2.6}); } }
  for(let n=shooting.length-1;n>=0;n--){ const s=shooting[n]; s.x+=s.vx*dt; s.y+=s.vy*dt; s.life-=dt; if(s.life<=0||s.caught){ shooting.splice(n,1); continue; }
    const g=ctx.createLinearGradient(s.x,s.y,s.x-s.vx*.25,s.y-s.vy*.25); g.addColorStop(0,"rgba(255,250,210,.95)"); g.addColorStop(1,"rgba(255,250,210,0)");
    ctx.strokeStyle=g; ctx.lineWidth=3; ctx.lineCap="round"; ctx.beginPath(); ctx.moveTo(s.x,s.y); ctx.lineTo(s.x-s.vx*.25,s.y-s.vy*.25); ctx.stroke();
    glow(s.x,s.y,16,"255,250,210",.9); }
}
const W_=()=>W;
