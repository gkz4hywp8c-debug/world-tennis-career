# Lot 6 — Équilibrage

Branche `feat/lot-6-hors-match`. **Toutes les règles sont écrites, testées et éteintes.** L'interrupteur est `sportRules.active` dans `src/rules.js`.

Éteint, le jeu est identique au moteur précédent, hasard compris : 24 tableaux, 6 matchs et 400 jours comparés.

| Étape | Aujourd'hui | Règle préparée | Points réglés |
|---|---|---|---|
| **6A** Tableaux | Adversaires choisis près de votre niveau, autres matchs presque à pile ou face | Adversaires selon la catégorie du tournoi, têtes de série réparties, vrais écarts de niveau | T1, T2, T3 |
| **6B** Accès | Tout est ouvert | Futures 15 et 25 fermés avant le 120e et le 80e rang ; Contender 50, 75 et 100 avant le 50e, le 35e et le 20e | T6 |
| **6C** Progression | Coût en XP presque constant, une seule qualité décline | XP bon marché au début, cher au sommet ; entraînement +2, +1 puis +0,5 ; déclin physique dès 30 ans, technique dès 34 ans | T8 |
| **6D** Condition | Forme adverse bloquée à 95, stress et confiance figés, seul le joueur se fatigue, soins et interviews illimités | Forme, stress et confiance reviennent à l'équilibre ; l'adversaire se fatigue aussi ; un soin et une interview par semaine ; repos possible si le stress est haut | L01, L02, L03, L07, L09, L10, T9, T10, T11 |
| **6E** Classement | Tous les résultats comptent, une défaite d'entrée rapporte beaucoup | 19 meilleurs résultats, barème S **expérimental** | T12, T13 |
| **6F** Passage | – | La saison en cours finit avec les anciennes règles, puis un message explique les nouvelles. Argent, qualités et points sont conservés | D8 |

**Déjà actif, car c'est de l'affichage :** le calendrier prévient quand il faut passer par les qualifications (T7).

**Non traité :**
- T4, les deux calculs du circuit restent séparés : les réunir changerait tout le circuit.
- T5, le soutien des adversaires est gardé : l'étude D7 montre que le réduire ne suffit pas.
- T14, l'argent : voir les risques ci-dessous.

## Avant et après

Réglage écrit dans le jeu, comparé au jeu actuel sur 30 saisons et 5 graines ([étude du lot 5](ETUDE-LOT-5-SPORT.md)) :

| | Jeu actuel | Nouvelles règles |
|---|---|---|
| Saisons de débutants dans le Top 100 avec un bilan négatif | 50 % | 0,5 % |
| Débutant bien géré : victoires-défaites par saison | 27-34 | 39-22 |
| Niveau 65 : rang aux saisons 5, 10, 20 et 30 | 27, 20, 29, 21 | 82, 68, 57, 80 |
| Niveau 85 : rang aux mêmes saisons | 25, 18, 19, 13 | 20, 13, 6, 43 |
| Niveau 85 : victoires-défaites par saison | 43-28 | 52-24 |

## Risques si vous allumez

- **Les bons joueurs gagnent plus de matchs** : 32 % de plus au niveau 80 et 22 % au niveau 85.
- **Les critères de l'étude ne sont pas tous remplis.** Je ne recommande pas d'activer ces règles en l'état.
- **L'argent devient encore plus abondant** : après 30 saisons, un joueur de niveau 85 a 84 M€ au lieu de 38 M€.
- **La fin de carrière est plus dure** : à 47 ans, un très bon joueur est redescendu entre le 20e et le 60e rang.
- **Moins de tournois en fin d'année** pour les 80 premiers : il en reste au moins 34 semaines sur 52.
- **Chute visible pour certaines carrières existantes** : un joueur de niveau 65 classé vers le 25e rang passerait vers le 115e en une saison.
- **Pas de retour simple** une fois une saison commencée avec les nouvelles règles.

**Tests :** `lot6-regles.test.mjs` (14).
