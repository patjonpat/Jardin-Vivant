"use strict";
// Lire les flux : où va ce que donne une plante, ce qui la nourrit, et pourquoi elle a faim.

// ---------- lire les flux : où va ce que donne une plante, et ce qui la nourrit ----------
// les chemins de lianes qui partent de la plante en i : une liste de {cells, sink} (les cases dans l'ordre, et la destination)
function tracePaths(i){
  const src=state.grid[i], out=[]; if(!src||!OUT_T.has(src.t)) return out; const H=hubMain();
  const st=[[nbr(i,src.o||0),src.o||0,[i]]];
  for(let n=0;st.length&&n<900;n++){ const [j,d,p]=st.pop(); if(j<0||p.includes(j)) continue; const c=state.grid[j]; if(!c) continue; const q=p.concat(j);
    if(c.t==="b"){ st.push([nbr(j,c.d),c.d,q]); continue; }
    if(c.t==="x"){ st.push([nbr(j,d),d,q]); continue; }
    if(c.t==="r"){ (c.outs?c.outs:c.jd!=null&&c.jd>=0?[c.jd]:[0,1,2,3].filter(e=>e!==(d+2)%4)).forEach(e=>st.push([nbr(j,e),e,q])); continue; }
    if(c.t==="u"){ const v=c.link!=null?state.grid[c.link]:null; if(v) st.push([nbr(c.link,v.d),v.d,q.concat(c.link)]); continue; }
    if(c.t==="v"){ st.push([nbr(j,c.d),c.d,q]); continue; }
    if(!canReceive({t:"b"},d,c)&&!(c.t==="p"||c.t==="m"||c.t==="tb")) continue;
    out.push({cells:q,sink:c.t==="h"?H:j}); }
  return out; }
// tout ce qui touche une plante : lianes qui partent d'elle, lianes qui arrivent à elle, mycélium dans les deux sens
function flowsOf(i){
  const G=state.grid, c=G[i], H=hubMain(), isHub=k=>!!G[k]&&G[k].t==="h", me=isHub(i)?H:i;
  const out=tracePaths(i), into=[];
  const srcs=new Set(Object.values(state.links||{}).map(l=>l.a)); G.forEach((q,j)=>{ if(q&&(q.t==="p"||q.t==="m"||q.t==="tb")&&q.o!=null&&j!==i) srcs.add(j); });
  for(const a of srcs){ if(a===i) continue; for(const P of tracePaths(a)) if(P.sink===me) into.push(P); }
  const myOut=[], myIn=[]; if(c&&rootAt(i)){ const it=c.t==="tb"?bulbMain(c):c.t==="m"?(c.rec?recOut(c.rec):null):c.t==="p"&&c.sp&&MAKES[c.sp]?MAKES[c.sp][0]:null;
    for(const j of mycoPeers(i)){ const q=G[j]; if(!q||!rootAt(j)) continue;
      if(it&&mycoSrc(c,i)&&mycoCould(q,it)) myOut.push(j);
      const jt=q.t==="tb"?bulbMain(q):q.t==="m"?(q.rec?recOut(q.rec):null):q.t==="p"&&q.sp&&MAKES[q.sp]?MAKES[q.sp][0]:null; if(jt&&mycoSrc(q,j)&&mycoCould(c,jt)) myIn.push(j); } }
  return {out,into,myOut,myIn}; }
// pourquoi une plante qui assemble a-t-elle faim (1.19.2) ? sa matière la plus basse, et qui pourrait la lui donner :
// les lianes qui en portent jusqu'à elle, les voisines à portée du mycélium qui en font (et celles qui dorment),
// et les autres plantes qui en boivent autour (elles se la partagent). null si elle n'a pas faim.
const madeHere=(q,j,k)=>!!q&&mycoSrc(q,j)&&(q.t==="tb"?((q.q||{})[k]||0)>0:q.t==="m"?recOut(q.rec)===k:q.t==="p"&&!!MAKES[q.sp]&&MAKES[q.sp][0]===k);
const asleep=(q,j)=>!!q&&q.t==="p"&&!!SPECIES[q.sp]&&(zoneAt(q,j)<2||!!(q.miss&&q.miss.length));
function hungerWhy(i){ const c=state.grid[i]; if(!c||c.t!=="m"||!c.plant||!MREC[c.rec]) return null;
  const F=c.feed||{}, k=Object.keys(MREC[c.rec].in).sort((a,b)=>(F[a]||0)-(F[b]||0))[0]; if((F[k]||0)>=.5) return null;
  const G=state.grid, lianes=flowsOf(i).into.filter(P=>{ const a=P.cells[0], q=G[a]; return !!q&&(linkItem(a)===k||(q.t==="tb"&&((q.q||{})[k]||0)>0)); }).length;
  let srcs=0, sleep=0; const rivals=[];
  if(rootAt(i)) for(const j of mycoPeers(i)){ const q=G[j]; if(!q||!rootAt(j)) continue;
    if(madeHere(q,j,k)||(q.t==="p"&&q.g>=1&&!q.meta&&!q.choose&&!!MAKES[q.sp]&&MAKES[q.sp][0]===k)){ srcs++; if(asleep(q,j)) sleep++; }
    else if(q.t==="m"&&q.plant&&mycoCould(q,k)) rivals.push(j); }
  return {k,lianes,srcs,sleep,rivals}; }
