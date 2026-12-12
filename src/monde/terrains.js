"use strict";
// Le monde : la taille de la carte, les terrains, les biomes, la météo. Aucune logique ici.

// ---------- Monde : constantes ----------
const COLS=160, ROWS=160;   // la grande carte
const DAY_LEN=240;         // secondes pour un jour complet
const DIRS=[[1,0],[0,1],[-1,0],[0,-1]]; // droite, bas, gauche, haut
const HUB=[79,79];         // coin haut-gauche du Cœur du labo (2×2), au centre de la carte
const TERRAIN={humus:"Humus des vieilles racines",acide:"Mare acide",cuivre:"Filon de cuivre",glace:"Glace des cratères",helium3:"Gisement d'hélium-3",petrole:"Gisement de pétrole",fertile:"Terre fertile",quartz:"Filon de quartz",nappe:"Nappe d'eau",cratere:"Cratère",
  sable:"Dunes de sable",roche:"Rochers",falaise:"Falaise",ombre:"Sol d'ombre",puits:"Puits de lumière",mer:"Mer",geyser:"Geyser",
  fer:"Filon de fer",charbon:"Veine de charbon",argile:"Gisement d'argile",soufre:"Dépôt de soufre",uranium:"Filon d'uranium",opale:"Veine d'opale"};
// apparence des terrains : b = couleur [nuit, jour], rim = liseré [néon, jour], mini = mini-carte, code = lettre de sauvegarde,
// ore = couleur des pierres d'un gisement
const TLOOK={
  humus:{b:[[14,22,34],[92,70,58]],rim:["rgba(110,235,255,.55)","rgba(60,44,36,.55)"],mini:[86,64,52],code:"h"},
  fertile:{b:[[16,46,30],[142,188,104]],rim:["rgba(90,255,160,.45)","rgba(84,128,58,.55)"],mini:[118,176,88],code:"f"},
  quartz:{b:[[36,32,60],[172,162,182]],rim:["rgba(190,140,255,.5)","rgba(110,100,124,.5)"],mini:[160,150,178],code:"q"},
  nappe:{b:[[10,38,74],[96,162,214]],rim:["rgba(80,240,255,.7)","rgba(236,248,255,.75)"],mini:[84,150,206],code:"n"},
  cratere:{b:[[22,20,40],[186,166,136]],rim:["rgba(255,240,160,.4)","rgba(120,100,78,.5)"],mini:[150,124,96],code:"c"},
  sable:{b:[[40,36,30],[236,214,160]],rim:["rgba(255,220,150,.3)","rgba(196,166,108,.45)"],mini:[232,210,150],code:"s"},
  roche:{b:[[30,30,38],[132,126,120]],rim:["rgba(180,180,210,.4)","rgba(72,66,62,.6)"],mini:[112,106,102],code:"r"},
  falaise:{b:[[18,20,34],[96,92,104]],rim:["rgba(120,255,230,.35)","rgba(52,48,58,.6)"],mini:[70,66,82],code:"k"},
  mer:{b:[[6,22,54],[48,112,176]],rim:["rgba(80,240,255,.7)","rgba(236,248,255,.75)"],mini:[42,96,160],code:"m"},
  geyser:{b:[[40,24,22],[150,108,88]],rim:["rgba(255,140,90,.5)","rgba(110,70,50,.6)"],mini:[178,110,86],code:"g"},
  fer:{b:[[40,26,24],[176,128,108]],rim:["rgba(255,140,110,.45)","rgba(120,70,50,.55)"],mini:[168,96,78],code:"F",ore:"#a8503a"},
  charbon:{b:[[18,18,22],[118,114,112]],rim:["rgba(160,160,180,.4)","rgba(40,40,44,.6)"],mini:[62,62,66],code:"C",ore:"#26262a"},
  argile:{b:[[46,30,20],[206,150,110]],rim:["rgba(255,170,120,.4)","rgba(150,90,56,.55)"],mini:[204,134,92],code:"A",ore:"#c0703e"},
  soufre:{b:[[44,40,10],[214,200,120]],rim:["rgba(255,240,90,.5)","rgba(150,130,40,.55)"],mini:[222,200,84],code:"S",ore:"#f0d83a"},
  uranium:{b:[[14,34,16],[128,150,116]],rim:["rgba(120,255,90,.6)","rgba(60,110,50,.55)"],mini:[110,186,90],code:"U",ore:"#7aff5a"},
  glace:{b:[[20,40,64],[206,230,242]],rim:["rgba(140,240,255,.7)","rgba(255,255,255,.8)"],mini:[200,226,240],code:"I"},
  acide:{b:[[30,34,8],[196,206,90]],rim:["rgba(220,255,90,.6)","rgba(150,160,40,.6)"],mini:[190,200,80],code:"V"},
  cuivre:{b:[[34,22,14],[190,130,90]],rim:["rgba(255,170,110,.55)","rgba(140,80,50,.6)"],mini:[196,120,80],code:"K",ore:"#d07a40"},
  helium3:{b:[[22,30,48],[168,188,210]],rim:["rgba(170,230,255,.6)","rgba(110,130,160,.6)"],mini:[150,190,230],code:"H",ore:"#bfe6ff"},
  petrole:{b:[[12,10,14],[70,58,52]],rim:["rgba(255,120,220,.55)","rgba(40,30,26,.65)"],mini:[52,42,40],code:"P",ore:"#1c1416"},
  opale:{b:[[30,26,50],[196,186,214]],rim:["rgba(200,180,255,.6)","rgba(120,100,150,.55)"],mini:[204,184,232],code:"O",ore:"#a8f0ff"}
};
// ce qu'extrait une foreuse selon le gisement, une pompe selon l'eau : [ressource, secondes]
const ORES={cuivre:["cuivre",8],helium3:["helium3",12],quartz:["quartz",6],fer:["fer",7],charbon:["charbon",6],argile:["argile",5],soufre:["soufre",8],uranium:["uranium",16],opale:["opale",20]};
const WATERS={glace:["eau",7],nappe:["eau",5],mer:["eausalee",5],petrole:["brut",8]};   // sur un gisement de pétrole, la pompe devient un derrick
// terrains où l'on ne construit (presque) rien
const BLOCK_T={roche:"Des rochers : rien n'y pousse. Une liane passe dessous si l'arbre sait creuser.",falaise:"Une falaise : rien n'y pousse, mais son ombre est fraîche. Les racines passent dessous ; une liane aussi, si l'arbre sait creuser.",
  mer:"La mer : rien n'y prend racine. Elle écoute, c'est déjà beaucoup.",
  geyser:"Un geyser : il souffle, il fume, il ne se laisse pas planter.",
  acide:"Une mare acide : rien ne s'y pose. Elle ronge tout, poliment."};
// biomes : les quatre coins lointains de la carte, chacun avec sa règle
const BIOME_DIST=24;       // à partir de cette distance du Cœur, on entre dans un biome (en deçà : la prairie)
// biomes : des régions aux bords irréguliers, plusieurs fois chacun sur la carte ; ground = sol [nuit, jour]
const BIOMES={
  marais:{name:"Marais",em:"🌿",d:"De l'eau partout, de l'argile, des roseaux qui chuchotent.",boost:"w",ground:[[12,30,30],[196,208,158]]},
  grotte:{name:"Grotte de cristal",em:"💎",d:"Du quartz en abondance, et un peu d'opale.",boost:"d",ground:[[24,18,46],[208,198,212]]},
  serre:{name:"Serre néon",em:"🌃",d:"Il y fait toujours un peu nuit. Des falaises y creusent des canyons et des grottes, où le jour ne tombe que par des puits.",ground:[[10,22,34],[60,110,120]]},
  plateau:{name:"Plateau stellaire",em:"🌠",d:"Des cratères sous un ciel immense.",boost:"c",ground:[[30,22,30],[226,190,150]]},
  desert:{name:"Désert",em:"🏜️",d:"Des dunes à perte de vue, du quartz et du soufre.",ground:[[38,32,24],[238,218,170]]},
  montagne:{name:"Montagnes",em:"⛰️",d:"Fer et charbon en abondance. Les rochers barrent le passage.",ground:[[28,28,34],[184,178,170]]},
  cote:{name:"Côte et récifs",em:"🏝️",d:"La mer, l'eau salée, et de l'argile sur le rivage.",ground:[[20,30,40],[222,212,176]]},
  volcan:{name:"Volcan",em:"🌋",d:"Des geysers, du soufre et du charbon. Le sol est encore tiède.",ground:[[34,20,20],[150,112,100]]}
};
const BIOME_LIST=Object.keys(BIOMES);
// météo : un épisode de temps en temps, jamais pénalisant
const WEATHER={
  pluie:{em:"🌧️",name:"Averse",d:"La pluie arrose tout le jardin. Les plantes font semblant de ne pas en avoir besoin.",len:[60,90]},
  orage:{em:"⛈️",name:"Orage",d:"Le ciel gronde. Les plantes rentrent la tête dans les feuilles, par principe.",len:[50,75]},
  brume:{em:"🌫️",name:"Brume",d:"L'escargot adore l'humidité : ses expéditions vont plus vite.",len:[70,100]}
};
const WEATHER_GAP=[150,300];   // secondes de beau temps entre deux épisodes
