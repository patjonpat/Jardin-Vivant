"use strict";
// Le mycélium : un partage local, sans liane, entre plantes enracinées ; le bulbe qui garde et rend ; le relais d'une liane.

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
// le relais : une liane qui relie deux plantes déjà à portée du mycélium peut lui laisser la place (jamais tout seul : le joueur choisit)
function relayOk(id){ const l=state.links&&state.links[id]; if(!l||l.item==null) return false;
  const a=state.grid[l.a], b=state.grid[l.b]; return mycoSrc(a,l.a)&&!!b&&rootAt(l.b)&&cheb(l.a,l.b)<=mycoR()&&mycoCould(b,l.item); }
// la liane se fane, le mycélium prend le relais ; sa sève redescend dans le tronc
function relayLink(id){ if(!relayOk(id)) return false; state.ins+=removeLink(id); state.relays=(state.relays||0)+1; return true; }
