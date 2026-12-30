# Lot 1 — corrections de WORLD TENNIS CAREER V10.5.7

- **Branche :** `fix/lot-1-v10.5.7`, créée depuis `main` (`ccd2fab`)
- **Date :** 30 décembre 2026
- **État :** en attente de validation. Aucune PR, fusion ou publication.

## 1. Résumé

Les dix points autorisés sont corrigés : **B04, B05, B06, B14, B15, B19 à B23**, ainsi que **R01**.

| Contrôle | Résultat |
|---|---|
| Suite complète, dans un clone neuf | **463 réussis sur 463** |
| Tests ajoutés | 35, dont 28 échouaient avant correction |
| Équilibrage avant/après, hors imprévus | **identique** |
| Anciennes carrières | 23 chargées à l'identique |

**Un effet à connaître :** les imprévus reviennent après la première saison. C'est le but de B04, mais les carrières longues en sont légèrement modifiées (§ 4).

Les bugs B01, B02, B03, B07, B09, B10, B11 et B13 n'ont pas été touchés.

## 2. Corrections

### B04 — Imprévus qui disparaissent
- **Cause :** le délai de trois semaines était comparé à un numéro de semaine de 1 à 52, sans tenir compte du changement de saison.
- **Plus large que prévu :** l'audit parlait des semaines 50 à 52. En réalité, un imprévu pouvait bloquer une grande partie de la saison suivante, quelle que soit sa date.
- **Correction :** le délai est calculé en boucle. Les carrières déjà bloquées repartent seules, sans conversion de sauvegarde.
- **Inchangé :** probabilité de 12 % par semaine, trois semaines d'écart minimum, types et effets.
- **Fichier :** `engine.js`, `advanceWorldWeek`

### B05 — Tournoi abandonné sans avertissement
- **Correction :** « Semaine suivante » demande maintenant confirmation. « Annuler » ne change rien. « Confirmer » clôture le tournoi et verse les points du tour atteint.
- **Points :** barème existant, déjà annoncé à l'écran sous « Points assurés ». Aucun match, gain d'argent ni défaite n'est ajouté.
- **Carrières où un ancien tournoi est resté ouvert :** la même question apparaît avant une nouvelle inscription, au lieu d'un écrasement silencieux.
- **Fichier :** `app.js`, `advanceWeek`, `enterTournament`, `leaveTournament`

### B06 — Points comptés deux fois
- **Correction :** quand le joueur gagne de nouveaux points, le résultat de la même semaine un an plus tôt est **remplacé**.
- **Pourquoi ne pas raccourcir la fenêtre à 363 jours :** le joueur perdrait ses points juste avant de les défendre, et pourrait être refusé au tournoi à cause de son classement.
- **Fichier :** `engine.js`, `grantRacePoints`

| Âge du résultat de 2 000 points | Sans rejouer | Titre défendu, avant | Titre défendu, après |
|---|---|---|---|
| 363 jours | 2 000 | 4 000 | **2 000** |
| 364 jours | 2 000 | 4 000 | **2 000** |
| 365 jours | 0 | 2 000 | 2 000 |

Même tournoi gagné cinq saisons de suite : total et record exacts chaque année. Un record déjà enregistré n'est jamais réécrit.

### B14 — Compétitions par équipes
- **Correction :** plus de titre, de finale, ni de « Premier titre » individuels. Le trophée reste au palmarès, dans sa rubrique « Compétition par équipes ». Les victoires comptent toujours.
- **Conséquence :** gagner l'Alliance Cup ne valide plus l'objectif « Remporter un titre » (1 500 €).
- **Fichiers :** `app.js`, `career-memory.js`

### B15 — Statistiques indoor
- **Correction :** les matchs indoor sont rangés sous « Indoor », et une ligne « Victoires en indoor » apparaît au palmarès.
- **Anciens matchs :** ils restent dans « Dur ». Rien n'est reconstitué.
- **Fichiers :** `engine.js`, `applyMatchResult` ; `app.js`

### B19 à B23
- **B19 :** la dernière semaine est datée « S1 · S52 » dans le journal, les imprévus et les finances. Montants inchangés.
- **B20 :** « 4 tournois du circuit simulés », avec l'accord au singulier.
- **B21 :** « jeunes prospects » et « AMBIANCE TENDUE ».
- **B22 :** adresse complète de l'image de partage. Ses dimensions annoncées (1200 × 630) étaient fausses aussi : l'image mesure 512 × 512. L'image n'est pas modifiée.
- **B23 :** README à jour pour la V10.5.7.

### R01 — Tests obligatoires avant publication
- **Correction :** dans `deploy-v10.5.5.yml`, la publication dépend d'une nouvelle tâche `tests` (syntaxe et suite complète).
- **Contre-épreuve locale :** avec une panne volontaire, la suite sort en erreur (code 1), ce qui arrête la publication.
- **Réglages du dépôt GitHub :** non modifiés.

## 3. Tests

Tous sont dans `app/tests/lot1-corrections.test.mjs`, écrits et enregistrés **avant** les corrections.

| Bug | Tests | Ce qui est vérifié |
|---|---|---|
| B04 | 12 | trois saisons, semaines 47 à 52, carrières bloquées, probabilité |
| B05 | 4 | annuler, confirmer, ancien tournoi ouvert, qualifications |
| B06 | 5 | 363, 364 et 365 jours, cinq saisons, records |
| B14 | 2 | équipes, titre individuel, rechargement |
| B15 | 5 | quatre surfaces, anciens totaux, face-à-face |
| B19, B20 | 3 | changement de saison, repos, textes |
| B21, B22, B23, R01 | 4 | textes, image, liens, ordre de publication |

### Tests existants : ce que j'ai dû adapter

Aucun test n'est supprimé et aucune valeur de référence n'est modifiée. Deux adaptations étaient inévitables :

1. **Verrou du moteur** (`v1053`, `v1054`, `v1055`). Ces trois tests interdisaient tout changement de `engine.js`, donc aussi B04, B06, B15, B19, B20 et B21. Ils acceptent maintenant une **liste fermée** d'écarts, dans `tests/helpers/engine-lock.mjs`. Tout autre changement échoue encore.
2. **Carrière de référence sur 104 semaines** (`progression-snapshot.mjs`). Elle avait été enregistrée avec le bug B04. Le simulateur rejoue l'ancien calendrier d'imprévus et retrouve **exactement** les anciennes valeurs.

Un commentaire du test `v1052` dit encore que l'indoor est rangé sous « Dur ». Le test reste valable, car son tournoi est déclaré sur dur ; seul le commentaire est dépassé.

## 4. Comparaison avant/après

Mêmes tirages aléatoires, avec les imprévus bloqués de la même façon des deux côtés :

| Mesure | Résultat |
|---|---|
| 3 600 matchs point par point, 4 surfaces, 6 stratégies | identiques |
| Barèmes, primes et offres de tous les tournois | identiques |
| Circuit de 500 adversaires, 6 saisons, 3 graines | identique |
| 3 saisons jouées dans l'application (302 matchs) | identiques chaque semaine ; seul le rangement indoor change |

**Effet voulu de B04** (60 carrières de 5 saisons, sans tournoi joué) :

| | Saison 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Imprévus, avant | 4,5 | 0,6 | 0,3 | 0,1 | 0,1 |
| Imprévus, après | 4,5 | 4,6 | 4,5 | 4,0 | 4,3 |

L'écart médian est de 9 semaines, conforme aux 7 à 10 prévues dans le code. Les wild cards passent de 1,3 à 4,6 par carrière, et l'argent final augmente d'environ 460 € en cinq saisons.

## 5. Sauvegardes

- **23 carrières fictives**, dont 22 issues de 11 anciennes versions (V9.0.3.3 à V10.5.5) : contenu chargé **identique** avant et après.
- **Après deux semaines jouées :** seule différence, le texte corrigé par B20.
- **Retour en arrière :** une carrière d'une saison jouée avec le lot 1 a été rouverte et poursuivie avec la V10.5.7 actuelle.
- **Format :** aucune conversion ni réinitialisation. Seul ajout, une étiquette `category` sur les matchs par équipes.

## 6. Interface

Avertissement de B05 vérifié dans Chromium à 375, 390 et 430 px : boutons de 48 px de haut, aucun débordement, aucune erreur, état conservé après rechargement. **Aucun essai sur un vrai iPhone.**

## 7. Risques résiduels et limites

1. **Wild cards plus fréquentes.** B09 n'est pas corrigé : un joueur #501 peut encore être invité en WTT 1000. B04 rend ce défaut **plus visible**. Je conseille de traiter B09 rapidement.
2. **Points d'abandon et B01.** En Contender et WTT 1000, l'abandon suit le barème actuel, encore faux aux derniers tours.
3. **Repos pendant un tournoi (B10).** Il peut toujours faire passer la semaine sans avertissement. Le tournoi reste alors ouvert, mais il n'est plus écrasé en silence ensuite.
4. **Adversaires et B06.** Un adversaire peut encore cumuler deux résultats pendant un seul jour simulé, visible uniquement en avançant jour par jour avec le repos. Le corriger changerait la simulation du circuit.
5. **Anciennes carrières.** Titres par équipes, records gonflés et dates fausses déjà enregistrés restent tels quels.
6. **Face-à-face indoor.** Les doublons déjà présents dans d'anciennes carrières ne sont pas nettoyés ; les nouveaux matchs n'en créent plus.
7. **R01 sur GitHub.** Le workflow n'a pas tourné sur GitHub : il ne démarre qu'à une publication. Ses commandes de test ont été exécutées localement, dans un clone neuf.
8. **Numéro de version.** Il reste 10.5.7. À décider avant publication.

## 8. Commits

| Commit | Contenu |
|---|---|
| `e23b653` | test: reproductions des bugs du lot 1 (B04-B06, B14, B15, B19-B23, R01) |
| `6dacf6d` | fix(B04): les imprévus ne disparaissent plus au changement de saison |
| `eb57192` | fix(B05): avertir avant d'abandonner un tournoi en cours |
| `e621501` | fix(B06): un tournoi défendu ne compte plus deux fois au classement |
| `d79d661` | fix(B14): une compétition par équipes n'est plus un titre individuel |
| `91f6881` | fix(B15): les matchs indoor ont leurs propres statistiques |
| `b66eebd` | fix(B19): la semaine 52 est datée de la bonne saison |
| `d5ea20c` | fix(B20): le journal annonce des tournois simulés, pas des matchs |
| `bc43cc4` | fix(B21): « jeunes prospects » et « AMBIANCE TENDUE » |
| `1793bd1` | fix(B22): adresse complète et dimensions réelles de l'image de partage |
| `425dac0` | docs(B23): README à jour pour la V10.5.7 |
| `42a6b18` | ci(R01): aucune publication sans suite de tests réussie |

Ce rapport fait l'objet d'un commit séparé.

## 9. Fichiers modifiés

- **Jeu :** `app/src/engine.js`, `app/src/app.js`, `app/src/career-memory.js`, `app/src/match-screen.js`, `app/index.html`
- **Publication :** `.github/workflows/deploy-v10.5.5.yml`
- **Documentation :** `README.md`, `app/README.md`, ce rapport
- **Tests ajoutés :** `lot1-corrections.test.mjs`, `helpers/engine-lock.mjs`
- **Tests adaptés :** `v1053-`, `v1054-` et `v1055-corrective.test.mjs`, `helpers/progression-snapshot.mjs`
