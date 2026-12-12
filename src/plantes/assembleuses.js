"use strict";
// Les plantes qui assemblent : leurs recettes (MREC), leurs noms et couleurs (ASM_PLANT), ce qu'il leur faut. Aucune logique ici.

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
const ASM_NEEDS={heat:1};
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
// une recette donne son produit : son nom, ou out pour une variante
const recOut=r=>MREC[r].out||r;
const madeBy=k=>Object.keys(MREC).filter(r=>recOut(r)===k);
