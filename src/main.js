"use strict";
// La boucle d'animation et le démarrage. Chargé en dernier.

// ---------- Boucle ----------
let last=performance.now(), saveT=0, quipT=0, orderTx="", expTx="-", wxTx="-", miniT=1;
// ---------- Qualité adaptative ----------
// Sur un téléphone, un grand jardin vu de près peut coûter des centaines de millisecondes par image : le jeu se fige.
// On mesure la durée des images ; si elles traînent, on allège par paliers (canvas moins fin, sans halos, vue d'ensemble
// gardée plus longtemps en dézoomant). On ne remonte qu'avec une bonne marge, et pas plus d'une fois par minute.
const QUAL=[{dpr:2,lod:18,fx:true},{dpr:1.5,lod:24,fx:false},{dpr:1,lod:32,fx:false}];
let qLv=0, qAvg=16, qT=0, qUp=0, qMode="auto";
try{ qMode=localStorage.getItem("jardin-qualite")||"auto"; }catch(e){}
// mode accéléré (pour essayer le jeu plus vite) : la simulation fait plusieurs pas par image ; réglage gardé sur cet appareil
let timeScale=1; try{ timeScale=+localStorage.getItem("jardin-vitesse")||1; }catch(e){}
function setTimeScale(k){ timeScale=k; try{ localStorage.setItem("jardin-vitesse",k); }catch(e){} document.querySelectorAll("#spdbar button").forEach(b=>b.classList.toggle("on",+b.dataset.k===k)); }
function setQuality(k){ qLv=k; const Q=QUAL[k]; DPR_MAX=Q.dpr; LOD_C=Q.lod; lowFx=!Q.fx; sizeCanvas(); qAvg=16; qT=0; }
function setQualMode(m){ qMode=m; try{ localStorage.setItem("jardin-qualite",m); }catch(e){} setQuality(m==="haute"?0:m==="econome"?2:0); qUp=0; }
function tuneQuality(raw){
  if(qMode!=="auto"||raw>600) return;   // un onglet en arrière-plan ne compte pas
  qAvg=qAvg*.85+raw*.15; qT+=raw/1000; qUp+=raw/1000;
  if(qT<1.2) return; qT=0;
  if(qAvg>42&&qLv<2){ setQuality(qLv+1); qUp=0; }
  else if(qAvg<13&&qLv>0&&qUp>60){ setQuality(qLv-1); qUp=0; }
}
function frameBody(now){
  tuneQuality(now-last);
  const dt=Math.min(.05,(now-last)/1000); last=now; const t=now/1000;
  dayT=(dayT+dt*timeScale)%DAY_LEN; const L=light();
  // au doigt, l'aperçu en attente (zone d'un bâtiment, chemin d'une liaison) reste affiché jusqu'au toucher suivant
  if(placeAim>=0&&ZONE_TOOLS.has(tool)) hover=placeAim; else if(tool==="link"&&linkPend&&linkPend.a===linkSrc) hover=linkPend.b;
  const nn=L<NIGHT; if(nn!==wasNight){ wasNight=nn; PENT=nn?[1,6/5,4/3,3/2,9/5]:[1,9/8,5/4,3/2,5/3]; }
  drawSky(L,t); hills(L);
  ctx.save(); ctx.globalAlpha=L*.9; ctx.fillStyle=grainPat; ctx.fillRect(0,0,W,H); ctx.restore();
  drawMap(L,t); drawShadows(L,t);
  for(let k=0;k<timeScale;k++) simulate(dt,t);
  const G=state.grid, vis=visibleCells();   // on ne dessine que les cases à l'écran (la carte est grande)
  if(C<LOD_C) drawLowDetail(G,vis,L);   // vue d'ensemble : une tuile par bâtiment, un trait par tapis
  else {
    const net=flowMode===3?.3:1;   // le jardin seul : lianes, nœuds et filaments presque effacés
    for(const i of vis){ const c=G[i]; if(!c) continue; const {x,y}=cellXY(i); if(!onScreen(x,y,c.t==="h"?2*C:C,c.t==="h"?2*C:C)) continue;
      ctx.globalAlpha="brxuv".includes(c.t)&&c.t.length===1?net:1;
      if(c.t==="b") drawBelt(c,x,y,L,t,i); else if(c.t==="m") drawMachine(c,x,y,L,t);
      else if(c.t==="r") drawSplit(c,x,y,L,t,i); else if(c.t==="x") drawCross(x,y,L,i); else if(c.t==="h"&&c.main) drawHub(x,y,L,t);
      else if(c.t==="u"||c.t==="v") drawTunnel(c,x,y,L,t,i); else if(c.t==="t") drawBouture(c,x,y,L,t,i); else if(c.t==="tb") drawTuber(c,x,y,L,t,i); else if(c.t==="ln") drawLanternCell(c,x,y,L,t,i); }
    ctx.globalAlpha=net; drawBraids(L,t,vis);
    for(const i of vis){ const c=G[i]; if(!c||c.t!=="b"||!c.item) continue; const {x,y}=cellXY(i); if(!onScreen(x,y)) continue;
      if(!c.pipe){ drawVineItem(i,c,x,y,L); continue; }
      const q=beltPos(i,c,x,y,c.item.p), col=hexRgb(ITEMS[c.item.type].c); glow(q.x,q.y,C*.16,col.join(","),.5);   // une goutte qui perle dans la veine
      ctx.fillStyle=rgb(col); ctx.beginPath(); ctx.moveTo(q.x,q.y-C*.09); ctx.quadraticCurveTo(q.x+C*.07,q.y+C*.02,q.x,q.y+C*.06); ctx.quadraticCurveTo(q.x-C*.07,q.y+C*.02,q.x,q.y-C*.09); ctx.fill();
      ctx.fillStyle="rgba(255,255,255,.7)"; ctx.beginPath(); ctx.arc(q.x-C*.02,q.y-C*.01,C*.017,0,7); ctx.fill(); }
    tickMycoPulses(dt*timeScale); drawFoyers(L,t); drawMyco(L,t,vis); ctx.globalAlpha=1; drawAuras(L,t,vis);
    for(const i of vis){ const c=G[i]; if(!c||c.t!=="p") continue; const {x,y}=cellXY(i); if(!onScreen(x,y-C,C,2*C)) continue; drawPlantCell(c,i,x,y,L,t); }
  }
  if(C>=LOD_C){ drawFluxView(L,t,vis); drawFocus(L,t); }
  if(flowMode===2) drawEnvView(L,t);
  const capA=flowMode===3?Math.max(0,Math.min(1,(9000-(performance.now()-flowT))/1500)):0;   // la légende du jardin seul : quelques secondes, puis elle s'efface
  if(capA>0){ ctx.save(); ctx.globalAlpha=capA; ctx.font="italic 13px Georgia,serif"; ctx.textAlign="center"; const tx=W<560?"Jardin seul : le bouton 🌿 rend les lianes":"Jardin seul : les lianes sont estompées. Le bouton 🌿 en haut les fait revenir.", w=ctx.measureText(tx).width+20;
    ctx.fillStyle=L<.5?"rgba(14,24,40,.8)":"rgba(255,250,236,.88)"; ctx.beginPath(); ctx.roundRect(W/2-w/2,H-118,w,24,12); ctx.fill(); ctx.fillStyle=L<.5?"#cfeedd":"#3b2a1c"; ctx.fillText(tx,W/2,H-101); ctx.restore(); }
  drawTree(L,t); drawBiolum(L,t); drawTraces(L,t); drawTrunkSap(L,t); drawGrowths(L,t); drawMotes(L,dt); drawThought(L,t); drawTreeSpeech(L,t);
  drawExpedition(L,t);
  const aim=tool==="explore"&&!snailBusy()?(expAim>=0?expAim:hover):-1;
  if(aim>=0&&state.fog[aim]) drawRevealPreview(aim,L,t);
  if(tool==="move"&&moveFrom>=0){ const a=cellXY(moveFrom); ctx.strokeStyle="#ffd36a"; ctx.lineWidth=3; ctx.setLineDash([6,4]); ctx.strokeRect(a.x+2,a.y+2,C-4,C-4); ctx.setLineDash([]);
    if(hover>=0&&hover!==moveFrom){ const q=cellXY(hover), ok=!placeErr(toolOf(G[moveFrom]),hover); ctx.strokeStyle=ok?"rgba(140,255,170,.9)":"rgba(255,110,110,.9)"; ctx.lineWidth=2; ctx.strokeRect(q.x+2,q.y+2,C-4,C-4); } }
  if(tool==="link"&&linkSrc>=0) drawLinkPreview(G,L);
  if(hover>=0&&!["hand","erase","explore","move","link"].includes(tool)&&!G[hover]){ const {x,y}=cellXY(hover), ok=!placeErr(tool,hover);
    ctx.strokeStyle=ok?"rgba(140,255,170,.9)":"rgba(255,110,110,.9)"; ctx.lineWidth=2; ctx.setLineDash([5,4]); ctx.strokeRect(x+2,y+2,C-4,C-4); ctx.setLineDash([]); }
  else if(hover>=0&&!G[hover]){ const {x,y}=cellXY(hover); ctx.strokeStyle="#fff9"; ctx.lineWidth=2; ctx.strokeRect(x+2,y+2,C-4,C-4); }

  updateFauna(dt,t); drawFauna(L,t);
  drawWeather(L,t,dt);
  updateFx(dt); drawFx(); drawTip();
  miniT+=dt; if(miniT>.4){ miniT=0; drawMini(); }
  { const f=Math.min(1,state.ins/trunkCap()), key=Math.round(f*50)+"|"+(state.grow||[]).length;   // la sève du tronc : une jauge sans chiffre
    if(key!==hudKey){ hudKey=key; $("sapf").style.width=`${Math.round(f*100)}%`; $("title").classList.toggle("growing",!!(state.grow||[]).length); } }
  { const e=state.exp, tx=e?(e.done?"🐌 retour au pied de l'arbre":`🐌 arrive dans ${Math.ceil(e.go-e.t)} s`):""; if(tx!==expTx){ expTx=tx; $("exp").textContent=tx; $("exp").hidden=!tx; } }
  { const w=state.weather, tx=w.kind?WEATHER[w.kind].em:""; if(tx!==wxTx){ wxTx=tx; $("wx").textContent=tx; } }
  { const tx=goalLabel(); if(tx!==orderTx){ orderTx=tx; $("order").innerHTML=tx; $("order").hidden=!tx; } }
  rateT+=dt; if(rateT>1){ rateT=0; refreshTray(); const cut=performance.now()-30000; while(gains.length&&gains[0].t<cut) gains.shift(); }
  saveT+=dt; if(saveT>5){ saveT=0; save(); }
  quipT+=dt; if(quipT>22){ quipT=0; setQuip(); }
}
// la boucle ne doit jamais s'arrêter : l'image suivante est demandée d'abord, et une erreur de dessin est rattrapée
// (sinon une seule exception fige le jeu). Le message s'affiche une fois, pour qu'on puisse en retrouver la cause.
let frameErr="";
function frame(now){
  requestAnimationFrame(frame);
  try{ frameBody(now); }
  catch(e){ for(let k=0;k<40;k++) ctx.restore(); ctx.setTransform(DPR,0,0,DPR,0,0); ctx.globalAlpha=1; ctx.setLineDash([]); last=now;
    const m=(e&&e.message||String(e)).slice(0,140), where=((e&&e.stack)||"").split("\n").slice(1,2).join("").replace(/.*\//,"").replace(/\)$/,"");
    if(m!==frameErr){ frameErr=m; console.error("Image non dessinée :",e); toast(`Petit accroc de dessin, le jeu continue : « ${m} » (${where}).`,9000); } }
}


// ---------- Démarrage ----------
addEventListener("resize",resize); resize();
setTimeScale(timeScale); $("spdbar").onclick=e=>{ const b=e.target.closest("[data-k]"); if(!b) return; const k=+b.dataset.k; if(k===timeScale) return; setTimeScale(k); tone(freq(k===1?0:k===3?4:7),.06,.5,"triangle"); toast(k===1?"Vitesse normale.":`Le temps file ${k===3?"trois":"dix"} fois plus vite.`,1800); };
renderTray(); setQuip(); if(qMode==='econome') setQuality(2);
{ if(oldWorld) toast("Bienvenue au pied de l'Arbre-monde. Touchez-le pour l'écouter. (L'ancienne partie reste rangée dans ce navigateur.)",7000);
  else if(!state.arbreSeen){ toast("Bienvenue au pied de l'Arbre-monde. Touchez-le pour l'écouter.",5000); setTimeout(()=>{ const D=DESIRES[state.wish.n]; if(D) treeSay(D.say,8000); },5500); setTimeout(()=>{ if(guideOn()) treeSay("Pour commencer : posez une pousse 🌱 sur l'herbe qui luit, à mon pied. Au contact de l'herbe, elle deviendra une fleur.",10000); },14500); }
  state.arbreSeen=1; }
requestAnimationFrame(frame);
