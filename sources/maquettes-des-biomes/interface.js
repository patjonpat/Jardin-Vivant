// MAQUETTES DES BIOMES · 7. L'INTERFACE : les zones où la caméra se rend (ZONES), les étiquettes posées sur les scènes,
// le toucher des mécaniques pour le plaisir, le panneau (repliable), la fenêtre de la carte du monde, et le démarrage (build()).
// ---------- les Ténèbres ----------
const ZONES=[
  {n:"1 · La lisière",c:[13.5,-3.5],note:"Une racine curieuse est partie d'elle-même vers l'est, hors de ce que l'arbre connaît. À l'entrée du canyon, le jour baisse : elle avance de moins en moins vite, hésite, se tord. Rien n'a été annoncé ; le joueur voit que, là précisément, quelque chose peine. C'est de cette rencontre que naîtra le désir de l'arbre."},
  {n:"2 · Le canyon",c:[24,1.5],note:"Deux parois de falaise, un fond d'ombre. La Lumifleur y tient sans rien donner ; le Mycène et la Clavaire y croissent ; une lanterne vivante y vit de sève : un petit halo d'une case. Nourrie des spores luisantes des Mycènes voisins, elle se renforce et éclaire plus loin (jamais au-delà de la mi-ombre)."},
  {n:"3 · La grotte et son puits",c:[22.5,12.5],note:"Sous la voûte, la nuit noire, même à midi. Sur un second puits, loin des Clavaires, une pousse a grandi puis s'est repliée (l'anneau violet vide à son pied) : sans limon, elle ne peut pas devenir Héliante. Au fond, les Perlières donnent la perle d'ombre ; éclairées, elles se tairaient. Autour du puits, dans le noir, les Clavaires laissent un limon d'ombre qui craint le soleil : il ne voyage que par le mycélium, jusqu'aux Héliantes. Seul le fond d'un puits réunit ce limon et le plein jour : nourrie (l'anneau violet à son pied), l'Héliante rend la lumière autour d'elle, et le fond du puits devient une clairière ; à jeun, elle se replie. Les Clavaires se tiennent à deux cases : éclairées, elles se tairaient."},
  {n:"4 · La clairière",c:[19,10],note:"Près de l'entrée, deux lanternes nourries de spores se renforcent : le noir y devient mi-ombre (le halo doré au sol). C'est le seul endroit des Ténèbres où une bouture peut devenir foyer. Au bord de la clairière vit la Tisseuse de crépuscule : une tige en arc au-dessus de la frontière, d'où pendent des fils perlés, dorés côté lumière, violets côté noir, et la graine de crépuscule y mûrit, visible, au bout du plus long fil. Si la clairière s'éteint ou gagne tout le noir, les fils retombent, pâles, et la graine n'avance plus. Elle ne reçoit rien : c'est le lieu qui fait la graine."},
  {n:"La fleurothèque",c:[4.6,-13],k:"flore",note:"Les plantes des cinq mondes, dessinées dans le moteur du jeu (noms validés). En haut : la Fumerolle (le chaud), la Givrine et le Coussinet de neige (le froid), le Rongelichen (la contamination), la Solarine (la sécheresse). En bas : la Rose des sables (la sécheresse), la Spongieuse et la Tourbière (l'humidité), la Perlière (les Ténèbres). Passez la nuit pour voir leurs lueurs ; la Solarine suit le soleil."}];
let CUR=0;
function go(k){ CUR=k; const Z=ZONES[k]; if(Z.gi!=null&&FLX_ROWS[Z.gi]){ const R=FLX_ROWS[Z.gi]; Z.c=[4.5,R.r+(R.n-1)*1.8+.6]; } const WIDE=innerWidth>=900; C=Z.k==="flore"?Math.min(92,Math.max(44,Math.min((innerWidth-(WIDE?650:0))/16,innerHeight/(Z.gi!=null&&FLX_ROWS[Z.gi]&&FLX_ROWS[Z.gi].n>1?9.5:6.5)))):Z.fit?Math.min(84,Math.max(22,Math.min(innerWidth/Z.fit[0],innerHeight/Z.fit[1]))):Z.wide===2?Math.min(84,Math.max(24,Math.min(innerWidth/28,innerHeight/20))):Z.wide?Math.min(84,Math.max(28,Math.min(innerWidth/21,innerHeight/14.5))):Math.min(84,Math.max(46,Math.min(innerWidth,innerHeight)/10)); GX=(Z.k==='flore'&&WIDE?(innerWidth+290)/2:innerWidth/2)-(HUB[0]+Z.c[0]+.5)*C; GY=innerHeight*(innerWidth<700?.3:.42)-(HUB[1]+Z.c[1]+.5)*C;
  const n=document.getElementById("mqNote"); if(n) n.textContent=Z.n+" : "+Z.note; document.querySelectorAll("#mq [data-z]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.z===k));
  const on=document.querySelector(`#mq [data-z="${k}"]`), g=on&&on.closest(".mqg"); if(g&&!g.open) g.open=true; }
// les noms des zones, posés sur la scène
const _thought=drawThought;
drawThought=function(L,t){ _thought(L,t); ctx.save(); ctx.font=`italic ${Math.round(Math.max(12,C*.2))}px Georgia,serif`; ctx.textAlign="center";
  const lab=[[ZONES[0],[10,-7.6]],[ZONES[1],[25,-2.6]],[ZONES[2],[25.5,6.4]],[ZONES[3],[17.5,7.2]]];
  lab.forEach(([Z,[c,r]])=>{ const x=GX+(HUB[0]+c+.5)*C, y=GY+(HUB[1]+r)*C, w=ctx.measureText(Z.n).width+16;
    ctx.fillStyle=L>.5?"rgba(255,251,238,.9)":"rgba(14,24,40,.85)"; ctx.beginPath(); ctx.roundRect(x-w/2,y-C*.17,w,C*.3,C*.15); ctx.fill(); ctx.fillStyle=L>.5?"#3b2a1c":"#cfeedd"; ctx.fillText(Z.n,x,y+C*.04); });
  ctx.restore(); };

// ---------- le Marais ----------
// ---------- la scène ----------
const MZ=[{n:"1 · Les îlots",k:"marais",c:[-12.5,3.5],note:"La vase commence au bord de la terre ferme. Les racines n'y font qu'un pas ; une pousse posée à ce pas devient Spongieuse, qui tient sèche la vase autour d'elle (la terre craquelle, puis l'îlot se fait) et se gorge de l'eau bue : elle gonfle, puis rend cette eau en éponge, qui part au désert. De l'îlot, la racine fait un nouveau pas : on traverse le marais d'îlot en îlot. L'îlot ne tient que par elle : la dernière Spongieuse s'en va de temps en temps, et la vase revient, puis l'îlot avec elle. Au bord, une Lumifleur a les pieds dans l'eau : elle tient, sans rien donner. Sur les îlots, deux Tourbières, là où la terre ferme touche la vase, et la Vannière, au bord de l'îlot : sa nasse trempe dans la vase, une Tourbière voisine la remplit, et la graine de tourbe y mûrit. Si l'îlot est inondé, la nasse flotte, vide. Un foyer ne prendrait que sur un îlot."},
  {n:"2 · La vase noire",k:"marais",c:[-12.5,10.5],note:"Une boue où rien ne respire : les bulles y sont rares et lourdes. Une Respirante tend ses tubas hors de la vase ; autour d'elle (la vase s'éclaircit, les bulles s'animent), l'air laisse vivre ses voisines et avancer les racines, d'un pas au-delà. Une plante posée sans air étouffe. Passez la nuit : au-dessus de la vase que rien ne fait respirer, le gaz s'allume en feux follets. La Respirante en garde un peu, le gaz de marais, qui portera une chaleur sans braise vers les Glaces."}];
ZONES.push(...MZ);
const _thoughtML=drawThought; drawThought=function(L,t){ _thoughtML(L,t); ctx.save(); ctx.font=`italic ${Math.round(Math.max(12,C*.2))}px Georgia,serif`; ctx.textAlign="center";
  [[MZ[0],[-14,-1.4]],[MZ[1],[-16,14.6]]].forEach(([Z,[c,r]])=>{ const x=GX+(HUB[0]+c+.5)*C, y=GY+(HUB[1]+r)*C, w=ctx.measureText(Z.n).width+16;
    ctx.fillStyle=L>.5?"rgba(255,251,238,.9)":"rgba(14,24,40,.85)"; ctx.beginPath(); ctx.roundRect(x-w/2,y-C*.17,w,C*.3,C*.15); ctx.fill(); ctx.fillStyle=L>.5?"#3b2a1c":"#cfeedd"; ctx.fillText(Z.n,x,y+C*.04); });
  ctx.restore(); };

// ---------- le chaud ----------
const HZONES=[{n:"1 · Le gradient",k:"chaud",c:[3.2,30.5],note:"Autour d'une source, la chaleur fait des cercles : brûlant tout près, chaud, tiède, frais au-delà (les cercles pointillés au sol). Chaque plante a sa bonne distance. Au bord brûlant, la Fumerolle fume et donne le soufre ; dans le chaud, la Pyrolle donne la braise vive ; au bord tiède, la Rosebrume boit la buée qui retombe. Mal placées, elles le montrent : une Pyrolle trop près se recroqueville et rougit, une Fumerolle trop loin et une Lumifleur trop près pâlissent ou s'affaissent, et ne donnent rien."}];
ZONES.push(...HZONES);
// le recadrage : un redimensionnement (barre du navigateur, rotation, cadre de l'Artifact) recentre la scène en cours
// au lieu de montrer toute la carte (c'était l'écran qui « disparaissait », ne laissant que le fond)
fitCam=function(){ if(ZONES[CUR]) go(CUR); };
setInterval(()=>{ if(!isFinite(C)||!isFinite(GX)||!isFinite(GY)||C<=0) go(CUR); },1000);
const _thoughtH=drawThought; drawThought=function(L,t){ _thoughtH(L,t); if(C<LOD_C) return; ctx.save(); ctx.font=`italic ${Math.round(Math.max(12,C*.2))}px Georgia,serif`; ctx.textAlign="center";
  [[HZONES[0],[4.5,23.4]],[VZ,[21,33.6]]].forEach(([Z,[c,r]])=>{ const x=GX+(HUB[0]+c+.5)*C, y=GY+(HUB[1]+r)*C, w=ctx.measureText(Z.n).width+16;
    ctx.fillStyle=L>.5?"rgba(255,251,238,.9)":"rgba(14,24,40,.85)"; ctx.beginPath(); ctx.roundRect(x-w/2,y-C*.17,w,C*.3,C*.15); ctx.fill(); ctx.fillStyle=L>.5?"#3b2a1c":"#cfeedd"; ctx.fillText(Z.n,x,y+C*.04); });
  ctx.restore(); };

// ---------- la braise vive : quatre façons de voyager ----------
const BZ=[{n:"2 · La braise vive (la mèche)",k:"chaud",wide:1,c:[0,61.5],note:"De proche en proche, comme un feu qui couve : une Pyrolle lance la braise à une voisine, à deux cases au plus, qui la relance. Ni racine ni mycélium : elle saute par l'air, en étincelles. À chaque saut, elle refroidit. En haut, les Pyrolles sont loin de toute chaleur (pâles) : la braise s'éteint en route, avant la Couveuse. En bas, deux Pyrolles sont à leur bonne distance d'une seconde source : elles la ravivent (l'éclair doré), et elle arrive. Ce qu'on décide : où tracer la mèche, et où mettre les relais."},
  {n:"B · Les scarabées de braise",k:"braise",wide:1,c:[20,61.5],note:"Des scarabées qui aiment le feu prennent la braise sur une Pyrolle et la portent dans leur carapace, d'une fleur à l'autre (quatre cases au plus), sans qu'elle refroidisse. Mais ils ne se posent que sur une fleur tiède ou chaude. En haut, la Rosebrume du chemin est dans le froid : le scarabée n'ose pas s'y poser, il fait demi-tour avec sa braise. En bas, une Rosebrume au bord tiède et une Pyrolle près d'une seconde source font un gué : il arrive à la Couveuse. Ce qu'on décide : les fleurs-relais, à leur bonne distance de la chaleur."},
  {n:"C · Les fissures",k:"braise",wide:1,c:[0,74],note:"La braise coule dans les veines chaudes de la roche, qui partent des sources. Les fissures font partie de la géographie : on ne les creuse pas, on les trouve. La braise y refroidit à peine. Seules les plantes posées au bord la cueillent (l'éclat doré) : la Pyrolle près de la source, la Couveuse au bout de la grande veine. La Couveuse du haut est à deux cases de la branche : elle ne reçoit rien. Ce qu'on décide : où planter le long des veines qu'offre la carte."},
  {n:"D · La liane gainée",k:"braise",wide:1,c:[20,74],note:"La braise voyage par liane, mais nue, elle la brûle : en haut, la liane noircit et fume dès la première pièce, et la braise tombe. En bas, la Pyrolle la passe d'abord à une Potière à sa bonne distance, qui l'enferme dans une gaine d'argile cuite (sa coque brune) : elle voyage alors par la liane sans rien brûler, en refroidissant quatre fois moins vite. La Potière devient indispensable dès la première braise. "}];
ZONES.push(...BZ);
const _thoughtB=drawThought; drawThought=function(L,t){ _thoughtB(L,t); if(C<LOD_C) return; ctx.save(); ctx.textAlign="center";
  const tag=(s,c,r,big)=>{ ctx.font=big?`italic ${Math.round(Math.max(12,C*.2))}px Georgia,serif`:`${Math.round(Math.max(10,C*.14))}px Georgia,serif`; const x=GX+(HUB[0]+c+.5)*C, y=GY+(HUB[1]+r)*C, w=ctx.measureText(s).width+14;
    ctx.fillStyle=L>.5?"rgba(255,251,238,.9)":"rgba(14,24,40,.85)"; ctx.beginPath(); ctx.roundRect(x-w/2,y-C*(big?.17:.13),w,C*(big?.3:.24),C*.12); ctx.fill(); ctx.fillStyle=L>.5?"#3b2a1c":"#cfeedd"; ctx.fillText(s,x,y+C*.04); };
  BZ.forEach((Z,k)=>tag(k?Z.n+" (archive)":"A · La mèche (retenue)",Z.c[0],k<2?56.2:68.8,1));
  [["sans relais : elle s'éteint",0,58.2],["deux relais : elle arrive",0,62.4],["une fleur froide : demi-tour",20,58.2],["un gué de fleurs tièdes : il arrive",20,62.4],
   ["au bord : cueillie",6,76.4],["à deux cases : rien",5,68.2],["nue : la liane brûle",20,71.2],["gainée par la Potière : elle arrive",20,76.6]].forEach(([s,c,r])=>tag(s,c,r,0));
  ctx.restore(); };

// ---------- le froid ----------
const FRZ=[{n:"1 · Le gel et le dégel",k:"froid",wide:1,c:[FX+16,23.5],note:"Le sol est gelé : les racines y butent. Le jour dégèle le sol au soleil (la terre brune reparaît), la nuit le referme. Au sud de la crête, à l'adret, la racine avance de case en case tant qu'il fait jour, s'arrête la nuit, et garde ce qu'elle a gagné. Au nord, à l'ubac (l'ombre bleue), le soleil n'arrive jamais : la racine bute, sauf dans le rayon d'une Pyrolle, qui dégèle autour d'elle mais ne mène pas loin. Les Givrines, elles, n'aiment que le gel. Essayez la Racine vous-même : sur le gel, elle refuse et dit pourquoi."},
  {n:"2 · L'allée chaude",k:"froid",wide:1,c:[FX+14,34.5],note:"Tout est à l'ubac. Un Sarment ardent tend sa liane sur seize cases : sa chaleur la suit, et le sol dégèle tout le long, jour et nuit. La racine du milieu suit l'allée jusqu'au bout, celle du bas, à deux cases, reste au bord. On ne fait pas fondre la glace : on y trace des chemins. Une Givrine trop près de l'allée fond (la flaque à son pied) ; plus loin, elle brille."},
  {n:"3 · L'abri et la graine ancienne",k:"froid",wide:1,c:[FX+16,44.5],note:"Deux graines anciennes dorment sous la glace (l'anneau dit où en est le dégel). Au soleil, le jour les dégage un peu ; la nuit, le gel les reprend. Celle de droite a un Coussinet de neige pour voisin : il ne chauffe pas, il garde ; sa voisine, dégelée le jour, ne regèle pas la nuit. Elle finit par sortir du gel : la graine de givre, la graine du froid, qu'on trouve au lieu de la fabriquer. La Givrine au soleil fond le jour et reprend la nuit."},
  {n:"4 · Les fleurs de givre",k:"froid",wide:1,c:[FX+18,54.5],note:"Pour le plaisir. La nuit, chaque Givrine fait pousser des fougères de givre sur la glace ; elles s'étendent et se rejoignent en motifs. Au matin, elles fondent, chacune avec sa note. Touchez la glace pour poser ou retirer une Givrine, et composez vos motifs pour la nuit suivante (le bouton Nuit y mène tout de suite)."}];
ZONES.push(...FRZ);
const _thoughtG=drawThought; drawThought=function(L,t){ _thoughtG(L,t); if(C<LOD_C) return; ctx.save(); ctx.textAlign="center";
  const tag=(s,c,r,big)=>{ ctx.font=big?`italic ${Math.round(Math.max(12,C*.2))}px Georgia,serif`:`${Math.round(Math.max(10,C*.14))}px Georgia,serif`; const x=GX+(HUB[0]+FX+c+.5)*C, y=GY+(HUB[1]+r)*C, w=ctx.measureText(s).width+14;
    ctx.fillStyle=L>.5?"rgba(255,251,238,.9)":"rgba(14,24,40,.85)"; ctx.beginPath(); ctx.roundRect(x-w/2,y-C*(big?.17:.13),w,C*(big?.3:.24),C*.12); ctx.fill(); ctx.fillStyle=L>.5?"#3b2a1c":"#cfeedd"; ctx.fillText(s,x,y+C*.04); };
  FRZ.forEach((Z,k)=>tag(Z.n,16,[17.6,29.6,40.6,48.6][k],1));
  [["ubac : à l'ombre de la crête",24,18.3],["adret : le soleil dégèle",24,26.2],["l'allée du Sarment",24,33.2],["à deux cases de l'allée",24,38.3],["seule",8,42.6],["gardée par un Coussinet",22,42.6]].forEach(([s,c,r])=>tag(s,c,r,0));
  ctx.restore(); };
const _inspectG=inspect; inspect=function(i){ if(FROST_TAP(i)) return; return _inspectG(i); };
const _actionG=action; action=function(i,prev){ if(prev<0&&FROSTSLOT.has(i)){ FROST_TAP(i); return; } return _actionG(i,prev); };

// ---------- les grottes de glace ----------
const GRZ=[{n:"1 · Le bouchon de glace",k:"grottes",wide:1,c:[FX+9,66.5],note:"L'entrée de la grotte est scellée par un bouchon de glace : les racines n'y passent pas. Le chaud a la clé : au pied du glacier, une source chaude ; une Pyrolle à sa bonne distance donne la braise vive, et la mèche la porte jusqu'au bouchon. Chaque braise qui arrive encore vive le fend un peu plus ; il s'ouvre, l'eau de fonte coule, et la racine entre. Mais si la braise cesse d'arriver, il regèle : le passage s'entretient. (Le froid ne s'ouvre pas sans le chaud.)"},
  {n:"2 · Le palais des glaces",k:"grottes",wide:2,c:[FX+28,68.5],note:"Derrière le bouchon, une grande salle : un sol de glace, des colonnes hautes comme des arbres, un lac gelé qui fait miroir. Tout est dans la nuit noire, et froid. Une lanterne vivante posée au bout d'une veine de glace n'éclaire pas en cercle : sa lumière court le long de la veine. Là où elle passe, les colonnes s'allument de l'intérieur, des éclats de prisme y dansent, et les Clochettes s'ouvrent ; ailleurs, les colonnes restent des ombres bleues et les fleurs dorment. Les Mycènes, eux, aiment ce noir froid. Ombre, lumière et froid y vivent ensemble : ce qu'on décide, c'est où faire passer la lumière. Un merveilleux, garanti parce qu'il sert : la glace porte la lumière loin dans le noir."}];
ZONES.push(...GRZ);
const _thoughtGr=drawThought; drawThought=function(L,t){ _thoughtGr(L,t); if(C<LOD_C) return; ctx.save(); ctx.textAlign="center";
  const tag=(s,c,r,big)=>{ ctx.font=big?`italic ${Math.round(Math.max(12,C*.2))}px Georgia,serif`:`${Math.round(Math.max(10,C*.14))}px Georgia,serif`; const x=GX+(HUB[0]+FX+c+.5)*C, y=GY+(HUB[1]+r)*C, w=ctx.measureText(s).width+14;
    ctx.fillStyle=L>.5?"rgba(255,251,238,.9)":"rgba(14,24,40,.85)"; ctx.beginPath(); ctx.roundRect(x-w/2,y-C*(big?.17:.13),w,C*(big?.3:.24),C*.12); ctx.fill(); ctx.fillStyle=L>.5?"#3b2a1c":"#cfeedd"; ctx.fillText(s,x,y+C*.04); };
  tag(GRZ[0].n,8,61.6,1); tag(GRZ[1].n,27,61.6,1);
  [["source chaude",5,62.8],["la mèche de braise",10,69],[plugOpen()?"le bouchon : ouvert":"le bouchon : gelé",16,65.8],["la veine de glace : les colonnes s'allument",27,72.6],[["le lac gelé, miroir","le bassin de fonte, gelé","le givre géant","les prismes","le lac gelé, miroir","le lac, au fond des gradins","le lac gelé, miroir","le lac gelé, miroir","le lac, sous la cascade gelée","le lac gelé, miroir","le lac gelé, miroir","le lac gelé, miroir"][PAL.style],29,64.2],["au fond : clairière",36.5,76.6],["loin de la veine : le noir",22,78.2]].forEach(([s,c,r])=>tag(s,c,r,0));
  ctx.restore(); };
// ---------- le lac acide et les terres blessées ----------
const PBZ=[{n:"5 · Le lac acide",k:"chaud",wide:1,c:[-63,29],note:"Un lac acide, turquoise, qui fume, comme le Poás. Sa vapeur brûle tout ce qui pousse sur la rive (les volutes jaunâtres) : à l'ouest, la Vitriole roussit et ne donne rien, la Pyrolle et la Fumerolle aussi. À l'est, une Fraîchelle, née de la graine de givre, condense la vapeur autour d'elle (elle retombe en gouttes) : la Vitriole, les pieds dans l'acide, y prospère et recueille le vitriol. Le froid a la clé de cette rive."},
  {n:"6 · Ce que la roche cachait",k:"chaud",wide:1,c:[-53,29],note:"Le vitriol part par liane (il ne la brûle pas) jusqu'à une barrière de roche impraticable. Goutte après goutte, il la ronge, case après case : c'est la seule fois où un organisme ouvre la géographie, et c'est rare et visible. Derrière, une poche que la brume cachait : une géode. (Elle se referme au bout d'un moment, pour qu'on puisse revoir la scène.)"}];
const TBZ=[{n:"L'arrivée dans les terres blessées",k:"blessees",wide:2,c:[-62,53],note:"Au bout de la prairie, les vestiges de l'usine : des murs sans toit, une cheminée où pousse un buisson, un tuyau rouillé sous la mousse, une marée de pollution irisée. Le sol est chargé de métaux (ses reflets violets) : la racine refuse d'y entrer, et les plantes qu'on y pose tiennent sans donner. La graine ancienne, dégagée du gel, redevient Calaminaire, une petite pensée jaune de l'ancien jardin, déjà faite à ce sol. Elle boit les métaux autour d'elle : la terre brune revient, puis l'herbe et quelques fleurs. La racine du haut suit la suite de Calaminaires ; celle du bas, sans elles, reste au bord. On soigne en avançant : le résultat est la restauration, pas une récolte."}];
ZONES.push(...PBZ,...TBZ);
const _thoughtPB=drawThought; drawThought=function(L,t){ _thoughtPB(L,t); if(C<LOD_C) return; ctx.save(); ctx.textAlign="center";
  const tag=(s,c,r,big)=>{ ctx.font=big?`italic ${Math.round(Math.max(12,C*.2))}px Georgia,serif`:`${Math.round(Math.max(10,C*.14))}px Georgia,serif`; const x=GX+(HUB[0]+c+.5)*C, y=GY+(HUB[1]+r)*C, w=ctx.measureText(s).width+14;
    ctx.fillStyle=L>.5?"rgba(255,251,238,.9)":"rgba(14,24,40,.85)"; ctx.beginPath(); ctx.roundRect(x-w/2,y-C*(big?.17:.13),w,C*(big?.3:.24),C*.12); ctx.fill(); ctx.fillStyle=L>.5?"#3b2a1c":"#cfeedd"; ctx.fillText(s,x,y+C*.04); };
  tag(PBZ[0].n,-64,21,1); tag("6 · Ce que la roche cachait",-51,20.6,1); tag(TBZ[0].n,-62,41.4,1);
  [["seule : la vapeur la brûle",-70,31.3],["gardée par une Fraîchelle",-58,26.6],["le vitriol, par liane",-55,30.4],["la roche impraticable",-51,37.4],
   ["la suite de Calaminaires",-66,47.8],["sans Calaminaire : la racine reste au bord",-64,63.3],["la prairie",-75,44]].forEach(([s,c,r])=>tag(s,c,r,0));
  ctx.restore(); };
// ---------- les trois propositions (Héliante, Vannière, volcan) ----------
const VZ={n:"3 · Le volcan qu'on éveille",k:"chaud",c:[16,35],note:"La braise vive y vient par la mèche : de Pyrolle en Pyrolle, elle saute en étincelles, refroidit à chaque saut, et deux Pyrolles à leur bonne distance de la seconde source la ravivent. Elle atteint le volcan encore vive, et le prépare. Les signes viennent : des sauts de vapeur au cratère, puis des épanchements de lave. Prêt, il souffle doucement : la cendre fertile se pose autour, et les Fleurs de cendre, qui dormaient en bourgeons gris, s'ouvrent tant qu'elle dure. Puis la cendre s'efface, et tout recommence."};
ZONES.push(VZ);

// ---------- les mécaniques pour le plaisir ----------
const _inspectF=inspect; inspect=function(i){ if(FUN_TAP(i)) return; return _inspectF(i); };
const _actionF=action; action=function(i,prev){ if(prev<0&&(BANK.has(i)||BUBA.has(i)||FLSLOT.has(i))){ FUN_TAP(i); return; } return _actionF(i,prev); };
const FUNZ=[{n:"3 · Les radeaux",k:"marais",c:[-27.5,23.5],note:"Un chenal d'eau libre ; le courant se lit aux lentilles d'eau qui dérivent. En amont, une Spongieuse gorgée se détache de temps en temps et part en radeau, avec ce qu'elle porte (une Lumifleur, une Clochette, une Tourbière). Elle s'arrête contre un Roseau planté sur la berge, contre un autre radeau, ou au bout du chenal, et devient un îlot : des joncs y poussent. Touchez une place de la berge (les cercles pointillés) pour planter ou retirer un Roseau : on compose son archipel. Retirer un Roseau relâche les radeaux qu'il retenait."},
  {n:"4 · Les bulles",k:"marais",c:[-25,35.5],note:"Le gaz des Respirantes remonte en bulles. Une bulle qui touche un Lotus fermé le fait s'ouvrir et chanter ; il souffle aussitôt une bulle vers le Lotus fermé le plus proche, à moins de trois cases et demie. Une chaîne de quatre Lotus et plus : le marais respire (un grand anneau, un accord). Touchez la vase (les petits cercles) pour poser ou retirer un Lotus. Le Lotus isolé, tout à gauche, attend qu'on le relie."},
  {n:"4 · Les flammes-pétales",k:"chaud",c:[8,49.5],note:"La Flammèche a des pétales de flammes qui ne brûlent rien. Seule, elle couve à peine. Ses voisines (à une case) la colorent selon ce qu'elles donnent : la Fumerolle (soufre) en bleu, la Respirante (gaz des marais) en vert pâle, la Fougère ferreuse (fer) en étincelles d'or, la Perlière (perle d'ombre) en violet, la Pyrolle (braise) en orange. Deux voisines différentes : deux couleurs. Chaque couleur a sa note. Touchez une place autour d'une Flammèche (les cercles) pour changer sa voisine. D'autres couleurs viendront avec les autres mondes."}];
ZONES.push(...FUNZ); HZONES[0].note+=" Les sources respirent : elles se chargent de vapeur, puis soufflent ; les plantes à leur bonne distance respirent avec elles. Quand chacune a au moins deux plantes bien placées, les deux sources s'accordent peu à peu et soufflent ensemble, en accord.";
ZONES[1].note+=" Les Mycènes reliés par le mycélium s'allument ensemble, en vague, de l'un à l'autre.";
const _thoughtFun=drawThought; drawThought=function(L,t){ _thoughtFun(L,t); ctx.save(); ctx.font=`italic ${Math.round(Math.max(12,C*.2))}px Georgia,serif`; ctx.textAlign="center";
  [[FUNZ[0],[-27,17.6]],[FUNZ[1],[-27,30.6]],[FUNZ[2],[8,45.4]]].forEach(([Z,[c,r]])=>{ const x=GX+(HUB[0]+c+.5)*C, y=GY+(HUB[1]+r)*C, w=ctx.measureText(Z.n).width+16;
    ctx.fillStyle=L>.5?"rgba(255,251,238,.9)":"rgba(14,24,40,.85)"; ctx.beginPath(); ctx.roundRect(x-w/2,y-C*.17,w,C*.3,C*.15); ctx.fill(); ctx.fillStyle=L>.5?"#3b2a1c":"#cfeedd"; ctx.fillText(Z.n,x,y+C*.04); });

  ctx.restore(); };

// ---------- la fleurothèque ----------
// une zone par monde, rangées dans le panneau ; le nom du monde au-dessus de sa rangée
const FLX_Z=FLX_G.map((G,gi)=>({n:G.n,k:"flore",gi,c:[10,0],note:""}));
ZONES[4].k="flore0"; ZONES.push(...FLX_Z);
const _thoughtX=drawThought; drawThought=function(L,t){ _thoughtX(L,t); if(!FLX_ROWS.length) return; ctx.save(); ctx.textAlign="left";
  for(const R of FLX_ROWS){ const x=GX+(HUB[0]-3)*C, y=GY+(HUB[1]+R.r-1.1)*C; ctx.font=`italic 600 ${Math.round(Math.max(15,C*.3))}px Georgia,serif`; const w=ctx.measureText(R.G.n).width+20;
    ctx.fillStyle=L>.5?"rgba(59,42,28,.88)":"rgba(207,238,221,.9)"; ctx.beginPath(); ctx.roundRect(x,y-C*.26,w,C*.4,C*.12); ctx.fill(); ctx.fillStyle=L>.5?"#fbf6ea":"#0e1828"; ctx.fillText(R.G.n,x+10,y+C*.03); }
  ctx.textAlign="center";
  for(const f of FLX){ const x=GX+(HUB[0]+f.c+.5)*C, y=GY+(HUB[1]+f.r+1.35)*C; ctx.font=`600 ${Math.round(Math.max(11,C*.17))}px Georgia,serif`; const w=Math.max(ctx.measureText(f.name).width,ctx.measureText(f.sub).width*.8)+14;
    ctx.fillStyle=L>.5?(f.old?"rgba(236,228,214,.9)":"rgba(255,251,238,.92)"):"rgba(14,24,40,.88)"; ctx.beginPath(); ctx.roundRect(x-w/2,y-C*.16,w,C*.42,C*.12); ctx.fill(); ctx.fillStyle=L>.5?(f.old?"#6a5a4a":"#3b2a1c"):"#cfeedd"; ctx.fillText(f.name,x,y+C*.02);
    ctx.font=`italic ${Math.round(Math.max(10,C*.13))}px Georgia,serif`; ctx.fillStyle=L>.5?"#7a6450":"#9fc8b8"; ctx.fillText(f.sub,x,y+C*.2); }
  ctx.restore(); };

// ---------- le panneau ----------
const css=document.createElement("style"); css.textContent=`#toast,#order{display:none!important}
#mq.min{padding:6px 8px}#mq.min>:not(#mqMin){display:none}#mqMin{float:right;margin-left:8px}#mq.min #mqMin{float:none;margin:0}
#mq{max-height:calc(100dvh - 24px);overflow:auto;position:fixed;left:max(12px,env(safe-area-inset-left,0px));bottom:max(12px,env(safe-area-inset-bottom,0px));z-index:20;max-width:min(440px,calc(100vw - 24px));background:rgba(251,246,234,.96);color:#3b2a1c;border-radius:16px;padding:12px 14px;box-shadow:0 4px 18px #0004;font:15px/1.4 Georgia,serif}
#mq b{font-size:17px}.mqg summary{margin-top:6px;padding:4px 2px;font-size:15px;cursor:pointer;color:#3b2a1c}.mqg[open] summary{font-weight:bold}.mqg .mqrow{margin:2px 0 6px 14px}.mqrow{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#mq button,#mqMap button{font:inherit;font-size:14px;border:1px solid #d8c7a6;background:#fffaf0;border-radius:999px;padding:6px 12px;min-height:36px;cursor:pointer;color:#3b2a1c}
#mq button[aria-pressed=true],#mqMap button[aria-pressed=true]{background:#3b2a1c;color:#fbf6ea}#mq p{margin:8px 0 0;font-size:14px;color:#5a4634}
#mqMap{position:fixed;inset:0;z-index:30;background:#efe6d2;display:none;overflow:auto;font:15px/1.45 Georgia,serif;color:#3b2a1c}
#mqMap.on{display:grid;grid-template-columns:minmax(0,640px) minmax(280px,440px);gap:18px;padding:16px;align-content:start;justify-content:center}
#mqMap canvas{position:static!important;inset:auto!important;display:block;width:100%!important;height:auto!important;aspect-ratio:1;touch-action:auto!important;border-radius:14px;box-shadow:0 4px 18px #0003;background:#ddd}
#mqSide{min-width:0}#mqSide h2{font-size:20px;margin:0 0 6px}#mqSide p{margin:6px 0}
#mqLeg{display:grid;grid-template-columns:18px 1fr;gap:6px 8px;margin-top:10px;font-size:14px}#mqLeg i{width:16px;height:16px;border-radius:5px;margin-top:2px;box-shadow:inset 0 0 0 1px #0002}
#mqLeg small{color:#7a6450}
@media(max-width:700px){#mq{padding:8px 10px;font-size:13px}#mq b{font-size:15px}#mq button{font-size:12px;padding:4px 9px;min-height:32px}.mqrow{gap:4px;margin-top:5px}#mq p{font-size:12px;margin-top:5px}#mqMap.on{padding:10px;grid-template-columns:minmax(0,1fr)}}`;
document.head.appendChild(css);
// les archives : la fleurothèque des modèles de Tisseuse essayés et l'ancien jardin
const ARCH=Z=>/Tisseuse|ancien jardin/.test(Z.n);
// les sections du panneau, repliées : on n'ouvre que celle qu'on veut regarder (une à la fois)
const MQ_GROUPS=[["La fleurothèque",Z=>Z.k==="flore"&&!ARCH(Z),Z=>Z.n.replace(/ \(.*|^Sans monde : /g,"")],["Les Ténèbres",Z=>!Z.k],["Le Marais",Z=>Z.k==="marais"],["Le chaud",Z=>Z.k==="chaud"],
  ["Le froid",Z=>Z.k==="froid"],["Les grottes de glace",Z=>Z.k==="grottes"],["Les terres blessées",Z=>Z.k==="blessees"]];
const box=document.createElement("div"); box.id="mq";
box.innerHTML=`<b>Maquettes des biomes</b> <span style="color:#7a6450;font-size:13px">prototype, aucune sauvegarde</span>
<div class="mqrow"><button data-map="1">La carte du monde</button></div>
${MQ_GROUPS.map(([g,f,lab])=>`<details class="mqg" data-g="${g}"><summary>${g}</summary><div class="mqrow">${ZONES.map((Z,k)=>f(Z)?`<button data-z="${k}">${lab?lab(Z):Z.n}</button>`:"").join("")}</div></details>`).join("")}
<div class="mqrow"><button data-s="d">Jour</button><button data-s="n">Nuit</button><button data-hide="1">Masquer le texte</button></div>
<details id="mqArch"><summary style="margin-top:8px;font-size:13px;color:#7a6450;cursor:pointer">Archives (ce qui est tranché ou laissé de côté)</summary>
<div class="mqrow">${ZONES.map((Z,k)=>Z.k==="flore"&&ARCH(Z)?`<button data-z="${k}">${Z.n.replace(/^Sans monde : /,"")}</button>`:"").join("")}</div>
<div class="mqrow"><span style="align-self:center;font-size:13px;color:#7a6450">La braise vive, les autres voyages :</span>${ZONES.map((Z,k)=>Z.k==="braise"?`<button data-z="${k}">${Z.n}</button>`:"").join("")}</div>
<div class="mqrow"><span style="align-self:center;font-size:13px;color:#7a6450">Toile de la Tisseuse (B retenue) :</span>${["Toile","A","B","C","D"].map((n,k)=>`<button data-tis="${k}" aria-pressed="${k===2}">${n}</button>`).join("")}</div></details><p id="mqNote"></p>`;
document.body.appendChild(box);
const map=document.createElement("div"); map.id="mqMap";
map.innerHTML=`<canvas id="mqCv"></canvas><div id="mqSide"><h2>La carte du monde</h2>
<p>Aucun anneau : cinq champs continus (altitude, température, humidité, relief, vie du sol) couvrent la carte, et chaque biome naît de leur rencontre. Le froid monte avec l'altitude, les plis du relief font les Ténèbres, l'abri du massif fait le désert gelé.</p>
<p>L'arbre est toujours dans une plaine douce. D'un côté, un massif lui fait face : ses contreforts plissés sont les <b>Ténèbres</b>, le premier biome qu'on rencontre ; derrière, les <b>Glaces</b> au sommet, puis le <b>désert gelé</b> dans l'ombre de pluie. La mer et le <b>désert</b> chaud sont de l'autre côté. Aux deux bouts du massif, des <b>sources chaudes</b>.</p>
<div class="mqrow"><button data-v="bio" aria-pressed="true">Biomes</button><button data-v="alt">Altitude</button><button data-v="tmp">Température</button><button data-v="hum">Humidité</button><button data-v="rug">Relief</button><button data-v="soil">Vie du sol</button></div>
<div class="mqrow"><button data-fog="1">Ce que voit le joueur</button><button data-nt="1">Nuit</button><button data-new="1">Un autre monde</button><button data-close="1">Retour aux Ténèbres</button></div>
<div id="mqLeg"></div><p id="mqStat" style="font-size:13px;color:#7a6450"></p></div>`;
document.body.appendChild(map);
function drawWorldUI(){ if(!MAP.w||MAP.w.seed!==MAP.seed) MAP.w=genWorld(MAP.seed); paintWorld(document.getElementById("mqCv"));
  const st=worldStats(); document.getElementById("mqLeg").innerHTML=WBK.filter(b=>st[b]).map(b=>`<i style="background:rgb(${WB[b].col.join(",")})"></i><span><b style="font-size:14px">${WB[b].n}</b> ${b==='prairie'||b==='nues'?'':`<small>à ${Math.round(st[b].d)} cases de l'arbre</small>`}<br>${WB[b].d}</span>`).join("");
  const order=WBK.filter(b=>st[b]&&b!=="prairie"&&b!=="nues"&&b!=="mer").sort((a,b)=>st[a].d-st[b].d).map(b=>WB[b].n.toLowerCase());
  document.getElementById("mqStat").textContent=`Monde n° ${MAP.seed}. En partant de l'arbre, on rencontre d'abord : ${order.slice(0,4).join(", ")}.`;
  map.querySelectorAll("[data-v]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===MAP.view)); map.querySelector("[data-fog]").setAttribute("aria-pressed",MAP.fog); map.querySelector("[data-nt]").setAttribute("aria-pressed",MAP.night); }
{ const body=document.createElement("div"); body.id="mqBody"; [...box.childNodes].slice(3).forEach(n=>body.appendChild(n)); box.appendChild(body);
  const t=document.createElement("button"); t.id="mqMin"; t.dataset.min="1"; box.insertBefore(t,box.firstChild); }
function setMin(on){ box.classList.toggle("min",on); const t=document.getElementById("mqMin"); t.textContent=on?"Ouvrir le panneau ▴":"Replier ▾"; t.setAttribute("aria-expanded",!on); try{ localStorage.setItem("mq-min",on?"1":"0"); }catch(e){} }
setMin((()=>{ try{ return localStorage.getItem("mq-min")==="1"; }catch(e){ return false; } })());
box.onclick=e=>{ const b=e.target.closest("button"); if(!b) return;
  if(b.dataset.z!=null) go(+b.dataset.z);
  if(b.dataset.s) dayT=DAY_LEN*(b.dataset.s==="n"?.75:.3);
  if(b.dataset.map){ map.classList.add("on"); drawWorldUI(); }
  if(b.dataset.hide){ const p=document.getElementById("mqNote"); p.hidden=!p.hidden; b.textContent=p.hidden?"Afficher le texte":"Masquer le texte"; }
  if(b.dataset.tis!=null){ TIS_STYLE=+b.dataset.tis; box.querySelectorAll("[data-tis]").forEach(e=>e.setAttribute("aria-pressed",e===b)); go(ZONES.findIndex(Z=>Z.n==="4 · La clairière")); }
  if(b.dataset.min){ setMin(!box.classList.contains("min")); } };
map.onclick=e=>{ const b=e.target.closest("button"); if(!b) return;
  if(b.dataset.v){ MAP.view=b.dataset.v; drawWorldUI(); }
  if(b.dataset.fog){ MAP.fog=!MAP.fog; drawWorldUI(); }
  if(b.dataset.nt){ MAP.night=!MAP.night; drawWorldUI(); }
  if(b.dataset.new){ MAP.seed=1+Math.floor(Math.random()*9999); drawWorldUI(); }
  if(b.dataset.close) map.classList.remove("on"); };
globalThis.maquetteSet=(o={})=>{ if(o.zone!=null) go(o.zone); if(o.map){ if(o.seed) MAP.seed=o.seed; if(o.view) MAP.view=o.view; MAP.fog=!!o.fog; MAP.night=!!o.night; map.classList.add("on"); drawWorldUI(); } if(o.map===false) map.classList.remove("on"); };
globalThis.genWorld=genWorld;

build();
globalThis.__froid={ANC,RFRONT,thawOf,PLUG,VEINS,ROCKQ,POAS,healOf,METALS}; globalThis.__mt=PHYTO;
// les quatre palais, dans la section des grottes
{ const row=document.querySelector('#mq .mqg[data-g="Les grottes de glace"] .mqrow'), PN=["A · la cathédrale","B · la grotte bleue","C · les orgues de givre","D · la géode","E · cathédrale et géode (retenu)","F · la glace creusée","G · les trois plans","H · la rosace","I · les strates","J · la planche peinte","K · la glace taillée","L · les deux mêlées"];
  row.insertAdjacentHTML("afterend",`<div class="mqrow" style="margin-left:14px"><span style="align-self:center;font-size:13px;color:#7a6450">Le palais :</span>${PN.map((n,k)=>`<button data-pal="${k}" aria-pressed="${k===PAL.style}">${n}</button>`).join("")}</div>`);
  box.addEventListener("click",e=>{ const b=e.target.closest("[data-pal]"); if(!b) return; PAL.style=+b.dataset.pal; box.querySelectorAll("[data-pal]").forEach(x=>x.setAttribute("aria-pressed",x===b)); go(ZONES.findIndex(Z=>Z.n==="2 · Le palais des glaces")); }); }
// d'autres rendus : le palais (dans la section des grottes), les vestiges de l'usine (dans les terres blessées)
{ const add=(g,lab,names,cur,set,zone)=>{ const row=document.querySelector(`#mq .mqg[data-g="${g}"] .mqrow:last-of-type`); row.insertAdjacentHTML("afterend",`<div class="mqrow" style="margin-left:14px"><span style="align-self:center;font-size:13px;color:#7a6450">${lab}</span>${names.map((n,k)=>`<button data-rd="${g}|${k}" aria-pressed="${k===cur}">${n}</button>`).join("")}</div>`);
    box.addEventListener("click",e=>{ const b=e.target.closest("[data-rd]"); if(!b||!b.dataset.rd.startsWith(g+"|")) return; set(+b.dataset.rd.split("|")[1]); box.querySelectorAll(`[data-rd^="${g}|"]`).forEach(x=>x.setAttribute("aria-pressed",x===b)); go(ZONES.findIndex(Z=>Z.n===zone)); }); };
  add("Les grottes de glace","Le dessin du palais :",["peinture","vitrail","pixels 16 bits","gravure","papier découpé"],0,k=>{ PAL_REND=k; if(k) PAL.style=4; },"2 · Le palais des glaces");
  const VZ2={n:"Les vestiges de l'usine",k:"blessees",fit:[30,22],c:[-58,46.5],note:"Les vestiges de l'usine, pour comparer leurs dessins : un mur percé de fenêtres, une cheminée où pousse un buisson, un long tuyau sous la mousse, une cuve rouillée, un hangar sans toit, une flaque irisée. Les boutons « Le dessin de l'usine » changent leur rendu : la peinture actuelle, des pixels 8 bits (peu de couleurs, à plat), des pixels 16 bits (plus de nuances, une trame), une gravure à l'encre, et « 16 bits, le métal » : à la place des briques, de vastes structures d'acier (un portique de levage, la centrale debout, un pont de tuyauteries, des sphères de gaz, un transformateur). Seule l'usine change : le reste du monde garde son dessin, pour que le lieu se voie radicalement différent."};
  const VZ3={n:"La centrale, vue à plat",k:"blessees",fit:[17,12],c:[-51.5,43.5],note:"La centrale, debout, comme on voit l'arbre : une tour de refroidissement tachée de coulures (un peu de brume en monte encore), la salle des turbines dont le bardage est tombé par pans, la cheminée rayée rouge et blanc où un arbre a poussé, un pylône et ses câbles qui pendent. La nuit, un feu de balisage oublié clignote encore. Visible avec le dessin « 16 bits, le métal »."};
  ZONES.push(VZ2,VZ3); document.querySelector('#mq .mqg[data-g="Les terres blessées"] .mqrow').insertAdjacentHTML("beforeend",`<button data-z="${ZONES.length-2}">${VZ2.n}</button><button data-z="${ZONES.length-1}">${VZ3.n}</button>`);
  add("Les terres blessées","Le dessin de l'usine :",["peinture","pixels 8 bits","pixels 16 bits","gravure","16 bits, le métal"],4,k=>{ RUIN_REND=k; },VZ2.n); }
// tranché par Jonas (9 déc.) : le palais E en peinture, l'usine en 16 bits métal ; les autres essais passent aux archives
{ const A=document.querySelector("#mqArch"), mv=(el,lab)=>{ if(!el) return; el.style.marginLeft="0"; const sp=el.querySelector("span"); if(sp) sp.textContent=lab; A.appendChild(el); };
  mv(document.querySelector('#mq [data-pal]').parentNode,"Le palais des glaces, les dessins essayés (E retenu) :");
  mv(document.querySelector('#mq [data-rd^="Les grottes de glace|"]').parentNode,"Le palais E, autres rendus (peinture retenue) :");
  mv(document.querySelector('#mq [data-rd^="Les terres blessées|"]').parentNode,"L'usine, les rendus essayés (16 bits métal retenu) :"); }
// le palais à partir d'assets (les planches de Jonas) : E reste la référence, J, K et L à comparer
document.querySelector('#mq .mqg[data-g="Les grottes de glace"] .mqrow').insertAdjacentHTML("afterend",`<div class="mqrow" style="margin-left:14px"><span style="align-self:center;font-size:13px;color:#7a6450">Le palais :</span>${[[4,"E · peint en code (retenu)"],[9,"J · la planche peinte"],[10,"K · la glace taillée"],[11,"L · les deux mêlées"]].map(([k,n])=>`<button data-pal="${k}" aria-pressed="${k===PAL.style}">${n}</button>`).join("")}</div>`);
// la zone regardée est retenue : si la page se recharge (une nouvelle version), on y revient
// (lu après coup : les zones ajoutées plus bas dans ce fichier doivent déjà exister) ; tant qu'on n'a pas touché la carte,
// la vue est recadrée encore quelques fois, et à chaque retour sur la page (un cadre encore caché au chargement mesure 0 pixel)
let mqTouched=false; ["pointerdown","wheel","keydown"].forEach(e=>addEventListener(e,()=>{ mqTouched=true; },{capture:true,passive:true}));
const mqRefit=()=>{ if(!innerWidth||!innerHeight) return; sizeCanvas(); if(!mqTouched||!isFinite(GX)||!isFinite(GY)) go(CUR); };
setTimeout(()=>{ let n=null; try{ n=localStorage.getItem("maquettes-zone"); }catch(e){} const k=ZONES.findIndex(Z=>Z.n===n); if(k>=0) go(k); [300,1200,3000].forEach(d=>setTimeout(mqRefit,d)); },0);
document.addEventListener("visibilitychange",()=>{ if(!document.hidden) setTimeout(mqRefit,50); }); addEventListener("pageshow",()=>setTimeout(mqRefit,50));
setInterval(()=>{ if(W!==innerWidth||H!==innerHeight) mqRefit(); },1500);
const _goKeep=go; go=function(k){ _goKeep(k); try{ localStorage.setItem("maquettes-zone",ZONES[k].n); }catch(e){} };
// un glisser interrompu (la page perd la main) ne doit pas laisser la carte suivre la souris
addEventListener("blur",()=>{ pan=null; down=false; ptrs.clear(); });
// une seule section ouverte à la fois
document.querySelectorAll("#mq .mqg").forEach(d=>d.addEventListener("toggle",()=>{ if(d.open) document.querySelectorAll("#mq .mqg").forEach(o=>{ if(o!==d) o.open=false; }); }));
// la caméra ne quitte jamais la carte : le centre de l'écran reste sur une case (sinon on ne voit plus que le ciel)
const _skyCam=drawSky; drawSky=function(L,t){ const mx=W/2, my=H/2;
  GX=Math.min(mx,Math.max(mx-COLS*C,GX)); GY=Math.min(my,Math.max(my-ROWS*C,GY)); return _skyCam(L,t); };
// ---------- les terres blessées, lot 1 : les métaux ----------
const MTZ=[{n:"2 · Le lessivage",k:"blessees",wide:2,c:[-28.5,52],note:"En haut, deux sources. Le ruisseau de chacune descend vers l'aval et lave le sol aux métaux le long de son lit (une case de chaque côté) : la terre brune revient, et la racine suit. Mais ce qui est lavé ne disparaît pas : l'eau l'emporte au bout. À gauche, elle finit dans un bassin de boues, qui se remplit et s'irise ; la Flammèche posée au bord prend ses couleurs huileuses. À droite, la chaîne finit dans la prairie : la pollution s'y étale, case après case, et les fleurs pâlissent. Ce qu'on décide : où va la pollution. Dans le jeu, le ruisseau se trace avec le geste Relier : c'est son bout qu'on choisit. (La scène se rejoue au bout de deux minutes.)"},
  {n:"3 · Le phytominage",k:"blessees",wide:2,c:[-28.5,68.5],note:"Trois Calaminaires boivent les métaux du sol. Ce qu'elles boivent, elles le gardent : leurs feuilles virent à l'argent. Pleines (un anneau argenté bat), elles ne boivent plus, et le sol autour cesse de guérir. Récoltées, elles rendent le « métal des fleurs » et se remettent à boire. À gauche, elle est récoltée dès qu'elle est pleine : son cercle guérit tout entier. Au milieu, personne ne la récolte : elle s'arrête, son cercle reste à moitié violet. À droite, c'est vous : touchez-la quand elle brille. La pollution devient une ressource, sans tout laver. Le métal des fleurs servira au miroir du lac à l'envers et à l'armature d'un foyer en milieu rude."}];
ZONES.push(...MTZ);
document.querySelector('#mq .mqg[data-g="Les terres blessées"] .mqrow').insertAdjacentHTML("beforeend",MTZ.map(Z=>`<button data-z="${ZONES.indexOf(Z)}">${Z.n}</button>`).join(""));
const _inspectM=inspect; inspect=function(i){ const c=state.grid[i]; if(c&&c.ph&&c.tap&&mineHarvest(i)) return; return _inspectM(i); };
const _thoughtMt=drawThought; drawThought=function(L,t){ _thoughtMt(L,t); if(C<LOD_C) return; ctx.save(); ctx.textAlign="center";
  const tag=(s,c,r,big)=>{ ctx.font=big?`italic ${Math.round(Math.max(12,C*.2))}px Georgia,serif`:`${Math.round(Math.max(10,C*.14))}px Georgia,serif`; const x=GX+(HUB[0]+c+.5)*C, y=GY+(HUB[1]+r)*C, w=ctx.measureText(s).width+14;
    ctx.fillStyle=L>.5?"rgba(255,251,238,.9)":"rgba(14,24,40,.85)"; ctx.beginPath(); ctx.roundRect(x-w/2,y-C*(big?.17:.13),w,C*(big?.3:.24),C*.12); ctx.fill(); ctx.fillStyle=L>.5?"#3b2a1c":"#cfeedd"; ctx.fillText(s,x,y+C*.04); };
  tag(MTZ[0].n,-28.5,42.4,1); tag(MTZ[1].n,-28.5,62.2,1);
  const cl=i=>{ const c=state.grid[i]; return c&&c.ch>=1; };
  [["la source",-37,46.3],["la source",-20,46.3],["vers le bassin de boues",-37,62.3],["vers la prairie : elle se salit",-20,62.3],["la Flammèche au bord",-32,58.2],
   ["récoltée dès qu'elle est pleine",-38,72.3],[cl(PHYTO[1])?"jamais récoltée : pleine, elle ne boit plus":"jamais récoltée",-29,72.3],[cl(PHYTO[2])?"pleine : touchez-la":"à vous de la récolter",-20,72.3]].forEach(([s,c,r])=>tag(s,c,r,0));
  ctx.restore(); };
