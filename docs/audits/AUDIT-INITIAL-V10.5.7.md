# Audit initial — WORLD TENNIS CAREER V10.5.7

Date : 29 décembre 2026  
Branche : fix/v10.5.7-career-stability-audit  
Base : candidate V10.5.6  
Production : V10.5.5 (inchangée)

## Statut honnête
Cette branche prépare le traitement des quatre améliorations résiduelles. L'archive V10.5.7 de départ est reconstruite depuis l'archive V10.5.6 auditée. Aucune modification du moteur de jeu n'est encore intégrée dans ce commit préparatoire. Le workflow doit valider la génération et les tests existants avant d'ajouter les optimisations de code.

## Plan des quatre améliorations
1. Historiques : inventorier les usages, puis borner uniquement les journaux dont la rétention ne modifie aucune statistique, rivalité ou archive officielle. Les collections historiques sportives restent intactes tant que cette équivalence n'est pas prouvée.
2. Classement : indexer les adversaires avec Map dans rankPlayers(), à condition de confirmer l'unicité des identifiants et de conserver exactement les mêmes rangs, égalités et ordre.
3. Persistance : distinguer sauvegarde principale, copie secondaire seulement et échec complet, avec tests d'échec isolé et combiné; les copies de récupération ne doivent jamais être supprimées.
4. Appareil : fournir une checklist Safari iOS/PWA et enregistrer explicitement « non testé sur appareil » jusqu'à réception de résultats d'un test réel.

## Limites de validation
- Une GitHub Action Linux/Node ne peut pas exécuter Safari iOS sur un iPhone physique.
- Un audit du code source de l'application sera effectué sur l'archive V10.5.7 reconstruite; le simple succès du build ne signifie pas que les quatre améliorations fonctionnelles sont terminées.
- Aucun déploiement, merge ou mise à jour de GitHub Pages n'est effectué par cette branche.

## Conditions pour déclarer le lot terminé
- Diff de code limité aux fonctions concernées et tests associés.
- Comparaison de classement de référence et test de performance.
- Tests sur plusieurs années de carrière et conservation des statistiques.
- Tests de sauvegarde sur succès et chacun des modes d'échec.
- Suite complète et contrôles syntaxiques verts.
- Fiche d'essais réels iPhone/Safari laissée en statut « à effectuer » tant qu'elle n'a pas été remplie sur appareil.
