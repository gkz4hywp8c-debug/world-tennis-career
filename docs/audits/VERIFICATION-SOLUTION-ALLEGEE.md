# Vérification indépendante de la solution allégée

31 décembre 2026, en simulation seulement. **Rien n'a changé dans le jeu, aucune règle n'est activée.**

## Conclusion

**Recommandation : conserver la solution allégée comme base, sans l'intégrer en l'état.**

Sur 20 nouvelles carrières par type de joueur, elle remplit de nouveau quatre critères sur cinq. Trois points sont à connaître :

1. **Le critère 4 est manqué de façon stable.** Ce n'est pas un hasard de tirage.
2. **Le critère 1 est rempli, mais de justesse.** Dans un contrôle supplémentaire de 40 carrières, le débutant de référence est entré brièvement dans le Top 100 cinq fois. Le critère dit « jamais » : avec assez de carrières, il finit par être manqué.
3. **Les carrières existantes doivent être protégées.** Un joueur de niveau 65 bien classé perd environ 90 places la première saison, et encore 56 à 69 places cinq saisons plus tard.

La décision sur le critère 4 vous appartient. Cette recommandation ne vaut pas accord sur ce point.

## Ce qui a été fait

- **820 nouvelles carrières**, toutes terminées sans erreur : 460 de 30 saisons, 240 carrières existantes, puis 120 de contrôle supplémentaire.
- **Tirages neufs** : 20 par joueur au lieu de 10. Aucun n'avait servi à choisir la solution.
- **Aucun réglage retouché, aucun seuil modifié.** Le [protocole](VERIFICATION-SOLUTION-ALLEGEE-PROTOCOLE.md) et la règle de recommandation ont été écrits avant les calculs. Le contrôle supplémentaire a été décidé après les premiers résultats, et noté comme tel avant son calcul.

| Contrôle du banc de simulation | Résultat |
|---|---|
| Banc sans nouvelle règle comparé au vrai jeu, 2 carrières de 12 saisons | Identique |
| 4 anciennes carrières rejouées avec le banc reconstruit | Identiques |
| Verdicts du nouveau programme de lecture et de l'ancien, sur les mêmes carrières | Identiques |
| Carrières existantes : rang, victoires, titres, niveau et argent avant le changement | Identiques avec et sans les règles |

Quelques mesures secondaires de la dernière saison avant le changement diffèrent, comme les points du circuit. Elles sont relevées juste après le passage à la nouvelle saison, quand les règles s'appliquent déjà.

## Les cinq critères, seuils d'origine

| Critère | Jeu actuel | Allégée, 1re étude | **Allégée, vérification** | Verdict |
|---|---|---|---|---|
| 1a. Débutants dans le Top 100 avec un bilan négatif : 1 % des saisons au plus | 47,9 % | 0,69 % | **0,57 %** [0,29 ; 0,92] | ✔ |
| 1b. Débutant de référence jamais dans le Top 100 dès la saison 3 | 14e | 102e | **101e** | ✔ de justesse |
| 2. Rang conforme au niveau (80 et 85) | ✔ | ✔ | **8 mesures sur 8** | ✔ |
| 3. Petits tournois jamais avantageux (65 et 85) | ✔ | ✔ | **0 saison sur 28** | ✔ |
| 4a. Victoires entre 90 et 110 % de l'attendu | 26 à 117 % | 89 à 114 % | **89 à 111 %** | ✘ |
| 4b. Hausse des victoires de 25 % au plus (80, 85, 85 en petits tournois) | Référence | +12, −11, −48 % | **+12, −9, −46 %** | ✔ |
| 5. Au moins 6 joueurs du Top 10 gardés, lien niveau-rang de 0,90 au moins | 6,8 et 0,94 | 6,6 et 0,95 | **6,6 et 0,95** | ✔ |

Entre crochets : marge d'incertitude à 95 %.

**Critère 3, niveau 65.** Le joueur des petits tournois est classé en moyenne 20 places plus bas que celui des grands [18,5 ; 20,7]. L'écart va dans ce sens dans les 20 carrières. Les saisons 2 à 5 sont en revanche à égalité.

| Rang médian, niveau 65 | S5 | S10 | S20 | S30 |
|---|---|---|---|---|
| Grands tournois | 104 | 76 | 62 | 77 |
| Petits tournois seulement | 104 | 84 | 84 | 96 |

Mélanger petits et grands tournois reste légèrement meilleur, de 7 places en moyenne.

## Critère 4 : stable ou dû au hasard ?

**Stable pour les trois joueurs concernés**, selon la règle écrite à l'avance.

| Joueur | 1re étude (10) | **Vérification (20)** | Contrôle (40) | Hors limite dans la vérification |
|---|---|---|---|---|
| Débutant mal géré | 89,1 % | **89,2 %** [88,8 ; 89,7] | 89,6 % [89,2 ; 89,9] | 15 carrières sur 20 |
| Débutant de référence | 89,3 % | **89,1 %** [88,7 ; 89,5] | 89,1 % [88,8 ; 89,4] | 15 sur 20 |
| Débutant bien géré | 113,9 % | **111,2 %** [110,6 ; 111,9] | 112,3 % [111,7 ; 112,8] | 15 sur 20 |

Limites du critère : 90 à 110 %.

- **Le sens est stable, l'ampleur est faible :** environ 1 point sous la limite basse, 1 à 4 points au-dessus de la limite haute.
- **L'ampleur dépend des tirages pour le débutant bien géré.** La première étude donnait 113,9 %, au-delà de ce que ses marges laissaient prévoir. Les anciennes carrières rejouées étant identiques, le banc n'est pas en cause. Sur les 70 carrières réunies : 112,2 %.
- **L'écart vient de certaines périodes.** Les mal gérés sont à 84 % avant la saison 10, 92 à 93 % de 11 à 20, puis 90 %. Le bien géré monte à 119 % de la saison 11 à 20.
- **Les huit autres joueurs restent tous dans la limite**, entre 101 et 106 %, dans chacune des 20 carrières.
- **Le jeu actuel est bien plus loin de ce critère :** 39 %, 26 % et 117 % pour ces trois joueurs, et moins de 90 % aussi pour le débutant moyen et les niveaux 65 et 75.

## La fragilité du critère 1

| Tirages | Carrières du débutant de référence | Entrées dans le Top 100 |
|---|---|---|
| 1re étude | 10 | 0 |
| Vérification, qui donne le verdict | 20 | 0 |
| Contrôle supplémentaire | 40 | **5** |

- Le risque est d'environ **7 % par carrière** (entre 3 et 16 %). Avec ce risque, 20 carrières sans aucune entrée n'arrivent qu'environ une fois sur quatre : **le verdict favorable doit une part à la chance.**
- Ces entrées couvrent 6 saisons sur 1 120, entre la 84e et la 100e place, de la saison 15 à la saison 19. Le joueur y gagne nettement plus qu'il ne perd (59 à 79 victoires pour 19 à 26 défaites). Ce n'est donc plus le défaut d'origine, où il était classé vers la 20e place en perdant cinq matchs sur six.
- **Conséquence :** si le contrôle comptait dans le verdict, le critère 1 serait manqué et ma règle donnerait « modifier ». J'explique plus bas pourquoi je ne le conseille pas.

## Effets selon les joueurs, sur 30 saisons

Jeu actuel → solution allégée.

| Joueur | Victoires par saison | Matchs gagnés | Titres par saison | dont WTT 250 et plus |
|---|---|---|---|---|
| Débutant mal géré | 21 → 52 | 32 → 63 % | 0 → 3,7 | 0 → 0 |
| Débutant de référence | 10 → 51 | 17 → 63 % | 0 → 3,5 | 0 → 0 |
| Débutant moyen | 28 → 55 | 45 → 74 % | 0 → 5,9 | 0 → 0,01 |
| Débutant bien géré | 25 → 43 | 42 → 67 % | 0,1 → 3,7 | 0,01 → 0,08 |
| Niveau 65 | 23 → 44 | 41 → 68 % | 0,4 → 4,1 | 0 → 0,08 |
| Niveau 75 | 29 → 38 | 48 → 64 % | 1,9 → 2,4 | 0 → 0,2 |
| Niveau 80 | 32 → 36 | 52 → 63 % | 2,8 → 1,5 | 0,02 → 0,3 |
| Niveau 85 | 42 → 39 | 60 → 64 % | 3,6 → 0,8 | 0,3 → 0,4 |
| Niveau 90 | 62 → 46 | 72 → 71 % | 5,9 → 1,2 | 2,8 → 1,1 |

| Joueur | Rang médian, jeu actuel (S5 / 10 / 20 / 30) | Rang médian, allégée |
|---|---|---|
| Débutant mal géré | 500 / 500 / 500 / 500 | 501 / 272 / 110 / 119 |
| Débutant de référence | 22 / 17 / 24 / 18 | 501 / 307 / 110 / 119 |
| Débutant moyen | 418 / 394 / 32 / 24 | 121 / 100 / 92 / 96 |
| Débutant bien géré | 135 / 19 / 26 / 20 | 110 / 80 / 52 / 90 |
| Niveau 65 | 26 / 20 / 29 / 23 | 104 / 76 / 62 / 77 |
| Niveau 75 | 26 / 20 / 30 / 22 | 74 / 28 / 28 / 82 |
| Niveau 80 | 26 / 20 / 24 / 18 | 36 / 24 / 25 / 80 |
| Niveau 85 | 25 / 18 / 16 / 10 | 25 / 18 / 22 / 38 |
| Niveau 90 | 17 / 14 / 2 / 3 | 16 / 14 / 6 / 32 |

| Joueur | Niveau, jeu actuel (S5 / 10 / 20 / 30) | Niveau, allégée |
|---|---|---|
| Débutant de référence | 49 / 50 / 52 / 53 | 55 / 65 / 71 / 69 |
| Débutant bien géré | 62 / 64 / 66 / 69 | 70 / 79 / 81 / 79 |
| Niveau 65 | 73 / 74 / 76 / 77 | 78 / 84 / 83 / 80 |
| Niveau 75 | 81 / 82 / 84 / 85 | 84 / 87 / 85 / 81 |
| Niveau 80 | 85 / 86 / 88 / 90 | 87 / 89 / 87 / 81 |
| Niveau 85 | 89 / 90 / 92 / 95 | 89 / 91 / 89 / 82 |
| Niveau 90 | 93 / 94 / 97 / 100 | 93 / 94 / 91 / 84 |

Ce que cela change :

- **Débutants et niveau 65 :** ils gagnent beaucoup plus de matchs et progressent bien plus vite. Leurs titres viennent presque tous des Futures. Le critère 4b ne surveille que les niveaux 80 et 85 : **aucun critère ne limite cette forte hausse.**
- **Débutant bien géré :** il entre dans le Top 100 entre les saisons 5 et 9. L'objectif indicatif était 4 à 6. Il n'atteint jamais le Top 10, comme dans le jeu actuel.
- **Niveaux 75 à 85 :** moins de petits titres pour les niveaux 80 et 85, mais un peu plus de titres importants pour les trois.
- **Niveau 90 : c'est lui qui perd le plus.** Il garde un titre sur cinq et environ deux titres importants sur cinq. Il devient numéro 1 dans 14 carrières sur 20, contre 20 sur 20, et y reste une saison au lieu de cinq. Il gagne encore 5,4 tournois majeurs par carrière, contre 7,8.
- **Fin de carrière :** le niveau baisse avec l'âge, alors qu'il monte sans fin dans le jeu actuel. Cet effet vient des 18 règles éteintes, pas des ajouts sur les petits tournois.
- **Bilans négatifs dans le Top 100, au niveau 65 :** environ 2 saisons par carrière, contre 26.

## Carrières existantes

Chaque carrière est jouée deux fois, avec et sans les nouvelles règles. Le tableau donne les **places perdues**, en médiane, par rapport à la même carrière sans les règles. Un signe moins indique un gain.

Changement en saison 6 :

| Joueur | Carrières | 1re saison | 3e | 5e | 6e | 10e | Perdent encore plus de 25 places à la 6e |
|---|---|---|---|---|---|---|---|
| Débutant bien géré | 10 | −169 | 36 | **79** | **51** | 49 | 6 sur 10 |
| **Niveau 65** | 20 | **91** | 72 | **69** | **56** | 25 | **18 sur 20** |
| **Niveau 70** | 20 | **87** | 60 | **56** | **43** | 12 | **11 sur 20** |
| Niveau 75 | 20 | **80** | 43 | 24 | 10 | 0 | 9 sur 20 |
| Niveau 80 | 10 | 30 | 3 | 6 | 1 | −3 | 1 sur 10 |
| Niveau 85 | 10 | 2 | 4 | 4 | 2 | −1 | 0 sur 10 |
| Niveau 90 | 10 | 1 | −1 | −1 | 2 | −4 | 0 sur 10 |

Le débutant moyen, lui, gagne environ 300 places, car il est encore vers la 420e place au moment du changement. Trois carrières sur dix perdent toutefois plus de 25 places.

Changement en saison 11, dix carrières par niveau :

| Joueur | 1re saison | 5e | 6e | 10e | Retrouvent leur ancien rang |
|---|---|---|---|---|---|
| **Niveau 65** | **91** | **62** | **60** | 61 | **0 sur 10** |
| Niveau 75 | 55 | 3 | 11 | 23 | 8 sur 10 |

- **La perte de la première saison est certaine pour les niveaux 65 à 75 :** 60 carrières sur 60 perdent plus de 25 places. Au niveau 65, les 20 sortent du Top 100.
- **Plus le changement arrive tard, moins le niveau 65 s'en remet.**
- Ces joueurs gagnent pourtant plus de matchs qu'avant : 44 par saison contre 20 au niveau 65. Ils perdent un rang obtenu surtout en perdant, mais le vivront comme une punition.
- Ma condition écrite à l'avance (plus de 25 places perdues cinq saisons après) est atteinte pour le débutant bien géré et les niveaux 65 et 70. **Une protection est donc exigée.**

## Limites statistiques

- **Les marges à 95 % sont trop étroites**, surtout pour le débutant bien géré : trois séries de tirages donnent 113,9, 111,2 et 112,3 %. Une différence de moins de 2 points n'est pas à interpréter.
- **« Jamais » ne se prouve pas par simulation.** Le critère 1b dépend du nombre de carrières jouées.
- **Dix carrières seulement** pour les débutants, les niveaux 80 à 90 et le changement en saison 11 : ces chiffres donnent un ordre de grandeur.
- **Des joueurs simulés, pas de vraies personnes.** Leur façon de choisir les tournois, de se reposer et de jouer est fixe. Un vrai joueur peut trouver des stratégies non testées, et aucun test ne mesure le plaisir de jeu.
- **Vérification indépendante des tirages, pas de l'auteur.** J'ai conçu la solution et sa vérification, avec le même simulateur. Une erreur commune aux deux resterait invisible.
- **Rien n'a été testé dans un navigateur ni sur un vrai iPhone** pour cette étude, puisque la solution n'est pas dans le jeu.

## Recommandation définitive

**Conserver, comme base.** C'est ce que donne la règle fixée à l'avance.

- **Pourquoi ne pas l'abandonner :** elle supprime l'avantage des petits tournois dans les 20 nouvelles carrières. Quatre critères sont remplis, dont le premier de justesse, et le cinquième est manqué de peu.
- **Pourquoi ne pas la modifier :** les critères 1 et 4 s'opposent. Aider les joueurs fatigués corrige le critère 4, mais les fait entrer plus souvent dans le Top 100. L'étude précédente l'a mesuré : 20 saisons sur 280 avec la variante P. Un nouveau réglage déplacerait probablement le problème.
- **Pourquoi ne pas l'intégrer en l'état :** il manque vos décisions et la protection des carrières.

**Trois décisions vous reviennent avant toute intégration :**

1. **Critère 4 :** acceptez-vous que les joueurs mal gérés soient à 89 % et le débutant bien géré entre 111 et 114 %, pour des limites de 90 et 110 % ?
2. **Critère 1 :** acceptez-vous que le débutant de référence passe parfois une saison entre la 84e et la 100e place, avec un bilan positif ?
3. **Carrières existantes :** je conseille de réserver les nouvelles règles aux **nouvelles carrières**. Les parties en cours garderaient les règles actuelles, et personne ne perdrait son rang.

La rareté des titres au niveau 90 n'enfreint aucun critère, mais c'est l'effet que les meilleurs joueurs remarqueront le plus.

## État du projet

- Travail uniquement sur la branche `etude/petits-tournois`, dans `docs/audits`.
- Aucun fichier du jeu modifié, aucune règle activée, rien fusionné ni publié. Demandes de fusion n° 2 et 3 inchangées.
- [Données](donnees-petits-tournois/) : fichiers `verification-*.csv`. [Outils](sondes-petits-tournois/) : `verif.py`, `effets.py`, `reprises.py`, `exact.py`.
