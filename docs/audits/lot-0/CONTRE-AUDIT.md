# Lot 0 — contre-audit des lots 1, 2 et 3A

- **Versions examinées :** `main` (`ccd2fab`), lot 1 (`dec52ee`), lot 2 (`be50568`), lot 3A (`35624bc`)
- **Date :** 30 décembre 2026
- **Branche :** `audit/lot-0-contre-audit`. Aucun fichier du jeu, des tests ou de la publication n'est modifié.
- **Détail par point :** [`verdicts.csv`](verdicts.csv). **Programmes et sorties :** [`sondes/`](sondes/README.md).

## 1. Résumé

| Lot | Verdict | Raison principale |
|---|---|---|
| **1** | **RÉUSSI AVEC RÉSERVES** | Les corrections fonctionnent. Il reste une date fausse en semaine 52. |
| **2** | **RÉUSSI AVEC RÉSERVES** | Deux champions restent possibles, et un défaut nouveau écarte un adversaire du circuit. |
| **3A** | **RÉUSSI AVEC RÉSERVES** | Trois affichages annoncés comme faits sont inexacts ou incomplets. |

**Aucun défaut P0, P1 ou P2 n'a été trouvé dans ces lots. J'ai relevé 13 défauts : 6 P3 et 7 P4.** Un seul, CA-13, est étranger aux trois lots.

**Ce qui tient :**
- Les bugs annoncés comme corrigés apparaissent bien sur `main` avec mes propres reproductions. Tous disparaissent dans le cas courant ; les exceptions sont au § 3.
- Les probabilités de match n'ont pas changé : 3 360 matchs identiques, point par point.
- Aucune carrière perdue et aucun match payé deux fois dans mes essais.
- 13 carrières jouées dans l'application (36 saisons, 2 709 matchs) : aucun écart de points, de Race, de primes, de titres ou de tableaux.

**À corriger en premier :** CA-01 et CA-02 (circuit), puis CA-03, CA-04 et CA-05 (affichage). Tous peuvent être traités sans toucher à l'équilibre des matchs.

**Limite importante :** rien n'a été essayé sur un vrai iPhone ni dans Safari.

## 2. Corrections validées

Preuve = mesurée ici sur `main`, puis sur le lot corrigé.

| Point | Avant (`main`) | Après |
|---|---|---|
| B01, finale perdue en Contender 50 | 2 points, finale non comptée | 80 points, finale comptée |
| B01, finale perdue en WTT 1000 | 10 points | 670 points |
| B03, niveau du top 10 en saison 20 | 50 | 90 |
| B04, imprévus en saison 3, par carrière | 0,2 | 4,7 |
| B05, passer la semaine en plein tournoi | aucune question | question ; points annoncés = points versés, 15 cas sur 15 |
| B06, même tournoi gagné un an après | 4 000 points | 2 000 points |
| B08, recrue faible | 69e mondiale | 500e |
| B09, invitations du n° 501 | jusqu'au WTT 1000 | Contender 50 et 75 seulement |
| B10, repos pendant un match | 3 jours passent | refusé |
| B14, titre par équipes | 1 titre individuel | 0, trophée conservé |
| B15, match indoor | rangé en « Dur » | rangé en « Indoor » |
| Race et classement, écart médian des adversaires | 101 places | 0 |
| WTT Finals, qualifiés présents | 7 ou 8 sur 8 | 8 sur 8, 12 saisons |

Sont aussi validés : B20 à B23, R01 (§ 7), les primes, les matchs numérotés, L05, L06, L08, A1, A6, R1 et R2.

**Lot 3A et moteur :** `engine.js` est identique à celui du lot 2. Une saison entière jouée avec les deux versions donne la même carrière, hors date de création.

## 3. Corrections incomplètes

| Correction annoncée | Ce qui manque | Défaut |
|---|---|---|
| B16 et finaliste unique (lot 2) | Faux si le joueur s'inscrit le 7e jour de la semaine | CA-01 |
| L11, effets du repos (lot 3A) | Énergie et fatigue annoncées fausses | CA-03 |
| A3, points à défendre (lot 3A) | Faux dès que le joueur utilise les jours de repos | CA-04 |
| L14 et B18, contrastes (lot 3A) | Écran de match oublié | CA-05 |
| B19, semaine 52 (lot 1) | Salaires de l'équipe mal datés | CA-07 |

B07, L02 et L10 sont affichés mais pas réglés sur le fond, comme les rapports le disent.

## 4. Défauts trouvés

### P3

#### CA-01 — Deux champions quand le tournoi est joué le 7e jour
- **Lot :** 2 (B16, finaliste unique). Le défaut existe déjà sur `main`.
- **Étapes :** se reposer deux fois 3 jours sans être inscrit, puis s'inscrire au tournoi de la semaine et le gagner.
- **Observé :** le circuit a déjà désigné et payé un champion avant l'inscription. En WTT 250, Louis Richard reçoit 300 points, puis le joueur reçoit aussi 300 points et le titre. Si le joueur perd en finale, son vainqueur n'est pas le champion annoncé.
- **Fréquence :** le décalage dû au repos se conserve de semaine en semaine. Dans 6 carrières où le robot se repose librement, **142 inscriptions sur 756 (19 %)** ont lieu ce jour-là.
- **Cause :** `engine.js:1657` calcule le circuit le 7e jour. La mise en attente (`engine.js:1700`) ne marche que si le joueur est **déjà** inscrit.
- **Preuve :** `double-champion.mjs`, 6 cas sur 6.

#### CA-02 — Le dernier adversaire du joueur disparaît du circuit
- **Lot :** 2, finalisation. **Défaut nouveau.**
- **Étapes :** terminer un tournoi, puis passer plusieurs semaines sans jouer.
- **Observé :** le dernier adversaire ne dispute plus aucun tournoi tant que le joueur n'en termine pas un autre. Sur 10 semaines : **0 tournoi dans 9 cas sur 9**, contre 3 à 5 en moyenne pour ses voisins de classement. Exemples : 59e → 106e, 77e → 122e.
- **Cause :** `engine.js:1665` écarte `playerRun.rivalId` sans vérifier que le tournoi date de la semaine en cours.
- **Preuve :** `rival.mjs`. Sur le lot 1, les mêmes adversaires jouent normalement.

#### CA-03 — Le repos rend plus d'énergie qu'annoncé
- **Lot :** 3A (L11). Le texte était déjà faux sur `main`, mais le rapport affirme que « la valeur annoncée est celle qui est appliquée ».

| Repos, énergie à 40 et fatigue à 60 | Annoncé | Réel |
|---|---|---|
| 1 jour | +16 % énergie, −12 fatigue | **+20,5**, −13,8 |
| 3 jours | +36 % énergie, −39 fatigue | **+49,5**, −42,6 |

- À 95 % d'énergie, le message dit encore « +16 % » alors que le gain est de 5. Le stress, lui, est exact.
- **Cause :** la récupération quotidienne (`engine.js:1650`) s'ajoute au repos (`app.js:905`) et n'est pas annoncée.
- **Preuve :** `affichage.mjs`.

#### CA-04 — Points à défendre inexacts après des jours de repos
- **Lot :** 3A (A3).
- **Observé :** des points disparaissent une semaine **plus tôt** qu'affiché, donc avant que le joueur puisse les défendre. Le total sur quatre semaines peut aussi être trop bas.

| Carrières simulées | Semaines avec un chiffre faux | Total faux |
|---|---|---|
| Sans repos (1 carrière) | 0 sur 56 | 0 |
| Avec repos libre (6 carrières) | **321 sur 492 (65 %)** | 281 |

- **Ampleur :** jusqu'à 151 points sur environ 4 700. Dans les exemples relevés, le plus gros résultat était bien placé.
- **Cause :** `career-status.js:57` raisonne par semaine entière, alors que les points expirent au jour près (`engine.js:646`).
- **Preuve :** `affichage.mjs` et `carriere.mjs`.

#### CA-05 — Contrastes : l'écran de match a été oublié
- **Lot :** 3A (L14, B18).
- **Observé à 375 px :** « Finir » et « Moments forts » restent en blanc sur cyan, avec un contraste de **1,46** pour 4,5 annoncé. C'est exactement la valeur d'avant.
- **Aussi :** une flèche de baisse sur la ligne du joueur reste à 3,1. Les libellés de la barre du bas font 9,9 px, alors que le rapport annonce 11 px au minimum dans les pages.
- **Ce qui est juste :** les valeurs « avant » du rapport (1,46, 1,16 et 3,69) sont exactes, et les autres pages contrôlées sont bien corrigées.
- **Fichier :** `styles.css:1942`, dont les règles ne couvrent pas ces deux boutons.

#### CA-09 — Un ancien test ne surveille plus le jeu actuel
- **Lot :** 2. Le rapport affirme « Aucun test supprimé ni affaibli ».
- **Observé :** dans `v1057-ranking.test.mjs`, le test « progression réaliste » joue désormais ses tournois avec le moteur **d'avant** le lot 2, car l'outil commun `progression-snapshot.mjs` a été redirigé.
- **Preuve :** j'ai fait compter la Race deux fois. Sur `main`, ce test échoue. Sur le lot 3A, il réussit. Un autre test du même fichier détecte encore la panne.

### P4

| ID | Défaut | Lot | Preuve et fichier |
|---|---|---|---|
| **CA-06** | Le rapport dit qu'un adversaire du tableau du joueur ne joue pas ailleurs la même semaine. C'est faux : 4 des 68 adversaires battus ont aussi joué un Majeur. | 2 | `ubiquite.mjs` ; `engine.js:1665` |
| **CA-07** | Le salaire de l'équipe de la semaine 52 est daté « S2 · S1 », à côté du sponsor daté « S1 · S52 ». | 1 (B19), déjà sur `main` | `bugs.mjs` ; `app.js:904` |
| **CA-08** | À 90 % d'énergie, la carte dit « Frais, vous jouez à votre niveau ». Le joueur gagne alors 52,2 % de ses matchs, contre 58,4 % à 100 %. | 3A (A1) | `jauge.mjs` ; `career-status.js:17` |
| **CA-10** | Trois tests protègent peu : deux tests de primes comparent des nombres écrits dans le test, sans appeler le jeu ; un test B02 réussit même sans la correction. | 2 | § 5 |
| **CA-11** | Huit éléments peuvent être cassés sans qu'un test de comportement échoue. | 2, 3A | § 5 |
| **CA-12** | Un tournoi de 48 ou 96 commencé avec le lot 3A, dont le 1er tour est joué avec `main`, n'est plus réparé au retour : tours 24, 12, 6, 3, 1,5. Ce cas n'arrive que si l'on republie l'ancienne version. | 2 | `tournois-en-cours.mjs` ; `engine.js:906` |
| **CA-13** | Une carrière V10.0.4 en plein match d'un tournoi supprimé depuis perd ce match. Le reste de la carrière continue. | Aucun, identique sur `main` | `relire.mjs` |

## 5. Qualité des tests

### Tests rejoués sur le code d'avant

| Tests | Échecs avant correction | Annoncé |
|---|---|---|
| Lot 1 | 28 sur 35 | 28 : exact |
| Finalisation du lot 2 | 27 sur 30 | 27 : exact |
| Lot 3A | 15 sur 21 | 15 : exact |
| Tournois, circuit, primes (lot 2) | 14 sur 18, 12 sur 16, 24 sur 33 | non chiffré |

Le fichier « semaine » du lot 2 ne s'est pas terminé en 100 secondes sur l'ancien code. Je n'en tire donc aucun total.

### Corrections cassées volontairement

J'ai cassé 66 éléments, un par un. Le verrou de texte était neutralisé, pour ne mesurer que les vrais contrôles de comportement. **58 pannes sur 66 sont détectées.** L'une d'elles ne l'est que par un test qui ne se termine plus.

**Sans protection par le comportement :**
- les contrastes (L14) : aucun test ;
- l'enregistrement de la date d'export (R2) ;
- l'affichage des voisins du joueur dans la Race (A6) ;
- le remplacement d'un joueur qualifié absent des WTT Finals ;
- trois réparations de sauvegarde abîmée (résultat en attente, dernier parcours, exemptions) ;
- la date des frais de voyage en semaine 52, sans conséquence car l'application n'atteint plus ce code.

**Protections fragiles :**
- Le remplacement du résultat annuel des adversaires et le potentiel des recrues ne sont surveillés que par une carrière de référence chiffrée. Le test B02 prévu pour le premier ne voit pas la panne.
- L'énergie du repos n'est contrôlée que par un ancien test. Rien ne compare l'annonce au gain réel, d'où CA-03.
- Aucun test ne couvre une inscription après le calcul du circuit, d'où CA-01.

### Tests adaptés et verrou
- **Verrou du moteur : solide.** Un espace, un commentaire ou un seul chiffre modifié suffit à le faire échouer. Seul le numéro de version est libre.
- En retirant les écarts déclarés (14 et 32), on retrouve **exactement** le moteur du lot 1, puis celui de `main`. Aucun changement n'est donc caché.
- **Sa limite :** il ne surveille que `engine.js`, pas `app.js`, où se trouvent le versement des points et les paiements.
- **Référence V10.5.2 :** ses valeurs sont intactes, mais elle ne contrôle plus que l'ancien moteur reconstitué. Une nouvelle référence couvre le moteur actuel.

## 6. Sauvegardes

| Essai | Résultat |
|---|---|
| 48 sauvegardes de 11 versions (V9.0.3.3 à V10.5.5, et `main`) | même résultat avec `main` et le lot 3A ; aucun écart nouveau |
| 59 tournois de 48, 64 ou 96 commencés avec `main`, repris à chaque tour | même adversaire, tableau complet, titre possible |
| 8 reprises pendant les qualifications | aucun défaut |
| Match terminé mais non payé | payé une seule fois |
| Ancien match réinjecté, triple validation | aucun crédit en trop |
| Import, puis restauration | carrière d'origine identique |
| Coupure pendant un paiement (16 cas) | 0 perte, 0 double paiement ; 2 retours à l'état juste avant le match |
| Deux onglets | seconde écriture refusée, victoire conservée |
| Stockage limité de 1,3 à 3,5 fois la carrière | sauvegarde réussie, comme sur `main` |
| Carrière du lot 3A relue par `main` | contenu identique et jouable |

**V4.4 :** son format est différent (autre clé, autre structure). Le jeu l'ignore à l'ouverture et refuse son import avec un message clair. L'ancienne carrière reste intacte, mais elle ne peut pas être reprise.

**Cas particulier :** avec une carrière toute neuve et un stockage limité à 1,02, 1,1 ou 2,2 fois sa taille, l'écriture échoue et le jeu signale l'échec. La sauvegarde grossit vite au début. La limite habituelle de 5 Mio est très au-dessus.

## 7. Interface et publication

**Pages :** 18 vues en 375, 390 et 430 px, sans débordement, sans erreur JavaScript, sans bouton de moins de 44 px ni texte coupé.

**Mise à jour depuis `main` :** les nouveaux fichiers arrivent bien, même si la version reste 10.5.7. Avec un cache de 10 minutes, comme je l'ai simulé, la première ouverture montre encore l'ancien écran et la deuxième le nouveau. Le mode hors ligne fonctionne ensuite avec le lot 3A.

**Publication (`deploy-v10.5.5.yml`), lue et non exécutée :**
- **Oui, elle bloque réellement.** La tâche de publication attend la tâche de tests (`needs: tests`). Une erreur de syntaxe ou un seul test en échec l'arrête.
- Je n'ai trouvé aucune option qui ignore un échec.
- Le test qui protège ce point lit seulement le texte du fichier.
- **Non vérifiable d'ici :** les réglages GitHub Pages, dont l'accès est refusé. La branche `main` n'est pas protégée : un envoi direct reste possible, mais il passerait lui aussi par les tests.
- La publication exige la version « 10.5.7 » exacte. Il faudra modifier ce fichier lors du changement de version.

## 8. Chiffres annoncés et mesurés

| Annonce | Mesure | Conclusion |
|---|---|---|
| 427 tests sur `main` | **428**, deux fois | écart d'un test, sans conséquence |
| 463, 573 et 594 tests | 463, 573 et 594, deux fois chacun | exact, aucun test instable |
| Matchs identiques | 3 360 sur 3 360, soit 482 694 points | exact ; une variation de 0,001 sur le stress est bien détectée |
| Race : écart de 70 à 101 places, puis 0 | 54 à 104, puis 0 ou 1 | cohérent |
| Page Race, environ 22 700 px, puis 2 452 | 22 667, puis 2 696 | cohérent |
| Valeur du repos « annoncée = appliquée » | faux pour l'énergie et la fatigue | CA-03 |
| Options et boutons à 4,5 au moins | 1,46 sur l'écran de match | CA-05 |
| « Un seul champion et un seul finaliste » | faux le 7e jour | CA-01 |
| « Aucun test affaibli » | un test affaibli | CA-09 |

**Plan de finalisation, § 3 :** les dix bugs annoncés ouverts existent toujours. Le compte de 17 bugs corrigés sur 23 est à nuancer, car B16, B18 et B19 ne le sont que partiellement.

## 9. Limites

- **Aucun essai sur iPhone réel ni dans Safari.** Les pages ont été vues dans Chromium.
- L'essentiel des carrières tourne dans un faux navigateur, avec le vrai code du jeu.
- Mon robot choisit toujours le tournoi le plus prestigieux et ne recrute pas d'équipe. Les fréquences de CA-01 et CA-04 dépendent de l'usage du repos.
- **Non refait :** les tableaux d'argent sur 8 et 20 saisons du lot 2, et les carrières de 30 saisons.
- Les 38 sauvegardes citées par le lot 3A ne sont pas dans le dépôt. J'ai fabriqué les miennes.
- La V10.5.0 archivée plante dès la fin du premier match (`activeRound is not defined`). Je n'ai donc pas pu en tirer de carrière.
- Les WTT Finals ont été vérifiées pour le circuit simulé, pas jouées par le joueur.
- Un mélange de fichiers anciens et nouveaux dans le cache du navigateur reste une hypothèse non testée.

## 10. Recommandations

1. **Corriger CA-01 et CA-02 ensemble**, dans le même code, avec un test d'inscription le 7e jour et un test de plusieurs semaines sans jouer.
2. **Corriger CA-03, CA-04 et CA-05** avant de présenter le lot 3A comme terminé.
3. **Rebrancher le test de CA-09** sur le moteur actuel et remplacer les deux tests sans effet.
4. **Ajouter un contrôle des contrastes**, écran de match compris.
5. **Traiter les autres P4** avec le lot 4.
6. **Attention au lot 6 :** le jour où le circuit est calculé dépend des repos. Toute nouvelle règle hebdomadaire doit être testée avec un calendrier décalé.

## 11. Verdicts

- **Lot 1 : RÉUSSI AVEC RÉSERVES.** Réserve : CA-07.
- **Lot 2 : RÉUSSI AVEC RÉSERVES.** Réserves : CA-01, CA-02, CA-06, CA-09 à CA-12.
- **Lot 3A : RÉUSSI AVEC RÉSERVES.** Réserves : CA-03, CA-04, CA-05, CA-08 et CA-11.
