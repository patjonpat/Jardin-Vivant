# Mettre en place le Projet Claude

Un Projet sur claude.ai regroupe les conversations sur le jeu et leur donne les mêmes instructions et les mêmes documents de référence. Chaque nouvelle conversation part ainsi de la vision du jeu, des règles en place et de la feuille de route, sans tout réexpliquer.

## Répartition des rôles

- **Le Projet Claude** : discuter des idées, de l'équilibrage, des retours après une partie, préparer la prochaine étape.
- **Le dépôt GitHub** (`jpatiny-hub/game`) : le code, les tests et les documents qui font foi. Le travail sur le code se fait dans une session Claude Code ouverte sur ce dépôt, qui lit `CLAUDE.md` automatiquement.

## Étapes

1. Sur claude.ai, ouvrez **Projets** puis créez un projet nommé **Le Jardin du Labo**.
2. Dans les **instructions du projet**, collez le texte de la section suivante.
3. Dans les **connaissances du projet**, ajoutez :
   - `docs/conception.md` (vision, règles, historique, feuille de route) ;
   - `CLAUDE.md` (architecture et conventions) ;
   - `src/data.js` (toutes les valeurs du jeu : ressources, recettes, technologies).

   Quand votre compte GitHub sera de nouveau disponible, vous pourrez relier le dépôt aux connaissances du projet plutôt que d'y déposer les fichiers à la main. Ils resteront alors à jour.
4. Gardez le lien de la version jouable à portée de main : https://claude.ai/artifact/XEzqxpwVWPANhcQGvw2Whi

## Instructions à coller dans le projet

```
Ce projet concerne « Le Jardin du Labo », un jeu personnel de détente dans le navigateur, que je conçois avec Claude. C'est une usine zen : plantes, foreuses et pompes produisent, des tapis transportent vers le Cœur du labo, des machines à recette fabriquent les fioles qui paient la recherche.

Le document de conception (docs/conception.md) fait foi pour la vision, les règles, l'historique des décisions et la feuille de route. Les valeurs exactes sont dans src/data.js.

Ce que j'attends :
- Répondre en français.
- Respecter les piliers du jeu : zen et sans échec, logistique qui a du sens, découverte, musique, humour léger.
- Quand je propose une idée, la confronter aux piliers et à l'existant, signaler ce qu'elle rend inutile ou trop facile, puis proposer une version concrète (ressources, recettes, coûts, technologies).
- Quand je fais un retour après une partie, identifier la cause dans les règles avant de proposer une correction.
- Pour modifier le code, préparer une demande précise que je donnerai à une session Claude Code ouverte sur le dépôt jpatiny-hub/game.

Mes jeux de référence : Factorio, Satisfactory, Dyson Sphere Program, Slay the Spire, Clair Obscur: Expedition 33, Cyberpunk 2077.
```

## Tenir le projet à jour

Après chaque étape importante, la session Claude Code met à jour `docs/conception.md` (historique et feuille de route). Si les fichiers ont été ajoutés à la main dans le projet, remplacez-les par la nouvelle version.
