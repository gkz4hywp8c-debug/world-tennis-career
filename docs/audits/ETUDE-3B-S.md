# Étude commune 3B + S

Version étudiée : V10.5.7 après le lot 3A, uniquement dans des copies jetables.
**Le jeu n'a pas changé** : ni moteur, ni barème, ni probabilités, ni primes, ni sauvegardes. Aucune PR, fusion ou publication.

## 1. Conclusion

1. **La combinaison 3B + S est rejetée.** Sur 30 saisons et des graines neuves, elle échoue sur quatre critères sur cinq.
2. **La cause principale n'est ni le barème ni le lot 3B : c'est le choix des adversaires.** En WTT 250 et au-dessus, le jeu choisit des adversaires proches du niveau du joueur, un peu plus forts à chaque tour. En Futures et Contender, leur niveau est plafonné.
3. **Une autre approche corrige trois des quatre risques** : des tableaux réalistes, composés selon le classement des adversaires et la catégorie, avec un accès limité aux petits tournois pour les mieux classés.
4. **Elle ne corrige pas le quatrième, la hausse des victoires des bons joueurs.** Aucune combinaison ne remplit tous les critères fixés d'avance. **Je ne recommande donc aucune application.**
5. Je recommande de poursuivre l'étude des tableaux réalistes et de la progression du joueur, toujours en copies.

## 2. Ce que fait le jeu aujourd'hui

Mesures sur le jeu actuel, professionnel (85) :
- Il gagne 97 % de ses matchs en Futures, mais 36 % en WTT 250, bien que son niveau le place parmi les 20 à 30 premiers dès les premières saisons.
- Dans la première étude, il perdait d'entrée environ 8 WTT 250 sur 11.

Les conséquences expliquent vos risques :
- **Un bon joueur est pénalisé** : devenir plus fort rend ses adversaires plus forts dans les grands tournois.
- **Les petits tournois sont trop rentables** : ses adversaires y restent faibles.
- **Un débutant monte artificiellement** : s'il accède à un Majeur, il y rencontre des joueurs de son niveau, pas de vrais participants de Majeur.

Aucun barème ne peut corriger cela.

## 3. Méthode

Le protocole et les critères ont été écrits et envoyés sur GitHub **avant** les résultats : `ETUDE-3B-S-PROTOCOLE.md`.

| Code | Élément |
|---|---|
| A, S, E | Barème actuel, sélectif, progressif |
| 3B | Forme vers 50, récupération du stress et de la confiance, fatigue d'un match divisée par deux |
| 3D, 3E | Mêmes corrections, mais fatigue normale subie aussi par l'adversaire (3E est plus douce) |
| F, M, N, Q, FM | Les corrections prises séparément : forme, mental, fatigue divisée par deux, fatigue égale, forme et mental |
| R, R2 | Tableaux réalistes ; R2 un peu plus relevés |
| L | Futures 15 et 25 fermés aux 199 et 149 premiers ; Contender 50, 75 et 100 fermés aux 79, 59 et 39 premiers |

- **Exploration** : 264 carrières de 10 saisons, graines 11 et 12, 22 combinaisons.
- **Confirmation** : 240 carrières de 30 saisons, graines 101 à 105 jamais utilisées, 8 profils, 6 combinaisons dont le jeu actuel.
- **Reproductibilité** : 4 carrières rejouées, toutes identiques.
- **Total : 508 carrières, 9 960 saisons, toutes terminées, aucune échouée.** Inventaire : `donnees-3b-s/inventaire.csv`. Résultats par saison : `donnees-3b-s/saisons.csv`.
- Fidélité du banc : sans réglage, 2 carrières sont identiques à celles du jeu actuel ; avec 3B, 1 carrière est identique à celle de l'étude D7. Ces contrôles portent sur 3 saisons.
- Les programmes refusent de comparer des graines ou des profils différents.

**Rythmes.** Avisé : deux semaines sur trois, plus gros tournoi accessible. Intensif : toutes les semaines. Petits tournois : Futures et Contender seulement.

**Victoires attendues** : nombre de victoires que le niveau du joueur et celui de ses adversaires devraient donner dans un match neutre. C'est une **estimation**, tirée de matchs mesurés dans le moteur du jeu. À 100 %, le joueur gagne ce que son niveau mérite.

## 4. Résultat de la confirmation

| Combinaison | 1. Débutants | 2. Bons joueurs | 3. Petits tournois | 4a. Victoires justes (90–110 %) | 4b. Hausse ≤ 25 % | 5. Circuit |
|---|---|---|---|---|---|---|
| A | **non** | **non** | oui | **non** | oui | oui |
| S+3B | **non** | **non** | **non** | **non** | **non** | oui |
| S+3B+R+L | oui | oui | oui | oui | **non** | oui |
| S+3E+R | oui | oui | oui | **non** | **non** | oui |
| S+3E+R+L | oui | oui | oui | **non** | **non** | oui |
| S+3E+R2+L | oui | oui | oui | **non** | **non** | oui |

| Combinaison | Saisons de débutant : top 100 à bilan négatif | Meilleur rang du cas de référence après la saison 3 | Victoires réelles / attendues (mini à maxi) | Hausse des victoires des pros (mini à maxi) | Top 10 conservé | Lien niveau/rang du circuit |
|---|---|---|---|---|---|---|
| A | 233 / 435 | #17 | 26% à 98% | – | 6.7 | 0.94 |
| S+3B | 106 / 435 | #78 | 82% à 107% | +77% à +116% | 6.5 | 0.94 |
| S+3B+R+L | 0 / 435 | #189 | 91% à 105% | -81% à +136% | 6.6 | 0.93 |
| S+3E+R | 0 / 435 | #497 | 82% à 106% | -1% à +134% | 6.6 | 0.94 |
| S+3E+R+L | 0 / 435 | #497 | 82% à 115% | -82% à +72% | 6.6 | 0.93 |
| S+3E+R2+L | 0 / 435 | #491 | 79% à 116% | -81% à +54% | 6.6 | 0.93 |

Les baisses de victoires proches de −80 % viennent du professionnel limité aux petits tournois : la règle d'accès L lui en ferme la plupart.

## 5. Vos quatre risques

### 5.1 Débutants qui montent malgré un bilan négatif

- **Jeu actuel** : 233 saisons de débutant sur 435 dans le top 100 avec un bilan négatif.
- **S + 3B** : 106 sur 435. Le cas de référence reste vers la 80e à 110e place.
- **Avec tableaux réalistes** : 0 sur 435. Le cas de référence quitte le top 100 et n'y revient pas en perdant.

Le cas de référence à 10 victoires et 51 défaites a aussi une autre cause. À niveau égal, ce débutant devrait gagner près de quatre fois plus de matchs. Le stress, la confiance et la forme adverse s'accumulent contre lui. Le lot 3B corrige l'essentiel de cette spirale.

**Reste ouvert** : pour l'intermédiaire avisé, la règle L laisse 8 à 29 saisons sur 145 dans le top 100 à bilan négatif. Il est alors proche de son vrai niveau, mais ne dispute presque que des tournois difficiles.

### 5.2 Bons joueurs pénalisés

- **S + 3B** : le professionnel (80) est 49e après 10 saisons, pour un niveau de 24e.
- **S + 3B + R + L** : il est 17e, pour un niveau de 29e. Le (85) est 12e, pour un niveau de 15e.

Les tableaux réalistes suppriment la pénalité. À long terme, le rang rejoint le niveau pour tous les profils avisés.

### 5.3 Petits tournois trop rentables

- **S + 3B** : après 5 saisons, le professionnel (85) est 14e avec les petits tournois, 51e avec les grands.
- **S + 3B + R + L** : 42e avec les petits, 17e avec les grands.
- **Sans la règle L**, le problème demeure pour l'intermédiaire. Avec S + 3E + R, il atteint la 22e place en 10 saisons de petits tournois, pour un niveau de 86e, contre la 46e place avec les grands. Mon critère 3 ne portait que sur le (85) et ne l'a pas signalé.

### 5.4 Victoires excessives

**Effet de chaque correction, mesuré séparément (exploration, 10 saisons)**

| Élément ajouté au jeu actuel | Pro (85), grands tournois : V–D | Pro (85), petits tournois : V–D (tournois) | Débutant de référence : victoires réelles / attendues |
|---|---|---|---|
| Rien (jeu actuel) | 31–29 | 104–9 (22) | 24% |
| Forme (D1) | 37–29 | 103–8 (22) | 41% |
| Stress et confiance (D2, D4) | 34–29 | 106–10 (23) | 35% |
| Fatigue divisée par deux | 41–30 | 169–9 (34) | 41% |
| Fatigue égale pour les deux joueurs | 41–27 | 100–3 (19) | 37% |
| 3B complet (forme, mental, fatigue divisée par deux) | 52–30 | 174–7 (34) | 77% |

- **Par match, 3B ne donne pas d'avantage injuste.** Avec S + 3B + R + L, les victoires valent 91 à 105 % de celles attendues.
- **La fatigue divisée par deux est la correction à revoir.** Elle permet de disputer 34 petits tournois par saison au lieu de 22, d'où 170 victoires environ.
- **Les tableaux réalistes augmentent aussi les victoires des forts.** Le professionnel (85) passe de 44–28 à 103–20 par saison en moyenne sur 30 saisons. Avec la version la plus modérée, S + 3E + R2 + L, il est à 67–19.
- **La progression du joueur en est une autre cause.** Dans la confirmation, le niveau du (85) atteint 95 après 30 saisons dans le jeu actuel et 100 avec les corrections. Le top 10 reste vers 92. Les adversaires adaptés masquent aujourd'hui cet écart.

La hausse dépasse donc largement ma limite de 25 %. Les gains suivent : après 10 saisons, le solde du (85) passe d'environ 5,6 à 22,2 millions, sans aucun changement des primes.

## 6. Résultats par profil

Chaque case de saison donne le **rang mondial, puis le rang de niveau** (place du joueur si tout le monde était classé par niveau). Médianes sur 5 graines ; bilans en moyenne, saisons 2 à 30.

**Débutant (48), avisé**

| Combinaison | S5 | S10 | S20 | S30 | V–D par saison | Tournois | Titres | Victoires réelles / attendues | Top 100 à bilan négatif | Rang extrême selon la graine (S10) | Solde S10 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A | #414 / #214 | #387 / #199 | #32 / #186 | #22 / #170 | 28–34 | 34 | 0.0 | 85% | 69 / 145 | #19 à #481 | 176 k€ |
| S+3B | #205 / #208 | #218 / #190 | #175 / #171 | #209 / #144 | 43–35 | 35 | 0.4 | 107% | 3 / 145 | #118 à #240 | 482 k€ |
| S+3B+R+L | #187 / #214 | #164 / #195 | #150 / #184 | #125 / #160 | 35–24 | 25 | 1.0 | 104% | 0 / 145 | #122 à #191 | 634 k€ |
| S+3E+R | #171 / #212 | #117 / #191 | #106 / #164 | #100 / #134 | 60–24 | 28 | 4.0 | 106% | 0 / 145 | #110 à #157 | 996 k€ |
| S+3E+R+L | #186 / #212 | #141 / #196 | #140 / #181 | #127 / #166 | 34–22 | 23 | 0.9 | 110% | 0 / 145 | #122 à #188 | 673 k€ |
| S+3E+R2+L | #205 / #215 | #128 / #194 | #141 / #179 | #134 / #158 | 39–21 | 23 | 1.5 | 112% | 0 / 145 | #120 à #149 | 523 k€ |

**Débutant (48), intensif**

| Combinaison | S5 | S10 | S20 | S30 | V–D par saison | Tournois | Titres | Victoires réelles / attendues | Top 100 à bilan négatif | Rang extrême selon la graine (S10) | Solde S10 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A | #500 / #319 | #501 / #303 | #498 / #283 | #500 / #260 | 19–46 | 46 | 0.0 | 38% | 19 / 145 | #501 à #501 | 56 k€ |
| S+3B | #209 / #304 | #341 / #282 | #101 / #246 | #213 / #218 | 44–52 | 52 | 0.0 | 84% | 32 / 145 | #64 à #379 | 293 k€ |
| S+3B+R+L | #496 / #310 | #492 / #288 | #452 / #242 | #206 / #204 | 61–50 | 50 | 0.1 | 91% | 0 / 145 | #479 à #497 | 102 k€ |
| S+3E+R | #500 / #314 | #500 / #302 | #497 / #275 | #498 / #250 | 36–36 | 36 | 0.0 | 84% | 0 / 145 | #496 à #501 | 65 k€ |
| S+3E+R+L | #500 / #314 | #500 / #302 | #497 / #275 | #498 / #250 | 36–36 | 36 | 0.0 | 84% | 0 / 145 | #496 à #501 | 65 k€ |
| S+3E+R2+L | #500 / #319 | #498 / #302 | #500 / #279 | #496 / #252 | 31–39 | 39 | 0.0 | 79% | 0 / 145 | #494 à #501 | 65 k€ |

**Débutant de référence (1 000 points au départ, intensif)**

| Combinaison | S5 | S10 | S20 | S30 | V–D par saison | Tournois | Titres | Victoires réelles / attendues | Top 100 à bilan négatif | Rang extrême selon la graine (S10) | Solde S10 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A | #21 / #321 | #18 / #303 | #25 / #289 | #19 / #267 | 10–50 | 50 | 0.0 | 26% | 145 / 145 | #18 à #20 | 5797 k€ |
| S+3B | #102 / #309 | #78 / #288 | #112 / #258 | #96 / #229 | 37–52 | 52 | 0.1 | 82% | 71 / 145 | #64 à #104 | 5694 k€ |
| S+3B+R+L | #498 / #311 | #499 / #291 | #397 / #244 | #189 / #203 | 61–50 | 50 | 0.1 | 91% | 0 / 145 | #496 à #501 | 443 k€ |
| S+3E+R | #500 / #319 | #500 / #303 | #498 / #277 | #497 / #245 | 35–37 | 37 | 0.0 | 82% | 0 / 145 | #495 à #501 | 420 k€ |
| S+3E+R+L | #501 / #322 | #501 / #305 | #500 / #278 | #497 / #245 | 34–37 | 37 | 0.0 | 82% | 0 / 145 | #499 à #501 | 416 k€ |
| S+3E+R2+L | #501 / #321 | #500 / #304 | #501 / #278 | #491 / #254 | 30–39 | 39 | 0.0 | 79% | 0 / 145 | #498 à #501 | 408 k€ |

**Intermédiaire (65), avisé**

| Combinaison | S5 | S10 | S20 | S30 | V–D par saison | Tournois | Titres | Victoires réelles / attendues | Top 100 à bilan négatif | Rang extrême selon la graine (S10) | Solde S10 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A | #27 / #110 | #20 / #106 | #28 / #97 | #23 / #85 | 23–33 | 33 | 0.3 | 84% | 133 / 145 | #18 à #22 | 3390 k€ |
| S+3B | #108 / #104 | #104 / #96 | #98 / #77 | #89 / #49 | 64–30 | 35 | 4.5 | 104% | 0 / 145 | #35 à #111 | 2294 k€ |
| S+3B+R+L | #121 / #111 | #103 / #107 | #108 / #104 | #93 / #93 | 17–20 | 21 | 0.7 | 100% | 14 / 145 | #76 à #134 | 2258 k€ |
| S+3E+R | #66 / #103 | #46 / #92 | #49 / #76 | #24 / #50 | 62–21 | 28 | 6.7 | 106% | 0 / 145 | #36 à #80 | 3374 k€ |
| S+3E+R+L | #116 / #114 | #114 / #108 | #102 / #105 | #92 / #93 | 16–20 | 21 | 0.6 | 113% | 29 / 145 | #108 à #120 | 2735 k€ |
| S+3E+R2+L | #126 / #112 | #113 / #107 | #119 / #104 | #107 / #89 | 18–20 | 20 | 0.8 | 113% | 8 / 145 | #99 à #147 | 2288 k€ |

**Intermédiaire (65), petits tournois**

| Combinaison | S5 | S10 | S20 | S30 | V–D par saison | Tournois | Titres | Victoires réelles / attendues | Top 100 à bilan négatif | Rang extrême selon la graine (S10) | Solde S10 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A | #117 / #108 | #115 / #100 | #109 / #81 | #79 / #52 | 62–26 | 28 | 2.2 | 97% | 0 / 145 | #111 à #119 | 383 k€ |
| S+3B | #157 / #106 | #112 / #90 | #29 / #65 | #17 / #20 | 107–25 | 34 | 9.7 | 105% | 0 / 145 | #106 à #140 | 637 k€ |
| S+3B+R+L | #83 / #111 | #93 / #104 | #85 / #95 | #76 / #85 | 27–11 | 12 | 1.3 | 105% | 0 / 145 | #65 à #113 | 833 k€ |
| S+3E+R | #29 / #103 | #22 / #86 | #26 / #66 | #21 / #32 | 95–7 | 20 | 13.1 | 102% | 0 / 145 | #19 à #26 | 1820 k€ |
| S+3E+R+L | #96 / #113 | #67 / #107 | #92 / #101 | #56 / #90 | 25–10 | 11 | 1.3 | 115% | 0 / 145 | #59 à #74 | 940 k€ |
| S+3E+R2+L | #113 / #110 | #81 / #104 | #96 / #99 | #67 / #85 | 28–12 | 13 | 1.1 | 116% | 0 / 145 | #71 à #105 | 788 k€ |

**Professionnel (80), avisé**

| Combinaison | S5 | S10 | S20 | S30 | V–D par saison | Tournois | Titres | Victoires réelles / attendues | Top 100 à bilan négatif | Rang extrême selon la graine (S10) | Solde S10 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A | #26 / #45 | #19 / #31 | #25 / #28 | #19 / #12 | 33–29 | 32 | 2.8 | 92% | 45 / 145 | #19 à #22 | 4398 k€ |
| S+3B | #54 / #43 | #49 / #24 | #28 / #7 | #11 / #1 | 72–27 | 35 | 8.3 | 103% | 0 / 145 | #30 à #67 | 5095 k€ |
| S+3B+R+L | #57 / #48 | #17 / #29 | #7 / #17 | #3 / #1 | 64–26 | 28 | 2.4 | 103% | 8 / 145 | #15 à #18 | 10303 k€ |
| S+3E+R | #28 / #42 | #16 / #26 | #5 / #5 | #2 / #1 | 78–21 | 27 | 5.9 | 104% | 0 / 145 | #13 à #18 | 13452 k€ |
| S+3E+R+L | #26 / #47 | #19 / #28 | #11 / #17 | #6 / #3 | 57–23 | 25 | 2.1 | 106% | 3 / 145 | #17 à #25 | 12279 k€ |
| S+3E+R2+L | #59 / #48 | #24 / #31 | #17 / #24 | #6 / #6 | 43–25 | 26 | 1.0 | 107% | 17 / 145 | #19 à #35 | 7650 k€ |

**Professionnel (85), avisé**

| Combinaison | S5 | S10 | S20 | S30 | V–D par saison | Tournois | Titres | Victoires réelles / attendues | Top 100 à bilan négatif | Rang extrême selon la graine (S10) | Solde S10 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A | #23 / #28 | #19 / #18 | #19 / #3 | #11 / #1 | 44–28 | 31 | 3.7 | 97% | 11 / 145 | #15 à #21 | 5605 k€ |
| S+3B | #51 / #26 | #17 / #14 | #1 / #1 | #1 / #1 | 86–24 | 35 | 10.6 | 103% | 0 / 145 | #13 à #77 | 6695 k€ |
| S+3B+R+L | #17 / #28 | #12 / #15 | #1 / #1 | #1 / #1 | 103–20 | 29 | 9.0 | 102% | 0 / 145 | #10 à #14 | 22176 k€ |
| S+3E+R | #16 / #25 | #9 / #13 | #1 / #1 | #1 / #1 | 91–15 | 24 | 9.4 | 104% | 0 / 145 | #6 à #14 | 23612 k€ |
| S+3E+R+L | #15 / #27 | #14 / #15 | #1 / #1 | #1 / #1 | 74–17 | 23 | 5.9 | 105% | 0 / 145 | #10 à #16 | 22757 k€ |
| S+3E+R2+L | #25 / #29 | #15 / #17 | #2 / #1 | #3 / #1 | 67–19 | 24 | 4.5 | 105% | 2 / 145 | #13 à #19 | 16384 k€ |

**Professionnel (85), petits tournois**

| Combinaison | S5 | S10 | S20 | S30 | V–D par saison | Tournois | Titres | Victoires réelles / attendues | Top 100 à bilan négatif | Rang extrême selon la graine (S10) | Solde S10 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A | #25 / #25 | #18 / #12 | #24 / #1 | #17 / #1 | 101–6 | 20 | 14.7 | 98% | 0 / 145 | #16 à #19 | 2448 k€ |
| S+3B | #14 / #18 | #13 / #6 | #13 / #1 | #12 / #1 | 178–5 | 34 | 29.2 | 100% | 0 / 145 | #12 à #14 | 4211 k€ |
| S+3B+R+L | #42 / #31 | #35 / #21 | #34 / #19 | #42 / #9 | 19–2 | 5 | 2.8 | 102% | 0 / 145 | #30 à #58 | 1496 k€ |
| S+3E+R | #20 / #24 | #16 / #12 | #22 / #1 | #15 / #1 | 100–2 | 19 | 17.1 | 100% | 0 / 145 | #15 à #17 | 2855 k€ |
| S+3E+R+L | #39 / #31 | #64 / #22 | #62 / #20 | #31 / #10 | 18–1 | 4 | 3.0 | 106% | 0 / 145 | #37 à #76 | 1445 k€ |
| S+3E+R2+L | #50 / #30 | #42 / #22 | #41 / #21 | #33 / #10 | 19–2 | 5 | 2.9 | 108% | 0 / 145 | #23 à #46 | 1459 k€ |


### Réussite par catégorie

**Débutant (48), avisé** — part de matchs gagnés (matchs par saison)

| Combinaison | Futures | Contender | WTT 250 | WTT 500 | WTT 1000 | Majeurs |
|---|---|---|---|---|---|---|
| A | 54% (43) | 33% (1) | 25% (6) | 25% (6) | 22% (4) | 16% (2) |
| S+3B | 62% (48) | 48% (23) | 39% (5) | 44% (1) | – | 23% (1) |
| S+3B+R+L | 74% (32) | 52% (22) | 13% (3) | – | – | 8% (2) |
| S+3E+R | 83% (64) | 59% (7) | 20% (10) | – | – | 13% (2) |
| S+3E+R+L | 75% (30) | 55% (19) | 14% (4) | – | – | 8% (2) |
| S+3E+R2+L | 77% (37) | 50% (19) | 10% (2) | – | – | 11% (2) |

**Intermédiaire (65), avisé** — part de matchs gagnés (matchs par saison)

| Combinaison | Futures | Contender | WTT 250 | WTT 500 | WTT 1000 | Majeurs |
|---|---|---|---|---|---|---|
| A | 71% (20) | 30% (2) | 28% (11) | 24% (12) | 19% (8) | 15% (3) |
| S+3B | 85% (61) | 51% (6) | 35% (21) | 35% (3) | – | 24% (4) |
| S+3B+R+L | 92% (3) | 71% (11) | 31% (20) | – | – | 23% (4) |
| S+3E+R | 97% (44) | 87% (4) | 51% (18) | 37% (10) | 40% (3) | 43% (5) |
| S+3E+R+L | 95% (1) | 74% (8) | 35% (23) | – | – | 25% (4) |
| S+3E+R2+L | 93% (4) | 70% (12) | 27% (17) | – | – | 25% (4) |

**Professionnel (85), avisé** — part de matchs gagnés (matchs par saison)

| Combinaison | Futures | Contender | WTT 250 | WTT 500 | WTT 1000 | Majeurs |
|---|---|---|---|---|---|---|
| A | 97% (20) | 84% (4) | 36% (11) | 39% (16) | 56% (15) | 37% (5) |
| S+3B | 98% (38) | 95% (5) | 57% (21) | 64% (21) | 79% (17) | 60% (7) |
| S+3B+R+L | – | – | 88% (38) | 82% (43) | 80% (27) | 83% (14) |
| S+3E+R | 98% (14) | 99% (5) | 88% (22) | 82% (36) | 77% (15) | 85% (12) |
| S+3E+R+L | – | – | 87% (28) | 80% (34) | 74% (16) | 83% (12) |
| S+3E+R2+L | – | – | 82% (27) | 76% (32) | 71% (15) | 81% (12) |


### Points, Race et arrêt de 8 semaines

**Débutant (48), avisé**

| Combinaison | Points gagnés | Points comptés | À défendre | Défendus | Race | Après 8 semaines d’arrêt |
|---|---|---|---|---|---|---|
| A | 111 | 111 | 103 | 81 | #334 | #447 |
| S+3B | 191 | 168 | 137 | 61 | #216 | #260 |
| S+3B+R+L | 260 | 246 | 132 | 76 | #143 | #177 |
| S+3E+R | 406 | 360 | 377 | 241 | #113 | #114 |
| S+3E+R+L | 254 | 248 | 148 | 82 | #145 | #178 |
| S+3E+R2+L | 243 | 237 | 133 | 76 | #157 | #184 |

**Intermédiaire (65), avisé**

| Combinaison | Points gagnés | Points comptés | À défendre | Défendus | Race | Après 8 semaines d’arrêt |
|---|---|---|---|---|---|---|
| A | 1159 | 1158 | 826 | 617 | #25 | #29 |
| S+3B | 597 | 514 | 488 | 262 | #94 | #100 |
| S+3B+R+L | 363 | 354 | 238 | 132 | #115 | #116 |
| S+3E+R | 770 | 705 | 709 | 435 | #48 | #66 |
| S+3E+R+L | 406 | 390 | 310 | 156 | #110 | #112 |
| S+3E+R2+L | 344 | 339 | 266 | 123 | #116 | #118 |

**Professionnel (80), avisé**

| Combinaison | Points gagnés | Points comptés | À défendre | Défendus | Race | Après 8 semaines d’arrêt |
|---|---|---|---|---|---|---|
| A | 1333 | 1330 | 973 | 692 | #22 | #25 |
| S+3B | 894 | 807 | 782 | 465 | #36 | #54 |
| S+3B+R+L | 3127 | 3004 | 2449 | 1349 | #11 | #13 |
| S+3E+R | 3288 | 3201 | 2675 | 1493 | #10 | #12 |
| S+3E+R+L | 2827 | 2708 | 2361 | 1309 | #13 | #16 |
| S+3E+R2+L | 1568 | 1485 | 1413 | 701 | #20 | #24 |

**Professionnel (85), avisé**

| Combinaison | Points gagnés | Points comptés | À défendre | Défendus | Race | Après 8 semaines d’arrêt |
|---|---|---|---|---|---|---|
| A | 1898 | 1898 | 1614 | 978 | #17 | #20 |
| S+3B | 2140 | 2058 | 1662 | 605 | #16 | #17 |
| S+3B+R+L | 9784 | 8545 | 7806 | 5353 | #3 | #3 |
| S+3E+R | 7334 | 7322 | 6333 | 4040 | #4 | #5 |
| S+3E+R+L | 5807 | 5731 | 4891 | 2838 | #5 | #7 |
| S+3E+R2+L | 5454 | 5432 | 4526 | 2298 | #6 | #7 |


### Circuit

| Combinaison | Top 10 conservé S2–10 | S11–20 | S21–30 | Top 100 conservé | Numéros 1 par saison | Âge moyen du top 100 | Recrues passées par le top 100 | par le top 10 |
|---|---|---|---|---|---|---|---|---|
| A | 7.0 | 6.5 | 6.7 | 83 | 2.8 | 28.2 | 25% | 3.3% |
| S+3B | 6.9 | 6.4 | 6.3 | 84 | 2.7 | 28.2 | 25% | 3.4% |
| S+3B+R+L | 7.0 | 6.4 | 6.4 | 83 | 2.7 | 28.2 | 26% | 3.4% |
| S+3E+R | 7.0 | 6.4 | 6.4 | 84 | 2.6 | 28.2 | 25% | 3.4% |
| S+3E+R+L | 7.0 | 6.4 | 6.4 | 83 | 2.7 | 28.2 | 25% | 3.4% |
| S+3E+R2+L | 7.1 | 6.4 | 6.4 | 83 | 2.8 | 28.2 | 25% | 3.4% |

Le circuit des adversaires ne change presque pas d'une combinaison à l'autre.

## 7. Résultats de l'exploration

Deux graines et 10 saisons : ces résultats ont servi à choisir, pas à conclure. Toutes les combinaisons y échouent au critère 4, y compris le jeu actuel.

| Combinaison | 1. Débutants | 2. Bons joueurs | 3. Petits tournois | 4. Victoires | 5. Circuit | Hausse maximale des victoires des pros |
|---|---|---|---|---|---|---|
| A | **non** | oui | oui | **non** | oui | +0% |
| A+F | **non** | oui | oui | **non** | oui | +19% |
| A+M | **non** | oui | oui | **non** | oui | +8% |
| A+N | **non** | oui | **non** | **non** | oui | +63% |
| A+Q | **non** | oui | oui | **non** | oui | +29% |
| A+3B | **non** | oui | **non** | **non** | oui | +67% |
| S+3B | **non** | **non** | **non** | **non** | oui | +146% |
| S+3D | **non** | **non** | **non** | **non** | oui | +95% |
| S+3D+L | **non** | oui | **non** | **non** | oui | -19% |
| S+R+L | oui | oui | oui | **non** | oui | +52% |
| A+3D+R+L | **non** | oui | oui | **non** | oui | +99% |
| E+3D+R+L | oui | oui | oui | **non** | oui | +85% |
| S+3D+R | oui | oui | oui | **non** | oui | +151% |
| S+3D+R+L | oui | oui | oui | **non** | oui | +92% |
| S+3B+R+L | oui | oui | oui | **non** | oui | +95% |
| S+FM+R | oui | oui | oui | **non** | oui | +108% |
| S+FM+R+L | oui | oui | oui | **non** | oui | +31% |
| S+FM+R2 | oui | oui | **non** | **non** | oui | +106% |
| S+FM+R2+L | oui | **non** | oui | **non** | oui | -3% |
| S+3E+R | oui | oui | oui | **non** | oui | +134% |
| S+3E+R2 | oui | oui | **non** | **non** | oui | +105% |
| S+3E+R2+L | oui | oui | oui | **non** | oui | +34% |

Deux enseignements :
- Avec les tableaux réalistes, S et E passent les mêmes critères. Le choix entre ces deux barèmes devient secondaire. Le barème actuel, lui, échoue encore : **changer de barème reste nécessaire.**
- S + R + L sans 3B passe les critères 1, 2, 3 et 5, mais le débutant de référence n'obtient que 33% des victoires que son niveau mérite. **Le lot 3B reste utile.**

## 8. Recommandation

**Ne rien appliquer. Rejeter 3B + S sans tableaux réalistes. Garder S comme piste, sans le valider.**

La nouvelle approche s'étudierait dans cet ordre, toujours en copies jetables :

1. **Tableaux réalistes** : adversaires choisis selon leur classement et la catégorie.
2. **Accès aux petits tournois** : une règle plus souple que L, qui laisse assez de tournois aux joueurs classés entre la 40e et la 200e place.
3. **Progression du joueur** : éviter qu'il dépasse durablement tout le circuit. C'est le levier principal contre l'excès de victoires.
4. **Lot 3B** : garder forme, stress et confiance ; remplacer la fatigue divisée par deux par une fatigue égale pour les deux joueurs.
5. **Barème** : ajuster S ou E en dernier, sur cette base.

**Avantages** : le classement reflète enfin le niveau ; les grands tournois redeviennent intéressants pour un bon joueur ; un débutant ne peut plus vivre des défaites.

**Inconvénients** : c'est un changement profond de l'expérience. Un débutant intensif reste au-delà de la 450e place pendant 20 saisons. Un joueur fort gagne beaucoup plus. L'accès limité retire des choix au joueur.

**Validation spécifique nécessaire** : les tableaux réalistes ne changent pas la formule des points d'un match, mais ils changent les adversaires, donc les chances de gagner. La progression touche également à l'équilibre du jeu.

## 9. Limites

- Un robot joue : il ne choisit pas ses tournois comme un humain et ne change pas de tactique en cours de match.
- 5 graines par cas : un écart de quelques places n'est pas significatif.
- Les rangs d'entrée de R et les seuils de L sont mes propositions, pas des valeurs réglées finement.
- Le jeu n'enregistre pas les défaites des adversaires match par match : les bilans négatifs dans le top 100 ne sont mesurés que pour les joueurs simulés.
- La fatigue réelle des adversaires n'a pas de modèle dans le jeu. 3D et 3E en donnent une approximation.
- L'effet sur les sauvegardes existantes n'a pas été testé pour R et L.
- Les 593 tests du jeu réel passent. Ils n'ont pas été lancés sur les copies modifiées, dont plusieurs tests vérifient justement les règles changées ici.
- Rien n'a été testé sur un vrai iPhone.

## 10. Décisions attendues

1. Confirmez-vous le **rejet de 3B + S** sans tableaux réalistes ?
2. Autorisez-vous une étude des **tableaux réalistes, de l'accès et de la progression**, en copies jetables ?
3. Le **tutoriel** peut-il reprendre maintenant ? Il laisserait de côté le classement, la Race, les points à défendre, ainsi que le choix des adversaires et la difficulté des tournois, qui ne sont pas stabilisés.
