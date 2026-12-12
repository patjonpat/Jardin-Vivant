// MAQUETTES DES BIOMES · 2. LES FICHES DES PLANTES : ce qu'est chaque espèce, sans son comportement.
// Une fiche = son entrée dans SPECIES (nom, forme, description), ce qu'elle donne (MAKES), ses besoins (NEEDS, LUX),
// sa bonne distance au chaud (HPREF), si elle vit dans la vase (WET_OK), et les matières nouvelles (ITEMS, GLYPH).
// AJOUTER UNE PLANTE : 1) sa fiche ici ; 2) si elle a un comportement à elle, sa règle dans regles.js ; 3) son dessin dans
// dessin.js (drawForm ou un enrobage de drawPlant) ; 4) sa place dans la fleurothèque (FLX_G, scenes.js).
// ---------- les Ténèbres ----------
// ---------- la fiche des Ténèbres, à l'essai (rien de ceci n'est dans le jeu) ----------
// la Perlière donne la perle ; la Clavaire donne le limon d'ombre, qui ne voyage que par le mycélium et nourrit l'Héliante ;
// les lumières se renforcent : deux lanternes proches font une clairière (mi-ombre), seul lieu d'un foyer et de la Tisseuse.
SPECIES.per={name:"Perlière",em:"🦪",note:21,desc:"Une coupe sombre qui se referme sur une perle, au plus profond du noir. Un rayon de lumière, et elle se tait.",form:"noir",grow:{on:["noir"]}};
LUX.per={live:[0,1],grow:[0,0],best:[0,0]}; MAKES.per=["perle",14]; COST.per=4;
ITEMS.limon={c:"#6a5a86",v:2,n:10,name:"Limon d'ombre",em:"🟣"}; MAKES.cla=["limon",8];
SPECIES.cla.desc="Des doigts de corail aux reflets d'opale. Dans l'ombre, elle laisse un limon qui craint le soleil : il ne voyage que sous terre, par le mycélium.";
SPECIES.hel.desc="Elle ne pousse qu'au fond d'un puits, là où le limon d'ombre rencontre le plein jour. Nourrie de limon, elle boit le rayon et le donne ; à jeun, elle attend.";
GLYPH.limon=g=>{ g.fillStyle="#6a5a86"; g.beginPath(); g.ellipse(0,.15,.72,.5,0,0,7); g.fill(); g.fillStyle="#a99bd0"; g.beginPath(); g.ellipse(-.22,0,.18,.11,-.3,0,7); g.fill(); g.beginPath(); g.ellipse(.25,.25,.12,.08,.2,0,7); g.fill(); };
GLYPH.perle=GLYPH.perle||(g=>{ g.fillStyle="#3c3458"; g.beginPath(); g.arc(0,0,.7,0,7); g.fill(); g.fillStyle="rgba(200,230,255,.8)"; g.beginPath(); g.arc(-.22,-.24,.16,0,7); g.fill(); });
// ---------- la fleurothèque des cinq mondes (dessins originaux, noms de travail validés par Jonas) ----------
const FLORE=[
  {sp:"fum",m:"Le chaud",name:"Fumerolle",it:"soufre",bi:"volcan",tr:"soufre",desc:"Un lichen en petites trompettes jaunes, posé sur la pierre des geysers. Chaque trompette fume doucement : elle boit la vapeur et laisse du soufre au bord."},
  {sp:"gvn",m:"Le froid",name:"Givrine",it:"givre",bi:"montagne",tr:null,desc:"Une étoile de glace à six pétales sur une tige de verre. Elle ne vit que dans le froid et donne le givre, qui fond s'il quitte les Glaces."},
  {sp:"cou",m:"Le froid",name:"Coussinet de neige",it:"sap",bi:"montagne",tr:null,desc:"Un dôme serré de rosettes minuscules, coiffé de neige. Sous lui couve une chaleur qu'il prête à sa voisine."},
  {sp:"rgl",m:"La contamination",name:"Rongelichen",it:"ocre",bi:"grotte",tr:null,desc:"Des cercles gris-vert qui s'étendent sur la roche morte, ponctués de disques orangés. Il la ronge, très lentement, et en tire l'ocre."},
  {sp:"slr",m:"La sécheresse",name:"Solarine",it:"eclat",bi:"desert",tr:null,desc:"Un éventail de feuilles-miroirs qui suit le soleil et le concentre en un point : l'éclat, une lumière qu'on peut porter."},
  {sp:"rds",m:"La sécheresse",name:"Rose des sables",it:"eau",bi:"desert",tr:null,desc:"Sèche, une boule de frondes brunes roulée sur elle-même. Mouillée, elle s'ouvre en rosace verte et garde la rosée."},
  {sp:"spg",m:"L'humidité",name:"Spongieuse",it:"eponge",bi:"marais",tr:null,desc:"Une mousse gonflée, percée de pores, qui boit l'eau en trop. Ce qu'elle a bu voyage avec elle : l'éponge."},
  {sp:"tbr",m:"L'humidité",name:"Tourbière",it:"tourbe",bi:"marais",tr:null,desc:"Des touffes rousses aux têtes en étoile, serrées sur une motte noire. Ce qu'elle laisse en mourant devient la tourbe, une terre très riche."},
  {sp:"per",m:"Les Ténèbres",name:"Perlière",it:"perle",bi:"serre",tr:null,desc:SPECIES.per.desc}];
Object.assign(ITEMS,{braise:{c:"#ff7a3a",v:3,n:7,name:"Braise vive",em:"🔥"},givre:{c:"#bfe8ff",v:3,n:11,name:"Givre",em:"❄️"},eclat:{c:"#ffd84a",v:3,n:13,name:"Éclat",em:"✨"},
  eponge:{c:"#7fb08a",v:2,n:4,name:"Éponge",em:"🧽"},tourbe:{c:"#5a3a2a",v:2,n:3,name:"Tourbe",em:"🟫"},ocre:{c:"#d08a3a",v:3,n:8,name:"Ocre",em:"🟧"}});
const dot=(col,r=.6)=>g=>{ g.fillStyle=col; g.beginPath(); g.arc(0,0,r,0,7); g.fill(); g.fillStyle="rgba(255,255,255,.55)"; g.beginPath(); g.arc(-r*.3,-r*.3,r*.25,0,7); g.fill(); };
GLYPH.braise=dot("#ff7a3a"); GLYPH.givre=g=>{ g.strokeStyle="#bfe8ff"; g.lineWidth=.16; g.lineCap="round"; for(let k=0;k<3;k++){ const a=k*Math.PI/3; g.beginPath(); g.moveTo(-Math.cos(a)*.75,-Math.sin(a)*.75); g.lineTo(Math.cos(a)*.75,Math.sin(a)*.75); g.stroke(); } };
GLYPH.eclat=g=>{ g.fillStyle="#ffd84a"; g.beginPath(); for(let k=0;k<8;k++){ const a=k*Math.PI/4, r=k%2?.3:.8; g.lineTo(Math.cos(a)*r,Math.sin(a)*r); } g.fill(); };
GLYPH.eponge=dot("#7fb08a",.65); GLYPH.tourbe=dot("#5a3a2a",.65); GLYPH.ocre=dot("#d08a3a",.6);
FLORE.forEach(f=>{ if(f.sp==="per") return; SPECIES[f.sp]={name:f.name,em:"🌿",note:3+FLORE.indexOf(f)*2,desc:f.desc}; MAKES[f.sp]=[f.it,12]; COST[f.sp]=4; });

// ---------- le Marais ----------
const WET_OK={spg:1,rsp:1};   // qui vit les pieds dans la vase (complété plus bas par les autres fiches)
// ---------- les nouvelles matières et la Vannière ----------
Object.assign(ITEMS,{gaz:{c:"#b6e08a",v:2,n:6,name:"Gaz de marais",em:"🫧"},gdeau:{c:"#5aa8b0",v:8,n:9,name:"Graine de tourbe",em:"💧"}});
GLYPH.gaz=g=>{ g.strokeStyle="#b6e08a"; g.lineWidth=.14; [[-.25,.2,.38],[.3,.05,.28],[0,-.38,.22]].forEach(([x,y,r])=>{ g.beginPath(); g.arc(x,y,r,0,7); g.stroke(); }); };
GLYPH.gdeau=g=>{ g.fillStyle="rgba(120,200,220,.9)"; g.beginPath(); g.moveTo(0,-.8); g.bezierCurveTo(.6,-.1,.6,.7,0,.7); g.bezierCurveTo(-.6,.7,-.6,-.1,0,-.8); g.fill(); g.fillStyle="#4a2e20"; g.beginPath(); g.ellipse(0,.25,.22,.28,0,0,7); g.fill(); };
MREC.gdeau={m:"dist",in:{eponge:1,tourbe:1},time:6};   // la graine de tourbe (clé gdeau gardée dans la maquette)
ASM_PLANT.gdeau={note:9,n:"Vannière",d:"Des joncs tressés en nasse, au bord d'un îlot. Elle enroule une éponge dans une motte de tourbe, et il en sort une graine de tourbe, qui sait la vase et la terre ferme.",c:"#5aa8b0"};
// la Respirante, dans la fleurothèque et dans la vase noire
FLORE.splice(FLORE.length-1,0,{sp:"rsp",m:"L'humidité",name:"Respirante",it:"gaz",bi:"marais",tr:"vasenoire",desc:"Une rosette couchée sur la vase noire, entourée de tubas d'écorce qui sortent de la boue pour respirer. L'air qu'elle tire, elle le prête : autour d'elle, la vase vit. Le gaz qu'elle relâche brûle, la nuit, en feux follets."});
SPECIES.rsp={name:"Respirante",em:"🌿",note:12,desc:FLORE.find(f=>f.sp==="rsp").desc}; MAKES.rsp=["gaz",12]; COST.rsp=4;

// ---------- la Tisseuse ----------
SPECIES.tis={name:"Tisseuse de crépuscule",em:"🕸️",note:14,desc:"Elle vit au bord d'une clairière : de sa tige en arc pendent des fils perlés, dorés côté lumière, violets côté noir. La graine de crépuscule mûrit au bout du plus long, lentement, tant que les fils touchent les deux."};
MAKES.tis=["graine",9999]; COST.tis=4; LUX.tis={live:[0,4],grow:[0,4],best:[9,9]};

// ---------- le chaud ----------
const HPREF={fum:3,pyr:2,rbm:1};   // la bonne distance à la source : 3 brûlant, 2 chaud, 1 tiède
// la Rosebrume : au bord frais des sources, elle boit la buée qui retombe
FLORE.splice(FLORE.length-1,0,{sp:"rbm",m:"Le chaud",name:"Rosebrume",it:"eau",bi:"volcan",tr:null,desc:"Un coussin gris-vert piqué de houppes roses, au bord frais des sources, là où la vapeur retombe en buée. Elle la boit et la garde en perles. Trop près de la source, elle se fane ; trop loin, elle a soif."});
SPECIES.rbm={name:"Rosebrume",em:"🌸",note:8,desc:FLORE.find(f=>f.sp==="rbm").desc}; MAKES.rbm=["eau",12]; COST.rbm=4;

// ---------- les trois propositions (Héliante, Vannière, volcan) ----------
SPECIES.hel.desc="Elle ne pousse qu'au fond d'un puits, là où le limon d'ombre rencontre le plein jour. Nourrie de limon, elle rend la lumière autour d'elle : le fond du puits devient une clairière. À jeun, elle se replie.";
SPECIES.van={name:"Vannière",em:"🧺",note:9,desc:"Des joncs qui tressent une nasse au bord d'un îlot, à moitié dans la vase. Une Tourbière voisine la remplit de tourbe ; l'eau la gorge ; la graine de tourbe y mûrit. Si l'îlot est inondé, la nasse flotte, vide."};
MAKES.van=["gdeau",9999]; COST.van=4; LUX.van={live:[0,4],grow:[0,4],best:[9,9]};
WET_OK.van=1;
// 3a. La braise protégée : une Potière, à sa bonne distance d'une source (dans le chaud), cuit son argile ; la braise qui passe par elle
//     en ressort dans une gaine d'argile cuite et refroidit quatre fois moins vite.
HPREF.pot=2;
SPECIES.fdc={name:"Fleur de cendre",em:"🌼",note:10,desc:"Elle dort, bourgeon gris, au pied du volcan. Quand il souffle et que la cendre tiède se pose, elle s'ouvre en quelques heures, orange et blanche, et fleurit tant que la cendre dure."};
MAKES.fdc=["sap",9999]; COST.fdc=4; LUX.fdc={live:[0,4],grow:[0,4],best:[9,9]};

// ---------- les mécaniques pour le plaisir ----------
WET_OK.ros=1; WET_OK.lot=1;
SPECIES.lot.desc="Un bouton rose fermé sur son nénuphar. Une bulle qui le touche le fait s'ouvrir et chanter ; il en souffle une autre vers son voisin. En chaîne, le marais respire.";
// ---------- la Flammèche : ses pétales sont des flammes, couleur de ce que lui donnent ses voisines (à une case)
const FLAME={soufre:["#4a8cff","#cfe6ff",0],gaz:["#7ae07a","#e0ffd0",4],fer:["#ffc23a","#fff2b0",7],perle:["#a070ff","#ecdcff",9],braise:["#ff6a2a","#ffd0a0",2]};
SPECIES.flm={name:"Flammèche",em:"🔥",note:7,desc:"Ses pétales sont des flammes qui ne brûlent rien. Seule, elle couve à peine ; ce que lui donnent ses voisines la colore : le soufre en bleu, le gaz des marais en vert pâle, le fer en étincelles d'or, la perle d'ombre en violet. Deux matières, deux couleurs."};
MAKES.flm=["sap",9999]; COST.flm=4; LUX.flm={live:[0,4],grow:[0,4],best:[9,9]};

// ---------- le froid ----------
// qui vit sur le sol gelé : la Givrine (seulement gelé : dégelée, elle fond), le Coussinet de neige ; les autres y tiennent sans donner
const GEL_OK={gvn:1,cou:1,sar:1};

// ---------- le lac acide et les terres blessées ----------
FLORE.push(
  {sp:"frl",m:"Le froid",name:"Fraîchelle",it:"givre",bi:"montagne",tr:null,desc:"Née de la graine de givre : une rosette argentée qui exhale le froid. Autour d'elle, la vapeur la plus brûlante se condense en gouttes."},
  {sp:"vit",m:"Le chaud",name:"Vitriole",it:"vitriol",bi:"volcan",tr:null,desc:"Des tiges de verre vert, les pieds dans l'acide, des coupes qui recueillent le vitriol goutte à goutte. Elle seule y prospère, si la vapeur ne la brûle pas."},
  {sp:"cal",m:"Les terres blessées",name:"Calaminaire",it:"fer",bi:"grotte",tr:null,desc:"Une petite pensée jaune, revenue de l'ancien jardin par une graine du gel. Elle boit les métaux du sol, et le sol, autour d'elle, se souvient d'être vivant."});
Object.assign(ITEMS,{vitriol:{c:"#c8e84a",v:3,n:9,name:"Vitriol",em:"🧪"}}); GLYPH.vitriol=dot("#c8e84a",.6);
["frl","vit","cal"].forEach(sp=>{ const f=FLORE.find(x=>x.sp===sp); SPECIES[sp]={name:f.name,em:"🌿",note:5+FLORE.indexOf(f),desc:f.desc}; MAKES[sp]=[f.it,12]; COST[sp]=4; });
const ACID_OK={vit:1,frl:1}, METAL_OK={cal:1};   // qui supporte la rive acide (refroidie) ; qui vit sur le sol aux métaux
// le métal des fleurs : ce que rend une Calaminaire pleine, quand on la récolte (phytominage)
Object.assign(ITEMS,{metalfl:{c:"#c9cfdc",v:4,n:9,name:"Métal des fleurs",em:"🪙"}}); GLYPH.metalfl=dot("#c9cfdc",.6);
// la Flammèche près des boues : des flammes irisées, une couleur qui change à chaque pétale
const hslHex=(h,s,l)=>{ s/=100; l/=100; const f=n=>{ const k=(n+h/30)%12, a=s*Math.min(l,1-l), v=l-a*Math.max(-1,Math.min(k-3,9-k,1)); return Math.round(255*v).toString(16).padStart(2,"0"); }; return "#"+f(0)+f(8)+f(4); };
{ let irk=0; const ir=[]; Object.defineProperty(ir,0,{get:()=>hslHex((performance.now()/40+(irk++)*55)%360,80,58)}); Object.defineProperty(ir,1,{get:()=>hslHex((performance.now()/40+irk*55+30)%360,90,85)}); ir[2]=6; FLAME.irise=ir; }
