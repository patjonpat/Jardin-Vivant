// Le Jardin vivant — l'Arbre-monde (1.0+) : dessins : pousse et formes, plantes qui assemblent, lianes, eau, arbre, racines.
// Chargé juste après render.js, dont il est l'extension pour la partie neuve (state.arbre).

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
// l'Arbre-monde à l'air libre : un tertre moussu, des contreforts qui plongent dans le sol, le bas du tronc ; drawTree dessine le reste
function drawArbreHub(x,y,L,t){
  const cx=x+C, n=1-L, neon=n>.45, st=state.tree.stage, fr=treeFrac(), gy=y+C*1.5;
  const pulse=Math.max(0,1-(performance.now()-lastHubTone)/700);
  const bark=rgb(mix([86,62,110],[112,76,46],L)), barkD=rgb(mix([52,38,72],[80,52,30],L));
  ctx.save(); ctx.lineCap="round";
  ctx.fillStyle="rgba(40,28,20,.16)"; ctx.beginPath(); ctx.ellipse(cx,gy+C*.12,C*.98,C*.3,0,0,7); ctx.fill();
  ctx.fillStyle=rgb(mix([40,30,30],[124,92,62],L)); ctx.beginPath(); ctx.ellipse(cx,gy+C*.04,C*.86,C*.26,0,0,7); ctx.fill();   // terre
  ctx.fillStyle=rgb(mix([30,60,52],[122,166,96],L)); ctx.beginPath(); ctx.ellipse(cx,gy-C*.01,C*.74,C*.2,0,0,7); ctx.fill();   // mousse
  for(let k=0;k<9;k++){ const a=hash(k*17)*6.283, rr=C*.7*Math.sqrt(hash(k*23)); ctx.fillStyle=neon?`rgba(120,255,190,${.25+.2*Math.sin(t+k)})`:"rgba(80,130,64,.6)";
    ctx.beginPath(); ctx.arc(cx+Math.cos(a)*rr,gy+Math.sin(a)*rr*.27,Math.max(1,C*.035),0,7); ctx.fill(); }
  // jauge du désir : un arc ambré au bord avant du tertre
  ctx.lineWidth=Math.max(2,C*.05); ctx.strokeStyle=neon?"rgba(255,180,90,.18)":"rgba(90,60,30,.2)"; ctx.beginPath(); ctx.ellipse(cx,gy+C*.06,C*.9,C*.28,0,Math.PI*.95,Math.PI*.05,true); ctx.stroke();
  if(fr>0){ if(neon){ ctx.shadowColor="#ffb44a"; ctx.shadowBlur=8; } ctx.strokeStyle="rgb(240,160,50)"; ctx.beginPath(); ctx.ellipse(cx,gy+C*.06,C*.9,C*.28,0,Math.PI*.95,Math.PI*.95-fr*Math.PI*.9,true); ctx.stroke(); ctx.shadowBlur=0; }
  const sw=Math.sin(t*.8)*C*.02+treeShake(t);
  if(st===0){ const g=.6+.4*fr, hh=C*.5*g;
    ctx.strokeStyle=rgb(mix([60,140,90],[90,150,70],L)); ctx.lineWidth=Math.max(1.5,C*.05); ctx.beginPath(); ctx.moveTo(cx,gy); ctx.quadraticCurveTo(cx-C*.04,gy-hh*.5,cx+sw,gy-hh); ctx.stroke();
    ctx.fillStyle=neon?"rgba(140,255,190,.9)":"rgb(120,190,90)"; for(const s2 of [-1,1]){ ctx.beginPath(); ctx.ellipse(cx+sw+s2*C*.12*g,gy-hh-C*.03,C*.14*g,C*.065*g,s2*.5,0,7); ctx.fill(); } }
  else if(st===1){ const hh=C*1.05;
    ctx.strokeStyle=bark; ctx.lineWidth=Math.max(2,C*.09); ctx.beginPath(); ctx.moveTo(cx,gy); ctx.quadraticCurveTo(cx+C*.04,gy-hh*.5,cx+sw,gy-hh); ctx.stroke();
    ctx.fillStyle=neon?"rgba(140,255,190,.85)":"rgb(110,176,86)";
    [[-.2,-.95,.17],[.22,-.85,.17],[0,-1.1,.19],[-.15,-.62,.13],[.16,-.55,.13]].forEach(([dx,dy,r])=>{ ctx.beginPath(); ctx.ellipse(cx+sw+dx*C,gy+dy*hh,r*C,r*C*.6,dx*3,0,7); ctx.fill(); }); }
  else { const w=C*(st>=3?.3:.22), top=y+C*.74;
    for(const s of [-1,1]) for(let k=0;k<2;k++){ const ex=cx+s*C*(.5+.2*k), ey=gy+C*(.06+.07*k);   // contreforts
      ctx.fillStyle=k?barkD:bark; ctx.beginPath(); ctx.moveTo(cx+s*w*.6,gy-C*(.35-.1*k)); ctx.quadraticCurveTo(cx+s*w*1.3,gy-C*.05,ex,ey); ctx.quadraticCurveTo(cx+s*w*1.1,gy+C*.02,cx+s*w*.4,gy+C*.02); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle=bark; ctx.beginPath(); ctx.moveTo(cx-w*1.3,gy+C*.02); ctx.quadraticCurveTo(cx-w*1.05,(gy+top)/2,cx-w,top); ctx.lineTo(cx+w,top); ctx.quadraticCurveTo(cx+w*1.05,(gy+top)/2,cx+w*1.3,gy+C*.02); ctx.closePath(); ctx.fill();
    ctx.strokeStyle=barkD; ctx.lineWidth=Math.max(1,C*.03); ctx.beginPath(); ctx.moveTo(cx-w*.2,gy); ctx.quadraticCurveTo(cx+w*.15,(gy+top)/2,cx-w*.1,top); ctx.stroke();
    if(neon){ ctx.strokeStyle="rgba(120,255,190,.35)"; ctx.beginPath(); ctx.moveTo(cx+w*.5,gy-C*.1); ctx.quadraticCurveTo(cx+w*.2,(gy+top)/2,cx+w*.4,top); ctx.stroke(); } }
  glow(cx,gy-C*.4,C*1.1,neon?"120,255,190":"255,226,160",.05+.3*pulse+(neon?.08:0));
  for(let k=0;k<5;k++){ const a=t*.3+k*1.257, fx=cx+Math.cos(a)*C*1.05, fy=gy-C*.7+Math.sin(a)*C*.3, tw=.4+.6*Math.abs(Math.sin(t*1.3+k));   // lucioles
    ctx.fillStyle=neon?`rgba(170,255,200,${tw})`:`rgba(255,236,170,${tw*.7})`; ctx.beginPath(); ctx.arc(fx,fy,Math.max(1.2,C*.03),0,7); ctx.fill(); }
  ctx.restore();
  if(C>=26){ ctx.fillStyle=neon?"rgba(230,240,255,.85)":"rgba(70,52,36,.85)"; ctx.font=`italic ${Math.round(C*.2)}px Georgia,serif`; ctx.textAlign="center"; ctx.save(); ctx.shadowColor=neon?"#000":"#fff8e8"; ctx.shadowBlur=6; ctx.fillText("Arbre-monde",cx,y+C*2.14); ctx.restore(); ctx.textAlign="start"; }
}
// la vigueur qui monte : une lueur part de ce qui a nourri l'arbre et file dans son feuillage
let motes=[];
function riseMote(x,y){ if(motes.length<90) motes.push({x,y,t:0,d:.9+Math.random()*.5,w:(Math.random()-.5)}); }
function treeTop(){ const {x,y}=cellXY(idx(HUB[0],HUB[1])), st=state.tree.stage, gy=y+C*1.5; return [x+C, st>=4?y-C*1.9:st>=3?y-C*1.2:st>=2?y-C*.6:st===1?gy-C*1.1:gy-C*.55]; }
function drawMotes(L,dt){
  if(!motes.length) return; const [tx,ty]=treeTop(), neon=L<.55; ctx.save();
  for(const m of motes){ m.t+=dt/m.d; const f=Math.min(1,m.t), e=f*f*(3-2*f), x=m.x+(tx-m.x)*e+Math.sin(f*Math.PI)*m.w*C*1.5, y=m.y+(ty+C*.3-m.y)*e-Math.sin(f*Math.PI)*C*.8, a=Math.sin(f*Math.PI);
    glow(x,y,C*.16,neon?"170,255,200":"255,224,130",.45*a); ctx.fillStyle=neon?`rgba(200,255,220,${a})`:`rgba(255,236,160,${a})`; ctx.beginPath(); ctx.arc(x,y,Math.max(1.5,C*.035),0,7); ctx.fill(); }
  motes=motes.filter(m=>m.t<1); ctx.restore();
}
// les paroles de l'arbre : sur la carte, au-dessus de lui, quelques secondes (gardées au bord de l'écran s'il est loin)
let treeSpeech=null;
function treeSay(text,ms=7000){ treeSpeech={text,t0:performance.now(),ms}; }
function drawTreeSpeech(L,t){
  if(!treeSpeech) return; const age=performance.now()-treeSpeech.t0; if(age>treeSpeech.ms){ treeSpeech=null; return; }
  const a=Math.min(1,age/400,(treeSpeech.ms-age)/600), neon=L<.55, fs=Math.round(Math.max(14,Math.min(17,C*.3))), mw=Math.min(W-40,340);
  ctx.save(); ctx.font=`italic ${fs}px Georgia,serif`;
  const words=treeSpeech.text.split(" "), lines=[]; let cur=""; for(const w of words){ const tt=cur?cur+" "+w:w; if(ctx.measureText(tt).width>mw-28&&cur){ lines.push(cur); cur=w; } else cur=tt; } if(cur) lines.push(cur);
  const lh=fs*1.3, bw=Math.min(mw,Math.max(...lines.map(l=>ctx.measureText(l).width))+28), bh=lines.length*lh+18, [tx,ty]=treeTop();
  let bx=tx-bw/2, by=ty-C*.6-bh-24; const ox=bx, oy=by; bx=Math.max(16,Math.min(W-bw-16,bx)); by=Math.max(150,Math.min(H-bh-130,by));   // sous les messages du haut
  ctx.globalAlpha=a; ctx.fillStyle=neon?"rgba(14,24,40,.9)":"rgba(255,251,238,.95)"; ctx.strokeStyle=neon?"rgba(120,255,190,.6)":"rgba(120,90,50,.35)"; ctx.lineWidth=1.2;
  ctx.beginPath(); ctx.roundRect(bx,by,bw,bh,14); ctx.fill(); ctx.stroke();
  if(bx===ox&&by===oy){ ctx.beginPath(); ctx.moveTo(tx-8,by+bh-.5); ctx.lineTo(tx,by+bh+12); ctx.lineTo(tx+8,by+bh-.5); ctx.fill(); }
  ctx.fillStyle=neon?"rgba(210,255,230,.95)":"rgba(70,50,30,.95)"; ctx.textAlign="center"; ctx.textBaseline="middle";
  lines.forEach((l,k)=>ctx.fillText(l,bx+bw/2,by+9+lh*(k+.5)));
  ctx.restore();
}
// ce à quoi pense l'arbre, dans une bulle au-dessus de lui : les matières d'un rêve pas encore planté, ou son désir
let thoughtT=-1, thoughtV=null;
function arbreThought(){
  const now=performance.now(); if(now-thoughtT<800) return thoughtV; thoughtT=now;
  const D=DESIRES[state.wish.n]; if(!D) return thoughtV=null;
  const has={}, prims=[]; state.grid.forEach((c,i)=>{ if(!c) return; if(c.t==="m"&&c.plant) has[c.rec]=1; else if(c.t==="p"&&c.sp==="prim"){ if(c.meta&&c.meta.to) has[c.meta.to]=1; prims.push(i); } });
  const cu=Object.keys(state.curious||{}).filter(k=>!(state.tasted||{})[k])[0];   // une matière inconnue l'intrigue : elle passe avant tout
  if(cu) return thoughtV={items:[cu],q:true,ear:state.curious[cu].i};
  const dr=state.dreams||[], want=dr.filter(r=>!has[r]).sort((a,b)=>(recOut(b)===D.need)-(recOut(a)===D.need))[0];
  if(want){ const ins=MREC[want].in; return thoughtV={dream:want,items:Object.keys(ins),pousses:prims.filter(i=>{ const c=state.grid[i]; return c&&!c.meta&&Object.keys(c.taste||{}).some(k=>ins[k]); }).slice(0,4)}; }
  if(D.k==="meadow") return thoughtV={glyph:"🌾",q:true};
  if(D.k==="have") return thoughtV={items:D.sp.includes("myn")?["lueur"]:["charbon"],q:true};
  if(D.k==="armure") return thoughtV={items:["fer"],q:true};
  if(D.k==="gather") return thoughtV={items:Object.keys(D.items)};
  if(D.k==="reach") return thoughtV={items:[ITEMS.eau?"eau":D.terrain],q:true};
  if(D.k==="explore") return thoughtV={glyph:"🐌",q:true};
  if(D.k==="chord") return thoughtV={glyph:"♪ ♫ ♪"};
  if(D.k==="keep") return thoughtV={items:["light"],glyph:"☾"};
  if(D.k==="glow") return thoughtV={items:["lueur"],glyph:"…",q:true};   // une lumière au fond du noir   // un peu de jour, gardé pour la nuit
  return thoughtV={items:[D.need],q:!dr.some(r=>recOut(r)===D.need)};
}
// le rêve d'une plante : sa silhouette, pâle, flotte au-dessus de l'arbre ; ses matières tournent autour d'elle ;
// un fil de lumière la relie aux pousses qui ont déjà goûté l'une d'elles
function drawDreamGhost(T,L,t){
  const [tx,ty]=treeTop(), neon=L<.55, gx=tx+C*.95, gy=ty-C*.55+Math.sin(t*.9)*C*.05, cy=gy-C*.35;
  if(!onScreen(gx-C*2,gy-C*2,C*4,C*4)) return;
  ctx.save(); ctx.lineCap="round";
  for(const i of T.pousses){ const p=cellXY(i), px=p.x+C/2, py=p.y+C*.6; ctx.strokeStyle=neon?"rgba(180,255,230,.35)":"rgba(255,236,170,.55)"; ctx.lineWidth=Math.max(1,C*.02);
    ctx.setLineDash([C*.06,C*.12]); ctx.lineDashOffset=-t*C*.3; ctx.beginPath(); ctx.moveTo(gx,cy); ctx.quadraticCurveTo((gx+px)/2,Math.min(cy,py)-C*.8,px,py); ctx.stroke(); }
  ctx.setLineDash([]);
  glow(gx,cy,C*.9,neon?"170,255,220":"255,240,200",.25);
  ctx.globalAlpha=.38; drawAsmPlant({rec:T.dream,feed:{},v:.6,out:null},gx-C/2,gy-C*.86,L,t,7); ctx.globalAlpha=1;
  T.items.forEach((k,j)=>{ const a=t*.8+j*6.283/T.items.length, x=gx+Math.cos(a)*C*.5, y=cy+Math.sin(a)*C*.22;
    glow(x,y,C*.14,hexRgb(ITEMS[k].c).join(","),.6); ctx.fillStyle=ITEMS[k].c; ctx.beginPath(); ctx.arc(x,y,Math.max(1.5,C*.045),0,7); ctx.fill(); });
  ctx.restore();
}
function drawThought(L,t){
  if(C<16) return; const T=arbreThought(); if(!T) return;
  if(T.dream){ drawDreamGhost(T,L,t); return; }
  if(T.ear!=null){ const [tx,ty]=treeTop(), p=cellXY(T.ear), px=p.x+C/2, py=p.y+C*.4, neon=L<.55;   // il tend l'oreille : un fil ténu vers la plante qu'il entend
    ctx.save(); ctx.setLineDash([C*.05,C*.1]); ctx.lineDashOffset=t*C*.25; ctx.strokeStyle=neon?"rgba(200,255,230,.45)":"rgba(160,110,60,.45)"; ctx.lineWidth=Math.max(1,C*.02);
    ctx.beginPath(); ctx.moveTo(tx,ty+C*.4); ctx.quadraticCurveTo((tx+px)/2,Math.min(ty,py)-C,px,py); ctx.stroke(); ctx.setLineDash([]);
    glow(px,py-C*.1,C*.35*(1+.15*Math.sin(t*3)),neon?"200,255,230":"255,236,170",.35); ctx.restore(); }
  if(T.ear==null&&!wishShown()){ T.items=[]; T.glyph="…"; T.q=false; }   // d'abord une énigme : il pense, sans dire à quoi
  const [cx,top]=treeTop();
  const neon=L<.55, k=(T.items||[]).filter(it=>ITEMS[it]).length, s=C*.34, gw=T.glyph?s*(T.glyph.length>2?2.2:1.1):0, bw=k*s*1.15+gw+(T.q?s*.9:0)+s*.6, bh=s*1.5;
  const bx=cx+C*.55+bw/2, by=top-C*.35-bh/2+Math.sin(t*1.2)*C*.04;
  if(!onScreen(bx-bw,by-bh,bw*2,bh*2)) return;
  ctx.save();
  ctx.fillStyle=neon?"rgba(14,24,40,.85)":"rgba(255,252,240,.92)"; ctx.strokeStyle=neon?"rgba(120,255,190,.6)":"rgba(120,90,50,.35)"; ctx.lineWidth=Math.max(1,C*.02);
  [[.15,.05],[.3,.09]].forEach(([f,r])=>{ ctx.beginPath(); ctx.arc(cx+C*.1+(bx-bw/2-cx)*f*2,top+(by-top)*f*2+C*.1,C*r,0,7); ctx.fill(); ctx.stroke(); });
  ctx.beginPath(); ctx.roundRect(bx-bw/2,by-bh/2,bw,bh,bh/2); ctx.fill(); ctx.stroke();
  let px=bx-bw/2+s*.3+s*.55; ctx.textAlign="center"; ctx.textBaseline="middle";
  (T.items||[]).filter(it=>ITEMS[it]).forEach(it=>{ drawItem(it,px,by,L,s*.5); px+=s*1.15; });
  if(T.glyph){ ctx.fillStyle=neon?"rgba(200,255,220,.9)":"rgba(90,64,36,.85)"; ctx.font=`${Math.round(s*.62)}px Georgia,serif`; ctx.fillText(T.glyph,px-s*.55+gw/2,by); px+=gw; }
  if(T.q){ ctx.fillStyle=neon?"rgba(200,255,220,.9)":"rgba(90,64,36,.85)"; ctx.font=`bold ${Math.round(s*.7)}px Georgia,serif`; ctx.fillText("?",px-s*.2,by); }
  ctx.textBaseline="alphabetic"; ctx.restore();
}
// ses émotions : curiosité (une matière nouvelle) et émerveillement (un désir comblé)
let treeFxS=null;
function treeFx(k,col){ treeFxS={k,col,t0:performance.now()};
  if(k==="joy"){ const [tx,ty]=treeTop(); ["255,190,225","255,250,200","200,255,220"].forEach((c,j)=>setTimeout(()=>burst(tx,ty+C*.3,c,18),j*220)); } }
const treeFxAge=()=>treeFxS?(performance.now()-treeFxS.t0)/(treeFxS.k==="joy"?2600:1300):9;
const treeShake=t=>{ const a=treeFxAge(); return a<1?Math.sin(t*26)*C*(treeFxS.k==="joy"?.03:.05)*(1-a):0; };
// ce que l'arbre garde de chaque désir comblé : sa trace, pour toujours
function drawTraces(L,t){
  const {x,y}=cellXY(idx(HUB[0],HUB[1])); if(!onScreen(x-2*C,y-3*C,6*C,7*C)) return;
  // la trace d'un désir : entière s'il est comblé ; celle du désir présent apparaît peu à peu, tant que l'arbre s'en nourrit
  const W=state.wish, traceF=k=>{ const j=DESIRES.findIndex(D=>D.trace===k); return j<0?0:W.n>j?1:W.n===j?wishF():0; },
    hasT=k=>{ const f=traceF(k); ctx.globalAlpha=f>0?.25+.75*f:1; return f>0; }, cx=x+C, gy=y+C*1.5, [tx,ty]=treeTop(), neon=L<.55, st=state.tree.stage;
  ctx.save(); ctx.lineCap="round";
  const a=treeFxAge(); if(a<1){ glow(tx,ty+C*.3,C*(treeFxS.k==="joy"?2.4:1.5),hexRgb(treeFxS.col).join(","),.5*(1-a)); }
  if(hasT("herbe")){ // de l'herbe et des pâquerettes sur son tertre
    for(let k=0;k<9;k++){ const a=hash(k*19)*6.283, rr=C*(.5+.25*hash(k*23)), fx=cx+Math.cos(a)*rr, fy=gy+Math.sin(a)*rr*.25-C*.02;
      ctx.strokeStyle=neon?"rgba(110,240,170,.6)":"#5d9a52"; ctx.lineWidth=Math.max(1,C*.015); ctx.beginPath(); ctx.moveTo(fx,fy); ctx.lineTo(fx-C*.02,fy-C*.08); ctx.moveTo(fx,fy); ctx.lineTo(fx+C*.02,fy-C*.07); ctx.stroke();
      if(k%3===0){ ctx.fillStyle=neon?"rgba(255,200,240,.9)":"#fff"; ctx.beginPath(); ctx.arc(fx,fy-C*.09,C*.025,0,7); ctx.fill(); ctx.fillStyle="#f2c94c"; ctx.beginPath(); ctx.arc(fx,fy-C*.09,C*.01,0,7); ctx.fill(); } } }
  if(hasT("source")){ // la source à son pied
    const sx=cx+C*.52, sy=gy+C*.12; ctx.fillStyle=neon?"rgba(40,150,210,.9)":"rgb(110,176,218)"; ctx.beginPath(); ctx.ellipse(sx,sy,C*.17,C*.07,0,0,7); ctx.fill();
    ctx.strokeStyle="rgba(255,255,255,.7)"; ctx.lineWidth=1; const k=(t*.7)%1; ctx.beginPath(); ctx.ellipse(sx,sy,C*.15*k,C*.06*k,0,0,7); ctx.stroke();
    for(let j=0;j<3;j++){ const q=(t*1.2+j/3)%1; ctx.fillStyle=`rgba(${neon?"170,240,255":"200,235,255"},${1-q})`; ctx.beginPath(); ctx.arc(sx+(j-1)*C*.04,sy-C*.05-q*C*.18,Math.max(1,C*.025),0,7); ctx.fill(); } }
  { // les feuilles de verre : une par verre reçu, puis les trois pour toujours
    const fv=traceF("verre"), nv=Math.ceil(3*fv-.001); ctx.globalAlpha=1;
    for(let j=0;j<nv;j++){ const ang=-2.4+j*1.1, gx=tx+Math.cos(ang)*C*(.35+.15*j), gyy=ty+C*.25+Math.sin(ang)*C*.25, gl=.5+.5*Math.sin(t*1.6+j*2);
      ctx.save(); ctx.translate(gx,gyy); ctx.rotate(ang+1.57); ctx.fillStyle=`rgba(200,245,250,${.75+.2*gl})`; ctx.strokeStyle="rgba(110,190,200,.8)"; ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(0,-C*.13); ctx.lineTo(C*.06,0); ctx.lineTo(0,C*.13); ctx.lineTo(-C*.06,0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle=`rgba(255,255,255,${gl})`; ctx.beginPath(); ctx.arc(-C*.015,-C*.04,C*.02,0,7); ctx.fill(); ctx.restore(); } }
  if(hasT("coquille")){ // la coquille moussue contre le tronc
    const sx=cx-C*.42, sy=gy-C*.02; ctx.fillStyle=neon?"rgba(190,160,220,.9)":"#d9b98c"; ctx.beginPath(); ctx.ellipse(sx,sy,C*.11,C*.08,-.2,0,7); ctx.fill();
    ctx.strokeStyle=neon?"rgba(255,200,240,.8)":"#8a6a44"; ctx.lineWidth=Math.max(1,C*.018); ctx.beginPath(); for(let q=0;q<=20;q++){ const an=q*.5, r=C*.08*(1-q/22); q?ctx.lineTo(sx+Math.cos(an)*r,sy+Math.sin(an)*r*.75):ctx.moveTo(sx+Math.cos(an)*r,sy+Math.sin(an)*r*.75); } ctx.stroke();
    ctx.fillStyle=neon?"rgba(110,240,170,.6)":"rgba(100,150,70,.8)"; for(let q=0;q<4;q++){ ctx.beginPath(); ctx.arc(sx-C*.06+q*C*.04,sy-C*.07,C*.022,0,7); ctx.fill(); } }
  if(hasT("nectar")){ // fleurs de nectar et abeilles
    [[-.55,.15],[.5,.05],[.1,-.25]].forEach(([dx,dy],j)=>{ const fx=tx+dx*C, fy=ty+C*.3+dy*C; for(let q=0;q<5;q++){ const an=q*1.2566+j; ctx.fillStyle=neon?"rgba(255,160,220,.9)":"#ff9ad0"; ctx.beginPath(); ctx.arc(fx+Math.cos(an)*C*.05,fy+Math.sin(an)*C*.05,C*.04,0,7); ctx.fill(); }
      ctx.fillStyle="#f2b134"; ctx.beginPath(); ctx.arc(fx,fy,C*.03,0,7); ctx.fill(); });
    for(let j=0;j<2;j++){ const an=t*(1.3+j*.4)+j*3, bx=tx+Math.cos(an)*C*(.9+.2*j), by=ty+C*.2+Math.sin(an*1.7)*C*.35;
      ctx.fillStyle="#f2c94c"; ctx.beginPath(); ctx.ellipse(bx,by,C*.045,C*.03,0,0,7); ctx.fill(); ctx.fillStyle="#3a2a10"; ctx.fillRect(bx-C*.005,by-C*.03,C*.012,C*.06);
      ctx.fillStyle="rgba(255,255,255,.7)"; ctx.beginPath(); ctx.ellipse(bx,by-C*.04,C*.03,C*.018,Math.sin(t*40),0,7); ctx.fill(); } }
  if(hasT("chant")){ // il fredonne : une note qui s'élève de temps en temps
    const q=(t*.25)%1; if(q<.6){ ctx.fillStyle=neon?`rgba(200,255,220,${1-q/.6})`:`rgba(120,80,40,${.8*(1-q/.6)})`; ctx.font=`${Math.round(C*.28)}px Georgia,serif`; ctx.textAlign="center"; ctx.fillText(["♪","♫","♩"][Math.floor(t*.25)%3],tx+C*.5+Math.sin(q*6)*C*.1,ty-q*C*.9); } }
  if(hasT("aube")){ // un peu d'aube gardée : le jardin éclairé la nuit autour de lui, la canopée qui s'illumine au lever du jour
    const d=dayT/DAY_LEN, dawn=Math.max(0,1-Math.abs(d-.02)/.06,1-Math.abs(d-1.02)/.06);
    if(neon) glow(cx,gy-C*.4,C*3.2,"255,170,210",.06);
    if(dawn>0){ ["255,150,200","180,140,255","255,210,150"].forEach((c,j)=>glow(tx+(j-1)*C*.5,ty+C*.1,C*1.2,c,.35*dawn)); } }
  ctx.globalAlpha=1;
  { const k=wishFlowing(); if(k){ const p=.5+.5*Math.sin(t*3); glow(tx,ty+C*.3,C*1.3,hexRgb(ITEMS[k].c).join(","),.12+.1*p); } }   // l'arbre boit : il luit de ce qui coule en lui
  if((state.armure||0)>0&&st>=2){ // l'armature de fer : des veines d'argent qui montent dans le tronc
    const n=Math.min(4,1+Math.floor(state.armure/8)); ctx.strokeStyle=neon?"rgba(200,230,255,.55)":"rgba(210,216,226,.75)"; ctx.lineWidth=Math.max(1,C*.018);
    for(let k=0;k<n;k++){ const ox=(k-(n-1)/2)*C*.09; ctx.beginPath(); ctx.moveTo(cx+ox,gy-C*.05); ctx.quadraticCurveTo(cx+ox*1.6+Math.sin(k)*C*.05,(gy+ty)/2,tx+ox*.6,ty+C*.35); ctx.stroke(); } }
  if(hasT("mycene")) [[-.62,.02],[.66,.05],[-.3,.1]].forEach(([dx,dy],k)=>{ const mx=cx+dx*C, my=gy+dy*C, r=C*.05, lit=neon?1:.4;   // des mycènes au pied du tronc
    glow(mx,my-r,C*.18,"110,240,255",.45*lit); ctx.strokeStyle="#e9efe6"; ctx.lineWidth=Math.max(1,C*.012); ctx.beginPath(); ctx.moveTo(mx,my); ctx.lineTo(mx,my-r*2); ctx.stroke();
    ctx.fillStyle=rgb(mix([160,180,180],[150,245,255],lit)); ctx.beginPath(); ctx.ellipse(mx,my-r*2,r,r*.7,0,Math.PI,0); ctx.fill(); });
  if(hasT("braise")) for(let k=0;k<5;k++){ const a=Math.PI*(.15+.7*k/4), bx=cx+Math.cos(a)*C*.75, by=gy+Math.sin(a)*C*.2, b=.5+.5*Math.sin(t*2+k);   // des braises qui couvent au pied
    glow(bx,by,C*.12,"255,120,50",.4*b); ctx.fillStyle=rgb(mix([150,40,20],[255,170,70],b)); ctx.beginPath(); ctx.arc(bx,by,Math.max(1.5,C*.025),0,7); ctx.fill(); }
  if(hasT("etoiles")){ const sx=cx+C*.52, sy=gy+C*.12; for(let k=0;k<5;k++){ const tw=.5+.5*Math.sin(t*3+k*1.4); ctx.fillStyle=`rgba(180,250,255,${tw})`; ctx.beginPath(); ctx.arc(sx+(k-2)*C*.04,sy+Math.sin(k)*C*.02,Math.max(1,C*.015),0,7); ctx.fill(); } glow(sx,sy,C*.25,"80,230,255",.3); }   // la source pleine d'étoiles
  if(hasT("ambre")) [[-.18,-.9],[.16,-1.25],[-.1,-1.55]].forEach(([dx,dy],k)=>{ const ax=cx+dx*C, ay=gy+dy*C; glow(ax,ay,C*.14,"255,170,60",.45); ctx.fillStyle="#ffb347"; ctx.beginPath(); ctx.ellipse(ax,ay,C*.035,C*.05,0,0,7); ctx.fill(); });   // des gouttes d'ambre sur l'écorce
  if(hasT("lanternes")&&st>=3) [[-1.05,.15],[1.1,.2],[-.5,.5],[.6,.55]].forEach(([dx,dy],k)=>{ const lx=tx+dx*C+Math.sin(t*.8+k)*C*.03, ly=ty+C*.3+dy*C;   // des lunes suspendues aux branches
    ctx.strokeStyle="rgba(90,110,80,.7)"; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(lx,ly-C*.18); ctx.lineTo(lx,ly-C*.06); ctx.stroke(); glow(lx,ly,C*.22,"200,220,255",.5+.3*(1-L));
    ctx.fillStyle="#eef3ff"; ctx.beginPath(); ctx.arc(lx,ly,Math.max(2,C*.055),0,7); ctx.fill(); });
  if(hasT("bulbe")) drawBulb(cx-C*.72,gy+C*.16,C/300,.8,false,t,L);   // un petit bulbe d'argile contre ses racines, plein de jour gardé
  if(hasT("rayon")){ const p=.5+.5*Math.sin(t*1.1); glow(tx,ty+C*.3,C*3,"110,235,255",(.12+.1*p)*(neon?1.6:1)); }   // le cœur de lumière : toute la canopée rayonne
  if(hasT("coeur")){ // un cœur de cristal dans le tronc
    const hx=cx, hy=gy-C*.75, p=.5+.5*Math.sin(t*2); glow(hx,hy,C*.5,"220,250,255",.3+.3*p);
    ctx.fillStyle=`rgba(232,251,255,${.85+.15*p})`; ctx.strokeStyle="rgba(140,200,220,.9)"; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(hx,hy-C*.13); ctx.lineTo(hx+C*.09,hy-C*.03); ctx.lineTo(hx,hy+C*.12); ctx.lineTo(hx-C*.09,hy-C*.03); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
// les racines : un vrai réseau, dessiné seulement (les règles restent celles des cases). Chaque case enracinée a un parent
// plus proche du tronc (en diagonale aussi) ; l'épaisseur suit le nombre de radicelles portées, si bien que les racines
// maîtresses partent du tronc et s'affinent jusqu'aux pointes. Courbes de Bézier lissées d'une case à l'autre (Catmull-Rom),
// nœuds décalés au hasard (mais toujours les mêmes), radicelles et chevelu aux extrémités, la sève qui remonte en pulsant.
const rootBorn={};   // case → instant où la racine y est arrivée (pour la voir pousser)
const rootHd=i=>hubDist(i%COLS,Math.floor(i/COLS));
const isHubCell=i=>{ const c=i%COLS, r=Math.floor(i/COLS); return c>=HUB[0]&&c<=HUB[0]+1&&r>=HUB[1]&&r<=HUB[1]+1; };
let RG=null;
function rootGraph(){
  const R=state.root, N=COLS*ROWS; let n=0; for(let i=0;i<N;i++) if(R[i]) n++;
  if(RG&&RG.st===state&&RG.n===n) return RG;
  const dist=new Int32Array(N).fill(-1), q=[];
  for(let i=0;i<N;i++) if(R[i]&&(isHubCell(i)||(state.grid[i]&&state.grid[i].t==="t"))){ dist[i]=0; q.push(i); }   // les racines partent de l'arbre et de ses boutures
  for(let h=0;h<q.length;h++){ const i=q[h]; for(let d=0;d<4;d++){ const j=nbr(i,d); if(j>=0&&R[j]&&dist[j]<0){ dist[j]=dist[i]+1; q.push(j); } } }
  const par=new Int32Array(N).fill(-1), size=new Int32Array(N), heavy=new Int32Array(N).fill(-1);
  for(const i of q){ if(dist[i]===0) continue; const c=i%COLS, r=Math.floor(i/COLS); let best=-1, bs=1e9;
    for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){ if(!dx&&!dy) continue; const cc=c+dx, rr=r+dy; if(cc<0||rr<0||cc>=COLS||rr>=ROWS) continue; const j=idx(cc,rr);
      if(!R[j]||dist[j]<0||dist[j]>=dist[i]) continue; if(dx&&dy&&!(R[idx(c+dx,r)]||R[idx(c,r+dy)])) continue;
      const s=dist[j]+rootHd(j)*.35+(dx&&dy?.25:0)+hash(i*7.3+j*.11)*.9; if(s<bs){ bs=s; best=j; } }
    par[i]=best; }
  for(let h=q.length-1;h>=0;h--){ const i=q[h]; size[i]+=1; const p=par[i]; if(p>=0){ size[p]+=size[i]; if(heavy[p]<0||size[i]>size[heavy[p]]) heavy[p]=i; } }
  return RG={st:state,n,par,size,heavy,dist};
}
const rootKnot=i=>{ const c=i%COLS, r=Math.floor(i/COLS); if(state.grid[i]&&state.grid[i].t==="t") return [GX+(c+.5)*C,GY+(r+.72)*C];
  if(isHubCell(i)) return [GX+(HUB[0]+1+(c-HUB[0]-.5)*.55)*C, GY+(HUB[1]+1.42+(r-HUB[1]-.5)*.12)*C];   // au pied du tronc
  let ox=(hash(i*5)-.5)*.62, oy=(hash(i*9)-.5)*.62;
  if(state.grid[i]){ const a=hash(i*3)*6.283; ox=Math.cos(a)*.36; oy=Math.sin(a)*.3; }   // une plante pousse ici : la racine passe à côté
  return [GX+(c+.5+ox)*C, GY+(r+.55+oy)*C]; };
const cub=(a,b,c,d,s)=>{ const u=1-s; return [u*u*u*a[0]+3*u*u*s*b[0]+3*u*s*s*c[0]+s*s*s*d[0], u*u*u*a[1]+3*u*u*s*b[1]+3*u*s*s*c[1]+s*s*s*d[1]]; };
// le segment d'une case vers son parent : de P1 (parent) à P2 (la case), tangentes prises aux voisins de la chaîne, plus un léger tremblé
function rootSeg(G,i){
  const p=G.par[i]; if(p<0) return null; const pp=G.par[p], h=G.heavy[i];
  const P1=rootKnot(p), P2=rootKnot(i), P0=pp>=0?rootKnot(pp):[P1[0]-(P2[0]-P1[0])*.5,P1[1]-(P2[1]-P1[1])*.5], P3=h>=0?rootKnot(h):[P2[0]+(P2[0]-P1[0])*.6+(hash(i*13)-.5)*C*.5,P2[1]+(P2[1]-P1[1])*.6+(hash(i*17)-.5)*C*.5];
  const dx=P2[0]-P1[0], dy=P2[1]-P1[1], l=Math.hypot(dx,dy)||1, nx=-dy/l, ny=dx/l, w1=(hash(i*19)-.5)*C*.22, w2=(hash(i*23)-.5)*C*.22;
  return {P1,P2,P3,c1:[P1[0]+(P2[0]-P0[0])/6+nx*w1,P1[1]+(P2[1]-P0[1])/6+ny*w1],c2:[P2[0]-(P3[0]-P1[0])/6+nx*w2,P2[1]-(P3[1]-P1[1])/6+ny*w2]};
}
function strokeCub(S,s0,s1,w){   // un morceau [s0,s1] du segment, en suivant la courbe
  ctx.lineWidth=w; ctx.beginPath(); const n=Math.max(3,Math.ceil((s1-s0)*10));
  for(let k=0;k<=n;k++){ const P=cub(S.P1,S.c1,S.c2,S.P2,s0+(s1-s0)*k/n); k?ctx.lineTo(P[0],P[1]):ctx.moveTo(P[0],P[1]); } ctx.stroke(); }
function drawTreeRoots(L,t){
  if(!state.root) return;
  const {c0,r0,c1,r1}=visRange(), neon=L<.45, low=C<LOD_C, now=performance.now(), G=rootGraph(), segs=[];
  for(let r=Math.max(0,r0-1);r<=Math.min(ROWS-1,r1+1);r++) for(let c=Math.max(0,c0-1);c<=Math.min(COLS-1,c1+1);c++){ const i=idx(c,r); if(!state.root[i]||state.fog[i]) continue;
    const S=rootSeg(G,i); if(!S) continue; S.i=i; S.n=G.size[i]; S.g=rootBorn[i]?Math.min(1,(now-rootBorn[i])/900):1; segs.push(S); }
  const ink=a=>neon?`rgba(110,235,255,${a*.9})`:`rgba(92,62,36,${a})`, wOf=n=>Math.max(.8,C*Math.min(.085,.011+.015*Math.log2(1+n)));
  ctx.save(); ctx.lineCap="round"; ctx.lineJoin="round";
  // racines maîtresses et secondaires, de la plus fine à la plus épaisse ; les pointes s'effilent
  segs.sort((a,b)=>a.n-b.n);
  if(!lowFx){ ctx.strokeStyle=neon?"rgba(80,220,255,.1)":"rgba(70,200,220,.07)"; for(const S of segs){ if(S.n<3) continue; strokeCub(S,0,S.g,wOf(S.n)*4); } }   // les racines maîtresses rayonnent, doucement le jour, fort la nuit   // la nuit, les racines maîtresses rayonnent
  for(const S of segs){ const w=wOf(S.n), a=Math.min(.62,.34+.06*Math.log2(1+S.n)); ctx.strokeStyle=ink(a);
    if(S.g<1){ strokeCub(S,0,S.g,w); continue; }
    if(S.n===1){ strokeCub(S,0,.55,w); strokeCub(S,.5,1,w*.55); } else strokeCub(S,0,1,w); }
  if(!low){
    // radicelles : asymétriques, angles variés, parfois fourchues ; elles évitent les cases occupées
    ctx.strokeStyle=ink(.3); ctx.lineWidth=Math.max(.6,C*.011); ctx.beginPath();
    for(const S of segs){ if(S.g<1) continue; const m=hash(S.i*31)<.35?2:hash(S.i*31)<.75?1:0;
      for(let k=0;k<m;k++){ const s=.25+.55*hash(S.i*37+k), P=cub(S.P1,S.c1,S.c2,S.P2,s), Q=cub(S.P1,S.c1,S.c2,S.P2,Math.min(1,s+.05));
        const an0=Math.atan2(Q[1]-P[1],Q[0]-P[0]); let side=hash(S.i*41+k)<.5?1:-1, an=an0+side*(.35+.9*hash(S.i*43+k)), len=C*(.14+.3*hash(S.i*47+k));
        const ec=Math.floor((P[0]+Math.cos(an)*len-GX)/C), er=Math.floor((P[1]+Math.sin(an)*len-GY)/C);
        if(ec>=0&&er>=0&&ec<COLS&&er<ROWS&&state.grid[idx(ec,er)]&&!isHubCell(idx(ec,er))) an=an0-side*(.35+.9*hash(S.i*43+k));
        const bend=(hash(S.i*53+k)-.5)*.9, mx=P[0]+Math.cos(an)*len*.5, my=P[1]+Math.sin(an)*len*.5, ex=P[0]+Math.cos(an+bend*.6)*len, ey=P[1]+Math.sin(an+bend*.6)*len;
        ctx.moveTo(P[0],P[1]); ctx.quadraticCurveTo(mx+Math.cos(an+1.57)*len*bend*.3,my+Math.sin(an+1.57)*len*bend*.3,ex,ey);
        if(hash(S.i*59+k)<.45){ const fa=an+(hash(S.i*61+k)<.5?.7:-.7), fl=len*(.3+.3*hash(S.i*67+k)); ctx.moveTo(mx,my); ctx.lineTo(mx+Math.cos(fa)*fl,my+Math.sin(fa)*fl); } } }
    ctx.stroke();
    // chevelu au bout des racines : quelques poils qui explorent la terre devant elles
    ctx.strokeStyle=ink(.26); ctx.lineWidth=Math.max(.5,C*.009); ctx.beginPath();
    for(const S of segs){ if(S.g<1||S.n!==1) continue; const an0=Math.atan2(S.P2[1]-S.c2[1],S.P2[0]-S.c2[0]), m=2+Math.floor(hash(S.i*71)*3);
      for(let k=0;k<m;k++){ const an=an0+(hash(S.i*73+k)-.5)*1.8, len=C*(.08+.16*hash(S.i*79+k)), mx=S.P2[0]+Math.cos(an)*len*.5, my=S.P2[1]+Math.sin(an)*len*.5;
        ctx.moveTo(S.P2[0],S.P2[1]); ctx.quadraticCurveTo(mx+Math.cos(an+1.3)*len*.15,my+Math.sin(an+1.3)*len*.15,S.P2[0]+Math.cos(an)*len,S.P2[1]+Math.sin(an)*len); } }
    ctx.stroke();
    // petites vies sur les racines, seulement sur les cases libres
    if(C>=24) for(const S of segs){ if(S.g<1||state.grid[S.i]||state.terrain[S.i]) continue; const h=hash(S.i*29); if(h>.28) continue;
      const P=cub(S.P1,S.c1,S.c2,S.P2,.4+.4*hash(S.i*83)), x=P[0]+(hash(S.i*31)-.5)*C*.14, y=P[1]-C*.02;
      if(h<.09){ const cap=["#c9563c","#e8c07a","#b98ad8"][S.i%3];   // champignons
        for(let k=0;k<2;k++){ const ox=x+k*C*.09, sz=C*(.05-.015*k); ctx.fillStyle=neon?"rgba(230,230,250,.8)":"#efe6d2"; ctx.fillRect(ox-sz*.25,y-sz*1.2,sz*.5,sz*1.2);
          ctx.fillStyle=neon?"rgba(255,150,230,.9)":cap; ctx.beginPath(); ctx.ellipse(ox,y-sz*1.2,sz,sz*.65,0,Math.PI,0); ctx.fill(); } }
      else if(h<.18){ ctx.fillStyle=neon?"rgba(110,240,170,.5)":"rgba(110,150,74,.6)"; for(let k=0;k<5;k++){ ctx.beginPath(); ctx.arc(x+(hash(S.i+k*3)-.5)*C*.18,y+(hash(S.i+k*5)-.5)*C*.08,C*.028,0,7); ctx.fill(); } }   // mousse
      else if(neon){ const tw=.4+.6*Math.abs(Math.sin(t*1.5+S.i)); ctx.fillStyle=`rgba(180,255,230,${tw})`; ctx.beginPath(); ctx.arc(x,y-C*.1-Math.sin(t+S.i)*C*.05,C*.025,0,7); ctx.fill(); } }   // spores
    // la sève remonte vers le tronc : des pulsations qui vont de case en case, plus nombreuses dans les grosses racines
    for(const S of segs){ if(S.g<1||(S.n<3&&hash(S.i*17)>.35)) continue; const f=((t*.55-G.dist[S.i]*.2+hash(S.i))%1+1)%1, P=cub(S.P1,S.c1,S.c2,S.P2,1-f), a=Math.sin(f*Math.PI);
      ctx.fillStyle=neon?`rgba(140,240,255,${.75*a})`:`rgba(60,200,225,${.7*a})`; ctx.beginPath(); ctx.arc(P[0],P[1],Math.max(1.1,wOf(S.n)*.55+C*.012),0,7); ctx.fill(); }
  }
  if(tool==="root"){ ctx.setLineDash([Math.max(3,C*.12),Math.max(3,C*.1)]); ctx.lineWidth=Math.max(1,C*.03); ctx.strokeStyle=neon?"rgba(255,170,230,.7)":"rgba(120,80,45,.6)";
    ctx.font=`${Math.max(9,Math.round(C*.22))}px Georgia,serif`; ctx.textAlign="center";
    for(let r=r0;r<=r1;r++) for(let c=c0;c<=c1;c++){ const i=idx(c,r); if(rootErr(i)) continue; const x=GX+c*C, y=GY+r*C;
      ctx.beginPath(); ctx.roundRect(x+C*.12,y+C*.12,C*.76,C*.76,C*.3); ctx.stroke(); }
    ctx.setLineDash([]); }
  // une goutte de sève qui file vers l'arbre en suivant les racines
  if(sapPulses.length){ for(const p of sapPulses){ p.t+=1/60;
      if(!p.path){ p.path=[]; let j=p.i; for(let k=0;k<200&&j>=0;k++){ p.path.push(j); j=G.par[j]; } }
      const pos=p.t*5, k=Math.floor(pos); if(k>=p.path.length-1){ p.done=1; continue; }
      const S=rootSeg(G,p.path[k]); if(!S){ p.done=1; continue; } const P=cub(S.P1,S.c1,S.c2,S.P2,1-(pos-k));
      glow(P[0],P[1],C*.18,neon?"140,240,255":"255,210,110",.5); ctx.fillStyle=neon?"rgba(170,250,255,.95)":"rgba(255,214,110,.95)"; ctx.beginPath(); ctx.arc(P[0],P[1],Math.max(2,C*.055),0,7); ctx.fill(); }
    sapPulses=sapPulses.filter(p=>!p.done&&p.t<40); }
  ctx.restore();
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

// les premiers pas : tant qu'aucune pousse n'a pris sur l'herbe, celle-ci luit doucement
let guideT=-9, guideV=false;
function guideOn(){ const now=performance.now(); if(now-guideT<1000) return guideV; guideT=now;
  guideV=state.wish.n<=1&&!state.grid.some(c=>c&&c.t==="p"&&(c.sp!=="prim"||c.meta)); return guideV; }


// ---------- 1.8 : le jardin bioluminescent ----------
// La nuit, le vivant luit de l'intérieur : veines de sève dans le tronc et les branches (cyan), fleurs qui rayonnent leur couleur,
// cristaux qui s'allument. Le jour, il n'en reste qu'un frémissement (veines à peine visibles, éclats sur les cristaux).
function drawBiolum(L,t){
  if(C<16) return; const n=.4+.6*(1-L);   // présente le jour, intense la nuit
  const {x,y}=cellXY(idx(HUB[0],HUB[1])), cx=x+C, gy=y+C*1.5, st=state.tree.stage, [tx,ty]=treeTop();
  ctx.save(); ctx.lineCap="round";
  if(st>=1&&onScreen(x-2*C,y-3*C,6*C,7*C)){ const top=ty+C*.35, pulse=.6+.4*Math.sin(t*1.2);   // les veines du tronc, où la sève monte en pulsant
    for(let k=0;k<5;k++){ const ox=(k-2)*C*.06, w=Math.max(1,C*(.03-.004*Math.abs(k-2)));
      if(!lowFx){ ctx.strokeStyle=`rgba(70,220,255,${.12*n})`; ctx.lineWidth=w*5; ctx.beginPath(); ctx.moveTo(cx+ox*1.6,gy); ctx.bezierCurveTo(cx+ox*2.2+Math.sin(k)*C*.05,gy-C*.5,tx+ox*.8,top+C*.6,tx+ox*.5,top); ctx.stroke(); }
      ctx.strokeStyle=`rgba(150,245,255,${(.35+.4*pulse)*n})`; ctx.lineWidth=w; ctx.beginPath(); ctx.moveTo(cx+ox*1.6,gy); ctx.bezierCurveTo(cx+ox*2.2+Math.sin(k)*C*.05,gy-C*.5,tx+ox*.8,top+C*.6,tx+ox*.5,top); ctx.stroke(); }
    const q=(t*.35)%1; glow(cx+(tx-cx)*q,gy+(top-gy)*q,C*.25,"150,245,255",.5*n*Math.sin(q*Math.PI)); }
  // les fleurs rayonnent leur couleur ; les cristaux s'allument
  if(!lowFx) for(const i of visibleCells()){ const c=state.grid[i]; if(!c||state.fog[i]) continue; const {x:px,y:py}=cellXY(i);
    if(c.t==="p"&&c.g>=1&&!c.meta&&c.sp!=="prim"){ const col=hexRgb(ITEMS[MAKES[c.sp][0]].c).join(","), b=.7+.3*Math.sin(t*1.6+i); glow(px+C/2,py+C*.3,C*.55,col,.32*n*b); }
    else if(c.t==="m"&&c.plant){ glow(px+C/2,py+C*.2,C*.6,hexRgb((ASM_PLANT[c.rec]||{c:"#ffffff"}).c).join(","),.3*n); } }
  for(const i of visibleCells()){ if(state.terrain[i]!=="quartz"||state.fog[i]||hash(i*53)>.55) continue; const {x:px,y:py}=cellXY(i), b=.5+.5*Math.sin(t*.9+i*1.3);
    glow(px+C*(.3+.4*hash(i*3)),py+C*(.35+.4*hash(i*5)),C*.4,hash(i)<.5?"130,230,255":"190,150,255",.35*n*b); }
  ctx.restore();
}

// une bouture de l'Arbre-monde : un jeune arbre sur sa butte moussue, aux veines lumineuses, qui reçoit comme lui
function drawArbreBouture(c,x,y,L,t,i){
  const cx=x+C/2, gy=y+C*.78, n=.4+.6*(1-L), neon=L<.5, sw=Math.sin(t*.8+i)*C*.015;
  ctx.save(); ctx.lineCap="round";
  const sc=.85+.15*((c&&c.st)||0), fill=c?Math.min(1,(c.sap||0)/foyerSt(c).cap):0;   // un foyer grandit à chaque souhait comblé ; sa sève le fait luire
  ctx.translate(cx,gy); ctx.scale(sc,sc); ctx.translate(-cx,-gy); if(fill>.02) glow(cx,gy-C*.3,C*.6,"150,245,200",.12+.25*fill);
  ctx.fillStyle="rgba(40,28,20,.18)"; ctx.beginPath(); ctx.ellipse(cx,gy+C*.06,C*.42,C*.12,0,0,7); ctx.fill();
  ctx.fillStyle=rgb(mix([30,60,52],[122,166,96],L)); ctx.beginPath(); ctx.ellipse(cx,gy,C*.36,C*.1,0,0,7); ctx.fill();
  ctx.fillStyle=rgb(mix([86,62,110],[112,76,46],L)); ctx.beginPath(); ctx.moveTo(cx-C*.07,gy); ctx.quadraticCurveTo(cx-C*.04,gy-C*.3,cx-C*.02+sw,gy-C*.5); ctx.lineTo(cx+C*.02+sw,gy-C*.5); ctx.quadraticCurveTo(cx+C*.04,gy-C*.3,cx+C*.07,gy); ctx.fill();
  ctx.strokeStyle=`rgba(150,245,255,${.5*n})`; ctx.lineWidth=Math.max(1,C*.012); ctx.beginPath(); ctx.moveTo(cx,gy); ctx.quadraticCurveTo(cx+C*.01,gy-C*.25,cx+sw,gy-C*.48); ctx.stroke();
  const tx=cx+sw, ty=gy-C*.55; glow(tx,ty,C*.55,"70,220,255",.15+.25*n);
  [[0,-.05,.2],[-.16,.04,.15],[.16,.05,.15],[-.06,-.17,.13],[.08,-.15,.13]].forEach(([dx,dy,r],k)=>{ ctx.fillStyle=k%2?`rgba(${mix([18,96,120],[86,156,84],L)},.88)`:`rgba(${mix([26,130,150],[112,180,100],L)},.88)`; ctx.beginPath(); ctx.arc(tx+dx*C,ty+dy*C,r*C,0,7); ctx.fill(); });
  for(let k=0;k<6;k++){ const a=hash(k*7+i)*6.283, rr=C*.22*Math.sqrt(hash(k*11+i)), tw=(.4+.6*Math.abs(Math.sin(t*1.3+k)))*n; ctx.fillStyle=`rgba(140,245,255,${tw})`; ctx.beginPath(); ctx.arc(tx+Math.cos(a)*rr,ty+Math.sin(a)*rr*.8,Math.max(1,C*.02),0,7); ctx.fill(); }
  ctx.restore();
}

// ---------- la sève comme rythme : ce qui pousse, et la sève qui monte dans le tronc ----------
// une croissance en cours : une racine qui s'avance depuis sa voisine, un bourgeon qui gonfle, une liane qui pousse le long de ses pointillés
function drawGrowths(L,t){
  const G=state.grow; if(!G||!G.length) return; const neon=L<.5;
  ctx.save(); ctx.lineCap="round";
  for(const g of G){ const f=Math.min(1,g.got/g.need), wait=state.ins<.5&&f<1;   // wait : le tronc est vide, elle attend la sève
    if(g.k==="link"){ const pts=[g.a,...(g.cells||[])].map(j=>{ const q=cellXY(j); return [q.x+C/2,q.y+C/2]; }), n=pts.length-1;
      if(n<1) continue; const m=f*n, pa=(k0,k1,dash,w,col)=>{ ctx.setLineDash(dash); ctx.lineWidth=w; ctx.strokeStyle=col; ctx.beginPath();
        for(let k=k0;k<=k1;k++){ const P=k===k1&&k1>m?[pts[k-1][0]+(pts[k][0]-pts[k-1][0])*(m-k+1),pts[k-1][1]+(pts[k][1]-pts[k-1][1])*(m-k+1)]:pts[k]; k===k0?ctx.moveTo(P[0],P[1]):ctx.lineTo(P[0],P[1]); } ctx.stroke(); };
      pa(0,n,[4,6],Math.max(1,C*.03),neon?"rgba(140,255,200,.35)":"rgba(80,140,60,.35)");   // le chemin prévu, en pointillés
      if(m>0) pa(0,Math.min(n,Math.ceil(m)),[],Math.max(2,C*.09),neon?"rgba(140,255,200,.85)":"rgba(79,138,68,.9)");   // ce qui a déjà poussé
      ctx.setLineDash([]); continue; }
    const p=cellXY(g.i); if(!onScreen(p.x,p.y)) continue; const cx=p.x+C/2, cy=p.y+C/2;
    if(g.k==="root"){ const d=[0,1,2,3].find(e=>{ const j=nbr(g.i,e); return j>=0&&rootAt(j); }), from=d==null?[cx,cy]:[cx+DIRS[d][0]*C*.5,cy+DIRS[d][1]*C*.5];
      ctx.strokeStyle=neon?`rgba(120,230,255,${.5+.3*f})`:`rgba(110,74,40,${.55+.3*f})`; ctx.lineWidth=Math.max(1.5,C*.05);
      ctx.beginPath(); ctx.moveTo(from[0],from[1]); ctx.lineTo(from[0]+(cx-from[0])*(.2+.8*f),from[1]+(cy-from[1])*(.2+.8*f)); ctx.stroke(); }
    else { const r=C*(.08+.12*f), col=g.k==="meadow"?"150,220,110":g.k==="bouture"?"120,240,255":"170,255,190";
      glow(cx,cy+C*.2,C*.4,col,(.15+.25*f)*(wait?.5:1)*(.8+.2*Math.sin(t*3)));
      ctx.fillStyle=`rgba(${col},.85)`; ctx.beginPath(); ctx.ellipse(cx,cy+C*.25-r*.6,r*.7,r,0,0,7); ctx.fill(); }
    ctx.strokeStyle=neon?"rgba(170,255,210,.85)":"rgba(70,120,60,.8)"; ctx.lineWidth=Math.max(1.5,C*.035);   // ce qu'elle a déjà reçu de sève
    ctx.beginPath(); ctx.arc(cx,cy,C*.34,-Math.PI/2,-Math.PI/2+f*Math.PI*2); ctx.stroke(); }
  ctx.restore();
}
// la sève dans le tronc : une veine qui monte d'autant plus haut que le tronc en est plein, et qui pulse quand elle part vers ce qui pousse
function drawTrunkSap(L,t){
  const {x,y}=cellXY(idx(HUB[0],HUB[1])); if(!onScreen(x-C,y-3*C,4*C,6*C)) return;
  const cx=x+C, gy=y+C*1.45, [tx,ty]=treeTop(), f=Math.min(1.2,state.ins/trunkCap()), busy=(state.grow||[]).length&&state.ins>.5;
  if(f<=.01) return; const top=gy-(gy-ty-C*.2)*Math.min(1,f), p=busy?.5+.5*Math.sin(t*5):.5+.5*Math.sin(t*1.3);
  ctx.save(); ctx.lineCap="round"; ctx.strokeStyle=L<.5?`rgba(140,255,210,${.35+.25*p})`:`rgba(200,240,140,${.3+.2*p})`; ctx.lineWidth=Math.max(1.5,C*.05);
  ctx.beginPath(); ctx.moveTo(cx,gy); ctx.quadraticCurveTo(cx+Math.sin(t*.7)*C*.04,(gy+top)/2,cx,top); ctx.stroke();
  glow(cx,top,C*.22,L<.5?"140,255,210":"220,250,150",.3+.2*p); ctx.restore();
}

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

// ---------- lire les flux (1.16) ----------
// flowMode : 0 la vue habituelle ; 1 la vue des flux (tout le réseau en lumière, comme une radiographie) ; 2 la vue du milieu (1.18) ; 3 le jardin seul (lianes et filaments effacés)
let flowMode=0; try{ const m=+localStorage.getItem("jardin-flux"); flowMode=m===1||m===2?m:0; }catch(e){}   // le jardin seul ne se retient pas : à la séance suivante, on revoit les lianes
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

// le cercle d'un foyer : une couronne de mousse en pointillés, et des filaments de mycélium qui vont de lui à chaque plante de son cercle
function drawFoyers(L,t){ if(C<LOD_C) return; const neon=L<.5;
  for(const b of boutures()){ const c=state.grid[b]; if(!c||c.t!=="t") continue; const R=foyerR(b), p=cellXY(b), cx=p.x+C/2, cy=p.y+C/2;
    if(!onScreen(p.x-R*C,p.y-R*C,(2*R+1)*C,(2*R+1)*C)) continue;
    ctx.save(); const rad=(R+.5)*C, n=Math.max(16,Math.round(R*7));
    const g=ctx.createRadialGradient(cx,cy,rad*.2,cx,cy,rad); g.addColorStop(0,neon?"rgba(120,255,200,0)":"rgba(120,180,90,0)"); g.addColorStop(1,neon?"rgba(120,255,200,.1)":"rgba(110,170,80,.12)");   // son cercle, à peine teinté
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,cy,rad,0,7); ctx.fill();
    for(let k=0;k<n;k++){ const a=k/n*6.283+t*.02, wob=1+.03*Math.sin(k*1.7+b), x=cx+Math.cos(a)*rad*wob, y=cy+Math.sin(a)*rad*wob, r=Math.max(2,C*(.05+.025*hash(k+b)));   // une couronne de mousse
      ctx.fillStyle=neon?`rgba(140,255,210,${.5+.25*Math.sin(t*1.5+k)})`:`rgba(86,140,70,${.55+.15*Math.sin(t+k)})`; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill();
      ctx.fillStyle=neon?"rgba(220,255,240,.5)":"rgba(160,210,120,.6)"; ctx.beginPath(); ctx.arc(x-r*.3,y-r*.3,r*.4,0,7); ctx.fill(); }
    for(const j of foyerCells(b)){ if(j===b||!rootAt(j)) continue; const q=state.grid[j]; if(!q||!(q.t==="p"||q.t==="m"||q.t==="tb")||cheb(j,b)<1) continue;
      ctx.globalAlpha=.55; mycoThread(mycoPts(j,b),L,t,(j*7+b)%11,0); ctx.globalAlpha=1; }
    ctx.restore(); } }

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
// une plante à qui son milieu ne convient pas : un petit « z » qui monte, de la couleur de ce qui lui manque
// la lanterne vivante (une case à part : elle ne récolte rien)
function drawLanternCell(c,x,y,L,t,i){ const oldS=S; S=C/150; LAN_OIL=c.oil||0; drawForm("lan",1,x+C/2,y+C*.86,t,i*1.7,L); LAN_OIL=1; S=oldS; }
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
// une plante épanouie : quelques étincelles qui montent doucement
function drawBloomMark(c,x,y,t,i){ if(c.sp==="prim") return; if((c.pp||0)>4&&C>=24){ const f=Math.min(1,c.pp/PERLE_T), px=x+C*.68, py=y+C*.84;   // la perle d'ombre qui mûrit à son pied
    if(f>=1) glow(px,py,C*.16,"150,255,230",.35+.2*Math.sin(t*2+i)); drawItem("perle",px,py,0,C*.085*(.5+.5*f)); }
  if(c.lz!==3||c.g<1||C<24) return; for(let q=0;q<3;q++){ const k=(t*.25+q/3+hash(i+q))%1; ctx.fillStyle=`rgba(255,248,200,${.7*Math.sin(k*Math.PI)})`; ctx.beginPath(); ctx.arc(x+C*(.25+.5*hash(i*7+q)),y+C*(.7-.6*k),Math.max(1,C*.022),0,7); ctx.fill(); } }
function drawSleepZ(c,x,y,t,i){ if(!c) return; drawBloomMark(c,x,y,t,i); const lz0=c&&c.lz===0; if(!c||!(c.miss||lz0)||C<24) return; const col=ENV_COL[lz0?"lux":c.miss[0]]||[200,200,200], q=(t*.5+hash(i))%1;
  ctx.save(); ctx.font=`italic bold ${Math.round(C*.2)}px Georgia,serif`; ctx.textAlign="center"; ctx.fillStyle=`rgba(${col.join(",")},${.9*(1-q)})`;
  ctx.fillText("z",x+C*.72+q*C*.08,y+C*.3-q*C*.3); ctx.font=`italic bold ${Math.round(C*.14)}px Georgia,serif`; ctx.fillText("z",x+C*.82+q*C*.08,y+C*.16-q*C*.3); ctx.restore(); }
