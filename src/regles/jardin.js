"use strict";
// Le jardin : la boucle de simulation (simulate), les plantes qui assemblent, la sève qui arrive à l'arbre, la météo, les prix.
// Comme tout le dossier regles/, couvert par tests/sim.test.mjs.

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
