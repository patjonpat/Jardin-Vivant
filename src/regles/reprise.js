"use strict";
// La reprise d'une partie : chaque champ ajouté à state reçoit ici sa valeur par défaut.
// Chargé avant les règles de l'arbre (milieu.js … arbre.js), comme avant le découpage : ne pas déplacer.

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
  if(typeof arbreDreams==="function") arbreDreams(true);   // 1.16.1 : les rêves ne dépendent plus des désirs (en silence ; au premier chargement, regles/arbre.js le fait)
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
