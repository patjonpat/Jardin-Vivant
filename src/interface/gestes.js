"use strict";
// Les gestes : souris, tactile, pincement, toucher une case (inspect, action), relier deux plantes, infobulles.

// ---------- Interactions ----------
const $=id=>document.getElementById(id);
let toastTm, hover=-1, down=false, lastIdx=-1, lastDir=0;
// ---------- Dessins dans l'interface ----------
// Ressources, plantes et recherches s'affichent avec les dessins du jeu (pastilles de dessin/icones.js, vignettes de toolIcon),
// l'emoji restant le texte de secours (alt). Les toasts et les infobulles du canvas, qui sont du texte, gardent les emojis.
const ICO_URL={};
const icoImg=(u,alt,cls="ie")=>u?`<img class="${cls}" src="${u}" alt="${alt}">`:alt;
const iem=k=>{ if(!ITEMS[k]) return ""; try{ return icoImg(ICO_URL[k]||(ICO_URL[k]=itemIcon(k).toDataURL()),ITEMS[k].em).replace("<img",`<img data-it="${k}"`); }catch(e){ return ITEMS[k].em; } };   // data-it : touchez-la pour sa fiche
const sem=k=>SPECIES[k]?icoImg(toolIcon("seed:"+k),SPECIES[k].em):"";
const bem=id=>icoImg(toolIcon(id),"");
const fmtInH=o=>Object.entries(o).map(([k,n])=>`${n} ${iem(k)}`).join(" + ");
function toast(msg,ms=3200){ const e=$("toast"); e.textContent=msg; e.classList.add("show"); clearTimeout(toastTm); toastTm=setTimeout(()=>e.classList.remove("show"),ms); }
function setQuip(){ const Q=QUIPS_ARBRE; $("quip").textContent=Q[Math.floor(Math.random()*Q.length)]; }
function placeErr(tl,i){
  if(state.fog[i]) return "Zone inexplorée : envoyez d'abord l'escargot 🐌 avec l'outil Explorer.";
  if(state.grid[i]) return "Cette case est occupée.";
  const tr=state.terrain[i];
  if(tl==="seed:prim"){
    if(!rootAt(i)) return "La pousse ne prend que là où vont les racines de l'arbre : étendez-les d'abord (outil 🌿 Racines).";
    if(tr&&!FORMS[tr]) return BLOCK_T[tr]||`Sur ce ${TERRAIN[tr].toLowerCase()}, la pousse ne saurait pas quoi devenir. Plantez-la sur la terre simple, la terre fertile, le quartz ou une nappe.`;
    return ""; }
  if(BLOCK_T[tr]) return BLOCK_T[tr];
  if(tl.startsWith("seed:")){ const S=SPECIES[tl.slice(5)], on=(S&&S.grow&&S.grow.on)||[];   // une plante formée se déplace sur une autre case de son milieu, dans les racines
    if(!S||!S.form) return "Seule la pousse primordiale se plante : elle prend ensuite la forme de son milieu.";
    if(!rootAt(i)) return "Elle ne reprend que là où vont les racines de l'arbre.";
    if(!on.includes(tr)&&!on.includes(formKey(i))) return `${S.name} ne vit que sur ${on.map(t=>TERRAIN[t].toLowerCase()).join(" ou ")}.`;
    return formLives(tl.slice(5),i)?"":`${S.name} ne pourrait pas vivre ici : ${luxOf(tl.slice(5)).live[0]>expo(i)?"trop sombre":"trop clair"} pour elle.`; }
  return "";
}
const ptrs=new Map(); let pinch=null, pan=null, ptrType="mouse", expAim=-1, placeAim=-1, placeDir=0, tunnelStart=-1;
// bâtiments à zone : au doigt, un premier toucher montre la zone, le second pose
const ZONE_TOOLS=new Set();
cv.addEventListener("contextmenu",e=>e.preventDefault());
cv.addEventListener("wheel",e=>{ e.preventDefault(); zoomAt(e.clientX,e.clientY,e.deltaY<0?1.12:1/1.12); },{passive:false});
cv.addEventListener("pointerdown",e=>{
  initAudio(); if(AC&&AC.state==="suspended") AC.resume();
  try{ cv.setPointerCapture(e.pointerId); }catch(_){}
  ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY}); ptrType=e.pointerType||"mouse";
  if(ptrs.size===2){ down=false; pan=null; const [a,b]=[...ptrs.values()]; pinch={d:Math.hypot(a.x-b.x,a.y-b.y)||1,cx:(a.x+b.x)/2,cy:(a.y+b.y)/2}; return; }
  if(ptrs.size>2) return;
  const px=e.clientX, py=e.clientY; pointer.x=px; pointer.y=py;
  { const s=shooting.find(s=>Math.hypot(px-s.x,py-s.y)<38); if(s){ s.caught=true; addIns(15); burst(px,py,"255,250,210",14); arpeggio([7,9,12]);
      toast(["Vœu exaucé : que les lianes ne s'emmêlent jamais. Un peu de sève monte.","Vœu exaucé : une pousse de plus, juste une. Un peu de sève monte.","Vœu exaucé : que l'escargot trouve la mer. Un peu de sève monte.","Vœu exaucé : un jardin qui chante juste. Un peu de sève monte."][Math.floor(Math.random()*4)],3500); return; } }
  if(!snailBusy()&&Math.hypot(px-snail.x*W,py-(GY-4))<34*S){
    tone(freq(-3),.15,1.5); burst(px,py,"255,220,180",8);
    toast(["Escargot : « Je ne suis pas en retard, j'arrive à l'heure de mon choix. »","Escargot : « Un jardin, c'est une forêt qui a pris son temps. »","Escargot : « Le secret ? Ne rien précipiter. Surtout pas cette phrase. »","Escargot : « Un jour, j'explorerai la carte. Un jour. »"][Math.floor(Math.random()*4)]);
    return;
  }
  const i=cellAt(px,py);
  // seuls le tapis à la main, la gomme et la terraformation construisent en glissant ; ailleurs, glisser déplace la carte
  // et un simple toucher (sans glisser) agit
  const dragTool=tool==="belt"||tool==="erase"||tool==="root"||tool.startsWith("tf_");
  if(!dragTool||e.button===1||e.button===2||i<0){ pan={x:px,y:py,gx:GX,gy:GY,moved:false,btn:e.button,tap:tool!=="hand"}; return; }
  down=true; lastIdx=i; hover=i; action(i,-1);
});
cv.addEventListener("pointermove",e=>{
  if(ptrs.has(e.pointerId)) ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  pointer.x=e.clientX; pointer.y=e.clientY;
  if(pinch&&ptrs.size>=2){ const [a,b]=[...ptrs.values()], d=Math.hypot(a.x-b.x,a.y-b.y)||1, cx=(a.x+b.x)/2, cy=(a.y+b.y)/2;
    GX+=cx-pinch.cx; GY+=cy-pinch.cy; zoomAt(cx,cy,d/pinch.d); pinch={d,cx,cy}; return; }
  if(pan){ const dx=e.clientX-pan.x, dy=e.clientY-pan.y; if(Math.hypot(dx,dy)>6) pan.moved=true; if(pan.moved){ GX=pan.gx+dx; GY=pan.gy+dy; clampCam(); } return; }
  hover=cellAt(e.clientX,e.clientY);
  if(down&&(tool==="belt"||tool==="erase"||tool==="root"||tool.startsWith("tf_"))){ const i=hover; if(i>=0&&i!==lastIdx){ action(i,lastIdx); lastIdx=i; } }
});
function endPtr(e){
  ptrs.delete(e.pointerId);
  if(ptrs.size<2) pinch=null;
  if(pan&&!pan.moved&&pan.btn===0){ const i=cellAt(e.clientX,e.clientY); if(i>=0){ hover=i; if(pan.tap) action(i,-1); else inspect(i); } }
  if(ptrs.size===0){ pan=null; down=false; lastIdx=-1; }
}
cv.addEventListener("pointerup",endPtr); cv.addEventListener("pointercancel",endPtr);
cv.addEventListener("pointerleave",()=>{ if(!ptrs.size){ pointer.x=pointer.y=-999; hover=-1; } });
addEventListener("keydown",e=>{
  const k=e.key, s=C*2;
  if(k==="ArrowLeft") GX+=s; else if(k==="ArrowRight") GX-=s; else if(k==="ArrowUp") GY+=s; else if(k==="ArrowDown") GY-=s;
  else if(k==="+"||k==="=") zoomAt(W/2,H/2,1.15); else if(k==="-") zoomAt(W/2,H/2,1/1.15);
  else if(k==="Escape"){ tool="hand"; linkSrc=-1; renderTray(); return; }
  else if((e.ctrlKey||e.metaKey)&&(k==="z"||k==="Z")){ undoAct(); return; }
  else if(k==="r"||k==="R"){ const c=hover>=0?state.grid[hover]:null;
    if(c&&(OUT_T.has(c.t)||c.t==="f")) c.o=((c.o||0)+1)%4; else if(c&&c.t==="b") c.d=(c.d+1)%4; else setPlaceDir((placeDir+1)%4);
    tone(freq(1),.05,.3,"triangle"); return; }
  else return;
  clampCam();
});
function waterOrHarvest(c,i){
  const p=cellXY(i), cx=p.x+C/2, cy=p.y+C/2;
  ripple(cx,cy,"150,210,255"); tone(freq(SPECIES[c.sp].note),.14,2.2,"triangle");
  if(c.g<1){ c.g=Math.min(1,c.g+.12); c.wet=5; burst(cx,cy,"150,210,255",6,false); }
  else { const now=performance.now(); if(now>(c.hv||0)){ c.hv=now+3000; addIns(ITEMS[MAKES[c.sp][0]].v,i); burst(cx,cy,"255,240,170",6); } }
}
function inspect(i){
  const c=state.grid[i]; if(!c){ focus=null; if(!state.fog[i]) toast(envTxt(envAt(i))+".",3000); return; }   // le sol se dit en mots
  { const rb=relayAt(i); if(rb&&relayLink(rb.id)){ const p=cellXY(i); burst(p.x+C/2,p.y+C/2,"220,255,235",14); ripple(p.x+C/2,p.y+C*.8,"220,255,235"); arpeggio([12,7,4,0]); relayT=-9;
      toast("La liane se fane : le mycélium prend le relais, sous la terre. Sa sève redescend dans le tronc.",4500); save(); return; } }
  if(c.t==="p"||c.t==="m"||c.t==="tb"||c.t==="t") setFocus(i);   // ses liens en lumière, le reste estompé
  if(arbreInspect(c,i)) return;
  if(c.t==="p") waterOrHarvest(c,i);
  else if(c.t==="u"||c.t==="v") toast(`Passage souterrain (${c.t==="u"?"entrée":"sortie"}) : ${tunnelLen(c.t==="u"?i:c.link,c.t==="u"?c:state.grid[c.link])} cases. Effacer un bout retire les deux.`,3500);
}
function action(i,prev){
  const c=state.grid[i], p=cellXY(i), cx=p.x+C/2, cy=p.y+C/2;
  if(tool==="explore"){
    if(prev>=0) return;
    if(ptrType==="touch"&&expAim!==i&&state.fog[i]&&!snailBusy()){ expAim=i; hover=i; toast("Zone en surbrillance : c'est ce que l'escargot va révéler. Touchez à nouveau pour l'envoyer.",4000); return; }
    expAim=-1;
    const err=startExpedition(i);
    if(err){ toast(err); return; }
    tone(freq(-3),.12,1.5,"triangle"); toast(`🐌 L'escargot part explorer. Arrivée dans ${Math.ceil(expStarted.go)} s.`,3500); refreshTray(); save(); return;
  }
  if(tool==="link"){ if(prev<0) linkTap(i); return; }
  if(tool==="bouture"){ if(prev>=0) return; const e=growAt(i)?"Quelque chose pousse déjà ici.":boutureErr(i); if(e){ toast(e,3500); return; }
    startGrowth("bouture",i,priceOf("bouture")); ripple(cx,cy,"120,240,255"); tone(freq(7),.08,1,"sine"); toast("Une bouture de l'arbre va prendre ici, au rythme de la sève.",3500); save(); return; }
  if(tool==="meadow"){ if(prev>=0) return; const err=growAt(i)?"Quelque chose pousse déjà ici.":meadowErr(i,true); if(err){ toast(err,3500); return; }
    startGrowth("meadow",i,meadowPriceNext()); ripple(cx,cy,"160,230,140"); tone(freq(4),.06,.8,"sine"); toast("Une prairie va naître ici, au rythme de la sève.",2500); save(); return; }
  if(tool==="root"){ const err=rootErr(i); if(err){ if(prev<0) toast(err,3000); return; }
    startGrowth("root",i,rootPrice(i)); tone(freq(-5+(rootDist(i)%5)),.04,.5,"triangle"); save(); return; }
  if(c&&c.t==="h"){ if(prev<0) inspect(i); return; }
  if(tool==="move"){ if(prev<0) moveAction(i); return; }
  if(tool==="erase"&&prev<0&&!c&&(growAt(i)||growLinkAt(i))){ cancelGrowth(growAt(i)||growLinkAt(i)); burst(cx,cy,"140,100,70",6,false); tone(freq(-3),.08,.6,"triangle"); toast("Croissance annulée : sa sève redescend dans le tronc.",2500); save(); return; }
  if(tool==="erase"){
    if(c&&c.L){ const cost=removeLink(c.L), ref=Math.floor(cost/2); if(ref) addIns(ref,i);   // une liaison s'efface d'un bloc
      burst(cx,cy,"140,100,70",12,false); tone(freq(-3),.1,.7,"triangle"); toast("Liane retirée : un peu de sève redescend dans le tronc.",2500); refreshTray(); save(); return; }
    if(c){ const cost=costOf(c); state.grid[i]=null; if(c.t==="u"||c.t==="v") state.grid[c.link]=null; healMerges(); burst(cx,cy,"140,100,70",8,false); tone(freq(-2),.08,.5,"triangle");
      const ref=Math.floor(cost/2); if(ref) addIns(ref,i); }
    return;
  }
  if(c){ if(prev<0) inspect(i); return; }
  if(tool==="hand") return;
  if(!toolList().some(o=>o.id===tool)) return;
  placeAim=-1;
  const why=placeErr(tool,i); if(why){ toast(why); return; }
  if(tool==="seed:prim"){ if(growAt(i)){ toast("Quelque chose pousse déjà ici."); return; }
    startGrowth("seed",i,priceOf(tool)); tone(freq(-5),.06,.8,"sine"); ripple(cx,cy+C*.3,"160,255,200"); }
  refreshTray(); save();
}
// une croissance s'achève (regles/arbre.js, growDone) : on la fête, ou l'on dit pourquoi elle n'a pas pu prendre
function grew(g,err){
  if(err){ toast(err,4000); return; }
  const p=g.i!=null&&g.i>=0?cellXY(g.i):null, cx=p?p.x+C/2:0, cy=p?p.y+C/2:0;
  if(g.k==="root"){ rootBorn[g.i]=performance.now(); burst(cx,cy+C*.2,"150,105,60",6,false); tone(freq(-5+(rootDist(g.i)%5)),.07,.7,"triangle"); }
  else if(g.k==="meadow"){ ripple(cx,cy,"160,230,140"); arpeggio([0,4,7]); toast("L'arbre fait naître une prairie : l'herbe va gagner de proche en proche.",3000); }
  else if(g.k==="bouture"){ RG=null; ripple(cx,cy,"120,240,255"); arpeggio([0,7,12]); toast(`Une bouture prend racine : autour d'elle naîtra un foyer, une communauté de plantes qui apprivoise son milieu. Dans son cercle, le mycélium relie toutes les plantes, et ce qui pousse puise d'abord dans sa sève. Ses racines repartent d'ici. Elle souhaite : « ${FOYER_WISH[0].say} »`,9000); }
  else if(g.k==="seed"){ const pc=state.grid[g.i], k=pc&&pc.meta&&pc.meta.k, known=k&&state.forms[k];
    toast(k?(known?`La pousse sent ${TERRAIN[k].toLowerCase()} : elle se souvient, et deviendra vite ${SPECIES[known].name} (ou l'autre forme, si vous préférez).`
        :`La pousse sent ${TERRAIN[k].toLowerCase()} : elle va se métamorphoser. Vous choisirez sa forme.`)
      :formKey(g.i)==="fertile"?"Une pousse sur la prairie : elle reste pousse, et sa sève file à l'arbre. Quand vous voudrez, touchez-la : elle peut devenir Lumifleur ou Clochette.":"Une pousse sur la terre simple : sa sève file à l'arbre par les racines. Reliez-lui des matières (🔗) : elle les goûtera.",5000);
    ripple(cx,cy+C*.3,"160,255,200"); burst(cx,cy+C*.3,"120,200,120",8); tone(freq(-5),.1,1.2,"sine"); }
  else if(g.k==="link"){ const plan=g.plan; arpeggio([0,4,7]);
    plan.belts.forEach((b,k)=>setTimeout(()=>{ const q=cellXY(b.i); burst(q.x+C/2,q.y+C/2,"150,220,120",3,false); },k*30));
    const nb=plan.bridges.length, pipe=isLiquid(plan.item);
    toast(plan.cost?`🌿 ${pipe?"Un ruisseau coule":"Une liane a poussé"} sur ${plan.belts.length} case${plan.belts.length>1?"s":""}${nb?`, en enjambant ${nb} autre${nb>1?"s":""}`:""}.`
      :plan.merged?"🌿 La récolte rejoint directement la liane voisine.":"🌿 Ils se touchent : la récolte passe directement.",3500); }
  renderTray(); save();
}
// ---------- Liaisons ----------
// premier toucher : le départ (une production) ; second toucher : la destination. Le chemin est tracé par planLink (regles/liaisons.js).
let linkSrc=-1, linkPrev=null, linkPend=null, linkAvoid=null;   // linkAvoid : les chemins déjà proposés, à éviter pour en proposer un autre   // linkPend : chemin montré en aperçu, posé au toucher suivant sur la même destination
function linkTap(i){
  const c=state.grid[i];
  if(linkSrc>=0&&!linkStartOk(state.grid[linkSrc])) linkSrc=-1;
  if(linkSrc<0){
    if(c&&c.t==="p"&&c.sp==="prim"&&(c.meta||c.choose||c.g<1)){ toast(c.g<1?"La pousse s'enracine encore : reliez-la quand elle aura grandi.":"La pousse se transforme : reliez-la quand elle aura pris sa forme.",4000); return; }
    if(linkStartOk(c)&&!state.tech.ruisseau&&isLiquid(linkItem(i))){ toast("L'arbre ne sait pas encore faire couler l'eau : il a d'abord soif.",4000); return; }
    if(linkStartOk(c)){ linkSrc=i; tone(freq(4),.08,.6,"triangle"); toast("Départ choisi. Touchez maintenant où porter sa récolte : l'arbre, une pousse, une plante qui assemble.",3500); }
    else toast(c?"Ce bâtiment n'envoie rien. Touchez d'abord un départ : plante, extracteur, machine ou réserve.":"Touchez d'abord un départ (plante, extracteur, machine, réserve…), puis sa destination.",4000);
    return;
  }
  if(i===linkSrc){ linkSrc=-1; linkPend=null; toast("Départ abandonné.",2000); return; }
  const S=state.grid[linkSrc];
  if(!linkDstOk(c)){
    if(linkStartOk(c)){ linkSrc=i; tone(freq(4),.08,.6,"triangle"); toast("Nouveau départ choisi. Touchez sa destination.",3000); }
    else toast("Rien ici ne peut recevoir cette récolte. Visez l'arbre, une pousse sur la terre simple, ou une plante qui assemble.",3500);
    return;
  }
  if(!(linkPend&&linkPend.a===linkSrc&&linkPend.b===i)){   // d'abord l'aperçu du chemin, puis on confirme
    linkAvoid=null; const pl=planLink(linkSrc,i); if(pl.err){ linkPend=null; toast(pl.err,4500); return; }
    linkPend={a:linkSrc,b:i}; hover=i; linkPrev=null; tone(freq(2),.06,.5,"triangle");
    const n=pl.belts.length, nb=pl.bridges.length, pipe=isLiquid(pl.item);
    toast(pl.cost?`Le chemin en pointillés : ${n} case${n>1?"s":""}. Touchez à nouveau pour qu'il pousse avec la sève, ou ↺ pour un autre chemin.`:"Ils se touchent : touchez à nouveau pour relier.",5000); renderTray(); return;
    return; }
  linkPend=null;
  const a=linkSrc, plan=planLink(a,i,linkAvoid); if(plan.err){ toast(plan.err,4500); return; }
  linkSrc=-1; linkPrev=null;
  if(!plan.cost){ const err=buildLink(a,plan); linkAvoid=null; if(err){ toast(err,4500); return; } grew({k:"link",plan},""); renderTray(); save(); return; }   // elles se touchent : rien à faire pousser
  startGrowth("link",a,plan.cost,{a,b:i,avoid:linkAvoid?[...linkAvoid]:null,cells:plan.belts.map(o=>o.i).concat((plan.bridges||[]).map(o=>o.i))}); linkAvoid=null;
  tone(freq(2),.06,.6,"triangle"); toast("La liane va pousser le long des pointillés, au rythme de la sève.",3000);
  renderTray(); save();
}
// un autre chemin : on évite les cases du chemin proposé (et des précédents), et on recalcule
function otherPath(){ if(!linkPend) return; const cur=planLink(linkPend.a,linkPend.b,linkAvoid); if(cur.err) return;
  linkAvoid=linkAvoid||new Set(); (cur.belts||[]).forEach(b=>linkAvoid.add(b.i));
  let nx=planLink(linkPend.a,linkPend.b,linkAvoid);
  if(nx.err||(nx.belts||[]).every(b=>cur.belts.some(c=>c.i===b.i))){ linkAvoid=null; nx=planLink(linkPend.a,linkPend.b); toast("Il n'y a guère d'autre chemin : retour au premier.",3000); }
  else toast(`Autre chemin : ${nx.belts.length} case${nx.belts.length>1?"s":""}. Touchez la destination pour le faire pousser.`,4000);
  linkPrev=null; tone(freq(3),.06,.5,"triangle"); }
function undoAct(){
  const err=undoLink(); if(err){ toast(err,2500); return; }
  tone(freq(-2),.08,.6,"triangle"); toast("↩️ Liaison annulée, entièrement remboursée.",2500); renderTray(); save();
}
// coupe un texte en lignes d'au plus n caractères, sans couper les mots
function wrapText(s,n){ const out=[]; let cur=""; s.split(" ").forEach(w=>{ if((cur+" "+w).trim().length>n){ out.push(cur); cur=w; } else cur=(cur+" "+w).trim(); }); if(cur) out.push(cur); return out; }
// ce qu'on peut faire d'une case de terrain (une ligne d'aide, jamais vide)
function terrainHint(tr){
  if(FORMS[tr]) return "Une pousse posée ici s'y métamorphose";
  if(BLOCK_T[tr]){ const a=(BLOCK_T[tr].split(" : ")[1]||BLOCK_T[tr]).split(". ")[0].replace(/\.$/,""); return a.charAt(0).toUpperCase()+a.slice(1); }
  return "";
}
function drawTip(){
  if(hover<0) return; const c=state.grid[hover], tr=state.terrain[hover], lines=[];
  if(state.fog[hover]){ if(tool!=="explore") return; const h=hubCenter(), d=Math.hypot(hover%COLS+.5-h.c,Math.floor(hover/COLS)+.5-h.r);
    lines.push("Zone inexplorée",snailBusy()?"L'escargot est déjà en route":`Expédition : arrivée en ${Math.ceil(d*expSecsPerCell())} s`); }
  else if(!c&&!tr){ const bi=biomeOf(hover); if(!bi) return; lines.push(`${BIOMES[bi].em} ${BIOMES[bi].name}`,...wrapText(BIOMES[bi].d,46)); }
  else if(!c){ const bi=biomeOf(hover); if(bi) lines.push(`${BIOMES[bi].em} ${BIOMES[bi].name}`); lines.push(TERRAIN[tr]||tr); const h=terrainHint(tr); if(h) lines.push(h); lines.push(envTxt(envAt(hover))); }
  if(!c&&!state.fog[hover]){ const fk=formKey(hover); if(fk==="ombre"&&!tr) lines.push(shadeAt(hover)===2?"Nuit noire : le jour n'entre jamais ici":"Sol d'ombre : une pousse posée ici peut devenir lanterne"); else if(fk==="puits") lines.push("Puits de lumière : le plein jour tombe ici, au milieu du noir"); }
  else if(arbreTip(c,hover,lines)){}
  else if(c.t==="x") lines.push("Pont","Deux lianes s'y croisent sans se mélanger");
  else if(c.t==="u"||c.t==="v") lines.push("Passage souterrain");
  else return;
  if(c&&c.miss) lines.push(...wrapText(`${c.miss.map(k=>ENV_MISS[k]).join(", ").replace(/^./,m=>m.toUpperCase())} : elle travaille au ralenti`,46));   // son milieu ne lui convient pas
  ctx.font="13px Georgia,serif"; const w=Math.max(...lines.map(l=>ctx.measureText(l).width))+20, h=lines.length*18+12;
  const p=cellXY(hover); let x=Math.min(W-w-6,Math.max(6,p.x+C/2-w/2)), y=p.y-h-6; if(y<92) y=p.y+C+6;
  ctx.fillStyle="rgba(255,250,236,.95)"; ctx.beginPath(); ctx.roundRect(x,y,w,h,8); ctx.fill();
  ctx.fillStyle="#2b3a33"; ctx.textAlign="left"; lines.forEach((l,i)=>{ ctx.font=(i?"13px":"bold 13px")+" Georgia,serif"; ctx.fillText(l,x+10,y+18+i*18); });
}
