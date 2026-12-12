# Lot B : proposition

*Statut : discutée avec le joueur (et un rapport de direction artistique). Décisions : pas de bonus de rendement (« +20 % ») ; le fer devient l'armature de la canopée de l'arbre ; le mycélium porte de petites matières de plantes, sur une courte distance, vers une plante qui en manque, une toutes les 4 s au départ puis plus vite au fil des découvertes. Trois prototypes isolés, validés par le joueur : `maquettes/lot-b.html` (Pyrolle et sa chaleur, bulbe d'argile, les trois réseaux). Braise et fer intégrés en 1.6 ; suivent l'argile et le mycélium, puis la mer et l'opale, et les désirs du deuxième chapitre. Fait suite au lot de consolidation (1.4 et 1.5, voir `consolidation.md`).*

## Le principe

Le lot B ouvre de nouveaux milieux. La règle tirée de l'analyse critique s'applique à chacun : **une nouvelle matière doit ouvrir une nouvelle façon de faire vivre le jardin**, pas seulement une recette de plus. Chaque milieu apporte donc un *verbe* et une *propriété*, et pas seulement une ressource.

Les matières reçoivent quelques propriétés simples, lisibles d'un regard (chaude, dure, malléable, salée, rare). Les plantes et les désirs s'y réfèrent : on obtient de la variété par combinaison plutôt que par accumulation.

## Quatre milieux, quatre verbes

| Milieu | Formes de la pousse (une au choix) | Matière | Verbe | Ce que cela change au jardin |
|---|---|---|---|---|
| **Braise** (veine de charbon) | Pyrolle, fleur de braise · Sarment ardent | chaleur | **Réchauffer** | Première *aura* : une plante chaude fait pousser plus vite ses voisines, et la nuit le jardin luit autour d'elle. On compose avec la distance, pas avec des tuyaux. |
| **Fer** (filon) | Fougère ferreuse · Ronce de fer | fer | **Soutenir** | Le fer fait des tuteurs vivants : une liane qui en reçoit peut traverser l'eau et grimper par-dessus les obstacles. Le jardin s'étend là où il butait. |
| **Argile** (glaise) | Potière · Bulbe d'argile | argile | **Garder** | Les bulbes gardent les récoltes et les rendent quand on en a besoin : des réserves vivantes, à la place des anciennes réserves. |
| **Mer** (côte) | Salicorne · Palétuvier | sel, eau de mer | **S'adapter** | Premier biome à conditions : sur la côte, seules certaines formes prennent ; le palétuvier adoucit l'eau autour de lui. |

Et une matière rare, sans milieu à exploiter :

- **L'opale**, rapportée par l'escargot des sites qu'il fouille. Verbe : **découvrir**. Une opale offerte à l'arbre lui fait rêver une forme nouvelle, une variante qu'on ne trouve pas autrement.

## Le mycélium devient le réseau des racines

Aujourd'hui, la sève passe déjà par les racines. Le lot B prolonge l'idée : deux plantes enracinées proches l'une de l'autre peuvent s'échanger de petites quantités par les racines, sans liane. C'est lent, visible (les pulsations dans les racines), et ça ne remplace pas les lianes ; mais c'est ce qui donne l'impression que le jardin s'organise un peu tout seul.

## Le deuxième chapitre de l'arbre

Sept nouveaux désirs, chacun portant un verbe du lot. Par exemple :

1. « J'ai froid aux racines. » Réchauffer : une plante chaude près du tronc.
2. « Je voudrais toucher l'autre rive. » Soutenir : une liane qui traverse l'eau.
3. « Gardez-moi quelque chose pour l'hiver. » Garder : un bulbe plein.
4. « J'entends la mer. » S'adapter : des racines sur la côte, une forme marine.
5. « L'escargot a trouvé quelque chose de beau. » Découvrir : une opale.
6. Un désir de livraison qui combine deux milieux (par exemple du verre trempé, fait de verre et de chaleur).
7. Un cœur plus grand : l'arbre se ramifie, sa canopée s'étend au-dessus d'une plus grande part du jardin.

Comme au premier chapitre : énigme d'abord, trace laissée sur l'arbre, cadeau visible.

## Le chantier technique qui l'accompagne

- **Des plantes dessinées à partir de paramètres** (tige, forme de feuille, fleur ou fruit, matière, teinte) : indispensable avant de multiplier les formes.
- **Des propriétés sur les matières** et des auras dans la simulation (une plante agit sur ses voisines à distance).
- **Ranger l'état de l'arbre avec les champs de carte**, pour les mondes futurs.
- **Retirer peu à peu le code de l'ancienne usine** qui gêne : énergie, pétrole, pollution, recherches du labo.

## Ordre proposé

1. Le chantier technique de dessin (plantes à paramètres) et les propriétés.
2. Braise et fer (réchauffer, soutenir) : les deux qui changent le plus la façon de jouer.
3. Argile et mycélium (garder, échanger par les racines).
4. Mer et opale (s'adapter, découvrir).
5. Le deuxième chapitre des désirs, écrit au fil des étapes 2 à 4.

Chaque étape est publiée à part.

## Questions au joueur

1. Ces quatre milieux et ces verbes vous parlent-ils, ou en voyez-vous d'autres ?
2. Les auras (une plante agit sur ses voisines) : bonne idée, ou trop proche d'un bonus de gestion ?
3. L'échange par les racines sans liane : à faire maintenant, ou à garder pour plus tard ?

## Vitrine graphique (prototype)

Demandée par le joueur : démontrer le potentiel du moteur actuel sans le remplacer. `src/vitrine.js`, assemblé dans `dist/vitrine.html` : une scène du vrai jeu (sans sauvegarde), quatre zones (jardin de référence, Pyrolle, bulbe d'argile, mycélium) et une bascule entre rendu actuel et rendu expérimental. Les effets enveloppent des fonctions existantes (`drawMap`, `drawTreeRoots`, `drawPlantCell`, `drawStorage`, `drawWarmth`, `drawThought`) ; rien n'est intégré au jeu avant validation.

### Terrains : retour du joueur et piste « l'arbre fait naître ses prairies »

Les zones carrées, nettes, petites et éparpillées ne parlent pas : ce n'est ni organique ni logique. Dans la vitrine : terrain fondu (chaque zone s'estompe vers ses bords selon la part de cases semblables autour d'elle, taches rondes qui se chevauchent, ni damier ni contour), régions plus grandes et cohérentes (prairies d'un tenant, un étang, des veines allongées), et une prairie que l'arbre fait naître au bout de ses racines, de proche en proche. Piste de jeu à décider : la terre fertile n'est plus posée sur la carte, c'est l'arbre qui la fait naître (contre de la vigueur, là où vont ses racines) ; les minéraux et l'eau restent des traits du paysage, plus rares et plus grands.
