"use strict";
// Le Jardin du Labo : son et musique générative.
// Scripts classiques partagés (pas de modules ES) : voir l'ordre de chargement dans index.html.

// ---------- Audio ----------
let AC=null, master, delayIn;
let PENT=[1,9/8,5/4,3/2,5/3];
function freq(i){
  const o=Math.floor(i/5), n=((i%5)+5)%5;
  return 261.63*PENT[n]*Math.pow(2,o);
}
function initAudio(){
  if(AC) return;
  try{
    AC = new (window.AudioContext||window.webkitAudioContext)();
    master = AC.createGain(); master.gain.value = muted?0:0.5; master.connect(AC.destination);
    delayIn = AC.createGain();
    const d = AC.createDelay(1); d.delayTime.value=.42;
    const fb = AC.createGain(); fb.gain.value=.38;
    const lp = AC.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=1800;
    delayIn.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(master);
  }catch(e){AC=null}
}
function tone(f, vol=.15, dur=1.6, type="sine"){
  if(!AC || muted) return;
  const t=AC.currentTime, o=AC.createOscillator(), g=AC.createGain();
  o.type=type; o.frequency.value=f;
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+.02);
  g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g); g.connect(master); g.connect(delayIn);
  o.start(t); o.stop(t+dur+.05);
}
function arpeggio(notes){ notes.forEach((n,i)=>setTimeout(()=>tone(freq(n),.13,1.8,"triangle"),i*130)); }
// musique générative : les couches s'ajoutent à mesure que le jardin grandit
let seqK=0;
function musicStep(k){
  const notes=[]; let cells=0, mach=0;
  state.grid.forEach(c=>{ if(!c||c.t==="h") return; cells++; if(c.t==="m") mach++; if(c.t==="p"&&c.g>=1) notes.push(SPECIES[c.sp].note); });
  const n=notes.length;
  if(!n){ if(k%6===0) tone(freq([0,2,4,5,7][Math.floor(Math.random()*5)]),.04,4); return; }
  const pick=()=>notes[Math.floor(Math.random()*n)];
  if(Math.random()<Math.min(.85,.22+.06*n)) tone(freq(pick()+(Math.random()<.4?5:0)),.045,1.4,"triangle");
  if(cells>=10&&k%8===0) tone(freq(pick()-5),.08,3,"sine");
  if(cells>=24&&k%16===0){ const r=pick(); [0,2,4].forEach(o=>tone(freq(r+o),.025,5,"sine")); }
  if(mach>0&&k%4===2) tone(freq(9+Math.floor(Math.random()*4)),.025,.8,"sine");
}
(function seq(){ if(AC&&!muted) musicStep(seqK++); setTimeout(seq,430); })();
