"use strict";
// La partie : une partie neuve, la sauvegarde (format compact, code de sauvegarde), l'état partagé (state, caméra, heure).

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
