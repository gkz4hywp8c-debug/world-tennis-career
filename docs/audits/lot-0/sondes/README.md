# Sondes du contre-audit (lot 0)

Programmes écrits pour ce contre-audit. Ils ouvrent la vraie application (`src/app.js`) dans un faux navigateur, ou dans Chromium pour les fichiers `.cjs`. Ils ne modifient jamais le jeu.

## Préparer

    git clone <dépôt> main  && git -C main  checkout ccd2fab
    git clone <dépôt> lot3a && git -C lot3a checkout 35624bc     (idem lot1 dec52ee, lot2 be50568)
    (cd main/app && npm ci --ignore-scripts) ; (cd lot3a/app && npm ci --ignore-scripts)

`JEU` désigne le dossier `app` testé et `ANCIEN` celui de `main`. Le mot `x` occupe la première place des arguments.

| Programme | Ce qu'il mesure | Commande |
|---|---|---|
| `bugs.mjs` | B01 à B22, avant et après | `JEU=… node bugs.mjs x [B01 …]` |
| `double-champion.mjs` | Tournoi joué le 7e jour de la semaine (CA-01) | `JEU=… node double-champion.mjs` |
| `rival.mjs` | Dernier adversaire écarté du circuit (CA-02) | `JEU=… node rival.mjs` |
| `affichage.mjs` | Valeurs affichées contre valeurs réelles (CA-03, CA-04), courbe, interviews | `JEU=… node affichage.mjs` |
| `jauge.mjs` | Effet réel d'une énergie « Frais » (CA-08) | `JEU=… node jauge.mjs` |
| `ubiquite.mjs` | Adversaires battus qui jouent aussi ailleurs (CA-06) | voir note |
| `carriere.mjs` | Carrière complète avec comptabilité indépendante | `JEU=… node carriere.mjs x <graine> <niveau> <saisons> <repos 0, 1, 3 ou mix> <rang ou 0> [libre]` |
| `circuit.mjs` | Niveau du circuit, Race, WTT Finals | `JEU=… node circuit.mjs x <graine> <saisons>` |
| `probabilites.mjs` | Matchs identiques point par point | `A=… B=… N=3360 node probabilites.mjs` |
| `ouverts.mjs` | Points connus et laissés ouverts (L01 à L13) | `JEU=… node ouverts.mjs` |
| `fabrique.mjs`, `relire.mjs` | Carrières d'anciennes versions : fabrication, puis relecture | `JEU=<ancienne> node fabrique.mjs x <nom> 24 <dossier>` puis `JEU=… node relire.mjs x <dossier>` |
| `tournois-en-cours.mjs` | Tableaux de 48, 64 et 96 repris à chaque tour, allers-retours (CA-12) | `JEU=… ANCIEN=… node tournois-en-cours.mjs x <0 à 4, R0 ou R1>` |
| `qualifs.mjs` | Reprise en qualifications, abandons | `JEU=… ANCIEN=… node qualifs.mjs` |
| `sauvegardes.mjs`, `quota.mjs` | Double paiement, import, coupure, onglets, stockage plein | `JEU=… ANCIEN=… node sauvegardes.mjs` |
| `rappel.mjs` | Rappel d'export | `JEU=… node rappel.mjs` |
| `verrou.mjs` | Solidité du verrou du moteur | `JEU=… ANCIEN=… LOT1=… node verrou.mjs` |
| `mutations.py` | 66 corrections cassées une à une | `python3 mutations.py <lot3a/app> <dossier de travail> 0 1 [identifiants]` |
| `interface.cjs` | Pages, contrastes, mise à jour, hors ligne | `JEU=… ANCIEN=… SAUVEGARDE=… node interface.cjs pages` ou `maj` |
| `modale.cjs`, `v44.cjs` | Fenêtres de résultat ; import d'une carrière V4.4 | variables en tête de fichier |

**Notes**
- `ubiquite.mjs` demande une copie du jeu où une ligne est ajoutée dans `awardWorldEvent`, au début de la boucle : `(globalThis.__journal ||= []).push([ev.id, ordered[i].id, i]);`
- Les anciennes versions n'exposent pas leurs fonctions internes. Dans une copie, ajouter à la fin de leur `app.js` un objet `__testApi` (`state`, `match`, `currentOpponent`, `currentTournament`, `completeMatch`, `navigate`, `advanceWeek`, `enterTournament`, `notices` et, si elles existent, `startNextTournamentMatch`, `stopPointAnimation`, `clearAutoPoint`, `persist`).
- `verrou.mjs` et `mutations.py` ne concernent que le lot 3A.
- `resultats/` contient les sorties obtenues. Dans `bugs-*.txt`, les colonnes « finalistes » de B16 peuvent compter un champion de Futures 15, payé du même montant : seule la colonne « champions » fait foi.
