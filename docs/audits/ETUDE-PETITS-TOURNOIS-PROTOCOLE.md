# Petits tournois — protocole

Écrit le 30 décembre 2026, avant tout calcul. **Étude en simulation seulement.** Aucun fichier du jeu n'est modifié : les essais se font dans une copie jetable.

## Ce que disent les données du lot 5

Réglage de départ **B** : celui qui est écrit, éteint, dans le jeu (S+3E+R2+L3+P2+Q9). Saison 10, niveau 65 au départ, niveau 83 atteint, moyenne de 5 carrières :

| Tournoi | Points gagnés par participation |
|---|---|
| Contender 100 (joueur limité aux petits tournois) | 73 |
| WTT 250 (joueur qui va dans les grands) | 33 |
| WTT 500 | 6 |

Causes possibles, à mesurer séparément :
1. **Barème :** le Contender 100 donne 78 % des points d'un WTT 250 (235 contre 300 au vainqueur).
2. **Tableau :** il réunit des joueurs classés 50e à 180e, contre 10e à 90e.
3. **Accès :** il reste ouvert jusqu'au 20e rang.
4. **Choix du robot :** le profil « grands tournois » prend toujours le plus gros, même s'il y perd au premier tour.

## Solutions essayées, ajoutées à B

| Code | Solution |
|---|---|
| C7, C5 | Points des trois Contender réduits à 70 % ou 50 % |
| D | Tours intermédiaires des WTT 250 et 500 mieux payés, titres inchangés |
| E | Contender 50, 75 et 100 fermés aux 80, 60 et 45 premiers. Les Futures ne changent pas |
| F | Tableaux des Contender plus relevés |
| K | Au plus quatre résultats de Contender comptés au classement, pour tout le monde |
| V | Tableaux des WTT 250 et 500 plus relevés (vise le critère 4) |

Les combinaisons des solutions utiles sont choisies après le tri, et notées ici avant la confirmation.

## Étapes

1. **Contrôle du banc :** B rejoué sur une graine connue doit redonner exactement les résultats du lot 5.
2. **Tri :** profils 65 et 85, avec et sans limite aux petits tournois, 12 saisons, graines 401 à 403.
3. **Exploration :** les 11 profils du lot 5 pour les meilleures solutions, 12 saisons, graines 401 et 402.
4. **Confirmation :** 11 profils, 30 saisons, graines neuves 501 à 505, avec le jeu actuel et B.
5. **Carrières existantes :** 5 saisons avec les règles actuelles, puis 7 avec les nouvelles, graines 601 à 603.

## Critères

Les cinq critères du [lot 5](ETUDE-LOT-5-PROTOCOLE.md), sans changement et avec le même outil de lecture. Une solution n'est recommandée que si elle les remplit tous.

Pour information, sans effet sur le verdict : un profil **65m** qui choisit entre petits et grands tournois celui qui rapporte le plus souvent des points (Contender 75 et 100 d'abord, puis WTT 250).

## Combinaisons explorées (notées après le tri, avant l'exploration)

Tri de 120 carrières. Seules, les solutions ne suffisent pas. E et D réduisent le plus l'avantage du niveau 65 aux saisons 5 et 10. C7 et C5 le réduisent peu, K crée un défaut au niveau 85 en saison 3, F ne change presque rien. V n'agit pas sur l'avantage mais baisse les victoires du niveau 85.

Explorées sur les 11 profils, plus 65m : le jeu actuel A, B, **B+D+E**, **B+D+E+V**, **B+C7+D+E**, **B+C7+D+E+V**. Les deux meilleures vont en confirmation, choisies par nombre de critères remplis, puis par la hausse des victoires la plus faible.

## Exploration complémentaire (ajoutée après lecture de l'exploration, avant ces calculs)

B+C7+D+E+V est la meilleure : hausse des victoires de 11 % et 24 %, critère 3 manqué d'une seule place en saison 10. Deux variantes plus fermes sont ajoutées, mêmes graines et mêmes profils :
- **B+C5+D+E+V** : Contender payés à 50 % ;
- **B+C7+D+E2+V** : Contender 50, 75 et 100 fermés aux 100, 80 et 60 premiers.

Autre constat : le critère 4 échoue aussi parce que les profils « mal géré » et « référence » gagnent 15 à 18 % de matchs de moins que l'attendu. Cela vient de leur fatigue et de leur stress, pas des petits tournois. Le critère ne change pas ; ce point sera expliqué.

Le choix pour la confirmation suit la même règle : critères remplis, puis nombre d'échecs au critère 3, puis hausse des victoires la plus faible.

## Choix pour la confirmation (écrit avant tout calcul de confirmation)

- **B+C5+D+E+V** : quatre critères remplis sur cinq en exploration (1, 2, 3 et 5).
- **B+C7+D+E+V** : trois critères, un seul écart d'une place au critère 3, hausse des victoires la plus faible.
- **B+C7+D+E2+V** est écartée : elle fait échouer le critère 1.

Comparées au jeu actuel A et au réglage B : 30 saisons, graines 501 à 505, 11 profils plus 65m, soit 240 carrières. Puis carrières existantes : A et les deux combinaisons, 5 profils, graines 601 à 603, 12 saisons, soit 45 carrières.

# Deuxième partie (écrite après la première confirmation, avant ses propres calculs)

La première confirmation ne valide aucune solution. À votre demande, l'étude continue. **Les cinq critères ne changent pas** et l'outil de lecture reste le même.

## Ce que la première partie a appris

- Les défauts des débutants apparaissent entre les saisons 12 et 20. L'exploration à 12 saisons ne pouvait pas les voir : elle se fait maintenant sur 30 saisons.
- Les adversaires plus relevés (V) sont suspects dans la hausse des bilans négatifs.
- Le critère 4 échoue par la fatigue des joueurs mal gérés et par les bonus du staff du joueur bien géré, pas par les petits tournois.
- Les adversaires simulés gagnent leurs points avec l'ancien barème, le joueur avec le nouveau.
- Cinq carrières par profil laissent trop de place au hasard : la nouvelle confirmation en utilise dix.

## Réglages ajoutés

| Code | Réglage |
|---|---|
| V2 | Moitié de V : tableaux des WTT 250 et 500 un peu plus relevés |
| K8 | Au plus huit résultats de Contender comptés |
| O | Les adversaires reçoivent les points du même barème que le joueur |
| N, N3 | Le joueur récupère 1,5 ou 3 points d'énergie de plus par jour |
| P, P5 | Bonus du staff en match réduits à 70 % ou 50 % |

N et P agissent sur la force du joueur en match. Ils ne sont essayés que dans la copie jetable. Leur intégration éventuelle demanderait un accord particulier.

## Étapes

1. **Contrôle :** la nouvelle copie, sans ces réglages, redonne exactement une carrière de la première confirmation.
2. **Essais courts** de chaque réglage sur les profils qu'il vise, graines 701 et 702.
3. **Exploration :** 11 profils, 30 saisons, graines 701 et 702.
4. **Confirmation :** 11 profils, 30 saisons, dix graines neuves (801 à 810), avec le jeu actuel. Une ou deux solutions, choisies par nombre de critères remplis, puis d'échecs au critère 3, puis de bilans négatifs dans le Top 100.
5. **Carrières existantes :** graines 901 à 903.

En plus des critères, pour information : bilans négatifs dans le Top 100 de tous les profils, et part du hasard dans l'écart grands / petits tournois.

## Exploration de la deuxième partie (écrite après 52 essais courts, avant ses calculs)

Contrôle réussi : résultat identique à la première confirmation. Constats, sur deux carrières par réglage :
- **O** aide partout : cas de référence jamais mieux que 102e, moins de bilans négatifs, écart grands / petits plus net.
- **K8** n'apporte rien : abandonné.
- **N** remonte les joueurs mal gérés de 88 % à 94 % de l'attendu, mais les classe mieux. Une dose plus faible, **N1** (0,8 par jour), est essayée. **N3** est inutile.
- **P** ramène le joueur bien géré de 114 % à 107 %. **P5** n'apporte presque rien de plus.
- **T**, nouveau : points des Futures réduits de 15 %.

Base **X** = B+C5+D+E. Combinaisons : X+V2+O, X+O+N1+P, X+V2+O+N1+P, X+O+N1+P+T, X+V2+O+N1+P+T, et le jeu actuel A.

## Exploration complémentaire de la deuxième partie (écrite après lecture de la précédente, avant ses calculs)

Aucune combinaison ne remplit les cinq critères sur deux graines. X+O+N1+P+T remplit 2, 3 et 5 ; X+V2+O remplit 1 et 5. Deux points bloquent : la hausse des victoires du niveau 80 (33 à 42 %) et le cas de référence (87e à 98e place).

- **D2** remplace D : les WTT 250 et 500 paient mieux les quarts, demi-finales et finales, et plus les défaites d'entrée. Titres inchangés.
- **C4** : points des Contender réduits à 40 %.
- **V** entier au lieu de V2.

Essayées avec trois graines (701 à 703) : B+C4+D2+E+V+O+N1+P+T, B+C5+D2+E+V+O+N1+P+T, B+C4+D2+E+V2+O+N1+P+T.

## Dernière exploration (écrite après lecture de la précédente, avant ses calculs)

Sur trois graines, B+C5+D2+E+V+O+N1+P+T remplit 1, 2 et 5. Il reste la hausse des victoires du niveau 80 (35 %) et l'avantage des petits tournois du niveau 65 en saison 5. Hypothèse : les Futures 25, ouverts jusqu'à la 80e place, gonflent ces deux résultats.

- **X** : Futures 15 et 25 fermés aux 160 et 110 premiers.

Essayées sur les graines 701 à 703 : B+C5+D2+E+V2+O+N1+P+X, B+C5+D2+E+V2+O+N1+P+T+X, B+C5+D2+E+V+O+N1+P+T+X. **C'est la dernière exploration :** les meilleures combinaisons de la deuxième partie passent ensuite en confirmation, quel que soit le résultat.

## Exploration ajoutée malgré l'annonce précédente (écrite avant ses calculs)

J'avais annoncé que l'exploration précédente serait la dernière. Je reviens dessus, sans changer aucun critère et avant toute confirmation, parce que **X** a montré son défaut : il remplit le critère 4, mais crée un mur vers la 108e place. Le débutant bien géré n'entre plus dans le Top 100 qu'en saison 9 à 15. X est abandonné.

- **Y** : WTT 250 fermés aux 25 premiers. Le niveau 80 y gagne environ 15 de ses 44 matchs par saison, alors qu'il est classé vers la 20e place. Le niveau 65, classé plus bas, n'est presque pas touché.

Essayées sur les graines 701 à 703 : B+C5+D+E+O+N1+P+T+Y, B+C4+D2+E+O+N1+P+T+Y, B+C5+D2+E+V+O+N1+P+T+Y. Les deux meilleures combinaisons de toute la deuxième partie passent ensuite en confirmation, par la règle déjà écrite.

## Choix pour la confirmation de la deuxième partie (écrit avant tout calcul de confirmation)

Règle appliquée : critères remplis, puis échecs au critère 3, puis bilans négatifs dans le Top 100. Trois graines, 30 saisons :

| Combinaison | Critères remplis | Critère manqué |
|---|---|---|
| **P = B+C5+D+E+O+N1+P+T+Y** | 4 | 1 : cas de référence 96e, 4 saisons négatives sur 261 (2,6 permises) |
| **Q = B+C5+D2+E+V+O+N1+P+T+Y** | 4 | 3 : saison 5 seulement |
| B+C4+D2+E+O+N1+P+T+Y | 2 | 1, 3 et 4 (joueur bien géré à 110,3 %) |

P et Q passent en confirmation avec le jeu actuel : graines 801 à 810, 30 saisons, 11 profils et 65m, soit 360 carrières. Puis carrières existantes : A, P et Q, profils gere, moyen, 65, 75, 80, 85 et 90, graines 901 à 903, 12 saisons, soit 63 carrières.

Attention notée à l'avance : le critère 1 demande que le cas de référence reste hors du Top 100 dans **toutes** les saisons. Avec dix carrières au lieu de cinq, il est donc plus difficile à remplir. Il ne change pas pour autant.

## Mesure complémentaire (écrite après lecture de la confirmation, avant ses calculs)

La solution P remplit quatre critères en confirmation. Elle contient deux réglages qui agissent sur la force du joueur en match : N1 et P. Leur refus est possible, donc leur effet doit être connu.

- **P sans N1 ni P**, soit B+C5+D+E+O+T+Y : 11 profils, 30 saisons, graines 801 à 810, donc comparable carrière par carrière. 110 carrières.

Cette mesure sert seulement à informer. Elle ne remplace ni P, ni Q, et ne change pas le verdict de la confirmation.

**Résultat et complément (écrit avant les calculs du complément).** Sans N1 ni P, les critères 1, 2, 3 et 5 sont remplis et seul le 4 échoue. Cette solution mérite donc les mêmes contrôles que P et Q : carrières existantes (7 profils, graines 901 à 903, 12 saisons) et profil 65m (graines 801 à 810, 30 saisons), soit 31 carrières. Elle a été mesurée après lecture des résultats de P, sur les mêmes graines : le rapport le signale.
