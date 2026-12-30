# Lot 7 — Neuf qualités et premier serveur

Branche `feat/lot-7-qualites`. **Les deux règles sont éteintes : elles changent les chances de gagner et attendent votre accord.**

| Problème | Aujourd'hui | Règle préparée |
|---|---|---|
| L04 | Neuf qualités se paient en XP sans aucun effet en match | Chacune donne un petit avantage, comparé à la même qualité de l'adversaire : au plus ±0,2 point de niveau |
| L13 | Le joueur sert toujours le premier | Tirage au sort |

## Effets mesurés

21 600 matchs par ligne, joueur et adversaire de niveau 70 (`lot-12/sondes/qualites.mjs`).

| Situation | Victoires |
|---|---|
| Jeu actuel | 43,5 % |
| Premier serveur tiré au sort | 42,5 % (l'adversaire sert le premier dans 49,4 % des matchs) |
| Une seule des neuf qualités, de 55 à 90 | 43,0 % → 44,0 % |
| Les neuf ensemble, de 55 à 90 | 41,4 % → 48,9 % |
| Pour comparer : le coup droit seul, de 55 à 90 | 40,0 % → 49,3 % |

**Une** qualité apporte environ un point de victoires, soit un dixième du coup droit. Aucune ne domine.

**Conséquence pour une carrière existante :** un joueur de niveau 85 qui a laissé ces qualités à 45 perd moins de 1,8 point de niveau. Un joueur qui les a achetées en profite enfin.

**Tests :** `lot7-qualites.test.mjs` (5). Éteintes, le jeu est identique ; un match en cours garde son score et son serveur.
