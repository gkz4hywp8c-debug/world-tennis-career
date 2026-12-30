# V9.0.3.1 — mouvement de la balle et des joueurs

## Causes corrigées
- `src/point-animation.js` : la traînée était tracée du dernier contact ou rebond jusqu’à la balle (ligne « laser », avec un bout rond jaune au départ).
- Même fichier : les joueurs ne suivaient que 12 % de l’écart latéral de la balle ; raquette fixe dans `src/match-screen.js`.

## Changements
- Une balle, ombre brune au sol, hauteur visible, anneau de rebond blanc bref, traînée de 12 unités au plus (10 % du court).
- Trajectoire contact, rebond, contact sans changement de direction ; service en diagonale.
- Joueurs : préparation, course (42 unités/s au plus), replacement, poussière sur terre battue ; ombre qui les suit.
- Raquette en coup droit, revers, service, volée, selon la main du joueur.
- Durée de l’animation calculée selon les vitesses (un toucher sur le court la passe).
- Le nombre de frappes affiché est celui de l’animation (parfois ±1 par rapport au tirage du moteur).
- Version et cache passés en 9.0.3.1 (`tests/team-contracts.test.mjs` mis à jour pour ces chaînes).

## Inchangé
Moteur de probabilités (`src/engine.js`), court, interface.
