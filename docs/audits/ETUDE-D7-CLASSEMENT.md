# Étude D7 — le classement mondial

Version étudiée : V10.5.7 après le lot 3A. Étude faite uniquement dans des copies jetables.
**Rien n'a changé dans le jeu** : ni moteur, ni barème, ni probabilités, ni primes, ni sauvegardes. Aucune PR, fusion ou publication.

## 1. Réponse courte

1. **Aucun barème, appliqué seul, ne règle correctement le problème.** Je ne recommande donc aucune des variantes A à E telle quelle.
2. Compter seulement les 19 meilleurs résultats (B) ne suffit pas. Le débutant de référence reste dans le top 50 pendant 13 saisons sur 15.
3. Réduire seulement les points du premier tour (C et D) ne suffit pas non plus : 12 et 8 saisons sur 15 dans le top 100.
4. La réduction progressive (E) corrige le débutant de référence. Mais un joueur dont le niveau vaut environ la 14e place reste vers la 78e après 10 saisons.
5. **Nouvelle piste : un barème « sélectif » (S), appliqué dans la même version que le lot 3B, jamais avant.** Mesurée sur 30 saisons, elle donne 2 saisons de top 100 à bilan négatif sur 348, contre 111 avec le barème actuel et les mêmes corrections 3B. L'écart médian entre le rang et les résultats passe de 59 à 15 places.
6. Cette piste n'est pas prête à être appliquée. Trois défauts restent ouverts (chapitre 9) et le lot 3B rend les victoires nettement plus fréquentes : il doit d'abord être réglé.

## 2. Pourquoi le problème existe

Une défaite d'entrée rapporte 12 à 31 points dans les tournois au-dessus des Futures. Tous les résultats de l'année s'additionnent, sans limite. En jouant chaque semaine, on cumule environ 1 000 points sans gagner : c'est une place entre la 21e et la 27e.

Le classement entretient ensuite ce cumul : être bien classé donne accès à de plus gros tournois, dont l'entrée est mieux payée. Les adversaires, eux, reçoivent bien moins que le joueur dans les premiers tours (WTT 500, 16es de finale : environ 10 points contre 56).

Dans la série principale, un débutant prudent (deux semaines sur trois) finit aussi dans ce piège avec le système actuel : 65 saisons sur 145 dans le top 50, **toutes à bilan négatif**.

## 3. Vérification des simulations

- **699 carrières, 14 400 saisons, 699 terminées, 0 en cours, 0 échouée.** Chaque fichier a été contrôlé : nombre de saisons, saisons consécutives, valeurs numériques, message d'erreur.
- Ce total compte les passages, contrôles compris : 16 carrières rejouent volontairement des carrières du premier plan. Les 237 carrières annoncées sont toutes terminées ; les autres ont été ajoutées ensuite.
- **Inventaire fichier par fichier** : `donnees-d7/inventaire.csv` (identifiant, système, niveau de départ, durée, graine, statut). Résultat de chaque saison : `donnees-d7/saisons.csv`.
- **Reproductibilité** : les 16 carrières rejouées sont identiques sur toutes les données.
- **Fidélité** : sans réglage D7, la copie et le jeu donnent un monde identique après 156 semaines.
- **Échantillons identiques** : le programme refuse de comparer deux systèmes si les niveaux, graines ou saisons diffèrent.
- **Non comptés** : les essais courts de mise au point et une série interrompue (un fichier partiel). Ils ne servent à aucun tableau.

| Série | Carrières | Durée | Graines | Contenu |
|---|---|---|---|---|
| Premier plan | 237 | 30 saisons (192), 10 saisons (45) | 1 à 3 | A à E et essais Z, R, T |
| Principale | 128 | 30 saisons | 1 à 5 (débutant, intermédiaire), 1 à 3 (pros) | A à E, S, U, K |
| Test 1 000 points | 90 | 5 saisons | 1 à 3 | cas de référence et témoins |
| 3B | 72 | 10 saisons | 1 à 3 | tous les systèmes avec les corrections 3B simulées |
| 3B longue | 36 | 30, 10 ou 5 saisons | 1 à 3 | A et S avec les corrections 3B simulées |
| Intensive S, U, K | 36 | 30 saisons | 1 à 3 | complément du premier plan |
| Contrôle du tri | 39 | 10 saisons | 1 à 3 | voir chapitre 10 |
| Plafond Contender | 36 | 10 ou 5 saisons | 1 à 3 | essai d'un plafond |
| Reproductibilité | 16 | 30 saisons | 1 | carrières rejouées |
| Petits tournois seulement | 9 | 10 saisons | 1 à 3 | risque d'exploitation |

## 4. Méthode

Un robot joue de vraies carrières avec le moteur du jeu : inscriptions, matchs, repos, entraînement, contrats. Quatre départs : **débutant (48)**, **intermédiaire (65)**, **professionnel (80)** et **professionnel (85)**.

- **Rythme avisé (référence)** : deux semaines sur trois, plus gros tournoi avec entrée directe.
- **Rythme intensif** : toutes les semaines, tournoi le mieux doté en points.
- **Rang de niveau** : place du joueur si l'on classait tout le monde par niveau. C'est le repère du talent.
- **Rang sportif** : place que valent ses victoires et ses défaites, selon la force des adversaires. C'est une **estimation**, calculée avec le lien entre écart de niveau et victoires mesuré dans le jeu.

Les rangs, bilans et points sont **mesurés**. Les valeurs sont des médianes, sauf indication contraire.

## 5. Les barèmes complets

Règles communes à toutes les variantes, comme aujourd'hui :
- **Exemption** : un joueur exempté qui perd son premier match reçoit les points du premier tour.
- **Qualifications perdues** : 0 point. **Compétitions par équipes** : 0 point.
- **Expiration** : un résultat disparaît après 364 jours. Le résultat de la même semaine un an plus tôt est remplacé, jamais cumulé.

Avec les 19 meilleurs (B à E et S), un résultat qui expire est remplacé par le suivant de la liste. Seuls les points comptés sont donc réellement à défendre, et la baisse est plus douce. La Race suit la même règle.

Dans chaque ligne, la dernière valeur est celle du premier tour ; le nombre entre parenthèses est la taille du tableau.

**A — actuel** (tous les résultats comptent) et **B** (même barème, 19 meilleurs résultats)

| Tournoi | Titre | Finale | Demie | Quart | 8es | 16es | 32es | 1er tour (96 ou 128) |
|---|---|---|---|---|---|---|---|---|
| Futures 15 (64) | 14 | 9 | 6 | 4 | 3 | 2 | 1 | – |
| Futures 25 (64) | 23 | 16 | 10 | 6 | 4 | 3 | 1 | – |
| Contender 50 (48) | 118 | 80 | 52 | 33 | 21 | 14 | 12 | – |
| Contender 75 (48) | 176 | 118 | 75 | 47 | 31 | 21 | 19 | – |
| Contender 100 (48) | 235 | 157 | 101 | 63 | 40 | 28 | 24 | – |
| WTT 250 (32) | 300 | 202 | 130 | 82 | 52 | 30 | – | – |
| WTT 500 (64) | 560 | 375 | 241 | 151 | 95 | 56 | 31 | – |
| WTT 1000 (96) | 1000 | 670 | 430 | 270 | 170 | 100 | 55 | 25 |
| Majeur (128) | 2000 | 1340 | 860 | 540 | 340 | 200 | 110 | 30 |
| WTT Finals (8) | 1500 | 1005 | 645 | 405 | – | – | – | – |

**C — 19 meilleurs, premier tour divisé par deux**

| Tournoi | Titre | Finale | Demie | Quart | 8es | 16es | 32es | 1er tour (96 ou 128) |
|---|---|---|---|---|---|---|---|---|
| Futures 15 (64) | 14 | 9 | 6 | 4 | 3 | 2 | 1 | – |
| Futures 25 (64) | 23 | 16 | 10 | 6 | 4 | 3 | 1 | – |
| Contender 50 (48) | 118 | 80 | 52 | 33 | 21 | 14 | 6 | – |
| Contender 75 (48) | 176 | 118 | 75 | 47 | 31 | 21 | 10 | – |
| Contender 100 (48) | 235 | 157 | 101 | 63 | 40 | 28 | 12 | – |
| WTT 250 (32) | 300 | 202 | 130 | 82 | 52 | 15 | – | – |
| WTT 500 (64) | 560 | 375 | 241 | 151 | 95 | 56 | 16 | – |
| WTT 1000 (96) | 1000 | 670 | 430 | 270 | 170 | 100 | 55 | 13 |
| Majeur (128) | 2000 | 1340 | 860 | 540 | 340 | 200 | 110 | 15 |
| WTT Finals (8) | 1500 | 1005 | 645 | 405 | – | – | – | – |

**D — 19 meilleurs, premier tour fortement réduit**

| Tournoi | Titre | Finale | Demie | Quart | 8es | 16es | 32es | 1er tour (96 ou 128) |
|---|---|---|---|---|---|---|---|---|
| Futures 15 (64) | 14 | 9 | 6 | 4 | 3 | 2 | 1 | – |
| Futures 25 (64) | 23 | 16 | 10 | 6 | 4 | 3 | 1 | – |
| Contender 50 (48) | 118 | 80 | 52 | 33 | 21 | 14 | 2 | – |
| Contender 75 (48) | 176 | 118 | 75 | 47 | 31 | 21 | 3 | – |
| Contender 100 (48) | 235 | 157 | 101 | 63 | 40 | 28 | 4 | – |
| WTT 250 (32) | 300 | 202 | 130 | 82 | 52 | 6 | – | – |
| WTT 500 (64) | 560 | 375 | 241 | 151 | 95 | 56 | 8 | – |
| WTT 1000 (96) | 1000 | 670 | 430 | 270 | 170 | 100 | 55 | 10 |
| Majeur (128) | 2000 | 1340 | 860 | 540 | 340 | 200 | 110 | 10 |
| WTT Finals (8) | 1500 | 1005 | 645 | 405 | – | – | – | – |

**E — 19 meilleurs, réduction progressive**

| Tournoi | Titre | Finale | Demie | Quart | 8es | 16es | 32es | 1er tour (96 ou 128) |
|---|---|---|---|---|---|---|---|---|
| Futures 15 (64) | 14 | 9 | 6 | 4 | 3 | 2 | 1 | – |
| Futures 25 (64) | 23 | 16 | 10 | 6 | 4 | 3 | 1 | – |
| Contender 50 (48) | 118 | 80 | 52 | 33 | 12 | 5 | 2 | – |
| Contender 75 (48) | 176 | 118 | 75 | 47 | 18 | 8 | 3 | – |
| Contender 100 (48) | 235 | 157 | 101 | 63 | 25 | 10 | 4 | – |
| WTT 250 (32) | 300 | 202 | 130 | 82 | 25 | 6 | – | – |
| WTT 500 (64) | 560 | 375 | 241 | 151 | 60 | 25 | 8 | – |
| WTT 1000 (96) | 1000 | 670 | 430 | 270 | 110 | 50 | 25 | 10 |
| Majeur (128) | 2000 | 1340 | 860 | 540 | 220 | 100 | 45 | 10 |
| WTT Finals (8) | 1500 | 1005 | 645 | 405 | – | – | – | – |

**S — sélectif (nouvelle piste)** : 19 meilleurs, premiers tours très réduits, bons parcours en Futures mieux payés, titres inchangés au-dessus des Futures

| Tournoi | Titre | Finale | Demie | Quart | 8es | 16es | 32es | 1er tour (96 ou 128) |
|---|---|---|---|---|---|---|---|---|
| Futures 15 (64) | 23 | 14 | 8 | 5 | 3 | 2 | 1 | – |
| Futures 25 (64) | 39 | 23 | 14 | 8 | 5 | 3 | 1 | – |
| Contender 50 (48) | 118 | 75 | 42 | 20 | 7 | 2 | 1 | – |
| Contender 75 (48) | 176 | 110 | 62 | 30 | 10 | 3 | 1 | – |
| Contender 100 (48) | 235 | 150 | 85 | 40 | 14 | 4 | 2 | – |
| WTT 250 (32) | 300 | 190 | 115 | 58 | 22 | 6 | – | – |
| WTT 500 (64) | 560 | 350 | 205 | 100 | 38 | 12 | 4 | – |
| WTT 1000 (96) | 1000 | 630 | 380 | 195 | 75 | 25 | 10 | 5 |
| Majeur (128) | 2000 | 1260 | 760 | 390 | 150 | 50 | 20 | 10 |
| WTT Finals (8) | 1500 | 950 | 570 | 270 | – | – | – | – |

Autres essais : **U** = E avec les Futures de S. **K** = S avec un soutien artificiel des adversaires réduit à 60 %. **Z** = premier tour à zéro. **R** = D sans la limite de 19. **T** = E avec les Futures payés comme aux adversaires. **S6** et **S8** = S avec 6 ou 8 Contender comptés au maximum.

Dans les fichiers techniques, les lettres sont différentes : E s'y appelle F, S = I, U = J, Z = E, R = G, T = H, S6 = M et S8 = N. Les deux fichiers CSV utilisent les lettres du rapport.

## 6. Cas de référence : le débutant classé 21e à 27e avec 10 victoires et 51 défaites

Le joueur part avec 1 000 points et joue toutes les semaines. Un bon barème doit le faire redescendre. Le professionnel (85) sert de témoin : lui ne doit pas s'effondrer.

| Débutant (48), intensif | Rang S1 | S2 | S3 | S4 | S5 | V–D saison 1 | V–D saison 5 | Saisons dans le top 100 | dans le top 50 |
|---|---|---|---|---|---|---|---|---|---|
| A | #23 | #27 | #21 | #19 | #21 | 11–49 | 11–49 | 15 / 15 | 15 / 15 |
| B | #33 | #40 | #39 | #33 | #31 | 10–50 | 12–50 | 15 / 15 | 13 / 15 |
| C | #44 | #76 | #95 | #81 | #75 | 10–50 | 10–51 | 12 / 15 | 3 / 15 |
| D | #52 | #99 | #106 | #78 | #114 | 10–50 | 11–50 | 8 / 15 | 1 / 15 |
| E | #111 | #141 | #200 | #251 | #344 | 12–49 | 15–48 | 0 / 15 | 0 / 15 |
| S | #123 | #389 | #501 | #500 | #499 | 12–49 | 17–46 | 0 / 15 | 0 / 15 |
| K | #124 | #209 | #459 | #500 | #498 | 10–51 | 18–46 | 0 / 15 | 0 / 15 |
| U | #111 | #141 | #200 | #261 | #272 | 12–49 | 14–50 | 0 / 15 | 0 / 15 |
| Z | #63 | #113 | #119 | #218 | #176 | 12–50 | 11–50 | 4 / 15 | 1 / 15 |
| R | #40 | #99 | #103 | #79 | #46 | 11–49 | 12–50 | 12 / 15 | 7 / 15 |
| T | #111 | #141 | #200 | #254 | #349 | 12–49 | 15–48 | 0 / 15 | 0 / 15 |

| Intermédiaire (65), intensif | Rang S1 | S2 | S3 | S4 | S5 | V–D saison 1 | V–D saison 5 | Saisons dans le top 100 | dans le top 50 |
|---|---|---|---|---|---|---|---|---|---|
| A | #22 | #26 | #22 | #21 | #21 | 17–51 | 11–51 | 15 / 15 | 15 / 15 |
| B | #31 | #40 | #36 | #28 | #37 | 13–51 | 11–51 | 15 / 15 | 13 / 15 |
| C | #41 | #91 | #103 | #78 | #104 | 13–51 | 12–51 | 9 / 15 | 6 / 15 |
| D | #44 | #95 | #97 | #112 | #118 | 13–51 | 16–48 | 7 / 15 | 4 / 15 |
| E | #112 | #183 | #411 | #497 | #498 | 16–50 | 28–46 | 0 / 15 | 0 / 15 |
| S | #124 | #368 | #496 | #492 | #494 | 14–51 | 27–45 | 0 / 15 | 0 / 15 |
| K | #117 | #131 | #416 | #448 | #479 | 21–48 | 30–45 | 0 / 15 | 0 / 15 |
| U | #112 | #183 | #355 | #493 | #491 | 16–50 | 28–44 | 0 / 15 | 0 / 15 |
| Z | #107 | #109 | #82 | #117 | #125 | 11–52 | 15–51 | 5 / 15 | 1 / 15 |
| R | #32 | #103 | #107 | #95 | #85 | 17–51 | 19–48 | 9 / 15 | 3 / 15 |
| T | #112 | #183 | #363 | #501 | #501 | 16–50 | 29–43 | 0 / 15 | 0 / 15 |

| Pro (85), avise | Rang S1 | S2 | S3 | S4 | S5 | V–D saison 1 | V–D saison 5 | Saisons dans le top 100 | dans le top 50 |
|---|---|---|---|---|---|---|---|---|---|
| A | #25 | #30 | #26 | #24 | #25 | 37–31 | 33–29 | 15 / 15 | 15 / 15 |
| B | #27 | #40 | #38 | #39 | #49 | 37–30 | 47–27 | 15 / 15 | 13 / 15 |
| C | #32 | #84 | #57 | #83 | #77 | 37–31 | 77–14 | 13 / 15 | 3 / 15 |
| D | #32 | #97 | #61 | #40 | #81 | 37–32 | 68–19 | 12 / 15 | 8 / 15 |
| E | #95 | #105 | #103 | #98 | #115 | 40–29 | 73–17 | 5 / 15 | 0 / 15 |
| S | #110 | #74 | #71 | #98 | #88 | 46–29 | 71–18 | 11 / 15 | 2 / 15 |
| K | #104 | #96 | #90 | #104 | #61 | 43–28 | 80–15 | 10 / 15 | 0 / 15 |
| U | #85 | #69 | #74 | #91 | #95 | 40–29 | 68–19 | 15 / 15 | 1 / 15 |

| Système | Corrige le débutant ? | Le joueur fort progresse-t-il ? |
|---|---|---|
| A | Non : 15 saisons sur 15 dans le top 50 | Oui, mais son rang est trop flatteur |
| B | Non : 13 sur 15 dans le top 50 | Oui, rang flatteur |
| C | Non : 12 sur 15 dans le top 100 | Oui, avec un léger retard |
| D | En partie : 8 sur 15 dans le top 100 | Oui, avec retard |
| E | Oui : 0 sur 15 | **Freiné** : #78 après 10 saisons pour un niveau de 14e |
| S seul | Oui, et plus vite : 0 sur 15 | **Freiné** : #70 après 10 saisons pour un niveau de 15e |

## 7. Résultats dans le jeu actuel

### 7.1 Progression sur 5, 10, 20 et 30 saisons

Chaque case donne **rang mondial / rang de niveau**. Plus les deux sont proches, plus le classement est juste.

**Débutant (48)**

| Système | S1 | S5 | S10 | S20 | S30 | V–D par saison | Titres/saison | Tournois | Saisons dans le top 100 (bilan négatif) | Saisons dans le top 50 (bilan négatif) |
|---|---|---|---|---|---|---|---|---|---|---|
| A | #500 / #329 | #418 / #214 | #125 / #196 | #30 / #186 | #24 / #167 | 32–34 | 0.0 | 34 | 66 (66) / 145 | 65 (65) / 145 |
| B | #501 / #325 | #467 / #211 | #485 / #197 | #485 / #178 | #495 / #154 | 41–33 | 0.0 | 33 | 0 (0) / 145 | 0 (0) / 145 |
| C | #501 / #325 | #467 / #211 | #485 / #197 | #485 / #178 | #495 / #154 | 41–33 | 0.0 | 33 | 0 (0) / 145 | 0 (0) / 145 |
| D | #501 / #325 | #467 / #211 | #485 / #197 | #485 / #178 | #495 / #154 | 41–33 | 0.0 | 33 | 0 (0) / 145 | 0 (0) / 145 |
| E | #501 / #325 | #467 / #211 | #485 / #197 | #485 / #178 | #495 / #154 | 41–33 | 0.0 | 33 | 0 (0) / 145 | 0 (0) / 145 |
| S | #491 / #325 | #354 / #214 | #377 / #194 | #445 / #180 | #457 / #155 | 38–33 | 0.0 | 33 | 0 (0) / 145 | 0 (0) / 145 |
| K | #328 / #326 | #341 / #210 | #323 / #194 | #398 / #181 | #359 / #161 | 34–34 | 0.0 | 34 | 0 (0) / 145 | 0 (0) / 145 |
| U | #491 / #325 | #367 / #213 | #417 / #194 | #451 / #179 | #442 / #157 | 38–33 | 0.0 | 33 | 0 (0) / 145 | 0 (0) / 145 |

**Intermédiaire (65)**

| Système | S1 | S5 | S10 | S20 | S30 | V–D par saison | Titres/saison | Tournois | Saisons dans le top 100 (bilan négatif) | Saisons dans le top 50 (bilan négatif) |
|---|---|---|---|---|---|---|---|---|---|---|
| A | #501 / #169 | #28 / #109 | #20 / #101 | #31 / #98 | #23 / #81 | 21–33 | 0.4 | 34 | 135 (131) / 145 | 132 (130) / 145 |
| B | #500 / #168 | #58 / #108 | #26 / #102 | #37 / #93 | #44 / #76 | 26–33 | 0.4 | 33 | 131 (107) / 145 | 98 (85) / 145 |
| C | #500 / #168 | #126 / #107 | #92 / #102 | #94 / #90 | #100 / #65 | 44–30 | 1.4 | 31 | 68 (14) / 145 | 6 (4) / 145 |
| D | #500 / #168 | #182 / #107 | #114 / #98 | #119 / #85 | #119 / #62 | 53–28 | 1.8 | 29 | 21 (0) / 145 | 1 (0) / 145 |
| E | #500 / #168 | #270 / #107 | #227 / #97 | #125 / #84 | #119 / #57 | 58–27 | 1.8 | 28 | 0 (0) / 145 | 0 (0) / 145 |
| S | #414 / #170 | #224 / #109 | #209 / #97 | #120 / #84 | #120 / #58 | 57–27 | 1.8 | 29 | 1 (0) / 145 | 0 (0) / 145 |
| K | #352 / #167 | #218 / #110 | #145 / #97 | #121 / #84 | #109 / #64 | 54–28 | 1.8 | 30 | 3 (0) / 145 | 0 (0) / 145 |
| U | #414 / #170 | #228 / #108 | #192 / #98 | #110 / #84 | #110 / #61 | 54–28 | 1.7 | 29 | 5 (0) / 145 | 0 (0) / 145 |

**Pro (80)**

| Système | S1 | S5 | S10 | S20 | S30 | V–D par saison | Titres/saison | Tournois | Saisons dans le top 100 (bilan négatif) | Saisons dans le top 50 (bilan négatif) |
|---|---|---|---|---|---|---|---|---|---|---|
| A | #106 / #69 | #26 / #48 | #19 / #29 | #24 / #29 | #21 / #12 | 32–30 | 2.7 | 32 | 87 (27) / 87 | 87 (27) / 87 |
| B | #109 / #69 | #73 / #44 | #29 / #27 | #31 / #26 | #16 / #9 | 38–29 | 3.9 | 32 | 87 (10) / 87 | 74 (10) / 87 |
| C | #111 / #69 | #87 / #44 | #84 / #25 | #25 / #18 | #11 / #5 | 56–24 | 6.3 | 30 | 73 (1) / 87 | 44 (1) / 87 |
| D | #112 / #67 | #100 / #42 | #103 / #25 | #22 / #14 | #16 / #4 | 66–22 | 6.4 | 29 | 67 (1) / 87 | 37 (1) / 87 |
| E | #112 / #67 | #114 / #42 | #113 / #26 | #28 / #15 | #18 / #4 | 67–21 | 7.0 | 28 | 50 (0) / 87 | 32 (0) / 87 |
| S | #109 / #68 | #96 / #43 | #78 / #26 | #51 / #12 | #14 / #2 | 69–20 | 7.3 | 28 | 73 (0) / 87 | 24 (0) / 87 |
| K | #110 / #68 | #104 / #43 | #92 / #25 | #47 / #15 | #23 / #2 | 68–20 | 7.4 | 28 | 74 (0) / 87 | 27 (0) / 87 |
| U | #108 / #68 | #90 / #44 | #99 / #26 | #43 / #16 | #19 / #3 | 65–22 | 6.4 | 28 | 77 (0) / 87 | 39 (0) / 87 |

**Pro (85)**

| Système | S1 | S5 | S10 | S20 | S30 | V–D par saison | Titres/saison | Tournois | Saisons dans le top 100 (bilan négatif) | Saisons dans le top 50 (bilan négatif) |
|---|---|---|---|---|---|---|---|---|---|---|
| A | #56 / #35 | #22 / #29 | #18 / #18 | #18 / #2 | #10 / #1 | 41–28 | 3.5 | 32 | 87 (7) / 87 | 87 (7) / 87 |
| B | #101 / #35 | #27 / #30 | #18 / #18 | #20 / #2 | #12 / #1 | 41–28 | 3.8 | 31 | 87 (3) / 87 | 87 (3) / 87 |
| C | #110 / #35 | #70 / #27 | #25 / #15 | #13 / #1 | #9 / #1 | 56–25 | 5.6 | 30 | 85 (0) / 87 | 68 (0) / 87 |
| D | #111 / #35 | #93 / #26 | #28 / #15 | #9 / #1 | #5 / #1 | 61–24 | 6.2 | 29 | 78 (1) / 87 | 60 (1) / 87 |
| E | #111 / #35 | #99 / #26 | #78 / #14 | #9 / #1 | #9 / #1 | 72–21 | 7.5 | 28 | 72 (0) / 87 | 44 (0) / 87 |
| S | #70 / #35 | #82 / #26 | #70 / #15 | #9 / #1 | #11 / #1 | 66–23 | 6.9 | 29 | 84 (0) / 87 | 48 (0) / 87 |
| K | #61 / #36 | #80 / #26 | #67 / #15 | #14 / #1 | #4 / #1 | 68–21 | 7.3 | 28 | 83 (0) / 87 | 48 (0) / 87 |
| U | #62 / #36 | #77 / #27 | #83 / #15 | #20 / #1 | #7 / #1 | 60–24 | 6.2 | 30 | 85 (0) / 87 | 59 (0) / 87 |

Ce que montrent ces tableaux :
- **Débutant** : A finit par le placer 24e pour un niveau de 167e. B à E le laissent vers la 485e place, trop bas. S fait un peu mieux (#354 à #457), sans suffire.
- **Intermédiaire** : A et B le placent beaucoup trop haut. E et S le laissent trop bas jusqu'à la saison 10 (#209 à #227 pour un niveau de 97e), puis à 35 à 60 places de son niveau.
- **Professionnels** : avec C, D, E et S, ils perdent beaucoup de temps entre les saisons 5 et 10. Le (85) rejoint sa place vers la saison 20, le (80) seulement vers la saison 30.

### 7.2 Justesse du classement

| Système | Saisons | Top 100 à bilan négatif | Top 50 à bilan négatif | Top 100 avec moins d’une victoire sur quatre | Rang trop haut de plus de 50 places | Rang trop bas de plus de 50 places | Écart médian | Lien rang/résultats (1 = parfait) |
|---|---|---|---|---|---|---|---|---|
| A | 464 | 231 | 229 | 13 | 45 % | 17 % | 92 | 0.71 |
| B | 464 | 120 | 98 | 0 | 27 % | 33 % | 74 | 0.90 |
| C | 464 | 15 | 5 | 0 | 3 % | 34 % | 24 | 0.91 |
| D | 464 | 2 | 2 | 0 | 0 % | 38 % | 30 | 0.95 |
| E | 464 | 0 | 0 | 0 | 0 % | 51 % | 53 | 0.96 |
| S | 464 | 0 | 0 | 0 | 0 % | 45 % | 32 | 0.96 |
| K | 464 | 0 | 0 | 0 | 0 % | 37 % | 27 | 0.97 |
| U | 464 | 0 | 0 | 0 | 0 % | 41 % | 27 | 0.96 |

Le jeu n'enregistre pas les défaites des 500 adversaires match par match. Le nombre de joueurs du top 100 à bilan négatif n'est donc mesuré que pour les joueurs de carrière simulés.

**Rythme intensif, 30 saisons (premier plan et complément)**

| Système | Saisons | Top 100 à bilan négatif | Top 50 à bilan négatif | Top 100 avec moins d’une victoire sur quatre | Rang trop haut de plus de 50 places | Rang trop bas de plus de 50 places | Écart médian | Lien rang/résultats (1 = parfait) |
|---|---|---|---|---|---|---|---|---|
| A | 348 | 174 | 174 | 14 | 34 % | 25 % | 63 | 0.82 |
| B | 348 | 188 | 147 | 41 | 24 % | 19 % | 43 | 0.73 |
| C | 348 | 37 | 23 | 0 | 0 % | 25 % | 17 | 0.93 |
| D | 348 | 22 | 15 | 0 | 0 % | 25 % | 19 | 0.93 |
| E | 348 | 4 | 3 | 0 | 0 % | 28 % | 28 | 0.94 |
| S | 348 | 1 | 0 | 0 | 0 % | 29 % | 24 | 0.94 |
| K | 348 | 2 | 2 | 0 | 0 % | 26 % | 23 | 0.95 |
| U | 348 | 3 | 1 | 0 | 0 % | 26 % | 21 | 0.94 |
| Z | 348 | 27 | 20 | 0 | 0 % | 26 % | 22 | 0.94 |
| R | 348 | 51 | 33 | 1 | 0 % | 25 % | 19 | 0.89 |
| T | 348 | 3 | 2 | 0 | 0 % | 27 % | 22 | 0.92 |

### 7.3 Accès au plus haut niveau

Nombre de carrières qui y arrivent avec plus de victoires que de défaites, et saison médiane.

| Départ | Système | Top 100 avec bilan positif | Top 50 avec bilan positif | Top 10 avec bilan positif | Meilleur rang médian (bilan positif) |
|---|---|---|---|---|---|
| Débutant (48) | A | 0/5 | 0/5 | 0/5 | #381 |
| Débutant (48) | B | 0/5 | 0/5 | 0/5 | #434 |
| Débutant (48) | C | 0/5 | 0/5 | 0/5 | #434 |
| Débutant (48) | D | 0/5 | 0/5 | 0/5 | #434 |
| Débutant (48) | E | 0/5 | 0/5 | 0/5 | #434 |
| Débutant (48) | S | 0/5 | 0/5 | 0/5 | #338 |
| Débutant (48) | K | 0/5 | 0/5 | 0/5 | #297 |
| Débutant (48) | U | 0/5 | 0/5 | 0/5 | #320 |
| Intermédiaire (65) | A | 3/5 · S4 | 1/5 · S29 | 0/5 | #95 |
| Intermédiaire (65) | B | 5/5 · S5 | 4/5 · S22 | 0/5 | #43 |
| Intermédiaire (65) | C | 5/5 · S8 | 1/5 · S10 | 0/5 | #54 |
| Intermédiaire (65) | D | 5/5 · S17 | 1/5 · S10 | 0/5 | #76 |
| Intermédiaire (65) | E | 0/5 | 0/5 | 0/5 | #106 |
| Intermédiaire (65) | S | 1/5 · S22 | 0/5 | 0/5 | #102 |
| Intermédiaire (65) | K | 2/5 · S25 | 0/5 | 0/5 | #102 |
| Intermédiaire (65) | U | 3/5 · S27 | 0/5 | 0/5 | #96 |
| Pro (80) | A | 3/3 · S2 | 3/3 · S2 | 0/3 | #16 |
| Pro (80) | B | 3/3 · S2 | 3/3 · S3 | 0/3 | #14 |
| Pro (80) | C | 3/3 · S2 | 3/3 · S13 | 3/3 · S29 | #6 |
| Pro (80) | D | 3/3 · S4 | 3/3 · S18 | 1/3 · S30 | #15 |
| Pro (80) | E | 3/3 · S6 | 3/3 · S17 | 1/3 · S30 | #13 |
| Pro (80) | S | 3/3 · S4 | 3/3 · S18 | 0/3 | #12 |
| Pro (80) | K | 3/3 · S3 | 3/3 · S18 | 1/3 · S29 | #18 |
| Pro (80) | U | 3/3 · S3 | 3/3 · S16 | 0/3 | #14 |
| Pro (85) | A | 3/3 · S1 | 3/3 · S2 | 3/3 · S19 | #9 |
| Pro (85) | B | 3/3 · S2 | 3/3 · S2 | 3/3 · S22 | #6 |
| Pro (85) | C | 3/3 · S2 | 3/3 · S2 | 3/3 · S18 | #6 |
| Pro (85) | D | 3/3 · S2 | 3/3 · S2 | 3/3 · S20 | #3 |
| Pro (85) | E | 3/3 · S2 | 3/3 · S13 | 3/3 · S18 | #4 |
| Pro (85) | S | 3/3 · S1 | 3/3 · S12 | 3/3 · S17 | #4 |
| Pro (85) | K | 3/3 · S1 | 3/3 · S12 | 3/3 · S17 | #2 |
| Pro (85) | U | 3/3 · S1 | 3/3 · S2 | 3/3 · S17 | #3 |

### 7.4 Points gagnés, comptés et défendus

**Débutant (48)**

| Système | Points gagnés | Points comptés | À défendre | Défendus | Perte après expiration | Rang après 8 sem. d’arrêt | Rang après 26 sem. | Race fin de saison | Part de points sans victoire |
|---|---|---|---|---|---|---|---|---|---|
| A | 106 | 106 | 101 | 78 | 11 | #465 | #500 | #383 | 51 % |
| B | 100 | 72 | 95 | 72 | 0 | #472 | #500 | #485 | 7 % |
| C | 100 | 72 | 95 | 72 | 0 | #472 | #500 | #485 | 7 % |
| D | 100 | 72 | 95 | 72 | 0 | #472 | #500 | #485 | 7 % |
| E | 100 | 72 | 95 | 72 | 0 | #472 | #500 | #485 | 7 % |
| S | 110 | 86 | 103 | 69 | 0 | #442 | #499 | #436 | 8 % |
| K | 102 | 83 | 96 | 57 | 0 | #399 | #497 | #358 | 11 % |
| U | 110 | 87 | 103 | 69 | 0 | #440 | #499 | #430 | 9 % |

**Intermédiaire (65)**

| Système | Points gagnés | Points comptés | À défendre | Défendus | Perte après expiration | Rang après 8 sem. d’arrêt | Rang après 26 sem. | Race fin de saison | Part de points sans victoire |
|---|---|---|---|---|---|---|---|---|---|
| A | 1127 | 1127 | 795 | 596 | 166 | #30 | #102 | #25 | 54 % |
| B | 1004 | 767 | 672 | 531 | 6 | #46 | #105 | #38 | 55 % |
| C | 524 | 454 | 435 | 279 | 4 | #107 | #180 | #101 | 35 % |
| D | 357 | 310 | 306 | 175 | 7 | #120 | #221 | #119 | 16 % |
| E | 258 | 229 | 226 | 127 | 4 | #187 | #309 | #167 | 13 % |
| S | 285 | 263 | 250 | 148 | 4 | #155 | #264 | #129 | 14 % |
| K | 303 | 267 | 269 | 150 | 4 | #120 | #194 | #121 | 17 % |
| U | 328 | 289 | 293 | 169 | 4 | #126 | #238 | #122 | 16 % |

**Pro (80)**

| Système | Points gagnés | Points comptés | À défendre | Défendus | Perte après expiration | Rang après 8 sem. d’arrêt | Rang après 26 sem. | Race fin de saison | Part de points sans victoire |
|---|---|---|---|---|---|---|---|---|---|
| A | 1319 | 1319 | 983 | 666 | 176 | #26 | #78 | #23 | 44 % |
| B | 1276 | 961 | 989 | 682 | 7 | #33 | #91 | #29 | 39 % |
| C | 878 | 708 | 664 | 460 | 2 | #70 | #109 | #46 | 17 % |
| D | 643 | 575 | 560 | 360 | 0 | #93 | #117 | #80 | 8 % |
| E | 526 | 484 | 492 | 331 | 0 | #97 | #116 | #96 | 10 % |
| S | 628 | 586 | 587 | 394 | 2 | #90 | #116 | #77 | 8 % |
| K | 636 | 589 | 577 | 375 | 4 | #86 | #110 | #74 | 9 % |
| U | 742 | 671 | 635 | 438 | 0 | #70 | #107 | #61 | 9 % |

**Pro (85)**

| Système | Points gagnés | Points comptés | À défendre | Défendus | Perte après expiration | Rang après 8 sem. d’arrêt | Rang après 26 sem. | Race fin de saison | Part de points sans victoire |
|---|---|---|---|---|---|---|---|---|---|
| A | 1829 | 1829 | 1509 | 973 | 134 | #20 | #51 | #18 | 22 % |
| B | 1842 | 1524 | 1548 | 932 | 2 | #22 | #45 | #20 | 21 % |
| C | 2158 | 1993 | 1919 | 947 | 8 | #20 | #45 | #17 | 9 % |
| D | 1470 | 1384 | 1132 | 479 | 4 | #24 | #62 | #22 | 5 % |
| E | 850 | 796 | 650 | 410 | 4 | #62 | #106 | #37 | 4 % |
| S | 1253 | 1156 | 833 | 485 | 13 | #36 | #98 | #27 | 4 % |
| K | 960 | 892 | 769 | 474 | 16 | #32 | #96 | #30 | 4 % |
| U | 1274 | 1116 | 958 | 514 | 17 | #30 | #91 | #25 | 6 % |

Le détail par catégorie et par tour, pour chaque système et chaque niveau, est dans `donnees-d7/POINTS-PAR-TOUR.md`.

### 7.5 Évolution du circuit

| Système | Top 10 conservé S2–5 | S6–10 | S11–20 | S21–30 | Top 100 conservé | Numéros 1 par saison | Niveau du top 10 | Âge moyen du top 100 | Recrues : rang après 1, 3, 5, 8 ans | Recrues passées par le top 100 | par le top 10 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 6.3 | 7.5 | 6.6 | 6.6 | 83.5 | 2.8 | 92.7 | 28.3 | #412 · #322 · #270 · #246 | 25.2 % | 3.2 % |
| B | 6.5 | 7.6 | 6.5 | 6.8 | 84.5 | 2.8 | 92.7 | 28.3 | #416 · #316 · #273 · #246 | 24.4 % | 3.2 % |
| C | 6.4 | 7.6 | 6.5 | 6.7 | 84.6 | 2.8 | 92.7 | 28.3 | #415 · #316 · #272 · #246 | 24.2 % | 3.2 % |
| D | 6.4 | 7.6 | 6.4 | 6.7 | 84.8 | 2.8 | 92.7 | 28.3 | #416 · #316 · #272 · #246 | 24.4 % | 3.4 % |
| E | 6.3 | 7.6 | 6.6 | 6.7 | 84.6 | 2.8 | 92.7 | 28.3 | #416 · #314 · #270 · #246 | 24.4 % | 3.2 % |
| S | 6.4 | 7.5 | 6.6 | 6.8 | 84.5 | 2.7 | 92.7 | 28.3 | #415 · #316 · #270 · #245 | 24.7 % | 3.2 % |
| K | 6.5 | 7.5 | 6.5 | 6.6 | 83.6 | 2.7 | 92.7 | 28.3 | #416 · #319 · #271 · #244 | 23.5 % | 3.3 % |
| U | 6.4 | 7.3 | 6.5 | 6.7 | 84.7 | 2.7 | 92.7 | 28.3 | #416 · #317 · #270 · #247 | 24.5 % | 3.2 % |

| Système | Points du 1er | 10e | 50e | 100e | 200e | 300e | 400e |
|---|---|---|---|---|---|---|---|
| A | 9364 | 3346 | 703 | 458 | 176 | 124 | 104 |
| B | 9032 | 3310 | 693 | 428 | 174 | 118 | 92 |
| C | 9102 | 3314 | 692 | 430 | 174 | 118 | 91 |
| D | 9110 | 3330 | 692 | 430 | 174 | 118 | 91 |
| E | 9112 | 3282 | 692 | 430 | 174 | 118 | 91 |
| S | 9105 | 3280 | 694 | 430 | 174 | 118 | 91 |
| K | 9048 | 3266 | 675 | 431 | 135 | 93 | 75 |
| U | 9162 | 3281 | 696 | 429 | 174 | 118 | 91 |

Le barème du joueur ne dérègle pas le circuit : top 10, top 100, numéros 1 et arrivée des jeunes restent presque identiques. Environ une recrue sur quatre passe par le top 100, une sur trente par le top 10.

## 8. Pourquoi les barèmes seuls ne suffisent pas, et la nouvelle piste

Un barème répartit les points, mais ne change pas les victoires. Or, dans le jeu actuel, le joueur gagne moins que son niveau ne le mérite : la forme des adversaires reste très haute et la fatigue du joueur pèse plus lourd (constats de l'audit du lot 3). Le barème actuel cache ce défaut en payant la participation. Si on retire ces points sans corriger la cause, les bons joueurs sont pénalisés.

Le lot 3B (D1, D2, D4, D5), déjà décidé dans son principe, traite cette cause. J'ai donc testé les barèmes dans une copie où ces corrections sont **simulées**.

**Tous les systèmes, 10 saisons, corrections 3B simulées**

| Système | Saisons | Top 100 à bilan négatif | Top 50 à bilan négatif | Top 100 avec moins d’une victoire sur quatre | Rang trop haut de plus de 50 places | Rang trop bas de plus de 50 places | Écart médian | Lien rang/résultats (1 = parfait) |
|---|---|---|---|---|---|---|---|---|
| A | 81 | 33 | 32 | 0 | 78 % | 0 % | 105 | 0.34 |
| B | 81 | 33 | 33 | 0 | 68 % | 0 % | 97 | 0.25 |
| C | 81 | 29 | 29 | 0 | 63 % | 0 % | 88 | 0.21 |
| D | 81 | 24 | 20 | 0 | 53 % | 0 % | 81 | 0.36 |
| E | 81 | 9 | 3 | 0 | 33 % | 5 % | 36 | 0.52 |
| S | 81 | 1 | 0 | 0 | 12 % | 12 % | 20 | 0.85 |
| K | 81 | 5 | 2 | 0 | 37 % | 0 % | 21 | 0.68 |
| U | 81 | 8 | 3 | 0 | 40 % | 1 % | 38 | 0.63 |

S est ici le seul système à presque supprimer les bilans négatifs dans le top 100 **et** à garder un lien fort avec les résultats.

**A et S, 30 saisons, corrections 3B simulées** (rang mondial / rang de niveau)

**Débutant (48)**

| Système | S1 | S5 | S10 | S20 | S30 | V–D par saison | Titres/saison | Tournois | Saisons dans le top 100 (bilan négatif) | Saisons dans le top 50 (bilan négatif) |
|---|---|---|---|---|---|---|---|---|---|---|
| A | #432 / #328 | #23 / #209 | #17 / #198 | #29 / #183 | #20 / #158 | 27–35 | 0.3 | 35 | 85 (74) / 87 | 85 (74) / 87 |
| S | #319 / #329 | #145 / #206 | #153 / #189 | #149 / #171 | #201 / #145 | 43–35 | 0.4 | 35 | 10 (2) / 87 | 1 (0) / 87 |

**Intermédiaire (65)**

| Système | S1 | S5 | S10 | S20 | S30 | V–D par saison | Titres/saison | Tournois | Saisons dans le top 100 (bilan négatif) | Saisons dans le top 50 (bilan négatif) |
|---|---|---|---|---|---|---|---|---|---|---|
| A | #199 / #168 | #23 / #111 | #15 / #101 | #23 / #90 | #20 / #66 | 36–33 | 1.8 | 35 | 87 (35) / 87 | 86 (34) / 87 |
| S | #296 / #169 | #119 / #106 | #120 / #95 | #97 / #77 | #43 / #50 | 66–30 | 4.7 | 35 | 47 (0) / 87 | 5 (0) / 87 |

**Pro (80)**

| Système | S1 | S5 | S10 | S20 | S30 | V–D par saison | Titres/saison | Tournois | Saisons dans le top 100 (bilan négatif) | Saisons dans le top 50 (bilan négatif) |
|---|---|---|---|---|---|---|---|---|---|---|
| A | #32 / #69 | #22 / #43 | #16 / #27 | #18 / #22 | #12 / #6 | 49–30 | 5.1 | 35 | 87 (1) / 87 | 87 (1) / 87 |
| S | #43 / #67 | #54 / #42 | #43 / #24 | #18 / #8 | #14 / #1 | 69–27 | 8.2 | 35 | 87 (0) / 87 | 56 (0) / 87 |

**Pro (85)**

| Système | S1 | S5 | S10 | S20 | S30 | V–D par saison | Titres/saison | Tournois | Saisons dans le top 100 (bilan négatif) | Saisons dans le top 50 (bilan négatif) |
|---|---|---|---|---|---|---|---|---|---|---|
| A | #28 / #35 | #20 / #27 | #14 / #16 | #2 / #1 | #1 / #1 | 58–29 | 7.5 | 35 | 87 (1) / 87 | 87 (1) / 87 |
| S | #39 / #36 | #60 / #26 | #84 / #14 | #9 / #1 | #1 / #1 | 79–25 | 10.3 | 35 | 87 (0) / 87 | 69 (0) / 87 |

| Système | Saisons | Top 100 à bilan négatif | Top 50 à bilan négatif | Top 100 avec moins d’une victoire sur quatre | Rang trop haut de plus de 50 places | Rang trop bas de plus de 50 places | Écart médian | Lien rang/résultats (1 = parfait) |
|---|---|---|---|---|---|---|---|---|
| A | 348 | 111 | 110 | 0 | 53 % | 0 % | 59 | 0.68 |
| S | 348 | 2 | 0 | 0 | 7 % | 11 % | 15 | 0.94 |

**Cas de référence avec les corrections 3B simulées**

| Débutant (48), intensif | Rang S1 | S2 | S3 | S4 | S5 | V–D saison 1 | V–D saison 5 | Saisons dans le top 100 | dans le top 50 |
|---|---|---|---|---|---|---|---|---|---|
| A | #19 | #16 | #16 | #14 | #15 | 28–52 | 31–52 | 15 / 15 | 15 / 15 |
| S | #106 | #101 | #98 | #101 | #94 | 30–52 | 41–52 | 8 / 15 | 1 / 15 |

| Départ | Système | Top 100 avec bilan positif | Top 50 avec bilan positif | Top 10 avec bilan positif | Meilleur rang médian (bilan positif) |
|---|---|---|---|---|---|
| Débutant (48) | A | 3/3 · S3 | 3/3 · S3 | 0/3 | #18 |
| Débutant (48) | S | 2/3 · S15 | 1/3 · S15 | 0/3 | #84 |
| Intermédiaire (65) | A | 3/3 · S2 | 3/3 · S2 | 0/3 | #15 |
| Intermédiaire (65) | S | 3/3 · S7 | 3/3 · S28 | 0/3 | #30 |
| Pro (80) | A | 3/3 · S1 | 3/3 · S1 | 3/3 · S18 | #6 |
| Pro (80) | S | 3/3 · S1 | 3/3 · S1 | 2/3 · S22 | #9 |
| Pro (85) | A | 3/3 · S1 | 3/3 · S1 | 3/3 · S15 | #1 |
| Pro (85) | S | 3/3 · S1 | 3/3 · S1 | 3/3 · S16 | #1 |

- Le lot 3B **sans** nouveau barème aggraverait D7 : le débutant serait #17 après 10 saisons, pour un niveau de 198e.
- Avec S, il serait #153, puis #201 après 30 saisons. L'intermédiaire suit presque son niveau à partir de la saison 5.
- **Le cas de référence n'est pas parfait** : en jouant chaque semaine, ce débutant se stabilise vers la 100e place avec environ 41 victoires et 52 défaites (8 saisons sur 15 dans le top 100, 1 dans le top 50).

## 9. Recommandation

**Ne rien appliquer maintenant. Retenir S comme barème cible, à livrer avec le lot 3B, après un nouveau contrôle commun.**

**Avantages mesurés (A puis S, corrections 3B simulées, 348 saisons chacun)**
- Top 100 à bilan négatif : 111 puis 2. Top 50 à bilan négatif : 110 puis 0.
- Rang trop haut de plus de 50 places : 53 % puis 7 % des saisons.
- Lien entre rang et résultats : 0,68 puis 0,94.
- Titres inchangés au-dessus des Futures ; un titre Futures 25 passe de 23 à 39 points et un Futures 15 de 14 à 23.

**Inconvénients**
- Les points et le rang baissent nettement pour ceux qui vivent de la participation.
- La règle des 19 résultats doit être expliquée dans le jeu.
- Les points à défendre et la Race doivent être affichés avec la même règle.

**Conséquences par type de joueur (avec 3B)**

| Joueur | Conséquence |
|---|---|
| Débutant | N'entre plus dans le top 50 en perdant ; atteint environ la 150e place en 5 à 10 saisons, puis stagne (#201 à la saison 30, pour un niveau de 145e) |
| Intermédiaire | Top 100 vers la saison 20, top 50 vers la saison 30, avec un bilan positif |
| Professionnel (80) | Autour de la 50e place pendant 10 saisons, top 20 vers la saison 20 |
| Professionnel (85) | Passage lent (#84 à la saison 10), puis top 10 vers la saison 20 |
| Joueur qui joue toutes les semaines | Perd l'avantage du nombre de tournois |
| Joueur blessé ou en pause | Recule davantage qu'aujourd'hui : après 8 semaines d'arrêt, le débutant descend vers la 252e place et le professionnel (80) vers la 54e |

**Risques d'exploitation**
- **Se limiter aux petits tournois.** Un professionnel (85) qui ne joue que Futures et Contender atteint la 16e place en 10 saisons avec S seul, contre la 70e en jouant les grands tournois. Avec A, les deux font 19e et 18e. Avec 3B et S : 14e contre 84e. **C'est le défaut le plus sérieux de la piste S.**
- Plafonner les Contender comptés ne le corrige pas : #19 avec 6 ou 8 au maximum. Ce joueur n'en dispute qu'environ 9 par an ; il vit aussi des titres Futures, et ses adversaires y sont plus faibles.
- Jouer davantage pour remplacer ses mauvais résultats reste possible, mais une défaite d'entrée ne vaut plus que 1 à 10 points.

**Problèmes non résolus**
1. **Le passage difficile des joueurs forts** entre les saisons 5 et 10. Ils perdent souvent d'entrée en WTT 250. Piste non testée : mieux relier le choix du tournoi conseillé au niveau du joueur, ou mieux payer les victoires en WTT 250 et 500.
2. **Le lot 3B simulé rend le jeu nettement plus facile.** Le professionnel (85) qui reste dans les petits tournois passe d'environ 103 victoires et 9 défaites à 173 et 7 par saison, en partie parce qu'il peut disputer plus de tournois (34 contre 22 environ). Ces réglages doivent être revus avant toute application.
3. **Le soutien artificiel des adversaires.** Le jeu ajoute des points aux adversaires mal classés : environ un tiers des points entre la 101e et la 200e place. Le réduire à 60 % (K) aide un peu les débutants dans le jeu actuel, mais donne avec 3B plus de bilans négatifs dans le top 100 (5 contre 1).
4. **WTT Finals** : aujourd'hui, 405 points sans gagner un match. S descend à 270 ; ce point est peu testé, car peu de carrières s'y qualifient.
5. **Qualifications** : le jeu conseille parfois à un débutant des qualifications Contender qui rapportent 0 point en cas de défaite.

## 10. Effets sur les carrières existantes et limites

**Carrières existantes.** Sur 14 sauvegardes de test, la règle des 19 meilleurs garde le même top 10. Les joueurs très actifs reculent de 5 à 9 places (de la 22e à la 30e, par exemple). Les points déjà gagnés ne seraient pas recalculés : la transition prendrait un an. Selon D8, l'application se ferait à la saison suivante, avec un message explicatif.

**Tests du jeu.** Dans une copie non modifiée : 591 réussis sur 593. Les 2 échecs viennent de la copie, qui ne contient pas les fichiers situés hors de `app`. Dans la copie instrumentée : 562 sur 574 avec A, 553 avec S. Les 9 échecs supplémentaires sont des tests touchés par le nouveau barème ; il faudrait votre accord pour les adapter. Aucun test n'a été modifié.

**Limites**
- Un robot n'est pas un joueur humain. Il ne modifie pas sa tactique en cours de match.
- 3 à 5 graines par cas : un écart de quelques places entre deux systèmes proches n'est pas significatif.
- Le premier plan contient un rythme « raisonné » qui ne jouait que les semaines impaires et ne rencontrait donc jamais les Contender 50 et 100. Je l'ai exclu des tableaux et remplacé par le rythme avisé.
- Avec exactement 19 résultats, mon banc ne triait pas la liste avant de soutenir un adversaire. Contrôle refait sur 39 carrières avec le tri corrigé : certains rangs médians bougent (jusqu'à une soixantaine de places chez le débutant et l'intermédiaire), mais aucune conclusion ne change.
- Le lot 3B n'existe pas encore : ses corrections sont simulées, donc les résultats associés sont des **prévisions**.
- S a été conçu pendant l'étude, après lecture des premiers résultats. Il faudra le confirmer avec de nouvelles graines.
- Rien n'a été testé sur un vrai iPhone.

## 11. Décisions attendues

1. Acceptez-vous de **ne pas appliquer de barème seul**, et de retenir S comme cible à livrer avec le lot 3B ?
2. Puis-je préparer, toujours en copies jetables, une **étude commune 3B et S** ? Elle réglerait la difficulté, l'avantage des petits tournois et le passage difficile des joueurs forts.
3. Le tutoriel doit-il attendre cette étude, ou démarrer sans les textes sur le classement, la Race et les points à défendre ?

Sans votre accord, je ne modifie rien.

## Reproduire l'étude

Outils : `sondes-d7/`. `copie.py` crée la copie, `carriere.mjs` joue une carrière, `inventaire.py` contrôle les fichiers, `rapport.py` produit les tableaux. `plan.txt` liste toutes les carrières lancées.
