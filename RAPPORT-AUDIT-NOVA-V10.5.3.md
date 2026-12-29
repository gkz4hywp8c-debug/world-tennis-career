# RAPPORT D’AUDIT INDÉPENDANT — World Tennis Career V10.5.3

Auditeur : Nova  
Date : 29 décembre 2026 (Europe/Paris)  
Cible : branche `cursor/fix-v1053-1b8e`, commit `8d6ea23`  
Rien n’a été publié, fusionné ni poussé.

## 1. Note technique indicative : 7,6 / 10

Les deux corrections demandées fonctionnent dans le navigateur pour les cas réalistes :

- Un import valide écrit et vérifie `:preimport`, qui conserve la carrière d’avant l’import après rechargement, et la restauration fonctionne.
- Si l’écriture de `:preimport` est refusée, l’import est annulé, les 4 clés restent identiques octet par octet, et un message clair s’affiche.
- Si la relecture de `:preimport` est corrompue, même résultat : annulation, 4 clés identiques, ancienne copie de restauration conservée.
- « Nouvelle carrière » confirmée supprime les 4 clés, y compris `:preimport`. L’annulation ne supprime rien. Après rechargement, aucune ancienne carrière ne revient.

Retenues :
- Depuis une copie propre de l’archive, la procédure du README ne donne pas 309/309. Un test appelle `git show v10.5.2:src/engine.js` et échoue hors dépôt git : **308 réussis, 1 échec**, trois fois. Le test correctif : **7/8**.
- Si une écriture de `:preimport` réussit mais enregistre des données partielles, la restauration de l’ancienne copie `:preimport` repasse par la même écriture défectueuse. L’ancienne copie valide est alors remplacée par des données tronquées. L’import est bien annulé et la carrière courante reste intacte, mais la copie de restauration précédente est perdue.

Le moteur sportif n’a pas changé, hors tampon de version.

## 2. Bugs trouvés, corrigés, restants

### Corrigés et vérifiés
- V10.5.2 continuait l’import si l’écriture de `:preimport` échouait. En V10.5.3, l’import est annulé.
- « Nouvelle carrière » ne supprimait pas `:preimport`. En V10.5.3, les 4 clés sont supprimées après confirmation.

### Restants
- **Moyen, test non reproductible depuis l’archive.** `tests/v1053-corrective.test.mjs` ligne 262 exécute `git show v10.5.2:src/engine.js`. Dans `/workspace/qa-v1053/clean/world-tennis-career-v10.5.3`, extrait du zip, il n’y a pas de dépôt git : `fatal: not a git repository`. Le test démarre puis échoue. Les chiffres 309/309 de l’audit du dépôt ne sont donc pas reproductibles avec la procédure README sur l’archive.
- **Faible à moyen, données partielles.** Reproduction : carrière existante, `wtc-v60-career:preimport` contenant une autre carrière valide (« AncienPre »). Simuler `setItem` pour cette clé afin qu’il enregistre seulement les 40 premiers caractères. Importer une sauvegarde valide. L’import est annulé et la carrière courante ne change pas, mais `:preimport` devient le fragment tronqué, illisible. La copie précédente n’est pas rétablie.
- iPhone physique : non réalisés.

## 3. Fichiers modifiés

Comparaison avec `/workspace/qa-v1052/suite`.

| Fichier | Modification |
|---|---|
| `src/app.js` | Vérification de `:preimport` avant import ; annulation si échec ; `requestNewCareer` supprime les 4 clés après confirmation ; version 10.5.3. |
| `src/engine.js` | Uniquement `migrated.version='10.5.3'`. |
| `sw.js` | Cache `wtc-v1053-career-cache`. |
| `index.html`, `manifest.webmanifest` | Version 10.5.3. |
| `README.md` | Procédure `npm install` puis tests. |
| `package.json` | Scripts `test` et `test:v1053`. |
| `CHANGELOG-V10.5.3.md`, `AUDIT-V10.5.3.md` | Ajoutés. |
| `tests/v1053-corrective.test.mjs` | Ajouté. |
| `tests/helpers/progression-snapshot.mjs` | Ajouté. |
| Autres `tests/*.test.mjs` | Assertions de version vers 10.5.3. |

Simulation à graine fixe, identique à V10.5.2 :
- Futures, attributs 56, 3 parties.
- Montée, attributs 48, 2 parties.

## 4. Commandes de test et résultats

Copie propre : extraction de `world-tennis-career-v10.5.3.zip`, sans `node_modules`.

```bash
npm install
node --test tests/*.mjs
node --test tests/v1053-corrective.test.mjs
```

`npm install` : succès, 20 paquets.

| Commande | tests | pass | fail | skipped |
|---|---:|---:|---:|---:|
| `node --test tests/*.mjs` n°1 | 309 | 308 | 1 | 0 |
| `node --test tests/*.mjs` n°2 | 309 | 308 | 1 | 0 |
| `node --test tests/*.mjs` n°3 | 309 | 308 | 1 | 0 |
| `node --test tests/v1053-corrective.test.mjs` | 8 | 7 | 1 | 0 |

Échec commun : `engine game logic untouched vs V10.5.2 aside from version stamp`. Le test a démarré. Aucun test n’a été ignoré. La comparaison directe des fichiers montre que `src/engine.js` ne diffère que par la version.

### Navigateur local, port 8144, 390×844
- Import valide : `:preimport` garde « Avant » après rechargement ; restauration puis rechargement : « Avant », 2 375 €.
- Écriture de `:preimport` refusée : 4 clés identiques, carrière « Avant » conservée, message « Import annulé : impossible de sécuriser une copie de restauration… ».
- Relecture corrompue : 4 clés identiques, `:preimport` précédent « AncienPre » conservé, même message d’annulation.
- Écriture partielle silencieuse : import annulé, carrière courante intacte, mais `:preimport` précédent remplacé par un fragment.
- Nouvelle carrière confirmée : 4 clés supprimées, écran de création, toujours vides après rechargement. Le bouton de restauration n’est pas visible sur cet écran ; un clic forcé ne restaure rien.
- Annulation de « Nouvelle carrière » : les 4 clés restent identiques.
- Victoire puis défaite : historique 1 puis 2, inchangé après rechargement.
- Stats `{}` : migration complète, match terminé, 0 erreur.
- Hors ligne : V10.5.3, carrière conservée.
- Migration V10.5.1 et V10.5.2 vers 10.5.3 : nom et argent conservés.
- 0 erreur console sur le parcours des vues.

## 5. Conservation de V10.5.2

Tag `v10.5.2` et branche `backup/v10.5.2` = `87beada`. Les 98 blobs de cet arbre correspondent à `/workspace/qa-v1052/suite`, sans écart.

`cursor/ui-nextgen-1b8e` reste à `98f19ab`. Le site live sert toujours V10.5.1, cache `wtc-v1051-career-cache`.

Arbre `8d6ea23` : 102 blobs, 102 SHA vérifiés, dans `/workspace/qa-v1053/suite`.

## 6. iPhone

**non réalisés**

## 7. Verdict

**Pas encore prête à publier.** Les deux corrections passent dans les cas d’échec d’écriture et de relecture corrompue, et la nouvelle carrière efface bien `:preimport`. En revanche, la suite livrée échoue depuis l’archive faute de dépôt git, et une écriture partielle peut détruire une copie `:preimport` valide. À corriger avant publication. La version en ligne doit rester V10.5.1.

## Livrables

- `/workspace/deliverables/world-tennis-career-v10.5.3.zip` — racine `world-tennis-career-v10.5.3`, 102 fichiers, sans `node_modules`, `testzip` = None
- `/workspace/deliverables/CHANGELOG-V10.5.3.md`
- `/workspace/deliverables/AUDIT-V10.5.3.md`
- `/workspace/deliverables/RAPPORT-AUDIT-NOVA-V10.5.3.md`
