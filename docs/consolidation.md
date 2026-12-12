# Lot de consolidation : proposition

*Statut : acceptée par le joueur (sept désirs, vigueur affichée en nombre sans barre, flèches retirées, paroles sur la carte). Étapes 1 à 3 faites en 1.4, étapes 4 et 5 en 1.5. Reste du chantier technique, à reprendre avec le lot B : ranger l'état de l'arbre avec les champs de carte (`PLANET_FIELDS`), retirer peu à peu le code de l'ancienne usine, dessiner les plantes à partir de paramètres. Elle fait suite à l'analyse critique de la 1.3 (voir l'historique dans `conception.md`). À faire avant le lot B de `refondation.md`.*

## Le but

Que le cœur du jeu ne trahisse plus l'usine qu'il a été. Pas de nouvelle ressource, pas de nouveau milieu : on retravaille ce qui existe, pour que l'on sente accompagner un organisme, et non remplir des commandes.

Quatre chantiers jouables, puis un chantier technique.

## 1. Retirer les restes d'usine

| Aujourd'hui | Proposé |
|---|---|
| Compteur ✨ avec son débit « +138/min » | La **vigueur** de l'arbre : une petite feuille lumineuse et un nombre, sans débit. On garde le nombre (il faut pouvoir décider d'un achat). |
| Compteur de fioles | Masqué dans l'Arbre-monde (les fioles n'y servent pas). |
| « +1 » qui flottent à chaque livraison | De petites lueurs qui montent dans le feuillage de l'arbre. |
| Flèches de sortie triangulaires sur les plantes | Retirées : la liane qui part d'une plante montre déjà où va sa récolte. Une pousse sans liane envoie sa sève par les racines. |
| Minuteur de l'averse (« 🌧️ 80 s ») | L'icône seule. |
| Infobulle d'une plante qui assemble : « 2 🪨 + 1 🔆 → 🔷 en 6 s · Reçu 0/4 » | Une phrase (« Elle souffle du verre avec du quartz et de la lumière ») ; la recette exacte en seconde ligne. Ce qu'elle a reçu se voit sur la plante : des bourgeons qui gonflent un à un. |
| Les toasts longs, qui se couvrent | Les paroles de l'arbre s'affichent au-dessus de lui, sur la carte, quelques secondes ; les toasts gardent les informations pratiques, en une ligne. |

## 2. Des désirs de natures différentes

Aujourd'hui, cinq désirs sur le même schéma (« livrer N de X »). Proposé : sept désirs, chacun apporte un **verbe** nouveau ; trois seulement sont des livraisons, et en petites quantités. La progression ne s'affiche plus « 0/5 » sur un bandeau : elle se voit sur l'arbre (sa trace se dessine peu à peu) et se lit au survol.

| | Ce que dit l'arbre | Verbe | Comblé quand | Trace laissée sur l'arbre | Cadeau |
|---|---|---|---|---|---|
| 1 | « J'ai soif. Il y a de l'eau quelque part, je la sens. » | **Étendre** | Ses racines atteignent une nappe d'eau. | Une petite source jaillit à son pied. | Les ruisseaux : une liane qui porte l'eau devient ruisseau. |
| 2 | « J'aimerais voir le ciel à travers quelque chose de clair. » | **Transformer** | 3 verres livrés (rêve, pousse qui goûte, Souffleuse). | Des feuilles de verre qui scintillent au soleil, une par verre reçu. | Mes lianes enjambent les autres. |
| 3 | « Qu'y a-t-il derrière la brume ? » | **Explorer** | L'escargot révèle une zone où vit un milieu que l'arbre ne connaît pas encore. | Une coquille vide, moussue, posée contre le tronc. | Mes lianes passent sous la terre. |
| 4 | « Quelque chose de doux, que les abeilles aimeraient. » | **Partager** | Une même plante nourrit deux destinations à la fois (sa liane se ramifie), et du nectar arrive à l'arbre. | Des fleurs de nectar, et des abeilles qui butinent autour de lui. | Les abeilles volent aussi au-dessus des lianes très fréquentées et y font fleurir des fleurs. |
| 5 | « J'aimerais entendre trois chants ensemble. » | **Composer** | Trois plantes mûres de notes différentes, voisines, forment un accord. | L'arbre fredonne : sa voix rejoint la musique du jardin. | Les plantes en accord s'épanouissent (plus grandes, plus fleuries, un peu plus généreuses). |
| 6 | « Je rêve des couleurs de l'aube. » | **Attendre** | 3 aurores livrées ; la Peintre d'aube ne peint qu'entre le crépuscule et l'aube. | La canopée s'illumine doucement à chaque lever du jour. | L'aurore éclaire le jardin la nuit, autour de l'arbre. |
| 7 | « Et maintenant, un cœur. » | **Enchaîner** | 1 cristal livré, fait d'aurore et de résine : deux plantes qui assemblent en nourrissent une troisième. | Un cœur de cristal visible dans le tronc, puis la floraison. | Fin du premier chapitre ; l'arbre annonce ses rêves lointains (lot B). |

Notes :
- La résine apparaît seulement au désir 7, quand l'arbre en a besoin pour le cristal : chaque matière arrive au moment où elle sert.
- Les désirs 1, 3 et 5 ne demandent aucune livraison : on agit sur le jardin (racines, exploration, composition).
- Les cadeaux se voient : un ruisseau, une liane qui enjambe, des abeilles, des plantes qui s'épanouissent, une lumière la nuit.
- Les parties en cours sont reprises : les désirs déjà comblés sont comptés dans la nouvelle suite.

## 3. L'arbre comme mémoire et comme présence

- **La mémoire** : les traces du tableau ci-dessus restent sur l'arbre pour toujours. En fin de chapitre, son apparence raconte la partie.
- **La curiosité** : la première fois qu'une matière le touche, il frissonne, joue une note nouvelle et luit de la couleur de cette matière. Les fois suivantes, rien de particulier.
- **L'émerveillement** : un désir comblé est un vrai moment. La canopée s'ouvre, des pétales tombent, un accord joue, puis l'arbre prononce une phrase courte.
- **Les rêves en images** : au lieu de la bulle « 🪨 + 🔆 », la silhouette fantôme de la plante rêvée flotte au-dessus de l'arbre, avec de petites lueurs aux couleurs de ses matières qui tournent autour d'elle. Quand une pousse goûte les bonnes matières, un fil de lumière ténu la relie au fantôme. La recette exacte reste dans le panneau de l'arbre et au survol.
- **La parole** : rare, courte, jamais explicative ; seulement quand un désir naît et quand il est comblé. Les conseils restent à la demande, réécrits dans la voix de l'arbre (« Je crois que le quartz aime la lumière… ») plutôt qu'en mode d'emploi.

## 4. Des lianes qui gardent l'histoire

- **Elles s'épaississent à force de servir**, comme un chemin creusé par les pas. Une liane très fréquentée fleurit ; une liane qui ne sert plus se fane doucement et redevient fine, sans aucune pénalité.
- **Des tracés en courbes** à travers les cases, comme les racines : plus d'angles droits. Les règles et les chemins logiques restent ceux de la grille.
- **Une grille plus discrète** : quadrillage atténué le jour, terrains aux bords moins carrés.

## 5. Chantier technique, avant le lot B

- **Désirs décrits par des données**, avec un type par verbe (`deliver`, `reach`, `explore`, `share`, `chord`, `moment`, `chain`) et une vérification par type dans la simulation ; un test par type.
- **Ranger l'état propre à l'arbre** (racines, formes connues, rêves) avec les autres champs d'une carte (`PLANET_FIELDS`), pour les mondes futurs.
- **Préparer la séparation des deux jeux** : l'Arbre-monde ne doit plus dépendre des exceptions glissées dans le moteur de l'usine. L'ancien jeu a son adresse ; son code peut être retiré peu à peu, en commençant par ce que l'Arbre-monde n'utilise pas.
- **Des plantes dessinées à partir de paramètres** (tige, feuilles, fleur, matière, teinte) : à commencer avec le lot B, quand les formes se multiplieront.

## Ordre proposé

1. Restes d'usine (court, effet immédiat).
2. Les sept désirs et leurs vérifications (le cœur du lot).
3. L'arbre mémoire, curiosité, émerveillement, rêves en images.
4. Lianes qui s'épaississent, tracés en courbes, grille discrète.
5. Chantier technique, puis lot B.

Chaque étape est publiée à part, pour pouvoir jouer et réagir entre deux.

## Ce qui ne change pas

Une seule graine, la métamorphose et le choix de la forme, les racines comme territoire, les plantes qui assemblent, les lianes qui se tracent seules, l'escargot, la musique, aucun échec possible.

## Questions au joueur

1. Sept désirs au lieu de cinq, dont trois sans livraison : cela vous convient-il ?
2. Garder un nombre pour la vigueur (pour décider des achats), ou le remplacer par une jauge sans chiffre ?
3. Retirer les flèches de sortie des plantes : d'accord ?
4. Les paroles de l'arbre sur la carte plutôt que dans les toasts : d'accord ?
