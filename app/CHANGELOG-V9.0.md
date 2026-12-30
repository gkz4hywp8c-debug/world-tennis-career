# Changelog — V9.0 « Ta carrière se souvient »

## Périmètre

Trois fonctionnalités uniquement, dans les pages existantes Historique, Rivalités et Palmarès. Aucun nouvel onglet. Aucun changement dans `src/match-screen.js` ni dans le moteur de point.

## 1. Journal des moments marquants

- Enregistrement unique de la première victoire, de la première finale, du premier titre et de la première victoire contre un adversaire classé dans le Top 100.
- Enregistrement des entrées dans les Top 200, Top 100, Top 50 et Top 10 lorsque le classement franchit réellement le seuil.
- Enregistrement d'une finale gagnée après la perte du premier set.
- Tri du plus récent au plus ancien ; chaque entrée affiche un titre et son contexte disponible.
- État vide : « Tes moments marquants apparaîtront ici. »
- Les événements déjà présents dans les historiques sont reconstruits lorsque leur nature et leur contexte sont identifiables. Les finales anciennes non identifiées dans les sauvegardes précédentes ne sont pas inventées.

## 2. Rivalités vivantes

- Face-à-face calculé depuis les rencontres enregistrées : victoires, défaites, dernier score, surface et série actuelle.
- Rival officiel à partir de trois rencontres.
- Tri des rivaux officiels en premier, puis par nombre de rencontres.
- Une seule ligne de face-à-face affichée avant le premier point d'un match contre un adversaire déjà rencontré. Elle disparaît dès que le match commence.
- Reconstruction depuis l'historique de match lorsque les anciennes sauvegardes ne possèdent pas de tableau de rivalités.

## 3. Collection de trophées

- Chaque nouveau titre crée un seul trophée avec tournoi, niveau, saison, surface, adversaire de finale et score.
- Regroupement selon les niveaux de tournoi définis dans le jeu.
- Emplacements discrets « À conquérir » pour les niveaux sans titre.
- Les anciens trophées sont conservés. Les champs absents des anciennes sauvegardes, notamment adversaire et score de finale, restent absents.

## Fenêtre de fin de match

- Une seule ligne supplémentaire au maximum : le trophée est prioritaire sur les autres moments.
- Le prochain match n'est pas créé ni affiché avant l'action « Continuer ».
- Suppression du texte qui signalait des statistiques non suivies : aucune statistique absente n'est affichée.

## Compatibilité et limites de données

- Migration V8.9.3 vers V9.0 sans remise à zéro de carrière.
- Déduplication des moments, trophées et rencontres à chaque chargement.
- Les anciennes sauvegardes ne contiennent pas toujours le tour du match, le classement de l'adversaire ou les détails de finale. Ces moments ne sont reconstruits que si les champs nécessaires existent.
- Les compteurs d'aces, coups gagnants et fautes ne sont pas ajoutés : le moteur ne les suit pas encore.

## Écran Match

- `src/match-screen.js` est identique octet pour octet à la V8.9.3.
- Aucune ligne n'est ajoutée pendant les points. La ligne face-à-face n'est visible qu'avant le premier point.
