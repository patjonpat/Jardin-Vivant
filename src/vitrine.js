// Vitrine graphique (prototype, chargé seulement par dist/vitrine.html, après main.js) : une scène de démonstration
// dans le vrai jeu, avec son moteur et ses dessins. Elle ne lit ni n'écrit aucune sauvegarde (VITRINE, voir monde/partie.js).
// Tout l'expérimental vit ici : on enveloppe des fonctions de dessin existantes ; « Rendu actuel » rend la main aux originales.
// Quatre prototypes : 1 jardin de référence (terrain, racines, ombres, contours, vent), 2 Pyrolle et sa chaleur,
// 3 bulbe d'argile (vide, à moitié, plein, en train de rendre), 4 mycélium entre deux plantes.
{
let EXP=true;
const at=(dc,dr)=>idx(HUB[0]+dc,HUB[1]+dr);
const ZONES=[
  {n:"1 · Jardin de référence",c:[0,1],note:"Terrain fondu : ni damier ni contour, chaque zone s'estompe vers ses bords, en grandes régions cohérentes. Ombres portées selon l'heure, relief léger des plantes, vent qui traverse le jardin, racines hachurées comme à la plume."},
  {n:"2 · Pyrolle",c:[-10,1.5],note:"Silhouette tortueuse, pointes qui rougeoient, air qui ondule au-dessus de la fleur ; les voisines se penchent et prennent la lumière chaude du côté de la braise."},
  {n:"3 · Bulbe d'argile",c:[9,1],note:"Quatre réserves réelles du jeu (le rendu actuel ne les montre pas), dessinées en bulbes : vide, à moitié, plein, et un qui rend ce qu'il gardait."},
  {n:"5 · Prairie de l'arbre",c:[10,7],note:"Ici, la terre fertile n'est pas posée sur la carte : l'arbre la fait naître au bout de ses racines. Elle gagne de proche en proche, avec des bords irréguliers, et s'estompe vers ses lisières. Bouton « Une prairie » pour la regarder pousser."},
  {n:"4 · Mycélium",c:[0,8],note:"Des filaments pâles longent la racine puis s'en écartent pour relier deux plantes ; une lueur lente circule, un nodule s'allume à son passage."}];
// ---------- la scène ----------
function build(){
  treeSay=()=>{}; metaReady=()=>{}; asmBorn=()=>{}; arbreDream=()=>{}; arbreWish=()=>{}; state.arbreSeen=1; state.linkSeen=1;
  for(let r=-7;r<=12;r++) for(let c=-15;c<=14;c++){ const i=at(c,r); if(i<0) continue; state.fog[i]=false; if(state.grid[i]&&state.grid[i].t!=="h") state.grid[i]=null; state.terrain[i]=null; state.root[i]=Math.hypot(c-.5,r-.5)<=5.2?1:0; }
  for(let c=-13;c<=12;c++) state.root[at(c,1)]=1; for(let r=1;r<=9;r++) state.root[at(0,r)]=1;   // des racines qui partent vers chaque zone
  // des régions cohérentes plutôt que des taches : prairies d'un tenant, un étang, des veines allongées (bruit doux)
  const R=(cx,cy,rad,tr,sx=1,sy=1,amp=1.6)=>{ for(let r=-7;r<=12;r++) for(let c=-15;c<=14;c++){ const d=Math.hypot((c-cx)/sx,(r-cy)/sy)+(vnoise(c*.45+cx,r*.45+cy)-.5)*amp; if(d<rad) state.terrain[at(c,r)]=tr; } };
  R(-10.5,1.5,3.3,"fertile",1.3,1); R(-4,2.6,2.3,"fertile",1.3,.9); R(-3.5,8,1.8,"fertile");
  R(4.5,-3.6,2.2,"nappe",1.4,.9); R(3.6,3.6,1.6,"quartz",.7,1.6); R(-10,2,1.3,"charbon",.6,1.5,1); R(9,1,2.4,"argile",1.6,.9); R(13,-2.5,1.1,"fer",.6,1.8);
  const T=(c,r,t)=>{ state.terrain[at(c,r)]=t; }, P=(c,r,sp,o=0)=>{ state.grid[at(c,r)]={t:"p",sp,g:1,tm:0,o,taste:sp==="prim"?{}:undefined}; };
  // 1 : autour de l'arbre
  [[-5,2],[-4,2],[-3,2],[-4,3],[-3,3],[-5,3]].forEach(([c,r])=>T(c,r,"fertile")); P(-5,2,"lumi"); P(-3,2,"clo"); P(-4,3,"lumi");
  [[3,3],[4,3],[4,4],[3,4]].forEach(([c,r])=>T(c,r,"quartz")); P(3,3,"cri"); P(4,4,"gde");
  [[3,-3],[4,-3],[5,-3],[4,-4],[5,-4]].forEach(([c,r])=>T(c,r,"nappe")); P(4,-3,"ros");
  P(-2,-2,"prim"); P(2,-2,"prim");
  // 2 : la Pyrolle et ses voisines
  [[-10,1],[-10,2],[-9,3]].forEach(([c,r])=>T(c,r,"charbon")); P(-10,1,"pyr"); P(-10,2,"sar");
  [[-12,0],[-12,1],[-11,0],[-9,0],[-8,1],[-8,2],[-11,3],[-12,3]].forEach(([c,r])=>T(c,r,"fertile"));
  P(-12,1,"lumi"); P(-11,0,"clo"); P(-9,0,"lumi"); P(-8,2,"clo"); P(-11,3,"lumi");
  P(-9,3,"prim"); startMeta(state.grid[at(-9,3)],at(-9,3));
  // 3 : quatre réserves sur l'argile
  [[7,0],[9,0],[11,0],[9,2]].forEach(([c,r],k)=>{ T(c,r,"argile"); state.grid[at(c,r)]={t:"s",q:Array(k===0?0:k===1?Math.round(BULB_CAP/2):BULB_CAP).fill("light"),o:0,vit:k===3}; });
  // 4 : deux plantes que le mycélium relie
  [[-3,8],[-4,8]].forEach(([c,r])=>T(c,r,"fertile")); P(-3,8,"lumi");
  state.grid[at(3,8)]={t:"m",k:"dist",rec:"verre",plant:1,feed:{quartz:.5},out:null,prog:0,o:0};
  for(let c=-5;c<=5;c++) state.root[at(c,9)]=1; state.root[at(-3,8)]=state.root[at(3,8)]=1;
  // les lianes : des vraies liaisons du jeu
  const H=hubMain(), link=(a,b)=>{ const plan=planLink(a,b); if(plan&&!plan.err) buildLink(a,plan); };
  state.ins=5000; link(at(-5,2),H); link(at(3,3),H); link(at(4,-3),H); link(at(-12,1),at(-9,3));
  state.tech.abeilles=1; state.tech.accord=1; state.armure=12; state.tree.stage=4; state.wish.n=7;
  for(let k=0;k<400;k++) simulate(.1,0);
  { const q=state.grid[at(-9,3)]; if(q) { q.sp="prim"; q.choose=0; q.meta={k:"charbon",st:1,t:12}; } } closeCard&&closeCard();
  state.grid.forEach(c=>{ if(c&&c.t==="b"&&!c.pipe){ c.tr=20; c.mx=20; } });
  RG=null; go(0); refreshTray&&refreshTray();
}
function go(k){ const Z=ZONES[k]; C=Math.min(84,Math.max(52,Math.min(innerWidth,innerHeight)/9)); GX=innerWidth/2-(HUB[0]+Z.c[0]+.5)*C; GY=innerHeight*(innerWidth<700?.3:.42)-(HUB[1]+Z.c[1]+.5)*C;   // au-dessus du panneau
  const n=document.getElementById("vitNote"); if(n) n.textContent=Z.n+" — "+Z.note; document.querySelectorAll("#vit [data-z]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.z===k)); }

// ---------- 1 : jardin de référence ----------
const sunDir=()=>{ const d=dayT/DAY_LEN; return Math.cos(2*Math.PI*(d-.25)); };   // -1 matin, 1 soir : l'ombre tourne avec le soleil
const _drawMap=drawMap;
// le terrain fondu : pas de damier, pas de contour ; chaque terrain s'estompe en approchant de ses bords
// (son intensité vient de la part de cases semblables autour de lui), et ses détails s'effacent avec lui
const sstep=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
function terrainK(i,tr){ const c0=i%COLS, r0=i/COLS|0; let n=0; for(let dr=-2;dr<=2;dr++) for(let dc=-2;dc<=2;dc++){ const cc=c0+dc, rr=r0+dr; if(cc>=0&&rr>=0&&cc<COLS&&rr<ROWS&&state.terrain[rr*COLS+cc]===tr) n++; } return n/25; }
drawMap=function(L,t){ if(true) return _drawMap(L,t);   // 1.7.2 : le terrain peint du jeu remplace ce prototype flou
  const n=1-L, neon=n>.45, fogged=[], cells=[];
  ctx.fillStyle=rgb(mix([12,14,32],[226,204,166],L)); ctx.fillRect(0,0,W,H);
  for(const i of visibleCells()){ const {x,y}=cellXY(i); if(!onScreen(x,y)) continue; if(state.fog[i]){ fogged.push(i); continue; }
    const G=groundOf(biomeOf(i)); ctx.fillStyle=rgb(mix(G[0],G[1],L)); ctx.fillRect(x-.5,y-.5,C+1,C+1); if(state.terrain[i]) cells.push(i); }
  // le sol : quelques lavis très doux, jamais en damier
  for(const i of visibleCells()){ if(hash(i*3)>.18||state.fog[i]) continue; const {x,y}=cellXY(i), cx=x+C*hash(i*5), cy=y+C*hash(i*9), R=C*(.6+hash(i)*.9);
    const g=ctx.createRadialGradient(cx,cy,0,cx,cy,R); g.addColorStop(0,neon?"rgba(80,90,140,.08)":hash(i*17)<.5?"rgba(120,90,50,.06)":"rgba(255,255,255,.08)"); g.addColorStop(1,"rgba(0,0,0,0)"); ctx.fillStyle=g; ctx.fillRect(cx-R,cy-R,2*R,2*R); }
  for(const i of cells){ const tr=state.terrain[i], {x,y}=cellXY(i), grow=(prairie.born[i]?Math.min(1,(performance.now()-prairie.born[i])/1600):1), k=sstep(terrainK(i,tr)*1.35)*grow, col=mix(TLOOK[tr].b[0],TLOOK[tr].b[1],L);
    const cx=x+C*(.5+(hash(i*7)-.5)*.35), cy=y+C*(.5+(hash(i*11)-.5)*.35), R=C*(.8+.45*k)*(.4+.6*grow), al=.3+.6*k;   // des taches rondes qui se chevauchent : ni bloc ni bord net
    const g=ctx.createRadialGradient(cx,cy,0,cx,cy,R); g.addColorStop(0,`rgba(${col.join(",")},${al})`); g.addColorStop(.5,`rgba(${col.join(",")},${al*.8})`); g.addColorStop(1,`rgba(${col.join(",")},0)`); ctx.fillStyle=g; ctx.fillRect(cx-R,cy-R,2*R,2*R); }
  for(const i of cells){ const tr=state.terrain[i], {x,y}=cellXY(i), k=sstep(terrainK(i,tr)*1.35)*(prairie.born[i]?Math.min(1,(performance.now()-prairie.born[i])/1600):1); if(k<.15) continue; ctx.save(); ctx.globalAlpha=k; ctx.lineCap="round";
    if(tr==="fertile"){ ctx.strokeStyle=neon?"rgba(90,255,160,.4)":"rgba(52,104,40,.55)"; ctx.lineWidth=Math.max(1,C*.025); ctx.beginPath();
      for(let q=0;q<3;q++){ const hx=x+C*(.15+.7*hash(i*3+q)), hy=y+C*(.35+.5*hash(i*7+q)), sw=Math.sin(t*1.3+i+q)*C*.015; ctx.moveTo(hx,hy); ctx.lineTo(hx-C*.04+sw,hy-C*.13); ctx.moveTo(hx,hy); ctx.lineTo(hx+sw,hy-C*.17); ctx.moveTo(hx,hy); ctx.lineTo(hx+C*.04+sw,hy-C*.11); } ctx.stroke();
      if(hash(i*17)<.25){ ctx.fillStyle=neon?"#ff8fe0":["#fff3b0","#ffd0e8","#ffffff"][i%3]; ctx.beginPath(); ctx.arc(x+C*(.25+.5*hash(i*29)),y+C*(.25+.5*hash(i*31)),Math.max(1.2,C*.03),0,7); ctx.fill(); } }
    else if(tr==="nappe"){ ctx.strokeStyle=neon?"rgba(80,240,255,.5)":"rgba(255,255,255,.5)"; ctx.lineWidth=Math.max(1,C*.03); for(let q=0;q<2;q++){ const ox=((t*.12+hash(i+q))%1)*C*.4; ctx.beginPath(); ctx.arc(x+C*.3+ox,y+C*(.4+q*.3),C*.1,Math.PI*1.15,Math.PI*1.85); ctx.stroke(); } }
    else if(tr==="quartz"){ for(let q=0;q<2;q++){ const hx=x+C*(.25+.5*hash(i*5+q)), hy=y+C*(.5+.3*hash(i*11+q)), s=C*(.06+.05*hash(i+q)); ctx.fillStyle=neon?"#d9c0ff":"#f1ecfa"; ctx.beginPath(); ctx.moveTo(hx,hy-s*2.4); ctx.lineTo(hx-s,hy); ctx.lineTo(hx+s,hy); ctx.closePath(); ctx.fill(); } }
    else if(TLOOK[tr].ore){ for(let q=0;q<3;q++){ const u=.2+.6*hash(i*5+q), v=.3+.5*hash(i*11+q), rr=C*(.05+.04*hash(i+q*3)); ctx.fillStyle=TLOOK[tr].ore; ctx.beginPath(); ctx.ellipse(x+C*u,y+C*v,rr*1.2,rr,hash(i+q),0,7); ctx.fill(); } }
    ctx.restore(); }
  drawTreeRoots(L,t); drawWarmth(L,t); drawFog(fogged,L,t); };
// une prairie commandée par l'arbre : elle naît au bout de ses racines et gagne de proche en proche, avec des bords irréguliers
const prairie={born:{},q:[],at:0};
function vnoise(x,y){ const xi=Math.floor(x), yi=Math.floor(y), xf=x-xi, yf=y-yi, h=(a,b)=>hash(a*57+b*131), u=xf*xf*(3-2*xf), v=yf*yf*(3-2*yf);
  return (h(xi,yi)*(1-u)+h(xi+1,yi)*u)*(1-v)+(h(xi,yi+1)*(1-u)+h(xi+1,yi+1)*u)*v; }
function prairieStart(){ for(const k in prairie.born){ state.terrain[k]=null; } prairie.born={}; prairie.q=[]; const seen=new Set();
  const cx=10, cy=7, cells=[]; for(let r=3;r<=11;r++) for(let c=6;c<=14;c++){ const d=Math.hypot(c-cx,(r-cy)*1.2)+(vnoise(c*.5,r*.5)-.5)*3; if(d<3.4) cells.push([c,r,d]); }
  cells.sort((a,b)=>a[2]-b[2]).forEach(([c,r])=>prairie.q.push(at(c,r))); prairie.at=performance.now(); }
function prairieTick(){ if(!prairie.q.length) return; const now=performance.now(); if(now-prairie.at<90) return; prairie.at=now; const i=prairie.q.shift(); if(i<0) return; state.terrain[i]="fertile"; prairie.born[i]=now; meadowBorn[i]=now; state.root[i]=1; RG=null; }
const _roots=drawTreeRoots;
drawTreeRoots=function(L,t){ _roots(L,t); if(!EXP||C<LOD_C||!state.root) return;
  // les racines maîtresses hachurées du côté de l'ombre, comme à la plume
  const G=rootGraph(), {c0,r0,c1,r1}=visRange(); ctx.save(); ctx.strokeStyle=L<.45?"rgba(255,140,210,.3)":"rgba(80,52,30,.45)"; ctx.lineWidth=Math.max(.6,C*.008); ctx.beginPath();
  for(let r=r0;r<=r1;r++) for(let c=c0;c<=c1;c++){ const i=idx(c,r); if(!state.root[i]||G.size[i]<4) continue; const S=rootSeg(G,i); if(!S) continue; const w=Math.max(.8,C*Math.min(.085,.011+.015*Math.log2(1+G.size[i])));
    for(let k=1;k<9;k++){ const s=k/9, P=cub(S.P1,S.c1,S.c2,S.P2,s), Q=cub(S.P1,S.c1,S.c2,S.P2,Math.min(1,s+.03)), a=Math.atan2(Q[1]-P[1],Q[0]-P[0])+1.2;
      ctx.moveTo(P[0]+Math.cos(a)*w*.2,P[1]+Math.sin(a)*w*.2); ctx.lineTo(P[0]+Math.cos(a)*w*1.4,P[1]+Math.sin(a)*w*1.4); } }
  ctx.stroke(); ctx.restore(); };
const _plantCell=drawPlantCell;
drawPlantCell=function(c,i,x,y,L,t){
  if(!EXP) return _plantCell(c,i,x,y,L,t);
  // ombre portée : elle s'allonge et tourne avec le soleil, disparaît la nuit
  if(L>.35&&c.g>.3){ const s=sunDir(), len=C*(.25+.25*Math.abs(s)); ctx.save(); ctx.translate(x+C/2,y+C*.86); ctx.transform(1,0,s*.9,1,0,0);
    const g=ctx.createLinearGradient(0,0,0,-len); g.addColorStop(0,`rgba(60,40,20,${.32*L})`); g.addColorStop(1,"rgba(60,40,20,0)");
    ctx.fillStyle=g; ctx.scale(1,-.35); ctx.beginPath(); ctx.ellipse(0,len*.55,C*.16,len*.6,0,0,7); ctx.fill(); ctx.restore(); }
  // la chaleur vue de près : la lumière chaude vient du côté de la braise
  const [h,dx]=heatVec(i), hot=c.t==="p"&&SPECIES[c.sp].heat;
  // contour encré et léger relief, puis le vent qui passe en vague sur tout le jardin
  ctx.save(); ctx.shadowColor=L>.5?"rgba(50,30,15,.35)":"rgba(0,0,0,.5)"; ctx.shadowBlur=lowFx?0:C*.02; ctx.shadowOffsetY=C*.012;
  const tw=t+.7*Math.sin(t*.35-x/(C*5))+.25*Math.sin(t*1.7-x/(C*2));
  _plantCell(c,i,x,y,L,tw); ctx.restore();
  if(h>.05&&!hot&&c.g>=1){ ctx.save(); ctx.globalCompositeOperation="lighter"; const gx=x+C/2-dx*C*.18, g=ctx.createRadialGradient(gx,y+C*.45,0,gx,y+C*.45,C*.42);
    g.addColorStop(0,`rgba(255,120,40,${.22*h})`); g.addColorStop(1,"rgba(255,120,40,0)"); ctx.fillStyle=g; ctx.fillRect(x,y,C,C); ctx.restore(); }
  if(hot&&c.g>=1) pyrolleAir(x+C/2,y+C*.2,t,L,i); };
// ---------- 2 : l'air qui ondule au-dessus d'une braise, des pointes qui rougeoient ----------
function pyrolleAir(x,y,t,L,i){ ctx.save(); ctx.lineCap="round";
  for(let k=0;k<3;k++){ const q=(t*.35+k/3)%1, a=Math.sin(q*Math.PI)*(L<.5?.35:.22); ctx.strokeStyle=`rgba(255,${L<.5?170:200},${L<.5?120:160},${a})`; ctx.lineWidth=Math.max(1,C*.015); ctx.beginPath();
    for(let s=0;s<=10;s++){ const yy=y-q*C*.6-s*C*.025, xx=x+(k-1)*C*.09+Math.sin(s*.9+t*3+k)*C*.025; s?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy); } ctx.stroke(); }
  for(let k=0;k<5;k++){ const f=.5+.5*Math.sin(t*3.1+k*1.7+i); glow(x+(hash(i+k)-.5)*C*.5,y+C*.25+(hash(i*3+k)-.5)*C*.3,C*.07,"255,140,60",.35*f); }
  ctx.restore(); }
// ---------- 3 : le bulbe d'argile, à la place de la réserve ----------
// les bulbes : des cellules {t:"s"} propres à la vitrine (le jeu ne les dessine pas), peintes à chaque image en mode expérimental
const BULB_CAP=40;
function vitBulbs(L){ if(!EXP) return; const t=performance.now()/1000;
  state.grid.forEach((c,i)=>{ if(!c||c.t!=="s") return; const {x,y}=cellXY(i); if(!onScreen(x,y)) return;
    if(c.vit){ const ph=(t%14)/14; c.q.length=Math.round(BULB_CAP*(ph<.5?ph*2:1-(ph-.5)*2)); c.giving=ph>=.5; }
    drawBulb(x+C/2,y+C*.72,C/110,c.q.length/BULB_CAP,!!c.giving,t,L); }); }
// ---------- 4 : le mycélium entre deux plantes ----------
const _warm=drawWarmth;
drawWarmth=function(L,t){ _warm(L,t); if(!EXP||C<LOD_C) return;
  const a=cellXY(at(-3,8)), b=cellXY(at(3,8)), ax=a.x+C/2, ay=a.y+C*.86, bx=b.x+C/2, by=b.y+C*.86, night=L<.5;
  const M=[[ax,ay],[ax+C*.9,ay+C*.55],[(ax+bx)/2,ay+C*.75],[bx-C*.9,by+C*.55],[bx,by]];
  const mp=q=>{ const n=M.length-1, k=Math.min(n-1,Math.floor(q*n)), f=q*n-k, p=M[k], r=M[k+1]; return [p[0]+(r[0]-p[0])*f, p[1]+(r[1]-p[1])*f+Math.sin(f*Math.PI)*C*.06]; };
  const cyc=(t%5)/5, act=cyc<.6;
  ctx.save(); ctx.lineCap="round";
  for(let s=0;s<4;s++){ ctx.strokeStyle=night?`rgba(210,255,240,${.3+.3*act})`:`rgba(252,248,236,${.55+.3*act})`; ctx.lineWidth=Math.max(.6,C*(s?.006:.01)); ctx.beginPath();
    for(let k=0;k<=48;k++){ const p=mp(k/48), o=Math.sin(k*.9+s*2.1)*C*(.02+s*.015)+Math.sin(k*.27+s)*C*.03; k?ctx.lineTo(p[0],p[1]+o):ctx.moveTo(p[0],p[1]+o); } ctx.stroke(); }
  for(let k=1;k<7;k++){ const p=mp(k/7), lit=act&&Math.abs(cyc/.6-k/7)<.08; if(lit) glow(p[0],p[1],C*.18,night?"200,255,230":"255,236,150",.6);
    ctx.fillStyle=lit?"#fff6c8":night?"rgba(220,255,240,.8)":"#fbf6e6"; ctx.beginPath(); ctx.arc(p[0],p[1],Math.max(1.5,C*.022),0,7); ctx.fill(); }
  if(act){ const p=mp(cyc/.6); glow(p[0],p[1],C*.2,night?"200,255,230":"255,236,150",.7); ctx.fillStyle="#fff6c8"; ctx.beginPath(); ctx.arc(p[0],p[1],Math.max(2,C*.03),0,7); ctx.fill(); }
  else glow(bx,by-C*.5,C*.45*(1-(cyc-.6)/.4),"255,217,74",.4);
  ctx.restore(); };
// ---------- étiquettes des zones, et le panneau ----------
const _thought=drawThought;
drawThought=function(L,t){ prairieTick(); vitBulbs(L); _thought(L,t); ctx.save(); ctx.font=`italic ${Math.round(Math.max(12,C*.2))}px Georgia,serif`; ctx.textAlign="center";
  ZONES.forEach(Z=>{ const x=GX+(HUB[0]+Z.c[0]+.5)*C, y=GY+(HUB[1]+Z.c[1]-1.6)*C; if(Z.c[0]===0&&Z.c[1]===1) return; const w=ctx.measureText(Z.n).width+16;
    ctx.fillStyle=L>.5?"rgba(255,251,238,.9)":"rgba(14,24,40,.85)"; ctx.beginPath(); ctx.roundRect(x-w/2,y-C*.17,w,C*.3,C*.15); ctx.fill(); ctx.fillStyle=L>.5?"#3b2a1c":"#cfeedd"; ctx.fillText(Z.n,x,y+C*.04); });
  ctx.restore(); };
const css=document.createElement("style"); css.textContent=`#toast,#order,#tray,#actions{display:none!important}
#vit{position:fixed;left:max(12px,env(safe-area-inset-left,0px));bottom:max(12px,env(safe-area-inset-bottom,0px));z-index:20;max-width:min(430px,calc(100vw - 24px));background:rgba(251,246,234,.96);color:#3b2a1c;border-radius:16px;padding:12px 14px;box-shadow:0 4px 18px #0004;font:15px/1.4 Georgia,serif}
#vit b{font-size:17px}#vit .row{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#vit button{font:inherit;font-size:14px;border:1px solid #d8c7a6;background:#fffaf0;border-radius:999px;padding:6px 12px;min-height:36px;cursor:pointer;color:#3b2a1c}
#vit button[aria-pressed=true]{background:#3b2a1c;color:#fbf6ea}#vit p{margin:8px 0 0;font-size:14px;color:#5a4634}
@media(max-width:700px){#vit{padding:8px 10px;font-size:13px}#vit b{font-size:15px}#vit button{font-size:12px;padding:4px 9px;min-height:32px}#vit .row{gap:4px;margin-top:5px}#vit p{font-size:12px;margin-top:5px}}`;
document.head.appendChild(css);
const box=document.createElement("div"); box.id="vit";
box.innerHTML=`<b>Vitrine graphique</b> <span style="color:#7a6450;font-size:13px">prototype, aucune sauvegarde</span>
<div class="row"><button data-r="1" aria-pressed="true">Rendu expérimental</button><button data-r="0" aria-pressed="false">Rendu actuel</button></div>
<div class="row">${ZONES.map((Z,k)=>`<button data-z="${k}">${Z.n}</button>`).join("")}</div>
<div class="row"><button data-s="d">Jour</button><button data-s="n">Nuit</button><button data-p="1">Une prairie</button></div><p id="vitNote"></p>`;
document.body.appendChild(box);
box.onclick=e=>{ const b=e.target.closest("button"); if(!b) return;
  if(b.dataset.r!=null){ EXP=b.dataset.r==="1"; box.querySelectorAll("[data-r]").forEach(x=>x.setAttribute("aria-pressed",x===b)); }
  if(b.dataset.z!=null) go(+b.dataset.z);
  if(b.dataset.s) dayT=DAY_LEN*(b.dataset.s==="n"?.75:.3);
  if(b.dataset.p){ go(ZONES.findIndex(Z=>Z.n.startsWith("5"))); prairieStart(); } };
globalThis.vitrineSet=(o={})=>{ if(o.exp!=null) EXP=o.exp; if(o.zone!=null) go(o.zone); };
build();
}
