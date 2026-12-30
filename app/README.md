# World Tennis Career V10.6.0

Simulation de carrière de tennis professionnel (PWA, français).

## Nouveautés V10.6.0
Bilans de match et de saison, objectifs selon le rang, retraite volontaire, tournois et circuit corrigés.
Détail : CHANGELOG-V10.6.0.md.

Règles du jeu et probabilités de match inchangées. Chaque écart de `src/engine.js` est listé dans
`tests/helpers/engine-lock.mjs` ; les tests refusent tout autre changement. Les nouvelles règles sportives
(`src/rules.js`) sont éteintes : `sportRules.active` vaut `false`.

## Tests
Node.js 22.15+, linkedom, et Pillow (Python 3) pour les tests d'images.

    npm ci
    npm run test:v1057
    npm test
