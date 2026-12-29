# WORLD TENNIS CAREER — V8.7

## Objectif
Version de stabilisation : corrections de bugs, intégrité des données et accès mobile. Aucun nouveau gros système de gameplay n’est ajouté.

## Corrections livrées

1. **Âge** — calculé depuis l’année de naissance et l’année simulée (2027 + saison - 1).
2. **ATP Race** — classement calculé pour le joueur et les 500 adversaires depuis des historiques de points Race dédiés. Le classement complet est affiché, les huit premiers sont identifiés et l’accès aux ATP Finals vérifie la position Race.
3. **Objectifs saisonniers** — compteurs de saison séparés des statistiques de carrière, objectifs renouvelés au changement de saison, résultats archivés et récompenses versées une seule fois.
4. **Terminer le match** — suppression du plafond arbitraire de 300 points. La simulation est bornée à 5 000 points puis utilise un filet de sécurité déterministe si nécessaire. Le résultat n’est appliqué que si `match.finished` est vrai.
5. **Sauvegardes** — validation de structure avant import, migration vers V8.7, copie locale de secours, conservation de la version précédente, horodatage pour choisir la copie la plus récente et gestion des erreurs d’écriture.
6. **Navigation iPhone** — les 17 pages existantes sont accessibles depuis le panneau Plus, regroupées en Carrière, Compétition, Développement, Gestion et Historique. Une action ouvre le panneau, la seconde ouvre la page.
7. **Sponsors et versions** — aucun versement à la signature ; premier versement après une semaine simulée, puis un paiement hebdomadaire. Version visible et interne harmonisée en V8.7 ; cache PWA renouvelé.
8. **Stabilité supplémentaire** — les références du match en cours sont reconnectées aux objets de tournoi et d’adversaire après actualisation de l’état. Le bouton Nouvelle carrière efface également les copies de secours pour ne pas restaurer l’ancienne carrière. Le zoom iOS n’est plus bloqué par le viewport ou un gestionnaire gestuel.

## Fichiers modifiés

- `src/app.js`
- `src/engine.js`
- `index.html`
- `styles.css`
- `sw.js`
- `manifest.webmanifest`
- `README.md`
- `tests/engine.test.mjs`
- `tests/team-contracts.test.mjs`

## Tests

- 26 tests d’origine conservés et exécutés.
- 16 tests supplémentaires ajoutés pour les corrections V8.7.
- Résultat final : **42/42 réussis**.

## Limites connues / non réalisées

- L’export JSON téléchargeable automatique au démarrage d’une migration n’est pas déclenché : iOS Safari peut bloquer un téléchargement sans geste explicite de l’utilisateur. À la place, V8.7 crée automatiquement une copie locale de secours avant migration et conserve une version précédente ; le téléchargement JSON reste accessible via Exporter.
- Les tests automatisés ne remplacent pas un test réel sur iPhone Safari / PWA. La checklist manuelle de validation est fournie avec la livraison.
- L’âge est exact à l’année simulée près, mais l’interface ne recueille pas le jour et le mois de naissance.
- Aucun système graphique, audio, de monétisation ou de gameplay majeur n’a été ajouté : ces travaux restent pour les versions ultérieures après validation de V8.7.
