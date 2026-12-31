# Règles pour les assistants de code

Jeu 3D de la ville de Morges, dans le navigateur (Three.js 0.160). Objectif : que chaque bâtiment ressemble au vrai. Textes, commentaires et noms en français.

## Avant de commencer

- `npm ci`, puis `node build.mjs --test` (produit `checks/test.html`, avec `window.testAPI`).
- `docs/Technique.md` décrit les sources et les mesures. `build.mjs` donne l'ordre de chargement.

## Comment le code est fait

- Tous les fichiers de `src/*.js` sont mis bout à bout dans une seule fonction (`src/start.js`, repère `/* GAME */`). Ils partagent la même portée : pas d'`import`, pas d'`export`, et un nom déclaré deux fois casse la construction. Entoure ton code de `{ … }` pour garder tes noms chez toi.
- Un nouveau bâtiment ou quartier = un nouveau fichier `src/<nom>.js`, ajouté dans la liste `files` de `build.mjs`, après `commerces`.
- Repère : x vers l'est, z vers le sud, y vers le haut, en mètres. Origine 6,49670° E, 46,50669° N, altitude 372 m. `groundY(x,z)` donne le sol.
- Aides existantes : `src/core.js`, `src/architecture.js`, `src/facadesRue.js` (façades décrites travée par travée, exemples dans `src/maisonsRue.js`), `src/commerces.js` (vitrines et enseignes). Réutilise-les.
- `tiles/*.json` est calculé par des outils qui ne sont pas dans ce dépôt : ne le modifie pas à la main. Corrige dans un module de `src/`.
- En ligne : `src/enligne.js` et `src/enligne/`, serveur dans `serveur/`. Hors ligne, `EN` est nul et rien de cela ne doit s'exécuter.

## Règles

- Rien d'inventé : une cote, une couleur ou un commerce a une source, notée en commentaire. Ce qui est estimé est dit estimé.
- Aucune image copiée d'un site, aucun logo, aucune personne ou plaque identifiable. Les noms de commerces en lettres simples.
- Pas de mur invisible : une collision correspond à un volume que l'on voit.
- Mémoire : passe par `buffer()` et `displayBlock()` (`src/architecture.js`), qui compactent et vident les listes. `LEGER` est vrai sur téléphone, `testAPI.memoire()` donne le poids par famille.
- Fluidité : fusionne les géométries, réutilise les matières, pas de nouvelle texture lourde ni de lumière supplémentaire.
- Une seule chose par proposition ; ne reformate pas les fichiers existants.
- N'ajoute aucune dépendance, aucun appel réseau, aucun traceur.

## Contrôles à lancer avant de proposer

```
node build.mjs --test
python -X utf8 checks/play.py
python -X utf8 checks/station.py
node --test serveur/test/serveur.test.mjs     # si serveur/ ou src/enligne* a changé
python -X utf8 checks/enligne.py              # même cas
python -X utf8 checks/telephone.py            # écran tactile, si src/tactile.js ou l’interface a changé
```

Python : `pip install playwright` puis `playwright install chromium`. Une capture d'un endroit : `python checks/view.py gare` écrit `checks/gare.png` ; les vues sont listées en tête du fichier.

Décris dans la proposition ce que tu as vérifié, et ce que tu n'as pas pu vérifier.
