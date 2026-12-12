"use strict";
// Les récoltes : par où sort ce que donne une plante, qui peut le recevoir, une seule entrée par liane.

// ---------- Sorties ----------
// plantes, extracteurs, machines et réserves ont une sortie unique, orientée (c.o : 0 droite, 1 bas, 2 gauche, 3 haut)
const OUT_T=new Set(["p","m","tb"]);
// le bulbe garde plusieurs matières : c.q = {matière: nombre}
const bulbN=c=>{ let n=0; for(const k in c.q||{}) n+=c.q[k]; return n; };
const bulbKinds=c=>Object.keys(c.q||{}).filter(k=>c.q[k]>0);
const bulbMain=c=>bulbKinds(c).sort((a,b)=>c.q[b]-c.q[a])[0]||null;
// la case voisine n (dans la direction d) peut-elle recevoir ce que lui envoie `src` ? (règle de passage, pas de place)
function canReceive(src,d,n){
  if(!n) return false;
  if(n.t==="b") return n.d!==(d+2)%4;          // pas dans un tapis qui revient vers la source
  if(n.t==="u") return n.d!==(d+2)%4;          // une entrée de tapis souterrain se remplit par l'arrière ou les côtés, pas par l'avant
  if(n.t==="p") return beltLike(src)&&tasteOk(n);   // une pousse goûte ce qu'on lui apporte par liaison
  if(n.t==="tb") return beltLike(src)&&bulbN(n)<BULB_CAP;   // un bulbe se remplit par une liane
  if(n.t==="ln") return beltLike(src);   // une lanterne boit par une liane
  return n.t==="h"||n.t==="t"||n.t==="m"||n.t==="x"||(n.t==="r"&&src.t!=="r"&&(!n.ins||n.ins.includes((d+2)%4)));
}
// orientation conseillée pour une production posée en i : vers un voisin capable de recevoir, sinon `pref`
// (jamais vers une liaison qui porte une autre ressource : elle la contaminerait et finirait bouchée)
function autoDir(i,pref=0,src={t:"p"}){
  const mine=state.grid[i]===src&&typeof linkItem==="function"?linkItem(i):null;
  const foreign=n=>!!n&&n.t==="b"&&!!n.L&&!!state.links&&!!state.links[n.L]&&state.links[n.L].item!==undefined&&state.links[n.L].item!==mine;
  for(let k=0;k<4;k++){ const d=(pref+k)%4, j=nbr(i,d); if(j>=0&&canReceive(src,d,state.grid[j])&&!foreign(state.grid[j])) return d; }
  for(let k=0;k<4;k++){ const d=(pref+k)%4, j=nbr(i,d); if(j>=0&&!canReceive(src,d,state.grid[j])) return d; }   // sinon, vers une case où rien ne se déverse
  return pref;
}
// après la pose d'un tapis en i : les productions voisines sans sortie utile se tournent vers lui
function hookProducers(i){
  for(let d=0;d<4;d++){
    const j=nbr(i,d); if(j<0) continue; const n=state.grid[j]; if(!n||!OUT_T.has(n.t)) continue;
    const back=(d+2)%4, tgt=nbr(j,n.o), cur=tgt>=0?state.grid[tgt]:null;
    if(!canReceive(n,n.o,cur)&&canReceive(n,back,state.grid[i])) n.o=back;
  }
}
// ---------- Une seule entrée par tapis ----------
// Entre tapis, pas de fusion implicite : un tapis ne reçoit d'un autre tapis (ou d'une sortie de tunnel, ou d'un pont
// traversé par un tapis) que par une seule entrée. Les productions, répartiteurs et trieurs déposent librement sur ses flancs.
const beltLike=c=>!!c&&(c.t==="b"||c.t==="v");
// la case k pousse-t-elle, comme un tapis, dans la direction t ?
function feedsLikeBelt(k,t){
  if(k<0) return false; const c=state.grid[k]; if(!c) return false;
  if(c.t==="b"||c.t==="v") return c.d===t;
  if(c.t==="x"){ const k2=nbr(k,(t+2)%4), c2=k2>=0?state.grid[k2]:null; return c2&&c2.t==="x"?feedsLikeBelt(k2,t):beltLike(c2)&&c2.d===t; }   // ponts en enfilade
  return false;
}
// direction de déplacement par laquelle le tapis j reçoit des autres tapis : l'arrière en priorité, sinon un seul côté ; -1 si aucun
function beltInDir(j){
  const n=state.grid[j];
  if(feedsLikeBelt(nbr(j,(n.d+2)%4),n.d)) return n.d;
  for(const t of [(n.d+1)%4,(n.d+3)%4]) if(feedsLikeBelt(nbr(j,(t+2)%4),t)) return t;
  return -1;
}
// le tapis i pointe-t-il vers un tapis qui est déjà alimenté par une autre entrée ?
function beltRefused(i){
  const c=state.grid[i], j=nbr(i,c.d), n=j>=0?state.grid[j]:null;
  return !!n&&n.t==="b"&&n.d!==(c.d+2)%4&&beltInDir(j)!==c.d;
}
// dépose une ressource dans la case j, où elle arrive en allant dans la direction d (fromBelt : elle vient d'un tapis)
function deliverTo(j,d,type,fromBelt){
  const n=state.grid[j];
  if(n.t==="b"){ if(n.item||(fromBelt&&beltInDir(j)!==d)) return false; n.item={type,p:0}; n.tr=(n.tr||0)+1; return true; }   // tr : le passage, qui fait s'épaissir les lianes
  if(n.t==="x") return passBridge(j,d,type,fromBelt);
  return acceptItem(j,type);
}
// fait passer une ressource par un pont (case j), tout droit dans la direction d
function passBridge(j,d,type,fromBelt){
  const j2=nbr(j,d); if(j2<0) return false; const n2=state.grid[j2];
  if(!n2||!canReceive({t:"x"},d,n2)) return false;   // un pont peut passer à un autre pont, tout droit
  return deliverTo(j2,d,type,fromBelt);
}
// envoie une ressource de la case i vers sa voisine dans la direction d
function pushTo(i,d,type){
  const j=nbr(i,d); if(j<0) return false;
  if(!canReceive(state.grid[i],d,state.grid[j])) return false;
  return deliverTo(j,d,type,beltLike(state.grid[i]));
}
// une production sort par sa flèche ; un répartiteur distribue tour à tour sur ses 4 côtés
function pushOut(i,type){
  const src=state.grid[i];
  if(OUT_T.has(src.t)) return pushTo(i,src.o||0,type);
  if(src.t==="r"&&!src.outs&&src.jd!=null&&src.jd>=0) return pushTo(i,src.jd,type);   // une bifurcation (outs) passe avant tout
  if(src.t==="r"&&src.outs&&src.sort){   // aiguillage trieur : sa ressource part dans la branche (ou poursuit si la branche est pleine), le reste poursuit
    if(type===src.sort&&pushTo(i,src.outs[1],type)) return true; return pushTo(i,src.outs[0],type); }
  if(src.t==="r"&&src.outs){ src.rr=((src.rr||0)+1)%src.outs.length; for(let k=0;k<src.outs.length;k++) if(pushTo(i,src.outs[(k+src.rr)%src.outs.length],type)) return true; return false; }
  src.rr=((src.rr||0)+1)%4;
  for(let k=0;k<4;k++) if(pushTo(i,(k+src.rr)%4,type)) return true;
  return false;
}
function acceptItem(i,type){
  const c=state.grid[i];
  if(c.t==="h"||c.t==="t"){   // le Cœur, ou une de ses boutures
    if(c.cd>0) return false; c.cd=treeAt(3)?.25:.5;
    deliver(type,i);
    const n=performance.now(); if(n-lastHubTone>110){ lastHubTone=n; tone(freq(ITEMS[type].n),.09,1.8,"triangle"); }
    return true;
  }
  if(c.t==="m"){   // une plante qui assemble prend toujours ce qui la nourrit (au-delà de sa faim, elle le boit sans rien garder)
    if(!c.rec) return false; const need=MREC[c.rec].in[type]; if(!need) return false;
    const F=c.feed=c.feed||{}; F[type]=Math.min(1,(F[type]||0)+FEED_GAIN/need); countUp("used",type); return true;
  }
  if(c.t==="r"){ if(c.hold) return false; c.hold=type; return true; }
  if(c.t==="u"){ const last=c.q[c.q.length-1]; if(last&&last.p<1) return false; c.q.push({type,p:0}); return true; }
  if(c.t==="p") return taste(c,i,type);
  if(c.t==="ln"){ if(type!=="lueur"||(c.oil||0)>=1) return false; c.oil=Math.min(1,(c.oil||0)+LAN_GAIN); countUp("used",type); return true; }   // la lanterne boit des spores luisantes
  if(c.t==="tb"){ if(bulbN(c)>=BULB_CAP) return false; const q=c.q=c.q||{}; q[type]=(q[type]||0)+1; return true; }
  return false;
}
function produce(c,i,item,per,mul,dt){
  c.tm=(c.tm||0)+dt*mul;
  if(c.tm>=per){ if(mycoGive(i,item)||pushOut(i,item)||bulbTake(i,item)){ c.tm=0; c.stuck=false; countUp("made",item); } else { c.tm=per; c.stuck=true; } }
}
// ce que la plante en i envoie par sa flèche
const plantItem=c=>MAKES[c.sp][0];
