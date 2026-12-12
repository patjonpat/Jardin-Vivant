// Le Jardin vivant — l'Arbre-monde (1.0+) : simulation : racines, pousse, métamorphoses, désirs.
// Chargé juste après sim.js, dont il est l'extension pour la partie neuve (state.arbre).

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
// ---------- le mycélium : un partage local, sans liane ----------
// Deux plantes enracinées, à portée l'une de l'autre : quand l'une récolte, le mycélium peut porter sa récolte à l'autre, si elle
// en a faim (une plante qui assemble dont cette matière est basse, une pousse qui la goûterait). Une matière au plus toutes les
// mycoT() secondes par plante. Les lianes restent pour le loin et pour choisir la direction.
const mycoLv=()=>Math.min(2,state.myco||0), mycoR=()=>MYCO_R[mycoLv()], mycoT=()=>MYCO_T[mycoLv()];
const cheb=(a,b)=>Math.max(Math.abs(a%COLS-b%COLS),Math.abs((a/COLS|0)-(b/COLS|0)));
// une plante qui peut donner par le mycélium : enracinée, et qui a pris sa forme
const mycoSrc=(c,i)=>!!c&&rootAt(i)&&((c.t==="p"&&c.g>=1&&!c.meta&&!c.choose)||(c.t==="m"&&c.plant)||(c.t==="tb"&&bulbN(c)>0));
// une pousse goûterait-elle cette matière ? (comme taste, sans rien changer)
const tasteWould=(c,type)=>tasteOk(c)&&(type==="argile"?!c.meta&&!c.taste.argile:tasteRecs(c).some(r=>MREC[r].in[type])&&(c.taste[type]||0)<3);
// la plante en j a-t-elle faim de it ? et combien (0 : très faim, 1 : rassasiée), pour servir d'abord la plus affamée
function mycoHunger(c,j,it){ if(!c||!rootAt(j)) return -1;
  if(c.t==="m"&&c.plant){ const R=MREC[c.rec]; if(!R||!R.in[it]) return -1; const f=(c.feed&&c.feed[it])||0; return f<.9?f:-1; }
  if(c.t==="p"&&tasteWould(c,it)) return (c.taste[it]||0)/3;
  if(c.t==="ln"&&it==="lueur"&&(c.oil||0)<.9) return c.oil||0;   // la lanterne a faim de spores luisantes
  return -1; }
// une plante pourrait-elle un jour avoir faim de it ? (pour dessiner les filaments et proposer le relais)
const mycoCould=(c,it)=>!!c&&((c.t==="m"&&c.plant&&!!MREC[c.rec]&&!!MREC[c.rec].in[it])||(c.t==="p"&&tasteOk(c)&&(it==="argile"||tasteRecs(c).some(r=>MREC[r].in[it])))||(c.t==="tb"&&bulbN(c)<BULB_CAP)||(c.t==="ln"&&it==="lueur"));
let mycoPulses=[];   // pour le dessin : une lueur qui file le long du filament
// la plante en i vient de récolter it : le mycélium la porte-t-il à une voisine affamée ? (true si oui)
function mycoGive(i,it){
  const c=state.grid[i]; if(!it||!mycoSrc(c,i)||(c.mt||0)<mycoT()) return false;
  const best=mycoBest(i,it,2);
  if(best<0||!acceptItem(best,it)) return false;
  c.mt=0; if(mycoPulses.length<80) mycoPulses.push({a:i,b:best,it,t:0});
  if(!state.mycoSeen){ state.mycoSeen=1; mycoFirst(i,best,it); }
  return true;
}
// les cases que le mycélium de i peut atteindre : ses voisines à portée, et tout le cercle de son foyer s'il est dans l'un
function mycoPeers(i){ const out=[], R=mycoR(), c0=i%COLS, r0=i/COLS|0;
  for(let dr=-R;dr<=R;dr++) for(let dc=-R;dc<=R;dc++){ const cc=c0+dc, rr=r0+dr; if((!dr&&!dc)||cc<0||rr<0||cc>=COLS||rr>=ROWS) continue; out.push(rr*COLS+cc); }
  const f=foyerOf(i); if(f>=0){ const Rf=foyerR(f), fc=f%COLS, fr=f/COLS|0;
    for(let dr=-Rf;dr<=Rf;dr++) for(let dc=-Rf;dc<=Rf;dc++){ const cc=fc+dc, rr=fr+dr; if(cc<0||rr<0||cc>=COLS||rr>=ROWS) continue; const j=rr*COLS+cc; if(j!==i&&cheb(i,j)>R) out.push(j); } }
  return out; }
// la voisine la plus affamée de it, à portée du mycélium de i, dont la faim est sous maxH (-1 s'il n'y en a pas)
function mycoBest(i,it,maxH){ let best=-1, bf=maxH;
  for(const j of mycoPeers(i)){ const h=mycoHunger(state.grid[j],j,it); if(h>=0&&h<bf){ bf=h; best=j; } }
  return best; }
// ---------- le bulbe : il garde ce qui est en trop, et le rend quand ça manque ----------
// ce qu'aucune voisine ne réclame et qui ne peut partir par une liane : un bulbe à portée du mycélium le garde
// une matière sert-elle autour du bulbe en b ? une voisine à portée du mycélium qui pourrait en avoir faim, ou le bout de sa liane
function bulbUseful(b,k){ const G=state.grid;
  for(const j of mycoPeers(b)){ const q=G[j]; if(q&&q.t!=="tb"&&rootAt(j)&&mycoCould(q,k)) return true; }
  for(const id in state.links||{}){ const l=state.links[id]; if(l.a!==b) continue; const q=G[l.b]; if(q&&(q.t==="h"||q.t==="t"||mycoCould(q,k))) return true; }
  return false; }
// ce qu'aucune voisine ne réclame et qui ne peut partir par une liane : un bulbe à portée du mycélium le garde.
// Par le mycélium, il garde peu (BULB_IDLE) de ce qui ne sert à personne autour de lui, et le laisse retourner à la terre
// quand une matière utile arrive et qu'il est plein (1.19.2). Par une liane, il prend tout ce qu'on lui envoie.
function bulbTake(i,it){ const c=state.grid[i]; if(!it||!mycoSrc(c,i)||(c.mt||0)<mycoT()) return false;
  let best=-1, bd=99, drop=null;
  for(const j of mycoPeers(i)){ const b=state.grid[j]; if(!b||b.t!=="tb"||!rootAt(j)) continue; const d=cheb(i,j); if(d>=bd) continue;
    const use=bulbUseful(j,it), q=b.q||{};
    if(!use&&(q[it]||0)>=BULB_IDLE) continue;
    let dr=null; if(bulbN(b)>=BULB_CAP){ if(!use) continue; dr=bulbKinds(b).find(k=>k!==it&&!bulbUseful(j,k)); if(!dr) continue; }
    bd=d; best=j; drop=dr; }
  if(best<0) return false; const b=state.grid[best];
  if(drop){ if(!--b.q[drop]) delete b.q[drop]; }
  if(!acceptItem(best,it)) return false;
  c.mt=0; if(mycoPulses.length<80) mycoPulses.push({a:i,b:best,it,t:0}); return true; }
// l'arbre désire-t-il cette matière sans en boire en ce moment ?
const treeWants=k=>{ const W=state.wish, D=DESIRES[W.n]; if(!D) return false; return (D.need===k&&!(W.fl>0))||(!!D.items&&!!D.items[k]&&!((W.gfl||{})[k]>0)); };
// le bulbe rend : à la voisine la plus affamée (par le mycélium), ou par sa liane si ce qui est au bout en a faim
function tickBulb(c,i,dt){
  if((c.mt||0)<mycoT()) return; const q=c.q=c.q||{};
  for(const k of bulbKinds(c)){
    const give=()=>{ if(!--q[k]) delete q[k]; c.mt=0; c.gv=simT; if(isNight()) state.keptNight=1; };
    const j=mycoBest(i,k,BULB_HUNGER);
    if(j>=0&&acceptItem(j,k)){ if(mycoPulses.length<80) mycoPulses.push({a:i,b:j,it:k,t:0}); give(); return; }
    for(const id in state.links||{}){ const l=state.links[id]; if(l.a!==i) continue; const b=state.grid[l.b], h=mycoHunger(b,l.b,k);
      if(((h>=0&&h<BULB_HUNGER)||(!!b&&(b.t==="h"||b.t==="t")&&treeWants(k)))&&pushOut(i,k)){ give(); return; } }
  }
}
// ---------- lire les flux : où va ce que donne une plante, et ce qui la nourrit ----------
// les chemins de lianes qui partent de la plante en i : une liste de {cells, sink} (les cases dans l'ordre, et la destination)
function tracePaths(i){
  const src=state.grid[i], out=[]; if(!src||!OUT_T.has(src.t)) return out; const H=hubMain();
  const st=[[nbr(i,src.o||0),src.o||0,[i]]];
  for(let n=0;st.length&&n<900;n++){ const [j,d,p]=st.pop(); if(j<0||p.includes(j)) continue; const c=state.grid[j]; if(!c) continue; const q=p.concat(j);
    if(c.t==="b"){ st.push([nbr(j,c.d),c.d,q]); continue; }
    if(c.t==="x"){ st.push([nbr(j,d),d,q]); continue; }
    if(c.t==="r"){ (c.outs?c.outs:c.jd!=null&&c.jd>=0?[c.jd]:[0,1,2,3].filter(e=>e!==(d+2)%4)).forEach(e=>st.push([nbr(j,e),e,q])); continue; }
    if(c.t==="u"){ const v=c.link!=null?state.grid[c.link]:null; if(v) st.push([nbr(c.link,v.d),v.d,q.concat(c.link)]); continue; }
    if(c.t==="v"){ st.push([nbr(j,c.d),c.d,q]); continue; }
    if(!canReceive({t:"b"},d,c)&&!(c.t==="p"||c.t==="m"||c.t==="tb")) continue;
    out.push({cells:q,sink:c.t==="h"?H:j}); }
  return out; }
// tout ce qui touche une plante : lianes qui partent d'elle, lianes qui arrivent à elle, mycélium dans les deux sens
function flowsOf(i){
  const G=state.grid, c=G[i], H=hubMain(), isHub=k=>!!G[k]&&G[k].t==="h", me=isHub(i)?H:i;
  const out=tracePaths(i), into=[];
  const srcs=new Set(Object.values(state.links||{}).map(l=>l.a)); G.forEach((q,j)=>{ if(q&&(q.t==="p"||q.t==="m"||q.t==="tb")&&q.o!=null&&j!==i) srcs.add(j); });
  for(const a of srcs){ if(a===i) continue; for(const P of tracePaths(a)) if(P.sink===me) into.push(P); }
  const myOut=[], myIn=[]; if(c&&rootAt(i)){ const it=c.t==="tb"?bulbMain(c):c.t==="m"?(c.rec?recOut(c.rec):null):c.t==="p"&&c.sp&&MAKES[c.sp]?MAKES[c.sp][0]:null;
    for(const j of mycoPeers(i)){ const q=G[j]; if(!q||!rootAt(j)) continue;
      if(it&&mycoSrc(c,i)&&mycoCould(q,it)) myOut.push(j);
      const jt=q.t==="tb"?bulbMain(q):q.t==="m"?(q.rec?recOut(q.rec):null):q.t==="p"&&q.sp&&MAKES[q.sp]?MAKES[q.sp][0]:null; if(jt&&mycoSrc(q,j)&&mycoCould(c,jt)) myIn.push(j); } }
  return {out,into,myOut,myIn}; }
// pourquoi une plante qui assemble a-t-elle faim (1.19.2) ? sa matière la plus basse, et qui pourrait la lui donner :
// les lianes qui en portent jusqu'à elle, les voisines à portée du mycélium qui en font (et celles qui dorment),
// et les autres plantes qui en boivent autour (elles se la partagent). null si elle n'a pas faim.
const madeHere=(q,j,k)=>!!q&&mycoSrc(q,j)&&(q.t==="tb"?((q.q||{})[k]||0)>0:q.t==="m"?recOut(q.rec)===k:q.t==="p"&&!!MAKES[q.sp]&&MAKES[q.sp][0]===k);
const asleep=(q,j)=>!!q&&q.t==="p"&&!!SPECIES[q.sp]&&(zoneAt(q,j)<2||!!(q.miss&&q.miss.length));
function hungerWhy(i){ const c=state.grid[i]; if(!c||c.t!=="m"||!c.plant||!MREC[c.rec]) return null;
  const F=c.feed||{}, k=Object.keys(MREC[c.rec].in).sort((a,b)=>(F[a]||0)-(F[b]||0))[0]; if((F[k]||0)>=.5) return null;
  const G=state.grid, lianes=flowsOf(i).into.filter(P=>{ const a=P.cells[0], q=G[a]; return !!q&&(linkItem(a)===k||(q.t==="tb"&&((q.q||{})[k]||0)>0)); }).length;
  let srcs=0, sleep=0; const rivals=[];
  if(rootAt(i)) for(const j of mycoPeers(i)){ const q=G[j]; if(!q||!rootAt(j)) continue;
    if(madeHere(q,j,k)||(q.t==="p"&&q.g>=1&&!q.meta&&!q.choose&&!!MAKES[q.sp]&&MAKES[q.sp][0]===k)){ srcs++; if(asleep(q,j)) sleep++; }
    else if(q.t==="m"&&q.plant&&mycoCould(q,k)) rivals.push(j); }
  return {k,lianes,srcs,sleep,rivals}; }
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
// ---------- les foyers : une bouture devient le cœur d'un petit jardin ----------
const foyerSt=c=>FOYER_ST[Math.min(FOYER_ST.length-1,(c&&c.st)||0)];
const foyerR=b=>foyerSt(state.grid[b]).R;
// le foyer dont le cercle contient la case i (le plus proche), ou -1
function foyerOf(i){ let best=-1, bd=99; for(const b of boutures()){ if(!state.grid[b]||state.grid[b].t!=="t") continue; const d=cheb(i,b); if(d<=foyerR(b)&&d<bd){ bd=d; best=b; } } return best; }
// les cases du cercle d'un foyer
function foyerCells(b){ const out=[], R=foyerR(b), c0=b%COLS, r0=b/COLS|0;
  for(let dr=-R;dr<=R;dr++) for(let dc=-R;dc<=R;dc++){ const cc=c0+dc, rr=r0+dr; if(cc<0||rr<0||cc>=COLS||rr>=ROWS) continue; out.push(rr*COLS+cc); } return out; }
// le petit souhait d'un foyer est-il comblé ?
function foyerWishOk(b){ const c=state.grid[b], w=FOYER_WISH[(c&&c.st)||0]; if(!w) return false; const cells=foyerCells(b);
  if(w.k==="plants") return cells.filter(j=>{ const q=state.grid[j]; return q&&q.t==="p"&&q.sp!=="prim"&&q.g>=1&&!q.meta&&(q.lz==null||q.lz>=2); }).length>=w.n;   // 1.20 : seules comptent les plantes qui croissent là où elles sont
  if(w.k==="asm") return cells.some(j=>{ const q=state.grid[j]; return q&&((q.t==="m"&&q.plant)||q.t==="tb"); });
  if(w.k==="meadow") return cells.filter(j=>state.terrain[j]==="fertile").length>=w.n;
  return false; }
// une fois par seconde : un foyer dont le souhait est comblé grandit (son cercle s'élargit, son tronc aussi)
function tickFoyers(){ for(const b of boutures()){ const c=state.grid[b]; if(!c||c.t!=="t") continue; if(foyerWishOk(b)){ c.st=(c.st||0)+1; boutT=-9; foyerGrew(b,c.st); } } }
// la sève qui déborde (1.19.2) : au-delà de la contenance du tronc (un cadeau, une ancienne partie), elle redescend peu à peu,
// d'abord dans les troncs des foyers qui ont de la place, puis dans la terre. Le tronc garde ainsi son rôle de rythme.
function sapSpill(dt){ const cap=trunkCap(), ex=state.ins-cap; if(!(ex>0)) return;
  let d=Math.min(ex,Math.max(SPILL_MIN,ex*SPILL_RATE)*dt); state.ins-=d;
  for(const b of boutures()){ if(d<=0) break; const c=state.grid[b]; if(!c||c.t!=="t") continue; const put=Math.min(d,foyerSt(c).cap-(c.sap||0)); if(put>0){ c.sap=(c.sap||0)+put; d-=put; } }
  if(!state.spillSeen){ state.spillSeen=1; sapSpilled(); } }
// le relais : une liane qui relie deux plantes déjà à portée du mycélium peut lui laisser la place (jamais tout seul : le joueur choisit)
function relayOk(id){ const l=state.links&&state.links[id]; if(!l||l.item==null) return false;
  const a=state.grid[l.a], b=state.grid[l.b]; return mycoSrc(a,l.a)&&!!b&&rootAt(l.b)&&cheb(l.a,l.b)<=mycoR()&&mycoCould(b,l.item); }
// la liane se fane, le mycélium prend le relais ; sa sève redescend dans le tronc
function relayLink(id){ if(!relayOk(id)) return false; state.ins+=removeLink(id); state.relays=(state.relays||0)+1; return true; }
// la sève d'une pousse : par sa flèche si une liaison en part, sinon par les racines
const sapLinked=(c,i)=>{ const j=nbr(i,c.o||0); return j>=0&&canReceive(c,c.o||0,state.grid[j]); };
let sapPulses=[];   // pour le dessin : une goutte qui file vers l'arbre
function sapToTree(i){ const f=foyerOf(i); if(f>=0){ deliver("sap",f); return; }   // dans le cercle d'un foyer, la sève va d'abord à lui
  const h=hubMain(); if(h<0) return; deliver("sap",h); if(sapPulses.length<60) sapPulses.push({i,t:0}); }
// métamorphose d'une pousse posée sur un milieu (FORMS) : deux temps, puis le joueur choisit sa forme
const metaDur=c=>META_T[c.meta.st]*(c.meta.to?META_ASM:(state.forms&&state.forms[c.meta.k]?META_KNOWN:1));
// sur la prairie (terre fertile), la pousse ne se transforme pas d'elle-même : elle reste pousse, et une pastille propose ses formes (1.22)
const FREE_FORMS=new Set(["fertile"]);
function startMeta(c,i){ const k=formKey(i); if(c.sp==="prim"&&FORMS[k]&&!FREE_FORMS.has(k)) c.meta={k,st:0,t:0}; }
// les formes qu'une pousse peut prendre là où elle est, si le joueur le veut (la prairie)
function formOptions(c,i){ if(!c||c.sp!=="prim"||c.g<1||c.meta||c.choose) return []; const k=formKey(i); return FREE_FORMS.has(k)&&FORMS[k]?FORMS[k].filter(sp=>formLives(sp,i)):[]; }
// ce que la pastille annonce : ce que la pousse a goûté, et les formes de la prairie
const pastilleOpts=(c,i)=>[...canBecome(c),...formOptions(c,i).map(sp=>"sp:"+sp)];
function tickMeta(c,i,dt){
  const z=zoneAt(c,i); if(z<2) return;   // trop sombre pour grandir : elle attend la lumière (1.20)
  dt*=metaBoost(i)*envF(c,i)*(z===3?1.5:1);   // épanouie, elle se transforme plus vite
  if(c.g<1){ c.g=Math.min(1,c.g+dt/GROW_TIME*3); return; }   // elle pousse d'abord
  if(c.choose) return;
  c.meta.t+=dt; if(c.meta.t<metaDur(c)) return;
  c.meta.t=0; c.meta.st++;
  if(c.meta.st<2) return;
  if(c.meta.to){ becomeAsm(c,i); return; }
  c.meta.st=2; c.choose=1; metaReady(i);   // l'interface propose les deux formes
}
// le joueur a choisi : la pousse prend cette forme, et la retient pour la prochaine fois
function chooseForm(i,sp){
  const c=state.grid[i]; if(!c||!c.meta||!c.choose) return false;
  if(sp==="prim"){ c.meta=null; c.choose=0; c.stay=1; return true; }   // elle reste pousse : elle goûtera ce qu'on lui apporte, même sur un milieu
  const k=c.meta.k; if(!FORMS[k]||!FORMS[k].includes(sp)||!formLives(sp,i)) return false;
  if(sp==="lan"){ state.grid[i]={t:"ln",oil:0,o:c.o||0}; (state.forms=state.forms||{})[k]=sp; if(!state.disc.includes(sp)) state.disc.push(sp); relinkFrom(i); return true; }   // la lanterne : une plante à part, qui ne récolte rien
  c.sp=sp; c.meta=null; c.choose=0; c.tm=0; c.g=1; (state.forms=state.forms||{})[k]=sp;
  if(!state.disc.includes(sp)) state.disc.push(sp);
  relinkFrom(i);
  return true;
}
// une pousse sur la terre goûte ce qu'on lui apporte : les ressources des rêves de l'arbre
const tasteRecs=c=>c.meta&&c.meta.to?(MREC[c.meta.to]?[c.meta.to]:[]):(state.dreams||[]);
function tasteOk(c){ return c.sp==="prim"&&!!c.taste&&!(c.meta&&!c.meta.to); }
function taste(c,i,type){
  const before=canBecome(c).length;
  if(type==="argile"){ if(!tasteOk(c)||c.meta||c.taste.argile) return false; c.taste.argile=1; }   // l'argile : elle pourra devenir un bulbe, là où elle est
  else { if(!tasteOk(c)||!tasteRecs(c).some(r=>MREC[r].in[type])||(c.taste[type]||0)>=3) return false; c.taste[type]=(c.taste[type]||0)+1; }
  if(!before&&!c.meta&&canBecome(c).length) canBorn(i,canBecome(c));   // une pastille apparaît : c'est le joueur qui choisira (1.16.2)
  return true;
}
// ce que la pousse peut devenir, maintenant qu'elle a goûté : les plantes rêvées dont elle a toutes les matières, et le bulbe si elle a goûté l'argile.
// Elle ne change pas d'elle-même : une pastille l'annonce, et le joueur choisit (ou la laisse pousse).
function canBecome(c){ if(!c||c.sp!=="prim"||!c.taste||c.meta) return [];
  const out=(state.dreams||[]).filter(r=>MREC[r]&&Object.keys(MREC[r].in).every(k=>c.taste[k]>0)); if(c.taste.argile) out.push("bulbe"); return out; }
// ce que le joueur peut choisir en touchant la pousse : ce qu'elle a goûté, et le bulbe dès que le jardin en a eu un (1.19.1).
// Ce choix-là ne fait pas naître de pastille : elle ne dit que ce que la pousse a goûté.
function becomeList(c,i){ const out=canBecome(c); if(i!=null) out.push(...formOptions(c,i).map(sp=>"sp:"+sp));
  if(c&&c.sp==="prim"&&c.g>=1&&!c.meta&&!c.choose&&state.bulbKnown&&!out.includes("bulbe")) out.push("bulbe"); return out; }
// le joueur choisit : la pousse commence à devenir cette plante
function becomeStart(i,r){ const c=state.grid[i]; if(!becomeList(c,i).includes(r)) return false;
  if(r.startsWith("sp:")){ c.meta={k:formKey(i),st:2,t:0}; c.choose=1; return chooseForm(i,r.slice(3)); }   // une forme de la prairie : tout de suite
  c.meta={to:r,st:0,t:0}; return true; }
// la pousse devient la plante qui assemble : elle travaille comme une machine (mêmes recettes), avec ce qu'elle a déjà goûté
function becomeAsm(c,i){
  if(c.meta.to==="bulbe"){ state.grid[i]={t:"tb",q:{},o:c.o||0}; state.bulbKnown=1; relinkFrom(i); asmBorn("bulbe",i); return; }
  const r=c.meta.to, feed={}; for(const k in MREC[r].in) feed[k]=Math.min(1,(c.taste[k]||0)*FEED_GAIN/MREC[r].in[k]);   // ce qu'elle a goûté la nourrit déjà
  state.grid[i]={t:"m",k:MREC[r].m,rec:r,plant:1,feed,out:null,prog:0,o:c.o||0};
  relinkFrom(i); asmBorn(r,i);
}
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
