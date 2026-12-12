"use strict";
// Les pousses : métamorphose sur un milieu, choix des formes, goût, devenir une plante qui assemble ou un bulbe.

// métamorphose d'une pousse posée sur un milieu (FORMS) : deux temps, puis le joueur choisit sa forme
const metaDur=c=>META_T[c.meta.st]*(c.meta.to?META_ASM:(state.forms&&state.forms[c.meta.k]?META_KNOWN:1));
// sur la prairie (terre fertile), la pousse ne se transforme pas d'elle-même : elle reste pousse, et une pastille propose ses formes (1.22)
const FREE_FORMS=new Set(["fertile"]);
function startMeta(c,i){ const k=formKey(i); if(c.sp==="prim"&&FORMS[k]&&!FREE_FORMS.has(k)) c.meta={k,st:0,t:0}; }
// les formes qu'une pousse peut prendre là où elle est, si le joueur le veut (la prairie)
function formOptions(c,i){ if(!c||c.sp!=="prim"||c.g<1||c.meta||c.choose) return []; const k=formKey(i); return FREE_FORMS.has(k)&&FORMS[k]?FORMS[k].filter(sp=>formLives(sp,i)):[]; }
// ce que la pastille annonce : ce que la pousse a goûté, et les formes de la prairie
const pastilleOpts=(c,i)=>[...canBecome(c),...formOptions(c,i).map(sp=>"sp:"+sp)];
function tickMeta(c,i,dt){
  const z=zoneAt(c,i); if(z<2) return;   // trop sombre pour grandir : elle attend la lumière (1.20)
  dt*=metaBoost(i)*envF(c,i)*(z===3?1.5:1);   // épanouie, elle se transforme plus vite
  if(c.g<1){ c.g=Math.min(1,c.g+dt/GROW_TIME*3); return; }   // elle pousse d'abord
  if(c.choose) return;
  c.meta.t+=dt; if(c.meta.t<metaDur(c)) return;
  c.meta.t=0; c.meta.st++;
  if(c.meta.st<2) return;
  if(c.meta.to){ becomeAsm(c,i); return; }
  c.meta.st=2; c.choose=1; metaReady(i);   // l'interface propose les deux formes
}
// le joueur a choisi : la pousse prend cette forme, et la retient pour la prochaine fois
function chooseForm(i,sp){
  const c=state.grid[i]; if(!c||!c.meta||!c.choose) return false;
  if(sp==="prim"){ c.meta=null; c.choose=0; c.stay=1; return true; }   // elle reste pousse : elle goûtera ce qu'on lui apporte, même sur un milieu
  const k=c.meta.k; if(!FORMS[k]||!FORMS[k].includes(sp)||!formLives(sp,i)) return false;
  if(sp==="lan"){ state.grid[i]={t:"ln",oil:0,o:c.o||0}; (state.forms=state.forms||{})[k]=sp; if(!state.disc.includes(sp)) state.disc.push(sp); relinkFrom(i); return true; }   // la lanterne : une plante à part, qui ne récolte rien
  c.sp=sp; c.meta=null; c.choose=0; c.tm=0; c.g=1; (state.forms=state.forms||{})[k]=sp;
  if(!state.disc.includes(sp)) state.disc.push(sp);
  relinkFrom(i);
  return true;
}
// une pousse sur la terre goûte ce qu'on lui apporte : les ressources des rêves de l'arbre
const tasteRecs=c=>c.meta&&c.meta.to?(MREC[c.meta.to]?[c.meta.to]:[]):(state.dreams||[]);
function tasteOk(c){ return c.sp==="prim"&&!!c.taste&&!(c.meta&&!c.meta.to); }
function taste(c,i,type){
  const before=canBecome(c).length;
  if(type==="argile"){ if(!tasteOk(c)||c.meta||c.taste.argile) return false; c.taste.argile=1; }   // l'argile : elle pourra devenir un bulbe, là où elle est
  else { if(!tasteOk(c)||!tasteRecs(c).some(r=>MREC[r].in[type])||(c.taste[type]||0)>=3) return false; c.taste[type]=(c.taste[type]||0)+1; }
  if(!before&&!c.meta&&canBecome(c).length) canBorn(i,canBecome(c));   // une pastille apparaît : c'est le joueur qui choisira (1.16.2)
  return true;
}
// ce que la pousse peut devenir, maintenant qu'elle a goûté : les plantes rêvées dont elle a toutes les matières, et le bulbe si elle a goûté l'argile.
// Elle ne change pas d'elle-même : une pastille l'annonce, et le joueur choisit (ou la laisse pousse).
function canBecome(c){ if(!c||c.sp!=="prim"||!c.taste||c.meta) return [];
  const out=(state.dreams||[]).filter(r=>MREC[r]&&Object.keys(MREC[r].in).every(k=>c.taste[k]>0)); if(c.taste.argile) out.push("bulbe"); return out; }
// ce que le joueur peut choisir en touchant la pousse : ce qu'elle a goûté, et le bulbe dès que le jardin en a eu un (1.19.1).
// Ce choix-là ne fait pas naître de pastille : elle ne dit que ce que la pousse a goûté.
function becomeList(c,i){ const out=canBecome(c); if(i!=null) out.push(...formOptions(c,i).map(sp=>"sp:"+sp));
  if(c&&c.sp==="prim"&&c.g>=1&&!c.meta&&!c.choose&&state.bulbKnown&&!out.includes("bulbe")) out.push("bulbe"); return out; }
// le joueur choisit : la pousse commence à devenir cette plante
function becomeStart(i,r){ const c=state.grid[i]; if(!becomeList(c,i).includes(r)) return false;
  if(r.startsWith("sp:")){ c.meta={k:formKey(i),st:2,t:0}; c.choose=1; return chooseForm(i,r.slice(3)); }   // une forme de la prairie : tout de suite
  c.meta={to:r,st:0,t:0}; return true; }
// la pousse devient la plante qui assemble : elle travaille comme une machine (mêmes recettes), avec ce qu'elle a déjà goûté
function becomeAsm(c,i){
  if(c.meta.to==="bulbe"){ state.grid[i]={t:"tb",q:{},o:c.o||0}; state.bulbKnown=1; relinkFrom(i); asmBorn("bulbe",i); return; }
  const r=c.meta.to, feed={}; for(const k in MREC[r].in) feed[k]=Math.min(1,(c.taste[k]||0)*FEED_GAIN/MREC[r].in[k]);   // ce qu'elle a goûté la nourrit déjà
  state.grid[i]={t:"m",k:MREC[r].m,rec:r,plant:1,feed,out:null,prog:0,o:c.o||0};
  relinkFrom(i); asmBorn(r,i);
}
