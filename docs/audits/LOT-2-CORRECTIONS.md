# Lot 2 — corrections de WORLD TENNIS CAREER V10.5.7

- **Branche :** `fix/lot-2-v10.5.7`, créée depuis `fix/lot-1-v10.5.7` (`dec52ee`)
- **Date :** 30 décembre 2026
- **État :** en attente de validation. Aucune PR, fusion ou publication. `main` n'a pas bougé.

## 1. Résumé

**B01, B02, B03, B08, B09, B10 et B16 sont corrigés**, un commit par correction. La forme bloquée à 95 n'a pas été touchée.

| Contrôle | Résultat |
|---|---|
| Suite complète, clone neuf | **510 réussis sur 510** |
| Tests ajoutés | 47 |
| Probabilités de match | **identiques** : même empreinte sur 3 600 matchs, à chaque étape |
| Circuit sur 30 saisons | stable avec 3 graines simulées, et 4 dans les tests |
| Anciennes carrières | 23 rouvertes ; seule la date limite d'une invitation en cours est ajoutée |

**Trois points à connaître :**
1. **Les nouvelles primes ne sont pas activées.** Les anciens montants restent en place jusqu'à votre décision (§ 5).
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

WTT 1000 : le barème est inchangé, mais il est maintenant réellement versé à chaque tour.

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

## 5. Primes : à décider

Les pourcentages existants prévoient un montant par tour, mais les tableaux de 48 et 96 ne les atteignaient presque jamais. **Ils ont été testés sans être activés.** Gains cumulés selon le tour où le joueur s'arrête :

| Catégorie | | 1er tour | 2e tour | 8e | Quart | Demi | Finale | Titre |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Contender 50 | actuel | 135 € | 351 € | 567 € | 783 € | 999 € | 1 215 € | 9 720 € |
| | testé | 135 € | 648 € | 1 512 € | 3 024 € | 5 724 € | 10 584 € | 14 904 € |
| Contender 75 | actuel | 180 € | 468 € | 756 € | 1 044 € | 1 332 € | 1 620 € | 12 960 € |
| | testé | 180 € | 864 € | 2 016 € | 4 032 € | 7 632 € | 14 112 € | 19 872 € |
| Contender 100 | actuel | 275 € | 715 € | 1 155 € | 1 595 € | 2 035 € | 2 475 € | 19 800 € |
| | testé | 275 € | 1 320 € | 3 080 € | 6 160 € | 11 660 € | 21 560 € | 30 360 € |
| WTT 1000 | actuel | 13 750 € | 35 750 € | 79 750 € | 101 750 € | 123 750 € | 145 750 € | 1 012 000 € |
| | testé | 13 750 € | 46 750 € | 184 250 € | 338 250 € | 613 250 € | 1 108 250 € | 1 548 250 € |

Au 3e tour du WTT 1000 : 57 750 € actuellement, 96 250 € testés. Futures, WTT 250, WTT 500 et Majeurs : aucun changement.

**Simulation sur huit saisons**, trois graines par niveau, voyages et sponsors compris, hors staff, matériel et achats :

| Niveau | Argent S1 actuel → testé | Argent S8 actuel → testé | Écart S8 |
|---:|---|---|---:|
| 45 | 21 000 → 24 000 € | 4,10 → 5,03 M€ | +23 % |
| 58 | 33 000 → 39 000 € | 4,78 → 5,98 M€ | +25 % |
| 70 | 140 000 → 144 000 € | 4,77 → 5,90 M€ | +24 % |
| 84 | 603 000 → 749 000 € | 5,76 → 7,33 M€ | +27 % |

- Presque tout l'écart vient du WTT 1000. Au niveau 58, il rapporte 1,19 M€ de plus en huit saisons, contre environ 10 000 € pour tous les Contender.
- L'argent est déjà abondant dès la 2e saison, avec ou sans ce changement.
- Aujourd'hui, un finaliste de Contender 50 gagne 1 215 €, contre 4 938 € en Futures 25.

**Recommandation :** activer les pourcentages pour les Contender, et garder le WTT 1000 pour un lot sur l'économie.

## 6. Tests

- Aucun test supprimé ni affaibli. Les fichiers de test existants ne sont pas modifiés ; deux de leurs outils communs sont adaptés.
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
- **Finaliste en double :** si le joueur perd en finale, un adversaire simulé reçoit aussi les points de finaliste. Seuls les doubles champions étaient demandés.
- **Repos qui change de semaine :** l'historique hebdomadaire et l'imprévu de cette semaine sont sautés, comme avant.
- **Écart d'un jour entre classement et Race :** un résultat vieux d'un an compte encore le jour anniversaire si l'adversaire n'a pas rejoué. C'est la règle du joueur depuis le lot 1.
- **Libellé « Wild card » dans les tableaux :** l'entrée automatique des joueurs proches de la limite porte le même nom que l'invitation. Elle n'a pas changé.
- **Forme à 95 :** non traitée, comme demandé.
- **Version :** toujours 10.5.7. Elle devra être augmentée avant toute publication.
- **Simulations :** les carrières de comparaison suivent une stratégie automatique. Une vraie partie donnera d'autres montants.

## 8. Suite

J'attends votre autorisation pour la suite, et votre décision sur les primes.
