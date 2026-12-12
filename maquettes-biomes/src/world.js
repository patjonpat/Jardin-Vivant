"use strict";
// Le Jardin vivant : état de la partie : génération de la carte, brouillard, nouvelle partie, sauvegarde.
// Scripts classiques partagés (pas de modules ES) : voir l'ordre de chargement dans index.html.

const idx=(c,r)=>r*COLS+c;
// distance (en cases) entre une case et le centre du Cœur
const hubDist=(c,r)=>Math.max(Math.abs(c-(HUB[0]+.5)),Math.abs(r-(HUB[1]+.5)));
// ---------- Biomes ----------
// La prairie entoure le Cœur. Au-delà, des « graines de biome » sont semées sur la carte (deux par biome) :
// chaque case appartient au biome de la graine la plus proche. Un léger ondoiement rend les frontières naturelles.
let BSEEDS=[];
const BIOME_MAP=new Uint8Array(COLS*ROWS);   // 0 = prairie, k+1 = BIOME_LIST[k]
const wobble=(c,r)=>Math.sin(c*.21+r*.13)*3+Math.sin(c*.07-r*.19)*4+Math.sin((c+r)*.37)*1.5;
function genSeeds(){
  const types=[...BIOME_LIST,...BIOME_LIST].sort(()=>Math.random()-.5), out=[];
  for(let g=0;g<20000&&out.length<types.length;g++){
    const c=4+Math.floor(Math.random()*(COLS-8)), r=4+Math.floor(Math.random()*(ROWS-8));
    if(Math.hypot(c-HUB[0]-.5,r-HUB[1]-.5)<BIOME_DIST+12||out.some(([a,b])=>Math.hypot(a-c,b-r)<26)) continue;
    out.push([c,r,types[out.length]]);
  }
  return out;
}
function computeBiomes(seeds){
  BSEEDS=seeds;
  for(let r=0;r<ROWS;r++) for(let c=0;c<COLS;c++){
    const w=wobble(c,r), i=r*COLS+c;
    if(Math.hypot(c-HUB[0]-.5,r-HUB[1]-.5)+w<BIOME_DIST||!seeds.length){ BIOME_MAP[i]=0; continue; }
    let best=0, bd=1e9; seeds.forEach(([a,b,t])=>{ const d=Math.hypot(a-c,b-r)+w*.8; if(d<bd){ bd=d; best=BIOME_LIST.indexOf(t)+1; } });
    BIOME_MAP[i]=best;
  }
}
const biomeOf=i=>BIOME_LIST[BIOME_MAP[i]-1]||null;
const biomeAt=(c,r)=>biomeOf(r*COLS+c);
// zone visible en début de partie autour du Cœur
const START_VIEW=(c,r)=>Math.abs(c-(HUB[0]+.5))<=7.5&&Math.abs(r-(HUB[1]+.5))<=5.5;
// jardin de départ : 3×3 cases fertiles à gauche du Cœur, une fougère reliée au Cœur par 3 tapis
const START_GARDEN={c0:HUB[0]-6,r0:HUB[1]-1};

// gisements (minerais, eaux, geysers) : deux gisements de nature différente gardent toujours une case d'écart,
// pour que les machines de l'un ne se serrent pas contre celles de l'autre
const DEPOSIT=t=>!!t&&(t in ORES||t in WATERS||t==="geyser");
function crowds(T,type,c,r){
  if(!DEPOSIT(type)) return false;
  for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){ const x=c+dx, y=r+dy; if(x<0||y<0||x>=COLS||y>=ROWS) continue; const o=T[idx(x,y)]; if(o&&o!==type&&DEPOSIT(o)) return true; }
  return false;
}
// une tache de terrain : part de (c,r) et grandit case par case jusqu'à `size` cases libres
function growPatch(T,type,c,r,size){
  if(T[idx(c,r)]||hubDist(c,r)<3||crowds(T,type,c,r)) return 0;
  const cells=[[c,r]]; T[idx(c,r)]=type; let k=1, g=0;
  while(k<size&&g<size*12){ g++;
    const [x,y]=cells[Math.floor(Math.random()*cells.length)], [dx,dy]=DIRS[Math.floor(Math.random()*4)], nx=x+dx, ny=y+dy;
    if(nx<0||ny<0||nx>=COLS||ny>=ROWS||T[idx(nx,ny)]||hubDist(nx,ny)<3||crowds(T,type,nx,ny)) continue;
    T[idx(nx,ny)]=type; cells.push([nx,ny]); k++; }
  return k;
}
// fréquence relative des terrains selon le biome (centre = prairie autour du Cœur)
const TERRAIN_MIX={
  centre:{fertile:1.6,quartz:1,nappe:1,cratere:.3,fer:.25,charbon:.3,argile:.15},
  marais:{nappe:3.2,fertile:1.2,argile:1,quartz:.4,cratere:.1,petrole:.35},
  grotte:{quartz:3,fer:.8,opale:.35,fertile:.4,nappe:.3,cratere:.3},
  plateau:{cratere:2.4,quartz:.8,uranium:.25,fertile:.5,nappe:.3,petrole:.25},
  serre:{fertile:2.4,nappe:.8,quartz:.4,cratere:.2},
  desert:{sable:4,quartz:.6,soufre:.25,cratere:.3,fertile:.15,petrole:.4},
  montagne:{roche:3,fer:1.4,charbon:1.4,uranium:.25,nappe:.3},
  cote:{mer:4,sable:1,argile:.8,fertile:.4},
  volcan:{roche:1.5,soufre:1.6,geyser:.9,charbon:.6}
};
// taille des taches [min, max] : la mer, les dunes et les rochers forment de grandes étendues, les gisements rares sont petits
const PATCH_SIZE={acide:[6,18],cuivre:[3,6],petrole:[3,7],mer:[14,42],sable:[10,30],roche:[6,22],opale:[2,4],uranium:[2,5],geyser:[1,2]};
const patchSize=t=>{ const [a,b]=PATCH_SIZE[t]||[3,9]; return a+Math.floor(Math.random()*(b-a+1)); };
function pickWeighted(w){ const tot=Object.values(w).reduce((a,b)=>a+b,0); let x=Math.random()*tot; for(const k in w){ x-=w[k]; if(x<=0) return k; } return Object.keys(w)[0]; }
function genTerrain(){
  const T=Array(COLS*ROWS).fill(null);
  for(let c=0;c<3;c++) for(let r=0;r<3;r++) T[idx(START_GARDEN.c0+c,START_GARDEN.r0+r)]="fertile";
  // près du Cœur, dans la zone visible ou juste autour : de quoi démarrer sans attendre
  const near=(type,size,min,max)=>{ for(let g=0;g<400;g++){   // point tiré dans le carré autour du Cœur
    const c=HUB[0]+Math.round((Math.random()*2-1)*(max+1)), r=HUB[1]+Math.round((Math.random()*2-1)*(max+1)), d=hubDist(c,r);
    if(d>=min&&d<=max&&growPatch(T,type,c,r,size)) return; } };
  near("quartz",4,4,5); near("nappe",4,4,5); near("fertile",5,4,5);
  near("quartz",6,7,12); near("nappe",5,7,12); near("fertile",6,7,12); near("fertile",6,7,12); near("cratere",3,9,14);
  // partout ailleurs : environ une tache pour 38 cases, dont la nature dépend du biome
  const N=Math.round(COLS*ROWS/38);
  for(let n=0;n<N;n++){ const c=Math.floor(Math.random()*COLS), r=Math.floor(Math.random()*ROWS);
    if(hubDist(c,r)<7) continue;
    const t=pickWeighted(TERRAIN_MIX[biomeAt(c,r)||"centre"]); growPatch(T,t,c,r,patchSize(t)); }
  return T;
}
// une partie neuve : l'Arbre-monde, sa Pousse primordiale, ses racines, une petite prairie
function fresh(){
  const bseeds=genSeeds(); computeBiomes(bseeds);
  // ce que les anciennes recherches ouvraient est là d'emblée (les ressources de base, les recettes rêvables)
  const tech={sap:1,light:1,note:1,forage:1,pompe:1,dist:1,cristal:1,split:1}, terrain=genTerrain(), grid=Array(COLS*ROWS).fill(null);
  for(let dx=0;dx<2;dx++) for(let dy=0;dy<2;dy++) grid[idx(HUB[0]+dx,HUB[1]+dy)]={t:"h",main:dx===0&&dy===0};
  grid[idx(HUB[0]-1,HUB[1]+1)]={t:"p",sp:"prim",g:1,tm:0,o:0,taste:{}};   // la Pousse primordiale, au pied de l'arbre
  organicTerrain(terrain);
  const root=terrain.map((_,i)=>hubDist(i%COLS,Math.floor(i/COLS))<=ROOT_START+.5?1:0);
  root.forEach((r,i)=>{ if(r&&terrain[i]==="nappe") terrain[i]=null; });   // l'arbre naît loin de l'eau : sa première soif l'y mènera
  startMeadow(terrain,grid);
  const sh=genShadows(terrain,grid,root);   // 1.20 : les ombres suspendues de la Serre néon
  const fog=terrain.map((_,i)=>!START_VIEW(i%COLS,Math.floor(i/COLS)));
  return {v:9,arbre:1,bseeds,disc:["prim"],ins:30,terrain,grid,fog,root,exp:null,expN:0,tech,stock:{},
    dark:sh.dark,puits:sh.puits,shadeMig:1,wish:{n:0,got:0,v:5},meadowQ:[],meadowN:0,meadowCells:0,dreams:[],tasted:{},forms:{},got:{},made:{},used:{},t:Date.now()};
}
// l'Arbre-monde (1.7) : un paysage plus organique. Les taches de terrain se regroupent en régions (filtre de majorité),
// les petites taches isolées disparaissent, et il n'y a plus de terre fertile : c'est l'arbre qui la fait naître (geste Prairie)
const ORGANIC_T=new Set(["fertile","quartz","nappe","fer","charbon","argile","soufre","cuivre","sable","roche"]);   // les terrains rares (geyser, cratère, opale…) restent tels quels
function organicTerrain(T){
  const N=COLS*ROWS, isOrg=k=>!T[k]||ORGANIC_T.has(T[k]);
  for(let it=0;it<3;it++){ const nx=T.slice();
    for(let i=0;i<N;i++){ if(!isOrg(i)) continue; const c0=i%COLS, r0=i/COLS|0, cnt={}; let own=0;
      for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){ const cc=c0+dc, rr=r0+dr; if(cc<0||rr<0||cc>=COLS||rr>=ROWS) continue; const v=T[rr*COLS+cc]; if(v===T[i]) own++; if(v&&ORGANIC_T.has(v)) cnt[v]=(cnt[v]||0)+1; }
      let best=null, bn=0; for(const k in cnt) if(cnt[k]>bn){ bn=cnt[k]; best=k; }
      if(bn>=5) nx[i]=best; else if(T[i]&&own<=2) nx[i]=null; }
    for(let i=0;i<N;i++) T[i]=nx[i]; }
  const seen=new Uint8Array(N);   // les régions trop petites (moins de 6 cases) s'effacent
  for(let i=0;i<N;i++){ if(seen[i]||!T[i]||!ORGANIC_T.has(T[i])) continue; const t=T[i], comp=[i]; seen[i]=1;
    for(let h=0;h<comp.length;h++){ const j=comp[h]; const jc=j%COLS, jr=j/COLS|0; for(const [dc,dr] of [[1,0],[-1,0],[0,1],[0,-1]]){ const cc=jc+dc, rr=jr+dr; if(cc<0||rr<0||cc>=COLS||rr>=ROWS) continue; const k=rr*COLS+cc; if(!seen[k]&&T[k]===t){ seen[k]=1; comp.push(k); } } }
    if(comp.length<6) comp.forEach(j=>T[j]=null); }
  for(let i=0;i<N;i++) if(T[i]==="fertile") T[i]=null;
  // de quoi commencer : une nappe et un filon de quartz à quelques pas de l'arbre, en régions arrondies
  const near=(t,r,seen)=>{ for(let i=0;i<N;i++){ const c=i%COLS, rr=i/COLS|0, d=hubDist(c,rr); if(T[i]===t&&d>ROOT_START+1&&d<r&&(seen==null||START_VIEW(c,rr)===seen)) return true; } return false; };
  const blob=(t,ang,dist,rad)=>{ const cx=HUB[0]+1+Math.cos(ang)*dist, cy=HUB[1]+1+Math.sin(ang)*dist;
    for(let r=Math.floor(cy-rad-1);r<=cy+rad+1;r++) for(let c=Math.floor(cx-rad-1);c<=cx+rad+1;c++){ if(c<0||r<0||c>=COLS||r>=ROWS) continue; const w=Math.sin(c*1.3+r*.7)*.45; if(Math.hypot(c+.5-cx,r+.5-cy)<rad+w) T[r*COLS+c]=t; } };
  if(!near("nappe",8,true)) blob("nappe",.6,6.3,1.8);   // l'eau se voit dès le départ (la soif)
  if(!near("quartz",8,true)&&!near("quartz",13,false)) blob("quartz",3.3,10.5,1.7);
  if(!near("charbon",18)) blob("charbon",4.4,13,1.6);   // le chapitre deux : une veine de charbon et un filon de fer, plus loin sous la brume
  if(!near("fer",19)) blob("fer",5.6,14,1.6);
  if(!near("argile",19)) blob("argile",1.9,13,1.6);   // 1.15 : de l'argile, pour la Potière et ses bulbes
  for(let i=0;i<N;i++) if(T[i]==="petrole"||T[i]==="uranium") T[i]=null;   // 1.19 : ni pétrole ni uranium dans un monde vivant
  for(let i=0;i<N;i++){ const t=T[i]; if(!t||!ORGANIC_T.has(t)) continue;   // une région coupée par une autre ne laisse pas de case isolée
    const c=i%COLS, r=i/COLS|0; if(![[1,0],[-1,0],[0,1],[0,-1]].some(([dc,dr])=>{ const cc=c+dc, rr=r+dr; return cc>=0&&rr>=0&&cc<COLS&&rr<ROWS&&T[rr*COLS+cc]===t; })) T[i]=null; }   // le quartz attend sous la brume, à quelques pas : il y scintille, et l'escargot le trouvera
}
// une partie d'avant l'argile : on en dépose une région sous la brume, à quelques pas (sans toucher à ce qui pousse)
function ensureClay(){
  for(let i=0;i<COLS*ROWS;i++) if(state.terrain[i]==="argile"&&hubDist(i%COLS,i/COLS|0)<22) return false;
  for(const [ang,dist] of [[1.9,13],[2.6,14],[1.2,15],[3.9,15]]){ const cx=HUB[0]+1+Math.cos(ang)*dist, cy=HUB[1]+1+Math.sin(ang)*dist, cells=[];
    for(let r=Math.floor(cy-3);r<=cy+3;r++) for(let c=Math.floor(cx-3);c<=cx+3;c++){ if(c<0||r<0||c>=COLS||r>=ROWS) continue; const i=idx(c,r);
      if(Math.hypot(c+.5-cx,r+.5-cy)<1.6+Math.sin(c*1.3+r*.7)*.45&&!state.terrain[i]&&!state.grid[i]&&!state.root[i]) cells.push(i); }
    if(cells.length>=6){ cells.forEach(i=>state.terrain[i]="argile"); return true; } }
  return false; }
// les ombres suspendues (1.20) : dans la Serre néon, des grottes (une voûte de falaise autour d'une poche de nuit noire, une entrée,
// un puits au milieu, de l'humus au fond) et des canyons (deux parois de falaise, un fond d'ombre). Jamais sur une case construite
// ou enracinée. Rend {dark, puits} (les cases de nuit noire et les puits) ; la carte T est modifiée sur place.
function genShadows(T,grid,root){ const out={dark:[],puits:[]}; const S=(BSEEDS||[]).find(s=>s[2]==="serre"); if(!S) return out;
  const ok=(c,r)=>c>=1&&r>=1&&c<COLS-1&&r<ROWS-1&&biomeAt(c,r)==="serre"&&hubDist(c,r)>BIOME_DIST+3, I=(c,r)=>r*COLS+c;
  const free=i=>!grid[i]&&!(root&&root[i])&&(!T[i]||ORGANIC_T.has(T[i]));
  const used=new Set(), R=Math.random;
  let caves=0;
  for(let t=0;t<80&&caves<2;t++){ const cx=S[0]+(R()-.5)*22, cy=S[1]+(R()-.5)*22, rx=3.6+R()*.8, ry=2.6+R()*.6, a0=R()*6.283, cells=[];
    let good=true;
    for(let r=Math.floor(cy-ry-2);r<=cy+ry+2&&good;r++) for(let c=Math.floor(cx-rx-2);c<=cx+rx+2;c++){ const dx=(c+.5-cx)/rx, dy=(r+.5-cy)/ry, d=Math.hypot(dx,dy); if(d>=1.5) continue;
      if(!ok(c,r)||!free(I(c,r))||used.has(I(c,r))){ good=false; break; } cells.push([c,r,d,Math.atan2(dy,dx)]); }
    if(!good) continue; caves++;
    const near=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
    for(const [c,r,d,a] of cells){ const i=I(c,r); used.add(i);
      for(let dr=-2;dr<=2;dr++) for(let dc=-2;dc<=2;dc++) used.add(I(c+dc,r+dr));
      if(d>=1){ T[i]=near(a,a0)<.38?null:"falaise"; continue; }   // la voûte, et son entrée
      T[i]=null; out.dark.push(i);
      if(d<.62&&d>.2&&near(a,a0+Math.PI)<.9) T[i]="humus";   // au fond, loin de l'entrée : de l'humus, pour les Mycènes
    }
    const pc=Math.floor(cx), pr=Math.floor(cy); for(const [c,r] of [[pc,pr],[pc+(Math.cos(a0)>0?1:-1),pr]]){ const i=I(c,r); if(out.dark.includes(i)){ out.dark.splice(out.dark.indexOf(i),1); T[i]=null; out.puits.push(i); } }   // le puits : le jour tombe par une ouverture de la voûte
  }
  let can=0;
  for(let t=0;t<80&&can<2;t++){ let c=S[0]+(R()-.5)*26, r=S[1]+(R()-.5)*26, a=R()*6.283; const path=[];
    for(let k=0;k<18;k++){ a+=(R()-.5)*.7; c+=Math.cos(a); r+=Math.sin(a); const cc=Math.floor(c), rr=Math.floor(r); if(!ok(cc,rr)) break; path.push([cc,rr,a]); }
    if(path.length<12) continue; const floor=new Set(), walls=new Set(); let bad=false;
    path.forEach(([cc,rr,a],k)=>{ const w=k%5<2?1:0, nx=-Math.sin(a), ny=Math.cos(a);
      for(let o=-w;o<=0;o++) floor.add(I(Math.round(cc+nx*o*.9),Math.round(rr+ny*o*.9)));
      for(const s of [1,-1-w]) walls.add(I(Math.round(cc+nx*s),Math.round(rr+ny*s))); });
    for(const i of [...floor,...walls]) if(used.has(i)||!free(i)||!ok(i%COLS,i/COLS|0)) bad=true;
    if(bad) continue; can++;
    for(const i of walls) if(!floor.has(i)) T[i]="falaise";
    for(const i of [...floor,...walls]){ const c0=i%COLS, r0=i/COLS|0; for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++) used.add(I(c0+dc,r0+dr)); }
  }
  for(let i=0;i<COLS*ROWS;i++){ const t=T[i]; if(!t||!ORGANIC_T.has(t)||(grid[i])) continue;   // une région coupée par une falaise ne laisse pas de case isolée
    const c=i%COLS, r=i/COLS|0; if(![[1,0],[-1,0],[0,1],[0,-1]].some(([dc,dr])=>{ const cc=c+dc, rr=r+dr; return cc>=0&&rr>=0&&cc<COLS&&rr<ROWS&&T[rr*COLS+cc]===t; })) T[i]=null; }
  return out; }
// une partie d'avant les ombres : on les creuse dans sa Serre néon, sans toucher à ce qui pousse
function ensureShadows(){ const o=genShadows(state.terrain,state.grid,state.root); state.dark=o.dark; state.puits=o.puits; state.shadeV=(state.shadeV||0)+1; return o.dark.length>0; }
// une petite prairie au pied de l'arbre, pour ses premières pousses (pas sous la Pousse primordiale)
function startMeadow(T,grid){ const cx=HUB[0]-1.6, cy=HUB[1]+2.6;   // d'un seul tenant, en bas à gauche de l'arbre
  for(let r=cy-3|0;r<=cy+3;r++) for(let c=cx-3|0;c<=cx+3;c++){ const i=idx(c,r); if(grid[i]||T[i]||hubDist(c,r)>ROOT_START+.4) continue;
    if(Math.hypot(c+.5-cx,(r+.5-cy)*1.2)<1.75+Math.sin(c*1.7+r*.9)*.35) T[i]="fertile"; } }
// ---------- Sauvegarde ----------
// format compact : terrain et brouillard en chaînes d'un caractère par case, bâtiments en liste [case, objet]
const SAVE_KEY="jardin-arbre-1", OLD_KEYS=["jardin-vivant-1","jardin-labo-7","jardin-labo-6","jardin-labo-5"];   // le Jardin vivant (refondation végétale) commence une nouvelle partie ; l'ancienne reste rangée
const TCODE=Object.fromEntries(Object.entries(TLOOK).map(([k,v])=>[k,v.code]));
const TDEC=Object.fromEntries(Object.entries(TCODE).map(([k,v])=>[v,k]));
function packState(s){
  const o={...s};
  o.terrain=s.terrain.map(t=>t?TCODE[t]:".").join("");
  o.fog=s.fog.map(f=>f?"1":"0").join("");
  if(s.root) o.root=s.root.map(f=>f?"1":"0").join("");
  o.grid=[]; s.grid.forEach((c,i)=>{ if(c) o.grid.push([i,c]); });
  return o;
}
function unpackState(o){
  const s={...o};
  s.terrain=[...o.terrain].map(ch=>TDEC[ch]||null);
  s.fog=[...o.fog].map(ch=>ch==="1");
  if(typeof o.root==="string") s.root=[...o.root].map(ch=>ch==="1"?1:0);
  s.grid=Array(COLS*ROWS).fill(null); o.grid.forEach(([i,c])=>{ s.grid[i]=c; });
  return s;
}
// une partie d'avant la grande carte ne peut pas être reprise : on le signale au joueur
let oldWorld=false;
const expCost=()=>0;   // 1.13 : l'escargot part pour le plaisir (la sève ne se compte plus)
function load(){
  try{
    const o=JSON.parse(localStorage.getItem(SAVE_KEY)||"null");
    if(!o){ oldWorld=OLD_KEYS.some(k=>localStorage.getItem(k)); return null; }
    return restore(o);
  }catch(e){return null}
}
// vérifie une sauvegarde brute (format compact) et la remet en état de jeu ; null si elle ne convient pas
function restore(o){
  try{
    if(!o||o.v!==9||typeof o.terrain!=="string"||o.terrain.length!==COLS*ROWS) return null;
    const s=unpackState(o); computeBiomes(s.bseeds||[]);
    s.stock=s.stock||{}; s.exp=s.exp||null; s.expN=s.expN||0;
    return s;
  }catch(e){return null}
}
let state=(globalThis.VITRINE?null:load())||fresh();   // la vitrine graphique part d'un monde neuf, sans toucher à la partie
let noSave=!!globalThis.VITRINE;   // vrai pendant qu'une partie importée remplace celle-ci (et toujours dans la vitrine)
function save(){ if(noSave) return; try{ state.t=Date.now(); localStorage.setItem(SAVE_KEY,JSON.stringify(packState(state))); }catch(e){} }
// ---------- Code de sauvegarde ----------
// pour emporter une partie d'un appareil à l'autre : "JARDIN1." + base64 de la sauvegarde compressée (deflate),
// ou "JARDIN0." + base64 du texte brut si le navigateur ne sait pas compresser
const CODE_RE=/JARDIN([01])\.([A-Za-z0-9+/=_-]+)/;
const toB64=u=>{ let t=""; for(let i=0;i<u.length;i+=0x8000) t+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000)); return btoa(t); };
const fromB64=b=>Uint8Array.from(atob(b.replace(/-/g,"+").replace(/_/g,"/")),ch=>ch.charCodeAt(0));
const viaStream=async(u,st)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(st)).arrayBuffer());
async function exportCode(s){
  const raw=new TextEncoder().encode(JSON.stringify(packState(s)));
  if(typeof CompressionStream==="function"){ try{ return "JARDIN1."+toB64(await viaStream(raw,new CompressionStream("deflate"))); }catch(e){} }
  return "JARDIN0."+toB64(raw);
}
// renvoie {o} (sauvegarde brute vérifiée) ou {err} (message pour le joueur)
async function importCode(txt){
  const m=CODE_RE.exec(String(txt||"").replace(/\s+/g,""));
  if(!m) return {err:"Ce texte ne ressemble pas à un code de sauvegarde : il doit commencer par JARDIN."};
  let o;
  try{
    let u=fromB64(m[2]);
    if(m[1]==="1"){ if(typeof DecompressionStream!=="function") return {err:"Ce navigateur ne sait pas lire les codes compressés. Essayez avec un navigateur plus récent."};
      u=await viaStream(u,new DecompressionStream("deflate")); }
    o=JSON.parse(new TextDecoder().decode(u));
  }catch(e){ return {err:"Le code est incomplet ou abîmé. Vérifiez qu'il a été copié en entier, jusqu'au dernier caractère."}; }
  if(!o||o.v!==9) return {err:"Ce code vient d'une autre version du monde (avant l'Arbre-monde) : il ne peut pas être repris ici."};
  const ok=typeof o.terrain==="string"&&o.terrain.length===COLS*ROWS&&typeof o.fog==="string"&&o.fog.length===COLS*ROWS&&Array.isArray(o.grid)&&o.stock&&o.tech;
  if(!ok) return {err:"Le code est lisible, mais la partie qu'il contient est abîmée."};
  return {o};
}
let tool="hand";
let muted=false; try{ muted=localStorage.getItem("jardin-muet")==="1"; }catch(e){}   // le choix du son est retenu
const fx=[];
let dayT=DAY_LEN*0.2;
let C=36,GX=0,GY=0;     // taille de case et origine de la carte à l'écran (caméra)
