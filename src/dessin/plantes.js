"use strict";
// Les plantes : la Pousse primordiale et ses formes, les plantes qui assemblent, les bulbes, la lanterne, et leurs marques (épanouie, endormie).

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

const hexRgb=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16));
// ---------- L'Arbre-monde : la Pousse primordiale, ses formes, les plantes qui assemblent ----------
function leafC(x,y,a,len,col,w=.38){ const c=Math.cos(a),s=Math.sin(a),nx=-s*len*w,ny=c*len*w;
  ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+c*len*.5+nx,y+s*len*.5+ny,x+c*len,y+s*len); ctx.quadraticCurveTo(x+c*len*.5-nx,y+s*len*.5-ny,x,y); ctx.fill(); }
function cleafC(x,y,a,len,alpha=1){ const c=Math.cos(a),s=Math.sin(a),w=len*.28,tx=x+c*len,ty=y+s*len,ax=x+c*len*.45,ay=y+s*len*.45;
  ctx.save(); ctx.globalAlpha*=alpha; ctx.fillStyle="#cbb8f7"; ctx.strokeStyle="#7a62c4"; ctx.lineWidth=Math.max(.8,S*1.4);
  ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(ax-s*w,ay+c*w); ctx.lineTo(tx,ty); ctx.lineTo(ax+s*w,ay-c*w); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle="rgba(255,255,255,.4)"; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(ax-s*w,ay+c*w); ctx.lineTo(tx,ty); ctx.closePath(); ctx.fill(); ctx.restore(); }
function prismC(x,y,w,h,col){ ctx.fillStyle=col; ctx.strokeStyle="#6b55b0"; ctx.lineWidth=Math.max(.8,S*1.4);
  ctx.beginPath(); ctx.moveTo(x-w/2,y); ctx.lineTo(x-w/2,y-h); ctx.lineTo(x,y-h-w*.6); ctx.lineTo(x+w/2,y-h); ctx.lineTo(x+w/2,y); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle="rgba(255,255,255,.35)"; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,y-h-w*.6); ctx.lineTo(x+w/2,y-h); ctx.lineTo(x+w/2,y); ctx.closePath(); ctx.fill(); }
const META_TINT={fertile:"#e8b030",quartz:"#a98be8",nappe:"#4a98e0",cratere:"#f2e39a",sable:"#d9a85c",argile:"#c8804e"};
// la Pousse primordiale ; m : sa métamorphose en cours {k (milieu) ou to (recette), f de 0 à 2}
function drawPrim(x,y,g,t,ph,L,m){   // la pousse primordiale : sa graine encore ouverte au pied, deux cotylédons ronds, une crosse qui se déroule, et une goutte de sève au cœur
  const h=(18+50*g)*S, sw=Math.sin(t*1.3+ph)*3*S*g, f=m?m.f:0, tint=m?(m.to?ASM_PLANT[m.to].c:META_TINT[m.k]||"#6fb35f"):"#6fb35f", night=1-L;
  const lc=rgb(mix(hexRgb(tint),hexRgb("#6fb35f"),1-Math.min(1,f/2.2))), k=Math.max(.45,g);
  ctx.fillStyle="#8a5a34"; [[-1,-.5],[1,.5]].forEach(([s2,a2])=>{ ctx.save(); ctx.translate(x+s2*5*S*k,y-1*S); ctx.rotate(a2); ctx.beginPath(); ctx.ellipse(0,0,5*S*k,3*S*k,0,Math.PI,0); ctx.fill(); ctx.restore(); });   // la graine ouverte
  const [hx,hy]=stem(x,y,h,sw,"#4f8a4a",3);
  const lx=x+sw*.3, l1=y-h*.42, l2=y-h*.72, len=20*S*Math.max(.4,g);
  if(m&&m.k==="quartz"&&f>=1.4){ cleafC(lx,l1,-2.6,len*1.1); cleafC(lx+sw*.2,l2,-.5,len*1.1); }
  else if(m&&m.k==="nappe"&&f>=1.4){ ctx.fillStyle=lc; ctx.beginPath(); ctx.ellipse(lx-len*.5,l1,len*.7,len*.22,-.2,0,7); ctx.fill(); ctx.beginPath(); ctx.ellipse(lx+len*.5,l2,len*.7,len*.22,.2,0,7); ctx.fill(); }
  else { [[-1,-.35],[1,.35]].forEach(([s2,a2])=>{ const ex=lx+s2*len*.62, ey=l1-len*.12;   // deux cotylédons ronds, nervurés
      ctx.fillStyle=s2<0?lc:rgb(mix(hexRgb(lc),[255,255,255],.15)); ctx.beginPath(); ctx.ellipse(ex,ey,len*.55,len*.36,a2,0,7); ctx.fill();
      ctx.strokeStyle=night>.45?"rgba(120,255,230,.55)":"rgba(40,80,40,.35)"; ctx.lineWidth=Math.max(.6,.9*S); ctx.beginPath(); ctx.moveTo(lx,l1); ctx.lineTo(ex+s2*len*.4,ey-len*.05); ctx.stroke(); });
    if(g>.6) leafC(lx+sw*.2,l2,-.5,len*.8,rgb(mix(hexRgb(lc),[255,255,255],.1))); }
  // les premières marques, puis la forme qui s'annonce
  if(m&&f>=.6){ const a=Math.min(1,(f-.6)*1.5);
    ctx.save(); ctx.globalAlpha=a;
    if(m.k==="quartz"){ prismC(lx-len*.95,l1-len*.35,5*S,7*S,"#d8cbfa"); prismC(lx+len*.95,l2-len*.4,5*S,8*S,"#d8cbfa"); if(f>=1.4){ prismC(x-8*S,y,8*S,12*S,"#c6b2f5"); prismC(x+7*S,y,6*S,9*S,"#d8cbfa"); } }
    if(m.k==="nappe"){ ctx.fillStyle="#7cc4f0"; for(const [dx,dy] of [[-len*.9,l1-y+len*.1],[len*.95,l2-y]]){ ctx.beginPath(); ctx.moveTo(x+dx,y+dy-4*S); ctx.quadraticCurveTo(x+dx+3*S,y+dy+1*S,x+dx,y+dy+2*S); ctx.quadraticCurveTo(x+dx-3*S,y+dy+1*S,x+dx,y+dy-4*S); ctx.fill(); } }
    if(m.to){ glow(hx,hy-6*S,24*S,"255,255,255",.15); ctx.fillStyle=ASM_PLANT[m.to].c; ctx.strokeStyle="rgba(60,60,60,.35)"; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(hx,hy-(4+3*f)*S,(3+3.5*f)*S,0,7); ctx.fill(); ctx.stroke(); }
    ctx.restore(); }
  // la crosse : une spirale qui se déroule à mesure qu'elle grandit
  const turns=2.2-1.2*g, r0=(5+2*g)*S*k; ctx.strokeStyle=lc; ctx.lineWidth=2.2*S; ctx.lineCap="round"; ctx.beginPath();
  for(let q=0;q<=24;q++){ const p=q/24, a=-Math.PI/2+p*turns*6.283+Math.sin(t*.5+ph)*.1, r=r0*(1-p*.85); const px=hx+r0+Math.cos(a+Math.PI)*r, py=hy-r0*.2+Math.sin(a+Math.PI)*r; q?ctx.lineTo(px,py):ctx.moveTo(px,py); } ctx.stroke();
  const pl=.6+.4*Math.sin(t*2+ph), dx2=hx+r0, dy2=hy-r0*.2;   // la goutte de sève, au cœur de la crosse
  glow(dx2,dy2,7*S*k,"91,184,255",(.25+.35*night)*pl); ctx.fillStyle=f?rgb(mix(hexRgb("#8fd0ff"),hexRgb(tint),.5)):"#8fd0ff"; ctx.beginPath(); ctx.arc(dx2,dy2,(1.8+f*.8)*S*k,0,7); ctx.fill();
}
let LAN_OIL=1, PLANT_BLOOM=false;   // la lanterne qu'on dessine : combien elle a bu (1 pour une vignette)
// une teinte en "r,g,b" pour glow, depuis une teinte hsl (saturée, claire)
const hsl2=h=>{ const f=n=>{ const k=(n+h/30)%12; return Math.round(255*(.78-.22*Math.max(-1,Math.min(k-3,9-k,1)))); }; return `${f(0)},${f(8)},${f(4)}`; };
function drawForm(sp,g,x,y,t,ph,L){
  const sw=Math.sin(t*1.2+ph)*2.5*S*g, night=1-L, k=Math.max(.35,g);
  if(sp==="lan"){ const u=S*1.05*k, o=LAN_OIL, lit=o>0, p=.5+.5*Math.sin(t*1.7+ph);   // amour-en-cage : des calices de papier nervuré, gonflés et pointus, suspendus à une tige arquée ; une baie luit dedans
    const sw2=Math.sin(t*.7+ph)*3*u, ax=x+26*u+sw2, ay=y-78*u;
    ctx.strokeStyle="#5a6b4a"; ctx.lineWidth=2.6*u; ctx.lineCap="round"; ctx.beginPath(); ctx.moveTo(x-4*u,y); ctx.bezierCurveTo(x-10*u,y-50*u,x+2*u,y-92*u,ax,ay); ctx.stroke();   // la tige qui s'arque
    [[-14,-.6,"#6e8a58"],[-30,-2.6,"#61804f"],[-50,-.4,"#6e8a58"]].forEach(([dy,a2,c2])=>leafC(x-6*u+dy*-.05*u,y+dy*u,a2,15*u,c2,.6));
    [[0,1,0],[-.42,.78,1],[-.78,.62,2]].forEach(([f,sz,n])=>{   // trois calices le long de l'arc, du plus grand au plus petit
      const bx0=x-4*u+(ax-x+4*u)*(1+f*.9), by0=ay+(f*f)*30*u+f*-8*u, sway=Math.sin(t*1.1+ph+n)*.08, L2=(10+6*sz)*u;
      const hx=bx0+Math.sin(sway)*L2, hy=by0+Math.cos(sway)*L2, R=(11+7*sz)*u;
      ctx.strokeStyle="#5a6b4a"; ctx.lineWidth=1.2*u; ctx.beginPath(); ctx.moveTo(bx0,by0); ctx.quadraticCurveTo(bx0+2*u,by0+L2*.5,hx,hy); ctx.stroke();
      if(lit) glow(hx,hy+R*.9,R*(2.4+1.2*o),"255,170,80",(.22+.3*o)*(.85+.15*p));
      const cy=hy+R*1.05;   // le calice : épaules larges en haut, pointe en bas, cinq côtes
      const husk=()=>{ ctx.beginPath(); ctx.moveTo(hx,hy); ctx.bezierCurveTo(hx+R*1.25,hy+R*.05,hx+R*1.05,cy+R*.75,hx,cy+R*1.15); ctx.bezierCurveTo(hx-R*1.05,cy+R*.75,hx-R*1.25,hy+R*.05,hx,hy); };
      husk(); ctx.fillStyle=lit?`rgba(255,${150+40*o|0},${70+30*o|0},${.45+.3*o})`:"rgba(214,200,170,.6)"; ctx.fill();
      if(lit){ const gb=ctx.createRadialGradient(hx,cy+R*.15,0,hx,cy+R*.15,R*.55*(.7+.4*o)); gb.addColorStop(0,`rgba(255,252,220,${.9*(.75+.25*p)})`); gb.addColorStop(.5,"rgba(255,190,90,.8)"); gb.addColorStop(1,"rgba(255,140,60,0)"); ctx.fillStyle=gb; ctx.beginPath(); ctx.arc(hx,cy+R*.15,R*.6,0,7); ctx.fill(); }   // la baie qui luit
      else { ctx.fillStyle="rgba(150,110,70,.5)"; ctx.beginPath(); ctx.arc(hx,cy+R*.15,R*.32,0,7); ctx.fill(); }
      ctx.strokeStyle=lit?"rgba(150,70,20,.55)":"rgba(130,115,90,.6)"; ctx.lineWidth=.9*u;   // les côtes, et la fine résille entre elles
      for(let q=-2;q<=2;q++){ const e=q/2.4; ctx.beginPath(); ctx.moveTo(hx,hy); ctx.bezierCurveTo(hx+R*1.2*e,hy+R*.1,hx+R*1.0*e,cy+R*.75,hx,cy+R*1.15); ctx.stroke(); }
      ctx.lineWidth=.45*u; ctx.strokeStyle=lit?"rgba(150,70,20,.3)":"rgba(130,115,90,.35)"; for(let q=1;q<4;q++){ const yy=hy+(cy+R*1.1-hy)*q/4, w=R*(1.05-Math.abs(q-1.6)*.25); ctx.beginPath(); ctx.moveTo(hx-w*.9,yy); ctx.quadraticCurveTo(hx,yy+R*.12,hx+w*.9,yy); ctx.stroke(); }
      husk(); ctx.strokeStyle=lit?"rgba(170,80,25,.7)":"rgba(120,105,80,.7)"; ctx.lineWidth=1.1*u; ctx.stroke(); });
    return; }
  if(sp==="hel"){ const u=S*1.05*k, day=L>.5, tilt=day?Math.sin(t*.05+ph)*.3-.2:.35;   // Héliante : un cœur de graines en spirale, des pétales de verre qui gardent la lumière, et le rayon qu'elle renvoie au sol
    const [hx,hy]=stem(x,y,88*u,sw,"#5d8a40",3); [[-16,-2.7,30],[-36,-.4,28],[-58,-2.5,22]].forEach(([dy,a2,l])=>leafC(x,y+dy*u,a2,l*u,"#6f9e4a",.32));
    if(day&&g>.5){ const gx=hx+Math.sin(tilt)*40*u, gy=y-2*u, gr=ctx.createLinearGradient(hx,hy,gx,gy); gr.addColorStop(0,"rgba(255,236,150,.5)"); gr.addColorStop(1,"rgba(255,236,150,.05)");   // le rayon renvoyé
      ctx.fillStyle=gr; ctx.beginPath(); ctx.moveTo(hx-5*u,hy+4*u); ctx.lineTo(hx+5*u,hy+4*u); ctx.lineTo(gx+12*u,gy); ctx.lineTo(gx-12*u,gy); ctx.fill(); glow(gx,gy,16*u,"255,236,150",.5); }
    ctx.save(); ctx.translate(hx,hy); ctx.rotate(tilt);
    if(g>.5) glow(0,0,(day?34:20)*u,"255,214,110",day?.35:.25+.1*Math.sin(t*1.3+ph));
    const N=13, open=day?1:.35;
    for(let ring=0;ring<2;ring++) for(let q=0;q<N;q++){ const a=(q+ring*.5)/N*6.283+t*.02, len=(ring?17:24)*u*(.55+.45*open), w=(ring?4.4:5.4)*u;   // des pétales de verre : dorés à la base, transparents au bout
      const ex=Math.cos(a)*(7*u+len), ey=Math.sin(a)*(7*u+len)*(day?1:.75)-(day?0:4*u*(1-open));
      const pg=ctx.createLinearGradient(Math.cos(a)*7*u,Math.sin(a)*7*u,ex,ey); pg.addColorStop(0,ring?"rgba(240,170,30,1)":"rgba(250,196,60,.95)"); pg.addColorStop(.7,"rgba(255,226,130,.75)"); pg.addColorStop(1,"rgba(255,250,225,.45)");
      ctx.fillStyle=pg; ctx.beginPath(); ctx.moveTo(Math.cos(a-.18)*7*u,Math.sin(a-.18)*7*u); ctx.quadraticCurveTo(Math.cos(a)*7*u+Math.cos(a+1.57)*w,Math.sin(a)*7*u+Math.sin(a+1.57)*w+(ex-Math.cos(a)*7*u)*0,ex,ey);
      ctx.quadraticCurveTo(Math.cos(a)*7*u-Math.cos(a+1.57)*w,Math.sin(a)*7*u-Math.sin(a+1.57)*w,Math.cos(a+.18)*7*u,Math.sin(a+.18)*7*u); ctx.fill(); ctx.strokeStyle="rgba(190,120,20,.35)"; ctx.lineWidth=.6*u; ctx.stroke();
      if(!ring&&(q+Math.floor(t*1.5))%5===0){ ctx.fillStyle="rgba(255,255,255,.7)"; ctx.beginPath(); ctx.arc(ex*.8,ey*.8,1*u,0,7); ctx.fill(); } }   // un éclat qui court sur le verre
    ctx.fillStyle="#4a2f16"; ctx.beginPath(); ctx.arc(0,0,8.5*u,0,7); ctx.fill();
    for(let q=0;q<34;q++){ const r=Math.sqrt(q/34)*7.5*u, a=q*2.39996; ctx.fillStyle=q%3?"#7a5228":"#e0a040"; ctx.beginPath(); ctx.arc(Math.cos(a)*r,Math.sin(a)*r,.9*u,0,7); ctx.fill(); }   // les graines en spirale
    ctx.restore(); return; }
  if(sp==="cet"){ const u=S*1.05*k, open=L<.5;   // des tiges fines et des coupes tournées vers le ciel ; ouvertes la nuit, pleines de poussière d'étoile, repliées le jour
    [[-16,58,-.18],[2,70,0],[17,54,.2]].forEach(([dx,h,a],n)=>{ const s2=Math.sin(t*.9+n+ph)*2*u, tx=x+dx*u+s2, ty=y-h*u;
      ctx.strokeStyle="#5f7a6a"; ctx.lineWidth=2.2*u; ctx.lineCap="round"; ctx.beginPath(); ctx.moveTo(x+dx*.25*u,y); ctx.quadraticCurveTo(x+dx*.6*u,y-h*.55*u,tx,ty); ctx.stroke();
      if(open){ if(g>.5) glow(tx,ty-3*u,22*u,"255,240,170",.3+.2*Math.sin(t*2+n));
        ctx.fillStyle="#d8e4f2"; ctx.beginPath(); ctx.moveTo(tx-9*u,ty-8*u); ctx.quadraticCurveTo(tx,ty+5*u,tx+9*u,ty-8*u); ctx.closePath(); ctx.fill();
        ctx.fillStyle="#fff3a8"; for(let q=0;q<4;q++){ const tw=.5+.5*Math.sin(t*3+q*1.7+n); ctx.globalAlpha=tw; ctx.beginPath(); ctx.arc(tx+(q-1.5)*3.5*u,ty-6*u-Math.sin(q)*2*u,1.3*u,0,7); ctx.fill(); } ctx.globalAlpha=1; }
      else { ctx.fillStyle="#9fb4c8"; ctx.beginPath(); ctx.ellipse(tx,ty-4*u,3.5*u,6*u,a,0,7); ctx.fill(); } });
    leafC(x-2*u,y-6*u,-2.6,16*u,"#6e8a74"); leafC(x+2*u,y-8*u,-.5,14*u,"#7a967e"); return; }
  if(sp==="cri"){ const h=72*S*k; const [hx,hy]=stem(x,y,h,sw,"#5f8a5a",3.2);
    leafC(x,y-h*.1,-2.75,20*S*k,"#6fb35f"); cleafC(x,y-h*.28,-.55,28*S*k); cleafC(x,y-h*.48,-2.6,26*S*k); cleafC(x,y-h*.68,-.75,20*S*k);
    if(g>.5) glow(hx,hy-6*S,40*S,"200,170,255",.15+.35*night);
    for(let n=-2;n<=2;n++){ ctx.save(); ctx.translate(hx,hy); ctx.rotate(n*.42); prismC(0,0,6*S*k,(10+(2-Math.abs(n))*4)*S*k,"#e2d6ff"); ctx.restore(); } }
  else if(sp==="gde"){ const r=24*S*k; [[-2.75,"#5d9a52"],[-.4,"#6fb35f"],[-2.0,"#7cc46a"],[-1.15,"#5d9a52"]].forEach(([a,c])=>leafC(x,y-2*S,a,r,c));
    ctx.strokeStyle="#5f8a5a"; ctx.lineWidth=3*S; ctx.beginPath(); ctx.moveTo(x,y-4*S); ctx.bezierCurveTo(x+2*S,y-44*S*k,x+28*S*k,y-62*S*k,x+32*S*k,y-44*S*k); ctx.stroke();
    const gx=x+32*S*k+Math.sin(t+ph)*2*S, gy=y-26*S*k;
    if(g>.5) glow(gx,gy,30*S,"190,150,255",.1+.3*night);
    ctx.fillStyle="#8a7399"; ctx.beginPath(); ctx.ellipse(gx,gy,13*S*k,16*S*k,0,0,7); ctx.fill(); ctx.fillStyle="#3a2d4f"; ctx.beginPath(); ctx.ellipse(gx,gy,8.5*S*k,11*S*k,0,0,7); ctx.fill();
    prismC(gx-3*S*k,gy+8*S*k,5*S*k,11*S*k,"#e6dcff"); prismC(gx+3*S*k,gy+8*S*k,5*S*k,8*S*k,"#c6b2f5"); }
  else if(sp==="ros"){ [[-14,-70],[-4,-84],[7,-76],[16,-60]].forEach(([dx,dy],n)=>{ const s2=Math.sin(t*1.5+n+ph)*2.5*S;
      ctx.strokeStyle=n%2?"#5d9a52":"#6fb35f"; ctx.lineWidth=3.2*S; ctx.beginPath(); ctx.moveTo(x+dx*.3*S,y); ctx.quadraticCurveTo(x+dx*S*k,y+dy*.5*S*k,x+dx*S*k+s2,y+dy*S*k); ctx.stroke();
      if(n===1){ ctx.fillStyle="#8a5a35"; ctx.beginPath(); ctx.roundRect(x+dx*S*k+s2-3.5*S,y+dy*S*k-2*S,7*S,18*S*k,3*S); ctx.fill(); } });
    ctx.fillStyle="#7cc4f0"; const dx=x-4*S*k+Math.sin(t*1.5+1+ph)*2.5*S, dy=y-92*S*k-((t*6+ph)%8)*S; ctx.beginPath(); ctx.moveTo(dx,dy-4*S); ctx.quadraticCurveTo(dx+3.5*S,dy+1.5*S,dx,dy+2.5*S); ctx.quadraticCurveTo(dx-3.5*S,dy+1.5*S,dx,dy-4*S); ctx.fill(); }
  else if(sp==="pyr"){ const u=S*1.1*k, top=upright(x,y,u,t,ph,PYROLLE,g); if(g>.5) emberFlower(top[0],top[1],u,t,night); }
  else if(sp==="sar"){ const u=S*1.05*k;   // rampant : des tiges rouge sombre couchées sur la veine, des nœuds qui gardent la chaleur
    for(let n=0;n<4;n++){ const a=-Math.PI+.35+n*.8, len=(42+8*(n%2))*u, sw=Math.sin(t*.7+n+ph)*2*u, ex=x+Math.cos(a)*len, ey=y-8*u+Math.sin(a)*len*.35-(n===1||n===2?14*u:0);
      ctx.strokeStyle=n%2?"#5a2a22":"#6e3226"; ctx.lineWidth=3.2*u; ctx.lineCap="round"; ctx.beginPath(); ctx.moveTo(x,y-2*u); ctx.quadraticCurveTo((x+ex)/2,ey-12*u+sw,ex,ey); ctx.stroke();
      for(let q=1;q<=3;q++){ const f=q/3.3, nx=x+(ex-x)*f, ny=y-2*u+(ey-y)*f-Math.sin(f*Math.PI)*8*u, b=.5+.5*Math.sin(t*1.5+q+n);
        if(night) glow(nx,ny,9*u,"255,120,60",.3*b); ctx.fillStyle=rgb(mix([150,40,20],[255,150,60],b)); ctx.beginPath(); ctx.arc(nx,ny,(2+q*.6)*u,0,7); ctx.fill(); }
      leafC(ex,ey,a-.6,12*u,"#5b3b2e"); } }
  else if(sp==="fef"){ const u=S*1.1*k;   // des frondes longues, nervures d'argent, un mouvement ferme
    for(let n=0;n<5;n++){ const a=-Math.PI/2+(n-2)*.38+Math.sin(t*.5+n+ph)*.03, len=(70-Math.abs(n-2)*10)*u, ex=x+Math.cos(a)*len, ey=y+Math.sin(a)*len;
      ctx.strokeStyle="#4d6a52"; ctx.lineWidth=2.4*u; ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+Math.cos(a)*len*.5+(n-2)*4*u,y+Math.sin(a)*len*.55,ex,ey); ctx.stroke();
      for(let q=1;q<9;q++){ const f=q/9, px=x+(ex-x)*f, py=y+(ey-y)*f, l=(1-f*.7)*13*u; leafC(px,py,a-1.3,l,"#5f8a66",.3); leafC(px,py,a+1.3,l,"#6e9a74",.3); }
      ctx.strokeStyle=night?"rgba(200,230,255,.7)":"rgba(220,228,236,.8)"; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(ex,ey); ctx.stroke(); } }
  else if(sp==="ron"){ const u=S*1.1*k;   // des tiges épaisses entrelacées en arches, quelques excroissances minérales
    for(let n=0;n<3;n++){ const w=(22+n*8)*u, h=(38+n*12)*u, sx=x-w+n*4*u, sw=Math.sin(t*.4+n+ph)*1.5*u;
      ctx.strokeStyle=n%2?"#4a3a3a":"#5a4644"; ctx.lineWidth=(4.5-n)*u; ctx.lineCap="round"; ctx.beginPath(); ctx.moveTo(sx,y); ctx.bezierCurveTo(sx,y-h,sx+2*w,y-h+sw,sx+2*w,y); ctx.stroke();
      for(let q=1;q<6;q++){ const f=q/6, px=sx+2*w*f, py=y-h*.75*Math.sin(f*Math.PI); ctx.fillStyle="#8a8f98"; ctx.beginPath(); ctx.moveTo(px,py-3*u); ctx.lineTo(px+2.5*u,py); ctx.lineTo(px,py+2*u); ctx.lineTo(px-2.5*u,py); ctx.closePath(); ctx.fill(); } }
    leafC(x+6*u,y-50*u,-.6,14*u,"#5d7a4a"); leafC(x-10*u,y-40*u,-2.4,12*u,"#5d7a4a");
    ctx.fillStyle="#7a2a3a"; ctx.beginPath(); ctx.arc(x+12*u,y-46*u,4*u,0,7); ctx.fill(); }
  else if(sp==="myn"){ const u=S*1.1*k, lit=night>.45?1:.35+.3*night, bl=PLANT_BLOOM;   // Mycène lumineux : une touffe de chapeaux fins sur de longues tiges ; épanoui (dans le noir complet), plus haut, plus fourni, et ses spores montent en spirale
    const caps=bl?[[-14,66,-.12],[-5,86,.02],[5,74,.1],[14,56,.2],[-22,46,-.25],[22,40,.3],[-9,52,-.05],[10,94,.06]]:[[-14,58,-.12],[-5,74,.02],[5,64,.1],[14,48,.2],[-22,40,-.25]];
    if(bl) glow(x,y-56*u,58*u,"110,240,255",.18+.22*lit);
    caps.forEach(([dx,h,a],n)=>{ const sw=Math.sin(t*.9+n+ph)*2*u, tx=x+dx*u+Math.sin(a)*h*u*.3+sw, ty=y-h*u;
      ctx.strokeStyle="#e9efe6"; ctx.lineWidth=1.6*u; ctx.lineCap="round"; ctx.beginPath(); ctx.moveTo(x+dx*u*.4,y); ctx.quadraticCurveTo(x+dx*u*.8,y-h*u*.5,tx,ty); ctx.stroke();
      const r=(7+2*(n%2))*u*(bl&&n===7?1.25:1); glow(tx,ty,r*3.2,"110,240,255",.35*lit);
      ctx.fillStyle=rgb(mix([150,170,170],[150,245,255],lit)); ctx.beginPath(); ctx.moveTo(tx-r,ty+r*.35); ctx.quadraticCurveTo(tx-r*.95,ty-r*1.1,tx,ty-r*1.15); ctx.quadraticCurveTo(tx+r*.95,ty-r*1.1,tx+r,ty+r*.35); ctx.quadraticCurveTo(tx,ty+r*.05,tx-r,ty+r*.35); ctx.fill();
      ctx.strokeStyle=`rgba(255,255,255,${.4+.4*lit})`; ctx.lineWidth=.8*u; for(let q=-2;q<=2;q++){ ctx.beginPath(); ctx.moveTo(tx+q*r*.3,ty-r*.9+Math.abs(q)*r*.2); ctx.lineTo(tx+q*r*.42,ty+r*.25); ctx.stroke(); } });
    if(bl) for(let q=0;q<14;q++){ const k2=(t*.12+q/14)%1, a=k2*12+q, rr=(6+k2*22)*u;   // les spores qui montent en spirale
      ctx.fillStyle=`rgba(170,255,250,${(.8*Math.sin(k2*Math.PI))*(.4+.6*lit)})`; ctx.beginPath(); ctx.arc(x+Math.cos(a)*rr,y-(60+k2*70)*u,(1+1.2*(1-k2))*u,0,7); ctx.fill(); } }
  else if(sp==="cla"){ const u=S*1.1*k, lit=night>.45?1:.35+.3*night;   // Clavaire d'opale : des massues charnues qui se ramifient au sommet, nacrées, aux reflets qui changent
    const hue=q=>(t*18+q*55)%360;
    const club=(bx,by,a,len,w,d,n)=>{ const ex=bx+Math.cos(a)*len, ey=by+Math.sin(a)*len, mx=bx+Math.cos(a+.15)*len*.5, my=by+Math.sin(a+.15)*len*.5;
      const gr=ctx.createLinearGradient(bx,by,ex,ey); gr.addColorStop(0,"#f4efe8"); gr.addColorStop(.55,`hsl(${hue(n)},55%,${80+6*lit}%)`); gr.addColorStop(1,`hsl(${hue(n+1.5)},70%,${74+12*lit}%)`);
      const nx=-Math.sin(a), ny=Math.cos(a), w2=w*(d?1.05:1.15);   // un corps qui s'épaissit vers le haut, comme une massue
      ctx.fillStyle=gr; ctx.beginPath(); ctx.moveTo(bx+nx*w*.4,by+ny*w*.4); ctx.quadraticCurveTo(mx+nx*w*.55,my+ny*w*.55,ex+nx*w2*.55,ey+ny*w2*.55); ctx.arc(ex,ey,w2*.55,a+1.57,a-1.57,true); ctx.quadraticCurveTo(mx-nx*w*.55,my-ny*w*.55,bx-nx*w*.4,by-ny*w*.4); ctx.fill();
      ctx.strokeStyle="rgba(255,255,255,.55)"; ctx.lineWidth=.9*u; ctx.beginPath(); ctx.moveTo(bx+nx*w*.15,by+ny*w*.15); ctx.quadraticCurveTo(mx+nx*w*.25,my+ny*w*.25,ex+nx*w2*.2,ey+ny*w2*.2); ctx.stroke();   // le lustre nacré
      if(d<2&&len>10*u){ club(ex,ey,a-.42,len*.6,w*.78,d+1,n+1); club(ex,ey,a+.38,len*.55,w*.74,d+1,n+2); }
      else if(lit>.5){ glow(ex,ey,6*u,`${hsl2(hue(n+2))}`,.55*lit); ctx.fillStyle="rgba(255,255,255,.9)"; ctx.beginPath(); ctx.arc(ex+Math.cos(a)*w2*.3,ey+Math.sin(a)*w2*.3,1.1*u,0,7); ctx.fill(); } };
    ctx.fillStyle="#4f6b3e"; for(let q=0;q<7;q++){ ctx.beginPath(); ctx.ellipse(x+(q-3)*4*u,y-1*u,4*u,2.4*u,0,0,7); ctx.fill(); }   // un coussin de mousse
    glow(x,y-30*u,44*u,"210,180,255",.22*lit); ctx.lineCap="round";
    [[-11,-1.8,34,9.5],[2,-1.55,44,11],[13,-1.3,30,8.5],[-4,-2.0,24,7.5]].forEach(([dx,a,len,w],n)=>club(x+dx*u,y-1*u,a+Math.sin(t*.5+ph+n)*.03,len*u,w*u,0,n)); }
  else if(sp==="nen"){ const r=34*S*k; ctx.fillStyle="#5d9a52"; ctx.beginPath(); ctx.ellipse(x,y-4*S,r,r*.34,0,.25,Math.PI*2-.05); ctx.lineTo(x,y-4*S); ctx.closePath(); ctx.fill();
    ctx.strokeStyle="rgba(255,255,255,.25)"; ctx.lineWidth=1; ctx.beginPath(); ctx.ellipse(x,y-4*S,r*.7,r*.22,0,.3,Math.PI*1.9); ctx.stroke();
    if(g>.5) glow(x+5*S,y-18*S,30*S,"255,170,220",.1+.3*night);
    petals(x+5*S,y-16*S*k,12*S*k,"#f4a6c6","#f7c4d8",7,Math.sin(t*.5+ph)*.1); ctx.fillStyle="#ffd24a"; ctx.beginPath(); ctx.arc(x+5*S,y-16*S*k,4*S*k,0,7); ctx.fill(); }
}
// grammaire botanique : une plante dressée, paramétrée (h, tige [couleur, épaisseur, tortuosité], feuilles [n, longueur, largeur, couleur], pointes)
const PYROLLE={h:96,stem:["#5a3a2e",4,5],leaves:[6,30,.42,"#7a4a36"],tip:"#ff7a3a",sway:.6};
function upright(x,y,u,t,ph,P,g=1){
  const h=P.h*u*Math.max(.35,g), sw=Math.sin(t*P.sway+ph)*3*u, tor=P.stem[2], pts=[];
  for(let k=0;k<=8;k++){ const q=k/8; pts.push([x+sw*q*q+Math.sin(q*6+ph)*tor*u*q,y-h*q]); }
  ctx.strokeStyle=P.stem[0]; ctx.lineWidth=P.stem[1]*u; ctx.lineCap="round"; ctx.beginPath(); pts.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.stroke();
  const [n,len,w,col]=P.leaves;
  for(let k=0;k<n;k++){ const q=.25+.6*k/n, p=pts[Math.round(q*8)], s=k%2?1:-1, a=s>0?-.35:-2.8, L=len*u*(1-q*.3)*Math.max(.4,g);
    leafC(p[0],p[1],a,L,col,w); if(P.tip){ ctx.fillStyle=P.tip; ctx.beginPath(); ctx.arc(p[0]+Math.cos(a)*L*.92,p[1]+Math.sin(a)*L*.92,u*2.2,0,7); ctx.fill(); } }
  return pts[8]; }
// la fleur-braise de la Pyrolle : elle respire lentement ; de rares escarbilles ; un halo la nuit
function emberFlower(x,y,u,t,night){ const b=.5+.5*Math.sin(t*1.3);
  if(night>.45) glow(x,y,u*70,"255,120,60",.22+.12*b); glow(x,y,u*24,"255,170,80",.3+.2*b);
  for(let k=0;k<7;k++){ ctx.fillStyle=k%2?"#6a1f14":"#8c2a18"; ctx.save(); ctx.translate(x,y); ctx.rotate(k*.9+t*.05); ctx.beginPath(); ctx.ellipse(0,-u*9,u*5,u*10,0,0,7); ctx.fill(); ctx.restore(); }
  ctx.fillStyle=rgb(mix([255,120,40],[255,220,120],b)); ctx.beginPath(); ctx.arc(x,y,u*(6+1.5*b),0,7); ctx.fill();
  for(let k=0;k<3;k++){ const q=(t*.25+k/3)%1; if(hash(Math.floor(t*.25+k/3)*7+k)<.6) continue; ctx.fillStyle=`rgba(255,180,90,${1-q})`; ctx.beginPath(); ctx.arc(x+Math.sin(q*5+k)*u*8,y-q*u*55,u*1.4,0,7); ctx.fill(); } }
// sous les plantes : la terre tiédie autour des braises (sans bord), et l'ombre douce de la canopée que l'armature étend
function drawWarmth(L,t){
  if(C<LOD_C) return; const neon=L<.45, {c0,r0,c1,r1}=visRange();
  if((state.armure||0)>0){ const {x,y}=cellXY(idx(HUB[0],HUB[1])), R=(canopyR()+.5)*C, g=ctx.createRadialGradient(x+C,y+C,R*.3,x+C,y+C,R);
    g.addColorStop(0,neon?"rgba(40,80,70,.16)":"rgba(60,90,50,.1)"); g.addColorStop(1,"rgba(60,90,50,0)"); ctx.fillStyle=g; ctx.fillRect(x+C-R,y+C-R,2*R,2*R); }
  for(let r=Math.max(0,r0-3);r<=Math.min(ROWS-1,r1+3);r++) for(let c=Math.max(0,c0-3);c<=Math.min(COLS-1,c1+3);c++){ const q=state.grid[idx(c,r)];
    if(!q||q.t!=="p"||q.g<1||q.meta||!SPECIES[q.sp].heat) continue; const x=GX+(c+.5)*C, y=GY+(r+.7)*C, R=C*((SPECIES[q.sp].hr||HEAT_R)+.6)*Math.max(.6,SPECIES[q.sp].heat), b=.85+.15*Math.sin(t*1.3+c);
    const g=ctx.createRadialGradient(x,y,0,x,y,R); g.addColorStop(0,neon?`rgba(255,110,60,${.2*b})`:`rgba(214,120,60,${.16*b})`); g.addColorStop(1,"rgba(214,120,60,0)"); ctx.fillStyle=g; ctx.fillRect(x-R,y-R,2*R,2*R); }
  for(let r=r0;r<=r1;r++) for(let c=c0;c<=c1;c++){ const j=idx(c,r), v=VHEAT[j]; if(!v||state.fog[j]) continue;   // la chaleur qui suit les lianes du Sarment : un lavis tiède, et des braises sur la liane elle-même
    const x=GX+(c+.5)*C, y=GY+(r+.5)*C, b=.8+.2*Math.sin(t*1.5+c*.7+r); glow(x,y,C*.8,neon?"255,120,60":"230,120,50",(neon?.26:.2)*v/VINE_HEAT*b);
    const q=state.grid[j]; if(q&&q.t==="b"&&v>=VINE_HEAT&&hash(j*7)<.8){ ctx.fillStyle=`rgba(255,${150+60*b|0},80,${.5+.3*Math.sin(t*2+j)})`; ctx.beginPath(); ctx.arc(x+(hash(j*3)-.5)*C*.4,y+(hash(j*5)-.5)*C*.3,Math.max(1,C*.03),0,7); ctx.fill(); } }
}
// une plante qui assemble : tige renflée, feuilles, et une couronne à l'image de ce qu'elle fait
// les plantes qui assemblent : chacune sa silhouette (1.22). o : {cx, by (le pied), u (l'unité), t, L, night, v (nourrie), pulse, sw, bl (épanouie), sleep}
const ASM_BODY={
  verre(o){ const {cx,by,u,t,sw,bl,v,pulse}=o;   // Souffleuse de verre : une tige creuse en canne de souffleur, une bulle au bout, et des bulles qui s'envolent
    [[-.5,16],[.35,13],[-.15,11]].forEach(([a,l])=>leafC(cx-2*u,by,-1.57+a,l*u,"#7fae8a",.22));
    const tx=cx+20*u+sw, ty=by-70*u, path=()=>{ ctx.beginPath(); ctx.moveTo(cx-2*u,by); ctx.bezierCurveTo(cx-10*u,by-40*u,cx+2*u,by-76*u,tx,ty); };
    path(); ctx.strokeStyle="#5f9c8c"; ctx.lineWidth=4.2*u; ctx.lineCap="round"; ctx.stroke(); path(); ctx.strokeStyle="rgba(220,255,250,.55)"; ctx.lineWidth=1.2*u; ctx.stroke();
    const b=(8+6*v+1.5*pulse)*u, bx=tx+b*.8, byy=ty+b*.15; ctx.fillStyle="rgba(191,240,238,.4)"; ctx.strokeStyle="#7fd0cc"; ctx.lineWidth=1.3*u; ctx.beginPath(); ctx.arc(bx,byy,b,0,7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle="rgba(255,255,255,.8)"; ctx.lineWidth=1.2*u; ctx.beginPath(); ctx.arc(bx,byy,b*.7,3.6,4.4); ctx.stroke();
    for(let q=0;q<3;q++){ const k=(t*.13+q/3)%1, r=(2.5+2*(1-k))*u*bl; ctx.globalAlpha=Math.sin(k*Math.PI)*.8; ctx.strokeStyle="#9fe0dc"; ctx.lineWidth=.9*u; ctx.beginPath(); ctx.arc(bx+(6+k*10)*u+Math.sin(t+q)*3*u,byy-b-k*48*u,r,0,7); ctx.stroke(); } ctx.globalAlpha=1; },
  resine(o){ const {cx,by,u,t,sw,v}=o;   // Résinière : un petit conifère, des larmes d'ambre qui glissent le long du tronc
    ctx.fillStyle="#7a5230"; ctx.beginPath(); ctx.moveTo(cx-4.5*u,by); ctx.lineTo(cx-1.5*u,by-66*u); ctx.lineTo(cx+1.5*u,by-66*u); ctx.lineTo(cx+4.5*u,by); ctx.fill();
    [[18,30,"#3f7a4a"],[34,24,"#4a8a52"],[49,18,"#579a5c"],[62,11,"#62a866"]].forEach(([h,w,c2],k)=>{ const s2=sw*(k+1)*.3; ctx.fillStyle=c2; ctx.beginPath(); ctx.moveTo(cx+s2,by-(h+18)*u); ctx.lineTo(cx+w*u+s2,by-h*u+2*u); ctx.quadraticCurveTo(cx+s2,by-(h-5)*u,cx-w*u+s2,by-h*u+2*u); ctx.fill(); });
    const drop=(x0,y0,r)=>{ ctx.fillStyle="#e0a040"; ctx.beginPath(); ctx.moveTo(x0,y0-r*1.6); ctx.quadraticCurveTo(x0+r,y0,x0,y0+r); ctx.quadraticCurveTo(x0-r,y0,x0,y0-r*1.6); ctx.fill(); ctx.fillStyle="rgba(255,255,255,.6)"; ctx.beginPath(); ctx.arc(x0-r*.3,y0-r*.2,r*.3,0,7); ctx.fill(); };
    for(let q=0;q<2;q++){ const k=(t*.06+q*.5)%1; drop(cx+(q?1.8:-1.8)*u,by-56*u+k*44*u,(1.8+.8*v)*u); }
    drop(cx+29*u+sw*.3,by-12*u+((t*.2)%1)*3*u,(2+2*v)*u); },
  nectar(o){ const {cx,by,u,t,sw,bl,v}=o;   // Nectarine : un grand calice en coupe, plein de nectar ; une abeille tourne autour
    const [hx,hy]=stem(cx,by,60*u,sw,"#4f8a4a",3); leafC(cx,by-16*u,-2.7,24*u,"#6fb35f",.4); leafC(cx,by-30*u,-.4,22*u,"#7cc46a",.4);
    const w=15*u*bl, top=hy-16*u*bl, gr=ctx.createLinearGradient(0,top,0,hy+4*u); gr.addColorStop(0,"#ffb6dc"); gr.addColorStop(1,"#d9579a");
    ctx.fillStyle=gr; ctx.beginPath(); ctx.moveTo(hx-w,top); ctx.bezierCurveTo(hx-w*.9,hy-2*u,hx-4*u,hy+4*u,hx,hy+4*u); ctx.bezierCurveTo(hx+4*u,hy+4*u,hx+w*.9,hy-2*u,hx+w,top); ctx.fill();
    ctx.fillStyle="#ffd6ea"; ctx.beginPath(); ctx.ellipse(hx,top,w,3.8*u,0,0,7); ctx.fill(); ctx.fillStyle=`rgba(255,110,180,${.6+.3*v})`; ctx.beginPath(); ctx.ellipse(hx,top+.8*u,w*.82,2.6*u,0,0,7); ctx.fill();
    ctx.fillStyle="rgba(255,255,255,.8)"; ctx.beginPath(); ctx.ellipse(hx-w*.35,top,w*.18,.8*u,0,0,7); ctx.fill();
    const dk=(t*.35)%1; ctx.fillStyle="#ff6fb0"; ctx.beginPath(); ctx.arc(hx+w*.95,top+2*u+dk*10*u,(1.2+v)*u*(1-dk*.4),0,7); ctx.fill();   // une goutte qui déborde
    const a=t*1.6, bx=hx+Math.cos(a)*22*u, bz=top-8*u+Math.sin(a*2)*5*u;   // l'abeille
    ctx.fillStyle="rgba(255,255,255,.75)"; ctx.beginPath(); ctx.ellipse(bx-1*u,bz-3*u,2.6*u,1.6*u,-.5+Math.sin(t*40)*.4,0,7); ctx.ellipse(bx+1*u,bz-3*u,2.6*u,1.6*u,.5-Math.sin(t*40)*.4,0,7); ctx.fill();
    ctx.fillStyle="#f2c94c"; ctx.beginPath(); ctx.ellipse(bx,bz,3.4*u,2.3*u,0,0,7); ctx.fill(); ctx.fillStyle="#3b2a1c"; ctx.fillRect(bx-.8*u,bz-2.2*u,1.2*u,4.4*u); },
  aurore(o){ ASM_BRUSH(o,false); }, aurore_e(o){ ASM_BRUSH(o,true); },
  cristal(o){ const {cx,by,u,t,bl,v,night}=o;   // Joaillière : une rosette charnue qui berce un cristal taillé
    for(let q=0;q<9;q++){ const a=-Math.PI+.15+q*(Math.PI-.3)/8, l=(16+6*Math.sin(q*1.7))*u, ex=cx+Math.cos(a)*l, ey=by-6*u+Math.sin(a)*l*.7;
      ctx.fillStyle=q%2?"#7fae9a":"#94c2ae"; ctx.beginPath(); ctx.moveTo(cx+Math.cos(a+1.4)*4*u,by-6*u); ctx.quadraticCurveTo(cx+Math.cos(a+.3)*l*.7,by-6*u+Math.sin(a+.3)*l*.5,ex,ey); ctx.quadraticCurveTo(cx+Math.cos(a-.3)*l*.7,by-6*u+Math.sin(a-.3)*l*.5,cx+Math.cos(a-1.4)*4*u,by-6*u); ctx.fill();
      ctx.fillStyle="rgba(230,140,170,.6)"; ctx.beginPath(); ctx.arc(ex,ey,1.2*u,0,7); ctx.fill(); }
    const ch=(16+8*v)*u*bl; glow(cx,by-14*u-ch*.5,ch*1.3,"220,250,255",.2+.3*night); prismC(cx-7*u,by-10*u,4.5*u,ch*.6,"#d8f0ff"); prismC(cx+7*u,by-10*u,4*u,ch*.5,"#d8f0ff"); prismC(cx,by-12*u,7*u,ch,"#eefcff");
    const tw=(t*.7)%1; if(tw<.25){ ctx.fillStyle=`rgba(255,255,255,${1-tw*4})`; ctx.beginPath(); ctx.arc(cx+2*u,by-12*u-ch*.8,2*u*(1+tw*4),0,7); ctx.fill(); } },
  eaulum(o){ const {cx,by,u,t,sw,bl,v}=o;   // Noctiluque : trois tiges de roseau portent une coupe de feuille pleine d'eau étoilée, qui goutte
    [[-6,52],[0,58],[6,50]].forEach(([dx,h])=>{ ctx.strokeStyle="#4f8a6a"; ctx.lineWidth=2*u; ctx.beginPath(); ctx.moveTo(cx+dx*u,by); ctx.quadraticCurveTo(cx+dx*.5*u,by-h*.5*u,cx+sw,by-54*u); ctx.stroke(); });
    const hx=cx+sw, hy=by-56*u, w=20*u*bl; ctx.fillStyle="#2f6a6a"; ctx.beginPath(); ctx.moveTo(hx-w,hy-6*u); ctx.quadraticCurveTo(hx,hy+12*u,hx+w,hy-6*u); ctx.closePath(); ctx.fill();
    glow(hx,hy-6*u,w*1.4,"80,230,255",.3+.3*v); ctx.fillStyle="rgba(80,220,255,.9)"; ctx.beginPath(); ctx.ellipse(hx,hy-6*u,w*.92,3.6*u,0,0,7); ctx.fill();
    for(let q=0;q<6;q++){ const tw=.5+.5*Math.sin(t*3+q*1.7); ctx.fillStyle=`rgba(255,255,255,${tw})`; ctx.beginPath(); ctx.arc(hx+(q-2.5)*w*.3,hy-6*u+Math.sin(q*2)*1.5*u,1.2*u,0,7); ctx.fill(); }
    const dk=(t*.4)%1; ctx.fillStyle=`rgba(120,240,255,${1-dk})`; ctx.beginPath(); ctx.arc(hx+w*.9,hy-4*u+dk*40*u,1.6*u,0,7); ctx.fill(); },
  ambrin(o){ const {cx,by,u,t,sw,bl,v,pulse}=o;   // Ambrelle : une ombrelle de feuilles brunes, et des gouttes d'ambre qui pendent à son bord
    ctx.strokeStyle="#6a4a30"; ctx.lineWidth=2.6*u; ctx.beginPath(); ctx.moveTo(cx,by); ctx.lineTo(cx+sw,by-62*u); ctx.stroke();
    const hx=cx+sw, hy=by-62*u, R=24*u*bl; ctx.fillStyle="#8c3f22"; ctx.beginPath(); ctx.moveTo(hx-R,hy+6*u); for(let q=0;q<=6;q++){ const px=hx-R+q*R/3; ctx.quadraticCurveTo(px-R/6,hy+10*u,px,hy+6*u); } ctx.quadraticCurveTo(hx,hy-R*.95,hx-R,hy+6*u); ctx.fill();
    ctx.strokeStyle="rgba(255,200,150,.35)"; ctx.lineWidth=1*u; for(let q=-2;q<=2;q++){ ctx.beginPath(); ctx.moveTo(hx,hy-R*.45); ctx.quadraticCurveTo(hx+q*R*.3,hy-R*.2,hx+q*R*.4,hy+7*u); ctx.stroke(); }
    [-.7,0,.7].forEach((f2,q)=>{ const dx=hx+f2*R, l=(6+4*Math.abs(f2))*u+Math.sin(t*1.3+q)*u, dy=hy+7*u+l, r=(3.2+2*v)*u;   // les gouttes d'ambre
      ctx.strokeStyle="rgba(120,70,30,.7)"; ctx.lineWidth=.7*u; ctx.beginPath(); ctx.moveTo(dx,hy+7*u); ctx.lineTo(dx,dy-r); ctx.stroke(); glow(dx,dy,r*3,"255,170,60",.35+.2*pulse);
      const g2=ctx.createRadialGradient(dx-r*.3,dy-r*.3,0,dx,dy,r*1.3); g2.addColorStop(0,"#fff0b0"); g2.addColorStop(.5,"#ffb347"); g2.addColorStop(1,"#b8621a"); ctx.fillStyle=g2;
      ctx.beginPath(); ctx.moveTo(dx,dy-r*1.6); ctx.quadraticCurveTo(dx+r*1.1,dy,dx,dy+r); ctx.quadraticCurveTo(dx-r*1.1,dy,dx,dy-r*1.6); ctx.fill(); }); },
  lune(o){ const {cx,by,u,t,sw,bl,v,pulse}=o;   // Souffleuse de lune : une tige fine qui se recourbe en berceau, une lune dedans
    const hx=cx+sw, mx=hx+5*u, my=by-74*u+Math.sin(t*.8)*1.5*u, R=11*u*bl;
    ctx.strokeStyle="#6a8a78"; ctx.lineWidth=2*u; ctx.lineCap="round"; ctx.beginPath(); ctx.moveTo(cx,by); ctx.bezierCurveTo(cx-6*u,by-30*u,hx-10*u,by-50*u,mx-R*1.15,my+R*.4); ctx.quadraticCurveTo(mx,my+R*1.7,mx+R*1.25,my+R*.2); ctx.stroke();   // le berceau
    leafC(cx-2*u,by-14*u,-2.6,18*u,"#7a9a88",.35); leafC(cx-3*u,by-28*u,-.5,15*u,"#86a894",.35);
    glow(mx,my,R*2.6,"200,220,255",.4+.2*pulse); const g2=ctx.createRadialGradient(mx-R*.3,my-R*.3,1,mx,my,R); g2.addColorStop(0,"#ffffff"); g2.addColorStop(1,"#a8c0f0"); ctx.fillStyle=g2; ctx.beginPath(); ctx.arc(mx,my,R,0,7); ctx.fill();
    ctx.fillStyle="rgba(120,140,200,.35)"; ctx.beginPath(); ctx.arc(mx+R*.3,my+R*.2,R*.22,0,7); ctx.arc(mx-R*.3,my+R*.35,R*.14,0,7); ctx.arc(mx-R*.1,my-R*.35,R*.12,0,7); ctx.fill();
    ctx.strokeStyle="#6a8a78"; ctx.lineWidth=1*u; for(const s2 of [-1,1]){ ctx.beginPath(); for(let q=0;q<=14;q++){ const p=q/14, a=p*9, r=(1-p)*5*u; const px=mx+s2*(R*1.25+p*4*u)+Math.cos(a)*r, py=my-R*.2-p*10*u+Math.sin(a)*r; q?ctx.lineTo(px,py):ctx.moveTo(px,py); } ctx.stroke(); } },
  graine(o){ const {cx,by,u,t,bl,v,night}=o;   // Tisseuse de crépuscule : deux tiges, l'une de nuit, l'autre de jour, tressées ; au sommet, la graine qu'elles tissent tourne lentement
    for(let s2=0;s2<2;s2++){ ctx.strokeStyle=s2?"#d8a640":"#5a4a8a"; ctx.lineWidth=2.6*u; ctx.lineCap="round"; ctx.beginPath();
      for(let q=0;q<=30;q++){ const p=q/30, yy=by-p*66*u, xx=cx+Math.sin(p*9+s2*Math.PI+t*.25)*(4+3*p)*u; q?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy); } ctx.stroke(); }
    leafC(cx,by-10*u,-2.7,16*u,"#6a5a9a",.35); leafC(cx,by-18*u,-.4,16*u,"#c8a050",.35);
    const sx=cx, sy=by-76*u, r=7*u*bl, rot=Math.cos(t*.7); glow(sx,sy,r*2.6,night>.45?"160,140,255":"255,210,120",.35+.25*v);
    ctx.save(); ctx.translate(sx,sy); ctx.scale(Math.max(.25,Math.abs(rot)),1); ctx.beginPath(); ctx.ellipse(0,0,r*.75,r,0,0,7); ctx.clip();
    ctx.fillStyle=rot>0?"#3c3458":"#e8b04a"; ctx.fillRect(-r,-r,r,2*r); ctx.fillStyle=rot>0?"#e8b04a":"#3c3458"; ctx.fillRect(0,-r,r,2*r); ctx.restore();
    ctx.strokeStyle="rgba(232,176,74,.7)"; ctx.lineWidth=.7*u; ctx.beginPath(); for(let q=0;q<=40;q++){ const a=q/40*6.283*2+t, rr=r*1.25+Math.sin(q*.6)*u; const px=sx+Math.cos(a)*rr, py=sy+Math.sin(a)*rr*.45; q?ctx.lineTo(px,py):ctx.moveTo(px,py); } ctx.stroke(); }   // le fil qu'elle enroule
};
// les deux Peintres d'aube : des pinceaux au bout de tiges ; la nuit, elles peignent un petit arc ; le jour, elles dorment, pinceaux repliés
function ASM_BRUSH(o,star){ const {cx,by,u,t,sw,bl,v,sleep}=o, pal=star?["#3a3a8a","#5a3a9a","#2a5a9a","#4a3a7a","#3a4aa0"]:["#ff6f91","#ffb347","#ffd94a","#8f7bff","#5fc0ff"];
  const tips=[];
  [-.62,-.32,0,.3,.6].forEach((a,q)=>{ const l=(50+10*Math.cos(q*2))*u, ang=-Math.PI/2+a*(sleep?.6:1)+Math.sin(t*.8+q)*.04, tx=cx+sw+Math.cos(ang)*l, ty=by+Math.sin(ang)*l;
    ctx.strokeStyle="#5f8a4a"; ctx.lineWidth=1.8*u; ctx.beginPath(); ctx.moveTo(cx,by); ctx.quadraticCurveTo(cx+Math.cos(ang)*l*.4,by+Math.sin(ang)*l*.6,tx,ty); ctx.stroke(); tips.push([tx,ty,ang,q]); });
  leafC(cx,by-8*u,-2.7,18*u,"#6fb35f",.35); leafC(cx,by-14*u,-.45,16*u,"#7cc46a",.35);
  for(const [tx,ty,ang,q] of tips){ ctx.save(); ctx.translate(tx,ty); ctx.rotate(ang+Math.PI/2); const c2=pal[q];   // le pinceau : un manchon, et une touffe de poils trempée de couleur
    ctx.fillStyle="#b8a890"; ctx.fillRect(-1.6*u,0,3.2*u,4*u); ctx.globalAlpha=sleep?.45:1;
    for(let k=-1;k<=1;k++){ ctx.fillStyle=k?c2:rgb(mix(hexRgb(c2),[255,255,255],.25)); ctx.beginPath(); ctx.ellipse(k*1.4*u,-4*u*bl,1.8*u,(sleep?4:6)*u*bl,k*.15,0,7); ctx.fill(); }
    if(star&&!sleep){ ctx.fillStyle="#fff8c0"; for(let k=0;k<3;k++){ const tw=.5+.5*Math.sin(t*3+k*2+q); ctx.globalAlpha=tw; ctx.beginPath(); ctx.arc((k-1)*1.5*u,-(3+k*2.5)*u,.8*u,0,7); ctx.fill(); } }
    ctx.restore(); ctx.globalAlpha=1; }
  if(sleep){ if(C>=30){ ctx.fillStyle="rgba(90,70,120,.7)"; ctx.font=`italic ${Math.round(C*.16)}px Georgia,serif`; ctx.textAlign="center"; ctx.fillText("z",cx+16*u+Math.sin(t)*2,by-66*u-((t*6)%10)*u); } return; }
  const ax=cx+sw, ay=by-54*u;   // l'arc qu'elles peignent
  if(star){ for(let q=0;q<16;q++){ const a=Math.PI+q/15*Math.PI, tw=.4+.6*Math.sin(t*2.5+q); ctx.fillStyle=`rgba(255,248,200,${tw*(.4+.5*v)})`; ctx.beginPath(); ctx.arc(ax+Math.cos(a)*24*u,ay+Math.sin(a)*24*u,1.3*u,0,7); ctx.fill(); } }
  else { ctx.lineWidth=2.4*u; ctx.lineCap="butt"; ["#ff6f91","#ffc94a","#5fd98a","#6a9cff"].forEach((c2,k)=>{ ctx.strokeStyle=c2; ctx.globalAlpha=.35+.45*v; ctx.beginPath(); ctx.arc(ax,ay,(26-k*2.6)*u,Math.PI*1.08,Math.PI*1.92); ctx.stroke(); }); ctx.globalAlpha=1; } }
function drawAsmPlant(c,x,y,L,t,i){
  const oldS=S; S=C/150; const u=S*1.1, cx=x+C/2, by=y+C*.86, night=1-L, v=c.v||0, col=(ASM_PLANT[c.rec]||{}).c||"#ccc", pulse=v*(.5+.5*Math.sin(t*(2+2*v)));   // v : comme elle est nourrie
  ctx.fillStyle=rgb(mix([40,28,24],[120,86,60],L)); ctx.beginPath(); ctx.ellipse(cx,by,C*.3,C*.08,0,0,7); ctx.fill();   // sa motte
  glow(cx,by-46*u,44*u*(.6+.5*v),hexRgb(col).join(","),(.08+.22*night)*(.4+.6*v)+.15*pulse);
  const o={cx,by,u,t,L,night,v,pulse,sw:Math.sin(t*1.1+i)*2*S,bl:.72+.28*v,sleep:!!c.rec&&recOut(c.rec)==="aurore"&&L>.55};
  (ASM_BODY[c.rec]||ASM_BODY.cristal)(o);
  // ce qui la nourrit se voit : à son pied, un bourgeon par matière de sa recette, qui gonfle et prend sa couleur à mesure qu'elle en est nourrie
  if(MREC[c.rec]){ Object.keys(MREC[c.rec].in).forEach((k,q)=>{ const f=(c.feed&&c.feed[k])||0, s2=q%2?1:-1, bx=cx+s2*(17+4*q)*u, byy=by-(5+5*q)*u, r=(2.4+3*f)*u;
      ctx.strokeStyle="#4f8a4a"; ctx.lineWidth=1.4*u; ctx.beginPath(); ctx.moveTo(cx+s2*5*u,by); ctx.quadraticCurveTo(cx+s2*12*u,by-1*u,bx,byy+r); ctx.stroke();
      ctx.fillStyle=rgb(mix(hexRgb("#8fbf6a"),hexRgb(ITEMS[k].c),Math.min(1,f*1.6))); ctx.beginPath(); ctx.ellipse(bx,byy,r*.85,r,s2*.4,0,7); ctx.fill();
      if(f>.3){ ctx.fillStyle=`rgba(255,255,255,${.5*f})`; ctx.beginPath(); ctx.arc(bx-r*.25,byy-r*.3,r*.3,0,7); ctx.fill(); } }); }
  S=oldS;
  if(MREC[c.rec]) progressBar(x,y,Math.min(1,(c.prog||0)/MREC[c.rec].time),ITEMS[recOut(c.rec)].c);
  drawSleepZ(c,x,y,t,i|0);
  if(c.out&&(c.ow||0)>2){ ctx.globalAlpha=.6+.4*Math.sin(t*5); drawItem(c.out,x+C*.82,y+C*.18,L,C*.1); ctx.globalAlpha=1; }
}
// anneau de métamorphose : il se remplit sur les deux temps ; un « ! » quand la forme attend d'être choisie
function drawMetaRing(c,x,y,t,L){
  const cx=x+C*.8, cy=y+C*.2, r=C*.13;
  if(c.choose){ ctx.fillStyle="#d9577a"; ctx.beginPath(); ctx.arc(cx,cy,r*(1+.12*Math.sin(t*4)),0,7); ctx.fill(); if(C>=22){ ctx.fillStyle="#fff"; ctx.font=`bold ${Math.round(r*1.4)}px Georgia,serif`; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText("!",cx,cy+1); ctx.textBaseline="alphabetic"; } return; }
  if(c.g<1) return;
  const f=Math.min(1,(c.meta.st+c.meta.t/metaDur(c))/2), col=c.meta.to?(ASM_PLANT[c.meta.to]||{}).c:META_TINT[c.meta.k];
  progressBar(x,y,f,col||"#9ad07a"); if(C<26) return;
  ctx.save(); ctx.fillStyle=L>.5?"rgba(255,250,235,.85)":"rgba(10,20,35,.75)"; ctx.beginPath(); ctx.arc(cx,cy,r,0,7); ctx.fill();
  ctx.lineWidth=Math.max(2,C*.03); ctx.lineCap="round"; ctx.strokeStyle="rgba(0,0,0,.18)"; ctx.beginPath(); ctx.arc(cx,cy,r,0,7); ctx.stroke();
  ctx.strokeStyle=col||"#9ad07a"; ctx.beginPath(); ctx.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+f*Math.PI*2); ctx.stroke();
  ctx.fillStyle=L>.5?"rgba(60,45,30,.9)":"rgba(200,240,255,.95)"; ctx.font=`bold ${Math.round(r*1.1)}px Georgia,serif`; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText(String(c.meta.st+1),cx,cy+1); ctx.textBaseline="alphabetic";
  ctx.restore();
}
// chaque machine a sa couleur et sa silhouette, pour qu'on les reconnaisse d'un coup d'œil :
// distillerie (alambic de cuivre), assembleur (engrenage), four (briques et feu), raffinerie (cuve et colonne), atelier (établi et lampe)
const MACH_LOOK={dist:{b:[[32,22,52],[128,100,160]],neon:"#c9a6ff"},asm:{b:[[18,40,52],[96,150,150]],neon:"#4ff"},four:{b:[[52,22,18],[178,96,72]],neon:"#ff8a5a"},
  raff:{b:[[24,28,38],[112,122,140]],neon:"#9fb8ff"},atel:{b:[[44,32,20],[176,140,96]],neon:"#ffd27a"}};
function drawMachine(c,x,y,L,t){ drawAsmPlant(c,x,y,L,t,(x+y)*.013); }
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

// ---------- le bulbe d'argile (1.15, repris du prototype de la vitrine) : vide, à moitié, plein, en train de rendre ----------
function drawBulb(x,gy,u,f,give,t,L){ const night=L<.5, full=f>.95, pulse=full?.5+.5*Math.sin(t*1.6):0;
  const rx=u*(16+24*f)*(1+.03*pulse), ry=u*(13+21*f)*(1+.04*pulse)*(1-(give?.05*Math.abs(Math.sin(t*3)):0));
  ctx.save(); ctx.fillStyle=night?"rgba(0,0,0,.35)":"rgba(70,46,24,.2)"; ctx.beginPath(); ctx.ellipse(x+rx*.15,gy+u*4,rx*1.15,u*6,0,0,7); ctx.fill();
  const g=ctx.createRadialGradient(x-rx*.35,gy-ry*.9,rx*.1,x,gy-ry*.4,rx*1.2); g.addColorStop(0,night?"#9a6c58":"#e6b27c"); g.addColorStop(1,night?"#4a2e26":"#a8603a"); ctx.fillStyle=g;
  const cy=gy-ry*.45; ctx.beginPath(); ctx.moveTo(x,cy-ry*1.05); ctx.bezierCurveTo(x+rx*1.05,cy-ry*.95,x+rx*1.1,cy+ry*.7,x,cy+ry*.6); ctx.bezierCurveTo(x-rx*1.1,cy+ry*.7,x-rx*1.05,cy-ry*.95,x,cy-ry*1.05); ctx.fill(); ctx.clip();
  ctx.strokeStyle="rgba(70,36,20,.35)"; ctx.lineWidth=u*.8; const folds=Math.round(6*(1-f)); for(let k=0;k<folds;k++){ const yy=cy-ry*.6+k*ry*.22; ctx.beginPath(); ctx.moveTo(x-rx,yy); ctx.quadraticCurveTo(x,yy+ry*.14*(k%2?1:-1),x+rx,yy); ctx.stroke(); }
  ctx.strokeStyle="rgba(255,240,220,.35)"; ctx.lineWidth=u; for(let k=-1;k<=1;k++){ ctx.beginPath(); ctx.moveTo(x+k*rx*.45,cy-ry*.95); ctx.quadraticCurveTo(x+k*rx*.75,cy,x+k*rx*.4,cy+ry*.55); ctx.stroke(); }
  if(f>.05) for(let k=0;k<Math.round(10*f);k++){ const a=hash(k)*6.28, r=Math.sqrt(hash(k+5))*rx*.55; glow(x+Math.cos(a)*r,cy+Math.sin(a)*r*.6,u*7,"255,217,74",.35*f); }
  ctx.restore(); const top=cy-ry*1.02, open=.4+.6*f;
  [[-2.5,30,"#7a8f3c"],[-.6,33,"#6e8a3a"],[-1.6,26,"#8da04a"]].forEach(([a,l,c],k)=>leafC(x,top,a+Math.sin(t*.9+k)*.05+(k===2?0:(a<-1.5?-1:1)*(1-open)*.4),l*u*(.7+.4*f),c,.42));
  if(give){ const q=(t*.8)%1; glow(x+rx*1.1+q*u*40,cy-q*u*14,u*10,"255,217,74",.6*(1-q)); } }
function drawTuber(c,x,y,L,t,i){ const n=bulbN(c), f=Math.min(1,n/BULB_CAP), give=simT-(c.gv||-9)<1.6;
  if(c.glow) glow(x+C/2,y+C*.6,C*.6,"220,245,255",.45+.15*Math.sin(t*2+i));   // photophore : il rend la lumière captée
  else if((c.ph||0)>0) glow(x+C/2,y+C*.62,C*(.12+.25*c.ph/PH_CAP),"255,240,190",.3);
  drawBulb(x+C/2,y+C*.8,C/120,f,give,t,L);
  bulbKinds(c).forEach((k,m,a)=>{ const col=hexRgb(ITEMS[k].c).join(","), w=c.q[k]/BULB_CAP, dx=a.length>1?(m/(a.length-1)-.5)*C*.22:0;   // il luit de chaque matière qu'il garde
    glow(x+C/2+dx,y+C*.62,C*(.12+.2*w),col,.25+.3*w); });
  ctx.fillStyle="rgba(120,80,45,.35)"; ctx.beginPath(); ctx.ellipse(x+C/2,y+C*.84,C*.3,C*.07,0,0,7); ctx.fill(); }
// la Potière : des feuilles larges et des petites boules d'argile qui sèchent dessus, et une coupe de terre à son pied
function drawPotiere(g,x,y,t,ph,L){ const k=Math.max(.35,g), u=S*1.05*k, sw=Math.sin(t*.9+ph)*2*u;
  ctx.fillStyle="#b46a3c"; ctx.beginPath(); ctx.moveTo(x-14*u,y-2*u); ctx.quadraticCurveTo(x-16*u,y-16*u,x-9*u,y-18*u); ctx.lineTo(x+9*u,y-18*u); ctx.quadraticCurveTo(x+16*u,y-16*u,x+14*u,y-2*u); ctx.closePath(); ctx.fill();
  ctx.strokeStyle="#7a3f22"; ctx.lineWidth=1.4*u; ctx.stroke(); ctx.fillStyle="#d79a6a"; ctx.beginPath(); ctx.ellipse(x,y-18*u,9*u,2.6*u,0,0,7); ctx.fill();
  const [hx,hy]=stem(x,y-17*u,48*u,sw,"#6a8a4a",2.6);
  [[-2.6,24],[-.5,22],[-2.1,18],[-1.0,17]].forEach(([a,l],n)=>{ const by=y-17*u-(12+n*8)*u; leafC(x+sw*(.3+n*.15),by,a,l*u,n%2?"#7a9a52":"#6e8e4c",.45);
    if(g>.6){ const bx=x+sw*(.3+n*.15)+Math.cos(a)*l*u*.6, byy=by+Math.sin(a)*l*u*.6-2*u; ctx.fillStyle=n%2?"#c8804e":"#b8703e"; ctx.beginPath(); ctx.arc(bx,byy,2.6*u,0,7); ctx.fill(); } });
  ctx.fillStyle="#c8804e"; ctx.beginPath(); ctx.arc(hx,hy,5*u,0,7); ctx.fill(); ctx.fillStyle="rgba(255,230,200,.5)"; ctx.beginPath(); ctx.arc(hx-1.5*u,hy-1.5*u,1.6*u,0,7); ctx.fill(); }
// une plante à qui son milieu ne convient pas : un petit « z » qui monte, de la couleur de ce qui lui manque
// la lanterne vivante (une case à part : elle ne récolte rien)
function drawLanternCell(c,x,y,L,t,i){ const oldS=S; S=C/150; LAN_OIL=c.oil||0; drawForm("lan",1,x+C/2,y+C*.86,t,i*1.7,L); LAN_OIL=1; S=oldS; }
// une plante épanouie : quelques étincelles qui montent doucement
function drawBloomMark(c,x,y,t,i){ if(c.sp==="prim") return; if((c.pp||0)>4&&C>=24){ const f=Math.min(1,c.pp/PERLE_T), px=x+C*.68, py=y+C*.84;   // la perle d'ombre qui mûrit à son pied
    if(f>=1) glow(px,py,C*.16,"150,255,230",.35+.2*Math.sin(t*2+i)); drawItem("perle",px,py,0,C*.085*(.5+.5*f)); }
  if(c.lz!==3||c.g<1||C<24) return; for(let q=0;q<3;q++){ const k=(t*.25+q/3+hash(i+q))%1; ctx.fillStyle=`rgba(255,248,200,${.7*Math.sin(k*Math.PI)})`; ctx.beginPath(); ctx.arc(x+C*(.25+.5*hash(i*7+q)),y+C*(.7-.6*k),Math.max(1,C*.022),0,7); ctx.fill(); } }
function drawSleepZ(c,x,y,t,i){ if(!c) return; drawBloomMark(c,x,y,t,i); const lz0=c&&c.lz===0; if(!c||!(c.miss||lz0)||C<24) return; const col=ENV_COL[lz0?"lux":c.miss[0]]||[200,200,200], q=(t*.5+hash(i))%1;
  ctx.save(); ctx.font=`italic bold ${Math.round(C*.2)}px Georgia,serif`; ctx.textAlign="center"; ctx.fillStyle=`rgba(${col.join(",")},${.9*(1-q)})`;
  ctx.fillText("z",x+C*.72+q*C*.08,y+C*.3-q*C*.3); ctx.font=`italic bold ${Math.round(C*.14)}px Georgia,serif`; ctx.fillText("z",x+C*.82+q*C*.08,y+C*.16-q*C*.3); ctx.restore(); }
