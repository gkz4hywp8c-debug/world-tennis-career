# World Tennis Career V10.6.0

Publiée le 31 décembre 2026 à la demande du propriétaire. Les carrières existantes s'ouvrent sans perte.

## Nouveautés
- **Bilan de match** court : ce qui a fait la différence, un conseil, et « Détail ».
- **Bilan de fin de saison**, records et objectifs adaptés à votre rang. Les primes sont conservées.
- **Retraite volontaire** dès 32 ans, jamais imposée et réversible. Les grands joueurs du circuit sont notés.
- **État du joueur** lisible, points à défendre au jour près, courbe de classement, rappel d'export.

## Corrections
- Tournois de 48 et 96 joueurs complets, têtes de série exemptées au premier tour.
- Un seul champion par tournoi, WTT Finals réservées aux huit premiers de la Race.
- Primes et points versés une seule fois ; salaires et sponsors datés de la bonne semaine.
- Relève du circuit de bon niveau, noms sans numéro.
- Import et effacement de carrière mieux protégés.
- Écran de match lisible, textes agrandis sur téléphone.

## Nouvelles règles sportives, pour les nouvelles carrières
- **Les 18 règles des lots 6 et 7 et la « solution allégée » sont actives** dans toute carrière créée en V10.6.0.
- **Une carrière commencée avant garde ses règles**, donc son classement. Rien n'y est écrit.
- Adversaires adaptés au tournoi, 19 meilleurs résultats comptés, petits tournois moins payés et fermés aux mieux classés, progression plus lente au sommet, déclin dès 30 ans.
- Les WTT 250 sont fermés aux 24 premiers : il leur reste 26 semaines de tournoi par saison.
- Seul écart avec la version simulée : 2 points au lieu de 1 pour une défaite au 2e tour d'un Contender 50, pour qu'un tour de plus rapporte toujours davantage.
- Limites connues : critère 4 manqué de peu, critère 1 rempli de justesse. Détail : `docs/audits/VERIFICATION-SOLUTION-ALLEGEE.md`.

## Reste à faire
- Compléter le nom et le contact de l'éditeur (`PUBLISHER` dans `src/app.js`) si le jeu est vendu.
- Remplir `TESTS-IPHONE-V10.6.0.md` sur un vrai téléphone.
- **Pas de retour en arrière simple :** une carrière commencée ou jouée en V10.6.0 doit rester en V10.6.0 ou plus.
