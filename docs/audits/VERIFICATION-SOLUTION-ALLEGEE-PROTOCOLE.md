# Vérification indépendante de la solution allégée — protocole

Écrit le 31 décembre 2026, **avant tout calcul de cette vérification**. Étude en simulation seulement : aucun fichier du jeu ne change, aucune règle n'est activée.

## Ce qui est vérifié

La solution allégée (`B+C5+D+E+O+T+Y`), telle que décrite dans le [rapport précédent](ETUDE-PETITS-TOURNOIS.md). **Aucun réglage n'est retouché**, quel que soit le résultat. Elle est comparée au jeu actuel (`A`).

## Ce qui la rend indépendante

- **Tirages neufs :** graines 1001 à 1020 et 1101 à 1120. Aucune n'a servi à une étude précédente (dernières utilisées : 901 à 903).
- **Banc reconstruit** depuis `release/v10.6.0`, sans reprendre la copie de l'étude.
- **Programme de lecture neuf**, écrit sans réutiliser l'ancien. Les verdicts des deux programmes sont ensuite comparés.
- Les anciens tirages ne sont jamais mélangés aux nouveaux dans le verdict.

## Calculs

| Étape | Contenu | Carrières |
|---|---|---|
| 1. Contrôles | Banc reconstruit identique au précédent ; banc sans règle identique au vrai jeu | 2 à 4 |
| 2. Vérification principale | 11 profils du lot 5, 30 saisons, 20 graines, jeu actuel et solution allégée | 440 |
| 3. Joueur mixte 65m, pour information | Solution allégée, 20 graines | 20 |
| 4. Carrières existantes, bascule en saison 6 | Niveaux 65, 70 et 75 : 20 graines, 20 saisons. Débutants moyen et bien géré, niveaux 80, 85 et 90 : 10 graines, 15 saisons. Avec et sans nouvelles règles | 220 |
| 5. Carrières existantes, bascule en saison 11 | Niveaux 65 et 75, 10 graines, 20 saisons | 20 |

Dans les étapes 4 et 5, la même carrière est comparée avec et sans les nouvelles règles. Les saisons d'avant la bascule doivent être identiques : c'est vérifié.

## Mesures

Pour chaque profil : victoires et défaites par saison, part de matchs gagnés, victoires réelles sur attendues, rang aux saisons 5, 10, 20 et 30, meilleur rang, saisons dans le Top 100, le Top 10 et numéro 1, titres par saison et par catégorie, niveau, argent, bilans négatifs dans le Top 100.

Intervalles à 95 % par rééchantillonnage des **carrières entières** (10 000 tirages au sort), car les saisons d'une même carrière ne sont pas indépendantes.

## Critères

Les cinq critères du [lot 5](ETUDE-LOT-5-PROTOCOLE.md), **avec leurs seuils d'origine**. Un critère est rempli ou non sur la valeur mesurée avec les 20 carrières. La marge d'incertitude est donnée à côté, sans changer le verdict.

Le critère 1 exige que le cas de référence ne soit jamais dans le Top 100. Avec 20 carrières au lieu de 10, il est plus difficile à remplir. Il ne change pas ; le résultat par moitiés de 10 est donné pour information.

## Critère 4 : stable ou dû au hasard ?

Pour chaque profil hors de la bande de 90 à 110 % :
- **stable** si l'intervalle à 95 % des nouvelles carrières est entièrement hors de la bande **et** si l'ancienne mesure était du même côté ;
- **dépendant des tirages** si l'intervalle touche la bande ;
- sinon, **contradictoire** avec l'ancienne mesure.

Sont aussi donnés : la part des carrières hors bande, le résultat par blocs de 5 graines, et le résultat par période (saisons 2 à 10, 11 à 20, 21 à 30).

## Règle de la recommandation

Fixée à l'avance :

- **Conserver :** critères 1, 2, 3, 5 et hausse des victoires du critère 4 remplis. Un échec limité à la bande de 90 à 110 % des joueurs très mal ou très bien gérés n'empêche pas de conserver la solution **comme base**, mais ne vaut pas accord : la décision sur le critère 4 vous appartient.
- **Modifier :** un seul des critères 1, 2, 3 ou 5 échoue, ou la hausse des victoires dépasse la limite, alors que l'avantage moyen des petits tournois au niveau 65 reste supprimé.
- **Abandonner :** deux de ces critères ou plus échouent, ou les petits tournois redeviennent avantageux en moyenne au niveau 65.

Les effets sur les carrières existantes et les titres n'ont pas de seuil d'origine. Ils sont décrits et peuvent ajouter une **condition** à la recommandation : une protection des carrières est exigée si un profil perd encore plus de 25 places, en médiane, cinq saisons après la bascule par rapport à la même carrière sans les nouvelles règles.

## Complément, ajouté après la lecture des 700 premières carrières

Écrit le 31 décembre 2026, **après** les résultats principaux et **avant** le calcul de ce complément. Il ne change ni les critères, ni le verdict, ni la règle de recommandation : ceux-ci restent calculés sur les graines 1001 à 1020.

Deux points le justifient :

1. **Débutant bien géré :** 111,2 % des victoires attendues, contre 113,9 % dans l'étude précédente. L'écart est trop grand pour les marges d'erreur annoncées. Trois anciennes carrières rejouées sont identiques : le banc n'est pas en cause.
2. **Critère 1 :** le débutant de référence atteint la 101e place dans deux carrières sur vingt, à un rang du seuil.

Calcul : solution allégée, 30 saisons, graines 1201 à 1240, jamais utilisées. Profils : débutant bien géré, de référence et mal géré, 40 carrières chacun (120 au total).

Lecture, pour information : position de l'intervalle à 95 % par rapport à la bande de 90 à 110 % ; nombre de carrières où le débutant de référence entre dans le Top 100 dès la saison 3. Toute entrée est signalée dans le rapport comme une fragilité du critère 1.
