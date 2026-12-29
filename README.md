# WORLD TENNIS CAREER

Projet de jeu de gestion et de simulation de carrière de tennis, développé sous forme de PWA.

> **État du dépôt au 29 décembre 2026 :** l'archive de référence la plus récente présente ici est **V10.5.5**. Le fichier `index.html` à la racine est encore l'ancienne application **V6.0**. Il n'est donc pas correct de présenter le site servi depuis la racine comme étant V10.5.5.

## Quelle version utiliser ?

- **Dernière archive documentée :** [WORLD TENNIS CAREER V10.5.5](archives/world-tennis-career/world-tennis-career-v10.5.5.zip)
- **Audit V10.5.5 :** [rapport d'audit](docs/audits/AUDIT-V10.5.5.md)
- **Changelog V10.5.5 :** [modifications](docs/audits/CHANGELOG-V10.5.5.md)
- **Points restant à contrôler :** [éléments non résolus](docs/audits/UNRESOLVED-V10.5.5.md)

Les archives sont conservées pour retracer l'évolution du projet. Elles ne sont pas toutes des versions prêtes à publier. L'audit V10.5.5 signale notamment que les essais finaux sur un véritable iPhone Safari / PWA restent à effectuer.

## Organisation

- `archives/world-tennis-career/` : archives ZIP des versions du jeu principal.
- `archives/break-point-arena/` : archives du mini-jeu Break Point Arena.
- `archives/tie-break-tactique/` : archives du mini-jeu Tie-Break Tactique.
- `docs/audits/` : audits, changelogs, résultats et listes de contrôle.
- `docs/prompts/` : prompts et missions correctives.
- `.github/workflows/` : contrôles automatiques à chaque modification.
- `index.html`, `manifest.webmanifest`, `sw.js` : ancienne application V6.0 conservée à la racine pour référence, pas la V10.5.5.

## Lancer / publier

Pour l'instant, ne configure pas GitHub Pages sur cette racine en prétendant servir V10.5.5 : le point d'entrée présent (`index.html`) est estampillé V6.0. La V10.5.5 doit d'abord être extraite et vérifiée comme application complète avant de remplacer le point d'entrée ou d'activer une nouvelle publication.

Pour tester une archive, télécharger le ZIP correspondant, l'extraire, puis ouvrir le fichier HTML d'entrée dans un navigateur compatible. Pour une PWA installable, le site doit être servi en HTTPS et son manifeste / service worker doivent être servis depuis le bon chemin.

## Qualité

Le rapport V10.5.5 fourni dans le dépôt annonce 330 tests réussis sur 330, sur trois exécutions. Ce résultat est **un résultat documenté**, pas une preuve que le dépôt GitHub l'a relancé lui-même. Le workflow GitHub Actions ajouté ici extrait l'archive V10.5.5, exécute les tests npm disponibles et vérifie la syntaxe des fichiers JavaScript trouvés.

## Sauvegardes et confidentialité

Ne jamais committer une sauvegarde de carrière, un export JSON personnel, un fichier de profil, un jeton, une clé API ou un mot de passe dans ce dépôt public. Les motifs de sauvegardes courants sont exclus via `.gitignore`. Les sauvegardes doivent rester dans le stockage local privé du joueur.

## Historique

Les versions précédentes et les mini-jeux sont gardés dans `archives/`. Les rapports correspondants sont dans `docs/audits/`. Les fichiers d'archive sont des instantanés ; le dépôt n'est pas encore une base de code source V10.5.5 décompressée et prête à être publiée.
