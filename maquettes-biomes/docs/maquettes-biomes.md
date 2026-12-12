# Maquettes des biomes (décembre 2026)

*Statut : maquettes à montrer au joueur, rien n'est intégré au jeu. Page : `dist/maquettes.html` (`src/maquettes/`, `npm run build`).*

## La carte du monde, sans anneaux

Cinq champs continus couvrent la carte de 160 × 160 ; chaque biome naît de leur rencontre (`genWorld`) :

- **altitude** : un bruit doux, une plaine calme autour de l'arbre, un **massif** de travers à une cinquantaine de cases, la mer de l'autre côté ;
- **température** : plus froid du côté du massif et avec l'altitude ; deux points chauds aux bouts du massif (sources chaudes : une altitude chaude) ;
- **humidité** : la mer mouille, l'abri du massif assèche (ombre de pluie), un côté sec et chaud ;
- **relief** : les contreforts du massif, tournés vers l'arbre, se plissent ; ailleurs, les plis viennent avec la hauteur ;
- **vie du sol** : des terres stériles, en plaine comme en altitude.

Autour de l'arbre (environ 20 cases), le climat est ramené au doux : les biomes commencent d'eux-mêmes, sans cercle tracé.

Classement : mer, rivage ; sources chaudes ; **Ténèbres** (relief plissé) ; terres stériles ; froid humide → **Glaces**, froid sec → **désert gelé** ; chaud sec → **désert** ; bas et humide → marais ; le reste, des terres nues.

Conséquences voulues : les Ténèbres sont le premier biome rencontré, au pied du massif ; le froid est juste derrière elles (Glaces au sommet, ténèbres glacées entre les deux) ; le désert gelé est dans l'abri du massif ; le désert chaud est à l'opposé. Une racine curieuse part vers la case des Ténèbres la plus proche : c'est le lieu où elle se perd.

## Les Ténèbres dans le moteur

Trois scènes avec les vraies plantes et les vraies règles de lumière (1.20) : la lisière et la racine égarée (elle peine, hésite, se tord à l'entrée d'un pli, sans que l'arbre n'ait rien annoncé) ; le canyon (Lumifleur qui tient, Mycènes, Clavaires, lanterne vivante) ; la grotte et son puits (nuit noire, Héliantes, photophore). Le biome y est nommé « Ténèbres » (nom proposé).

## La fiche des Ténèbres, à l'essai

Fiche validée en grande partie par Jonas le 7 décembre (Claude Doc « Fiche des Ténèbres »). Essayée dans la maquette seulement, par des enveloppes de `src/maquette.js` :

- la Perlière (`per`, nuit noire seulement) donne la perle ; les Mycènes et les Clavaires n'en donnent plus ;
- la Clavaire donne le limon d'ombre, qui ne part que par le mycélium ; l'Héliante en est nourrie (`c.lim`) et ne donne le rayon que nourrie ;
- les lumières se renforcent (`AURA` compte les sources, au plus deux) : une clairière est le noir ramené à la mi-ombre (`clair`) ; une bouture n'y prend qu'en clairière, la Tisseuse n'y travaille qu'en clairière.

## Le Marais, à l'essai

Premier lot après les Ténèbres (ordre : Marais, chaud, froid, désert, terres blessées). Trois terrains propres à la maquette : `vase`, `vasenoire`, `butte` (îlot asséché).

- Les racines n'avancent dans la vase que d'un pas depuis la terre ferme (`marshRootErr`, dans `rootErr` et `canRoot`) ; dans la vase noire, seulement depuis une case où une Respirante donne de l'air (`airAt`, rayon 1).
- La Spongieuse (`spg`) tient sèche la vase autour d'elle tant qu'elle vit (`DRY`, `marshTick`, une fois par seconde) : l'îlot se fait, la racine fait un nouveau pas ; si elle disparaît, la vase revient (décision de Jonas). Sa propre case reste son trou d'eau. On traverse le marais d'îlot en îlot.
- Sur la vase, les plantes de terre sèche tiennent sans donner ; sur la vase noire sans air, elles étouffent (`c.soak`, dessin au pied).
- La Respirante (`rsp`) donne de l'air et le gaz de marais ; la nuit, la vase noire sans air s'allume de feux follets (`drawWisps`).
- La Tourbière donne la tourbe, la Spongieuse l'éponge ; la Vannière (`MREC.gdeau`, `ASM_BODY.gdeau`) les tresse en graine de tourbe, seulement sur un îlot. Une bouture ne prend que sur un îlot.

## Adaptations validées (8 décembre)

- Héliante : sans limon, sa métamorphose ne peut pas aboutir (décision de Jonas) ; la pousse sur un puits grandit puis attend, repliée (`onPuits`, `c.waitLim`, limon reçu dans `c.lim`).
- Ténèbres : une lanterne enracinée vit de sève (`LAN_SAP`, halo d'une case) ; les spores des Mycènes la rendent forte (`LAN_STRONG`, rayon `LAN_R`). La Tisseuse n'est plus une plante qui assemble : un organisme (`tis`) posé au bord d'une clairière, sa toile tendue vers une case restée noire (`tisSide`, `noir`) ; la graine mûrit dans la toile (`c.gp`, `TIS_T`) tant qu'elle touche les deux.
- Marais : la Spongieuse se gorge à mesure qu'elle tient l'îlot sec (`c.gorge`, `GORGE_T`), gonfle, puis rend l'eau en éponge.
- Recadrage : un redimensionnement recentre la scène en cours (`fitCam` remplacé) ; avant, la vue partait sur toute la carte, et l'écran semblait vide.

## Le chaud, à l'essai

Deux mécaniques. Le gradient : autour d'une source (`HOT`, terrain `geyser`), quatre cercles (`heatZone` : frais, tiède, chaud, brûlant) ; chaque espèce a sa bonne distance (`HPREF` : Fumerolle au bord brûlant, Pyrolle dans le chaud, Rosebrume au bord tiède, les autres au frais). Mal placée, une plante ne donne rien et le montre (`heatMood` : recroquevillée et rougie, ou pâle et affaissée). La braise vive : la Pyrolle à sa place la donne ; en chemin elle refroidit (`EMB`, `EMB_COOL`), une Pyrolle-relais à sa bonne distance la ravive ; éteinte, elle redevient une braise ordinaire.

## Les trois propositions (8 décembre, essai demandé par Jonas)

- L'Héliante nourrie ne donne plus de rayon : elle éclaire ses voisines (`helLit`, `HEL_R`, ajouté à `AURA` dans `tickLight`), le fond du puits devient une clairière. Les Clavaires sont à deux cases ; éclairées, elles se tairaient. À jeun, l'Héliante se replie.
- La Vannière est un organisme de rive (`van`) : sur le bord d'un îlot, sa nasse trempe dans la vase (`vanSide`) ; une Tourbière voisine (`tbrNear`) la remplit et la graine de tourbe y mûrit (`c.gp`, `VAN_T`). Îlot inondé : la nasse flotte, vide.
- Le chaud : une Potière dans le chaud gaine la braise qui passe par elle (`shell`, refroidissement × `SHELL_K`). Le volcan (`VOL`) se prépare avec la braise vive qui l'atteint (`volFeed`) ; signes : sauts de vapeur, puis épanchements de lave ; prêt, il souffle (`VOL_BLOW`), la cendre fertile (terrain `cendre`) se pose `VOL_ASH` secondes et les Fleurs de cendre (`fdc`) s'ouvrent.

## La fleurothèque complète (8 décembre)

Toutes les plantes, rangées par monde (un bouton par monde dans le panneau) : la prairie (Pousse primordiale, Lumifleur, Clochette, Potière, Cristallière, Géode, Roseau-siphon, Nénuphar-cœur, Fougère ferreuse, Ronce de fer), les Ténèbres (Mycène, Clavaire, Lanterne, Héliante, Perlière, Tisseuse), le Marais (Spongieuse, Tourbière, Respirante, Vannière), le chaud (Fumerolle, Pyrolle, Sarment, Rosebrume, Fleur de cendre), le froid (Givrine, Coussinet de neige), le désert (Solarine, Rose des sables, Cactus-citerne, Cueilleuse d'étoiles), les terres blessées (Rongelichen). Les plantes de l'ancien jardin (encore dans `SPECIES`, hors du jeu actuel) sont rangées, en gris, dans le monde où elles iraient, ou dans « l'ancien jardin » quand aucun ne leur va. Sous chaque nom : ce qu'elle donne. Code : section 7 de `src/maquette.js` (`FLX_G`).

## La Tisseuse : quatre autres modèles (8 décembre)

Jonas trouve la toile trop géométrique. Quatre modèles plus organiques, avec la même logique (tendue entre la lumière et le noir, lueurs dorées côté jour et violettes côté nuit, graine qui mûrit dedans) : A, voile de soie (fils qui flottent, rosée lumineuse qui glisse, cocon) ; B, rideau de perles (une tige-hamac d'où pendent des fils perlés, comme les vers luisants des grottes) ; C, éventail de filaments (un mycélium aérien ramifié, lueurs qui y remontent) ; D, nid tissé (une bourse tressée qui pend, la graine luit par l'ouverture). Côte à côte dans la fleurothèque, et à essayer en place dans la clairière (boutons « Tisseuse de la clairière »). Code : `drawTisV`, `TIS_STYLE`. **Jonas a choisi B, le rideau de perles** : c'est désormais la Tisseuse de la clairière et de la fleurothèque.

## Les mécaniques pour le plaisir (8 décembre, validées par Jonas pour l'essai)

Règle proposée : par monde, une mécanique de progression et une mécanique de plaisir (résoudre, organiser, expérimenter). Rien d'obligatoire pour avancer, pas de compteur ; l'écho est une note, une lumière, un accord.

- **Marais, les radeaux (organiser)** : un chenal d'eau libre au courant lent, lisible aux lentilles d'eau qui dérivent. Une Spongieuse gorgée se détache en amont et part en radeau avec ce qu'elle porte ; elle s'arrête contre un Roseau planté sur la berge, contre un autre radeau ou au bout du chenal, et devient un îlot (des joncs y poussent). Toucher une place de la berge plante ou retire un Roseau ; retirer un Roseau relâche les radeaux. Code : `PATH`, `RAFTS`, `tickRafts`, `drawRafts`, `BANK`.
- **Marais, les bulles (expérimenter)** : le gaz des Respirantes remonte en bulles ; une bulle qui touche un Lotus fermé le fait s'ouvrir et chanter, et il en souffle une vers le Lotus fermé le plus proche (3,75 cases). Quatre Lotus en chaîne : le marais respire (anneau, accord). Toucher la vase pose ou retire un Lotus. Code : `BUBS`, `LOTS`, `tickBubbles`.
- **Marais, le foisonnement** : joncs, iris, lentilles d'eau et petits nénuphars en décor (ni case ni récolte), drus sur les îlots, absents près de la vase noire.
- **Chaud, la Flammèche (expérimenter)** : pétales de flammes colorés par ce que donnent ses voisines (soufre bleu, gaz vert pâle, fer étincelles d'or, perle violet, braise orange ; deux matières, deux couleurs ; une note par couleur). Toucher une place autour change la voisine. D'autres couleurs viendront avec les autres mondes. Code : `FLAME`, `flmFeed`, `tickFlames`.
- **Chaud, les évents qui respirent** : chaque source se charge de vapeur puis souffle ; les plantes à leur bonne distance respirent avec elle ; quand chaque source a au moins deux plantes bien placées, elles s'accordent et soufflent ensemble (accord). Code : `VENTS`, `tickVents`.
- **Ténèbres, les Mycènes qui pulsent ensemble** : reliés par le mycélium, ils s'allument en vague de l'un à l'autre. Code : `tickMyc`, `drawMyc`.

Écartés pour l'instant : aigrettes (perte de contrôle de la reproduction, refusé par Jonas), dominos de dilatation, tapis ; vitrification vers le désert, lave lente plus tard.

## À venir

Le volcan qu'on éveille et la protection de la braise (argile cuite, sel), puis le froid et les déserts, puis l'intégration de la carte (migration sous la brume pour les parties en cours, sans toucher ce qui est découvert ou enraciné).

## L'organisation du code (8 décembre)

À la demande de Jonas, le code des maquettes, d'un seul tenant jusque-là, est rangé en sept fichiers dans `src/maquettes/`, sans rien changer à l'écran :

| Fichier | Ce qu'il contient |
|---|---|
| `monde.js` | La géographie et le climat : la carte tirée de champs continus, les numéros des biomes, les terrains des maquettes (vase, vase noire, cendre, eau libre). |
| `plantes.js` | Une fiche par espèce : nom, forme, description, ce qu'elle donne, ses besoins, sa bonne distance au chaud, si elle vit dans la vase ; les matières nouvelles. |
| `son.js` | Tous les sons des maquettes (`SON.radeau`, `SON.lotus`, `SON.flamme`…). |
| `regles.js` | Les comportements : lumière, vase et îlots, Tisseuse, gradient et braise vive, volcan, radeaux, bulles, Flammèche, évents, Mycènes. |
| `dessin.js` | Ce qu'on voit ; il lit l'état sans le changer. |
| `scenes.js` | Où l'on pose quoi : une fonction par scène, et la fleurothèque. |
| `interface.js` | Les zones, les étiquettes, le toucher, le panneau, le démarrage. |

Ajouter une plante : sa fiche dans `plantes.js`, puis, si elle a un comportement à elle, sa règle dans `regles.js`, son dessin dans `dessin.js` et sa place dans la fleurothèque (`FLX_G`, `scenes.js`). Ajouter un monde : son biome et ses terrains dans `monde.js`, ses plantes, ses règles, une fonction `buildXxx` dans `scenes.js` appelée par `build()`, et ses zones dans `interface.js`.

Deux changements de fond, invisibles : ce qui avance à chaque image (braise vive, radeaux, bulles, évents) suit maintenant le pas de la simulation (donc aussi la vitesse du jeu) et non plus le dessin ; et le modèle de toile choisi pour la Tisseuse de la clairière est lu au dessin, plus écrit dans la case.

## La braise vive : quatre façons de voyager (8 décembre)

Jonas trouvait peu naturel que la braise vive glisse le long des racines, et brûlante de surcroît. Quatre réponses, côte à côte dans un banc d'essai sous les flammes-pétales (« La braise vive » A à D dans le panneau), chacune avec un chemin qui échoue (en haut) et un qui réussit (en bas) :

- **A. La mèche** : de proche en proche, comme un feu qui couve ; une Pyrolle lance la braise à une voisine (deux cases au plus), elle refroidit à chaque saut, une Pyrolle à sa bonne distance la ravive.
- **B. Les scarabées de braise** : ils la portent sans qu'elle refroidisse (quatre cases au plus), mais ne se posent que sur une fleur tiède ou chaude.
- **C. Les fissures** : la braise coule dans les veines chaudes de la roche (géographie, `FISS` dans monde.js) ; seules les plantes au bord la cueillent.
- **D. La liane gainée** : nue, elle brûle la liane ; gainée d'argile par une Potière, elle y voyage. Le volcan est nourri ainsi en attendant le choix.

Le code : `ELANES` (un chemin par lane, `m` : hop, bug, fis, lia), `tickEmbers` (regles.js), `buildBraise` (scenes.js), `drawEmbers`, `drawFissures`, `drawBeetle` (dessin.js), zones `BZ` (interface.js). L'ancienne scène « 2 · La braise vive » du chaud est retirée.

Archives : la fleurothèque des modèles de Tisseuse, l'ancien jardin et le choix de la toile passent dans un volet « Archives » replié du panneau.

**Choix de Jonas (8 décembre) : A, la mèche.** Elle devient la scène « 2 · La braise vive (la mèche) » du chaud et nourrit le volcan (une mèche de Pyrolles ravivée près de la seconde source). B, C et D restent visibles dans les archives du panneau.

## Le froid (9 décembre)

Logique dominante : le temps, les abris et la circulation de la chaleur (document de référence). Région à l'est (`FX`, `buildFroid`), quatre scènes :

1. **Le gel et le dégel** : terrain `gel` (monde.js) ; son dégel `THAW` (0 à 1) est un état, recalculé une fois par seconde (`tickThaw`) : le jour dégèle au soleil, jamais à l'`UBAC` (l'ombre d'une crête, géographie), la nuit referme. Une racine n'avance que dans un sol dégelé (`gelRootErr` dans `rootErr` / `canRoot`) et garde ce qu'elle a gagné (fronts de racine `RFRONT`). Une Pyrolle dégèle dans son rayon (`heatAt`).
2. **L'allée chaude** : la liane d'un Sarment ardent (`VHEAT`) dégèle jour et nuit ; la racine la suit, à deux cases elle reste au bord. Une Givrine dégelée fond (elle ne donne que gelée).
3. **L'abri et la graine ancienne** : le Coussinet de neige ne chauffe pas, il garde (ses voisines dégelées ne regèlent pas la nuit, `couNear`). Les graines anciennes (`ANC`) avancent dégelées et reculent gelées : seule celle qu'un Coussinet garde sort du gel, la graine de givre (graine du froid trouvée, pas fabriquée).
4. **Pour le plaisir, les fleurs de givre** : la nuit, chaque Givrine fait pousser des fougères de givre qui se rejoignent (`FROSTG`, `tickFrost`) ; au matin, elles fondent avec une note (`SON.fonte`). Toucher la glace pose ou retire une Givrine (`FROST_TAP`).

## Les grottes de glace, un monde mixte (9 décembre)

Froid et Ténèbres, entre les contreforts sombres et les Glaces (`buildGrottes`, sous le froid). Deux mécaniques :

- **Le bouchon de glace** (une clé du chaud, nécessaire) : l'entrée est scellée (terrain `bouchon`, un état : de l'eau gelée). Une mèche de Pyrolles part d'une source chaude au pied du glacier ; chaque braise vive qui arrive le fait fondre un peu (`PLUG`, `plugFeed`) ; il regèle si elle cesse d'arriver (`PLUG_FREEZE`). Les racines n'y passent pas tant qu'il est gelé (`plugRootErr`).
- **La glace porte la lumière** : une lanterne vivante au bout d'une veine de glace (terrain `veine`, `VEINS`) éclaire le long de la veine (`VEIN_N` cases, AURA 2) et non en cercle ; la poche lointaine devient clairière.

Demande de Jonas : que les graines et matières de chaque monde soient des clés nécessaires pour un autre (pas seulement des facilitations), y compris en revenant en arrière (le froid qui ouvre quelque chose dans le chaud). Pistes de Jonas : graines anciennes du gel → terres blessées (les plantes de l'usine y sont acclimatées) ; lacs acides (Poás) dans le chaud ; un lac salé (lac Rose) après la mer.

## Le palais des glaces, le lac acide et les terres blessées (9 décembre)

Retour de Jonas sur les grottes : la mécanique du bouchon fonctionne, mais la grotte était « exiguë et très caverne ». Il la voulait presque majestueuse, froide et mordante, un palais des glaces où ombre, lumière et froid cohabitent (un merveilleux).

- **Le palais des glaces** (`buildGrottes`, `PAL` dans monde.js, `drawPalais` dans dessin.js, zone « 2 · Le palais des glaces », `wide:2` = vue plus large) : derrière le bouchon, une grande salle au sol de glace (terrain `glacepal`), douze colonnes et un lac gelé dessiné d'un seul tenant (`PAL.e`, terrain `lacgele`). Tout est dans la nuit noire. La veine de glace longe le lac : là où sa lumière passe (`palLit`, lu dans `AURA`), les colonnes s'allument de l'intérieur, des éclats de prisme y dansent, le lac renvoie la lumière et reflète les colonnes ; ailleurs, elles restent de grandes ombres bleues et les Clochettes dorment. Merveilleux garanti, parce qu'il sert : la glace porte la lumière loin dans le noir.
- **Le lac acide, d'après le Poás** (scènes 5 et 6 du chaud, `buildPoas`) : la vapeur du lac (`VAPOR`) brûle tout sur ses rives. La Fraîchelle (`frl`), née de la graine de givre, la condense autour d'elle (`coolAt`) : une clé du froid pour le chaud. La Vitriole (`vit`), seule plante qui vive les pieds dans l'acide, recueille alors le vitriol (`vitOk`). Le vitriol, porté par liane (il ne la brûle pas), ronge la roche impraticable case après case (`ROCKQ`, `etchFeed`) : seule exception où un organisme ouvre la géographie. Derrière, une géode cachée (la scène se rejoue au bout de 40 s).
- **L'arrivée dans les terres blessées** (`buildBlessees`, `HEAL`, `tickHeal`, `metalRootErr`) : au bout de la prairie, les vestiges de l'usine (`RUINS` : murs, cheminée, tuyau, flaque irisée). Le sol aux métaux (`metaux`) : la racine refuse d'y entrer, les plantes y tiennent sans donner. La graine ancienne, dégagée du gel, redevient Calaminaire (`cal`), une pensée jaune de l'ancien jardin faite à ce sol : elle boit les métaux autour d'elle (deux cases), le sol guérit peu à peu (couleur, herbe, fleurs ; pas pendant la mise en route), et la racine suit le sol guéri. Chaîne de clés : chaud → froid (bouchon), froid → chaud (Fraîchelle au lac acide), froid → terres blessées (graine ancienne).

Deuxième tour (9 décembre) : Jonas voulait un palais plus poussé, une caverne creusée dans la glace, à l'abri de la lumière, et plusieurs idées pour choisir. Quatre palais (`PAL.style`, boutons dans la section des grottes) partagent la même salle et la même veine ; le sol et les parois sont peints après les ombres (`drawPalaisSol`), sombres de jour comme de nuit, la lumière de la veine en halos doux (les auras en cases sont retirées dans la salle) : A la cathédrale (colonnes, lac miroir), B la grotte bleue (parois en cupules, séracs, bassin de fonte gelé), C les orgues de givre (draperies, stalactites sur la voûte, givre géant au sol), D la géode (prismes plantés dans les parois et en grappes, arcs-en-ciel). La Fraîchelle a un dôme de fraîcheur net (une case autour d'elle, bord de givre). La zone regardée est retenue dans `localStorage` (« maquettes-zone ») pour qu'un rechargement y revienne.

Choix de Jonas (9 décembre) : un mélange de la cathédrale et de la géode, dans le bleu de la grotte B. C'est le palais E, retenu par défaut (`PAL.style=4`, `drawCathGeode`, `geodeCol`) : la salle et le lac miroir de la cathédrale, de grosses colonnes de géode (des prismes dressés autour d'un grand) à la place des colonnes de glace, les parois en cupules et la lumière bleu-vert de la grotte B. A à D restent essayables. La Fraîchelle n'a plus de cadre ni de flocons : le sol autour d'elle devient plus frais et humide (un brun bleuté, un peu de rosée), signe qu'une plante peut y vivre.

## Les terres blessées, lot 1 : les métaux (9 décembre)

Fiche : https://claude.ai/artifact/2Dw7oxptrh9hrCk2TMaLjB (logique soigner ou cohabiter ; lots validés par Jonas : 1 métaux, 2 sol stérile et marais tordu, 3 cœur chaud dangereux et dégel pollué). Scène `buildMetaux` (c -44..-13, r 43..79), zones « 2 · Le lessivage » et « 3 · Le phytominage ».

- **Le lessivage** (`WASH`, `washPath`, `washOn`, `tickWash`) : un ruisseau qui part d'une source (choix de Jonas, 9 déc. : les Spongieuses avaient trop de rôles) lave le sol aux métaux une case de chaque côté (`HEAL`) ; la racine suit. Dans le jeu, il se trace avec le geste Relier, et c'est son bout qu'on choisit. Ce qui est lavé est emporté au bout : dans le bassin de boues (`BASIN`, terrain `boue`), qui se remplit ; ou dans la prairie, qui se salit case après case (plantes `dirty`). Cycle de 110 s.
- **Le phytominage** (`PHYTO`, `tickMine`, `mineHarvest`) : une Calaminaire `ph` se charge (`ch`, feuilles argentées) tant qu'elle boit ; pleine, elle ne boit plus (`calNear`). Récoltée (auto, jamais, ou au toucher), elle rend le « métal des fleurs » (`metalfl`), qui servira au miroir du lac à l'envers et à l'armature d'un foyer en milieu rude.
- **Les irisations** (plaisir) : une Flammèche au bord du bassin rempli prend des flammes irisées (`FLAME.irise`, couleur qui change à chaque pétale).

### D'autres manières de dessiner un lieu (9 décembre)

Demande de Jonas : montrer visuellement que certains lieux sont radicalement différents du reste. `fxDraw(rect, mode, draw, id)` (dessin.js) refait le dessin habituel d'une zone dans une petite toile hors écran, puis le repeint autrement (vitrail, pixels 16 bits, gravure, papier découpé) ; le résultat est gardé et refait au plus toutes les 400 ms. Le palais (`PAL_REND`) en a quatre ; les vestiges de l'usine (`RUIN_REND`, zone « Les vestiges de l'usine ») ont des sprites en pixels dessinés point par point (`pxSprite`, 8 bits à plat, 16 bits avec trame, gardés en cache) et la gravure. Ajouts à l'usine : un hangar sans toit et une cuve rouillée.

### Quatre cathédrales peintes, l'usine en métal (v26, 9 déc.)

Jonas aime la cathédrale peinte (E) et demande d'autres cathédrales dans ce style, très différentes. Quatre ajoutées (`PAL.style` 5 à 8, `PAL_SOLX` pour le sol et les parois, une fonction par style pour les colonnes et le premier plan) :
- **F · la glace creusée** (`drawPalCreuse`) : une nef taillée dans un bloc, gradins autour du lac, coups de pic au sol, parois épaisses à cupules et niches, piliers laissés dans la masse qui se perdent dans la voûte.
- **G · les trois plans** (`drawPalPlans`, `PXV`) : vue de trois quarts ; les parois montrent leur face, les colonnes montent vers le joueur, des arches et des grappes de stalactites passent au premier plan et glissent plus vite que le sol quand on se déplace.
- **H · la rosace** (`drawPalRosace`) : piliers gothiques en faisceaux, nervures de voûte de l'un à l'autre, lancettes dans les parois, une rosace de glace qui s'allume avec la veine et jette ses couleurs au sol.
- **I · les strates** (`drawPalStrates`) : la glace ancienne en couches, bulles et souvenirs de l'ancien jardin pris dedans (feuilles, graines), colonnes en sablier, cascade gelée dans le lac.

L'usine : Jonas aime les pixels 16 bits mais trouve que la brique fait « ville abandonnée ». Nouveau rendu « 16 bits, le métal » (`RUIN_REND` 4, par défaut ; `METAL_RUINS`, `pxMetal`, `drawMetalPixel`, copie de nuit `pxNight`) : un portique de levage, la centrale vue à plat (debout comme l'arbre : tour de refroidissement, salle des turbines, cheminée rayée, pylône), un pont de tuyauteries, des sphères de gaz, un transformateur. Zone « La centrale, vue à plat ».

Écran vide après une mise à jour de la page (non reproduit) : la zone retenue est relue après la création de toutes les zones (les dernières n'étaient pas retrouvées), et tant qu'on n'a pas touché la carte la vue est recadrée à 0,3 s, 1,2 s et 3 s, au retour sur l'onglet et si la taille du cadre change sans événement.

### Les cavernes à partir de sprites (v29, 9 déc.)

Jonas garde l'usine en « 16 bits, le métal » et le palais E ; les autres palais et rendus passent aux archives. Un premier essai avec deux planches d'assets (palais J, K, L, v28) est retiré à sa demande. Il fournit ensuite deux planches de sprites de cavernes de glace (sols, falaises, ouvertures, eau, glace fracturée, colonnes, stalactites, stalagmites, cristaux, formations, détails, motifs muraux), découpées en 180 pièces (`assets/cavernes/*.webp`, réunies en données dans `src/maquettes/assets.js`, `MQ_ART`, chargé avant `dessin.js`). Trois cavernes (`PAL.style` 12 à 14, `drawCave`, sol `caveSol`) : M la caverne bleue, N la caverne de cristal, O le lac souterrain. Jonas retient M (par défaut) ; E, N, O et les autres essais sont aux archives. Le sol est peint hors écran (`CAVEC`) : tuiles sombres partout, claires sous un masque doux là où la veine éclaire ; chaque pièce a sa version sombre (`artDark`) et s'éclaire avec la lumière (`artAt`).
