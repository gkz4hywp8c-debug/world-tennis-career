# WORLD TENNIS CAREER V8.9.3 — Épuration de l’écran Match

## Cause racine corrigée

- `src/app.js` : le délai de fin d’animation d’un point précédent pouvait agir sur le bouton d’un point suivant. Un ancien délai pouvait donc réactiver le bouton au mauvais moment, alors que le nouvel état était déjà rendu. Chaque animation possède maintenant un jeton unique ; un délai périmé ne peut plus modifier l’état courant.
- `src/match-screen.js` : le score, le court, la ligne de résultat et le bouton principal sont produits par un unique rendu HTML testable.
- `styles.css` : les règles Match avaient été ajoutées en couches successives et se contredisaient selon la taille de l’écran. Une dernière série de règles contradictoires rendait la hauteur et les états visuels instables. Le mode Match est maintenant verrouillé sur une seule zone et les transitions/animations d’interface y sont désactivées.
- `renderView()` continue de remplacer le contenu de Match en une seule opération. Le gabarit ne contient qu’un score, une ligne de résultat et un bouton principal.

## Épurations appliquées

- Suppression de la pastille de service, du contexte de profil adverse, de la ligne des points gagnés, des codes techniques, de l’avertissement d’anticipation permanent, des étiquettes des joueurs sur le court et des icônes de son/vibrations.
- Suppression des gros boutons Simuler ; les deux actions sont désormais de petits liens textuels sous le bouton principal.
- Suppression de la note expliquant les statistiques absentes du moteur, y compris du résumé de fin de match.
- Trois barres tactiques pleine largeur, sans étiquette latérale ni contour individuel.
- Score unique avec libellés Jeux et Points ; les colonnes de sets sont fixées par grille.
- Court élargi, trajectoire fine limitée aux dernières frappes, deux joueurs, filet et point d’impact. Seule la balle conserve un mouvement.
- Une seule ligne d’information : vide hors situation importante avant le point, résultat unique après le point.
- Palette limitée au bleu nuit, vert du court, blanc/gris ; lime réservé aux choix actifs et au bouton principal, rouge réservé aux points perdus et situations importantes.

## Moteur et sauvegardes

- Aucune modification de la logique de calcul des points, des attributs, de l’équilibrage ou de l’adaptation adverse.
- Les choix tactiques et les données de carrière sont conservés.
- Version de sauvegarde migrée vers `8.9.3` sans suppression des données antérieures.

## Limites de mesure

- Le test de 20 points vérifie le déroulement rapide du moteur et l’unicité structurelle des éléments rendus dans le gabarit Match à chaque point.
- Aucun essai tactile réel sur iPhone n’a été réalisé dans cet environnement. La validation visuelle finale sur appareil reste à effectuer.
