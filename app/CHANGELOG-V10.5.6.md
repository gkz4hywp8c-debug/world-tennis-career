# CHANGELOG — World Tennis Career V10.5.6

## Correctifs ciblés
- persist() ne supprime plus les clés :backup ou :previous lorsqu’une écriture échoue.
- Les échecs de quota ou d’accès conservent les anciennes valeurs des clés concernées.
- La sauvegarde de secours est tentée avant l’écriture principale; l’échec est signalé sans tentative destructive.
- Le test d’adaptation adverse V8.9.2 fixe Math.random pour garantir 16 points comptabilisés.
- Aucun changement des formules, probabilités, progression ou tactiques du moteur de jeu.
- Version et cache PWA incrémentés à 10.5.6 / wtc-v1056-career-cache.

## Vérifications
Les résultats de la suite complète, de la syntaxe et des tests ciblés sont consignés dans AUDIT-V10.5.6.md après exécution CI.
