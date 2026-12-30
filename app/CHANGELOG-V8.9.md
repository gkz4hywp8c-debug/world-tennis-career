# Changelog — WORLD TENNIS CAREER V8.9

## Objectif

Améliorer les matchs et leur feedback sur iPhone, sans moteur 3D, en conservant toutes les fonctionnalités de V8.8 et la compatibilité des sauvegardes.

## Modifications

### Matchs et animation 2D
- Ajout d'une représentation de court SVG légère.
- Enregistrement pour chaque point du vainqueur, du type de résultat, du nombre de frappes et d'une trajectoire schématique.
- Animation de la balle via SVG `animateMotion`.
- Distinction visuelle des aces, fautes directes, coups gagnants et points remportés.
- Ajout d'une célébration de victoire après un match gagné.
- Ajout d'un mode de mouvement réduit respectant les préférences système.

### Décisions tactiques
- Choix avant chaque point du service ou du retour selon le serveur.
- Choix de construction de l'échange : croisé, long de ligne, centre, filet, slice ou amortie.
- Choix du risque : prudent, normal ou agressif.
- Transmission des choix au moteur probabiliste et sauvegarde des choix avec le match en cours.
- Conservation du plan général de match et de l'adaptation adverse aux répétitions.

### Points importants
- Détection des balles de break, balles de set, balles de match et tie-breaks.
- Bannière de pression avant les points décisifs.
- Les décisions tactiques restent disponibles pendant ces situations.

### Entre les matchs
- Ajout d'un choix hebdomadaire de préparation : repos, entraînement ciblé ou plan tactique.
- Le plan tactique automatique est choisi selon le profil de l'adversaire révélé après le tirage.
- Le choix de préparation est limité à une utilisation par semaine de carrière afin d'éviter les bonus répétables sans coût.

### Audio et vibrations
- Ajout de sons synthétiques courts avec Web Audio.
- Ajout d'un retour haptique via `navigator.vibrate()` lorsqu'il est supporté.
- Deux interrupteurs indépendants dans le Match Center.
- Les préférences sont enregistrées dans la sauvegarde.

### Compatibilité
- Migration V8.8 vers V8.9 : ajout des réglages son/vibration, des choix tactiques et des données de dernier point.
- Sauvegardes historiques conservées ; les nouvelles propriétés reçoivent des valeurs par défaut.
- Version harmonisée dans l'application, le HTML, le manifeste et le cache du service worker.

## Fichiers modifiés

- `src/engine.js`
- `src/app.js`
- `styles.css`
- `index.html`
- `manifest.webmanifest`
- `sw.js`
- `README.md`
- `tests/engine.test.mjs` (assertion de migration adaptée)
- `tests/mobile-experience.test.mjs` (attentes du guide et migration adaptées)
- `tests/team-contracts.test.mjs` (version/cache adaptés)
- `tests/match-feedback-v89.test.mjs` (nouveau fichier de tests)

## Non réalisé / limites assumées

- Aucun moteur 3D, conformément à la demande.
- Pas de physique de balle, animation de joueurs ou rendu de court 3D : l'animation 2D reste schématique et légère.
- Pas d'enregistrements audio réalistes : sons synthétiques courts uniquement.
- Les vibrations iOS dépendent du support navigateur de `navigator.vibrate()` ; iOS Safari peut ne pas exposer cette API.
- Aucun test tactile sur un iPhone réel n'a été effectué dans cet environnement. La validation manuelle sur téléphone reste nécessaire.
