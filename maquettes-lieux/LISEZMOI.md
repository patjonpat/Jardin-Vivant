# Maquette jouable des lieux peints (13 déc. 2026)

Artifact : https://claude.ai/artifact/EiNpk5fh7d9dSgP2rdHYw3 (slug 6f0dbf03-551e-4578-9c70-f0016d556e3a), publié depuis page/ (publish_files, 12 fichiers).

- page/index.html : moteur (sols en motifs + taches, pièces triées par profondeur, plantes en tranches qui ploient, lumière jour/crépuscule/nuit par voile multiplié percé de lumières, prairie peinte au geste, plantation qui grandit).
- page/lieux.js : la composition de chaque lieu (sol de base, taches de sol, pièces posées, éléments qui s'allument, plantes, palette). Coordonnées en cases (1 case = 64 px).
- page/a-<univers>.js, a-plantes.js : images en data URI (pièces découpées en demi-taille, sols en 627 px).
- outils/cut.py : découpe des planches magenta (seuil 35, 110 pour les Ténèbres ; regroupement par dilatation, 2 pour chaud/étape 5). outils/prep.py : sols (teintes corrigées, couture de la neige). Les pièces sont numérotées dans l'ordre de lecture des planches.
