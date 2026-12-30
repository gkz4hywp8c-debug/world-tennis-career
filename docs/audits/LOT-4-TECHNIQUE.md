# Lot 4 — Technique et finitions

Branche `fix/lot-4-technique`, partie de `fix/lot-3a-v10.5.7`. Rien n'est fusionné ni publié.

## Ce qui change

| Id | Problème | Correction | Fichiers |
|---|---|---|---|
| A11 | Un même tour s'appelait « 16es », « 2e tour » ou « Quarts » selon l'écran | Un seul nom partout : 1er tour, 2e tour, 3e tour, 8e de finale, quart de finale, demi-finale, finale | `app.js` |
| N1 | Les recrues portaient des noms numérotés (« Hugo Petit 2 ») | 3 600 noms possibles, jamais numérotés, jamais celui d'un joueur en activité ou d'un ancien rival. **Les joueurs déjà présents dans une carrière gardent leur nom** | `engine.js` |
| Départage | Le nom tranchait les égalités au classement | Rang précédent, puis identifiant | `engine.js` |
| N2 | Les tests GitHub ne tournaient que sur une ancienne branche | Ils tournent sur `fix/**`, `feat/**` et `audit/**`, sans droit de publication | `verify-v10.5.7.yml` |
| R08 | 141 fichiers prévus à la publication, dont les tests et les anciens rapports | 25 fichiers : le jeu seul. La publication s'arrête si un fichier du mode hors ligne manque | `deploy-v10.5.5.yml` |
| R11 | Aucune politique de sécurité | Seuls les fichiers du jeu peuvent s'exécuter | `index.html` |
| Menu « Plus » | « Nouvelle carrière » sortait de l'écran sur téléphone | Quatre boutons sur deux lignes, au-dessus de la barre du bas | `styles.css` |
| « Nouvelle carrière » | Un effacement refusé à moitié supprimait la carrière principale | Tout ou rien : si une copie résiste, tout est remis en place | `save-store.js`, `app.js` |
| L04 (partie) | Neuf qualités vendues en XP sans effet en match | Elles sont signalées. Rien n'est retiré. Correction de fond au lot 7 | `app.js` |
| N4 | Accessibilité jamais vérifiée | Tableau de score et liste de stratégies lisibles par un lecteur d'écran, défilement au clavier, onglets complets à l'horizontale | `match-screen.js`, `app.js`, `index.html`, `styles.css` |

## Constats

- **N3, sauvegardes V4.4 :** cette version utilisait un autre format et un autre emplacement. Le jeu actuel ne peut pas la convertir. Essai fait avec une vraie sauvegarde V4.4 : l'import est refusé, la carrière en cours et l'ancienne sauvegarde restent intactes.
- **R5, stockage :** avec 45 matchs par saison, toutes les copies occupent 1,54 Mio sur 5 après 30 saisons. Le test existant à 2 400 matchs reste sous 4 Mio. Aucune limite n'est nécessaire aujourd'hui. **Mesure refaite au lot 12** sur une carrière réelle de 30 saisons, environ 71 matchs par saison : 2,86 Mio.
- **N4, reste à faire :** l'ordre des titres et quelques repères de page ne suivent pas les bonnes pratiques (gravité modérée). Aucun problème critique ou sérieux ne reste dans le contrôle automatique. **Aucun essai avec un vrai lecteur d'écran ni un vrai iPhone.**

## Effet sur le sport

**Les matchs sont identiques :** 3 600 matchs joués avant et après donnent les mêmes scores et les mêmes points.

**Départage des égalités.** Le nom départageait les joueurs à égalité de points, et on compte environ 240 égalités sur 500 joueurs. Renommer les recrues aurait donc modifié les classements. Nouvelle règle : **celui qui était devant le reste, puis l'identifiant interne tranche.** Le nom ne compte plus, ni au classement mondial ni à la Race.

| Contrôle | Résultat |
|---|---|
| Tous les noms des recrues changés, 5 saisons, 3 graines | Classement identique. Avec l'ancienne règle, il changeait |
| 11 anciennes carrières (V9.0.3.3 à V10.5.5) recalculées à l'ouverture | Aucun rang déplacé |
| Recalcul répété et rechargement | Aucun rang déplacé |

Ensuite, les ex æquo se départagent autrement qu'avant, ce qui peut changer des inscriptions. Carrière de référence, saison 2 : #205 → #231, #25 → #24, #114 → #114, #22 → #23. Sur 5 saisons, le niveau moyen du Top 100 varie de 0,1 à 0,6 point et les points par rang restent proches.

## Tests adaptés

Trois tests fixaient les anciens noms ou l'ancien départage.

| Test | Pourquoi il échouait | Remplacement |
|---|---|---|
| B03, « mêmes noms » | Il exigeait les noms numérotés | Identifiants et âges toujours comparés ; un nom ne peut changer que s'il était numéroté |
| Classement V10.5.7 | Il exigeait le départage par le nom | Même comparaison complète avec la nouvelle règle, un cas de plus (recrues de même rang) et un contrôle de stabilité au recalcul |
| Progression du lot 2 | Égalités départagées autrement | **Référence inchangée**, vérifiée sur le moteur d'avant le lot 4, plus une nouvelle référence pour le moteur actuel |

Le verrou du moteur contient cinq nouveaux écarts : trois pour les noms, deux pour le départage.

## Reprises du contre-audit (CA-01 à CA-11)

| Défaut | Correction | Contrôle |
|---|---|---|
| CA-01, deux champions le 7e jour | Les résultats de la semaine attendent le choix du joueur, puis sont versés une seule fois | 6 cas : un seul champion ; rechargement sans perte |
| CA-02, adversaire exclu du circuit | Écarté seulement la semaine de son match contre le joueur | 0 tournoi en 10 semaines avant, 3 à 7 après |
| CA-03, énergie du repos | Le message donne les valeurs réelles, avant et après ; la page explique le gain quotidien | Comparé à la carrière |
| CA-04, points à défendre | Calcul au jour près, par périodes de sept jours | 37 relevés justes sur 90 avant, 90 sur 90 après |
| CA-05, écran de match illisible | Texte foncé sur boutons cyan ; textes d'au moins 11 px | Contraste calculé et vu dans Chromium |
| CA-06, adversaire dans deux tournois | Les joueurs affrontés cette semaine ne jouent pas ailleurs | Test sur 3 graines |
| CA-07, salaires de la semaine 52 | Datés de la semaine finie | Test par « semaine suivante » et par repos |
| CA-08, jauge « Frais » | « À votre niveau » à partir de 98 % seulement | Test |
| CA-09 et CA-10, tests trop faibles | Rebranchés sur le jeu actuel et sur ses montants | Tests renforcés |
| CA-11, éléments non surveillés | 5 tests ajoutés | Date d'export, voisins de Race, remplaçant aux WTT Finals, sauvegardes abîmées, contrastes |

**Effet sur le jeu :** aucun calcul de match ne change. CA-01, CA-02 et CA-06 corrigent qui joue et marque des points dans le circuit simulé.

**Tests adaptés, sans affaiblissement :**
- « A3 » décrivait l'ancien calcul par semaine entière. Il contrôle maintenant le calcul au jour près, comparé au moteur.
- Trois tests cherchent un texte exact dans le code. Ils exigent désormais aussi la date transmise.

**Restent notés, sans correction :** CA-12 (seulement si l'ancienne version est republiée), CA-13 (un match d'une carrière V10.0.4), date des frais de voyage (code jamais atteint).
