"use strict";
// Les plantes : une fiche par espèce (nom, dessin, chant, ce qu'elle coûte, ce qu'elle donne, ce qu'il lui faut).
// Aucune logique ici. Les tables SPECIES, COST, MAKES, NEEDS et LUX, lues par le reste du jeu, sont tirées des fiches.

// Une fiche : name, em (l'emoji de secours), note (son chant), desc ; form (le milieu où une pousse la devient), grow (où elle peut vivre) ;
//   cost : la sève pour la planter ; makes : [ce qu'elle donne, secondes entre deux récoltes] ;
//   needs : le milieu qu'il lui faut, niveau minimal de 0 à 3 par propriété (ENV_K) ; ce qui n'y est pas ne demande rien ;
//   lux : ses trois plages de lumière {live, grow, best} (sans lux : LUX_DEF, plus bas) ; voir aussi ses autres drapeaux (sap, heat, hr, vine, day, night…).
// Ajouter une plante : une fiche ici, sa forme dans FORMS si une pousse la devient, et son dessin dans drawForm (dessin/plantes.js).
const PLANTES = {
  // l'Arbre-monde (1.0) : on ne plante que la Pousse primordiale ; au contact d'un milieu, elle prend une de ses deux formes (FORMS)
  prim:{name:"Pousse primordiale",   em:"🌱", note:0,  desc:"La mère de toutes. Sur la terre, elle nourrit l'Arbre-monde de sève par les racines. Au contact d'un milieu, elle devient autre chose.",cost:4,makes:["sap",6],needs:{heat:1,water:1},lux:{live:[0,3],grow:[1,3],best:[3,3]}},
  cri: {name:"Cristallière",         em:"💠", note:9,  desc:"Des feuilles de cristal, et une fleur en prismes qui scintille. Elle puise le quartz, vite.",form:"quartz",grow:{on:["quartz"]},cost:4,makes:["quartz",6]},
  gde: {name:"Géode chantante",      em:"🔮", note:6,  desc:"Elle porte une géode comme un fruit, et fredonne. Plus lente, mais elle donne aussi de la sève à l'arbre.",form:"quartz",sap:1,grow:{on:["quartz"]},cost:4,makes:["quartz",9]},
  ros: {name:"Roseau-siphon",        em:"🎋", note:3,  desc:"Il boit la nappe à la paille, sans jamais faire de bruit. De l'eau, vite.",form:"nappe",grow:{on:["nappe"]},cost:4,makes:["eau",5],needs:{heat:1}},
  nen: {name:"Nénuphar-cœur",        em:"🪷", note:1,  desc:"Il flotte, il réfléchit, et il donne aussi de la sève à l'arbre. Un peu plus lent : il réfléchit.",form:"nappe",sap:1,grow:{on:["nappe"]},cost:4,makes:["eau",8],needs:{heat:1}},
  pyr: {name:"Pyrolle",              em:"🔥", note:11, desc:"Une tige sombre et tortueuse, des feuilles aux pointes rougeoyantes, et une fleur qui couve comme une braise. Elle rayonne : tout autour d'elle, on a chaud.",form:"charbon",heat:1,grow:{on:["charbon"]},cost:4,makes:["charbon",9]},
  sar: {name:"Sarment ardent",       em:"🍂", note:13, desc:"Il rampe sur la veine et garde, au bout de ses tiges, un peu de chaleur qui ne s'éteint pas. Il ne chauffe guère autour de lui, mais sa chaleur suit ses lianes : là où elles passent, la terre reste tiède.",form:"charbon",heat:.6,hr:1,vine:1,grow:{on:["charbon"]},cost:4,makes:["charbon",7]},
  fef: {name:"Fougère ferreuse",     em:"🌿", note:14, desc:"Des frondes longues aux nervures d'argent. Elle bouge peu : elle a de la tenue.",form:"fer",grow:{on:["fer"]},cost:4,makes:["fer",8],needs:{heat:1}},
  ron: {name:"Ronce de fer",         em:"🥀", note:15, desc:"Des tiges épaisses qui s'entrelacent en arches. Elle puise le fer plus vite, et ne demande la permission à personne.",form:"fer",grow:{on:["fer"]},cost:4,makes:["fer",6],needs:{heat:1}},
  myn: {name:"Mycène lumineux",      em:"🍄", note:19, desc:"Une touffe de chapeaux fins sur de longues tiges, qui s'allument la nuit. Il ne donne ses spores luisantes que dans le noir.",form:"humus",night:1,grow:{on:["humus"]},cost:4,makes:["lueur",5],lux:{live:[0,3],grow:[0,1],best:[0,0]}},
  cla: {name:"Clavaire d'opale",     em:"🪸", note:20, desc:"Des doigts de corail aux reflets d'opale. Plus lente que le Mycène, elle donne aussi un peu de sève à l'arbre. La nuit seulement.",form:"humus",night:1,sap:1,grow:{on:["humus"]},cost:4,makes:["lueur",8],lux:{live:[0,3],grow:[0,1],best:[0,0]}},
  pre: {name:"Prêle géante",         em:"🎋", note:1,  desc:"Pousse ainsi depuis trois cents millions d'années. Elle n'a jamais compris pourquoi les autres se pressent.",fossil:true,cost:15,makes:["sap",5]},
  lumi:{name:"Lumifleur commune",    em:"🌼", note:0,  desc:"Brille un peu quand personne ne regarde. Même quand on regarde, en fait. La nuit, elle se referme : sa lumière, elle la donne le jour.",day:1,cost:8,makes:["light",8],needs:{heat:1,water:1,soil:1},lux:{live:[1,3],grow:[3,3],best:[9,9]}},
  pot: {name:"Potière",              em:"🏺", note:4,  desc:"Elle pétrit l'argile du bout de ses racines et la laisse sécher en petites boules sur ses feuilles. Très soigneuse, un peu lente.",form:"argile",grow:{on:["argile"]},cost:4,makes:["argile",8],needs:{water:1}},
  clo: {name:"Clochette tintinnabulante", em:"🔔", note:2, desc:"Sonne dès qu'on la contrarie. Ou qu'on l'arrose. Ou le mardi.",cost:8,makes:["note",8],needs:{heat:1,water:1,soil:1},lux:{live:[1,3],grow:[1,3],best:[2,2]}},
  fou: {name:"Fougère distraite",    em:"🌿", note:4,  desc:"A oublié ce qu'elle était venue faire ici.",cost:8,makes:["sap",8]},
  aur: {name:"Aurore de poche",      em:"🌺", note:7,  desc:"Une aurore boréale qui tient dans un pot. Les voisins sont jaloux.",cost:25,makes:["irise",10]},
  car: {name:"Carillon sylvestre",   em:"🎐", note:3,  desc:"Dirige l'orchestre du jardin sans que personne ne le lui ait demandé.",cost:25,makes:["gomme",10]},
  sol: {name:"Fougère solaire",      em:"🌞", note:6,  desc:"Fait de la photosynthèse avec beaucoup trop d'enthousiasme.",cost:25,makes:["sucs",10]},
  cha: {name:"Champignon quantique", em:"🍄", note:-4, desc:"À la fois comestible et pas comestible tant qu'on ne l'a pas goûté.",cost:60,makes:["germe",18]},
  pis: {name:"Pissenlit à électrons",em:"💫", note:9,  desc:"Fais un vœu, souffle, et reçois un léger courant d'air.",cost:60,makes:["germe",18]},
  lot: {name:"Lotus des marais",     em:"🪷", note:1,  desc:"Médite sur l'eau depuis des siècles. Elle a presque compris.",grow:{biome:"marais",on:["nappe"]},cost:30,makes:["lotus",12]},
  // natives : leur graine se trouve en découvrant leur biome (ou au fond d'une grotte) ; elles ne poussent que là
  cac: {name:"Cactus-citerne",       em:"🌵", note:5,  desc:"Il garde l'eau dans son tronc, en donne un peu, et mouille le sable autour de lui. Il a tout son temps, et il le partage volontiers.",form:"sable",grow:{on:["sable"]},cost:20,makes:["eau",9],needs:{heat:1}},
  hel: {name:"Héliante",             em:"🌻", note:5,  desc:"Elle tourne la tête avec le rayon qui tombe du puits, de la première minute à la dernière. Elle ne connaît que le plein jour, et le rend en lumière.",form:"puits",grow:{on:["puits"]},cost:4,makes:["rayon",9],lux:{live:[2,3],grow:[3,3],best:[3,3]}},
  lan: {name:"Lanterne vivante",     em:"🏮", note:9,  desc:"Une corolle translucide qui boit des spores luisantes et luit doucement, jour et nuit. À jeun, elle pâlit, puis s'éteint et attend.",form:"ombre",grow:{on:["ombre"]},cost:4,lux:{live:[0,2],grow:[0,2],best:[0,1]}},
  cet: {name:"Cueilleuse d'étoiles", em:"🌟", note:16, desc:"Elle tend ses coupes vers le ciel et y recueille, la nuit, la poussière que les étoiles laissent tomber. Le jour, elle replie tout et fait semblant de dormir.",form:"cratere",night:1,grow:{on:["cratere"]},cost:4,makes:["etoile",9],lux:{live:[0,3],grow:[0,1],best:[1,1]}},
  mou: {name:"Mousse lumineuse",     em:"🍃", note:6,  desc:"Elle a appris à briller toute seule, faute de soleil. Elle en est assez fière.",native:"grotte",grow:{biome:"grotte",on:[null,"sable","fertile"]},cost:20,makes:["light",7]},
  giv: {name:"Fleur de givre",       em:"❄️", note:12, desc:"Pousse là où il fait froid, et rend les cristaux qu'elle a pris à l'hiver.",native:"montagne",grow:{biome:"montagne",on:[null,"fertile"]},cost:20,makes:["germe",20]},
  alg: {name:"Algue chantante",      em:"🪸", note:-2, desc:"Fredonne à marée haute. À marée basse, elle sale l'air.",native:"cote",grow:{biome:"cote",on:["mer"]},cost:20,makes:["marin",10]},
  lav: {name:"Fleur de lave",        em:"🌺", note:3,  desc:"Fleurit au chaud, très au chaud. Ne pas toucher, même pour lui dire bonjour.",native:"volcan",grow:{biome:"volcan",on:[null,"fertile"]},cost:20,makes:["soufre",12]},
  // hybrides de l'étape 2
  sab: {name:"Soleil des sables",    em:"🌻", note:7,  desc:"Concentre si bien la lumière qu'il fait fondre le sable à ses pieds. Ses voisins portent des lunettes.",cost:40,makes:["sablef",12]},
  mca: {name:"Mousse carillon",      em:"🎍", note:8,  desc:"Tinte doucement dans le noir. Les grottes n'ont jamais été aussi joyeuses.",cost:40,makes:["irise",10]},
  opo: {name:"Orchidée polaire",     em:"🏵️", note:11, desc:"Ses pétales gelés polissent un givre si pur qu'il fait des lentilles à moitié prix. Très demandée chez les opticiens.",cost:40,makes:["givreopt",16]},
  crl: {name:"Corail de lune",       em:"🌙", note:4,  desc:"Pousse sous l'eau douce ou salée, et rêve de lotus.",grow:{on:["mer","nappe"]},cost:40,makes:["lotus",9]},
  fbr: {name:"Fougère de braise",    em:"🍂", note:-1, desc:"Ses feuilles couvent un feu doux. Elle fait du charbon sans rien brûler, par principe.",cost:40,makes:["charbon",8]},
  orc: {name:"Orchidée éprouvette",  em:"🧪", note:8,  desc:"Fleurit exclusivement sous contrôle de qualité.",cost:60,makes:["germe",18]},
  // pionnières de Véria : conçues au labo (Terraformation), elles ne poussent que là-bas et corrigent ses conditions
  lic: {name:"Lichen de soufre",     em:"🦠", note:-3, desc:"Mange le soufre au petit-déjeuner. Et au déjeuner. Il ne connaît pas d'autre menu.",pioneer:"veria",makes:["soufre",14]},
  bru: {name:"Fougère-brumisateur",  em:"🌫️", note:2, desc:"Souffle une brume fraîche sur tout ce qui passe. Les voisins disent merci.",pioneer:"veria",makes:["eau",12]},
  pou: {name:"Mousse-poumon",        em:"🌱", note:5,  desc:"Respire pour toute une planète, à petites bouffées patientes.",pioneer:"veria",makes:["sap",10]},
  pal: {name:"Palmier-éponge",       em:"🌴", note:4,  desc:"Garde l'eau pour plus tard. Ou pour les autres. Il n'a pas encore décidé.",pioneer:"veria",makes:["gomme",14]},
  // natives de Véria : elles apparaissent quand la planète s'éveille
  lia: {name:"Liane à latex",        em:"🪢", note:1,  desc:"Elle s'étire, elle s'étire, et quand elle ne peut plus, elle donne du latex.",vnative:"veria",makes:["latex",10]},
  spo: {name:"Fleur-spore",          em:"💮", note:10, desc:"Elle sème des lumières dans la brume du soir. On dirait qu'elle pense tout haut.",vnative:"veria",makes:["spores",12]}
};
// les tables lues par le reste du jeu, tirées des fiches (SPECIES[sp] : la fiche sans cost, makes, needs ni lux)
const SPECIES={}, COST={}, MAKES={}, NEEDS={}, LUX={};
for(const [sp,f] of Object.entries(PLANTES)){ const {cost,makes,needs,lux,...fiche}=f; SPECIES[sp]=fiche;
  if(cost!==undefined) COST[sp]=cost; if(makes) MAKES[sp]=makes; if(needs) NEEDS[sp]=needs; if(lux) LUX[sp]=lux; }
// le prix des autres gestes (la plupart, des bâtiments de l'ancienne usine, gardés pour les anciennes parties)
Object.assign(COST,{serre:60,obs:120,myco:30,port:150,fusion:300,pad:200,dome:60,raff:120,epur:80,bouture:60,grenier:25,nichoir:30,belt:1,drill:20,pump:25,dist:40,asm:80,split:6,cross:8,sensor:30,store:15,sorter:8,tunnel:10,sprinkler:30,rod:35,hive:40,composter:20,tower:40,four:60,atel:150,pylon:10,solar:30,wind:40,wheel:25,tidal:80,geo:120,steam:50,coal:90,nuke:500});
// les deux formes que peut prendre une Pousse primordiale au contact d'un milieu (terrain de la case)
const FORMS={puits:["hel"],ombre:["lan"],cratere:["cet"],sable:["cac"],argile:["pot"],fertile:["lumi","clo"],quartz:["cri","gde"],nappe:["ros","nen"],charbon:["pyr","sar"],fer:["fef","ron"],humus:["myn","cla"]};
// la lumière (1.20) : trois plages par espèce, en niveaux de 0 (nuit noire) à 3 (plein jour). Hors de « live », elle ne peut pas vivre là
// (la forme est refusée, une plante déplacée dort) ; dans « live » mais hors de « grow », elle tient sans grandir ni donner ;
// dans « grow », elle vit à son rythme ; dans « best », elle s'épanouit. Le jour et la nuit des plantes en découlent.
const LUX_DEF={live:[0,3],grow:[0,3],best:[9,9]};   // best [9,9] : pas d'épanouissement particulier (il reste rare, propre aux espèces qui ont une préférence)
