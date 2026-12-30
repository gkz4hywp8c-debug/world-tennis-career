# Essais sur iPhone réel — V10.6.0

État : **NON TESTÉ**. Cette liste complète `docs/audits/TESTS-MANUELS-IPHONE-SAFARI-V10.5.7.md` (PR nº 3) pour les nouveautés des V10.5.7 et V10.6.0. Chromium et Node ne remplacent pas ces essais.

**Avant de commencer : exporter la vraie carrière (menu Plus) et garder le fichier hors du téléphone.** Une carrière enregistrée par la V10.5.7 ne s'ouvre plus avec la V10.5.6 ou une version antérieure.

Modèle : ………  iOS : ………  Date : ………

| Nº | Essai | Résultat attendu | Safari | Installée |
|---|---|---|---|---|
| 1 | Ouvrir la V10.6.0 avec la carrière existante | Même saison, même semaine, mêmes statistiques | ☐ | ☐ |
| 2 | Avancer de 5 semaines, fermer l'app dans le sélecteur, rouvrir | Dernière semaine conservée, « Sauvegardé » affiché | ☐ | ☐ |
| 3 | Fermer l'app juste après « Semaine suivante », 5 fois | Carrière toujours lisible, au plus une semaine d'écart | ☐ | ☐ |
| 4 | Verrouiller 2 min pendant un match, puis revenir | Match repris au même score | ☐ | ☐ |
| 5 | Exporter, importer sur une carrière d'essai, puis restaurer l'ancienne | Les deux carrières sont complètes | ☐ | ☐ |
| 6 | Importer un fichier quelconque renommé en .json | Refus expliqué, carrière intacte | ☐ | ☐ |
| 7 | Ouvrir le jeu dans deux onglets et jouer dans les deux | L'onglet dépassé propose d'exporter ou de recharger | ☐ | — |
| 8 | Couper le réseau, relancer | Le jeu démarre | ☐ | ☐ |
| 9 | Mettre à jour depuis la V10.5.7 installée | V10.6.0 affichée, carrière conservée | ☐ | ☐ |
| 10 | Provoquer une notification sur chaque écran | Disque « Match » et barre d'actions non recouverts | ☐ | ☐ |
| 11 | Gagner un match, puis un tournoi | « MATCH GAGNÉ », puis « TOURNOI GAGNÉ » après la finale | ☐ | ☐ |
| 12 | Classement : recherche avec le clavier ouvert, puis « Me retrouver » | Pas de zoom forcé, la ligne du joueur est visible | ☐ | ☐ |
| 13 | « Tournoi en cours » sur le plus petit écran disponible | Les deux boutons sont accessibles, rien n'est coupé | ☐ | ☐ |
| 14 | Texte agrandi dans les réglages iOS | Pas de texte coupé sur les écrans 10 à 13 | ☐ | ☐ |
| 15 | Jouer 30 minutes | Pas de ralentissement ni de chauffe anormale | ☐ | ☐ |
| 16 | Finir un match, ouvrir « Détail » | Texte entier lisible, sans défilement de côté | ☐ | ☐ |
| 17 | Passer une fin de saison | Bilan affiché une seule fois, puis nouvelle saison | ☐ | ☐ |
| 18 | À 32 ans ou plus : prendre sa retraite, puis « Reprendre la compétition » | Deux confirmations, carrière identique ensuite | ☐ | ☐ |
| 19 | Mentions légales, lien vers GitHub | Le lien s'ouvre à part, la carrière reste ouverte | ☐ | ☐ |

Safari peut effacer les données d'un site non installé resté sans visite pendant 7 jours : garder un export régulier.
