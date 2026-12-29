# WORLD TENNIS CAREER — V8.8

## Objectif

Refaire l'expérience mobile et réduire le temps entre la découverte du jeu et le premier match, sans ajouter de nouveau gros système de gameplay et sans supprimer les fonctionnalités existantes.

## Changements livrés

1. **Création du joueur** — un seul champ Nom complet, la nationalité et le style de jeu sont les trois choix de départ. L'année de naissance, la main, le revers, la taille et le poids sont déplacés dans un panneau « Personnalisation avancée » facultatif. Les valeurs par défaut restent cohérentes avec une carrière professionnelle.
2. **60 premières secondes** — après création, le jeu calcule le premier tournoi accessible, inscrit le joueur et ouvre directement le Match Center. Un guide bref présente l'objectif et les actions « Jouer le point », « Simuler le jeu » et « Simuler le match ». Le guide disparaît à la première action.
3. **Palmarès** — fusion des anciennes pages Palmarès & records et Palmarès historique. Les records, trophées et archives de saisons sont réunis. L'ancienne route `legacy` redirige vers `honors` pour compatibilité.
4. **Regroupement** — Équipe et Finances sont réunies dans une page, qui conserve les six contrats et le journal financier. Déplacements et récupération sont intégrés dans Préparation ; les anciennes routes `finance` et `travel` redirigent vers les pages fusionnées.
5. **Lisibilité et accessibilité** — taille de texte des petites mentions portée à 14 px minimum, contrôles principaux à 48 px minimum, cibles tactiles agrandies, focus visible, retour d'appui, et zoom par pincement explicitement autorisé.
6. **Six métiers du staff** — description des effets mesurables affichée sur chaque fiche : bonus d'attributs et effets hebdomadaires. L'agent augmente de 18 % les offres sponsor tant que son contrat est actif ; un contrat suspendu n'apporte plus de bonus.
7. **Compatibilité** — migration des sauvegardes V8.7 vers V8.8, initialisation des six postes du staff et désactivation du guide de première partie pour les carrières déjà existantes.
8. **Version PWA** — version HTML, application, manifeste, sauvegarde et cache de service worker harmonisés en V8.8.

## Fichiers modifiés

- `index.html` — création simplifiée, navigation regroupée, version visible et métadonnées.
- `src/app.js` — démarrage automatique du premier match, guide de première partie, routes de compatibilité, regroupement des pages et effets staff.
- `src/engine.js` — migration V8.8 et initialisation des postes staff pour les sauvegardes existantes.
- `styles.css` — tailles minimales, zoom, boutons tactiles et styles du guide.
- `manifest.webmanifest` — version V8.8.
- `sw.js` — cache V8.8.
- `README.md` — documentation actualisée.
- `tests/engine.test.mjs` — test de migration actualisé.
- `tests/team-contracts.test.mjs` — tests de navigation et de version actualisés.
- `tests/mobile-experience.test.mjs` — 9 tests couvrant les changements V8.8.

## Tests

- 43 tests existants conservés (avec assertions de migration/navigation/version adaptées à V8.8).
- 9 tests supplémentaires V8.8.
- Résultat final : **52/52 réussis**, 0 échec.
- `node --check src/app.js` et `node --check src/engine.js` : réussis.

## Non réalisé / limites

- Le délai réel « premier match en moins de 2 minutes » n'est pas certifié par un test automatisé : l'application ouvre maintenant directement le premier match, mais le temps réel doit être mesuré sur iPhone.
- Les retours tactiles sont des états visuels CSS ; aucun nouveau retour haptique ou audio n'a été ajouté dans cette version.
- La vérification visuelle sur un appareil iPhone physique n'a pas été réalisée dans cet environnement. Les tests automatisés et vérifications statiques ne peuvent pas garantir le rendu exact sur toutes les versions d'iOS Safari.
- Les déplacements ne deviennent pas un simulateur de voyage : l'affichage du pays, des semaines à l'étranger et les actions de récupération existantes sont simplement regroupés dans Préparation.
- Aucun système de gameplay majeur, multijoueur, graphisme 3D ou monétisation n'a été ajouté : hors périmètre V8.8.
