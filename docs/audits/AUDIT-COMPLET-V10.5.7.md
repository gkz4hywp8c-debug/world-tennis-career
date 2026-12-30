# Audit complet — WORLD TENNIS CAREER V10.5.7

- **Version auditée :** `main`, commit `ccd2fab` (code du jeu : dossier `app/`)
- **Date :** 30 décembre 2026
- **Branche d'audit :** `audit/v10.5.7` (rapport et sondes uniquement ; aucun fichier de `app/` modifié)

> **Limite d'indépendance.** Une partie du code de la V10.5.7, notamment les sauvegardes, a été écrite par l'auteur de cet audit. Chaque constat repose donc sur une mesure rejouable, pas sur une opinion. Un regard extérieur reste souhaitable sur les sauvegardes.

## 1. Résumé exécutif

**Le socle technique est solide, mais la simulation de carrière ne l'est pas encore.**

- **Ce qui tient :** sauvegardes, règles du tennis, animations, affichage mobile, protection contre le HTML injecté. Aucun bug P0, aucune carrière perdue dans les essais.
- **Ce qui ne tient pas :** la carrière elle-même. Trois bugs P1 la faussent :
  1. **B01 — Contender et WTT 1000 (tableaux de 48 et 96) :** perdre en finale d'un Contender 50 rapporte **2 points**, contre **26** pour une défaite au 2e tour. La finale n'est jamais comptée.
  2. **B02 — Forme des adversaires :** elle monte jusqu'à 95/100 pour presque tout le circuit dès le milieu de la saison 1 et y reste. À niveau égal, le joueur passe de **61,9 %** à **45,0 %** de victoires.
  3. **B03 — Circuit qui s'effondre :** après 20 saisons, le niveau moyen du top 10 passe de **93 à 50**. Le numéro 1 mondial a alors le niveau d'un joueur de Futures.
- **Ces trois défauts sont anciens.** Ils existent déjà dans les archives testées : B01 et B03 à partir de la V10, B02 dès la V9.0.3.3. La V10.5.7 ne les a pas créés.

**Bilan : 23 bugs confirmés** (0 P0, 3 P1, 9 P2, 6 P3, 5 P4), 11 risques techniques, 12 améliorations proposées.

**Avis :** V10.5.7 peut rester en ligne pour jouer. Elle n'est **pas prête pour une commercialisation**.

## 2. État général

| Domaine | État | Commentaire |
|---|---|---|
| Règles du tennis | Bon | 72 000 matchs, 0 score invalide, 0 erreur d'alternance du service |
| Sauvegardes | Très bon | 180 corruptions sur 180 récupérées |
| Affichage 375 / 390 / 430 px | Bon | 0 débordement, 0 erreur ; contrastes à reprendre |
| Match animé | Bon | 60 images/s, aucun saut de joueur, un seul message à la fois |
| Performances | Bon | croissance maîtrisée sur 30 saisons |
| Sécurité | Bon | aucun script injecté, aucun appel externe |
| Classement | Moyen | calcul juste, mais points et fenêtre annuelle à corriger |
| Tournois | **Insuffisant** | 48 et 96 joueurs cassés |
| Équilibre et longue durée | **Insuffisant** | dérive de forme, circuit qui s'affaiblit |
| Préparation commerciale | **Insuffisant** | mentions légales vides, aucun essai iPhone |

Le site public servait bien la version de `main` : 79 fichiers sur 79 identiques, à l'octet près.

## 3. Méthodologie

1. Lecture du code de `main` : moteur, application, sauvegardes, écran de match, animations.
2. Suite de tests existante, sans aucune modification.
3. Sondes temporaires : matchs joués point par point, carrières menées par un robot à travers la vraie application, circuit seul sur 30 saisons.
4. Chromium aux trois largeurs, avec clic sur les boutons des pages (sauf « Nouvelle carrière » et les boutons désactivés).
5. Contre-vérification : plusieurs graines, seconde méthode, ou comparaison avec les moteurs archivés.

**Classement des constats**

- **Bug confirmé :** reproduit et mesuré.
- **Risque technique :** plausible ou observé dans le code, sans dommage démontré.
- **Amélioration recommandée :** choix de conception, pas une erreur.
- **Point non vérifié :** impossible à tester ici.

**Gravité :** P0 perte de carrière ou jeu inutilisable ; P1 fonction majeure fausse ; P2 défaut important ; P3 gêne ; P4 détail.

Aucune vraie sauvegarde n'a été utilisée en écriture. Le robot joue simplement : il ne change pas de plan en cours de match et ne recrute pas de staff. Ses résultats donnent une tendance, pas le potentiel maximal d'un bon joueur humain.

## 4. Tests exécutés

| Test | Type | Résultat |
|---|---|---|
| Suite existante | Automatisé | **427 réussis, 0 échec** |
| Validité des matchs, 2 graines | Sonde | 72 000 matchs, 180 905 sets, 0 anomalie |
| Parcours complet de 5 catégories de tournoi | Sonde | 3 correctes, **2 fausses** (48 et 96) |
| Circuit seul sur 30 saisons, 3 graines | Sonde | **effondrement dans les 3 cas** |
| Imprévus : 150 carrières de 10 saisons | Sonde | **125 carrières finissent sans imprévus** |
| Carrières complètes : 10 carrières, 44 saisons | Sonde | aucune donnée invalide ni blocage ; 0 titre |
| Carrières longues : 10, 20 et 30 saisons | Sonde | 0 échec de sauvegarde, relecture correcte |
| Corruption (180), coupure (14), quota (6), import piégé | Sonde | tous réussis |
| Migrations de 11 anciennes versions (22 cas) | Chromium | exécutées sans erreur ; les 8 derniers cas affichés sont relus ici, les 22 l'avaient été avant la publication du même code |
| 16 pages × 3 largeurs | Chromium | 0 débordement, 0 erreur JavaScript |
| Boutons des pages | Chromium | 81 boutons parcourus, 0 erreur |
| 3 matchs animés | Chromium | 0 anomalie |
| Hors ligne, écran de secours, conflit d'onglets | Chromium | réussis |
| iPhone réel | Physique | **non effectué** |

Trois boutons sont sans effet visible, ce qui est normal : deux filtres déjà actifs et l'export, qui déclenche un téléchargement.

## 5. Bugs confirmés

Tableau récapitulatif au § 16. Sondes : [`sondes-v10.5.7/`](sondes-v10.5.7/README.md).

### P1

#### B01 — Les tournois à 48 et 96 joueurs sont faux

- **Fichiers :** `app/src/app.js` (`completeMatch`, `advanceBracket`), `app/src/engine.js` (`tournamentPoints`, `matchPrizeMoney`, `roundLabel`)
- **Concerne :** Contender 50, 75, 100 et WTT 1000, soit l'étape obligée entre les Futures et le haut niveau.
- **Cause :** le tableau est divisé par deux à chaque tour : 48 → 24 → 12 → 6 → 3 → **1,5**. Le barème ne connaît pas 12, 6, 3 et 1,5.
- **Reproduire :** gagner un Contender jusqu'au 3e tour, puis perdre.

| Défaite après | Contender 50 : tour affiché | Points | WTT 1000 : points |
|---|---|---|---|
| 0 victoire | 1er tour | 14 | 25 |
| 1 victoire | 2e tour | **26** | 120 |
| 2 victoires | 3e tour | **2** | **220** |
| 3 victoires | « 6 joueurs restants » | 2 | **10** |
| 4 victoires | « 3 joueurs restants » | 2 | 10 |
| 5 victoires | « 1.5 joueurs restants » (finale) | **2** | 10 |
| 6 victoires | — (titre en Contender) | 118 | 10 (finale) |

- **Attendu :** plus on avance, plus on gagne.
- **Autres effets observés :** finales non comptées dans le palmarès, « Première finale » jamais attribuée, gains identiques à tous les tours avant le titre, adversaire absent du tableau en finale de Contender, libellés impossibles.
- **Témoins corrects :** Futures 25 (64), WTT 250 (32), WTT Finals (8).

#### B02 — La forme des adversaires sature à 95/100

- **Fichier :** `engine.js`, `advanceWorldDay`
- **Cause :** +0,25 de forme par jour dès que l'énergie dépasse 75, soit +1,75 par semaine, contre −0,6 par tournoi perdu. L'énergie moyenne étant de 96, la forme ne redescend pas.

| Semaine | Forme moyenne | Adversaires à 90 ou plus |
|---|---|---|
| 0 | 54,5 | 0 % |
| 13 | 73,9 | 0 % |
| 26 | 90,5 | 65 % |
| 39 | 94,5 | 100 % |
| 520 (10 ans) | 92,2 | 94 % |

- **Effet, à niveaux égaux (3 000 matchs par cas, ±0,9 point) :** 61,9 % de victoires contre une forme de 50, **45,0 %** contre une forme de 95.
- **Conséquence :** la « forme » n'est plus une information, mais un malus permanent pour le joueur.

#### B03 — Le circuit perd son niveau au fil des saisons

- **Fichier :** `engine.js`, `refreshOpponentPoolForNewSeason` et `makeOpponent`
- **Cause :** toute recrue arrive au niveau 44 et gagne environ 0,9 par an jusqu'à 24 ans. Aucune ne peut remplacer un champion.

| Saison | Niveau moyen du top 10 | Du top 100 | Meilleur joueur |
|---|---|---|---|
| Départ | 93 | 85 | 94 |
| 10 | 95 | 76 | 97 |
| 15 | 90 | 60 | 95 |
| 20 | **50** | **49** | **51** |
| 30 | 50 | 49 | 51 |

Graine 1 ; les graines 2 et 3 donnent les mêmes valeurs à 1 ou 2 points près.

### P2

#### B04 — Les imprévus disparaissent définitivement
- **Fichier :** `engine.js`, `advanceWorldWeek` (`eventCooldownUntil = startWeek + 3`)
- **Cause :** un imprévu en semaine 50, 51 ou 52 bloque jusqu'à la semaine 53, 54 ou 55, qui n'existe pas.
- **Preuve :** 125 carrières sur 150 finissent ainsi ; 62 sur 150 seulement ont encore des imprévus en saison 3 ou après.
- **Effet :** plus de wild cards, de primes ni d'événements.

#### B05 — Passer la semaine abandonne le tournoi sans prévenir
- **Fichier :** `app.js`, `advanceWeek` (bouton « › » du calendrier)
- **Étapes :** gagner un match, revenir au calendrier, toucher « › ».
- **Attendu :** une confirmation, puis un tournoi clôturé.
- **Observé :** la semaine change sans avertissement. Le tournoi reste « À venir », son tour suivant est jouable la semaine d'après, et une nouvelle inscription l'écrase sans donner les points acquis.

#### B06 — Points comptés deux fois pendant une semaine
- **Fichier :** `engine.js`, `rankingPoints` (borne `>=` à 364 jours)
- **Étapes :** gagner le même tournoi deux saisons de suite.
- **Observé :** Majeur : 2 000 points avant, **4 000** juste après, 2 000 la semaine suivante. Le rang passe de #17 à #9 puis revient à #17, mais le **record reste #9**. Contender 50 : record #135 pour un rang réel de #378.

#### B07 — Le stress pénalise le joueur sans jamais être affiché
- **Fichiers :** `app.js` (`completeMatch`), `engine.js` (`playerEdge`)
- **Observé :** une défaite ajoute 5, une victoire retire 3. Il ne baisse sinon que par le repos ou une action volontaire. Dans 4 carrières simulées, il passe de 20 à **90, 91, 100 et 100** en une seule saison. À 60, le joueur perd environ 6 points de victoire (61,9 % → 55,3 %).
- **Aucune page n'affiche cette valeur**, seule la qualité « Résistance au stress » apparaît. Combiné à B02, un match équilibré tombe à **40,1 %**, puis 37,0 % avec un stress de 100.

#### B08 — Le rang des recrues dépend des chiffres de leur identifiant
- **Fichier :** `engine.js`, `advanceWorldDay` (renouvellement des points)
- **Cause :** `opp-s4-n6` est lu comme « 46 » et reçoit les points d'un 47e mondial.
- **Observé en saison 15 :** 108 recrues de niveau moyen 47 ont un rang médian de **#138**. Les 246 recrues sans ce coup de pouce, de même niveau, sont autour de #371.

#### B09 — Wild cards incohérentes avec le classement
- **Fichiers :** `app.js` (`invitationCandidate`, `acceptInvitation`)
- **Observé :** un joueur #501 peut être invité en WTT 1000, 500 ou 250 alors que le texte annonce un « niveau proche ». Une seule victoire en WTT 1000 : **#501 → #262** et **+35 150 €**, contre 2 500 € de capital de départ. L'adversaire est de niveau 50.

#### B10 — Du repos possible en plein match et entre deux tours
- **Fichier :** `app.js`, `restDays`
- **Observé :** 6 jours passent alors qu'un match est en cours. Entre deux tours, l'énergie remonte de 66 à 100 en 2 jours, sans contrepartie.
- **Pourquoi c'est important :** l'énergie est le facteur dominant du jeu (§ 7). Celui qui connaît l'astuce joue à un autre jeu que les autres.

#### B11 — Soins de récupération illimités
- **Fichier :** `app.js`, `train`
- **Observé :** la qualité Récupération passe de 45 à 100 en une semaine, à 250 € la séance.

#### B12 — Mentions légales non remplies
- **Fichier :** `app.js`, `legalBlocks`
- **Observé en ligne :** « [Nom de l'éditeur] », « [Contact] » et un hébergeur inexact (« Grok Build / Cursor » alors que le site est sur GitHub Pages).

### P3

- **B13 — Interviews illimitées** (`app.js`, `pressAction`). 40 clics portent la popularité de 5 à 100 et l'offre de sponsor de 92 € à 126 € par semaine.
- **B14 — Compétition par équipes comptée comme titre individuel** (`app.js`, `finishTournamentRun`). L'Alliance Cup ajoute un titre et un trophée, pour 0 point.
- **B15 — Statistiques indoor toujours à zéro** (`engine.js`, `applyMatchResult`). Les matchs indoor sont rangés dans « Dur », alors que 28 tournois sont indoor et que la page affiche une ligne « Indoor ».
- **B16 — Deux champions pour un même tournoi** (`engine.js`, `advanceWorldDay`). Le joueur gagne, et la simulation désigne aussi un autre vainqueur, qui reçoit ses points.
- **B17 — Le joueur sert toujours en premier** (`engine.js`, `createMatch`, `server:0`). Aucun tirage au sort.
- **B18 — Contrastes insuffisants.** Options actives : texte jaune sur cyan, **1,2 à 1,6** pour 4,5 recommandés. Boutons d'entraînement blancs sur cyan : 1,5 à 2,7.

### P4

- **B19 — Mauvaise saison dans le journal** (`app.js`, `advanceWeek`) : la dernière semaine de la saison 1 est datée « S2 · S52 ».
- **B20 — « 4 matchs du circuit simulés »** alors qu'il s'agit de 4 tournois.
- **B21 — Texte :** « jeunes prospèrent arrivent » au lieu de « jeunes prospects arrivent ». « AMBRIANCE TENDUE » est aussi mal orthographié dans le code, mais ce message n'apparaît pas à l'écran.
- **B22 — Image de partage introuvable :** `/og.jpg` pointe vers la racine du domaine (erreur 404).
- **B23 — README dépassé :** il présente la V10.5.5 comme la dernière version et déconseille la publication.

## 6. Risques techniques

| ID | Risque | Niveau | Constat |
|---|---|---|---|
| R01 | Publication sans tests | P2 | Le workflow publie tout changement de `app/` sur `main` après un simple contrôle de présence |
| R02 | Aucun essai sur iPhone réel | P2 | Voir § 13 |
| R03 | Données effaçables par Safari | P2 | Le jeu ne garde ses copies que dans le navigateur ; l'export est la seule vraie protection |
| R04 | Nom « WTT » | P2 | C'est aussi le sigle de World Table Tennis ; à faire vérifier par un juriste |
| R05 | Retour à une version ≤ 10.5.6 impossible | P3 | Ces versions ne lisent pas les sauvegardes compactes ; données intactes, écran de création affiché |
| R06 | 3 alertes npm « high » | P3 | `linkedom`, utilisé par les tests ; non chargé par le jeu |
| R07 | Code très dense | P3 | Certaines lignes de `app.js` font plusieurs milliers de caractères ; `styles.css` : 1 917 lignes, 177 `!important` |
| R08 | Tests et fichiers de développement publiés | P4 | `tests/` et `package.json` accessibles en ligne ; aucune donnée personnelle trouvée |
| R09 | Énergie ou forme à 0 rechargée à 100 ou 50 | P4 | Vrai dans `migrateSaveData`, mais valeur 0 jamais atteinte dans les essais |
| R10 | `winChance` ne reflète pas le moteur | P4 | Écart de 8 à 12 points à niveaux proches ; fonction non utilisée à l'écran |
| R11 | Pas de politique CSP | P4 | Défense supplémentaire absente ; aucune faille trouvée |

## 7. Moteur

**Validité.** 72 000 matchs sur 4 surfaces, en 3 et 5 sets : aucun score impossible, aucun match sans fin (maximum 446 points), tie-breaks et service corrects.

**Le niveau compte.** Avec un adversaire reposé et de forme moyenne : 5 points d'écart donnent environ 81 % de victoires, 10 points 93 %, 20 points plus de 99 %.

**L'énergie domine.** À niveau égal :

| Énergie au départ | 100 | 75 | 50 | 25 | 8 |
|---|---|---|---|---|---|
| Victoires | 59 % | 44 % | 31 % | 24 % | 20 % |

Un match coûte 24 d'énergie. Il faut 6 victoires pour gagner un Futures : sans repos, la fin du tournoi se joue presque à vide.

**Progresser ne fait pas gagner davantage au début.** Le niveau des adversaires suit celui du joueur. Dans 10 carrières simulées (44 saisons), le niveau atteint 57 à 60 en quatre à six saisons, sans hausse durable des victoires : **0 titre, 0 finale enregistrée** (B01 empêche toutefois de compter celles des Contender), classement de fin de saison le plus souvent proche de #500. La même sonde en début de saison, forme et stress neutres, donne pourtant 23 à 39 % de chances de titre en Futures. L'écart vient surtout de B02, B07 et de l'énergie.

**Surfaces.** Presque sans effet pour un joueur polyvalent : 60 % sur dur, 59 % sur terre, 57 % sur gazon.

**Stratégies de préparation.** Effet très fort : de 27 % à 76 % de victoires selon le style adverse. Aucune ne domine partout, ce qui est sain. L'option par défaut « Équilibré » est faible contre 6 styles sur 7 (38 à 49 %).

**Service.** Tenue de service de 73 à 78 % et environ 10 % d'aces, plausibles. Les doubles fautes sont quasi absentes (0,1 à 0,4 % des points servis).

**Joueur.** Pas de retraite. Après 31 ans, seule la vitesse baisse, de 1 par saison.

## 8. Classements

- **Correct :** 501 rangs uniques chaque semaine dans toutes les carrières simulées, ordre stable en cas d'égalité, Race jamais supérieure au classement mondial, expiration annuelle effective.
- **À corriger :** B01 (points), B06 (double compte), B08 (recrues).
- **Longue durée :** les points restent répartis de façon crédible, mais ils finissent portés par des joueurs faibles (B03).
- **Champ des tournois :** il est choisi selon le niveau du joueur, pas selon le classement. Un joueur de niveau 55 classé #101 dispute un Majeur où le meilleur adversaire est #127 et où **aucun membre du top 10** n'est présent. C'est un choix de conception à trancher (A02), non un bug.
- **Carrières multiples :** le jeu gère une seule carrière par appareil. L'indépendance de plusieurs carrières simultanées est donc sans objet.

## 9. Sauvegardes

| Scénario | Résultat |
|---|---|
| Fichier principal tronqué, altéré, coupé ou absent (180 cas) | 180 récupérés, à jour |
| Arrêt brutal pendant une sauvegarde (14 cas) | 12 semaines conservées, 2 retours à la semaine précédente, 0 perte |
| Espace réduit, de 1,02 à 4 fois la taille de la carrière | sauvegarde réussie |
| Import avec HTML piégé | 16 pages saines, aucune injection |
| Fichiers absurdes (6) | tous refusés, carrière intacte |
| Deux onglets | conflit détecté, version récente protégée |

**Taille, dans une limite de 5 Mio :**

| Saisons | Matchs | Une copie | Total stocké |
|---|---|---|---|
| 1 | 82 | 215 k | 1,26 Mio |
| 10 | 782 | 324 k | 1,90 Mio |
| 20 | 1 551 | 445 k | 2,61 Mio |

La carrière de 30 saisons s'est terminée sans échec de sauvegarde et a été relue correctement ; sa taille finale n'a pas été relevée. Au rythme mesuré, elle approcherait 3,3 Mio (estimation).

**Non testé :** sauvegardes V4.4, qui utilisent une autre clé.

## 10. Interfaces

16 pages contrôlées à **375, 390 et 430 px**.

- **Bon :** aucun débordement, aucun texte « undefined » ou « NaN », aucun bouton de moins de 40 px, contenu jamais masqué par la barre du bas en fin de page.
- **À corriger :** contrastes (B18) ; petits textes de 9,3 px (« CLASSEMENT », étapes du circuit) ; boutons « +1 · 103 XP » dont le texte et le cadenas touchent les bords.
- **Pages très longues à 375 px :** Race 22 800 px, Rivalités 15 200, Statistiques 14 700, Historique 10 200.
- **Vocabulaire :** le même tour s'appelle « 16es » dans le tableau et « 2e tour » dans le résumé.
- **Noms :** toutes les recrues portent un numéro (« Sacha Perrin 6 »), ce qui casse l'immersion.

## 11. Matchs

Trois matchs observés dans Chromium, aux trois largeurs, en « Moments forts » et « Complet ».

| Contrôle | Résultat |
|---|---|
| Serveur affiché = serveur réel | 64 points, 0 erreur |
| Côté de service selon le score | 0 erreur |
| Téléportation des joueurs pendant l'échange | aucune |
| Messages superposés | jamais plus d'un |
| Fluidité | 60 images/s |

- **Durée :** 32 à 44 s en « Moments forts ». En « Complet ×3 », 37 points en 55 s, donc 3 à 4 minutes pour un match (estimation).
- **Causerie tactique :** sa disparition après le choix d'une tactique est normale et n'est pas comptée comme un défaut.
- **Réserve :** Chromium de bureau ; la fluidité d'un iPhone peut différer.

## 12. Performances

| Mesure | Résultat | Processeur ralenti 4× |
|---|---|---|
| Jeu prêt (carrière de 3 saisons) | 148 ms | 525 ms |
| Sauvegarde | 7,4 ms | 32 ms |
| Actualisation complète | 8,9 ms | 39 ms |
| Page Race (501 lignes) | 8,7 ms | 39 ms |
| Génération d'un match | 34 ms | 137 ms |
| Semaine suivante | 48 ms | 197 ms |
| Mémoire | 8,2 Mo | 14 Mo |

- **Téléchargement :** 13 fichiers, 586 Ko, depuis un serveur local (donc sans délai réseau).
- **Longue durée (Node) :** une semaine passe de 55 ms en saison 1 à 108 ms en saison 20.
- **Conclusion :** aucune optimisation n'est nécessaire aujourd'hui.

## 13. PWA et iPhone

- **Vérifié dans Chromium :** service worker, démarrage hors ligne, écran de secours si un fichier manque.
- **Vérifié en ligne :** la version publiée est identique à `main`.
- **Manques mineurs :** pas d'`id` ni de `scope` dans le manifeste.
- **Aucun test physique sur iPhone n'a été effectué.** Restent inconnus : installation sur l'écran d'accueil, zones sûres, son, reprise après mise en veille, mise à jour depuis une ancienne version, conservation des données par Safari.

## 14. Sécurité

- **Injection HTML :** aucune, y compris avec un fichier importé piégé.
- **Réseau :** aucun appel à un serveur externe observé ; aucun `fetch`, `eval` ni traceur dans les sources du jeu.
- **Secrets :** aucun trouvé dans la version actuelle du dépôt (l'historique Git n'a pas été fouillé).
- **Dépendances :** le jeu publié n'en charge aucune (R06 ne concerne que les tests).
- **Portée :** revue de code et essais ciblés, pas un test d'intrusion complet.
- **Triche :** les sauvegardes sont modifiables par le joueur. Sans gravité pour un jeu solo, à revoir en cas de classement en ligne.

## 15. Améliorations recommandées

Rien n'a été implémenté. Toute modification d'équilibre demande votre accord.

| ID | Proposition | Intérêt | Coût | Impact équilibre |
|---|---|---|---|---|
| A01 | Récupération officielle entre les tours, égale pour tous | Très fort | Faible | Fort |
| A02 | Champ des grands tournois fondé sur le classement réel | Très fort | Moyen | Très fort |
| A03 | Expliquer le résultat : énergie, stress, forme, tactique | Très fort | Faible | Aucun |
| A04 | Points à défendre dans le calendrier | Fort | Faible | Aucun |
| A05 | Fin de carrière : retraite, bilan, héritage | Fort | Moyen | Faible |
| A06 | Futurs champions parmi les recrues, avec vrais noms | Fort | Moyen | Fort |
| A07 | Surfaces plus marquées selon le style | Fort | Moyen | Fort |
| A08 | Rééquilibrer la stratégie « Équilibré » | Moyen | Faible | Fort |
| A09 | Doubles fautes plus réalistes | Moyen | Faible | Moyen |
| A10 | Listes longues chargées par étapes | Moyen | Faible | Aucun |
| A11 | Mêmes noms de tours partout | Moyen | Faible | Aucun |
| A12 | Rappel d'export régulier | Moyen | Faible | Aucun |

## 16. Tableau de priorité

| ID | Problème | Gravité | Preuve | Fichier | Correction proposée |
|---|---|---|---|---|---|
| B01 | Points et tours faux à 48 et 96 joueurs | P1 | Finale perdue : 2 pts ; 2e tour : 26 pts | `app.js`, `engine.js` | Exemptions au 1er tour (48 → 32, 96 → 64) et barème croissant |
| B02 | Forme adverse bloquée à 95 | P1 | 94,5 de moyenne en semaine 39 | `engine.js` | Faire revenir la forme vers une valeur moyenne |
| B03 | Circuit effondré après 20 saisons | P1 | Top 10 : 93 → 50, 3 graines | `engine.js` | Recrues de potentiels variés et courbe d'âge |
| B04 | Imprévus éteints pour toujours | P2 | 125 carrières sur 150 | `engine.js` | Délai compté en jours absolus |
| B05 | Tournoi abandonné sans avertir | P2 | Reproduit dans Chromium | `app.js` | Confirmation puis clôture du tournoi |
| B06 | Points comptés deux fois | P2 | 2 000 → 4 000 → 2 000 | `engine.js` | Exclure le 364e jour |
| B07 | Stress invisible et cumulatif | P2 | 20 → 90 à 100 en une saison | `app.js`, `engine.js` | L'afficher et le faire baisser chaque semaine |
| B08 | Rang des recrues lié à l'identifiant | P2 | 108 recrues de niveau 47 vers #138 | `engine.js` | Renouvellement fondé sur le niveau |
| B09 | Wild cards hors niveau | P2 | #501 → #262 en une victoire | `app.js` | Limiter aux catégories proches |
| B10 | Repos en match et entre les tours | P2 | Énergie 66 → 100 | `app.js` | Bloquer, avec A01 |
| B11 | Soins illimités | P2 | Récupération 45 → 100 | `app.js` | Une séance par semaine |
| B12 | Mentions légales vides | P2 | Visible en ligne | `app.js` | Renseigner éditeur, contact, hébergeur |
| B13 | Interviews illimitées | P3 | Popularité 5 → 100 | `app.js` | Une par semaine |
| B14 | Titre individuel par équipes | P3 | Alliance Cup : +1 titre | `app.js` | Compter à part |
| B15 | Indoor toujours à zéro | P3 | 28 tournois concernés | `engine.js` | Enregistrer la vraie surface |
| B16 | Deux champions par tournoi | P3 | Futures 15 Vienne | `engine.js` | Exclure le tournoi joué |
| B17 | Joueur toujours premier serveur | P3 | `server:0` | `engine.js` | Tirage au sort |
| B18 | Contrastes faibles | P3 | 1,2 à 2,7 | `styles.css` | Texte foncé sur cyan |
| B19 | Mauvaise saison au journal | P4 | « S2 · S52 » | `app.js` | Mémoriser la saison avant l'avance |
| B20 | Tournois appelés « matchs » | P4 | 4 tournois | `app.js`, `engine.js` | Corriger le texte |
| B21 | Fautes de texte | P4 | « prospèrent » | `engine.js`, `match-screen.js` | Corriger |
| B22 | Image de partage absente | P4 | Erreur 404 | `index.html` | Adresse complète |
| B23 | README dépassé | P4 | Cite la V10.5.5 | `README.md` | Mettre à jour |

## 17. Plan de correction proposé

Chaque lot : une branche, des tests ajoutés avant la correction, une PR, votre validation.

1. **Lot 1, sans décision d'équilibre :** B04, B05, B06, B14, B15, B19 à B23, et tests obligatoires avant publication (R01).
2. **Lot 2, tournois :** B01, B16. *À valider : exemptions et nouveau barème.*
3. **Lot 3, équilibre :** B02, B07, B10, B11, B13, B17, A01. *À corriger ensemble, puis mesurer ; les séparer donnerait des chiffres trompeurs.*
4. **Lot 4, longue durée :** B03, B08, B09, A02, A06. *À valider : structure du circuit et effet sur les carrières existantes.*
5. **Lot 5, commercialisation :** B12, B18, R04, essais iPhone.

**Attention aux carrières en cours :** les lots 2 à 4 changent leur difficulté. Il faudra décider si les corrections s'appliquent tout de suite ou à la saison suivante. Aucune sauvegarde ne doit être réinitialisée.

## 18. Tests restant à effectuer

- iPhone réel, Safari et application installée (liste au § 13).
- Conservation des données après plusieurs jours sans ouvrir le jeu.
- Sauvegardes V4.4.
- Lecteur d'écran, zoom du texte, rotation, tablette.
- Réseau mobile lent.
- Carrières menées par de vrais joueurs, avec staff et changements de plan.
- Match complet en 5 sets animé, au-delà des 3 matchs observés.
- Vérification juridique du nom « WTT » et des mentions légales.
