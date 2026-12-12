"use strict";
// Le milieu : la chaleur (braises, Sarment), la lumière (ombres, puits, auras, trois zones par espèce), l'eau et le sol ; la perle, la lanterne, le photophore.

// la canopée : l'armature de fer de l'arbre l'étend ; dessous, ses racines coûtent moins et les pousses se transforment plus vite
const canopyR=()=>2+Math.floor(Math.min(ARM_MAX,state.armure||0)/ARM_STEP);
const underCanopy=i=>(state.armure||0)>0&&hubDist(i%COLS,Math.floor(i/COLS))<=canopyR()+.5;
// la chaleur des plantes de braise autour d'une case : 0 à 1, et d'où elle vient (pour que les voisines se penchent)
function heatVec(i){ let h=0, dx=0; const c0=i%COLS, r0=i/COLS|0;
  for(let dr=-HEAT_R;dr<=HEAT_R;dr++) for(let dc=-HEAT_R;dc<=HEAT_R;dc++){ if(!dr&&!dc) continue; const cc=c0+dc, rr=r0+dr; if(cc<0||rr<0||cc>=COLS||rr>=ROWS) continue;
    const c=state.grid[rr*COLS+cc]; if(!c||c.t!=="p"||c.g<1||c.meta) continue; const S=SPECIES[c.sp]; if(!S.heat) continue;
    const d=Math.max(Math.abs(dc),Math.abs(dr)), R=S.hr||HEAT_R; if(d>R) continue; const w=S.heat*Math.max(0,1-(d-1)/R); h+=w; dx+=Math.sign(dc)*w; }
  h+=VHEAT[i]||0;   // la chaleur qui suit les lianes d'un Sarment (1.23)
  return [Math.min(1,h),Math.max(-1,Math.min(1,dx))]; }
// la chaleur des lianes (1.23) : une fois par seconde, les cases où passent les lianes d'un Sarment ardent sont tièdes, leurs voisines un peu
let VHEAT=new Float32Array(COLS*ROWS), vheatList=[];
function tickVineHeat(){ for(const i of vheatList) VHEAT[i]=0; vheatList=[]; const G=state.grid;
  const put=(j,v)=>{ if(j<0||v<=VHEAT[j]) return; if(!VHEAT[j]) vheatList.push(j); VHEAT[j]=v; };
  for(let i=0;i<G.length;i++){ const c=G[i]; if(!c||c.t!=="p"||c.g<1||c.meta||!SPECIES[c.sp]||!SPECIES[c.sp].vine) continue;
    for(const P of tracePaths(i)) P.cells.slice(1,1+VINE_HEAT_N).forEach(j=>{ put(j,VINE_HEAT); const c0=j%COLS, r0=j/COLS|0;
      for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){ const cc=c0+dc, rr=r0+dr; if((dc||dr)&&cc>=0&&rr>=0&&cc<COLS&&rr<ROWS) put(rr*COLS+cc,VINE_HEAT*.6); } }); } }
const heatAt=i=>heatVec(i)[0];
// des voisines qui chantent d'autres notes (cadeau « Trois chants ») : une pousse s'y transforme plus vite
function chordNear(i){ if(!state.tech.accord) return false; const s=new Set(), c0=i%COLS, r0=i/COLS|0;
  for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){ if(!dr&&!dc) continue; const cc=c0+dc, rr=r0+dr; if(cc<0||rr<0||cc>=COLS||rr>=ROWS) continue; const v=singNote(state.grid[rr*COLS+cc]); if(v!=null) s.add(v); }
  return s.size>=2; }
// ce qui hâte une pousse : la chaleur, l'accord de ses voisines, la canopée
const metaBoost=i=>(1+.8*heatAt(i))*(chordNear(i)?1.5:1)*(underCanopy(i)?1.25:1);
// ---------- la lumière (1.20) : ombres fixes, puits, auras, et trois zones par espèce ----------
// l'ombre d'une case (calculée depuis la carte, gardée en mémoire) : 0 aucune, 1 ombre (au pied des falaises), 2 nuit noire (au fond
// d'une grotte, state.dark), 3 puits de lumière (state.puits). Recalculée quand la carte ou la partie change (shadeKey).
let SHADE=null, shadeKey=null, AURA=new Uint8Array(COLS*ROWS), auraList=[];
function shadeMap(){ const key=state.terrain.length+":"+(state.dark||[]).length+":"+(state.puits||[]).length+":"+(state.shadeV||0);
  if(SHADE&&shadeKey===key&&SHADE.st===state) return SHADE;
  const a=new Uint8Array(COLS*ROWS), T=state.terrain;
  for(let i=0;i<a.length;i++){ if(T[i]==="falaise") continue; const c0=i%COLS, r0=i/COLS|0; let n=0;
    for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){ const cc=c0+dc, rr=r0+dr; if((dc||dr)&&cc>=0&&rr>=0&&cc<COLS&&rr<ROWS&&T[rr*COLS+cc]==="falaise") n++; }
    if(n>=2) a[i]=1; }
  for(const i of state.dark||[]) if(T[i]!=="falaise") a[i]=2;
  for(const i of state.puits||[]) if(T[i]!=="falaise") a[i]=3;
  a.st=state; SHADE=a; shadeKey=key; return a; }
const shadeAt=i=>shadeMap()[i];
// l'exposition d'une case (fixe) : le fond de son biome, puis les ombres et les puits
function expo(i){ if(state.terrain[i]==="falaise") return 0; const b=biomeOf(i), sh=shadeAt(i);
  if(sh===3) return 3; if(sh===2) return 0; const base=(b==="serre"||b==="grotte")?2:3; return sh===1?Math.min(base,1):base; }
// la lumière du moment : l'exposition le jour, deux crans de moins la nuit ; une aura vivante ajoute un cran, jamais au-delà de la mi-ombre
function luxNow(i,noAura){ const e=expo(i); let L=isNight()?Math.max(0,e-2):e; if(!noAura&&AURA[i]&&L<2) L=Math.min(2,L+1); return L; }
const luxOf=sp=>LUX[sp]||LUX_DEF;
const inR=(r,L)=>L>=r[0]&&L<=r[1];
// la zone d'une espèce à ce niveau de lumière : 0 elle ne peut pas vivre là, 1 elle tient, 2 elle croît, 3 elle s'épanouit
function luxZone(sp,L){ const X=luxOf(sp); return !inR(X.live,L)?0:!inR(X.grow,L)?1:inR(X.best,L)?3:2; }
const zoneAt=(c,i)=>luxZone(c.t==="ln"?"lan":c.sp,luxNow(i));
// la clé de forme d'une case : son terrain, ou le puits, ou le sol d'ombre (terre simple à l'ombre ou dans le noir)
function formKey(i){ const sh=shadeAt(i); if(sh===3&&!state.terrain[i]) return "puits"; if((sh===1||sh===2)&&!state.terrain[i]) return "ombre"; return state.terrain[i]; }
// une forme peut-elle vivre ici ? (au plus clair de la journée : on ne refuse pas une forme parce qu'il fait nuit)
const formLives=(sp,i)=>luxZone(sp,Math.max(expo(i),Math.min(2,expo(i)+(AURA[i]?1:0))))>0;
// la perle d'ombre (1.21) : un Mycène ou une Clavaire épanouis dans la nuit noire la mûrissent ; elle part par le mycélium
const perleOk=(c,i)=>(c.sp==="myn"||c.sp==="cla")&&c.g>=1&&c.lz===3&&expo(i)===0;
function tickPerle(c,i,dt){ if(!perleOk(c,i)) return; c.pp=Math.min(PERLE_T,(c.pp||0)+dt);
  if(c.pp>=PERLE_T&&(c.mt||0)>=mycoT()&&(mycoGive(i,"perle")||bulbTake(i,"perle"))){ c.pp=0; countUp("made","perle"); } }
// la lanterne : nourrie, elle luit ; elle a faim de spores luisantes sous 0,9
const lanLit=c=>!!c&&c.t==="ln"&&(c.oil||0)>0;
function tickLantern(c,i,dt){ if(c.oil>0) c.oil=Math.max(0,c.oil-dt/LAN_DECAY); }
// le photophore : un bulbe au plein jour capte la lumière ; dans l'obscurité, il la rend si une plante à portée en profite
function phHelps(i){ const c0=i%COLS, r0=i/COLS|0;
  for(let dr=-PH_R;dr<=PH_R;dr++) for(let dc=-PH_R;dc<=PH_R;dc++){ const cc=c0+dc, rr=r0+dr; if(cc<0||rr<0||cc>=COLS||rr>=ROWS) continue; const j=rr*COLS+cc, q=state.grid[j];
    if(!q||!(q.t==="p"||q.t==="ln")) continue; const sp=q.t==="ln"?"lan":q.sp, L=luxNow(j,true); if(L>=2) continue;
    if(luxZone(sp,Math.min(2,L+1))>luxZone(sp,L)) return true; }
  return false; }
function tickPhoto(c,i,dt){ const L=luxNow(i,true);
  if(L>=3){ c.pc=(c.pc||0)+dt; if(c.pc>=PH_CHARGE){ c.pc=0; if((c.ph||0)<PH_CAP){ c.ph=(c.ph||0)+1; } } c.glow=0; return; }
  if(L<=1&&((c.ph||0)>0||((c.q||{}).light||0)>0)&&phHelps(i)){ c.glow=1; c.pd=(c.pd||0)+dt;
    if(c.pd>=PH_DRAIN){ c.pd=0; if(c.ph>0) c.ph--; else if(c.q.light>0){ if(!--c.q.light) delete c.q.light; } } }
  else c.glow=0; }
// une fois par seconde : les auras des lanternes et des photophores (sur leurs seules cases, jamais toute la carte)
function tickLight(){ for(const i of auraList) AURA[i]=0; auraList=[]; const G=state.grid;
  const put=(i,R)=>{ const c0=i%COLS, r0=i/COLS|0; for(let dr=-R;dr<=R;dr++) for(let dc=-R;dc<=R;dc++){ const cc=c0+dc, rr=r0+dr; if(cc<0||rr<0||cc>=COLS||rr>=ROWS||Math.hypot(dc,dr)>R+.5) continue; const j=rr*COLS+cc; if(!AURA[j]){ AURA[j]=1; auraList.push(j); } } };
  for(let i=0;i<G.length;i++){ const c=G[i]; if(!c) continue; if(lanLit(c)) put(i,LAN_R); else if(c.t==="tb"&&c.glow) put(i,PH_R); } }
// ce que la lumière fait à une plante, en mots (pour l'infobulle) ; "" quand tout va bien et qu'il n'y a rien à dire
function luxWhy(c,i){ const sp=c.t==="ln"?"lan":c.sp, L=luxNow(i), z=luxZone(sp,L), X=luxOf(sp), dark=L<X.grow[0];
  if(z===3) return sp==="prim"?"":"Elle s'épanouit ici : la lumière lui va à merveille";
  if(z===2) return "";
  const night=isNight()&&luxZone(sp,expo(i))>=2;
  if(night) return X.grow[1]<=1?"Le jour, elle se repose : son heure est la nuit":sp==="lumi"||sp==="hel"?"Elle dort : sa lumière reviendra avec le jour":"Elle se repose : la nuit est trop noire ici, elle reprendra avec le jour";
  if(!isNight()&&X.grow[1]<=1&&luxZone(sp,Math.max(0,expo(i)-2))>=2) return "Le jour, elle se repose : son heure est la nuit";
  if(z===1) return dark?"Elle tient, mais il fait trop sombre pour qu'elle grandisse ou donne":"Elle tient, mais il fait trop clair pour elle : elle ne donne rien";
  return dark?"Elle dort : il fait bien trop sombre pour elle ici":"Elle dort : il fait bien trop clair pour elle ici"; }
// ---------- le milieu : lumière, chaleur, eau du sol, vie du sol ----------
// le fond d'une case : son biome et son terrain
function envBase(i){ const b=biomeOf(i), tr=state.terrain[i];
  const e=[expo(i), b==="montagne"?0:b==="plateau"?1:b==="volcan"?3:2, b==="desert"?0:(b==="marais"||b==="cote")?2:1, 1];
  if(tr==="nappe"||tr==="mer") e[2]=3; else if(tr==="sable") e[2]=0;
  if(tr==="sable"||tr==="roche") e[3]=0; else if(tr==="fertile") e[3]=2; else if(tr==="humus") e[3]=3;
  return e; }
// de l'eau tout près : une nappe, la mer, un ruisseau, une plante d'eau, un bulbe qui garde de l'eau
function wetNear(i){ const c0=i%COLS, r0=i/COLS|0;
  for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){ if(!dr&&!dc) continue; const cc=c0+dc, rr=r0+dr; if(cc<0||rr<0||cc>=COLS||rr>=ROWS) continue; const j=rr*COLS+cc, tr=state.terrain[j], q=state.grid[j];
    if(tr==="nappe"||tr==="mer"||(q&&((q.t==="b"&&q.pipe)||(q.t==="p"&&(q.sp==="ros"||q.sp==="nen"||q.sp==="cac"))||(q.t==="tb"&&!!q.q&&q.q.eau>0)))) return true; }
  return false; }
// le milieu d'une case : le fond, plus ce que les plantes y ajoutent (heat : la chaleur déjà calculée, pour la vue du milieu)
function envAt(i,heat){ const e=envBase(i), h=heat!=null?heat:heatAt(i); e[0]=luxNow(i);
  if(h>.05) e[1]=Math.min(3,e[1]+(h>.5?2:1));
  if(e[2]<3&&wetNear(i)) e[2]++;
  return e; }
const envTxt=e=>`${ENV_W.lux[e[0]].replace(/^./,m=>m.toUpperCase())}, ${ENV_W.heat[e[1]]} ; sol ${ENV_W.water[e[2]]} et ${ENV_W.soil[e[3]]}`;
// ce qui manque à une plante dans son milieu (les propriétés sous son besoin)
function missingNeeds(c,i){ const nd=c.t==="m"?ASM_NEEDS:c.t==="p"?(NEEDS[c.sp]||{}):{}; if(!Object.keys(nd).length) return []; const e=envAt(i); return ENV_K.filter((k,n)=>nd[k]!=null&&e[n]<nd[k]); }
// le rythme d'une plante selon son milieu (revu une fois par seconde) : 1, ou ENV_SLOW si quelque chose lui manque
function envF(c,i){ if(!(Math.abs(simT-(c.et==null?-9:c.et))<1)){ c.et=simT; const m=missingNeeds(c,i); if(m.length) c.miss=m; else delete c.miss; } return c.miss?ENV_SLOW:1; }
// un milieu rude ralentit aussi les gestes qu'on y lance, tant qu'il n'est pas apprivoisé (dans le cercle d'un foyer qui s'est installé)
// 1.21 : avec la graine de crépuscule (tech crepus), un foyer apprivoise son milieu dès sa naissance
function harshAt(i){ const f=foyerOf(i); if(f>=0&&(((state.grid[f]&&state.grid[f].st)||0)>=1||state.tech.crepus)) return 0; const e=envAt(i); e[0]=expo(i); return (e[0]<=1)+(e[1]===0)+(e[2]===0)+(e[3]===0); }
