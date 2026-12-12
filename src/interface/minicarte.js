"use strict";
// La mini-carte et les boutons de vue.

// ---------- Mini-carte ----------
// un pixel par case : brouillard, terrains, bâtiments, Cœur, escargot, et le cadre de ce qu'on voit
let miniOn=innerWidth>=700;
const MINI_COL={fog:[58,52,46],ground:[214,196,160],fertile:[118,176,88],quartz:[160,150,178],nappe:[84,150,206],cratere:[150,124,96],
  b:[110,78,48],p:[52,120,52],h:[230,90,200],m:[150,100,210],other:[90,90,110],serre:[48,90,104],marais:[190,204,150],grotte:[200,192,208],plateau:[226,186,146]};
function drawMini(){
  const cv2=$("mini"); document.body.classList.toggle("nomini",!miniOn); if(!miniOn) return;
  const g=cv2.getContext("2d"), img=g.createImageData(COLS,ROWS), d=img.data;
  for(let i=0;i<COLS*ROWS;i++){
    let col;
    if(state.fog[i]) col=MINI_COL.fog;
    else { const c=state.grid[i];
      if(c) col=MINI_COL[c.t]||MINI_COL.other;
      else { const tr=state.terrain[i], bi=biomeOf(i); col=tr?TLOOK[tr].mini:bi?BIOMES[bi].ground[1]:MINI_COL.ground; } }
    d[i*4]=col[0]; d[i*4+1]=col[1]; d[i*4+2]=col[2]; d[i*4+3]=255;
  }
  g.putImageData(img,0,0);
  const {c0,c1,r0,r1}=visRange(); g.strokeStyle="#fff"; g.lineWidth=1; g.strokeRect(c0+1.5,r0+1.5,Math.max(2,c1-c0-3),Math.max(2,r1-r0-3));
  const e=expPos(state.exp); if(e){ g.fillStyle="#ffb84a"; g.fillRect(e.c-1.5,e.r-1.5,3,3); }
}
$("mini").addEventListener("pointerdown",e=>{ const r=e.currentTarget.getBoundingClientRect(), c=(e.clientX-r.left)/r.width*COLS, rr=(e.clientY-r.top)/r.height*ROWS;
  GX=W/2-c*C; GY=H/2-rr*C; clampCam(); drawMini(); });
$("bMap").onclick=()=>{ miniOn=!miniOn; drawMini(); };
$("bLab").onclick=()=>openArbre();
// la vue des flux : habituelle → le réseau en lumière → le jardin seul → habituelle
const FLUX_NAMES=["Vue habituelle.","Vue des flux : chaque liane luit de ce qu'elle porte, et le mycélium se montre.","Vue du milieu : en bleu le froid, en orange la sécheresse, en violet l'ombre, en gris le sol stérile. Touchez le sol pour l'entendre en mots.","Le jardin seul : lianes et filaments s'effacent presque."];
function refreshFlux(){ const b=$("bFlux"); if(b){ b.classList.toggle("on",flowMode>0); b.textContent=["〰️","🔆","🌡️","🌿"][flowMode]; } }
$("bFlux").onclick=()=>{ initAudio(); flowMode=(flowMode+1)%4; flowT=performance.now(); envPaintT=-1e9; refreshFlux(); tone(freq([0,7,9,4][flowMode]),.06,.6,"sine"); toast(FLUX_NAMES[flowMode],4500); };
refreshFlux();
