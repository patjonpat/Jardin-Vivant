"use strict";
// Le Jardin du Labo : icônes des ressources, dessinées en code et mises en cache.
// Scripts classiques partagés (pas de modules ES) : voir l'ordre de chargement dans index.html.
//
// Chaque ressource est une « pastille » : un disque clair cerclé de sa couleur, avec un pictogramme au centre.
// Pour remplacer une icône par une image, il suffit de remplir ICON_CACHE[type] avec un canvas ou une image carrée.

const ICON_PX=96;            // taille du dessin en cache
const ICON_DISC=.42;         // rayon du disque, en proportion de la taille
const ICON_CACHE={};

// pictogrammes : dessinés autour de (0,0), dans un rayon d'environ 1 (l'appelant met à l'échelle)
const GLYPH={
  sap(g){ // goutte
    const gr=g.createLinearGradient(0,-.8,0,.7); gr.addColorStop(0,"#9fe0ff"); gr.addColorStop(1,"#2f8fe0");
    g.fillStyle=gr; g.beginPath(); g.moveTo(0,-.82); g.bezierCurveTo(.62,-.1,.6,.72,0,.72); g.bezierCurveTo(-.6,.72,-.62,-.1,0,-.82); g.fill();
    g.fillStyle="rgba(255,255,255,.7)"; g.beginPath(); g.ellipse(-.2,.18,.1,.2,.4,0,7); g.fill();
  },
  light(g){ // soleil
    g.strokeStyle="#f0a81e"; g.lineWidth=.14; g.lineCap="round";
    for(let k=0;k<8;k++){ const a=k*Math.PI/4; g.beginPath(); g.moveTo(Math.cos(a)*.58,Math.sin(a)*.58); g.lineTo(Math.cos(a)*.84,Math.sin(a)*.84); g.stroke(); }
    const gr=g.createRadialGradient(-.1,-.1,.05,0,0,.45); gr.addColorStop(0,"#fff6b0"); gr.addColorStop(1,"#ffc21e");
    g.fillStyle=gr; g.beginPath(); g.arc(0,0,.42,0,7); g.fill();
  },
  note(g){ // croche
    g.fillStyle="#12897a"; g.strokeStyle="#12897a"; g.lineWidth=.13; g.lineCap="round";
    g.beginPath(); g.ellipse(-.22,.48,.3,.21,-.4,0,7); g.fill();
    g.beginPath(); g.moveTo(.04,.44); g.lineTo(.04,-.7); g.stroke();
    g.beginPath(); g.moveTo(.04,-.7); g.bezierCurveTo(.5,-.55,.6,-.2,.42,.08); g.stroke();
  },
  quartz(g){ // éclats de roche
    const shard=(x,y,w,h,a,c1,c2)=>{ g.save(); g.translate(x,y); g.rotate(a);
      g.fillStyle=c1; g.beginPath(); g.moveTo(0,-h); g.lineTo(w,0); g.lineTo(0,h*.45); g.closePath(); g.fill();
      g.fillStyle=c2; g.beginPath(); g.moveTo(0,-h); g.lineTo(-w,0); g.lineTo(0,h*.45); g.closePath(); g.fill(); g.restore(); };
    shard(-.32,.22,.3,.62,-.25,"#9b8fb8","#6f6488"); shard(.34,.28,.26,.5,.3,"#a99dc4","#7a6f94"); shard(0,.02,.34,.86,0,"#c9bfe0","#857a9f");
  },
  eau(g){ // vagues
    g.strokeStyle="#1f7fc8"; g.lineWidth=.16; g.lineCap="round";
    for(let k=-1;k<=1;k++){ const y=k*.42; g.beginPath(); g.moveTo(-.7,y); g.bezierCurveTo(-.4,y-.3,-.2,y+.3,.05,y); g.bezierCurveTo(.3,y-.3,.5,y+.3,.7,y); g.stroke(); }
  },
  lueur(g){ // un petit champignon qui luit
    g.fillStyle="rgba(110,240,255,.35)"; g.beginPath(); g.arc(0,-.1,.85,0,7); g.fill();
    g.fillStyle="#e8f6f0"; g.beginPath(); g.roundRect(-.12,-.15,.24,.85,.1); g.fill();
    const gr=g.createRadialGradient(0,-.35,.05,0,-.25,.7); gr.addColorStop(0,"#d8fdff"); gr.addColorStop(1,"#2fc4e0"); g.fillStyle=gr;
    g.beginPath(); g.moveTo(-.68,-.12); g.quadraticCurveTo(-.6,-.78,0,-.8); g.quadraticCurveTo(.6,-.78,.68,-.12); g.quadraticCurveTo(0,-.24,-.68,-.12); g.fill();
    g.fillStyle="rgba(255,255,255,.8)"; g.beginPath(); g.arc(-.22,-.5,.1,0,7); g.arc(.2,-.58,.07,0,7); g.fill();
  },
  eaulum(g){ // une goutte pleine d'étoiles
    const gr=g.createLinearGradient(0,-.8,0,.7); gr.addColorStop(0,"#8ff6ff"); gr.addColorStop(1,"#1a5fb8"); g.fillStyle=gr;
    g.beginPath(); g.moveTo(0,-.82); g.bezierCurveTo(.62,-.1,.6,.72,0,.72); g.bezierCurveTo(-.6,.72,-.62,-.1,0,-.82); g.fill();
    g.fillStyle="#fff"; [[-.15,.1,.08],[.2,.3,.06],[0,.45,.05],[.12,-.15,.05]].forEach(([x,y,r])=>{ g.beginPath(); g.arc(x,y,r,0,7); g.fill(); });
  },
  ambrin(g){ // une goutte d'ambre qui luit
    g.fillStyle="rgba(255,180,70,.35)"; g.beginPath(); g.arc(0,.05,.85,0,7); g.fill();
    const gr=g.createRadialGradient(-.15,-.1,.05,0,.1,.75); gr.addColorStop(0,"#fff0b0"); gr.addColorStop(.5,"#ffb347"); gr.addColorStop(1,"#b8621a"); g.fillStyle=gr;
    g.beginPath(); g.moveTo(0,-.78); g.bezierCurveTo(.66,-.2,.62,.72,0,.72); g.bezierCurveTo(-.62,.72,-.66,-.2,0,-.78); g.fill();
    g.fillStyle="#ff7a2a"; g.beginPath(); g.arc(.05,.2,.16,0,7); g.fill();
  },
  lune(g){ // une petite lune de verre
    g.strokeStyle="#8a9ab8"; g.lineWidth=.07; g.beginPath(); g.moveTo(0,-.9); g.lineTo(0,-.62); g.stroke();
    g.fillStyle="rgba(200,220,255,.35)"; g.beginPath(); g.arc(0,.05,.85,0,7); g.fill();
    const gr=g.createRadialGradient(-.15,-.1,.05,0,.05,.62); gr.addColorStop(0,"#ffffff"); gr.addColorStop(1,"#a8c0f0"); g.fillStyle=gr; g.beginPath(); g.arc(0,.05,.6,0,7); g.fill();
    g.fillStyle="rgba(120,140,200,.35)"; g.beginPath(); g.arc(.18,.15,.12,0,7); g.arc(-.15,.3,.08,0,7); g.fill();
  },
  verre(g){ // losange de verre
    const gr=g.createLinearGradient(-.6,-.6,.6,.6); gr.addColorStop(0,"#f2fdff"); gr.addColorStop(1,"#7fd0ee");
    g.fillStyle=gr; g.beginPath(); g.moveTo(0,-.8); g.lineTo(.68,0); g.lineTo(0,.8); g.lineTo(-.68,0); g.closePath(); g.fill();
    g.strokeStyle="#3a9cc4"; g.lineWidth=.08; g.stroke();
    g.strokeStyle="rgba(255,255,255,.9)"; g.lineWidth=.09; g.lineCap="round"; g.beginPath(); g.moveTo(-.28,-.1); g.lineTo(.02,-.42); g.stroke();
  },
  nectar(g){ // pot de miel
    g.fillStyle="#e8a030"; g.beginPath(); g.roundRect(-.52,-.3,1.04,1,.26); g.fill();
    g.fillStyle="#f6c860"; g.beginPath(); g.roundRect(-.4,-.14,.3,.68,.12); g.fill();
    g.fillStyle="#b86a1c"; g.beginPath(); g.roundRect(-.6,-.56,1.2,.3,.1); g.fill();
    g.fillStyle="#ff9ad0"; g.beginPath(); g.arc(.2,.26,.16,0,7); g.fill();
  },
  aurore(g){ // arc-en-ciel
    g.lineWidth=.17; g.lineCap="butt";
    ["#ff6f91","#ffc94a","#5fd98a","#6a9cff"].forEach((c,k)=>{ g.strokeStyle=c; g.beginPath(); g.arc(0,.42,.86-k*.18,Math.PI,0); g.stroke(); });
  },
  resine(g){ // sapin
    g.fillStyle="#7a4a24"; g.fillRect(-.1,.4,.2,.4);
    g.fillStyle="#2f9a52"; [[-.82,.0,.5],[-.42,.24,.62],[-.02,.46,.74]].forEach(([top,bot,w])=>{ g.beginPath(); g.moveTo(0,top); g.lineTo(w,bot+.02); g.lineTo(-w,bot+.02); g.closePath(); g.fill(); });
    g.fillStyle="rgba(255,255,255,.35)"; g.beginPath(); g.moveTo(0,-.82); g.lineTo(.18,-.3); g.lineTo(-.02,-.3); g.closePath(); g.fill();
  },
  cristal(g){ // gemme taillée
    const P=[[0,-.8],[.62,-.3],[.42,.62],[-.42,.62],[-.62,-.3]];
    g.fillStyle="#bff0ff"; g.beginPath(); P.forEach(([x,y],k)=>k?g.lineTo(x,y):g.moveTo(x,y)); g.closePath(); g.fill();
    g.fillStyle="#7fd6f2"; g.beginPath(); g.moveTo(0,-.8); g.lineTo(.62,-.3); g.lineTo(0,.0); g.closePath(); g.fill();
    g.fillStyle="#e8fbff"; g.beginPath(); g.moveTo(0,-.8); g.lineTo(-.62,-.3); g.lineTo(0,.0); g.closePath(); g.fill();
    g.fillStyle="#5fc0e6"; g.beginPath(); g.moveTo(0,0); g.lineTo(.42,.62); g.lineTo(-.42,.62); g.closePath(); g.fill();
    g.strokeStyle="#2f8fb8"; g.lineWidth=.06; g.beginPath(); P.forEach(([x,y],k)=>k?g.lineTo(x,y):g.moveTo(x,y)); g.closePath(); g.stroke();
  },
  perle(g){ // une perle sombre aux reflets d'opale
    const gr=g.createRadialGradient(-.25,-.3,.05,0,0,.75); gr.addColorStop(0,"#9a8cc8"); gr.addColorStop(.45,"#3c3458"); gr.addColorStop(1,"#14101f"); g.fillStyle=gr;
    g.beginPath(); g.arc(0,.05,.68,0,7); g.fill(); g.strokeStyle="rgba(150,255,230,.55)"; g.lineWidth=.07; g.beginPath(); g.arc(0,.05,.56,2.2,3.6); g.stroke();
    g.fillStyle="rgba(255,255,255,.85)"; g.beginPath(); g.arc(-.26,-.24,.11,0,7); g.fill(); },
  rayon(g){ // un rayon qui tombe en biais, et sa tache de lumière
    const gr=g.createLinearGradient(.4,-.9,-.2,.7); gr.addColorStop(0,"rgba(255,240,170,0)"); gr.addColorStop(1,"#ffd23c"); g.fillStyle=gr;
    g.beginPath(); g.moveTo(.15,-.9); g.lineTo(.62,-.9); g.lineTo(.18,.55); g.lineTo(-.42,.55); g.fill();
    g.fillStyle="#ffe07a"; g.beginPath(); g.ellipse(-.12,.6,.55,.2,0,0,7); g.fill(); g.fillStyle="#fff8d8"; g.beginPath(); g.ellipse(-.12,.58,.25,.08,0,0,7); g.fill(); },
  graine(g){ // une graine, moitié nuit, moitié jour
    g.save(); g.beginPath(); g.moveTo(0,-.82); g.bezierCurveTo(.62,-.5,.6,.55,0,.78); g.bezierCurveTo(-.6,.55,-.62,-.5,0,-.82); g.clip();
    g.fillStyle="#3c3458"; g.fillRect(-1,-1,1,2); g.fillStyle="#e8b04a"; g.fillRect(0,-1,1,2); g.restore();
    g.strokeStyle="#6a4a2a"; g.lineWidth=.08; g.beginPath(); g.moveTo(0,-.82); g.bezierCurveTo(.62,-.5,.6,.55,0,.78); g.bezierCurveTo(-.6,.55,-.62,-.5,0,-.82); g.stroke();
    g.fillStyle="rgba(150,255,230,.8)"; g.beginPath(); g.arc(-.24,-.1,.06,0,7); g.fill(); g.fillStyle="rgba(255,255,255,.8)"; g.beginPath(); g.arc(.22,-.2,.07,0,7); g.fill(); },
  etoile(g){ // étoile filante
    g.strokeStyle="rgba(255,214,90,.8)"; g.lineWidth=.12; g.lineCap="round"; g.beginPath(); g.moveTo(-.78,.7); g.lineTo(-.3,.26); g.moveTo(-.46,.8); g.lineTo(-.14,.5); g.stroke();
    g.fillStyle="#ffd23c"; g.beginPath();
    for(let k=0;k<10;k++){ const a=-Math.PI/2+k*Math.PI/5, r=k%2?.3:.68; g.lineTo(.14+Math.cos(a)*r,-.12+Math.sin(a)*r); }
    g.closePath(); g.fill(); g.strokeStyle="#e09a12"; g.lineWidth=.06; g.stroke();
  },
  lentille(g){ // loupe
    g.strokeStyle="#7a5a3a"; g.lineWidth=.2; g.lineCap="round"; g.beginPath(); g.moveTo(.34,.34); g.lineTo(.74,.74); g.stroke();
    const gr=g.createRadialGradient(-.26,-.3,.05,-.1,-.1,.56); gr.addColorStop(0,"#ffffff"); gr.addColorStop(1,"#8fdcf2");
    g.fillStyle=gr; g.beginPath(); g.arc(-.1,-.1,.52,0,7); g.fill();
    g.strokeStyle="#3a7f9a"; g.lineWidth=.12; g.stroke();
  }
};
// fioles : même verrerie, liquide de la couleur de la fiole
function flaskGlyph(col){
  return g=>{
    const body=()=>{ g.beginPath(); g.moveTo(-.2,-.78); g.lineTo(-.2,-.2); g.lineTo(-.66,.62); g.quadraticCurveTo(-.7,.8,-.5,.8); g.lineTo(.5,.8); g.quadraticCurveTo(.7,.8,.66,.62); g.lineTo(.2,-.2); g.lineTo(.2,-.78); g.closePath(); };
    body(); g.fillStyle="rgba(255,255,255,.85)"; g.fill();
    g.save(); body(); g.clip(); g.fillStyle=col; g.fillRect(-1,.12,2,1); g.fillStyle="rgba(255,255,255,.45)"; g.beginPath(); g.arc(-.18,.44,.09,0,7); g.arc(.16,.56,.06,0,7); g.fill(); g.restore();
    body(); g.strokeStyle="rgba(40,50,70,.75)"; g.lineWidth=.08; g.lineJoin="round"; g.stroke();
    g.strokeStyle="rgba(40,50,70,.75)"; g.lineWidth=.1; g.lineCap="round"; g.beginPath(); g.moveTo(-.3,-.8); g.lineTo(.3,-.8); g.stroke();
  };
}
GLYPH.fv=flaskGlyph("#3fc85c"); GLYPH.fb=flaskGlyph("#3f7fe8"); GLYPH.fp=flaskGlyph("#a04fe8"); GLYPH.fd=flaskGlyph("#f0b92c"); GLYPH.fa=flaskGlyph("#f08a24");
GLYPH.miel=g=>{ // alvéoles de miel
  const hex=(x,y,r,f,s)=>{ g.beginPath(); for(let k=0;k<6;k++){ const a=k*Math.PI/3+Math.PI/6; g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r); } g.closePath(); g.fillStyle=f; g.fill(); g.strokeStyle=s; g.lineWidth=.07; g.stroke(); };
  [[0,0],[.5,-.29],[-.5,-.29],[.5,.29],[-.5,.29],[0,.58],[0,-.58]].forEach(([x,y],k)=>hex(x*.95,y*.95,.3,k%3?"#f6c44a":"#e89a1c","#a8641a"));
};
GLYPH.compost=g=>{ // motte de terre et son ver
  g.fillStyle="#6a4a2a"; g.beginPath(); g.ellipse(0,.3,.72,.42,0,0,7); g.fill();
  g.fillStyle="#8a6440"; [[-.35,.2],[.25,.38],[.05,.12],[.42,.12]].forEach(([x,y])=>{ g.beginPath(); g.arc(x,y,.09,0,7); g.fill(); });
  g.strokeStyle="#f29aa8"; g.lineWidth=.16; g.lineCap="round"; g.beginPath(); g.moveTo(-.5,-.1); g.bezierCurveTo(-.3,-.6,.05,-.1,.2,-.45); g.bezierCurveTo(.3,-.65,.5,-.5,.5,-.35); g.stroke();
  g.fillStyle="#3a2a20"; g.beginPath(); g.arc(.47,-.4,.04,0,7); g.fill();
};

// pictogrammes des précurseurs, minerais, matériaux et carburants (même repère : rayon d'environ 1 autour de 0,0)
const gPath=(g,P,close=true)=>{ g.beginPath(); P.forEach(([x,y],k)=>k?g.lineTo(x,y):g.moveTo(x,y)); if(close) g.closePath(); };
const gDrop=(g,c1,c2,line)=>{ const gr=g.createLinearGradient(0,-.8,0,.7); gr.addColorStop(0,c1); gr.addColorStop(1,c2);
  g.fillStyle=gr; g.beginPath(); g.moveTo(0,-.8); g.bezierCurveTo(.6,-.1,.58,.7,0,.7); g.bezierCurveTo(-.58,.7,-.6,-.1,0,-.8); g.fill();
  if(line){ g.strokeStyle=line; g.lineWidth=.07; g.stroke(); }
  g.fillStyle="rgba(255,255,255,.55)"; g.beginPath(); g.ellipse(-.2,.16,.09,.19,.4,0,7); g.fill(); };
const gRock=(g,c1,c2,line,P=[[-.7,.2],[-.45,-.42],[.1,-.6],[.62,-.25],[.7,.3],[.2,.62],[-.4,.55]])=>{
  const gr=g.createLinearGradient(-.6,-.6,.6,.6); gr.addColorStop(0,c1); gr.addColorStop(1,c2); g.fillStyle=gr; gPath(g,P); g.fill();
  g.strokeStyle=line; g.lineWidth=.07; g.lineJoin="round"; g.stroke(); };
const gFlecks=(g,col,pts)=>{ g.fillStyle=col; pts.forEach(([x,y,r])=>{ g.beginPath(); g.arc(x,y,r||.09,0,7); g.fill(); }); };
const gGem=(g,c1,c2,c3,line,sc=1,dx=0,dy=0)=>{ g.save(); g.translate(dx,dy); g.scale(sc,sc);
  g.fillStyle=c1; gPath(g,[[0,-.75],[.28,-.2],[.2,.6],[-.2,.6],[-.28,-.2]]); g.fill(); g.fillStyle=c2; gPath(g,[[0,-.75],[.28,-.2],[0,.6]]); g.fill();
  g.fillStyle=c3; gPath(g,[[0,-.75],[-.28,-.2],[-.1,0]]); g.fill(); g.strokeStyle=line; g.lineWidth=.06; gPath(g,[[0,-.75],[.28,-.2],[.2,.6],[-.2,.6],[-.28,-.2]]); g.stroke(); g.restore(); };
Object.assign(GLYPH,{
  gomme(g){ gDrop(g,"#f7c46a","#c9741c","#8a4a12"); },
  irise(g){ const gr=g.createLinearGradient(-.6,-.6,.6,.6); ["#9fe8ff","#c8a8ff","#ffb0d8","#ffe39a"].forEach((c,k)=>gr.addColorStop(k/3,c));
    g.fillStyle=gr; g.beginPath(); g.moveTo(0,.72); g.bezierCurveTo(-.85,.1,-.6,-.75,0,-.72); g.bezierCurveTo(.6,-.75,.85,.1,0,.72); g.fill();
    g.strokeStyle="rgba(90,70,140,.7)"; g.lineWidth=.06; g.stroke(); g.strokeStyle="rgba(255,255,255,.7)"; g.lineWidth=.06; [-.25,.05,.35].forEach(y=>{ g.beginPath(); g.arc(0,y-.5,.5,.35*Math.PI,.65*Math.PI); g.stroke(); }); },
  sucs(g){ for(let k=0;k<5;k++){ const a=k*Math.PI*2/5-Math.PI/2; g.fillStyle="#f59ac0"; g.beginPath(); g.ellipse(Math.cos(a)*.42,Math.sin(a)*.42-.05,.3,.18,a,0,7); g.fill(); }
    g.fillStyle="#ffd34a"; g.beginPath(); g.arc(0,-.05,.2,0,7); g.fill(); g.fillStyle="#7fc8ff"; g.beginPath(); g.moveTo(.45,.3); g.bezierCurveTo(.68,.6,.62,.82,.45,.82); g.bezierCurveTo(.28,.82,.22,.6,.45,.3); g.fill(); },
  germe(g){ gGem(g,"#bff0ff","#7fd6f2","#e8fbff","#2f8fb8",.9,0,.15); g.strokeStyle="#4fa04a"; g.lineWidth=.1; g.lineCap="round"; g.beginPath(); g.moveTo(0,-.5); g.quadraticCurveTo(.05,-.75,.3,-.82); g.stroke();
    g.fillStyle="#6cc860"; g.beginPath(); g.ellipse(.36,-.8,.18,.09,-.4,0,7); g.fill(); },
  marin(g){ [[-.32,.2,.34],[.3,.25,.3],[0,-.28,.36]].forEach(([x,y,r])=>{ g.fillStyle="#eaf7ff"; g.fillRect(x-r/2,y-r/2,r,r); g.strokeStyle="#4f8fb8"; g.lineWidth=.06; g.strokeRect(x-r/2,y-r/2,r,r);
    g.fillStyle="#bfe2f6"; g.beginPath(); g.moveTo(x-r/2,y-r/2); g.lineTo(x,y-r*.8); g.lineTo(x+r*.8,y-r*.8); g.lineTo(x+r/2,y-r/2); g.fill(); }); },
  sablef(g){ const gr=g.createRadialGradient(0,.1,.05,0,.1,.7); gr.addColorStop(0,"#fff2b0"); gr.addColorStop(.5,"#ffa64a"); gr.addColorStop(1,"#d0541c");
    g.fillStyle=gr; g.beginPath(); g.moveTo(-.7,.3); g.bezierCurveTo(-.7,-.5,.7,-.6,.7,.25); g.bezierCurveTo(.55,.7,.2,.5,.1,.75); g.bezierCurveTo(-.05,.5,-.6,.72,-.7,.3); g.fill(); },
  givreopt(g){ g.strokeStyle="#5fb6e8"; g.lineWidth=.12; g.lineCap="round"; for(let k=0;k<3;k++){ const a=k*Math.PI/3; g.beginPath(); g.moveTo(Math.cos(a)*-.75,Math.sin(a)*-.75); g.lineTo(Math.cos(a)*.75,Math.sin(a)*.75); g.stroke();
    for(const s of [-1,1]){ const x=Math.cos(a)*.48*s, y=Math.sin(a)*.48*s; g.beginPath(); g.moveTo(x+Math.cos(a+2.2*s)*.2,y+Math.sin(a+2.2*s)*.2); g.lineTo(x,y); g.lineTo(x+Math.cos(a-2.2*s)*.2,y+Math.sin(a-2.2*s)*.2); g.stroke(); } }
    g.fillStyle="#e8f8ff"; g.beginPath(); g.arc(0,0,.14,0,7); g.fill(); },
  lotus(g){ [[-.5,.1,-.7],[.5,.1,.7],[-.25,-.05,-.3],[.25,-.05,.3],[0,-.15,0]].forEach(([x,y,r],k)=>{ g.fillStyle=k<2?"#f7b6cf":k<4?"#f59ac0":"#ffd0e2"; g.beginPath(); g.ellipse(x,y,.2,.5,r,0,7); g.fill(); g.strokeStyle="#c0507a"; g.lineWidth=.04; g.stroke(); });
    g.fillStyle="#5fb86a"; g.beginPath(); g.ellipse(0,.55,.72,.16,0,0,7); g.fill(); },
  eclair(g){ g.fillStyle="#ffd23c"; gPath(g,[[.15,-.85],[-.45,.1],[-.05,.1],[-.2,.85],[.48,-.18],[.06,-.18],[.3,-.85]]); g.fill(); g.strokeStyle="#c88a12"; g.lineWidth=.07; g.lineJoin="round"; g.stroke(); },
  fer(g){ gRock(g,"#b0806a","#6a4a40","#3a2a24"); gFlecks(g,"#d8dde4",[[-.25,-.1],[.25,.1,.07],[.05,.35,.06]]); },
  charbon(g){ gRock(g,"#5a5660","#1e1c22","#0c0a10"); gRock(g,"#4a4650","#16141a","#0c0a10",[[.1,.2],[.3,-.1],[.7,0],[.75,.45],[.35,.6]]); gFlecks(g,"rgba(255,255,255,.35)",[[-.3,-.2,.06],[.45,.15,.05]]); },
  argile(g){ g.fillStyle="#c87a4a"; g.beginPath(); g.ellipse(0,.15,.72,.5,0,0,7); g.fill(); g.strokeStyle="#7a3f22"; g.lineWidth=.07; g.stroke();
    g.strokeStyle="rgba(255,230,200,.5)"; g.lineWidth=.06; g.beginPath(); g.arc(-.15,-.05,.3,Math.PI*1.1,Math.PI*1.7); g.stroke(); },
  soufre(g){ gGem(g,"#fff07a","#e8c81c","#fffab0","#a88a10",.7,-.25,.15); gGem(g,"#fff07a","#e8c81c","#fffab0","#a88a10",.85,.2,-.05); },
  uranium(g){ g.save(); g.shadowColor="#7fff6a"; g.shadowBlur=8; gRock(g,"#8fe87a","#3a8a3a","#1e4a1e"); g.restore(); gFlecks(g,"#e8ffb0",[[-.2,-.1,.1],[.25,.2,.08]]); },
  opale(g){ const gr=g.createRadialGradient(-.2,-.2,.05,0,0,.7); ["#ffffff","#a8f0ff","#e0b0ff","#ffd0a8"].forEach((c,k)=>gr.addColorStop(k/3,c));
    g.fillStyle=gr; g.beginPath(); g.ellipse(0,0,.5,.68,0,0,7); g.fill(); g.strokeStyle="#7a6aa8"; g.lineWidth=.07; g.stroke(); },
  cuivre(g){ gRock(g,"#f0a06a","#a8522a","#6a2e14",[[-.6,.1],[-.3,-.5],[.3,-.55],[.65,-.05],[.4,.55],[-.25,.6]]); gFlecks(g,"rgba(255,230,200,.7)",[[-.2,-.2,.07],[.2,.1,.06]]); },
  latex(g){ gDrop(g,"#ffffff","#e4ddd0","#8a7a60"); },
  spores(g){ g.save(); g.shadowColor="#7affd8"; g.shadowBlur=6; [[-.35,-.3,.16],[.3,-.4,.12],[.05,.05,.2],[-.4,.4,.12],[.42,.3,.15],[.1,-.65,.09]].forEach(([x,y,r])=>{ g.fillStyle="#9effe0"; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); }); g.restore(); },
  helium3(g){ g.strokeStyle="#5fa8e8"; g.lineWidth=.07; [0,1,2].forEach(k=>{ g.beginPath(); g.ellipse(0,0,.72,.26,k*Math.PI/3,0,7); g.stroke(); });
    g.fillStyle="#3f7fe8"; g.beginPath(); g.arc(0,0,.17,0,7); g.fill(); g.fillStyle="#9fd8ff"; [[.62,.36],[-.62,.36],[0,-.72]].forEach(([x,y])=>{ g.beginPath(); g.arc(x*.95,y*.95,.08,0,7); g.fill(); }); },
  brut(g){ gDrop(g,"#5a4a5a","#14101a","#000"); },
  kerosene(g){ g.fillStyle="#d84a3a"; g.beginPath(); g.roundRect(-.5,-.45,1,1.15,.12); g.fill(); g.strokeStyle="#7a1e14"; g.lineWidth=.07; g.stroke();
    g.fillStyle="#7a1e14"; g.fillRect(-.36,-.7,.3,.25); g.strokeStyle="rgba(255,220,200,.6)"; g.lineWidth=.08; g.beginPath(); g.moveTo(-.3,-.2); g.lineTo(.3,.45); g.moveTo(.3,-.2); g.lineTo(-.3,.45); g.stroke(); },
  biokero(g){ gDrop(g,"#c8f07a","#4a9a2a","#2a5a14"); g.fillStyle="#2f7a2a"; g.beginPath(); g.ellipse(.42,-.55,.26,.12,-.6,0,7); g.fill(); },
  eausalee(g){ gDrop(g,"#a8e8ff","#2f8fc8"); gFlecks(g,"#ffffff",[[.05,.15,.08],[.2,.4,.06],[-.08,.45,.05]]); },
  sel(g){ g.fillStyle="#f6f6f2"; g.beginPath(); g.moveTo(-.75,.6); g.quadraticCurveTo(0,-.85,.75,.6); g.closePath(); g.fill(); g.strokeStyle="#9aa0a8"; g.lineWidth=.06; g.stroke();
    gFlecks(g,"#c8d0d8",[[-.2,.3,.05],[.15,.1,.05],[.3,.45,.05],[-.05,-.15,.04]]); },
  lingot(g){ const gr=g.createLinearGradient(0,-.4,0,.5); gr.addColorStop(0,"#eef2f6"); gr.addColorStop(1,"#8a929c"); g.fillStyle=gr;
    gPath(g,[[-.5,-.3],[.5,-.3],[.75,.45],[-.75,.45]]); g.fill(); g.strokeStyle="#4a525c"; g.lineWidth=.07; g.lineJoin="round"; g.stroke();
    g.strokeStyle="rgba(255,255,255,.7)"; g.beginPath(); g.moveTo(-.35,-.15); g.lineTo(.3,-.15); g.stroke(); },
  brique(g){ g.fillStyle="#c8543a"; g.beginPath(); g.roundRect(-.75,-.38,1.5,.76,.08); g.fill(); g.strokeStyle="#6a2416"; g.lineWidth=.07; g.stroke();
    g.strokeStyle="rgba(255,210,190,.55)"; g.lineWidth=.06; g.beginPath(); g.moveTo(-.75,0); g.lineTo(.75,0); g.moveTo(-.25,-.38); g.lineTo(-.25,0); g.moveTo(.3,0); g.lineTo(.3,.38); g.stroke(); },
  engrenage(g){ g.fillStyle="#9aa4ae"; g.beginPath(); for(let k=0;k<16;k++){ const a=k*Math.PI/8, r=k%2?.56:.78; g.lineTo(Math.cos(a-.12)*r,Math.sin(a-.12)*r); g.lineTo(Math.cos(a+.12)*r,Math.sin(a+.12)*r); }
    g.closePath(); g.fill(); g.strokeStyle="#4a525c"; g.lineWidth=.06; g.stroke(); g.fillStyle="#f6f0e2"; g.beginPath(); g.arc(0,0,.22,0,7); g.fill(); g.stroke(); },
  combustible(g){ g.save(); g.shadowColor="#7fff6a"; g.shadowBlur=8; [-.3,0,.3].forEach(x=>{ g.fillStyle="#6ad85a"; g.beginPath(); g.roundRect(x-.11,-.7,.22,1.4,.11); g.fill(); }); g.restore();
    g.strokeStyle="#2a6a2a"; g.lineWidth=.05; [-.3,0,.3].forEach(x=>{ g.beginPath(); g.roundRect(x-.11,-.7,.22,1.4,.11); g.stroke(); }); }
});
GLYPH.ft=flaskGlyph((ITEMS.ft&&ITEMS.ft.c)||"#4ac8b8");
// fabrique (une seule fois) la pastille d'une ressource
function itemIcon(type){
  if(ICON_CACHE[type]) return ICON_CACHE[type];
  const s=ICON_PX, c=document.createElement("canvas"); c.width=c.height=s;
  const g=c.getContext("2d"), R=s*ICON_DISC, col=ITEMS[type].c;
  g.translate(s/2,s/2);
  g.fillStyle="rgba(0,0,0,.28)"; g.beginPath(); g.arc(0,R*.1,R,0,7); g.fill();                       // ombre
  const gr=g.createRadialGradient(-R*.3,-R*.35,R*.1,0,0,R); gr.addColorStop(0,"#ffffff"); gr.addColorStop(.75,"#f6f0e2"); gr.addColorStop(1,col);
  g.fillStyle=gr; g.beginPath(); g.arc(0,0,R,0,7); g.fill();                                          // disque
  g.strokeStyle=col; g.lineWidth=R*.14; g.beginPath(); g.arc(0,0,R*.93,0,7); g.stroke();              // cercle de couleur
  g.strokeStyle="rgba(40,30,20,.55)"; g.lineWidth=R*.05; g.beginPath(); g.arc(0,0,R,0,7); g.stroke();
  g.save(); g.scale(R*.62,R*.62); (GLYPH[type]||GLYPH.sap)(g); g.restore();                           // pictogramme
  return ICON_CACHE[type]=c;
}
// dessine la pastille d'une ressource, de rayon r, centrée en (x,y) sur le contexte donné
function paintItem(g,type,x,y,r,glow){
  const d=r/ICON_DISC;   // côté de l'image pour que le disque ait le rayon r
  if(glow>0){ g.save(); g.shadowColor=ITEMS[type].c; g.shadowBlur=glow; g.drawImage(itemIcon(type),x-d/2,y-d/2,d,d); g.restore(); }
  else g.drawImage(itemIcon(type),x-d/2,y-d/2,d,d);
}

// ---------- Icônes des outils, en pixel art ----------
