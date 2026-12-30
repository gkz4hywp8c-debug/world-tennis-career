# WORLD TENNIS CAREER V9.0.1 — Correction de l’animation du point

Version corrective uniquement consacrée à l’animation et au court. Aucun changement de probabilité, de score ou de résultat du moteur.

## Cause corrigée
- L’ancien court utilisait une trajectoire SVG `animateMotion` construite à partir de coordonnées génériques, sans relier les frappes aux positions des joueurs.
- Le repère carré et l’absence d’orientation explicite permettaient des déplacements incohérents entre les deux camps.
- Le déplacement n’était pas piloté par un contrôleur unique capable d’annuler complètement un ancien point.

## Corrections
- Nouveau repère vertical de court, proche des proportions d’un court de simple.
- Le joueur reste toujours dans la moitié basse et l’adversaire dans la moitié haute, même lorsque le serveur change ou qu’un nouveau set/tie-break commence.
- Côté gauche/droite déterminé à partir du score du point ; le changement se fait au replacement entre deux points.
- Séquence visuelle calculée avant animation à partir du serveur, de l’intention, de la cible, du nombre de frappes et du résultat réel.
- Chaque frappe relie la raquette, le rebond et la raquette adverse ; les joueurs se déplacent vers la balle et reviennent partiellement.
- Défense, attaque et cible Filet influencent uniquement les positions visuelles.
- Service envoyé dans le carré opposé ; fins visuelles spécifiques pour ace, coup gagnant, faute dans le filet et faute provoquée.
- Joueur lime, adversaire blanc, balle jaune plus petite, traînée courte et impact discret.
- Un contrôleur unique annule les animations précédentes, annule les rappels obsolètes et masque la balle au passage ou à la fin.
- Les coordonnées sont bornées dans le court avec une marge. Les fautes et aces peuvent finir légèrement au-delà des lignes puis la balle disparaît.
- Le moteur ne change pas ses probabilités ni ses règles de résultat. Deux champs visuels (`server`, `courtSideX`) sont ajoutés à `lastPoint` pour conserver le contexte du point avant la mise à jour du score.

## Hors périmètre
- Aucun nouvel onglet ni aucune nouvelle fonctionnalité.
- Aucun changement des choix tactiques, de la mise en page, du score, des textes ou des actions de l’écran Match en dehors du court et de son animation.
- Aucun changement de probabilités ou d’équilibrage.
