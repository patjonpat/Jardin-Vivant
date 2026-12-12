"use strict";
// Les désirs de l'Arbre-monde, un par un, et les prairies qu'il demande. Leur déroulement est dans regles/arbre.js.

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
