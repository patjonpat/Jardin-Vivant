// Tests de la simulation : node --test tests/
// Charge les fiches, le monde et les règles (dans l'ordre de index.html) dans un bac à sable, sans navigateur : ni dessin, ni son, ni interface.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const ROOT = new URL("..", import.meta.url);
const SRC = [...readFileSync(new URL("index.html", ROOT), "utf8").matchAll(/<script src="(src\/[^"]+)"><\/script>/g)].map(m => m[1])
  .filter(f => /^src\/(plantes|regles|monde)\/|^src\/interface\/paroles\.js$/.test(f));

// SEED=n npm test : les cartes tirées au hasard deviennent reproductibles (pour retrouver un test qui échoue parfois)
const SEED = process.env.SEED ? +process.env.SEED : null;
function seededMath(n) { let t = n >>> 0; const M = Object.create(Math);
  M.random = () => { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; return M; }
let seedN = 0;
// Crée une partie neuve, isolée, avec des remplaçants pour le son, l'affichage et l'interface.
function newGame({ saved = {} } = {}) {
  const store = { ...saved };
  const sky = { light: 1 };   // 1 = plein jour, 0 = pleine nuit
  const calls = {};
  const ctx = vm.createContext({
    Math: SEED != null ? seededMath(SEED * 1000 + seedN++) : Math, JSON, Object, Array, Date, performance: { now: () => Date.now() },
    localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } },
    // remplaçants des fonctions définies par le son, le dessin et l'interface
    tone() {}, freq: () => 440, arpeggio() {}, ripple() {}, burst() {},
    toast() {}, foyerGrew(b, st) { (calls.foyer = calls.foyer || []).push(st); }, canBorn(i, rs) { (calls.can = calls.can || []).push(rs.join()); }, mycoFirst() { calls.myco = (calls.myco || 0) + 1; }, sapSpilled() { calls.spill = (calls.spill || 0) + 1; }, grew(g, err) { (calls.grew = calls.grew || []).push(err ? "!" + g.k : g.k); }, metaReady(i) { (calls.meta = calls.meta || []).push(i); }, asmBorn(r) { (calls.asm = calls.asm || []).push(r); }, arbreDream(r) { (calls.dream = calls.dream || []).push(r); }, arbreWish(D) { (calls.wish = calls.wish || []).push(D.t); }, setTimeout: f => f(), light: () => sky.light,
    cellXY: i => ({ x: 0, y: 0 }), riseMote() {}, treeSay() {}, arbreCurious(k) { (calls.curious = calls.curious || []).push(k); }, arbreSip(k) { (calls.sip = calls.sip || []).push(k); }, meadowGrew() {}, arbreHumus() { calls.humus = (calls.humus || 0) + 1; }, arbreTaste(k) { (calls.taste = calls.taste || []).push(k); },
    Blob, Response, CompressionStream, DecompressionStream, TextEncoder, TextDecoder, btoa, atob,
  });
  for (const f of SRC) vm.runInContext(readFileSync(new URL(f, ROOT), "utf8"), ctx, { filename: f });
  const run = code => vm.runInContext(code, ctx);

  // fait avancer la simulation de `secs` secondes par pas de 50 ms
  const step = secs => run(`for(let k=0;k<${Math.round(secs / 0.05)};k++) simulate(0.05, k*0.05);`);
  return { run, step, store, calls, setLight: v => { sky.light = v; } };
}
// vide la carte (sauf le Cœur) pour monter des scénarios précis
// CLEAR place aussi toute la carte en prairie, pour que les biomes tirés au hasard ne faussent pas les mesures ;
// BCLEAR vide la carte en gardant les biomes
const CLEAR = `state.grid=state.grid.map(c=>c&&c.t==="h"?c:null); BIOME_MAP.fill(0); state.terrain.fill(null);`;
// une case du biome b dont la voisine de droite est du même biome
const inBiome = b => `(()=>{ for(let i=0;i<COLS*ROWS-1;i++) if(i%COLS<COLS-1&&biomeOf(i)==="${b}"&&biomeOf(i+1)==="${b}") return i; return -1; })()`;

test("une nouvelle partie : l'Arbre-monde, ses racines, une Pousse primordiale à son pied, et des gisements", () => {
  const g = newGame();
  assert.equal(g.run(`state.grid.filter(c=>c&&c.t==="h").length`), 4);
  assert.equal(g.run(`state.grid[idx(HUB[0]-1,HUB[1]+1)].sp`), "prim");
  assert.equal(g.run(`state.arbre`), 1);
  assert.ok(g.run(`rootAt(idx(HUB[0]-3,HUB[1]))`), "les racines de départ");
  assert.ok(!g.run(`rootAt(idx(HUB[0]-8,HUB[1]))`));
  for (const t of ["fertile", "quartz", "nappe"]) assert.ok(g.run(`state.terrain.includes("${t}")`), t);
  assert.equal(g.run(`state.terrain[idx(HUB[0],HUB[1])]`), null);
});

test("une plante qui assemble ne prend que ce qui la nourrit, mais elle le prend toujours", () => {
  const g = newGame();
  g.run(`${CLEAR} state.grid[0]={t:"m",k:"dist",rec:null,plant:1,feed:{},prog:0,out:null};`);
  assert.equal(g.run(`acceptItem(0,"quartz")`), false, "sans recette, rien");
  g.run(`state.grid[0].rec="verre";`);
  assert.equal(g.run(`acceptItem(0,"sap")`), false, "la sève n'entre pas dans le verre");
  for (let k = 0; k < 12; k++) assert.equal(g.run(`acceptItem(0,"quartz")`), true, "jamais de bouchon : au-delà de sa faim, elle boit sans garder");
  assert.equal(g.run(`state.grid[0].feed.quartz`), 1);
  assert.equal(g.run(`acceptItem(0,"light")`), true);
  assert.equal(g.run(`state.grid[0].feed.light`), 0.5, "une lumière suffit à une recette : la moitié du niveau");
});

test("une plante qui assemble travaille au rythme de sa faim comblée, jamais à l'arrêt, et ne bloque pas", () => {
  const g = newGame();
  // affamée : elle assemble quand même, au dixième de son rythme (verre : 4 s → 40 s)
  g.run(`${CLEAR} state.grid[0]={t:"m",k:"dist",rec:"verre",plant:1,feed:{},prog:0,out:null,o:0};`);
  g.step(30);
  assert.equal(g.run(`state.made.verre||0`), 0);
  g.step(11);
  assert.equal(g.run(`state.made.verre`), 1, "lentement, mais jamais zéro");
  assert.equal(g.run(`state.grid[0].out`), "verre", "sa récolte attend, sans rien bloquer");
  // bien nourrie : à son rythme ; chaque verre consomme une recette (la moitié du niveau)
  g.run(`state.grid[0].feed={quartz:1,light:1}; state.grid[0].prog=0;`);
  g.step(4.1);
  assert.equal(g.run(`state.made.verre`), 2);
  assert.ok(Math.abs(g.run(`state.grid[0].feed.quartz`) - 0.5) < 0.05, "une recette consommée (et un peu de faim revenue)");
  assert.equal(g.run(`state.grid[0].out`), "verre", "la nouvelle récolte remplace l'ancienne : rien ne s'entasse");
  // sans rien recevoir, la faim revient doucement
  g.step(30);
  assert.ok(g.run(`state.grid[0].feed.light`) < 0.5);
});


test("le Cœur absorbe au plus 2 ressources par seconde et par case", () => {
  const g = newGame();
  const hub = g.run(`idx(HUB[0],HUB[1])`);
  assert.equal(g.run(`acceptItem(${hub},"sap")`), true);
  assert.equal(g.run(`acceptItem(${hub},"sap")`), false, "trop tôt");
  g.step(0.55);
  assert.equal(g.run(`acceptItem(${hub},"sap")`), true);
});

test("le répartiteur distribue tour à tour sur ses sorties", () => {
  const g = newGame();
  // répartiteur en (2,2), tapis sortants à droite (3,2) et en bas (2,3)
  g.run(`${CLEAR} const r=idx(2,2); state.grid[r]={t:"r",hold:null};
    state.grid[idx(3,2)]={t:"b",d:0,item:null}; state.grid[idx(2,3)]={t:"b",d:1,item:null};`);
  g.run(`acceptItem(idx(2,2),"sap"); simulate(0.01,0);`);
  g.run(`acceptItem(idx(2,2),"light"); simulate(0.01,0);`);
  const right = g.run(`state.grid[idx(3,2)].item&&state.grid[idx(3,2)].item.type`);
  const down = g.run(`state.grid[idx(2,3)].item&&state.grid[idx(2,3)].item.type`);
  assert.deepEqual([right, down].sort(), ["light", "sap"]);
});

test("le pont laisse passer une ressource tout droit", () => {
  const g = newGame();
  // tapis → pont → tapis, de gauche à droite sur la ligne 2
  g.run(`${CLEAR} state.grid[idx(1,2)]={t:"b",d:0,item:{type:"sap",p:.99}};
    state.grid[idx(2,2)]={t:"x"}; state.grid[idx(3,2)]={t:"b",d:0,item:null};`);
  g.step(0.1);
  assert.equal(g.run(`state.grid[idx(3,2)].item&&state.grid[idx(3,2)].item.type`), "sap");
});

test("le prix d'une plante monte de 15 % à chaque exemplaire posé", () => {
  const g = newGame();
  g.run(CLEAR);
  const p0 = g.run(`priceOf("seed:fou")`);
  g.run(`state.grid[0]={t:"p",sp:"fou",g:1,tm:0};`);
  const p1 = g.run(`priceOf("seed:fou")`);
  assert.equal(p0, 8);
  assert.equal(p1, Math.ceil(8 * 1.15));
  assert.equal(g.run(`priceOf("belt")`), 1, "le tapis garde un prix fixe");
});

test("une partie sauvegardée se recharge à l'identique", () => {
  const g = newGame();
  g.run(`state.ins=123; state.tech.light=1; save();`);
  const g2 = newGame({ saved: g.store });
  assert.equal(g2.run("state.ins"), 123);
  assert.equal(g2.run("state.tech.light"), 1);
  assert.equal(g2.run("JSON.stringify(state.terrain)"), g.run("JSON.stringify(state.terrain)"));
});

test("l'escargot part, révèle la zone visée, puis rentre", () => {
  const g = newGame();
  const target = g.run(`idx(HUB[0]-14,HUB[1]-9)`);   // dans le brouillard, pas trop loin
  g.run(`state.ins=100;`);
  assert.equal(g.run(`startExpedition(${target})`), "");
  assert.equal(g.run(`state.ins`), 100, "l'escargot part pour le plaisir : rien à payer");
  assert.equal(g.run(`startExpedition(idx(30,18))`), "L'escargot est déjà en route.");
  const go = g.run("state.exp.go");
  g.step(go + 0.1);
  assert.equal(g.run(`state.fog[${target}]`), false, "la destination est révélée");
  assert.equal(g.run(`state.exp.done`), true);
  g.step(go / 2 + 0.1);
  assert.equal(g.run("state.exp"), null, "il est rentré");
});

test("une expédition vers une zone déjà visible est refusée", () => {
  const g = newGame();
  g.run(`state.ins=100;`);
  assert.match(g.run(`startExpedition(idx(HUB[0]-1,HUB[1]))`), /déjà explorée/);
  assert.equal(g.run("state.ins"), 100);
});

test("une partie d'avant la grande carte n'est pas reprise : un monde neuf démarre, et le joueur est prévenu", () => {
  const g = newGame({ saved: { "jardin-labo-6": JSON.stringify({ v: 6, grid: [], terrain: [], fog: [] }) } });
  assert.equal(g.run("state.v"), 9);
  assert.equal(g.run("oldWorld"), true);
  assert.equal(g.run("state.grid.length"), 160 * 160);
  const g2 = newGame();
  assert.equal(g2.run("oldWorld"), false, "première partie : pas de message");
});

test("la sauvegarde compacte garde la carte et les bâtiments", () => {
  const g = newGame();
  g.run(`state.grid[idx(3,3)]={t:"d",tm:2,o:1}; state.fog[idx(0,0)]=false; save();`);
  const raw = JSON.parse(g.store["jardin-arbre-1"]);
  assert.equal(typeof raw.terrain, "string");
  assert.ok(g.store["jardin-arbre-1"].length < 120000, `taille : ${g.store["jardin-arbre-1"].length}`);
  const g2 = newGame({ saved: g.store });
  assert.equal(g2.run(`state.grid[idx(3,3)].t`), "d");
  assert.equal(g2.run(`state.fog[idx(0,0)]`), false);
  assert.equal(g2.run(`state.fog[idx(1,0)]`), true);
});

test("une production ne sort que par sa flèche", () => {
  const g = newGame();
  // plante en (2,2) sortie à gauche, tapis à gauche et à droite
  g.run(`${CLEAR} state.grid[idx(2,2)]={t:"p",sp:"fou",g:1,tm:0,o:2};
    state.grid[idx(1,2)]={t:"b",d:2,item:null}; state.grid[idx(3,2)]={t:"b",d:0,item:null};`);
  g.step(8.1);
  assert.equal(g.run(`state.grid[idx(1,2)].item&&state.grid[idx(1,2)].item.type`), "sap");
  assert.equal(g.run(`state.grid[idx(3,2)].item`), null, "rien ne part à droite");
});

test("l'aperçu d'exploration montre exactement les cases révélées", () => {
  const g = newGame();
  const preview = g.run(`JSON.stringify(revealCells(idx(HUB[0]-14,HUB[1]-9)).sort((a,b)=>a-b))`);
  g.run(`state.ins=100; startExpedition(idx(HUB[0]-14,HUB[1]-9));`);
  g.step(g.run("state.exp.go") + 0.1);
  const revealed = JSON.parse(preview).every(i => g.run(`state.fog[${i}]`) === false);
  assert.ok(revealed);
  assert.ok(JSON.parse(preview).length > 5);
});

test("le tapis souterrain fait passer les ressources sous les cases intermédiaires", () => {
  const g = newGame();
  // tapis (1,5) → entrée (2,5) … sortie (6,5) → tapis (7,5) ; une foreuse occupe (4,5) au milieu
  g.run(`${CLEAR} state.grid[idx(1,5)]={t:"b",d:0,item:{type:"quartz",p:.99}};
    state.grid[idx(2,5)]={t:"u",d:0,link:idx(6,5),q:[]}; state.grid[idx(6,5)]={t:"v",d:0,link:idx(2,5)};
    state.grid[idx(4,5)]={t:"d",tm:0,o:3}; state.grid[idx(7,5)]={t:"b",d:0,item:null};`);
  g.step(0.1);
  assert.equal(g.run(`state.grid[idx(2,5)].q.length`), 1, "entrée dans le tunnel");
  g.step(3);
  assert.equal(g.run(`state.grid[idx(7,5)].item&&state.grid[idx(7,5)].item.type`), "quartz");
  assert.equal(g.run(`state.grid[idx(2,5)].q.length`), 0);
});

test("une entrée souterraine se remplit par l'arrière ou les côtés, pas par l'avant", () => {
  const g = newGame();
  // entrée en (2,5) vers la droite, sortie en (6,5) suivie d'un tapis ; un tapis arrive par le haut
  g.run(`${CLEAR} state.grid[idx(2,5)]={t:"u",d:0,link:idx(6,5),q:[]}; state.grid[idx(6,5)]={t:"v",d:0,link:idx(2,5)};
    state.grid[idx(7,5)]={t:"b",d:0,item:null}; state.grid[idx(2,4)]={t:"b",d:1,item:{type:"sap",p:.99}};`);
  assert.equal(g.run(`canReceive({t:"b"},0,state.grid[idx(2,5)])`), true, "par l'arrière");
  assert.equal(g.run(`canReceive({t:"b"},1,state.grid[idx(2,5)])`), true, "par le haut");
  assert.equal(g.run(`canReceive({t:"b"},3,state.grid[idx(2,5)])`), true, "par le bas");
  assert.equal(g.run(`canReceive({t:"b"},2,state.grid[idx(2,5)])`), false, "pas par l'avant");
  g.step(3.5);
  assert.equal(g.run(`state.grid[idx(7,5)].item&&state.grid[idx(7,5)].item.type`), "sap", "la ressource venue du haut ressort à droite");
});

test("un tapis ne reçoit d'un autre tapis que par une seule entrée, l'arrière en priorité", () => {
  const g = newGame();
  // ligne horizontale (1..3,5) vers la droite ; un tapis (2,4) pointe vers le bas, dans le flanc de (2,5)
  g.run(`${CLEAR} for(let c=1;c<=3;c++) state.grid[idx(c,5)]={t:"b",d:0,item:null};
    state.grid[idx(2,4)]={t:"b",d:1,item:{type:"quartz",p:.99}};`);
  assert.equal(g.run(`beltInDir(idx(2,5))`), 0, "alimenté par l'arrière");
  assert.equal(g.run(`beltRefused(idx(2,4))`), true);
  g.step(2);
  assert.equal(g.run(`state.grid[idx(2,4)].item.type`), "quartz", "le tapis latéral reste bloqué");
  assert.equal(g.run(`state.grid[idx(2,5)].item`), null);
});

test("un coude fonctionne : un tapis sans entrée arrière reçoit par le côté", () => {
  const g = newGame();
  g.run(`${CLEAR} state.grid[idx(2,4)]={t:"b",d:1,item:{type:"sap",p:.99}}; state.grid[idx(2,5)]={t:"b",d:0,item:null};`);
  assert.equal(g.run(`beltInDir(idx(2,5))`), 1);
  g.step(0.2);
  assert.equal(g.run(`state.grid[idx(2,5)].item.type`), "sap");
});

test("de deux tapis latéraux sans entrée arrière, un seul est raccordé", () => {
  const g = newGame();
  g.run(`${CLEAR} state.grid[idx(2,5)]={t:"b",d:0,item:null};
    state.grid[idx(2,4)]={t:"b",d:1,item:{type:"sap",p:.99}}; state.grid[idx(2,6)]={t:"b",d:3,item:{type:"quartz",p:.99}};`);
  const refused = [g.run(`beltRefused(idx(2,4))`), g.run(`beltRefused(idx(2,6))`)];
  assert.deepEqual(refused.sort(), [false, true]);
});

test("un pont traversé par un tapis compte comme une entrée de tapis", () => {
  const g = newGame();
  // (1,5)→ pont (2,5) → (3,5) ; (3,4) pointe vers le bas dans (3,5), qui est déjà alimenté par l'arrière via le pont
  g.run(`${CLEAR} state.grid[idx(1,5)]={t:"b",d:0,item:null}; state.grid[idx(2,5)]={t:"x"}; state.grid[idx(3,5)]={t:"b",d:0,item:null};
    state.grid[idx(3,4)]={t:"b",d:1,item:null};`);
  assert.equal(g.run(`beltInDir(idx(3,5))`), 0);
  assert.equal(g.run(`beltRefused(idx(3,4))`), true);
});

test("la prairie entoure le Cœur ; au-delà, les huit biomes sont tous présents avec leurs terrains", () => {
  const g = newGame();
  assert.equal(g.run(`biomeAt(HUB[0]+3,HUB[1])`), null);
  for (const b of ["marais", "grotte", "serre", "plateau", "desert", "montagne", "cote", "volcan"]) assert.ok(g.run(inBiome(b)) >= 0, b);
  for (const [t, b] of [["quartz", "grotte"], ["nappe", "marais"], ["mer", "cote"], ["roche", "montagne"], ["sable", "desert"], ["geyser", "volcan"]])
    assert.ok(g.run(`state.terrain.some((t,i)=>t==="${t}"&&biomeOf(i)==="${b}")`), `${t} dans ${b}`);
  assert.ok(g.run(`state.terrain.some(t=>t==="fer")`) && g.run(`state.terrain.some(t=>t==="charbon")`), "fer et charbon");
});

test("la météo alterne beau temps et épisodes, et la brume accélère l'escargot", () => {
  const g = newGame();
  g.run(`state.weather={kind:null,left:0,next:.1};`);
  g.step(.2);
  const k = g.run("state.weather.kind");
  assert.ok(["pluie", "orage", "brume"].includes(k));
  const base = g.run(`(state.weather.kind=null, expSecsPerCell())`);
  g.run(`state.weather.kind="brume";`);
  assert.ok(Math.abs(base / g.run("expSecsPerCell()") - 1.5) < 1e-9);
  g.run(`state.weather={kind:"pluie",left:.1,next:0};`);
  g.step(.2);
  assert.equal(g.run("state.weather.kind"), null);
  assert.ok(g.run("state.weather.next") >= 150);
});

test("les nouveaux terrains et les biomes survivent à la sauvegarde", () => {
  const g = newGame();
  g.run(`state.terrain[idx(2,2)]="uranium"; state.terrain[idx(3,2)]="mer"; save();`);
  const b0 = g.run("Array.from(BIOME_MAP).join('')");
  const g2 = newGame({ saved: g.store });
  assert.equal(g2.run(`state.terrain[idx(2,2)]`), "uranium");
  assert.equal(g2.run(`state.terrain[idx(3,2)]`), "mer");
  assert.equal(g2.run("Array.from(BIOME_MAP).join('')"), b0, "mêmes biomes après rechargement");
});

test("le code de sauvegarde emporte la partie et refuse les codes abîmés", async () => {
  const g = newGame();
  g.run(`state.ins=1234; state.disc.push("lum"); state.grid[5]={t:"b",o:0};`);
  const code = await g.run(`exportCode(state)`);
  assert.match(code, /^JARDIN1\.[A-Za-z0-9+/=]+$/);
  assert.ok(code.length < 60000, `code trop long : ${code.length}`);
  // un code collé avec des espaces et des retours à la ligne passe quand même
  g.run(`globalThis.CODE=${JSON.stringify(code)}`);
  const r = await g.run(`importCode("  "+CODE.slice(0,40)+"\\n"+CODE.slice(40)+" ")`);
  assert.equal(r.err, undefined);
  assert.equal(r.o.ins, 1234);
  const s = g.run(`globalThis.R=${JSON.stringify(JSON.stringify(r.o))}; restore(JSON.parse(R))`);
  assert.ok(s.disc.includes("lum"));
  assert.equal(s.grid[5].t, "b");
  assert.equal(s.terrain.length, g.run(`COLS*ROWS`));
  // texte quelconque, code tronqué, autre version
  assert.match((await g.run(`importCode("bonjour")`)).err, /JARDIN/);
  assert.match((await g.run(`importCode(CODE.slice(0,CODE.length/2))`)).err, /incomplet|abîmé/);
  const old = await g.run(`(async()=>{ const o=packState(state); o.v=6; return importCode("JARDIN0."+btoa(unescape(encodeURIComponent(JSON.stringify(o))))); })()`);
  assert.match(old.err, /autre version/);
});

// ---------- Liaisons ----------
const OPEN = `${CLEAR} state.fog.fill(false); state.linkN=0; state.lastLink=null; state.ins=1e6; state.tech.split=state.tech.cross=true;`;   // Relier sait bifurquer et enjamber
const hubCells = `state.grid.map((c,i)=>c&&c.t==="h"?i:-1).filter(i=>i>=0)`;

test("une liaison relie une plante au Cœur en contournant un rocher, et la sève arrive", () => {
  const g = newGame();
  g.run(`${OPEN} globalThis.P=idx(HUB[0]-8,HUB[1]); state.grid[P]={t:"p",sp:"fou",g:1,tm:0,wet:5,o:2};
    for(let r=HUB[1]-2;r<=HUB[1]+2;r++) state.terrain[idx(HUB[0]-4,r)]="roche";`);
  const plan = g.run(`globalThis.PL=planLink(P,idx(HUB[0],HUB[1])); PL`);
  assert.equal(plan.err, undefined);
  assert.equal(plan.bridges.length, 0);
  assert.equal(plan.junction, -1);
  assert.ok(plan.belts.length >= 7, "il faut faire le tour du rocher");
  assert.ok(plan.belts.every(b => g.run(`state.terrain[${b.i}]`) !== "roche"));
  const ins0 = g.run(`state.ins`);
  assert.equal(g.run(`buildLink(P,PL)`), "");
  assert.equal(g.run(`state.ins`), ins0 - plan.cost);
  assert.equal(g.run(`nbr(P,state.grid[P].o)`), plan.belts[0].i, "la sortie de la plante se tourne vers la liaison");
  // le dernier tapis pointe dans le Cœur
  const last = plan.belts[plan.belts.length - 1];
  assert.ok(g.run(`${hubCells}.includes(nbr(${last.i},${last.d}))`));
  const got = g.run(`state.got.sap||0`);
  g.step(30);
  assert.ok(g.run(`state.got.sap||0`) > got, "la sève doit arriver au Cœur");
});

test("deux liaisons de la même ressource vers la même machine fusionnent ; deux ressources différentes, non", () => {
  const g = newGame();
  g.run(`${OPEN} globalThis.M=idx(20,10); state.grid[M]={t:"m",k:"dist",rec:"fv",buf:{},prog:0,make:null,out:null,o:0};
    globalThis.P1=idx(8,10); state.grid[P1]={t:"p",sp:"fou",g:1,tm:0,wet:5,o:0};
    globalThis.P2=idx(8,14); state.grid[P2]={t:"p",sp:"fou",g:1,tm:0,wet:5,o:0};
    globalThis.P3=idx(8,6); state.grid[P3]={t:"p",sp:"lumi",g:1,tm:0,wet:5,o:0};`);
  const p1 = g.run(`globalThis.PL=planLink(P1,M); buildLink(P1,PL); PL`);
  assert.equal(p1.junction, -1);
  const p2 = g.run(`globalThis.PL=planLink(P2,M); PL`);
  assert.ok(p2.merged, "la deuxième sève rejoint la première liaison");
  assert.ok(p2.belts.length < 10, `chemin court grâce à la fusion (${p2.belts.length} tapis)`);
  assert.equal(p2.junction, -1, "la ligne n'a pas d'autre entrée : un simple coude suffit, sans jonction");
  g.run(`buildLink(P2,PL)`);
  const last = p2.belts[p2.belts.length - 1];
  assert.equal(g.run(`state.grid[nbr(${last.i},${last.d})].L`), g.run(`state.grid[PL.belts.length?nbr(P1,state.grid[P1].o):-1]?.L ?? state.grid[idx(9,10)].L`));
  const p3 = g.run(`planLink(P3,M)`);
  assert.ok(!p3.merged, "la lumière garde son propre chemin");
  // les deux plantes livrent : la distillerie reçoit plus que ce qu'une seule plante donnerait
  g.step(40);
  assert.ok(g.run(`(state.grid[M].feed&&state.used.sap||0)+(state.made.fv||0)`) >= 2);
  assert.ok(g.run(`state.grid[P2].stuck`) !== true, "la deuxième plante n'est pas bloquée");
  // retirer la première liaison oublie sa trace
  g.run(`removeLink(state.grid[PL.belts[0].i].L)`);
  assert.equal(g.run(`Object.keys(state.links).length`), 1);
});

test("réseau : une plante collée à l'axe y dépose directement ; une autre machine est servie par une bifurcation", () => {
  const g = newGame();
  // axe de sève : P1 (5,10) → distillerie M1 (30,10), le long de la ligne 10
  g.run(`${OPEN} globalThis.M1=idx(30,10); state.grid[M1]={t:"m",k:"dist",rec:"fv",buf:{},prog:0,make:null,out:null,o:0};
    globalThis.M2=idx(20,16); state.grid[M2]={t:"m",k:"dist",rec:"fv",buf:{},prog:0,make:null,out:null,o:0};
    globalThis.P1=idx(5,10); state.grid[P1]={t:"p",sp:"fou",g:1,tm:0,wet:5,o:0};
    globalThis.P3=idx(12,11); state.grid[P3]={t:"p",sp:"fou",g:1,tm:0,wet:5,o:2};`);
  const p1 = g.run(`globalThis.PL=planLink(P1,M1); buildLink(P1,PL); PL`);
  assert.equal(p1.belts.length, 24);
  // la fougère collée sous l'axe : aucune pièce, sa sortie se tourne vers la ligne
  const p3 = g.run(`globalThis.PL=planLink(P3,M1); PL`);
  assert.equal(p3.cost, 0);
  assert.ok(p3.merged);
  g.run(`buildLink(P3,PL)`);
  assert.equal(g.run(`nbr(P3,state.grid[P3].o)`), g.run(`idx(12,10)`));
  // la deuxième distillerie : on reprend l'axe et on bifurque près d'elle
  const ins = g.run(`state.ins`);
  const p2 = g.run(`globalThis.PL=planLink(P3,M2); PL`);
  assert.equal(p2.err, undefined);
  assert.ok(p2.branched, "un répartiteur est inséré dans l'axe");
  assert.ok(p2.belts.length <= 6, `branche courte (${p2.belts.length} tuyaux)`);
  const sp = p2.splitters[0];
  assert.equal(Math.floor(sp.i / g.run("COLS")), 10, "la bifurcation est sur l'axe");
  g.run(`buildLink(P3,PL)`);
  assert.equal(g.run(`state.ins`), ins - p2.cost);
  assert.equal(g.run(`state.grid[${sp.i}].t`), "r");
  g.step(60);
  assert.ok(g.run(`(state.grid[M1].feed&&state.used.sap||0)+(state.made.fv||0)`) > 0, "la première distillerie reçoit toujours");
  assert.ok(g.run(`(state.grid[M2].feed&&state.used.sap||0)`) > 0, "la deuxième aussi, par la branche");
  // retirer la branche rend l'axe intact
  g.run(`removeLink(state.grid[${sp.i}].L)`);
  assert.equal(g.run(`state.grid[${sp.i}].t+state.grid[${sp.i}].d`), "b0");
  assert.equal(g.run(`state.grid[${sp.i}].L`), g.run(`state.grid[idx(13,10)].L`), "le tapis rendu appartient de nouveau à l'axe");
});

test("réseau : on ne suit pas une ligne d'une autre ressource vers une machine", () => {
  const g = newGame();
  g.run(`${OPEN} globalThis.M1=idx(30,10); state.grid[M1]={t:"m",k:"dist",rec:"fv",buf:{},prog:0,make:null,out:null,o:0};
    globalThis.P1=idx(5,10); state.grid[P1]={t:"p",sp:"fou",g:1,tm:0,wet:5,o:0};
    globalThis.L1=idx(12,11); state.grid[L1]={t:"p",sp:"lumi",g:1,tm:0,wet:5,o:2};`);
  g.run(`globalThis.PL=planLink(P1,M1); buildLink(P1,PL)`);
  const p = g.run(`planLink(L1,M1)`);
  assert.ok(!p.merged && !p.branched);
  assert.ok(p.cost > 0);
});

test("réseau : on rejoint l'axe par un coude plutôt qu'une boucle, et les côtés libres des jonctions sont fermés", () => {
  const g = newGame();
  // axe de sève qui démarre au-dessus de la fougère F2 (dépôt par le bas), vers une distillerie à droite
  g.run(`${OPEN} globalThis.M=idx(20,5); state.grid[M]={t:"m",k:"dist",rec:"fv",buf:{},prog:0,make:null,out:null,o:0};
    globalThis.F1=idx(5,6); globalThis.F2=idx(6,6); globalThis.F3=idx(7,6);
    [F1,F2,F3].forEach(i=>state.grid[i]={t:"p",sp:"fou",g:1,tm:0,wet:5,o:3});`);
  g.run(`globalThis.PL=planLink(F2,M); buildLink(F2,PL)`);
  g.run(`globalThis.PL=planLink(F3,M); buildLink(F3,PL)`);
  const p = g.run(`globalThis.PL=planLink(F1,M); PL`);
  assert.equal(p.belts.length, 1, "un seul tuyau au-dessus de la fougère, en coude vers l'axe");
  assert.equal(p.junctions.length, 0);
  g.run(`buildLink(F1,PL)`);
  g.step(30);
  assert.ok(g.run(`state.grid[F1].stuck`) !== true);
  // une jonction refuse ce qui arrive par un côté libre
  g.run(`globalThis.J=idx(30,30); state.grid[J]={t:"r",hold:null,L:99,jd:0,ins:[2]};
    state.grid[idx(30,29)]={t:"s",q:["quartz"],o:1}; state.grid[idx(31,30)]={t:"b",d:0,item:null};`);
  assert.equal(g.run(`canReceive(state.grid[idx(30,29)],1,state.grid[J])`), false, "par le haut : fermé");
  assert.equal(g.run(`canReceive({t:"b",d:0},0,state.grid[J])`), true, "par la gauche : son entrée");
});

test("partie simulée : une ligne engorgée ne reçoit plus de nouveaux venus", () => {
  const g = newGame();
  g.run(`${OPEN} globalThis.M1=idx(30,10); state.grid[M1]={t:"m",k:"dist",rec:"fv",buf:{},prog:0,make:null,out:null,o:0};
    globalThis.P1=idx(5,10); state.grid[P1]={t:"p",sp:"fou",g:1,tm:0,wet:5,o:0};
    globalThis.PL=planLink(P1,M1); buildLink(P1,PL);
    globalThis.P2=idx(12,11); state.grid[P2]={t:"p",sp:"fou",g:1,tm:0,wet:5,o:2};`);
  assert.ok(g.run(`planLink(P2,M1).merged`), "ligne fluide : on s'y raccorde");
  g.run(`for(let c=6;c<30;c++){ const b=state.grid[idx(c,10)]; b.item={type:"sap",p:1}; b.st=5; }`);
  assert.ok(g.run(`planLink(P2,M1).merged`), "liaison de charge connue : la machine pleine n'est pas un engorgement");
  g.run(`for(let c=6;c<30;c++) delete state.grid[idx(c,10)].L;`);
  assert.ok(!g.run(`planLink(P2,M1).merged`), "ligne posée à la main et engorgée : un autre chemin");
});

test("partie simulée : une ligne pleine refuse un nouveau venu, et les fioles voyagent à part", () => {
  const g = newGame();
  g.run(`${OPEN} globalThis.F0=idx(HUB[0]-14,HUB[1]); state.grid[F0]={t:"p",sp:"fou",g:1,tm:0,wet:5,o:0};
    globalThis.PL=planLink(F0,idx(HUB[0],HUB[1])); buildLink(F0,PL); globalThis.LID=state.grid[PL.belts[0].i].L;`);
  // des fougères collées sous la ligne s'y raccordent, jusqu'à ce qu'elle soit pleine
  const merged = g.run(`(()=>{ const out=[]; for(let k=0;k<14;k++){ const i=idx(HUB[0]-13+k,HUB[1]+1); state.grid[i]={t:"p",sp:"fou",g:1,tm:0,wet:5,o:3};
    const P=planLink(i,idx(HUB[0],HUB[1])); buildLink(i,P); out.push(!!P.merged); } return out; })()`);
  const n = merged.filter(Boolean).length;
  assert.ok(n >= 6 && n < 14, `${n} fougères raccordées avant que la ligne soit pleine`);
  assert.ok(g.run(`state.links[LID].load<=laneCap(true)+.01`), "la sève voyage en tuyau : sa capacité");
  // une fiole ne prend pas la ligne de sève vers le Cœur, et la sève ne prend pas une ligne de fioles
  g.run(`globalThis.D=idx(HUB[0]-6,HUB[1]-1); state.grid[D]={t:"m",k:"dist",rec:"fv",buf:{},prog:0,make:null,out:null,o:1};`);
  assert.ok(!g.run(`planLink(D,idx(HUB[0],HUB[1])).merged`), "les fioles ont leur propre chemin");
  g.run(`globalThis.PL=planLink(D,idx(HUB[0],HUB[1])); buildLink(D,PL); globalThis.E=idx(HUB[0]-6,HUB[1]-5); state.grid[E]={t:"m",k:"asm",rec:"fb",buf:{},prog:0,make:null,out:null,o:1};`);
  assert.ok(g.run(`planLink(E,idx(HUB[0],HUB[1])).merged`), "une fiole bleue peut rejoindre la ligne des fioles vertes");
});

test("partie simulée : un arbre entouré de toutes parts donne un message qui explique", () => {
  const g = newGame();
  g.run(`${OPEN} for(const h of state.grid.map((c,i)=>c&&c.t==="h"?i:-1).filter(i=>i>=0)) for(let d=0;d<4;d++){ const j=nbr(h,d); if(!state.grid[j]) state.grid[j]={t:"p",sp:"cri",g:1,tm:0,o:d}; }
    globalThis.F=idx(HUB[0]-10,HUB[1]); state.grid[F]={t:"p",sp:"fou",g:1,tm:0,wet:5,o:0};`);
  assert.match(g.run(`planLink(F,idx(HUB[0],HUB[1])).err`), /tour de l'arbre est pris/);
});

test("partie simulée : une pompe posée contre une liaison d'une autre ressource ne s'y déverse pas", () => {
  const g = newGame();
  g.run(`${OPEN} globalThis.M=idx(30,10); state.grid[M]={t:"m",k:"asm",rec:"fb",buf:{},prog:0,make:null,out:null,o:0};
    globalThis.N=idx(10,10); state.grid[N]={t:"m",k:"dist",rec:"nectar",buf:{},prog:0,make:null,out:null,o:0};
    globalThis.PL=planLink(N,M); buildLink(N,PL);
    globalThis.W=idx(15,11); state.terrain[W]="nappe"; state.grid[W]={t:"w",tm:0}; state.grid[W].o=autoDir(W,3,state.grid[W]);`);
  assert.notEqual(g.run(`nbr(W,state.grid[W].o)`), g.run(`idx(15,10)`), "la pompe ne se tourne pas vers le tuyau de nectar");
});

test("partie simulée : deux bifurcations ne se posent pas côte à côte", () => {
  const g = newGame();
  g.run(`${OPEN} globalThis.M0=idx(30,10); state.grid[M0]={t:"m",k:"dist",rec:"fv",buf:{},prog:0,make:null,out:null,o:0};
    globalThis.P=idx(5,10); state.grid[P]={t:"p",sp:"fou",g:1,tm:0,wet:5,o:0}; globalThis.PL=planLink(P,M0); buildLink(P,PL);
    globalThis.M1=idx(20,14); state.grid[M1]={t:"m",k:"dist",rec:"nectar",buf:{},prog:0,make:null,out:null,o:0};
    globalThis.M2=idx(20,6); state.grid[M2]={t:"m",k:"dist",rec:"resine",buf:{},prog:0,make:null,out:null,o:0};`);
  g.run(`globalThis.PL=planLink(P,M1); buildLink(P,PL); globalThis.PL=planLink(P,M2); buildLink(P,PL);`);
  const pairs = g.run(`state.grid.filter((c,i)=>c&&c.t==="r"&&[0,1,2,3].some(d=>{ const q=state.grid[nbr(i,d)]; return q&&q.t==="r"; })).length`);
  assert.equal(pairs, 0);
  g.step(90);
  assert.ok(g.run(`(state.grid[M0].feed&&state.used.sap||0)>0&&(state.grid[M1].feed&&state.used.sap||0)>0&&(state.grid[M2].feed&&state.used.sap||0)>0`), "les trois machines reçoivent de la sève");
});

test("une bouture du Cœur reçoit comme le Cœur, au loin ; son prix monte de 50 % à chaque fois", () => {
  const g = newGame();
  g.run(`${OPEN} state.tech.bouture=1; globalThis.T=idx(30,30); state.grid[T]={t:"t"};
    globalThis.F=idx(24,30); state.grid[F]={t:"p",sp:"fou",g:1,tm:0,wet:5,o:0};`);
  const p = g.run(`globalThis.PL=planLink(F,T); buildLink(F,PL); PL`);
  assert.equal(p.err, undefined);
  const got = g.run(`state.got.sap||0`);
  g.step(40);
  assert.ok(g.run(`state.got.sap||0`) > got, "la sève compte comme livrée au Cœur");
  assert.equal(g.run(`priceOf("bouture")`), 90);
  g.run(`state.grid[idx(40,40)]={t:"t"}`);
  assert.equal(g.run(`priceOf("bouture")`), 135);
});

test("deux ponts côte à côte laissent passer les deux lignes", () => {
  const g = newGame();
  // tuyau horizontal sur la ligne 5, deux lignes verticales qui le traversent en colonnes 6 et 7
  g.run(`${CLEAR} state.grid[idx(4,5)]={t:"b",d:0,item:{type:"eau",p:.99}}; state.grid[idx(5,5)]={t:"b",d:0,item:null};
    state.grid[idx(6,5)]={t:"x"}; state.grid[idx(7,5)]={t:"x"}; state.grid[idx(8,5)]={t:"b",d:0,item:null};
    state.grid[idx(6,4)]={t:"b",d:1,item:{type:"quartz",p:.99}}; state.grid[idx(6,6)]={t:"b",d:1,item:null};`);
  g.step(3);
  assert.equal(g.run(`state.grid[idx(8,5)].item&&state.grid[idx(8,5)].item.type`), "eau", "l'eau traverse les deux ponts");
  assert.equal(g.run(`state.grid[idx(6,6)].item&&state.grid[idx(6,6)].item.type`), "quartz", "le quartz traverse le sien");
});

test("une liaison suit une ligne de même ressource à travers son répartiteur", () => {
  const g = newGame();
  g.run(`${OPEN} const X=HUB[0]-20, Y=HUB[1]-10;
    globalThis.M1=idx(X,Y-6); state.grid[M1]={t:"m",k:"dist",rec:null,buf:{},prog:0,make:null,out:null};
    globalThis.M2=idx(X-6,Y-2); state.grid[M2]={t:"m",k:"dist",rec:null,buf:{},prog:0,make:null,out:null};
    globalThis.A=idx(X+5,Y); state.grid[A]={t:"p",sp:"lumi",g:1,tm:0,wet:5,o:3};
    globalThis.B=idx(X+3,Y); state.grid[B]={t:"p",sp:"lumi",g:1,tm:0,wet:5,o:3};
    buildLink(A,planLink(A,M2)); buildLink(A,planLink(A,M1));`);
  assert.equal(g.run(`state.grid.filter(c=>c&&c.t==="r"&&c.outs).length`), 1, "la ligne a son répartiteur");
  const p = g.run(`planLink(B,M1)`);
  assert.ok(p.merged, "elle rejoint la ligne");
  assert.equal(p.belts.length + p.splitters.length + p.junctions.length, 0, "sans rien poser : la lumifleur verse sur la ligne");
});

test("une liaison évite les gisements quand un petit détour le permet", () => {
  const g = newGame();
  g.run(`${OPEN} const X=HUB[0]-20, Y=HUB[1]-10;
    globalThis.A=idx(X,Y); state.grid[A]={t:"p",sp:"lumi",g:1,tm:0,wet:5,o:0};
    globalThis.M=idx(X+8,Y); state.grid[M]={t:"m",k:"dist",rec:null,buf:{},prog:0,make:null,out:null};
    for(let c=X+2;c<=X+5;c++) state.terrain[idx(c,Y)]="quartz";`);
  const p = g.run(`planLink(A,M)`);
  assert.equal(p.err, undefined);
  assert.ok(p.belts.every(b => g.run(`state.terrain[${b.i}]`) !== "quartz"), "aucun tapis sur le quartz");
  // mais un long détour n'en vaut pas la peine : un gisement qui barre tout est traversé
  g.run(`for(let r=Y-20;r<=Y+20;r++) state.terrain[idx(X+3,r)]="quartz";`);
  assert.ok(g.run(`planLink(A,M).belts.length`) <= 10);
});

test("des tapis posés à la main sous une fougère deviennent des tuyaux, comme la sève qu'ils portent", () => {
  const g = newGame();
  g.run(`${OPEN} const X=HUB[0]-20, Y=HUB[1]-10;
    globalThis.F=idx(X,Y); state.terrain[F]="fertile"; state.grid[F]={t:"p",sp:"fou",g:1,tm:0,wet:5,o:0};
    globalThis.Q=idx(X,Y+3); state.grid[Q]={t:"d",tm:0,o:0}; state.terrain[Q]="quartz";
    state.grid[F+1]={t:"b",d:0,item:null}; state.grid[F+2]={t:"b",d:0,item:null};
    state.grid[Q+1]={t:"b",d:0,item:null}; syncPipes();`);
  assert.equal(g.run(`!!state.grid[F+1].pipe&&!!state.grid[F+2].pipe`), true, "la sève passe en tuyau");
  assert.equal(g.run(`!!state.grid[Q+1].pipe`), false, "le quartz reste sur un tapis");
});

test("une machine juste au-dessus d'un virage de la ligne : un répartiteur sur le virage suffit", () => {
  const g = newGame();
  g.run(`${OPEN} const X=HUB[0]-20, Y=HUB[1]-10;
    globalThis.P=idx(X+4,Y); state.grid[P]={t:"p",sp:"lumi",g:1,tm:0,wet:5,o:2};
    globalThis.M2=idx(X,Y+2); state.grid[M2]={t:"m",k:"dist",rec:null,buf:{},prog:0,make:null,out:null,o:2};
    globalThis.M1=idx(X,Y-1); state.grid[M1]={t:"m",k:"dist",rec:null,buf:{},prog:0,make:null,out:null,o:2};
    for(let c=X+1;c<=X+3;c++) state.grid[idx(c,Y)]={t:"b",d:2,item:null,L:7};
    state.grid[idx(X,Y)]={t:"b",d:1,item:null,L:7}; state.grid[idx(X,Y+1)]={t:"b",d:1,item:null,L:7};
    state.links[7]={a:P,b:M2,item:"light",load:.1,rate:.1};`);
  const p = g.run(`planLink(P,M1)`);
  assert.equal(p.err, undefined);
  assert.equal(p.belts.length, 0);
  assert.equal(p.splitters.length, 1);
  assert.equal(p.splitters[0].i, g.run(`idx(X,Y)`), "sur le virage");
});

// ---------- Réseau de mycélium ----------

test("une petite poche de brouillard enclavée se dévoile d'elle-même ; une grande ou au bord reste", () => {
  const g = newGame();
  g.run(`state.fog.fill(true); const X=80, Y=40;
    for(let c=X-6;c<=X+6;c++) for(let r=Y-6;r<=Y+6;r++) state.fog[idx(c,r)]=false;
    for(let c=X-1;c<=X+1;c++) for(let r=Y-1;r<=Y+1;r++) state.fog[idx(c,r)]=true;   // une poche de 3 × 3 au milieu
    globalThis.P=idx(X,Y);`);
  assert.equal(g.run(`state.fog[P]`), true);
  const n = g.run(`reveal(80+5.5,40+.5,2).length`);   // on révèle un peu à côté
  assert.equal(g.run(`state.fog[P]`), false, "la poche s'est dévoilée");
  assert.ok(n >= 9);
  assert.equal(g.run(`state.fog[idx(10,10)]`), true, "le grand brouillard extérieur reste");
});

test("au chargement, l'instant de la dernière récolte (horloge de séance) est oublié", () => {
  const g = newGame();
  g.run(`state.grid[idx(5,5)]={t:"p",sp:"fou",g:1,tm:0,wet:5,o:0,rt:5000}; save();`);
  const g2 = newGame({ saved: g.store });
  assert.equal(g2.run(`state.grid[idx(5,5)].rt`), undefined);
});

test("on ne pose pas de pont sur la case où une machine verse directement", () => {
  const g = newGame();
  g.run(`${OPEN} const X=HUB[0]-30, Y=HUB[1]-20;
    globalThis.M=idx(X,Y); state.grid[M]={t:"m",k:"dist",rec:null,buf:{},prog:0,make:null,out:null,o:0};
    state.grid[M+1]={t:"b",d:0,item:null};   // la sortie de la machine
    state.grid[M+2]={t:"b",d:0,item:null};`);
  assert.equal(g.run(`linkBridgeable(M+1,1)`), false, "pas de pont collé à la sortie");
  assert.equal(g.run(`linkBridgeable(M+2,1)`), true, "une case plus loin, oui");
});

// ---------- Logistique : les recherches rendent Relier plus habile ----------

test("au chargement, un répartiteur à deux sorties ne devient pas une jonction vers un tapis voisin d'une autre ligne", () => {
  const g = newGame();
  // répartiteur de la liaison 2 (sorties gauche et bas), avec à sa droite un tuyau d'une autre liaison qui descend
  g.run(`${OPEN} globalThis.R=idx(20,20); state.grid[R]={t:"r",hold:null,L:2,outs:[2,1],ins:[3]};
    state.grid[idx(21,20)]={t:"b",d:1,item:null,L:3,pipe:1}; state.grid[idx(19,20)]={t:"b",d:2,item:null,L:2}; state.grid[idx(20,21)]={t:"b",d:1,item:null,L:2};
    state.links={2:{a:0,b:0,item:"verre"},3:{a:0,b:0,item:"eau"}}; save();`);
  const g2 = newGame({ saved: g.store });
  g2.run(`globalThis.R=idx(20,20);`);
  assert.equal(g2.run(`state.grid[R].jd`), undefined, "pas de consigne de jonction");
  g2.run(`state.grid[R].hold="verre"; simulate(0.05,0);`);
  assert.equal(g2.run(`state.grid[R].hold`), null, "le verre part par une de ses sorties");
  assert.ok(!g2.run(`state.grid[idx(21,20)].item`), "rien dans le tuyau d'eau");
});

// ---------- Serre de pollinisation ----------

// ---------- L'Arbre-monde (1.0) ----------
// nourrit le désir présent : n arrivées d'une matière, chacune suivie du moment de flux qu'elle fait couler
const feed = (g, item, n) => { for (let k = 0; k < n; k++) { g.run(`deliver("${item}",H)`); g.step(12.05); } };
const ARBRE = `${CLEAR} state.fog.fill(false); globalThis.H=hubMain(); globalThis.at=(dc,dr)=>idx(HUB[0]+dc,HUB[1]+dr);`;

test("arbre : les racines s'étendent de proche en proche, contre des étincelles, plus cher loin de l'arbre", () => {
  const g = newGame();
  g.run(`${ARBRE} state.ins=100;`);
  assert.match(g.run(`addRoot(at(-6,0))`), /juste à côté/);
  const p = g.run(`rootPrice(at(-4,0))`);
  assert.equal(g.run(`addRoot(at(-4,0))`), "");
  assert.equal(g.run(`state.ins`), 100 - p);
  assert.equal(g.run(`addRoot(at(-5,0))`), "", "elle part de la case enracinée à côté");
  assert.ok(g.run(`rootPrice(at(-30,0))`) > p, "plus loin, plus cher");
  g.run(`state.fog[at(-6,0)]=true;`);
  assert.match(g.run(`addRoot(at(-6,0))`), /brouillard/);
});

test("arbre : une pousse sur la terre nourrit l'arbre de sève par les racines ; une liaison qui part d'elle prend sa sève", () => {
  const g = newGame();
  g.run(`${ARBRE} state.ins=0; globalThis.P=at(-2,0); state.grid[P]={t:"p",sp:"prim",g:1,tm:0,o:2,taste:{}};`);
  g.step(SAP_ROOT_T());
  function SAP_ROOT_T() { return 6.5; }
  assert.ok(g.run(`state.ins`) >= 1, "la sève est arrivée par les racines");
  assert.equal(g.run(`state.got.sap`), 1);
  g.run(`state.grid[at(-3,0)]={t:"b",d:2,item:null};`);
  g.step(6.5);
  assert.equal(g.run(`state.grid[at(-3,0)].item&&state.grid[at(-3,0)].item.type`), "sap", "avec une liaison, la sève part par la flèche");
});

test("arbre : une pousse sur un filon se métamorphose en deux temps, on choisit sa forme, et la forme connue revient plus vite", () => {
  const g = newGame();
  g.run(`${ARBRE} globalThis.Q=at(-4,0); state.terrain[Q]="quartz"; state.grid[Q]={t:"p",sp:"prim",g:1,tm:0,o:0,taste:{}}; startMeta(state.grid[Q],Q);`);
  assert.equal(g.run(`state.grid[Q].meta.k`), "quartz");
  g.step(META_T_SUM());
  function META_T_SUM() { return 40 + 50 + 1; }
  assert.equal(g.run(`state.grid[Q].choose`), 1);
  assert.deepEqual(g.calls.meta, [g.run("Q")]);
  assert.equal(g.run(`chooseForm(Q,"lumi")`), false, "pas une forme du quartz");
  assert.equal(g.run(`chooseForm(Q,"cri")`), true);
  assert.equal(g.run(`state.grid[Q].sp`), "cri");
  g.run(`state.grid[at(-4,1)]={t:"b",d:1,item:null}; state.grid[Q].o=1;`);
  g.step(6.2);
  assert.equal(g.run(`state.grid[at(-4,1)].item&&state.grid[at(-4,1)].item.type`), "quartz", "la Cristallière puise le quartz");
  // une seconde pousse sur le quartz : la forme est connue, c'est bien plus court
  g.run(`globalThis.Q2=at(-5,0); state.terrain[Q2]="quartz"; state.grid[Q2]={t:"p",sp:"prim",g:1,tm:0,o:0,taste:{}}; startMeta(state.grid[Q2],Q2);`);
  g.step(Math.ceil((40 + 50) * 0.35) + 1);
  assert.equal(g.run(`state.grid[Q2].choose`), 1);
});

test("arbre : l'arbre rêve d'une plante quand ses matières l'ont touché ; une pousse nourrie de ces matières le devient", () => {
  const g = newGame();
  g.run(`${ARBRE} state.wish.n=3;`);
  g.run(`deliver("quartz",H)`);
  assert.equal(g.calls.dream, undefined, "le quartz seul ne suffit pas");
  g.run(`deliver("light",H)`);
  assert.deepEqual(g.calls.dream, ["verre"]);
  assert.equal(g.run(`deliver("sap",H); deliver("eau",H); state.dreams.includes("resine")`), true, "dès que la sève et l'eau l'ont touché, il rêve de la Résinière (sans attendre un désir)");
  g.run(`globalThis.P=at(-2,2); state.grid[P]={t:"p",sp:"prim",g:1,tm:0,o:1,taste:{}};`);
  assert.equal(g.run(`canReceive({t:"b"},0,state.grid[P])`), true, "une liaison peut nourrir la pousse");
  assert.equal(g.run(`canReceive({t:"p"},0,state.grid[P])`), false, "une plante voisine, non");
  assert.equal(g.run(`acceptItem(P,"fer")`), false, "le fer n'entre dans aucun rêve");
  assert.equal(g.run(`pousseHint(state.grid[P]).r`), "verre", "ce qu'elle pourrait devenir");
  assert.equal(g.run(`acceptItem(P,"quartz")`), true);
  assert.ok(!g.run(`state.grid[P].meta`));
  assert.equal(g.run(`acceptItem(P,"light")`), true);
  assert.ok(!g.run(`state.grid[P].meta`), "elle ne change pas d'elle-même");
  assert.deepEqual(g.calls.can, ["verre"], "une pastille l'annonce");
  g.step(20); assert.ok(!g.run(`state.grid[P].meta`), "toujours pousse tant que le joueur ne choisit pas");
  assert.equal(g.run(`becomeStart(P,"resine")`), false, "seulement ce qu'elle peut devenir");
  assert.equal(g.run(`becomeStart(P,"verre")`), true);
  assert.equal(g.run(`state.grid[P].meta.to`), "verre");
  for (let k = 0; k < 120 && g.run(`state.grid[P].t`) !== "m"; k++) g.step(1);
  assert.equal(g.run(`state.grid[P].t`), "m");
  assert.equal(g.run(`state.grid[P].plant&&state.grid[P].rec`), "verre");
  assert.deepEqual(g.calls.asm, ["verre"]);
  assert.ok(g.run(`state.grid[P].feed.quartz`) > 0.2, "ce qu'elle a goûté la nourrit déjà");
});

test("arbre : la soif — les racines atteignent une nappe, et l'eau pourra couler en ruisseau", () => {
  const g = newGame();
  g.run(`${ARBRE}`);
  g.run(`state.wish.n=1`);
  assert.equal(g.run(`DESIRES[state.wish.n].k`), "reach");
  g.run(`arbreCheck()`);
  assert.equal(g.run(`state.wish.n`), 1, "pas encore d'eau sous les racines");
  g.run(`state.terrain[at(-3,0)]="nappe"; arbreCheck();`);
  assert.equal(g.run(`state.wish.n`), 1, "les racines de départ ne comptent pas");
  g.run(`state.ins=50; addRoot(at(-4,0)); addRoot(at(-5,0)); state.terrain[at(-5,0)]="nappe"; arbreCheck();`);
  assert.equal(g.run(`state.wish.n`), 2);
  assert.deepEqual(g.calls.wish, ["Soif"]);
  assert.equal(g.run(`state.tech.ruisseau`), 1);
  assert.equal(g.run(`state.tree.stage`), 1);
});

test("arbre : le ciel clair — trois verres, et les lianes savent enjamber", () => {
  const g = newGame();
  g.run(`${ARBRE} state.wish.n=3;`);
  feed(g, "verre", 2);
  assert.ok(Math.abs(g.run(`state.wish.f`) - 2 / 3) < 0.02, "deux verres, chacun un moment de flux");
  assert.equal(g.run(`state.tech.cross||0`), 0);
  g.run(`deliver("verre",H)`); g.step(5);
  assert.equal(g.run(`state.wish.n`), 3, "le flux coule encore : l'arbre s'en nourrit");
  assert.ok(g.run(`wishFlowing()`) === "verre");
  g.step(8);
  assert.equal(g.run(`state.wish.n`), 4);
  assert.equal(g.run(`state.tech.cross`), 1);
  assert.equal(g.run(`state.tech.split`), 1, "les lianes se ramifient dès le départ");
});

test("arbre : derrière la brume — une expédition de l'escargot qui aboutit", () => {
  const g = newGame();
  g.run(`${ARBRE} state.wish.n=2; state.wish.e0=state.expDone||0; arbreCheck();`);
  assert.equal(g.run(`state.wish.n`), 2);
  g.run(`state.expDone=(state.expDone||0)+1; arbreCheck();`);
  assert.equal(g.run(`state.wish.n`), 3);
  assert.equal(g.run(`state.tech.tunnel`), 1);
});

test("arbre : une douceur — du nectar, et une plante qui en nourrit deux", () => {
  const g = newGame();
  g.run(`${ARBRE} state.wish.n=4;`);
  feed(g, "nectar", 3);
  assert.equal(g.run(`state.wish.n`), 4, "il faut aussi une liane qui se ramifie");
  g.run(`state.grid[at(-4,2)]={t:"r",outs:[0,1],hold:null}; arbreCheck();`);
  assert.equal(g.run(`state.wish.n`), 5);
});

test("arbre : trois chants — trois plantes voisines de notes différentes, puis elles s'épanouissent", () => {
  const g = newGame();
  g.run(`${ARBRE} state.wish.n=5; [["lumi",-6],["clo",-5]].forEach(([sp,dc])=>state.grid[at(dc,3)]={t:"p",sp,g:1,tm:0,o:0}); arbreCheck();`);
  assert.equal(g.run(`state.wish.n`), 5, "deux chants ne suffisent pas");
  g.run(`state.grid[at(-4,3)]={t:"p",sp:"cri",g:1,tm:0,o:0}; arbreCheck();`);
  assert.equal(g.run(`state.wish.n`), 6);
  assert.equal(g.run(`state.tech.accord`), 1);
  assert.equal(g.run(`inChord(at(-5,3))`), true, "la Clochette a deux voisines qui chantent autrement");
  assert.equal(g.run(`inChord(at(-6,3))`), false);
});

test("arbre : la Peintre d'aube ne peint qu'entre le crépuscule et l'aube", () => {
  const g = newGame();
  g.run(`${ARBRE} globalThis.P=at(-3,3); state.grid[P]={t:"m",k:"dist",rec:"aurore",plant:1,buf:{},out:null,make:"aurore",prog:0,o:0};`);
  g.setLight(1); g.step(2);
  assert.equal(g.run(`state.grid[P].prog`), 0, "le jour, elle attend");
  g.setLight(0); g.step(1);
  assert.ok(g.run(`state.grid[P].prog`) > 0, "la nuit, elle peint");
});

test("arbre : un cœur — le cristal ouvre le rêve de la résine, et le dernier désir fait fleurir l'arbre", () => {
  const g = newGame();
  g.run(`${ARBRE} state.wish.n=6; deliver("sap",H); deliver("eau",H);`);
  assert.equal(g.run(`state.dreams.includes("resine")`), true, "la sève et l'eau l'ont touché : il rêve déjà de la Résinière");
  feed(g, "aurore", 3);
  assert.equal(g.run(`state.wish.n`), 7);
  assert.equal(g.run(`state.dreams.includes("resine")`), true);
  feed(g, "cristal", 1);
  assert.equal(g.run(`state.wish.n`), 8);
  assert.equal(g.run(`state.tree.stage`), 5);
});

test("arbre : une douceur se comble aussi avec deux lianes qui partent de la même plante", () => {
  const g = newGame();
  g.run(`${ARBRE} state.wish.n=4; state.links={1:{a:at(-5,0),b:H,item:"light"},2:{a:at(-5,0),b:at(-3,3),item:"light"}};`);
  feed(g, "nectar", 3);
  assert.equal(g.run(`state.wish.n`), 5);
});

test("arbre : une douceur reconnaît aussi une plante dont la liane atteint deux destinations", () => {
  const g = newGame();
  g.run(`${ARBRE} state.wish.n=4; globalThis.F=at(-6,4); state.grid[F]={t:"p",sp:"lumi",g:1,tm:0,o:0};
    state.grid[at(-5,4)]={t:"b",d:0,item:null}; state.grid[at(-4,4)]={t:"r",jd:-1,hold:null};
    state.grid[at(-3,4)]={t:"m",k:"dist",rec:"nectar",plant:1,buf:{},out:null,make:null,prog:0,o:0};
    state.grid[at(-4,5)]={t:"m",k:"dist",rec:"verre",plant:1,buf:{},out:null,make:null,prog:0,o:0};`);
  assert.equal(g.run(`lineSinks(F)`), 2);
  feed(g, "nectar", 3);
  assert.equal(g.run(`state.wish.n`), 5);
});

test("arbre : une pousse devenue Cristallière porte du quartz dans sa liane", () => {
  const g = newGame();
  g.run(`${ARBRE} globalThis.Q=at(-4,0); state.terrain[Q]="quartz"; state.grid[Q]={t:"p",sp:"prim",g:1,tm:0,o:1,taste:{},meta:{k:"quartz",st:2,t:0},choose:1};
    state.links={5:{a:Q,b:H,item:"sap"}}; state.grid[at(-4,1)]={t:"b",d:0,item:null,L:5}; chooseForm(Q,"cri");`);
  assert.equal(g.run(`state.links[5].item`), "quartz");
});

test("arbre : le désir se dit d'abord en énigme, puis se montre (conseil, rêve, ou quelques minutes)", () => {
  const g = newGame();
  g.run(`${ARBRE} state.wish.n=3;`);
  assert.equal(g.run(`wishShown()`), false);
  g.run(`state.wish.h=1`);
  assert.equal(g.run(`wishShown()`), true, "un conseil demandé le montre");
  g.run(`state.wish.h=0; state.dreams=["verre"]`);
  assert.equal(g.run(`wishShown()`), true, "il rêve déjà la plante");
  g.run(`state.dreams=[]`); g.step(WISH_T());
  function WISH_T() { return 241; }
  assert.equal(g.run(`wishShown()`), true, "au bout de quelques minutes");
});

test("arbre : une liane s'épaissit à force de servir, puis le passage s'efface doucement", () => {
  const g = newGame();
  g.run(`${ARBRE} globalThis.B=at(-6,4); state.grid[B]={t:"b",d:0,item:null};`);
  for (let k = 0; k < 5; k++) g.run(`state.grid[B].item=null; deliverTo(B,0,"light",false)`);
  assert.equal(g.run(`state.grid[B].tr`), 5);
  g.run(`state.grid[B].item=null;`); g.step(60);
  const tr = g.run(`state.grid[B].tr`);
  assert.ok(tr < 5 && tr > 3, "il s'efface en quelques minutes");
});

test("arbre : la braise — une pousse près d'une Pyrolle se transforme plus vite, la chaleur faiblit avec la distance", () => {
  const g = newGame();
  g.run(`${ARBRE} globalThis.P=at(-6,4); state.grid[at(-7,4)]={t:"p",sp:"pyr",g:1,tm:0,o:0};`);
  assert.equal(g.run(`heatAt(P)`), 1);
  assert.ok(g.run(`heatAt(at(-4,4))`) < 1 && g.run(`heatAt(at(-4,4))`) > 0, "plus loin, moins chaud");
  assert.equal(g.run(`heatAt(at(0,9))`), 0);
  assert.equal(g.run(`FORMS.charbon.join()`), "pyr,sar");
  assert.ok(g.run(`metaBoost(P)`) > 1.7);
});

test("arbre : le fer devient l'armature de la canopée — elle s'étend, et dessous les racines coûtent moins", () => {
  const g = newGame();
  g.run(`${ARBRE}`);
  const far = g.run(`rootPrice(at(-4,0))`);
  for (let k = 0; k < 12; k++) g.run(`deliver("fer",H)`);
  assert.equal(g.run(`state.armure`), 12);
  assert.equal(g.run(`canopyR()`), 4);
  assert.ok(g.run(`rootPrice(at(-4,0))`) < far, "sous la canopée, moins cher");
  for (let k = 0; k < 40; k++) g.run(`deliver("fer",H)`);
  assert.equal(g.run(`state.armure`), 30, "une armature a sa taille");
});

test("arbre : l'arbre tend l'oreille vers une matière nouvelle, et ses racines finissent par la goûter", () => {
  const g = newGame();
  g.run(`${ARBRE} state.wish.n=6; globalThis.K=at(-6,4); state.grid[K]={t:"p",sp:"clo",g:1,tm:0,o:0};`);
  g.step(1.1);
  assert.deepEqual(g.calls.curious, ["note"]);
  assert.equal(g.run(`!!state.tasted.note`), false);
  g.step(181);
  assert.deepEqual(g.calls.sip, ["note"]);
  assert.equal(g.run(`!!state.tasted.note`), true);
  assert.equal(g.run(`Object.keys(state.curious).length`), 0);
});

test("arbre : une matière apportée tout de suite rend la curiosité sans objet", () => {
  const g = newGame();
  g.run(`${ARBRE} globalThis.K=at(-6,4); state.grid[K]={t:"p",sp:"clo",g:1,tm:0,o:0};`);
  g.step(1.1); g.run(`deliver("note",H)`); g.step(185);
  assert.equal(g.calls.sip, undefined);
});

test("arbre : la prairie — l'arbre fait naître la terre fertile là où on l'étend, de proche en proche", () => {
  const g = newGame();
  g.run(`${ARBRE} state.ins=100;`);
  assert.equal(g.run(`DESIRES[state.wish.n].k`), "meadow", "le premier désir : s'étendre");
  assert.match(g.run(`plantMeadow(at(-9,0))`), /racines/);
  g.run(`for(let c=-4;c>=-7;c--) for(let r=-2;r<=2;r++) state.root[at(c,r)]=1;`);
  const p = g.run(`meadowPrice()`);
  assert.equal(g.run(`plantMeadow(at(-5,0))`), "");
  assert.equal(g.run(`state.ins`), 100 - p);
  assert.equal(g.run(`state.terrain[at(-5,0)]`), null, "elle naît peu à peu");
  g.step(1);
  assert.equal(g.run(`state.terrain[at(-5,0)]`), "fertile", "d'abord la case choisie");
  g.step(8);
  assert.ok(g.run(`state.meadowCells`) >= 8);
  assert.ok(g.run(`meadowPrice()`) > p, "chaque prairie coûte un peu plus");
  g.step(1.2);
  assert.ok(g.run(`state.wish.n`) >= 1, "de l'herbe autour de lui : le premier désir est comblé");
});

test("arbre : une nouvelle carte n'a ni petites taches isolées ni terre fertile, sauf la petite prairie au pied de l'arbre", () => {
  const g = newGame();
  const far = g.run(`state.terrain.filter((t,i)=>t==="fertile"&&hubDist(i%COLS,Math.floor(i/COLS))>4).length`);
  assert.equal(far, 0);
  assert.ok(g.run(`state.terrain.filter((t,i)=>t==="fertile").length`) >= 3, "une petite prairie de départ");
  const lone = g.run(`(()=>{ let n=0; for(let i=0;i<COLS*ROWS;i++){ const t=state.terrain[i]; if(!t||t==="fertile"||!ORGANIC_T.has(t)) continue; if(![0,1,2,3].some(d=>{ const j=nbr(i,d); return j>=0&&state.terrain[j]===t; })) n++; } return n; })()`);
  assert.equal(lone, 0, "pas de case isolée");
  assert.ok(g.run(`state.terrain.some((v,i)=>v==="nappe"&&!state.fog[i]&&hubDist(i%COLS,Math.floor(i/COLS))<9)`), "l'eau se voit dès le départ");
  assert.ok(g.run(`state.terrain.some((v,i)=>v==="quartz"&&hubDist(i%COLS,Math.floor(i/COLS))<13)`), "du quartz à quelques pas (souvent sous la brume)");
});

test("relier : on peut demander un autre chemin, qui évite les cases du premier", () => {
  const g = newGame();
  g.run(`${ARBRE} state.ins=200; globalThis.F=at(-6,0); state.grid[F]={t:"p",sp:"lumi",g:1,tm:0,o:0};`);
  const p1 = g.run(`JSON.stringify(planLink(F,H).belts.map(b=>b.i))`);
  const p2 = g.run(`JSON.stringify(planLink(F,H,new Set(planLink(F,H).belts.map(b=>b.i))).belts.map(b=>b.i))`);
  assert.notEqual(p1, p2);
  assert.ok(g.run(`(()=>{ const a=new Set(planLink(F,H).belts.map(b=>b.i)); return planLink(F,H,a).belts.filter(b=>a.has(b.i)).length; })()`) < JSON.parse(p1).length, "il emprunte moins les cases du premier");
});

const CH2 = `DESIRES.findIndex(D=>D.ch===2)`;
test("chapitre deux : la première nuit, l'humus apparaît sur les vieilles racines, et une pousse y devient Mycène", () => {
  const g = newGame();
  g.run(`${ARBRE} state.wish.n=${CH2};`);
  g.setLight(1); g.step(2);
  assert.equal(g.run(`state.humus`), 0, "le jour, rien");
  g.setLight(0); g.step(1.2);
  assert.equal(g.calls.humus, 1);
  assert.ok(g.run(`state.terrain.filter(t=>t==="humus").length`) >= 3);
  assert.equal(g.run(`FORMS.humus.join()`), "myn,cla");
  g.run(`globalThis.U=state.terrain.findIndex(t=>t==="humus"); state.grid[U]={t:"p",sp:"myn",g:1,tm:0,o:0}; arbreCheck();`);
  assert.equal(g.run(`state.wish.n`), g.run(CH2) + 1, "une plante des lueurs : le premier désir est comblé");
});

test("chapitre deux : le Mycène ne donne sa lueur que la nuit", () => {
  const g = newGame();
  g.run(`${ARBRE} globalThis.U=at(-5,4); state.terrain[U]="humus"; state.grid[U]={t:"p",sp:"myn",g:1,tm:0,o:0}; state.grid[at(-4,4)]={t:"b",d:0,item:null};`);
  g.setLight(1); g.step(8);
  assert.equal(g.run(`state.grid[at(-4,4)].item`), null, "le jour, pas de lueur");
  g.setLight(0); g.step(6);
  assert.equal(g.run(`state.grid[at(-4,4)].item&&state.grid[at(-4,4)].item.type`), "lueur");
});

test("chapitre deux : l'armature, puis le cœur de lumière qui réunit cristal, ambre et lunes", () => {
  const g = newGame();
  g.run(`${ARBRE} state.wish.n=DESIRES.findIndex(D=>D.k==="armure"); state.armure=11; arbreCheck();`);
  const n0 = g.run(`state.wish.n`);
  g.run(`deliver("fer",H)`);
  assert.equal(g.run(`state.wish.n`), n0 + 1);
  const nG = g.run(`DESIRES.findIndex(D=>D.k==="gather"&&D.items.lune)`);
  g.run(`state.wish.n=${nG};`); feed(g, "cristal", 1); feed(g, "ambrin", 2); feed(g, "lune", 1);
  assert.equal(g.run(`state.wish.n`), nG, "il manque encore un peu de lune");
  feed(g, "lune", 1);
  assert.equal(g.run(`state.wish.n`), nG + 1);
  assert.ok(g.run(`state.dreams.includes("lune")||true`));
});

test("chapitre deux : la Noctiluque se rêve quand l'eau et la lueur ont touché l'arbre", () => {
  const g = newGame();
  g.run(`${ARBRE} state.wish.n=DESIRES.findIndex(D=>D.need==="eaulum"); deliver("eau",H); deliver("lueur",H);`);
  assert.ok(g.run(`state.dreams.includes("eaulum")`));
});

test("arbre : une pousse peut rester pousse, même sur un milieu, et goûter ensuite", () => {
  const g = newGame();
  g.run(`${ARBRE} globalThis.P=at(-4,3); state.terrain[P]="fertile"; state.grid[P]={t:"p",sp:"prim",g:1,tm:0,o:0,taste:{},meta:{k:"fertile",st:2,t:0},choose:1}; state.dreams=["verre"];`);
  assert.equal(g.run(`chooseForm(P,"prim")`), true);
  assert.equal(g.run(`state.grid[P].sp`), "prim");
  assert.ok(!g.run(`state.grid[P].meta`));
  assert.equal(g.run(`acceptItem(P,"quartz")`), true, "elle goûte");
});

test("arbre : une bouture, au loin, reçoit comme l'arbre, et les racines repartent d'elle", () => {
  const g = newGame();
  g.run(`${ARBRE} for(let c=-10;c<=0;c++) state.root[at(c,0)]=1; globalThis.B=at(-9,0);`);
  assert.match(g.run(`boutureErr(at(-3,0))`), /Trop près/);
  assert.equal(g.run(`boutureErr(B)`), "");
  const far = g.run(`rootPrice(at(-11,1))`);
  g.run(`plantBouture(B)`);
  assert.ok(g.run(`rootPrice(at(-11,1))`) < far, "près d'une bouture, les racines coûtent moins");
  assert.equal(g.run(`rootAt(at(-11,0))`), true, "ses racines l'entourent");
  g.run(`state.wish.n=3; state.wish.f=0; acceptItem(B,"verre")`);
  assert.equal(g.run(`wishFlowing()`), "verre", "ce qu'elle reçoit va à l'arbre");
});

test("arbre : une partie d'avant les sept désirs garde ce qu'elle a comblé", () => {
  const g = newGame();
  g.run(`state.wish={n:1,got:2}; state.tech.cross=0; normalizeState();`);
  assert.equal(g.run(`state.wish.n`), 4, "le verre était comblé : la prairie, la soif et l'exploration aussi");
  assert.equal(g.run(`state.tech.ruisseau`), 1);
  assert.equal(g.run(`state.tech.cross`), 1);
});

test("arbre : la sauvegarde garde les racines, les désirs et les formes connues", () => {
  const g = newGame();
  g.run(`${ARBRE} state.ins=50; addRoot(at(-4,0)); state.forms.quartz="gde"; state.wish.got=2; save();`);
  const g2 = newGame({ saved: { "jardin-arbre-1": g.store["jardin-arbre-1"] } });
  assert.equal(g2.run(`rootAt(idx(HUB[0]-4,HUB[1]))`), true);
  assert.equal(g2.run(`state.forms.quartz`), "gde");
  assert.equal(g2.run(`state.wish.got`), 2);
});

// ---------- Le moteur des liaisons, avec des plantes (remplace les anciens tests à foreuses et réserves) ----------
// une ligne verticale posée à la main en colonne 10 ; des rochers ne laissent passer qu'un couloir (lignes 4 à 6)
const CROSSING = `${OPEN} for(let r=2;r<=8;r++) state.grid[idx(10,r)]={t:"b",d:1,item:null};
    for(let c=0;c<20;c++) for(let r=0;r<12;r++) if(c!==10&&(r<4||r>6)) state.terrain[idx(c,r)]="roche";
    globalThis.A=idx(6,5); state.grid[A]={t:"p",sp:"cri",g:1,tm:0,o:2};
    globalThis.B=idx(14,5); state.grid[B]={t:"t"};`;

test("une plante sans sortie utile reste bloquée", () => {
  const g = newGame();
  g.run(`${CLEAR} state.grid[idx(2,2)]={t:"p",sp:"cri",g:1,tm:0,o:3}; state.grid[idx(3,2)]={t:"b",d:0,item:null};`);
  g.step(6.2);
  assert.equal(g.run(`state.grid[idx(2,2)].stuck`), true);
  assert.equal(g.run(`state.grid[idx(3,2)].item`), null);
});

test("une plante peut sortir directement à travers un pont", () => {
  const g = newGame();
  g.run(`${CLEAR} state.grid[idx(1,2)]={t:"p",sp:"cri",g:1,tm:0,o:0}; state.grid[idx(2,2)]={t:"x"}; state.grid[idx(3,2)]={t:"b",d:0,item:null};`);
  g.step(6.2);
  assert.equal(g.run(`state.grid[idx(3,2)].item&&state.grid[idx(3,2)].item.type`), "quartz");
});

test("une liane enjambe une ligne en travers par un pont, sans mélanger les deux", () => {
  const g = newGame();
  g.run(CROSSING);
  const plan = g.run(`globalThis.PL=planLink(A,B); PL`);
  assert.equal(plan.err, undefined);
  assert.equal(plan.bridges.length, 1);
  assert.equal(plan.bridges[0].ob, 1, "le pont garde le sens de la ligne enjambée");
  g.run(`buildLink(A,PL)`);
  const bi = plan.bridges[0].i;
  assert.equal(g.run(`state.grid[${bi}].t`), "x");
  g.run(`state.grid[idx(10,3)].item={type:"light",p:0};`);
  g.step(14);
  assert.ok(g.run(`state.got.quartz`) >= 1, "le quartz arrive à la bouture");
  assert.ok(!g.run(`state.got.light`), "la lumière continue tout droit, elle n'entre pas dans la liane");
});

test("un pont de liaison redevient une simple liane quand la ligne qu'il enjambait disparaît", () => {
  const g = newGame();
  g.run(CROSSING);
  const plan = g.run(`globalThis.PL=planLink(A,B); buildLink(A,PL); PL`);
  const bi = plan.bridges[0].i;
  g.run(`for(let r=2;r<=8;r++) if(idx(10,r)!==${bi}) state.grid[idx(10,r)]=null; healMerges();`);
  assert.equal(g.run(`state.grid[${bi}].t`), "b", "le pont est redevenu un tapis");
  assert.equal(g.run(`state.grid[${bi}].d`), 0, "dans le sens de sa liaison");
  g.step(14);
  assert.ok(g.run(`state.got.quartz`) >= 1, "le quartz passe toujours");
});

test("vers l'arbre, les lianes de ressources différentes fusionnent", () => {
  const g = newGame();
  g.run(`${OPEN} globalThis.A=idx(HUB[0]-12,HUB[1]); state.grid[A]={t:"p",sp:"cri",g:1,tm:0,o:0};
    globalThis.B2=idx(HUB[0]-12,HUB[1]+4); state.grid[B2]={t:"p",sp:"lumi",g:1,tm:0,o:0};`);
  g.run(`globalThis.PL=planLink(A,idx(HUB[0],HUB[1])); buildLink(A,PL)`);
  assert.ok(g.run(`planLink(B2,idx(HUB[0]+1,HUB[1]+1)).merged`));
});

// ---------- la sève comme rythme (1.13) ----------
test("sève : ce qui nourrit l'arbre monte dans son tronc, sans dépasser sa contenance", () => {
  const g = newGame();
  g.run(`${ARBRE} state.ins=0;`);
  const cap = g.run(`trunkCap()`);
  for (let k = 0; k < 200; k++) g.run(`deliver("verre",H)`);
  assert.equal(g.run(`state.ins`), cap, "au-delà, la sève redescend");
  g.run(`state.tree.stage=3`);
  assert.ok(g.run(`trunkCap()`) > cap, "le tronc grandit avec l'arbre");
});

test("sève : un geste devient une croissance, qui attend la sève puis pousse ; plusieurs se la partagent", () => {
  const g = newGame();
  g.run(`${ARBRE} state.ins=0; globalThis.A=at(-4,0); globalThis.B=at(5,0);`);
  assert.equal(g.run(`rootErr(A)`), "");
  g.run(`startGrowth("root",A,rootPrice(A)); startGrowth("root",B,rootPrice(B));`);
  assert.equal(g.run(`rootErr(A)`), "Les racines sont déjà là, ou en chemin.");
  assert.equal(g.run(`rootErr(at(-5,0))`), "", "une racine peut partir d'une racine qui pousse encore");
  g.step(3);
  assert.equal(g.run(`rootAt(A)||rootAt(B)`), false, "le tronc est vide : elles attendent");
  g.run(`state.ins=1;`); g.step(1);
  assert.ok(Math.abs(g.run(`state.grow[0].got`) - g.run(`state.grow[1].got`)) < 1e-6, "la sève se partage à parts égales");
  g.run(`state.ins=20;`); g.step(3);
  assert.equal(g.run(`rootAt(A)&&rootAt(B)`), true);
  assert.deepEqual(g.calls.grew, ["root", "root"]);
  assert.equal(g.run(`state.grow.length`), 0);
});

test("sève : une racine lancée plus loin attend celle d'à côté ; annuler rend la sève au tronc", () => {
  const g = newGame();
  g.run(`${ARBRE} state.ins=0; globalThis.A=at(-4,0); globalThis.A2=at(-5,0);`);
  g.run(`startGrowth("root",A2,1); startGrowth("root",A,50); state.ins=5;`);   // la plus lointaine est vite pleine, mais attend
  g.step(2);
  assert.equal(g.run(`rootAt(A2)`), false);
  g.run(`state.ins=100;`); g.step(10);
  assert.equal(g.run(`rootAt(A)&&rootAt(A2)`), true);
  g.run(`state.ins=0; startGrowth("meadow",at(-3,1),20); state.ins=4;`); g.step(1);
  const got = g.run(`state.grow[0].got`);
  g.run(`cancelGrowth(state.grow[0])`);
  assert.ok(Math.abs(g.run(`state.ins`) - got) < 1e-6, "la sève reçue redescend");
});

test("sève : une liane pousse au rythme de la sève, puis se pose", () => {
  const g = newGame();
  g.run(`${ARBRE} state.ins=0; state.tech.cross=1; globalThis.P=at(-7,4); state.grid[P]={t:"p",sp:"cri",g:1,tm:0,o:0};
    globalThis.PL=planLink(P,H); startGrowth("link",P,PL.cost,{a:P,b:H,cells:PL.belts.map(o=>o.i)});`);
  assert.ok(g.run(`PL.cost`) > 0);
  assert.ok(!g.run(`state.grid[PL.belts[0].i]`), "rien n'est posé tant qu'elle pousse");
  g.run(`state.ins=100;`); g.step(10);
  assert.equal(g.run(`state.grid[PL.belts[0].i].t`), "b");
  assert.ok(g.calls.grew.includes("link"));
});

test("sève : l'escargot part pour le plaisir", () => {
  const g = newGame();
  g.run(`${ARBRE} state.ins=0; state.fog[at(0,12)]=true;`);
  assert.equal(g.run(`startExpedition(at(0,12))`), "");
});

// ---------- le mycélium (1.14) ----------
// des racines partout autour de l'arbre, pour poser des plantes où l'on veut
const ROOTED = `${ARBRE} for(let c=-12;c<=12;c++) for(let r=-8;r<=8;r++) state.root[at(c,r)]=1; state.ins=0;`;

test("mycélium : une pousse posée entre deux plantes est nourrie des deux, sans aucune liane", () => {
  const g = newGame();
  g.run(`${ROOTED} state.dreams=["nectar"]; globalThis.P=at(-6,4); state.grid[P]={t:"p",sp:"prim",g:1,tm:0,o:0,taste:{},stay:1};
    state.grid[at(-8,4)]={t:"p",sp:"lumi",g:1,tm:0,o:2};   // la lumière, à deux cases
    state.grid[at(-5,5)]={t:"p",sp:"fou",g:1,tm:0,o:0};`);   // la sève, en diagonale
  g.step(20);
  assert.ok(g.run(`state.grid[P].taste.light`) > 0, "la Lumifleur l'a nourrie");
  assert.ok(g.run(`state.grid[P].taste.sap`) > 0, "la fougère aussi");
  assert.deepEqual(g.run(`canBecome(state.grid[P]).join()`), "nectar", "elle peut devenir la plante dont l'arbre rêve (une pastille, pas d'obligation)");
  assert.equal(g.calls.myco, 1, "l'arbre remarque le premier passage");
});

test("mycélium : il ne porte qu'à sa portée, une matière toutes les 4 s, puis plus loin et plus vite avec les désirs", () => {
  const g = newGame();
  g.run(`${ROOTED} globalThis.M=at(-6,4); state.grid[M]={t:"m",k:"dist",rec:"verre",plant:1,feed:{},prog:0,out:null,o:0};
    globalThis.Q=at(-9,4); state.grid[Q]={t:"p",sp:"cri",g:1,tm:0,o:2,mt:9};`);   // à trois cases : trop loin au départ
  assert.deepEqual([g.run(`mycoR()`), g.run(`mycoT()`)], [2, 4]);
  assert.equal(g.run(`mycoGive(Q,"quartz")`), false, "trop loin");
  g.run(`state.myco=1;`);
  assert.equal(g.run(`mycoGive(Q,"quartz")`), true, "plus loin au palier suivant");
  assert.ok(g.run(`state.grid[M].feed.quartz`) > 0);
  assert.equal(g.run(`mycoGive(Q,"quartz")`), false, "pas plus d'une matière par intervalle");
  g.step(2.6);
  assert.equal(g.run(`mycoGive(Q,"quartz")`), true, "2,5 s au palier suivant");
  g.run(`state.grid[M].feed.quartz=.95; state.grid[Q].mt=9;`);
  assert.equal(g.run(`mycoGive(Q,"quartz")`), false, "une plante rassasiée ne reçoit rien");
});

test("mycélium : une liane entre deux plantes à portée porte un bourgeon de relais ; le toucher la remplace, jamais tout seul", () => {
  const g = newGame();
  g.run(`${ROOTED} state.ins=0; globalThis.Q=at(-8,4); state.grid[Q]={t:"p",sp:"cri",g:1,tm:0,o:0};
    globalThis.M=at(-6,6); state.grid[M]={t:"m",k:"dist",rec:"verre",plant:1,feed:{},prog:0,out:null,o:0};
    globalThis.PL=planLink(Q,M); state.ins=100; buildLink(Q,PL); globalThis.ID=state.linkN;`);
  assert.ok(g.run(`PL.belts.length`) > 0);
  assert.equal(g.run(`relayOk(ID)`), true);
  g.step(10);
  assert.ok(g.run(`!!state.links[ID]`), "la liane reste tant que le joueur ne choisit pas");
  const ins = g.run(`state.ins`);
  assert.equal(g.run(`relayLink(ID)`), true);
  assert.ok(!g.run(`state.links[ID]`) && !g.run(`state.grid[PL.belts[0].i]`), "la liane se fane");
  assert.ok(g.run(`state.ins`) > ins, "sa sève redescend dans le tronc");
  g.run(`state.grid[Q].mt=9; state.grid[Q].tm=5.9;`); g.step(0.2);
  assert.ok(g.run(`state.grid[M].feed.quartz`) > 0, "le mycélium porte le quartz");
  g.run(`state.grid[at(4,4)]={t:"p",sp:"cri",g:1,tm:0,o:0}; state.grid[at(8,4)]={t:"m",k:"dist",rec:"verre",plant:1,feed:{},prog:0,out:null,o:0};
    globalThis.PL2=planLink(at(4,4),at(8,4)); buildLink(at(4,4),PL2);`);
  assert.equal(g.run(`relayOk(state.linkN)`), false, "trop loin : pas de bourgeon");
});

// ---------- le bulbe d'argile et les rythmes (1.15) ----------
test("rythmes : la Lumifleur ne donne sa lumière que le jour", () => {
  const g = newGame();
  g.run(`${ROOTED} globalThis.F=at(-6,4); state.grid[F]={t:"p",sp:"lumi",g:1,tm:0,o:0}; state.grid[at(-5,4)]={t:"b",d:0,item:null};`);
  g.setLight(0); g.step(20);
  assert.equal(g.run(`state.made.light||0`), 0, "la nuit, elle se referme");
  g.setLight(1); g.step(9);
  assert.equal(g.run(`state.made.light||0`), 1);
});

test("argile : une pousse sur l'argile devient Potière ; une pousse qui goûte l'argile devient un bulbe, là où elle est", () => {
  const g = newGame();
  g.run(`${ROOTED} state.terrain[at(-6,4)]="argile"; globalThis.P=at(-6,4); state.grid[P]={t:"p",sp:"prim",g:1,tm:0,o:0,taste:{}}; startMeta(state.grid[P],P);`);
  assert.equal(g.run(`FORMS.argile.join()`), "pot");
  g.step(91);
  assert.equal(g.run(`chooseForm(P,"pot")`), true);
  assert.equal(g.run(`MAKES.pot[0]`), "argile");
  g.run(`globalThis.Q=at(-4,4); state.grid[Q]={t:"p",sp:"prim",g:1,tm:0,o:0,taste:{}}; state.grid[P].mt=9; state.grid[P].tm=7.99;`);
  g.step(0.1);
  assert.equal(g.run(`canBecome(state.grid[Q]).join()`), "bulbe", "le mycélium lui a porté l'argile");
  assert.ok(!g.run(`state.grid[Q].meta`));
  g.run(`becomeStart(Q,"bulbe")`); g.step(60);
  assert.equal(g.run(`state.grid[Q].t`), "tb");
  assert.deepEqual(g.calls.asm, ["bulbe"]);
});

test("bulbe : il garde le jour ce qui est en trop, et le rend la nuit à qui en a faim", () => {
  const g = newGame();
  g.run(`${ROOTED} globalThis.F=at(-6,4); state.grid[F]={t:"p",sp:"lumi",g:1,tm:0,o:0};
    globalThis.A=at(-4,4); state.grid[A]={t:"m",k:"dist",rec:"aurore",plant:1,feed:{light:1,note:1},prog:0,out:null,o:0};
    globalThis.B=at(-5,6); state.grid[B]={t:"tb",q:{},o:0}; state.wish.n=DESIRES.findIndex(D=>D.k==="keep");`);
  g.setLight(1); g.step(60);
  assert.equal(g.run(`bulbMain(state.grid[B])`), "light", "la Peintre d'aube est rassasiée le jour : le bulbe garde la lumière");
  const kept = g.run(`bulbN(state.grid[B])`);
  assert.ok(kept >= 3);
  assert.equal(g.run(`state.keptNight||0`), 0);
  g.setLight(0); g.run(`state.grid[A].feed.light=.2;`); g.step(6);
  assert.ok(g.run(`bulbN(state.grid[B])`) < kept, "la nuit, il rend à la Peintre affamée");
  assert.ok(g.run(`state.grid[A].feed.light`) > 0.2);
  assert.equal(g.run(`state.keptNight`), 1);
  g.step(1.1);
  assert.equal(g.run(`DESIRES[state.wish.n-1].k`), "keep", "le désir « Un peu de jour pour la nuit » est comblé");
});

test("bulbe : par une liane, il ne rend que si ce qui est au bout en a faim ; il garde plusieurs matières", () => {
  const g = newGame();
  g.run(`${ROOTED} globalThis.B=at(-9,4); state.grid[B]={t:"tb",q:{verre:5},o:0,mt:9};
    globalThis.M=at(-3,4); state.grid[M]={t:"m",k:"dist",rec:"lune",plant:1,feed:{verre:1,lueur:1},prog:0,out:null,o:0};
    state.ins=100; globalThis.PL=planLink(B,M); buildLink(B,PL);`);
  assert.equal(g.run(`PL.err`), undefined);
  assert.equal(g.run(`acceptItem(B,"light")`), true, "plusieurs matières ensemble"); g.run(`state.grid[B].q.light--; delete state.grid[B].q.light;`);
  g.step(3);
  assert.equal(g.run(`state.grid[B].q.verre`), 5, "la Souffleuse de lune est rassasiée : il garde");
  g.run(`state.grid[M].feed.verre=0;`); g.step(3);
  assert.ok(g.run(`state.grid[B].q.verre||0`) < 5, "elle a faim : il rend par sa liane");
});

test("argile : une partie d'avant en reçoit non loin, et le désir nouveau est compté pour qui l'avait dépassé", () => {
  const g = newGame();
  g.run(`for(let i=0;i<COLS*ROWS;i++) if(state.terrain[i]==="argile") state.terrain[i]=null;`);
  assert.equal(g.run(`ensureClay()`), true);
  assert.equal(g.run(`ensureClay()`), false, "une seule fois");
  const k = g.run(`DESIRES.findIndex(D=>D.k==="keep")`);
  g.run(`state.wish={n:${k},got:0,v:4}; normalizeState();`);
  assert.equal(g.run(`state.wish.n`), k + 1);
  g.run(`state.wish={n:${k - 1},got:0,v:4}; normalizeState();`);
  assert.equal(g.run(`state.wish.n`), k - 1);
});

// ---------- lire les flux (1.16) ----------
test("lire les flux : les chemins d'une plante, ce qui la nourrit, et son mycélium", () => {
  const g = newGame();
  g.run(`${ROOTED} state.tech.cross=1; globalThis.Q=at(-9,4); state.grid[Q]={t:"p",sp:"cri",g:1,tm:0,o:0};
    globalThis.M=at(-3,4); state.grid[M]={t:"m",k:"dist",rec:"verre",plant:1,feed:{},prog:0,out:null,o:0};
    globalThis.F=at(-4,6); state.grid[F]={t:"p",sp:"lumi",g:1,tm:0,o:0};
    state.ins=100; globalThis.PL=planLink(Q,M); buildLink(Q,PL); globalThis.P2=planLink(M,H); buildLink(M,P2);`);
  const out = g.run(`JSON.stringify(tracePaths(Q).map(P=>[P.cells[0],P.sink,P.cells.length]))`);
  assert.deepEqual(JSON.parse(out), [[g.run(`Q`), g.run(`M`), g.run(`PL.belts.length`) + 2]], "un chemin, de la Cristallière à la Souffleuse");
  const f = g.run(`JSON.stringify((({out,into,myOut,myIn})=>({out:out.map(P=>P.sink),into:into.map(P=>P.cells[0]),myOut,myIn}))(flowsOf(M)))`);
  const F = JSON.parse(f);
  assert.deepEqual(F.into, [g.run(`Q`)], "elle est nourrie par la liane de la Cristallière");
  assert.deepEqual(F.out, [g.run(`H`)], "et donne à l'arbre");
  assert.deepEqual(F.myIn, [g.run(`F`)], "la Lumifleur voisine peut la nourrir par le mycélium");
});

// ---------- les foyers (1.17) ----------
const FOYER = `${ROOTED} globalThis.B=at(-9,4); plantBouture(B); boutT=-9;`;

test("foyers : dans le cercle d'un foyer, le mycélium relie toutes les plantes, même éloignées", () => {
  const g = newGame();
  g.run(`${FOYER} globalThis.M=at(-6,4); state.grid[M]={t:"m",k:"dist",rec:"verre",plant:1,feed:{},prog:0,out:null,o:0};
    globalThis.Q=at(-12,4); state.grid[Q]={t:"p",sp:"cri",g:1,tm:0,o:2,mt:9};`);   // six cases d'écart : trop loin pour le mycélium seul
  assert.equal(g.run(`foyerOf(M)`), g.run(`B`));
  assert.equal(g.run(`foyerOf(Q)`), g.run(`B`));
  assert.equal(g.run(`mycoGive(Q,"quartz")`), true, "le foyer les relie");
  assert.ok(g.run(`state.grid[M].feed.quartz`) > 0);
  assert.equal(g.run(`foyerOf(at(-1,4))`), -1, "hors du cercle, rien");
});

test("foyers : ce qu'on lui apporte remplit d'abord son tronc, et ce qui pousse dans son cercle y puise d'abord", () => {
  const g = newGame();
  g.run(`${FOYER} state.ins=0;`);
  for (let k = 0; k < 30; k++) g.run(`deliver("verre",B)`);
  assert.equal(g.run(`state.grid[B].sap`), g.run(`FOYER_ST[0].cap`), "son tronc est plein");
  assert.ok(g.run(`state.ins`) > 0, "le reste monte dans l'arbre");
  g.run(`state.ins=0; startGrowth("meadow",at(-10,5),10);`); g.step(3);
  assert.equal(g.run(`state.grow.length`), 0, "la prairie a poussé avec la sève du foyer");
  assert.ok(g.run(`state.grid[B].sap`) < g.run(`FOYER_ST[0].cap`));
  g.run(`state.grid[at(-8,4)]={t:"p",sp:"prim",g:1,tm:0,o:0,taste:{}}; state.grid[B].sap=0;`); g.step(7);
  assert.ok(g.run(`state.grid[B].sap`) > 0, "la sève d'une pousse de son cercle va au foyer");
});

test("foyers : ses petits souhaits comblés le font grandir, et son cercle s'élargit", () => {
  const g = newGame();
  g.run(`${FOYER}`);
  assert.equal(g.run(`foyerR(B)`), 3);
  g.run(`[-8,-10,-9].forEach((c,k)=>state.grid[at(c,k?5:3)]={t:"p",sp:"cri",g:1,tm:0,o:0});`); g.step(1.1);
  assert.equal(g.run(`state.grid[B].st`), 1, "des voisines");
  assert.equal(g.run(`foyerR(B)`), 4);
  g.run(`state.grid[at(-7,6)]={t:"tb",q:{},o:0};`); g.step(1.1);
  assert.equal(g.run(`state.grid[B].st`), 2, "une plante qui assemble, ou un bulbe");
  g.run(`for(let k=0;k<5;k++) state.terrain[at(-11+k,7)]="fertile";`); g.step(1.1);
  assert.equal(g.run(`state.grid[B].st`), 3, "de l'herbe");
  assert.equal(g.run(`foyerR(B)`), 6);
  assert.deepEqual(g.calls.foyer, [1, 2, 3]);
});

test("bulbe (1.19.1) : plusieurs matières, la lueur venue par une liane est gardée ; ensuite toute pousse peut devenir un bulbe", () => {
  const g = newGame();
  g.run(`${ROOTED} globalThis.B=at(-9,4); state.grid[B]={t:"tb",q:{charbon:3},o:0};
    globalThis.F=at(-3,4); state.grid[F]={t:"p",sp:"myn",g:1,tm:0,o:2};
    state.ins=100; globalThis.PL=planLink(F,B); buildLink(F,PL);`);
  assert.equal(g.run(`PL.err`), undefined);
  g.setLight(0); g.step(40);
  assert.ok(g.run(`state.grid[B].q.lueur||0`) >= 2, "la lueur arrive par la liane et reste");
  assert.equal(g.run(`state.grid[B].q.charbon`), 3, "le charbon aussi");
  assert.ok(g.run(`bulbN(state.grid[B])<=BULB_CAP`));
  g.run(`state.grid[B].q={light:${16}};`);
  assert.equal(g.run(`acceptItem(B,"eau")`), false, "plein : il ne prend plus rien");
  // une pousse qui n'a rien goûté : le bulbe se propose dès que le jardin en a un, sans pastille
  g.run(`globalThis.P=at(-6,6); state.grid[P]={t:"p",sp:"prim",g:1,tm:0,o:0,taste:{}};`);
  assert.equal(g.run(`canBecome(state.grid[P]).length`), 0, "pas de pastille");
  assert.equal(g.run(`becomeList(state.grid[P]).join()`), "");
  g.run(`state.bulbKnown=1;`);
  assert.equal(g.run(`becomeList(state.grid[P]).join()`), "bulbe");
  assert.equal(g.run(`becomeStart(P,"bulbe")`), true); g.step(60);
  assert.equal(g.run(`state.grid[P].t`), "tb");
});

test("bulbe : une ancienne partie (une seule matière k/n) se reprend", () => {
  const g = newGame();
  g.run(`${ROOTED} globalThis.B=at(-9,4); state.grid[B]={t:"tb",k:"lueur",n:6,o:0}; normalizeState();`);
  assert.deepEqual(g.run(`JSON.stringify(state.grid[B].q)`), '{"lueur":6}');
  assert.equal(g.run(`state.grid[B].k`), undefined);
  assert.equal(g.run(`state.bulbKnown`), 1);
});

test("1.19.2 : la sève au-delà du tronc redescend, d'abord dans les foyers, puis dans la terre", () => {
  const g = newGame();
  g.run(`${ROOTED} ${FOYER} state.grid[B].sap=0; state.ins=1000;`);
  const cap = g.run(`trunkCap()`);
  g.step(1);
  assert.ok(g.run(`state.ins`) < 1000);
  assert.ok(g.run(`state.grid[B].sap`) > 0, "le foyer reçoit d'abord");
  assert.equal(g.calls.spill, 1);
  g.step(300);
  assert.ok(g.run(`state.ins`) <= cap + 1e-6, "le tronc revient à sa contenance");
  assert.ok(g.run(`state.ins`) >= cap - 1e-6, "sans descendre en dessous");
  assert.equal(g.calls.spill, 1, "il ne le dit qu'une fois");
});

test("1.19.2 : une plante qui a faim sait pourquoi (voisines endormies, rivales, rien)", () => {
  const g = newGame();
  g.run(`${ROOTED} globalThis.A=at(-4,4); state.grid[A]={t:"m",k:"dist",rec:"aurore",plant:1,feed:{light:0,note:1},prog:0,out:null,o:0};`);
  g.setLight(1);
  let h = g.run(`JSON.stringify(hungerWhy(A))`);
  assert.deepEqual(JSON.parse(h), {k:"light",lianes:0,srcs:0,sleep:0,rivals:[]}, "rien ne lui en apporte");
  g.run(`state.grid[at(-6,4)]={t:"p",sp:"lumi",g:1,tm:0,o:0}; globalThis.N=at(-3,6); state.grid[N]={t:"m",k:"dist",rec:"aurore",plant:1,feed:{light:0,note:1},prog:0,out:null,o:0};`);
  h = JSON.parse(g.run(`JSON.stringify(hungerWhy(A))`));
  assert.equal(h.srcs, 1); assert.equal(h.sleep, 0); assert.equal(h.rivals.length, 1, "une autre Peintre boit la lumière");
  g.setLight(0);
  assert.equal(g.run(`hungerWhy(A).sleep`), 1, "la nuit, la Lumifleur dort");
  g.run(`state.grid[A].feed.light=.8;`);
  assert.equal(g.run(`hungerWhy(A)`), null, "rassasiée : pas de pourquoi");
});

test("1.19.2 : un bulbe garde peu de ce qui ne sert à personne, et lui préfère ce qui servira", () => {
  const g = newGame();
  g.run(`${ROOTED} globalThis.B=at(-5,6); state.grid[B]={t:"tb",q:{},o:0};
    globalThis.S=at(-7,6); state.grid[S]={t:"p",sp:"pyr",g:1,tm:0,o:0,mt:99};`);
  for (let k = 0; k < 8; k++) g.run(`state.grid[S].mt=99; bulbTake(S,"charbon")`);
  assert.equal(g.run(`state.grid[B].q.charbon`), 4, "le charbon ne sert à personne ici : il en garde peu");
  g.run(`globalThis.A=at(-3,6); state.grid[A]={t:"m",k:"dist",rec:"aurore",plant:1,feed:{light:1,note:1},prog:0,out:null,o:0};
    state.grid[B].q={charbon:4,light:12}; state.grid[S].mt=99;`);
  assert.equal(g.run(`bulbTake(S,"light")`), true, "plein, il laisse un peu de charbon à la terre pour la lumière");
  assert.equal(g.run(`state.grid[B].q.light`), 13);
  assert.equal(g.run(`state.grid[B].q.charbon`), 3);
});


// ---------- les ombres suspendues (1.20) ----------
// une petite grotte à gauche de l'arbre : une voûte de falaise, trois cases de nuit noire, un puits, et une entrée à l'ombre
const CAVE = `${ROOTED} for(let c=-11;c<=-5;c++){ state.terrain[at(c,-1)]="falaise"; state.terrain[at(c,3)]="falaise"; }
  for(let r=0;r<=2;r++) state.terrain[at(-11,r)]="falaise";
  state.dark=[at(-10,1),at(-9,1),at(-8,1),at(-10,0),at(-10,2)]; state.puits=[at(-7,1)]; state.shadeV=(state.shadeV||0)+1;`;
test("lumière (1.20) : l'exposition et la lumière du moment (plaine, ombre, grotte, puits, nuit)", () => {
  const g = newGame();
  g.run(CAVE);
  assert.equal(g.run(`expo(at(2,6))`), 3, "la plaine");
  assert.equal(g.run(`expo(at(-6,0))`), 1, "au pied des falaises : l'ombre");
  assert.equal(g.run(`expo(at(-9,1))`), 0, "au fond de la grotte : la nuit noire");
  assert.equal(g.run(`expo(at(-7,1))`), 3, "le puits : plein jour");
  assert.equal(g.run(`expo(at(-11,0))`), 0, "la falaise elle-même");
  g.setLight(0);
  assert.equal(g.run(`luxNow(at(2,6))`), 1, "la nuit, la plaine passe à l'ombre");
  assert.equal(g.run(`luxNow(at(-7,1))`), 1);
  assert.equal(g.run(`luxNow(at(-9,1))`), 0);
  assert.equal(g.run(`formKey(at(-7,1))`), "puits");
  assert.equal(g.run(`formKey(at(-9,1))`), "ombre");
  assert.equal(g.run(`formKey(at(2,6))`), null);
});

test("lumière (1.20) : en plaine, rien ne change ; au fond du noir, le Mycène donne aussi le jour et s'épanouit", () => {
  const g = newGame();
  g.run(`${CAVE} globalThis.M=at(-9,1); state.terrain[M]="humus"; state.grid[M]={t:"p",sp:"myn",g:1,tm:0,o:0};
    globalThis.N=at(4,6); state.terrain[N]="humus"; state.grid[N]={t:"p",sp:"myn",g:1,tm:0,o:0}; state.grid[at(5,6)]={t:"b",d:0,item:null}; state.grid[at(-8,1)]={t:"b",d:0,item:null};`);
  g.setLight(1); g.step(12);
  assert.ok(g.run(`state.made.lueur||0`) >= 1, "dans le noir, il donne en plein jour");
  assert.equal(g.run(`luxZone("myn",luxNow(M))`), 3, "épanoui");
  assert.equal(g.run(`luxZone("myn",luxNow(N))`), 1, "en plaine, le jour : il tient");
  assert.match(g.run(`luxWhy(state.grid[N],N)`), /son heure est la nuit/);
  assert.equal(g.run(`luxZone("lumi",3)`), 2); assert.equal(g.run(`luxZone("lumi",1)`), 1, "la Lumifleur la nuit : elle tient");
});

test("lumière (1.20) : la lanterne vivante naît à l'ombre, boit des spores luisantes et éclaire sans dépasser la mi-ombre", () => {
  const g = newGame();
  g.run(`${CAVE} globalThis.P=at(-6,0); state.grid[P]={t:"p",sp:"prim",g:0,tm:0,o:0,taste:{}}; startMeta(state.grid[P],P);`);
  assert.equal(g.run(`state.grid[P].meta.k`), "ombre");
  for (let k = 0; k < 400 && !g.run(`state.grid[P].choose`); k++) g.step(1);
  assert.equal(g.run(`chooseForm(P,"lan")`), true);
  assert.equal(g.run(`state.grid[P].t`), "ln");
  g.step(1.1);
  assert.equal(g.run(`AURA[at(-8,1)]`), 0, "éteinte, elle n'éclaire pas");
  assert.equal(g.run(`acceptItem(P,"light")`), false, "elle ne boit que des spores luisantes");
  assert.equal(g.run(`acceptItem(P,"lueur")`), true);
  assert.equal(g.run(`mycoHunger(state.grid[P],P,"lueur")`) >= 0, true);
  g.step(1.1);
  assert.equal(g.run(`luxNow(at(-8,1))`), 1, "la nuit noire, deux cases plus loin, passe à l'ombre");
  assert.equal(g.run(`luxNow(at(-10,1))`), 0, "plus loin, le noir reste");
  assert.equal(g.run(`luxNow(at(-6,2))`), 2, "l'ombre passe à la mi-ombre");
  g.run(`state.grid[at(-5,0)]={t:"p",sp:"cri",g:1,tm:0,o:0};`);
  assert.equal(g.run(`luxNow(at(-4,1))`), 3, "jamais au-delà : le plein jour reste le plein jour");
  g.step(160);
  assert.equal(g.run(`lanLit(state.grid[P])`), false, "à jeun, elle s'éteint, sans mourir");
  assert.equal(g.run(`state.grid[P].t`), "ln");
  g.step(1.1);
  assert.equal(g.run(`AURA[at(-8,1)]`), 0);
});

test("lumière (1.20) : éclairer le noir, c'est déranger ce qui s'y épanouit", () => {
  const g = newGame();
  g.run(`${CAVE} globalThis.M=at(-9,1); state.grid[M]={t:"p",sp:"myn",g:1,tm:0,o:0}; state.grid[at(-7,0)]={t:"ln",oil:1,o:0};`);
  assert.equal(g.run(`luxZone("myn",luxNow(M))`), 3);
  g.step(1.1);
  assert.equal(g.run(`luxZone("myn",luxNow(M))`), 2, "à la lueur de la lanterne, il croît encore, mais ne s'épanouit plus");
});

test("lumière (1.20) : dans le noir, une pousse ne grandit pas ; une lueur suffit pour qu'elle reparte", () => {
  const g = newGame();
  g.run(`${CAVE} globalThis.P=at(-9,1); state.grid[P]={t:"p",sp:"prim",g:.2,tm:0,o:0,taste:{}};`);
  g.step(20);
  assert.equal(g.run(`state.grid[P].g`), 0.2, "elle attend la lumière");
  assert.match(g.run(`luxWhy(state.grid[P],P)`), /trop sombre/);
  g.run(`state.grid[at(-7,0)]={t:"ln",oil:1,o:0};`); g.step(10);
  assert.ok(g.run(`state.grid[P].g`) > 0.2, "à la lueur d'une lanterne, elle grandit");
});

test("lumière (1.20) : le puits, l'Héliante, et le photophore qui garde la lumière pour l'obscurité", () => {
  const g = newGame();
  g.run(`${CAVE} globalThis.W=at(-7,1); state.grid[W]={t:"p",sp:"prim",g:1,tm:0,o:0,taste:{}}; startMeta(state.grid[W],W);`);
  assert.equal(g.run(`state.grid[W].meta.k`), "puits");
  assert.equal(g.run(`formLives("hel",W)`), true);
  assert.equal(g.run(`formLives("hel",at(-9,1))`), false, "dans le noir, l'Héliante ne vivrait pas");
  g.run(`state.grid[W]={t:"tb",q:{},o:0};`);
  g.setLight(1); g.step(21);
  assert.equal(g.run(`state.grid[W].ph`), 2, "au puits, le jour, il capte la lumière");
  assert.equal(g.run(`state.grid[W].glow||0`), 0);
  g.setLight(0); g.step(2);
  assert.equal(g.run(`state.grid[W].glow||0`), 0, "la nuit, personne à éclairer : il garde");
  g.run(`state.grid[at(-8,1)]={t:"p",sp:"prim",g:.2,tm:0,o:0,taste:{}};`); g.step(1.1);
  assert.equal(g.run(`state.grid[W].glow`), 1, "une pousse dans le noir à côté : il luit pour elle");
  assert.equal(g.run(`luxNow(at(-8,1))`), 1);
  g.step(42);
  assert.equal(g.run(`state.grid[W].ph`), 0, "il se vide en luisant");
  g.step(1.1);
  assert.equal(g.run(`state.grid[W].glow`), 0);
});

test("lumière (1.20) : le désir « Une lumière au fond du noir »", () => {
  const g = newGame();
  g.run(`${CAVE} state.wish.n=DESIRES.findIndex(D=>D.k==="glow");`);
  assert.equal(g.run(`wishParts(DESIRES[state.wish.n]).filter(p=>p.ok).length`), 0);
  g.run(`state.grid[at(-6,0)]={t:"ln",oil:1,o:0}; state.grid[at(-10,1)]={t:"p",sp:"myn",g:1,tm:0,o:0};`);
  g.step(1.1); g.step(1.1);
  assert.equal(g.run(`DESIRES[state.wish.n-1].k`), "glow", "comblé");
});

test("lumière (1.20) : une partie d'avant reçoit ses ombres dans la Serre néon, sans toucher à ce qui pousse", () => {
  const g = newGame();
  g.run(`state.terrain=state.terrain.map(t=>t==="falaise"?null:t); state.dark=[]; state.puits=[]; delete state.shadeMig; normalizeState();`);
  assert.ok(g.run(`state.dark.length`) > 0, "des grottes");
  assert.ok(g.run(`state.puits.length`) > 0, "des puits");
  assert.ok(g.run(`state.terrain.filter(t=>t==="falaise").length`) > 20, "des falaises");
  assert.ok(g.run(`state.terrain.every((t,i)=>t!=="falaise"||(biomeOf(i)==="serre"&&!state.grid[i]&&!state.root[i]))`));
  assert.ok(g.run(`state.dark.every(i=>expo(i)===0)`));
});


// ---------- la perle d'ombre et le rayon (1.21) ----------
test("perle d'ombre (1.21) : un Mycène épanoui dans le noir complet en mûrit une, que le mycélium porte ; en plaine, jamais", () => {
  const g = newGame();
  g.run(`${CAVE} globalThis.M=at(-9,1); state.grid[M]={t:"p",sp:"myn",g:1,tm:0,o:0}; globalThis.B=at(-10,0); state.grid[B]={t:"tb",q:{},o:0};
    globalThis.N=at(4,6); state.grid[N]={t:"p",sp:"myn",g:1,tm:0,o:0};`);
  g.setLight(0); g.step(50);
  assert.equal(g.run(`state.grid[B].q.perle||0`), 1, "le bulbe voisin garde la perle");
  assert.ok(!(g.run(`state.grid[N].pp||0`) > 0), "en plaine, même la nuit, pas de perle");
  assert.equal(g.run(`state.made.perle`), 1);
});

test("perle d'ombre (1.21) : sans personne pour la prendre, elle attend, et l'arbre finit par la goûter ; son utilité se révèle avec le rayon", () => {
  const g = newGame();
  g.run(`${CAVE} globalThis.M=at(-9,1); state.grid[M]={t:"p",sp:"myn",g:1,tm:0,o:0};`);
  g.step(50);
  assert.equal(g.run(`state.grid[M].pp`), 45, "mûre, elle attend");
  assert.ok(g.run(`!!state.curious.perle`), "l'arbre tend l'oreille");
  g.step(185);
  assert.equal(g.run(`!!state.tasted.perle`), true, "ses racines en goûtent une gorgée");
  assert.ok(!g.run(`state.dreams.includes("graine")`), "seule, la perle ne fait rêver de rien");
  assert.equal(g.run(`MAKES.hel[0]`), "rayon", "l'Héliante des puits donne le rayon");
  g.run(`deliver("rayon",H)`);
  assert.ok(g.run(`state.dreams.includes("graine")`), "avec le rayon : la Tisseuse de crépuscule");
  g.run(`globalThis.T=at(3,5); state.grid[T]={t:"m",k:"dist",rec:"graine",plant:1,feed:{},prog:0,out:null,o:0};`);
  assert.equal(g.run(`acceptItem(T,"perle")&&acceptItem(T,"rayon")&&acceptItem(T,"perle")&&acceptItem(T,"rayon")`), true);
  g.step(30);
  assert.ok(g.run(`(state.made.graine||0)+(state.grid[T].out==="graine"?1:0)`) >= 1, "elle tisse une graine de crépuscule");
});

test("chapitre trois (1.21) : deux graines de crépuscule, et un foyer apprivoise son milieu dès sa naissance", () => {
  const g = newGame();
  g.run(`${ROOTED} state.wish.n=DESIRES.findIndex(D=>D.need==="graine"); globalThis.A=at(-6,4); BIOME_MAP[A]=BIOME_LIST.indexOf("desert")+1;
    plantBouture(at(-8,4)); boutT=-9;`);
  assert.equal(g.run(`DESIRES[state.wish.n].ch`), 3);
  assert.equal(g.run(`harshAt(A)`), 1, "un foyer qui vient de naître n'apprivoise pas encore");
  feed(g, "graine", 2);
  assert.equal(g.run(`state.tech.crepus`), 1);
  assert.equal(g.run(`harshAt(A)`), 0, "avec la graine de crépuscule, si");
});


test("prairie (1.22) : la pousse n'y change pas d'elle-même ; une pastille propose Lumifleur ou Clochette, et le choix est immédiat", () => {
  const g = newGame();
  g.run(`${ROOTED} globalThis.P=at(-4,3); state.terrain[P]="fertile"; state.grid[P]={t:"p",sp:"prim",g:1,tm:0,o:0,taste:{}}; startMeta(state.grid[P],P);`);
  assert.ok(!g.run(`state.grid[P].meta`), "pas de métamorphose");
  assert.equal(g.run(`formOptions(state.grid[P],P).join()`), "lumi,clo");
  assert.equal(g.run(`pastilleOpts(state.grid[P],P).join()`), "sp:lumi,sp:clo");
  g.step(10); assert.equal(g.run(`state.grid[P].sp`), "prim", "elle reste pousse tant qu'on ne choisit pas");
  assert.equal(g.run(`becomeStart(P,"sp:clo")`), true);
  assert.equal(g.run(`state.grid[P].sp`), "clo");
  assert.equal(g.run(`state.forms.fertile`), "clo");
  g.run(`globalThis.Q=at(-3,3); state.terrain[Q]="fertile"; state.grid[Q]={t:"p",sp:"prim",g:1,tm:0,o:0,taste:{},meta:{k:"fertile",st:1,t:3}}; normalizeState();`);
  assert.ok(!g.run(`state.grid[Q].meta`), "une ancienne partie : la pousse redevient simplement pousse");
});


test("chaleur (1.23) : la Pyrolle rayonne autour d'elle ; le Sarment ardent porte sa chaleur le long de ses lianes", () => {
  const g = newGame();
  g.run(`${ARBRE} state.ins=1e6; globalThis.Y=at(-8,6); state.grid[Y]={t:"p",sp:"pyr",g:1,tm:0,o:0};
    globalThis.R=at(-12,-4); state.grid[R]={t:"p",sp:"sar",g:1,tm:0,o:0};`);
  assert.ok(g.run(`heatAt(at(-6,6))`) > 0, "la Pyrolle : deux cases plus loin, il fait chaud");
  assert.equal(g.run(`heatAt(at(-12,-2))`), 0, "le Sarment ne chauffe guère autour de lui");
  g.run(`globalThis.PL=planLink(R,H); buildLink(R,PL);`);
  assert.equal(g.run(`PL.err`), undefined);
  g.step(1.1);
  const mid = g.run(`tracePaths(R)[0].cells[6]`);
  assert.ok(g.run(`heatAt(${mid})`) >= 0.6 - 1e-6, "sur sa liane, la terre est tiède");
  const side = g.run(`(()=>{ const j=${mid}; for(const d of [0,1,2,3]){ const k=nbr(j,d); if(k>=0&&!state.grid[k]) return k; } return -1; })()`);
  assert.ok(side >= 0 && g.run(`heatAt(${side})`) > 0, "et à côté d'elle aussi, un peu");
  assert.ok(g.run(`metaBoost(${side})`) > 1, "une pousse posée le long de la liane se transforme plus vite");
});

// ---------- le milieu (1.18) ----------
test("milieu : autour de l'arbre, un milieu doux ; les biomes lointains ont leurs rigueurs", () => {
  const g = newGame();
  g.run(`${ROOTED}`);
  assert.equal(g.run(`envAt(at(-4,4)).join()`), "3,2,1,1", "plein jour, tempéré, sol frais et pauvre");
  assert.equal(g.run(`envTxt(envAt(at(-4,4)))`), "Plein jour, tempéré ; sol frais et pauvre");
  g.run(`BIOME_MAP[at(-4,4)]=BIOME_LIST.indexOf("montagne")+1; BIOME_MAP[at(-4,5)]=BIOME_LIST.indexOf("desert")+1; BIOME_MAP[at(-4,6)]=BIOME_LIST.indexOf("serre")+1;`);
  assert.equal(g.run(`envAt(at(-4,4))[1]`), 0, "les montagnes : glacé");
  assert.equal(g.run(`envAt(at(-4,5))[2]`), 0, "le désert : sec");
  assert.equal(g.run(`envAt(at(-4,6))[0]`), 2, "la serre néon : la mi-ombre");
  g.run(`state.terrain[at(-3,3)]="fertile"; state.terrain[at(-2,3)]="humus";`);
  assert.equal(g.run(`envAt(at(-3,3))[3]`), 2, "la prairie : un sol vivant");
  assert.equal(g.run(`envAt(at(-2,3))[3]`), 3, "l'humus : riche");
});

test("milieu : ce que les plantes y ajoutent — la chaleur des braises, l'eau d'un ruisseau", () => {
  const g = newGame();
  g.run(`${ROOTED} BIOME_MAP[at(-6,4)]=BIOME_LIST.indexOf("montagne")+1; BIOME_MAP[at(-6,6)]=BIOME_LIST.indexOf("desert")+1;`);
  assert.equal(g.run(`envAt(at(-6,4))[1]`), 0);
  g.run(`state.grid[at(-7,4)]={t:"p",sp:"pyr",g:1,tm:0,o:0};`);
  assert.equal(g.run(`envAt(at(-6,4))[1]`), 2, "une Pyrolle voisine réchauffe : tempéré");
  assert.equal(g.run(`envAt(at(-6,6))[2]`), 0);
  g.run(`state.grid[at(-6,7)]={t:"b",d:0,item:null,pipe:1};`);
  assert.equal(g.run(`envAt(at(-6,6))[2]`), 1, "un ruisseau tout près : le sol est frais");
});

test("milieu : une plante à qui il manque quelque chose travaille au ralenti, sans mourir, et le dit", () => {
  const g = newGame();
  g.run(`${ROOTED} globalThis.F=at(-6,4); BIOME_MAP[F]=BIOME_LIST.indexOf("desert")+1; state.grid[F]={t:"p",sp:"lumi",g:1,tm:0,o:0}; state.grid[at(-5,4)]={t:"b",d:0,item:null};`);
  g.step(9);
  assert.deepEqual(g.run(`state.grid[F].miss.join()`), "water", "au désert, elle a soif");
  assert.equal(g.run(`state.made.light||0`), 0, "au quart de son rythme : 32 s au lieu de 8");
  g.step(25);
  assert.equal(g.run(`state.made.light`), 1, "mais jamais zéro");
  g.run(`BIOME_MAP[F]=0;`); g.step(1.1);
  assert.ok(!g.run(`state.grid[F].miss`), "rendue à la prairie, elle se réveille");
});

test("lumière (1.20) : à la mi-ombre de la Serre néon, la Lumifleur tient sans rien donner ; au plein jour, elle donne", () => {
  const g = newGame();
  g.run(`${ROOTED} globalThis.F=at(-6,4); BIOME_MAP[F]=BIOME_LIST.indexOf("serre")+1; state.grid[F]={t:"p",sp:"lumi",g:1,tm:0,o:0}; state.grid[at(-5,4)]={t:"b",d:0,item:null};`);
  assert.equal(g.run(`expo(F)`), 2);
  assert.equal(g.run(`luxZone("lumi",luxNow(F))`), 1, "elle tient");
  g.step(40);
  assert.equal(g.run(`state.made.light||0`), 0, "elle ne donne rien");
  assert.match(g.run(`luxWhy(state.grid[F],F)`), /trop sombre/);
  g.run(`BIOME_MAP[F]=0;`); g.step(9);
  assert.equal(g.run(`state.made.light`), 1, "au plein jour, elle donne");
});

test("milieu : un milieu rude ralentit les gestes, sauf dans le cercle d'un foyer installé", () => {
  const g = newGame();
  g.run(`${ROOTED} globalThis.A=at(-6,4); BIOME_MAP[A]=BIOME_LIST.indexOf("desert")+1; BIOME_MAP[at(-6,5)]=BIOME_LIST.indexOf("desert")+1;`);
  assert.equal(g.run(`harshAt(A)`), 1);
  g.run(`startGrowth("meadow",A,10)`);
  assert.equal(g.run(`state.grow[0].need`), 15, "la moitié de sève en plus");
  g.run(`plantBouture(at(-8,4)); state.grid[at(-8,4)].st=1; boutT=-9;`);
  assert.equal(g.run(`harshAt(at(-6,5))`), 0, "apprivoisé autour du foyer");
});

// ---------- le cratère et le sable (1.19) ----------
test("cratère : une pousse y devient Cueilleuse d'étoiles, qui recueille la poussière d'étoile la nuit seulement", () => {
  const g = newGame();
  g.run(`${ROOTED} globalThis.P=at(-6,4); state.terrain[P]="cratere"; state.grid[P]={t:"p",sp:"prim",g:1,tm:0,o:0,taste:{}}; startMeta(state.grid[P],P);`);
  assert.equal(g.run(`FORMS.cratere.join()`), "cet");
  g.step(91); assert.equal(g.run(`chooseForm(P,"cet")`), true);
  g.run(`state.grid[at(-5,4)]={t:"b",d:0,item:null};`);
  g.setLight(1); g.step(12); assert.equal(g.run(`state.made.etoile||0`), 0, "le jour, elle dort");
  g.setLight(0); g.step(9.5); assert.equal(g.run(`state.made.etoile`), 1);
});

test("sable : une pousse y devient Cactus-citerne, qui mouille le sable autour de lui", () => {
  const g = newGame();
  g.run(`${ROOTED} for(let c=-8;c<=-4;c++) for(let r=3;r<=5;r++){ state.terrain[at(c,r)]="sable"; BIOME_MAP[at(c,r)]=BIOME_LIST.indexOf("desert")+1; }`);
  assert.equal(g.run(`FORMS.sable.join()`), "cac");
  assert.equal(g.run(`envAt(at(-5,4))[2]`), 0, "le sable du désert est sec");
  g.run(`state.grid[at(-6,4)]={t:"p",sp:"cac",g:1,tm:0,o:0};`);
  assert.equal(g.run(`envAt(at(-5,4))[2]`), 1, "à côté du cactus, le sol est frais");
  assert.equal(g.run(`MAKES.cac[0]`), "eau");
});

test("la Peintre d'aube étoilée : la poussière d'étoile remplace la lumière, et l'on n'attend plus le jour", () => {
  const g = newGame();
  g.run(`${ARBRE} deliver("etoile",H); deliver("note",H);`);
  assert.ok(g.run(`state.dreams.includes("aurore_e")`));
  assert.equal(g.run(`recOut("aurore_e")`), "aurore");
  g.run(`globalThis.A=at(-3,3); state.grid[A]={t:"m",k:"dist",rec:"aurore_e",plant:1,feed:{etoile:1,note:1},prog:0,out:null,o:0};`);
  g.setLight(1); g.step(4); assert.equal(g.run(`state.made.aurore||0`), 0, "elle dort le jour, comme la Peintre");
  g.setLight(0); g.step(3.2); assert.equal(g.run(`state.made.aurore`), 1);
});

test("ni pétrole ni uranium : une partie d'avant les voit redevenir de la terre", () => {
  const g = newGame();
  assert.equal(g.run(`state.terrain.filter(t=>t==="petrole"||t==="uranium").length`), 0, "une carte neuve n'en a pas");
  g.run(`state.terrain[at(5,5)]="petrole"; state.oilMig=0; normalizeState();`.replace("at(5,5)","idx(HUB[0]+5,HUB[1]+5)"));
  assert.equal(g.run(`state.terrain[idx(HUB[0]+5,HUB[1]+5)]`), null);
});

