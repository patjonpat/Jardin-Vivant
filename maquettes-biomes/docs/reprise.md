# Note de reprise (7 décembre 2026)

Pour reprendre le Jardin vivant dans une nouvelle conversation (projet claude.ai). À lire avec `CLAUDE.md` (règles, architecture) et `docs/` (conception, flux-vivants, ecologie).

## Où en est le jeu

- **Version 1.23**, publiée : https://claude.ai/artifact/4cPTKqcKDm9mU6d3z7oiGs (on republie toujours à cette adresse, depuis `dist/artifact.html` après `npm run build`).
- **Code** : dépôt GitHub `jpatiny-hub/game`, branche `claude/personal-relaxing-game-m6ysw7` (pas encore de branche principale ; à créer à partir de cet état).
- **Tests** : 124, tous verts (`npm test`). `SEED=n npm test` rend une carte tirée au hasard reproductible.
- **Historique détaillé** : `docs/conception.md` (une entrée par version) ; règles techniques à jour dans `CLAUDE.md`.

## Ce qui a été fait récemment (1.19 à 1.23)

- 1.19 : cratère (Cueilleuse d'étoiles) et sable (Cactus-citerne) ; pétrole et uranium retirés.
- 1.19.1 et 1.19.2 : bulbes à plusieurs matières, toute pousse peut devenir bulbe ; la sève en trop redescend ; une plante qui a faim dit pourquoi ; le bulbe garde ce qui servira.
- 1.20 : les ombres suspendues (lumière en trois zones par espèce, falaises, canyons, grottes, puits, lanterne vivante, photophore, Héliante).
- 1.21 : perle d'ombre, rayon de puits, Tisseuse de crépuscule, premier désir du chapitre trois.
- 1.21.1 et 1.22 : dessins retravaillés (lanterne en amour-en-cage, Héliante, Mycène épanoui, Clavaire, pousse primordiale, Lumifleur, une silhouette par plante qui assemble) ; sur la prairie, une pastille propose Lumifleur ou Clochette au lieu d'une métamorphose imposée.
- 1.23 : la Pyrolle rayonne, le Sarment ardent porte sa chaleur le long de ses lianes.

## Décisions du joueur à respecter

- **Pas de disposition en anneaux** : elle « gamifie » le monde. La disposition des biomes doit rester organique et cohérente : des ténèbres peuvent côtoyer le froid, un désert peut être gelé, l'altitude peut être chaude, froide, ténébreuse ou polluée, et s'exploiter sur le long terme. À concevoir avec soin (piste : des champs continus d'altitude, de température, d'humidité et de relief, d'où les biomes émergent ; les ombres naissent du relief).
- **La racine curieuse** : validée. Une racine part d'elle-même, une fois le chapitre deux fini, vers une zone que l'arbre ne connaît pas ; elle y peine (le noir, le froid, la sécheresse…), et le désir naît de cette rencontre. L'arbre n'annonce jamais une zone qu'il ne connaît pas (voir `docs/ecologie.md`, section 14).
- **Le nom « Serre néon »** n'a plus lieu d'être : le biome deviendra les Ténèbres (ou un nom à choisir avec le joueur).
- **Chaque biome donne une matière qu'on ne trouve que là**, dont l'utilité se révèle plus tard (perle d'ombre → graine de crépuscule).
- La lumière, la chaleur, l'eau sont de vraies conditions écologiques (vivre, croître, s'épanouir), pas des multiplicateurs ; aucun bonus de rendement.

## Le chantier en cours (pas encore commencé dans le code)

Demande du joueur, mot pour mot dans l'esprit :

1. **Des maquettes de biomes**, pour tester chaque condition avec les plantes qui conviennent, sans reprendre une partie de A à Z : d'abord les **Ténèbres**, les **Glaces** et les **Déserts**. Idée retenue : une page à part, comme la vitrine (`src/vitrine.js`, `tools/bundle.mjs`, drapeau `VITRINE=1` : aucune sauvegarde), par exemple `src/maquette.js` → `dist/maquettes.html`, avec un sélecteur de scène, le jour et la nuit, tout le moteur et les outils du jeu, de la sève à volonté. Publier comme un nouvel Artifact.
2. **Alimenter la fleurothèque** avec de nouvelles plantes pour les Glaces et les Déserts (pistes non validées : Givrine, fleur de givre qui ne vit que dans le froid et donne du givre ; Coussinet de neige, qui garde la chaleur sous lui ; Solarine, aux feuilles-miroirs qui concentrent le soleil de midi ; Rose des sables, qui ne revit que mouillée). La planche se fabrique avec un script Playwright qui appelle les vraies fonctions de dessin (`drawPlant`, `drawAsmPlant`, `drawForm`).
3. **Écrire clairement les besoins de chaque biome** : contraintes, obligations, ce qu'on y fait (s'adapter, transformer, tirer parti).
4. **Faire agir les biomes de concert** : une plante ou sa ressource sert à un autre biome, pour le conquérir. Piste : le désert donne une chaleur transportable qui réchauffe les Glaces ; les Glaces donnent de l'eau (le givre qui fond) qui rend le désert habitable ; les Ténèbres donnent la lumière captive (lanternes, photophores) pour les nuits des Glaces, et la perle d'ombre.
5. **Pourquoi l'arbre veut-il y aller ?** Une nécessité réelle, pas une annonce. Piste : l'arbre veut essaimer ; il lui faut une graine qui sache chaque climat (la graine de crépuscule est la première).

Présenter la conception au joueur avant d'implémenter les mécaniques ; les maquettes peuvent montrer le rendu avant que toutes les contraintes existent.

## Points ouverts

- **Commentaire du joueur sur l'Artifact** (fil ouvert, envoyé à Claude) : le désir « Une lumière au fond du noir » arrive de façon artificielle ; à reprendre avec la racine curieuse.
- **Sa partie en cours** : un code de sauvegarde d'avant la 1.20. Chargée dans une version récente, elle reçoit ses falaises et grottes par migration, au hasard, très loin de l'arbre (environ 60 cases) et sous la brume. La nouvelle disposition des biomes devra prévoir une migration sous la brume, sans toucher à ce qui est découvert ou enraciné.
- **Un test a échoué une fois** en 1.19.2 sans qu'on puisse le reproduire (64 graines essayées) ; s'il revient, relancer avec `SEED=n`.

## Façon de travailler (rappel)

Textes en français, vouvoiement, humour léger, jamais d'échec ni de pression. Après chaque changement : `npm test`, vérification dans le navigateur avec Playwright (jour, nuit, téléphone, aucune erreur de console), commit, push, `npm run build`, republication de l'Artifact, puis un compte rendu en français au joueur.
