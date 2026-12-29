# World Tennis Career V9.8.0

## Match logic
- Dernier frappeur aligné sur le vainqueur (fautes = perdant, gagnants = vainqueur)
- Pastille de service figée sur le serveur du point pendant l’animation
- Badges de résultat uniquement à l’impact ; purge entre points / pause / fin de jeu

## UI
- Échelle adversaire < joueur proche (~0.72–0.78×)
- Bouton Retour en `width:auto` ; icônes son/pause centrées
- Badge PAUSE immédiat au clic (re-render + pause anim)

## Technique
- Version 9.8.0 · cache `wtc-v980-career-cache` · clé `wtc-v60-career`
