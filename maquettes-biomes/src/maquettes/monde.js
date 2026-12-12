// MAQUETTES DES BIOMES · 1. LE MONDE : la géographie et le climat, rien de vivant.
// La carte du monde tirée de champs continus (altitude, température, humidité, relief, vie du sol, sans anneaux : genWorld,
// worldStats), les numéros des biomes (SERRE pour les Ténèbres, MARAIS, VOLC) et les terrains propres aux maquettes
// (vase, vase noire, cendre, eau libre). Un nouveau biome commence ici : sa place dans BIOME_LIST et ses terrains (TERRAIN, TLOOK).
// Le dessin de la carte (paintWorld) est dans dessin.js.
// ---------- la carte du monde ----------
const at=(dc,dr)=>idx(HUB[0]+dc,HUB[1]+dr);
// ======================================================================================================
// 1. LA CARTE DU MONDE
// ======================================================================================================
const N=COLS, TX=HUB[0]+1, TY=HUB[1]+1;   // le centre de l'arbre
function rng(seed){ let s=seed>>>0||1; return ()=>{ s=(s+0x6D2B79F5)|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function noise(seed){ const R=rng(seed), P=new Float32Array(65536); for(let k=0;k<P.length;k++) P[k]=R();
  const g=(x,y)=>P[((y&255)<<8)|(x&255)];
  const v=(x,y)=>{ const xi=Math.floor(x), yi=Math.floor(y), xf=x-xi, yf=y-yi, u=xf*xf*(3-2*xf), w=yf*yf*(3-2*yf); return (g(xi,yi)*(1-u)+g(xi+1,yi)*u)*(1-w)+(g(xi,yi+1)*(1-u)+g(xi+1,yi+1)*u)*w; };
  return (x,y,o=4)=>{ let a=1,f=1,s=0,n=0; for(let k=0;k<o;k++){ s+=a*v(x*f+k*17.3,y*f+k*9.1); n+=a; a*=.5; f*=2; } return Math.max(0,Math.min(1,(s/n-.5)*2.2+.5)); }; }
const sm=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); };
const gauss=(x,w)=>Math.exp(-(x/w)*(x/w));
// les biomes de la maquette : couleur du jour, de la nuit, ce qui les fait naître, leur défi
const WB={
  prairie:{n:"Prairie de l'arbre",col:[132,178,96],nt:[22,52,44],d:"Ce que l'arbre a déjà fait vivre."},
  nues:{n:"Terres nues",col:[200,190,148],nt:[40,40,46],d:"Tempérées, sans contrainte : le monde avant la vie."},
  tenebres:{n:"Ténèbres",col:[78,84,98],nt:[10,14,30],d:"Le relief s'y plisse en canyons et en grottes : le jour n'y tombe que par des puits. Défi : la lumière."},
  glaces:{n:"Glaces",col:[226,236,242],nt:[60,74,96],d:"Le haut du massif, froid et humide. Défi : le froid ; l'eau y dort en glace."},
  gel:{n:"Désert gelé",col:[184,190,196],nt:[44,50,62],d:"Derrière le massif, à l'abri de la pluie : froid et sec. Défi : le froid et la soif à la fois."},
  desert:{n:"Désert",col:[236,210,156],nt:[62,52,38],d:"Le côté chaud et sec. Défi : la soif ; le soleil y est fort, la rosée rare."},
  sources:{n:"Sources chaudes",col:[176,112,96],nt:[70,24,24],d:"Une altitude chaude : le sol fume, la neige ne tient pas autour."},
  marais:{n:"Marais",col:[112,150,116],nt:[16,40,36],d:"Bas et détrempé, près de la mer. Défi : l'eau en trop."},
  sterile:{n:"Terres stériles",col:[168,156,146],nt:[38,32,36],d:"Un sol qui n'a jamais connu la vie, en plaine comme en altitude. Défi : faire revivre le sol."},
  cote:{n:"Rivage",col:[226,214,176],nt:[40,46,56],d:"Le rivage : sable, argile, sel."},
  mer:{n:"Mer",col:[92,146,176],nt:[10,24,48],d:"Rien n'y prend racine."}};
const WBK=Object.keys(WB);
function genWorld(seed){
  const R=rng(seed*7+3), nA=noise(seed), nB=noise(seed+11), nT=noise(seed+23), nH=noise(seed+37), nS=noise(seed+51), nC=noise(seed+67);
  const th=R()*Math.PI*2, ux=Math.cos(th), uy=Math.sin(th);   // la direction du massif (et du froid)
  const side=R()<.5?1:-1, seaA=th+Math.PI+side*(.9+R()*.5), seaX=TX+Math.cos(seaA)*78, seaY=TY+Math.sin(seaA)*78;   // la mer, du côté chaud
  const dryA=th+Math.PI-side*(.8+R()*.5);   // le désert chaud, de l'autre côté
  const volc=[]; for(let k=0;k<2;k++){ const s=(k?-1:1)*(40+R()*20), a=58+R()*16; volc.push([TX+ux*a-uy*s,TY+uy*a+ux*s]); }   // des sources chaudes aux deux bouts du massif
  const M=N*N, alt=new Float32Array(M), tmp=new Float32Array(M), hum=new Float32Array(M), rug=new Float32Array(M), soil=new Float32Array(M), rid=new Float32Array(M), bio=new Uint8Array(M);
  for(let r=0;r<N;r++) for(let c=0;c<N;c++){ const i=r*N+c, dx=c+.5-TX, dy=r+.5-TY, d=Math.hypot(dx,dy), al=dx*ux+dy*uy, pe=-dx*uy+dy*ux;
    let a=.2+.42*nA(c/46,r/46,5)+.12*nB(c/13,r/13,3);
    a+=.5*gauss(al-52,15)*gauss(pe,62)*(.75+.5*nB(c/22+5,r/22,3));   // le massif, une chaîne de travers face à l'arbre
    a-=.42*gauss(Math.hypot(c-seaX,r-seaY),40);   // la mer
    const edge=Math.min(c,r,N-1-c,N-1-r); a-=.18*(1-sm(0,14,edge))*(gauss(Math.hypot(c-seaX,r-seaY),70));
    a=a*(1-sm(28,12,d))+.42*sm(28,12,d);   // une plaine douce autour de l'arbre
    alt[i]=a;
    let t=.56-.3*(al/90)+.18*(nT(c/38,r/38,3)-.5)-1.5*Math.max(0,a-.55);   // le froid : du côté du massif, et avec l'altitude
    volc.forEach(([x,y])=>{ t+=.9*gauss(Math.hypot(c-x,r-y),8); });
    const calm=sm(26,13,d); t=t*(1-calm)+.52*calm;   // autour de l'arbre, un climat doux
    tmp[i]=t;
    let h=.52+.36*(nH(c/30,r/30,4)-.5)+.38*gauss(Math.hypot(c-seaX,r-seaY),52);
    h-=.45*sm(56,68,al)*gauss(pe,70);   // l'ombre de pluie derrière le massif
    const dd=Math.hypot(c-(TX+Math.cos(dryA)*72),r-(TY+Math.sin(dryA)*72)); h-=.4*gauss(dd,40);
    h=h*(1-calm)+.55*calm; hum[i]=h;
    const ridge=1-Math.abs(2*nC(c/11,r/11,3)-1);   // des plis étroits : canyons et grottes
    const foot=gauss(al-33,9)*gauss(pe,38)*(.65+.7*nC(c/26+40,r/26,2));   // les contreforts du massif, tournés vers l'arbre
    rid[i]=ridge; rug[i]=Math.max(foot*(.55+.45*ridge), Math.pow(ridge,2.2)*(.2+.7*sm(.56,.7,a)));
    soil[i]=nS(c/34,r/34,4)*(1-calm)+.6*calm; }
  const K=k=>WBK.indexOf(k);
  for(let i=0;i<M;i++){ const c=i%N, r=i/N|0, d=Math.hypot(c+.5-TX,r+.5-TY), a=alt[i], t=tmp[i], h=hum[i];
    let b; if(d<8.5+4*(nB(c/7+90,r/7,2)-.5)) b="prairie";
    else if(a<.24) b="mer"; else if(a<.275) b="cote";
    else if(t>.95&&a>.42) b="sources";
    else if(rug[i]>.45&&a>.34) b="tenebres";
    else if(soil[i]<.16) b="sterile";
    else if(t<.28) b=h<.4?"gel":"glaces";
    else if(t>.58&&h<.34) b="desert";
    else if(h>.7&&a<.42) b="marais";
    else b="nues";
    bio[i]=K(b); }
  // où la racine curieuse se perd : la case des Ténèbres la plus proche de l'arbre, à l'entrée d'un pli
  let lost=-1, ld=1e9; for(let i=0;i<M;i++) if(bio[i]===K("tenebres")){ const d=Math.hypot(i%N+.5-TX,(i/N|0)+.5-TY); if(d<ld){ ld=d; lost=i; } }
  const path=[]; if(lost>=0){ const lx=lost%N+.5, ly=(lost/N|0)+.5, a0=Math.atan2(ly-TY,lx-TX), Rr=rng(seed+5); let x=TX, y=TY, a=a0;
    for(let k=0;k<400;k++){ const want=Math.atan2(ly-y,lx-x); a+=(Rr()-.5)*.5+Math.atan2(Math.sin(want-a),Math.cos(want-a))*.25; x+=Math.cos(a)*.6; y+=Math.sin(a)*.6; path.push([x,y]); if(Math.hypot(lx-x,ly-y)<1) break; } }
  return {seed,th,alt,tmp,hum,rug,rid,soil,bio,lost,ld,path,volc};
}
// ---------- le dessin de la carte ----------
const MAP={seed:1+Math.floor(Math.random()*9999),view:"bio",fog:false,night:false,w:null};
function worldStats(){ const W0=MAP.w, out={}; for(let i=0;i<N*N;i++){ const b=WBK[W0.bio[i]], d=Math.hypot(i%N+.5-TX,(i/N|0)+.5-TY); const o=out[b]||(out[b]={n:0,d:1e9}); o.n++; if(d<o.d) o.d=d; } return out; }

// ---------- les Ténèbres ----------
const SERRE=BIOME_LIST.indexOf("serre")+1;
BIOMES.serre.name="Ténèbres"; BIOMES.serre.em="🌑"; BIOMES.serre.d="Le relief s'y plisse en canyons et en grottes : le jour n'y tombe que par des puits.";   // le nom proposé, dans la maquette seulement

// ---------- le Marais ----------
const MARAIS=BIOME_LIST.indexOf("marais")+1;
Object.assign(TERRAIN,{vase:"Vase",vasenoire:"Vase noire",butte:"Îlot asséché"});
Object.assign(TLOOK,{vase:{b:[[10,34,36],[122,146,110]],rim:["rgba(90,220,200,.35)","rgba(74,98,70,.5)"],mini:[110,140,104],code:"v"},
  vasenoire:{b:[[6,8,12],[58,52,50]],rim:["rgba(150,255,140,.25)","rgba(30,26,24,.6)"],mini:[50,46,44],code:"w"},
  butte:{b:[[34,30,20],[150,128,88]],rim:["rgba(255,210,140,.3)","rgba(96,76,48,.55)"],mini:[146,124,86],code:"b"}});

// ---------- le chaud ----------
const VOLC=BIOME_LIST.indexOf("volcan")+1;
const FISS=[];   // les fissures chaudes de la roche (des suites de cases) : la braise vive peut y couler

// ---------- les trois propositions (Héliante, Vannière, volcan) ----------
Object.assign(TERRAIN,{cendre:"Cendre fertile"}); TLOOK.cendre={b:[[40,36,40],[176,166,160]],rim:["rgba(255,190,140,.35)","rgba(110,100,96,.5)"],mini:[170,160,154],code:"z"};

// ---------- les mécaniques pour le plaisir ----------
Object.assign(TERRAIN,{eaulibre:"Eau libre"}); TLOOK.eaulibre={b:[[10,36,56],[120,170,180]],rim:["rgba(110,220,255,.35)","rgba(60,110,120,.5)"],mini:[100,150,165],code:"j"};

// ---------- le froid ----------
// Le sol gelé (terrain « gel ») : la géographie. Son dégel (THAW, dans regles.js) est un état qui va et vient avec le jour.
// L'ubac : les cases à l'ombre d'une crête, que le soleil n'atteint jamais (le relief, rempli par la scène).
Object.assign(TERRAIN,{gel:"Sol gelé"}); TLOOK.gel={b:[[24,34,52],[214,226,236]],rim:["rgba(170,220,255,.35)","rgba(150,175,200,.5)"],mini:[205,218,230],code:"x"};
const UBAC=new Set();

// ---------- les grottes de glace (froid et ténèbres) ----------
// les veines de glace : de la glace claire prise dans la roche des grottes (géographie) ; le bouchon de glace qui scelle
// l'entrée est un état (de l'eau gelée), qui fond et regèle
Object.assign(TERRAIN,{veine:"Veine de glace",bouchon:"Bouchon de glace"});
TLOOK.veine={b:[[30,60,90],[170,215,240]],rim:["rgba(170,230,255,.5)","rgba(120,170,210,.6)"],mini:[160,205,235],code:"y"};
TLOOK.bouchon={b:[[40,80,120],[190,225,245]],rim:["rgba(200,240,255,.6)","rgba(130,180,220,.7)"],mini:[180,220,240],code:"u"};
const VEINS=[];
// le palais des glaces (un merveilleux) : un sol de glace, des colonnes, un lac gelé qui fait miroir
Object.assign(TERRAIN,{glacepal:"Sol de glace",lacgele:"Lac gelé"});
TLOOK.glacepal={b:[[22,40,60],[196,222,238]],rim:["rgba(170,220,255,.35)","rgba(140,175,205,.5)"],mini:[190,215,232],code:"p"};
TLOOK.lacgele={b:[[16,40,70],[150,196,226]],rim:["rgba(200,240,255,.6)","rgba(110,160,200,.6)"],mini:[140,190,220],code:"l"};
const PAL={cols:[],lake:[],e:null,box:null,style:12};   // style : le modèle de palais (A à I et N, O essayés ; M, la caverne bleue en sprites, retenue par Jonas le 9 déc.)

// ---------- le lac acide (le chaud) et les terres blessées ----------
// le lac acide : une eau turquoise qui fume (géographie) ; le sol aux métaux laissé par l'usine (géographie, qu'on soigne :
// son état, HEAL, est dans regles.js) ; les vestiges de l'usine, un décor (des murs, une cheminée, des tuyaux)
Object.assign(TERRAIN,{acide:"Lac acide",metaux:"Sol aux métaux"});
TLOOK.acide={b:[[10,60,64],[120,214,196]],rim:["rgba(170,255,210,.45)","rgba(70,150,130,.6)"],mini:[110,200,180],code:"o"};
TLOOK.metaux={b:[[40,24,40],[150,112,120]],rim:["rgba(220,140,200,.3)","rgba(110,70,80,.5)"],mini:[140,104,112],code:"e"};
BLOCK_T.acide="Un lac acide : rien n'y pousse. Sa vapeur brûle les rives.";
const RUINS=[];   // les vestiges : {k:"mur"|"cheminee"|"tuyau", c0,r0,c1,r1}
// ---------- les terres blessées, lot 1 : le bassin de décantation ----------
// une flaque de boues où finit ce que l'eau a lavé (un état : elle se remplit)
Object.assign(TERRAIN,{boue:"Bassin de boues"});
TLOOK.boue={b:[[26,22,34],[88,80,92]],rim:["rgba(200,170,230,.35)","rgba(70,60,80,.6)"],mini:[84,76,90],code:"d"};
const BASIN={fill:0,cells:[],x:0,y:0,rx:0,ry:0};
