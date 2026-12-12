"use strict";
// L'escargot : ses expéditions, et la brume qu'elles lèvent sur la carte.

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
