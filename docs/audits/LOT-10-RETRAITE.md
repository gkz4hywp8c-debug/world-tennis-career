# Lot 10 — Retraite et héritage

Branche `feat/lot-10-retraite`. Rien n'est fusionné ni publié.

- **Retraite libre dès 32 ans**, en bas de la page Carrière. Elle n'est jamais imposée. Deux confirmations, impossible en plein tournoi.
- **Carrière terminée :** l'accueil montre le bilan (titres, Majeurs, meilleur rang, gains, plus grand rival). Toutes les pages restent consultables et l'export fonctionne.
- **Changer d'avis :** « Reprendre la compétition » rend la carrière exactement dans son état d'avant. J'ai ajouté ce bouton pour qu'une erreur ne coûte jamais une carrière.
- **Grands joueurs :** les adversaires ayant fini une saison dans le Top 10 sont notés à leur départ (rang, saisons au sommet, tournois gagnés). Pour une carrière existante, le relevé commence après la mise à jour.

**Fichiers :** `legacy.js` (nouveau), `engine.js` (notes seulement), `app.js`, `save-guard.js`, `sw.js`, `styles.css`, `engine-lock.mjs`, `lot10-retraite.test.mjs`.

| Contrôle | Résultat |
|---|---|
| Circuit sur 6 saisons, avec et sans le lot | Identique, hasard compris |
| Carrière de 47 ans | Continue normalement |
| Annulation à chaque étape | Rien ne change |
| Rechargement, export, import | Carrière terminée conservée |
| Carrière reprise par une ancienne version du jeu | Pas bloquée |
