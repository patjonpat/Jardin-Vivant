"use strict";
// Les liaisons : le geste Relier (planLink, buildLink), les nœuds, les ponts, les passages souterrains.

// ---------- Liaisons ----------
// On touche un départ (une production), puis une destination : le jeu trace le chemin de tapis le plus simple,
// enjambe les tapis croisés par des ponts, et tourne la sortie du départ vers le chemin.
// Vers un tapis existant, la liaison se termine par un répartiteur posé contre son flanc (une jonction).
const linkSrcOk=c=>!!c&&(OUT_T.has(c.t)||c.t==="r");
const linkDstOk=c=>!!c&&(["h","t","m","r","u","b","tb","ln"].includes(c.t)||(c.t==="p"&&tasteOk(c)));   // une pousse qui goûte se relie aussi
// ce que le geste Relier peut prendre pour départ
const linkStartOk=linkSrcOk;
const isLiquid=it=>!!it&&!!ITEMS[it].liq;
const linkFree=j=>j>=0&&!state.grid[j]&&!state.fog[j]&&!BLOCK_T[state.terrain[j]];
// un tapis croisé en travers devient un pont : ses deux flancs sont des cases libres du chemin, donc rien ne l'y nourrit de côté
// on n'enjambe pas une case où une production verse directement (la première case de sa sortie) : le pont collerait une
// sortie perpendiculaire à la ligne qu'on fait passer, et la machine verserait dans le pont
const linkBridgeable=(k,nd)=>{ const bt=k>=0?state.grid[k]:null; if(!bt||bt.t!=="b"||bt.d%2===nd%2) return false;
  return ![0,1,2,3].some(d=>{ const j=nbr(k,d), q=j>=0?state.grid[j]:null; return !!q&&(OUT_T.has(q.t)||q.t==="f")&&nbr(j,q.o||0)===k; }); };
// ce que produit le bâtiment en i (une seule ressource), ou null s'il peut tout envoyer (réserve, répartiteur, machine sans recette)
function linkItem(i){
  const c=state.grid[i]; if(!c) return null;
  switch(c.t){ case "p": return plantItem(c,i); case "m": return c.rec?recOut(c.rec):null; case "tb": { const ks=bulbKinds(c); return ks.length===1?ks[0]:null; } }
  return null;
}
// le bâtiment en b avale-t-il n'importe quel mélange sans risque de bouchon ? (Cœur, réserve, composteur)
const linkSink=c=>!!c&&(c.t==="h"||c.t==="t");
// débit d'une production, en ressources par seconde (pour estimer la charge d'une ligne)
function linkRate(i){
  const c=state.grid[i]; if(!c) return 0;
  switch(c.t){ case "p": return 1/periodOf(c.sp); case "m": return c.rec?1/craftTime(c.rec):0; case "tb": return .5; }
  return 1;
}
// ce qu'un ruban peut porter : une ressource par case, à la vitesse des tapis (un peu de marge)
const laneCap=pipe=>beltSpeed()*(pipe?PIPE_SPEED:1)*.85;
// un répartiteur pousse-t-il vers la direction d ? (jonction : sa seule ligne ; bifurcation : ses deux sorties ; sinon partout)
const rPushes=(q,d)=>!!q&&q.t==="r"&&(q.outs?q.outs.includes(d):(q.jd==null||q.jd<0||q.jd===d));
// ce que porte le tapis k : la ressource de sa liaison, sinon celle de la source trouvée en remontant la ligne ; null si inconnu
function beltItem(k){
  let j=k;
  for(let s=0;s<400;s++){ const c=j>=0?state.grid[j]:null; if(!c||c.t!=="b") return null;
    if(c.L&&state.links[c.L]) return state.links[c.L].item||null;
    const din=beltInDir(j);
    if(din>=0){ let f=nbr(j,(din+2)%4); if(f>=0&&state.grid[f]&&state.grid[f].t==="x") f=nbr(f,(din+2)%4); j=f; continue; }
    for(let d=0;d<4;d++){ const q=nbr(j,d), qc=q>=0?state.grid[q]:null; if(qc&&OUT_T.has(qc.t)&&nbr(q,qc.o||0)===j) return linkItem(q); }
    return null; }
  return null;
}
// Le chemin d'une liaison se cherche en combinant trois gestes :
//  - poser des tapis (ou des tuyaux) sur des cases libres, en enjambant au besoin les tapis croisés ;
//  - rejoindre une ligne qui porte déjà la même ressource (directement si le départ la touche, sinon par une jonction),
//    puis la suivre gratuitement ;
//  - en sortir par une bifurcation : un répartiteur inséré dans la ligne, qui envoie la moitié vers une nouvelle branche.
// Vers le Cœur, une réserve ou un composteur, on peut aussi suivre toute ligne qui y mène déjà, quel que soit son contenu.
function planLink(a,b,avoid){   // avoid : des cases à éviter (pour proposer un autre chemin)
  const src=state.grid[a], dst=state.grid[b];
  if(!linkSrcOk(src)) return {err:"Le départ doit être une plante qui donne une récolte."};
  if(!linkDstOk(dst)) return {err:"La destination doit pouvoir recevoir : l'arbre, une bouture, une pousse qui goûte, une plante qui assemble, ou une liane."};
  if(a===b) return {err:"Le départ et la destination sont la même plante."};
  const join=dst.t==="b", item=linkItem(a), pipe=isLiquid(item), T=state.tech;
  const goal=dst.t==="h"?state.grid.map((c,i)=>c&&c.t==="h"?i:-1).filter(i=>i>=0):[b], goalSet=new Set(goal);
  // vers un tapis : toute case de sa ligne en amont mène au même endroit, on peut s'y raccorder aussi
  if(join){ let j=b; for(let s=0;s<60;s++){ const din=beltInDir(j); if(din<0) break; const p=nbr(j,(din+2)%4), q=p>=0?state.grid[p]:null;
    if(!q||q.t!=="b"||!!q.pipe!==!!dst.pipe||goalSet.has(p)) break; goal.push(p); goalSet.add(p); j=p; } }
  const sideOk=(j,e)=>[0,1,2,3].every(f=>{ if(f===e) return true; const q=nbr(j,f), qc=q>=0?state.grid[q]:null; return !qc||!canReceive({t:"r"},f,qc); });   // rien d'autre à côté pour ne rien perdre
  // relié directement : la sortie du départ touche déjà la destination
  // (vers un tapis voisin aussi : une production peut verser sur le flanc d'une ligne, sans jonction)
  if(OUT_T.has(src.t)) for(let d=0;d<4;d++){ const j=nbr(a,d); if(goalSet.has(j)&&canReceive(src,d,state.grid[j])&&(!join||state.grid[j].d!==(d+2)%4)) return {belts:[],bridges:[],junctions:[],splitters:[],junction:-1,jd:-1,srcDir:d,cost:0,b,item}; }
  // lignes que l'on peut suivre
  const endMemo=new Map(), itemMemo=new Map(), rideMemo=new Map();
  const endsIn=k=>{ if(endMemo.has(k)) return endMemo.get(k); let j=k, r=false;
    for(let s=0;s<400;s++){ const c=state.grid[j]; if(!c||c.t!=="b") break; let n=nbr(j,c.d); if(n<0) break; if(goalSet.has(n)){ r=true; break; }
      let q=state.grid[n]; if(q&&q.t==="x"){ n=nbr(n,c.d); if(n<0) break; if(goalSet.has(n)){ r=true; break; } q=state.grid[n]; }
      if(q&&q.t==="r"&&!q.outs&&q.jd!=null&&q.jd>=0){ n=nbr(n,q.jd); if(n<0) break; if(goalSet.has(n)){ r=true; break; } q=state.grid[n]; }
      if(q&&q.t==="u"&&q.link>=0){ n=nbr(q.link,q.d); if(n<0) break; if(goalSet.has(n)){ r=true; break; } q=state.grid[n]; }   // à travers un souterrain
      if(!q||q.t!=="b") break; j=n; }
    endMemo.set(k,r); return r; };
  const itemOf=k=>{ if(!itemMemo.has(k)) itemMemo.set(k,beltItem(k)); return itemMemo.get(k); };
  // une ligne déjà engorgée (des ressources y attendent depuis plusieurs secondes, en aval) ne prend plus de nouveaux venus
  const jamMemo=new Map();
  const jammed=k=>{ if(jamMemo.has(k)) return jamMemo.get(k); let j=k, r=false;
    for(let s=0;s<40&&j>=0;s++){ const c=state.grid[j]; if(!c||c.t!=="b") break; if(c.item&&(c.st||0)>3){ r=true; break; } j=nbr(j,c.d); }
    jamMemo.set(k,r); return r; };
  const myRate=linkRate(a), flask=!!item&&!!ITEMS[item].flask;
  // le départ verse déjà dans une ligne : on part d'elle (et l'on s'en sépare par un répartiteur), sans tourner sa sortie, qui la laisserait orpheline
  const ownJ=OUT_T.has(src.t)?nbr(a,src.o||0):-1, ownC=ownJ>=0?state.grid[ownJ]:null;
  const own=!join&&!!ownC&&ownC.t==="b"&&ownC.d!==((src.o||0)+2)%4&&!!ownC.pipe===pipe, ownL=own?ownC.L||-1:0;
  // les fioles voyagent à part : elles ne suivent que des lignes de fioles identiques, et personne ne se mêle à elles
  const rideable=k=>{ if(k<0) return false; if(rideMemo.has(k)) return rideMemo.get(k); const c=state.grid[k];
    if(c&&c.t==="u"){ rideMemo.set(k,false); const out=c.link>=0?nbr(c.link,c.d):-1, ok=!join&&!pipe&&out>=0&&(goalSet.has(out)||rideable(out)); rideMemo.set(k,ok); return ok; }   // l'entrée d'un souterrain : comme la ligne qui en sort
    const li=c&&c.t==="b"?itemOf(k):null, l=c&&c.L?state.links[c.L]:null;
    const lf=!!li&&!!ITEMS[li].flask, mixOk=!!T.tri&&!!item&&!li&&!!l&&!!l.mix&&l.mix.includes(item);   // Trieurs : une ligne mélangée qui porte aussi notre ressource
    const same=!!item&&(li===item||mixOk), sinkOk=linkSink(dst)&&endsIn(k)&&(flask?lf:!lf&&!(c.L&&state.links[c.L]&&state.links[c.L].fl));   // les fioles se partagent une ligne entre elles, jamais avec les récoltes
    const room=!l||l.load==null||l.load+myRate<=laneCap(!!c.pipe);   // la ligne a-t-elle encore la place ?
    const known=!!l&&l.load!=null;   // charge connue : elle suffit ; sinon (ligne posée à la main), on regarde si elle est engorgée
    const mine=own&&!!c&&c.t==="b"&&(k===ownJ||(ownL>0&&c.L===ownL))&&(!item||li===item);   // notre propre ligne porte déjà nos récoltes (pas une ligne devenue mélangée)
    const r=!join&&!!c&&c.t==="b"&&!!c.pipe===pipe&&(mine||(same||sinkOk)&&room&&(known||!jammed(k)));
    rideMemo.set(k,r); return r; };
  const same=k=>!!item&&itemOf(k)===item;   // la ligne ne porte que notre ressource : on peut la suivre à travers un répartiteur
  const tunnels=[], TMAX=tunnelMax();
  // une case libre contre une machine (autre que le départ et la destination) : on évite de l'emmurer
  const hug=k=>[0,1,2,3].some(d=>{ const j=nbr(k,d), q=j>=0?state.grid[j]:null; return !!q&&(q.t==="m"||q.t==="e"||q.t==="a"||q.t==="k")&&j!==a&&!goalSet.has(j); })?9:0;   // un petit détour vaut mieux qu'un côté de machine pris
  // une case à exploiter (gisement, source, terre fertile) : on la laisse libre si un petit détour le permet
  const rich=k=>{ const t=state.terrain[k]; return (DEPOSIT(t)||t==="fertile"?4:0)+(avoid&&avoid.has(k)?9:0); };
  const fedBySplit=k=>[0,1,2,3].some(d=>{ const q=nbr(k,d), qc=q>=0?state.grid[q]:null; return !!qc&&rPushes(qc,(d+2)%4); });
  // fin possible en j (case de pose) : direction e de la dernière pièce (+4 si jonction contre le flanc du tapis visé), ou -1
  const endDir=j=>{
    for(let e=0;e<4;e++){ const k=nbr(j,e); if(!goalSet.has(k)) continue;
      if(join){ const kd=state.grid[k].d; if(e!==(kd+2)%4&&beltInDir(k)<0) return e;   // le tapis visé n'a pas encore d'entrée : un simple coude le rejoint
        if(e%2!==kd%2&&sideOk(j,e)) return e+4; continue; }
      if(canReceive({t:"b",d:e},e,dst)) return e; }
    return -1; };
  // états : pose en j avec la direction d'arrivée (j*4+d), ou trajet sur la ligne existante en k (R+k)
  const NC=COLS*ROWS, R=NC*4, END=R+NC, ENDB=END+1, NS=END+2;   // END : fin par une bifurcation collée à la destination ; ENDB : par un pont qui y débouche
  const dist=new Float64Array(NS).fill(Infinity), par=new Int32Array(NS).fill(-1), kind=new Int8Array(NS), aux=new Int32Array(NS).fill(-1), auxd=new Int8Array(NS);
  const heap=[]; const push=(c,s)=>{ heap.push([c,s]); let i=heap.length-1; while(i>0){ const p=(i-1)>>1; if(heap[p][0]<=heap[i][0]) break; [heap[p],heap[i]]=[heap[i],heap[p]]; i=p; } };
  const pop=()=>{ const top=heap[0], last=heap.pop(); if(heap.length){ heap[0]=last; let i=0; for(;;){ const l=2*i+1, r=l+1; let m=i;
    if(l<heap.length&&heap[l][0]<heap[m][0]) m=l; if(r<heap.length&&heap[r][0]<heap[m][0]) m=r; if(m===i) break; [heap[m],heap[i]]=[heap[i],heap[m]]; i=m; } } return top; };
  const relax=(s1,c1,s0,k,x=-1,xd=0)=>{ if(c1<dist[s1]){ dist[s1]=c1; par[s1]=s0; kind[s1]=k; aux[s1]=x; auxd[s1]=xd; push(c1,s1); } };
  // on pose dans un rectangle autour des deux bâtiments (marge de 24 cases) : rapide même sur la grande carte
  const M=24, c0=Math.min(a%COLS,b%COLS)-M, c1=Math.max(a%COLS,b%COLS)+M, r0=Math.min(a/COLS|0,b/COLS|0)-M, r1=Math.max(a/COLS|0,b/COLS|0)+M;
  const free=j=>{ if(!linkFree(j)) return false; const c=j%COLS, r=j/COLS|0; return c>=c0&&c<=c1&&r>=r0&&r<=r1; };
  if(own) relax(R+ownJ,0,-1,4,-1,src.o||0);
  else for(let d=0;d<4;d++){ const j=nbr(a,d);
    if(free(j)) relax(j*4+d,0,-1,0);
    else if(OUT_T.has(src.t)&&rideable(j)&&state.grid[j].d!==(d+2)%4) relax(R+j,0,-1,4,-1,d); }
  const boxed=[0,1,2,3].every(d=>{ const j=nbr(a,d); return !free(j)&&!rideable(j)&&!goalSet.has(j); });   // le départ dépose directement sur la ligne
  let end=-1, endE=-1, endK=0, n=0;   // endK : 0 pose, 1 ligne qui arrive à destination, 2 bifurcation collée à la destination
  while(heap.length&&n<300000){ n++;
    const [cst,s0]=pop(); if(cst>dist[s0]) continue;
    if(s0===END){ end=par[END]; endE=auxd[END]; endK=2; break; }
    if(s0===ENDB){ end=par[ENDB]; endE=auxd[ENDB]; endK=3; break; }
    if(s0<R){ const j=s0>>2, dir=s0&3, exitT=kind[s0]===10;   // à la sortie d'un souterrain, on ne peut que continuer tout droit
      const e=endDir(j); if(e>=0&&(!exitT||e===dir)){ end=s0; endE=e; endK=0; break; }
      for(let nd=0;nd<4;nd++){ if(nd===(dir+2)%4||exitT&&nd!==dir) continue;
        const k=nbr(j,nd), turn=nd!==dir?1:0;
        if(free(k)) relax(k*4+nd,cst+2+turn+hug(k)+rich(k),s0,1);
        else if(rideable(k)&&state.grid[k].t==="u"&&nd!==(state.grid[k].d+2)%4) relax(R+k,cst+turn,s0,8,j,nd);   // l'entrée d'un souterrain prend par l'arrière et les côtés
        else if(rideable(k)&&nd!==(state.grid[k].d+2)%4&&beltInDir(k)<0) relax(R+k,cst+turn,s0,8,j,nd);   // un simple tapis en j rejoint la ligne, qui n'a pas encore d'entrée
        else if(rideable(k)&&nd%2!==state.grid[k].d%2&&sideOk(j,nd)) relax(R+k,cst+3,s0,3,j,nd);   // jonction en j, contre le flanc de la ligne
        else if(T.cross&&!goalSet.has(k)&&linkBridgeable(k,nd)){ const k2=nbr(k,nd); if(free(k2)) relax(k2*4+nd,cst+7+turn+rich(k2),s0,2,k);   // Ponts : on enjambe la ligne
          else if(goalSet.has(k2)&&!join&&canReceive({t:"x"},nd,dst)) relax(ENDB,cst+5+turn,s0,9,k,nd); }   // le pont débouche droit dans la destination
        // (un pont ne se pose jamais sur la destination elle-même : on la rejoindrait par-dessus, sans y entrer)
        // Tapis souterrains : une entrée en k, une sortie alignée 2 à 6 cases plus loin, sous ce qui barre la route
        if(T.tunnel&&!pipe&&free(k)&&!exitT){ let x=k, blocked=false;
          for(let len=1;len<=TMAX;len++){ x=nbr(x,nd); if(x<0) break;
            if(len>=TUNNEL_MIN&&blocked&&free(x)) relax(x*4+nd,cst+12+turn+len*.5+rich(x),s0,10,k);
            if(!free(x)) blocked=true; } }
      }
    } else { const k=s0-R, c=state.grid[k];
      if(c.t==="u"){ const n2=c.link>=0?nbr(c.link,c.d):-1;   // on passe sous terre jusqu'à la sortie
        if(goalSet.has(n2)){ end=s0; endK=1; break; } if(rideable(n2)) relax(R+n2,cst+.1,s0,5); continue; }
      // la ligne mène à destination
      let nx=nbr(k,c.d), q=nx>=0?state.grid[nx]:null;
      if(goalSet.has(nx)){ end=s0; endK=1; break; }
      if(q&&q.t==="x"){ const n2=nbr(nx,c.d); if(goalSet.has(n2)){ end=s0; endK=1; break; } if(rideable(n2)) relax(R+n2,cst+.1,s0,5); }
      else if(q&&q.t==="r"&&!q.outs&&q.jd!=null&&q.jd>=0){ const n2=nbr(nx,q.jd); if(goalSet.has(n2)){ end=s0; endK=1; break; } if(rideable(n2)) relax(R+n2,cst+.1,s0,5); }
      else if(q&&q.t==="r"&&q.outs&&same(k)){   // un répartiteur de la ligne : on le traverse par chacune de ses sorties
        let hit=false;
        for(const o of q.outs){ const n2=nbr(nx,o); if(n2<0) continue;
          if(goalSet.has(n2)&&!join&&canReceive({t:"r"},o,dst)){ hit=true; break; }
          const b2=state.grid[n2]; if(b2&&b2.t==="b"&&b2.d!==(o+2)%4&&rideable(n2)) relax(R+n2,cst+.1,s0,5); }
        if(hit){ end=s0; endK=1; break; } }
      else if(q&&q.t==="u"&&c.d!==(q.d+2)%4&&rideable(nx)) relax(R+nx,cst+.1,s0,5);
      else if(rideable(nx)&&beltInDir(nx)===c.d) relax(R+nx,cst+.1,s0,5);
      // bifurcation : un répartiteur à la place de ce tapis, une branche part sur le côté
      const din=beltInDir(k);
      const nxt=state.grid[nbr(k,c.d)];   // jamais juste avant un autre répartiteur : deux répartiteurs ne se passent rien
      if(T.split&&din>=0&&!fedBySplit(k)&&!(nxt&&nxt.t==="r")) for(const nd of [(c.d+1)%4,(c.d+3)%4,(c.d+2)%4]){ if(nd===(din+2)%4) continue;   // l'arrière d'un virage est libre
        const j=nbr(k,nd); if(j<0) continue;
        { const q=state.grid[j]; if(q&&(OUT_T.has(q.t)||q.t==="f")&&(q.o||0)===(nd+2)%4) continue; }
        if(goalSet.has(j)&&!join&&canReceive({t:"r"},nd,dst)){ relax(END,cst+4,s0,7,k,nd); continue; }   // la destination touche la ligne
        if(free(j)) relax(j*4+nd,cst+6+rich(j),s0,6,k); }
    }
  }
  if(end<0&&!boxed){   // dire pourquoi : le Cœur saturé, ou une destination sans côté libre
    const around=goal.flatMap(g=>[0,1,2,3].map(d=>nbr(g,d))).filter(j=>j>=0&&!goalSet.has(j));
    if(around.every(j=>state.grid[j])) return {err:dst.t==="h"?"Tout le tour de l'arbre est pris : faites passer vos récoltes par une liane qui y mène déjà."
      :"Cette destination n'a plus aucun côté libre : retirez (🧹) une liaison qui la longe pour lui faire de la place."}; }
  if(end<0&&own) return {err:T.split?"Cette plante verse déjà dans une liane : la nouvelle doit s'en séparer, mais aucun embranchement n'atteint cette destination. Retirez l'ancienne liane (🧹) pour en tracer une autre."
    :"Cette plante verse déjà dans une liane. Retirez l'ancienne liane (🧹) pour en tracer une autre."};
  if(end<0) return {err:boxed?"Cette plante est entourée de toutes parts : libérez une case à côté d'elle."
    :"Aucun chemin libre entre ces deux plantes : déplacez un obstacle ou explorez autour."};
  // remonte le chemin depuis la fin
  const cells=[], bridges=[], junctions=[], splitters=[], beltEnd=new Map(), rode=new Set(); let srcDir=-1, rides=0, s1=end;
  const feedSides=k=>[0,1,2,3].filter(d=>{ const j=nbr(k,d), q=j>=0?state.grid[j]:null, to=(d+2)%4; if(!q) return false;
    return feedsLikeBelt(j,to)||(OUT_T.has(q.t)||q.t==="f")&&(q.o||0)===to||(q.t==="v"&&q.d===to); });
  const addSplit=(k,nd)=>{ const c=state.grid[k], sp={i:k,outs:[c.d,nd],ins:feedSides(k),ob:c.d,oL:c.L||0,op:c.pipe?1:0};
    if(itemOf(k)!==item) sp.sort=item;   // ligne mélangée : un aiguillage trieur ne détourne que notre ressource
    splitters.unshift(sp); };
  if(endK===2) addSplit(end-R,endE);
  if(endK===3){ const k=aux[ENDB], q=state.grid[k]; bridges.push({i:k,ob:q.d,oL:q.L||0,op:q.pipe?1:0}); }
  while(s1>=0){ const k=kind[s1];
    if(s1<R){ cells.unshift({i:s1>>2,from:s1&3,k}); if(k===10) tunnels.unshift({u:aux[s1],v:s1>>2,d:s1&3}); if(k===2) bridges.unshift({i:aux[s1],ob:state.grid[aux[s1]].d,oL:state.grid[aux[s1]].L||0,op:state.grid[aux[s1]].pipe?1:0}); if(k===6) addSplit(aux[s1],s1&3); if(k===0) srcDir=s1&3; }
    else { rides++; { const L=state.grid[s1-R]&&state.grid[s1-R].L; if(L) rode.add(L); } if(k===3) junctions.unshift({i:aux[s1],jd:auxd[s1]}); if(k===4) srcDir=auxd[s1]; if(k===8) beltEnd.set(aux[s1],auxd[s1]); }
    s1=par[s1]; }
  if(endK===0&&endE>=4) junctions.push({i:cells[cells.length-1].i,jd:endE&3});
  // une jonction n'accepte que ce qui arrive de son chemin : le côté d'où l'on vient
  const fromOf=new Map(cells.map(c=>[c.i,c.from])); junctions.forEach(o=>{ o.ins=[(fromOf.get(o.i)+2)%4]; });
  const jset=new Set(junctions.map(o=>o.i));
  const belts=[];
  cells.forEach((c,k)=>{ if(jset.has(c.i)||c.k===10) return; const nx=cells[k+1], cont=nx&&(nx.k===1||nx.k===2||nx.k===10);
    belts.push({i:c.i,d:beltEnd.has(c.i)?beltEnd.get(c.i):cont?nx.from:(endE&3)}); });
  const nPieces=junctions.length+splitters.length;
  const cost=belts.length*COST.belt+bridges.length*linkPiece("cross")+nPieces*linkPiece("split")+tunnels.length*linkPiece("tunnel");
  return {belts,bridges,junctions,splitters,tunnels,junction:junctions.length?junctions[0].i:-1,jd:junctions.length?junctions[0].jd:-1,
    srcDir,cost,b,item,merged:rides>0,branched:splitters.length>0,rode:[...rode]};
}
// pose la liaison planifiée ; renvoie un message d'erreur, ou "" si tout va bien
function buildLink(a,plan){
  if(plan.err) return plan.err;
  if(state.ins<plan.cost) return `Cette liane coûte ${plan.cost} 🍃 (${plan.belts.length} case${plan.belts.length>1?"s":""}${plan.bridges.length?`, ${plan.bridges.length} pont${plan.bridges.length>1?"s":""}`:""}).`;
  const src=state.grid[a], id=state.linkN=(state.linkN||0)+1;
  const pipe=isLiquid(plan.item)?1:0;
  for(const {i,d} of plan.belts) state.grid[i]=pipe?{t:"b",d,item:null,L:id,pipe}:{t:"b",d,item:null,L:id};
  for(const {i,ob,oL,op} of plan.bridges) state.grid[i]={t:"x",L:id,ob,oL,op};
  for(const {i,jd,ins} of plan.junctions||[]){ const r={t:"r",hold:null,L:id,jd,ins}; if(pipe) r.pipe=1; state.grid[i]=r; }   // une jonction n'envoie que vers sa ligne
  for(const {i,outs,ins,ob,oL,op,sort} of plan.splitters||[]){ const r={t:"r",hold:null,L:id,outs,ins,ob,oL,op}; if(op) r.pipe=1; if(sort) r.sort=sort; state.grid[i]=r; }   // bifurcation : deux sorties
  for(const {u,v,d} of plan.tunnels||[]){ state.grid[u]={t:"u",d,link:v,q:[],L:id}; state.grid[v]={t:"v",d,link:u,L:id}; }
  const oldO=src.o;
  if(OUT_T.has(src.t)) src.o=plan.srcDir;
  state.ins-=plan.cost;
  state.lastLink={id,a,oldO,cost:plan.cost};
  healMerges(); syncPipes();
  const rate=linkRate(a);
  if(plan.belts.length||(plan.junctions||[]).length||(plan.splitters||[]).length) (state.links=state.links||{})[id]={a,b:plan.b,item:plan.item,load:rate,rate,rode:plan.rode||[]};
  for(const L of plan.rode||[]){ const l=state.links[L]; if(l) l.load=(l.load||0)+rate; }   // la charge des lignes empruntées augmente
  for(const L of plan.rode||[]){ const l=state.links[L]; if(!l) continue;   // cette ligne porte désormais un mélange : on retient lequel (pour les aiguillages trieurs)
    if(l.item&&l.item!==plan.item){ l.mix=[l.item]; l.item=null; }
    if(!l.item&&plan.item){ l.mix=l.mix||[]; if(!l.mix.includes(plan.item)) l.mix.push(plan.item); } }
  return "";
}
function healBridges(){
  state.grid.forEach((c,i)=>{ if(!c||c.t!=="x"||!c.L||c.ob==null) return;
    // quelque chose entre-t-il encore dans le pont par l'axe qu'il enjambe ? (un tapis, une sortie de production, un répartiteur)
    // prudence : une pièce de logistique (tapis, pont, souterrain, répartiteur, trieur) ou une sortie de production qui regarde le pont,
    // de part ou d'autre de l'axe enjambé, suffit à le garder ; seule une machine posée là sans lien ne compte pas
    const keeps=d=>{ const j=nbr(i,d), q=j>=0?state.grid[j]:null; if(!q) return false;
      if("bxuvrf".includes(q.t)&&q.t.length===1) return true;
      return OUT_T.has(q.t)&&(q.o||0)===(d+2)%4; };
    if(keeps(c.ob)||keeps((c.ob+2)%4)) return;
    const side=[(c.ob+1)%4,(c.ob+3)%4], own=e=>{ const j=nbr(i,e), q=j>=0?state.grid[j]:null; return q&&q.L===c.L?q:null; };
    let d=side.find(e=>{ const j=nbr(i,(e+2)%4); return j>=0&&feedsLikeBelt(j,e); });   // le sens de sa propre ligne
    if(d==null) d=side.find(e=>own(e)); if(d==null) return;
    const b={t:"b",d,item:null,L:c.L}; if(side.some(e=>own(e)&&own(e).pipe)) b.pipe=1; state.grid[i]=b; });
}
function healMerges(){
  healBridges();
  let n=0;
  state.grid.forEach((c,i)=>{ if(!c||c.t!=="b"||!c.L||!beltRefused(i)) return;
    const ins=[0,1,2,3].filter(d=>{ if(d===c.d) return false; const j=nbr(i,d), q=j>=0?state.grid[j]:null, to=(d+2)%4; if(!q) return false;
      return feedsLikeBelt(j,to)||(OUT_T.has(q.t)||q.t==="f")&&(q.o||0)===to||rPushes(q,to); });
    const r={t:"r",hold:c.item?c.item.type:null,L:c.L,jd:c.d,ins}; if(c.pipe) r.pipe=1; state.grid[i]=r; n++; });
  return n;
}
// un tapis posé à la main prend la forme de ce qu'il porte : tuyau pour un liquide (ou s'il se jette dans un tuyau), ruban sinon
function syncPipes(){
  state.grid.forEach((c,i)=>{ if(!c||c.t!=="b"||c.L) return;
    let it=beltItem(i), liq=isLiquid(it);
    if(!it){ const j=nbr(i,c.d), q=j>=0?state.grid[j]:null; liq=!!q&&q.t==="b"&&!!q.pipe; }
    if(liq) c.pipe=1; else delete c.pipe; });
}
// retire toute une liaison ; les ponts redeviennent les tapis qu'ils enjambaient. Renvoie le prix de base des pièces.
function removeLink(id){
  let cost=0;
  state.grid.forEach((c,i)=>{ if(!c||c.L!==id) return;
    cost+=c.t==="x"?linkPiece("cross"):c.t==="r"?linkPiece("split"):c.t==="u"?linkPiece("tunnel"):c.t==="v"?0:COST.belt;
    if(c.ob!=null&&(c.t==="x"||c.t==="r")){ const o={t:"b",d:c.ob,item:null}; if(c.oL) o.L=c.oL; if(c.op) o.pipe=1; state.grid[i]=o; }
    else state.grid[i]=null; });
  healMerges(); syncPipes();
  if(state.lastLink&&state.lastLink.id===id) state.lastLink=null;
  if(state.links&&state.links[id]){ const me=state.links[id]; for(const L of me.rode||[]){ const l=state.links[L]; if(l&&l.load!=null) l.load=Math.max(0,l.load-(me.rate||0)); } delete state.links[id]; }
  return cost;
}
// annule la dernière liaison : tout est remboursé, la sortie du départ reprend son ancienne direction
function undoLink(){
  const ll=state.lastLink; if(!ll) return "Rien à annuler.";
  if(!state.grid.some(c=>c&&c.L===ll.id)){ state.lastLink=null; return "Cette liaison n'existe plus."; }
  const src=state.grid[ll.a];
  removeLink(ll.id); state.ins+=ll.cost;
  if(src&&OUT_T.has(src.t)&&ll.oldO!=null) src.o=ll.oldO;
  return "";
}
