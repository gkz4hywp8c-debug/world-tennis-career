# CHANGELOG — World Tennis Career V10.5.7

## Sauvegardes
- Stockage compact sans perte (`save-codec.js`) : une carrière occupe environ quatre à cinq fois moins de place. Les anciennes sauvegardes JSON restent lisibles ; les fichiers exportés restent du JSON ordinaire.
- Chaque écriture est relue. `:previous` n'est retirée que si l'espace manque **et** qu'une copie plus récente est écrite, relue et valide. Aucune autre copie n'est retirée pour faire de la place.
- Trois états distincts, affichés au joueur : principale réussie, copie de secours uniquement, échec.
- Rien n'est écrit tant que le démarrage n'a pas abouti.

## Imports et restauration
- Tout est validé avant la première écriture. En cas d'échec, toutes les clés reprennent leur valeur d'avant ; en cas de coupure, un journal fait revenir l'ancienne carrière au lancement suivant.

## Validation profonde (`save-guard.js`)
- Les défauts réparables sont neutralisés, le reste est refusé. Une carrière saine n'est pas modifiée.

## Plusieurs onglets
- Un onglet dépassé ne peut plus écrire : il propose d'exporter sa version ou de charger la plus récente.

## Sécurité HTML
- Les champs importés sont échappés (17 relevés à l'audit, plus `travel.consecutiveWeeksAway` trouvé par les nouveaux tests).

## Écran de secours (`rescue.js`)
- Chargé séparément du jeu : télécharger, restaurer ou importer même si le jeu ne démarre pas.

## À savoir avant publication
- **Pas de retour en arrière simple** : les versions ≤ 10.5.6 ne lisent pas les sauvegardes compactes et affichent l'écran de création. Un problème après publication doit être corrigé par une version plus récente.
