# World Tennis Career V10.7.0

Mise en ligne autorisée par le propriétaire le 31 décembre 2026. Contient aussi l'animation de la V10.6.1, jamais publiée séparément.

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

## Tutoriel « Le guide » et fin du premier match imposé

- **Plus de match obligatoire** : créer un joueur n'inscrit plus à un tournoi, ne paie plus de voyage (125 €) et ne lance plus de match. On arrive sur l'Accueil. Bouton renommé « Créer mon joueur ». L'inscription manuelle et « Prochain match » ne changent pas.
- **Le guide** (`src/tutorial.js`) : une balle montre chaque bouton sur les vrais écrans, en 7 étapes. Le reste est assombri et bloqué : aucune action de carrière n'est possible par erreur. « Retour », « Passer », « Continuer plus tard », reprise après fermeture.
- **Match amical** (`src/tutorial-match.js`) : vrai calcul des points sur des copies. Ni points, ni argent, ni XP, ni fatigue, ni réglage modifié. Le résultat n'est pas truqué. Facultatif (« Sans match »).
- **Revoir** : bouton « ? » et Options, en entier ou par partie.
- **Progression** : clé séparée `wtc-tutorial-v1`, hors sauvegarde et hors export. Une carrière existante n'est jamais interrompue par le guide.
- **Test modifié, avec accord du propriétaire** : `mobile-experience.test.mjs`, les deux seules lignes qui exigeaient l'inscription automatique vérifient maintenant l'absence d'inscription, de débit et de match. Nouveau fichier `tests/tutoriel.test.mjs`.
- **Ancien défaut corrigé** : en paysage, le menu mobile géant ne recouvre plus le match.
- Moteur, points, classement, primes et format de sauvegarde inchangés.

## Sous-onglets à la place du menu « ••• »

- Choix du propriétaire (proposition n° 1). Les pages sont en haut de leur onglet : **Accueil** (Accueil, Objectifs, Actus, Options), **Calendrier** (Tournois, Classement, Race, Rivalités), **Carrière** (Argent, Joueur, Stats, Palmarès, Historique). Mentions légales : en bas d'Options.
- Exporter, Importer, Nouvelle carrière et Restaurer avant-import : dans Carrière et dans Options. Aucune page ni fonction supprimée.
- L'onglet du bas reste allumé sur ses pages. Le guide montre les sous-onglets.
- L'ancien menu reste dans `index.html` mais n'est plus affiché : ses boutons de sauvegarde sont branchés avant tout affichage.
- Nouveau fichier `src/sous-onglets.js`, nouveaux tests `tests/sous-onglets.test.mjs`. Aucun test existant modifié pour ce changement.
