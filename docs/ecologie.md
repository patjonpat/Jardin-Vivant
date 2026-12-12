# Vision écologique : proposition de conception

*Statut : proposition validée dans ses grandes lignes (deuxième tour, section 11). Lot 0 (foyers) fait en 1.17, lot 1 (socle du milieu) en 1.18, lot 2 (ombres suspendues, section 13) en 1.20 : lumière, chaleur, eau du sol, vie du sol ; le sel et le vent viendront avec leurs biomes. Réponse au document « Vision écologique et conception des futurs biomes » du joueur (décembre 2026), qui demande une étude avant toute implémentation. Le joueur garde aussi l'idée des foyers.*

## 0. La vision en une phrase, et les règles qu'on en garde

**Un territoire inhabitable devient un écosystème vivant par les interventions du joueur.** Nous sommes la forêt : l'arbre-monde est l'origine de toute vie, le monde a une géographie, des matières et un climat, mais pas de vie propre. On ne conquiert pas des biomes : on leur donne une existence biologique.

Règles retenues pour toute mécanique nouvelle :

- L'expansion reste sous le contrôle du joueur : rien ne se sème, ne germe ou ne s'implante tout seul (le vent sert le joueur, il ne décide pas).
- Un milieu défavorable ralentit, endort ou change le comportement d'une plante. Il ne la tue jamais.
- Pas de jauges à l'écran : des états visibles, des mots, des comportements observables.
- Les premières étapes d'un biome se font avec ce que le joueur possède déjà ; les solutions spécialisées peuvent venir d'ailleurs.
- Les anciennes découvertes gardent leur valeur ; une famille de plantes peut changer de rôle selon le milieu.
- Une mécanique à la fois, testée, avant la suivante.

## 1. Ce qui existe déjà, et qu'on réutilise

Le jeu actuel (1.16) a déjà presque tous les fondements d'un modèle écologique, sous d'autres noms.

| Existant | Ce que c'est déjà, dans la vision |
|---|---|
| `state.terrain` (une matière par case : quartz, nappe, argile, fer, roche, mer, humus…) | Les propriétés permanentes du substrat |
| La carte des biomes (`BIOME_MAP`, huit biomes en régions, recalculée depuis `bseeds` au chargement) | Les territoires et leurs caractères, aujourd'hui seulement décoratifs |
| La chaleur des plantes de braise (`heatVec`, rayon 3, qui s'estompe avec la distance) | Un premier **transformateur** : une aura qui change un milieu local |
| La canopée d'armature (`canopyR`, `underCanopy`) | Une transformation autour de l'arbre |
| Les lanternes (cadeau d'un désir : l'escargot voit plus loin la nuit) | Une lumière qui sert l'exploration |
| Le jour et la nuit, les rythmes (`day:1`, `night:1`, la Lumifleur qui se referme) | La lumière comme condition de vie |
| Le bulbe d'argile, qui garde la lumière du jour pour la nuit | Le **cristal photophore** de la vision, en germe |
| La prairie : un geste du joueur, puis la terre fertile qui gagne de proche en proche, et qui reste | Une **transformation écologique durable** (le modèle de la restauration) |
| L'humus qui apparaît sur les vieilles racines | Un sol qui change avec le temps et la vie |
| Le mycélium (portée, rythme, paliers) | Le réseau qui reliera la surface et les profondeurs |
| Les boutures | Le point d'appui des **foyers** |
| La métamorphose selon le milieu, le goût, « Rester pousse » | La **combinaison** de la vision |
| L'acclimatation des lignées (retirée en 1.11, gardée dans l'historique git) | L'**adaptation** de la vision : une plante qui s'habitue à sa case et y gagne un talent |
| L'escargot, la brume, l'exploration | L'**explorateur** actuel |
| La météo (pluie, orage, brume) | Le climat, encore sans conséquence |

Deux points à trancher avec la vision :

- **La faune.** Le jeu montre des papillons, des abeilles et d'autres petites bêtes quand le jardin vit (`vitality`, `updateFauna`). Or « il n'existe pas de faune indépendante ». Je propose de les réinterpréter, non de les supprimer : ce sont des expressions de la forêt (pollen qui vole, spores qui dansent, lucioles qui sont des étincelles de sève), dessinées comme telles. À valider.
- **Les huit biomes actuels** sont déjà sur la carte, en régions. Plutôt que d'en inventer de nouveaux, je propose de leur donner les caractères de la vision (voir 4).

## 2. Le modèle écologique minimal

### 2.1. Trois couches par case

1. **Le substrat** (permanent) : ce qui existe déjà, `state.terrain`. Il dit sur quoi on pousse (argile, quartz, roche, mer, sable…).
2. **Le climat de fond** (permanent, issu de la géographie) : quelques propriétés par case, **calculées** depuis la carte (biomes, reliefs, formations suspendues) et non sauvegardées, comme la carte des biomes aujourd'hui. Coût de sauvegarde nul.
3. **Le climat vivant** (modifié par les organismes) : ce que les plantes ajoutent ou retirent autour d'elles. Deux natures :
   - les **auras**, qui durent tant que l'organisme est là (la chaleur d'une Pyrolle, la lumière d'une lanterne vivante, l'abri d'un brise-vent) : elles se recalculent, rien n'est sauvegardé ;
   - les **transformations durables**, qui restent après l'organisme et avancent lentement (un sol restauré, une eau adoucie) : sauvegardées comme la prairie, en changeant le substrat case par case.

### 2.2. Les premières propriétés

Cinq propriétés suffisent pour les quatre premiers biomes. Chacune a quatre niveaux lisibles (0 à 3), jamais affichés en chiffres :

| Propriété | Niveaux (en mots) | Origine de fond | Qui la change |
|---|---|---|---|
| **Lumière** | nuit noire, ombre, mi-ombre, plein jour | le ciel, les formations suspendues, le jour et la nuit | lanternes vivantes, photophores (bulbes de lumière) |
| **Chaleur** | glacé, frais, tempéré, chaud | altitude, biome (volcan, montagnes), nuit | plantes de braise (déjà), sources chaudes, racines qui conduisent la chaleur |
| **Vent** | abrité, brise, venteux, rafales | relief, plateaux, côte, direction du vent du jour | brise-vent vivants, reliefs |
| **Sel** | doux, saumâtre, salé, saturé | mer, marais salants, plages | plantes qui filtrent ou stockent le sel |
| **Vie du sol** | stérile, pauvre, vivant, riche | biome (terres contaminées), roche | champignons pionniers, humus (déjà), prairie (déjà) |

La « vie du sol » porte la contamination : on ne parle pas de pollution, mais d'un sol qui n'a jamais connu la vie, ou qui l'empêche (spores, sève impropre). Plusieurs formes de contamination (eau, racines, spores) pourront s'ajouter plus tard comme variantes de cette propriété, une par biome, plutôt que comme jauges supplémentaires.

### 2.3. Les besoins des plantes

Chaque espèce reçoit, dans `SPECIES`, des besoins simples et des effets :

```js
lumi: { …, needs:{lux:2}, … }                  // il lui faut au moins la mi-ombre
lanterneVive: { …, aura:{lux:+2, r:3}, … }      // elle éclaire trois cases autour d'elle
pionnier: { …, heal:{soil:+1, r:2, t:90}, … }   // il fait vivre le sol, case après case, lentement
```

Si un besoin n'est pas comblé, la plante **dort** (comme la Lumifleur la nuit) : elle grandit et produit au ralenti, ou plus du tout, et le dit (« elle attend la lumière »). Elle ne meurt pas. On réutilise exactement le mécanisme des rythmes de 1.15.

### 2.4. Calcul des conditions locales

- `envAt(i)` renvoie les cinq niveaux d'une case : fond + auras, bornés, puis le jour et la nuit pour la lumière.
- Le **fond** se calcule une fois au chargement (et pour une région quand elle se révèle), dans des `Uint8Array` de 160 × 160 (25 Ko par propriété).
- Les **auras** sont recalculées seulement autour d'une plante qui naît, meurt, se déplace ou change d'état (un « rectangle sale » de quelques cases), jamais chaque image.
- La simulation lit `envAt` une fois par seconde par plante au plus (comme `arbreCheck`), pas à chaque pas.

### 2.5. Ce qu'on voit

- **Lumière** : des ombres douces au sol sous les formations suspendues, des puits de lumière dorés aux ouvertures ; les lanternes vivantes posent un cercle chaud. La nuit, la bioluminescence prend le relais (la direction artistique actuelle).
- **Chaleur** : du givre en bordure des cases froides, qui fond autour des plantes de braise (on garde `drawWarmth`).
- **Vent** : des herbes et des particules qui filent dans la direction du vent ; les zones abritées sont calmes.
- **Sel** : une croûte blanche sur le sol, qui se retire autour des plantes filtrantes.
- **Vie du sol** : un sol gris, fissuré, désaturé, qui se colore et se couvre de mousse à mesure qu'il revit, comme la prairie qui gagne.
- **Lecture** : toucher le sol dit son milieu en mots (« ombre profonde, sol stérile ») ; une quatrième vue par le bouton 〰️, la **vue du milieu**, colore la carte par ce qui manque le plus à la plante choisie dans la barre.
- **Performance** : ces calques se peignent dans une petite image d'un pixel par case, mise en cache et agrandie avec lissage (comme `drawMapLow`), redessinée seulement quand le milieu change. Coût par image quasi nul, y compris au téléphone.

## 3. Rôles des organismes et mécanismes de développement

Les quatre rôles de la vision (producteurs, pionniers, transformateurs, explorateurs) restent un outil de conception, jamais une étiquette à l'écran. Une même plante peut en tenir plusieurs.

Les trois mécanismes :

1. **Combinaison** (existe) : une pousse goûte deux matières et devient une plante qui assemble ; elle naît d'un milieu par métamorphose.
2. **Adaptation** (à reprendre) : une plante exposée longtemps à une condition (ombre, froid, sel) y gagne une tolérance. On reprend l'idée de l'acclimatation retirée en 1.11, en plus simple : pas de lignées ni de talents à gérer, une seule variante par espèce et par condition, signalée par un détail visible (une feuille plus sombre, un duvet). Une adaptation n'existe que si elle répond à un besoin du joueur.
3. **Transformation écologique** (nouvelle) : des auras et des transformations durables (2.1), sur le modèle de la braise et de la prairie.

## 4. Les biomes : les huit régions actuelles, avec les caractères de la vision

| Biome actuel | Devient | Contrainte | Ressource qu'il apporte ailleurs |
|---|---|---|---|
| Serre néon (déjà « toujours un peu nuit ») | **Les ombres suspendues** | Lumière | Plantes lumineuses, photophores, pour éclairer les cavités |
| Désert | **Les terres stériles** (une forme de contamination : le sol qui n'a jamais vécu) | Vie du sol | Champignons pionniers, pour coloniser les roches des profondeurs |
| Montagnes, Plateau stellaire | **Les hauteurs froides et venteuses** | Chaleur, vent | Graines volantes (exploration), matières résistantes au vent |
| Côte et récifs, Marais | **Le littoral** | Sel, eau | Plantes filtrantes, pour l'eau des profondeurs |
| Volcan | Sources chaudes | (aucune contrainte nouvelle) | Chaleur pour les hauteurs et les profondeurs |
| Grotte de cristal | L'entrée des **profondeurs** | Absence de lumière, sol minéral | Cristaux, accès au sous-sol |

Les biomes sont déjà en régions sur la carte, à au moins 24 cases de l'arbre. Leur donner une contrainte ne change pas la génération de la carte, seulement le climat de fond.

## 5. Graphe de progression et dépendances

```
Jardin originel (racines, flux, mycélium, bulbe, rythmes)  ← fait
   │
   ├─ Foyers (une bouture devient un petit jardin à elle)       ← la porte vers les biomes lointains
   │
   ├─ Ombres suspendues ─ lanterne vivante, photophore ──────────┐
   │       (entrée : Mycène et Clavaire, plantes nocturnes, déjà connus)
   │                                                             │
   ├─ Terres stériles ─ champignon pionnier ───────────────────┐ │
   │       (entrée : l'humus, déjà connu, et la prairie)        │ │
   │                                                            ▼ ▼
   ├─ Hauteurs ─ graines volantes, chaleur conduite ──────→  Profondeurs
   │       (entrée : la braise, déjà connue)                    ▲
   │                                                            │
   └─ Littoral ─ plantes filtrantes ────────────────────────────┘
           (entrée : la nappe, le ruisseau, déjà connus)
```

Chaque biome de surface s'ouvre avec ce que le joueur possède déjà (indiqué entre parenthèses) et donne une capacité qui facilite les profondeurs. L'ordre des quatre biomes de surface est libre, aucun ne bloque les autres.

## 6. Risques de blocage, et parades

| Risque | Parade |
|---|---|
| Une plante plantée dans un milieu qui ne lui convient pas reste bloquée | Elle dort et le dit ; elle se déplace (✥) ; un aperçu avant de planter montre si le milieu convient |
| Un biome demande une matière qu'on ne peut avoir que dans ce biome | Règle : l'entrée de chaque biome se fait avec du connu (section 5) ; testée par un test qui parcourt le graphe |
| Le joueur ne comprend pas ce qui manque | La vue du milieu, les mots au toucher, les conseils de l'arbre (ses désirs orientent vers une propriété, pas une recette) |
| Une transformation durable rate (mauvais endroit) | Elle est lente et visible avant d'être finie : on peut l'arrêter |
| Les biomes sont trop loin | Les foyers et les graines volantes rapprochent ; le mycélium et les lianes y portent la sève |
| Trop de systèmes à la fois | Un prototype à la fois, publié et joué avant le suivant |

## 7. Les foyers (gardés)

Une bouture devient le cœur d'un petit jardin à elle :

- ses racines repartent d'elle (déjà) ; son **mycélium** a pour centre la bouture, et sa portée grandit avec elle ;
- elle a son **propre tronc de sève**, nourri par ce qu'on lui apporte : ce qui pousse autour d'elle puise d'abord chez elle (moins de dépendance au tronc lointain de l'arbre) ;
- elle porte le **milieu de son biome** : un foyer dans les ombres suspendues est l'endroit où l'on apprend la lumière ;
- elle **parle peu** : un petit souhait local (« ici, il fait trop sombre pour mes pousses »), qui oriente sans imposer.

Les foyers sont donc la porte des biomes : on y va par les racines, une bouture s'y installe, et c'est autour d'elle qu'on transforme le milieu.

## 8. Découpage en lots

Chaque lot est indépendant, testable, et publié à part.

| Lot | Contenu | Pourquoi dans cet ordre |
|---|---|---|
| **0. Foyers** | Bouture → foyer : tronc local, mycélium centré, petit souhait local | Le joueur l'a gardé ; il sert à tous les biomes |
| **1. Socle du milieu** | `envAt`, climat de fond (calculé, non sauvegardé), auras par rectangle sale, besoins `needs` et sommeil, mots au toucher, vue du milieu ; la chaleur des braises y passe | Invisible ou presque ; il rend tout le reste possible ; il se teste bien |
| **2. Prototype A, ombres suspendues** | Formations suspendues dans la Serre néon, ombres et ouvertures, Lumifleur qui a besoin de lumière, lanterne vivante (aura), bulbe de lumière en photophore, plantes nocturnes à l'aise ; un désir qui y mène | La vision le recommande, et c'est celui qui réutilise le plus : rythmes, bulbe, bioluminescence |
| **3. Prototype B, terres stériles** | Sol stérile, champignon pionnier, restauration durable et visible | Introduit le rôle non productif |
| **4. Prototype C, vent et hauteurs** | Vent du jour, zones abritées, graines volantes et plantes-balises (exploration volontaire) | Une nouvelle exploration, en complément de l'escargot |
| **5. Littoral** | Sel, eau douce et salée, plantes filtrantes, plages | |
| **6. Profondeurs** | À concevoir à part : une seconde carte de cavités sous la première, reliée par des passages, avec le mycélium profond | Le plus gros chantier, qui gagne à venir après les autres |
| **7. Verticalité** | Niches superposées, grimpantes, épiphytes | Seulement si les lots 2 à 6 montrent qu'elle enrichit le jeu |

## 9. Impact technique et performances

- **Données** : cinq `Uint8Array` de fond (125 Ko en mémoire, rien en sauvegarde), cinq d'auras, une table clairsemée des transformations en cours dans la sauvegarde. Les besoins et effets vont dans `SPECIES` (data.js).
- **Calcul** : fond une fois au chargement ; auras à chaque changement, sur quelques cases ; une lecture par plante et par seconde. Pas de calcul sur toute la carte à chaque image (règle de la grande carte).
- **Dessin** : une image d'un pixel par case pour les calques, redessinée au changement ; les ombres des formations suspendues sont des formes peintes une fois. Rien qui pèse sur le téléphone.
- **Sauvegarde** : pas de changement de format ; les nouveaux champs ont une valeur par défaut dans `normalizeState()`.
- **Tests** : `envAt`, les auras, le sommeil, la restauration durable, et un test du graphe de progression (chaque biome a une entrée accessible avec ce qu'on possède avant).

## 10. Questions au joueur

1. **La faune** : la réinterpréter en expressions de la forêt (pollen, spores, étincelles de sève), ou la retirer ?
2. **Les biomes** : donner aux huit régions actuelles les caractères de la vision (tableau de la section 4), plutôt que d'en créer de nouveaux ?
3. **Les ombres** : fixes (plus simple, plus lisible) ou qui tournent avec le soleil au fil du jour (plus vivant, plus coûteux à lire) ?
4. **L'ordre** : foyers d'abord, puis le socle du milieu, puis les ombres suspendues ?
5. **Le milieu et la sève** : un milieu difficile ralentit seulement les plantes ; doit-il aussi rendre plus lents les gestes (racines, pousses) qu'on y lance ?

## 11. Réponses du joueur (deuxième tour)

1. **La faune** devient une expression de la forêt (pollen, spores, étincelles de sève), dessinée comme telle.
2. **Les biomes** : on donne aux huit régions actuelles les caractères de la vision ; on verra ensuite s'il en faut de nouveaux.
3. **Les ombres sont fixes** : elles disent l'absence de lumière, pas l'heure. Des **canyons**, voire des **grottes**, plutôt que des rochers flottants qui bougeraient avec le soleil.
4. **L'ordre** : foyers, puis le socle du milieu, puis les ombres.
5. **Un milieu difficile ralentit aussi les gestes** qu'on y lance (racines, pousses, lianes), tant que l'univers n'est pas maîtrisé.

Et une direction forte : **chaque biome est un vrai défi à part entière.** Des mécanismes d'adaptation pour vaincre le froid, la sécheresse, la stérilité et le manque de lumière ; tirer le meilleur des phénomènes climatiques, des espaces et de ce qu'ils proposent.

### Conséquences pour le modèle

- Une sixième propriété, l'**eau du sol** (sec, frais, humide, détrempé), pour la sécheresse : le Désert devient d'abord un défi de sécheresse (le sol stérile reste une variante, ailleurs).
- « Tant que l'univers n'est pas maîtrisé » : un milieu ralentit les gestes **jusqu'à ce que le joueur l'ait apprivoisé**. Quand un foyer a transformé son milieu (une lanterne, un sol revivant, un abri), les gestes autour de lui reprennent leur rythme normal. C'est la récompense visible de l'adaptation.
- Chaque défi a trois réponses, qui se combinent (rien n'est une recette unique) :

| Défi | S'adapter (la plante change) | Transformer (le milieu change) | Tirer parti (ce que le milieu offre) |
|---|---|---|---|
| **Manque de lumière** (canyons, grottes) | Des formes d'ombre : plantes nocturnes, champignons, feuilles sombres | Lanternes vivantes, photophores (bulbe de lumière) | Les puits de lumière au fond des canyons, la bioluminescence |
| **Froid** (hauteurs) | Duvet, formes basses, dormance l'hiver de la nuit | Braise, chaleur conduite par les racines, sources chaudes | La glace qui garde l'eau, la neige qui fond en ruisseaux |
| **Sécheresse** (désert) | Plantes-citernes, racines profondes | Ruisseaux, bulbes d'eau, ombre qui garde l'humidité | La rosée du matin, le sable qui garde la chaleur, le soleil fort |
| **Stérilité** (sols morts) | Pionniers qui vivent de peu | Champignons qui font revivre le sol, humus | Les minéraux que le sol mort laisse à nu |

## 12. Retours de jeu traités en 1.16.1

- **Lisibilité des lianes et ruisseaux.** La vue « jardin seul » (troisième appui sur 〰️) effaçait les lianes à 12 % et se retenait d'une séance à l'autre : elle les laisse maintenant à 30 %, s'annonce par une bannière, et n'est plus retenue. Le ruisseau, peint en terre humide, était presque invisible sur l'humus sombre : il garde désormais un filet d'eau net sur tous les sols.
- **Faire naître une Résinière.** L'arbre ne rêvait d'une plante que si elle servait l'un de ses désirs (la Résinière attendait « Un cœur »). Il rêve maintenant de toute plante dont les matières l'ont touché : on découvre en essayant. Toucher une pousse dit ce qu'elle pourrait devenir et ce qui lui manque (« Elle pourrait devenir Résinière : il lui manque l'eau »), ou comment faire rêver l'arbre.


## 13. Lot 2 : les ombres suspendues (conception détaillée, avant implémentation)

*Statut : validée et faite en 1.20. Écarts : la Serre néon passe à la mi-ombre (2) pour que canyons (1), grottes (0) et puits (3) s'y distinguent ; la lanterne est une case à part (`t:"ln"`) ; le photophore garde sa lumière captée à part de ses matières (`c.ph`).*

### 13.1. Ce que le joueur a demandé

1. La lumière est une **vraie condition écologique**, pas un multiplicateur : elle décide qui peut vivre, croître, s'épanouir. Survie, croissance possible, conditions optimales, sans jauges.
2. **Lanterne vivante** (source active, continue) et **bulbe photophore** (organe de stockage : se charge exposé, rend dans l'obscurité) se distinguent par leurs conséquences.
3. Les **puits de lumière** gardent un intérêt durable : métamorphoses, recharge des photophores, espèces exigeantes.
4. Le biome ne se résout pas en « assez de lanternes » : on **organise un territoire** à plusieurs lumières, des zones restent sombres et utiles.
5. Un **foyer** est une **communauté d'organismes** qui transforme son milieu, pas une structure.
6. Un lot limité, testable, aussi indépendant que possible ; pas de seconde carte.

### 13.2. La lumière d'une case

Deux grandeurs, toutes deux en mots (nuit noire, ombre, mi-ombre, plein jour : 0 à 3) :

- **L'exposition** (fixe) : le fond du biome (3 en plaine, 2 dans la Grotte de cristal, 1 dans la Serre néon), puis les **ombres fixes** : une case bordée de formations est à l'ombre (1), une case enfermée dans une grotte est en nuit noire (0) ; un **puits** rend le plein jour (3). Calculée une fois depuis la carte, jamais pendant le dessin.
- **La lumière du moment** : l'exposition le jour ; la nuit, deux crans de moins (la plaine passe à l'ombre, la Serre et les grottes à la nuit noire). Puis les **auras** vivantes y ajoutent un cran, **jamais au-delà de la mi-ombre** : seul le soleil donne le plein jour.

### 13.3. Trois zones par espèce : vivre, croître, s'épanouir

Chaque espèce a trois plages de lumière (`LUX[sp]` dans data.js) :

| Où elle est | Ce qui se passe |
|---|---|
| Hors de la plage de vie | La pousse ne peut pas prendre cette forme ici (le choix de forme le dit : « trop sombre pour elle ») ; une plante qu'on y déplace s'endort, ne pousse ni ne donne, et le dit. Elle ne meurt jamais. |
| Dans la plage de vie, hors de la croissance | Elle **tient** : elle reste, mais ne grandit pas et ne donne rien. |
| Dans la plage de croissance | Elle grandit et donne, à son rythme habituel (aucun multiplicateur). |
| Dans la plage d'épanouissement | Elle **s'épanouit** : un dessin propre (fleurs, halo), et c'est elle qui compte pour la communauté d'un foyer (13.6). Ses métamorphoses sont plus rapides (le temps, pas le rendement). |

Conséquence importante : **le jour et la nuit des plantes découlent de la lumière.** Aujourd'hui, Lumifleur (jour) et Mycène (nuit) ont un drapeau. Avec les plages, la Lumifleur croît en plein jour seulement (3) : elle donne le jour et s'arrête la nuit, comme avant. Le Mycène croît dans l'ombre et la nuit noire (0 à 1) : en plaine, il donne la nuit, comme avant. Mais **dans une grotte, où il fait toujours nuit, il donne aussi le jour**, et c'est là qu'il s'épanouit. Les plantes actuelles gardent exactement leur comportement en plaine (vérifié par les tests existants) ; seules les nouvelles zones changent la donne.

Plages proposées (vie / croissance / épanouissement) : Lumifleur 1-3 / 3 / 3 ; Mycène, Clavaire 0-3 / 0-1 / 0 ; Cueilleuse d'étoiles 0-3 / 0-1 / 1 ; Clochette 1-3 / 1-3 / 2 ; Pousse primordiale 0-3 / 1-3 / 3 ; les autres plantes 0-3 / 0-3 / 2-3 (rien ne change pour elles). Une pousse en nuit noire ne grandit donc pas : il lui faut une aura ou un puits.

### 13.4. Lanterne vivante et bulbe photophore

| | Lanterne vivante | Bulbe photophore |
|---|---|---|
| Ce que c'est | Une plante : la forme d'une pousse sur le sol d'ombre | Un bulbe qui garde de la lumière |
| Lumière | **Continue**, jour et nuit, un cran, rayon 2 | **Seulement dans l'obscurité** (sa case à 1 ou moins), un cran, rayon 1 |
| Ce qu'elle coûte | Elle **boit des spores luisantes** (le flux d'une plante qui assemble : nourrie, elle luit ; à jeun, elle pâlit puis s'éteint, sans mourir) | Rien en marche ; il **se vide** (une lumière toutes les 20 s) et ne luit que si une plante à portée en profite |
| Comment elle se remplit | Par une liane ou le mycélium, de spores luisantes | **Exposé au plein jour** (un puits, la plaine) : une lumière toutes les 10 s ; ou de la lumière portée par liane |
| Son rôle | Une poche de lumière stable, à entretenir | Une réserve qui repousse l'obscurité la nuit, puis s'éteint au matin |

La tension qui organise le territoire : **les lanternes boivent des spores luisantes, et les Mycènes qui les donnent ont besoin du noir** (ils ne s'épanouissent qu'en nuit noire). Éclairer partout, c'est tarir ce qui fait la lumière. Les auras ne dépassent jamais la mi-ombre : les plantes de plein jour restent attachées aux puits.

### 13.5. Les formations, les ombres et les puits

- Dans la Serre néon : des **canyons** (deux parois de falaise, un fond d'ombre d'une à deux cases) et des **grottes** (une voûte de falaise qui enferme une poche de nuit noire), avec des **puits** : une ouverture dans la voûte, une à trois cases en plein jour au milieu du noir.
- La falaise est un nouveau terrain (sa lettre de sauvegarde) : rien n'y pousse, mais les racines et les lianes passent dessous, comme sous la roche quand l'arbre sait creuser. Le sol au fond garde son terrain (humus, argile…) : l'ombre est une couche à part, calculée depuis les falaises. Les puits sont une petite liste (`state.puits`).
- Les puits servent : à la **recharge des photophores** ; aux **espèces exigeantes** (la Lumifleur ne croît qu'en plein jour) ; à une **métamorphose propre** : une pousse dans un puits peut devenir **Héliante** (une plante qui suit le rayon et donne de la lumière, plein jour seulement) ; et les métamorphoses y vont plus vite (épanouissement de la pousse).
- Les parties d'avant reçoivent leurs formations dans la Serre, sans toucher une case construite ni une case enracinée (une migration, comme l'argile).

### 13.6. Le foyer, une communauté

Le mot change de sens dans les textes : un **foyer est la communauté de plantes** qui vit autour d'une bouture, et c'est elle qui apprivoise le milieu. Concrètement, le premier souhait d'un foyer (« trois plantes ») ne compte que les plantes qui **croissent** là où elles sont (13.3), et le milieu est apprivoisé (les gestes reprennent leur rythme) quand le foyer est installé, comme aujourd'hui. Les foyers déjà installés le restent. La bouture n'est plus présentée comme un bâtiment, mais comme le cœur de la communauté.

### 13.7. Un désir qui y mène

À la fin du chapitre deux : « Une lumière au fond du noir », comblé quand une lanterne vivante luit dans une grotte et qu'un Mycène s'y épanouit. Ajouté en fin de liste : aucune partie n'est décalée.

### 13.8. Compatibilité avec ce qui existe

| Système | Effet du lot 2 | Risque |
|---|---|---|
| Milieu (1.18) | `envAt` lit l'exposition et la lumière du moment ; la propriété lumière quitte le modèle « besoin minimal + ralentissement » pour les trois zones. Chaleur, eau, sol gardent leur modèle (ils passeront aux trois zones avec leurs biomes). | Faible : la lumière n'avait qu'un seul besoin déclaré (Lumifleur, Clochette). |
| Rythmes (1.15) | Les drapeaux jour et nuit sont remplacés par les plages de lumière (deux endroits dans le code). | Moyen : couvert par les tests du bulbe, du désir « keep », de la Peintre d'aube. |
| Bulbes (1.15, 1.19.1) | Le photophore est un bulbe qui garde de la lumière : mêmes réserves, une règle de plus (se charger, luire). | Faible. |
| Mycélium, faim (1.14, 1.19.2) | La lanterne a faim de spores luisantes (`mycoHunger`, `mycoCould`). | Faible. |
| Formes et déplacements | Le choix de forme refuse une forme hors de sa plage de vie ; un déplacement le dit aussi. | Faible. |
| Foyers (1.17) | Le souhait « plantes » compte celles qui croissent. | Faible. |
| Carte et sauvegarde | Un terrain (falaise), une liste de puits, une migration. Les ombres sont recalculées au chargement. | Faible. |
| Performances | Exposition calculée une fois ; auras recalculées une fois par seconde autour des seules lanternes et photophores. | Faible. |
| « Lanternes de l'arbre » (cadeau du chapitre deux) | Un autre objet, déjà nommé ainsi : la plante s'appelle toujours « lanterne vivante ». | Nul. |

### 13.9. Ce qui reste hors du lot

Pas de seconde carte ni de profondeurs ; pas d'ombres qui bougent ; chaleur, eau et sol gardent leur modèle actuel ; pas de nouvelle vue (la vue du milieu montre déjà la lumière, elle montrera aussi les auras). Aucune espèce nouvelle d'adaptation : l'adaptation passe par les Mycènes et Clavaires existants ; la transformation par la lanterne et le photophore ; l'exploitation par les puits et l'Héliante.

### 13.10. Tests prévus

Exposition et lumière du moment (plaine, ombre, grotte, puits, nuit) ; les trois zones (une Lumifleur tient sans donner à l'ombre ; un Mycène donne le jour en nuit noire ; une forme refusée hors de sa plage de vie) ; les plantes de plaine ne changent pas ; la lanterne : nourrie elle luit, à jeun elle s'éteint, l'aura plafonne à la mi-ombre ; le photophore : se charge au puits, luit la nuit seulement si une voisine en profite, se vide ; la migration (formations dans la Serre, rien de construit touché) ; le désir ; le souhait de la communauté.

## 14. À reprendre plus tard : la découverte des zones doit venir d'elle-même

*Retour du joueur (décembre 2026), sur le désir « Une lumière au fond du noir ». À ne pas traiter tout de suite.*

- Le désir arrive de façon artificielle : l'arbre parle d'une zone qu'il ne connaît pas encore (« Loin d'ici, dans la Serre néon… »), comme une indication vague de ce qu'il faut chercher. Ce n'est ni un désir réel ni une curiosité : l'arbre sait déjà que quelque chose existe.
- Le nom « Serre néon » n'a plus lieu d'être (vestige de l'ancienne usine) : le biome mérite un nom qui dise les canyons, les grottes et le noir.
- Principe pour l'avenir : **une zone se révèle par ce qui s'y passe, pas par ce que l'arbre annonce.** Piste du joueur : une racine curieuse, égarée en chemin, qui peine à croître dans cette zone d'ombre ; le joueur voit qu'il se passe quelque chose là, précisément, et le désir de l'arbre naît ensuite de cette rencontre (comme sa curiosité naît d'une matière qu'il n'a jamais goûtée).
- À appliquer aux biomes suivants dès leur conception, puis à reprendre pour les ombres suspendues.
