# Lot 2 — finalisation

- **Branche :** `fix/lot-2-v10.5.7`
- **Date :** 30 décembre 2026
- **État :** en attente de validation. Aucune PR, fusion ou publication.
- **Détail des corrections précédentes :** [LOT-2-CORRECTIONS.md](LOT-2-CORRECTIONS.md)

## 1. Résumé

Les deux derniers défauts du lot 2 sont corrigés.

| Contrôle | Résultat |
|---|---|
| Suite complète, clone neuf, `npm test` | **573 réussis, 0 échec, 0 ignoré** |
| Tests ajoutés | 30, dans `app/tests/lot2-finalisation.test.mjs` |
| Tests supprimés ou modifiés | aucun |
| Probabilités, points, primes, offres | empreintes identiques avant et après |
| 23 anciennes carrières, à l'ouverture puis après deux semaines | aucun écart |

Le bilan de 543 tests annoncé auparavant a été vérifié : 543 + 30 = 573. Ce nombre comprend `_png-corners.mjs`, un outil sans vérification que la commande officielle compte comme un test.

## 2. État vérifié au départ

| Branche | Commit |
|---|---|
| `main` | `ccd2fab` |
| `fix/lot-1-v10.5.7` | `dec52ee` |
| `fix/lot-2-v10.5.7` | `84e6817`, qui contient le lot 1 et `main` |

## 3. Bloc A — Finaliste en double

**Défaut confirmé.** Quand le joueur perdait en finale, le circuit simulé désignait un champion et un finaliste sans tenir compte de lui. Deux conséquences :
1. un adversaire recevait aussi les points de finaliste ;
2. **le champion annoncé n'était en général pas celui qui avait battu le joueur.** Ce second point n'avait pas été signalé.

**Cause :** `awardWorldEvent` (`engine.js`) ne connaissait que le cas « le joueur est champion ».

**Correction**
- La place du joueur et son dernier adversaire sont enregistrés à sa sortie (`playerRun`).
- Cette place n'est donnée à aucun adversaire, quel que soit le tour.
- Celui qui a battu le joueur finit devant lui. En finale, il est donc le champion.
- Un adversaire présent dans le tableau du joueur ne dispute pas un autre tournoi la même semaine.

**Vérifié pour les dix catégories** (Futures 15 et 25, Contender 50, 75 et 100, WTT 250, 500, 1000, Majeur, WTT Finals), en finale perdue, en titre et en demi-finale perdue :
- un seul champion et un seul finaliste ;
- mêmes points au classement mondial et à la Race, sans doublon ;
- palmarès, finales et trophées du joueur justes ;
- même résultat après un rechargement, si le tournoi finit après le 7e jour, ou en cas d'abandon ;
- ancienne sauvegarde dont la finale est déjà perdue : la règle s'applique aussi.

Avant la correction, les 23 tests de ce bloc échouaient. Les premiers échecs portaient sur le champion ou les points attendus. Quatre défauts de mes propres tests ont été corrigés en cours de route ; aucun ne concernait le jeu.

## 4. Bloc B — Paiement après restauration

**Scénario demandé :** A payé, B payé, restauration d'une sauvegarde contenant A, nouvel essai sur A.

**Défaut confirmé.** Seul l'identifiant du dernier match payé était retenu. Après B, celui de A était oublié : A pouvait être crédité une seconde fois si son drapeau de paiement était perdu. Aucun chemin normal de l'écran n'y menait.

**Correction**
- Chaque match reçoit un numéro croissant, enregistré avec la carrière.
- Tout numéro inférieur ou égal au dernier payé est définitivement clos. Deux nombres suffisent, donc la sauvegarde ne grossit pas avec les saisons.
- Un match d'une ancienne version, sans numéro, est reconnu par son identifiant puis par sa date de création.
- Un compteur abîmé est ignoré : il ne bloque jamais la carrière.

**Données contrôlées, aucune créditée deux fois :** argent, points, Race, XP, statistiques, historique, journal financier, moments de carrière, rivalités, objectifs, records, trophées, énergie, forme, confiance, popularité, tour en cours.

| Situation | Résultat |
|---|---|
| A réapparaît dans la carrière après B | aucun crédit |
| Restauration de A, drapeau intact ou effacé | carrière revenue à A, payé une seule fois |
| Suite de la carrière restaurée | match suivant payé normalement, une fois |
| Retour à la carrière d'avant import, essais sur A et B | aucun crédit |
| Deux onglets, l'un resté sur A | écriture refusée, B conservé |
| Match terminé d'une ancienne version, non payé | payé une fois |
| Match créé par une version sans numéros | payé une fois |

**Dans Chromium**, avec le vrai champ d'import, un rechargement et un second onglet :

| Étape | Argent | Matchs | XP |
|---|---:|---:|---:|
| Départ | 99 875 € | 167 | 20 |
| A payé | 99 958 € | 168 | 28 |
| B payé | 100 108 € | 169 | 37 |
| A restauré, drapeau effacé | 99 958 € | 168 | 28 |
| Nouvel essai, rechargement, second onglet | 99 958 € | 168 | 28 |

**À savoir :** restaurer une ancienne sauvegarde ramène toute la carrière à ce moment-là. Le match B n'existe plus dans cette carrière et peut être rejoué. C'est le principe d'une restauration, pas un double paiement.

## 5. Commits

| Commit | Contenu |
|---|---|
| `a5ad674` | Bloc A et ses tests |
| `509e999` | Bloc B et ses tests |
| `be16cfc` | Test supplémentaire du bloc B |

Fichiers du jeu modifiés : `engine.js`, `app.js`, `save-guard.js`.

## 6. Limites

- **iPhone :** aucun test sur un appareil réel.
- **Autres places du tableau :** le tableau affiché au joueur et le classement simulé du tournoi restent deux calculs distincts. Seuls la place du joueur et son vainqueur sont garantis cohérents.
- **Résultats passés :** les semaines déjà simulées ne sont pas recalculées.
- **Version :** toujours 10.5.7, à augmenter avant toute publication.
