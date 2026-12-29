# WORLD TENNIS CAREER — V9.0.4

Correctifs de carrière, d’interface et de sauvegarde. Les probabilités et les règles de score de `src/engine.js` sont inchangées.

## Priorité 1

- Les boutons d’interview appellent `pressAction()`. « Humble et positif » augmente la popularité et la réputation presse ; « Ambitieux » augmente davantage la popularité, avec un léger gain de réputation. Les deux ajoutent un peu de stress.
- « Vos déclarations précédentes » lit `state.pressHistory` et affiche la réponse ainsi que l’effet de popularité. Les anciennes entrées `{ text }` sont migrées.
- Le plan tactique préparé, y compris « auto » (`recommendedStrategy()`, qui peut renvoyer `net`), est transmis aux points via `match.strategy`. Les choix en match (`intent`, `target`, service, retour) restent indépendants. Le plan actif est affiché sur l’écran Match et s’applique à tous les matchs du tournoi de la semaine.
- Au passage de saison, les statuts des tournois et `worldMatches` sont remis à zéro. Une sauvegarde déjà en saison 2 sans match joué cette saison est migrée de la même façon.

## Priorité 2

- Exporter, Importer et Nouvelle carrière sont disponibles dans la barre latérale sur ordinateur. Le menu Plus mobile les conserve.
- La page Équipe & finances affiche l’offre sponsor, le contrat, les semaines restantes, le montant hebdomadaire et le bonus agent. La signature se fait avec « Signer le contrat ».
- Le tableau du tournoi s’affiche dans le calendrier pendant un tournoi actif, y compris en qualifications.
- Le tournoi actif enregistre le pays et la distance. Un changement de pays facture le déplacement et met à jour le suivi des voyages.
- Une wild card annoncée peut être acceptée ou refusée depuis le calendrier. L’acceptation inscrit le joueur sans le filtre de classement.

## Priorité 3

- L’année de naissance (1990–2010), la taille (150–215 cm) et le poids (45–120 kg) sont contrôlés avant la création.
- L’entraînement ciblé du style tactique indique « tactique ».
- L’accueil affiche le libellé français du style de jeu.
- Interface, sauvegarde et nom d’export sont en V9.0.4. Les anciennes sauvegardes restent lisibles via les clés `wtc-v60-career`, `:backup` et `:previous`.
- Les confirmations (nouvelle carrière, simulation du match, fin de contrat) utilisent la boîte du jeu.
- Le résultat du point est annoncé avec `aria-live="polite"`.
- Code mort retiré : `hireCoach()`, `hireStaff()` et les sélecteurs `[data-press]`, `[data-hire]`, `[data-staff]`.

## Sauvegarde et finition

- L’historique de classement des adversaires n’est plus accumulé semaine après semaine : il n’était pas affiché et faisait dépasser le quota `localStorage` avant la fin de la saison 1. La sauvegarde de fin de saison tient de nouveau dans le stockage local, et un rechargement en saison 2 conserve la saison.
- Une élimination en qualifications est libellée « Éliminé · qualifications ».
- La tuile active du menu Plus reste lisible.

## Fichiers modifiés

- `index.html`, `styles.css`, `sw.js`, `manifest.webmanifest`, `README.md`
- `src/app.js`, `src/engine.js`, `src/match-screen.js`, `src/career-memory.js`
- `tests/career-fixes-v904.test.mjs` et tests de version / migration mis à jour

## Tests

Commande : `node --test tests/*.test.mjs`

Résultat exact : **125 tests, 125 réussis, 0 échoué, 0 annulé, 0 ignoré**.
