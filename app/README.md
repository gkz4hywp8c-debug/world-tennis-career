# World Tennis Career V10.5.7

Simulation de carrière de tennis professionnel (PWA, français).

## Correctifs V10.5.7
Sauvegardes sous quota, imports transactionnels, validation profonde, protection entre onglets,
échappement HTML et écran de secours. Détail : CHANGELOG-V10.5.7.md.

Règles du jeu, probabilités et progression inchangées : `src/engine.js` est identique à la V10.5.3
hors numéro de version (vérifié octet par octet par les tests).

## Tests
Node.js 22.15+, linkedom, et Pillow (Python 3) pour les tests d'images.

    npm ci
    npm run test:v1057
    npm test
