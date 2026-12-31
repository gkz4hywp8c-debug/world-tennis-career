# World Tennis Career V10.6.1

Non publiée : en attente de l'accord du propriétaire.

## Nouvelle animation des matchs : « Cartoon dynamique »
- Joueurs dessinés et articulés : service, coup droit, revers, course, déception, joie. Gauchers et droitiers respectés.
- Impacts, traînée de balle, « ZOU ! », « TOC ! », « BOUM ! », et « FILET ! » ou « DEHORS ! » sur les fautes.
- Gros plan avec tribunes en fête et confettis sur vos aces, vos coups gagnants, les breaks, sets et matchs.
- Une ambiance de couleurs par surface : dur, terre battue, gazon, indoor.
- Une balle dehors tombe vraiment derrière la ligne (elle rebondissait dans le court).
- Le son du résultat est joué à la fin du point. Avant, il en dévoilait l'issue dès le service.

## Ce qui ne change pas
- Moteur, probabilités, score, règles du tennis, carrières et sauvegardes. Dans `src/engine.js`, seul le numéro de version change.
- Vue 2D, pause, vitesses ×1 ×2 ×3, « Moments forts », « Finir ».
- Sans canvas, l'ancien court s'affiche. Si le téléphone peine, la finesse de l'image baisse d'elle-même.
- Le réglage iOS « Réduire les animations » coupe les tremblements, les confettis et les mouvements de caméra.

## À savoir
- Un point dure plus longtemps qu'avant à vitesse ×1 : environ 1 à 5 secondes de plus, gros plan compris.

## Technique
- `src/cartoon-court.js` dessine sur un canvas posé sur le court SVG d'origine. Il lit la chronologie de `buildTimeline` et ne décide de rien.
- Tests : `tests/cartoon-court.test.mjs`.
