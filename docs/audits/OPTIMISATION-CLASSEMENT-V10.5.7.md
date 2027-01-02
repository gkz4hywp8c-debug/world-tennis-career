# Optimisation du classement — V10.5.7

## Statut : investigation, pas encore intégrée

L'audit V10.5.6 a relevé un schéma O(n²) dans rankPlayers() : après le tri, chaque entrée rechercherait son adversaire par Array.find() dans le tableau complet.

Une optimisation sûre peut construire une Map id → adversaire une seule fois, puis effectuer des recherches en O(1) amorti. Cependant, le remplacement ne doit pas être effectué sans inspecter le corps exact de rankPlayers(), ses usages et ses règles de départage.

## Invariants à préserver
- même liste de joueurs classés;
- même ordre pour les égalités;
- même rang affiché et même attribution de points;
- même traitement du joueur carrière et des adversaires;
- même comportement pour les identifiants absents ou dupliqués;
- aucun changement de score, de statistiques, ni de progression.

## Tests nécessaires avant validation
1. Jeu de référence reproduisant l'ancien algorithme et comparaison exacte des rangs.
2. Cas d'égalité, identifiants manquants, adversaire dupliqué, joueur seul et pool vide.
3. Taille normale (500 adversaires) et taille étendue.
4. Benchmark reproductible avec warmup et plusieurs itérations; comparaison médiane avant/après.
5. Suite complète de tests du jeu.

## Source
La source V10.5.6 est embarquée dans une archive ZIP. Le connecteur GitHub disponible ne fournit pas de commande d'extraction/exécution locale pour cette archive dans cette session. Le moteur ne doit donc pas être modifié à l'aveugle. Ce document consigne ce qui est nécessaire pour finaliser le changement au prochain accès à la source exploitable.

## Conclusion
Aucun code de classement n'a été changé dans ce commit. L'optimisation n'est pas déclarée terminée ou testée.
