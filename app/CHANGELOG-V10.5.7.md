# CHANGELOG — World Tennis Career V10.5.7

## Sauvegardes
- Stockage compact sans perte (`save-codec.js`) : une carrière occupe environ quatre à cinq fois moins de place. Les anciennes sauvegardes JSON restent lisibles ; les fichiers exportés restent du JSON ordinaire.
- Format compact 2 ; le format 1 des premières versions d’essai de la V10.5.7 reste lisible, et un onglet qui ne connaît que le format 1 refuse d’écraser le format 2.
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

## Classements
- **#501 n'est pas un bug de calcul.** Le monde compte 500 adversaires et le joueur : sans points, il est 501e. Le dernier adversaire a environ 55 points au départ, alors qu'un titre Futures 25 en rapporte 23. Simulations avec des attributs de 55 à 65 : #501 est quitté vers la semaine 19 (médiane). Avec les attributs par défaut : vers la semaine 30, parfois 51.
- Les points et les formules ne sont **pas modifiés**. Le bilan de match indique maintenant les points reçus et l'écart avec la place suivante.
- Vérifié : les points de fin de tournoi sont ajoutés une seule fois, à l'identique au mondial et à la Race ; la Race d'une saison ne dépasse jamais le total mondial.
- `rankPlayers()` : recherche par `Map` au lieu de `Array.find()`. Rangs identiques, y compris pour les égalités et les identifiants en double. C'est la seule différence du moteur avec la référence V10.5.3, et les tests l'exigent.

## Performances et historiques
- Historique des matchs, face-à-face, calendrier et journaux sont aussi stockés de façon compacte. **Aucune entrée n'est retirée.** Une carrière de 30 saisons (2 400 matchs) tient en trois copies dans 5 Mio.
- Une action enregistre une seule fois au lieu de deux, et rien n'est réécrit si rien n'a changé.

## Interface
- Bilan : « MATCH GAGNÉ », « MATCH PERDU » ou « TOURNOI GAGNÉ » (doré, après la finale seulement).
- « Tournoi en cours » : tour, prochain adversaire, face-à-face, énergie, points assurés, points du titre, tableau.
- Classement : bouton « Me retrouver » (aussi sur la Race), filtres « Mes adversaires » et « Espoirs ≤ 21 ans ». La recherche par nom existait déjà.
- Les notifications ne recouvrent plus le disque « Match » ni la barre d'actions du match.
- L'état « Copie de secours seule » n'est plus remplacé par « Sauvegarde locale indisponible ».
- Les causeries tactiques ne sont pas modifiées.

## À savoir avant publication
- **Pas de retour en arrière simple** : les versions ≤ 10.5.6 ne lisent pas les sauvegardes compactes et affichent l'écran de création. Un problème après publication doit être corrigé par une version plus récente.
