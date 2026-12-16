# Le Jardin vivant : composer un lieu jouable avec les sprites — consigne pour ChatGPT

## Le jeu, en quelques lignes
Le Jardin vivant est un jeu de détente dans le navigateur, sans échec ni minuterie. Au centre de la carte grandit un Arbre-monde. Le joueur étend ses racines, plante des pousses qui prennent la forme de leur milieu, relie leurs récoltes par des lianes et des ruisseaux, et l'arbre exprime des désirs qui ouvrent la suite. La carte est faite de lieux (prairie, Marais, Ténèbres, chaud, froid, grottes de glace, terres blessées, désert), chacun avec ses sols, ses plantes, ses matières.
Direction artistique : peinture mate à la main, vue plongeante de trois quarts, lumière neutre du jour venant d'en haut à gauche. Le décor est moins saturé que les plantes, pour qu'on lise d'abord ce qui vit. La nuit, les ombres et les lueurs sont faites par le jeu, pas peintes.

## L'exercice
Avec UNIQUEMENT les sprites de ce paquet, compose une maquette crédible et jouable du lieu décrit plus bas : ce qu'un joueur verrait en arrivant, et où il jouerait. Tu ne peins rien de nouveau. Si un élément te manque, tu le notes dans une liste « ce qui manquerait ».
Claude a fait le même exercice de son côté (image `version-de-claude.jpg`). Regarde-la pour comprendre le niveau attendu, mais ne la recopie pas : on veut TA lecture du lieu, ta composition, tes choix. Les deux versions seront comparées.

## Le paquet
- `sprites/<famille>/NN.png` : les pièces du décor, détourées, à l'échelle du jeu (1 case = 64 px). `inventaire.json` donne pour chacune son nom, son type (« debout » ou « à plat ») et sa taille en cases.
- `sols/*.png` : les textures de sol, répétables. Le sol de base couvre la carte, les autres se posent en taches douces.
- `plantes/<espèce>-stade-N.png` : les plantes du lieu, stades 1 (pousse) à 5 (adulte), 205 × 205 px, pied à (102, 192).
- `composer.py` : un petit outil Python (Pillow seulement) qui rend une scène décrite en JSON. `exemple-scene.json` montre le format ; lance `python composer.py exemple-scene.json rendu.png`.
- `version-de-claude.jpg` : la composition de Claude, pour référence.

## Les règles de pose
1. Carte de 34 × 22 cases (2176 × 1408 px). Coordonnées en cases, décimales permises.
2. Une pièce se pose par le milieu de son bord bas (son pied). Ce qui est plus bas sur l'écran passe devant (l'outil s'en charge).
3. Les pièces « à plat » (traces, plaques, flore couchée, mares, îlots) collent au sol ; les pièces « debout » (rochers, touffes, souches, parois, groupes) ont du volume.
4. Échelle : garde les pièces entre 0,8 et 1,1 en général. Les petits éléments (cailloux, touffes, brindilles) peuvent descendre à 0,4-0,5 pour faire du semis. Les îlots du Marais se posent plus grands (1,3 à 1,7).
5. Pas de retouche de couleur, pas de rotation, pas de miroir (la lumière vient d'en haut à gauche).

## Ce qui rend un lieu crédible (ce que Jonas, l'auteur du jeu, a validé jusqu'ici)
- Chaque chose a une raison d'être là. La glaise affleure près de l'eau, les éboulis tombent au pied des parois, les joncs bordent les rives, la vie revient par les lisières. Écris ces raisons dans ta note.
- Des zones lisibles, des vides et des groupes. Des pièces semées partout, à égale distance, donnent un résultat « artificiel » (c'est le reproche qu'il a fait le plus souvent). Fais des grappes serrées, avec des espaces calmes entre elles, et une densité qui varie.
- Les gisements forment des TAS (amoncellements), pas des traînées. Un tas, c'est un cœur de gros affleurements serrés et une couronne de petits blocs, avec quelques cailloux autour.
- Les plantes restent lisibles : laisse de l'air autour d'elles, ne les noie pas dans le décor.
- Les sols changent par taches douces, sans bord net. Les lisières entre deux sols sont des endroits riches.
- Pas de grille visible, pas d'alignement mécanique, pas deux fois le même sprite côte à côte. Les murs et les parois sont l'exception : ce sont des modules faits pour s'aligner.
- C'est un jeu : on doit voir où l'on peut planter, ce qu'on peut exploiter, par où l'on circule.

## Ce que tu livres, dans l'ordre
1. **Ton plan**, en quelques lignes : les zones du lieu, ce qu'il s'y passe, pourquoi elles sont là, et ce que le joueur y ferait. Montre-le avant de composer, puis enchaîne si on ne te répond pas.
2. **La scène** : le fichier JSON complet et son rendu PNG (par `composer.py`). Si tu ne peux pas exécuter de Python, livre au moins le JSON.
3. **Ta critique** de ton propre rendu : ce qui marche, ce qui reste faible. Puis fais une seconde passe qui corrige ces faiblesses, et livre ce deuxième rendu.
4. **Ce qui manquerait** : les sprites qui t'auraient servi et qui ne sont pas dans le paquet, avec une phrase pour chacun.
