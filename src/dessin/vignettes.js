"use strict";
// Les vignettes de la barre d'outils, peintes avec les dessins du jeu.

// ---------- Vignettes de la barre d'outils ----------
// Chaque outil est peint avec le dessin même du jeu (plante mûre, bâtiment sur sa case), le jour, sur un petit canvas
// à part : la barre ressemble à la carte. Les gestes (main, tourner, effacer…) ont des icônes peintes dans le même esprit.
// Mises en cache ; en cas de souci, la barre retombe sur l'emoji.
const TI_PX=96, ICON_CACHE_T={};
const ICON_ZOOM={split:1.25,myco:1.25,bouture:1.2,dome:1.3,wind:1.1}, ICON_LOW=new Set(["lot","mou","mca","lic","pou"]);   // dessins petits sur leur case
const ICON_CELL={bouture:[{t:"t"}],split:[{t:"r",hold:null}],cross:[{t:"x"}],belt:[{t:"b",d:0,item:null}],tunnel:[{t:"u",d:0,q:[]}]};
function iconCell(id){
  if(ICON_CELL[id]) return ICON_CELL[id];
  return null;
}
function drawIconCell(c,x,y,L){
  const t=0, i=0;
  switch(c.t){
    case "b": drawBelt(c,x,y,L,t,i); break; case "m": drawMachine(c,x,y,L,t); break;
    case "r": drawSplit(c,x,y,L,t,i); break; case "x": drawCross(x,y,L,i); break;
    case "u": drawTunnel(c,x,y,L,t,i); break; case "t": drawBouture(c,x,y,L,t,i); break;
  }
}
// pinceau des gestes : une forme pleine, éclairée par le haut, cernée d'un trait sombre et posée sur une ombre douce
function iconPaint(g,path,fill,line){
  g.save(); g.translate(0,3); path(); g.fillStyle="rgba(40,28,18,.22)"; g.fill(); g.restore();
  path(); const gr=g.createLinearGradient(0,10,0,86); gr.addColorStop(0,"#fff"); gr.addColorStop(.08,fill); gr.addColorStop(1,line+"cc");
  g.fillStyle=fill; g.fill(); g.globalAlpha=.35; g.fillStyle=gr; g.fill(); g.globalAlpha=1;
  g.lineJoin="round"; g.lineCap="round"; g.lineWidth=4; g.strokeStyle=line; g.stroke();
}
function iconArrow(g,x0,y0,x1,y1,w,hw,hl){   // flèche pleine (corps de largeur w, pointe hw × hl)
  const a=Math.atan2(y1-y0,x1-x0), d=Math.hypot(x1-x0,y1-y0);
  g.save(); g.translate(x0,y0); g.rotate(a);   // ajoute au chemin en cours (plusieurs flèches font une seule forme)
  g.moveTo(0,-w/2); g.lineTo(d-hl,-w/2); g.lineTo(d-hl,-hw/2); g.lineTo(d,0); g.lineTo(d-hl,hw/2); g.lineTo(d-hl,w/2); g.lineTo(0,w/2); g.closePath(); g.restore();
}
const ACTION_ICONS={
  meadow(g){ g.lineCap="round"; g.fillStyle="#8fc46a"; g.beginPath(); g.ellipse(48,78,38,10,0,0,7); g.fill();
    for(let k=0;k<11;k++){ const x=14+k*6.8, h=22+((k*37)%17), b=(k%2?-1:1)*5; g.strokeStyle=k%3?"#5d9a52":"#6fb35f"; g.lineWidth=3.5; g.beginPath(); g.moveTo(x,78); g.quadraticCurveTo(x+b,78-h*.6,x+b*1.6,78-h); g.stroke(); }
    [[30,44,"#fff"],[60,38,"#ffd0e8"],[46,50,"#fff3b0"]].forEach(([x,y,c])=>{ g.fillStyle=c; for(let q=0;q<5;q++){ const a=q*1.2566; g.beginPath(); g.arc(x+Math.cos(a)*4,y+Math.sin(a)*4,3.2,0,7); g.fill(); } g.fillStyle="#f2c94c"; g.beginPath(); g.arc(x,y,2.4,0,7); g.fill(); }); },
  liane(g){ g.lineCap="round"; g.strokeStyle="#4f8a44"; g.lineWidth=7; g.beginPath(); g.moveTo(14,80); g.bezierCurveTo(30,30,62,70,82,16); g.stroke();
    g.strokeStyle="#9fd07a"; g.lineWidth=2.5; g.beginPath(); for(let k=0;k<=20;k++){ const q=k/20, x=14+68*q, y=80-64*q+Math.sin(q*Math.PI*4)*7; k?g.lineTo(x,y):g.moveTo(x,y); } g.stroke();
    [[30,54,-.6],[52,46,2.4],[68,34,-.8]].forEach(([x,y,a])=>{ g.save(); g.translate(x,y); g.rotate(a); g.fillStyle="#6fb35f"; g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(10,-8,22,0); g.quadraticCurveTo(10,8,0,0); g.fill(); g.restore(); });
    g.fillStyle="#f2d45c"; [[24,66],[46,52],[74,24]].forEach(([x,y])=>{ g.beginPath(); g.arc(x,y,3.5,0,7); g.fill(); }); },
  root(g){ g.lineCap="round"; g.strokeStyle="#7a5232"; [[48,14,48,50,7],[48,50,22,84,5],[48,50,74,82,5],[48,62,46,90,4],[34,68,16,66,3],[62,70,82,62,3]].forEach(([a,b,c,d,w])=>{ g.lineWidth=w; g.beginPath(); g.moveTo(a,b); g.quadraticCurveTo((a+c)/2+6,(b+d)/2,c,d); g.stroke(); });
    g.fillStyle="#6fb35f"; g.beginPath(); g.ellipse(38,16,12,6,-.5,0,7); g.fill(); g.beginPath(); g.ellipse(58,14,12,6,.5,0,7); g.fill(); },
  hand(g){ iconPaint(g,()=>{ g.beginPath(); g.roundRect(28,44,42,38,[8,8,16,16]);
      [[30,18],[41,12],[52,14],[63,22]].forEach(([fx,fy])=>{ g.roundRect(fx-5,fy,10,48-fy+4,5); });
      g.save(); g.translate(30,62); g.rotate(-.9); g.roundRect(-5,-24,10,26,5); g.restore(); },"#f3cfa4","#7a4e2e");
    g.strokeStyle="#7a4e2e88"; g.lineWidth=2.5; g.beginPath(); g.moveTo(40,58); g.quadraticCurveTo(50,64,60,58); g.stroke(); },
  rotate(g){ iconPaint(g,()=>{ g.beginPath(); g.arc(48,50,28,-.35,Math.PI*1.45); g.arc(48,50,16,Math.PI*1.45,-.35,true); g.closePath();
      const a=-.35, ex=48+22*Math.cos(a), ey=50+22*Math.sin(a); g.moveTo(ex-16,ey-4); g.lineTo(ex+16,ey-4); g.lineTo(ex+2,ey+16); g.closePath(); },"#8fd6c8","#2f6f66"); },
  explore(g){ iconPaint(g,()=>{ g.beginPath(); g.ellipse(50,72,34,9,0,0,7); g.moveTo(84,58); g.ellipse(78,60,6,15,.25,0,7); },"#e2c29a","#7a5534");
    g.strokeStyle="#7a5534"; g.lineWidth=3.5; g.lineCap="round"; g.beginPath(); g.moveTo(80,46); g.lineTo(86,32); g.moveTo(75,46); g.lineTo(70,33); g.stroke();
    g.fillStyle="#3a2618"; g.beginPath(); g.arc(86,31,3,0,7); g.arc(70,32,3,0,7); g.fill();
    iconPaint(g,()=>{ g.beginPath(); g.arc(44,48,22,0,7); },"#c98a5e","#6e4026");
    g.strokeStyle="#6e4026"; g.lineWidth=3.5; g.beginPath(); for(let k=0;k<36;k++){ const a=k*.3, r=2+k*.5; const px=44+r*Math.cos(a), py=48+r*Math.sin(a); k?g.lineTo(px,py):g.moveTo(px,py); } g.stroke(); },
  move(g){ iconPaint(g,()=>{ g.beginPath(); [[0,-1],[1,0],[0,1],[-1,0]].forEach(([dx,dy])=>{ iconArrow(g,48,48,48+dx*38,48+dy*38,12,28,16); }); g.rect(36,42,24,12); g.rect(42,36,12,24); },"#f0d27a","#80602a"); },
  erase(g){ g.save(); g.translate(48,48); g.rotate(.6);
    iconPaint(g,()=>{ g.beginPath(); g.roundRect(-5,-44,10,50,5); },"#c99760","#6a4524");
    iconPaint(g,()=>{ g.beginPath(); g.moveTo(-14,2); g.lineTo(14,2); g.quadraticCurveTo(24,26,22,40); g.lineTo(-22,40); g.quadraticCurveTo(-24,26,-14,2); g.closePath(); },"#f2d27c","#8a6a26");
    g.strokeStyle="#8a6a2699"; g.lineWidth=2.5; for(let k=-2;k<=2;k++){ g.beginPath(); g.moveTo(k*6,10); g.lineTo(k*8,38); g.stroke(); }
    g.fillStyle="#b05a4a"; g.fillRect(-15,0,30,6); g.restore(); },
  link(g){ g.save(); g.translate(48,48); g.rotate(-Math.PI/4);
    const ring=(ox,col,line)=>iconPaint(g,()=>{ g.beginPath(); g.roundRect(ox-22,-13,44,26,13); g.roundRect(ox-13,-5,26,10,5); },col,line);
    g.save(); g.fillRule="evenodd"; ring(-14,"#9fd3f0","#2e5f80"); ring(14,"#f2b6d2","#7a3658"); g.restore(); g.restore(); },
  undo(g){ iconPaint(g,()=>{ g.beginPath(); g.arc(52,54,26,Math.PI*1.05,Math.PI*.55,false); g.arc(52,54,13,Math.PI*.55,Math.PI*1.05,true); g.closePath();
      g.moveTo(10,52); g.lineTo(42,52); g.lineTo(26,30); g.closePath(); },"#f1b98a","#7d4a2a"); }
};
// trouvailles de l'escargot (vitrine du labo), peintes dans le même style
Object.assign(ACTION_ICONS,{
  "curio:arrosoir"(g){ iconPaint(g,()=>{ g.beginPath(); g.roundRect(22,40,40,38,8); g.moveTo(60,50); g.lineTo(86,26); g.lineTo(90,32); g.lineTo(62,62); g.closePath();
      g.moveTo(30,40); g.arc(42,40,12,Math.PI,0); },"#8fc3d8","#2f5f78");
    g.fillStyle="#7cc4f0"; [[28,84],[40,88],[52,85]].forEach(([x,y])=>{ g.beginPath(); g.ellipse(x,y,3,5,0,0,7); g.fill(); }); },
  "curio:carillon"(g){ g.strokeStyle="#6e4a2a"; g.lineWidth=4; g.lineCap="round"; g.beginPath(); g.moveTo(20,16); g.lineTo(76,16); g.stroke();
    [[28,46,"#f2c35a"],[48,58,"#e8a6c8"],[68,40,"#9fd3f0"]].forEach(([x,l,c])=>{ g.strokeStyle="#6e4a2a"; g.lineWidth=2; g.beginPath(); g.moveTo(x,16); g.lineTo(x,22); g.stroke();
      iconPaint(g,()=>{ g.beginPath(); g.roundRect(x-5,22,10,l,5); },c,"#6e4a2a"); }); },
  "curio:boussole"(g){ iconPaint(g,()=>{ g.beginPath(); g.arc(48,50,34,0,7); },"#e9c46a","#7a5a20");
    iconPaint(g,()=>{ g.beginPath(); g.arc(48,50,25,0,7); },"#fff6e0","#7a5a20");
    g.fillStyle="#d1495b"; g.beginPath(); g.moveTo(48,28); g.lineTo(54,50); g.lineTo(42,50); g.fill(); g.fillStyle="#4a6a8a"; g.beginPath(); g.moveTo(48,72); g.lineTo(54,50); g.lineTo(42,50); g.fill();
    g.strokeStyle="#7a5a2088"; g.lineWidth=2; g.beginPath(); g.moveTo(30,36); g.lineTo(42,46); g.lineTo(38,58); g.stroke(); },
  "curio:coquille"(g){ iconPaint(g,()=>{ g.beginPath(); g.arc(46,52,32,0,7); },"#d9a36e","#6e4026");
    g.strokeStyle="#6e4026"; g.lineWidth=4; g.beginPath(); for(let k=0;k<44;k++){ const a=k*.3, r=3+k*.62, x=46+r*Math.cos(a), y=52+r*Math.sin(a); k?g.lineTo(x,y):g.moveTo(x,y); } g.stroke(); },
  "curio:parapluie"(g){ g.save(); g.translate(48,48); g.rotate(Math.PI);
    iconPaint(g,()=>{ g.beginPath(); g.moveTo(-38,4); g.quadraticCurveTo(-38,-34,0,-36); g.quadraticCurveTo(38,-34,38,4); g.quadraticCurveTo(25,-6,13,4); g.quadraticCurveTo(0,-6,-13,4); g.quadraticCurveTo(-25,-6,-38,4); g.closePath(); },"#e07a8a","#7a2a3a");
    g.strokeStyle="#6e4a2a"; g.lineWidth=4; g.lineCap="round"; g.beginPath(); g.moveTo(0,-36); g.lineTo(0,30); g.arc(-7,30,7,0,Math.PI); g.stroke(); g.restore();
    g.fillStyle="#7cc4f0"; g.beginPath(); g.ellipse(48,62,22,5,0,0,7); g.fill(); },
  "curio:gant"(g){ g.save(); g.translate(48,50); g.rotate(-.25);
    iconPaint(g,()=>{ g.beginPath(); g.roundRect(-20,-6,40,40,[6,6,12,12]); [[-17,-34],[-6,-40],[5,-38],[14,-30]].forEach(([x,y])=>g.roundRect(x,y,10,40,5)); g.save(); g.translate(-20,16); g.rotate(-.9); g.roundRect(-5,-24,10,26,5); g.restore(); },"#b8a37a","#5e4a2a");
    g.strokeStyle="#5e4a2a88"; g.lineWidth=2; g.beginPath(); g.moveTo(-20,24); g.lineTo(20,24); g.stroke(); g.restore(); }
});
[0,1,2,3].forEach(d=>{ ACTION_ICONS["dir"+d]=g=>{ g.save(); g.translate(48,48); g.rotate(d*Math.PI/2);
  iconPaint(g,()=>{ g.beginPath(); iconArrow(g,-34,0,36,0,18,46,26); },"#a8dc8a","#3e6e2c"); g.restore(); }; });
function toolIcon(id){
  if(id in ICON_CACHE_T) return ICON_CACHE_T[id];
  const cvs=document.createElement("canvas"); cvs.width=cvs.height=TI_PX; const g=cvs.getContext("2d");
  const keep={ctx,C,S,grid:state.grid,terrain:state.terrain}; let ok=false;
  try{
    if(ACTION_ICONS[id]){ ACTION_ICONS[id](g); ok=true; }
    else {
      ctx=g; state.grid=[]; 
      if(id.startsWith("seed:")){ const sp=id.slice(5); C=TI_PX*.62; S=C/150;
        const G=SPECIES[sp].grow, wet=G&&G.on.some(k=>k==="mer"||k==="nappe");   // plantes d'eau : sur une flaque, pas sur la terre
        S=ICON_LOW.has(sp)?1:.6; g.fillStyle=wet?"rgba(96,162,214,.9)":"rgba(110,78,52,.85)"; g.beginPath(); g.ellipse(48,88,wet?36:28,wet?8:7,0,0,7); g.fill();
        drawPlant(sp,1,48,88,0,0,1); ok=true; }
      else { const ic=iconCell(id); if(ic){ const [c0,ter]=ic, c=JSON.parse(JSON.stringify(c0)); state.terrain=[ter||null]; state.grid=[c]; C=TI_PX*.84*(ICON_ZOOM[id]||1); S=C/150;
        const x=(TI_PX-C)/2, y=(TI_PX-C)/2; drawIconCell(c,x,y,1);
        ok=true; } }
    }
  }catch(e){ ok=false; console.warn("vignette",id,e); }
  finally{ ctx=keep.ctx; C=keep.C; S=keep.S; state.grid=keep.grid; state.terrain=keep.terrain; }
  return ICON_CACHE_T[id]=ok?cvs.toDataURL():null;
}
