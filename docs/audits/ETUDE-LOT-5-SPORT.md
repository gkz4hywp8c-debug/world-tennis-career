# Lot 5 — Étude sportive

**Conclusion : aucune combinaison ne remplit les cinq critères fixés à l'avance. Je ne recommande donc pas d'activer les nouvelles règles en l'état.** Elles restent éteintes et rien ne change dans le jeu.

L'étude confirme pourtant de vrais défauts dans le jeu actuel. La décision vous revient : voir « Vos choix » à la fin.

## Méthode

- [Protocole et critères](ETUDE-LOT-5-PROTOCOLE.md) écrits avant les calculs et jamais modifiés.
- Exploration : 20 combinaisons, 11 profils, 2 graines, 12 saisons, soit 440 carrières.
- Confirmation : 5 combinaisons, 11 profils, 5 graines neuves (201 à 205), 30 saisons, soit 275 carrières sur le code réel des lots 4 à 11.
- Reprise d'une carrière existante : 5 saisons avec les règles actuelles, puis 7 avec les nouvelles, soit 45 carrières (graines 301 à 303).
- Données : `donnees-lot-5/`. Outils : `sondes-lot-5/`.

## Ce qui est démontré dans le jeu actuel

| Constat, sur 30 saisons | Mesure |
|---|---|
| Faux classement : débutant dans le Top 100 avec plus de défaites que de victoires | 219 saisons sur 435 (50 %) |
| Cas extrême : 10 victoires et 50 défaites par saison | Rang médian entre le 17e et le 26e |
| Un joueur de niveau 65 | 22 victoires, 33 défaites par saison, et pourtant 20e à 30e |
| Aucune limite de résultats comptés | Ce même cas extrême joue 50 tournois par an, tous comptés |

## Résultats de la confirmation

✔ rempli, ✘ non rempli.

| Critère | Jeu actuel | Adversaires R + accès L3 | R2 + L3 | **R2 + L3 + lot 7** (réglage écrit dans le jeu) | R2 + accès strict L |
|---|---|---|---|---|---|
| 1. Pas de faux classement | ✘ 50 % | ✘ 3,4 % | ✘ 2,1 % | ✘ 0,5 %, mais rang 84 pour le cas de référence | ✘ 1,4 % |
| 2. Rang conforme au niveau (80 et 85) | ✘ | ✔ | ✔ | ✔ | ✔ |
| 3. Petits tournois jamais avantageux | ✔ | ✘ | ✘ | ✘ | ✘ |
| 4. Victoires proches de l'attendu, hausse d'au plus 25 % | ✘ | ✘ +66 %, +47 % | ✘ +44 %, +28 % | ✘ +32 %, +22 % | ✘ +25 %, +26 % |
| 5. Circuit stable | ✔ | ✔ | ✔ | ✔ | ✔ |

Les deux pourcentages du critère 4 sont les hausses de victoires des niveaux 80 et 85.

Toutes les combinaisons contiennent le barème S (expérimental), la condition physique 3E et la progression P2. L'exploration donnait le critère 1 rempli pour trois d'entre elles : **les graines neuves et la durée de 30 saisons l'ont démenti.**

## Pourquoi les critères échouent encore

- **Petits tournois :** un joueur de niveau 65 qui s'y limite reste souvent mieux classé que le même joueur dans les grands : de 9 à 41 places aux saisons mesurées. Au niveau 85, ce défaut n'existe pas.
- **Victoires, explication probable :** des adversaires choisis selon la catégorie sont plus faibles dans les petits tournois qu'aujourd'hui, où ils sont toujours pris près de votre niveau.
- **Durcir encore les accès** règle mal le problème : le débutant bien géré n'atteint alors le Top 100 qu'entre les saisons 8 et 12.

## Objectif observé : le débutant bien géré

| | Top 100 | Top 10 |
|---|---|---|
| Souhaité | saisons 4 à 6 | saisons 8 à 12 |
| Jeu actuel | saisons 4 à 6 dans 4 carrières sur 5, saison 26 dans la cinquième | jamais en 30 saisons |
| Réglage écrit dans le jeu | saisons 5 à 6 | jamais en 30 saisons (meilleur rang médian : 20e) |

**Aucune combinaison confirmée ne donne le Top 10 entre les saisons 8 et 12.** Quelques essais avec une progression plus rapide (P1) l'ont donné en saison 12, mais ils échouent au critère 1.

## Si une carrière existante passait aux nouvelles règles

Même carrière, même hasard jusqu'à la saison 5. Trois graines par profil, réglage écrit dans le jeu (lot 7 compris).

| Profil | Rang, fin de saison 5 | Rang après une saison de nouvelles règles | Rang en saison 12 | Rang en saison 12 avec les règles actuelles |
|---|---|---|---|---|
| Débutant bien géré | 370, 411, 423 | 118, 118, 119 | 92, 65, 71 | 16, 20, 411 |
| Débutant moyen | 412, 348, 381 | 187, 249, 179 | 102, 86, 93 | 453, 17, 18 |
| **Niveau 65** | **30, 23, 29** | **119, 118, 112** | 79, 70, 60 | 21, 18, 21 |
| Niveau 80 | 22, 29, 26 | 44, 42, 43 | 16, 19, 17 | 20, 17, 16 |
| Niveau 85 | 19, 24, 23 | 21, 22, 24 | 16, 11, 10 | 17, 16, 18 |

**Attention :** un joueur de niveau 65 classé vers le 25e rang tomberait vers le 115e en une saison. Son classement actuel est artificiel, mais le propriétaire de la carrière verrait une forte chute. Aucune carrière n'a été perdue ni bloquée.

## Vos choix

1. **Garder les règles éteintes** (état livré). Les chances de gagner et la difficulté ne bougent pas. Le faux classement reste.
2. **Autoriser une nouvelle étude**, centrée sur le critère 3 (petits tournois) et le niveau 65. **C'est ce que je recommande.**
3. **Activer malgré les critères non remplis.** Le réglage écrit dans le jeu est le moins éloigné des critères. Je le déconseille avant l'étude du point 2.

## Limites

- Les carrières sont jouées par un robot. Un vrai joueur choisit mieux ou moins bien.
- 5 graines par cas : les grandes tendances sont sûres, pas les écarts de quelques places.
