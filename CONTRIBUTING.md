# Proposer une amélioration

Tu travailles sur ta copie. Ta proposition arrive sous forme de *pull request* ; elle est testée automatiquement, relue, puis acceptée ou refusée. Tu ne peux rien casser.

## Avec Claude Code ou Codex

1. Sur la page GitHub du projet, clique **Fork** (ta copie), puis récupère-la : `git clone <adresse de ta copie>`.
2. Ouvre le dossier dans Claude Code ou Codex. Les règles du projet sont lues toutes seules (`AGENTS.md`, `CLAUDE.md`).
3. Demande une chose à la fois, avec le lieu exact. Exemple :

   > Rue Louis-de-Savoie 22 : la façade a trois étages et des volets verts, le jeu en montre deux et des volets gris. Voici ma photo. Corrige ce bâtiment, lance les contrôles et montre-moi une capture avant / après.

4. Regarde le résultat : `npm run jouer`, puis ouvre `checks/sortie.html`.
5. Demande-lui : « Crée une branche, envoie-la et ouvre une pull request ». Joins deux images, avant et après.

## Ce qui est accepté

- **Une proposition = un sujet.** Un bâtiment, un commerce, un défaut. C'est relu bien plus vite.
- **Vrai, pas inventé.** Dis d'où tu le sais : ta photo, une visite, une carte officielle. Si tu n'es pas sûr, écris-le.
- **Tes photos ou des photos libres seulement.** Pas de capture de Google Maps ou Street View dans le dépôt, pas de photo d'un site protégé.
- **Pas de logo.** Le nom d'un commerce s'écrit en lettres simples.
- **Pas de personne identifiable**, pas de plaque lisible, pas de nom de particulier.
- Le jeu reste fluide et les contrôles passent.

En envoyant une proposition, tu confirmes que tu en as les droits et tu acceptes qu'elle soit utilisée dans le jeu.
