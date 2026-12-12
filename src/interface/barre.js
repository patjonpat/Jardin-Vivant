"use strict";
// La barre d'outils et le son.

// barre d'outils : les outils de base sont toujours visibles, les constructions sont rangées par onglet
const DIR_EM=["➡️","⬇️","⬅️","⬆️"];
function setPlaceDir(d){ placeDir=d; const b=$("bDir"); if(b) b.innerHTML=`<img class="ti" src="${toolIcon("dir"+d)}" alt="${DIR_EM[d]}"><small>Sens</small>`; }
const TAB_ICON={plant:"seed:prim"};
const TRAY_TABS=[["plant","🌱","Jardin"]];
let trayTab="plant";
function toolList(){
  const l=[
    {id:"hand",cat:"base",em:"✋",title:"Déplacer la carte et inspecter. Touchez une pousse ou une plante pour savoir où elle en est. Molette ou pincement pour zoomer."},
    {id:"explore",cat:"base",em:"🐌",title:"Explorer : visez une zone de brouillard pour voir ce que l'escargot va révéler, puis envoyez-le."},
    {id:"move",cat:"base",em:"✥",title:"Déplacer : touchez une plante, puis la case où la poser. Ses liaisons la suivent."},
    {id:"erase",cat:"base",em:"🧹",title:"Effacer : une liane se retire d'un bloc, une croissance en cours s'annule. La sève redescend dans le tronc."}];
  if(tool==="link") l.push({id:"undo",cat:"base",em:"↩️",title:"Annuler la dernière liaison (entièrement remboursée). Raccourci : Ctrl+Z.",act:undoAct});
  l.push({id:"seed:prim",cat:"plant",em:SPECIES.prim.em,title:"Pousse primordiale : la seule graine. Plantée dans les racines, elle envoie sa sève à l'arbre ; sur un milieu (terre fertile, quartz, nappe), elle se métamorphose ; nourrie des matières dont l'arbre rêve, elle devient une plante qui assemble."});
  l.push({id:"link",cat:"plant",em:"🌿",title:"Relier : touchez une plante, puis où porter sa récolte (l'arbre, une pousse qui goûte, une plante qui assemble). Une liane pousse toute seule, un ruisseau pour l'eau ; elle enjambe les autres et se ramifie au besoin."});
  if(state.wish.n>=3) l.push({id:"bouture",cat:"plant",em:"🌳",title:"Bouture de l'arbre : plantez-la dans mes racines, à sept pas au moins de moi. Elle reçoit les récoltes comme moi, et mes racines repartent d'elle (moins chères alentour). Chaque bouture coûte 50 % de plus."});
  l.push({id:"meadow",cat:"plant",em:"🌾",title:`Prairie : choisissez une case dans les racines, sur la terre simple ; l'arbre y fait naître une prairie, qui gagne de proche en proche. Sur l'herbe, la pousse devient une plante des prés.`});
  l.push({id:"root",cat:"plant",em:"🌿",title:"Racines : touchez ou glissez à côté des racines de l'arbre pour les étendre. Plus loin de l'arbre, elles demandent plus de sève. Les pousses ne prennent que là où vont les racines."});
  return l;
}
// la rangée d'outils défile à l'horizontale : on garde sa position quand on la reconstruit (choix d'une plante, nouvel outil…),
// sauf en changeant d'onglet, où elle repart du début
let trayScroll={tab:null,x:0};
function renderTray(){
  const tr=$("tray"), list=toolList(); { const old=tr.querySelector(".ttools"); if(old) trayScroll={tab:old.dataset.tab,x:old.scrollLeft}; } tr.innerHTML="";
  const tabs=TRAY_TABS.filter(([k])=>list.some(o=>o.cat===k));
  if(!tabs.some(([k])=>k===trayTab)) trayTab=tabs.length?tabs[0][0]:"plant";
  const row1=document.createElement("div"); row1.className="ttabs";
  tabs.forEach(([k,em,name])=>{ const b=document.createElement("button"); b.dataset.tab=k; const u=toolIcon(TAB_ICON[k]); b.innerHTML=`${u?`<img class="ti" src="${u}" alt="${em}">`:em} <span class="lb">${name}</span>`;
    if(k===trayTab) b.classList.add("on"); b.onclick=()=>{ trayTab=k; renderTray(); }; row1.appendChild(b); });
  const row2=document.createElement("div"); row2.className="ttools"; row2.dataset.tab=trayTab;
  requestAnimationFrame(()=>{ if(trayScroll.tab===trayTab) row2.scrollLeft=trayScroll.x; });
  const toolName=o=>o.title.split(/ : |\. /)[0];   // le nom seul (« Relier », « Foreuse »…) ; le détail vient au second toucher
  const ico=o=>{ const u=toolIcon(o.id==="link"?"liane":o.id); return u?`<img class="ti" src="${u}" alt="${o.em}">`:o.em; };   // vignette peinte, l'emoji en secours
  const mk=o=>{ const b=document.createElement("button"); b.dataset.id=o.id; b.title=o.title; b.innerHTML=`${ico(o)}<small>&nbsp;</small>`;
    if(o.id===tool) b.classList.add("sel");
    b.onclick=o.act?()=>{ initAudio(); o.act(); }:()=>{ initAudio();
      if(tool===o.id){ toast(o.title,6000); return; }   // l'outil déjà choisi : un second toucher donne son mode d'emploi complet
      tool=o.id; expAim=-1; placeAim=-1; linkPend=null; tunnelStart=-1; moveFrom=-1; linkSrc=-1; renderTray(); toast(toolName(o),1400); }; return b; };
  // actions (main, déplacer, tourner, effacer, explorer, sens) : colonne fixe sur le bord droit
  const act=$("actions"); act.innerHTML="";
  list.filter(o=>o.cat==="base").forEach(o=>act.appendChild(mk(o)));
  // constructions de l'onglet choisi : en bas, sur une ligne qui défile si besoin
  list.filter(o=>o.cat===trayTab).forEach(o=>row2.appendChild(mk(o)));
  // sens de pose des tapis et des sorties, choisi à l'avance
  const bd=document.createElement("button"); bd.id="bDir"; bd.title="Sens de pose des tapis et des sorties. Touchez pour tourner (ou touche R).";
  bd.innerHTML=`<img class="ti" src="${toolIcon("dir"+placeDir)}" alt="${DIR_EM[placeDir]}"><small>Sens</small>`; bd.onclick=()=>{ initAudio(); setPlaceDir((placeDir+1)%4); tone(freq(1),.05,.3,"triangle"); };
  if(tool==="link"&&linkPend){ const ba=document.createElement("button"); ba.title="Proposer un autre chemin"; ba.innerHTML=`<span style="font-size:24px">↺</span><small>Autre</small>`;   // un autre chemin pour la liane en aperçu
    ba.onclick=()=>{ initAudio(); otherPath(); }; act.appendChild(ba); }   // les liaisons choisissent leur sens toutes seules
  if(tabs.length>1) tr.appendChild(row1); tr.appendChild(row2);
  refreshTray();
}
const refreshTray=()=>document.querySelectorAll("#tray button[data-id], #actions button[data-id]").forEach(b=>{
  const sm=b.querySelector("small"); if(sm) sm.innerHTML="&nbsp;";   // plus de prix : chaque geste pousse au rythme de la sève
});
function toggleSound(){ initAudio(); muted=!muted; if(master) master.gain.value=muted?0:.5; try{ localStorage.setItem("jardin-muet",muted?"1":""); }catch(e){} }
$("bFit").onclick=()=>fitCam();
