"use strict";
// L'Arbre-monde : racines, boutures, croissances nourries par la sève, désirs, prairies, curiosité.
// Chargé en dernier des règles : il finit par les rêves de la partie chargée.

// ---------- L'Arbre-monde (1.0) : racines, Pousse primordiale, métamorphoses, désirs ----------
const hubMain=()=>state.grid.findIndex(c=>c&&c.t==="h"&&c.main);
const rootAt=i=>!!(state.root&&state.root[i]);
const rootDist=i=>{ const c=i%COLS, r=Math.floor(i/COLS); let d=hubDist(c,r); for(const b of boutures()) d=Math.min(d,Math.hypot(c-b%COLS,r-(b/COLS|0))); return Math.round(d); };   // depuis l'arbre, ou la bouture la plus proche
let boutT=-9, boutL=[]; function boutures(){ if(simT-boutT<1&&boutT>=0) return boutL; boutT=simT; boutL=[]; state.grid.forEach((c,i)=>{ if(c&&c.t==="t") boutL.push(i); }); return boutL; }
// une bouture de l'Arbre-monde : au loin, elle reçoit ce qu'on lui apporte comme l'arbre, et ses racines repartent d'elle
function boutureErr(i){ if(state.fog[i]) return "La brume cache cette terre."; if(!rootAt(i)) return "Une bouture prend dans mes racines : menez-les jusque-là.";
  if(state.grid[i]) return "Cette case est occupée."; if(state.terrain[i]&&state.terrain[i]!=="fertile") return "Une bouture prend sur la terre ou sur l'herbe.";
  const c=i%COLS, r=i/COLS|0; if(hubDist(c,r)<7) return "Trop près de moi : une bouture sert à porter mes racines plus loin (7 pas au moins).";
  if(boutures().some(b=>Math.hypot(c-b%COLS,r-(b/COLS|0))<7)) return "Une autre bouture est déjà toute proche.";
  return ""; }
function plantBouture(i){ state.grid[i]={t:"t"}; boutT=-9; const c0=i%COLS, r0=i/COLS|0;
  for(let dr=-2;dr<=2;dr++) for(let dc=-2;dc<=2;dc++){ const cc=c0+dc, rr=r0+dr; if(cc<0||rr<0||cc>=COLS||rr>=ROWS||Math.hypot(dc,dr)>2.3) continue; const j=rr*COLS+cc; if(!state.fog[j]) state.root[j]=1; } }
const rootPrice=i=>Math.max(1,Math.round(rootCost(rootDist(i))*((state.tree&&state.tree.stage>=4)?.5:1)*(underCanopy(i)?.6:1)));
function canRoot(i){
  if(i<0||rootAt(i)||state.fog[i]) return false;
  return [0,1,2,3].some(d=>{ const j=nbr(i,d); return j>=0&&rootAt(j); });
}
// étend les racines d'une case ; "" si c'est fait, sinon pourquoi
function addRoot(i){
  if(rootAt(i)) return "Les racines sont déjà là.";
  if(state.fog[i]) return "Les racines ne s'aventurent pas sous le brouillard.";
  if(!canRoot(i)) return "Une racine part d'une case déjà enracinée, juste à côté.";
  const p=rootPrice(i); if(state.ins<p) return `Il faut ${p} 🍃 de sève pour étendre les racines jusque-là.`;
  state.ins-=p; state.root[i]=1; return "";
}
// ---------- la sève comme rythme : les gestes deviennent des croissances que la sève du tronc alimente ----------
// une croissance : {k, i, need, got} (k : root, meadow, seed, bouture, link ; une liane garde a, b, avoid et ses cases)
const growAt=i=>(state.grow||[]).find(g=>g.k!=="link"&&g.i===i)||null;
const growLinkAt=i=>(state.grow||[]).find(g=>g.k==="link"&&(g.cells||[]).includes(i))||null;
const rootSoon=i=>rootAt(i)||!!(state.grow||[]).find(g=>g.k==="root"&&g.i===i);
// pourquoi une racine ne peut pas partir vers i (sans compter le prix : elle attendra la sève)
function rootErr(i){
  if(rootSoon(i)) return "Les racines sont déjà là, ou en chemin.";
  if(state.fog[i]) return "Les racines ne s'aventurent pas sous le brouillard.";
  if(![0,1,2,3].some(d=>{ const j=nbr(i,d); return j>=0&&rootSoon(j); })) return "Une racine part d'une case déjà enracinée, juste à côté.";
  return ""; }
function startGrowth(k,i,need,extra){ if(k!=="link"&&growAt(i)) return "Quelque chose pousse déjà ici.";
  if(k!=="link"&&i>=0) need*=1+.5*harshAt(i);   // en milieu rude, il faut plus de sève (donc plus de temps)
  (state.grow=state.grow||[]).push({k,i,need:Math.max(1,Math.round(need)),got:0,...(extra||{})}); return ""; }
// annule une croissance : la sève qu'elle avait reçue redescend dans le tronc
function cancelGrowth(g){ const G=state.grow||[], k=G.indexOf(g); if(k<0) return false; G.splice(k,1); state.ins+=g.got; return true; }
// la sève du tronc file vers les croissances, au plus SAP_FLOW par seconde, partagée à parts égales
function tickGrow(dt){
  const G=state.grow; if(!G||!G.length) return;
  // ce qui pousse dans le cercle d'un foyer puise d'abord dans son tronc à lui, puis dans celui de l'arbre
  const byF=new Map(); for(const g of G){ if(g.got>=g.need) continue; const f=foyerOf(g.k==="link"?g.a:g.i); if(f>=0){ if(!byF.has(f)) byF.set(f,[]); byF.get(f).push(g); } }
  for(const [f,gs] of byF){ const b=state.grid[f]; if(!b||!(b.sap>0)) continue; let fl=Math.min(b.sap,SAP_FLOW*dt), op=gs;
    while(fl>1e-9&&op.length){ const sh=fl/op.length; let used=0; for(const g of op){ const d=Math.min(sh,g.need-g.got); g.got+=d; used+=d; }
      fl-=used; b.sap-=used; op=op.filter(g=>g.got<g.need-1e-9); if(used<=1e-9) break; } }
  let flow=Math.min(state.ins,SAP_FLOW*dt), open=G.filter(g=>g.got<g.need);
  while(flow>1e-9&&open.length){ const sh=flow/open.length; let used=0;
    for(const g of open){ const d=Math.min(sh,g.need-g.got); g.got+=d; used+=d; }
    flow-=used; state.ins-=used; open=open.filter(g=>g.got<g.need-1e-9); if(used<=1e-9) break; }
  for(let k=0;k<G.length;k++){ const g=G[k]; if(g.got<g.need-1e-9) continue;
    if(g.k==="root"&&!canRoot(g.i)&&!rootAt(g.i)){ if((state.grow||[]).some(h=>h.k==="root"&&h!==g&&Math.abs(h.i%COLS-g.i%COLS)+Math.abs((h.i/COLS|0)-(g.i/COLS|0))===1)) continue; }   // elle attend la racine d'à côté
    G.splice(k--,1); growDone(g); }
}
// une croissance est complète : on fait pousser ce qu'elle portait (la sève reçue paie le geste ; un reste éventuel redescend au tronc)
function growDone(g){ state.ins+=g.got; let err="";
  if(g.k==="root") err=addRoot(g.i);
  else if(g.k==="meadow") err=plantMeadow(g.i);
  else if(g.k==="bouture"){ err=boutureErr(g.i); if(!err){ state.ins-=g.got; plantBouture(g.i); } }
  else if(g.k==="seed"){ const i=g.i, tr=state.terrain[i];
    err=state.grid[i]?"Quelque chose a poussé là entre-temps.":!rootAt(i)?"Les racines ne vont plus jusque-là.":tr&&!FORMS[tr]?"La pousse ne saurait pas quoi devenir ici.":"";
    if(!err){ state.ins-=g.got; const pc={t:"p",sp:"prim",g:0,tm:0,taste:{},o:0}; state.grid[i]=pc; startMeta(pc,i); } }
  else if(g.k==="link"){ const plan=planLink(g.a,g.b,g.avoid?new Set(g.avoid):null); err=plan.err||buildLink(g.a,plan); if(!err) g.plan=plan; }
  grew(g,err);
}
// la sève qui déborde (1.19.2) : au-delà de la contenance du tronc (un cadeau, une ancienne partie), elle redescend peu à peu,
// d'abord dans les troncs des foyers qui ont de la place, puis dans la terre. Le tronc garde ainsi son rôle de rythme.
function sapSpill(dt){ const cap=trunkCap(), ex=state.ins-cap; if(!(ex>0)) return;
  let d=Math.min(ex,Math.max(SPILL_MIN,ex*SPILL_RATE)*dt); state.ins-=d;
  for(const b of boutures()){ if(d<=0) break; const c=state.grid[b]; if(!c||c.t!=="t") continue; const put=Math.min(d,foyerSt(c).cap-(c.sap||0)); if(put>0){ c.sap=(c.sap||0)+put; d-=put; } }
  if(!state.spillSeen){ state.spillSeen=1; sapSpilled(); } }
// la sève d'une pousse : par sa flèche si une liaison en part, sinon par les racines
const sapLinked=(c,i)=>{ const j=nbr(i,c.o||0); return j>=0&&canReceive(c,c.o||0,state.grid[j]); };
let sapPulses=[];   // pour le dessin : une goutte qui file vers l'arbre
function sapToTree(i){ const f=foyerOf(i); if(f>=0){ deliver("sap",f); return; }   // dans le cercle d'un foyer, la sève va d'abord à lui
  const h=hubMain(); if(h<0) return; deliver("sap",h); if(sapPulses.length<60) sapPulses.push({i,t:0}); }
// l'arbre reçoit une ressource : il la goûte, rêve peut-être d'une plante, et avance dans son désir
function arbreGot(type){
  const W=state.wish; if(!W) return;
  if(type==="fer"&&(state.armure||0)<ARM_MAX) state.armure=(state.armure||0)+1;   // le fer devient l'armature de sa canopée
  state.tasted=state.tasted||{}; if(!state.tasted[type]){ state.tasted[type]=1; arbreTaste(type); }   // la première fois : sa curiosité
  arbreDreams();
  const D=DESIRES[W.n]; if(!D) return;
  if(D.need===type) W.fl=FLOW_UNIT;   // le flux coule : l'arbre s'en nourrit tant qu'il coule (tickWish)
  if(D.items&&D.items[type]) (W.gfl=W.gfl||{})[type]=FLOW_UNIT;
  if(D.k==="armure"&&type==="fer") arbreCheck();
}
// un désir de matière se nourrit d'un flux : tant qu'il coule, il avance ; quand le flux s'arrête, il attend (rien ne se perd)
const desireDur=(D,k)=>(k?D.items[k]:D.n||1)*FLOW_UNIT;
function tickWish(dt){
  const W=state.wish, D=W&&DESIRES[W.n]; if(!D) return;
  if(W.fl>0){ const s=Math.min(dt,W.fl); W.fl-=s; if(D.need){ W.f=Math.min(1,(W.f||0)+s/desireDur(D)+1e-9); if(W.f>=1) arbreCheck(); } }
  if(W.gfl) for(const k in W.gfl){ const s=Math.min(dt,W.gfl[k]); if(!(s>0)||!D.items||!D.items[k]) continue; W.gfl[k]-=s;
    W.gf=W.gf||{}; W.gf[k]=Math.min(1,(W.gf[k]||0)+s/desireDur(D,k)+1e-9); if(W.gf[k]>=1) arbreCheck(); }
}
// où en est le désir présent, de 0 à 1 (pour la trace qui pousse sur l'arbre)
function wishF(){ const W=state.wish, D=DESIRES[W.n]; if(!D) return 1;
  if(D.items){ const ks=Object.keys(D.items); return ks.reduce((a,k)=>a+((W.gf||{})[k]||0),0)/ks.length; }
  if(D.k==="armure") return Math.min(1,(state.armure||0)/D.n);
  if(D.k==="meadow") return Math.min(1,(state.meadowCells||0)/D.n);
  return D.need?W.f||0:0; }
// l'arbre boit-il en ce moment ? (la matière qui coule, pour le dessin)
const wishFlowing=()=>{ const W=state.wish, D=DESIRES[W.n]; if(!D) return null; if(W.fl>0&&D.need) return D.need; if(W.gfl) for(const k in W.gfl) if(W.gfl[k]>0) return k; return null; };
const fedTxt=f=>f>=1?"rassasié":f>.6?"presque rassasié":f>.02?"je m'en nourris":"pas encore goûté";
// l'arbre rêve des plantes de ses désirs (passés et présent) dont toutes les matières l'ont touché
function arbreDreams(quiet){
  state.dreams=state.dreams||[];   // 1.16.1 : toute plante dont les matières l'ont touché, pas seulement celles de ses désirs (on découvre en essayant)
  for(const r of Object.keys(ASM_PLANT)) if(MREC[r]&&!state.dreams.includes(r)&&Object.keys(MREC[r].in).every(k=>state.tasted&&state.tasted[k])){ state.dreams.push(r); if(!quiet) arbreDream(r); }
}
// ce qu'une pousse pourrait devenir : la plante rêvée dont elle a goûté le plus de matières, et ce qui lui manque encore
function pousseHint(c){ if(!c||c.sp!=="prim"||!c.taste) return null; let best=null, bn=-1;
  for(const r of state.dreams||[]){ const ks=Object.keys(MREC[r].in), n=ks.filter(k=>c.taste[k]>0).length; if(n>bn){ bn=n; best={r,miss:ks.filter(k=>!(c.taste[k]>0))}; } }
  return best; }
// les morceaux d'un désir, et s'ils sont faits (pour l'arbre et pour son panneau)
const rootsReach=t=>{ for(let i=0;i<state.root.length;i++) if(state.root[i]&&state.terrain[i]===t&&hubDist(i%COLS,Math.floor(i/COLS))>ROOT_START+.5) return true; return false; };   // au-delà des racines de départ : c'est le joueur qui les y mène
// une plante qui en nourrit deux : une liane ramifiée, ou deux lianes qui partent de la même plante (retenu une fois vu)
function vineShared(){ const W=state.wish; if(W&&W.sh) return true;
  let ok=state.grid.some(c=>c&&c.t==="r"&&c.outs&&c.outs.length>=2);
  if(!ok) for(let i=0;i<state.grid.length&&!ok;i++){ const c=state.grid[i]; if(c&&(c.t==="p"||(c.t==="m"&&c.plant))&&lineSinks(i)>=2) ok=true; }
  if(!ok&&state.links){ const n={}; for(const k in state.links){ const l=state.links[k]; if(l&&l.a!=null&&(n[l.a]=(n[l.a]||0)+1)>=2){ ok=true; break; } } }
  if(ok&&W) W.sh=1; return ok; }
// combien de destinations différentes atteint la récolte d'une plante, en suivant ses lianes (nœuds, enjambements, terriers compris)
function lineSinks(i){
  const src=state.grid[i], sinks=new Set(), seen=new Set(), H=hubMain(), stack=[[nbr(i,src.o||0),src.o||0]];
  for(let n=0;stack.length&&n<600;n++){ const [j,d]=stack.pop(); if(j<0||seen.has(j*4+d)) continue; seen.add(j*4+d); const c=state.grid[j]; if(!c) continue;
    if(c.t==="b"){ stack.push([nbr(j,c.d),c.d]); continue; }
    if(c.t==="x"){ stack.push([nbr(j,d),d]); continue; }
    if(c.t==="r"){ (c.outs?c.outs:c.jd!=null&&c.jd>=0?[c.jd]:[0,1,2,3].filter(e=>e!==(d+2)%4)).forEach(e=>stack.push([nbr(j,e),e])); continue; }
    if(c.t==="u"){ if(c.link!=null){ const v=state.grid[c.link]; if(v) stack.push([nbr(c.link,v.d),v.d]); } continue; }
    if(c.t==="v"){ stack.push([nbr(j,c.d),c.d]); continue; }
    sinks.add(c.t==="h"?H:j); }
  return sinks.size;
}
// une pousse a changé (forme choisie, plante qui assemble) : ses lianes portent désormais ce qu'elle donne
function relinkFrom(i){
  const L=state.links||{}, it=linkItem(i); if(!it) return;
  for(const id in L){ const l=L[id]; if(l.a!==i||l.item===it) continue; l.item=it; const liq=isLiquid(it);
    state.grid.forEach(c=>{ if(c&&c.t==="b"&&c.L==id){ if(liq) c.pipe=1; else delete c.pipe; } }); }
}
const asmNote=c=>c&&c.t==="m"&&c.plant&&ASM_PLANT[c.rec]?ASM_PLANT[c.rec].note:null;
const singNote=c=>c&&c.t==="p"&&c.g>=1&&c.sp!=="prim"&&!c.meta?SPECIES[c.sp].note:asmNote(c);
// trois chants voisins : autour d'une plante qui chante, à deux pas au plus, au moins n notes différentes
function chordFound(n){
  for(let i=0;i<state.grid.length;i++){ const c=state.grid[i], a=singNote(c); if(a==null) continue; const notes=new Set([a]), c0=i%COLS, r0=i/COLS|0;
    for(let dr=-2;dr<=2;dr++) for(let dc=-2;dc<=2;dc++){ const cc=c0+dc, rr=r0+dr; if(cc<0||rr<0||cc>=COLS||rr>=ROWS) continue; const v=singNote(state.grid[rr*COLS+cc]); if(v!=null) notes.add(v); }
    if(notes.size>=n) return true; }
  return false;
}
function wishParts(D){
  const W=state.wish;
  if(!D) return [];
  if(D.k==="have") return [{t:`Une ${D.sp.map(s=>SPECIES[s].name).join(" ou une ")}, mûre`,ok:state.grid.some(c=>c&&c.t==="p"&&c.g>=1&&!c.meta&&D.sp.includes(c.sp))}];
  if(D.k==="armure"){ const f=Math.min(1,(state.armure||0)/D.n); return [{t:`Du fer pour mon armature (${f>=1?"je tiens droit":f>.6?"presque droit":f>0?"je me redresse":"pas encore"})`,ok:f>=1,item:"fer"}]; }
  if(D.k==="gather") return Object.keys(D.items).map(k=>{ const f=(W.gf||{})[k]||0; return {t:`${ITEMS[k].name}, qui coule jusqu'à moi (${fedTxt(f)})`,ok:f>=1,item:k}; });
  if(D.k==="meadow"){ const f=Math.min(1,(state.meadowCells||0)/D.n); return [{t:`De l'herbe là où vont mes racines (${f>=1?"j'en suis entouré":f>.5?"elle gagne":f>0?"elle pointe":"pas encore"})`,ok:f>=1}]; }
  if(D.k==="reach") return [{t:"Mes racines jusqu'à une nappe d'eau",ok:rootsReach(D.terrain)}];
  if(D.k==="explore") return [{t:"Une expédition de l'escargot dans la brume",ok:(state.expDone||0)>(W.e0||0)}];
  if(D.k==="chord") return [{t:"Trois chants voisins, de notes différentes",ok:chordFound(D.n)}];
  if(D.k==="keep") return [{t:"Un bulbe qui rend la nuit ce qu'il a gardé le jour",ok:!!state.keptNight}];
  if(D.k==="glow"){ const G=state.grid; let lan=false, myn=false;
    for(let i=0;i<G.length;i++){ const c=G[i]; if(!c) continue; if(lanLit(c)&&shadeAt(i)>=1) lan=true; else if(c.t==="p"&&(c.sp==="myn"||c.sp==="cla")&&c.g>=1&&expo(i)===0&&luxZone(c.sp,luxNow(i))===3) myn=true; }
    return [{t:"Une lanterne vivante qui luit dans l'ombre des falaises",ok:lan},{t:"Un Mycène ou une Clavaire qui s'épanouit dans le noir",ok:myn}]; }
  const parts=[{t:`${ITEMS[D.need].name}, qui coule jusqu'à moi (${fedTxt(W.f||0)})`,ok:(W.f||0)>=1,item:D.need}];
  if(D.k==="share") parts.unshift({t:"Une même plante qui nourrit deux destinations (sa liane se ramifie, ou deux lianes partent d'elle)",ok:vineShared()});
  return parts;
}
// l'arbre dit d'abord son désir par une phrase ; ce qu'il lui faut ne se montre (bulle, panneau) qu'après un conseil demandé,
// quand il en rêve déjà la plante, ou au bout de quelques minutes
const WISH_REVEAL=240;
function wishShown(){ const W=state.wish, D=DESIRES[W.n]; if(!D) return true;
  if(D.k==="meadow"||D.k==="reach"||D.k==="explore"||D.k==="have"||D.k==="armure"||D.k==="glow") return true;   // s'étendre, boire, explorer : des désirs simples, dits clairement
  return (W.h||0)>0||(W.t||0)>=WISH_REVEAL||(!!D.need&&(state.dreams||[]).some(r=>recOut(r)===D.need)); }
// un désir est-il comblé ? (à chaque livraison, et une fois par seconde pour les désirs de condition)
// ---------- les prairies : c'est l'arbre qui fait naître la terre fertile, là où le joueur l'étend ----------
const meadowPrice=()=>12+4*(state.meadowN||0);
const h01=i=>{ const x=Math.sin(i*12.9898+78.233)*43758.5453; return x-Math.floor(x); };
const meadowFree=j=>j>=0&&rootAt(j)&&!state.fog[j]&&!state.terrain[j]&&!state.grid[j];
function meadowErr(i,nopay){ if(i<0) return "Hors de la carte.";
  if(state.fog[i]) return "La brume cache cette terre : l'escargot doit d'abord y aller.";
  if(!rootAt(i)) return "Une prairie naît là où vont mes racines : étendez-les d'abord (🌿 Racines).";
  if(state.terrain[i]) return state.terrain[i]==="fertile"?"L'herbe y pousse déjà.":"Une prairie pousse sur la terre simple, pas ici.";
  if(state.grid[i]) return "Quelque chose pousse déjà ici : choisissez une case libre.";
  if(nopay) return ""; const p=meadowPrice(); if(state.ins<p) return `Il faut ${p} 🍃 de sève pour faire naître une prairie.`;
  return ""; }
// le prix d'une prairie lancée maintenant : celles qui poussent déjà comptent (chaque prairie coûte un peu plus que la précédente)
const meadowPriceNext=()=>meadowPrice()+4*(state.grow||[]).filter(g=>g.k==="meadow").length;
// les cases de la nouvelle prairie : libres et dans les racines, les plus proches d'abord, avec un bord irrégulier
function plantMeadow(i){ const e=meadowErr(i); if(e) return e;
  const c0=i%COLS, r0=i/COLS|0, cells=[];
  for(let dr=-3;dr<=3;dr++) for(let dc=-3;dc<=3;dc++){ const cc=c0+dc, rr=r0+dr; if(cc<0||rr<0||cc>=COLS||rr>=ROWS) continue; const j=rr*COLS+cc; if(!meadowFree(j)) continue;
    const d=Math.hypot(dc,dr)+(h01(j)-.5)*1.4; if(d<2.6) cells.push([j,d]); }
  cells.sort((a,b)=>a[1]-b[1]); state.ins-=meadowPrice(); state.meadowN=(state.meadowN||0)+1;
  (state.meadowQ=state.meadowQ||[]).push(...cells.slice(0,MEADOW_N).map(x=>x[0])); return ""; }
let meadowT=0;
function tickMeadow(dt){ const Q=state.meadowQ; if(!Q||!Q.length) return; meadowT+=dt; if(meadowT<.6) return; meadowT=0;
  const j=Q.shift(); if(!meadowFree(j)) return; state.terrain[j]="fertile"; state.meadowCells=(state.meadowCells||0)+1; meadowGrew(j); }
// la curiosité de l'arbre : une plante donne une matière qu'il n'a jamais goûtée ; il tend l'oreille, et la demande.
// Si personne ne la lui apporte, ses racines finissent par en goûter une gorgée (on n'est jamais bloqué)
function arbreCurio(dt){
  const cu=state.curious=state.curious||{}, T=state.tasted||{};
  for(let i=0;i<state.grid.length;i++){ const c=state.grid[i]; if(!c) continue; let it=null;
    if(c.t==="p"&&c.g>=1&&!c.meta&&!c.choose&&c.sp!=="prim") it=(c.pp||0)>=PERLE_T&&!T.perle?"perle":MAKES[c.sp][0]; else if(c.t==="m"&&c.plant&&c.rec) it=recOut(c.rec);
    if(it&&!T[it]&&!cu[it]){ cu[it]={t:0,i}; arbreCurious(it,i); } }
  for(const k in cu){ if(T[k]){ delete cu[k]; continue; } const q=cu[k]; q.t+=dt;
    if(q.t>=CURIO_T){ delete cu[k]; deliver(k,hubMain()); if(sapPulses.length<60) sapPulses.push({i:q.i,t:0}); arbreSip(k); } }
}
// l'humus des vieilles racines : la première nuit du chapitre deux, il apparaît sur les racines les plus anciennes (les plus proches du tronc)
function spawnHumus(){
  const free=[]; for(let i=0;i<COLS*ROWS;i++){ if(!state.root[i]||state.terrain[i]||state.grid[i]||state.fog[i]) continue; const d=hubDist(i%COLS,i/COLS|0); if(d>1.8) free.push([i,d]); }
  free.sort((a,b)=>a[1]-b[1]); const taken=new Set(), seeds=[];
  for(const [i] of free){ if(seeds.length>=2) break; if(seeds.some(s=>Math.abs(s%COLS-i%COLS)+Math.abs((s/COLS|0)-(i/COLS|0))<4)) continue; seeds.push(i); }
  for(const s of seeds){ const q=[s]; let n=0; while(q.length&&n<3){ const j=q.shift(); if(taken.has(j)||!state.root[j]||state.terrain[j]||state.grid[j]) continue; taken.add(j); state.terrain[j]="humus"; n++; for(let d=0;d<4;d++){ const k=nbr(j,d); if(k>=0) q.push(k); } } }
  state.humus=1; return taken.size; }
function arbreCheck(){
  const W=state.wish, D=DESIRES[W.n]; if(!D) return;
  if(D.sp&&D.sp.includes("myn")&&!state.humus&&isNight()){ const n=spawnHumus(); if(n) arbreHumus(); }
  if(!wishParts(D).every(p=>p.ok)) return;
  if(D.gift.tech) state.tech[D.gift.tech]=1; if(D.gift.ins) state.ins+=D.gift.ins; if(D.gift.myco) state.myco=Math.max(state.myco||0,D.gift.myco);
  state.tree.stage=D.stage; W.n++; W.got=0; W.gm={}; W.f=0; W.fl=0; W.gf={}; W.gfl={}; W.e0=state.expDone||0; W.h=0; W.t=0; W.sh=0;
  arbreDreams(); arbreWish(D);
}
arbreDreams(true);   // la partie chargée : ses rêves, d'après ce que l'arbre a déjà goûté (1.16.1)
