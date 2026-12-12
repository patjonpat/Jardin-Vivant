"use strict";
// Le Jardin vivant : simulation du jardin (plantes, lianes, plantes qui assemblent, arbre), exploration et prix. Testée dans tests/.
// Scripts classiques partagés (pas de modules ES) : voir l'ordre de chargement dans index.html.

// ---------- Simulation ----------
const nbr=(i,d)=>{ const c=i%COLS+DIRS[d][0], r=Math.floor(i/COLS)+DIRS[d][1]; return (c<0||c>=COLS||r<0||r>=ROWS)?-1:r*COLS+c; };
const treeAt=n=>state.tree.stage>=n;   // désirs de l'arbre comblés
const beltSpeed=()=>1.6;
const tunnelMax=()=>TUNNEL_MAX;   // portée des passages souterrains
const linkPiece=k=>COST[k];
const periodOf=sp=>MAKES[sp][1];
const isNight=()=>light()<NIGHT;
const craftTime=r=>MREC[r].time;
const fmtIn=o=>Object.entries(o).map(([k,n])=>`${n} ${ITEMS[k].em}`).join(" + ");
const gains=[]; let lastHubTone=0, hudKey="", rateT=0, wasNight=false, simT=0;
function txt(s,x,y,col){ fx.push({txt:s,x,y,vx:0,vy:-34,life:1.1,col}); }
function addIns(v,i){ const f=i!=null&&i>=0?state.grid[i]:null;
  if(f&&f.t==="t"){ const put=Math.max(0,Math.min(v,foyerSt(f).cap-(f.sap||0))); f.sap=(f.sap||0)+put; v-=put; }   // un foyer remplit d'abord son propre tronc
  state.ins=Math.max(state.ins,Math.min(trunkCap(),state.ins+v)); gains.push({t:performance.now(),v}); if(i!=null&&i>=0){ const p=cellXY(i); riseMote(p.x+C/2,p.y+C*.4); } }   // une lueur qui monte dans le tronc
// compteurs cumulés (ce que l'arbre a reçu, ce que le jardin a produit)
const countUp=(o,k,n=1)=>{ state[o][k]=(state[o][k]||0)+n; };
function deliver(type,i){ addIns(Math.ceil(ITEMS[type].v),i); countUp("got",type); arbreGot(type); }
// une plante de l'Arbre-monde qui s'accorde : au moins deux voisines (à un pas, diagonales comprises) qui chantent d'autres notes
function inChord(i){ const a=singNote(state.grid[i]); if(a==null) return false; const s=new Set(), c0=i%COLS, r0=i/COLS|0;
  for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){ if(!dr&&!dc) continue; const cc=c0+dc, rr=r0+dr; if(cc<0||rr<0||cc>=COLS||rr>=ROWS) continue; const v=singNote(state.grid[rr*COLS+cc]); if(v!=null&&v!==a) s.add(v); }
  return s.size>=2; }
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
// ---------- Météo ----------
const isMist=()=>!!state.weather&&state.weather.kind==="brume";
const rnd=([a,b])=>a+Math.random()*(b-a);
function tickWeather(dt){
  const W=state.weather;
  if(W.kind){ W.left-=dt; if(W.left<=0){ toast(`${WEATHER[W.kind].em} ${WEATHER[W.kind].name} terminée. Le beau temps revient.`,3000); W.kind=null; W.next=rnd(WEATHER_GAP); } return; }
  W.next-=dt; if(W.next>0) return;
  const r=Math.random(), k=r<.45?"pluie":r<.7?"orage":"brume";
  W.kind=k; W.left=rnd(WEATHER[k].len);
  toast(`${WEATHER[k].em} ${WEATHER[k].name} ! ${WEATHER[k].d}`,5000); tone(freq(k==="orage"?-6:-1),.08,3,"sine");
}
let arbreT=0;
function simulate(dt,t){
  const bs=beltSpeed(), G=state.grid;
  simT+=dt;
  tickMeadow(dt); tickWish(dt); tickGrow(dt); sapSpill(dt); state.wish.t=(state.wish.t||0)+dt; arbreT+=dt; if(arbreT>=1){ arbreT=0; arbreCurio(1); arbreCheck(); tickFoyers(); tickLight(); tickVineHeat(); }
  for(let i=0;i<G.length;i++){
    const c=G[i]; if(!c) continue;
    if(c.t==="p"||c.t==="m"||c.t==="tb"||c.t==="ln") c.mt=(c.mt||0)+dt;   // le temps depuis sa dernière matière portée par le mycélium
    if(c.t==="p"){
      if(c.meta){ tickMeta(c,i,dt); continue; }   // la pousse se transforme : elle ne produit rien
      const dtw=dt; dt*=envF(c,i);   // son milieu : au ralenti s'il lui manque quelque chose (1.18)
      const z=zoneAt(c,i); c.lz=z;   // la lumière (1.20) : sous sa plage de croissance, elle tient sans grandir ni donner
      if(z<2){}
      else if(c.g<1){
        c.g=Math.min(1,c.g+dt/GROW_TIME*(c.wet>0?3:1)); if(c.wet>0) c.wet-=dt;
        if(c.g>=1){ const p=cellXY(i); ripple(p.x+C/2,p.y+C*.85); burst(p.x+C/2,p.y+C*.3,"255,240,160",12); tone(freq(SPECIES[c.sp].note),.12,2,"triangle"); }
      } else {
        if(c.sp==="prim"&&!sapLinked(c,i)){ c.tm=(c.tm||0)+dt; if(c.tm>=SAP_ROOT){ c.tm=0; if(!mycoGive(i,"sap")) sapToTree(i); } }   // une voisine qui a faim de sève la reçoit d'abord, par le mycélium   // par les racines, jusqu'à l'arbre
        else { produce(c,i,MAKES[c.sp][0],MAKES[c.sp][1],1,dt); tickPerle(c,i,dt); }   // le jour et la nuit des plantes découlent de leur lumière (1.20) ; la perle d'ombre (1.21)
        if(SPECIES[c.sp].sap){ c.ts=(c.ts||0)+dt; if(c.ts>=SAP_ROOT*2){ c.ts=0; sapToTree(i); } }   // Géode, Nénuphar : un peu de sève en plus
        if(!c.sing||t>c.sing){ if(c.sing) tone(freq(SPECIES[c.sp].note),.05,2.4,"sine"); c.sing=t+9+Math.random()*10; }
      }
      dt=dtw;   // le pas de temps sert aux cases suivantes : on le rend tel quel
    }
    else if(c.t==="b"){
      if(c.tr){ c.tr*=1-dt/600; if(c.tr>(c.mx||0)) c.mx=c.tr; if(c.tr<.05) c.tr=0; }   // le passage s'efface doucement (dix minutes)
      if(!c.item){ c.st=0; continue; }
      const it=c.item; it.p+=dt*bs*(c.pipe?PIPE_SPEED:1);   // les liquides filent plus vite dans les ruisseaux
      if(it.p>=1){ it.p=1;
        if(pushTo(i,c.d,it.type)){ c.item=null; c.st=0; } else c.st=(c.st||0)+dt;   // st : temps passé bloqué
      }
    } else if(c.t==="m") tickAsm(c,i,dt*envF(c,i));
    else if(c.t==="tb"){ tickPhoto(c,i,dt); tickBulb(c,i,dt); } else if(c.t==="ln") tickLantern(c,i,dt); else if(c.t==="h"||c.t==="t"){ if(c.cd>0) c.cd-=dt; }
    else if(c.t==="r"){ if(c.hold&&pushOut(i,c.hold)) c.hold=null; }
    else if(c.t==="u"&&c.q.length){ // passage souterrain : les ressources avancent sous terre jusqu'à la sortie
      const len=tunnelLen(i,c);
      c.q.forEach((it,k)=>{ it.p=Math.min(it.p+dt*bs,len,k?c.q[k-1].p-1:len); });
      if(c.q[0].p>=len&&pushTo(c.link,c.d,c.q[0].type)) c.q.shift();
    }
  }
  tickExpedition(dt);
  tickWeather(dt);
}
// une plante qui assemble est nourrie (FEED_*) : elle assemble au rythme de sa faim comblée, et ne bloque jamais.
// Sa vigueur c.v est le niveau de la matière qui lui manque le plus.
const feedOf=c=>{ const R=MREC[c.rec]; if(!R) return 0; let v=1; for(const k in R.in) v=Math.min(v,(c.feed&&c.feed[k])||0); return v; };
function tickAsm(c,i,dt){
  const R=MREC[c.rec]; if(!R) return; const F=c.feed=c.feed||{};
  for(const k in R.in) if(F[k]>0) F[k]=Math.max(0,F[k]-dt/FEED_DECAY);   // la faim revient doucement
  c.v=feedOf(c);
  if(c.out){ if(mycoGive(i,c.out)||pushOut(i,c.out)||bulbTake(i,c.out)){ c.out=null; c.ow=0; } else c.ow=(c.ow||0)+dt; }
  if(c.plant&&recOut(c.rec)==="aurore"&&!isNight()) return;   // la Peintre d'aube ne peint qu'entre le crépuscule et l'aube
  c.prog=(c.prog||0)+dt*(FEED_FLOOR+(1-FEED_FLOOR)*c.v);
  if(c.prog<R.time) return; c.prog=0;
  for(const k in R.in) F[k]=Math.max(0,(F[k]||0)-FEED_GAIN);
  const it=recOut(c.rec); countUp("made",it);
  if(!c.out&&(mycoGive(i,it)||pushOut(i,it)||bulbTake(i,it))) return;
  c.out=it; c.ow=0;   // sa récolte attend qu'on la prenne ; la suivante la remplacera (rien ne s'entasse, rien ne bloque)
}
function remapRefs(from,to){
  Object.values(state.links||{}).forEach(l=>{ if(l.a===from) l.a=to; if(l.b===from) l.b=to; });
}
// longueur d'un tapis souterrain, en cases, de l'entrée i à sa sortie
const tunnelLen=(i,c)=>Math.abs(c.link%COLS-i%COLS)+Math.abs(Math.floor(c.link/COLS)-Math.floor(i/COLS));

// ---------- Exploration ----------
const expSecsPerCell=()=>1.2/(isMist()?1.5:1)/(state.tech.lanterne&&isNight()?1.6:1);   // les lanternes de l'arbre : la nuit, l'escargot y voit clair
const expRadius=()=>4*(state.tech.lanterne&&isNight()?1.6:1);   // les lanternes : la nuit, l'escargot voit plus loin autour de lui
const hubCenter=()=>({c:HUB[0]+1,r:HUB[1]+1});   // en cases, centre du Cœur
const snailBusy=()=>!!state.exp;
let expStarted=null;   // la dernière expédition lancée (pour le message)
function startExpedition(i){
  if(snailBusy()) return "L'escargot est déjà en route.";
  if(!state.fog[i]) return "Cette zone est déjà explorée. Choisissez une case dans le brouillard.";
  const cost=expCost(); if(state.ins<cost) return `Cette expédition coûte ${cost} 🍃.`;
  const h=hubCenter(), d=Math.hypot(i%COLS+.5-h.c,Math.floor(i/COLS)+.5-h.r), go=d*expSecsPerCell();
  state.ins-=cost; state.expN=(state.expN||0)+1;
  expStarted={to:i,t:0,go,back:go/2,done:false};
  state.exp=expStarted;
  return "";
}
// position actuelle de l'escargot en expédition, en cases (fractionnaires)
function expPos(e=state.exp){
  if(!e) return null;
  const h=hubCenter(), tc=e.to%COLS+.5, tr=Math.floor(e.to/COLS)+.5;
  const f=e.t<e.go?e.t/e.go:1-Math.min(1,(e.t-e.go)/e.back);
  return {c:h.c+(tc-h.c)*f, r:h.r+(tr-h.r)*f, dir:e.t<e.go?Math.sign(tc-h.c)||1:-(Math.sign(tc-h.c)||1)};
}
// révèle un disque autour de (c,r) ; renvoie les cases nouvellement révélées
function reveal(c0,r0,R){
  const out=[];
  for(let r=Math.floor(r0-R);r<=Math.ceil(r0+R);r++) for(let c=Math.floor(c0-R);c<=Math.ceil(c0+R);c++){
    if(c<0||r<0||c>=COLS||r>=ROWS) continue; const i=idx(c,r);
    if(state.fog[i]&&Math.hypot(c+.5-c0,r+.5-r0)<=R){ state.fog[i]=false; out.push(i); }
  }
  if(out.length) out.push(...fillFogHoles(c0,r0,R+FOG_HOLE+2));
  return out;
}
// une petite poche de brouillard entièrement entourée de zones connues (au plus FOG_HOLE_N cases) se dévoile d'elle-même :
// inutile d'y envoyer l'escargot. On ne cherche qu'autour de ce qui vient d'être révélé ; une poche qui touche le bord
// de la carte, ou trop grande, reste à explorer.
const FOG_HOLE=8, FOG_HOLE_N=60;
function fillFogHoles(c0,r0,R){
  const out=[], seen=new Set();
  const cA=Math.max(0,Math.floor(c0-R)), cB=Math.min(COLS-1,Math.ceil(c0+R)), rA=Math.max(0,Math.floor(r0-R)), rB=Math.min(ROWS-1,Math.ceil(r0+R));
  for(let r=rA;r<=rB;r++) for(let c=cA;c<=cB;c++){ const i0=idx(c,r); if(!state.fog[i0]||seen.has(i0)) continue;
    const comp=[i0], stack=[i0]; seen.add(i0); let open=false;
    while(stack.length){ const i=stack.pop(), x=i%COLS, y=i/COLS|0;
      if(x===0||y===0||x===COLS-1||y===ROWS-1){ open=true; }
      for(const [dx,dy] of DIRS){ const nx=x+dx, ny=y+dy; if(nx<0||ny<0||nx>=COLS||ny>=ROWS) continue; const j=ny*COLS+nx;
        if(state.fog[j]&&!seen.has(j)){ seen.add(j); comp.push(j); stack.push(j); } } }   // la zone entière, pour ne jamais en couper une grande en morceaux
    if(!open&&comp.length<=FOG_HOLE_N) comp.forEach(i=>{ state.fog[i]=false; out.push(i); }); }
  return out;
}
// cases qu'une expédition vers i révélerait : le chemin depuis le Cœur, puis un disque autour de la destination
function revealCells(i){
  const h=hubCenter(), tc=i%COLS+.5, tr=Math.floor(i/COLS)+.5, steps=Math.ceil(Math.hypot(tc-h.c,tr-h.r)*2), out=new Set();
  const disk=(c0,r0,R)=>{ for(let r=Math.floor(r0-R);r<=Math.ceil(r0+R);r++) for(let c=Math.floor(c0-R);c<=Math.ceil(c0+R);c++)
    if(c>=0&&r>=0&&c<COLS&&r<ROWS&&Math.hypot(c+.5-c0,r+.5-r0)<=R) out.add(idx(c,r)); };
  for(let k=0;k<=steps;k++) disk(h.c+(tc-h.c)*k/steps,h.r+(tr-h.r)*k/steps,1.3);
  disk(tc,tr,expRadius());
  return [...out].filter(j=>state.fog[j]);
}
// après une révélation : résumé des terrains, message au joueur
function reportReveal(cells,intro){
  const found={}; cells.forEach(i=>{ const t=state.terrain[i]; if(t) found[t]=(found[t]||0)+1; });
  const sum=Object.entries(found).map(([t,n])=>`${TERRAIN[t]} ×${n}`).join(", ");
  toast(intro+(sum?` Découvert : ${sum}.`:" Rien de particulier, mais la vue était belle."),7000);
  arpeggio([0,4,7,9,12]); save();
}
function tickExpedition(dt){ tickExp("exp",dt); }
function tickExp(key,dt){
  const e=state[key]; if(!e) return;
  e.t+=dt;
  if(!e.done&&e.t>=e.go){
    e.done=true; state.expDone=(state.expDone||0)+1;
    const cells=revealCells(e.to); cells.forEach(j=>{ state.fog[j]=false; });
    reportReveal(cells,SNAIL_SAYS[Math.floor(Math.random()*SNAIL_SAYS.length)]);
  }
  if(e.t>=e.go+e.back){ state[key]=null; toast("🐌 L'escargot est rentré au pied de l'arbre. Il est prêt à repartir.",3500); }
}
// ce que la plante en i envoie par sa flèche
const plantItem=c=>MAKES[c.sp][0];
// ---------- Économie ----------
function countOf(f){ let n=0; state.grid.forEach(c=>{ if(c&&f(c)) n++; }); return n; }
function priceOf(id){
  if(id==="erase"||id==="hand") return 0;
  if(id.startsWith("seed:")){ const sp=id.slice(5); return Math.ceil(COST[sp]*Math.pow(1.15,countOf(c=>c.t==="p"&&c.sp===sp))); }
  if(id==="explore") return expCost();
  if(id==="tunnel") return COST[id];
  if(id==="bouture") return Math.ceil(COST.bouture*Math.pow(1.5,countOf(c=>c.t==="t")));   // chaque bouture coûte 50 % de plus
  return COST[id]||0;
}
const costOf=c=>c.plant?COST.prim:c.t==="p"?COST[c.sp]:c.t==="t"?COST.bouture:c.t==="b"?COST.belt:c.t==="m"?COST[c.k]||COST.dist:(COST[c.t]||0);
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


// ---------- Mise à niveau d'une partie chargée ----------
// complète les champs ajoutés au fil des versions, sans changer le format de sauvegarde
function normalizeState(){
  state.arbre=1; state.tech=state.tech||{}; state.stock=state.stock||{};
  state.root=state.root||Array(COLS*ROWS).fill(0); state.wish=state.wish||{n:0,got:0}; state.dreams=state.dreams||[]; state.tasted=state.tasted||{}; state.forms=state.forms||{};
  state.armure=state.armure||0; state.humus=state.humus||0; state.curious=state.curious||{}; state.tech.split=1;   // 1.1 : les lianes se ramifient dès le départ
  state.tree=state.tree||{stage:0,given:{}}; state.weather=state.weather||{kind:null,left:0,next:120};
  const W=state.wish, v0=W.v||0;
  if(v0<2){ W.n=[0,2,3,4,6,7][Math.min(5,W.n|0)]; W.got=0; W.v=2; W.e0=state.expDone||0; }   // 1.4 : sept désirs ; ceux déjà comblés sont comptés
  if(W.v===2){ W.n+=1; W.v=3; }   // 1.7 : un premier désir s'ajoute (la prairie) ; une partie déjà commencée l'a comblé
  if(W.v===3){ if(W.n===3) W.n=4; W.v=4; }
  if(W.v===4){ const k=DESIRES.findIndex(D=>D.k==="keep"); if(W.n>=k) W.n++; W.v=5; }   // 1.15 : un désir s'ajoute avant les lunes ; qui l'avait dépassé en est dispensé   // 1.7.3 : l'exploration passe avant le verre ; qui avait comblé le verre est dispensé d'explorer
  if(v0<4){ DESIRES.slice(0,W.n).forEach(D=>{ if(D.gift.tech) state.tech[D.gift.tech]=1; }); state.tree.stage=W.n?DESIRES[W.n-1].stage:0; }
  if(typeof arbreDreams==="function") arbreDreams(true);   // 1.16.1 : les rêves ne dépendent plus des désirs (en silence ; au premier chargement, arbre-sim.js le fait)
  if(!state.oilMig){ state.oilMig=1; state.terrain.forEach((t,i)=>{ if(t==="petrole"||t==="uranium") state.terrain[i]=null; }); }   // 1.19 : ni pétrole ni uranium dans un monde vivant
  if(!state.clayMig){ state.clayMig=1; ensureClay(); }
  if(!state.shadeMig){ state.shadeMig=1; ensureShadows(); }   // 1.20 : les ombres suspendues, pour les parties d'avant
  state.dark=state.dark||[]; state.puits=state.puits||[];
  state.grid.forEach(c=>{ if(c&&c.t==="p"&&c.sp==="prim"&&c.meta&&c.meta.k==="fertile"&&!c.meta.to){ c.meta=null; c.choose=0; } });   // 1.22 : sur la prairie, plus de métamorphose d'elle-même (la pastille propose)   // 1.15 : de l'argile non loin, pour les parties d'avant
  state.grid.forEach(c=>{ if(c&&c.t==="tb"){ if(!c.q){ c.q={}; if(c.k&&c.n>0) c.q[c.k]=c.n; } delete c.k; delete c.n; state.bulbKnown=1; } });   // 1.19.1 : le bulbe garde plusieurs matières
  state.grow=state.grow||[]; if(state.myco==null) state.myco=W.n>8?2:W.n>5?1:0;   // 1.14 : le mycélium, au palier des désirs déjà comblés state.meadowQ=state.meadowQ||[]; state.meadowN=state.meadowN||0; state.meadowCells=state.meadowCells||0;
  state.disc=state.disc||["prim"]; state.exp=state.exp||null; state.expN=state.expN||0;
  state.grid.forEach(c=>{ if(c&&c.rt!=null) delete c.rt;
    if(c&&c.t==="m"&&c.buf){ const R=MREC[c.rec]; c.feed={}; if(R) for(const k in R.in) c.feed[k]=Math.min(1,(c.buf[k]||0)*FEED_GAIN/R.in[k]); delete c.buf; delete c.make; c.prog=0; } });   // 1.12 : les plantes qui assemblent sont nourries
  if(W.got&&W.f==null){ const D=DESIRES[W.n]; W.f=D&&D.n?Math.min(.95,W.got/D.n):0; }   // 1.12 : un désir commencé garde son avance
  if(W.gm&&!W.gf){ const D=DESIRES[W.n]; W.gf={}; if(D&&D.items) for(const k in W.gm) if(D.items[k]) W.gf[k]=Math.min(.95,W.gm[k]/D.items[k]); }
  fillFogHoles(COLS/2,ROWS/2,COLS);   // les poches enclavées d'une partie déjà commencée se dévoilent au chargement
  state.linkN=state.linkN||0; state.links=state.links||{}; state.lastLink=state.lastLink||null; state.got=state.got||{}; state.made=state.made||{}; state.used=state.used||{};
  state.grid.forEach((c,i)=>{ if(c&&OUT_T.has(c.t)&&c.o==null) c.o=autoDir(i,0,c); });
  state.grid.forEach(c=>{ if(c&&c.t==="r"&&c.outs) delete c.jd; });   // une bifurcation n'est pas une jonction
  healMerges(); syncPipes();
}
normalizeState();

