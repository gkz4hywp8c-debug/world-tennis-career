# RAPPORT D’AUDIT INDÉPENDANT — World Tennis Career V10.5.2

Auditeur : Nova  
Date : 29 décembre 2026 (Europe/Paris)  
Cible : branche `cursor/fix-v1052-1b8e`, commit `87beada`  
Publication : aucune. `cursor/ui-nextgen-1b8e` reste à `98f19ab`. Le site live sert toujours V10.5.1 (`wtc-v1051-career-cache`).  
Copie intacte de V10.5.1 : tag `v10.5.1` et branche `backup/v10.5.1` = `98f19ab`.

## 1. Note technique indicative : 8,6 / 10

Les trois corrections demandées sont vérifiées en local, sur le serveur `http://127.0.0.1:8142` :

- Les sauvegardes avec statistiques absentes, nulles, vides ou partielles sont migrées avec tous les champs, y compris `bySurface`, `streak`, `bestStreak` et `prizeMoney`. Un match réel se termine sans TypeError, l’écran Statistiques s’affiche, et la console reste vide.
- Après un import valide, la carrière d’avant l’import reste dans `wtc-v60-career:preimport`, y compris après rechargement. Le bouton « Restaurer avant-import » la remet en place.
- `dayIndex = -1`, ainsi que `dayIndex` ou `season` absents ou nuls, sont acceptés puis ramenés à 0 ou 1. Les valeurs négatives autres que −1, de mauvais type ou hors limites sont rejetées. Une sauvegarde valide de secours n’est pas remplacée par une sauvegarde invalide.

Les tests automatisés passent : 301/301 trois fois, et 12/12 pour le test correctif. La simulation de saison à graine fixe est identique entre V10.5.1 et V10.5.2.

Retenues : aucun test sur iPhone physique. Si l’écriture de `:preimport` échoue pour cause de quota alors que l’écriture principale réussit, le code continue l’import avec un avertissement ; ce cas limite n’a pas été reproduit, car le quota simulé a aussi fait échouer `persist()` et l’import a été annulé. Le bouton de restauration est un ajout d’interface, limité à la correction demandée.

## 2. Bugs trouvés, corrigés, encore présents

### Trouvés (hérités de V10.5.1)
- `player.stats = {}` accepté sans recréer `bySurface`, d’où un risque de TypeError à la fin du match.
- Après un import valide, `persist()` réécrivait `:backup` avec la carrière importée.
- `dayIndex = -1` était accepté sans règle claire.

### Corrigés et vérifiés
- Migration complète des statistiques : absent, null, `{}` et partiel. Les valeurs partielles `played: 2`, `wins: 1` sont conservées, puis le match suivant passe à 3 matchs et 2 victoires.
- Restauration de la carrière d’avant import, après rechargement.
- Import invalide, import avec `dayIndex = -5`, et quota simulé : la carrière courante est conservée.
- `dayIndex = -1` migré vers 0.

### Encore présents
- Aucun bug bloquant constaté sur les scénarios demandés, en émulation.
- Risque résiduel documenté : échec d’écriture du seul slot `:preimport` alors que l’import aboutit. Non reproduit ici.
- iPhone physique : non réalisés.

## 3. Fichiers modifiés

Comparaison avec `/workspace/qa-v1051/suite`. Arbre `87beada` : 98 blobs, 98 SHA vérifiés, aucun fichier en trop.

| Fichier | Modification |
|---|---|
| `src/engine.js` | `ensurePlayerStats` et `DEFAULT_PLAYER_STATS` ; appel au début de `applyMatchResult` ; migration de `season`/`dayIndex` absents, nuls ou `dayIndex = -1` ; rejet des stats tableau ou primitives ; ligne `indoor` dans les stats par défaut ; version 10.5.2. Pas de changement de probabilités, points ou classement. |
| `src/app.js` | Clé `wtc-v60-career:preimport`, jamais écrite par `persist()` ; `applyImportedCareer` ; `restorePreImportCareer` ; version 10.5.2. |
| `index.html` | Version 10.5.2 et bouton « Restaurer avant-import ». |
| `manifest.webmanifest` | Version 10.5.2. |
| `sw.js` | Cache `wtc-v1052-career-cache`. |
| `README.md` | Passage à la documentation V10.5.2. |
| `CHANGELOG-V10.5.2.md`, `AUDIT-V10.5.2.md` | Ajoutés. |
| `tests/v1052-corrective.test.mjs` | Ajouté, 12 tests fonctionnels. |
| Autres `tests/*` | Mise à jour des assertions de version vers 10.5.2. |

Simulation à graine fixe, 104 semaines :
- Futures, attributs 56, 3 parties : sorties identiques.
- Montée, attributs 48, 2 parties : sorties identiques.

## 4. Commandes exactes et résultats

Depuis `/workspace/qa-v1052/suite`, avec `linkedom` disponible :

```bash
node --test tests/*.mjs
```

| Exécution | tests | pass | fail | skipped | duration_ms |
|---|---:|---:|---:|---:|---:|
| 1 | 301 | 301 | 0 | 0 | 9504.764439 |
| 2 | 301 | 301 | 0 | 0 | 9437.309035 |
| 3 | 301 | 301 | 0 | 0 | 9409.473365 |

```bash
node --test tests/v1052-corrective.test.mjs
```

Résultat : tests 12, pass 12, fail 0, skipped 0, duration_ms 362.542292.

### Contrôles navigateur, 390×844, et 390×664 pour les stats vides
- Stats absent, null, `{}`, partiel : chargement, match terminé, écran Statistiques, 0 erreur console. `{}` aussi vérifié en 390×664.
- Import valide : carrière « Avant » (2 375 €) remplacée par « Importé » (55 555 €). `:preimport` garde « Avant » après rechargement. Restauration puis rechargement : « Avant », 2 375 €.
- Import invalide et quota : carrière « Avant » conservée.
- Victoire puis défaite : historique +1 à chaque fois, vrai tour (« 1er tour », « 2e tour »).
- Double confirmation de Finir : historique 1, puis toujours 1 après rechargement.
- Rechargement en cours de match : même point (41), match reprenable.
- Hors ligne : 3/3, carrière conservée, cache `wtc-v1052-career-cache`.
- Migration vers 10.5.2 : V10.3.3, V10.4.0, V10.5.0 (y compris match bloqué) et V10.5.1. Nom, argent et historique conservés. Un match en cours a pu être terminé ensuite, sans erreur console.
- Régressions : boutons Match 3D, Moments forts, Causerie dans Options, verrou hebdomadaire, blessure bloquant l’entraînement, déplacement à 0 € bloqué depuis la France, écrans de résultat. 0 erreur console à 390×844, 390×664 et 1280×800.

## 5. iPhone

**non réalisés**

## 6. Verdict

**Prête à publier du point de vue de cet audit**, sous réserve de l’accord du propriétaire et d’un essai sur iPhone réel, qui n’a pas été fait. Rien n’a été publié, fusionné ni poussé. Le site live reste en V10.5.1.

## Livrables

- `/workspace/deliverables/world-tennis-career-v10.5.2.zip` — dossier racine `world-tennis-career-v10.5.2`, 98 fichiers, `testzip` = None
- `/workspace/deliverables/CHANGELOG-V10.5.2.md`
- `/workspace/deliverables/AUDIT-V10.5.2.md`
- `/workspace/deliverables/RAPPORT-AUDIT-NOVA-V10.5.2.md`
