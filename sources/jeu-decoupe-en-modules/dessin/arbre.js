"use strict";
// L'Arbre-monde : le tronc et sa sève, ses racines, ses paroles et ses pensées, ses traces, ses boutures et les croissances en cours.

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
// le Cœur du labo : une serre de verre sur un socle de pierre moussue, où pousse l'Arbre-monde.
// Autour du socle, une jauge de sève ambrée montre l'avancée du palier en cours ; la coupole s'illumine à chaque livraison.
const treeFrac=()=>wishF();
function drawHub(x,y,L,t){ drawArbreHub(x,y,L,t); }



// bouture du Cœur : une petite cloche de verre sur un socle moussu, où pousse un rameau de l'Arbre-monde
function drawBouture(c,x,y,L,t,i){
  drawArbreBouture(c,x,y,L,t,i);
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
