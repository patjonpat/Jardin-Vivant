"use strict";
// Les réglages des règles : durées, portées, paliers, contenances. Aucune logique ici.

const GROW_TIME=20;        // secondes pour qu'une plante pousse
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
const NIGHT=.45;           // en dessous de cette luminosité, c'est la nuit (capteurs actifs)
// grenier racinaire : les plantes mûres à ROOT_R cases y versent leurs récoltes ; nichoirs : les oiseaux portent des lots
// au-delà de FLASK_CAP fioles d'une couleur en réserve, le Cœur distille les suivantes en étincelles
const ROOT_R=3, GRENIER_CAP=40, NICHOIR_CAP=24, BIRD_LOAD=6, BIRD_SPEED=8, PIPE_SPEED=1.5;
const TUNNEL_MIN=2, TUNNEL_MAX=6, TUNNEL_MAX2=10;   // distance entre l'entrée et la sortie d'un tapis souterrain
