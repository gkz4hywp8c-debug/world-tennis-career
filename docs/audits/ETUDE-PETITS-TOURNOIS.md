# Petits tournois : rapport comparatif

Étude des 30 et 31 décembre 2026, en simulation seulement. **Rien n'a changé dans le jeu.**

## Conclusion

**Aucune solution ne remplit les cinq critères. La meilleure, appelée ici « solution allégée », en remplit quatre.**

- Elle supprime l'avantage des petits tournois pour le niveau 65 : aucune saison concernée sur 28, dans dix carrières.
- Elle ne touche pas à la force des joueurs en match.
- Elle ne manque que le critère 4 : les deux joueurs mal gérés gagnent 89 % des matchs attendus (90 au moins), le débutant bien géré 114 % (110 au plus).
- Elle a un coût pour les carrières en cours : un joueur de niveau 65 ou 75 bien classé perd 80 à 90 places la première saison.

Selon la règle fixée avant les calculs, je ne recommande donc pas de l'intégrer sans décision de votre part. C'est en revanche la base que je conseille. Voir [Recommandation](#recommandation).

- [Protocole](ETUDE-PETITS-TOURNOIS-PROTOCOLE.md) : critères et choix, écrits avant les calculs correspondants
- [Données](donnees-petits-tournois/) : une ligne par saison simulée
- [Outils](sondes-petits-tournois/) : programmes de simulation et de lecture

## Pourquoi les petits tournois avantagent le niveau 65

Le défaut n'existe pas dans le jeu actuel. Il apparaît avec les 18 règles déjà écrites mais éteintes. Cinq causes :

1. **Les points sont trop proches.** Gagner un Contender 100 rapporte 235 points, contre 300 pour un WTT 250.
2. **Les adversaires y sont bien plus faibles.** Ils sont classés entre la 50e et la 180e place, contre la 10e à la 90e en WTT 250.
3. **L'accès reste ouvert longtemps**, jusqu'à la 20e place mondiale.
4. **Les adversaires simulés sont payés avec l'ancien barème**, le joueur avec le nouveau.
5. **Le joueur simulé choisit mal.** Le profil « grands tournois » prend toujours le plus gros tournoi accessible, même s'il y perd vite.

Effet mesuré avec les règles éteintes, au niveau 65 : un Contender 100 rapporte 75 points en moyenne au joueur des petits tournois, un WTT 250 en rapporte 31 au joueur des grands. Avec la solution allégée, l'écart se réduit à 52 contre 41.

## Les solutions comparées

| Changement ajouté aux 18 règles éteintes | Allégée | P | Q | Touche la force en match ? |
|---|---|---|---|---|
| Points des Contender divisés par deux | ✔ | ✔ | ✔ | Non |
| WTT 250 et 500 : tours intermédiaires mieux payés, titres inchangés | ✔ | ✔ | ✔, défaites d'entrée moins payées | Non |
| Contender 50, 75 et 100 fermés aux 80, 60 et 45 premiers | ✔ | ✔ | ✔ | Non |
| Adversaires payés avec le même barème que le joueur | ✔ | ✔ | ✔ | Non |
| Points des Futures réduits de 15 % | ✔ | ✔ | ✔ | Non |
| WTT 250 fermés aux 25 premiers | ✔ | ✔ | ✔ | Non |
| Un peu plus d'énergie récupérée chaque jour (+0,8) | | ✔ | ✔ | **Oui** |
| Bonus du staff en match réduits de 30 % | | ✔ | ✔ | **Oui** |
| Adversaires plus forts en WTT 250 et 500 | | | ✔ | Non, mais les tableaux changent |

Codes utilisés dans les données : allégée = `B+C5+D+E+O+T+Y`, P = `B+C5+D+E+O+N1+P+T+Y`, Q = `B+C5+D2+E+V+O+N1+P+T+Y`, règles éteintes seules = `B`, jeu actuel = `A`.

## Les cinq critères

30 saisons par carrière, tirages jamais utilisés auparavant. Dix carrières par type de joueur, cinq pour les règles éteintes (première partie, autres tirages).

| Critère | Jeu actuel | Règles éteintes | **Allégée** | P | Q |
|---|---|---|---|---|---|
| 1a. Débutants dans le Top 100 avec un bilan négatif : 1 % des saisons au plus | ✘ 51 % | ✘ 1,1 % | ✔ 0,7 % | ✔ 0,2 % | ✔ 0,6 % |
| 1b. Débutant de référence jamais dans le Top 100 dès la saison 3 | ✘ 15e | ✘ 87e | ✔ 102e | ✘ 93e | ✘ 92e |
| 2. Rang conforme au niveau (80 et 85) | ✔ | ✔ | ✔ | ✔ | ✔ |
| 3. Petits tournois jamais avantageux | ✔ | ✘ | ✔ | ✔ | ✘ saison 5 |
| 4a. Victoires entre 90 et 110 % de l'attendu | ✘ 25 à 117 % | ✘ | ✘ **89 à 114 %** | ✔ 92 à 109 % | ✔ 92 à 108 % |
| 4b. Hausse des victoires de 25 % au plus (niveaux 80 et 85) | Référence | ✘ +28 et +21 % | ✔ +12 et −11 % | ✔ +13 et −9 % | ✔ +16 et −10 % |
| 5. Circuit stable | ✔ | ✔ | ✔ | ✔ | ✔ |
| **Critères remplis** | **3** | **2** | **4** | **4** | **3** |

Le jeu actuel remplit trois critères, mais ses échecs sont très forts : le débutant de référence y est 15e à 27e mondial en perdant cinq matchs sur six.

### Les critères 1 et 4 s'opposent

C'est le principal enseignement. Aider les joueurs fatigués (P et Q) remplit le critère 4, mais fait entrer le débutant mal géré dans le Top 100. Ne pas les aider (allégée) fait l'inverse.

- **Avec P**, le débutant de référence entre dans le Top 100 pendant 20 saisons sur 280, entre la 93e et la 100e place, à partir de la saison 16. Il est alors passé d'un niveau 49 à environ 74 et gagne 69 matchs sur 96. Ce n'est plus le faux classement d'origine, mais le critère écrit compte bien un échec.
- **Avec l'allégée**, l'écart du critère 4 est de 1 point environ en bas et de 4 points en haut. Il vient de la gestion : fatigue pour les uns, staff complet pour l'autre. Il ne vient pas des petits tournois.

Ces explications ne changent ni les critères ni le verdict.

### Critère 3 en détail, niveau 65

Rang médian, joueur des grands tournois / joueur limité aux petits :

| Réglage | S5 | S10 | S20 | S30 | Écart moyen | Saisons où les petits gagnent plus de 5 places |
|---|---|---|---|---|---|---|
| Jeu actuel | 28 / 118 | 20 / 113 | 29 / 108 | 20 / 93 | petits 80 places plus bas | 0 sur 28 |
| Règles éteintes | 84 / 53 | 44 / 31 | 45 / 41 | 85 / 70 | petits **15 places plus haut** | 18 sur 28 |
| **Allégée** | 101 / 104 | 70 / 91 | 54 / 90 | 85 / 94 | petits 21 places plus bas | **0 sur 28** |
| P | 102 / 100 | 72 / 84 | 52 / 79 | 86 / 93 | petits 19 places plus bas | **0 sur 28** |
| Q | 103 / 96 | 74 / 81 | 72 / 84 | 82 / 94 | petits 9 places plus bas | 6 sur 28 |

L'écart va dans le même sens dans les dix carrières, pour les trois solutions. Pour mesurer la part du hasard, j'ai retiré au sort dix carrières parmi les dix, 4 000 fois : le critère reste rempli dans 96 % des cas avec l'allégée, et 80 % avec P.

Au niveau 85, les grands tournois restent toujours préférables, de 40 à 48 places.

**Mélanger petits et grands reste un bon choix.** Avec la solution allégée, un joueur de niveau 65 qui mélange les deux est classé en moyenne 6 places devant celui qui ne joue que les grands (7 avec P, 6 avec Q). Dans le jeu actuel, il est 3 places derrière. Cela me paraît sain : bien choisir ses tournois doit être récompensé.

## Effets selon les joueurs

Rang médian aux saisons 5 / 10 / 20 / 30 :

| Joueur | Jeu actuel | **Allégée** | P | Q |
|---|---|---|---|---|
| Débutant mal géré | 500 / 499 / 500 / 500 | 501 / 258 / 110 / 119 | 498 / 120 / 104 / 111 | 501 / 121 / 109 / 116 |
| Débutant de référence | 22 / 17 / 24 / 19 | 501 / 262 / 108 / 119 | 501 / 160 / 106 / 112 | 500 / 128 / 107 / 115 |
| Débutant moyen | 454 / 267 / 26 / 22 | 126 / 104 / 92 / 94 | 123 / 100 / 83 / 94 | 120 / 102 / 92 / 96 |
| Débutant bien géré | 66 / 18 / 26 / 20 | 109 / 70 / 45 / 53 | 110 / 94 / 72 / 88 | 110 / 86 / 74 / 88 |
| Niveau 65 | 28 / 20 / 29 / 20 | 101 / 70 / 54 / 85 | 102 / 72 / 52 / 86 | 103 / 74 / 72 / 82 |
| Niveau 75 | 26 / 20 / 27 / 22 | 77 / 28 / 31 / 84 | 77 / 26 / 30 / 84 | 81 / 45 / 44 / 94 |
| Niveau 80 | 26 / 20 / 24 / 19 | 34 / 21 / 26 / 81 | 37 / 23 / 24 / 84 | 68 / 28 / 30 / 89 |
| Niveau 85 | 24 / 19 / 16 / 10 | 26 / 16 / 22 / 79 | 24 / 20 / 19 / 64 | 26 / 18 / 14 / 74 |
| Niveau 90 | 16 / 13 / 4 / 2 | 14 / 13 / 11 / 52 | 12 / 11 / 3 / 24 | 18 / 13 / 10 / 58 |

Titres par saison / part des saisons dans le Top 100 avec plus de défaites que de victoires :

| Joueur | Jeu actuel | Règles éteintes | **Allégée** | P | Q |
|---|---|---|---|---|---|
| Débutant bien géré | 0,1 / 76 % | 2,9 / 6 % | 3,4 / 6 % | 3,7 / 8 % | 4,6 / 6 % |
| Niveau 65 | 0,3 / 91 % | 3,0 / 6 % | 4,1 / 6 % | 4,0 / 7 % | 5,0 / 6 % |
| Niveau 75 | 2,0 / 66 % | 1,9 / 6 % | 2,7 / 9 % | 2,6 / 8 % | 3,6 / 4 % |
| Niveau 80 | 3,0 / 30 % | 1,7 / 6 % | 1,8 / 3 % | 1,8 / 6 % | 2,7 / 6 % |
| Niveau 85 | 3,9 / 8 % | 1,9 / 3 % | **1,2** / 4 % | 1,1 / 6 % | 1,5 / 7 % |
| Niveau 90 | 6,2 / 0 % | 3,4 / 0 % | **1,5** / 1 % | 1,5 / 2 % | 1,7 / 3 % |

- **Débutants :** un joueur mal géré n'est plus propulsé dans l'élite. Le débutant bien géré entre dans le Top 100 entre les saisons 6 et 10 (7 ou 8 le plus souvent) avec l'allégée. L'objectif indicatif était 4 à 6. Il n'atteint le Top 10 avec aucun réglage.
- **Intermédiaires :** la progression est plus lente et plus lisible. Le classement correspond enfin à des victoires.
- **Haut niveau :** le rang tient jusqu'à la saison 20, puis baisse avec l'âge. **Les titres deviennent rares** : 1,5 par saison au niveau 90, contre 6,2 aujourd'hui. Les règles éteintes en font déjà perdre près de la moitié. Le niveau 90 devient encore numéro 1 dans 7 carrières sur 10 (10 sur 10 aujourd'hui).

## Carrières existantes

Cinq saisons avec les règles actuelles, puis sept avec les nouvelles. Trois carrières par joueur, toutes terminées sans erreur. Rang médian :

| Joueur | Saison 5, avant | Saison 6 | Saison 8 | Saison 12 | Saison 12 avec le jeu actuel |
|---|---|---|---|---|---|
| Débutant moyen | 420 | 185 | 115 | 102 | 421 |
| Débutant bien géré | 382 | 119 | 98 | 76 | 418 |
| Niveau 65 | 26 | **117** | 88 | 67 | 21 |
| Niveau 75 | 25 | **106** | 40 | 25 | 24 |
| Niveau 80 | 25 | 79 | 24 | 29 | 21 |
| Niveau 85 | 24 | 26 | 21 | 16 | 16 |
| Niveau 90 | 16 | 19 | 14 | 9 | 9 |

Valeurs de la solution allégée. P et Q donnent des résultats proches : le niveau 65 y tombe aux 118e et 119e places en saison 6. Les niveaux 75 et 80 retrouvent à peu près leur rang en deux à cinq saisons.

**Un joueur de niveau 65 bien classé perd environ 90 places la première saison** et n'en retrouve que la moitié environ en sept saisons. Ce n'est pas un bug : son rang actuel vient de points gagnés en perdant. Mais il le vivra comme une punition. Une activation devrait donc être annoncée, et si possible réservée aux nouvelles carrières ou étalée. Cet étalement n'a pas été simulé.

## Avantages et inconvénients

| | Avantages | Inconvénients |
|---|---|---|
| **Allégée** | 4 critères ; petits tournois jamais avantageux ; aucun débutant mal géré dans le Top 100 ; force en match intacte ; la plus simple | Critère 4 manqué ; choc pour les carrières en cours ; peu de titres à haut niveau |
| P | 4 critères ; victoires les plus proches de l'attendu ; meilleur rang pour le niveau 90 | Critère 1 manqué ; **modifie la force en match** ; même choc, mêmes titres rares ; bonne gestion moins récompensée |
| Q | Un peu plus de titres | 3 critères seulement ; petits tournois encore avantageux dans 6 saisons ; modifie la force en match |
| Règles éteintes seules | Plus de titres à haut niveau | 2 critères ; petits tournois nettement avantageux |
| Jeu actuel | Aucun choc ; beaucoup de titres | Joueurs perdants dans le Top 30 ; classement peu crédible |

## Recommandation

1. **Ne rien intégrer pour l'instant.** Aucune solution ne remplit les cinq critères.
2. **Retenir la solution allégée comme base**, plutôt que P. Elle répond à la question posée sans toucher à la force en match, ce que vous avez toujours demandé.
3. **Ne pas chercher un sixième lot de réglages.** Les critères 1 et 4 tirent en sens contraire. Continuer reviendrait surtout à régler le jeu pour satisfaire un chiffre.
4. **La décision vous appartient :** acceptez-vous qu'un joueur mal géré gagne 11 % de matchs de moins que prévu, et un joueur bien géré 14 % de plus ? Je trouve cet écart sain, car il récompense la bonne gestion. Mais c'est une exception au critère 4, pas un critère rempli.
5. **Si vous l'acceptez**, il faudrait avant toute activation : écrire ces réglages dans une branche séparée, éteints ; protéger les carrières en cours ; tester la rareté des titres à haut niveau.

## Les réglages essayés un par un

Première partie, 120 carrières de 12 saisons. Rang médian du niveau 65, grands / petits tournois :

| Changement ajouté aux règles éteintes | Saison 5 | Saison 10 | Avis |
|---|---|---|---|
| Aucun | 88 / 62 | 73 / 28 | Défaut net |
| Points des Contender −30 % | 84 / 51 | 67 / 37 | Peu d'effet |
| Points des Contender −50 % | 95 / 87 | 74 / 51 | Aide |
| Tours intermédiaires mieux payés | 75 / 62 | 71 / 28 | Aide au début seulement |
| Accès aux Contender fermé plus tôt | 83 / 97 | 69 / 69 | **Le plus efficace seul** |
| Adversaires des Contender plus forts | 88 / 80 | 80 / 56 | Aide partielle |
| Au plus 4 Contender comptés | 91 / 76 | 69 / 51 | Crée un défaut au niveau 85 |
| Adversaires des WTT 250 et 500 plus forts | 86 / 62 | 71 / 28 | Aucun effet ici |

Seconde partie, essais courts puis combinaisons sur 30 saisons :

| Réglage | Résultat |
|---|---|
| Même barème pour les adversaires | **Aide partout**, retenu |
| Futures −15 % | Aide le critère 3, retenu |
| WTT 250 fermés aux 25 premiers | Ramène la hausse des victoires du niveau 80 dans la limite, retenu |
| Énergie +0,8 par jour, staff −30 % | Remplissent le critère 4, mais font échouer le critère 1 |
| Points des Contender −60 % | Pas mieux que −50 % |
| Au plus 8 Contender comptés | Aucun effet, abandonné |
| Futures 15 et 25 fermés aux 160 et 110 premiers | Bloque les débutants vers la 108e place, abandonné |

**Première confirmation (240 carrières) :** les deux meilleures solutions de la première partie n'ont rempli que deux critères sur cinq. C'est pourquoi l'étude a continué.

## Contrôles

| Contrôle | Résultat |
|---|---|
| Tests du jeu | 673 réussis sur 673 (341 + 332), lancés sur le même dossier `app` |
| Dossier `app` identique à celui de `release/v10.6.0` | Oui |
| Banc de simulation, première partie : 3 carrières connues rejouées | Identiques, 3 sur 3 |
| Banc de simulation, seconde partie : 1 carrière connue rejouée | Identique |
| Carrières de confirmation complètes (30 saisons) | 240 sur 240, puis 360 sur 360 |
| Mesure de la solution allégée | 120 sur 120 |
| Reprises de carrières complètes (12 saisons) | 45 sur 45, puis 84 sur 84 |
| `main` et demandes de fusion n° 2 et 3 | Inchangés |

Pas d'essai sur un vrai iPhone : l'étude ne touche pas l'affichage.

## Nombre de simulations

| Étape | Carrières |
|---|---|
| Première partie : contrôle, tri, exploration, confirmation, reprises | 4 + 120 + 182 + 240 + 45 = 591 |
| Seconde partie : contrôle et essais courts | 1 + 52 = 53 |
| Seconde partie : explorations | 136 + 319 = 455 |
| Seconde partie : confirmation et reprises | 360 + 63 = 423 |
| Mesure de la solution allégée | 110 + 31 = 141 |
| **Total** | **1 663 carrières** |

Les fichiers de données reprennent parfois une même carrière dans deux étapes. Elle n'est comptée ici qu'une fois.

## Temps : prévu et réel

| Partie | Estimation | Réel | Écart |
|---|---|---|---|
| Première partie | 2 h 45 (de 2 h 15 à 3 h 30) | 2 h 35 | −10 min |
| Seconde partie, ajoutée pour approfondir | 5 h 30 (de 4 h 30 à 7 h) | environ 7 h 10 | +1 h 40 |
| **Total** | **8 h 15** | **environ 9 h 45** | **+1 h 30** |

Début le 30 décembre à 17 h 29 UTC, fin le 31 décembre vers 3 h 15 UTC. Le dépassement vient d'une exploration supplémentaire et de la mesure de la solution allégée. Les calculs ont occupé la plus grande partie du temps.

## Problèmes rencontrés et limites

- **La solution allégée a été mesurée après lecture des résultats de P**, sur les mêmes tirages. Elle n'a pas été choisie parmi plusieurs sur ces tirages, mais elle n'était pas prévue au départ. Une vérification sur des tirages neufs serait prudente avant toute intégration.
- **J'ai ajouté une exploration après avoir annoncé que la précédente était la dernière.** C'est noté au protocole, avant les calculs.
- La première confirmation a démenti l'exploration : 12 saisons et deux tirages ne suffisaient pas.
- La première copie de simulation oubliait un des deux endroits où le jeu attribue les points. Corrigé avant tout calcul.
- Un contrôle affichait « identique » sur des fichiers vides. Corrigé.
- Les calculs longs ont été coupés à la limite automatique de deux heures, puis repris sans perte.
- Les Contender 75 sont presque absents des choix des joueurs simulés. Leur réglage est peu testé.
- Les reprises ne comptent que trois carrières par joueur.
- Les joueurs sont simulés par un robot. Un vrai joueur choisira autrement.

## Tâches restantes

- Votre décision sur le critère 4 et la solution allégée.
- Si vous l'acceptez : vérification sur des tirages neufs, protection des carrières en cours, puis écriture éteinte dans une branche séparée. Chaque étape demande votre accord.
- Tutoriel : non commencé, comme demandé.
