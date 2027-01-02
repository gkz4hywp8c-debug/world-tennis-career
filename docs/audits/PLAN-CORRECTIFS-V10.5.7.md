# WORLD TENNIS CAREER — Lot V10.5.7

## Objectif
Traiter les quatre améliorations restantes de l'audit V10.5.6 dans une branche isolée, sans modifier la simulation tennis ni la production V10.5.5.

## 1. Historiques à croissance non bornée
- Ajouter une politique de rétention explicite pour les collections purement techniques ou consultatives, en conservant les agrégats et historiques nécessaires aux statistiques de carrière.
- Ne pas tronquer sans test player.history, rivalries[*].meetings, seasonArchive, trophyHistory ni les moments de carrière.
- Avant modification : inventorier les lecteurs de chaque collection et leurs usages statistiques; définir des seuils seulement si la sémantique est préservée.
- Ajouter des tests de carrières multi-saisons, des limites et de la stabilité des statistiques.

## 2. Optimisation de rankPlayers()
- Remplacer la recherche répétée Array.find() par une Map indexée par identifiant si l'inspection confirme que l'identifiant est unique et stable.
- Conserver exactement le même ordre de classement, les mêmes rangs et le même traitement des égalités.
- Ajouter un test de comparaison de résultats avec le comportement de référence, et un benchmark sur le pool actuel et un pool élargi.

## 3. État de sauvegarde cohérent
- Distinguer trois résultats : sauvegarde principale confirmée, copie de secours uniquement, aucune écriture confirmée.
- Garder un avertissement visible dès que la clé principale n'est pas confirmée.
- Vérifier le chemin de chargement pour s'assurer qu'une copie de secours plus récente est bien récupérée.
- Ajouter des tests ciblant l'échec isolé de la clé principale, l'échec de backup, et l'échec simultané.
- Ne jamais supprimer des copies de récupération pour faire réussir une écriture.

## 4. Validation iPhone / Safari / PWA
- Une CI GitHub Linux/Node ne peut pas remplacer des essais sur un iPhone réel.
- Préparer une checklist manuelle claire et une fiche de résultats à cocher : Safari, PWA installée, hors-ligne, fermeture/réouverture, verrouillage, retour arrière-plan, export/import, refus de stockage, plusieurs saisons et largeurs d'écran.
- Le statut de cette vérification doit rester « à faire sur appareil » tant qu'une personne n'a pas exécuté les essais et fourni les résultats.
- Ne jamais présenter un test simulé ou un test Node comme une validation iPhone.

## Règles de livraison
- Branche candidate V10.5.7; aucun déploiement automatique.
- Ne pas fusionner la PR V10.5.6 dans main sans décision explicite.
- Ne modifier ni les probabilités, ni le moteur de points, ni les classements sportifs en dehors de l'optimisation strictement équivalente.
- Construire depuis les fichiers contrôlés de V10.5.6 et valider avant toute PR.
