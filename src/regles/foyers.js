"use strict";
// Les foyers : une bouture devient le cœur d'un petit jardin, qui grandit en voyant ses souhaits comblés.

// ---------- les foyers : une bouture devient le cœur d'un petit jardin ----------
const foyerSt=c=>FOYER_ST[Math.min(FOYER_ST.length-1,(c&&c.st)||0)];
const foyerR=b=>foyerSt(state.grid[b]).R;
// le foyer dont le cercle contient la case i (le plus proche), ou -1
function foyerOf(i){ let best=-1, bd=99; for(const b of boutures()){ if(!state.grid[b]||state.grid[b].t!=="t") continue; const d=cheb(i,b); if(d<=foyerR(b)&&d<bd){ bd=d; best=b; } } return best; }
// les cases du cercle d'un foyer
function foyerCells(b){ const out=[], R=foyerR(b), c0=b%COLS, r0=b/COLS|0;
  for(let dr=-R;dr<=R;dr++) for(let dc=-R;dc<=R;dc++){ const cc=c0+dc, rr=r0+dr; if(cc<0||rr<0||cc>=COLS||rr>=ROWS) continue; out.push(rr*COLS+cc); } return out; }
// le petit souhait d'un foyer est-il comblé ?
function foyerWishOk(b){ const c=state.grid[b], w=FOYER_WISH[(c&&c.st)||0]; if(!w) return false; const cells=foyerCells(b);
  if(w.k==="plants") return cells.filter(j=>{ const q=state.grid[j]; return q&&q.t==="p"&&q.sp!=="prim"&&q.g>=1&&!q.meta&&(q.lz==null||q.lz>=2); }).length>=w.n;   // 1.20 : seules comptent les plantes qui croissent là où elles sont
  if(w.k==="asm") return cells.some(j=>{ const q=state.grid[j]; return q&&((q.t==="m"&&q.plant)||q.t==="tb"); });
  if(w.k==="meadow") return cells.filter(j=>state.terrain[j]==="fertile").length>=w.n;
  return false; }
// une fois par seconde : un foyer dont le souhait est comblé grandit (son cercle s'élargit, son tronc aussi)
function tickFoyers(){ for(const b of boutures()){ const c=state.grid[b]; if(!c||c.t!=="t") continue; if(foyerWishOk(b)){ c.st=(c.st||0)+1; boutT=-9; foyerGrew(b,c.st); } } }
