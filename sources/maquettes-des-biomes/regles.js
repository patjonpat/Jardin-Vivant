// MAQUETTES DES BIOMES · 4. LES RÈGLES : ce qui se passe, sans rien dessiner.
// Lumière (les clairières des Ténèbres), vase et îlots du Marais, la Tisseuse, le gradient de chaleur et la braise vive,
// l'Héliante, la Vannière, le volcan qu'on éveille, puis les mécaniques pour le plaisir (radeaux, bulles, Flammèche, évents,
// Mycènes). Chaque règle enrobe une fonction du jeu (produce, tickLight, simulate…) : l'ordre des enrobages compte, on ajoute
// une règle à la fin de son monde. Ce qui avance à chaque image passe par simulate (en bas), jamais par le dessin.
// ---------- les Ténèbres ----------
tickPerle=()=>{};   // les Mycènes et les Clavaires ne donnent plus de perle
const HEL_GAIN=.34, HEL_DECAY=90;
const _mycoHunger=mycoHunger; mycoHunger=function(c,j,it){ if(c&&c.t==="p"&&c.sp==="hel"&&it==="limon"&&rootAt(j)){ const f=c.lim||0; return f<.9?f:-1; } return _mycoHunger(c,j,it); };
const _accept=acceptItem; acceptItem=function(i,type){ const c=state.grid[i]; if(c&&c.t==="p"&&c.sp==="hel"){ if(type!=="limon"||(c.lim||0)>=1) return false; c.lim=Math.min(1,(c.lim||0)+HEL_GAIN); return true; } return _accept(i,type); };
const _produce=produce; produce=function(c,i,item,per,mul,dt){
  if(item==="limon"){ c.tm=(c.tm||0)+dt*mul; if(c.tm>=per){ if(mycoGive(i,item)){ c.tm=0; c.stuck=false; } else { c.tm=per; c.stuck=false; } } return; }   // le limon ne part jamais par liane
  if(c.sp==="hel"){ c.lim=Math.max(0,(c.lim||0)-dt/HEL_DECAY); if(!(c.lim>0)) return; }   // à jeun, l'Héliante ne donne rien
  return _produce(c,i,item,per,mul,dt); };
// une lanterne enracinée vit de sève : elle ne s'éteint jamais tout à fait (un faible halo d'une case) ; les spores des Mycènes la rendent forte
const LAN_SAP=.3, LAN_STRONG=.6;
const _tickLan=tickLantern; tickLantern=function(c,i,dt){ _tickLan(c,i,dt); if(rootAt(i)&&(c.oil||0)<LAN_SAP) c.oil=LAN_SAP; };
// les lumières se renforcent : une case reçoit un cran par source proche, au plus deux, jamais au-delà de la mi-ombre
tickLight=function(){ for(const i of auraList) AURA[i]=0; auraList=[]; const G=state.grid;
  const put=(i,R)=>{ const c0=i%COLS, r0=i/COLS|0; for(let dr=-R;dr<=R;dr++) for(let dc=-R;dc<=R;dc++){ const cc=c0+dc, rr=r0+dr; if(cc<0||rr<0||cc>=COLS||rr>=ROWS||Math.hypot(dc,dr)>R+.5) continue; const j=rr*COLS+cc; if(!AURA[j]) auraList.push(j); AURA[j]=Math.min(2,AURA[j]+1); } };
  for(let i=0;i<G.length;i++){ const c=G[i]; if(!c) continue; if(lanLit(c)) put(i,(c.oil||0)>LAN_STRONG?LAN_R:1); else if(c.t==="tb"&&c.glow) put(i,PH_R); } };
luxNow=function(i,noAura){ const e=expo(i); let L=isNight()?Math.max(0,e-2):e; if(!noAura&&AURA[i]&&L<2) L=Math.min(2,L+AURA[i]); return L; };
const clair=i=>expo(i)<2&&Math.min(2,expo(i)+AURA[i])>=2;   // une clairière : le noir ramené à la mi-ombre par les lumières
globalThis.clair=clair;
const _bout=boutureErr; boutureErr=function(i){ const e=_bout(i); if(e) return e; if(biomeOf(i)==="serre"&&expo(i)<2&&!clair(i)) return "Dans les Ténèbres, une bouture ne prend que dans une clairière : allumez deux lumières près d'elle."; return ""; };
const _tickAsm=tickAsm; tickAsm=function(c,i,dt){ if(c.rec==="graine"&&expo(i)<2&&!clair(i)){ c.dark=1; return; } c.dark=0; return _tickAsm(c,i,dt); };   // la Tisseuse ne travaille qu'en clairière
// l'Héliante ne peut naître sans limon (décision de Jonas) : une pousse sur un puits grandit, puis attend, repliée, que le limon lui vienne
const onPuits=c=>c&&c.t==="p"&&c.sp==="prim"&&c.meta&&c.meta.k==="puits";
const _mycoHungerP=mycoHunger; mycoHunger=function(c,j,it){ if(onPuits(c)&&it==="limon"&&rootAt(j)){ const f=c.lim||0; return f<.9?f:-1; } return _mycoHungerP(c,j,it); };
const _acceptP=acceptItem; acceptItem=function(i,type){ const c=state.grid[i]; if(onPuits(c)&&type==="limon"){ if((c.lim||0)>=1) return false; c.lim=Math.min(1,(c.lim||0)+HEL_GAIN); return true; } return _acceptP(i,type); };
const _tickMetaP=tickMeta; tickMeta=function(c,i,dt){ if(onPuits(c)&&c.g>=1&&c.meta.st>=1&&!(c.lim>0)){ c.waitLim=1; return; } c.waitLim=0; return _tickMetaP(c,i,dt); };
const LOST={cells:[],tip:-1,g:null};
// la racine égarée n'avance presque pas : elle reçoit un peu de sève, puis s'essouffle, et recommence
const _tickGrow=tickGrow;
tickGrow=function(dt){ const G=state.grow||[], k=G.indexOf(LOST.g); if(k>=0) G.splice(k,1); _tickGrow(dt);
  if(LOST.g){ const t=performance.now()/1000; LOST.g.got=LOST.g.need*(.32+.08*Math.sin(t*.45)); G.push(LOST.g); } };

// ---------- le Marais ----------
// La vase : les racines s'y enlisent ; elles n'y font qu'un pas depuis la terre ferme. Une Spongieuse, posée à ce pas, boit
// la vase autour d'elle et fait un îlot : la racine avance d'îlot en îlot. Les plantes de terre sèche y tiennent sans donner.
// La vase noire : rien n'y respire ; la Respirante y tend ses tubas, et l'air qu'elle donne laisse vivre ses voisines
// et avancer les racines. La nuit, le gaz qui n'est pas bu s'allume en feux follets.
// La Vannière, sur un îlot, tresse l'éponge dans la tourbe : la graine de tourbe. Un foyer ne prend que sur un îlot.
const VASE=i=>state.terrain[i]==="vase"||state.terrain[i]==="vasenoire";
const DRY=new Map(), DRY_T=4;   // l'avancée de l'assèchement d'une case de vase (0 à 1) ; secondes par case
const AIR_R=1, airAt=i=>{ const c0=i%COLS, r0=i/COLS|0; for(let dr=-AIR_R;dr<=AIR_R;dr++) for(let dc=-AIR_R;dc<=AIR_R;dc++){ const c=state.grid[(r0+dr)*COLS+c0+dc]; if(c&&c.t==="p"&&c.sp==="rsp"&&c.g>=1) return true; } return false; };
const firmFor=(j,i)=>rootSoon(j)&&(!VASE(j)||(state.terrain[i]==="vasenoire"&&airAt(j)));
function marshRootErr(i){ if(!VASE(i)) return "";
  if([0,1,2,3].some(d=>{ const j=nbr(i,d); return j>=0&&firmFor(j,i); })) return "";
  return state.terrain[i]==="vasenoire"?"Rien ne respire dans la vase noire : une racine n'y avance que là où une Respirante donne de l'air.":"Les racines s'enlisent dans la vase : elles n'y font qu'un pas depuis la terre ferme. Une Spongieuse, posée à ce pas, assèche un îlot autour d'elle."; }
globalThis.marshRootErr=marshRootErr;
const _rootErr=rootErr; rootErr=function(i){ return _rootErr(i)||marshRootErr(i); };
const _canRoot=canRoot; canRoot=function(i){ return _canRoot(i)&&!marshRootErr(i); };
const _boutM=boutureErr; boutureErr=function(i){ const e=_boutM(i); if(e) return e; if(VASE(i)) return "Dans le Marais, une bouture ne prend que sur un îlot asséché : rien ne tient dans la vase."; return ""; };
// les plantes de la vase : la Spongieuse et la Respirante y vivent ; les autres y tiennent sans donner (vase) ou étouffent (vase noire, sans air)
const GORGE_T=14;
const _produceM=produce; produce=function(c,i,item,per,mul,dt){
  if(c.sp==="spg"){ if((c.gorge||0)<1) return; if(mycoGive(i,"eponge")||pushOut(i,"eponge")||bulbTake(i,"eponge")){ c.gorge=.2; countUp("made","eponge"); } return; }   // pleine, elle rend l'eau bue : l'éponge
  if(c.t==="p"&&VASE(i)&&!WET_OK[c.sp]){ if(state.terrain[i]==="vase"||!airAt(i)){ c.soak=state.terrain[i]==="vase"?1:2; return; } } c.soak=0;
  return _produceM(c,i,item,per,mul,dt); };
const _tickAsmM=tickAsm; tickAsm=function(c,i,dt){ if(c.rec==="gdeau"&&state.terrain[i]!=="butte"){ c.soak=1; return; } c.soak=0; return _tickAsmM(c,i,dt); };   // la Vannière ne tresse que sur un îlot
// l'assèchement est continu : tant qu'une Spongieuse vit, elle tient sèches les cases de vase autour d'elle (jamais la sienne, qui reste
// son trou d'eau) ; si elle disparaît, la vase revient. DRY suit cela doucement (quelques secondes), pour que le passage se voie.
let SPG=[], MARSH=[], DEMO={s:-1,t:0,on:true};
function marshTick(dt){ const want=new Set();
  for(const s of SPG){ const c=state.grid[s]; if(!c||c.sp!=="spg"||c.g<1) continue; const c0=s%COLS, r0=s/COLS|0;
    for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++) if(dr||dc) want.add((r0+dr)*COLS+c0+dc); }
  for(const s of SPG){ const c=state.grid[s]; if(!c||c.sp!=="spg"||c.g<1) continue; const c0=s%COLS, r0=s/COLS|0; let n=0; for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){ const j=(r0+dr)*COLS+c0+dc; if((dr||dc)&&state.terrain[j]==="butte"&&want.has(j)) n++; } c.gorge=Math.min(1,(c.gorge||0)+dt*n/8/GORGE_T); }
  for(const j of MARSH){ if(state.grid[j]&&state.grid[j].sp==="spg") continue; const v0=DRY.has(j)?DRY.get(j):(state.terrain[j]==="butte"?1:0), v=Math.max(0,Math.min(1,v0+(want.has(j)?1:-1)*dt/DRY_T));
    if(v>0&&v<1) DRY.set(j,v); else DRY.delete(j); state.terrain[j]=v>=1?"butte":"vase"; }
  // la démonstration : la dernière Spongieuse s'en va, la vase revient ; puis elle revient, et l'îlot avec elle
  if(DEMO.s>=0){ DEMO.t+=dt; if(DEMO.t>(DEMO.on?22:14)){ DEMO.t=0; DEMO.on=!DEMO.on; state.grid[DEMO.s]=DEMO.on?{t:"p",sp:"spg",g:1,tm:0,o:0}:null; } } }
const _tickLightM=tickLight; tickLight=function(){ _tickLightM(); marshTick(1); };

// ---------- la Tisseuse ----------
// Elle ne reçoit ni perle ni rayon : elle vit au bord d'une clairière, sa toile tendue vers une case restée noire.
// Tant que la toile est à cheval sur les deux, la graine de crépuscule y mûrit, visible ; sinon la toile se détend.
const TIS_T=45; let TIS=[];
const noir=i=>i>=0&&state.terrain[i]!=="falaise"&&expo(i)<2&&!clair(i);
const tisSide=i=>{ for(const d of [0,1,2,3]){ const j=nbr(i,d); if(noir(j)) return j; } return -1; };
function tickTis(dt){ for(const i of TIS){ const c=state.grid[i]; if(!c||c.sp!=="tis") continue; c.web=clair(i)?tisSide(i):-1;
    if(c.web>=0){ c.gp=(c.gp||0)+dt/TIS_T; if(c.gp>=1){ c.gp=0; countUp("made","graine"); const p=cellXY(i); burst(p.x+C/2,p.y+C*.3,"255,220,150",16); } } } }
const _produceT=produce; produce=function(c,i,item,per,mul,dt){ if(c.sp==="tis") return; return _produceT(c,i,item,per,mul,dt); };

// ---------- le chaud ----------
// 5. LE CHAUD DANS LE VRAI MOTEUR (lot du chaud, à l'essai) : deux mécaniques
//   1. le gradient : autour d'une source, la chaleur fait des cercles (brûlant, chaud, tiède, frais), et chaque plante
//      a sa bonne distance ; trop près, elle se recroqueville et rougit ; trop loin, elle pâlit et s'affaisse ;
//   2. la braise vive : la Pyrolle, à sa bonne distance, la donne ; en chemin elle refroidit, sauf si une Pyrolle la ravive.
const HOT=[], HOT_B=[], HZ=["frais","tiède","chaud","brûlant"];
const heatZone=i=>{ let z=0; const c=i%COLS+.5, r=(i/COLS|0)+.5; for(const h of HOT.concat(HOT_B)){ const d=Math.hypot(c-h.x,r-h.y); z=Math.max(z,d<=1.5?3:d<=3.2?2:d<=5.2?1:0); } return z; };
const inHot=i=>BIOME_MAP[i]===VOLC&&HOT.length>0;
const heatMood=(c,i)=>inHot(i)&&c.t==="p"&&c.g>=1?Math.sign(heatZone(i)-(HPREF[c.sp]??0)):0;   // 1 trop chaud, -1 trop frais, 0 à sa place
globalThis.heatZone=heatZone;
const _produceH=produce; produce=function(c,i,item,per,mul,dt){ if(c.t==="p"&&inHot(i)){ if(heatMood(c,i)) return; if(c.sp==="pyr") item="braise"; } return _produceH(c,i,item,per,mul,dt); };
// la braise vive : quatre façons de voyager, côte à côte (8 décembre, Jonas choisira). Aucune ne passe par les racines
// ni par le mycélium, que la chaleur brûlerait.
//   A. la mèche : de proche en proche, comme un feu qui couve ; une fleur lance la braise à une voisine (deux cases au plus),
//      qui la relance ; elle refroidit à chaque saut, et une Pyrolle à sa bonne distance la ravive ;
//   B. les scarabées de braise : des insectes qui aiment le feu la portent dans leur carapace, sans qu'elle refroidisse,
//      d'une fleur à l'autre (quatre cases au plus) ; mais ils ne se posent que sur une fleur tiède ou chaude ;
//   C. les fissures : la braise coule dans les veines chaudes de la roche (la géographie, on ne la change pas) ; elle y
//      refroidit à peine, et seules les plantes posées au bord la cueillent ;
//   D. la liane gainée : nue, la braise brûle la liane ; une Potière à sa bonne distance l'enferme dans une gaine d'argile
//      cuite, et elle voyage alors par liane, en refroidissant quatre fois moins vite.
const EMB=[], ELANES=[], SCORCH={}, EFLASH={};   // braises en route, chemins, lianes brûlées, fleurs qui reçoivent
const EMB_COOL=.11, EMB_SPEED=1.4, SHELL_K=.25, HOP_COOL=.18, FIS_COOL=.03, FIS_SPEED=1.1;
const E_T={hop:[.5,.6], bug:[.9,1.3]};   // temps posé sur une fleur, temps du saut ou du vol
const isPyrGood=i=>{ const c=state.grid[i]; return !!c&&c.t==="p"&&c.sp==="pyr"&&!heatMood(c,i); };
const isPotGood=i=>{ const c=state.grid[i]; return !!c&&c.t==="p"&&c.sp==="pot"&&!heatMood(c,i); };
const warmFor=i=>heatZone(i)>=1;   // un scarabée ne se pose que là
function embArrive(e){ const L=e.L, i=L.nodes[e.k];
  if(e.k===L.nodes.length-1){ EFLASH[L.end??i]=1; if(L.vol&&e.h>=.3) volFeed(e); if(L.plug&&e.h>=.3) plugFeed(); if(L.etch) etchFeed(); e.gone=1; return; }
  if(L.m==="hop"){ e.h=Math.max(0,e.h-HOP_COOL*(e.shell?SHELL_K:1)); if(e.h<.3){ e.dead=1.6; return; } if(isPyrGood(i)){ e.h=1; e.flash=1; } EFLASH[i]=Math.max(EFLASH[i]||0,.6); }
  if(L.m==="bug") EFLASH[i]=Math.max(EFLASH[i]||0,.6); }
function tickEmbers(dt){
  for(const k in SCORCH){ SCORCH[k]-=dt; if(SCORCH[k]<=0) delete SCORCH[k]; }
  for(const k in EFLASH){ EFLASH[k]-=dt*.8; if(EFLASH[k]<=0) delete EFLASH[k]; }
  for(const L of ELANES){ L.t=(L.t||0)+dt; if(L.t>=L.every){ L.t=0; if((L.ok?L.ok():(L.m==="fis"||isPyrGood(L.nodes[0])))&&EMB.filter(e=>e.L===L).length<(L.max||3)) EMB.push({L,k:0,s:0,h:1,flash:0,ph:"hold",pt:0,shell:L.kind?1:0}); } }
  for(const e of EMB){ const L=e.L; e.flash=Math.max(0,e.flash-dt*1.5);
    if(e.dead){ e.dead-=dt; if(e.dead<=0) e.gone=1; continue; }
    if(L.m==="hop"||L.m==="bug"){ const [th,tm]=E_T[L.m]; e.pt+=dt;
      if(e.ph==="hold"&&e.pt>=th){ e.pt=0; e.ph="go"; if(L.m==="bug"&&e.k+1<L.nodes.length-1&&!warmFor(L.nodes[e.k+1])) e.ph="balk"; }
      else if(e.ph==="go"){ e.s=Math.min(1,e.pt/tm); if(e.s>=1){ e.k++; e.s=0; e.pt=0; e.ph="hold"; embArrive(e); } }
      else if(e.ph==="balk"){ const f=e.pt/(tm*1.6); e.s=.55*Math.sin(Math.min(1,f)*Math.PI); if(f>=1){ e.s=0; e.pt=0; e.gone=1; } } }   // il n'ose pas se poser sur une fleur froide et rentre avec sa braise
    else { const sp=L.m==="fis"?FIS_SPEED:EMB_SPEED; e.s+=dt*sp; while(e.s>=1&&!e.gone&&!e.dead){ e.s-=1; e.k++;
        const i=L.nodes[e.k];
        if(L.m==="fis"){ e.h=Math.max(0,e.h-FIS_COOL); for(const j of L.catch||[]) if(cheb(i,j)<=1) EFLASH[j]=Math.max(EFLASH[j]||0,.7); }
        if(L.m==="lia"){ if(isPotGood(i)&&e.h>=.3){ e.shell=1; e.flash=1; } else if(state.grid[i]&&state.grid[i].t==="b"&&!e.shell){ SCORCH[i]=7; if(L.nodes[e.k+1]!=null) SCORCH[L.nodes[e.k+1]]=6; e.dead=1.6; break; } }
        if(e.k>=L.nodes.length-1){ e.k=L.nodes.length-1; e.s=0; embArrive(e); break; } }
      if(L.m==="lia"&&!e.dead&&!L.kind) e.h=Math.max(0,e.h-dt*EMB_COOL*(e.shell?SHELL_K:1)); } }
  for(let k=EMB.length-1;k>=0;k--) if(EMB[k].gone) EMB.splice(k,1); }
const _tickLightH=tickLight; tickLight=function(){ _tickLightH(); tickTis(1); };
// la braise vive avance à chaque pas de la simulation (voir plus bas, « à chaque pas »)

// ---------- les trois propositions (Héliante, Vannière, volcan) ----------
// 1. L'Héliante nourrie ne donne plus de rayon : elle rend la lumière autour d'elle. Ses voisines passent à la mi-ombre, et le
//    fond du puits devient une clairière. Une Clavaire trop proche, éclairée, se tait : on les tient à deux cases.
const HEL_R=1, helLit=c=>!!c&&c.t==="p"&&c.sp==="hel"&&c.g>=1&&(c.lim||0)>0;
const _produceL=produce; produce=function(c,i,item,per,mul,dt){ if(c.sp==="hel"){ c.lim=Math.max(0,(c.lim||0)-dt/HEL_DECAY); return; } return _produceL(c,i,item,per,mul,dt); };
const _tickLightL=tickLight; tickLight=function(){ _tickLightL();
  for(let i=0;i<state.grid.length;i++){ const c=state.grid[i]; if(!helLit(c)) continue; const c0=i%COLS, r0=i/COLS|0;
    for(let dr=-HEL_R;dr<=HEL_R;dr++) for(let dc=-HEL_R;dc<=HEL_R;dc++){ const j=(r0+dr)*COLS+c0+dc; if(!AURA[j]) auraList.push(j); AURA[j]=Math.min(2,AURA[j]+2); } } };
// 2. La Vannière, un organisme de rive : sur le bord d'un îlot, sa nasse trempe dans la vase. Une Tourbière voisine la remplit ;
//    la graine de tourbe y mûrit tant que la nasse touche l'îlot, l'eau et la tourbe. Si l'îlot est inondé, la nasse flotte, vide.
const VAN_T=40; let VAN=[];
const vanSide=i=>{ for(const d of [1,0,2,3]){ const j=nbr(i,d); if(j>=0&&state.terrain[j]==="vase") return j; } return -1; };
const tbrNear=i=>{ const c0=i%COLS, r0=i/COLS|0; for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){ const c=state.grid[(r0+dr)*COLS+c0+dc]; if(c&&c.sp==="tbr"&&c.g>=1) return true; } return false; };
function tickVan(dt){ for(const i of VAN){ const c=state.grid[i]; if(!c||c.sp!=="van") continue; const on=state.terrain[i]==="butte";
    c.web=on?vanSide(i):-1; c.full=on&&c.web>=0&&tbrNear(i);
    if(c.full){ c.gp=(c.gp||0)+dt/VAN_T; if(c.gp>=1){ c.gp=0; countUp("made","gdeau"); const p=cellXY(i); burst(p.x+C/2,p.y+C*.5,"160,220,230",14); } } } }
const _produceV=produce; produce=function(c,i,item,per,mul,dt){ if(c.sp==="van") return; return _produceV(c,i,item,per,mul,dt); };
// 3b. Le volcan qu'on éveille : la braise vive qui l'atteint encore vive le prépare ; les signes viennent (sauts de vapeur, puis
//     épanchements de lave) ; prêt, il souffle doucement : la cendre fertile se pose autour, les Fleurs de cendre fleurissent, le temps qu'elle dure.
const VOL={i:-1,ready:0,blow:0,ash:0,cells:[]}, VOL_ASH=60, VOL_BLOW=8;
const _produceF=produce; produce=function(c,i,item,per,mul,dt){ if(c.sp==="fdc") return; return _produceF(c,i,item,per,mul,dt); };
function tickVolcano(dt){ if(VOL.i<0) return;
  if(VOL.blow>0){ VOL.blow-=dt; if(VOL.blow<=0){ VOL.ash=VOL_ASH; VOL.ashT=0; VOL.cells.forEach(j=>{ if(!state.grid[j]||state.grid[j].sp==="fdc") state.terrain[j]="cendre"; }); } return; }
  if(VOL.ash>0){ VOL.ash-=dt; VOL.ashT=(VOL.ashT||0)+dt; if(VOL.ash<=0){ VOL.cells.forEach(j=>{ if(state.terrain[j]==="cendre") state.terrain[j]=null; }); VOL.ready=0; } return; }
  if(VOL.ready>=1){ VOL.blow=VOL_BLOW; } }
function volFeed(e){ if(VOL.ash>0||VOL.blow>0) return; VOL.ready=Math.min(1,VOL.ready+.14); }
const _tickLightV=tickLight; tickLight=function(){ _tickLightV(); tickVan(1); tickVolcano(1); };

// ---------- les mécaniques pour le plaisir ----------
// 8. LES MÉCANIQUES POUR LE PLAISIR (8 décembre, validées par Jonas pour l'essai) : rien d'obligatoire pour avancer
//   Marais : les radeaux (organiser) et les bulles (expérimenter), et le foisonnement en décor ;
//   chaud : la Flammèche et ses flammes-pétales (expérimenter), les évents qui respirent ; Ténèbres : les Mycènes qui pulsent ensemble.
let FUN_T=0;   // l'horloge des mécaniques pour le plaisir (avance avec la simulation)
// ---------- les radeaux : une Spongieuse détachée dérive avec le courant, ce qu'elle porte avec elle ; elle s'arrête contre un Roseau
// planté sur la berge, contre un autre radeau ou au bout du chenal, et devient un îlot. Retirer le Roseau la relâche.
const RAFT_V=.42, RAFT_SPAWN=11, RAFT_MAX=7, RAFT_PASS=["lumi",null,"clo","tbr",null,"lumi","clo"];
let PATH=[], RAFTS=[], BANK=new Set(), raftT=0, raftN=0;
const pathRC=k=>{ const i=PATH[Math.max(0,Math.min(PATH.length-1,k))]; return [i%COLS,i/COLS|0]; };
const anchorAt=k=>{ const [c,r]=pathRC(k); for(let dc=-1;dc<=1;dc++) for(const dr of [-2,2]){ const g=state.grid[(r+dr)*COLS+c+dc]; if(g&&g.sp==="ros") return true; } return false; };
function tickRafts(dt){ if(!PATH.length) return; raftT+=dt;
  if(raftT>RAFT_SPAWN&&RAFTS.length<RAFT_MAX&&!RAFTS.some(R=>R.k<=1)){ raftT=0; RAFTS.push({k:0,p:0,stop:false,sp:RAFT_PASS[raftN++%RAFT_PASS.length],ph:Math.random()*6,born:FUN_T}); }
  RAFTS.sort((a,b)=>b.k+b.p-a.k-a.p);
  for(const R of RAFTS){ const end=R.k>=PATH.length-1, block=RAFTS.some(o=>o!==R&&o.k===R.k+1), stop=R.p===0&&(end||anchorAt(R.k)||block);
    if(stop&&!R.stop){ R.stop=true; R.st=FUN_T; const [c,r]=pathRC(R.k), q=cellXY(at(c-HUB[0],r-HUB[1])); burst(q.x+C/2,q.y+C/2,"170,230,190",10); SON.radeau(R.k); }
    if(!stop){ R.stop=false; R.p+=dt*RAFT_V; if(R.p>=1){ R.p=0; R.k++; } } } }
// ---------- les bulles : le gaz des Respirantes remonte en bulles ; une bulle qui touche un Lotus fermé le fait s'ouvrir et chanter,
// et il souffle à son tour une bulle vers le Lotus fermé le plus proche (à moins de trois cases et demie). En chaîne, le marais respire.
const BUB_R=3.75, LOT_OPEN=15; let BUBS=[], BUBA=new Set(), LOTS=[], RSPS=[], bubT=0, chainN=0, breathT=-9;
const lotC=i=>{ const c=state.grid[i]; return c&&c.sp==="lot"?c:null; };
function bubTo(from,gen){ const fc=from%COLS, fr=from/COLS|0; let best=-1, bd=BUB_R; for(const j of LOTS){ const c=lotC(j); if(!c||c.open>0||BUBS.some(b=>b.to===j)) continue; const d=Math.hypot(j%COLS-fc,(j/COLS|0)-fr); if(d<=bd&&j!==from){ bd=d; best=j; } }
  if(best<0) return false; BUBS.push({from,to:best,f:0,dur:.7+bd*.4,gen}); return true; }
function tickBubbles(dt){ if(!RSPS.length) return; LOTS=LOTS.filter(j=>lotC(j)); bubT+=dt;
  if(bubT>7){ bubT=0; chainN=0; for(const i of RSPS) if(!bubTo(i,0)) BUBS.push({from:i,to:-1,f:0,dur:1.6,gen:0}); }
  for(const j of LOTS){ const c=lotC(j); if(c.open>0) c.open-=dt; }
  for(const b of BUBS){ b.f+=dt/b.dur; if(b.f>=1&&!b.done){ b.done=1; if(b.to<0) continue; const c=lotC(b.to); if(!c) continue; c.open=LOT_OPEN; chainN++;
      const q=cellXY(b.to); burst(q.x+C/2,q.y+C*.5,"255,200,230",10); ripple(q.x+C/2,q.y+C*.7,"255,220,240"); SON.lotus(b.gen);
      setTimeout(()=>bubTo(b.to,b.gen+1),600);
      if(chainN>=4&&FUN_T-breathT>10){ breathT=FUN_T; SON.chaine(); } } }
  BUBS=BUBS.filter(b=>!b.done); }
// toucher : planter ou retirer un Roseau sur la berge, un Lotus dans la vase, une voisine autour d'une Flammèche
const FUN_TAP=i=>{
  if(BANK.has(i)){ const c=state.grid[i]; if(c&&c.sp==="ros") state.grid[i]=null; else if(!c) state.grid[i]={t:"p",sp:"ros",g:1,tm:0,o:0}; const q=cellXY(i); ripple(q.x+C/2,q.y+C*.7,"200,240,220"); SON.planter("roseau"); return true; }
  if(BUBA.has(i)){ const c=state.grid[i]; if(c&&c.sp==="lot") state.grid[i]=null; else if(!c){ state.grid[i]={t:"p",sp:"lot",g:1,tm:0,o:0,open:0}; LOTS.push(i); } const q=cellXY(i); ripple(q.x+C/2,q.y+C*.7,"255,220,240"); SON.planter("lotus"); return true; }
  if(FLSLOT.has(i)){ const c=state.grid[i], cur=c?c.sp:null, k=(FLCYC.indexOf(cur)+1)%FLCYC.length; state.grid[i]=FLCYC[k]?{t:"p",sp:FLCYC[k],g:1,tm:0,o:0}:null; const q=cellXY(i); ripple(q.x+C/2,q.y+C*.7,"255,200,150"); return true; }
  return false; };
const FLCYC=[null,"fum","rsp","fef","per","pyr"]; let FLSLOT=new Set(), FLM=[];
const _produceFl=produce; produce=function(c,i,item,per,mul,dt){ if(c.sp==="flm") return; return _produceFl(c,i,item,per,mul,dt); };
function flmFeed(i){ const out=[]; const c0=i%COLS, r0=i/COLS|0; for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){ if(!dr&&!dc) continue; const c=state.grid[(r0+dr)*COLS+c0+dc]; if(!c||c.t!=="p"||c.g<1) continue; const it=(MAKES[c.sp]||[])[0], k=c.sp==="pyr"?"braise":c.sp==="per"?"perle":it; if(FLAME[k]&&!out.includes(k)) out.push(k); } return out.slice(0,2); }
function tickFlames(){ for(const i of FLM){ const c=state.grid[i]; if(!c||c.sp!=="flm") continue; const f=flmFeed(i), key=f.join("+"); if(key!==c.fk){ if(c.fk!=null&&f.length) SON.flamme(f); c.fk=key; c.cols=f; } } }
// ---------- les évents qui respirent : chaque source se charge de vapeur, puis souffle ; les plantes à leur bonne distance respirent avec elle.
// Deux évents qui ont chacun au moins deux plantes à leur place s'accordent peu à peu, et leur souffle commun fait un accord.
const VENT_P=10; let VENTS=[], ventChord=-9;
function tickVents(dt){ if(!HOT.length) return; if(VENTS.length!==HOT.length) VENTS=HOT.map((h,k)=>({ph:k*.45,blow:0}));
  const good=VENTS.map((v,k)=>{ const h=HOT[k]; let n=0; for(let dr=-6;dr<=6;dr++) for(let dc=-6;dc<=6;dc++){ const i=Math.floor(h.y+dr)*COLS+Math.floor(h.x+dc), c=state.grid[i]; if(c&&c.t==="p"&&c.g>=1&&HPREF[c.sp]!=null&&inHot(i)&&!heatMood(c,i)){ const hz=heatZone(i); if(hz===HPREF[c.sp]) n++; } } return n; });
  const tuned=good.every(n=>n>=2);
  VENTS.forEach((v,k)=>{ let d=dt/VENT_P; if(tuned&&VENTS.length>1){ const o=VENTS[1-k]; let df=o.ph-v.ph; df-=Math.round(df); d+=dt*.05*df; } const was=v.ph%1; v.ph+=d; const f=v.ph%1; if(was<.82&&f>=.82){ v.blow=1; } v.blow=Math.max(0,v.blow-dt/2.5); });
  if(VENTS.length>1&&VENTS.every(v=>v.blow>.8)&&FUN_T-ventChord>VENT_P*.6){ ventChord=FUN_T; SON.accord(); } }
const ventBreath=i=>{ if(!VENTS.length||!inHot(i)) return 0; let best=0, bd=99; HOT.forEach((h,k)=>{ const d=Math.hypot(i%COLS+.5-h.x,(i/COLS|0)+.5-h.y); if(d<bd){ bd=d; best=k; } }); const v=VENTS[best]; if(!v) return 0; const f=v.ph%1; return f<.82?f/.82:1-(f-.82)/.18; };
// ---------- les Mycènes qui pulsent ensemble : reliés par le mycélium (à portée l'un de l'autre, enracinés), ils s'allument en vague, du premier aux suivants
let MYC=[]; const MYC_P=4.5, MYC_D=.4;
function tickMyc(){ const ms=[]; for(let i=0;i<state.grid.length;i++){ const c=state.grid[i]; if(c&&c.t==="p"&&c.sp==="myn"&&c.g>=1&&rootAt(i)) ms.push(i); }
  const R=mycoR(), seen=new Map(); MYC=[];
  for(const s of ms){ if(seen.has(s)) continue; const q=[s]; seen.set(s,{d:0,from:-1,g:s}); while(q.length){ const a=q.shift(), A=seen.get(a); for(const b of ms){ if(seen.has(b)||cheb(a,b)>R) continue; seen.set(b,{d:A.d+1,from:a,g:s}); q.push(b); } } }
  seen.forEach((v,i)=>MYC.push({i,...v})); }
const _tickLightFun=tickLight; tickLight=function(){ _tickLightFun(); tickFlames(); tickMyc(); };
// ---------- le froid ----------
// LE FROID (lot du froid, à l'essai) : le temps, les abris et la circulation de la chaleur. On ne fait pas fondre la glace :
// on compose avec le gel et le dégel, et on trace des chemins de chaleur. Deux mécaniques :
//   1. le gel et le dégel : le jour dégèle le sol au soleil (jamais à l'ubac, derrière une crête), la nuit le referme ; une racine
//      n'avance que dans un sol dégelé, et ce qu'elle a gagné lui reste ;
//   2. les chemins de chaleur et les abris : l'allée d'un Sarment ardent (sa liane) et le rayon d'une Pyrolle dégèlent jour et
//      nuit ; le Coussinet de neige ne chauffe pas, il garde : ses voisines dégelées ne regèlent pas la nuit.
// La graine du froid ne se fabrique pas : une graine ancienne dort dans le gel, et sort quand sa case reste dégelée assez longtemps.
const THAW=new Map(), GELS=[], RFRONT=[], ANC=[], FROSTG=[];
const THAW_UP=1/10, THAW_DOWN=1/15, RF_T=4, ANC_UP=1/200, ANC_DOWN=1/100, ANC_HOLD=25;
const thawOf=i=>THAW.get(i)||0, frozenAt=i=>state.terrain[i]==="gel"&&thawOf(i)<.6;
const couNear=i=>[0,1,2,3].some(d=>{ const j=nbr(i,d), c=j>=0&&state.grid[j]; return c&&c.t==="p"&&c.sp==="cou"&&c.g>=1; });
const sunAt=i=>light()>.5&&!UBAC.has(i);
function tickThaw(dt){
  for(const i of GELS){ const v=thawOf(i), warm=heatAt(i)>.25||sunAt(i);
    if(warm) THAW.set(i,Math.min(1,v+dt*THAW_UP)); else if(v>0&&!(couNear(i)&&v>.5)) THAW.set(i,Math.max(0,v-dt*THAW_DOWN)); }
  for(const F of RFRONT){ const k=F.cells.findIndex(i=>!state.root[i]);
    if(k<0){ F.done=(F.done||0)+dt; if(F.done>30){ F.done=0; F.cells.slice(F.keep).forEach(i=>state.root[i]=0); } continue; }
    if(!frozenAt(F.cells[k])&&!plugRootErr(F.cells[k])&&!hurtAt(F.cells[k])){ F.t=(F.t||0)+dt; if(F.t>=RF_T){ F.t=0; state.root[F.cells[k]]=1; const q=cellXY(F.cells[k]); burst(q.x+C/2,q.y+C/2,"190,150,110",6); } } else F.t=0; }
  for(const A of ANC){ if(A.free){ A.free+=dt; if(A.free>ANC_HOLD){ A.free=0; A.p=0; } continue; }
    const v=thawOf(A.i); if(v>.8) A.p=Math.min(1,A.p+dt*ANC_UP); else if(v<.3) A.p=Math.max(0,A.p-dt*ANC_DOWN);
    if(A.p>=1){ A.free=1e-3; countUp("made","givre"); const q=cellXY(A.i); burst(q.x+C/2,q.y+C/2,"200,235,255",22); SON.graine(); } } }
// les racines butent sur le sol gelé
const gelRootErr=i=>frozenAt(i)?"Le sol est gelé : les racines y butent. Attendez le dégel du jour, ou réchauffez-le (l'allée d'un Sarment, une Pyrolle) ; un Coussinet de neige garde dégelée sa voisine la nuit.":"";
const _rootErrG=rootErr; rootErr=function(i){ return _rootErrG(i)||gelRootErr(i); };
const _canRootG=canRoot; canRoot=function(i){ return _canRootG(i)&&!gelRootErr(i); };
// sur le sol gelé, seules les plantes du froid donnent ; la Givrine, elle, ne donne que gelée (dégelée, elle fond)
const _produceG=produce; produce=function(c,i,item,per,mul,dt){
  if(c.t==="p"&&state.terrain[i]==="gel"){ if(c.sp==="gvn"){ if(thawOf(i)>.5) return; } else if(!GEL_OK[c.sp]&&thawOf(i)<.6) return; }
  return _produceG(c,i,item,per,mul,dt); };
const _tickLightG=tickLight; tickLight=function(){ _tickLightG(); tickThaw(1); };
// pour le plaisir : les fleurs de givre. La nuit, chaque Givrine fait pousser autour d'elle des fougères de givre sur la glace ;
// elles se rejoignent en motifs, puis fondent au matin, chacune avec sa note. On pose ou retire une Givrine d'un toucher.
const FROST_GROW=1/45, FROST_MELT=1/8; let FROSTSLOT=new Set();
function tickFrost(dt){ const night=light()<.35;
  for(const G of FROSTG){ const c=state.grid[G.i]; const alive=c&&c.sp==="gvn";
    if(night&&alive){ G.f=Math.min(1,G.f+dt*FROST_GROW); G.melt=0; }
    else if(G.f>0){ if(!G.melt&&G.f>.3){ G.melt=1; SON.fonte(G.k); } G.f=Math.max(0,G.f-dt*FROST_MELT); } } }
const FROST_TAP=i=>{ if(!FROSTSLOT.has(i)) return false; const c=state.grid[i];
  if(c&&c.sp==="gvn"){ state.grid[i]=null; } else if(!c){ state.grid[i]={t:"p",sp:"gvn",g:1,tm:0,o:0}; if(!FROSTG.some(G=>G.i===i)) FROSTG.push({i,f:0,k:FROSTG.length}); }
  const q=cellXY(i); ripple(q.x+C/2,q.y+C*.7,"210,240,255"); SON.planter("lotus"); return true; };

// ---------- les grottes de glace (froid et ténèbres) ----------
// LES GROTTES DE GLACE (monde mixte, à l'essai) : la nuit noire des Ténèbres et le gel du froid. Deux mécaniques :
//   1. le bouchon de glace : l'entrée est scellée ; seule la braise vive du chaud, venue par une mèche de Pyrolles, le fait
//      fondre. Il regèle si la braise cesse d'arriver : on entretient le passage (une clé du chaud, nécessaire, pas facultative) ;
//   2. la glace porte la lumière : une lanterne posée au bout d'une veine de glace n'éclaire pas en cercle, mais le long de la
//      veine, jusqu'à une poche lointaine qui devient clairière. On choisit où poser la lumière pour ouvrir le noir à distance.
const PLUG={i:-1,m:0}, PLUG_GAIN=.2, PLUG_FREEZE=1/30;
const plugOpen=()=>PLUG.m>=.5;
function plugFeed(){ PLUG.m=Math.min(1.4,PLUG.m+PLUG_GAIN); }
function tickPlug(dt){ if(PLUG.i<0) return; PLUG.m=Math.max(0,PLUG.m-dt*PLUG_FREEZE); state.terrain[PLUG.i]=plugOpen()?null:"bouchon"; }
const plugRootErr=i=>state.terrain[i]==="bouchon"?"Un bouchon de glace scelle la grotte : les racines n'y passent pas. Seule la braise vive le fait fondre, et il regèle si elle cesse d'arriver.":"";
const _rootErrP=rootErr; rootErr=function(i){ return _rootErrP(i)||plugRootErr(i); };
const _canRootP=canRoot; canRoot=function(i){ return _canRootP(i)&&!plugRootErr(i); };
// la lumière d'une lanterne vivante suit la veine de glace qui la touche, au plus VEIN_N cases
const VEIN_N=18;
const _tickLightV2=tickLight; tickLight=function(){ _tickLightV2();
  for(const V of VEINS){ const c=state.grid[V.lan]; V.lit=!!c&&lanLit(c); if(!V.lit) continue;
    V.cells.slice(0,VEIN_N).forEach(j=>{ const c0=j%COLS, r0=j/COLS|0; for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){ const k=(r0+dr)*COLS+c0+dc; if(!AURA[k]) auraList.push(k); AURA[k]=2; } }); }
  tickPlug(1); };
// ---------- le lac acide (le chaud) ----------
// LE LAC ACIDE (à l'essai, une clé du froid pour le chaud) : la vapeur du lac brûle tout ce qui pousse sur ses rives. La
// Fraîchelle, née de la graine de givre, la condense autour d'elle (une case) : la Vitriole peut alors y vivre, les pieds dans
// l'acide, et recueille le vitriol. Le vitriol, porté par liane (il ne brûle pas la liane), ronge la roche impraticable,
// case après case : seule exception où un organisme ouvre la géographie ; derrière, ce que la roche cachait.
const VAPOR=new Set(), ROCKQ=[], POAS={hidden:[],open:0};
const coolAt=i=>{ const c0=i%COLS, r0=i/COLS|0; for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){ const c=state.grid[(r0+dr)*COLS+c0+dc]; if(c&&c.t==="p"&&c.sp==="frl"&&c.g>=1) return true; } return false; };
const vaporAt=i=>VAPOR.has(i)&&!coolAt(i);
const acidNear=i=>[0,1,2,3].some(d=>{ const j=nbr(i,d); return j>=0&&state.terrain[j]==="acide"; });
const vitOk=i=>{ const c=state.grid[i]; return !!c&&c.sp==="vit"&&acidNear(i)&&!vaporAt(i); };
const _produceA=produce; produce=function(c,i,item,per,mul,dt){
  if(c.t==="p"&&VAPOR.has(i)){ if(vaporAt(i)&&c.sp!=="frl") return; }   // brûlée par la vapeur
  if(c.sp==="vit"&&!vitOk(i)) return;
  return _produceA(c,i,item,per,mul,dt); };
function etchFeed(){ const R=ROCKQ.find(R=>state.terrain[R.i]==="roche"); if(!R) return; R.m=Math.min(1,(R.m||0)+.25);
  if(R.m>=1){ state.terrain[R.i]=null; const q=cellXY(R.i); burst(q.x+C/2,q.y+C/2,"200,230,90",16);
    if(ROCKQ.every(R=>state.terrain[R.i]!=="roche")){ POAS.open=1e-3; POAS.hidden.forEach(i=>state.fog[i]=false); SON.graine(); } } }
function tickPoas(dt){ if(!POAS.open) return; POAS.open+=dt; if(POAS.open>40){ POAS.open=0; ROCKQ.forEach(R=>{ R.m=0; state.terrain[R.i]="roche"; }); POAS.hidden.forEach(i=>state.fog[i]=true); } }
// ---------- les terres blessées ----------
// LES TERRES BLESSÉES (à l'essai) : les vestiges de l'usine, un sol chargé de métaux où rien ne prend, et les racines y ont
// un goût de métal. La graine ancienne, dégagée du gel, redevient Calaminaire, une plante de l'ancien jardin déjà faite à ce
// sol : elle boit les métaux autour d'elle (deux cases), et le sol guérit peu à peu (la couleur revient, l'herbe repousse).
// La racine n'avance que sur le sol guéri : on soigne en avançant. Le résultat est la restauration, pas une récolte.
const HEAL=new Map(), METALS=[], HEAL_R=2, HEAL_RATE=1/40;
const healOf=i=>HEAL.get(i)||0, hurtAt=i=>state.terrain[i]==="metaux"&&healOf(i)<.8;
const calNear=i=>{ const c0=i%COLS, r0=i/COLS|0; for(let dr=-HEAL_R;dr<=HEAL_R;dr++) for(let dc=-HEAL_R;dc<=HEAL_R;dc++){ const c=state.grid[(r0+dr)*COLS+c0+dc]; if(c&&c.t==="p"&&c.sp==="cal"&&c.g>=1&&!(c.ph&&c.ch>=1)&&Math.hypot(dc,dr)<=HEAL_R+.5) return true; } return false; };   // pleine (phytominage), elle ne boit plus
function tickHeal(dt){ for(const i of METALS) if(calNear(i)) HEAL.set(i,Math.min(1,healOf(i)+dt*HEAL_RATE)); }
const metalRootErr=i=>hurtAt(i)?"Le sol a un goût de métal : les racines refusent d'y entrer. Une Calaminaire, revenue de l'ancien jardin, boit les métaux autour d'elle ; le sol guérit, et la racine suit.":"";
const _rootErrT=rootErr; rootErr=function(i){ return _rootErrT(i)||metalRootErr(i); };
const _canRootT=canRoot; canRoot=function(i){ return _canRootT(i)&&!metalRootErr(i); };
const _produceTB=produce; produce=function(c,i,item,per,mul,dt){ if(c.t==="p"&&hurtAt(i)&&!METAL_OK[c.sp]) return; return _produceTB(c,i,item,per,mul,dt); };
const _tickLightT=tickLight; tickLight=function(){ _tickLightT(); if(!ECHAUFFE) tickHeal(1); tickPoas(1); };
// à chaque pas de la simulation (pas pendant la mise en route de build, pour que tout démarre au repos)
let ECHAUFFE=false;
const _simFun=simulate; simulate=function(dt,t){ _simFun(dt,t); if(ECHAUFFE) return; FUN_T+=dt; tickEmbers(dt); tickRafts(dt); tickBubbles(dt); tickVents(dt); tickFrost(dt); };

// ---------- la fleurothèque ----------
const _tickLightX=tickLight; tickLight=function(){ _tickLightX(); for(const f of FLX){ const c=state.grid[f.i]; if(!c) continue; if(c.t==="ln") c.oil=1; if(c.sp==="hel") c.lim=1; } };
// ---------- les terres blessées, lot 1 : les métaux ----------
// LE LESSIVAGE (choix de Jonas : un ruisseau, pas les Spongieuses) : le ruisseau d'une source, qui descend vers l'aval, lave le sol aux métaux le long de son
// chemin (une case de chaque côté) ; ce qu'elle lave ne disparaît pas, elle l'emporte au bout : dans un bassin de boues, qui
// se remplit ; ou, mal placée, dans la prairie, qui se salit case après case. On choisit où va la pollution.
// LE PHYTOMINAGE : une Calaminaire (c.ph) se charge de ce qu'elle boit (c.ch, ses feuilles virent à l'argent) ; pleine, elle
// ne boit plus. Récoltée (toucher), elle rend le « métal des fleurs » et se remet à boire.
const WASH=[], WASH_RATE=1/14, WASH_CYCLE=110, CH_RATE=1/28;
function washPath(nodes){ const out=new Set(); for(let k=0;k+1<nodes.length;k++){ const a=nodes[k], b=nodes[k+1], ac=a%COLS, ar=a/COLS|0, bc=b%COLS, br=b/COLS|0, n=Math.max(Math.abs(bc-ac),Math.abs(br-ar));
    for(let s=0;s<=n;s++){ const c=Math.round(ac+(bc-ac)*s/n), r=Math.round(ar+(br-ar)*s/n); for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++) out.add((r+dr)*COLS+c+dc); } } return [...out]; }
const washOn=L=>state.terrain[L.nodes[0]]==="nappe";   // le ruisseau coule tant que sa source est là
function tickWash(dt){ for(const L of WASH){ L.t=(L.t||0)+dt; if(!washOn(L)) continue;
    for(const i of L.cells){ if(state.terrain[i]!=="metaux"||L.spilled.includes(i)) continue; const v=healOf(i); if(v<1){ const d=Math.min(1-v,dt*WASH_RATE); HEAL.set(i,v+d); L.load+=d; } }
    while(L.load>=1.5){ L.load-=1.5;   // ce qui est lavé arrive au bout
      if(L.into==="bassin") BASIN.fill=Math.min(1,BASIN.fill+.07);
      else { const j=L.spill.find(j=>state.terrain[j]!=="metaux"); if(j!=null){ state.terrain[j]="metaux"; HEAL.set(j,0); METALS.push(j); L.spilled.push(j); const g=state.grid[j]; if(g&&g.t==="p") g.dirty=1; const q=cellXY(j); burst(q.x+C/2,q.y+C/2,"190,140,210",8); } } }
    if(L.t>WASH_CYCLE){ L.t=0; L.load=0; L.cells.forEach(i=>{ if(state.terrain[i]==="metaux") HEAL.set(i,0); }); L.spilled.forEach(j=>{ state.terrain[j]="fertile"; HEAL.delete(j); const k=METALS.indexOf(j); if(k>=0) METALS.splice(k,1); const g=state.grid[j]; if(g) delete g.dirty; }); L.spilled=[]; if(L.into==="bassin") BASIN.fill=0; } } }
function tickMine(dt){ for(const i of METALS.length?PHYTO:[]){ const c=state.grid[i]; if(!c||c.sp!=="cal"||!c.ph) continue;
    if(c.ch<1){ const c0=i%COLS, r0=i/COLS|0; let thirsty=false; for(let dr=-HEAL_R;dr<=HEAL_R&&!thirsty;dr++) for(let dc=-HEAL_R;dc<=HEAL_R;dc++){ const j=(r0+dr)*COLS+c0+dc; if(state.terrain[j]==="metaux"&&healOf(j)<1&&Math.hypot(dc,dr)<=HEAL_R+.5){ thirsty=true; break; } }
      if(thirsty) c.ch=Math.min(1,(c.ch||0)+dt*CH_RATE); }
    else if(c.auto){ c.full=(c.full||0)+dt; if(c.full>3) mineHarvest(i); } }
  if(MINE_RESET.t!=null){ MINE_RESET.t+=dt; if(MINE_RESET.t>150){ MINE_RESET.t=0; MINE_RESET.cells.forEach(j=>HEAL.set(j,0)); PHYTO.forEach(i=>{ const c=state.grid[i]; if(c) c.ch=c.ch0||0; }); } } }
const PHYTO=[], MINE_RESET={t:null,cells:[]};
function mineHarvest(i){ const c=state.grid[i]; if(!c||!c.ph||(c.ch||0)<.25) return false; c.ch=0; c.full=0; c.got=(c.got||0)+1; countUp("made","metalfl"); const q=cellXY(i);
  burst(q.x+C/2,q.y+C*.4,"220,226,240",18); ripple(q.x+C/2,q.y+C*.7,"220,226,240"); SON.graine(); return true; }
const _flmFeedB=flmFeed; flmFeed=function(i){ const out=_flmFeedB(i); if(BASIN.fill>.15&&!out.includes("irise")){ const c0=i%COLS, r0=i/COLS|0; for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){ if(state.terrain[(r0+dr)*COLS+c0+dc]==="boue"){ out.unshift("irise"); return out.slice(0,2); } } } return out; };
const _tickLightMt=tickLight; tickLight=function(){ _tickLightMt(); if(ECHAUFFE) return; tickWash(1); tickMine(1); };
