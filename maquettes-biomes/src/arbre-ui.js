// Le Jardin vivant — l'Arbre-monde (1.0+) : interface : paroles et émotions de l'arbre, choix des formes, panneau, infobulles.
// Chargé juste après ui.js, dont il est l'extension pour la partie neuve (state.arbre).

// ---------- L'Arbre-monde : ce que dit l'arbre, le choix des formes ----------
// les fils de la simulation : une forme à choisir, une plante qui assemble, un rêve, un désir comblé
function metaReady(i){ const c=state.grid[i]; if(!c||!c.meta) return; arpeggio([0,4,7]);
  const k=c.meta.k; toast(`🌱 Une pousse a fini de se transformer sur ${TERRAIN[k].toLowerCase()} : touchez-la pour choisir sa forme.`,5000);
  if(!state.forms[k]&&!$("modal").classList.contains("open")) openFormChoice(i); }
function asmBorn(r,i){ if(r==="bulbe"){ arpeggio([0,4,7]); const p=cellXY(i); burst(p.x+C/2,p.y+C/2,"230,170,120",16);
    toast("🏺 La pousse a goûté l'argile : elle devient un bulbe. Il gardera ce que ses voisines ont en trop, et le leur rendra quand elles auront faim, la nuit par exemple.",7000); renderTray(); return; }
  const A=ASM_PLANT[r]; arpeggio([0,4,7,11,14]); const p=cellXY(i); burst(p.x+C/2,p.y+C/2,"255,230,250",18);
  toast(`🌸 La pousse est devenue ${A.n}. ${A.d} Reliez sa récolte (${ITEMS[recOut(r)].em}) à l'arbre.`,7000); renderTray(); }
function arbreDream(r){ arpeggio([12,7,4]); treeSay(`Je rêve d'une plante… ${ASM_PLANT[r].n}. Elle naîtrait d'une pousse qui goûterait ${Object.keys(MREC[r].in).map(k=>ITEMS[k].name.toLowerCase()).join(" et ")}.`,9000); }
// la première fois qu'une matière touche l'arbre : il frissonne, luit de sa couleur, et joue une note nouvelle
function arbreTaste(type){ treeFx("taste",ITEMS[type].c); tone(freq(ITEMS[type].n+7),.1,2.2,"sine"); }
// l'arbre entend une matière nouvelle ; puis, si personne ne la lui a apportée, ses racines la goûtent
function arbreCurious(it,i){ treeSay(`J'entends quelque chose de nouveau, là-bas… ${ITEMS[it].name.toLowerCase()} ? Faites-le-moi goûter : reliez cette plante à moi.`,9000); tone(freq(ITEMS[it].n+12),.06,1.6,"sine"); }
function arbreSip(it){ treeSay(`Mes racines ont goûté ${ITEMS[it].name.toLowerCase()} toutes seules. Je comprends mieux, maintenant.`,7000); }
// la première matière portée par le mycélium : l'arbre le remarque
function mycoFirst(i,j,it){ treeSay(`Sous la terre, mes racines se parlent : une plante vient de donner à sa voisine (${ITEMS[it].name.toLowerCase()}), sans liane. Plantez-les près les unes des autres, elles se nourriront.`,9000); arpeggio([7,12,16]); }
// une case de prairie vient de naître : elle apparaîtra en fondu (meadowBorn, arbre-draw.js)
function meadowGrew(j){ meadowBorn[j]=performance.now(); const p=cellXY(j); burst(p.x+C/2,p.y+C/2,"160,230,140",4,false); tone(freq(4+(j%5)),.04,.8,"sine"); }
function arbreHumus(){ treeSay("Là… sur mes plus vieilles racines. Un humus sombre, et quelque chose qui s'allume. Posez-y une pousse.",9000); arpeggio([12,16,19]); }
function arbreWish(D){ state.wish.h=0; arpeggio([0,4,7,12,16]); treeFx("joy","#ffd0e8"); const N=DESIRES[state.wish.n];
  treeSay(`Merci. ${D.giftTxt}`,7000);
  if(N) setTimeout(()=>treeSay(N.say,9000),7200); renderTray(); }
function openFormChoice(i){
  const c=state.grid[i]; if(!c||!c.choose) return; const k=c.meta.k;
  openCard(`<h2>La pousse se métamorphose</h2><p class="sub">Elle a grandi sur ${TERRAIN[k].toLowerCase()}. Que deviendra-t-elle ?</p><div class="grid">`+
    FORMS[k].map(sp=>{ const S0=SPECIES[sp], it=MAKES[sp]?MAKES[sp][0]:null, live=formLives(sp,i);
      const what=it?`${iem(it)} ${ITEMS[it].name} toutes les ${periodOf(sp).toFixed(1)} s${S0.sap?", et un peu de sève pour l'arbre":""}`:`Elle ne récolte rien : nourrie de ${iem("lueur")} spores luisantes, elle éclaire autour d'elle, jour et nuit`;
      return `<div class="sp"><span class="em">${sem(sp)}</span><b>${S0.name}</b><i>${S0.desc}</i><br><small>${what}${state.forms[k]===sp?" · votre dernier choix":""}</small><br>
        ${live?`<button data-act="form" data-id="${i}" data-sp="${sp}">Choisir</button>`:`<small><i>${luxOf(sp).live[0]>expo(i)?"Trop sombre pour elle ici.":"Trop clair pour elle ici."}</i></small>`}</div>`; }).join("")+
    `<div class="sp"><span class="em">${sem("prim")}</span><b>Rester pousse</b><i>Elle ne prend pas de forme : elle goûtera ce qu'on lui apporte, et pourra devenir une plante qui assemble.</i><br><button data-act="form" data-id="${i}" data-sp="prim">Choisir</button></div>`+
    `</div><button data-act="close">Plus tard</button>`);
}
// comment va une plante qui assemble : sa faim, dite avec des mots (pas de compteur)
function asmMood(c,i){ const v=c.v||0, R=MREC[c.rec], miss=R?Object.keys(R.in).filter(k=>((c.feed||{})[k]||0)<.15):[];
  const m=v>.7?"elle est bien nourrie et s'épanouit":v>.3?"elle est à moitié nourrie et travaille sans se presser":"elle a faim et travaille au ralenti";
  const why=i!=null&&v<=.5?hungerTxt(i):"";
  return why?`${m}. ${why}`:miss.length&&v<=.3?`${m} (il lui manque ${miss.map(k=>ITEMS[k].name.toLowerCase()).join(" et ")})`:m; }
// pourquoi elle a faim, en mots (1.19.2)
function hungerTxt(i){ const h=hungerWhy(i); if(!h) return ""; const it=`${ITEMS[h.k].em} ${ITEMS[h.k].name.toLowerCase()}`, n=h.rivals.length, pl=x=>x>1?"s":"";
  const un=x=>x===1?"une":String(x), head=`Ce qui lui manque le plus : ${it}.`, give=x=>x>1?"en donnent":"en donne";
  if(!h.lianes&&!h.srcs) return `${head} Rien ne lui en apporte : ni liane, ni voisine à portée du mycélium qui en fasse.`;
  if(!h.lianes&&h.sleep>=h.srcs) return `${head} Celles qui en font autour d'elle dorment en ce moment : un bulbe pourrait lui en garder.`;
  const who=[h.lianes?`${un(h.lianes)} liane${pl(h.lianes)}`:"",h.srcs?`${un(h.srcs)} voisine${pl(h.srcs)}`:""].filter(Boolean).join(" et ");
  return `${head} ${who.replace(/^./,m=>m.toUpperCase())} lui ${give(h.lianes+h.srcs)}${n?`, mais ${un(n)} autre${pl(n)} plante${pl(n)} en boi${n>1?"vent":"t"} aussi : elles se la partagent. Une plante de plus qui en fait la nourrirait`:" : ce n'est pas encore assez"}.`; }
// ---------- les foyers : ce qu'ils disent ----------
const foyerSapTxt=c=>{ const f=(c.sap||0)/foyerSt(c).cap; return f>.8?"pleine":f>.35?"elle monte":f>.02?"un filet":"à sec"; };
function sapSpilled(){ toast("Le tronc déborde de sève : ce qu'il ne peut garder redescend peu à peu, d'abord dans les foyers, puis dans la terre.",7000); }
function foyerGrew(b,st){ const w=FOYER_WISH[st], p=cellXY(b); arpeggio([0,4,7,12]); ripple(p.x+C/2,p.y+C*.7,"140,240,255"); burst(p.x+C/2,p.y+C*.4,"170,250,255",16);
  toast(`🌳 Un foyer grandit : son cercle s'élargit, et son tronc garde plus de sève.${w?` Il souhaite maintenant : « ${w.say} »`:" Il est chez lui."}`,8000); }
function openFoyer(i){ const c=state.grid[i], st=c.st||0, w=FOYER_WISH[st], S=foyerSt(c);
  openCard(`<div class="carnet"><p class="cchap">Un foyer de l'Arbre-monde</p><h2>${st>=FOYER_WISH.length?"Il est chez lui":st?"Il s'installe":"Il vient de prendre racine"}</h2>`+
    (w?`<p class="cjour">« ${w.say} »</p>`:`<p class="cjour">« Je suis chez moi. Merci. »</p>`)+`</div>`+
    `<p>Son cercle : ${S.R} cases autour de lui. Dans ce cercle, le mycélium relie toutes les plantes enracinées, même éloignées.</p>`+
    `<p>Sa sève : ${foyerSapTxt(c)}. Ce qu'on lui apporte remplit d'abord son tronc, et ce qui pousse dans son cercle y puise avant de puiser dans celui de l'arbre.</p>`+
    `<button id="close" data-act="close">Fermer</button>`); }
// une pousse a goûté de quoi devenir une plante : on l'annonce, sans rien imposer
function canBorn(i,rs){ tone(freq(9),.06,.9,"sine"); toast(`🌱 Une pousse pourrait devenir ${rs.map(r=>ASM_PLANT[r].n).join(" ou ")}. Une pastille brille au-dessus d'elle : touchez-la pour choisir, ou laissez-la pousse.`,6000); }
// le choix : devenir l'une des plantes possibles, ou rester pousse
function openBecome(i){ const c=state.grid[i], rs=becomeList(c,i); if(!rs.length) return false;
  const tasted=canBecome(c).length, t=Object.entries(c.taste||{}).map(([k,n])=>`${iem(k)}×${n}`).join(" ");
  const say=r=>r==="bulbe"?"Il garde ce que ses voisines ont en trop, plusieurs matières ensemble, et le leur rend quand elles ont faim.":ASM_PLANT[r].d;
  openCard(`<h2>${tasted?"La pousse a goûté de quoi changer":"Ce que la pousse pourrait devenir"}</h2><p class="sub">${t?`Elle a goûté : ${t}. `:""}Elle peut devenir l'une de ces plantes. Rien ne presse : elle peut aussi rester pousse, et continuer de goûter.</p><div class="grid">`+
    rs.map(r=>{ if(r.startsWith("sp:")){ const sp=r.slice(3), S0=SPECIES[sp], it=MAKES[sp][0];   // une forme de la prairie
        return `<div class="sp"><span class="em">${sem(sp)}</span><b>${S0.name}</b><i>${S0.desc}</i><br><small>${iem(it)} ${ITEMS[it].name} toutes les ${periodOf(sp).toFixed(1)} s</small><button data-act="become" data-id="${i}" data-r="${r}">Devenir</button></div>`; }
      const A=ASM_PLANT[r]; return `<div class="sp"><span class="em">${sem("prim")}</span><b>${A.n.replace(/^un /,"").replace(/^./,m=>m.toUpperCase())}</b><i>${say(r)}</i><br>`+
      (MREC[r]?`<small>${fmtInH(MREC[r].in)} → ${iem(recOut(r))} ${ITEMS[recOut(r)].name}</small>`:"")+`<button data-act="become" data-id="${i}" data-r="${r}">Devenir</button></div>`; }).join("")+
    `</div><button data-act="close">Elle reste pousse</button>`);
  return true; }
// ce qu'une pousse pourrait devenir, en mots : la plante rêvée la plus proche, et ce qui lui manque ; sinon, comment faire rêver l'arbre
function pousseHintTxt(c){ const h=pousseHint(c), nm=k=>ITEMS[k].name.toLowerCase();
  const rs=canBecome(c); if(rs.length) return `Elle peut devenir ${rs.map(r=>ASM_PLANT[r].n).join(" ou ")} : touchez-la pour choisir (ou laissez-la pousse).`;
  if(!h) return "L'arbre ne rêve encore d'aucune plante : faites-lui goûter des matières (reliez-lui vos plantes), il rêvera de celles qu'elles feraient.";
  const A=ASM_PLANT[h.r]; return h.miss.length?`Elle pourrait devenir ${A.n} : il lui manque ${h.miss.map(nm).join(" et ")} (par une liane, ou une voisine à portée du mycélium).`:`Elle devient ${A.n}.`; }
// toucher une pousse ou une plante qui assemble : où elle en est
function arbreInspect(c,i){
  if(c.t==="h"){ openArbre(); return true; }
  if(c.t==="t"){ openFoyer(i); return true; }
  if(c.t==="ln"){ toast(`Lanterne vivante : ${(c.oil||0)>0?"elle luit":"éteinte"}. Elle boit des spores luisantes (reliez-lui des Mycènes, ou placez-en à portée du mycélium) et éclaire ${LAN_R} cases autour d'elle, jamais plus que la mi-ombre : le plein jour ne vient que du soleil. Attention : les Mycènes, eux, n'aiment que le noir.`,8000); return true; }
  if(c.t==="p"&&c.choose){ openFormChoice(i); return true; }
  if(c.t==="p"&&openBecome(i)) return true;
  if(c.t==="p"&&c.sp==="prim"){
    if(c.meta) toast(c.g<1?"La pousse s'enracine d'abord.":c.meta.to?`La pousse devient ${ASM_PLANT[c.meta.to].n} : temps ${c.meta.st+1} sur 2.`:`La pousse se métamorphose sur ${TERRAIN[c.meta.k].toLowerCase()} : temps ${c.meta.st+1} sur 2.`,4000);
    else { const t=Object.entries(c.taste||{}).map(([k,n])=>`${ITEMS[k].em}×${n}`).join(" ");
      toast(`Pousse primordiale : sa sève va à l'arbre ${sapLinked(c,i)?"par sa liaison":"par les racines"}. ${t?`Elle a goûté : ${t}.`:"Elle n'a encore rien goûté : reliez-lui des matières."} ${pousseHintTxt(c)}`,7000); }
    return true; }
  if(c.t==="m"&&c.plant){ const A=ASM_PLANT[c.rec]||{n:"Plante",d:""}, it=ITEMS[recOut(c.rec)];
    toast(`${A.n} : ${A.d} Elle se nourrit de ${Object.keys(MREC[c.rec].in).map(k=>`${ITEMS[k].em} ${ITEMS[k].name.toLowerCase()}`).join(" et ")}, et donne ${it.em} ${it.name.toLowerCase()} ; ${asmMood(c,i).replace(/\.?$/,".")}`,6500); return true; }
  return false;
}
// le panneau de l'arbre : son désir, ses conseils, ses rêves, les formes connues
function openArbre(){
  initAudio(); const W=state.wish, D=DESIRES[W.n], h=W.h||0;
  const ch=D?(D.ch||1):1, inCh=DESIRES.filter(x=>(x.ch||1)===ch), k=inCh.indexOf(D);
  let html=`<div class="carnet"><p class="cchap">L'Arbre-monde · ${D?`${ch===3?"chapitre trois, les terres lointaines":ch===2?"chapitre deux, la nuit vivante":"chapitre un"} · désir ${k+1} sur ${inCh.length}`:"il rayonne"}</p>`;
  if(D){ html+=`<h2>${D.t}</h2><p class="cjour">« ${D.say} »</p>`+(!wishShown()?`<p class="sub">Il ne dit pas encore ce qu'il lui faut. Écoutez-le, observez le jardin, ou demandez-lui conseil.</p>`:"")+(!wishShown()?[]:wishParts(D)).map(p=>`<p class="${p.ok?"":"sub"}">${p.ok?"✔":"○"} ${p.item?iem(p.item)+" ":""}${p.t}</p>`).join("");
    html+=D.hints.slice(0,h).map(t=>`<p class="note">${t}</p>`).join("");
    html+=h<D.hints.length?`<button data-act="hint">${h?"Encore un conseil":"Demander conseil à l'arbre"}</button>`:`<p class="sub">L'arbre vous a tout dit. Le reste, c'est votre jardin.</p>`; }
  else html+=`<h2>En fleurs</h2><p class="cjour">« Je fleuris. Mes autres rêves viendront bientôt… »</p>`;
  html+=`</div>`;
  const dr=state.dreams||[];
  html+=`<h3>Ses rêves</h3>`+(dr.length?dr.map(r=>`<p>${ASM_PLANT[r].n} : ${fmtInH(MREC[r].in)} → ${iem(recOut(r))} ${ITEMS[recOut(r)].name}</p>`).join("")
    :`<p class="sub">Il ne rêve encore de rien. Amenez-lui des matières : quand celles d'une plante l'auront touché, il la rêvera.</p>`);
  html+=`<h3>Les formes de la pousse</h3>`+Object.entries(FORMS).map(([k,l])=>`<p>${TERRAIN[k]} : ${l.map(sp=>state.forms[k]===sp?`<b>${sem(sp)} ${SPECIES[sp].name}</b>`:state.disc.includes(sp)?`${sem(sp)} ${SPECIES[sp].name}`:"?").join(" ou ")}</p>`).join("");
  if((state.armure||0)>0) html+=`<p>${iem("fer")} Armature de fer : ${state.armure}${state.armure>=ARM_MAX?" (complète)":""}. Sa canopée couvre ${canopyR()} cases autour de lui : dessous, ses racines coûtent moins, et les pousses se transforment plus vite.</p>`;
  openCard(html+`<button id="close" data-act="close">Fermer</button>`);
}

// l'infobulle au survol, dans l'Arbre-monde
function arbreTip(c,i,lines){
  if(c.t==="h"){ const D=DESIRES[state.wish.n]; lines.push("Arbre-monde",D?`« ${D.say} »`:"En fleurs"); if(D&&wishShown()) wishParts(D).forEach(p=>lines.push(`${p.ok?"✔":"○"} ${p.t}`)); lines.push("Touchez-le pour l'écouter"); return true; }
  if(c.t==="m"&&c.plant){ const A=ASM_PLANT[c.rec]||{n:"Plante",d:""}, R=MREC[c.rec]; lines.push(A.n,...wrapText(A.d,46),`${Object.keys(R.in).map(k=>ITEMS[k].em).join(" + ")} → ${ITEMS[recOut(c.rec)].em} ${ITEMS[recOut(c.rec)].name}`,...wrapText(asmMood(c,i).replace(/^./,m=>m.toUpperCase()),46)); if(recOut(c.rec)==="aurore"&&!isNight()) lines.push("Elle dort : elle peindra au crépuscule"); if(c.out) lines.push("Sa récolte attend : reliez-la à l'arbre"); return true; }
  if(c.t==="p"&&c.sp==="prim"){ lines.push("Pousse primordiale");
    if(c.choose) lines.push("Prête : touchez-la pour choisir sa forme");
    else if(c.meta) lines.push(c.meta.to?`Devient ${ASM_PLANT[c.meta.to].n} (temps ${c.meta.st+1} sur 2)`:`Se métamorphose (temps ${c.meta.st+1} sur 2)`);
    else { lines.push(`Envoie sa sève à l'arbre ${sapLinked(c,i)?"par sa liane":"par les racines"}`); const t=Object.entries(c.taste||{}).map(([k,n])=>`${ITEMS[k].em}×${n}`).join(" "); lines.push(t?`A goûté : ${t}`:"Reliez-lui des matières : elle les goûtera"); lines.push(...wrapText(pousseHintTxt(c),46)); { const fo=formOptions(c,i); if(fo.length) lines.push(...wrapText(`Sur la prairie, elle peut devenir ${fo.map(sp=>SPECIES[sp].name).join(" ou ")} : touchez-la, quand vous voudrez`,46)); } { const w=luxWhy(c,i); if(w&&(c.lz||0)<2) lines.push(...wrapText(w,46)); } if(!canBecome(c).length&&becomeList(c).length) lines.push("Touchez-la : elle peut aussi devenir un bulbe"); }
    return true; }
  if(c.t==="t"){ const st=c.st||0, w=FOYER_WISH[st]; lines.push(st>=FOYER_WISH.length?"Foyer : une communauté chez elle":st?"Foyer : une communauté qui s'installe":"Foyer : une communauté qui naît autour de la bouture",
    `Sa sève : ${foyerSapTxt(c)}`,"Ses plantes, reliées par le mycélium, apprivoisent ensemble leur milieu"); if(w) lines.push(...wrapText(`Il souhaite : ${w.t.toLowerCase()}`,46)); return true; }
  if(c.t==="ln"){ const o=c.oil||0; lines.push("Lanterne vivante",o>.6?"Elle luit, bien nourrie":o>0?"Elle luit, mais pâlit : elle a soif de spores luisantes":"Éteinte : elle attend des spores luisantes (une liane, ou le mycélium)",
      `Elle éclaire jusqu'à ${LAN_R} cases autour d'elle, jamais plus que la mi-ombre`); return true; }
  if(c.t==="tb"){ const n=bulbN(c), ks=bulbKinds(c).sort((a,b)=>c.q[b]-c.q[a]);
    lines.push(`Bulbe d'argile${n?` (${n>=BULB_CAP?"plein":n>BULB_CAP/2?"bien gonflé":"un peu gonflé"})`:""}`,
      ...(n?wrapText(`Il garde ${ks.map(k=>`${ITEMS[k].em} ${ITEMS[k].name.toLowerCase()}`).join(", ")}`,46):["Vide : il attend ce que ses voisines auront en trop"]),
    "Il rend à qui en a faim, par le mycélium ou par sa liane");
    if(c.glow) lines.push("Photophore : il rend dans l'obscurité la lumière qu'il a captée");
    else if((c.ph||0)>0) lines.push(`Photophore : il garde de la lumière captée (${c.ph>=PH_CAP?"plein":c.ph>PH_CAP/2?"bien chargé":"un peu"}), pour l'obscurité`);
    else if(expo(i)>=3) lines.push("Au plein jour, il capte la lumière pour l'obscurité");
    return true; }
  if(c.t==="p"&&c.sp!=="prim"&&!SPECIES[c.sp].heat){ const S=SPECIES[c.sp], it=MAKES[c.sp][0]; lines.push(S.name,`${ITEMS[it].em} ${ITEMS[it].name} toutes les ${periodOf(c.sp).toFixed(1)} s`);
    { const w=luxWhy(c,i); if(w) lines.push(...wrapText(w,46)); }
    if(perleOk(c,i)) lines.push(...wrapText((c.pp||0)>=PERLE_T?"Une perle d'ombre est mûre à son pied : le mycélium la portera à qui la prendra (un bulbe, une plante qui en a faim)":"Dans ce noir complet, elle mûrit aussi une perle d'ombre",46));
    if(c.g<1) lines.push(`Elle grandit : ${Math.floor(c.g*100)} %`); return true; }
  if(c.t==="p"&&SPECIES[c.sp].vine){ const it=MAKES[c.sp][0], n=tracePaths(i).length; lines.push(SPECIES[c.sp].name,`${ITEMS[it].em} ${ITEMS[it].name} toutes les ${periodOf(c.sp).toFixed(1)} s`,
      ...wrapText(n?"Sa chaleur suit ses lianes : là où elles passent, la terre reste tiède, et les pousses voisines se transforment plus vite":"Sa chaleur suit ses lianes : reliez-le, et la terre restera tiède tout le long du chemin",46)); return true; }
  if(c.t==="p"&&SPECIES[c.sp].heat){ const it=MAKES[c.sp][0]; lines.push(SPECIES[c.sp].name,`${ITEMS[it].em} ${ITEMS[it].name} toutes les ${periodOf(c.sp).toFixed(1)} s`,"Sa chaleur hâte les pousses voisines : elles se transforment plus vite."); return true; }
  if(c.t==="b"){ lines.push(c.pipe?"Ruisseau":"Liane",c.pipe?"Il porte l'eau vers sa destination":"Elle porte les récoltes vers leur destination"); if(beltRefused(i)) lines.push("Elle ne trouve pas d'entrée libre ici"); return true; }
  if(c.t==="r"){ lines.push("Nœud de liane",c.L?"La liane y change de direction":"Elle s'y ramifie"); return true; }
  if(c.t==="x"){ lines.push("Liane qui en enjambe une autre"); return true; }
  if(c.t==="u"||c.t==="v"){ lines.push("Liane souterraine",c.t==="u"?"Elle plonge sous la terre ici":"Elle ressort ici"); return true; }
  return false;
}
