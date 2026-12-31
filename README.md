# WORLD TENNIS CAREER

Projet de jeu de gestion et de simulation de carrière de tennis, développé sous forme de PWA.

> **Version du code : V10.8.0**, dans le dossier `app/`. Elle n'est en ligne qu'après une publication depuis `main` ; la version en ligne se lit en haut du jeu.

## Quelle version utiliser ?

- **Jouer :** [version en ligne](https://gkz4hywp8c-debug.github.io/world-tennis-career/).
- **Code de la V10.8.0 :** [`app/`](app/README.md) et son [changelog](app/CHANGELOG-V10.8.0.md).
- **Suivi du projet :** [lots, bugs et rapports](docs/audits/SUIVI-PROJET.md).
- **Essais iPhone à faire :** [liste de contrôle](app/TESTS-IPHONE-V10.6.0.md). Les essais finaux sur un véritable iPhone (Safari et application installée) restent à effectuer.
- **Dernière archive ZIP :** [V10.5.5](archives/world-tennis-career/world-tennis-career-v10.5.5.zip), avec son [rapport d'audit](docs/audits/AUDIT-V10.5.5.md).

Les archives sont conservées pour retracer l'évolution du projet. Elles ne sont pas toutes des versions prêtes à publier.

## Organisation

- `app/` : code source, tests et ressources de la version actuelle. C'est le seul dossier publié.
- `archives/world-tennis-career/` : archives ZIP des versions du jeu principal.
- `archives/break-point-arena/` : archives du mini-jeu Break Point Arena.
- `archives/tie-break-tactique/` : archives du mini-jeu Tie-Break Tactique.
- `docs/audits/` : audits, changelogs, résultats et listes de contrôle.
- `docs/prompts/` : prompts et missions correctives.
- `.github/workflows/` : contrôles automatiques à chaque modification.
- `index.html`, `manifest.webmanifest`, `sw.js` : ancienne application V6.0 conservée à la racine pour référence. Elle n'est pas publiée.

## Lancer en local

    cd app
    python3 -m http.server 8000

Ouvrir ensuite <http://localhost:8000>. Le jeu doit être servi par un serveur : ouvrir directement le fichier HTML ne suffit pas.

## Tester

Node.js 22.15 ou plus récent, et Pillow (Python 3) pour les tests d'images :

    cd app
    npm ci
    npm test

## Publier

Toute modification de `app/` fusionnée dans `main` déclenche `.github/workflows/deploy-v10.5.5.yml` (le nom du fichier est historique). Ce workflow lance d'abord la suite de tests complète ; **si un seul test échoue, rien n'est publié**. Ne jamais travailler directement sur `main`.

## Sauvegardes et confidentialité

Ne jamais committer une sauvegarde de carrière, un export JSON personnel, un fichier de profil, un jeton, une clé API ou un mot de passe dans ce dépôt public. Les motifs de sauvegardes courants sont exclus via `.gitignore`. Les sauvegardes doivent rester dans le stockage local privé du joueur.

## Historique

Les versions précédentes et les mini-jeux sont gardés dans `archives/`. Les rapports correspondants sont dans `docs/audits/`.
