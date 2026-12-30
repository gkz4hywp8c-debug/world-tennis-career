# Lot 8 — Bilan de match

Branche `feat/lot-8-bilan`. Rien n'est fusionné ni publié.

**Ce que voit le joueur.** Après chaque match : ce qui a joué pour lui, contre lui, un conseil, puis un bouton « Détail ». Le détail montre l'effet de chaque cause sur 100 points joués, les points gagnés au service et en retour, les aces, les doubles fautes et l'évolution de l'énergie, du stress, de la confiance et de la forme. Il reste consultable dans Statistiques, pour les 30 derniers matchs.

**Fichiers :** `engine.js` (compteurs), `match-report.js` (nouveau), `app.js`, `styles.css`, `sw.js`, `engine-lock.mjs`, `lot8-bilan.test.mjs`.

| Contrôle | Résultat |
|---|---|
| Causes affichées contre calcul du moteur, point par point, 1 000 matchs | Écart inférieur à 0,000000000001 |
| 1 000 matchs avec et sans compteurs | Identiques, hasard compris |
| Chiffres à l'écran contre compteurs, 1 000 matchs | Aucun écart |
| 2 400 matchs sur 30 saisons, trois copies | Moins de 3,5 Mio, relecture sans perte |
| Match commencé avant la mise à jour | Se termine normalement, bilan sur les points restants |

**Limite :** les causes expliquent la probabilité de gagner un point. Le hasard reste important : on peut perdre en étant favori, et le bilan le dit alors.
