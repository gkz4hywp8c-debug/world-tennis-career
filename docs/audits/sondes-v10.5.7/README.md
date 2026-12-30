# Sondes de l'audit V10.5.7

Scripts de mesure de l'audit. Ils **ne modifient ni le jeu ni ses tests** et n'utilisent que des carrières fictives en mémoire.
Prérequis : `npm install` dans `app/`, Node 22. À lancer depuis ce dossier.

| Commande | Mesure | Constats |
|---|---|---|
| `node tableaux.mjs "WTT Contender 50"` | parcours complet d'un tournoi, tour par tour | B01 |
| `node forme.mjs` | dérive de forme des adversaires, effet du stress sur un match | B02, B07 |
| `node circuit.mjs 1 30` | circuit sur 30 saisons (graine 1) | B03 |
| `node imprevus.mjs` | extinction des imprévus sur 150 carrières | B04 |
| `node hypotheses.mjs` | abandon, repos, soins, interviews, coupe par équipes | B05, B10, B11, B13, B14 |
| `node classement.mjs` | fenêtre de 364 jours, champs des tournois, recrues | B06, B08, A02 |
| `node invitations.mjs` | wild cards, indoor, libellés, double champion | B09, B15, B16, B19, B20 |
| `node moteur.mjs 1500 1` | 36 000 matchs : validité des scores, service, surfaces | B17, § 7 |
| `node plans.mjs 1` (ou 2, 3) | plans, stratégies, énergie | § 7 |
| `node champ.mjs normal` (ou `frais`) | chances de titre selon le niveau | § 7 |
| `node carriere.mjs 1 4 actif 60000 auto-repos` | carrière jouée par un robot, stress de fin de saison | B07, § 7 |
| `node sauvegardes.mjs corrupt 1` (ou `coupure`, `quota`, `import`) | robustesse des sauvegardes | § 9 |

Le hasard n'est pas entièrement figé dans `carriere.mjs` : les ordres de grandeur se retrouvent, pas les valeurs exactes.
