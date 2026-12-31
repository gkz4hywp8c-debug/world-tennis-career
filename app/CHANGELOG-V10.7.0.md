# World Tennis Career V10.7.0

Non publiée : en attente de l'accord du propriétaire. Contient aussi l'animation de la V10.6.1, jamais publiée séparément.

## Match en plein écran (téléphone et tablette)
- Le court occupe tout l'écran ; score, boutons et onglets flottent dessus.
- La caméra tient compte de la place prise par le score et les boutons : les deux joueurs restent visibles, même sur un écran de 320 × 568.
- « Balle de break » s'affiche sous le court, et laisse la place au résultat du point.
- Le bouton « Finir » n'est plus rogné sur les très petits écrans.
- La vue 2D montre le court entier.

## Style cartoon sur toute l'application
- Cartes claires à contour épais, boutons francs, titres et icônes d'onglets redessinés, fond violet.
- Le visage du joueur apparaît sur l'accueil et la fiche : content, neutre ou inquiet selon l'énergie et le stress (`src/visage.js`).

- Après l'essai du propriétaire : mêmes bords et même espace entre les blocs sur tous les écrans (trou de 100 px sous le tableau du tournoi, ligne et carte décalées, cadenas mal dessiné).

## Ce qui ne change pas
- Moteur, probabilités, score, règles, carrières et sauvegardes. Dans `src/engine.js`, seul le numéro de version change.
- Tous les boutons et tous les écrans sont conservés.

## Technique
- `cartoon.css` est chargé après `styles.css`, qui n'est pas modifié.
- Polices Lilita One et Baloo 2 (licence OFL, `fonts/LICENCES.txt`), servies par le jeu et disponibles hors ligne.
- Le script de publication copie maintenant `cartoon.css` et `fonts`.
- Tests : `tests/theme-cartoon.test.mjs`.

- Suite complète : 686/686, dont 5 nouveaux. Contrastes contrôlés sur téléphones simulés et ordinateur ; pas d'essai sur un vrai iPhone.
