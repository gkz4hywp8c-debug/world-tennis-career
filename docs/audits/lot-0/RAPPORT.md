# Lot 0 — Rapport

Contre-audit mené par une session séparée ([CONTRE-AUDIT.md](CONTRE-AUDIT.md)). J'ai rejoué moi-même CA-01 à CA-04 et CA-08 : ils sont confirmés.

## 1. Résultat

| Lot | Verdict |
|---|---|
| 1 | Réussi avec réserves |
| 2 | Réussi avec réserves |
| 3A | Réussi avec réserves |

Aucun défaut majeur (P0 à P2) trouvé dans ces lots. 13 défauts mineurs : 6 P3 et 7 P4.

## 2. Inventaire

81 points suivis : **24 corrigés et validés, 7 partiels, 50 ouverts**. S'y ajoutent 15 bugs anciens déjà corrigés et publiés.

- **Corrigé et validé :** mesuré avant et après par le contre-audit.
- **Partiel :** le cas courant est corrigé, un cas reste.
- **Regroupés :** B02 et L01, B07 et L02, B11 et L07, B13 et L10, B17 et L13, B18 et L14 sont les mêmes problèmes.
- **Reclassés :** B16, B18, B19, L11, A3 et le bloc A du lot 2 étaient annoncés corrigés. Ils ne le sont que partiellement.
- **Découverts :** CA-01 à CA-13 et le départage par le nom.
- **Invalidés :** aucun.

## 3. Corrections à reprendre (lot 4)

CA-01 à CA-11. CA-12 et CA-13 restent notés : le premier n'arrive que si l'ancienne version est republiée, le second existe déjà en ligne et ne touche qu'un match d'une très ancienne carrière.

## 4. Branche principale et production

- `main` : toujours `ccd2fab`. Aucune branche existante n'a bougé.
- Site en ligne : 23 fichiers sur 23 identiques à `main`.

## 5. Limite

Aucun essai sur un vrai iPhone ni dans Safari.

## 6. Inventaire complet

Aussi disponible dans [inventaire.csv](inventaire.csv).

| Identifiant | Ancien nom | Description | Priorité | Version d’origine | Lot responsable | État réel | Contre-audit | Fichiers concernés | Test de validation |
|---|---|---|---|---|---|---|---|---|---|
| WTC-001 | B01 | Points et tours faux dans les tableaux de 48 et 96 joueurs | P1 | V10.2.0 | 2 | Corrigé et validé | validé | src/engine.js, src/app.js | lot2-tournois : B01 |
| WTC-002 | B02 = L01 | Forme des adversaires bloquée à 95 | P1 | V9.0.3.3 ou avant | 6D | Ouvert | toujours ouvert | src/engine.js | À écrire en 6D |
| WTC-003 | B03 | Le circuit perd son niveau après 15 à 20 saisons | P1 | V10.2.0 | 2 | Corrigé et validé | validé | src/engine.js | lot2-circuit : B03 |
| WTC-004 | B04 | Les imprévus disparaissent après la première saison | P2 | V9.0.3.3 ou avant | 1 | Corrigé et validé | validé | src/engine.js | lot1-corrections : B04 |
| WTC-005 | B05 | Passer la semaine abandonne le tournoi sans prévenir | P2 | Non mesurée ; présente en V10.5.7 | 1 | Corrigé et validé | validé | src/app.js | lot1-corrections : B05 |
| WTC-006 | B06 | Points comptés deux fois pendant une semaine | P2 | V9.0.3.3 ou avant | 1 | Corrigé et validé | validé | src/engine.js | lot1-corrections : B06 |
| WTC-007 | B07 = L02, affichage | Stress jamais affiché | P2 | V9.0.3.3 ou avant | 3A | Corrigé et validé | affichage validé | src/app.js, src/career-status.js | lot3a-clarte : A1 |
| WTC-008 | B07 = L02, récupération | Stress qui ne redescend pas tout seul | P1 | V9.0.3.3 ou avant | 6D | Ouvert | aucune baisse naturelle en 20 semaines | src/engine.js, src/app.js | À écrire en 6D |
| WTC-009 | B08 | Rang des recrues lu dans leur identifiant | P2 | V9.0.3.3 ou avant | 2 | Corrigé et validé | validé | src/engine.js | lot2-circuit : B08 |
| WTC-010 | B09 | Wild cards sans rapport avec le classement | P2 | V10.0.4 | 2 | Corrigé et validé | validé | src/engine.js, src/app.js | lot2-semaine : B09 |
| WTC-011 | B10 | Repos possible en plein match, sans contrepartie entre les tours | P2 | V9.0.3.3 ou avant | 2 | Corrigé et validé | validé | src/app.js | lot2-semaine : B10 |
| WTC-012 | B11 = L07 | Soins de récupération illimités | P2 | V9.0.3.3 ou avant | 6D | Ouvert | toujours ouvert | src/app.js | À écrire en 6D |
| WTC-013 | B12 | Mentions légales vides, hébergeur inexact | P2 | V10.2.0 | 11 | Ouvert | toujours ouvert | src/app.js | À écrire en 11 |
| WTC-014 | B13 = L10, affichage | Effets des interviews non annoncés | P3 | V9.0.3.3 ou avant | 3A | Corrigé et validé | effets annoncés justes, 6 cas sur 6 | src/app.js | lot3a-clarte : L10 |
| WTC-015 | B13 = L10, limite | Interviews illimitées | P3 | V9.0.3.3 ou avant | 6D | Ouvert | 15 interviews acceptées la même semaine | src/app.js | À écrire en 6D |
| WTC-016 | B14 | Compétition par équipes comptée comme titre individuel | P3 | V10.2.0 | 1 | Corrigé et validé | validé | src/app.js, src/career-memory.js | lot1-corrections : B14 |
| WTC-017 | B15 | Statistiques indoor toujours à zéro | P3 | V10.0.4 | 1 | Corrigé et validé | validé | src/engine.js, src/app.js | lot1-corrections : B15 |
| WTC-018 | B16 | Deux champions pour un même tournoi | P3 | Non mesurée ; présente en V10.5.7 | 2 | Partiel | cas courant corrigé ; reste CA-01 | src/engine.js | lot2-circuit : B16 |
| WTC-019 | B17 = L13 | Le joueur sert toujours en premier | P3 | V9.0.3.3 ou avant | 7 | Ouvert | toujours ouvert | src/engine.js | À écrire en 7 |
| WTC-020 | B18 = L14 | Contrastes faibles, textes trop petits, boutons d'XP serrés | P3 | Non mesurée ; présente en V10.5.7 | 3A | Partiel | pages corrigées ; reste CA-05 | styles.css | Mesure dans Chromium, sans test automatique |
| WTC-021 | B19 | Mauvaise saison dans le journal en semaine 52 | P4 | Non mesurée ; présente en V10.5.7 | 1 | Partiel | journal et sponsor justes ; reste CA-07 | src/app.js | lot1-corrections : B19 |
| WTC-022 | B20 | Tournois simulés appelés « matchs » | P4 | V9.0.3.3 ou avant | 1 | Corrigé et validé | validé | src/engine.js, src/app.js | lot1-corrections : B20 |
| WTC-023 | B21 | Fautes de texte (« prospèrent », « AMBRIANCE ») | P4 | V10.4.0 pour « AMBRIANCE » | 1 | Corrigé et validé | validé | src/engine.js, src/match-screen.js | lot1-corrections : B21 |
| WTC-024 | B22 | Image de partage introuvable | P4 | V10.0.4 | 1 | Corrigé et validé | validé | index.html | lot1-corrections : B22 |
| WTC-025 | B23 | README dépassé | P4 | V10.5.7 | 1 | Corrigé et validé | validé | README.md | lot1-corrections : B23 |
| WTC-026 | L03 | Confiance qui ne se rétablit pas | P2 | V9.0.3.3 ou avant | 6D | Ouvert | toujours ouvert | src/engine.js | À écrire en 6D |
| WTC-027 | L04 / D6 | Neuf qualités vendues en XP sans effet en match | P2 | V9.0.3.3 ou avant | 7 | Ouvert | toujours ouvert | src/engine.js, src/app.js | À écrire en 7 |
| WTC-028 | L05 | L'accueil montre la fatigue, sans effet en match, et pas l'énergie | P2 | V9.0.3.3 ou avant | 3A | Corrigé et validé | validé | src/app.js | lot3a-clarte : L05 |
| WTC-029 | L06 | Courbe de classement ancienne et inversée | P2 | V9.0.3.3 ou avant | 3A | Corrigé et validé | validé | src/app.js | lot3a-clarte : L06 |
| WTC-030 | L08 | Objectifs Top 100 et Top 10 qui se décochent | P3 | Non mesurée ; présente en V10.5.7 | 3A | Corrigé et validé | validé | src/app.js | lot3a-clarte : L08 |
| WTC-031 | L09 | Stress de 0 qui remonte à 17 après une victoire | P3 | V9.0.3.3 ou avant | 6D | Ouvert | toujours ouvert | src/app.js | À écrire en 6D |
| WTC-032 | L11 | Les boutons Repos ne disent pas qu'ils réduisent le stress | P3 | Non mesurée ; présente en V10.5.7 | 3A | Partiel | stress exact ; reste CA-03 | src/app.js | lot3a-clarte : L11 |
| WTC-033 | L12 | Objectifs et primes identiques à chaque saison | P3 | V9.0.3.3 ou avant | 9 | Ouvert | toujours ouvert | src/engine.js | À écrire en 9 |
| WTC-034 | « B02 » du lot 2 | Points simulés absents de la Race ; WTT Finals avec de mauvais qualifiés | P2 | Non mesurée ; présente en V10.5.7 | 2 | Corrigé et validé | écart médian Race et classement de 101 à 0 | src/engine.js | lot2-circuit : B02 |
| WTC-035 | Lot 2, bloc A | Finaliste en double et champion annoncé différent du vainqueur du joueur | P2 | Non mesurée ; présente en V10.5.7 | 2 | Partiel | cas courant corrigé ; restent CA-01 et CA-02 | src/engine.js, src/app.js | lot2-finalisation : bloc A |
| WTC-036 | Lot 2, bloc B | Match payé deux fois si son drapeau est perdu, notamment après restauration | P2 | Non mesurée ; présente en V10.5.7 | 2 | Corrigé et validé | 16 coupures : aucun double paiement | src/app.js, src/save-guard.js | lot2-finalisation : bloc B |
| WTC-037 | Lot 2, primes | Primes de Contender et WTT 1000 plates avant le titre | P2 | Non mesurée ; présente en V10.5.7 | 2 | Corrigé et validé | 2 709 matchs : prime versée = barème | src/engine.js | lot2-primes |
| WTC-038 | A3 (lot 3) | Points à défendre calculés mais jamais montrés | P3 | Non mesurée ; présente en V10.5.7 | 3A | Partiel | exact sans repos ; reste CA-04 | src/app.js, src/career-status.js | lot3a-clarte : A3 |
| WTC-039 | A6 / A10 | Pages Statistiques, Race et Rivalités démesurées | P3 | Non mesurée ; présente en V10.5.7 | 3A | Corrigé et validé | validé | src/app.js | lot3a-clarte : A6 |
| WTC-040 | R1, R2 / R03 | Données effaçables par Safari, aucun rappel d'export | P2 | Non mesurée ; présente en V10.5.7 | 3A, 11 | Partiel | validé | src/app.js | lot3a-clarte : R1, R2 ; essai iPhone manquant |
| WTC-041 | R01 | Publication possible sans tests réussis | P2 | Non mesurée ; présente en V10.5.7 | 1 | Corrigé et validé | validé | .github/workflows/deploy-v10.5.5.yml | lot1-corrections : R01 |
| WTC-042 | T1 | WTT 250 et plus : adversaires choisis près du niveau du joueur | P2 | V9.0.3.3 ou avant | 5, 6A | Ouvert |  | src/engine.js | Étude 3B+S ; à écrire en 6A |
| WTC-043 | T2 | Futures et Contender : niveau des adversaires plafonné | P2 | V10.4.0 | 5, 6A | Ouvert |  | src/engine.js | Étude 3B+S ; à écrire en 6A |
| WTC-044 | T3 | Autres matchs du tableau presque à pile ou face | P3 | V9.0.3.3 ou avant | 5, 6A | Ouvert |  | src/app.js | À écrire en 6A |
| WTC-045 | T4 | Tableau affiché et circuit simulé calculés séparément | P3 | Non mesurée ; présente en V10.5.7 | 5, 6A | Ouvert |  | src/engine.js, src/app.js | À écrire en 6A |
| WTC-046 | T5 | Points des adversaires moyens soutenus artificiellement | P3 | V10.4.0 | 5, 6A | Ouvert |  | src/engine.js | À écrire en 6A |
| WTC-047 | T6 | Petits tournois trop rentables pour les bien classés | P2 | Non mesurée ; présente en V10.5.7 | 5, 6B | Ouvert |  | src/engine.js | Études D7 et 3B+S ; à écrire en 6B |
| WTC-048 | T7 | Le tournoi conseillé peut mener à des qualifications à 0 point | P3 | Non mesurée ; présente en V10.5.7 | 5, 6B | Ouvert |  | src/app.js | À écrire en 6B |
| WTC-049 | T8 | Joueur sans vrai déclin, qui finit au-dessus de tout le circuit | P2 | Non mesurée ; présente en V10.5.7 | 5, 6C | Ouvert |  | src/engine.js, src/app.js | À écrire en 6C |
| WTC-050 | T9 = E2 | La fatigue du joueur compte, celle de l'adversaire non | P2 | Non mesurée ; présente en V10.5.7 | 5, 6D | Ouvert |  | src/engine.js | À écrire en 6D |
| WTC-051 | T10 = E3 | Presque aucun frein à jouer toutes les semaines | P3 | Non mesurée ; présente en V10.5.7 | 5, 6D | Ouvert |  | src/engine.js | À écrire en 6D |
| WTC-052 | T11 | Repos refusé à 100 % d'énergie, même avec un stress élevé | P3 | Non mesurée ; présente en V10.5.7 | 6D | Ouvert |  | src/app.js | À écrire en 6D |
| WTC-053 | T12 = E1 / D7 | Les défaites d'entrée font le classement | P2 | Non mesurée ; présente en V10.5.7 | 5, 6E | Ouvert |  | src/engine.js | Étude D7 ; à écrire en 6E |
| WTC-054 | T13 | WTT Finals : 405 points sans gagner un match | P3 | Non mesurée ; présente en V10.5.7 | 5, 6E | Ouvert |  | src/engine.js | À écrire en 6E |
| WTC-055 | T14 | Argent très abondant | P3 | Non mesurée ; présente en V10.5.7 | 5, 6E | Ouvert |  | src/engine.js, src/app.js | À écrire en 6E |
| WTC-056 | E4 | Carrières très instables d'une partie à l'autre | P3 | Non mesurée ; présente en V10.5.7 | 5 | Ouvert |  | src/engine.js | Mesure en 5F |
| WTC-057 | NOVA V10.5.4 n° 3 | Menu « Plus » : « Restaurer avant-import » et « Nouvelle carrière » sortent de l'écran, sous la barre du bas | P3 | V10.5.3 ou avant | 4 | Ouvert | reproduit pour le lot 4 | index.html, styles.css | À écrire en 4 |
| WTC-058 | NOVA V10.5.4 n° 2 | « Nouvelle carrière » : si le stockage refuse d'effacer la copie d'avant import, le reste est déjà effacé | P4 | V10.5.4 | 4 | Ouvert | reproduit pour le lot 4 | src/save-store.js | À écrire en 4 |
| WTC-059 | A11 | Un même tour porte plusieurs noms | P4 | Non mesurée ; présente en V10.5.7 | 4 | Ouvert |  | src/engine.js, src/app.js | À écrire en 4 |
| WTC-060 | N1 | Recrues numérotées (« Sacha Perrin 6 ») | P4 | Non mesurée ; présente en V10.5.7 | 4 | Ouvert |  | src/engine.js | À écrire en 4 |
| WTC-061 | CA-01 | Deux champions si le joueur s'inscrit le 7e jour de la semaine | P3 | V10.5.7 ou avant | 4 | Ouvert |  | app/src/engine.js, app/src/app.js | À écrire en 4 |
| WTC-062 | CA-02 | Le dernier adversaire du joueur ne joue plus aucun tournoi tant que le joueur n'en termine pas un autre | P3 | Lot 2 | 4 | Ouvert |  | app/src/engine.js | À écrire en 4 |
| WTC-063 | CA-03 | Le repos rend plus d'énergie qu'annoncé | P3 | V10.5.7 ou avant | 4 | Ouvert |  | app/src/app.js | À écrire en 4 |
| WTC-064 | CA-04 | Points à défendre annoncés trop tard après des jours de repos | P3 | Lot 3A | 4 | Ouvert |  | app/src/career-status.js | À écrire en 4 |
| WTC-065 | CA-05 | Écran de match : boutons « Finir » et « Moments forts » illisibles | P3 | V10.5.7 ou avant | 4 | Ouvert |  | app/styles.css | À écrire en 4 |
| WTC-066 | CA-06 | Un adversaire déjà battu par le joueur peut jouer ailleurs la même semaine | P4 | V10.5.7 ou avant | 4 | Ouvert |  | app/src/engine.js | À écrire en 4 |
| WTC-067 | CA-07 | Salaires de la semaine 52 datés de la saison suivante | P4 | V10.5.7 ou avant | 4 | Ouvert |  | app/src/app.js | À écrire en 4 |
| WTC-068 | CA-08 | Jauge « Frais, vous jouez à votre niveau » dès 90 % d'énergie, alors que le joueur gagne moins | P4 | Lot 3A | 4 | Ouvert |  | app/src/career-status.js | À écrire en 4 |
| WTC-069 | CA-09 | Un ancien test de progression ne surveille plus le moteur actuel | P3 | Lot 2 | 4 | Ouvert |  | app/tests/v1057-ranking.test.mjs | Test à rebrancher en 4 |
| WTC-070 | CA-10 | Trois tests protègent peu | P4 | Lot 2 | 4 | Ouvert |  | app/tests | Tests à renforcer en 4 |
| WTC-071 | CA-11 | Huit éléments peuvent être cassés sans qu'un test de comportement échoue | P4 | Lots 2 et 3A | 4 | Ouvert |  | app/tests | Tests à écrire en 4 |
| WTC-072 | CA-12 | Tournoi de 48 ou 96 non réparé après un passage par l'ancienne version | P4 | Lot 2 | 12 | Ouvert |  | app/src/engine.js | Seulement si l'ancienne version est republiée |
| WTC-073 | CA-13 | Carrière V10.0.4 en plein match d'un tournoi supprimé : ce match est perdu | P4 | V10.5.7 ou avant | 12 | Ouvert |  | app/src/app.js | Identique sur main ; reste de la carrière intact |
| WTC-074 | Départage | À égalité de points, le classement départageait par le nom | P4 | V9.0.3.3 ou avant | 4 | Ouvert |  | app/src/engine.js | À écrire en 4 |
| WTC-075 | R08 | Tests et fichiers de développement publiés avec le jeu | P4 | Non mesurée | 4 | Ouvert |  | .github/workflows/deploy-v10.5.5.yml | À écrire en 4 |
| WTC-076 | R11 | Pas de politique de sécurité du contenu (CSP) | P4 | Non mesurée | 4 | Ouvert |  | app/index.html | À écrire en 4 |
| WTC-077 | N2 | GitHub ne teste pas les branches de travail | P4 | Non mesurée | 4 | Ouvert |  | .github/workflows/verify-v10.5.7.yml | À écrire en 4 |
| WTC-078 | N3 | Sauvegardes V4.4 jamais testées | P4 | Non mesurée | 4 | Ouvert |  | app/src/save-guard.js | À mesurer en 4 |
| WTC-079 | N4 | Lecteur d'écran, zoom, rotation et tablette jamais testés | P3 | Non mesurée | 4 | Ouvert |  | app/index.html, app/styles.css | À mesurer en 4 |
| WTC-080 | R5 | Historique des matchs sans limite | P3 | Non mesurée | 4 | Ouvert |  | app/src/save-codec.js | À mesurer en 4 |
| WTC-081 | R04 | Nom « WTT », sigle de World Table Tennis | P2 | Origine | 11 | Ouvert |  | Tout le jeu | Avis juridique, décision du propriétaire |

### Bugs anciens, déjà publiés

| Identifiant | Signalé dans | Description | Priorité | Origine | Corrigé en | Test |
|---|---|---|---|---|---|---|
| WTC-H01 | V10.5.0 | Plantage à la fin d'un match (`activeRound`) | P0 | V10.5.0 | V10.5.1 | complete-match-e2e |
| WTC-H02 | V10.5.0 | Match gagné ou perdu enregistré deux fois après double validation | P1 | V10.5.0 | V10.5.1 | complete-match-e2e |
| WTC-H03 | NOVA V10.5.1 | Statistiques vides : plantage possible en fin de match | P2 | V10.5.1 ou avant | V10.5.2 | v1052-corrective |
| WTC-H04 | NOVA V10.5.1 | Un import remplaçait la copie de l'ancienne carrière | P2 | V10.5.1 ou avant | V10.5.2 | v1057-import |
| WTC-H05 | NOVA V10.5.2 | Import poursuivi sans copie de restauration | P2 | V10.5.2 | V10.5.3 | v1057-import |
| WTC-H06 | NOVA V10.5.3 | Écriture tronquée qui détruit l'ancienne copie de restauration | P2 | V10.5.2 | V10.5.4, puis V10.5.7 | v1057-import |
| WTC-H07 | NOVA V10.5.3 | Test dépendant de l'historique Git | P3 | V10.5.3 | V10.5.4 | v1053-corrective |
| WTC-H08 | V10.5.5 | Import refusé sur Safari, faute de place | P2 | V10.5.4 | V10.5.5, puis V10.5.7 | v1057-import |
| WTC-H09 | V10.5.5 | Match suivant lancé tout seul après « Continuer » | P3 | V10.5.4 ou avant | V10.5.5 | v1055-corrective |
| WTC-H10 | AUDIT V10.5.6 | Copies de secours supprimées quand le stockage est plein | P1 | V10.5.5 ou avant | V10.5.6, puis V10.5.7 | v1057-storage |
| WTC-H11 | AUDIT V10.5.6 | Test tactique instable | P3 | V8.9.2 | V10.5.6 | match-feedback-v89 |
| WTC-H12 | AUDIT V10.5.6 | Contrôle superficiel des sauvegardes | P1 | V10.5.6 ou avant | V10.5.7 | v1057-rescue, v1057-html |
| WTC-H13 | AUDIT V10.5.6 | Import mal annulé si la dernière vérification échoue | P1 | V10.5.6 ou avant | V10.5.7 | v1057-import |
| WTC-H14 | AUDIT V10.5.6 | Message de sauvegarde trompeur | P2 | V10.5.6 ou avant | V10.5.7 | v1057-ui |
| WTC-H15 | AUDIT V10.5.6 | Calcul du classement inutilement lent | P2 | V9.0.3.3 ou avant | V10.5.7 | v1057-ranking |
