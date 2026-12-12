# Des flux vivants : quitter la logique de l'usine (proposition)

*Statut : validée par le joueur (deuxième tour, ci-dessous). Étape 1, le nettoyage du code, faite en 1.11 ; étape 2, plantes et désirs nourris (1.12) et la sève comme rythme (1.13) ; étape 3, le mycélium, en 1.14 ; étape 4, le tubercule et les rythmes, en 1.15 ; étape 5, lire les flux, en 1.16. Les cinq étapes sont faites.*

## 1. Le problème : l'accumulation

Aujourd'hui, une plante qui assemble est une machine : elle reçoit des quantités fixes (2 quartz + 1 lumière), garde un stock, produit un objet, et se bloque si personne ne l'emporte. L'arbre compte des objets livrés (« Verre 2/3 »). C'est la logique d'une usine : des unités qu'on empile et qu'on achemine.

## 2. Ce que je propose : des flux, pas des stocks

**Les plantes ne fabriquent plus des objets, elles sont nourries.** Chaque plante qui assemble a une *vigueur* (une jauge invisible, lue sur la plante elle-même) qui monte quand ses deux matières arrivent, et redescend doucement sinon. Quand elle est bien nourrie, elle s'épanouit (couronne ouverte, lumière) et **envoie un flux** de ce qu'elle produit le long de sa liane. Plus de quantités exactes, plus de blocage : une plante mal nourrie produit lentement, jamais zéro, jamais d'engorgement.

**L'arbre ne compte plus des objets, il se nourrit d'un flux.** Un désir comme « le ciel clair » devient : *être nourri de verre pendant un moment*. Sa trace se dessine au fur et à mesure (les feuilles de verre poussent tant que le verre coule), et le désir est comblé quand elle est complète. On lit l'avancée sur l'arbre, pas dans un compteur.

**La vigueur (🍃) reste un nombre**, puisque vous la vouliez visible, mais elle devient la seule « réserve » du jeu : la sève qui monte.

Ce qui disparaît : stocks des plantes, quantités par recette, blocages, compteurs « 2/3 ». Ce qui reste : les recettes comme *affinités* (la Souffleuse aime le quartz et la lumière), les lianes, les rêves, les métamorphoses.

## 3. Mycélium et tubercules, dans cette logique

**Le mycélium : un partage local, sans liane.** Les plantes enracinées proches les unes des autres (deux ou trois cases) se partagent leurs matières par le mycélium : une plante qui assemble dont une matière manque la reçoit d'une voisine qui la produit, lentement, une toutes les 4 s au début, plus vite au fil des découvertes (comme validé). Les lianes restent pour les longues distances et les directions choisies ; le mycélium fait le liant entre voisines. On le voit : filaments pâles, lueur qui circule (le prototype validé). C'est aussi la première réponse à la densité : beaucoup de lianes courtes deviennent inutiles.

**Le tubercule : une réserve de vigueur, pas un entrepôt.** Une forme de la pousse sur l'argile (le bulbe du prototype). Il ne range pas des objets : il **garde la vigueur d'un flux** quand il y en a trop, et la rend quand le flux faiblit (la nuit, par exemple, pour une Lumifleur qui ne donne plus). On le lit à son volume (vide, gonflé, plein, qui rend), sans inventaire. Il lisse les flux au lieu de stocker des choses.

## 4. La densité

Les boutures déplacent le problème ; il faut aussi le rendre lisible. Dans l'ordre d'efficacité :

1. **Moins de lianes** : le mycélium remplace les liaisons courtes entre voisines, et une plante qui assemble posée contre sa source la reçoit directement.
2. **Des foyers** : chaque bouture devient un petit jardin à elle, avec son mycélium ; l'arbre n'est plus le seul point de convergence.
3. **Lire par la main** : toucher une plante met en lumière ses liens (ce qui la nourrit, où va ce qu'elle donne) et estompe le reste. Un geste « Vue des flux » montre tout le réseau en lumière la nuit, comme une radiographie, et un autre le masque pour ne voir que le jardin.
4. **Des lianes qui se rangent** : celles qui suivent le même chemin se tressent en une seule tige plus épaisse.

## 5. Le nettoyage du code

Avant tout cela, j'enlève l'ancienne usine du code (labo, recherches, énergie, pétrole, pollution, planètes, lignées, serre, foreuses, réserves en boîte…) sans rien changer à l'écran. Cela simplifie la simulation (les exceptions « si Arbre-monde » disparaissent) et rend les flux possibles. L'ancienne partie reste jouable à son adresse (0.84) ; les tests de ces systèmes partent avec eux.

## Ordre proposé

1. Nettoyage du code (invisible).
2. Les flux : plantes nourries, désirs nourris (le cœur du changement).
3. Le mycélium entre voisines.
4. Le tubercule.
5. La lecture des flux (mise en lumière au toucher, vue des flux, lianes tressées).

## Questions au joueur

1. Les désirs « nourris » plutôt que comptés : est-ce que cela vous parle ?
2. Le mycélium automatique entre voisines enracinées, sans geste : d'accord, ou préférez-vous le poser vous-même ?
3. Peut-on retirer pour de bon l'ancienne usine du code (elle reste jouable à son ancienne adresse) ?

## Réponses du joueur et précisions (deuxième tour)

- Désirs nourris : oui (« on quitte la logique de l'usine, on entre dans la complexité du vivant »).
- Ancienne usine : à retirer du code, et l'ancienne adresse (0.84) peut être supprimée.
- Vigueur : pas obligatoire. Proposition : **la sève comme rythme, pas comme réserve.** Chaque geste (racine, prairie, pousse, bouture) devient une *croissance* que l'arbre mène au rythme de la sève qui monte : la racine avance case après case, la prairie s'étend, la bouture grandit. Plus on nourrit l'arbre, plus il pousse vite. On n'accumule rien : on voit la sève monter dans le tronc et alimenter ce qui pousse. On peut lancer plusieurs croissances ; elles se partagent la sève.
- Tubercule : ne le garder que s'il est utile. Il le devient si les plantes ont un **rythme** : la Lumifleur ne donne sa lumière que le jour (photosynthèse), le Mycène ses spores que la nuit. Une plante qui a besoin des deux (les lunes : verre et spores ; une future recette lumière et spores) ne peut alors être nourrie qu'en gardant la lumière du jour pour la nuit, ou l'inverse : c'est le rôle du tubercule, qui garde le flux du jour et le rend la nuit. Sans ce rythme, pas de tubercule.
- Mycélium : automatique entre plantes enracinées proches (deux cases au début, plus loin ensuite). Orchestration :
  1. **Composer par la place** : une pousse posée entre une Peintre d'aube et une Résinière, à portée de mycélium, est nourrie des deux sans aucune liane. Le jardin se compose en plaçant les plantes.
  2. **Les lianes pour le loin et pour la direction** : on les tire comme aujourd'hui quand les plantes sont éloignées.
  3. **Le relais** : quand une liane relie deux plantes déjà à portée de mycélium, un petit bourgeon apparaît sur elle ; le toucher la remplace par du mycélium (la liane se fane, les filaments apparaissent). Rien ne change sans le joueur.
- Idées gardées pour plus tard : descendre dans les profondeurs de la terre (minéraux magiques), plantes rares et bioluminescentes, biomes à explorer, toujours avec l'arbre qui s'étend.

## Le tubercule : troisième tour

- Proposition : une plante à part entière, forme de la pousse sur l'argile (le Bulbe d'argile du prototype), plutôt qu'une croissance spontanée (rien ne change sans le joueur). Il garde une matière à la fois : il prend ce qui est en trop (par le mycélium, ce qu'aucune voisine ne réclame ; par une liane, ce qu'on lui envoie) et le rend dès qu'une voisine en a faim et que rien d'autre ne la nourrit. Le jour et la nuit viennent tout seuls des rythmes des plantes. On le lit à son volume.
- Réponses du joueur : (1) la Lumifleur ne donne que le jour, d'accord, et d'autres plantes pourront avoir des rythmes semblables ; (2) le bulbe seul sur l'argile pour l'instant, avec « Rester pousse » (une seconde forme plus tard, pourquoi pas une Potière) ; (3) une argile garantie sous la brume, et un désir du chapitre deux qui l'amène avant « Voir dans la brume ».
- Question ouverte du joueur : la plante, une fois poussée sur l'argile, est-elle déplaçable, ou est-ce de la nourrir d'argile qui la change ?
- Décision (quatrième tour) : c'est de nourrir une pousse d'argile qui la change. Sur l'argile, la pousse devient Potière (elle donne l'argile) ; ailleurs, une pousse qui goûte l'argile devient un bulbe, là où elle est, et ne se déplace pas ensuite. Fait en 1.15.

