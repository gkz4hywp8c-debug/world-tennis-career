# Lot 3A — clarté : corrections

- **Branche :** `fix/lot-3a-v10.5.7`, créée depuis `fix/lot-2-v10.5.7` (`be50568`)
- **Date :** 30 décembre 2026
- **Périmètre :** affichage et explications. Le moteur `engine.js` n'a **pas une ligne modifiée**.
- **Aucune fusion, aucune PR, aucune publication.**

## 1. Résumé

| ID | Demande | Résultat |
|---|---|---|
| L05 | Énergie réelle sur l'accueil | **Fait** |
| L06 | Chronologie de la courbe | **Fait** |
| L08 | Objectif Top 100 qui se décoche | **Fait**, Top 10 aussi |
| L10 | Effets des interviews | **Fait**, effets inchangés |
| L11 | Effets du repos | **Fait**, effets inchangés |
| L14 | Contrastes et boutons d'XP | **Fait** |
| A1 | Carte « État du joueur » | **Fait** |
| A3 | Points à défendre | **Fait** |
| A6 | Longues listes | **Fait** |
| R1 | Stockage durable | **Étudié**, bouton volontaire ajouté |
| R2 | Rappels d'export | **Fait** |
| D6 | Liste des neuf qualités | **Présentée au § 6**, rien de supprimé |

**594 tests réussis, 0 échec :** les 573 précédents, non modifiés, et 21 nouveaux.

## 2. Ce que voit le joueur

### Accueil (L05, A1)
- Les chiffres clés sont le classement, les points, l'**énergie** et le solde.
- La carte **« État du joueur »** montre énergie, stress, confiance et forme : valeur, mot simple, effet en match et un conseil.
- La fatigue accumulée reste consultable dans « Comment ces valeurs évoluent », avec son vrai rôle : elle ne change pas un match, mais peut provoquer une blessure au-dessus de 78.

### Classement (L06, A3)
- La courbe montre les **26 dernières semaines dans l'ordre**. Une progression monte. Le rang de départ et le dernier relevé sont écrits dessous.
- **Points à défendre** sur quatre semaines, avec le total attendu sans nouveau résultat. Le même panneau figure au calendrier, sous les tournois.

### Objectifs (L08)
Le jeu regarde le **meilleur classement**, et non celui du jour. Un objectif atteint reste accompli.

### Repos et interviews (L10, L11)
- Repos : « +16% énergie · −12 fatigue · stress 64 → 55 ». La valeur annoncée est celle qui est appliquée.
- Préparations : l'effet est écrit sur les deux boutons.
- Interviews : popularité, image et stress sont écrits sur chaque bouton, puis confirmés après le choix.
- L'ancienne phrase « influence moral et image publique » était fausse : aucune interview ne modifie le moral. Elle est remplacée.

### Longues listes (A6)
Carrière de 30 saisons, largeur 390 px :

| Page | Avant | Après |
|---|---:|---:|
| Statistiques | 171 951 px | **2 744 px** |
| Rivalités | 79 844 px | **2 481 px** |
| Race | environ 22 700 px | **2 452 px** |
| Historique | environ 10 500 px | **4 906 px** |

Les 20 premières lignes s'affichent, puis « Afficher la suite ». La Race montre la tête, vos voisins et un bouton pour les 501 joueurs. **Aucune donnée n'est supprimée.**

### Lisibilité (L14)

| Élément | Contraste avant | Après |
|---|---:|---:|
| Boutons cyan | 1,46 | **au moins 4,5** |
| Options actives | 1,16 | **au moins 4,5** |
| Boutons bleu roi | 3,69 | **au moins 4,5** |
| Bouton d'XP verrouillé | 2,14 | **au moins 4,5** |
| Plus petit texte des pages | 9,3 px | **11 px ou plus** |

Le bouton d'XP est plus large, et le cadenas ne touche plus le bord. Le texte des boutons cyan est désormais foncé. C'est le seul changement visible de style ; les formes et les couleurs de fond restent, avec un bleu roi et un gris un peu plus sombres.

## 3. Stockage durable et export (R1, R2)

**Étude**
- WebKit limite à sept jours d'utilisation sans interaction la conservation des données d'un site ouvert dans Safari. Une application ajoutée à l'écran d'accueil a son propre compteur ([The Register, citant WebKit](https://www.theregister.com/2020/03/26/apple_relax_were_not_totally/)).
- Le navigateur accorde ou refuse la protection selon ses propres critères, dont l'ajout à l'écran d'accueil ([WebKit](https://webkit.org/?p=14403)).
- **Conclusion :** la protection aide, mais ne garantit rien. L'export reste la seule vraie sécurité.

**Ajouts**
- **Options > Protection de la carrière :** dernier export, état du stockage, bouton « Demander la protection ». Le jeu ne demande rien tout seul.
- **Rappel sur l'accueil :** après 12 semaines de jeu sans export, puis un an de jeu après le dernier. « Plus tard » le repousse de 8 semaines. Il ne bloque jamais le jeu.
- La date d'export est gardée dans une petite clé séparée, `wtc-export-note`. **Le format des sauvegardes ne change pas.**

**Limite :** le jeu sait que l'export a été demandé, pas que le fichier a bien été conservé.

## 4. Fichiers modifiés

| Fichier | Changement |
|---|---|
| `app/src/career-status.js` | Nouveau : calculs d'affichage, en lecture seule |
| `app/src/app.js` | Écrans et textes |
| `app/styles.css` | Un bloc « Lot 3A » en fin de fichier |
| `app/sw.js` | Nouveau fichier disponible hors ligne |
| `app/tests/lot3a-clarte.test.mjs` | 21 tests |

## 5. Vérifications

| Contrôle | Résultat |
|---|---|
| Tests précédents | 573 sur 573, aucun fichier de test existant modifié |
| Nouveaux tests | 21 sur 21 ; sur l'ancien écran, 15 échouent et 6 sont des garde-fous ou des tests de calcul |
| Avant/après, 4 carrières d'une saison (niveaux 48, 65, 80, 85) | 421 matchs : scores, rangs, points, primes, argent, stress et sauvegarde finale **identiques** |
| Probabilités | `engine.js` inchangé, matchs identiques point par point |
| Anciennes sauvegardes | 38 ouvertes, toutes les pages parcourues, 2 semaines jouées : **identiques** avant/après |
| Écrans 375, 390, 430 px | 14 pages : 0 débordement, 0 erreur JavaScript, 0 bouton sous 44 px, 0 texte coupé dans les boutons et les cartes |
| Chromium, gestes tactiles | Export, rappel, repos, interview, listes, conflit entre onglets, hors ligne : conformes |

Dans l'empreinte des sauvegardes, trois éléments sont mis à part : la date d'enregistrement, le journal et la préparation de la semaine. Le texte de la préparation Repos indique maintenant aussi le stress.

**Origine des 38 sauvegardes :** versions 9.0.3.3 à 10.5.5, un ancien format compact, des carrières simulées jusqu'à 30 saisons et une carrière réelle, lue en local et jamais publiée.

**Non testé :** iPhone réel et Safari. L'export depuis l'application installée sur iPhone est à vérifier en priorité.

## 6. D6 — les neuf qualités sans effet en match

| Qualité | Niveau de départ | Prix du prochain point | 10 points | Jusqu'à 70 |
|---|---:|---:|---:|---:|
| Smash | 42 | 103 XP | 1 074 XP | 3 444 XP |
| Toucher | 42 | 103 XP | 1 074 XP | 3 444 XP |
| Jeu au filet | 38 | 91 XP | 1 006 XP | 3 832 XP |
| Accélération | 47 | 103 XP | 1 184 XP | 2 929 XP |
| Explosivité | 45 | 103 XP | 1 140 XP | 3 135 XP |
| Résistance (durabilité) | 46 | 103 XP | 1 162 XP | 3 032 XP |
| Confiance (qualité) | 50 | 125 XP | 1 250 XP | 2 620 XP |
| Pression | 44 | 103 XP | 1 118 XP | 3 238 XP |
| Résistance au stress | 45 | 103 XP | 1 140 XP | 3 135 XP |

Le niveau de départ est celui d'un joueur sans bonus de style. La qualité « Confiance » est différente de la jauge de confiance, qui agit bien en match.

**Conséquences d'un remboursement**
- **Calcul incomplet :** le jeu ne garde que les **100 derniers achats**. Au-delà, le montant exact ne peut pas être retrouvé pour chaque qualité.
- **Difficulté :** l'XP rendue irait dans des qualités utiles. Le joueur deviendrait plus fort d'un coup.
- **Niveaux :** il faut choisir entre garder les points déjà achetés et les retirer. Les retirer serait vécu comme une perte.
- **Équipe :** le kiné, le préparateur physique et le préparateur mental donnent des bonus sur certaines de ces qualités.
- **Styles :** Polyvalent, Service-volée et Agressif y ont des bonus de départ, eux aussi sans effet.

| Option | Avantage | Inconvénient |
|---|---|---|
| **A. Prévenir sans rien changer** | Honnête, sans risque | Ne répare pas le problème |
| **B. Suspendre la vente et rembourser les achats connus** | Juste | Joueurs plus forts, calcul incomplet |
| **C. Donner un vrai effet à chaque qualité** | L'XP dépensée retrouve sa valeur, aucune sauvegarde à modifier | Change les probabilités, demande des simulations |

**Recommandation révisée : A maintenant, puis C après le lot 3B.** Cette étude montre que le remboursement que je conseillais dans l'audit ne peut pas être exact pour les longues carrières. **Rien n'a été modifié.**

## 7. Points à connaître

- **L09 devient visible.** Le stress étant affiché, un joueur à 0 le verra remonter à 17 après une victoire. La carte l'explique ; la correction reste prévue en 3B.
- **Stress élevé avec 100 % d'énergie et aucune fatigue :** le jeu refuse toujours le repos. Le conseil propose alors un préparateur mental. À traiter en 3B.
- **Numéro de version :** toujours 10.5.7. À augmenter avant toute publication.

## 8. Suite

Vos décisions D1 à D11 sont enregistrées. Avant le lot 3B, il reste à vous présenter le **barème complet de D7 avec ses simulations** : 19 meilleurs résultats et points du premier tour réduits.
