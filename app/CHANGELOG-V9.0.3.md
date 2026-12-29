# V9.0.3 — Refonte de l'animation du point

Version corrective limitée au court et à la présentation de l'animation. Aucun nouvel écran ni fonctionnalité. Le moteur de probabilité et la résolution des points ne sont pas modifiés.

## Changements
- Trois phases visuelles : prêt, animation, résultat. Le score affiché est conservé pendant l'animation ; le résultat et le nouveau score apparaissent après la fin.
- Animation du court redessinée en vue du dessus, court plus large dans la carte et proportion verticale conservée.
- Surface visuelle liée à la surface du match : terre battue orange, dur bleu, gazon vert.
- Joueurs stylisés avec corps, tête, bras, raquette et ombre ; couleurs stables (lime et blanc).
- Balle jaune plus grande, ombre implicite par variation de taille, traînée courte et impact discret.
- Séquence déterministe construite à partir du serveur, de l'intention, de la cible, de la zone de service, du nombre de frappes et du type de point existant.
- Durée visuelle augmentée pour rendre les échanges suivables ; le service reste une séquence plus courte dans le nombre de frappes.
- Le contrôleur unique annule la boucle précédente, efface la traînée et masque la balle à l'annulation ou à la fin.

## Limites des données existantes
- Le moteur ne distingue pas toujours « service gagnant » d'un point gagné sur le service : le type visuel suit le `kind` effectivement fourni et n'invente pas de sous-catégorie.
- La trajectoire représente une chorégraphie visuelle déterministe. Elle ne modifie ni les probabilités, ni le score calculé, ni le résultat du moteur.
