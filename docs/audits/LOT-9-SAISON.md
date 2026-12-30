# Lot 9 — Saison et objectifs

Branche `feat/lot-9-saison`. Rien n'est fusionné ni publié.

**Trois niveaux d'objectifs**, choisis selon le rang au début de la saison. Avant, ils étaient identiques à vie.

| Rang | Objectif 1 (300 €) | Objectif 2 (450 €) | Objectif 3 (1 500 €) |
|---|---|---|---|
| Au-delà du 200e | Remporter 12 matchs | Disputer 18 matchs | Remporter un titre |
| 51e à 200e | Remporter 18 matchs | Battre 5 joueurs du Top 100 | Remporter un titre |
| 1er à 50e | Remporter 25 matchs | Battre 2 joueurs du Top 20 | Remporter un titre |

Les **primes ne changent pas** : 2 250 € par saison à tous les niveaux. Le premier niveau est celui d'aujourd'hui. Les objectifs en cours d'une carrière existante restent en place jusqu'à la saison suivante.

**Bilan de fin de saison.** Il s'affiche une fois : classement, victoires, finales, gains, objectifs, titres, plus belle victoire. Il se relit dans Palmarès & records. Si la page est rechargée pendant le bilan, il revient, sans rien verser.

**Records ajoutés :** plus belle victoire, victoires contre le Top 10, meilleure saison en victoires et en titres, meilleure fin de saison, plus gros gain.

**Fichiers :** `engine.js`, `season-review.js` (nouveau), `app.js`, `sw.js`, `engine-lock.mjs`, `lot9-saison.test.mjs`.

**Défaut trouvé et corrigé pendant le contrôle :** le message « Nouvelle semaine » recouvrait le bilan. Il attend maintenant sa fermeture.

**Limite :** les totaux « gains » et « finales » viennent des matchs gardés dans l'historique. Une saison jouée avant l'enregistrement de ces données peut donc être incomplète.

**Faisabilité mesurée** sur quatre carrières simulées (5 à 6 saisons) :
- « 18 victoires », « 25 victoires » et « un titre » sont atteints dans presque toutes les saisons concernées.
- « Battre 5 joueurs du Top 100 » : réussi vers le 60e rang, difficile vers le 115e.
- « Battre 3 joueurs du Top 20 » n'était réussi qu'exceptionnellement avec les règles actuelles (1 à 2 victoires par saison). L'objectif est donc ramené à **2**, dans le lot 11.
