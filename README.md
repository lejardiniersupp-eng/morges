# Morges

La ville de Morges (Suisse) en 3D dans le navigateur, bâtiment par bâtiment : on s'y promène à pied ou en voiture, seul ou à plusieurs.

**Jouer en ligne :** https://morges.lucas-matos.ch (il faut un lien d'invitation)

## Améliorer le jeu

Tout le monde peut proposer. Rien n'entre dans le jeu avant d'avoir été relu et accepté.

- **Sans coder :** dans le jeu, va devant ce qui ne va pas, appuie sur **O**, explique. Ta position et une image partent avec ton texte.
- **Avec Claude Code, Codex ou à la main :** suis [CONTRIBUTING.md](CONTRIBUTING.md).

## Lancer le jeu chez soi

Il faut [Node 22](https://nodejs.org) ou plus récent.

```
npm ci
npm run jouer
```

Ouvre ensuite `checks/sortie.html` dans Chrome ou Edge. Pour essayer la version à plusieurs :

```
npm ci --prefix serveur
npm run en-ligne
```

Puis ouvre http://127.0.0.1:8860/. Le code d'invitation s'affiche avec `node serveur/main.mjs invitation`.

## Ce qu'il y a dans le dépôt

| Dossier | Contenu |
| --- | --- |
| `src/` | le jeu, un module par quartier, bâtiment ou fonction |
| `src/enligne/` | compte, création du personnage, administration |
| `serveur/` | serveur Node : comptes, sauvegardes, messages, présence |
| `tiles/` | données de la ville, calculées à partir des relevés officiels |
| `checks/` | contrôles automatiques |
| `docs/Technique.md` | tout le détail : sources, mesures, limites |

## Crédits

Relief, bâtiments et images aériennes : © swisstopo. Cartes : [OpenFreeMap](https://openfreemap.org/), [© OpenMapTiles](https://openmaptiles.org/), [© les contributeurs d'OpenStreetMap](https://www.openstreetmap.org/copyright), données dérivées sous [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Adresses : OFS, Registre fédéral des bâtiments et des logements. Photos de rue consultées comme référence : [Panoramax](https://panoramax.fr/), CC BY-SA. Personnages : [Grab3D](https://grab3d.com/models/characters/), CC0. Voiture : [Car Concept](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept), Eric Chadwick, Darmstadt Graphics Group GmbH, CC BY 4.0, modifiée. Ciel et asphalte : [Poly Haven](https://polyhaven.com/), CC0. Moteur : [Three.js](https://threejs.org/), MIT. Liste complète dans [docs/Technique.md](docs/Technique.md).
