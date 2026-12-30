# Lot 4 — Technique et finitions

Branche `fix/lot-4-technique`, partie de `fix/lot-3a-v10.5.7`. Rien n'est fusionné ni publié.

## Ce qui change

| Id | Problème | Correction | Fichiers |
|---|---|---|---|
| A11 | Un même tour s'appelait « 16es », « 2e tour » ou « Quarts » selon l'écran | Un seul nom partout : 1er tour, 2e tour, 3e tour, 8e de finale, quart de finale, demi-finale, finale | `app.js` |
| N1 | Les recrues portaient des noms numérotés (« Hugo Petit 2 ») | 3 600 noms possibles, jamais numérotés, jamais celui d'un joueur en activité ou d'un ancien rival. **Les joueurs déjà présents dans une carrière gardent leur nom** | `engine.js` |
| N2 | Les tests GitHub ne tournaient que sur une ancienne branche | Ils tournent sur `fix/**`, `feat/**` et `audit/**`, sans droit de publication | `verify-v10.5.7.yml` |
| R08 | 141 fichiers prévus à la publication, dont les tests et les anciens rapports | 25 fichiers : le jeu seul. La publication s'arrête si un fichier du mode hors ligne manque | `deploy-v10.5.5.yml` |
| R11 | Aucune politique de sécurité | Seuls les fichiers du jeu peuvent s'exécuter | `index.html` |
| Menu « Plus » | « Nouvelle carrière » sortait de l'écran sur téléphone | Quatre boutons sur deux lignes, au-dessus de la barre du bas | `styles.css` |
| « Nouvelle carrière » | Un effacement refusé à moitié supprimait la carrière principale | Tout ou rien : si une copie résiste, tout est remis en place | `save-store.js`, `app.js` |
| L04 (partie) | Neuf qualités vendues en XP sans effet en match | Elles sont signalées. Rien n'est retiré. Correction de fond au lot 7 | `app.js` |
| N4 | Accessibilité jamais vérifiée | Tableau de score et liste de stratégies lisibles par un lecteur d'écran, défilement au clavier, onglets complets à l'horizontale | `match-screen.js`, `app.js`, `index.html`, `styles.css` |

## Constats

- **N3, sauvegardes V4.4 :** cette version utilisait un autre format et un autre emplacement. Le jeu actuel ne peut pas la convertir. Essai fait avec une vraie sauvegarde V4.4 : l'import est refusé, la carrière en cours et l'ancienne sauvegarde restent intactes.
- **R5, stockage :** avec 45 matchs par saison, toutes les copies occupent 1,54 Mio sur 5 après 30 saisons. Le test existant à 2 400 matchs reste sous 4 Mio. Aucune limite n'est nécessaire aujourd'hui.
- **N4, reste à faire :** l'ordre des titres et quelques repères de page ne suivent pas les bonnes pratiques (gravité modérée). Aucun problème critique ou sérieux ne reste dans le contrôle automatique. **Aucun essai avec un vrai lecteur d'écran ni un vrai iPhone.**

## Effet sur le sport

**Les matchs sont identiques :** 3 600 matchs joués avant et après donnent les mêmes scores et les mêmes points.

**Le classement change seulement en cas d'égalité de points**, car le nom départage les ex æquo. Sur la carrière de référence de deux saisons, un seul rang bouge : #206 au lieu de #205, à 161 points. Sur une longue carrière, ces égalités peuvent changer les inscriptions aux tournois, donc le détail des classements. Le niveau des recrues est le même qu'avant.

## Tests adaptés

Deux tests du lot 2 fixaient les anciens noms.

| Test | Pourquoi il échouait | Remplacement |
|---|---|---|
| B03, « mêmes noms » | Il exigeait les noms numérotés | Identifiants et âges toujours comparés ; un nom ne peut changer que s'il était numéroté |
| Progression du lot 2 | Une égalité départagée autrement | **Référence inchangée**, vérifiée sur le moteur d'avant le lot 4, plus une nouvelle référence pour le moteur actuel |

Le verrou du moteur contient trois nouveaux écarts, tous liés aux noms.
