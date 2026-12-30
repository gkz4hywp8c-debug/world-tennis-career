# World Tennis Career V10.6.0

Version préparée, **non publiée**. Les carrières existantes s'ouvrent sans perte.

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

## Préparé, mais éteint
De nouvelles règles sportives sont incluses derrière un interrupteur (`src/rules.js`). **Il est éteint : les chances de gagner sont celles de la V10.5.7.** Détail : `docs/audits/LOT-6-EQUILIBRAGE.md` et `LOT-7-QUALITES.md`.

## Avant de publier
- Compléter le nom et le contact de l'éditeur (`PUBLISHER` dans `src/app.js`) si le jeu est vendu.
- Remplir `TESTS-IPHONE-V10.6.0.md` sur un vrai téléphone.
- **Pas de retour en arrière simple :** une carrière commencée ou jouée en V10.6.0 doit rester en V10.6.0 ou plus.
