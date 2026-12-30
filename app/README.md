# World Tennis Career V10.5.7

Simulation de carrière de tennis professionnel (PWA, français).

## Correctifs V10.5.7
Sauvegardes sous quota, imports transactionnels, validation profonde, protection entre onglets,
échappement HTML et écran de secours. Détail : CHANGELOG-V10.5.7.md.

Règles du jeu, probabilités et progression inchangées depuis la V10.5.3. Les seuls écarts de
`src/engine.js` sont ceux du lot 1, listés dans `tests/helpers/engine-lock.mjs` ; les tests refusent tout autre changement.

## Tests
Node.js 22.15+, linkedom, et Pillow (Python 3) pour les tests d'images.

    npm ci
    npm run test:v1057
    npm test
