// MAQUETTES DES BIOMES · 6. LES SCÈNES : où l'on pose quoi sur la carte pour les montrer.
// Une fonction par scène (buildMarais, buildChaud, buildRafts…, et la fleurothèque buildFlore, rangée par monde dans FLX_G),
// toutes appelées par build(). Un nouveau monde = une fonction buildXxx ici, appelée dans build().
// ---------- les Ténèbres ----------
function build(){
  treeSay=()=>{}; metaReady=()=>{}; asmBorn=()=>{}; arbreDream=()=>{}; arbreWish=()=>{}; mycoFirst=()=>{}; state.arbreSeen=1; state.linkSeen=1;
  const C0=-6, C1=34, R0=-8, R1=20;
  for(let r=R0;r<=R1;r++) for(let c=C0;c<=C1;c++){ const i=at(c,r); if(i<0) continue; state.fog[i]=false; if(state.grid[i]&&state.grid[i].t!=="h") state.grid[i]=null; state.terrain[i]=null;
    state.root[i]=Math.hypot(c-.5,r-.5)<=4.2?1:0; BIOME_MAP[i]=c+.5+1.6*Math.sin(r*.55+.8)+.9*Math.sin(r*1.7)>=14?SERRE:0; }
  state.dark=[]; state.puits=[]; state.shadeV=(state.shadeV||0)+1;
  const T=(c,r,t)=>{ state.terrain[at(c,r)]=t; }, P=(c,r,sp,g=1)=>{ state.grid[at(c,r)]={t:"p",sp,g,tm:0,o:0,taste:sp==="prim"?{}:undefined}; };
  // la prairie de l'arbre, à l'ouest de la scène
  for(let r=-3;r<=5;r++) for(let c=-5;c<=6;c++){ if(Math.hypot((c-1.5)*.8,(r-1.5))<3.6+Math.sin(c*1.3+r)*.5&&!state.grid[at(c,r)]) T(c,r,"fertile"); }
  P(-3,2,"lumi"); P(-2,4,"clo"); P(4,3,"lumi"); P(3,-1,"clo");
  // le canyon : un fond de deux cases entre deux parois, qui serpente vers l'est
  const mid=c=>1+Math.round(Math.sin(c*.33)*1.1);
  for(let c=14;c<=34;c++){ const m=mid(c); for(let r=m-3;r<=m+3;r++){ const d=r-m; if(d===-2||d===1){ if(c>=15) T(c,r,"falaise"); } } }
  for(let c=15;c<=34;c++){ const m=mid(c); [m-1,m].forEach(r=>{ if(state.terrain[at(c,r)]==="falaise") state.terrain[at(c,r)]=null; }); }
  [[22,0],[23,0],[27,0],[28,1],[29,1]].forEach(([c,r])=>{ const m=mid(c); T(c,m-1+(r%2),"humus"); });
  // la grotte : une voûte de falaise autour d'une poche de nuit noire, une entrée au nord, un puits au milieu
  const gx=22, gy=11.5, rx=5.2, ry=3.6;
  for(let r=6;r<=17;r++) for(let c=15;c<=29;c++){ const d=Math.hypot((c+.5-gx)/rx,(r+.5-gy)/ry); if(d>=1.45) continue; const i=at(c,r);
    if(d>=1){ const ang=Math.atan2(r+.5-gy,c+.5-gx); if(Math.abs(ang+Math.PI/2)<.32) continue; state.terrain[i]="falaise"; }
    else state.dark.push(i); }
  const pu=[at(22,11),at(23,11),at(22,12)]; pu.forEach(i=>{ state.dark.splice(state.dark.indexOf(i),1); state.puits.push(i); });
  [[17,12],[18,13],[25,13]].forEach(([c,r])=>T(c,r,"humus"));
  // les plantes des Ténèbres
  P(17,mid(17)-1,"lumi"); P(21,mid(21),"myn"); P(22,mid(22)-1,"myn"); P(23,mid(23)-1,"cla"); P(28,mid(28),"cla"); P(27,mid(27)-1,"myn");
  state.grid[at(25,mid(25))]={t:"ln",oil:1,o:0};
  P(22,11,"hel"); P(23,11,"hel"); state.grid[at(22,11)].lim=.8; state.grid[at(23,11)].lim=.1;
  P(20,12,"cla"); P(25,11,"cla"); P(24,13,"cla"); state.root[at(25,11)]=1;   // autour du puits, dans le noir : elles nourrissent l'Héliante de limon
  P(19,14,"per"); P(24,14,"per");   // au plus profond : les Perlières
  P(25,13,"myn"); P(17,12,"myn"); P(18,13,"myn");   // les spores luisantes des lanternes
  state.grid[at(22,12)]={t:"tb",q:{light:6},o:0,ph:4};
  { const j=at(26,12); state.dark.splice(state.dark.indexOf(j),1); state.puits.push(j); state.grid[j]={t:"p",sp:"prim",g:1,tm:0,o:0,taste:{},meta:{k:"puits",st:1,t:0}}; }   // un second puits, loin des Clavaires : la pousse attend son limon
  state.grid[at(20,9)]={t:"ln",oil:.9,o:0}; state.grid[at(18,10)]={t:"ln",oil:.9,o:0};   // deux lumières : une clairière près de l'entrée
  [[17,12],[18,13],[21,12],[24,11],[19,14],[24,14],[18,10],[19,10],[20,9],[19,12],[19,13],[20,13],[21,13],[22,13],[23,13],[24,13],[20,12],[18,11],[17,11]].forEach(([c,r])=>{ state.root[at(c,r)]=1; });
  // un autre pli, au nord : l'entrée d'un canyon que l'arbre ne connaît pas encore
  const mid2=c=>-5+Math.round(Math.sin(c*.45)*1.1);
  for(let c=15;c<=26;c++){ const m=mid2(c); T(c,m-2,"falaise"); T(c,m+1,"falaise"); if(c>=21) T(c,m+2,"falaise"); }
  for(let c=15;c<=26;c++){ const m=mid2(c); [m-1,m].forEach(r=>{ state.terrain[at(c,r)]=null; }); }
  // la racine curieuse : partie d'elle-même, elle longe la lisière et s'engage dans ce pli
  const path=[[2,-1],[3,-1],[4,-1],[5,-2],[6,-2],[7,-2],[8,-2],[8,-3],[9,-3],[10,-3],[11,-3],[12,-4],[13,-4],[14,-4],[15,mid2(15)],[16,mid2(16)]];
  for(let k=1;k<path.length;k++){ const [a,b]=path[k-1], [c,d]=path[k]; state.root[at(c,d)]=1; if(a!==c&&b!==d) state.root[at(c,b)]=1; }
  LOST.cells=path.map(([c,r])=>at(c,r)); LOST.tip=at(17,mid2(17));
  for(let r=-1;r<=1;r++) state.root[at(2,r)]=1;
  // le réseau d'une partie plus avancée : par le sud jusqu'au canyon et à la grotte
  for(let r=2;r<=6;r++) state.root[at(1,r)]=1; for(let c=1;c<=20;c++) state.root[at(c,6)]=1;
  for(let r=2;r<=10;r++) state.root[at(20,r)]=1; for(let c=16;c<=20;c++) state.root[at(c,2)]=1;
  [[19,11],[19,12],[20,11],[21,11],[22,11],[23,11],[22,12],[24,12],[25,12],[25,13],[20,9],[20,10]].forEach(([c,r])=>{ state.root[at(c,r)]=1; });
  for(let c=16;c<=29;c++) state.root[at(c,mid(c)-1)]=1; state.root[at(28,mid(28))]=1; state.root[at(21,mid(21))]=1; state.root[at(25,mid(25))]=1;
  buildFlore(); buildMarais(); buildChaud(); buildBraise(); buildFroid(); buildGrottes(); buildPoas(); buildBlessees(); buildRafts(); buildBubbles(); buildFlames(); buildMetaux(); buildFunExtras();
  state.ins=5000; state.tech.cross=1; state.tech.tunnel=1; state.myco=2; state.tree.stage=4; state.wish.n=7; state.disc.push("myn","cla","hel","lan","lumi","clo");
  ECHAUFFE=true; for(let k=0;k<300;k++){ simulate(.1,0); state.grid.forEach((c,i)=>{ if(c&&c.t==="ln") c.oil=Math.max(c.oil,(i===at(20,9)||i===at(18,10))?.8:0); if(c&&c.rec==="graine"){ c.feed.perle=Math.max(c.feed.perle||0,.6); c.feed.rayon=Math.max(c.feed.rayon||0,.6); } }); }
  ECHAUFFE=false;
  placeTisseuse(at(19,10));
  state.grid[at(25,mid(25))].oil=LAN_SAP;   // la lanterne du canyon : sans spores, elle vit de sève
  // la croissance qui peine, au bout de la racine
  state.grow=(state.grow||[]).filter(g=>!g.lost); LOST.g={k:"root",i:LOST.tip,need:40,got:14,lost:1}; state.grow.push(LOST.g);
  RG=null; go(0);
}

// ---------- le Marais ----------
function buildMarais(){ const T=(c,r,t)=>{ state.terrain[at(c,r)]=t; }, P=(c,r,sp)=>{ state.grid[at(c,r)]={t:"p",sp,g:1,tm:0,o:0}; }, R=(c,r)=>{ state.root[at(c,r)]=1; };
  const shore=r=>-10+Math.round(Math.sin(r*.6)*.8);
  for(let r=-6;r<=16;r++) for(let c=-36;c<=-7;c++){ const i=at(c,r); state.fog[i]=false; state.grid[i]=null; state.terrain[i]=null; state.root[i]=0;
    if(c<=shore(r)+1) BIOME_MAP[i]=MARAIS; if(c<=shore(r)) state.terrain[i]="vase";
    const dn=Math.hypot((c-shore(r)+4.5)/5.2,(r-11)/2.7)+.12*Math.sin(c*.9+r*1.3); if(c<=shore(r)&&dn<1) state.terrain[i]="vasenoire";
    if(c<-22&&hash(c*7.3+r*3.1)>.86&&r<7) state.terrain[i]="nappe"; }
  // le chemin des racines, de la prairie à la rive
  for(let c=-6;c<=-1;c++){ R(c,3); R(c,10); } for(let c=shore(3)+1;c<=-6;c++) R(c,3); for(let c=shore(10)+1;c<=-6;c++) R(c,10); for(let r=3;r<=10;r++) R(-6,r); for(let r=-1;r<=3;r++) R(-1,r);
  // les îlots : quatre Spongieuses, d'un pas en un pas ; les trois premières ont fini, la dernière boit encore
  const s1=shore(3), S=[[s1,3],[s1-2,4],[s1-4,3],[s1-6,4]]; SPG=[];
  MARSH=[]; for(let r=-6;r<=16;r++) for(let c=-36;c<=-7;c++){ const i=at(c,r); if(state.terrain[i]==="vase") MARSH.push(i); }
  S.forEach(([c,r],k)=>{ P(c,r,"spg"); R(c,r); SPG.push(at(c,r));
    for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){ if(!dr&&!dc) continue; const j=at(c+dc,r+dr); if(state.terrain[j]!=="vase") continue; state.terrain[j]="butte"; if(k<3) state.root[j]=1; } });
  DEMO.s=at(S[3][0],S[3][1]); DEMO.t=0; DEMO.on=true;
  P(s1-2,5,"tbr"); R(s1-2,5); P(s1-4,2,"tbr"); R(s1-4,2);   // les Tourbières, où la terre ferme touche la vase
  placeVanniere(at(s1-2,5));
  P(shore(7),7,"lumi"); R(shore(7),7); R(shore(7)+1,7); for(let r=3;r<=7;r++) R(shore(r)+1,r);   // les pieds dans l'eau
  // la vase noire : deux Respirantes, et les plantes qu'elles font respirer
  const s2=shore(10); P(s2,10,"rsp"); R(s2,10); P(s2-2,11,"rsp"); R(s2-1,10); R(s2-1,11); R(s2-2,11);
  P(s2-1,9,"lumi"); R(s2-1,9); P(s2-3,10,"clo"); R(s2-3,10); P(s2+1,12,"clo"); R(s2+1,12); R(s2+1,11);
  for(let r=8;r<=13;r++) if(state.terrain[at(shore(r)+1,r)]) state.terrain[at(shore(r)+1,r)]=null; }

// ---------- la Tisseuse ----------
function placeTisseuse(near){ const c0=near%COLS, r0=near/COLS|0; let best=-1, bd=99;
  for(let dr=-3;dr<=3;dr++) for(let dc=-3;dc<=3;dc++){ const i=(r0+dr)*COLS+c0+dc; if(state.grid[i]||state.terrain[i]==="falaise"||!clair(i)||tisSide(i)<0) continue; const d=Math.hypot(dc,dr); if(d<bd){ bd=d; best=i; } }
  if(best<0) return; state.grid[best]={t:"p",sp:"tis",g:1,tm:0,o:0,gp:.55}; state.root[best]=1; TIS=[best]; }

// ---------- le chaud ----------
function buildChaud(){ const T=(c,r,t)=>{ state.terrain[at(c,r)]=t; }, P=(c,r,sp)=>{ state.grid[at(c,r)]={t:"p",sp,g:1,tm:0,o:0}; }, R=(c,r)=>{ state.root[at(c,r)]=1; };
  for(let r=21;r<=42;r++) for(let c=-10;c<=27;c++){ const i=at(c,r); state.fog[i]=false; state.grid[i]=null; state.terrain[i]=null; state.root[i]=0; BIOME_MAP[i]=VOLC; }
  HOT.length=0; [[4,30],[13,33]].forEach(([c,r])=>{ T(c,r,"geyser"); HOT.push({x:HUB[0]+c+.5,y:HUB[1]+r+.5}); });
  for(let r=6;r<=27;r++) R(1,r); for(let c=1;c<=4;c++) R(c,27);   // les racines, depuis l'arbre
  // à leur bonne distance
  P(5,30,"fum"); P(3,31,"fum"); P(6,31,"pyr"); P(4,27,"pyr"); P(2,32,"pyr"); P(8,29,"rbm"); P(1,27,"rbm");
  // mal placées
  P(5,31,"pyr"); P(4,34,"fum"); P(6,32,"lumi");
  [[5,30],[3,31],[6,31],[2,32],[8,29],[1,27],[5,31],[4,34],[6,32],[3,30],[4,31],[2,31],[2,30],[3,32],[4,32],[4,33],[5,32],[7,30],[8,30],[6,30],[1,28],[1,29],[2,29],[2,28]].forEach(([c,r])=>R(c,r));
  // le volcan est nourri par la mèche (option A, retenue par Jonas) : de Pyrolle en Pyrolle, ravivée près de la seconde source
  EMB.length=0; ELANES.length=0;
  const vm=[[8,33],[10,34],[12,35],[14,36],[16,37],[18,37]].map(([c,r])=>{ P(c,r,"pyr"); return at(c,r); });
  ELANES.push({m:"hop",nodes:[at(6,31),...vm,at(21,37)],vol:1,every:3,t:1});
  VOL.i=at(21,37); VOL.ready=.3; VOL.cells=[]; for(let r=34;r<=40;r++) for(let c=17;c<=25;c++){ const d=Math.hypot(c-21,r-37); if(d<=3.6&&d>=1.2&&!state.grid[at(c,r)]) VOL.cells.push(at(c,r)); }
  [[19,35],[23,35],[19,39],[24,38],[22,40]].forEach(([c,r])=>{ P(c,r,"fdc"); VOL.cells.push(at(c,r)); }); }

// une liane posée à la main le long d'une suite de cases (chaque pièce tournée vers la suivante) ; rend les cases
function liane(cells){ return cells.map(([c,r],k)=>{ const i=at(c,r), n=cells[k+1]; const d=!n?0:n[0]>c?0:n[1]>r?1:n[0]<c?2:3; state.grid[i]={t:"b",d,item:null}; return i; }); }
// le banc d'essai de la braise vive : quatre carrés, une source chacun, un chemin qui échoue (en haut) et un qui réussit (en bas)
const BRAISE_Q=[{c:-7,r:61},{c:13,r:61},{c:-7,r:74},{c:13,r:74}];
function buildBraise(){ const P=(c,r,sp,o)=>{ const i=at(c,r); state.grid[i]={t:"p",sp,g:1,tm:0,o:o??3}; return i; };
  for(let r=55;r<=80;r++) for(let c=-11;c<=28;c++){ const i=at(c,r); state.fog[i]=false; state.grid[i]=null; state.terrain[i]=null; state.root[i]=0; BIOME_MAP[i]=VOLC; }
  HOT_B.length=0; BRAISE_Q.forEach(q=>{ state.terrain[at(q.c,q.r)]="geyser"; HOT_B.push({x:HUB[0]+q.c+.5,y:HUB[1]+q.r+.5}); });
  const src2=(c,r)=>{ state.terrain[at(c,r)]="geyser"; HOT_B.push({x:HUB[0]+c+.5,y:HUB[1]+r+.5}); };
  // A. la mèche : en haut, des Pyrolles loin de la chaleur, la braise s'éteint en route ; en bas, deux relais près d'une seconde source
  src2(3,66);
  const mA=[[-5,59],[-3,59],[-1,59],[1,59],[3,59],[5,59]].map(([c,r])=>P(c,r,"pyr")); mA.push(P(7,59,"cou"));
  const mB=[[-5,63],[-3,63],[-1,63],[1,64],[3,63],[5,63]].map(([c,r])=>P(c,r,"pyr")); mB.push(P(7,63,"cou"));
  ELANES.push({m:"hop",nodes:mA,every:4},{m:"hop",nodes:mB,every:4,t:2});
  // B. les scarabées : en haut, une fleur froide sur le chemin, ils n'osent pas s'y poser ; en bas, des fleurs tièdes et chaudes en gué
  src2(22,66);
  const bA=[P(15,59,"pyr"),P(19,58,"rbm"),P(23,59,"rbm"),P(26,59,"cou")];
  const bB=[P(15,63,"pyr"),P(18,64,"rbm"),P(21,64,"pyr"),P(25,63,"cou")];
  ELANES.push({m:"bug",nodes:bA,every:4,max:1,t:3},{m:"bug",nodes:bB,every:4,max:1,t:3.5});
  // C. les fissures : une veine qui part de la source, avec une branche morte ; la Couveuse au bord la cueille, l'autre, à deux cases, non
  const fc=[]; for(let c=-6;c<=7;c++) fc.push(at(c,74+Math.round(1.2*Math.sin((c+6)*.45))));
  const fb=[at(-1,74),at(-1,73),at(0,72),at(1,71),at(2,70),at(3,70)];
  FISS.length=0; FISS.push([at(-7,74),...fc],fb);
  const cC=[P(-5,76,"pyr"),P(8,74,"cou",0),P(5,69,"cou")];
  ELANES.push({m:"fis",nodes:[at(-7,74),...fc],end:cC[1],catch:cC.slice(0,2),every:5},{m:"fis",nodes:[at(-7,74),...fc.slice(0,6),...fb],catch:[cC[2]],every:5,t:2.5});
  // D. la liane gainée : en haut, la braise nue brûle la liane ; en bas, une Potière à sa bonne distance la gaine d'argile
  const dA=[]; for(let c=16;c<=25;c++) dA.push([c,72]); P(15,72,"pyr"); P(26,72,"cou",0);
  ELANES.push({m:"lia",nodes:[at(15,72),...liane(dA),at(26,72)],every:5});
  P(14,76,"pyr"); P(15,75,"pot"); const dB=[]; for(let c=16;c<=25;c++) dB.push([c,75]); P(26,75,"cou",0);
  ELANES.push({m:"lia",nodes:[at(14,76),at(15,75),...liane(dB),at(26,75)],every:5,t:2.5}); }

// ---------- le froid ----------
// quatre bandes, de haut en bas : le gel et le dégel (adret au soleil, ubac derrière une crête), l'allée chaude d'un Sarment,
// l'abri du Coussinet et les graines anciennes, les fleurs de givre
const FX=38;   // la colonne où commence la terre ferme, à l'ouest des Glaces
function buildFroid(){ const MONT=BIOME_LIST.indexOf("montagne")+1, A=(c,r)=>at(FX+c,r);
  const P=(c,r,sp,o)=>{ const i=A(c,r); state.grid[i]={t:"p",sp,g:1,tm:0,o:o??3}; return i; };
  GELS.length=0; THAW.clear(); UBAC.clear(); RFRONT.length=0; ANC.length=0; FROSTG.length=0; FROSTSLOT=new Set();
  for(let r=17;r<=59;r++) for(let c=-1;c<=37;c++){ const i=A(c,r); state.fog[i]=false; state.grid[i]=null; state.root[i]=0; BIOME_MAP[i]=MONT; state.terrain[i]=c<=1?null:"gel"; if(c>1) GELS.push(i); }
  for(let r=17;r<=59;r++) state.root[A(0,r)]=1;   // une grosse racine, le long de la terre ferme, partie d'un foyer posé au bord des Glaces
  state.grid[A(0,38)]={t:"t"};
  const ridge=(r,c0,c1)=>{ for(let c=c0;c<=c1;c++){ const i=A(c,r); state.terrain[i]="falaise"; } };
  // 1. le gel et le dégel : une crête ; au nord l'ubac, au sud l'adret
  ridge(24,3,34); for(let r=18;r<=23;r++) for(let c=2;c<=37;c++) UBAC.add(A(c,r));
  const row=(r,c1)=>{ const a=[]; for(let c=1;c<=c1;c++) a.push(A(c,r)); return a; };
  RFRONT.push({cells:row(28,30),keep:1},{cells:row(21,30),keep:1});
  P(4,19,"pyr"); P(12,20,"gvn"); P(20,22,"gvn"); P(28,20,"gvn");
  // 2. l'allée chaude : tout est à l'ubac ; un Sarment ardent tend sa liane sur seize cases, la racine la suit jour et nuit
  ridge(30,3,34); for(let r=31;r<=38;r++) for(let c=2;c<=37;c++) UBAC.add(A(c,r));
  state.terrain[A(2,34)]=null; P(2,34,"sar",0);
  const al=[]; for(let c=3;c<=18;c++) al.push([FX+c,34]); liane(al);
  P(19,34,"cou");
  RFRONT.push({cells:row(35,24),keep:1},{cells:row(37,24),keep:1});
  P(10,33,"gvn"); P(14,37,"gvn");
  // 3. l'abri et les graines anciennes, au soleil : une graine seule, une graine gardée par un Coussinet
  for(const [c,r,p] of [[8,44,.3],[22,44,.55]]) ANC.push({i:A(c,r),p,free:0});
  P(23,44,"cou"); P(15,46,"gvn");
  // 4. les fleurs de givre, à l'ubac d'une dernière crête
  ridge(49,3,34); for(let r=50;r<=58;r++) for(let c=2;c<=37;c++){ UBAC.add(A(c,r)); if(c>=4&&c<=34&&r>=51&&r<=57) FROSTSLOT.add(A(c,r)); }
  [[7,53],[14,55],[20,52],[27,54],[32,56]].forEach(([c,r],k)=>{ P(c,r,"gvn"); FROSTG.push({i:A(c,r),f:0,k}); });
  GELS.forEach(i=>THAW.set(i,UBAC.has(i)?0:(light()>.5?.7:0))); }

// ---------- les grottes de glace (froid et ténèbres) ----------
// une source chaude au pied du glacier, une mèche de Pyrolles jusqu'au bouchon de glace ; derrière, la grotte dans la nuit noire,
// une lanterne au bout d'une veine de glace qui mène à une poche lointaine
function buildGrottes(){ const MONT=BIOME_LIST.indexOf("montagne")+1, A=(c,r)=>at(FX+c,r);
  const P=(c,r,sp,o)=>{ const i=A(c,r); state.grid[i]={t:"p",sp,g:1,tm:0,o:o??3}; return i; };
  PAL.cols=[]; PAL.lake=[];
  for(let r=60;r<=79;r++) for(let c=-1;c<=41;c++){ const i=A(c,r); state.fog[i]=false; state.grid[i]=null; state.root[i]=0; BIOME_MAP[i]=MONT; state.terrain[i]=c<=1?null:"gel"; if(c>1&&c<16) GELS.push(i); }
  for(let r=60;r<=79;r++){ state.root[A(0,r)]=1; for(let c=2;c<=15;c++) UBAC.add(A(c,r)); }   // le glacier, à l'ombre du massif
  // dehors : une source chaude, la mèche
  state.terrain[A(5,64)]="geyser"; HOT_B.push({x:HUB[0]+FX+5.5,y:HUB[1]+64.5});
  const mm=[P(7,65,"pyr"),P(9,66,"pyr"),P(11,67,"pyr"),P(13,67,"pyr")];
  // la paroi de la grotte, percée d'une entrée bouchée par la glace
  for(let r=60;r<=79;r++){ if(r!==67) state.terrain[A(16,r)]="falaise"; } for(let c=16;c<=41;c++){ state.terrain[A(c,60)]="falaise"; state.terrain[A(c,79)]="falaise"; } for(let r=60;r<=79;r++) state.terrain[A(41,r)]="falaise";
  PLUG.i=A(16,67); PLUG.m=0; state.terrain[PLUG.i]="bouchon";
  ELANES.push({m:"hop",nodes:[...mm,PLUG.i],plug:1,every:3.5,t:1});
  // dedans : le palais des glaces, une grande salle dans la nuit noire, un sol de glace, des colonnes et un lac gelé
  for(let r=61;r<=78;r++) for(let c=17;c<=40;c++){ const i=A(c,r); state.terrain[i]="glacepal"; state.dark.push(i);
    if(Math.hypot((c-28.5)/6,(r-65.5)/2.4)<1){ PAL.lake.push(i); } }
  PAL.e={x:HUB[0]+FX+29,y:HUB[1]+66,rx:6.4,ry:2.7}; PAL.box={c0:HUB[0]+FX+16,c1:HUB[0]+FX+41,r0:HUB[1]+60,r1:HUB[1]+79};
  // des colonnes le long de la veine (elles s'allumeront), d'autres au loin, dans le noir (de grandes ombres bleues)
  [[23,71],[27,71],[31,71],[25,62],[29,61.6],[33,62],[37,63],[20,76],[25,77],[30,76],[39,69],[21,63]].forEach(([c,r])=>PAL.cols.push(A(c,Math.round(r))));
  state.shadeV=(state.shadeV||0)+1;
  const row=[]; for(let c=1;c<=26;c++) row.push(A(c,67)); RFRONT.push({cells:row,keep:15});
  for(let c=1;c<=15;c++) state.root[A(c,67)]=1;
  // la veine de glace : de la lanterne (près de l'entrée) jusqu'à une poche au fond
  const vc=[[19,68],[20,69],[21,70],[22,70],[23,70],[24,70],[25,70],[26,70],[27,70],[28,70],[29,70],[30,70],[31,70],[32,70],[33,70],[34,71],[35,72],[36,73]];
  VEINS.length=0; VEINS.push({lan:A(18,67),cells:vc.map(([c,r])=>A(c,r))}); vc.forEach(([c,r])=>state.terrain[A(c,r)]="veine");
  state.grid[A(18,67)]={t:"ln",oil:1,o:0}; state.root[A(18,67)]=1;
  P(36,74,"clo"); P(35,73,"clo"); P(26,69,"clo");   // dans la poche : la lumière de la veine y arrive
  P(39,66,"clo"); P(24,63,"clo");   // loin de toute veine : le noir
  P(22,66,"myn"); P(36,66,"myn"); P(22,75,"myn"); }   // les Mycènes aiment la nuit noire, même froide
// ---------- le lac acide (le chaud) ----------
// à l'ouest du Marais : un lac acide qui fume ; rive ouest, une Vitriole seule, brûlée par la vapeur ; rive est, une Vitriole
// gardée par une Fraîchelle, dont le vitriol part par liane vers une barrière de roche, derrière laquelle dort une géode
function buildPoas(){ const VOL=BIOME_LIST.indexOf("volcan")+1, P=(c,r,sp,o)=>{ const i=at(c,r); state.grid[i]={t:"p",sp,g:1,tm:0,o:o??3}; return i; };
  VAPOR.clear(); ROCKQ.length=0; POAS.hidden=[]; POAS.open=0;
  for(let r=19;r<=39;r++) for(let c=-79;c<=-45;c++){ const i=at(c,r); if(i<0) continue; state.fog[i]=false; state.grid[i]=null; state.root[i]=0; BIOME_MAP[i]=VOL; state.terrain[i]=null;
    const e=Math.hypot((c+64)/5.2,(r-29)/3.4); if(e<1) state.terrain[i]="acide"; else if(e<1.75) VAPOR.add(i); }
  for(let r=19;r<=39;r++) state.root[at(-78,r)]=1; state.grid[at(-78,29)]={t:"t"};
  for(let c=-77;c<=-70;c++) state.root[at(c,29)]=1;   // la racine arrive jusqu'à la rive ouest
  P(-70,29,"vit");   // seule : la vapeur la brûle
  P(-58,29,"vit",0); P(-58,28,"frl");   // gardée : la Fraîchelle condense la vapeur autour d'elle
  P(-63,33,"fum"); P(-66,25,"pyr");   // d'autres plantes du chaud, brûlées elles aussi sur la rive
  const lv=[]; for(let c=-57;c<=-53;c++) lv.push([c,29]); const lc=liane(lv);
  for(const [c,r0,r1] of [[-52,22,36],[-51,22,36],[-50,22,36]]) for(let r=r0;r<=r1;r++) state.terrain[at(c,r)]="roche";
  for(const c of [-52,-51,-50]) ROCKQ.push({i:at(c,29),m:0});
  for(let r=26;r<=32;r++) for(let c=-49;c<=-45;c++){ const i=at(c,r); state.fog[i]=true; POAS.hidden.push(i); }
  P(-47,29,"gde"); P(-46,27,"cri"); P(-47,31,"gde");   // la géode que la roche cachait
  ELANES.push({m:"lia",kind:"vit",nodes:[at(-58,29),...lc],etch:1,every:4,ok:()=>vitOk(at(-58,29))}); }
// ---------- les terres blessées ----------
// au sud-ouest : la prairie à gauche, puis le sol aux métaux et les vestiges de l'usine ; en haut, une suite de Calaminaires
// soigne une bande de sol et la racine la suit ; en bas, sans Calaminaire, la racine reste au bord
function buildBlessees(){ const GR=BIOME_LIST.indexOf("grotte")+1, P=(c,r,sp,o)=>{ const i=at(c,r); state.grid[i]={t:"p",sp,g:1,tm:0,o:o??3}; return i; };
  HEAL.clear(); METALS.length=0; RUINS.length=0;
  for(let r=42;r<=66;r++) for(let c=-79;c<=-45;c++){ const i=at(c,r); if(i<0) continue; state.fog[i]=false; state.grid[i]=null; state.root[i]=0; BIOME_MAP[i]=c<-71?0:GR; state.terrain[i]=c<-71?null:"metaux"; if(c>=-71) METALS.push(i); }
  for(let r=36;r<42;r++) for(let c=-72;c<=-44;c++){ const i=at(c,r); if(i>=0) state.fog[i]=false; }   // au-dessus, le ciel des grandes structures : rien n'y cache le haut de la centrale
  for(let r=42;r<=66;r++) state.root[at(-77,r)]=1; state.grid[at(-77,54)]={t:"t"};
  P(-75,48,"lumi"); P(-74,58,"clo"); P(-73,52,"lumi");   // la prairie, de ce côté
  const row=(r)=>{ const a=[]; for(let c=-76;c<=-48;c++) a.push(at(c,r)); return a; };
  RFRONT.push({cells:row(50),keep:4},{cells:row(61),keep:4});
  P(-72,50,"cal"); P(-69,49,"cal"); P(-66,51,"cal"); P(-63,49,"cal"); P(-60,51,"cal");   // la suite de Calaminaires
  P(-66,61,"lumi"); P(-62,60,"clo");   // posées sur le sol aux métaux : elles tiennent, sans donner
  RUINS.push({k:"mur",c0:-62,r0:43,c1:-54,r1:46},{k:"cheminee",c0:-51,r0:44},{k:"tuyau",c0:-70,r0:56,c1:-49,r1:56},{k:"mur",c0:-58,r0:62,c1:-52,r1:65},{k:"maree",c0:-57,r0:52,c1:-51,r1:55},{k:"hangar",c0:-70,r0:62,c1:-63,r1:66},{k:"cuve",c0:-48,r0:52,c1:-46,r1:54}); }
// ---------- les terres blessées, lot 1 : les métaux ----------
// le lessivage (en haut) : deux sources, deux chaînes de Spongieuses ; à gauche l'eau finit dans un bassin de boues, à droite
// dans la prairie, qu'elle salit ; une Flammèche au bord du bassin. Le phytominage (en bas) : trois Calaminaires qui se chargent
function buildMetaux(){ const GR=BIOME_LIST.indexOf("grotte")+1, P=(c,r,sp,o)=>{ const i=at(c,r); state.grid[i]={t:"p",sp,g:1,tm:0,o:o??3}; return i; };
  WASH.length=0; PHYTO.length=0; BASIN.fill=0; BASIN.cells=[];
  for(let r=43;r<=79;r++) for(let c=-44;c<=-13;c++){ const i=at(c,r); if(i<0) continue; state.fog[i]=false; state.grid[i]=null; state.root[i]=0; BIOME_MAP[i]=GR; state.terrain[i]="metaux"; METALS.push(i); HEAL.delete(i); }
  const clear=(c,r,t)=>{ const i=at(c,r); state.terrain[i]=t||null; const k=METALS.indexOf(i); if(k>=0) METALS.splice(k,1); BIOME_MAP[i]=0; };
  // 1. le lessivage : la prairie en amont (en haut), les sources, la pente vers le bas
  for(let r=43;r<=45;r++) for(let c=-44;c<=-13;c++) clear(c,r,"fertile");
  for(let c=-44;c<=-13;c++) state.root[at(c,44)]=1; state.grid[at(-44,44)]={t:"t"};
  const src=[at(-37,45),at(-20,45)]; src.forEach(i=>state.terrain[i]="nappe");
  // en aval à gauche, le bassin de boues ; à droite, une prairie fleurie
  BASIN.x=HUB[0]-37+.5; BASIN.y=HUB[1]+59.5; BASIN.rx=4.6; BASIN.ry=1.9;
  for(let r=57;r<=61;r++) for(let c=-43;c<=-31;c++){ if(Math.hypot((c+37)/4.6,(r-59)/1.9)<1){ const i=at(c,r); state.terrain[i]="boue"; BASIN.cells.push(i); const k=METALS.indexOf(i); if(k>=0) METALS.splice(k,1); } }
  const spill=[]; for(let r=57;r<=61;r++) for(let c=-27;c<=-14;c++){ clear(c,r,"fertile"); }
  for(let d=0;d<30;d++) for(let r=57;r<=61;r++) for(let c=-27;c<=-14;c++){ if(Math.round(Math.hypot(c+20,(r-57)*1.4))===d) spill.push(at(c,r)); }
  P(-24,59,"lumi"); P(-17,60,"clo"); P(-21,61,"lumi"); P(-15,58,"clo"); P(-26,60,"clo");
  const chain=x=>{ const a=[]; let c=x; for(let r=45;r<=58;r++){ const nc=x+Math.round(1.3*Math.sin((r-45)*.55)); while(c!==nc){ a.push(at(c,r)); c+=Math.sign(nc-c); } a.push(at(c,r)); } return a; };   // un ruisseau qui serpente vers l'aval
  const nl=chain(-37), nr=chain(-20);
  WASH.push({nodes:nl,cells:washPath(nl),into:"bassin",load:0,spill:[],spilled:[],t:0},{nodes:nr,cells:washPath(nr),into:"prairie",load:0,spill,spilled:[],t:0});
  // les racines suivent le sol lavé, le long de chaque chaîne
  for(const x of [-36,-21]){ const a=[]; for(let r=45;r<=56;r++) a.push(at(x,r)); RFRONT.push({cells:a,keep:1}); }
  // la Flammèche au bord du bassin : ses flammes s'irisent quand les boues arrivent
  clear(-32,59,"cendre"); const f=P(-32,59,"flm",0); FLM.push(f);
  // 2. le phytominage : une prairie en haut, trois Calaminaires
  for(let r=63;r<=64;r++) for(let c=-44;c<=-13;c++) clear(c,r,"fertile");
  for(let c=-44;c<=-13;c++) state.root[at(c,63)]=1; state.grid[at(-44,63)]={t:"t"};
  const cal=(c,r,o)=>{ const i=P(c,r,"cal"); Object.assign(state.grid[i],{ph:1,ch:o.ch||0,ch0:o.ch||0,auto:o.auto||0,tap:o.tap||0}); PHYTO.push(i); state.root[i]=1; for(let rr=64;rr<r;rr++){ const j=at(c,rr); state.root[j]=1; HEAL.set(j,1); } return i; };
  cal(-38,70,{auto:1}); cal(-29,70,{ch:.75}); cal(-20,70,{tap:1});
  MINE_RESET.t=0; MINE_RESET.cells=METALS.filter(i=>{ const r=(i/COLS|0)-HUB[1]; return r>=64; });
  MINE_RESET.cells.forEach(j=>{ if(!state.root[j]) HEAL.set(j,0); }); }
// ---------- les trois propositions (Héliante, Vannière, volcan) ----------
function placeVanniere(near){ const c0=near%COLS, r0=near/COLS|0; let best=-1, bd=99;
  for(let dr=-3;dr<=3;dr++) for(let dc=-3;dc<=3;dc++){ const i=(r0+dr)*COLS+c0+dc; if(state.grid[i]||state.terrain[i]!=="butte"||vanSide(i)<0||!tbrNear(i)) continue; const d=Math.hypot(dc,dr); if(d<bd){ bd=d; best=i; } }
  if(best<0) return; state.grid[best]={t:"p",sp:"van",g:1,tm:0,o:0,gp:.4}; state.root[best]=1; VAN=[best]; }

// ---------- les mécaniques pour le plaisir ----------
function buildRafts(){ const r0=18, r1=29;
  for(let r=r0;r<=r1;r++) for(let c=-43;c<=-12;c++){ const i=at(c,r); state.fog[i]=false; state.grid[i]=null; state.root[i]=0; BIOME_MAP[i]=MARAIS; state.terrain[i]=c>=-13?null:"vase"; }
  PATH=[]; let pr=null; for(let c=-14;c>=-41;c--){ const r=23+Math.round(2*Math.sin((c+14)*.3)); if(pr!=null&&Math.abs(r-pr)>1) PATH.push(at(c+1,r)); PATH.push(at(c,r)); pr=r; }
  PATH=PATH.map(i=>i);  BANK=new Set();
  for(const i of PATH){ const c=i%COLS, r=i/COLS|0; for(let dr=-1;dr<=1;dr++) state.terrain[(r+dr)*COLS+c]="eaulibre"; }
  for(const i of PATH){ const c=i%COLS, r=i/COLS|0; for(const dr of [-2,2]){ const j=(r+dr)*COLS+c; if(state.terrain[j]==="vase") BANK.add(j); } }
  { const [c,r]=pathRC(0); for(let dr=-1;dr<=1;dr++) state.terrain[(r+dr)*COLS+c+1]="eaulibre"; }   // la source du chenal, au pied de la terre ferme
  for(let r=19;r<=28;r++) state.root[at(-12,r)]=1; for(let c=-12;c<=-1;c++) state.root[at(c,17)]=1;
  const ros=(c,r)=>{ const i=at(c,r); BANK.add(i); state.grid[i]={t:"p",sp:"ros",g:1,tm:0,o:0}; };
  { const k=11, [c,r]=pathRC(k); ros(c-HUB[0],r-HUB[1]-2); } { const k=19, [c,r]=pathRC(k); ros(c-HUB[0],r-HUB[1]+2); }
  RAFTS=[{k:4,p:0,stop:false,sp:"lumi",ph:1,born:-9},{k:9,p:.5,stop:false,sp:null,ph:2,born:-9}]; raftT=RAFT_SPAWN-3; }
function buildBubbles(){ const r0=31, r1=40;
  for(let r=r0;r<=r1;r++) for(let c=-43;c<=-12;c++){ const i=at(c,r); state.fog[i]=false; state.grid[i]=null; state.root[i]=0; BIOME_MAP[i]=MARAIS; state.terrain[i]=c>=-13?null:"vase";
    if(Math.hypot((c+17)/3.2,(r-35.5)/2.6)<1) state.terrain[i]="vasenoire"; }
  RSPS=[at(-16,35),at(-17,37)]; RSPS.forEach(i=>{ state.grid[i]={t:"p",sp:"rsp",g:1,tm:0,o:0}; });
  LOTS=[]; BUBA=new Set(); for(let r=r0+1;r<=r1-1;r++) for(let c=-41;c<=-14;c++){ const i=at(c,r); if(state.terrain[i]==="vase") BUBA.add(i); }
  [[-19,35],[-22,37],[-24,35],[-27,34],[-28,37],[-31,35],[-37,35]].forEach(([c,r])=>{ const i=at(c,r); state.grid[i]={t:"p",sp:"lot",g:1,tm:0,o:0,open:0}; LOTS.push(i); });
  bubT=5; }
function buildFlames(){ const r0=45, r1=53;
  for(let r=r0;r<=r1;r++) for(let c=-10;c<=27;c++){ const i=at(c,r); state.fog[i]=false; state.grid[i]=null; state.root[i]=0; BIOME_MAP[i]=0; state.terrain[i]=null; }
  FLSLOT=new Set(); FLM=[]; const P=(c,r,sp)=>{ state.grid[at(c,r)]={t:"p",sp,g:1,tm:0,o:0}; };
  const F=[[-4,49,[["fum",-1,0]]],[2,49,[["rsp",1,0]]],[8,49,[["fef",0,1]]],[14,49,[["fum",-1,0],["per",1,0]]],[20,49,[]]];
  F.forEach(([c,r,nb])=>{ P(c,r,"flm"); FLM.push(at(c,r)); state.terrain[at(c,r)]="cendre"; for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){ if(dr||dc) FLSLOT.add(at(c+dc,r+dr)); } nb.forEach(([sp,dc,dr])=>P(c+dc,r+dr,sp)); }); }

// ---------- la fleurothèque ----------
const FLX_G=[
  {n:"La prairie",bi:null,list:["prim","lumi","clo","pot","cri","gde","ros","nen","fef","ron"]},
  {n:"Les Ténèbres",bi:"serre",list:["myn","cla","lan","hel","per","tis:2"],old:["mou","mca"]},
  {n:"La Tisseuse : les modèles essayés",bi:null,tis:1,list:["tis","tis:1","tis:2","tis:3","tis:4"]},
  {n:"Le Marais",bi:"marais",list:["spg","tbr","rsp","van"],old:["lot"]},
  {n:"Le chaud",bi:"volcan",list:["fum","pyr","sar","rbm","fdc","flm","vit"],old:["lav","fbr","lic"]},
  {n:"Le froid",bi:"montagne",list:["gvn","cou","frl"],old:["giv","opo"]},
  {n:"Le désert",bi:"desert",list:["slr","rds","cac","cet"],old:["sab"]},
  {n:"Les terres blessées",bi:"grotte",list:["rgl","cal"],old:["orc"]},
  {n:"La mer (bien plus tard)",bi:"cote",list:[],old:["alg","crl"]},
  {n:"Sans monde : l'ancien jardin",bi:null,list:[],old:["pre","fou","aur","car","sol","cha","pis","bru","pou","pal","lia","spo"]}];
const FLX_TR={prim:"fertile",lumi:"fertile",clo:"fertile",pot:"argile",cri:"quartz",gde:"quartz",ros:"nappe",nen:"nappe",fef:"fer",ron:"fer",pyr:"charbon",sar:"charbon",
  myn:"humus",cla:"humus",fum:"soufre",rsp:"vasenoire",spg:"butte",tbr:"butte",van:"butte",lot:"nappe",cac:"sable",cet:"cratere",fdc:"cendre",crl:"nappe",alg:"mer",lav:"fertile",giv:"fertile"};
const FLX_SUB={frl:"condense la vapeur",vit:"vitriol",cal:"soigne le sol",prim:"sève",lan:"lumière",hel:"lumière, avec le limon",tis:"graine de crépuscule",van:"graine de tourbe",fdc:"fleurit sur la cendre",cou:"chaleur prêtée",spg:"éponge",pyr:"braise vive"};
const FLX_DARK=["myn","cla","lan","per","mou","mca"], FLX_PER=5;
const FLX=[]; let FLX_ROWS=[];
const flxSub=sp=>FLX_SUB[sp]||(MAKES[sp]&&ITEMS[MAKES[sp][0]]?ITEMS[MAKES[sp][0]].name.toLowerCase():"");
buildFlore=function(){ FLX.length=0; FLX_ROWS=[]; let r=-71;
  for(let rr=-74;rr<=-12;rr++) for(let c=-5;c<=15;c++){ const j=at(c,rr); state.grid[j]=null; state.terrain[j]=null; BIOME_MAP[j]=0; }
  FLX_G.forEach((G,gi)=>{ const all=[...G.list.map(sp=>[sp,0]),...(G.old||[]).map(sp=>[sp,1])], bi=G.bi?BIOME_LIST.indexOf(G.bi)+1:0, top=r;
    all.forEach(([sp0,old],k)=>{ const [sp,sty]=sp0.split(":"), col=k%FLX_PER, row=k/FLX_PER|0, c=-2+col*3, rr=r+row*3.6|0, i=at(c,rr);
      for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){ const j=at(c+dc,rr+dr); state.grid[j]=null; state.terrain[j]=null; BIOME_MAP[j]=bi; }
      state.terrain[i]=FLX_TR[sp]||null;
      if(sp==="lan"){ state.grid[i]={t:"ln",oil:1,g:1}; state.root[i]=1; }
      else { const cc={t:"p",sp,g:1,tm:0,o:0}; if(sp==="hel") cc.lim=1; if(sp==="tis"){ cc.web=i+1; cc.gp=.6; if(sty) cc.style=+sty; if(G.tis){ state.dark.push(i+1); state.terrain[i+1]="humus"; } } if(sp==="van"){ cc.web=i+1; cc.full=true; cc.gp=.5; state.terrain[i+1]="vase"; } if(sp==="fdc") cc.fl=1; state.grid[i]=cc; }
      if(FLX_DARK.includes(sp)) state.dark.push(i); if(sp==="hel") state.puits.push(i);
      FLX.push({sp,i,c,r:rr,old,gi,name:G.tis?TIS_NAMES[+sty||0]:SPECIES[sp].name,sub:G.tis?TIS_SUBS[+sty||0]:old?"ancien jardin":flxSub(sp)}); });
    const n=Math.max(1,Math.ceil(all.length/FLX_PER)); for(let rr=r-1;rr<=r+(n-1)*3.6+1.9;rr++) for(let c=-4;c<=14;c++){ const j=at(c,rr|0); if(!FLX.some(f=>f.i===j)&&state.terrain[j]!=="vase") BIOME_MAP[j]=bi; }
    FLX_ROWS.push({G,gi,r:top,n}); r+=n*3.6+2.4|0; });
  for(let rr=-75;rr<=r;rr++) for(let c=-6;c<=26;c++){ const i=at(c,rr); state.fog[i]=false; }
  state.shadeV=(state.shadeV||0)+1;
  FLX_Z.forEach(Z=>{ const fs=FLX.filter(f=>f.gi===Z.gi), cur=fs.filter(f=>!f.old).map(f=>f.name), old=fs.filter(f=>f.old).map(f=>f.name);
    Z.note=(cur.length?cur.join(", ")+".":"")+(old.length?(cur.length?" Plantes de l'ancien jardin qui iraient ici (noms en gris) : ":"Plantes de l'ancien jardin, gardées pour mémoire : ")+old.join(", ")+".":"")+" Sous chaque nom : ce qu'elle donne. Passez la nuit pour voir leurs lueurs."; }); };

// ---------- les mécaniques pour le plaisir : éclaircir la brume entre les scènes, et les plantes de l'évent B ----------
function buildFunExtras(){
  for(const [ra,rb,ca,cb] of [[17,17,-43,-7],[30,30,-43,-12],[41,41,-43,-12],[43,44,-10,27]]) for(let r=ra;r<=rb;r++) for(let c=ca;c<=cb;c++) state.fog[at(c,r)]=false;
  [[13,35,"fum"],[11,36,"pyr"]].forEach(([c,r,sp])=>{ const i=at(c,r); if(!state.grid[i]) state.grid[i]={t:"p",sp,g:1,tm:0,o:0}; }); }   // l'évent B : assez de plantes à leur place pour s'accorder avec A
