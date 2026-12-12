"use strict";
// Le Jardin du Labo : données du jeu (espèces, ressources, recettes, technologies, reliques). Aucune logique ici.
// Scripts classiques partagés (pas de modules ES) : voir l'ordre de chargement dans index.html.

// ---------- Espèces ----------
const SPECIES = {
  // l'Arbre-monde (1.0) : on ne plante que la Pousse primordiale ; au contact d'un milieu, elle prend une de ses deux formes (FORMS)
  prim:{name:"Pousse primordiale",   em:"🌱", note:0,  desc:"La mère de toutes. Sur la terre, elle nourrit l'Arbre-monde de sève par les racines. Au contact d'un milieu, elle devient autre chose."},
  cri: {name:"Cristallière",         em:"💠", note:9,  desc:"Des feuilles de cristal, et une fleur en prismes qui scintille. Elle puise le quartz, vite.",form:"quartz",grow:{on:["quartz"]}},
  gde: {name:"Géode chantante",      em:"🔮", note:6,  desc:"Elle porte une géode comme un fruit, et fredonne. Plus lente, mais elle donne aussi de la sève à l'arbre.",form:"quartz",sap:1,grow:{on:["quartz"]}},
  ros: {name:"Roseau-siphon",        em:"🎋", note:3,  desc:"Il boit la nappe à la paille, sans jamais faire de bruit. De l'eau, vite.",form:"nappe",grow:{on:["nappe"]}},
  nen: {name:"Nénuphar-cœur",        em:"🪷", note:1,  desc:"Il flotte, il réfléchit, et il donne aussi de la sève à l'arbre. Un peu plus lent : il réfléchit.",form:"nappe",sap:1,grow:{on:["nappe"]}},
  pyr: {name:"Pyrolle",              em:"🔥", note:11, desc:"Une tige sombre et tortueuse, des feuilles aux pointes rougeoyantes, et une fleur qui couve comme une braise. Elle rayonne : tout autour d'elle, on a chaud.",form:"charbon",heat:1,grow:{on:["charbon"]}},
  sar: {name:"Sarment ardent",       em:"🍂", note:13, desc:"Il rampe sur la veine et garde, au bout de ses tiges, un peu de chaleur qui ne s'éteint pas. Il ne chauffe guère autour de lui, mais sa chaleur suit ses lianes : là où elles passent, la terre reste tiède.",form:"charbon",heat:.6,hr:1,vine:1,grow:{on:["charbon"]}},
  fef: {name:"Fougère ferreuse",     em:"🌿", note:14, desc:"Des frondes longues aux nervures d'argent. Elle bouge peu : elle a de la tenue.",form:"fer",grow:{on:["fer"]}},
  ron: {name:"Ronce de fer",         em:"🥀", note:15, desc:"Des tiges épaisses qui s'entrelacent en arches. Elle puise le fer plus vite, et ne demande la permission à personne.",form:"fer",grow:{on:["fer"]}},
  myn: {name:"Mycène lumineux",      em:"🍄", note:19, desc:"Une touffe de chapeaux fins sur de longues tiges, qui s'allument la nuit. Il ne donne ses spores luisantes que dans le noir.",form:"humus",night:1,grow:{on:["humus"]}},
  cla: {name:"Clavaire d'opale",     em:"🪸", note:20, desc:"Des doigts de corail aux reflets d'opale. Plus lente que le Mycène, elle donne aussi un peu de sève à l'arbre. La nuit seulement.",form:"humus",night:1,sap:1,grow:{on:["humus"]}},
  pre: {name:"Prêle géante",         em:"🎋", note:1,  desc:"Pousse ainsi depuis trois cents millions d'années. Elle n'a jamais compris pourquoi les autres se pressent.",fossil:true},
  lumi:{name:"Lumifleur commune",    em:"🌼", note:0,  desc:"Brille un peu quand personne ne regarde. Même quand on regarde, en fait. La nuit, elle se referme : sa lumière, elle la donne le jour.",day:1},
  pot: {name:"Potière",              em:"🏺", note:4,  desc:"Elle pétrit l'argile du bout de ses racines et la laisse sécher en petites boules sur ses feuilles. Très soigneuse, un peu lente.",form:"argile",grow:{on:["argile"]}},
  clo: {name:"Clochette tintinnabulante", em:"🔔", note:2, desc:"Sonne dès qu'on la contrarie. Ou qu'on l'arrose. Ou le mardi."},
  fou: {name:"Fougère distraite",    em:"🌿", note:4,  desc:"A oublié ce qu'elle était venue faire ici."},
  aur: {name:"Aurore de poche",      em:"🌺", note:7,  desc:"Une aurore boréale qui tient dans un pot. Les voisins sont jaloux."},
  car: {name:"Carillon sylvestre",   em:"🎐", note:3,  desc:"Dirige l'orchestre du jardin sans que personne ne le lui ait demandé."},
  sol: {name:"Fougère solaire",      em:"🌞", note:6,  desc:"Fait de la photosynthèse avec beaucoup trop d'enthousiasme."},
  cha: {name:"Champignon quantique", em:"🍄", note:-4, desc:"À la fois comestible et pas comestible tant qu'on ne l'a pas goûté."},
  pis: {name:"Pissenlit à électrons",em:"💫", note:9,  desc:"Fais un vœu, souffle, et reçois un léger courant d'air."},
  lot: {name:"Lotus des marais",     em:"🪷", note:1,  desc:"Médite sur l'eau depuis des siècles. Elle a presque compris.",grow:{biome:"marais",on:["nappe"]}},
  // natives : leur graine se trouve en découvrant leur biome (ou au fond d'une grotte) ; elles ne poussent que là
  cac: {name:"Cactus-citerne",       em:"🌵", note:5,  desc:"Il garde l'eau dans son tronc, en donne un peu, et mouille le sable autour de lui. Il a tout son temps, et il le partage volontiers.",form:"sable",grow:{on:["sable"]}},
  hel: {name:"Héliante",             em:"🌻", note:5,  desc:"Elle tourne la tête avec le rayon qui tombe du puits, de la première minute à la dernière. Elle ne connaît que le plein jour, et le rend en lumière.",form:"puits",grow:{on:["puits"]}},
  lan: {name:"Lanterne vivante",     em:"🏮", note:9,  desc:"Une corolle translucide qui boit des spores luisantes et luit doucement, jour et nuit. À jeun, elle pâlit, puis s'éteint et attend.",form:"ombre",grow:{on:["ombre"]}},
  cet: {name:"Cueilleuse d'étoiles", em:"🌟", note:16, desc:"Elle tend ses coupes vers le ciel et y recueille, la nuit, la poussière que les étoiles laissent tomber. Le jour, elle replie tout et fait semblant de dormir.",form:"cratere",night:1,grow:{on:["cratere"]}},
  mou: {name:"Mousse lumineuse",     em:"🍃", note:6,  desc:"Elle a appris à briller toute seule, faute de soleil. Elle en est assez fière.",native:"grotte",grow:{biome:"grotte",on:[null,"sable","fertile"]}},
  giv: {name:"Fleur de givre",       em:"❄️", note:12, desc:"Pousse là où il fait froid, et rend les cristaux qu'elle a pris à l'hiver.",native:"montagne",grow:{biome:"montagne",on:[null,"fertile"]}},
  alg: {name:"Algue chantante",      em:"🪸", note:-2, desc:"Fredonne à marée haute. À marée basse, elle sale l'air.",native:"cote",grow:{biome:"cote",on:["mer"]}},
  lav: {name:"Fleur de lave",        em:"🌺", note:3,  desc:"Fleurit au chaud, très au chaud. Ne pas toucher, même pour lui dire bonjour.",native:"volcan",grow:{biome:"volcan",on:[null,"fertile"]}},
  // hybrides de l'étape 2
  sab: {name:"Soleil des sables",    em:"🌻", note:7,  desc:"Concentre si bien la lumière qu'il fait fondre le sable à ses pieds. Ses voisins portent des lunettes."},
  mca: {name:"Mousse carillon",      em:"🎍", note:8,  desc:"Tinte doucement dans le noir. Les grottes n'ont jamais été aussi joyeuses."},
  opo: {name:"Orchidée polaire",     em:"🏵️", note:11, desc:"Ses pétales gelés polissent un givre si pur qu'il fait des lentilles à moitié prix. Très demandée chez les opticiens."},
  crl: {name:"Corail de lune",       em:"🌙", note:4,  desc:"Pousse sous l'eau douce ou salée, et rêve de lotus.",grow:{on:["mer","nappe"]}},
  fbr: {name:"Fougère de braise",    em:"🍂", note:-1, desc:"Ses feuilles couvent un feu doux. Elle fait du charbon sans rien brûler, par principe."},
  orc: {name:"Orchidée éprouvette",  em:"🧪", note:8,  desc:"Fleurit exclusivement sous contrôle de qualité."},
  // pionnières de Véria : conçues au labo (Terraformation), elles ne poussent que là-bas et corrigent ses conditions
  lic: {name:"Lichen de soufre",     em:"🦠", note:-3, desc:"Mange le soufre au petit-déjeuner. Et au déjeuner. Il ne connaît pas d'autre menu.",pioneer:"veria"},
  bru: {name:"Fougère-brumisateur",  em:"🌫️", note:2, desc:"Souffle une brume fraîche sur tout ce qui passe. Les voisins disent merci.",pioneer:"veria"},
  pou: {name:"Mousse-poumon",        em:"🌱", note:5,  desc:"Respire pour toute une planète, à petites bouffées patientes.",pioneer:"veria"},
  pal: {name:"Palmier-éponge",       em:"🌴", note:4,  desc:"Garde l'eau pour plus tard. Ou pour les autres. Il n'a pas encore décidé.",pioneer:"veria"},
  // natives de Véria : elles apparaissent quand la planète s'éveille
  lia: {name:"Liane à latex",        em:"🪢", note:1,  desc:"Elle s'étire, elle s'étire, et quand elle ne peut plus, elle donne du latex.",vnative:"veria"},
  spo: {name:"Fleur-spore",          em:"💮", note:10, desc:"Elle sème des lumières dans la brume du soir. On dirait qu'elle pense tout haut.",vnative:"veria"}
};
// ---------- Jardin vivant : lignées, talents, acclimatation ----------

const QUIPS_ARBRE = [
  "Un arbre ne se presse pas. Il a mieux à faire : pousser.",
  "La sève monte. Elle ne redescend que pour les grandes occasions.",
  "Une liane, c'est une route qui a décidé de fleurir.",
  "Les racines savent des choses. Elles ne les disent qu'à la terre.",
  "Sous vos pieds, un champignon vient de dire bonjour. Très bas.",
  "Une pousse ne choisit pas sa forme. Elle vous fait confiance.",
  "L'arbre rêve. Ne le réveillez pas, aidez-le plutôt.",
  "La nuit, les spores sortent danser. Discrètement.",
  "Un ruisseau ne se perd jamais. Il visite.",
  "Respirez. Les plantes le font pour vous depuis des millions d'années.",
];

// ---------- Monde : constantes ----------
const COLS=160, ROWS=160;   // la grande carte
const GROW_TIME=20;        // secondes pour qu'une plante pousse
const DAY_LEN=240;         // secondes pour un jour complet
const DIRS=[[1,0],[0,1],[-1,0],[0,-1]]; // droite, bas, gauche, haut
const HUB=[79,79];         // coin haut-gauche du Cœur du labo (2×2), au centre de la carte
const COST={hel:4,lan:4,cet:4,pot:4,myn:4,cla:4,prim:4,cri:4,gde:4,ros:4,nen:4,pyr:4,sar:4,fef:4,ron:4,serre:60,pre:15,obs:120,myco:30,port:150,fusion:300,pad:200,dome:60,raff:120,epur:80,bouture:60,grenier:25,nichoir:30,lumi:8,clo:8,fou:8,aur:25,car:25,sol:25,cha:60,pis:60,orc:60,belt:1,drill:20,pump:25,dist:40,asm:80,split:6,cross:8,sensor:30,store:15,sorter:8,tunnel:10,lot:30,cac:20,mou:20,giv:20,alg:20,lav:20,sab:40,mca:40,opo:40,crl:40,fbr:40,sprinkler:30,rod:35,hive:40,composter:20,tower:40,four:60,atel:150,pylon:10,solar:30,wind:40,wheel:25,tidal:80,geo:120,steam:50,coal:90,nuke:500};
// ---------- Énergie ----------
// plantes : [ressource, secondes entre deux productions]
const MAKES={hel:["rayon",9],cet:["etoile",9],pot:["argile",8],myn:["lueur",5],cla:["lueur",8],prim:["sap",6],cri:["quartz",6],gde:["quartz",9],ros:["eau",5],pyr:["charbon",9],sar:["charbon",7],fef:["fer",8],ron:["fer",6],nen:["eau",8],pre:["sap",5],lic:["soufre",14],bru:["eau",12],pou:["sap",10],pal:["gomme",14],lia:["latex",10],spo:["spores",12],lumi:["light",8],clo:["note",8],fou:["sap",8],aur:["irise",10],car:["gomme",10],sol:["sucs",10],cha:["germe",18],pis:["germe",18],orc:["germe",18],lot:["lotus",12],cac:["eau",9],mou:["light",7],giv:["germe",20],alg:["marin",10],lav:["soufre",12],
  sab:["sablef",12],mca:["irise",10],opo:["givreopt",16],crl:["lotus",9],fbr:["charbon",8]};
// ---------- l'Arbre-monde (1.0) ----------
// les deux formes que peut prendre une Pousse primordiale au contact d'un milieu (terrain de la case)
const FORMS={puits:["hel"],ombre:["lan"],cratere:["cet"],sable:["cac"],argile:["pot"],fertile:["lumi","clo"],quartz:["cri","gde"],nappe:["ros","nen"],charbon:["pyr","sar"],fer:["fef","ron"],humus:["myn","cla"]};
const CURIO_T=180;           // une matière que l'arbre ne connaît pas : passé trois minutes, ses racines en goûtent une gorgée d'elles-mêmes
const HEAT_R=3;              // la Pyrolle rayonne jusqu'à trois cases ; une espèce peut avoir son propre rayon (hr)
const VINE_HEAT=.6, VINE_HEAT_N=16;   // 1.23 : la chaleur du Sarment suit ses lianes, sur VINE_HEAT_N cases (et réchauffe un peu leurs voisines)
const ARM_MAX=30, ARM_STEP=6; // l'armature de fer de l'arbre : sa canopée s'étend d'une case tous les six fers
const META_T=[40,50];        // secondes des deux temps de la métamorphose
const META_KNOWN=.35;        // une forme déjà choisie sur ce milieu revient presque trois fois plus vite
const META_ASM=.6;           // devenir une plante qui assemble : un peu plus vite
const ROOT_START=3;          // les racines de départ : cette distance autour de l'arbre
const rootCost=d=>2+Math.floor(d/5);   // une case de racine, selon sa distance à l'arbre
const SAP_ROOT=6;            // la sève d'une pousse sur la terre rejoint l'arbre par les racines toutes les 6 s
// les plantes qui assemblent : nées d'un rêve de l'arbre (une recette de MREC), elles travaillent comme les anciennes machines
// les flux (1.12) : une plante qui assemble est nourrie de chaque matière de sa recette (un niveau de 0 à 1, qui monte quand la
// matière arrive et redescend doucement) ; elle assemble au rythme de ce niveau, lentement si elle a faim, jamais à l'arrêt.
const FEED_GAIN=.5;    // une recette entière de matières remplit la moitié du niveau ; chaque récolte en consomme autant
const FEED_DECAY=120;  // secondes pour qu'un niveau plein se vide tout seul, sans rien recevoir
const FEED_FLOOR=.1;   // même affamée, elle assemble à un dixième de son rythme
// un désir de matière se nourrit d'un flux : chaque arrivée le fait couler FLOW_UNIT secondes, et l'arbre s'en nourrit tant qu'il coule
const FLOW_UNIT=12;
// le mycélium (1.14) : entre plantes enracinées proches, il porte une matière de l'une vers une autre qui en a faim, sans liane.
// Par palier (cadeaux des désirs Trois chants et Les lueurs des racines) : sa portée en cases, et l'intervalle entre deux matières.
const MYCO_R=[2,3,4], MYCO_T=[4,2.5,1.5];
// le bulbe (1.15, plusieurs matières depuis 1.19.1) : une pousse qui goûte l'argile devient un bulbe ; ensuite, toute pousse peut le devenir.
// Il garde plusieurs matières ensemble (BULB_CAP en tout) : ce qui est en trop,
// par le mycélium ou par une liane ; il la rend quand une voisine en a faim (sous BULB_HUNGER), ou quand l'arbre la désire et n'en boit pas.
const BULB_CAP=16, BULB_HUNGER=.5, BULB_IDLE=4;   // BULB_IDLE : ce qui ne sert à personne autour, il n'en garde que peu
// les foyers (1.17) : une bouture devient le cœur d'un petit jardin. Par palier : le rayon de son cercle (où son mycélium relie toutes
// les plantes enracinées) et la contenance de son tronc de sève. Elle grandit en voyant ses petits souhaits comblés.
// le milieu (1.18) : quatre propriétés par case, de 0 à 3, dites en mots (jamais en chiffres) : la lumière, la chaleur, l'eau du sol, la vie du sol.
// Elles viennent du biome et du terrain (le fond), et de ce que les plantes y ajoutent (la chaleur des braises, l'eau des ruisseaux et des nappes).
const ENV_K=["lux","heat","water","soil"];
const ENV_W={lux:["nuit noire","ombre","mi-ombre","plein jour"],heat:["glacé","froid","tempéré","chaud"],water:["sec","frais","humide","détrempé"],soil:["stérile","pauvre","vivant","riche"]};
const ENV_MISS={lux:"il lui manque de la lumière",heat:"elle a froid",water:"elle a soif",soil:"le sol est trop pauvre pour elle"};
// ce qu'il faut à chaque plante (le niveau minimal) ; une plante qui assemble : ASM_NEEDS. Ce qui n'y est pas ne demande rien.
const NEEDS={prim:{heat:1,water:1},lumi:{heat:1,water:1,soil:1},clo:{heat:1,water:1,soil:1},ros:{heat:1},nen:{heat:1},cac:{heat:1},fef:{heat:1},ron:{heat:1},pot:{water:1}};
const ASM_NEEDS={heat:1};
// la lumière (1.20) : trois plages par espèce, en niveaux de 0 (nuit noire) à 3 (plein jour). Hors de « live », elle ne peut pas vivre là
// (la forme est refusée, une plante déplacée dort) ; dans « live » mais hors de « grow », elle tient sans grandir ni donner ;
// dans « grow », elle vit à son rythme ; dans « best », elle s'épanouit. Le jour et la nuit des plantes en découlent.
const LUX_DEF={live:[0,3],grow:[0,3],best:[9,9]};   // best [9,9] : pas d'épanouissement particulier (il reste rare, propre aux espèces qui ont une préférence)
const LUX={lumi:{live:[1,3],grow:[3,3],best:[9,9]},hel:{live:[2,3],grow:[3,3],best:[3,3]},
  myn:{live:[0,3],grow:[0,1],best:[0,0]},cla:{live:[0,3],grow:[0,1],best:[0,0]},cet:{live:[0,3],grow:[0,1],best:[1,1]},
  clo:{live:[1,3],grow:[1,3],best:[2,2]},prim:{live:[0,3],grow:[1,3],best:[3,3]},lan:{live:[0,2],grow:[0,2],best:[0,1]}};
// la perle d'ombre (1.21) : un Mycène ou une Clavaire épanouis dans la nuit noire en mûrissent une toutes les PERLE_T secondes ;
// elle part par le mycélium (une voisine qui en a faim, ou un bulbe), jamais par la liane de ses spores
const PERLE_T=45;
// la lanterne vivante : elle boit des spores luisantes (LAN_GAIN par spore, se vide en LAN_DECAY s) et éclaire LAN_R cases autour d'elle
const LAN_R=2, LAN_GAIN=.34, LAN_DECAY=150;
// le photophore : un bulbe au plein jour capte la lumière (une tous les PH_CHARGE s, jusqu'à PH_CAP) et la rend dans l'obscurité
// (une toutes les PH_DRAIN s, sur PH_R case autour), seulement si une plante à portée en profite
const PH_CAP=12, PH_CHARGE=10, PH_DRAIN=20, PH_R=1;
const ENV_SLOW=.25;   // une plante dont le milieu ne convient pas travaille au quart de son rythme (elle dort à moitié), sans jamais mourir
const FOYER_ST=[{R:3,cap:15},{R:4,cap:25},{R:5,cap:35},{R:6,cap:50}];
const FOYER_WISH=[
  {k:"plants",n:3,t:"Des voisines",say:"Je suis seule ici. Trois plantes autour de moi, qui ont pris leur forme, et je m'installerai."},
  {k:"asm",t:"Une plante qui assemble",say:"J'aimerais qu'une pousse de mon cercle devienne une plante qui assemble, ou un bulbe."},
  {k:"meadow",n:5,t:"De l'herbe",say:"De l'herbe autour de moi, et je serai chez moi."}];
// la sève comme rythme (1.13) : ce qui nourrit l'arbre fait monter la sève dans son tronc (une petite contenance, qui grandit avec lui ;
// au-delà, elle redescend) ; chaque geste devient une croissance qui y puise, au plus SAP_FLOW par seconde, en partageant
const SAP_FLOW=6;
// la sève au-delà du tronc redescend : SPILL_RATE de l'excès par seconde, au moins SPILL_MIN
const SPILL_RATE=.03, SPILL_MIN=1;
const trunkCap=()=>40+20*(state.tree?state.tree.stage:0);    // un désir de n matières demande n × FLOW_UNIT secondes de flux
const ASM_PLANT={
  verre:{note:5,n:"Souffleuse de verre",d:"Elle fond le quartz à la lumière et souffle de petites bulles de verre.",c:"#bff0ee"},
  resine:{note:8,n:"Résinière",d:"Elle mêle la sève à l'eau et pleure une résine qui sent le pin.",c:"#7bd86a"},
  nectar:{note:7,n:"Nectarine",d:"Sève et lumière : elle en fait un nectar dont les abeilles parlent entre elles.",c:"#ff9ad0"},
  aurore:{note:10,n:"Peintre d'aube",d:"Elle mélange la lumière et les notes, et il en sort une petite aurore. Elle ne peint que la nuit.",c:"#b48cff"},
  cristal:{note:12,n:"Joaillière",d:"Une aurore, une goutte de résine : elle en fait un cristal parfait, sans se presser.",c:"#e8fbff"},
  eaulum:{note:16,n:"Noctiluque",d:"Elle trempe ses racines dans l'eau et dans les spores luisantes : l'eau en ressort pleine d'étoiles.",c:"#5ff0ff"},
  ambrin:{note:17,n:"Ambrelle",d:"Elle fige la chaleur du charbon dans les spores luisantes : une goutte d'ambre qui ne s'éteint plus.",c:"#ffb347"},
  aurore_e:{note:10,n:"Peintre d'aube étoilée",d:"Elle peint ses aurores avec la poussière d'étoile, à la place de la lumière : la nuit, elle n'attend plus le jour.",c:"#c9a8ff"},
  graine:{note:14,n:"Tisseuse de crépuscule",d:"Elle enroule un rayon de puits autour d'une perle d'ombre, très lentement, et il en sort une graine qui connaît le noir et le jour.",c:"#c89a5a"},
  bulbe:{note:2,n:"un bulbe d'argile",d:"Il garde ce qui est en trop, et le rend à qui en a faim.",c:"#c8804e"},   // pas une recette : né d'une pousse qui goûte l'argile
  lune:{note:18,n:"Souffleuse de lune",d:"Elle souffle du verre autour de spores luisantes : une petite lune qu'on peut suspendre.",c:"#d8e6ff"}
};
// les désirs de l'Arbre-monde (1.4) : sept désirs, chacun apporte un verbe. k : le genre de désir
//   reach : ses racines atteignent un terrain ; deliver : des matières livrées ; explore : une expédition de l'escargot ;
//   share : une liane qui se ramifie, et une matière livrée ; chord : trois chants voisins de notes différentes.
// t : son nom court ; stage : la taille de l'arbre une fois comblé ; trace : ce qu'il en garde (dessin) ; gift.tech : ce qu'il apprend
const MEADOW_N=9;             // une prairie : jusqu'à neuf cases, qui naissent une à une
const DESIRES=[
  {k:"meadow",n:8,t:"De l'herbe",stage:1,trace:"herbe",say:"Je me sens nu, au milieu de la terre. J'aimerais de l'herbe autour de moi, là où vont mes racines.",
    hints:["Mes racines ne vont que là où vous les menez. Et là où elles vont, je peux faire pousser une prairie.","Le geste 🌾 Prairie : choisissez une case dans mes racines, sur la terre simple. L'herbe y naîtra, de proche en proche."],
    gift:{ins:20},giftTxt:"Je respire mieux. Regardez : la vie trouve le chemin de l'herbe."},
  {k:"reach",terrain:"nappe",t:"Soif",stage:1,trace:"source",say:"J'ai soif. Il y a de l'eau quelque part, je la sens.",
    hints:["Mes racines ne vont que là où vous les menez. Je crois que l'eau est plus près qu'on ne pense.","Une nappe d'eau, c'est bleu et ça ondule. Tendez mes racines vers elle, case après case."],
    gift:{tech:"ruisseau",ins:20},giftTxt:"L'eau a trouvé le chemin. Ce qui coule pourra désormais voyager en ruisseau."},
  {k:"explore",t:"Derrière la brume",stage:2,trace:"coquille",say:"Des pierres brillent sous la brume, pas loin de moi. Pourrais-je aller les chercher, un jour ? Qu'y a-t-il là-bas ?",
    hints:["L'escargot connaît le chemin. Enfin, il connaît un chemin.","Choisissez 🐌, puis touchez la brume là où quelque chose brille. Il ira voir, et il revient toujours."],
    gift:{tech:"tunnel",ins:40},giftTxt:"Le monde est plus grand que mes racines. Mes lianes savent maintenant passer sous la terre."},
  {k:"deliver",need:"verre",n:3,t:"Le ciel clair",stage:2,trace:"verre",say:"Ces pierres claires… Si je les avais, je pourrais voir plus loin. À travers quelque chose de clair.",
    hints:["Une pousse posée sur le quartz ou sur la terre fertile devient autre chose. Je me demande quoi.","Le quartz que l'escargot a trouvé : menez mes racines jusqu'à lui, et posez-y une pousse.","Quand le quartz et la lumière m'auront touché tous les deux, je saurai quelle plante il faut.","Une pousse sur la terre simple goûte ce qu'on lui apporte. Si elle goûte ce dont je rêve, elle le devient."],
    gift:{tech:"cross",ins:30},giftTxt:"Je vois le ciel. Et mes lianes savent maintenant en enjamber une autre."},
  {k:"share",need:"nectar",n:3,t:"Une douceur",stage:3,trace:"nectar",say:"Quelque chose de doux, que les abeilles aimeraient.",
    hints:["Je crois que la sève et la lumière, ensemble, feraient une douceur.","Une même plante peut nourrir deux pousses à la fois : sa liane se ramifie toute seule. J'aimerais voir ça."],
    gift:{tech:"abeilles",ins:40},giftTxt:"Les abeilles sont arrivées. Elles aiment les lianes où il passe du monde."},
  {k:"chord",n:3,t:"Trois chants",stage:3,trace:"chant",say:"J'aimerais entendre trois chants ensemble.",
    hints:["Chaque plante a sa note. Les pousses, elles, ne chantent pas encore.","Trois plantes mûres de chants différents, à deux pas les unes des autres. Une plante qui assemble chante aussi."],
    gift:{tech:"accord",ins:50,myco:1},giftTxt:"Je fredonne avec vous. Les plantes qui s'accordent s'épanouissent, et les pousses qu'elles entourent se transforment plus vite. Sous la terre, mon mycélium porte plus loin, et plus vite."},
  {k:"deliver",need:"aurore",n:3,t:"Les couleurs de l'aube",stage:4,trace:"aube",say:"Je rêve des couleurs de l'aube. Une aurore, comme un petit arc-en-ciel.",
    hints:["Les couleurs de l'aube naissent de la lumière et du chant. Le chant… c'est la Clochette qui le porte.","Une pousse sur la terre fertile peut devenir Clochette : c'est vous qui choisissez sa forme. Faites-moi entendre ses notes : reliez-la à moi, avec une Lumifleur.","Quand j'aurai goûté la lumière et les notes, je rêverai de la Peintre d'aube. Une pousse sur la terre simple qui goûte les deux le deviendra.","La Peintre ne peint qu'entre le crépuscule et le lever du jour. Le jour, elle attend : ce n'est pas une panne, c'est son caractère."],
    gift:{tech:"aube",ins:60},giftTxt:"J'ai gardé un peu d'aube. Elle éclairera le jardin la nuit, autour de moi."},
  {k:"deliver",need:"cristal",n:1,t:"Un cœur",stage:5,trace:"coeur",say:"Et maintenant, un cœur.",
    hints:["Un cœur d'aube et de résine. La résine, c'est de la sève et de l'eau : une pousse qui les goûte devient la Résinière.","Le cristal ne vient pas du sol : il naît d'une pousse qui goûte à la fois une aurore et une résine.","Reliez la Peintre d'aube et la Résinière à une même pousse sur la terre simple : elle deviendra la Joaillière. Puis reliez la Joaillière à moi."],
    gift:{ins:100},giftTxt:"Je fleuris. Et la nuit… la nuit, je sens autre chose. Quelque chose qui luit, tout au fond."},
  // ---------- chapitre deux : la nuit vivante ----------
  {ch:2,k:"have",sp:["myn","cla"],t:"Les lueurs des racines",stage:5,trace:"mycene",say:"La nuit, je ne vois plus mes racines. Il me semble que quelque chose y luit, tout au fond…",
    hints:["Attendez la nuit : sur mes plus vieilles racines, un humus sombre apparaît, où des champignons s'allument.","Posez une pousse sur cet humus : elle deviendra Mycène lumineux ou Clavaire d'opale. Ils ne donnent leurs spores luisantes que la nuit."],
    gift:{ins:60,myco:2},giftTxt:"Mes racines luisent. Je ne suis plus seul dans le noir. Et mon mycélium, nourri d'humus, relie maintenant des plantes bien plus éloignées."},
  {ch:2,k:"have",sp:["pyr","sar"],t:"Des racines au chaud",stage:5,trace:"braise",say:"J'ai froid aux racines, quand il fait noir.",
    hints:["Une veine de charbon dort quelque part, noire et luisante. L'escargot la trouvera.","Une pousse sur le charbon devient Pyrolle ou Sarment ardent : une plante de braise, dont la chaleur porte loin."],
    gift:{ins:60},giftTxt:"La chaleur monte. Et les pousses qu'elle touche se transforment plus vite."},
  {ch:2,k:"deliver",need:"eaulum",n:3,t:"L'eau qui scintille",stage:5,trace:"etoiles",say:"J'ai rêvé d'une eau pleine d'étoiles.",
    hints:["Les spores luisantes des champignons et l'eau, ensemble… je crois que c'est cela.","Une pousse sur la terre simple qui goûte l'eau et les spores luisantes devient la Noctiluque."],
    gift:{ins:70},giftTxt:"Mon eau scintille. Ce qui la traverse en garde un peu de lumière."},
  {ch:2,k:"armure",n:12,t:"Tenez-moi droit",stage:5,trace:"argent",say:"Tenez-moi droit : je voudrais porter de la lumière, plus haut.",
    hints:["Le fer dort dans un filon couleur de rouille. Une pousse sur le fer devient Fougère ferreuse ou Ronce de fer.","Apportez-moi du fer : il deviendra l'armature de mes branches."],
    gift:{ins:80},giftTxt:"Mes branches s'étendent, cerclées d'argent. Sous elles, mes racines coûtent moins."},
  {ch:2,k:"deliver",need:"ambrin",n:3,t:"Une lumière qui dure",stage:5,trace:"ambre",say:"Une lumière qui ne s'éteindrait pas au matin.",
    hints:["Les spores luisantes s'éteignent au jour. Il faudrait la figer dans quelque chose de chaud…","Le charbon et les spores luisantes, goûtés ensemble par une pousse : l'Ambrelle."],
    gift:{ins:90},giftTxt:"De l'ambre qui luit en plein jour. Je le garde contre mon écorce."},
  {ch:2,k:"keep",t:"Un peu de jour pour la nuit",stage:5,trace:"bulbe",say:"La nuit, ma lumière s'en va avec le soleil. Gardez-moi un peu de jour pour la nuit.",
    hints:["La Lumifleur se referme la nuit. Ce qu'elle donne le jour, il faudrait le garder quelque part.","L'argile garde. L'escargot en trouvera, pas très loin : une pousse sur l'argile devient Potière.","Une pousse qui goûte l'argile devient un bulbe, là où elle est. Il garde ce qui est en trop le jour, et le rend la nuit à qui en a faim."],
    gift:{ins:80},giftTxt:"Il me reste du jour au milieu de la nuit. Merci. Mes plantes de nuit et mes plantes de jour peuvent maintenant travailler ensemble."},
  {ch:2,k:"deliver",need:"lune",n:3,t:"Voir dans la brume",stage:5,trace:"lanternes",say:"Je voudrais voir dans la brume, même la nuit.",
    hints:["Le verre garde la lumière. Avec des spores luisantes dedans, on aurait une petite lune.","Une pousse qui goûte le verre et les spores luisantes devient la Souffleuse de lune."],
    gift:{tech:"lanterne",ins:100},giftTxt:"Mes lanternes éclairent la brume : la nuit, l'escargot y voit clair, et ce qui dort sous la brume scintille."},
  {ch:2,k:"gather",items:{cristal:1,ambrin:2,lune:2},t:"Un cœur de lumière",stage:5,trace:"rayon",say:"Un cœur qui bat de lumière. Du cristal, de l'ambre, et des lunes.",
    hints:["Tout ce que vous avez fait pousser, réuni en moi.","Un cristal, deux gouttes d'ambre, deux lunes."],
    gift:{ins:200},giftTxt:"Je rayonne. Le jardin entier respire la lumière. Merci : je vous écoute toujours."},
  // 1.20 : les ombres suspendues
  {ch:2,k:"glow",t:"Une lumière au fond du noir",stage:5,trace:"fond",say:"Loin d'ici, dans la Serre néon, il y a des grottes où le jour n'entre jamais. J'aimerais qu'une lumière y vive. Et que quelqu'un s'y plaise, dans le noir.",
    hints:["Le sol d'ombre, au pied des falaises : une pousse y devient lanterne, si on la nourrit de spores luisantes.","Dans le noir complet, les Mycènes s'épanouissent. Pas trop près de la lanterne."],
    gift:{ins:120},giftTxt:"Il y a une lumière au fond du noir, et des Mycènes qui s'y plaisent. Je n'aurais pas cru qu'on puisse vivre si bien, si loin du soleil."},
  // 1.21 : chapitre trois, les terres lointaines
  {ch:3,k:"deliver",need:"graine",n:2,t:"Une graine qui sache le noir et le jour",stage:5,trace:"graine",say:"J'aimerais une graine qui connaisse le noir des grottes et le jour des puits. Une graine qui pourrait prendre racine n'importe où.",
    hints:["Il lui faut quelque chose du noir complet, et quelque chose du plein jour qui tombe dans le noir.","Une perle d'ombre et un rayon de puits : une Tisseuse de crépuscule les enroule l'un autour de l'autre."],
    gift:{tech:"crepus",ins:150},giftTxt:"Mes boutures emportent maintenant cette graine : là où elles prennent racine, même dans un milieu rude, leurs gestes retrouvent tout de suite leur rythme."}
];
// les recettes dont l'arbre peut rêver pour un désir : la matière désirée, puis ce qu'il faut pour la faire (le cristal ouvre la résine)
function dreamsFor(need){ const out=[], walk=r=>{ if(!ASM_PLANT[r]||out.includes(r)) return; out.push(r); Object.keys(MREC[r].in).forEach(walk); }; (Array.isArray(need)?need:[need]).forEach(n=>{ if(n) walk(n); }); return out; }
const desireNeeds=D=>D.items?Object.keys(D.items):D.need?[D.need]:[];
const NIGHT=.45;           // en dessous de cette luminosité, c'est la nuit (capteurs actifs)
// grenier racinaire : les plantes mûres à ROOT_R cases y versent leurs récoltes ; nichoirs : les oiseaux portent des lots
// au-delà de FLASK_CAP fioles d'une couleur en réserve, le Cœur distille les suivantes en étincelles
// ---------- Le système : planètes, sondes, missions ----------
// ---------- Terraformation ----------
const ROOT_R=3, GRENIER_CAP=40, NICHOIR_CAP=24, BIRD_LOAD=6, BIRD_SPEED=8, PIPE_SPEED=1.5;
const TUNNEL_MIN=2, TUNNEL_MAX=6, TUNNEL_MAX2=10;   // distance entre l'entrée et la sortie d'un tapis souterrain
const ITEMS={
  sap:{liq:1,c:"#5bb8ff",v:1,n:0,name:"Sève",em:"💧"},
  light:{c:"#ffd84a",v:1,n:2,name:"Lumière",em:"🔆"},
  note:{c:"#5fe0c8",v:1,n:4,name:"Note",em:"🎵"},
  quartz:{c:"#cfc6e0",v:1,n:1,name:"Quartz",em:"🪨"},
  eau:{liq:1,c:"#3fa2e0",v:1,n:3,name:"Eau",em:"🌊"},
  verre:{c:"#bfefff",v:3,n:6,name:"Verre",em:"🔷"},
  lueur:{c:"#6ff4ff",v:2,n:9,name:"Spores luisantes",em:"🍄"},
  eaulum:{liq:1,c:"#3fd6ff",v:3,n:11,name:"Eau-lumière",em:"🫧"},
  ambrin:{c:"#ffb347",v:4,n:8,name:"Ambre-de-braise",em:"🟠"},
  lune:{c:"#e4ecff",v:5,n:13,name:"Verre-lune",em:"🌙"},
  nectar:{liq:1,c:"#ff9ad0",v:3,n:5,name:"Nectar",em:"🍯"},
  aurore:{c:"#b48cff",v:3,n:7,name:"Aurore",em:"🌈"},
  resine:{c:"#7bd86a",v:3,n:3,name:"Résine",em:"🌲"},
  cristal:{c:"#e8fbff",v:8,n:9,name:"Cristal",em:"💎"},
  fv:{c:"#4fd16b",v:0,n:5,name:"Fiole verte",em:"🟢",flask:1},
  fb:{c:"#4f8ff0",v:0,n:7,name:"Fiole bleue",em:"🔵",flask:1},
  fp:{c:"#b05ff0",v:0,n:9,name:"Fiole violette",em:"🟣",flask:1},
  etoile:{c:"#fff3a8",v:2,n:11,name:"Poussière d'étoile",em:"🌠"},
  perle:{c:"#3c3458",v:5,n:12,name:"Perle d'ombre",em:"🌑"},   // 1.21 : née du noir complet, d'un Mycène ou d'une Clavaire épanouis
  rayon:{c:"#ffe07a",v:3,n:10,name:"Rayon de puits",em:"✨"},   // 1.21 : la lumière concentrée de l'Héliante
  graine:{c:"#c89a5a",v:8,n:14,name:"Graine de crépuscule",em:"🌰"},   // 1.21 : le noir et le jour dans une graine
  lentille:{c:"#a8f0ff",v:6,n:10,name:"Lentille",em:"🔍"},
  // précurseurs végétaux : ce que donnent les plantes hybrides ; une machine en tire le produit, plus vite que la recette classique
  gomme:{c:"#a77a3a",v:2,n:3,name:"Gomme végétale",em:"🟤"},
  irise:{c:"#d6b8ff",v:2,n:7,name:"Écaille irisée",em:"🪩"},
  sucs:{c:"#ffc1e3",v:2,n:5,name:"Sucs floraux",em:"🌸"},
  germe:{c:"#d9f7ff",v:4,n:9,name:"Germe cristallin",em:"🧊"},
  marin:{c:"#e9f0f2",v:1,n:8,name:"Cristaux marins",em:"🐚"},
  sablef:{c:"#ffb46a",v:2,n:6,name:"Sable fondu",em:"⏳"},
  givreopt:{c:"#cdf6ff",v:4,n:10,name:"Givre optique",em:"🪞"},
  fd:{c:"#f2c94c",v:0,n:12,name:"Fiole dorée",em:"🟡",flask:1},
  lotus:{liq:1,c:"#ff9fc8",v:4,n:8,name:"Essence de lotus",em:"🪷"},
  eclair:{c:"#c6a8ff",v:4,n:11,name:"Éclair en bouteille",em:"⚡"},
  miel:{c:"#f2b134",v:3,n:6,name:"Miel",em:"🐝"},
  compost:{c:"#8a6a44",v:1,n:1,name:"Compost",em:"🪱",mat:1},
  fa:{c:"#f08a24",v:0,n:12,name:"Fiole d'ambre",em:"🟠",flask:1},
  fer:{c:"#b0644a",v:1,n:-2,name:"Minerai de fer",em:"🔩"},
  charbon:{c:"#3a3a40",v:1,n:-3,name:"Charbon",em:"⚫"},
  argile:{c:"#c8804e",v:1,n:-1,name:"Argile",em:"🟫"},
  soufre:{c:"#f2d64a",v:2,n:6,name:"Soufre",em:"🟨"},
  uranium:{c:"#6af04a",v:3,n:13,name:"Uranium",em:"☢️"},
  opale:{c:"#c8b8ff",v:12,n:14,name:"Opale",em:"🔮"},
  cuivre:{c:"#d07a40",v:3,n:-1,name:"Cuivre",em:"🟠"},
  latex:{c:"#f4ead0",v:6,n:5,name:"Latex",em:"🧴"},
  spores:{c:"#e8a8ff",v:9,n:13,name:"Spores luminescentes",em:"💫"},
  helium3:{c:"#bfe6ff",v:8,n:12,name:"Hélium-3",em:"✴️"},   // une foreuse sur Séléné : environ 35 ✨ par minute
  brut:{liq:1,c:"#3a2a22",v:1,n:-4,name:"Pétrole brut",em:"🛢️"},
  kerosene:{liq:1,c:"#f0c040",v:6,n:9,name:"Kérosène",em:"⛽"},
  biokero:{liq:1,c:"#9ad04a",v:6,n:10,name:"Biokérosène",em:"🍃"},
  eausalee:{liq:1,c:"#4ac0c8",v:1,n:3,name:"Eau salée",em:"💠"},
  sel:{c:"#f4f4f0",v:2,n:8,name:"Sel",em:"🧂"},
  lingot:{c:"#b8c0c8",v:4,n:1,name:"Lingot d'acier",em:"🥈",mat:1},
  brique:{c:"#b8583a",v:3,n:0,name:"Brique",em:"🧱",mat:1},
  engrenage:{c:"#9aa0a8",v:6,n:2,name:"Engrenage",em:"⚙️",mat:1},
  combustible:{c:"#4af0a0",v:10,n:11,name:"Combustible nucléaire",em:"🔋"},
  ft:{c:"#8a5a3a",v:0,n:4,name:"Fiole tellurique",em:"🟤",flask:1}
};
// recettes de machines : produit -> machine, ingrédients, secondes
const MREC={
  verre:{m:"dist",in:{quartz:2,light:1},time:4},
  eaulum:{m:"dist",in:{eau:1,lueur:1},time:4},
  ambrin:{m:"dist",in:{charbon:1,lueur:1},time:5},
  lune:{m:"dist",in:{verre:1,lueur:1},time:5},
  nectar:{m:"dist",in:{sap:1,light:1},time:3},
  aurore:{m:"dist",in:{light:1,note:1},time:3},
  resine:{m:"dist",in:{sap:1,eau:1},time:3},
  cristal:{m:"dist",in:{aurore:1,resine:1},time:6},
  aurore_e:{m:"dist",in:{etoile:1,note:1},time:3,out:"aurore"},   // 1.19 : la poussière d'étoile, lumière de la nuit
  graine:{m:"dist",in:{perle:1,rayon:1},time:6},   // 1.21 : la Tisseuse de crépuscule
  fv:{m:"dist",in:{verre:1,sap:2},time:5},
  fb:{m:"asm",in:{verre:1,nectar:1,eau:2},time:8},
  fp:{m:"asm",in:{cristal:1,verre:2,note:2},time:12},
  lentille:{m:"dist",in:{verre:2,etoile:1},time:5},
  fd:{m:"asm",in:{lentille:1,etoile:2,nectar:1},time:10},
  fa:{m:"asm",in:{miel:1,eclair:1,lotus:1},time:12},
  sel:{m:"dist",in:{eausalee:2},time:3},
  kerosene:{m:"raff",in:{brut:2,eau:1},time:6,poll:1.2},   // poll : pollution rejetée à chaque plein
  biokero:{m:"dist",in:{sap:2,resine:1},time:6},
  lingot:{m:"four",in:{fer:2,charbon:1},time:5},
  brique:{m:"four",in:{argile:2,charbon:1},time:4},
  engrenage:{m:"four",in:{lingot:2},time:6},   // au four : plus besoin d'assembleur
  combustible:{m:"asm",in:{uranium:2,soufre:1,lingot:1},time:15},
  ft:{m:"atel",in:{lingot:1,brique:1,sel:1,soufre:1},time:10},
  // variantes à partir des précurseurs végétaux : même produit, plus vite (out : le produit)
  resine_g:{m:"dist",in:{gomme:1},time:1.5,out:"resine"},
  aurore_i:{m:"dist",in:{irise:1},time:1.5,out:"aurore"},
  nectar_s:{m:"dist",in:{sucs:1},time:1.5,out:"nectar"},
  cristal_g:{m:"dist",in:{germe:2},time:3,out:"cristal"},
  sel_m:{m:"dist",in:{marin:1},time:1.5,out:"sel"},
  verre_s:{m:"dist",in:{sablef:1},time:2,out:"verre"},
  lentille_g:{m:"dist",in:{verre:1,givreopt:1},time:3,out:"lentille"}
};
// power : consommation en kW (les machines de l'étape 2 seulement ; la distillerie et l'assembleur n'en ont pas besoin)
const MACH={dist:{name:"Distillerie",em:"⚗️",inputs:2},asm:{name:"Assembleur",em:"🛠️",inputs:3},
  four:{name:"Four",em:"🔥",inputs:2,power:10},raff:{name:"Raffinerie",em:"🛢️",inputs:2,power:10},atel:{name:"Atelier de précision",em:"🏭",inputs:4,power:15}};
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
// une recette donne son produit : son nom, ou out pour une variante
const recOut=r=>MREC[r].out||r;
const madeBy=k=>Object.keys(MREC).filter(r=>recOut(r)===k);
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
// ---------- Sites à fouiller ----------
// ---------- Terraformation ----------
const SNAIL_SAYS=[
  "Escargot : « J'ai vu des choses. Lentement, mais je les ai vues. »",
  "Escargot : « Le monde est grand. Heureusement, j'ai tout mon temps. »",
  "Escargot : « Je reviens avec des nouvelles. Elles ont un peu vieilli en route. »",
  "Escargot : « Mission accomplie. Je vais faire une sieste de trois jours. »"
];
