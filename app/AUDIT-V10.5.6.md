# Audit technique complet — WORLD TENNIS CAREER V10.5.6

Date de l’audit : 29 décembre 2026  
Version candidate : V10.5.6  
Version de production conservée : V10.5.5  
Périmètre : audit de code de l’archive V10.5.5, corrections ciblées, puis vérification de la candidate V10.5.6.

## 1. Synthèse exécutive

Les deux corrections demandées sont intégrées dans une branche dédiée. Les tests correctifs et la suite complète passent dans GitHub Actions. Aucun changement de règle, de probabilité ou de progression du moteur de simulation tennis n’a été introduit.

La candidate V10.5.6 n’est pas encore publiée sur GitHub Pages. La V10.5.5 reste la version en ligne jusqu’à validation explicite.

Conclusion : les deux corrections ciblées sont couvertes par des tests automatisés réussis. La candidate n’est toutefois pas certifiée sans réserve pour des carrières longues ou pour Safari iOS réel : plusieurs risques résiduels sont détaillés ci-dessous.

## 2. Deux corrections appliquées

### 2.1 Protection des sauvegardes locales — priorité critique

Constat dans V10.5.5 :
- En cas d’échec d’écriture de :previous, le code pouvait supprimer cette clé puis retenter l’écriture.
- En cas d’échec d’écriture de :backup, il pouvait supprimer :previous.
- En cas d’échec d’écriture de la sauvegarde principale, il pouvait supprimer :previous et :backup avant une nouvelle tentative.
- Ces suppressions pouvaient détruire des copies de récupération valides sans résoudre une erreur de quota ou d’accès au stockage.

Correction V10.5.6 :
- La fonction persist() ne supprime plus storeKey, backupKey ou previousKey pour retenter une écriture.
- Les erreurs de sérialisation JSON sont interceptées.
- La sauvegarde secondaire est tentée avant l’écriture principale.
- Si l’écriture principale échoue, la fonction renvoie false et affiche un avertissement invitant à exporter la carrière; les copies déjà existantes ne sont pas supprimées.
- Un test de non-régression force l’échec des trois écritures et vérifie que les copies précédentes restent byte-identiques, valides et non effacées.

Limite : les écritures de sauvegarde dépendent toujours du quota, de l’autorisation et de l’espace local disponible. Le correctif empêche une suppression destructive par persist(), mais ne peut pas garantir qu’un navigateur accepte une nouvelle écriture.

### 2.2 Test d’adaptation adverse déterministe — priorité haute

Constat dans V10.5.5 :
- Le test V8.9.2 exécutait 16 appels à playPoint() et attendait un niveau d’adaptation supérieur ou égal à 4,3.
- Une double faute de service peut quitter le traitement avant l’actualisation de l’adaptation.
- Le nombre de points réellement comptabilisés variait donc selon Math.random(), ce qui rendait le résultat intermittent.

Correction V10.5.6 :
- Le test remplace temporairement Math.random par une valeur fixe qui évite les fautes de service dans ce scénario.
- Les 16 points sont ainsi comptabilisés de manière reproductible.
- Math.random est restauré dans un bloc finally.
- Le moteur de jeu n’a pas été modifié pour faire passer le test.

Contrôle d’intégrité :
- La comparaison avec le fixture du moteur confirme que la logique de simulation de src/engine.js reste inchangée, hormis le marqueur de version de migration vers 10.5.6.

## 3. État de validation automatisée

### Résultats GitHub Actions

Résultats CI validés :
- Tests correctifs ciblés V10.5.6 : réussis.
- Suite complète :
- # tests 331
- # pass 331
- # fail 0
- # duration_ms 32596.085483
- Syntaxe de tous les fichiers JavaScript contrôlée sans erreur. Les tests Node ne constituent pas une preuve de test réel sur iPhone/Safari.

### Vérifications complémentaires de structure
- Les ressources listées dans le précache du service worker existent dans l’archive candidate.
- La version de cache du service worker a été incrémentée pour V10.5.6.
- Les fichiers JavaScript de l’application et des tests font l’objet d’un contrôle syntaxique par Node.
- Les tests automatisés s’exécutent sous Node.js sur Linux, avec DOM et stockage simulés pour les tests qui en ont besoin.

## 4. Constats résiduels classés par priorité

### R1 — Retour arrière durable après import : à renforcer (priorité haute, chemin conditionnel)

Dans applyImportedCareer(), l’application :
1. garde l’ancienne carrière en mémoire;
2. écrit et vérifie une copie :preimport;
3. bascule l’état courant vers la carrière importée;
4. appelle persist();
5. vérifie ensuite que :preimport contient toujours l’identité de l’ancienne carrière.

Si la vérification finale de :preimport échoue après que persist() a déjà écrit la carrière importée dans storeKey, le code rétablit les références en mémoire mais ne réécrit pas durablement l’ancienne carrière dans storeKey. Le commentaire du code signale lui-même que le stockage peut déjà contenir la carrière importée.

Aucun échec réel de ce chemin n’a été reproduit pendant cette campagne. Il s’agit d’un risque conditionnel à couvrir par un test de panne après persist() et par un retour arrière durable avant d’afficher un import annulé.

### R2 — Validation des sauvegardes importées incomplètement profonde (priorité moyenne)

validateSaveData() contrôle notamment :
- la présence du joueur, des tableaux opponents et tournaments;
- les identifiants et noms principaux;
- le type général de attrs et stats;
- les bornes de season, dayIndex et week;
- les identifiants et noms des adversaires et tournois;
- quelques propriétés structurantes de liveMatch.

La validation ne parcourt pas exhaustivement tous les objets imbriqués. Elle ne vérifie donc pas toutes les valeurs numériques, leurs bornes, les champs de statistiques, contrats, journaux historiques, tirages et références croisées. Une sauvegarde malformée peut passer les contrôles de haut niveau puis provoquer des valeurs incohérentes dans des écrans ou traitements ultérieurs.

Amélioration recommandée : introduire une validation versionnée, progressive et compatible avec les anciennes carrières, avec contrôle des nombres finis, plages acceptables, tableaux et références. Ajouter des tests de données corrompues, sans rejeter les sauvegardes historiques valides.

### R3 — Copie :preimport volontairement compactée (priorité moyenne)

Pour s’adapter au quota localStorage de Safari, buildPreImportRaw() raccourcit les historiques contenus dans la copie de restauration :
- pointHistory et racePointHistory des adversaires : dernier élément conservé;
- rankingHistory des adversaires : deux derniers éléments conservés;
- events et financeLedger : limite de 40 éléments;
- worldResults : limite de 20 éléments;
- taille maximale de la copie : 2,5 millions de caractères environ, estimée en UTF-16.

La restauration avant import est donc une copie de secours valide mais pas nécessairement un export intégral identique de la carrière. Les historiques supprimés de cette copie compacte ne sont pas récupérables à partir de celle-ci.

Recommandation : présenter explicitement cette différence à l’utilisateur, conserver l’export JSON complet comme sauvegarde de référence et tester les limites de compactage sur des carrières longues.

### R4 — Plusieurs onglets ou fenêtres simultanés (priorité moyenne)

Le stockage principal repose sur localStorage. L’inspection du code n’a pas trouvé de verrou inter-onglets, de BroadcastChannel ni de gestionnaire storage coordonnant les écritures. Deux fenêtres ouvertes sur la même carrière peuvent donc travailler sur des états différents et écrire successivement; la dernière écriture peut remplacer les changements de l’autre fenêtre.

Recommandation : empêcher l’ouverture simultanée d’une même carrière ou ajouter une coordination inter-onglets et un contrôle de version avant écriture. Ajouter un test de deux sessions concurrentes.

### R5 — Croissance des carrières et quota localStorage (priorité moyenne)

localStorage est synchrone et soumis à une limite de stockage variable selon le navigateur et le contexte. persist() réduit une partie des historiques de classement des adversaires, mais la carrière contient également des statistiques, résultats, événements et journaux susceptibles de croître au fil des saisons.

Les tests de quota simulé vérifient des scénarios représentatifs, mais ne reproduisent pas tous les quotas et politiques de Safari iOS ou d’une PWA installée.

Recommandation : surveiller la taille estimée des sauvegardes, proposer un export préventif et envisager IndexedDB si les carrières longues dépassent régulièrement les limites pratiques de localStorage.

### R6 — Validation réelle iPhone / Safari / PWA (priorité haute avant une diffusion large)

Cette campagne CI n’exécute pas le jeu sur un iPhone physique. Elle ne certifie donc pas :
- la reprise après verrouillage et retour au premier plan;
- les interruptions iOS et les changements d’onglet;
- la persistance réelle lors de fermeture forcée;
- le fonctionnement hors ligne après installation;
- la mise à jour effective du service worker sur une PWA déjà installée;
- les gestes, zones tactiles et débordements sur toutes les tailles d’écran.

Une validation manuelle sur Safari iOS et sur l’icône PWA reste nécessaire avant de déclarer la version validée sur appareil.

### R7 — Audit de sécurité HTML à compléter (priorité moyenne)

L’application possède une fonction esc() et utilise plusieurs échappements explicites pour les noms et textes dynamiques. Le code comporte toutefois plusieurs points de génération de HTML avec innerHTML ou équivalents. Cette campagne n’est pas un audit exhaustif de toutes les chaînes et de toutes les sources de données importées.

Recommandation : vérifier chaque insertion dynamique, conserver textContent lorsque le formatage HTML n’est pas nécessaire et ajouter des tests d’import avec des chaînes contenant des balises et attributs HTML.

## 5. Service worker et mode hors ligne

- Le service worker utilise une stratégie réseau prioritaire pour les ressources principales et un repli vers le cache en cas d’échec réseau.
- Le cache de V10.5.6 est distinct de celui de V10.5.5.
- Toutes les ressources déclarées dans PRECACHE ont été contrôlées comme présentes dans l’archive candidate.
- Ce contrôle statique ne remplace pas un test hors ligne sur Safari iOS.

## 6. Périmètre non modifié

- Aucune formule de probabilité, tactique, progression, classement, attribution de points ou règle de match n’a été changée.
- La logique de simulation du moteur src/engine.js est contrôlée par comparaison au fixture de référence; seul le marqueur de version de migration change.
- Les changements sont isolés dans la branche corrective V10.5.6; la version V10.5.5 de production n’est pas remplacée dans cette opération.

## 7. Conclusion et conditions avant diffusion

Les deux corrections demandées sont couvertes et la suite automatisée passe. La candidate V10.5.6 est une correction de stabilité, pas une refonte du jeu.

Avant toute diffusion générale, les points les plus importants sont :
1. renforcer le retour arrière durable si la vérification :preimport échoue après écriture;
2. approfondir validateSaveData() avec compatibilité des anciennes sauvegardes;
3. tester une carrière longue proche du quota et des écritures simultanées;
4. effectuer une session réelle sur iPhone Safari et PWA, y compris hors ligne et après fermeture forcée.

Statut final : tests CI réussis, risques résiduels documentés, validation physique iPhone/Safari non effectuée. V10.5.6 reste une candidate non publiée tant que la fusion et le déploiement n’ont pas été explicitement autorisés.
