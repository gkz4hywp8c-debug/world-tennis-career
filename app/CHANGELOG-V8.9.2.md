# WORLD TENNIS CAREER — V8.9.2

Version consacrée exclusivement à l'onglet Match. Aucun changement de version majeure ni refonte du moteur de carrière.

## Corrections de stabilité
- Le bouton « Jouer le point » passe à « Point en cours » et se désactive pendant l'animation.
- Un toucher sur le court termine immédiatement l'animation ; le verrou anti-double-appui est alors levé.
- La zone Match utilise une hauteur contrainte et un débordement masqué pour éviter les sauts de scroll pendant les re-rendus.
- La rangée Service/Retour est reconstruite à partir du serveur courant : une seule rangée et une seule série de choix sont affichées.
- La bulle de résultat est unique et placée sous le court.
- Les sets sont affichés dans des colonnes fixes, sans en-tête redondant ni colonne Jeu.
- La fenêtre de fin présente le score, les points gagnés, les récompenses calculées par le moteur et l'adversaire suivant lorsqu'il est déjà connu. Le nouvel écran reste couvert par la fenêtre jusqu'à « Continuer ».
- « Simuler le match » demande confirmation avant d'exécuter la simulation complète.

## Court 2D et résultat du point
- Le court occupe toute la largeur disponible et récupère l'espace vide.
- Ajout des deux joueurs, d'un filet central plus lisible, d'une balle et d'un point d'impact.
- La trajectoire est dessinée segment par segment avec une opacité croissante vers les frappes les plus récentes.
- Le résultat apparaît sous le court, en vert pour un point gagné et en rouge pour un point perdu.
- Le texte de résultat identifie explicitement le gagnant et ajoute un libellé tactique quand les données du point le permettent.

## Contexte et tactique
- Pastille de situation prioritaire : balle de match, balle de set, balle de break, tie-break, puis « À vous de servir / retourner ».
- Le profil de l'adversaire reste constant pendant le match. Force et faiblesse sont calculées depuis ses attributs existants, sans tirage aléatoire.
- Les points gagnés (compteur moteur `pointTotals`) et les quatre derniers résultats sont visibles sous les choix tactiques.
- L'adaptation adverse est renforcée : incrément d'adaptation d'une combinaison tactique de +0,22 à +0,55 par répétition ; pénalité de probabilité de 0,001 à 0,0035 par unité d'adaptation ; plafond inchangé à 7.
- Le moteur de match, les règles de score, la progression, les sauvegardes et les récompenses restent en place. La migration V8.9.1 → V8.9.2 conserve le match et les choix existants.

## Données non suivies par le moteur
- Le moteur suit le total des points gagnés et le journal récent.
- Il ne suit pas encore de compteurs distincts pour aces, coups gagnants, fautes directes ou fautes provoquées. Ces statistiques ne sont donc pas affichées comme si elles existaient.

## Équilibrage — simulation contrôlée
- 50 000 points par condition, même profil de joueur et d'adversaire, même serveur, 5 graines pseudo-aléatoires déterministes.
- Schéma répété : intention Équilibré, cible Centre, service Au corps.
- Schémas variés : alternance de six combinaisons Défense/Équilibré/Attaque/Variation, de cibles et de services.
- Taux de points remportés par le joueur : 50,104 % en répétant le même schéma ; 50,582 % en variant les schémas.
- Écart observé : +0,478 point de pourcentage en faveur de la variation.
- Il s'agit d'une simulation du moteur, pas d'une garantie de résultat en partie réelle. Les tactiques variées ont aussi des effets intrinsèques différents ; l'écart mesure l'ensemble du comportement tactique et de l'adaptation, pas uniquement la pénalité d'anticipation.
