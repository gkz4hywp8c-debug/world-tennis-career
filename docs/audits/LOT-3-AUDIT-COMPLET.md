# Lot 3 — audit complet

- **Version auditée :** `fix/lot-2-v10.5.7` (`be50568`)
- **Branche d'audit :** `audit/lot-3-v10.5.7`. Elle contient ce rapport et les sondes ; aucun fichier de `app/` n'est modifié.
- **Date :** 30 décembre 2026
- **Sondes rejouables :** [`sondes-lot-3/`](sondes-lot-3/README.md)

> **Limite d'indépendance.** Une partie du code audité vient de l'auteur de cet audit. Chaque constat repose donc sur une mesure rejouable.

## 1. Résumé exécutif

**Le jeu est techniquement stable sur 30 saisons, mais la simulation de carrière n'est pas encore crédible.**

Quatre problèmes pèsent plus que tous les autres :

1. **La forme des adversaires reste bloquée à 95/100.** À niveau égal, le joueur passe de 60 % à 48 % de victoires.
2. **Le stress est invisible et ne redescend pas tout seul.** Un joueur qui dispute presque chaque semaine atteint 100/100 dès la 2e ou 3e saison. À 100, il perd 12 points de victoires sans pouvoir le savoir.
3. **Le classement récompense la participation, pas les victoires.** Un joueur de niveau 80 a fini 22e mondial avec 9 victoires et 49 défaites, en gagnant environ 550 000 € dans la saison.
4. **Neuf qualités vendues contre de l'XP ne servent à rien,** dont « Résistance au stress ».

**Point décisif : ces réglages doivent être corrigés ensemble.** Dans un essai, corriger la forme, le stress et la confiance sans toucher aux points a propulsé un joueur de niveau 60 au **18e rang mondial avec 19 victoires et 46 défaites**.

**Ce qui tient :** 30 saisons sans échec de sauvegarde, niveau du circuit stable, jeu utilisable hors ligne, aucune erreur JavaScript dans les écrans contrôlés.

| Type | Nombre |
|---|---:|
| Bugs confirmés | 14 (0 P0, 2 P1, 5 P2, 7 P3) |
| Défauts d'équilibre mesurés | 5 |
| Risques potentiels | 7 |
| Améliorations facultatives | 10 |
| Décisions à prendre | 11 |

## 2. Méthode

- **Carrières jouées dans la vraie application**, matchs résolus point par point : 12 carrières de 5 saisons, 3 de 30 saisons, 18 de 3 ou 4 saisons, plus 16 carrières d'essai pour les solutions. Niveaux 48 à 85.
- **Sensibilité :** 4 500 matchs par cas, sur trois graines, à niveaux égaux. Marge d'environ ±1,5 point. À égalité parfaite, le joueur gagne déjà 59,8 % : il a un léger avantage de base, dont la cause n'a pas été étudiée.
- **Circuit seul :** 10 et 5 saisons, deux graines.
- **Chromium :** écrans de match et de résultat en 375, 390 et 430 px ; pages lues sur captures à 390 px.
- **Solutions :** essayées dans des copies jetables, jamais dans le jeu.

**Limites**
- Le robot choisit toujours le tournoi le plus prestigieux, ne recrute pas de staff et ne change pas de plan en match. Ses résultats montrent des tendances, pas ce que fera un bon joueur.
- Deux rythmes ont été comparés : **intensif** (dès que l'énergie le permet) et **alterné** (une semaine sur deux, repos entre les deux).
- **Aucun test sur un iPhone réel ni dans Safari.**

**Gravité :** P0 carrière perdue ; P1 fonction majeure faussée ; P2 défaut important ; P3 gêne ; P4 détail.

## 3. Bugs confirmés

| ID | Problème | Gravité | Fichier | Complexité |
|---|---|---|---|---|
| L01 | Forme adverse bloquée à 95 | **P1** | `engine.js` | Faible |
| L02 | Stress invisible, sans récupération naturelle | **P1** | `app.js`, `engine.js` | Moyenne |
| L03 | Confiance qui ne se rétablit pas | P2 | `engine.js` | Faible |
| L04 | Neuf qualités sans effet, vendues en XP | P2 | `engine.js`, `app.js` | Moyenne |
| L05 | Fatigue affichée sans effet, énergie absente de l'accueil | P2 | `app.js` | Faible |
| L06 | Courbe de classement ancienne et inversée | P2 | `app.js` | Faible |
| L07 | Soins de récupération illimités | P2 | `app.js` | Faible |
| L08 | Objectif « Top 100 » qui se décoche | P3 | `app.js` | Faible |
| L09 | Stress de 0 qui remonte à 17 après une victoire | P3 | `app.js` | Faible |
| L10 | Interviews illimitées, effet sur le stress non dit | P3 | `app.js` | Faible |
| L11 | Le repos ne dit pas qu'il réduit le stress | P3 | `app.js` | Faible |
| L12 | Objectifs identiques à chaque saison | P3 | `engine.js` | Moyenne |
| L13 | Le joueur sert toujours en premier | P3 | `engine.js` | Faible |
| L14 | Contrastes faibles, boutons d'XP trop serrés | P3 | `styles.css` | Faible |

L01, L02, L07, L10, L13 et L14 étaient déjà signalés dans l'audit V10.5.7. Tous sauf L14 ont été remesurés ici ; pour L14, la feuille de styles n'a pas changé depuis.

### L01 — Forme des adversaires (P1)

**Cause :** `advanceWorldDay` ajoute 0,25 par jour dès que l'énergie dépasse 75. Elle dépasse presque toujours ce seuil, et une défaite ne retire que 0,6.

| Semaine | Forme médiane | Adversaires à 90 ou plus |
|---:|---:|---:|
| 0 | 54 | 0 % |
| 13 | 74 | 0 % |
| 26 | 94 | 66 % |
| 39 | 95 | 99 % |
| 260 | 95 | 94 % |
| 520 | 95 | 94 % |

Le joueur monte aussi : sa forme médiane atteint 83 à 92 en 5e saison, même avec un bilan très négatif. **La forme ne renseigne donc plus sur rien.**

### L02 — Stress (P1)

**Cause :** +5 par défaite, −3 par victoire, +4 de plus pour un match de plus de 180 points. Il ne baisse sinon que par une action volontaire ou un préparateur mental. Aucun écran ne montre sa valeur.

| Rythme | Stress médian ≥ 95, à partir de la saison 3 |
|---|---|
| Intensif | **118 saisons sur 120** |
| Alterné, avec repos | **0 saison sur 12** (médiane de 0 à 14) |

Le stress se maîtrise donc très bien, à condition de savoir qu'il existe. C'est ce qui rend son absence à l'écran si pénalisante.

| Stress | 20 | 40 | 60 | 80 | 100 |
|---|---:|---:|---:|---:|---:|
| Victoires à niveau égal | 59,8 % | 57,8 % | 55,5 % | 52,3 % | 47,6 % |

**Ce qui n'existe pas :** finales, grands tournois, classement et attentes n'ont aucun effet sur le stress. Pendant le match, « balle de break » et « balle de match » accélèrent l'élan et changent l'affichage, mais la qualité « Pression » n'intervient jamais.

### L03 — Confiance (P2)

- Elle ne bouge que par les matchs : +2,2 ou −2,8. Rien ne la ramène vers 50.
- En rythme intensif, elle finit à 20 ou moins dans **111 saisons sur 120** à partir de la 3e.
- Celle des adversaires reste fixée à 50 pour toute leur carrière.
- À 15, elle coûte 6 points de victoires.

**Effet boule de neige :** forme adverse à 95, confiance à 15, stress à 100 et 3 victoires sur 10 font passer de 59,8 % à **24,8 %** à niveau égal.

### L04 — Qualités sans effet (P2)

Portées de 55 à 90, sur 4 surfaces et 2 plans de jeu, ces qualités donnent des matchs **identiques point par point** : **smash, toucher, filet, accélération, explosivité, durabilité, confiance, pression, résistance au stress**.

- La récupération n'agit pas en match, mais elle recharge l'énergie entre les semaines.
- Chaque point coûte au moins 100 XP environ, soit une quatorzaine de matchs.
- Dans le staff, une partie des bonus porte sur ces mêmes qualités.

### L05 — Le joueur regarde le mauvais chiffre (P2)

- L'accueil affiche la **fatigue**. Portée de 0 à 100, elle ne change **aucun** résultat de match ; elle ne joue que sur le risque de blessure.
- L'**énergie**, facteur le plus puissant du jeu, n'est affichée que dans Entraînement.

| Énergie au départ | 100 | 76 | 52 | 28 |
|---|---:|---:|---:|---:|
| Victoires à niveau égal | 59,8 % | 43,6 % | 29,2 % | 23,5 % |

### L06 — Courbe de classement (P2)

**Cause :** l'historique est rangé du plus ancien au plus récent. Le code prend les 26 premières valeurs, puis les inverse.
**Effet :** la courbe montre les semaines les plus anciennes, à l'envers. Un joueur passé du 500e au 104e rang voit une courbe qui **descend**.

### Autres bugs

- **L07 :** 30 soins acceptés dans la même semaine. Récupération de 45 à 75, énergie à 100, pour 250 € chacun.
- **L08 :** l'objectif lit le rang du moment. 80e : « Accompli » ; retombé 140e : « À accomplir ».
- **L09 :** le code lit 0 comme « absent » et repart de 20. Même effet avec le repos : 0 devient 11.
- **L10 :** 20 interviews « Revanche » mènent le stress à 100 et la popularité à 85. Même la réponse « Humble » ajoute 2 de stress.
- **L11 :** le repos retire 9 de stress par jour, la préparation « Repos » en retire 3. Les boutons ne parlent que d'énergie et de fatigue.
- **L12 :** 12 victoires, 18 matchs, un titre : mêmes objectifs et mêmes primes en saison 1 et 20. La page annonce pourtant « des ambitions adaptées à votre progression ».
- **L13 :** premier serveur dans 20 matchs sur 20.

**Rappel hors lot 3 :** les mentions légales affichent toujours « [Nom de l'éditeur] » et « [Contact] ». À remplir avant toute commercialisation.

## 4. Défauts d'équilibre mesurés

Ce ne sont pas des erreurs de code, mais des réglages qui produisent des carrières peu crédibles.

### E1 — Les défaites d'entrée font le classement

Saison 5 d'un joueur de niveau 80, 18e mondial avec 20 victoires et 47 défaites :

| Résultat | Nombre | Points | Prime |
|---|---:|---:|---:|
| Défaite au 1er tour, WTT 250 | 10 | 300 | 52 000 € |
| Défaite au 1er tour, WTT 500 | 11 | 341 | 79 200 € |
| Défaite d'entrée, WTT 1000 | 8 | 200 | 110 000 € |

- Tous les tournois comptent : 46 résultats dans ce cas.
- Ne garder que les 19 meilleurs ferait passer ce joueur du 18e au 28e rang. **C'est utile, mais insuffisant** : il faut aussi réduire les points du 1er tour.

**Conséquence paradoxale au niveau 80, en saison 4 :** se ménager rapporte moins que s'épuiser.

| Rythme | Bilan | Rang |
|---|---|---|
| Intensif, sans repos | 9-49 et 20-48 | 22e et 18e |
| Alterné, avec repos | 53-23 et 51-22 | 101e et 60e |

### E2 — L'adversaire est toujours frais

Le joueur perd 24 d'énergie par match, avec presque aucune récupération entre les tours. Son adversaire repart entre 90 et 100 à chaque tour.

| Tour joué | 1 | 2 | 3 | 4 | 5 |
|---|---:|---:|---:|---:|---:|
| Énergie du joueur, rythme alterné | 100 | 76 | 52 | 28 | 8 |

Au niveau 48, le taux de victoire tombe d'environ 80 % au 1er match à 28 % au 2e. L'énergie n'est pas seule en cause : les adversaires y sont aussi plus forts. Le repos entre les tours aide, mais il faut penser à le faire.

### E3 — Aucun frein à jouer 47 semaines par an

En rythme intensif, le joueur n'est blessé que 0,6 semaine par saison. La fatigue ne limite donc pas le calendrier.

### E4 — Carrières très instables

Au niveau 73 et au même rythme, deux graines donnent en 3e saison le 23e et le 496e rang. Une fois les WTT 250 accessibles, les points de participation portent le joueur vers le Top 20. En dessous, il peut stagner près de la 500e place : au niveau 65, 29 saisons sur 30 finissent entre le 493e et le 501e rang.

### E5 — Surfaces presque neutres

Pour un joueur polyvalent : 59,8 % sur dur, 59,6 % sur terre, 58,7 % sur gazon. L'énergie restante varie peu : 79 sur terre, 83 sur gazon. Les styles et les stratégies créent plus d'écart.

## 5. Solutions essayées

Copies jetables, rythme intensif, deux graines. Résultats en saison 4.

| Variante | Niveau 60 : rang et bilan | Niveau 80 : rang et bilan |
|---|---|---|
| Jeu actuel | 497e 31-40 · 501e 25-44 | 22e 9-49 · 18e 20-48 |
| Forme seule | 449e 35-39 · 499e 30-41 | 18e 21-47 · 17e 24-46 |
| Stress et confiance seuls | 499e 29-40 · 397e 34-38 | 17e 29-44 · 18e 25-46 |
| **Les trois** | **18e 19-46 · 27e 28-42** | 19e 24-44 · 19e 28-45 |
| Les trois, coût d'un match divisé par deux | 15e 25-52 · 16e 27-52 | 17e 38-45 · 16e 40-47 |

**Lecture**
- La forme se règle bien : la médiane revient à 49 et 90 % du circuit reste entre 42 et 56.
- Le stress redescend vers 25 et reste dans une zone lisible.
- **Mais les joueurs moyens atteignent alors le Top 30 grâce aux points de participation.** Les points (E1) doivent donc changer dans le même lot.
- Aucune variante n'est prête à être intégrée. Elles servent à choisir la direction.

## 6. Analyse après match

**Aujourd'hui :** score, classement, points, écart jusqu'à la place suivante, gains, prochain adversaire. Rien n'explique la victoire ou la défaite.

| Information | Disponible aujourd'hui ? |
|---|---|
| Résultat, score, points, argent, classement | Oui |
| Énergie avant et après, usure en match | Oui |
| Stress, confiance, forme, avant et après | Oui, à relever avant le règlement |
| Tactique, plan, style adverse, surface | Oui |
| Points gagnés par chacun | Oui |
| Aces, doubles fautes, balles de break | **Non** : seuls les 14 derniers points sont gardés, il faut des compteurs |
| Durée du match | **Non** : aucune durée simulée. Seul le nombre de points est vrai |

**Expliquer sans inventer :** le moteur additionne déjà l'effet de chaque facteur sur chaque point. L'écran peut afficher ces valeurs exactes, triées par importance. Le hasard doit être dit franchement : « Vous étiez favori, l'adversaire a mieux joué les points importants » ne serait affiché que si les compteurs le prouvent.

**Exemple de présentation**

> **Match perdu · 4-6 4-6**
> Ce qui a pesé : énergie au départ 52 % (fort) · stress 88 (moyen) · votre plan contre son style (léger, en votre faveur)
> Énergie 52 → 28 · Stress 88 → 93 · Confiance 41 → 38
> Conseil : 1 jour de repos avant le prochain match.

**Sauvegarde :** garder le détail des 30 derniers matchs seulement. Pour tous les matchs, une carrière de 30 saisons en compterait plus de 2 000.

## 7. État mental : proposition d'écran

Une carte « État du joueur » sur l'accueil, à la place de la fatigue seule :

| Jauge | Libellé | Effet affiché |
|---|---|---|
| Énergie | Frais · Entamé · Épuisé | Facteur le plus important |
| Stress | Serein · Tendu · Sous pression | Ce qui l'a changé cette semaine |
| Confiance | Haute · Normale · Fragile | Derniers résultats |
| Forme | En hausse · Stable · En baisse | Tendance sur 4 semaines |

Une ligne de conseil indique l'action utile : repos, semaine sans tournoi ou préparateur mental. Aucun changement d'identité visuelle.

## 8. Calendrier et carrière

| Sujet | État | Proposition |
|---|---|---|
| Points à défendre | Calculés, jamais affichés | Afficher ceux des 4 prochaines semaines |
| Classement et Race | Cohérents depuis le lot 2 | Voir E1 |
| Objectifs | Fixes (L12) | Trois niveaux selon le rang |
| Choix des tournois | 3 proposés au plus, sans difficulté ni fatigue | Ajouter points, coût, état du joueur |
| Repos et blessures | Presque sans enjeu (E3) | Lier le risque à la charge réelle |
| Progression | Lente : niveau 48 → 55 en 30 saisons sans entraînement payant | À revoir après E1 et E2 |
| Déclin | Seule la vitesse baisse, d'un point par an après 31 ans | Déclin progressif |
| Palmarès, rivalités | Fiables | Mettre en avant les vraies rivalités : 939 adversaires listés après 30 saisons dans un cas |
| Saisons passées | Une ligne par saison | Bilan de fin de saison |
| Retraite, héritage | **Absents** : un joueur de la 30e saison a 47 ans | Nouvelle fonction |
| Meilleurs joueurs de l'histoire | Absents : un retraité disparaît | Garder une fiche courte des grands champions |

## 9. Interface sur iPhone (contrôlée dans Chromium)

**Bon :** aucune erreur JavaScript, aucun débordement sur les écrans de match et de résultat aux trois largeurs, zones tactiles d'au moins 44 px.

| Écran | Constat |
|---|---|
| Accueil | L'énergie et le stress manquent ; étapes du circuit en 9,3 px |
| Entraînement | Repos proposé deux fois |
| Fiche joueur | 26 qualités sans dire lesquelles comptent ; texte et cadenas du bouton d'XP touchent les bords |
| Classement | Courbe fausse (L06) |
| Calendrier | Grands boutons Repos et Entraînement sans détail de leur effet |
| Match | Clair ; un écran presque vide s'il n'y a pas de match |
| Résultat | Lisible, mais n'explique rien |
| Objectifs | Peu remplis et jamais renouvelés |
| Statistiques, Race, Rivalités | Beaucoup trop longs (§ 10) |

Priorités pour un rendu haut de gamme : comprendre son état d'un coup d'œil, un vrai bilan de match, un bilan de saison, puis des listes courtes.

## 10. Performance et PWA

Carrière de niveau 65, Chromium :

| Saisons | 5 | 10 | 20 | 30 | 30, processeur ÷ 4 |
|---|---:|---:|---:|---:|---:|
| Démarrage | 158 ms | 186 ms | 215 ms | 244 ms | 927 ms |
| Sauvegarde | 8 ms | 14 ms | 16 ms | 18 ms | 80 ms |
| Semaine suivante | 51 ms | 59 ms | 77 ms | 93 ms | 411 ms |
| Page Statistiques | 11 ms | 22 ms | 44 ms | 64 ms | 289 ms |
| Hauteur de cette page | 30 000 px | 59 000 px | 115 000 px | **172 000 px** | – |
| Mémoire | 8,7 Mo | 9,4 Mo | 10,5 Mo | 11,4 Mo | 11,5 Mo |
| Stockage | 1,57 Mio | 1,82 Mio | 2,26 Mio | 2,61 Mio | – |

- **Conclusion :** aucun ralentissement gênant sur 30 saisons. Seules les longues listes posent problème.
- **Stockage :** 2,9 Mio au plus après 30 saisons, sur une limite habituelle de 5 Mio.
- **Niveau du circuit :** moyenne du top 10 stable, entre 89 et 95.
- **Hors ligne :** démarrage, semaine jouée, sauvegarde et relecture réussis.
- **Compatibilité :** le code demande au moins Safari 15.4 d'après les fonctions utilisées. Non testé dans Safari.

## 11. Risques potentiels

Plausibles, sans dommage démontré.

| ID | Risque | Niveau | Parade |
|---|---|---|---|
| R1 | Safari peut effacer les données d'un site peu utilisé ; le jeu ne demande jamais le stockage durable | P2 | Le demander, et rappeler l'export |
| R2 | Toutes les copies sont dans le même navigateur | P2 | Rappel d'export chaque saison |
| R3 | Aucun essai sur iPhone réel | P2 | Liste d'essais existante à dérouler |
| R4 | Corrections d'équilibre appliquées à des carrières en cours | P2 | Voir décision D8 |
| R5 | Historique des matchs conservé sans limite | P3 | Archiver au-delà de 10 saisons si nécessaire |
| R6 | Version toujours 10.5.7 alors que le contenu a changé | P3 | L'augmenter avant publication, avec le cache |
| R7 | `app.js` très dense, avec des lignes de plusieurs milliers de caractères | P3 | Découper au fil des corrections |

## 12. Améliorations facultatives

| ID | Amélioration | Intérêt | Complexité | Équilibre | Sauvegarde |
|---|---|---|---|---|---|
| A1 | Carte « État du joueur » | Très fort | Faible | Aucun | Aucun |
| A2 | Bilan après match | Très fort | Moyenne | Aucun | Faible |
| A3 | Points à défendre | Fort | Faible | Aucun | Aucun |
| A4 | Bilan de fin de saison | Fort | Moyenne | Aucun | Faible |
| A5 | Objectifs adaptés au rang | Fort | Moyenne | Faible | Faible |
| A6 | Listes par étapes | Moyen | Faible | Aucun | Aucun |
| A7 | Records personnels enrichis | Moyen | Faible | Aucun | Aucun |
| A8 | Retraite et héritage | Fort | Élevée | Moyen | Moyen |
| A9 | Grands joueurs de l'histoire | Moyen | Moyenne | Aucun | Moyen |
| A10 | Surfaces plus marquées | Moyen | Moyenne | Fort | Aucun |

## 13. Solutions, régressions et sauvegardes

| Sujet | Solution proposée | Risque de régression | Effet sur l'équilibre | Effet sur les sauvegardes |
|---|---|---|---|---|
| L01 | Retour progressif vers 50, avec variations | Résultats du circuit déplacés | **Fort** | Aucun champ ; convergence en quelques semaines |
| L02 | Affichage, puis baisse naturelle vers 20 | Faible | Fort | Aucun champ |
| L03 | Retour progressif vers 50 | Faible | Moyen | Aucun champ |
| L04 | Selon D6 | Moyen si elles deviennent actives | Nul à fort | XP à rembourser éventuellement |
| L05, L06, L08 à L11 | Affichage et textes | Faible | Aucun, sauf L09 et L10, faible | Aucun |
| L07, L10 | Une fois par semaine | Faible | Moyen, faible | Un repère de semaine |
| L12 | Trois niveaux d'objectifs | Faible | Faible | Objectifs en cours conservés |
| L13 | Tirage au sort | Suite aléatoire décalée | Quasi nul attendu, à mesurer | Match en cours inchangé |
| E1 | Points du 1er tour réduits et 19 meilleurs résultats | **Moyen à fort** | **Très fort** | Points passés conservés, rang recalculé |
| E2 | Récupération entre les tours, égale pour tous | Moyen | **Fort** | Aucun champ |
| E3 | Risque de blessure lié à la charge | Moyen | Moyen | Aucun champ |

Toute correction du moteur fera échouer le verrou `engine-lock.mjs`. C'est voulu : chaque écart devra être inscrit et justifié, sans modifier les références existantes.

## 14. Plan de tests

Tous les essais utilisent des graines fixes. Une référence n'est jamais changée pour faire passer un test : une nouvelle est ajoutée, et l'ancienne reste rejouée sur l'ancien moteur.

| Domaine | Tests |
|---|---|
| Carrières | Niveaux 48, 60, 73, 80, 85 × 4 graines × 5 saisons ; 3 carrières de 30 saisons |
| Rythmes | Intensif, alterné, avec staff, avec stratégie adaptée |
| Forme et mental | Forme médiane entre 40 et 60 pendant 10 saisons ; stress sans blocage à 0 ou 100 ; confiance qui revient |
| Classement | Aucun joueur au bilan très négatif dans le Top 50 ; niveau et rang corrélés |
| Progression | Un niveau 60 ne reste pas à la 500e place ; un niveau 80 ne domine pas dès la 1re saison |
| Qualités | Chaque qualité vendue a un effet mesurable, ou n'est plus vendue |
| Surfaces et tournois | 4 surfaces, 10 catégories, 3 et 5 sets |
| Bilan de match | Chaque chiffre affiché est égal à celui du moteur |
| Sauvegardes | 23 anciennes carrières, tournoi en cours, import, restauration, 5 Mio |
| Onglets et PWA | Conflit, hors ligne, mise à jour depuis la version publiée |
| Longues carrières | Temps, mémoire et stockage aux saisons 10, 20 et 30 |
| iPhone réel | Installation, veille, son, zones sûres, conservation des données |

## 15. Ordre recommandé

| Étape | Contenu | Pourquoi cet ordre |
|---|---|---|
| **3A — Clarté** | L05, L06, L08 à L11, L14, affichage du stress, A1, A3, A6, R1, R2 | Presque sans effet sur l'équilibre, visible tout de suite |
| **3B — Équilibre** | L01, L02, L03, L07, L13, E1, E2, E3 | **À livrer ensemble** : séparés, ils faussent les carrières (§ 5) |
| **3C — Bilan de match** | A2 | Les explications doivent décrire le moteur définitif |
| **3D — Saison** | L04, L12, A4, A5, A7 | S'appuie sur un équilibre stable |
| **3E — Fin de carrière** | A8, A9, A10 | Le plus gros chantier |

## 16. Décisions à prendre

| ID | Question | Recommandation |
|---|---|---|
| D1 | Laisser la forme des adversaires varier autour de 50 ? | **Oui** |
| D2 | Afficher le stress et le faire baisser naturellement ? | **Oui aux deux** |
| D3 | Ajouter la pression des finales et des grands tournois ? | **Plus tard**, une fois l'équilibre stable |
| D4 | Ramener la confiance vers 50 avec le temps ? | **Oui**, celle des adversaires suivant leurs résultats |
| D5 | Récupération automatique entre les tours ? | **Oui**, avec la même règle pour les adversaires |
| D6 | Neuf qualités sans effet : les activer, les retirer de la vente ou rembourser ? | **Retirer de la vente et rembourser l'XP**, puis les activer une par une |
| D7 | Classement : 19 meilleurs résultats et moins de points au 1er tour ? | **Oui aux deux**, avec un barème chiffré soumis avant intégration |
| D8 | Appliquer l'équilibre tout de suite ou à la saison suivante ? | **À la saison suivante**, avec un message au joueur |
| D9 | Bilan de match : court ou détaillé ? | **Court, avec un bouton « Détail »** ; aucune durée affichée |
| D10 | Retraite : choix libre ou âge imposé ? | **Choix libre dès 32 ans**, sans jamais fermer une carrière existante |
| D11 | Primes du premier tour à revoir aussi ? | **Non pour l'instant** : vos barèmes viennent d'être validés ; à remesurer après D7 |

D1, D2 (baisse naturelle), D4, D5 et D7 changent la difficulté du jeu. **Aucune ne sera intégrée sans votre accord explicite.**
