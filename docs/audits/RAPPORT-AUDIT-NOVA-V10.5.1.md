# RAPPORT D’AUDIT INDÉPENDANT — World Tennis Career V10.5.1

Auditeur : Nova  
Date : 29 décembre 2026 (Europe/Paris)  
Cible : commit `98f19ab` (branches `cursor/ui-nextgen-1b8e` et `cursor/fix-v1051-1b8e`)  
Live : https://world-tennis-career.apps.grok.bot — V10.5.1, cache `wtc-v1051-career-cache`  
Base intacte : tag `v10.5.0` et branche `backup/v10.5.0` = `cc7b632`

## 1. Note technique indicative : 8,4 / 10

Le crash critique de fin de match de V10.5.0 (`ReferenceError: activeRound is not defined`) est corrigé et vérifié en direct : victoires et défaites s’enregistrent une seule fois, l’historique porte le vrai tour, et les écrans Victoire / Défaite s’affichent une fois. Les sauvegardes bloquées de V10.5.0 peuvent être terminées ensuite, une seule fois. Les imports corrompus, invalides, trop volumineux et un quota localStorage simulé ne détruisent pas la carrière en cours. La migration V10.3.3 / V10.4.0 / V10.5.0 fonctionne. Le hors-ligne et la mise à jour du service worker conservent la carrière.

Retenues : aucun essai sur iPhone physique ; `player.stats = {}` est accepté puis complété (conforme au changelog, mais la mission le citait comme invalide) ; `dayIndex = -1` est accepté par la validation (seul un jour < −1 est rejeté) ; après un import valide, `persist()` réécrit `:backup` avec la nouvelle carrière, donc la carrière précédente n’y reste pas. Le rang reste #501 après 10 semaines et 23 points, ce qui est le comportement de progression de V10.5.0, non retouché ici.

## 2. Bugs identifiés

- **V10.5.0, critique, reproduit en local :** après Finir + Confirmer, `activeRound is not defined`. La sauvegarde persistée reste un match non terminé (`liveMatch.finished === false`, historique 0). Au rechargement : « Reprendre le match ». Refaire Finir reproduit le crash. Ce n’est pas l’état `finished === true` / `resultSettled === false` décrit par le changelog, car le crash survient avant la persistance.
- **Résiduel, faible :** un import valide remplace aussi la copie `:backup`. La restauration fonctionne si la clé courante est corrompue, mais pas pour annuler un import valide.
- **Écart de spécification, faible :** `stats: {}` est accepté et migré ; `dayIndex: -1` est accepté. `stats: []` et `dayIndex: -5` sont rejetés.
- Aucune régression bloquante nouvelle observée en émulation.

## 3. Bugs corrigés (vérifiés)

- Crash `activeRound` à la fin du match : Finir enregistre le résultat. Aucune erreur console sur ces parcours.
- Double Finir / double confirmation : historique +1, stats +1, une seule modale.
- Rechargement pendant la fin : résultat enregistré une fois, modale revenue une fois.
- Sauvegarde V10.5.0 bloquée sur un match non terminé : après chargement dans V10.5.1, Finir enregistre une fois ; un second rechargement ne duplique pas.
- État synthétique `finished === true` et `resultSettled === false` : règlement automatique au chargement, une seule fois, y compris après rechargement.
- Import corrompu, `stats` tableau, jour −5, fichier > 8 Mo, quota simulé : carrière actuelle conservée.
- Service worker : écritures de cache attendues (revue de code) ; anciens caches supprimés à la mise à jour.

## 4. Bugs encore présents

- Pas de bug bloquant de fin de match constaté en émulation.
- Réserve : la carrière d’avant un import valide n’est pas conservée dans `:backup` après la persistance suivante.
- Réserve : `stats = {}` et `dayIndex = -1` ne sont pas rejetés (choix documenté pour `stats = {}`).
- Compatibilité iPhone réelle non vérifiée.

## 5. Tests réellement exécutés

### Dépôt et archive
- Arbre Origin à `98f19ab` : 95/95 blobs identiques dans `/workspace/qa-v1051/suite`, docs inclus. `index.html` pris depuis Origin (l’hôte réécrit og:image).
- Tag `v10.5.0` et `backup/v10.5.0` = `cc7b632`. Les 89 blobs de `cc7b632` correspondent à `/workspace/qa-v1050/suite`. Aucun fichier supprimé en V10.5.1.
- Archive `/workspace/deliverables/world-tennis-career-v10.5.1.zip` : `shutil.make_archive`, dossier racine `world-tennis-career-v10.5.1`, 95 fichiers, `testzip` = None, sans `node_modules`.

### Tests automatisés
- `node --test tests/*.mjs` : **289/289** réussis, 3 fois, 0 échec, 0 ignoré. Nécessite `linkedom` (dépendance de développement). Sans lui, le test e2e ne se charge pas.
- `node --test tests/*.test.mjs` : **288/288** réussis, 3 fois. L’écart vient de `tests/_png-corners.mjs`, inclus seulement par `tests/*.mjs`.
- Test auparavant instable `tests/match-v1002.test.mjs` : **3/3** réussis, 5 fois.

### Diff vs V10.5.0
- `src/engine.js` : validation et migration seulement (rejet des stats/attrs tableaux, bornes saison/jour/semaine, valeurs par défaut de stats, version 10.5.1). Aucun changement de probabilités, de points ou de classement.
- `src/app.js` : correctif `playedRound`, garde anti-double règlement, import durci, persistance `pagehide` / `visibilitychange` / `freeze`, séparateur d’entraînement. Aucune fonctionnalité retirée.
- Styles : cartes Repos / Entraînement en cyan / bleu royal 3D ; `.train-sep`.

### Parcours live (émulation 390×844, et 390×664 pour les écrans de résultat)
- Victoire et défaite enregistrées une fois chacune. Historique : « 1er tour », « 2e tour », « 8e de finale », etc. Argent, points et rang mis à jour quand le résultat les fait bouger.
- Écrans séparés VICTOIRE (pastille cyan) et DÉFAITE (pastille grise), Classement, Gains, bouton Continuer cyan, aucun pourcentage.
- Changement de rang observé : « Classement : #501 → #456 (▲45) ».
- Modale de résultat : une seule après rechargement tant que Continuer n’a pas été pressé ; absente après Continuer puis rechargement.
- Défaite en qualifications (Contender 50, rang #395, `qualMatchesLeft = 2`) : points 70 → 70, delta **+0**, historique « Qualifications », round 0.
- Tournoi joué jusqu’au bout : WTT Futures 25 Indian Wells, 6 victoires, titre, 6 lignes d’historique, statut Champion, points 23, argent 10 813 €.
- Double Finir : une seule inscription. Rechargement pendant la fin : une seule inscription.
- Rechargement en cours de match : le match reste reprenable, aucun résultat enregistré. `pagehide` / `visibilitychange` : l’état en cours est conservé.
- Migrations : V10.3.3 milieu de match et entre matchs, V10.4.0 milieu et entre matchs, V10.5.0 entre matchs et sauvegarde bloquée → version 10.5.1, nom, argent et historique conservés, 0 erreur console.
- Restauration : clé courante remplacée par du JSON cassé, rechargement → carrière « Léo Backup » restaurée depuis la copie.
- Hors ligne : **3/3**, scripts servis par le service worker, carrière conservée.
- Mise à jour V10.5.0 → V10.5.1 (serveur local commuté) : titre V10.5.1, carrière conservée, caches restants = `wtc-v1051-career-cache` seulement (anciens `wtc-v1050` et cache factice `wtc-v1040` supprimés).
- Régressions : 0 erreur console à 390×844, 390×664 et 1280×800. Boutons Match 3D bleus, Moments forts cyan présents. Options : Son, Vibration, Causerie, Moments forts. Verrou hebdomadaire : « Déjà un tournoi cette semaine ». Blessure : séances désactivées, « Blessé — 5 jours restants », attributs inchangés. Argent 0 : boutons « Déplacement trop cher », désactivés, pas d’inscription. Tableau visible (32es → finale). Noms du calendrier présents. Cartes Repos cyan et Entraînement bleu royal 3D. Texte d’entraînement espacé : « +2 niveau · −12% énergie · 450 € ».
- Carrière neuve, semaines 1 à 10 : **7 victoires, 10 défaites**, 17 matchs, 0 titre, rang **#501**, **4 281 €**, 23 points. 0 erreur console.

## 6. Compatibilité iPhone

**Non testés sur appareil physique.** Uniquement émulation Chromium aux formats iPhone 12 (390×844 et 390×664) et bureau 1280×800.

## 7. Avis sur la stabilité commerciale

V10.5.1 est nettement plus fiable que V10.5.0 : la fin de match n’échoue plus, le résultat n’est compté qu’une fois, et les carrières bloquées peuvent reprendre. Les sauvegardes anciennes se chargent. Publication acceptable comme correctif de stabilité, après un court essai sur iPhone réel (Safari / PWA, fermeture d’onglet, mise à jour depuis l’écran d’accueil). Ne pas présenter la version comme certifiée sur appareil physique.

## Captures

- Victoire : `/workspace/qa-v1051/result-victory-390x844.png` (aussi 390×664)
- Défaite : `/workspace/qa-v1051/result-defeat-390x844.png` (aussi 390×664)
- Défaite avec changement de rang : `/workspace/qa-v1051/rank-change.png`
- Historique : `/workspace/qa-v1051/history-390x844.png`
- Qualifications : `/workspace/qa-v1051/qloss-0.png`
- Cartes préparation : `/workspace/qa-v1051/prep-cards-390x844.png`
- Entraînement : `/workspace/qa-v1051/training-options-390x844.png`
