# WORLD TENNIS CAREER — V9.1.0

## Interface « Tennis Manager Next-Gen »
- Thème sombre bleu nuit / ardoise, actions en vert néon, accents cyan et doré.
- Navigation principale en 5 onglets : Accueil, Calendrier, Match, Entraînement, Équipe (vues secondaires dans ⋯).
- Écrans allégés : informations non obligatoires retirées, gros boutons tactiles (≥ 44 px).

## Accueil, Calendrier, Entraînement, Équipe
- Accueil : fiche concise (classement, forme, fatigue, solde), CTA « Prochain match » / « Semaine suivante », prochain tournoi et derniers résultats.
- Calendrier : sélecteur de semaine, filtres, cartes avec « S’inscrire », bannière wild card dorée, tableau du tournoi.
- Entraînement : trio énergie / fatigue / XP, 6 attributs, actions directes + récupération / déplacements.
- Équipe & finances : solde / revenus / dépenses, sponsor, staff compact, journal financier, bloc Sauvegarde & Carrière (Exporter / Importer / Nouvelle carrière).

## Visée interactive en match
- Zones cliquables sur le court (service : Extérieur, Corps, Au T ; échange : Croisé, Long de ligne, Amortie, Montée au filet).
- Aucun pourcentage ni statistique affiché sur les zones ou l’écran Match.
- Les zones alimentent `serveTarget` / `rallyPlan` / `target` / `intent` du moteur et la trajectoire d’animation.

## Compatibilité
- Sauvegardes `wtc-v60-career` (:backup / :previous) toujours lues ; migration vers version `9.1.0`.
- Cache PWA `wtc-v910-career-cache`.
