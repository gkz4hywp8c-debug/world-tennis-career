# Lot 2 — corrections de WORLD TENNIS CAREER V10.5.7

- **Branche :** `fix/lot-2-v10.5.7`, créée depuis `fix/lot-1-v10.5.7` (`dec52ee`)
- **Date :** 30 décembre 2026
- **État :** en attente de validation. Aucune PR, fusion ou publication. `main` n'a pas bougé.

## 1. Résumé

**B01, B02, B03, B08, B09, B10 et B16 sont corrigés**, un commit par correction. La forme bloquée à 95 n'a pas été touchée.

| Contrôle | Résultat |
|---|---|
| Suite complète, clone neuf | **573 réussis sur 573** |
| Tests ajoutés | 110, dont 33 pour les primes et 30 pour la finalisation |
| Probabilités de match | **identiques** : même empreinte sur 3 600 matchs, à chaque étape |
| Circuit sur 30 saisons | stable avec 3 graines simulées, et 4 dans les tests |
| Anciennes carrières | 23 rouvertes ; seule la date limite d'une invitation en cours est ajoutée |

**Trois points à connaître :**
1. **Les nouvelles primes sont actives pour les Contender 50, 75, 100 et le WTT 1000.** Toutes les autres catégories gardent leurs montants (§ 5).
2. **Les Contender sont légèrement plus difficiles**, car le joueur peut rencontrer une tête de série dès le 2e tour (§ 4).
3. **Une carrière effondrée met 2 à 5 saisons à se rétablir**, avec une saison de classement désordonné (§ 3, B03).

## 2. Commits

| Commit | Contenu |
|---|---|
| `37b6470` | Tests de reproduction, écrits avant les corrections |
| `e910d9a` | B01 — tableaux de 48 et 96 joueurs |
| `d4f34f5` | B10 — repos pendant un tournoi |
| `a979eb5` | B09 — wild cards |
| `8afa266` | B02 — points simulés, double compte, WTT Finals |
| `4c0838e` | B08 — classement des recrues |
| `b8dda37` | B16 — doubles champions |
| `1587722` | B03 — renouvellement du circuit |
| `13832c2` | Nouvelle carrière de référence |
| `f4cb2be` | Primes — un match ne peut être payé qu'une fois |
| `8f58157` | Primes — montants par tour des Contender, et tests |
| `8194354` | Primes — barème WTT 1000 |
| `a5ad674` | Finaliste en double |
| `509e999` | Matchs numérotés : aucun paiement en double après restauration |

Fichiers du jeu modifiés : `engine.js`, `app.js`, `save-guard.js`.

## 3. Corrections

### B01 — Tableaux de 48 et 96 joueurs
- **Avant :** 48 → 24 → 12 → 6 → 3 → 1,5 joueurs. La finale n'était pas reconnue et le barème tombait à 2 points.
- **Après :** 48 → 32 → 16 → 8 → 4 → 2, et 96 → 64 → 32 → 16 → 8 → 4 → 2.
- **Têtes de série :** les 16 ou 32 mieux classés du tableau sont exemptés de 1er tour. L'écran affiche « Exempté ».
- **Joueur exempté battu d'entrée :** il touche les points du 1er tour.
- **Palmarès :** finales et titres sont comptés.

| Points | 1er tour | 2e tour | 8e | Quart | Demi | Finale | Titre |
|---|---:|---:|---:|---:|---:|---:|---:|
| Contender 50, avant | 14 | 26 | 2 | 2 | 2 | 2 | 118 |
| **Contender 50, après** | **12** | **14** | **21** | **33** | **52** | **80** | **118** |

WTT 1000 : le barème de points est inchangé, mais il est maintenant réellement versé à chaque tour.

**Sauvegardes en plein tournoi :** testées à chaque tour, avant et après le match, y compris celles d'avant la correction. Le même match est conservé ; seules les places manquantes du tableau sont complétées.

**Défaut trouvé et corrigé pendant la validation :** ma première version donnait aux joueurs exemptés un adversaire trop faible. En WTT 1000, un joueur de niveau 84 classé 15e rencontrait un adversaire de niveau 78 au 2e tour, au lieu de 88. Un test bloque ce retour.

### B10 — Repos
- Refusé pendant un match.
- Immédiat entre deux tours, dans la même semaine.
- S'il fait changer de semaine, une confirmation s'affiche. « Annuler » ne fait avancer aucun jour.
- « Confirmer » vaut abandon : points acquis versés une seule fois, puis jours de repos appliqués.

### B09 — Wild cards
- Limite : 2 fois le rang d'admission, 1,5 fois pour les WTT 1000 et les Majeurs.
- Valables quatre semaines ; la durée restante est affichée.
- Jamais pour les WTT Finals ni pour un tournoi déjà accessible.
- Une invitation sans tournoi compatible est conservée jusqu'à son expiration.
- Une invitation déjà présente dans une ancienne carrière reçoit quatre semaines à partir de la reprise.

Le n° 501, qui pouvait être invité à un WTT 1000, ne reçoit plus que des Contender 50 ou 75.

### B02 — Classement et Race
- Les points simulés des adversaires sont aussi inscrits à la Race.
- Un résultat remplace celui de la même semaine un an plus tôt.
- Les WTT Finals réunissent les huit premiers de la Race.
- Le barème de difficulté entre le joueur et ses adversaires est inchangé.

| | Avant | Après |
|---|---|---|
| Plateau des WTT Finals | faux 11 saisons sur 16 | 8 sur 8 à chaque saison simulée |
| Points absents de la Race, #151 à 300 | 36 à 44 % | 0 % |
| Écart médian entre classement et Race | 70 à 101 places | 0 |

### B08 — Recrues
Le rang d'une recrue était lu dans les chiffres de son identifiant. Il dépend maintenant de son niveau.

### B16 — Doubles champions
- Si le joueur gagne un tournoi, il en est le seul champion. Les adversaires se partagent les places suivantes.
- Si son tournoi dure encore le 7e jour, le résultat du circuit attend sa sortie.
- **Finalisation :** la même règle vaut pour toutes les places. Finale perdue : le joueur est le seul finaliste et son vainqueur est le champion. Détail dans [LOT-2-FINALISATION.md](LOT-2-FINALISATION.md).

### B03 — Niveau du circuit
- Chaque recrue reçoit un potentiel : les places laissées vides dans la courbe de niveau d'origine.
- Ce calcul n'utilise ni hasard, ni aucune donnée du joueur.
- La recrue arrive sous son potentiel et l'atteint à 24 ans.
- Les 500 adversaires d'origine évoluent exactement comme avant.
- **Première saison :** cette correction seule laisse les adversaires strictement identiques avec trois graines. Les autres corrections, B02 notamment, peuvent en changer la fin.

Niveau moyen, graine 1. Les deux autres donnent des valeurs proches.

| Saison | Top 10 avant | Top 10 après | Top 100 avant | Top 100 après |
|---:|---:|---:|---:|---:|
| 1 | 93 | 93 | 86 | 86 |
| 6 | 95 | 95 | 81 | 83 |
| 11 | 95 | 95 | 74 | 81 |
| 16 | 90 | 91 | 61 | 81 |
| 21 | **50** | **90** | **49** | **83** |
| 31 | non simulé | 92 | non simulé | 81 |

**Carrières déjà effondrées**, reprises en saison 21 avec trois graines :

| Saison | Top 10 | Top 100 |
|---:|---:|---:|
| 21 | 50 | 49 |
| 22 | 50 | 49 |
| 23 | 78 à 81 | 56 à 58 |
| 24 | 88 | 68 |
| 26 | 91 à 92 | 78 |
| 31 | 93 | 85 |

En saison 22, les nouvelles recrues sont déjà fortes mais encore mal classées. Le joueur peut donc croiser des adversaires bien meilleurs que leur rang. Dans ces carrières, le haut du classement redevient plus difficile à tenir : c'est l'effet recherché.

## 4. Effet sur les carrières

Chaque correction du moteur a été simulée seule, puis avec les autres : niveaux 50, 65 et 84, trois saisons, quatre graines. B02, B08 et B03 laissent le rang de fin de 1re saison inchangé et le déplacent de 3 places au plus ensuite. B16 dépend de B02 et n'a été mesuré qu'avec les autres. B09 et B10, qui passent par l'écran, sont vérifiés par leurs tests.

**B01 est la seule à ralentir un peu les débuts.** Rang médian en fin de 1re saison, 24 graines :

| Niveau du joueur | Avant | Après |
|---:|---:|---:|
| 50 | 118 | 120 |
| 58 | 121 | 142 |
| 65 | 111 | 123 |
| 72 | 32 | 31 |

L'écart reste inférieur aux variations d'une graine à l'autre.

## 5. Primes

**Décisions validées :** montants par tour pour les Contender 50, 75 et 100, puis nouveau barème pour le WTT 1000. Futures, WTT 250, WTT 500, Majeurs et WTT Finals sont inchangés.

### Montants définitifs

Gains cumulés, en euros, selon le tour où le joueur s'arrête. Le joueur est entré au 1er tour.

| Catégorie | 1er tour | 2e tour | 3e tour | 8e | Quart | Demi | Finale | Titre |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Futures 15 | 68 | 203 | – | 443 | 863 | 1 613 | 2 963 | 4 163 |
| Futures 25 | 112 | 338 | – | 738 | 1 438 | 2 688 | 4 938 | 6 938 |
| *Contender 50, avant* | 135 | 351 | – | 567 | 783 | 999 | 1 215 | 9 720 |
| **Contender 50** | **135** | **648** | – | **1 512** | **3 024** | **5 724** | **10 584** | **14 904** |
| *Contender 75, avant* | 180 | 468 | – | 756 | 1 044 | 1 332 | 1 620 | 12 960 |
| **Contender 75** | **180** | **864** | – | **2 016** | **4 032** | **7 632** | **14 112** | **19 872** |
| *Contender 100, avant* | 275 | 715 | – | 1 155 | 1 595 | 2 035 | 2 475 | 19 800 |
| **Contender 100** | **275** | **1 320** | – | **3 080** | **6 160** | **11 660** | **21 560** | **30 360** |
| WTT 250 | 5 200 | – | – | 15 600 | 33 800 | 66 300 | 124 800 | 176 800 |
| WTT 500 | 7 200 | 21 600 | – | 47 200 | 92 000 | 172 000 | 316 000 | 444 000 |
| *WTT 1000, avant* | 13 750 | 35 750 | 57 750 | 79 750 | 101 750 | 123 750 | 145 750 | 1 012 000 |
| **WTT 1000** | **13 750** | **35 750** | **57 750** | **99 000** | **176 000** | **321 750** | **541 750** | **1 012 000** |
| *WTT 1000 exempté, avant* | – | 13 750 | 35 750 | 57 750 | 79 750 | 101 750 | 123 750 | 990 000 |
| **WTT 1000 exempté** | – | **13 750** | **35 750** | **77 000** | **154 000** | **299 750** | **519 750** | **990 000** |
| Majeur | 25 000 | 80 000 | 170 000 | 330 000 | 610 000 | 1 110 000 | 2 010 000 | 2 810 000 |
| WTT Finals | – | – | – | – | 112 500 | 337 500 | 742 500 | 1 102 500 |

Les WTT Finals suivent le tableau du jeu : quart, demi, finale. 

**Exemption :** ce n'est pas une victoire. Elle ne donne ni prime, ni point, ni match gagné. Une tête de série battue à son premier match touche la prime de ce match : 13 750 € en WTT 1000, 432 € en Contender 50.

### Cohérence

- Dans chaque catégorie, chaque tour rapporte plus que le précédent.
- Futures 15, Futures 25, Contender 50, 75, 100 puis WTT 250 : à stade égal, la catégorie supérieure paie toujours davantage. Avant, un finaliste de Contender 50 gagnait moins qu'un finaliste de Futures 25.
- **WTT 1000 :** il paie plus que le WTT 500 et moins qu'un Majeur, à stade égal comme à nombre de victoires égal. Avant, un finaliste touchait 145 750 €, contre 316 000 € en WTT 500.
- **Seule exception :** une tête de série battue d'entrée touche 13 750 €, contre 21 600 € au 2e tour d'un WTT 500. Elle n'a gagné aucun match, et ses points suivent la même règle.

### Effet des primes Contender sur huit saisons

Trois graines par niveau. Les parcours sont strictement identiques avant et après ; seuls les gains en Contender changent.

| Niveau | Gains Contender avant → après | Argent S1 avant → après | Argent S8 avant → après |
|---:|---|---|---|
| 45 | 5 663 → 17 390 € | 21 211 → 24 140 € | 4 097 916 → 4 109 643 € |
| 58 | 5 589 → 16 024 € | 32 834 → 38 562 € | 4 782 534 → 4 792 969 € |
| 70 | 6 044 → 14 574 € | 140 251 → 143 546 € | 4 771 761 → 4 780 291 € |
| 84 | 26 770 → 76 882 € | 603 167 → 620 789 € | 5 760 491 → 5 810 603 € |

Le coup de pouce se voit surtout en première saison, de 2 à 17 %. Après huit saisons, il reste sous 1 %.

### Effet du barème WTT 1000 sur 20 saisons

Mêmes 20 carrières et mêmes graines que dans l'étude, rejouées avec le code définitif. Argent moyen, avant → après :

| Niveau de départ | 1 saison | 5 saisons | 10 saisons | 20 saisons |
|---:|---|---|---|---|
| 50 | 73 244 € (=) | 2,57 → 2,59 M€ (+0,6 %) | 5,76 → 5,81 M€ (+0,8 %) | 12,23 → 12,32 M€ (+0,7 %) |
| 60 | 21 990 € (=) | 2,47 → 2,49 M€ (+0,8 %) | 5,83 → 5,86 M€ (+0,6 %) | 12,47 → 12,57 M€ (+0,8 %) |
| 70 | 182 706 € (=) | 2,81 → 2,84 M€ (+1,0 %) | 6,14 → 6,18 M€ (+0,7 %) | 12,78 → 12,87 M€ (+0,7 %) |
| 80 | 540 090 € (=) | 3,19 → 3,21 M€ (+0,5 %) | 6,54 → 6,57 M€ (+0,4 %) | 13,88 → 14,28 M€ (+2,9 %) |
| 90 | 2,09 → 2,23 M€ (+6,7 %) | 7,19 → 8,32 M€ (+15,6 %) | 16,47 → 18,79 M€ (+14,1 %) | 135,29 → 139,97 M€ (+3,5 %) |

- Les 20 parcours sont identiques match par match : résultats, rangs et niveaux. Seules les primes WTT 1000 changent.
- La hausse touche surtout les très bons joueurs, qui atteignent souvent les derniers tours.
- Les simulations comptent voyages et sponsors, mais pas le staff, l'entraînement ni les achats.

### Versement

- **Moment :** la prime est versée à la fin de chaque match, jamais à la fin du tournoi.
- **Abandon et repos confirmé :** les gains des matchs joués sont gardés, rien n'est ajouté. Abandonner avant le premier match rapporte 0 €.
- **Forfait :** le jeu n'a pas de forfait distinct. Quitter un tournoi suit la règle de l'abandon.
- **Reprise et rechargement :** même montant à chaque tour. Si l'application se ferme entre la fin du match et le versement, la prime est versée une seule fois à la reprise.
- **Versement unique :** la protection reposait sur un drapeau. En le remettant à zéro dans un test, le même match était payé deux fois et le joueur avançait de deux tours. Aucun chemin normal de l'écran n'y menait. Les matchs sont maintenant numérotés et tout numéro déjà payé est clos, même après la restauration d'une ancienne sauvegarde. Cela bloque aussi les points, l'XP et les statistiques en double.
- **Anciennes carrières :** aucun recalcul. Argent, total des primes, historique, journal financier et archives restent identiques. Un tournoi Contender ou WTT 1000 en cours suit les nouveaux montants à partir du match suivant.

### Ce qui n'a pas bougé

| Contrôle avant / après | Résultat |
|---|---|
| Probabilités, 3 600 matchs | empreinte identique |
| Points simulés, tous les tournois et tous les tours | aucun écart |
| Classement et évolution des adversaires, trois graines | identiques |
| Saison entière dans l'application, trois graines | seul l'argent change |
| 20 carrières de 20 saisons | parcours identiques |
| 23 anciennes carrières, à l'ouverture puis après deux semaines | aucun écart |

## 6. Tests

- Aucun test supprimé ni affaibli. Les fichiers de test existants ne sont pas modifiés ; deux de leurs outils communs sont adaptés.
- **Primes :** 33 tests. Chaque catégorie est vérifiée à chaque tour, en défaite et en victoire. Neuf d'entre elles sont aussi jouées dans l'application, avec rechargement à chaque tour ; les WTT Finals sont vérifiées par le barème seul. Les quatre catégories avec exemption sont rejouées comme tête de série. Un premier test d'exemption, limité au Contender 50, a été remplacé par ces quatre tests plus complets.
- **Verrou du moteur** (`engine-lock.mjs`) : chaque écart du lot 2 est inscrit dans une liste fermée. Toute autre modification du moteur fait échouer les tests.
- **Carrière de référence V10.5.2 :** conservée à l'identique. Elle contenait les bugs corrigés, elle est donc rejouée sur le moteur d'avant le lot 2.
- **Nouvelle référence** pour le moteur actuel :

| Carrière simulée | Référence V10.5.2, sem. 26 / 52 / 104 | Lot 2 |
|---|---|---|
| Niveau 56, Futures | #363 / 251 / 209 | #363 / 251 / 205 |
| Niveau 56, plus haut niveau | #448 / 113 / 22 | #465 / 121 / 25 |
| Niveau 75, Futures | #131 / 111 / 114 | #131 / 111 / 114 |
| Niveau 75, plus haut niveau | #48 / 24 / 22 | #82 / 26 / 22 |

**Autres contrôles :**
- La vraie sauvegarde fournie s'ouvre et avance de huit semaines : argent et caractéristiques sont intacts à l'ouverture.
- La version en ligne relit cette carrière, ainsi qu'une carrière du lot 2 en plein Contender, jouée jusqu'au titre.
- Taille d'une sauvegarde après huit saisons : +4 %.
- Chromium en 375, 390 et 430 px : wild card, exemption et confirmation du repos s'affichent sans débordement ni erreur.

## 7. Risques restants

- **iPhone :** aucun test sur un appareil réel.
- **Repos qui change de semaine :** l'historique hebdomadaire et l'imprévu de cette semaine sont sautés, comme avant.
- **Écart d'un jour entre classement et Race :** un résultat vieux d'un an compte encore le jour anniversaire si l'adversaire n'a pas rejoué. C'est la règle du joueur depuis le lot 1.
- **Libellé « Wild card » dans les tableaux :** l'entrée automatique des joueurs proches de la limite porte le même nom que l'invitation. Elle n'a pas changé.
- **Forme à 95 :** non traitée, comme demandé.
- **Argent abondant :** un joueur ordinaire accumule environ 600 000 € par saison, et un champion dépasse 100 M€ en 20 saisons. C'était déjà le cas avant ce lot ; le corriger demanderait de revoir les dépenses ou toutes les grosses primes.
- **Version :** toujours 10.5.7. Elle devra être augmentée avant toute publication.
- **Simulations :** les carrières de comparaison suivent une stratégie automatique. Une vraie partie donnera d'autres montants.

## 8. Suite

J'attends votre autorisation avant toute PR, fusion ou publication.
