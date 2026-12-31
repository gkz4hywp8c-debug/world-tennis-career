# World Tennis Career V10.8.0

Mise en ligne le 31 décembre 2026, avec l'accord du propriétaire.

## Boutique de style (`src/boutique.js`)
- Nouveau sous-onglet Accueil › Boutique : 14 articles (tenues, tête, raquettes, stades), achetés en pièces.
- Pièces : 100 offertes, victoire +20, défaite +5, tournoi gagné +50. Un match n'est payé qu'une fois.
- Apparence seulement : visage, joueur et stade en vue 3D. Le terrain garde la couleur de sa surface. La vue 2D ne change pas. Ni moteur, ni probabilités, ni progression modifiés.
- Clé séparée `wtc-boutique-v1`, propre à l'appareil : conservée avec une nouvelle carrière, absente de la sauvegarde et de l'export. Un contenu abîmé est mis de côté sous `wtc-boutique-v1:abime`.

## Publicité (`src/pub.js`)
- Panneaux de sponsors autour du court : essayés puis retirés à la demande du propriétaire. Le fond du court est celui de la V10.7.0.
- Vidéo facultative contre des pièces (5 par jour au plus) : code prêt, **aucune régie branchée**. Sans régie, aucun bouton n'apparaît et rien n'est chargé depuis internet.
- La version d'essai du propriétaire (`meta wtc-essai`) montre de fausses pubs et de faux packs, annoncés comme exemples.

## Barre du haut retirée (téléphone)
- Logo, numéro de version, « Sauvegardé » et « ? » ne s'affichent plus en haut. La version est en bas d'Options, le guide dans Options.
- Une étiquette n'apparaît en haut **que si la sauvegarde a un problème** (copie de secours, refus, conflit). Les messages d'alerte existants sont inchangés.
- Sur ordinateur, la barre reste : elle porte les onglets.

## Aide (`src/aide.js`)
- Carte « Besoin d'aide ? » en haut des Options : guide, règles, classement, énergie, sauvegarde. Remplace l'encadré « Guide du jeu », sans rien retirer. Les règles citées sont vérifiées contre le moteur (`tests/aide.test.mjs`).

## Nouveau logo « Boule de feu »
- Choisi par le propriétaire (n° 8). Icône du téléphone, favicon, écran de création et image de partage (1200 × 630). Les deux tests de couleur des icônes vérifient désormais le violet du nouveau logo au lieu de l'ancien orange.

## Non fait
- Aucun paiement réel : il faut un hébergement autorisant la vente, un compte éditeur et une vérification des achats.
- Tests : `tests/boutique.test.mjs`. Aucun test existant affaibli ; seuls les numéros de version ont changé.
