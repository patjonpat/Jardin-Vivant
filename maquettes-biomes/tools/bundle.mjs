// Assemble le jeu en un seul fichier HTML : node tools/bundle.mjs
//   dist/jardin.html   : page complète, à ouvrir ou partager telle quelle
//   dist/artifact.html : même contenu sans <html>/<head>/<body>, pour la publication en Artifact claude.ai
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const root = new URL("..", import.meta.url);
const read = p => readFileSync(new URL(p, root), "utf8");
let html = read("index.html");
html = html.replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${read("style.css")}</style>`);
html = html.replace(/<script src="(src\/[^"]+)"><\/script>/g, (_, p) => `<script>\n${read(p)}</script>`);
if (/src="src\//.test(html)) throw new Error("un script n'a pas été intégré");

const artifact = html
  .replace(/<!doctype html>\s*/i, "").replace(/<html[^>]*>\s*/, "").replace("</html>", "")
  .replace(/<meta charset="utf-8">\s*/, "").replace(/<meta name="viewport"[^>]*>\s*/, "")
  .replace(/<\/?head>\s*/g, "").replace(/<body[^>]*>\s*/, "").replace("</body>", "");

mkdirSync(new URL("dist/", root), { recursive: true });
writeFileSync(new URL("dist/jardin.html", root), html);
writeFileSync(new URL("dist/artifact.html", root), artifact);
// la vitrine graphique : le même jeu, une scène de démonstration et ses dessins expérimentaux (src/vitrine.js), sans sauvegarde
const vit = html.replace("<title>Le Jardin vivant</title>","<title>Vitrine graphique</title>")
  .replace("<script>\n", "<script>window.VITRINE=1;</script>\n<script>\n")
  .replace(/<\/body>/, () => `<script>\n${read("src/vitrine.js")}</script>\n</body>`);
const vitArt = vit
  .replace(/<!doctype html>\s*/i, "").replace(/<html[^>]*>\s*/, "").replace("</html>", "")
  .replace(/<meta charset="utf-8">\s*/, "").replace(/<meta name="viewport"[^>]*>\s*/, "")
  .replace(/<\/?head>\s*/g, "").replace(/<body[^>]*>\s*/, "").replace("</body>", "");
writeFileSync(new URL("dist/vitrine.html", root), vit);
writeFileSync(new URL("dist/vitrine-artifact.html", root), vitArt);
console.log(`dist/jardin.html (${(html.length / 1024).toFixed(0)} Ko) et dist/artifact.html écrits`);
// les maquettes des biomes : le même jeu, plus les fichiers de src/maquettes/ (dans cet ordre, réunis dans un seul bloc
// pour qu'ils partagent leurs noms sans les mêler à ceux du jeu), sans sauvegarde
const MQ_FILES = ["monde", "plantes", "son", "regles", "assets", "dessin", "scenes", "interface"];
const mqCode = "{\n" + MQ_FILES.map(f => read(`src/maquettes/${f}.js`)).join("\n") + "}\n";
const mq = html.replace("<title>Le Jardin vivant</title>","<title>Maquettes des biomes</title>")
  .replace("<script>\n", "<script>window.VITRINE=1;</script>\n<script>\n")
  .replace(/<\/body>/, () => `<script>\n${mqCode}</script>\n</body>`);
const mqArt = mq
  .replace(/<!doctype html>\s*/i, "").replace(/<html[^>]*>\s*/, "").replace("</html>", "")
  .replace(/<meta charset="utf-8">\s*/, "").replace(/<meta name="viewport"[^>]*>\s*/, "")
  .replace(/<\/?head>\s*/g, "").replace(/<body[^>]*>\s*/, "").replace("</body>", "");
writeFileSync(new URL("dist/maquettes.html", root), mq);
writeFileSync(new URL("dist/maquettes-artifact.html", root), mqArt);
