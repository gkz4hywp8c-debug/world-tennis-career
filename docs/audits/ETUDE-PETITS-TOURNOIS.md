# Petits tournois : rapport comparatif

Étude du 30 décembre 2026, en simulation seulement. Rien n'a changé dans le jeu.

**Conclusion : aucune solution ne remplit les cinq critères. Je ne recommande pas d'intégrer ces réglages en l'état.** L'étude fait pourtant progresser le problème : avec la meilleure solution, l'avantage moyen des petits tournois disparaît pour le niveau 65. Elle a aussi un défaut : les bons joueurs perdent plus souvent et sont moins bien classés en fin de carrière.

- [Protocole](ETUDE-PETITS-TOURNOIS-PROTOCOLE.md) : critères et choix, écrits avant les calculs correspondants
- [Données](donnees-petits-tournois/) : une ligne par saison simulée
- [Outils](sondes-petits-tournois/) : programmes de simulation et de lecture

## Les réglages comparés

- **Jeu actuel** : ce que vous avez aujourd'hui en ligne, pour les règles sportives.
- **Règles en attente** : les 18 règles déjà écrites dans le jeu mais éteintes.
- **Solution 1** : les règles en attente, plus quatre changements :
  - points des Contender réduits de moitié ;
  - tours intermédiaires des WTT 250 et 500 mieux payés, sans toucher aux points du vainqueur ;
  - Contender 50, 75 et 100 fermés aux 80, 60 et 45 premiers ;
  - adversaires plus forts dans les WTT 250 et 500.
- **Solution 2** : la même, avec des points de Contender réduits de 30 % seulement.

## Pourquoi les petits tournois avantagent le niveau 65

Le défaut n'existe pas dans le jeu actuel. Il apparaît avec les règles en attente. Quatre causes :

1. **Les points sont trop proches.** Gagner un Contender 100 rapporte 235 points, contre 300 pour un WTT 250.
2. **Les adversaires sont bien plus faibles.** Ils sont classés entre la 50e et la 180e place, contre la 10e à la 90e en WTT 250.
3. **L'accès reste ouvert longtemps**, jusqu'à la 20e place mondiale.
4. **Le joueur simulé choisit mal.** Dans le profil « grands tournois », il prend toujours le plus gros tournoi accessible, même s'il y perd vite. Un joueur de niveau 65 qui mélange petits et grands fait mieux que les deux autres.

Points gagnés en moyenne par tournoi joué, niveau 65 au départ, 30 saisons :

| Tournoi | Règles en attente | Solution 1 | Solution 2 |
|---|---|---|---|
| Contender 100 (joueur limité aux petits) | 75 | 48 | 58 |
| WTT 250 (joueur des grands) | 31 | 28 | 29 |
| WTT 500 (joueur des grands) | 16 | 16 | 15 |

Même avec la solution 1, un Contender 100 rapporte donc encore plus qu'un WTT 250 à ce joueur.

## Les solutions testées une par une

120 carrières de 12 saisons. Rang médian du niveau 65, grands tournois / petits tournois. Le défaut existe quand le second nombre est nettement plus petit.

| Changement ajouté aux règles en attente | Saison 5 | Saison 10 | Avis |
|---|---|---|---|
| Aucun | 88 / 62 | 73 / 28 | Défaut net |
| Points des Contender −30 % | 84 / 51 | 67 / 37 | Peu d'effet |
| Points des Contender −50 % | 95 / 87 | 74 / 51 | Aide |
| Tours intermédiaires mieux payés | 75 / 62 | 71 / 28 | Aide au début seulement |
| Accès fermé plus tôt | 83 / 97 | 69 / 69 | **Le plus efficace seul**, mais défaut en saison 3 |
| Adversaires des Contender plus forts | 88 / 80 | 80 / 56 | Aide partielle |
| Au plus 4 Contender comptés | 91 / 76 | 69 / 51 | Crée un défaut au niveau 85 |
| Adversaires des WTT 250 et 500 plus forts | 86 / 62 | 71 / 28 | Aucun effet ici, mais limite la hausse des victoires |

Aucun ne suffit seul. L'exploration a ensuite comparé huit réglages sur tous les profils. Les deux meilleures solutions sont passées à la confirmation.

## Confirmation : les cinq critères

240 carrières de 30 saisons, sur des tirages jamais utilisés. ✔ rempli, ✘ non rempli.

| Critère | Jeu actuel | Règles en attente | **Solution 1** | Solution 2 |
|---|---|---|---|---|
| 1. Pas de faux classement des débutants (1 % au plus, et cas de référence hors du Top 100) | ✘ 50 % | ✘ 1,1 % ; rang 87 | ✘ 1,6 % ; rang 88 | ✘ 0,9 % ; rang 93 |
| 2. Rang conforme au niveau (80 et 85) | ✔ | ✔ | ✔ | ✔ |
| 3. Petits tournois jamais avantageux | ✔ | ✘ 3 saisons lues sur 4 | ✘ saison 30 seulement | ✘ saison 10 seulement |
| 4. Victoires de 90 à 110 % de l'attendu, et hausse de 25 % au plus | ✘ | ✘ hausse +28 % et +21 % | ✘ hausse **+7 % et +9 %** | ✘ hausse +12 % et +11 % |
| 5. Circuit stable | ✔ | ✔ | ✔ | ✔ |
| **Total** | 3 sur 5 | 2 sur 5 | 2 sur 5 | 2 sur 5 |

Les deux hausses du critère 4 sont celles des niveaux 80 et 85.

**Le total trompe un peu.** Le jeu actuel remplit trois critères, mais ses échecs sont très forts : la moitié des saisons des débutants sont dans le Top 100 avec plus de défaites que de victoires. Les solutions échouent de peu, sauf sur les points signalés plus bas.

**L'exploration donnait quatre critères à la solution 1. La confirmation l'a démenti.** C'est pour cela qu'elle existe : elle est plus longue et utilise de nouveaux tirages.

### Critère 3 en détail, niveau 65

Rang médian, grands / petits tournois :

| Réglage | S3 | S5 | S10 | S20 | S30 | Écart moyen |
|---|---|---|---|---|---|---|
| Jeu actuel | 98 / 119 | 27 / 119 | 19 / 116 | 29 / 106 | 24 / 93 | petits moins bien classés de 80 places |
| Règles en attente | 104 / 83 | 84 / 53 | 44 / 31 | 45 / 41 | 85 / 70 | petits **mieux** classés de 15 places |
| **Solution 1** | 85 / 96 | 85 / 81 | 75 / 88 | 75 / 70 | 95 / 84 | petits moins bien classés de 7 places |
| Solution 2 | 97 / 87 | 92 / 93 | 66 / 54 | 73 / 68 | 79 / 88 | petits moins bien classés de 3 places |

Les saisons lues par le critère sont 5, 10, 20 et 30. Sur les 28 saisons de la 3e à la 30e, les petits tournois gardent plus de 5 places d'avance dans 18 saisons avec les règles en attente, **3 avec la solution 1** (saisons 4, 6 et 30) et 11 avec la solution 2.

L'écart moyen de la solution 1 va dans le même sens pour les cinq tirages (de 4 à 12 places). L'échec de la saison 30 repose sur la médiane de cinq carrières, donc une part de hasard est possible. Je ne l'ai pas mesurée, et le critère reste non rempli.

Au niveau 85, les grands tournois restent toujours préférables, avec tous les réglages.

Le joueur de niveau 65 qui **mélange** petits et grands reste mieux classé que celui qui ne joue que les grands : 11 places en moyenne avec la solution 1, contre 24 avec les règles en attente. Cela me paraît sain : bien choisir ses tournois doit être récompensé.

### Pourquoi les critères 1 et 4 échouent encore

- **Critère 1, cas de référence :** il entre dans le Top 100 vers les saisons 13 à 20, entre la 88e et la 100e place. Il a alors progressé d'un niveau d'environ 50 à plus de 70, et il gagne deux matchs sur trois. Le critère écrit le compte comme un échec, mais ce n'est plus le faux classement d'origine.
- **Critère 1, débutant moyen :** 7 saisons sur 435 dans le Top 100 avec un bilan légèrement négatif (4 autorisées) pour la solution 1.
- **Critère 4 :** la hausse des victoires est désormais dans la limite. Il échoue parce que les deux joueurs mal gérés gagnent 88 et 89 % des matchs attendus (il en faut 90) et le débutant bien géré 111 % (110 au plus). Cela vient de la fatigue et du stress, donc de la qualité de gestion, et pas des petits tournois.

Ces deux explications ne changent ni les critères, ni le verdict.

## Effets selon les joueurs

Rang médian aux saisons 5 / 10 / 20 / 30 :

| Joueur | Jeu actuel | Règles en attente | Solution 1 | Solution 2 |
|---|---|---|---|---|
| Débutant mal géré | 499 / 500 / 500 / 500 | 500 / 158 / 112 / 121 | 498 / 206 / 109 / 120 | 498 / 268 / 105 / 115 |
| Débutant moyen | 370 / 20 / 30 / 21 | 151 / 87 / 62 / 90 | 176 / 93 / 83 / 97 | 164 / 86 / 78 / 94 |
| Débutant bien géré | 27 / 19 / 27 / 19 | 109 / 88 / 54 / 67 | 104 / 81 / 73 / 82 | 102 / 84 / 76 / 76 |
| Niveau 65 | 27 / 19 / 29 / 24 | 84 / 44 / 45 / 85 | 85 / 75 / 75 / 95 | 92 / 66 / 73 / 79 |
| Niveau 75 | 27 / 22 / 28 / 23 | 56 / 21 / 24 / 76 | 72 / 22 / 24 / 82 | 66 / 21 / 25 / 72 |
| Niveau 80 | 26 / 20 / 26 / 17 | 34 / 18 / 20 / 44 | 54 / 19 / 20 / 75 | 42 / 18 / 22 / 74 |
| Niveau 85 | 25 / 16 / 17 / 6 | 22 / 13 / 13 / 38 | 21 / 14 / 10 / 71 | 30 / 14 / 14 / 78 |
| Niveau 90 | 16 / 15 / 3 / 1 | 9 / 6 / 3 / 23 | 11 / 10 / 7 / 20 | 9 / 10 / 9 / 27 |

- **Débutants :** peu de différence avec les règles en attente. Le débutant bien géré entre dans le Top 100 en saison 6 dans les cinq carrières de la solution 1, donc dans l'objectif (saisons 4 à 6). Il n'atteint le Top 10 avec aucun réglage.
- **Intermédiaires :** le niveau 65 perd environ 30 places en saisons 10 et 20 par rapport aux règles en attente. C'est le prix des adversaires plus forts et des accès fermés.
- **Haut niveau :** presque rien ne change jusqu'à la saison 20. En saison 30, la chute est plus forte pour les niveaux 80 et 85.

## Nouveau défaut observé

Part des saisons dans le Top 100 avec plus de défaites que de victoires. Aucun critère ne la mesure pour ces joueurs :

| Joueur | Jeu actuel | Règles en attente | Solution 1 | Solution 2 |
|---|---|---|---|---|
| Débutant bien géré | 86 % | 5 % | 18 % | 22 % |
| Niveau 65 | 89 % | 6 % | 19 % | 23 % |
| Niveau 75 | 67 % | 5 % | 28 % | 22 % |
| Niveau 80 | 28 % | 6 % | 19 % | 22 % |
| Niveau 85 | 8 % | 3 % | 11 % | 13 % |

Les solutions réduisent donc une partie du progrès apporté par les règles en attente. Le jeu actuel reste bien pire jusqu'au niveau 80. Au niveau 85, il est un peu meilleur que les solutions.

## Carrières existantes

45 carrières : cinq saisons avec les règles actuelles, puis sept avec les nouvelles. Toutes sont allées au bout sans erreur. Rang médian avec la solution 1 :

| Joueur | Saison 5 (avant) | Saison 6 | Saison 8 | Saison 12 | Saison 12, jeu actuel |
|---|---|---|---|---|---|
| Débutant moyen | 397 | 197 | 106 | 82 | 445 |
| Débutant bien géré | 382 | 118 | 96 | 75 | 18 |
| Niveau 65 | 28 | **116** | 90 | 82 | 20 |
| Niveau 80 | 26 | 61 | 20 | 17 | 18 |
| Niveau 85 | 25 | 30 | 16 | 13 | 17 |

**Un joueur de niveau 65 déjà bien classé perdrait environ 90 places en une saison** et ne les retrouverait pas en sept saisons. Les niveaux 80 et 85 retrouvent leur rang en deux saisons environ. Le résultat est presque le même avec la solution 2. Ce choc doit être annoncé au joueur ou étalé si des règles sont un jour activées.

## Avantages et inconvénients

| | Avantages | Inconvénients |
|---|---|---|
| **Solution 1** | Supprime l'avantage moyen des petits tournois ; hausse des victoires la plus faible ; débutant bien géré dans l'objectif | Critères 1, 3 et 4 manqués ; plus de bilans négatifs ; niveaux 80 et 85 plus bas en fin de carrière ; joueur limité aux petits tournois classé vers la 75e place au niveau 85 |
| Solution 2 | Contender moins pénalisés ; un peu moins de faux classements chez les débutants | Critères 1, 3 et 4 manqués ; avantage des petits tournois encore visible dans 11 saisons sur 28 ; bilans négatifs aussi fréquents |
| Règles en attente | Le moins de bilans négatifs ; meilleures fins de carrière | Avantage des petits tournois net ; trop de victoires au niveau 80 |

## Recommandation

1. **Ne rien intégrer maintenant.** La règle fixée à l'avance demande les cinq critères.
2. **Garder la solution 1 comme base de travail.** C'est celle qui répond le mieux à la question posée.
3. **Si vous voulez continuer**, une étude courte pourrait :
   - adoucir les adversaires des WTT 250 et 500, cause probable des bilans négatifs (l'exploration sans ce changement donnait plus de victoires) ;
   - simuler dix carrières par profil au lieu de cinq, pour réduire la part du hasard ;
   - décider **avant les calculs** si le critère 1 doit accepter un débutant qui a vraiment progressé, et si le critère 4 doit exclure les joueurs mal gérés. Ce choix vous appartient.

## Contrôles

| Contrôle | Résultat |
|---|---|
| Banc de simulation : 3 carrières de l'étude précédente rejouées | Résultats identiques, 3 sur 3 |
| Limite de quatre Contender réellement active | Vérifié sur 1 carrière |
| Fichiers de confirmation complets (30 saisons) | 240 sur 240 |
| Fichiers de reprise complets (12 saisons) | 45 sur 45 |
| Dossier `app` identique à celui de `release/v10.6.0` | Oui, même empreinte |
| Tests du jeu | @@TESTS@@ |

## Nombre de simulations

| Étape | Carrières |
|---|---|
| Contrôle du banc | 4 |
| Solutions une par une | 120 |
| Exploration | 182 (plus 10 reprises de l'étape précédente) |
| Confirmation | 240 |
| Carrières existantes | 45 |
| **Total** | **591 carrières, @@SAISONS@@ saisons** |

## Temps : prévu et réel

@@TEMPS@@

## Problèmes rencontrés

- La première copie de simulation était incomplète : le jeu attribue les points à deux endroits (fin de tournoi et abandon). Corrigé avant tout calcul de l'étude.
- Un contrôle affichait « identique » sur des fichiers vides. Il exige maintenant des fichiers remplis.
- Les Contender 75 n'apparaissent presque pas dans les choix des joueurs simulés. Leur réglage est donc peu testé.
- Les adversaires simulés gagnent leurs points avec l'ancienne formule, et pas avec les nouveaux barèmes. Cela existait déjà dans l'étude précédente et peut influencer les rangs.
- Les joueurs sont simulés par un robot. Un vrai joueur peut choisir autrement.

## Tâches restantes

- Votre décision sur la suite de l'étude.
- Toute intégration demande votre accord explicite. Rien n'est prêt à être activé.
