"use strict";
// Les fenêtres (openCard), les emojis remplacés par les dessins du jeu, la fiche d'une matière.

// ---------- Fenêtres ----------
// Emojis restés dans les textes des fenêtres (descriptions, conseils…) : chacun prend le dessin du jeu qui lui correspond
// (ressource, plante, bâtiment, recherche). On ne touche qu'aux nœuds de texte, jamais aux attributs.
let EMO=null;
const emoKey=e=>e.replace(/\uFE0F/g,"");
function emoMap(){
  if(EMO) return EMO; EMO={}; const put=(e,html)=>{ if(!e) return; const k=emoKey(e); if(!(k in EMO)) EMO[k]=()=>html(); };
  Object.keys(ITEMS).forEach(k=>put(ITEMS[k].em,()=>iem(k)));
  Object.keys(SPECIES).forEach(k=>put(SPECIES[k].em,()=>sem(k)));
  try{ toolList().forEach(o=>{ if(!o.id.startsWith("seed:")) put(o.em,()=>bem(o.id)); }); }catch(e){}
  Object.entries({"🔗":"link","🐌":"explore","🧹":"erase","✋":"hand","🌾":"meadow"}).forEach(([e,id])=>put(e,()=>bem(id)));
  return EMO;
}
const EMO_RE=/\p{Extended_Pictographic}\uFE0F?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*/gu;
function paintEmojis(root){
  const map=emoMap(), w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT), nodes=[];
  for(let n=w.nextNode();n;n=w.nextNode()) if(EMO_RE.test(n.nodeValue)){ EMO_RE.lastIndex=0; nodes.push(n); }
  for(const n of nodes){ const t=n.nodeValue, frag=document.createDocumentFragment(); let last=0, hit=false;
    t.replace(EMO_RE,(m,off)=>{ const f=map[emoKey(m)]; if(!f) return m; const html=f(); if(!html||!html.startsWith("<img")) return m;
      frag.append(t.slice(last,off)); const tmp=document.createElement("span"); tmp.innerHTML=html; frag.append(...tmp.childNodes); last=off+m.length; hit=true; return m; });
    if(hit){ frag.append(t.slice(last)); n.replaceWith(frag); } }
}
const openCard=(html,wide,lab)=>{ $("card").dataset.lab=lab?"1":""; $("card").classList.toggle("wide",!!wide); $("card").innerHTML=html; paintEmojis($("card")); $("modal").classList.add("open"); };
const closeCard=()=>{ $("modal").classList.remove("open"); delete $("modal").dataset.lock; };
let moveFrom=-1;
// outil de pose correspondant à un bâtiment (pour vérifier le terrain à l'arrivée)
const toolOf=c=>c.t==="p"?"seed:"+c.sp:c.t==="ln"?"seed:lan":({t:"bouture",m:"seed:prim",r:"split",x:"cross",b:"belt"})[c.t]||c.t;
function moveAction(i){
  const c=state.grid[i];
  if(moveFrom<0){
    if(!c) return;
    if(c.t==="h"){ toast("L'arbre ne se déplace pas : c'est lui qui tient tout ensemble."); return; }
    if(c.t==="u"||c.t==="v"){ toast("Un passage souterrain ne se déplace pas."); return; }
    moveFrom=i; tone(freq(2),.06,.4,"triangle"); toast("Touchez la case où le poser. Touchez-le à nouveau pour annuler.",3500); return;
  }
  if(i===moveFrom){ moveFrom=-1; toast("Déplacement annulé."); return; }
  const m=state.grid[moveFrom], why=placeErr(toolOf(m),i);
  if(why){ toast(why); return; }
  state.grid[i]=m; state.grid[moveFrom]=null; remapRefs(moveFrom,i); moveFrom=-1;
  if(m.t==="b"&&m.item) m.item.p=0;
  if(m.t==="b") hookProducers(i);
  const p=cellXY(i); ripple(p.x+C/2,p.y+C/2,"200,220,255"); tone(freq(4),.08,.6,"triangle"); save();
}
$("exp").onclick=()=>{ const e=state.exp; if(!e) return; toast(e.done?"🐌 L'escargot rentre au pied de l'arbre, en prenant son temps.":`🐌 L'escargot est en route. Arrivée dans ${Math.ceil(e.go-e.t)} s.`); };
// libellé court de l'objectif en cours (étiquette en haut à gauche)
function goalLabel(){ const D=DESIRES[state.wish.n]; return D?`🌳 ${D.t}`:"🌳 En fleurs"; }
$("order").onclick=()=>openArbre();

// d'où vient une ressource : les plantes qui la donnent, les plantes qui l'assemblent
function resSources(k){
  const src=[];
  Object.keys(MAKES).filter(sp=>MAKES[sp][0]===k&&state.disc.includes(sp)).forEach(sp=>src.push([sem(sp),SPECIES[sp].name,`${periodOf(sp).toFixed(1)} s`]));
  madeBy(k).filter(r=>ASM_PLANT[r]).forEach(r=>src.push([sem("prim"),`${ASM_PLANT[r].n} : ${fmtInH(MREC[r].in)}`,`${craftTime(r).toFixed(1)} s`]));
  return src;
}
function resCard(k){
  const I=ITEMS[k], src=resSources(k), uses=[...new Set(Object.keys(MREC).filter(r=>MREC[r].in[k]&&ASM_PLANT[r]).map(recOut))];
  return `<div class="rcard"><div class="rtop"><span class="em">${iem(k)}</span><b>${I.name}</b></div>`+
    `<div class="rrow"><small>Obtenue par</small>${src.length?src.map(([e,t,d])=>`<div class="rl"><span>${e} ${t}</span><b>${d}</b></div>`).join(""):"<div class=rl><i>—</i></div>"}</div>`+
    (uses.length?`<div class="rrow"><small>Sert à assembler</small><div class="rl wrap">${uses.map(r=>`<span>${iem(r)} ${ITEMS[r].name}</span>`).join("")}</div></div>`:"")+`</div>`;
}
// fiche éclair d'une ressource : touchez son dessin dans une fenêtre (hors bouton) pour savoir d'où elle vient et à quoi elle sert
function resPop(k){
  let p=$("rpop"); if(!p){ p=document.createElement("div"); p.id="rpop"; }
  p.innerHTML=`<button class="rpx" data-act="rpclose" title="Fermer">✕</button>`+resCard(k); $("card").appendChild(p); paintEmojis(p);
}
$("card").addEventListener("click",e=>{
  const ri=e.target.closest("img[data-it]");
  if(ri&&!ri.closest("[data-act]")&&ITEMS[ri.dataset.it]){ resPop(ri.dataset.it); tone(freq(4),.05,.4,"sine"); return; }
  if(!e.target.closest("#rpop")&&$("rpop")) $("rpop").remove();
  const t=e.target.closest("[data-act]"); if(!t) return;
  if(t.dataset.act==="rpclose"){ $("rpop")&&$("rpop").remove(); return; }
  const a=t.dataset.act, d=t.dataset;
  if(a==="close") closeCard();
  else if(a==="become"){ const i=+d.id; if(becomeStart(i,d.r)){ closeCard(); const p=cellXY(i); ripple(p.x+C/2,p.y+C/2,"255,230,250"); arpeggio([0,4,7]); toast(d.r.startsWith("sp:")?`La pousse devient ${SPECIES[d.r.slice(3)].name}.`:`La pousse commence à devenir ${ASM_PLANT[d.r].n}.`,3500); save(); } }
  else if(a==="form"&&d.sp==="prim"){ if(chooseForm(+d.id,"prim")){ closeCard(); toast("Elle reste pousse. Reliez-lui des matières : si l'arbre en rêve, elle deviendra la plante qui les assemble.",5500); save(); } }
  else if(a==="form"){ const i=+d.id; if(chooseForm(i,d.sp)){ closeCard(); const p=cellXY(i); burst(p.x+C/2,p.y+C/2,"200,255,200",16); ripple(p.x+C/2,p.y+C/2,"200,255,200"); arpeggio([0,4,7,12]);
      const it=MAKES[d.sp][0]; toast(`${SPECIES[d.sp].name} est née. Elle donne ${ITEMS[it].em} ${ITEMS[it].name} : reliez-la (🔗) à l'arbre, ou à une pousse qui goûte.`,6000); renderTray(); save(); } }
  else if(a==="hint"){ state.wish.h=(state.wish.h||0)+1; tone(freq(4),.1,1.4,"sine"); openArbre(); save(); }
});
