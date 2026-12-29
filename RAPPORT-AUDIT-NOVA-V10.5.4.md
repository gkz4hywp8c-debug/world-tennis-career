# Rapport d’audit indépendant — World Tennis Career V10.5.4

**Auditeur :** Nova  
**Date :** 29 décembre 2026 (Europe/Paris)  
**Candidat :** branche `cursor/fix-v1054-1b8e`, commit `b61cfb2aca5059e33fa5d63934b356c6a228aafa`  
**Base conservée :** tag `v10.5.3` et `backup/v10.5.3` = `8d6ea231181a08a9225be14d74732b3eac7d0dbc`  
**En ligne :** V10.5.1, `cursor/ui-nextgen-1b8e` = `98f19ab23d5b61756da2d26d77c1ae8b8cad7231`, cache `wtc-v1051-career-cache`

Aucune publication, fusion ou poussée n’a été faite.

## Note : 8,4 / 10

La V10.5.4 corrige le défaut bloquant de la V10.5.3 : une troncature silencieuse de `:preimport` ne détruit plus la copie de restauration précédente. L’import est annulé, la carrière courante reste intacte, et l’ancienne copie reste restaurable après rechargement, via `:preimport-legacy`. La suite complète passe depuis le ZIP, sans dépôt Git : 322/322 trois fois, et 13/13 pour `test:v1054`. Le moteur sportif est inchangé hors tampon de version.

Points retirés :
- la clé `:preimport` elle-même peut encore être remplacée par un fragment de 40 caractères ; la copie valide survit seulement sur la clé legacy ;
- si `removeItem` échoue pendant « Nouvelle carrière », les clés principales sont déjà supprimées : le message est honnête, mais la carrière courante est perdue au rechargement, et `:preimport` reste ;
- à 375×667, le bouton « Nouvelle carrière » déborde à droite (bord droit à 416 px) et le libellé est coupé en « NOUVEL » ;
- un import annulé écrit `console.error` ; ce n’est pas une erreur de page, mais ce n’est pas zéro message console ;
- quand `localStorage` est totalement indisponible (lecture et écriture en exception), `:backup` et `:previous` ont été effacés pendant l’import annulé ; la carrière principale et `:preimport` sont restées, et les deux clés de secours sont revenues après rechargement.

## Bugs

### Corrigés par rapport à la V10.5.3
1. **Troncature de `:preimport` qui détruisait l’ancienne restauration.** En V10.5.3, le rollback réécrivait `:preimport` avec le même `setItem` défaillant, et l’ancienne copie valide devenait le fragment. En V10.5.4, la copie courante est d’abord écrite et vérifiée sur `:preimport-staging`, l’ancien `:preimport` est garé sur `:preimport-legacy`, puis la promotion est vérifiée. Repro navigateur : import annulé, carrière « Avant » conservée, ancien `:preimport` « AncienPre » présent sur `:preimport-legacy` après rechargement, restauration réussie vers AncienPre.
2. **Test dépendant de Git.** `tests/v1053-corrective.test.mjs` appelait `git show`. Le ZIP sans `.git` donne maintenant 322/322. La comparaison moteur utilise `tests/fixtures/engine-logic-v1053.*`.
3. **Échec de suppression en nouvelle carrière.** Un message explicite est affiché : « Impossible d’effacer complètement l’ancienne carrière (stockage). Des données locales peuvent rester. » L’application ne prétend pas que tout a été effacé.

### Constat sur « Nouvelle carrière » et `:preimport`
La mission indique que « Nouvelle carrière » ne supprimait pas `wtc-v60-career:preimport`. Comme lors de l’audit V10.5.3, la confirmation supprime bien les anciennes clés, y compris `:preimport`, ainsi que staging et legacy. L’annulation ne supprime rien. Après confirmation et rechargement, aucune ancienne carrière n’est revenue ; la tentative de restauration n’a rien réinjecté.

### Restants
1. **`:preimport` tronqué après l’échec de promotion.** Dans le repro 40 caractères, `:preimport` devient `{"version":"10.5.4","set` (40 caractères, illisible) et le reste après rechargement. La copie valide est sur `:preimport-legacy`, et la restauration l’utilise parce que `readPreImportRaw` ignore un `:preimport` invalide. L’exigence « ne jamais remplacer une sauvegarde `:preimport` valide par une sauvegarde partielle » n’est donc pas tenue à la lettre sur cette clé, même si la restauration reste possible.
2. **Échec partiel de « Nouvelle carrière ».** Avec `removeItem` en exception sur les clés preimport : store, backup et previous sont supprimés ; `:preimport` reste. L’écran de match reste affiché. Après rechargement, l’écran de création s’affiche et la carrière courante n’est plus chargeable. Le message est honnête, l’état n’est pas sûr.
3. **Bouton « Nouvelle carrière » coupé à 375×667.** Préexistant : `styles.css` est identique à la V10.5.3. Le bouton va de x=324 à x=416.
4. **Stockage indisponible.** Import annulé, carrière courante conservée, `:preimport` conservé et restaurable. `:backup` et `:previous` étaient nuls juste après l’échec, puis rétablis au rechargement.

## Fichiers modifiés par rapport à `/workspace/qa-v1053/suite`

Modifiés :
- `.gitignore` — le lockfile n’est plus ignoré
- `README.md` — version, commandes `npm ci`
- `index.html` — version 10.5.4
- `manifest.webmanifest` — version 10.5.4
- `package.json` — script `test:v1054`
- `src/app.js` — staging/legacy, promotion vérifiée, nettoyage des 6 clés, message d’échec de suppression, `SAVE_VERSION` 10.5.4
- `src/engine.js` — uniquement `migrated.version='10.5.4'`
- `sw.js` — cache `wtc-v1054-career-cache`
- tests, surtout marqueurs de version : `career-fixes-v904`, `career-fixes-v990`, `career-memory-v90`, `complete-match-e2e`, `engine`, `graphics-icons-v950`, `helpers/progression-snapshot.mjs`, `iphone-match-v940`, `match-concept3-v930`, `match-feedback-v89`, `match-max-v920`, `match-polish-v970`, `match-sync-v980`, `match-v1000` à `match-v1004`, `match-v1010`, `match-v1020`, `mobile-experience`, `score-break-v960`, `team-contracts`, `ui-nextgen-v910`, `v1050-career`, `v1051-stability`, `v1052-corrective`, `v1053-corrective` (aussi aligné sur staging et fixture sans Git), `visual-v1030`, `visual-v1031`, `visual-v1032`

Ajoutés :
- `AUDIT-V10.5.4.md`, `CHANGELOG-V10.5.4.md`, `TEST-CHECKLIST-V10.5.4.md`
- `package-lock.json`
- `tests/fixtures/engine-logic-v1053.stripped.js`, `tests/fixtures/engine-logic-v1053.sha256`
- `tests/v1054-corrective.test.mjs`

Aucun fichier supprimé. `styles.css` inchangé.

## Non-régression sportive

- `src/engine.js` V10.5.3 et V10.5.4, après neutralisation du tampon `migrated.version`, sont identiques. La fixture livrée est identique aux deux, SHA-256 `493933763f7e8d45df8f06eb064d76ebe983930d2ebdca85a74ab4bec84ee0ad`.
- Simulation à graine fixe, 3 parties, attribut 56, modes futures et climb, 104 semaines : sorties identiques entre V10.5.3 et V10.5.4 (`sim-1053-*-rerun.txt` vs `sim-1054-*.txt`).
- Probabilités, classements, points et progression : aucune différence détectée.

## Commandes et résultats

Arbre téléchargé via cursor-origin à `b61cfb2` : 109 blobs, 109 SHA de blob vérifiés, aucun fichier en trop. Placé dans `/workspace/qa-v1054/suite`.

Références :
- `v10.5.3` = `8d6ea23`, `backup/v10.5.3` = `8d6ea23`
- les 102 blobs de `8d6ea23` correspondent à `/workspace/qa-v1053/suite`, sans écart ni fichier en trop
- `cursor/ui-nextgen-1b8e` = `98f19ab`
- site en ligne : titre V10.5.1, `sw.js` = `wtc-v1051-career-cache`

ZIP : `/workspace/deliverables/world-tennis-career-v10.5.4.zip`, dossier racine `world-tennis-career-v10.5.4`, 109 fichiers, sans `node_modules` ni `.git`, `testzip` OK, contenu identique à `suite/`.

Extraction propre : `/workspace/qa-v1054/clean/world-tennis-career-v10.5.4`, sans `.git`.

```bash
npm ci && npm test
npm run test:v1054
```

| Commande | tests | pass | fail | skipped | cancelled | non exécutés |
|---|---:|---:|---:|---:|---:|---:|
| `npm test` n°1 | 322 | 322 | 0 | 0 | 0 | 0 |
| `npm test` n°2 | 322 | 322 | 0 | 0 | 0 | 0 |
| `npm test` n°3 | 322 | 322 | 0 | 0 | 0 | 0 |
| `npm run test:v1054` | 13 | 13 | 0 | 0 | 0 | 0 |

Les chiffres annoncés par Grok Build (322/322 ×3 et 13/13) sont confirmés.

## Tests navigateur

Serveur local `http://127.0.0.1:8154`, extraction propre du ZIP. Viewport 390×844, plus 375×667 pour l’interface. Chrome via Playwright, émulation iPhone 12. Ce ne sont pas des appareils réels.

| Scénario | Résultat |
|---|---|
| Import valide, pré-copie réussie, rechargement, restauration | OK. Import appliqué (« Importé »). `:preimport` garde « Avant ». Après rechargement, restauration de « Avant », conservée après un second rechargement. Aucun log. |
| `:preimport` valide, puis `setItem` tronque seulement `:preimport` à 40 caractères sans exception, puis import valide | Import annulé, message clair. Carrière courante identique. `:preimport` devient le fragment de 40 caractères. L’ancienne copie « AncienPre » est sur `:preimport-legacy`, survit au rechargement, et la restauration ramène AncienPre. Les 4 clés ne sont pas toutes identiques, à cause de `:preimport`. `console.error` du message d’annulation. |
| `setItem` en exception sur les clés preimport, et échec limité au staging | Import annulé. Les 6 clés identiques. Ancien `:preimport` restaurable après rechargement. |
| Relecture corrompue du staging, et relecture corrompue de la promotion `:preimport` | Import annulé. Carrière courante intacte. Sur la corruption de promotion, `:preimport` reste « AncienPre » ; une copie legacy identique est ajoutée. Restauration OK après rechargement. |
| Quota : toute écriture lève QuotaExceededError | Import annulé. Les 6 clés identiques. Restauration de l’ancien `:preimport` OK. |
| localStorage indisponible : getItem et setItem lèvent SecurityError | Import annulé. Carrière principale et `:preimport` conservés. `:backup` et `:previous` nuls juste après, revenus après rechargement. Restauration OK. |
| Nouvelle carrière confirmée | Les 6 clés supprimées, écran de création. Après rechargement, toujours vides. Restauration sans effet. |
| Nouvelle carrière annulée | Les 6 clés identiques. |
| `removeItem` en échec sur les clés preimport | Message honnête affiché. Store, backup et previous déjà supprimés ; `:preimport` conservé. Après rechargement, écran de création, carrière courante perdue. |
| Longue partie réelle, bouton Finir | 63 matchs, 50 inscriptions, 53 semaines avancées. Semaine 20 : rechargement, saison/semaine/historique/argent/matchs identiques. Semaine 36 : fermeture puis réouverture avec le même stockage, identique. Fin en saison 2, semaine 2, 63 matchs enregistrés (12 victoires, 51 défaites). Aucune erreur console. Écrans VICTOIRE et DÉFAITE observés. |
| Hors ligne | Après installation du service worker, rechargement hors ligne : titre V10.5.4, carrière conservée, cache `wtc-v1054-career-cache`. |
| Mise à jour SW V10.5.1 → V10.5.4 | Titre V10.5.1 puis V10.5.4. Cache `wtc-v1051-career-cache` remplacé par `wtc-v1054-career-cache`. Carrière « Update », 2375 €, conservée, version migrée 10.5.4. Puis hors ligne : toujours V10.5.4 et la même carrière. Aucune erreur console. |
| Migration | V10.3.3 (entre deux matchs et en cours de match), V10.4.0 (idem), V10.5.0 bloquée, V10.5.0 entre deux matchs, V10.5.0 terminée non réglée, V10.5.1 : toutes chargées en 10.5.4, application visible, aucune erreur console. |
| Interface 375×667 | Accueil, calendrier, match, entraînement : pas de texte coupé détecté, pas de débordement horizontal, boutons visibles d’au moins 44 px. Carrière / menu : « Nouvelle carrière » coupé à droite. |

## V10.5.3 conservée

Oui. `v10.5.3` et `backup/v10.5.3` pointent toujours sur `8d6ea23`, et les 102 blobs correspondent à `/workspace/qa-v1053/suite`. La version en ligne reste V10.5.1.

## Appareils réels

**non réalisés.** Aucun iPhone, Safari iOS, PWA d’écran d’accueil, ni Android physique n’a été utilisé. Les contrôles mobiles sont une émulation Chrome 390×844 et 375×667.

## Verdict

La V10.5.4 est nettement plus sûre que la V10.5.3 pour l’import : la copie de restauration précédente n’est plus perdue quand `:preimport` est tronqué, et elle reste restaurable après rechargement. Les tests du ZIP sont reproductibles et verts. Le moteur sportif n’a pas changé. La longue partie jusqu’en saison 2, les migrations et la mise à jour hors ligne depuis la V10.5.1 ont tenu.

Elle n’est pas exempte de réserves : `:preimport` peut encore contenir un fragment tronqué, un échec de suppression en nouvelle carrière peut faire perdre la carrière courante, et le bouton « Nouvelle carrière » est coupé à 375 px. À ne pas publier sans autorisation explicite du propriétaire. La version en ligne doit rester V10.5.1.
