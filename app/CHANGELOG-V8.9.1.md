# WORLD TENNIS CAREER V8.9.1

## Périmètre

Correctif ciblé sur l'écran Match. Aucun changement de calendrier, classement, progression de carrière, contrats, staff ou format des tournois. Le moteur de match et les sauvegardes restent compatibles.

## Écran Match

- Remplacement de la page longue par un écran compact sans défilement, avec une ligne tournoi/surface/tour.
- Suppression du titre « Match center », du classement en grand, du badge « En cours », des répétitions de résultat et du badge « Animation 2D ».
- Score compact : joueurs, classements, sets, jeu, points et indicateur du serveur.
- Court 2D réduit, avec un seul résultat lisible intégré dans le court et le nombre de frappes.
- Trois lignes de choix tactiques visibles : Intention, Cible et Service/Retour. Aucun menu déroulant dans l'écran Match.
- Boutons tactiques sans emoji, sélection très contrastée, hauteur tactile minimale de 36 px sur 320 px de large et 40 px sur 390 px de large (boutons d'action au moins 44 px). Les chips tactiques restent lisibles et regroupées en rangées.
- Son et vibrations accessibles via deux petites icônes dans la ligne supérieure.
- « Jouer le point » ancré juste au-dessus de la navigation du bas ; simulation du jeu et du match sur une seule ligne secondaire.
- Protection contre les doubles appuis pendant l'animation (environ 820 ms). Les choix restent sélectionnés entre les points.
- Pas de déplacement du conteneur de page lors d'un point ; le score, le court et l'action restent dans la zone visible.

## Moteur et adaptation

- Conservation de la probabilité de point, du système de fatigue, du score, des sets et de l'équilibrage existants.
- L'intention et la cible sont maintenant intégrées au calcul tactique : Défense réduit le risque, Attaque augmente le potentiel et le risque de faute, Équilibré reste neutre, Variation apporte un compromis.
- L'adaptation adverse mémorise désormais la combinaison intention + cible + service/retour, en plus de la stratégie historique.
- Migration des sauvegardes V8.9 vers V8.9.1 sans perte des données de carrière, de match ou des préférences.

## Correspondance des anciennes options

| Ancienne option | Nouvelle place | Effet conservé / repris |
|---|---|---|
| Plan général : Équilibre | Intention : Équilibré | Référence neutre |
| Plan général : Attaque | Intention : Attaque | Plus de potentiel offensif et davantage de fautes possibles |
| Plan général : Défense | Intention : Défense | Sécurité, baisse du risque de faute |
| Plan général : Risque | Intention : Défense ou Attaque | Le curseur de risque séparé disparaît ; le niveau de risque suit l'intention |
| Plan général : Variation | Intention : Variation | Mélange de trajectoires et de rythme, compromis offensif |
| Plan général : Revers | Cible : Revers | L'adversaire est davantage sollicité côté revers |
| Plan général : Coup droit | Cible : Coup droit | Orientation vers le coup droit adverse |
| Plan général : Filet | Cible : Filet | Recherche de prise de filet |
| Plan général : Puissance | Intention : Attaque | Puissance et agressivité sont regroupées |
| Plan général : Précision | Cible : Centre ou service : Au T | Choix plus sûr et placement plus précis |
| Service : Extérieur | Service : Extérieur | Service vers l'extérieur |
| Service : Au corps | Service : Au corps | Service au corps |
| Service : Dans le T | Service : Au T | Service dans le T |
| Service : Sécurisé | Intention : Défense + service : Au corps | La sécurité est portée par l'intention, plus un bouton service redondant |
| Retour : Bloqué | Retour : Bloqué | Retour de sécurité |
| Retour : Long et profond | Retour : Long et profond | Profondeur et marge de sécurité |
| Retour : Croisé court | Retour : Croisé court | Angle court |
| Retour : Agressif | Intention : Attaque + cible au choix | L'agressivité est centralisée dans l'intention |
| Construction : Croisé régulier / Centre | Cible : Centre | Trajectoire de sécurité |
| Construction : Long de ligne | Cible : Revers ou Coup droit | La cible choisit le côté visé, sans menu de construction séparé |
| Construction : Monter au filet | Cible : Filet | Recherche de prise de filet |
| Construction : Slice / Amortie | Intention : Variation | Variation regroupée dans une seule option |
| Prise de risque : Prudent / Normal / Agressif | Intention : Défense / Équilibré / Attaque | Le réglage redondant est supprimé |

## Vérifications

- `node --check src/app.js` : OK.
- `node --check src/engine.js` : OK.
- `node --test` : 68 tests réussis, 0 échec.
- Contrôle de mise en page par navigateur avec la feuille CSS du projet et une structure Match représentative :
  - 390 × 844 : score, court, trois rangées tactiques et bouton principal dans la zone Match ; bouton principal de y=727 à 775 px, navigation de y=780 à 844 px ; hauteur de contenu 780 px, aucune hauteur de défilement supplémentaire.
  - 320 × 640 : score, court réduit, trois rangées tactiques et bouton principal visibles ; bouton principal de y=523 à 571 px, navigation de y=576 à 640 px ; hauteur de contenu 576 px, aucune hauteur de défilement supplémentaire.
  - Les boutons tactiques mesurent 40 px à 390 px de large et 36 px à 320 px ; le bouton principal mesure 48 px.
- Le test de moteur enchaîne dix points avec les mêmes choix et vérifie que les habitudes sont enregistrées pour l'adaptation adverse.

Les contrôles de navigateur ci-dessus valident la géométrie responsive à partir du CSS réel et d'une structure représentative de l'écran. Ils ne remplacent pas le test tactile final sur iPhone.
