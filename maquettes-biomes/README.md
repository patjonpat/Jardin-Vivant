# 🌱 Le Jardin du Labo

Une usine zen dans le navigateur : plantes, foreuses, pompes et capteurs célestes produisent, les tapis transportent tout vers le **Cœur du labo**, et la recherche se paie en fioles fabriquées par l'usine. Un escargot éclaireur explore la carte et ses quatre biomes, les plantes voisines s'accordent en harmonie, et l'Arbre-monde donne un horizon à la partie. La musique grandit avec l'usine.

- **Jouer** : ouvrir `index.html` (double-clic, ordinateur ou téléphone). Sauvegarde automatique dans le navigateur.
- **Tester** : `npm test` (Node seul, aucune dépendance).
- **Version en un fichier** : `npm run build` → `dist/jardin.html`.

## Documentation

- [`docs/conception.md`](docs/conception.md) : vision, règles du jeu, équilibrage, historique, feuille de route.
- [`CLAUDE.md`](CLAUDE.md) : architecture du code et conventions de travail.
- [`docs/projet-claude.md`](docs/projet-claude.md) : mettre en place le Projet Claude du jeu.

## Structure

```
index.html      page et ordre de chargement des scripts
style.css       interface
src/            data, world, audio, render, sim, ui, main
tests/          tests de la simulation (node --test)
tools/          assemblage en un seul fichier
docs/           conception et Projet Claude
```
