# Lot 11 — Préparation à la commercialisation

Branche `feat/lot-11-preparation`. Rien n'est fusionné ni publié.

| Point | Fait | Reste |
|---|---|---|
| B12, mentions légales | Plus de mention à trous. Hébergeur exact (GitHub Pages), contact par la page du projet, information sur les adresses IP | **Votre nom, votre adresse et un contact** si le jeu est vendu. Avis juridique conseillé |
| R3, iPhone réel | Fiche de 19 essais prête | **À remplir par une personne sur un vrai iPhone.** Je n'ai pas fait cet essai |
| R04, nom « WTT » | Rien : c'est le sigle de World Table Tennis | **Votre décision, après avis juridique** |
| R6, numéro de version | V10.6.0 partout, cache renouvelé, contrôle de publication adapté | – |

## Mise à jour d'un joueur

Essai dans Chromium avec les fichiers de la version en ligne (V10.5.7), puis la V10.6.0 au même endroit, un match en cours : `sondes-lot-11/mise-a-jour.mjs`.

- Carrière identique : match, argent, points, qualités et 500 adversaires.
- Un seul cache après la mise à jour, l'ancien est retiré.
- Le jeu s'ouvre ensuite hors ligne, sans erreur.

## Tests adaptés

- Les tests qui vérifiaient « 10.5.7 » vérifient « 10.6.0 ».
- Celui qui exigeait des mentions à trous exige maintenant de vraies mentions.
