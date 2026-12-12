"use strict";
// Le code de sauvegarde : copier, partager, télécharger, coller ou ouvrir une partie.

// ---------- Code de sauvegarde ----------
// copier, partager ou télécharger le code de la partie ; coller un code ou ouvrir un fichier pour en reprendre une
$("bMenu").onclick=()=>openSave();
async function openSave(){
  save();
  const code=await exportCode(state), share=typeof navigator.share==="function";
  openCard(`<h2>☰ Réglages</h2>
    <h3>Son</h3>
    <div class="svb"><button id="svSnd">${muted?"🔇 Son coupé : le rallumer":"🔊 Son allumé : le couper"}</button></div>
    <h3>Qualité graphique</h3>
    <p class="sub">Automatique : le jeu s'allège de lui-même si les images ralentissent (grand jardin, téléphone). Économe : toujours léger, sans halos, avec la vue d'ensemble gardée plus longtemps.</p>
    <div class="rchips" id="svQual">${[["auto","⚙️ Automatique"],["haute","✨ Haute"],["econome","🍃 Économe"]].map(([k,n])=>`<button data-q="${k}" class="${qMode===k?"on":""}">${n}</button>`).join("")}</div>
    <h3>💾 Emporter la partie</h3>
    <p class="sub">Pour continuer sur un autre appareil : copiez ce code, envoyez-le-vous (mail, messagerie, note…), puis collez-le dans cette même fenêtre sur l'autre appareil. Il sert aussi de copie de secours.</p>
    <h3>Le code de cette partie <small>(${Math.max(1,Math.round(code.length/1024))} ko)</small></h3>
    <textarea id="svOut" class="svt" readonly>${code}</textarea>
    <div class="svb"><button id="svCopy">📋 Copier</button>${share?`<button id="svShare">📤 Partager</button>`:""}<button id="svFile">⬇️ Fichier</button></div>
    <h3>Reprendre une partie</h3>
    <textarea id="svIn" class="svt" placeholder="Collez ici un code qui commence par JARDIN…"></textarea>
    <div class="svb"><label class="btn">📂 Ouvrir un fichier<input id="svPick" type="file" accept=".txt,text/plain" hidden></label><button id="svLoad">✅ Charger ce code</button></div>
    <div id="svMsg"></div>
    <h3>Recommencer</h3>
    <p class="sub">Efface la partie de cet appareil et fait pousser un monde neuf, avec une autre carte. Copiez d'abord le code ci-dessus si vous voulez pouvoir revenir à celle-ci.</p>
    <div class="svb"><button id="svNew">🌱 Nouvelle partie</button></div><div id="svMsg2"></div>
    <button id="close" data-act="close">Fermer</button>`);
  $("svQual").onclick=e=>{ const b=e.target.closest("[data-q]"); if(!b) return; setQualMode(b.dataset.q); document.querySelectorAll("#svQual button").forEach(x=>x.classList.toggle("on",x===b)); tone(freq(2),.06,.5,"triangle"); };
  $("svSnd").onclick=()=>{ toggleSound(); $("svSnd").textContent=muted?"🔇 Son coupé : le rallumer":"🔊 Son allumé : le couper"; };
  const msg=(t,cls="msg")=>{ $("svMsg").className=cls; $("svMsg").textContent=t; };
  const fname=`jardin-du-labo-${new Date().toISOString().slice(0,10)}.txt`;
  $("svCopy").onclick=async()=>{
    try{ await navigator.clipboard.writeText(code); msg("Code copié. Collez-le dans un message à vous-même."); }
    catch(e){ const t=$("svOut"); t.focus(); t.select(); let ok=false; try{ ok=document.execCommand("copy"); }catch(_){} msg(ok?"Code copié.":"Le code est sélectionné : copiez-le avec le menu de votre appareil."); }
  };
  if(share) $("svShare").onclick=async()=>{
    const f=new File([code],fname,{type:"text/plain"});
    try{ if(navigator.canShare&&navigator.canShare({files:[f]})) await navigator.share({files:[f],title:"Le Jardin du Labo"}); else await navigator.share({title:"Le Jardin du Labo",text:code}); }
    catch(e){ if(e.name!=="AbortError") msg("Le partage n'a pas marché ici : utilisez plutôt Copier ou Fichier.","note"); }
  };
  // dans l'Artifact claude.ai, le téléchargement passe par la capacité « downloads » (le navigateur l'interdit sinon)
  const dlP=(window.claude&&typeof window.claude.use==="function")?window.claude.use("downloads").catch(()=>null):Promise.resolve(null);
  $("svFile").onclick=async()=>{
    const dl=await dlP;
    if(dl){ try{ await dl.save({filename:fname,data:code}); msg(`Fichier ${fname} enregistré.`); }
      catch(e){ msg(e&&e.code==="declined"?"Téléchargement annulé.":"Le téléchargement n'est pas permis ici : utilisez Copier.","note"); } return; }
    try{ const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([code],{type:"text/plain"})); a.download=fname; document.body.appendChild(a); a.click(); a.remove();
      msg(`Fichier ${fname} enregistré (s'il n'apparaît pas, utilisez Copier).`); }
    catch(e){ msg("Le téléchargement n'est pas permis ici : utilisez Copier.","note"); }
  };
  let armedNew=false; const msg2=(t,cls="msg")=>{ $("svMsg2").className=cls; $("svMsg2").textContent=t; };
  $("svNew").onclick=()=>{
    if(!armedNew){ armedNew=true; $("svNew").textContent="⚠️ Oui, tout effacer et recommencer"; tone(440,.1);
      msg2("Toute la partie de cet appareil sera effacée : jardin, recherches, fioles et reliques. Touchez encore le bouton pour confirmer.","note"); return; }
    try{ noSave=true; [SAVE_KEY,...OLD_KEYS].forEach(k=>localStorage.removeItem(k)); arpeggio([12,7,4,0]); msg2("Le jardin se replie… un nouveau monde germe.");
      setTimeout(()=>location.reload(),900); }
    catch(e){ noSave=false; msg2("Ce navigateur refuse d'effacer la partie (navigation privée ?).","note"); }
  };
  $("svPick").onchange=async e=>{ const f=e.target.files[0]; if(!f) return; $("svIn").value=(await f.text()).trim(); armed=false; $("svLoad").click(); };
  let armed=false;
  $("svLoad").onclick=async()=>{
    const r=await importCode($("svIn").value);
    if(r.err){ msg(r.err,"note"); armed=false; $("svLoad").textContent="✅ Charger ce code"; return; }
    if(!armed){ armed=true; $("svLoad").textContent="⚠️ Oui, remplacer ma partie"; tone(440,.1);
      msg(`Code valable : un arbre qui a comblé ${(r.o.wish&&r.o.wish.n)||0} désir${((r.o.wish&&r.o.wish.n)||0)>1?"s":""}. Elle remplacera la partie de cet appareil : touchez encore le bouton pour confirmer.`); return; }
    try{ noSave=true; localStorage.setItem(SAVE_KEY,JSON.stringify(r.o)); arpeggio([0,4,7,12]); msg("Partie chargée. Le jardin se réveille…"); setTimeout(()=>location.reload(),700); }
    catch(e){ noSave=false; msg("Ce navigateur refuse d'enregistrer la partie (navigation privée ?).","note"); }
  };
}
