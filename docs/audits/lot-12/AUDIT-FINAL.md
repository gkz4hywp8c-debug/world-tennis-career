# Lot 12 — Audit final de la V10.6.0

Branche `release/v10.6.0`. **Rien n'est fusionné ni publié.** La version en ligne reste la V10.5.7.

## Verdict

- **Version technique : prête à être relue.** Aucun défaut connu ne perd une carrière, ne bloque le jeu ou ne paie deux fois.
- **Jeu : je ne le déclare pas stabilisé.** Deux défauts P1 et neuf P2 d'équilibrage restent présents en jeu. Leur correction est écrite, mais éteinte : elle change les chances de gagner et demande votre accord.
- **Vente : pas prête.** Il manque l'identité de l'éditeur, un avis juridique sur « WTT » et un essai sur un vrai iPhone.

## Bugs

Les 81 points du départ sont tous suivis dans [inventaire-final.csv](inventaire-final.csv).

| État | Nombre |
|---|---|
| Corrigé | 54 |
| Correction prête, éteinte (à autoriser) | 18, dont 2 P1 et 9 P2 |
| Partiel (éditeur, essai iPhone) | 2 |
| Ouvert, accepté et expliqué | 6, tous P3 ou P4 |
| Ouvert, votre décision (« WTT ») | 1 |

Les deux P1 éteints : la forme des adversaires bloquée à 95 (WTC-002) et le stress qui ne redescend pas seul (WTC-008).

## Contrôles

| Contrôle | Résultat |
|---|---|
| Suite complète sur GitHub | 673 tests réussis sur 673 (commit `74c8ea7`, seuls des documents ont changé depuis). En local, la suite a aussi réussi quatre fois de suite, 672 tests à chaque fois ; GitHub compte en plus un fichier d'aide |
| Installation neuve depuis la branche finale | `git clone`, `npm ci`, 672 tests réussis sur 672, démarrage et parcours complet réussis |
| Chances de gagner, comparées à la version en ligne | 3 360 matchs : mêmes scores, mêmes vainqueurs, même suite du hasard. Seul le bilan de match est ajouté |
| Parcours complet à l'écran, de la création à la retraite | Réussi, aucune erreur |
| Carrières des anciennes versions | 11 versions, de la V9.0.3 à la V10.5.5, ouvertes sans perte |
| Sauvegarde V4.4 | Non convertible, comme aujourd'hui : refusée avec un message, rien n'est effacé |
| Mise à jour V10.5.7 vers V10.6.0 en plein match | Carrière identique, jeu disponible hors ligne |
| Affichage à 320, 375, 430 et 768 px | Aucun débordement, aucune erreur |
| Longue carrière, téléphone lent simulé | 30 saisons : 2,86 Mio sur 5, ouverture en 0,9 seconde, pages en moins de 0,1 seconde |
| Version en ligne et `main` | Inchangés : 23 fichiers en ligne identiques, `main` à `ccd2fab` |

## Trouvé et corrigé pendant cet audit

- **Lien parasite :** `app/node_modules`, un lien propre à la machine de travail, était entré dans la branche. L'installation neuve l'a révélé. Il est retiré et ne peut plus revenir.
- **Test instable :** un test des sauvegardes échouait environ une fois sur quatre, sans défaut du jeu. Il supposait que trois copies tenaient au départ, ce qui dépendait du hasard. Il le garantit maintenant.
- **Test renforcé :** ce même test ne voyait pas une suppression interdite de la copie de secours. Il la détecte.

**À savoir :** `npm audit` signale trois alertes dans `linkedom`, un outil de test. Il n'est pas dans le jeu livré. La correction proposée installerait une version incompatible, je ne l'ai pas appliquée.

**Non vérifié :** vrai iPhone, Safari, lecteur d'écran réel, et exécution réelle du workflow de publication.

## Sauvegardes : récupération

- Le jeu garde trois copies de la carrière et refuse d'ouvrir un fichier abîmé sans l'effacer.
- L'export JSON reste la vraie sauvegarde de secours. Le jeu le rappelle.
- **Pas de retour simple :** après une publication de la V10.6.0, il ne faut pas remettre la V10.5.7. En cas de problème, il faut publier une correction.

## Installer et tester

    git clone --branch release/v10.6.0 https://github.com/gkz4hywp8c-debug/world-tennis-career.git
    cd world-tennis-career/app
    npm ci
    npm test
    python3 -m http.server 8000

Puis ouvrir <http://localhost:8000>. Il faut Node.js 22.15 ou plus récent, Python 3 et Pillow.

## Ce qui attend votre décision

1. **Règles sportives.** L'étude montre qu'aucune combinaison ne remplit les cinq critères. Je recommande de les laisser éteintes et d'autoriser une nouvelle étude sur les petits tournois : [étude du lot 5](../ETUDE-LOT-5-SPORT.md).
2. **Fusion dans `main`.** Elle publie le jeu automatiquement.
3. **Éditeur :** nom, adresse et contact.
4. **Nom « WTT » :** avis juridique.
5. **Essai iPhone :** [fiche de 19 essais](../../../app/TESTS-IPHONE-V10.6.0.md).
6. **Demandes de fusion n° 2 et 3 :** toujours ouvertes, je n'y ai pas touché.

Le tutoriel reste en pause.
