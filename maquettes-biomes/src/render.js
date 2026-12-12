"use strict";
// Le Jardin du Labo : canvas, caméra, décor, plantes, faune, particules et dessin de la carte.
// Scripts classiques partagés (pas de modules ES) : voir l'ordre de chargement dans index.html.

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

// ---------- Dessin des plantes ----------
function glow(x,y,r,col,a){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,`rgba(${col},${a})`); g.addColorStop(1,`rgba(${col},0)`);
  ctx.fillStyle=g; ctx.fillRect(x-r,y-r,r*2,r*2);
}
function stem(x,y,h,sw,col,w=3){
  ctx.strokeStyle=col; ctx.lineWidth=w*S; ctx.lineCap="round";
  ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+sw*.3,y-h*.55,x+sw,y-h); ctx.stroke();
  return [x+sw,y-h];
}
function petals(hx,hy,r,c1,c2,n=7,rot=0){
  for(let i=0;i<n;i++){
    const a=rot+i/n*Math.PI*2;
    ctx.save(); ctx.translate(hx+Math.cos(a)*r*.7,hy+Math.sin(a)*r*.7); ctx.rotate(a);
    ctx.fillStyle=i%2?c1:c2; ctx.beginPath(); ctx.ellipse(0,0,r*.6,r*.33,0,0,7); ctx.fill(); ctx.restore();
  }
}
function bell(x,y,sz,col,swing){
  ctx.save(); ctx.translate(x,y); ctx.rotate(swing);
  ctx.fillStyle=col; ctx.beginPath();
  ctx.moveTo(-sz*.3,0); ctx.quadraticCurveTo(-sz*.35,sz*.8,-sz*.7,sz); ctx.lineTo(sz*.7,sz);
  ctx.quadraticCurveTo(sz*.35,sz*.8,sz*.3,0); ctx.closePath(); ctx.fill();
  ctx.fillStyle="#fff8"; ctx.beginPath(); ctx.arc(0,sz*1.05,sz*.17,0,7); ctx.fill();
  ctx.restore();
}
function fern(x,y,h,sw,col,tip,g){
  const n=9;
  stem(x,y,h,sw,col,2.5);
  for(let i=1;i<=n;i++){
    const f=i/(n+1), u=1-f;
    const px=x+sw*(f*f+.6*f*(1-f)), py=y-h*(1.1*f*(1-f)+f*f);
    const L=(.25+u*.9)*34*S*g+3;
    ctx.strokeStyle=(i>n-2&&tip)?tip:col; ctx.lineWidth=2.2*S;
    ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(px-L,py-L*.45); ctx.moveTo(px,py); ctx.lineTo(px+L,py-L*.45); ctx.stroke();
  }
}
function drawPlant(sp,g,x,y,t,ph,L){
  const h=(26+88*g)*S*(g<.1?g*10:1), sw=Math.sin(t*1.1+ph)*5*S*g, hr=(8+12*g)*S;
  const night=1-L, green="#4f9a5a";
  ctx.save();
  switch(sp){
    case "prim": drawPrim(x,y,g,t,ph,L,null); break;
    case "cri": case "gde": case "ros": case "nen": case "pyr": case "sar": case "fef": case "ron": case "myn": case "cla": case "cet": case "hel": case "lan": drawForm(sp,g,x,y,t,ph,L); break;
    case "pot": drawPotiere(g,x,y,t,ph,L); break;
    case "lumi":{   // Lumifleur commune : une ombelle de petites étoiles pâles qui gardent chacune un grain de lumière ; la nuit, des perles closes
      const [hx,hy]=stem(x,y,h,sw,green), open=!(L<NIGHT&&g>=1), R=hr*1.45, n=9;
      leafC(x,y-h*.28,-2.6,20*S*Math.max(.4,g),"#5f9e54"); leafC(x+sw*.2,y-h*.5,-.5,17*S*Math.max(.4,g),"#6fae5c");
      if(open&&g>.5) glow(hx,hy-R*.5,R*2.6,"255,236,150",.22+.3*night);
      for(let q=0;q<n;q++){ const a=-Math.PI/2+(q-(n-1)/2)*.36, l=R*(.75+.35*hash(q*7+3)), fx=hx+Math.cos(a)*l, fy=hy+Math.sin(a)*l*.95;
        ctx.strokeStyle="#7aa85a"; ctx.lineWidth=1.4*S; ctx.beginPath(); ctx.moveTo(hx,hy); ctx.lineTo(fx,fy); ctx.stroke();
        if(open){ const r=(5.5+1.6*hash(q))*S*Math.max(.5,g), tw=.6+.4*Math.sin(t*2.4+q*1.9+ph);
          for(let p=0;p<5;p++){ const pa=p*1.2566+q; ctx.fillStyle=p%2?"#fff6c0":"#ffe88a"; ctx.beginPath(); ctx.ellipse(fx+Math.cos(pa)*r*.8,fy+Math.sin(pa)*r*.8,r*.75,r*.38,pa,0,7); ctx.fill(); }
          glow(fx,fy,r*2.2,"255,240,170",.35*tw); ctx.fillStyle="#ffb830"; ctx.beginPath(); ctx.arc(fx,fy,r*.35,0,7); ctx.fill(); }
        else { ctx.fillStyle="#c9c06a"; ctx.beginPath(); ctx.arc(fx,fy,3.6*S,0,7); ctx.fill(); glow(fx,fy,8*S,"255,230,140",.14); } }
      if(open&&g>=1) for(let q=0;q<3;q++){ const k=(t*.2+q/3+hash(ph*10+q))%1; ctx.fillStyle=`rgba(255,240,170,${.8*Math.sin(k*Math.PI)})`; ctx.beginPath(); ctx.arc(hx+(hash(q*5+ph)-.5)*R*1.6,hy-R-k*28*S,1.4*S,0,7); ctx.fill(); }   // des grains de lumière qui s'en échappent
      break; }
    case "clo":{
      const [hx,hy]=stem(x,y,h,sw,"#4a8f6a");
      const s=hr*.9;
      [[-1.6,.1],[1.2,1.2],[-.1,2.4]].forEach(([dx,dy],i)=>{
        ctx.strokeStyle="#4a8f6a"; ctx.lineWidth=1.5*S; ctx.beginPath(); ctx.moveTo(hx,hy); ctx.lineTo(hx+dx*s,hy+dy*s*.7); ctx.stroke();
        bell(hx+dx*s,hy+dy*s*.7,s,["#6aa7ff","#8fc0ff","#5b8fe6"][i],Math.sin(t*2+i+ph)*.25*g); });
      break; }
    case "fou":{ fern(x,y,h,sw,"#5aa45f",null,g); break; }
    case "aur":{
      const [hx,hy]=stem(x,y,h,sw,"#5a9a7a");
      glow(hx,hy,80*S,"190,120,255",.3+.4*night);
      petals(hx,hy,hr*1.8,"#ff8fd0","#a98bff",9,t*.15);
      ctx.fillStyle="#fff"; ctx.globalAlpha=.8; ctx.beginPath(); ctx.arc(hx,hy,hr*.4,0,7); ctx.fill(); break; }
    case "car":{
      fern(x,y,h,sw,"#3f8a78",null,g);
      const tx=x+sw, ty=y-h, s=hr*.8;
      for(let i=0;i<4;i++) bell(tx+(i-1.5)*s*1.3,ty+Math.abs(i-1.5)*s*.5,s*.8,["#7de0c8","#5fd0b8","#9af0d8","#6ad8c0"][i],Math.sin(t*2.4+i*1.3+ph)*.3*g);
      break; }
    case "sol":{
      fern(x,y,h,sw,"#6fb04f","#ffd24a",g);
      glow(x+sw,y-h,70*S,"255,210,90",.25+.3*night); break; }
    case "cha":{
      const sh=h*.7, cx=x+sw*.5, cy=y-sh, cw=hr*2.4;
      glow(cx,cy,cw*2.2,"120,255,200",.25+.4*night);
      ctx.fillStyle="#efe6d2"; ctx.beginPath(); ctx.roundRect(cx-cw*.22,cy,cw*.44,sh,6*S); ctx.fill();
      ctx.fillStyle="#9b4fd0"; ctx.beginPath(); ctx.ellipse(cx,cy,cw,cw*.7,0,Math.PI,0); ctx.closePath(); ctx.fill();
      ctx.fillStyle="#fff9"; [[-.5,-.3,.14],[.3,-.45,.1],[.55,-.15,.12],[-.1,-.55,.09]].forEach(([a,b,r])=>{ctx.beginPath();ctx.arc(cx+a*cw,cy+b*cw,r*cw,0,7);ctx.fill();});
      // effet « quantique » : un fantôme qui papillonne
      ctx.globalAlpha=.25+.2*Math.sin(t*3+ph); ctx.fillStyle="#9b4fd0";
      ctx.beginPath(); ctx.ellipse(cx+Math.sin(t*2)*6*S,cy-4*S,cw,cw*.7,0,Math.PI,0); ctx.fill(); break; }
    case "pis":{
      const [hx,hy]=stem(x,y,h,sw,"#7aa86a",2.5);
      const r=hr*1.7;
      ctx.strokeStyle="#ffffffcc"; ctx.lineWidth=1.3*S;
      for(let i=0;i<22;i++){ const a=i/22*Math.PI*2; ctx.beginPath(); ctx.moveTo(hx,hy); ctx.lineTo(hx+Math.cos(a)*r,hy+Math.sin(a)*r); ctx.stroke();
        ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(hx+Math.cos(a)*r,hy+Math.sin(a)*r,1.8*S,0,7); ctx.fill(); }
      for(let k=0;k<3;k++){ const a=t*(1+k*.5)+k*2+ph; ctx.fillStyle=["#7cf","#fc7","#f9c"][k];
        ctx.beginPath(); ctx.arc(hx+Math.cos(a)*r*1.5,hy+Math.sin(a)*r*.8*1.5,2.6*S,0,7); ctx.fill(); }
      glow(hx,hy,r*2.2,"180,220,255",.15+.25*night); break; }
    case "cac":{ // cactus à bras, une fleur rose au sommet
      const ch=h*.85, w=hr*.6; ctx.fillStyle="#4f9a5a"; ctx.beginPath(); ctx.roundRect(x-w/2,y-ch,w,ch,w/2); ctx.fill();
      if(g>.5){ ctx.beginPath(); ctx.roundRect(x-w*1.6,y-ch*.6,w*.7,ch*.32,w*.35); ctx.roundRect(x-w*1.6,y-ch*.4,w*1.2,w*.55,w*.25);
        ctx.roundRect(x+w*.9,y-ch*.75,w*.7,ch*.36,w*.35); ctx.roundRect(x+w*.3,y-ch*.45,w*1.2,w*.55,w*.25); ctx.fill(); }
      ctx.strokeStyle="rgba(255,255,255,.5)"; ctx.lineWidth=1; for(let k=1;k<4;k++){ ctx.beginPath(); ctx.moveTo(x-w*.4,y-ch*k/4); ctx.lineTo(x-w*.2,y-ch*k/4-2); ctx.stroke(); }
      if(g>=1) petals(x,y-ch,hr*.7,"#ff8fbf","#ffb6d5",5,0); break; }
    case "mou": case "mca":{ // touffes de mousse qui luisent (et des clochettes pour la Mousse carillon)
      glow(x,y-hr*.6,hr*3.2,sp==="mca"?"120,255,220":"160,255,140",.25+.35*night);
      for(let k=0;k<5;k++){ const dx=(k-2)*hr*.55, r=hr*(.5+.25*Math.sin(k*2+ph))*Math.max(.4,g);
        ctx.fillStyle=k%2?"#5fd36a":"#8af07a"; ctx.beginPath(); ctx.arc(x+dx,y-r*.6,r,Math.PI,0); ctx.fill(); }
      if(sp==="mca"&&g>.5) [[-.8,-1.6],[.6,-1.9]].forEach(([dx,dy],k)=>bell(x+dx*hr,y+dy*hr,hr*.55,"#7de0c8",Math.sin(t*2+k+ph)*.3));
      break; }
    case "giv": case "opo":{ // fleur de givre : pétales cristallins ; orchidée polaire : pétales blancs et bleus
      const [hx,hy]=stem(x,y,h,sw,sp==="giv"?"#8ab8c8":"#6aa8a0");
      glow(hx,hy,hr*3,"180,230,255",.2+.35*night);
      for(let k=0;k<6;k++){ const a=k*Math.PI/3+t*.1; ctx.save(); ctx.translate(hx,hy); ctx.rotate(a);
        ctx.fillStyle=sp==="giv"?(k%2?"#dff6ff":"#a8e4ff"):(k%2?"#ffffff":"#bfe0ff"); ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(hr*.35,-hr*.6); ctx.lineTo(0,-hr*1.4); ctx.lineTo(-hr*.35,-hr*.6); ctx.closePath(); ctx.fill(); ctx.restore(); }
      ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(hx,hy,hr*.25,0,7); ctx.fill(); break; }
    case "alg": case "crl":{ // frondes ondulantes sous l'eau
      for(let k=0;k<4;k++){ const dx=(k-1.5)*hr*.6; ctx.strokeStyle=sp==="alg"?(k%2?"#ff7aa8":"#ff9fc0"):(k%2?"#e8e0ff":"#c8b8ff"); ctx.lineWidth=Math.max(1.5,hr*.3); ctx.lineCap="round";
        ctx.beginPath(); ctx.moveTo(x+dx,y); for(let q=1;q<=4;q++) ctx.lineTo(x+dx+Math.sin(t*1.5+q+k+ph)*hr*.35,y-h*.75*q/4); ctx.stroke(); }
      if(sp==="crl") glow(x,y-h*.5,hr*3,"200,190,255",.2+.35*night); break; }
    case "lav": case "fbr":{ // fleur de lave : tige sombre, pétales incandescents ; fougère de braise : bouts rougeoyants
      if(sp==="fbr"){ fern(x,y,h,sw,"#6a5a3a","#ff7a2a",g); glow(x+sw,y-h,hr*2.4,"255,120,40",.2+.3*night); break; }
      const [hx,hy]=stem(x,y,h,sw,"#4a3030"); glow(hx,hy,hr*3.4,"255,120,40",.3+.35*night);
      petals(hx,hy,hr*1.5,"#ff6a2a","#ffb030",7,t*.2); ctx.fillStyle="#fff2a0"; ctx.beginPath(); ctx.arc(hx,hy,hr*.35,0,7); ctx.fill(); break; }
    case "sab":{ // soleil des sables : un grand tournesol qui scintille
      const [hx,hy]=stem(x,y,h*1.05,sw,"#5a9a4a",3.5); glow(hx,hy,hr*3,"255,230,120",.2+.2*Math.sin(t*3+ph));
      petals(hx,hy,hr*1.9,"#ffd23c","#ffb81e",12,0); ctx.fillStyle="#7a4a1a"; ctx.beginPath(); ctx.arc(hx,hy,hr*.7,0,7); ctx.fill();
      ctx.fillStyle="rgba(200,240,255,.8)"; ctx.fillRect(hx-hr*.2,hy-hr*.2,hr*.25,hr*.25); break; }
    case "lot":{ // nénuphar et fleur de lotus, posés sur l'eau
      const pr=hr*2.1*Math.max(.35,g), bob=Math.sin(t*1.2+ph)*S*1.5;
      ctx.fillStyle="#3f8f5a"; ctx.beginPath(); ctx.ellipse(x,y-hr*.4+bob,pr,pr*.42,0,.25,Math.PI*2-.05); ctx.lineTo(x,y-hr*.4+bob); ctx.closePath(); ctx.fill();
      ctx.strokeStyle="rgba(20,60,30,.5)"; ctx.lineWidth=1; ctx.stroke();
      if(g>.3){ const fy=y-hr*.9+bob, fr=hr*1.15*g;
        if(g>=1) glow(x,fy,fr*4,"255,170,210",.15+.3*night);
        for(let k=0;k<7;k++){ const a=Math.PI+k*Math.PI/6; ctx.fillStyle=k%2?"#ffb6d5":"#ff8fbf";
          ctx.save(); ctx.translate(x+Math.cos(a)*fr*.45,fy+Math.sin(a)*fr*.3); ctx.rotate(a+Math.PI/2); ctx.beginPath(); ctx.ellipse(0,0,fr*.28,fr*.62,0,0,7); ctx.fill(); ctx.restore(); }
        ctx.fillStyle="#ffe07a"; ctx.beginPath(); ctx.arc(x,fy,fr*.22,0,7); ctx.fill(); }
      break; }
    case "lic":{ // lichen : des croûtes orangées et soufrées, posées au ras du sol
      [[-.5,0,.7],[.4,-.05,.6],[0,-.12,.5],[-.15,.08,.45]].forEach(([dx,dy,r],k)=>{ ctx.fillStyle=k%2?"#e0b030":"#d07a2a"; ctx.beginPath(); ctx.ellipse(x+dx*hr*2,y-hr*.3+dy*hr*2,r*hr*1.3*(.4+.6*g),r*hr*.8*(.4+.6*g),dx,0,7); ctx.fill(); });
      if(g>.5) glow(x,y-hr*.4,hr*3,"255,210,90",.12+.25*night); break; }
    case "bru":{ // fougère-brumisateur : fougère bleutée, avec une brume qui monte
      fern(x,y,h,sw,"#5aa0b0","#bff0ff",g);
      for(let k=0;k<3;k++){ const q=(t*.25+k/3+ph)%1; ctx.fillStyle=`rgba(220,245,255,${(.35*(1-q)*g).toFixed(3)})`; ctx.beginPath(); ctx.arc(x+sw+Math.sin(q*5+k)*hr,y-h-q*h*.6,hr*(.6+q),0,7); ctx.fill(); } break; }
    case "pre":{ // prêle géante : tiges vertes segmentées, couronnes d'aiguilles à chaque nœud, un petit épi brun au sommet
      for(const [dx,hh] of [[0,1],[-.5,.72],[.45,.82]]){ const bx=x+dx*hr*1.6, top=y-h*hh, segs=6;
        ctx.strokeStyle="#5a9a4a"; ctx.lineWidth=Math.max(1.5,hr*.22); ctx.lineCap="round"; ctx.beginPath(); ctx.moveTo(bx,y); ctx.lineTo(bx+sw*hh,top); ctx.stroke();
        ctx.strokeStyle="#3f7a3a"; ctx.lineWidth=Math.max(1,hr*.08);
        for(let k=1;k<segs;k++){ const f=k/segs, px=bx+sw*hh*f, py=y-(y-top)*f, L2=hr*(1-f*.6)*(.4+.6*g);
          ctx.beginPath(); ctx.moveTo(px-L2,py+L2*.5); ctx.lineTo(px,py); ctx.lineTo(px+L2,py+L2*.5); ctx.stroke(); }
        if(g>.6){ ctx.fillStyle="#8a6a3a"; ctx.beginPath(); ctx.ellipse(bx+sw*hh,top-hr*.25,hr*.16,hr*.35,0,0,7); ctx.fill(); } }
      break; }
    case "pou":{ // mousse-poumon : touffes vertes qui gonflent et dégonflent doucement
      const b=1+.12*Math.sin(t*1.4+ph);
      [[-.6,0],[.5,-.1],[0,-.3],[-.2,.1],[.3,.12]].forEach(([dx,dy],k)=>{ ctx.fillStyle=k%2?"#5fb86a":"#3f9a5a"; ctx.beginPath(); ctx.arc(x+dx*hr*1.6,y-hr*.4+dy*hr*1.4,hr*.55*b*(.4+.6*g),0,7); ctx.fill(); });
      if(g>.6){ ctx.fillStyle="rgba(200,255,220,.6)"; const q=(t*.5+ph)%1; ctx.beginPath(); ctx.arc(x,y-hr-q*h*.5,hr*.2*(1-q),0,7); ctx.fill(); } break; }
    case "pal":{ // palmier-éponge : un tronc renflé, des palmes vertes, des gouttes à la base
      ctx.strokeStyle="#8a6a40"; ctx.lineWidth=hr*.55; ctx.lineCap="round"; ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+sw,y-h*.5,x+sw*.6,y-h); ctx.stroke();
      ctx.strokeStyle="#4f9a5a"; ctx.lineWidth=2.4*S; for(const a of [-2.4,-1.9,-1.3,-.8,-.2]){ ctx.beginPath(); ctx.moveTo(x+sw*.6,y-h); ctx.quadraticCurveTo(x+sw*.6+Math.cos(a)*hr*2,y-h+Math.sin(a)*hr*1.2-hr,x+sw*.6+Math.cos(a)*hr*3,y-h+hr*.6); ctx.stroke(); }
      ctx.fillStyle="rgba(120,200,255,.7)"; ctx.beginPath(); ctx.arc(x-hr*.8,y-hr*.2,hr*.25,0,7); ctx.arc(x+hr*.9,y-hr*.1,hr*.2,0,7); ctx.fill(); break; }
    case "lia":{ // liane à latex : une liane qui s'enroule, des gouttes blanches
      ctx.strokeStyle="#4a8a3a"; ctx.lineWidth=2.6*S; ctx.beginPath(); for(let k=0;k<=20;k++){ const f=k/20; ctx.lineTo(x+Math.sin(f*9+t*.6+ph)*hr*.9+sw*f,y-h*f); } ctx.stroke();
      ctx.fillStyle="#7ac85a"; for(let k=1;k<5;k++){ const f=k/5; ctx.beginPath(); ctx.ellipse(x+Math.sin(f*9+t*.6+ph)*hr*.9+sw*f+hr*.4,y-h*f,hr*.4,hr*.2,.5,0,7); ctx.fill(); }
      ctx.fillStyle="#fff8e8"; ctx.beginPath(); ctx.arc(x+sw,y-h*.5,hr*.18,0,7); ctx.fill(); break; }
    case "spo":{ // fleur-spore : corolle mauve, et des lumières qui s'en échappent
      const [hx,hy]=stem(x,y,h,sw,"#6a8a5a"); petals(hx,hy,hr*1.3,"#d890ff","#ffd0f0",6,t*.15);
      glow(hx,hy,hr*3,"230,160,255",.2+.35*night);
      for(let k=0;k<4;k++){ const q=(t*.3+k/4+ph)%1; ctx.fillStyle=`rgba(240,200,255,${(1-q).toFixed(3)})`; ctx.beginPath(); ctx.arc(hx+Math.sin(q*6+k*2)*hr*2,hy-q*h*.7,hr*.12,0,7); ctx.fill(); } break; }
    case "orc":{
      const fh=h*.75, fw=hr*2.2, fx=x, fy=y;
      // plante dans le flacon
      const [hx,hy]=stem(fx,fy,fh*.9+hr*2,sw*.4,"#58a86a",2.5);
      petals(hx,hy,hr*1.1,"#ffb3e6","#fff",6,t*.1);
      glow(hx,hy,60*S,"255,180,230",.15+.3*night);
      // flacon d'Erlenmeyer
      ctx.beginPath(); ctx.moveTo(fx-fw*.28,fy-fh); ctx.lineTo(fx-fw*.28,fy-fh*.6); ctx.lineTo(fx-fw,fy); ctx.lineTo(fx+fw,fy); ctx.lineTo(fx+fw*.28,fy-fh*.6); ctx.lineTo(fx+fw*.28,fy-fh);
      ctx.fillStyle="rgba(200,240,255,.22)"; ctx.fill(); ctx.strokeStyle="rgba(255,255,255,.75)"; ctx.lineWidth=2*S; ctx.stroke();
      ctx.fillStyle="rgba(120,220,200,.5)"; ctx.beginPath(); ctx.moveTo(fx-fw*.6,fy-fh*.3); ctx.lineTo(fx-fw,fy); ctx.lineTo(fx+fw,fy); ctx.lineTo(fx+fw*.6,fy-fh*.3); ctx.closePath(); ctx.fill();
      ctx.fillStyle="#fffa"; for(let i=0;i<3;i++){ const q=((t*.3+i/3+ph)%1); ctx.beginPath(); ctx.arc(fx+Math.sin(q*9+i)*fw*.4,fy-q*fh*.3,2*S*(1-q),0,7); ctx.fill(); }
      break; }
  }
  ctx.restore();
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
  drawMapArbre(L,t);   // l'Arbre-monde : terrain fondu, sans damier ni contour (arbre-draw.js)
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
// l'Arbre-monde pousse au Cœur du labo : racines, tronc, branches, canopée, puis floraison
function drawTree(L,t){
  const st=state.tree.stage; if(!st) return;
  const {x,y}=cellXY(idx(HUB[0],HUB[1])); if(!onScreen(x-2*C,y-3*C,6*C,7*C)) return;
  const cx=x+C, cy=y+C, n=1-L, neon=n>.45, bark=rgb(mix([86,62,110],[112,76,46],L)), barkD=rgb(mix([52,38,72],[80,52,30],L));
  ctx.save(); ctx.lineCap="round";
  // racines : elles sortent de sous le socle et courent à plat sur le sol, fines et effilées
  { const by=y+C*1.66, len=1+.18*Math.min(st,5);
    ctx.strokeStyle=neon?"rgba(110,235,255,.6)":`rgba(${mix([52,38,72],[90,60,34],L)},.55)`;
    for(let k=0;k<9;k++){ const a=Math.PI*(-.08+1.16*k/8)+(hash(k*11)-.5)*.2, ca=Math.cos(a), sa=Math.sin(a);
      const x0=cx+ca*C*.86, y0=by+sa*C*.22, x1=cx+ca*C*(1.15+.35*hash(k*7))*len, y1=by+sa*C*.42*len+C*.08, mx=(x0+x1)/2+sa*C*.12, my=(y0+y1)/2-ca*C*.06;
      ctx.lineWidth=Math.max(1.2,C*.05); ctx.beginPath(); ctx.moveTo(x0,y0); ctx.quadraticCurveTo(mx,my,(x0+x1)/2*0+mx*.5+x1*.5,my*.5+y1*.5); ctx.stroke();
      ctx.lineWidth=Math.max(.8,C*.022); ctx.beginPath(); ctx.moveTo(mx*.5+x1*.5,my*.5+y1*.5); ctx.lineTo(x1,y1); ctx.stroke(); } }
  if(st>=2){
    const baseY=y+C*.74, H=C*(st>=4?2.5:st>=3?2:1.4), topX=cx+Math.sin(t*.5)*C*.03+treeShake(t), topY=baseY-H, w=C*(st>=3?.3:.22);   // le tronc sort par l'oculus de la coupole
    // tronc effilé
    ctx.fillStyle=bark; ctx.beginPath(); ctx.moveTo(cx-w,baseY); ctx.quadraticCurveTo(cx-w*.5,baseY-H*.5,topX-w*.3,topY); ctx.lineTo(topX+w*.3,topY); ctx.quadraticCurveTo(cx+w*.5,baseY-H*.5,cx+w,baseY); ctx.closePath(); ctx.fill();
    ctx.strokeStyle=barkD; ctx.lineWidth=Math.max(1,C*.03); ctx.beginPath(); ctx.moveTo(cx-w*.2,baseY-H*.1); ctx.quadraticCurveTo(cx,baseY-H*.5,topX-w*.05,topY+H*.1); ctx.stroke();
    if(st>=3){ // branches
      ctx.strokeStyle=bark;
      [[-1,.62,.9],[1,.7,.85],[-1,.9,.6],[1,.95,.55]].forEach(([s,f,len],k)=>{ const by=baseY-H*f, bx=cx+(topX-cx)*f, sw=Math.sin(t*.7+k)*C*.03;
        ctx.lineWidth=Math.max(2,C*.1*(1.2-f*.6)); ctx.beginPath(); ctx.moveTo(bx,by); ctx.quadraticCurveTo(bx+s*C*len*.5,by-C*.1,bx+s*C*len+sw,by-C*.45); ctx.stroke(); });
    }
    if(st>=4){ // canopée, légèrement translucide pour laisser voir l'usine
      const ak=1+.5*Math.min(1,(state.armure||0)/ARM_MAX), blobs=[[0,-.25,1.05],[-.85,.1,.8],[.85,.15,.8],[-.45,-.75,.75],[.5,-.7,.75],[0,.35,.85]].map(([a,b,r])=>[a*ak,b*ak,r*ak]);   // l'armature de fer étend la canopée
      const bio=true;   // le jardin bioluminescent : la nuit, une canopée bleu-vert qui luit de l'intérieur
      if(neon||st>=5) glow(topX,topY,C*2.6,st>=5&&!bio?"255,200,240":bio?"70,220,255":"120,255,180",.18+.25*n);
      blobs.forEach(([dx,dy,r],k)=>{ const sx=Math.sin(t*.6+k*1.7)*C*.04;
        ctx.fillStyle=bio?(k%2?`rgba(${mix([18,96,120],[86,156,84],L)},.82)`:`rgba(${mix([26,130,150],[112,180,100],L)},.82)`):k%2?`rgba(${mix([24,90,70],[86,156,84],L)},.8)`:`rgba(${mix([30,110,84],[112,180,100],L)},.8)`;
        ctx.beginPath(); ctx.arc(topX+dx*C+sx,topY+dy*C,r*C,0,7); ctx.fill(); });
      if(bio) for(let k=0;k<40;k++){ const a=hash(k*7)*6.283, rr=C*1.45*ak*Math.sqrt(hash(k*11)), fx=topX+Math.cos(a)*rr, fy=topY+Math.sin(a)*rr*.75-C*.05, tw=(.4+.6*Math.abs(Math.sin(t*1.3+k)))*(.35+.65*n);   // des feuilles qui scintillent
        ctx.fillStyle=k%4?`rgba(120,240,255,${tw})`:`rgba(200,160,255,${tw})`; ctx.beginPath(); ctx.arc(fx,fy,Math.max(1,C*.03),0,7); ctx.fill(); }
      if(neon){ ctx.strokeStyle=bio?"rgba(120,235,255,.5)":"rgba(120,255,180,.5)"; ctx.lineWidth=1.5; blobs.forEach(([dx,dy,r])=>{ ctx.beginPath(); ctx.arc(topX+dx*C,topY+dy*C,r*C,Math.PI*1.1,Math.PI*1.9); ctx.stroke(); }); }
      if(st>=5){ // floraison stellaire
        for(let k=0;k<26;k++){ const a=hash(k*3)*6.283, rr=C*1.5*Math.sqrt(hash(k*5)), fx=topX+Math.cos(a)*rr, fy=topY+Math.sin(a)*rr*.75-C*.1, tw=.6+.4*Math.sin(t*2+k);
          ctx.fillStyle=k%3?`rgba(255,190,225,${tw})`:`rgba(255,250,200,${tw})`; ctx.beginPath(); ctx.arc(fx,fy,Math.max(1.5,C*.07),0,7); ctx.fill();
          ctx.fillStyle=`rgba(255,255,255,${tw*.9})`; ctx.beginPath(); ctx.arc(fx,fy,Math.max(.8,C*.025),0,7); ctx.fill(); }
        for(let k=0;k<5;k++){ const q=(t*.12+k/5)%1, px=topX+Math.sin(k*2.4+q*3)*C*1.4, py=topY+C*.6+q*C*2.2; ctx.fillStyle=`rgba(255,200,230,${1-q})`; ctx.beginPath(); ctx.ellipse(px,py,C*.05,C*.03,q*6,0,7); ctx.fill(); }  // pétales qui tombent
      }
    }
  }
  ctx.restore();
}
// ---------- Sites à fouiller ----------
// ---------- Énergie ----------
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
function drawOutArrow(x,y,d,L,ghost){
  const cx=x+C/2, cy=y+C/2, [dx,dy]=DIRS[d], ex=cx+dx*C*.46, ey=cy+dy*C*.46, s=Math.max(4,C*.13), px=-dy, py=dx;
  ctx.beginPath(); ctx.moveTo(ex+dx*s*.6,ey+dy*s*.6); ctx.lineTo(ex-dx*s*.5+px*s*.7,ey-dy*s*.5+py*s*.7); ctx.lineTo(ex-dx*s*.5-px*s*.7,ey-dy*s*.5-py*s*.7); ctx.closePath();
  ctx.fillStyle=ghost?"rgba(140,255,170,.85)":L<.55?"#ff46c8":"#fff8e8"; ctx.fill();
  ctx.strokeStyle="rgba(40,30,20,.6)"; ctx.lineWidth=1; ctx.stroke();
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
// chaque machine a sa couleur et sa silhouette, pour qu'on les reconnaisse d'un coup d'œil :
// distillerie (alambic de cuivre), assembleur (engrenage), four (briques et feu), raffinerie (cuve et colonne), atelier (établi et lampe)
const MACH_LOOK={dist:{b:[[32,22,52],[128,100,160]],neon:"#c9a6ff"},asm:{b:[[18,40,52],[96,150,150]],neon:"#4ff"},four:{b:[[52,22,18],[178,96,72]],neon:"#ff8a5a"},
  raff:{b:[[24,28,38],[112,122,140]],neon:"#9fb8ff"},atel:{b:[[44,32,20],[176,140,96]],neon:"#ffd27a"}};
function drawMachine(c,x,y,L,t){ drawAsmPlant(c,x,y,L,t,(x+y)*.013); }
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
// le Cœur du labo : une serre de verre sur un socle de pierre moussue, où pousse l'Arbre-monde.
// Autour du socle, une jauge de sève ambrée montre l'avancée du palier en cours ; la coupole s'illumine à chaque livraison.
const treeFrac=()=>wishF();
function drawHub(x,y,L,t){ drawArbreHub(x,y,L,t); }
function drawPlantCell(c,i,x,y,L,t){
  if(!["mer","nappe"].includes(state.terrain[i])){ ctx.fillStyle=rgb(mix([40,28,24],[120,86,60],L)); ctx.beginPath(); ctx.ellipse(x+C/2,y+C*.86,C*.36,C*.1,0,0,7); ctx.fill(); }
  if(state.weather.kind==="pluie"||state.weather.kind==="orage"){ ctx.fillStyle=`rgba(120,200,255,${.55+.3*Math.sin(t*3+i)})`; ctx.beginPath(); const dx=x+C*.16, dy=y+C*.2;   // goutte : plante arrosée
    ctx.moveTo(dx,dy-C*.08); ctx.quadraticCurveTo(dx+C*.06,dy,dx,dy+C*.05); ctx.quadraticCurveTo(dx-C*.06,dy,dx,dy-C*.08); ctx.fill(); }
  const oldS=S; S=C/150;
  let tf=false; if(c.g>=1&&!c.meta){   // la chaleur d'une braise voisine : elle se penche vers elle ; en accord, elle s'épanouit
    const [h,dx]=heatVec(i), hot=!!SPECIES[c.sp].heat, bloom=state.tech.accord&&inChord(i)?1.12:1, lean=hot?0:dx*h*.22;
    if(h>.05&&!hot) glow(x+C/2,y+C*.78,C*.42,"255,150,80",.22*h);
    if(bloom>1) glow(x+C/2,y+C*.4,C*.5,"255,200,230",.18);
    if(lean||bloom>1){ tf=true; ctx.save(); ctx.translate(x+C/2,y+C*.86); ctx.rotate(lean); ctx.scale(bloom,bloom); ctx.translate(-(x+C/2),-(y+C*.86)); } }
  if(c.sp==="prim") drawPrim(x+C/2,y+C*.86,c.g,t,i*1.7,L,c.meta?{k:c.meta.k,to:c.meta.to,f:c.choose?2:c.meta.st+c.meta.t/metaDur(c)}:null);
  if(c.sp==="prim"&&!c.meta){ const rs=pastilleOpts(c,i); if(rs.length){ const px=x+C*.78, py=y+C*.16, p=.5+.5*Math.sin(t*2.2+i), r=C*.11;   // la pastille : elle peut changer de nature, si on le veut
    const pc=rs[0].startsWith("sp:")?ITEMS[MAKES[rs[0].slice(3)][0]].c:ASM_PLANT[rs[0]].c; glow(px,py,C*.28,hexRgb(pc).join(","),.3+.25*p); ctx.fillStyle=pc; ctx.strokeStyle="rgba(255,255,255,.95)"; ctx.lineWidth=Math.max(1.5,C*.025);
    ctx.beginPath(); ctx.arc(px,py,r*(1+.1*p),0,7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle="rgba(60,40,30,.75)"; ctx.lineWidth=Math.max(1.2,C*.02); ctx.beginPath(); ctx.moveTo(px-r*.45,py); ctx.lineTo(px+r*.45,py); ctx.moveTo(px,py-r*.45); ctx.lineTo(px,py+r*.45); ctx.stroke(); } }
  else { PLANT_BLOOM=c.lz===3&&c.g>=1; drawPlant(c.sp,c.g,x+C/2,y+C*.86,t,i*1.7,L); PLANT_BLOOM=false; }
  if(tf) ctx.restore();
  S=oldS;
  drawSleepZ(c,x,y,t,i);
  if(c.meta||c.choose){ drawMetaRing(c,x,y,t,L); return; }
  const mk=c.g>=1, it=plantItem(c,i);
  progressBar(x,y,mk?(c.tm||0)/MAKES[c.sp][1]:c.g,mk?ITEMS[it].c:"#7fd36a");
  if(mk&&c.stuck){ ctx.globalAlpha=.6+.4*Math.sin(t*5); drawItem(it,x+C*.82,y+C*.18,L,C*.1); ctx.globalAlpha=1; }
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

// ---------- Grenier racinaire, nichoirs, racines, oiseaux et câbles ----------


// bouture du Cœur : une petite cloche de verre sur un socle moussu, où pousse un rameau de l'Arbre-monde
function drawBouture(c,x,y,L,t,i){
  drawArbreBouture(c,x,y,L,t,i);
}



// ---------- Jardin vivant : les marques d'un talent sur une plante ----------

// ---------- Serre de pollinisation ----------
// ---------- Mycélium ----------
const mycoCenter=i=>{ const q=cellXY(i), h=state.grid[i]&&state.grid[i].t==="h"; return {x:q.x+(h?C:C/2),y:q.y+(h?C:C/2)}; };
// ---------- Observatoire ----------

// ---------- Vignettes de la barre d'outils ----------
// Chaque outil est peint avec le dessin même du jeu (plante mûre, bâtiment sur sa case), le jour, sur un petit canvas
// à part : la barre ressemble à la carte. Les gestes (main, tourner, effacer…) ont des icônes peintes dans le même esprit.
// Mises en cache ; en cas de souci, la barre retombe sur l'emoji.
const TI_PX=96, ICON_CACHE_T={};
const ICON_ZOOM={split:1.25,myco:1.25,bouture:1.2,dome:1.3,wind:1.1}, ICON_LOW=new Set(["lot","mou","mca","lic","pou"]);   // dessins petits sur leur case
const ICON_CELL={bouture:[{t:"t"}],split:[{t:"r",hold:null}],cross:[{t:"x"}],belt:[{t:"b",d:0,item:null}],tunnel:[{t:"u",d:0,q:[]}]};
function iconCell(id){
  if(ICON_CELL[id]) return ICON_CELL[id];
  return null;
}
function drawIconCell(c,x,y,L){
  const t=0, i=0;
  switch(c.t){
    case "b": drawBelt(c,x,y,L,t,i); break; case "m": drawMachine(c,x,y,L,t); break;
    case "r": drawSplit(c,x,y,L,t,i); break; case "x": drawCross(x,y,L,i); break;
    case "u": drawTunnel(c,x,y,L,t,i); break; case "t": drawBouture(c,x,y,L,t,i); break;
  }
}
// pinceau des gestes : une forme pleine, éclairée par le haut, cernée d'un trait sombre et posée sur une ombre douce
function iconPaint(g,path,fill,line){
  g.save(); g.translate(0,3); path(); g.fillStyle="rgba(40,28,18,.22)"; g.fill(); g.restore();
  path(); const gr=g.createLinearGradient(0,10,0,86); gr.addColorStop(0,"#fff"); gr.addColorStop(.08,fill); gr.addColorStop(1,line+"cc");
  g.fillStyle=fill; g.fill(); g.globalAlpha=.35; g.fillStyle=gr; g.fill(); g.globalAlpha=1;
  g.lineJoin="round"; g.lineCap="round"; g.lineWidth=4; g.strokeStyle=line; g.stroke();
}
function iconArrow(g,x0,y0,x1,y1,w,hw,hl){   // flèche pleine (corps de largeur w, pointe hw × hl)
  const a=Math.atan2(y1-y0,x1-x0), d=Math.hypot(x1-x0,y1-y0);
  g.save(); g.translate(x0,y0); g.rotate(a);   // ajoute au chemin en cours (plusieurs flèches font une seule forme)
  g.moveTo(0,-w/2); g.lineTo(d-hl,-w/2); g.lineTo(d-hl,-hw/2); g.lineTo(d,0); g.lineTo(d-hl,hw/2); g.lineTo(d-hl,w/2); g.lineTo(0,w/2); g.closePath(); g.restore();
}
const ACTION_ICONS={
  meadow(g){ g.lineCap="round"; g.fillStyle="#8fc46a"; g.beginPath(); g.ellipse(48,78,38,10,0,0,7); g.fill();
    for(let k=0;k<11;k++){ const x=14+k*6.8, h=22+((k*37)%17), b=(k%2?-1:1)*5; g.strokeStyle=k%3?"#5d9a52":"#6fb35f"; g.lineWidth=3.5; g.beginPath(); g.moveTo(x,78); g.quadraticCurveTo(x+b,78-h*.6,x+b*1.6,78-h); g.stroke(); }
    [[30,44,"#fff"],[60,38,"#ffd0e8"],[46,50,"#fff3b0"]].forEach(([x,y,c])=>{ g.fillStyle=c; for(let q=0;q<5;q++){ const a=q*1.2566; g.beginPath(); g.arc(x+Math.cos(a)*4,y+Math.sin(a)*4,3.2,0,7); g.fill(); } g.fillStyle="#f2c94c"; g.beginPath(); g.arc(x,y,2.4,0,7); g.fill(); }); },
  liane(g){ g.lineCap="round"; g.strokeStyle="#4f8a44"; g.lineWidth=7; g.beginPath(); g.moveTo(14,80); g.bezierCurveTo(30,30,62,70,82,16); g.stroke();
    g.strokeStyle="#9fd07a"; g.lineWidth=2.5; g.beginPath(); for(let k=0;k<=20;k++){ const q=k/20, x=14+68*q, y=80-64*q+Math.sin(q*Math.PI*4)*7; k?g.lineTo(x,y):g.moveTo(x,y); } g.stroke();
    [[30,54,-.6],[52,46,2.4],[68,34,-.8]].forEach(([x,y,a])=>{ g.save(); g.translate(x,y); g.rotate(a); g.fillStyle="#6fb35f"; g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(10,-8,22,0); g.quadraticCurveTo(10,8,0,0); g.fill(); g.restore(); });
    g.fillStyle="#f2d45c"; [[24,66],[46,52],[74,24]].forEach(([x,y])=>{ g.beginPath(); g.arc(x,y,3.5,0,7); g.fill(); }); },
  root(g){ g.lineCap="round"; g.strokeStyle="#7a5232"; [[48,14,48,50,7],[48,50,22,84,5],[48,50,74,82,5],[48,62,46,90,4],[34,68,16,66,3],[62,70,82,62,3]].forEach(([a,b,c,d,w])=>{ g.lineWidth=w; g.beginPath(); g.moveTo(a,b); g.quadraticCurveTo((a+c)/2+6,(b+d)/2,c,d); g.stroke(); });
    g.fillStyle="#6fb35f"; g.beginPath(); g.ellipse(38,16,12,6,-.5,0,7); g.fill(); g.beginPath(); g.ellipse(58,14,12,6,.5,0,7); g.fill(); },
  hand(g){ iconPaint(g,()=>{ g.beginPath(); g.roundRect(28,44,42,38,[8,8,16,16]);
      [[30,18],[41,12],[52,14],[63,22]].forEach(([fx,fy])=>{ g.roundRect(fx-5,fy,10,48-fy+4,5); });
      g.save(); g.translate(30,62); g.rotate(-.9); g.roundRect(-5,-24,10,26,5); g.restore(); },"#f3cfa4","#7a4e2e");
    g.strokeStyle="#7a4e2e88"; g.lineWidth=2.5; g.beginPath(); g.moveTo(40,58); g.quadraticCurveTo(50,64,60,58); g.stroke(); },
  rotate(g){ iconPaint(g,()=>{ g.beginPath(); g.arc(48,50,28,-.35,Math.PI*1.45); g.arc(48,50,16,Math.PI*1.45,-.35,true); g.closePath();
      const a=-.35, ex=48+22*Math.cos(a), ey=50+22*Math.sin(a); g.moveTo(ex-16,ey-4); g.lineTo(ex+16,ey-4); g.lineTo(ex+2,ey+16); g.closePath(); },"#8fd6c8","#2f6f66"); },
  explore(g){ iconPaint(g,()=>{ g.beginPath(); g.ellipse(50,72,34,9,0,0,7); g.moveTo(84,58); g.ellipse(78,60,6,15,.25,0,7); },"#e2c29a","#7a5534");
    g.strokeStyle="#7a5534"; g.lineWidth=3.5; g.lineCap="round"; g.beginPath(); g.moveTo(80,46); g.lineTo(86,32); g.moveTo(75,46); g.lineTo(70,33); g.stroke();
    g.fillStyle="#3a2618"; g.beginPath(); g.arc(86,31,3,0,7); g.arc(70,32,3,0,7); g.fill();
    iconPaint(g,()=>{ g.beginPath(); g.arc(44,48,22,0,7); },"#c98a5e","#6e4026");
    g.strokeStyle="#6e4026"; g.lineWidth=3.5; g.beginPath(); for(let k=0;k<36;k++){ const a=k*.3, r=2+k*.5; const px=44+r*Math.cos(a), py=48+r*Math.sin(a); k?g.lineTo(px,py):g.moveTo(px,py); } g.stroke(); },
  move(g){ iconPaint(g,()=>{ g.beginPath(); [[0,-1],[1,0],[0,1],[-1,0]].forEach(([dx,dy])=>{ iconArrow(g,48,48,48+dx*38,48+dy*38,12,28,16); }); g.rect(36,42,24,12); g.rect(42,36,12,24); },"#f0d27a","#80602a"); },
  erase(g){ g.save(); g.translate(48,48); g.rotate(.6);
    iconPaint(g,()=>{ g.beginPath(); g.roundRect(-5,-44,10,50,5); },"#c99760","#6a4524");
    iconPaint(g,()=>{ g.beginPath(); g.moveTo(-14,2); g.lineTo(14,2); g.quadraticCurveTo(24,26,22,40); g.lineTo(-22,40); g.quadraticCurveTo(-24,26,-14,2); g.closePath(); },"#f2d27c","#8a6a26");
    g.strokeStyle="#8a6a2699"; g.lineWidth=2.5; for(let k=-2;k<=2;k++){ g.beginPath(); g.moveTo(k*6,10); g.lineTo(k*8,38); g.stroke(); }
    g.fillStyle="#b05a4a"; g.fillRect(-15,0,30,6); g.restore(); },
  link(g){ g.save(); g.translate(48,48); g.rotate(-Math.PI/4);
    const ring=(ox,col,line)=>iconPaint(g,()=>{ g.beginPath(); g.roundRect(ox-22,-13,44,26,13); g.roundRect(ox-13,-5,26,10,5); },col,line);
    g.save(); g.fillRule="evenodd"; ring(-14,"#9fd3f0","#2e5f80"); ring(14,"#f2b6d2","#7a3658"); g.restore(); g.restore(); },
  undo(g){ iconPaint(g,()=>{ g.beginPath(); g.arc(52,54,26,Math.PI*1.05,Math.PI*.55,false); g.arc(52,54,13,Math.PI*.55,Math.PI*1.05,true); g.closePath();
      g.moveTo(10,52); g.lineTo(42,52); g.lineTo(26,30); g.closePath(); },"#f1b98a","#7d4a2a"); }
};
// trouvailles de l'escargot (vitrine du labo), peintes dans le même style
Object.assign(ACTION_ICONS,{
  "curio:arrosoir"(g){ iconPaint(g,()=>{ g.beginPath(); g.roundRect(22,40,40,38,8); g.moveTo(60,50); g.lineTo(86,26); g.lineTo(90,32); g.lineTo(62,62); g.closePath();
      g.moveTo(30,40); g.arc(42,40,12,Math.PI,0); },"#8fc3d8","#2f5f78");
    g.fillStyle="#7cc4f0"; [[28,84],[40,88],[52,85]].forEach(([x,y])=>{ g.beginPath(); g.ellipse(x,y,3,5,0,0,7); g.fill(); }); },
  "curio:carillon"(g){ g.strokeStyle="#6e4a2a"; g.lineWidth=4; g.lineCap="round"; g.beginPath(); g.moveTo(20,16); g.lineTo(76,16); g.stroke();
    [[28,46,"#f2c35a"],[48,58,"#e8a6c8"],[68,40,"#9fd3f0"]].forEach(([x,l,c])=>{ g.strokeStyle="#6e4a2a"; g.lineWidth=2; g.beginPath(); g.moveTo(x,16); g.lineTo(x,22); g.stroke();
      iconPaint(g,()=>{ g.beginPath(); g.roundRect(x-5,22,10,l,5); },c,"#6e4a2a"); }); },
  "curio:boussole"(g){ iconPaint(g,()=>{ g.beginPath(); g.arc(48,50,34,0,7); },"#e9c46a","#7a5a20");
    iconPaint(g,()=>{ g.beginPath(); g.arc(48,50,25,0,7); },"#fff6e0","#7a5a20");
    g.fillStyle="#d1495b"; g.beginPath(); g.moveTo(48,28); g.lineTo(54,50); g.lineTo(42,50); g.fill(); g.fillStyle="#4a6a8a"; g.beginPath(); g.moveTo(48,72); g.lineTo(54,50); g.lineTo(42,50); g.fill();
    g.strokeStyle="#7a5a2088"; g.lineWidth=2; g.beginPath(); g.moveTo(30,36); g.lineTo(42,46); g.lineTo(38,58); g.stroke(); },
  "curio:coquille"(g){ iconPaint(g,()=>{ g.beginPath(); g.arc(46,52,32,0,7); },"#d9a36e","#6e4026");
    g.strokeStyle="#6e4026"; g.lineWidth=4; g.beginPath(); for(let k=0;k<44;k++){ const a=k*.3, r=3+k*.62, x=46+r*Math.cos(a), y=52+r*Math.sin(a); k?g.lineTo(x,y):g.moveTo(x,y); } g.stroke(); },
  "curio:parapluie"(g){ g.save(); g.translate(48,48); g.rotate(Math.PI);
    iconPaint(g,()=>{ g.beginPath(); g.moveTo(-38,4); g.quadraticCurveTo(-38,-34,0,-36); g.quadraticCurveTo(38,-34,38,4); g.quadraticCurveTo(25,-6,13,4); g.quadraticCurveTo(0,-6,-13,4); g.quadraticCurveTo(-25,-6,-38,4); g.closePath(); },"#e07a8a","#7a2a3a");
    g.strokeStyle="#6e4a2a"; g.lineWidth=4; g.lineCap="round"; g.beginPath(); g.moveTo(0,-36); g.lineTo(0,30); g.arc(-7,30,7,0,Math.PI); g.stroke(); g.restore();
    g.fillStyle="#7cc4f0"; g.beginPath(); g.ellipse(48,62,22,5,0,0,7); g.fill(); },
  "curio:gant"(g){ g.save(); g.translate(48,50); g.rotate(-.25);
    iconPaint(g,()=>{ g.beginPath(); g.roundRect(-20,-6,40,40,[6,6,12,12]); [[-17,-34],[-6,-40],[5,-38],[14,-30]].forEach(([x,y])=>g.roundRect(x,y,10,40,5)); g.save(); g.translate(-20,16); g.rotate(-.9); g.roundRect(-5,-24,10,26,5); g.restore(); },"#b8a37a","#5e4a2a");
    g.strokeStyle="#5e4a2a88"; g.lineWidth=2; g.beginPath(); g.moveTo(-20,24); g.lineTo(20,24); g.stroke(); g.restore(); }
});
[0,1,2,3].forEach(d=>{ ACTION_ICONS["dir"+d]=g=>{ g.save(); g.translate(48,48); g.rotate(d*Math.PI/2);
  iconPaint(g,()=>{ g.beginPath(); iconArrow(g,-34,0,36,0,18,46,26); },"#a8dc8a","#3e6e2c"); g.restore(); }; });
function toolIcon(id){
  if(id in ICON_CACHE_T) return ICON_CACHE_T[id];
  const cvs=document.createElement("canvas"); cvs.width=cvs.height=TI_PX; const g=cvs.getContext("2d");
  const keep={ctx,C,S,grid:state.grid,terrain:state.terrain}; let ok=false;
  try{
    if(ACTION_ICONS[id]){ ACTION_ICONS[id](g); ok=true; }
    else {
      ctx=g; state.grid=[]; 
      if(id.startsWith("seed:")){ const sp=id.slice(5); C=TI_PX*.62; S=C/150;
        const G=SPECIES[sp].grow, wet=G&&G.on.some(k=>k==="mer"||k==="nappe");   // plantes d'eau : sur une flaque, pas sur la terre
        S=ICON_LOW.has(sp)?1:.6; g.fillStyle=wet?"rgba(96,162,214,.9)":"rgba(110,78,52,.85)"; g.beginPath(); g.ellipse(48,88,wet?36:28,wet?8:7,0,0,7); g.fill();
        drawPlant(sp,1,48,88,0,0,1); ok=true; }
      else { const ic=iconCell(id); if(ic){ const [c0,ter]=ic, c=JSON.parse(JSON.stringify(c0)); state.terrain=[ter||null]; state.grid=[c]; C=TI_PX*.84*(ICON_ZOOM[id]||1); S=C/150;
        const x=(TI_PX-C)/2, y=(TI_PX-C)/2; drawIconCell(c,x,y,1);
        ok=true; } }
    }
  }catch(e){ ok=false; console.warn("vignette",id,e); }
  finally{ ctx=keep.ctx; C=keep.C; S=keep.S; state.grid=keep.grid; state.terrain=keep.terrain; }
  return ICON_CACHE_T[id]=ok?cvs.toDataURL():null;
}
