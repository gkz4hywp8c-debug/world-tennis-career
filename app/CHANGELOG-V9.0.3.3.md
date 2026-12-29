# WORLD TENNIS CAREER — V9.0.3.3

## Dernière passe animation

- Préparation de service conservée et raccourcie à 220 ms avant le premier contact ; les durées cibles sont mesurées du contact initial à la fin du point.
- Accélération et normalisation de la durée visuelle : la séquence est ramenée à une durée cible selon le nombre réel de contacts animés. Cible : 1,5 s pour un ace, 2,5 s pour 2 à 4 contacts, 3 à 4,5 s pour 5 à 8, puis progression jusqu'à 6 s.
- Traînée de balle réduite de 12 à 7 unités au maximum ; rebond en anneau vide conservé.
- Position de base du joueur pilotée par la tactique : défense reculée (y=146), équilibré (y=138), attaque avancée (y=130). Le choix Filet adopte une base avancée (y=108) après la montée.
- Les simulations « Simuler le jeu » et « Simuler le match » invalident et arrêtent une animation active avant la simulation. Le score provisoire et le rappel de fin d'animation sont annulés ensemble.
- Résultat du point affiché avec un libellé précis et le nombre de frappes au singulier/pluriel.
- Cache PWA et version d'interface mis à jour en 9.0.3.3. Le format et la version des sauvegardes restent inchangés.
- Aucun changement dans `src/engine.js`, les probabilités, les règles de score ou les résultats du moteur.

## Mesures — génération déterministe de 1 000 échanges

### Durée du premier contact à la fin

| Contacts animés | Durée mesurée | Cible | Résultat |
|---:|---:|---:|---|
| 1 (ace) | 1,50 s | 1,2–1,8 s | Conforme |
| 3 (point court, catégorie 2–4) | 2,50 s | 2–3 s | Conforme |
| 5 | 3,00 s | 3–4,5 s | Conforme |
| 7 | 4,00 s | 3–4,5 s | Conforme |
| 9 | 4,80 s | accélération, ≤6 s | Conforme |

### Zones de rebond

5 000 rebonds observés dans les 1 000 séquences :

| Axe | Zone | Nombre | Part |
|---|---|---:|---:|
| Largeur | Gauche | 2 041 | 40,82 % |
| Largeur | Centre | 1 439 | 28,78 % |
| Largeur | Droite | 1 520 | 30,40 % |
| Profondeur | Courte | 1 000 | 20,00 % |
| Profondeur | Mi-court | 372 | 7,44 % |
| Profondeur | Profonde | 3 628 | 72,56 % |

Maximum de balles centrales consécutives hors tactique Centre : **1** (limite demandée : 2).

### Tactiques et géométrie

- Position de base mesurée : Défense y=146 ; Équilibré y=138 ; Attaque y=130 (unités du court, joueur du bas).
- Filet : 3,05 s mesurées en zone de volée sur la fenêtre analysée après la montée, soit 82,8 % de cette fenêtre.
- Distance balle/raquette au contact : maximum mesuré `1,78 × 10⁻¹⁵` unité (seuil défini : 1,5 ; résultat numériquement nul).
- Largeur du court : rectangle de jeu = 80 unités sur 100 dans le viewBox, soit **80 %** de la largeur de la carte SVG.

## Tests automatisés

Commande : `node --test tests/*.test.mjs`

Résultat exact : **118 tests, 118 réussis, 0 échoué, 0 annulé, 0 ignoré**.

Les tests couvrent les séquences, durées, répartition des rebonds, tactiques, contacts, transitions et les suites de tests précédentes. Les interactions graphiques réelles sur iPhone ne peuvent pas être certifiées par Node ; elles figurent dans la checklist manuelle.
