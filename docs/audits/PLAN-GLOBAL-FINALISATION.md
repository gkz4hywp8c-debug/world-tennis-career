# Plan global de finalisation

- **Version examinée :** `fix/lot-3a-v10.5.7` (`35624bc`), la plus avancée. `main` (`ccd2fab`) est toujours la version publiée.
- **Date :** 30 décembre 2026
- **État du jeu :** aucune modification. Suite relancée pour ce plan : **594 tests réussis, 0 échec**.
- **En attente de votre accord.** Aucun lot ne démarre avant.

## 1. L'essentiel

1. **Aucun lot n'est terminé selon votre définition.** Les lots 1, 2 et 3A sont codés, testés et documentés, mais pas encore audités de façon indépendante. Le plan commence par là.
2. **Il reste 10 bugs confirmés**, dont 2 majeurs : la forme des adversaires bloquée à 95 et le stress qui ne redescend pas seul.
3. **Le plus gros chantier est sportif.** L'ordre compte : adversaires, accès aux tournois, progression, condition physique et mentale, puis barème.
4. **Les bilans de match et de saison, puis la fin de carrière, viennent après.** Ils doivent décrire des règles définitives.
5. **Toute fusion dans `main` qui touche `app/` déclenche la publication du jeu.** Rien ne sera donc fusionné avant l'audit final et votre accord.
6. **Le tutoriel reste entièrement en pause.**

| Ordre | Lot | Modifie le jeu | Sensible | Accord spécifique |
|---:|---|---|---|---|
| 1 | **0** — Contre-audit des lots 1, 2 et 3A | Non | – | – |
| 2 | **4** — Technique et finitions | Oui | Non | – |
| 3 | **5** — Étude sportive, en copies jetables | Non | – | À la fin de l'étude |
| 4 | **6** — Intégration sportive, en six étapes | Oui | **Très** | À chaque étape |
| 5 | **7** — Qualités sans effet et premier serveur | Oui | **Oui** | Oui |
| 6 | **8** — Bilan de match | Oui | Faible | – |
| 7 | **9** — Saison et objectifs | Oui | Faible | Primes des objectifs |
| 8 | **10** — Retraite et héritage | Oui | Moyen | – |
| 9 | **11** — Préparation à la commercialisation | Oui | Faible | Publication |
| 10 | **12** — Audit général final | Non | – | Conclusion |
| ensuite | Tutoriel | – | – | Accord explicite |

## 2. État réel des lots

### Codés, à contre-auditer

| Lot | Contenu | Tests ajoutés | Ce qui manque |
|---|---|---:|---|
| **1** `dec52ee` | Imprévus, abandon, double compte des points, titres par équipes, indoor, textes, tests avant publication | 35 | Audit indépendant, exécution sur GitHub |
| **2** `be50568` | Tableaux de 48 et 96, Race, recrues, wild cards, repos, primes, finaliste unique, paiement unique | 110 | Idem |
| **3A** `35624bc` | État du joueur, énergie, courbe, points à défendre, listes longues, contrastes, rappel d'export | 21 | Idem |

- Ces lots sont empilés : 2 contient 1, et 3A contient les deux. Ils devront être intégrés dans cet ordre.
- **Leurs branches n'ont jamais été testées par GitHub.** Le contrôle automatique ne surveille qu'une ancienne branche. Tous les résultats viennent d'exécutions locales.
- L'audit du lot 3 a relu une partie des lots 1 et 2, mais il a le même auteur que le code.

### Étudiés, sans intégration

| Sujet | Conclusion | Statut |
|---|---|---|
| Classement (D7) | Aucun barème ne suffit seul. S est une piste | Non validé |
| 3B + S | **Rejeté** : échec à 4 critères sur 5 | Clos |
| Tableaux réalistes + 3B + S + accès limité | Corrige 3 risques sur 4, mais trop de victoires pour les forts | À poursuivre |
| Tutoriel | Spécification et décisions S1 à S4 conservées | **En pause** |

### Déjà publiés, dans la V10.5.7

Les quatre faiblesses de l'audit V10.5.6 sont traitées dans `main` : contrôle approfondi des sauvegardes, import annulable, messages d'état de sauvegarde et calcul rapide du classement.

## 3. Inventaire des problèmes ouverts

### 3.1 Bugs confirmés

| ID | Problème | Gravité | Lot |
|---|---|---|---|
| L01 | Forme des adversaires bloquée à 95 | **P1** | 6D |
| L02 | Stress sans récupération naturelle (affichage déjà fait) | **P1** | 6D |
| L03 | Confiance qui ne se rétablit pas | P2 | 6D |
| L04 | Neuf qualités vendues en XP sans effet | P2 | 7 |
| L07 | Soins de récupération illimités | P2 | 6D |
| B12 | Mentions légales vides, hébergeur inexact | P2 | 11 |
| L09 | Stress de 0 qui remonte à 17 après une victoire | P3 | 6D |
| L10 | Interviews illimitées (effets déjà affichés) | P3 | 6D |
| L12 | Objectifs identiques à chaque saison | P3 | 9 |
| L13 | Le joueur sert toujours en premier | P3 | 7 |

Dix-sept des 23 bugs de l'audit V10.5.7 sont corrigés dans les lots 1 à 3A. Les six autres figurent ci-dessus, parfois sous un autre numéro.

**Attention aux numéros :** « B02 » désigne la forme des adversaires dans l'audit V10.5.7, mais la Race et le classement dans le rapport du lot 2. Ce plan écrit **L01** pour la forme.

### 3.2 Défauts sportifs mesurés

| ID | Défaut | Lot |
|---|---|---|
| T1 | En WTT 250 et plus, les adversaires sont choisis près du niveau du joueur, pas selon la catégorie | 5, 6A |
| T2 | En Futures et Contender, leur niveau est plafonné : un joueur de niveau 85 gagne 97 % de ses matchs en Futures, contre 36 % en WTT 250 | 5, 6A |
| T3 | Les autres matchs du tableau se jouent presque à pile ou face | 5, 6A |
| T4 | Le tableau affiché et le circuit simulé sont deux calculs distincts | 5, 6A |
| T5 | Les points des adversaires moyens sont soutenus artificiellement | 5, 6A |
| T6 | Petits tournois trop rentables pour les bien classés | 5, 6B |
| T7 | Le tournoi conseillé envoie des débutants en qualifications à 0 point | 5, 6B |
| T8 | Le joueur ne décline presque pas et finit au-dessus de tout le circuit | 5, 6C |
| T9 | La fatigue du joueur compte, celle de l'adversaire non | 5, 6D |
| T10 | Presque aucun frein à jouer toutes les semaines | 5, 6D |
| T11 | Repos refusé quand l'énergie est pleine, même avec un stress élevé | 6D |
| T12 | Les défaites d'entrée font le classement | 5, 6E |
| T13 | WTT Finals : 405 points sans gagner un match | 5, 6E |
| T14 | Argent très abondant, encore plus avec des tableaux réalistes | 5, 6E |

**Nouveau constat, important pour la progression.** Une séance payante donne +2 par semaine, sans ralentir à haut niveau. Calcul fait pour ce plan : trois qualités entraînées toutes les semaines font passer un débutant de 47,9 à 54,2 en une saison, puis à 58,3 en deux, où elles atteignent le maximum de 100.
**Correction du 30 décembre :** la première version de ce plan disait que les robots des études ne dépensaient pas leur XP. C'était faux : ils la dépensaient. Il leur manquait le staff et un entraînement chaque semaine. L'étude inclut désormais ce profil.

### 3.3 Interface, technique et sauvegardes

| ID | Point | Type | Lot |
|---|---|---|---|
| A11 | Un même tour porte plusieurs noms (« 16es », « 2e tour ») | Finition | 4 |
| N1 | Recrues numérotées (« Sacha Perrin 6 ») | Finition | 4 |
| R08 | Tests et fichiers de développement publiés avec le jeu | Risque P4 | 4 |
| R11 | Pas de politique de sécurité du contenu (CSP) | Risque P4 | 4 |
| N2 | GitHub ne teste pas les branches de travail | Risque | 4 |
| N3 | Sauvegardes V4.4 jamais testées | Non vérifié | 4 |
| N4 | Lecteur d'écran, zoom, rotation et tablette jamais testés | Non vérifié | 4 |
| R5 | Historique des matchs sans limite ; 2,9 Mio sur 5 après 30 saisons | Risque P3 | 4, mesure |
| A2 | Rien n'explique la victoire ou la défaite | Amélioration | 8 |
| A4, A5, A7 | Bilan de saison, objectifs adaptés, records | Amélioration | 9 |
| A8, A9 | Retraite, héritage, grands joueurs | Amélioration | 10 |
| R3 | **Aucun essai sur iPhone réel ni dans Safari** | Risque P2 | 11 |
| R04 | Nom « WTT », sigle de World Table Tennis | Risque juridique | 11 |
| R6 | Version toujours 10.5.7, malgré les changements | Risque P3 | 11 |
| N5 | Demandes de fusion n° 2 et 3 toujours ouvertes, issues de branches dépassées | Risque | Votre décision |

**N5 :** ces branches ne contiennent aucun code utile absent du jeu. Seule la fiche d'essais iPhone mérite d'être reprise.

### 3.4 Points facultatifs

Je conseille de les traiter après le tutoriel. Chacun, sauf le dernier, changerait l'équilibre que nous cherchons à stabiliser :
- pression des finales (D3, déjà reportée) ;
- surfaces plus marquées (A10) ;
- stratégie « Équilibré » plus efficace (A08) ;
- doubles fautes plus fréquentes (A09) ;
- découpage de `app.js` (R7) : aucun gain visible, risque de régression réel.

## 4. Conflits entre corrections

| Conflit | Conséquence | Réponse prévue |
|---|---|---|
| 3B seul contre classement | Un joueur de niveau 60 atteint le Top 30 avec un bilan négatif | Ne jamais livrer 3B seul |
| Barème S seul contre bons joueurs | Ils sont pénalisés | Barème réglé en dernier |
| Fatigue divisée par deux contre calendrier | 34 petits tournois par saison au lieu de 22 | La remplacer par une fatigue égale pour tous, conforme à D5 |
| Tableaux réalistes contre limite de victoires | Un joueur de niveau 85 passe de 44 victoires et 28 défaites par saison à 103 et 20 | Étudier la progression juste après |
| Tableaux réalistes contre argent | Après 10 saisons, le solde du même joueur passe de 5,6 à 22,2 M€ | Conserver les primes (D11), mesurer, puis vous soumettre un choix |
| Accès limité contre joueurs de rang 40 à 200 | Trop peu de tournois jouables | Règle plus souple |
| Accès limité contre wild cards du lot 2 | Deux règles d'entrée peuvent se contredire | Une seule règle commune, testée |
| Nouveaux tableaux contre finaliste unique du lot 2 | Risque de retour des doubles champions | Les 30 tests de finalisation restent obligatoires |
| Qualités actives (lot 7) contre équilibre | Les victoires changent encore | Remesurer tout l'équilibre après le lot 7 |
| 3B et barème contre textes du lot 3A | Textes sur le stress, l'énergie et les points à défendre devenus faux | Mise à jour dans le même lot que la règle |
| Moteur verrouillé par les tests | Les écarts feront échouer certains tests | Écart inscrit et justifié, ancienne référence conservée |
| Noms des recrues contre classement | Le nom départage les égalités de points | Nouveaux noms pour les futures recrues seulement, effet mesuré |

## 5. Dépendances

- **0 → tout le reste :** on ne construit pas sur des lots non contrôlés.
- **5 → 6 :** aucune règle sportive intégrée sans étude concluante et sans votre accord.
- **6A → 6B → 6C → 6D → 6E → 6F :** une seule règle sensible à la fois.
- **6 → 7 → 8 :** le bilan de match décrit le moteur final, qualités comprises.
- **6E → 9 :** les objectifs dépendent du classement.
- **6C et 9 → 10 :** la retraite dépend du déclin et des bilans de saison.
- **Tous → 11 → 12 → tutoriel.**

**Le lot 4 est le seul indépendant.** Je le place avant l'étude pour que GitHub teste les lots suivants.

## 6. Fiches des lots

Chaque lot suit vos dix étapes et s'arrête pour validation. Critères communs à tous :
- suite complète réussie dans un clone neuf, et sur GitHub à partir du lot 4 ;
- aucun test supprimé ; un test obsolète est expliqué, et son remplaçant proposé avant tout changement ;
- les 38 anciennes sauvegardes de contrôle s'ouvrent, se jouent et se relisent sans perte ;
- pages sans débordement ni erreur en 375, 390 et 430 px ;
- audit indépendant sans défaut P0, P1 ou P2 ouvert, et rapport remis.

### Lot 0 — Contre-audit des lots 1, 2 et 3A

- **Problèmes :** aucun audit indépendant n'a eu lieu.
- **Fichiers relus :** `engine.js`, `app.js`, `save-guard.js`, `career-status.js`, `career-memory.js`, `styles.css`, tests et contrôles GitHub.
- **Travail :** relire les changements sans s'appuyer sur mes rapports, rejouer les anciens bugs, chercher les régressions entre lots.
- **Corrections :** aucune pendant l'audit. Les défauts trouvés vous sont présentés, puis corrigés séparément.
- **Dépendances :** aucune.
- **Risque :** découvrir un défaut qui retarde la suite. C'est le but.
- **Tests :** suite complète, 38 sauvegardes, carrière complète avant et après, tests vérifiés sur l'ancien code.
- **Terminé quand :** chaque correction annoncée est confirmée ou contredite par une preuve, et aucun défaut P0 à P2 ne reste ouvert dans ces lots.

### Lot 4 — Technique et finitions

- **Problèmes :** A11, N1, N2, N3, N4, R08, R11, mesure de R5, avertissement sur les neuf qualités sans effet (L04, en attendant le lot 7).
- **Fichiers :** `app.js`, `engine.js` (noms seulement), `index.html`, `styles.css`, `.github/workflows/`.
- **Corrections :** noms de tours uniques ; vrais noms pour les futures recrues ; tests lancés sur les branches de travail ; site publié sans fichiers de développement ; CSP. Les essais V4.4 et d'accessibilité donnent d'abord un constat.
- **Dépendances :** lot 0.
- **Risques :** CSP trop stricte qui bloque l'écran de secours ; fichier utile oublié à la publication ; égalités de classement modifiées.
- **Tests :** toutes les pages avec CSP active, mode hors ligne, inventaire des fichiers publiés, classements comparés avant et après.
- **Terminé quand :** un tour a le même nom partout ; aucune nouvelle recrue n'est numérotée sur 30 saisons ; GitHub exécute la suite sur la branche ; les probabilités sont identiques sur 3 600 matchs.
- **À noter :** modifier les contrôles GitHub change des fichiers du dépôt, pas ses réglages.

### Lot 5 — Étude sportive, sans toucher au jeu

- **Problèmes :** T1 à T10, T12 à T14.
- **Méthode :** copies jetables ; critères écrits et envoyés avant les résultats ; mêmes graines pour comparer ; graines neuves pour confirmer.
- **Profils :** ceux de l'étude précédente, plus un **joueur appliqué** qui s'entraîne chaque semaine, dépense son XP et recrute.

| Étape | Mécanisme isolé | Question |
|---|---|---|
| 5A | Tableaux et adversaires | Adversaires selon leur classement et la catégorie ; vrais matchs entre eux ? |
| 5B | Accès et tournoi conseillé | Quelle règle ferme les petits tournois aux meilleurs sans vider le calendrier des 40e à 200e ? |
| 5C | Progression | Gains plus lents à haut niveau ? Déclin avec l'âge ? |
| 5D | Condition | Forme, stress, confiance, fatigue égale, blessures liées à la charge |
| 5E | Barème et argent | S, E ou une variante ; WTT Finals ; rentabilité par catégorie |
| 5F | Ensemble | Combinaisons retenues sur 10, 20 et 30 saisons, puis reprise d'anciennes carrières |

**Critères de réussite, repris de l'étude précédente sans assouplissement**
1. **Débutants :** au plus 1 % de leurs saisons dans le Top 100 avec un bilan négatif ; cas de référence hors du Top 100 dès la saison 3.
2. **Bons joueurs :** pour les niveaux 80 et 85, rang médian aux saisons 5, 10, 20 et 30 au plus égal à deux fois le rang que mérite leur niveau, ou à 15 places de lui au plus.
3. **Petits tournois :** s'y limiter ne donne jamais un meilleur rang que jouer les grands, à 5 places près. Ce critère ne portait que sur le niveau 85 ; il sera **étendu à tous les profils**.
4. **Victoires :** entre 90 et 110 % de celles que le niveau mérite ; au plus 25 % de plus que le jeu actuel pour les professionnels.
5. **Circuit :** au moins 6 joueurs sur 10 conservés en moyenne dans le Top 10 d'une saison à l'autre ; lien entre niveau et rang d'au moins 0,90.
6. **Nouveau :** le joueur appliqué respecte le rythme de carrière que vous aurez choisi (§ 9).

- **Fichiers :** `docs/audits/` seulement.
- **Dépendances :** lot 0.
- **Risques :** aucune combinaison ne réussit tout ; robots différents de vrais joueurs.
- **Tests :** fidélité de la copie au jeu actuel, carrières rejouées à l'identique, échantillons égaux.
- **Terminé quand :** une combinaison remplit tous les critères avec des graines neuves. Sinon, je vous présente l'échec et les choix possibles, **sans forcer de solution ni changer un critère après coup**.

### Lot 6 — Intégration sportive

**Une branche, un rapport et une validation par étape.** Les nouvelles règles restent inactives tant que l'ensemble n'est pas validé : chaque étape est donc auditable seule sans déséquilibrer une carrière.

| Étape | Contenu | Fichiers principaux | Terminé quand |
|---|---|---|---|
| **6A** | Tableaux et adversaires réalistes : T1 à T5 | `engine.js` (`createTournamentDraw`, `balancedOpponentPool`, circuit), `app.js` (`advanceBracket`, `chooseOpponent`) | Niveau moyen d'un tableau conforme à sa catégorie ; un champion et un finaliste par tournoi ; aucun joueur dans deux tournois la même semaine |
| **6B** | Accès et tournoi conseillé : T6, T7 | `engine.js` (admission), `app.js` (calendrier, invitations) | Chaque rang de 1 à 501 dispose d'assez de tournois ; aucun conseil à 0 point sans avertissement ; tournoi en cours jamais retiré |
| **6C** | Progression et déclin : T8 | `app.js` (entraînement, XP), `engine.js` (changement de saison) | Rythme choisi respecté ; aucune qualité retirée à une carrière existante au moment du passage |
| **6D** | Condition : L01, L02, L03, L07, L09, L10, T9 à T11 | `engine.js` (`playerEdge`, `advanceWorldDay`), `app.js`, `career-status.js` | Forme médiane du circuit entre 40 et 60 pendant 10 saisons ; stress et confiance jamais bloqués ; un seul soin et une seule interview par semaine |
| **6E** | Barème et argent : T12 à T14 | `engine.js` (`tournamentPoints`, `rankingPoints`), écrans de classement | Critères 1 à 3 confirmés dans le vrai jeu ; points passés conservés ; textes du lot 3A exacts |
| **6F** | Activation et validation de l'ensemble | `engine.js`, `app.js`, sauvegarde | Résultats du vrai jeu conformes à l'étude ; passage à la saison suivante sans perte |

- **Dépendances :** lot 5 validé. L'ordre des étapes est fixe.
- **Passage des carrières (D8) :** la saison en cours se termine avec les anciennes règles. Les nouvelles commencent à la suivante, avec un message explicatif. Les nouvelles carrières les utilisent tout de suite.
- **Risques :** difficulté changée pour les carrières existantes ; tournoi en cours au moment du passage ; ancienne version relisant une nouvelle sauvegarde ; retour de bugs du lot 2.
- **Tests :** étape active et inactive ; règles inactives égales au jeu actuel match par match ; anciennes carrières à chaque moment de la saison ; 30 saisons.
- **Tests existants concernés :** 14 fichiers de test, plus un outil commun, s'appuient sur les tableaux, le barème ou le verrou du moteur. Ils continueront de contrôler les anciennes règles ; d'autres couvriront les nouvelles.
- **Accord spécifique :** la formule d'un point ne change qu'en 6D. Mais **6A à 6D changent toutes les chances de gagner**. Je vous donnerai les écarts chiffrés avant chaque intégration.

### Lot 7 — Qualités sans effet et premier serveur

- **Problèmes :** L04, L13.
- **Fichiers :** `engine.js` (résolution des points, `createMatch`), `app.js` (fiche joueur).
- **Corrections envisagées :** donner un petit effet réel à chacune des neuf qualités, étudié d'abord en copie ; tirage au sort du premier serveur. Les deux sont mesurés séparément.
- **Dépendances :** lot 6.
- **Risques :** joueurs ayant déjà acheté ces qualités soudain plus forts ; bonus de staff et de style devenus actifs ; matchs en cours.
- **Tests :** effet de chaque qualité entre 55 et 90, 3 600 matchs, carrières de 30 saisons, match en cours conservé.
- **Terminé quand :** chaque qualité vendue a un effet mesurable et décrit ; aucune ne domine ; le premier service est réparti à 50 % ± 2 points ; tous les critères du lot 5 restent remplis.

### Lot 8 — Bilan de match

- **Problème :** A2, format court avec bouton « Détail » (D9).
- **Fichiers :** `engine.js` (compteurs), `app.js`, `match-screen.js`, `styles.css`, sauvegarde.
- **Corrections :** facteurs réels du match, évolution de l'énergie, du stress et de la confiance, un conseil. Détail gardé pour les 30 derniers matchs.
- **Dépendances :** lots 6 et 7.
- **Risques :** explication inexacte ; sauvegarde plus lourde ; compteur qui modifie le hasard.
- **Tests :** chaque chiffre comparé au moteur ; matchs identiques avec et sans compteurs.
- **Terminé quand :** aucun écart sur 1 000 matchs entre l'écran et le moteur, probabilités inchangées et stockage sous 3,5 Mio après 30 saisons.

### Lot 9 — Saison et objectifs

- **Problèmes :** L12, A4, A5, A7.
- **Fichiers :** `engine.js` (`createSeasonObjectives`, `settleSeasonObjectives`), `app.js`, `career-memory.js`.
- **Corrections :** trois niveaux d'objectifs selon le rang, bilan de fin de saison, records enrichis.
- **Dépendances :** étape 6E.
- **Risques :** objectif en cours perdu ; prime versée deux fois ; objectifs impossibles.
- **Tests :** changement de saison, rechargement en plein bilan, objectifs en cours conservés, primes uniques.
- **Terminé quand :** les objectifs suivent le rang, chacun est réalisable dans les simulations, et aucune prime n'est perdue ni doublée. **Le montant des primes vous sera soumis avant.**

### Lot 10 — Retraite et héritage

- **Problèmes :** A8, A9 et décision D10 : retraite libre dès 32 ans.
- **Fichiers :** `app.js`, `career-memory.js`, `engine.js` (retraités du circuit), sauvegarde, `styles.css`.
- **Corrections :** retraite volontaire confirmée, bilan de carrière, fiches courtes des grands champions.
- **Dépendances :** étape 6C et lot 9.
- **Risques :** retraite par erreur ; carrière fermée ; sauvegarde relue par une ancienne version.
- **Tests :** annulation, double confirmation, rechargement à chaque étape, export et import d'une carrière terminée.
- **Terminé quand :** aucune retraite n'est imposée, la carrière reste consultable et exportable, et une carrière de 47 ans déjà existante continue normalement.

### Lot 11 — Préparation à la commercialisation

- **Problèmes :** B12, R3, R04, R6.
- **Fichiers :** `app.js` (mentions légales), `index.html`, manifestes, `sw.js`, `README.md`, `deploy-v10.5.5.yml`, qui exige aujourd'hui « 10.5.7 ».
- **Travail :** vraies mentions légales, nouveau numéro de version, renouvellement du cache, essais sur appareil.
- **Dépendances :** lots 0 à 10.
- **Risques :** anciens fichiers gardés en cache ; données perdues lors de la mise à jour.
- **Tests :** mise à jour depuis la version publiée avec une carrière en cours, puis fiche iPhone complète dans Safari et depuis l'écran d'accueil.
- **Terminé quand :** aucune mention vide, mise à jour sans perte, fiche iPhone remplie **par une personne sur un vrai appareil**. Je ne peux pas faire cet essai.

### Lot 12 — Audit général final

Il couvre tous les points de votre demande :

| Domaine | Contrôle prévu |
|---|---|
| Tests | Suite complète, clone neuf et GitHub |
| Carrières | Tous les profils, de la création à la retraite, jusqu'à 30 saisons |
| Sport | Tournois, tableaux, classement, Race, progression, fatigue, blessures |
| Argent | Primes, récompenses, dépenses, versements uniques |
| Sauvegardes | Anciennes versions, import, restauration, coupure, stockage plein, deux onglets |
| Interface | Toutes les pages et notifications, téléphone, tablette, rotation |
| Stabilité | Vitesse, mémoire et stockage aux saisons 10, 20 et 30 |
| Régressions | Comparaison avec chaque lot validé |

**Terminé quand :** le rapport liste les bugs restants, les risques connus et tous les résultats. **S'il reste un défaut P0, P1 ou P2, ou si l'essai iPhone manque, je ne déclarerai pas le jeu prêt à commercialiser.**

## 7. Protection

- Chaque lot part du dernier lot validé, dans sa propre branche. `main` ne bouge pas.
- Aucune PR, fusion ou publication sans votre accord explicite.
- Aucun champ de sauvegarde supprimé ; les ajouts sont facultatifs et relisibles.
- Aucune donnée historique recalculée : points, titres, argent et records passés restent tels quels.
- Rapports, commits, résultats et programmes de contrôle sont conservés dans le dépôt.
- Votre sauvegarde réelle n'est jamais publiée.

## 8. Tutoriel

**Entièrement en pause.** Seules la spécification (`ETUDE-TUTORIEL.md`) et vos décisions S1 à S4 sont conservées. Il ne démarrera qu'après le lot 12 et votre accord explicite. Ses textes sur le stress, la fatigue, le classement et les tournois seront alors relus.

## 9. Décisions attendues

1. **Validez-vous l'ordre des lots ?** Je recommande de commencer par le lot 0.
2. **Le contre-audit peut-il être confié à une session séparée**, qui n'aura pas suivi nos travaux ? Je le recommande : sinon, je relirais mon propre code. Cela consomme davantage de votre forfait.
3. **Quel rythme de carrière souhaitez-vous** pour un débutant bien géré ? Je propose le Top 100 en 4 à 6 saisons et le Top 10 en 8 à 12. C'est un choix de jeu, pas une mesure. Il est nécessaire avant l'étape 5C, pas avant le lot 0.
4. **Reporter les points facultatifs du § 3.4 après le tutoriel ?** Je le recommande.

**À préparer de votre côté, sans urgence**
- Nom de l'éditeur et contact pour les mentions légales.
- Avis d'un juriste sur le nom « WTT ». Un changement de nom toucherait de nombreux écrans : mieux vaut le savoir avant le lot 11.
- Un premier essai de la version en ligne sur votre iPhone. Il peut révéler tôt un problème d'installation ou de sauvegarde.
- Les demandes de fusion n° 2 et 3 : je conseille de les fermer sans les fusionner. Je n'y touche pas sans votre accord.
