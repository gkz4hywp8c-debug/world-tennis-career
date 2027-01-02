# Audit complet — WORLD TENNIS CAREER V10.5.6

Date de l'audit : 29 décembre 2026  
Base de comparaison : V10.5.5 publiée  
Cible : archive V10.5.6 construite par GitHub Actions sur la branche corrective

## 1. Synthèse exécutive

V10.5.6 corrige les deux éléments demandés :
1. La sauvegarde principale n'entraîne plus la suppression des copies :backup et :previous en cas d'échec d'écriture.
2. Le test historique d'adaptation tactique V8.9.2 est déterministe : il contrôle que les 16 points sont réellement joués, sans modifier les règles du moteur.

La version reste non fusionnée dans main et non publiée sur GitHub Pages. V10.5.5 reste la version en ligne pendant la revue.

## 2. Résultats automatisés vérifiés

Exécution GitHub Actions : build/test/package V10.5.6, résultat global SUCCESS.

- Tests correctifs V10.5.6 : 9 réussis / 9, 0 échec.
- Suite complète : 331 réussis / 331, 0 échec.
- Contrôle syntaxique : fichiers JavaScript et modules de test contrôlés avec node --check; sw.js contrôlé séparément; aucune erreur.
- Archive testée générée et téléversée comme artefact GitHub Actions.
- L'archive est construite depuis le ZIP V10.5.5, puis modifiée par le script scripts/prepare-v10.5.6.py. Elle contient 1 250 entrées dans le ZIP source interne, dont l'application, les ressources et les tests.

Ces contrôles sont automatisés en environnement Linux/Node. Ils ne constituent pas une validation physique sur iPhone/Safari.

## 3. Correctifs réalisés

### 3.1 Sauvegarde locale — priorité critique corrigée

Fichier concerné : src/app.js, fonction persist().

Constat de départ :
- L'ancienne implémentation tentait de supprimer les clés :backup et :previous après certains échecs d'écriture afin de libérer de l'espace.
- Cette stratégie pouvait retirer des copies de récupération valides sans garantir que la sauvegarde principale serait ensuite écrite.

Correction :
- Les copies de secours ne sont plus supprimées par persist() lors d'un échec.
- La copie de la sauvegarde principale précédente vers :previous est tentée uniquement si elle est encore valide.
- La nouvelle sauvegarde est écrite dans :backup, puis dans la clé principale.
- En cas d'échec de la clé principale, la fonction retourne false et signale que la sauvegarde locale est indisponible; elle ne détruit pas les anciennes copies.
- Un test de non-régression crée plusieurs copies valides, force l'échec des trois clés et compare les valeurs avant/après octet par octet. Il vérifie également leur validité et l'absence de removeItem().

Note de conception :
- localStorage.setItem() est atomique au niveau d'une clé dans les navigateurs conformes : un échec ne doit pas remplacer l'ancienne valeur de la même clé. Le test simule les refus d'écriture, mais ne reproduit pas toutes les politiques de quota propres à chaque version de Safari.
- Si l'écriture de la clé principale échoue mais que :backup a été écrit, une copie plus récente peut être récupérée au prochain chargement. L'interface affiche néanmoins un avertissement puisque la sauvegarde principale n'a pas été confirmée.

### 3.2 Test d'adaptation adverse — flakiness corrigée

Fichier concerné : tests/match-feedback-v89.test.mjs.

Constat de départ :
- Le test effectuait 16 appels à playPoint et attendait une adaptation cumulée d'au moins 4,3.
- Certaines doubles fautes de service interrompaient le point avant la mise à jour de la mémoire tactique adverse.
- Le seuil était donc lié à l'aléatoire et pouvait échouer même lorsque la logique d'adaptation fonctionnait comme prévu.

Correction :
- Le test contrôle Math.random durant son exécution pour éviter les fautes de service dans ce scénario.
- La fonction Math.random d'origine est restaurée dans un bloc finally.
- Le test contrôle ainsi 16 points comptabilisés.
- Les formules d'adaptation, probabilités de jeu, progression du joueur et moteur de simulation ne sont pas modifiés pour faire passer ce test.

## 4. Constats restants classés par priorité

### P1 — Validation structurelle des sauvegardes encore trop superficielle

Fichier : src/engine.js, validateSaveData().

La validation vérifie la présence des principaux conteneurs, l'identité du joueur, quelques champs de calendrier, les identifiants/noms des adversaires et tournois, ainsi que certains éléments du match en cours. Elle ne valide pas en profondeur toutes les sous-structures utilisées ensuite par l'interface et le moteur : attributs numériques, sets et jeux, tableau du tournoi, valeurs financières, références de staff, historiques et états tactiques.

Risque : un fichier JSON dont la structure principale est correcte mais dont certains sous-objets sont altérés peut être accepté, puis provoquer des anomalies lors de l'affichage ou de la simulation.

Recommandation : ajouter un schéma de validation par version, des bornes numériques explicites et des contrôles de références croisées; conserver un mode de migration pour les anciennes sauvegardes valides.

### P1 — Cas limite de rollback après vérification finale d'import

Fichier : src/app.js, applyImportedCareer().

Après la migration et l'écriture de la carrière importée, le code relit :preimport pour vérifier que l'ancienne carrière est toujours présente. Si cette dernière lecture échoue ou si la copie n'est plus conforme, le code restaure les objets en mémoire, mais ne rétablit pas explicitement les anciennes valeurs de storeKey et :backup qui ont pu être remplacées par persist().

Risque : dans ce cas limite de lecture finale refusée ou de copie de restauration disparue, l'interface peut signaler l'annulation alors qu'un rechargement pourrait relire la carrière importée.

Recommandation : rendre la transaction d'import complète : garder un snapshot vérifié des anciennes clés, restaurer les clés persistées en cas d'échec de toute vérification post-écriture, relire et valider les valeurs restaurées avant de déclarer l'import annulé. Ajouter un test qui force précisément l'échec de la vérification post-écriture.

### P2 — Historiques à croissance non bornée

Fichiers : src/engine.js, src/app.js, src/career-memory.js.

Certaines collections sont déjà plafonnées (notamment events, financeLedger, weeklyHistory, randomEvents, pointHistory et plusieurs historiques de classement). D'autres collections peuvent croître avec la durée de carrière, en particulier player.history, rivalries[*].meetings, seasonArchive, trophyHistory et certains moments de carrière.

Risque : après de nombreuses saisons, les JSON deviennent plus lourds; cela augmente le temps de sérialisation, la taille des sauvegardes, le coût des imports et le risque d'atteindre les quotas de stockage du navigateur.

Recommandation : définir une politique d'archivage et de rétention, avec conservation des totaux/statistiques nécessaires et accès à l'historique ancien. Ne pas tronquer les résultats officiels sans définir les effets sur les statistiques, tête-à-tête et moments de carrière.

### P2 — Coût de calcul du classement

Fichier : src/engine.js, rankPlayers().

Le classement trie le joueur et les 500 adversaires, puis recherche à nouveau l'adversaire correspondant avec Array.find() pour chaque entrée. Cette recherche imbriquée est quadratique dans le nombre d'adversaires.

Risque : probablement modéré avec le pool actuel de 500 joueurs, mais ce coût augmente si le nombre d'adversaires ou la fréquence de recalcul croît.

Recommandation : construire une Map id → adversaire avant la boucle de mise à jour. Ajouter un benchmark sur une carrière longue avant d'augmenter le pool.

### P2 — Cohérence du message de sauvegarde

Fichier : src/app.js, persist().

La fonction retourne le succès de l'écriture de la clé principale. Si :backup est écrit mais que la clé principale échoue, elle retourne false même si une copie récente est présente dans :backup et pourra être récupérée par load().

Risque : le message peut annoncer une indisponibilité totale alors qu'une copie de secours a été enregistrée. À l'inverse, il faut garder un avertissement lorsque le stockage principal n'est pas confirmé.

Recommandation : distinguer clairement les états « sauvegarde principale confirmée », « copie de secours seulement » et « aucune écriture confirmée » dans l'interface et dans les retours de persist().

### P3 — Prévisualisation iPhone/Safari réelle nécessaire

Le workflow n'exécute pas de test sur appareil physique. Les tests Node et le DOM shim ne remplacent pas une session sur Safari iOS ni sur une PWA installée.

À tester manuellement :
- création et rechargement d'une carrière;
- export puis import d'une carrière existante;
- refus d'écriture simulé et conservation des copies;
- verrouillage/déverrouillage de l'iPhone pendant un match;
- passage arrière-plan / retour;
- mise à jour du service worker;
- carrière sur plusieurs saisons avec sauvegardes répétées;
- écran Match, contrôles tactiles, taille 390 px et petite largeur.

## 5. Sécurité et affichage

- Des données affichées issues des joueurs/adversaires sont échappées dans plusieurs zones sensibles vérifiées, notamment les noms dans le classement et les messages du point.
- Le code contient encore plusieurs insertions par innerHTML. Un audit exhaustif de chaque template et chaque champ importé n'est pas couvert par les tests actuels. Continuer le contrôle des champs utilisateur/importés avant toute insertion HTML.
- Les imports JSON sont limités à 8 Mo, mais le contrôle de taille ne remplace pas un schéma complet de données.
- Aucun test de pénétration, CSP, dépendances tierces ou sécurité d'hébergement n'a été exécuté dans le cadre de ce correctif ciblé.

## 6. PWA, stockage et longévité

- Le service worker utilise un identifiant de cache spécifique V10.5.6 et met à jour le cache des scripts et styles en stratégie réseau d'abord, avec repli cache hors ligne.
- L'activation supprime les anciens caches. Une mise à jour doit donc être testée sur Safari iOS réel pour confirmer le rafraîchissement et la reprise hors ligne.
- Le stockage de carrière repose sur localStorage. L'augmentation des historiques rend utile une migration future vers IndexedDB, mais une telle migration doit être séparée, avec sauvegarde préalable et tests de migration/retour arrière.
- Le pool des adversaires est borné à 500 et les événements/ledger sont limités; ces limites aident les performances mais ne bornent pas toutes les collections historiques.

## 7. Périmètre modifié et préservation du gameplay

- Source de départ : archive V10.5.5.
- Modifications V10.5.6 : src/app.js (persist), tests/match-feedback-v89.test.mjs (aléatoire maîtrisé), tests/v1051-stability.test.mjs (assertion de format compatible), tests/v1055-corrective.test.mjs (régression sauvegarde), version/cache et documentation.
- Le fichier src/engine.js ne reçoit que le marqueur de version de migration; le moteur de simulation et ses formules ne sont pas ajustés dans ces deux correctifs.
- Aucun changement n'a été publié sur main ou sur GitHub Pages dans le cadre de cet audit.

## 8. Verdict

V10.5.6 est un correctif ciblé et mieux protégé que V10.5.5 sur les deux problèmes traités. Les tests automatisés sont au vert : 331/331, plus 9/9 tests spécifiques. La syntaxe JavaScript passe.

La version n'est pas déclarée totalement validée pour une carrière longue sur iPhone tant que les constats P1 (validation profonde des sauvegardes et rollback d'import) ne sont pas corrigés et que les scénarios Safari réels n'ont pas été vérifiés.

Recommandation : faire relire puis fusionner la branche corrective V10.5.6 séparément, sans déployer automatiquement. Prioriser ensuite les deux points P1 avant un nouveau lot d'améliorations.
