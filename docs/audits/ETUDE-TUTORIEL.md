# Tutoriel interactif — étude avant développement (V10.5.7)

Base étudiée : `fix/lot-3a-v10.5.7`. **Aucun fichier du jeu n'est modifié** : ce rapport est le seul ajout.
Relevés faits dans le code et dans Chromium, sur un écran de 390 × 844. Rien n'a été testé sur un vrai iPhone ni dans Safari.

## 1. À décider avant de commencer

**Le joueur ne frappe pas la balle lui-même dans WORLD TENNIS CAREER.** Service, coups droits, revers et déplacements sont joués automatiquement et animés. Il n'existe aucun bouton pour servir, frapper ou se déplacer.

Le tutoriel peut donc **montrer et expliquer** ces gestes, puis faire **essayer les vraies commandes** : plan de jeu, pause, vitesse, moments forts, vue 2D/3D, son, « Finir ». Ajouter des coups contrôlés au doigt serait un nouveau système de jeu, avec un effet sur les probabilités de victoire. Je ne le propose pas ici.

| N° | Décision | Ma recommandation |
|---|---|---|
| T1 | Gestes de tennis | Les montrer au ralenti et faire essayer les vraies commandes, sans créer de coups manuels |
| T2 | Ordre | Bienvenue → création du joueur → visite des onglets → match d'entraînement |
| T3 | Après le tutoriel, ou après « Passer » | Arriver sur l'Accueil, avec un bouton « Jouer mon premier tournoi ». Plus d'inscription automatique |
| T4 | Longueur de la visite | Les 5 onglets principaux un par un, puis les 11 pages du menu « Plus » par groupes |
| T5 | Joueurs ayant déjà une carrière | Aucun lancement automatique, seulement « Voir le tutoriel » dans les Options |

T3 a un effet concret. Aujourd'hui, « Créer mon joueur et jouer » inscrit au premier tournoi sans demander. Lors du relevé, le joueur partait pour les États-Unis et **125 € de déplacement étaient déjà débités** à son arrivée dans le match. Avec T3, c'est lui qui choisit ; le coût ne change pas.

## 2. Fonctionnement actuel

**Premier lancement**
1. Sans sauvegarde, `init()` affiche l'écran de création (`#setup`).
2. `createCareer()` crée le joueur et les 500 adversaires, puis enregistre.
3. Elle inscrit au premier tournoi accessible (`enterTournament(firstOffer.id)`) et ouvre le match, qui démarre seul.

**« Tutoriel » existant** : le bouton « ? » en haut à droite affiche un simple message de deux phrases. Le champ `firstMatchGuidanceDismissed` est enregistré mais ne commande plus aucun affichage.

**Onglets réels** (tous ouverts pendant le relevé, sans erreur)

| Emplacement | Pages |
|---|---|
| Barre du bas (5) | Accueil, Calendrier, Match, Entraînement, Carrière |
| Plus › Carrière (4) | Joueur, Statistiques, Historique, Objectifs |
| Plus › Compétition (4) | Classement, Race WTT, Palmarès, Rivalités |
| Plus › Médias (1) | Actualités |
| Plus › Réglages (2) | Options, Mentions légales |

Sur ordinateur, la barre du bas est remplacée par une barre en haut : le guide devra viser celle qui est visible.

**Commandes réelles du match** (cibles de 48 px de haut) : Retour, 2D/3D, Son, Pause, Moments forts / Complet, Vitesse ×1 ×2 ×3, Finir.

**Choix tactiques réels**
- Avant un tournoi, dans Calendrier › Préparation, une fois par semaine : Repos, Entraînement, ou un plan (Adapter au profil adverse, Équilibré, Attaquer tôt, Faire jouer, Varier le jeu, Cibler le revers…).
- Entre deux sets, avec la « Causerie express » : Service-Volée, Fond de court ou Variation.

**Visite et sauvegarde** : après la création, j'ai mis le match en pause puis ouvert les 15 autres pages. La comparaison des sauvegardes ne montre **aucune différence**. Visiter est donc sans effet. En revanche, les boutons présents dans les pages (se reposer, s'entraîner, recruter…) agissent sur la carrière : ils devront être bloqués pendant la visite.

## 3. Parcours proposé

19 étapes. L'indicateur affiche la partie et l'étape, par exemple « Visite · 3/9 ». « Quitter » est toujours visible.

### Partie A — Bienvenue (1 étape)

Logo, puis un texte court : « Créez votre joueur, choisissez vos tournois, gérez votre énergie et votre argent, et montez au classement mondial. » Trois lignes présentent le parcours : créer son joueur, visiter le jeu, jouer un match d'entraînement.
Boutons : **« Commencer le tutoriel »** et **« Passer »**.

La création du joueur, inchangée, vient ensuite : les onglets ont besoin d'une carrière pour afficher un contenu réel.

### Partie B — Visite des onglets (9 étapes)

| Étape | Élément mis en évidence | Action demandée | Message résumé |
|---|---|---|---|
| B1 | Fiche d'accueil | Suivant | Votre rang, vos points, votre énergie, votre argent |
| B2 | Onglet Calendrier | Toucher l'onglet | C'est ici que l'on choisit un tournoi, un seul par semaine |
| B3 | Préparation | Suivant | Repos, entraînement ou plan : une préparation par semaine |
| B4 | Onglet Entraînement | Toucher l'onglet | Améliorer un geste coûte de l'énergie et de l'argent ; le repos rend de l'énergie |
| B5 | Onglet Carrière | Toucher l'onglet | Solde, sponsor, équipe, journal financier |
| B6 | Bouton « Plus » | Toucher le bouton | Toutes les autres pages sont ici |
| B7 | Groupes Carrière et Compétition | Toucher « Classement » | Joueur, Statistiques, Historique, Objectifs, Classement, Race WTT, Palmarès, Rivalités : une phrase par page |
| B8 | Groupes Médias et Réglages | Suivant | Actualités, Options, Mentions légales, et l'export de la sauvegarde |
| B9 | Onglet Match | Toucher l'onglet | « Passons sur le court » : ouvre l'entraînement, pas un match de carrière |

### Partie C — Match d'entraînement (8 étapes)

Adversaire fictif « Partenaire d'entraînement ». Bandeau permanent : **« Entraînement — rien n'est enregistré »**.

| Étape | Contenu | Le joueur… |
|---|---|---|
| C1 Score | 15, 30, 40, jeu ; égalité et avantage ; 6 jeux et 2 d'écart ; jeu décisif à 6-6 | touche la colonne « Jeux » du tableau |
| C2 Service | Un point servi. Le repère à côté du nom indique le serveur ; deux fautes donnent le point à l'adversaire | touche « Voir un service » |
| C3 Coup droit, revers | Deux échanges, chacun annoncé à l'écran au moment de la frappe | lance chaque démonstration |
| C4 Déplacements | Le joueur se replace seul ; sa position de départ dépend du plan | compare Fond de court et Service-Volée |
| C5 Plan de jeu | La vraie « Causerie express » et ses 3 plans | choisit un plan, puis voit un point |
| C6 Commandes | Pause, vitesse, moments forts, 2D/3D | utilise Pause puis Vitesse |
| C7 À vous | Fin de set à partir d'une situation annoncée, 5 jeux à 4 | joue librement et peut utiliser « Finir » |
| C8 Après un vrai match | Points, argent, XP et fatigue apparaissent dans un vrai tournoi, **pas ici** | touche « Suivant » |

- Un set complet dure 56 points en valeur médiane (de 29 à 100 sur 300 sets simulés). D'où le départ à 5-4 en C7. Le résultat n'est pas truqué : le joueur peut perdre.
- En C3, un échange contenant le geste voulu est sélectionné. Il est présenté comme une démonstration.

### Partie D — Fin (1 étape)

« Vous êtes prêt. » Boutons : **« Jouer mon premier tournoi »** (avec le coût du voyage indiqué) et **« Aller à l'accueil »**. Lors d'une relecture, seul le retour à l'accueil est proposé.

## 4. Intégration technique

### Fichiers concernés

| Fichier | Changement |
|---|---|
| `src/tutorial.js` **(nouveau)** | Étapes, progression, surbrillance, bulles, navigation |
| `src/tutorial-match.js` **(nouveau)** | Match d'entraînement isolé |
| `tutorial.css` **(nouveau)** | Styles du tutoriel, séparés de la feuille existante |
| `src/app.js` | Lancement, bouton « ? », boutons dans les Options, fin de `createCareer()`, note lors d'une nouvelle carrière |
| `index.html` | Lien vers `tutorial.css` |
| `sw.js` | Les trois nouveaux fichiers disponibles hors ligne |
| `tests/tutoriel.test.mjs` **(nouveau)** | Tests de la partie 5 |

**Non modifiés** : `engine.js` (moteur, points, Race, primes), `match-screen.js`, `point-animation.js`, `save-store.js`, `save-codec.js`, `save-guard.js`, `career-memory.js`, `career-status.js`.

Les simulations D7 utilisent leurs propres copies du jeu : cette étude ne les touche pas. Je propose malgré tout de ne développer qu'une fois D7 terminé.

### Progression

- Une clé séparée, `wtc-tutorial-v1` : état (en cours, terminé, passé ou quitté), étape et date. Elle n'entre ni dans la sauvegarde de carrière, ni dans l'export, ni dans la liste des clés de carrière.
- Elle est écrite à chaque changement d'étape, donc conservée si l'application se ferme.
- Si le stockage est plein ou bloqué, le tutoriel fonctionne sans mémoriser sa progression. Il n'affiche aucune alerte de sauvegarde.

| Situation au lancement | Comportement |
|---|---|
| Ni carrière ni note | Écran de bienvenue |
| Carrière existante, pas de note | Rien : ni lancement, ni écriture |
| En cours, puis application fermée | « Reprendre » ou « Quitter », à l'étape atteinte |
| Terminé, passé ou quitté | Rien ; « Reprendre » (si interrompu) ou « Revoir le tutoriel » dans les Options |
| Sauvegarde illisible ou écran de secours | Le tutoriel ne s'ouvre jamais |

Une personne qui a déjà joué et crée une nouvelle carrière ne doit pas être prise pour une débutante : la note « déjà vu » sera écrite à ce moment-là si elle manque.

Si l'application est fermée pendant la partie C, la leçon en cours recommence. Le score d'entraînement n'est volontairement pas conservé.

### Surbrillance

- Un cadre lumineux suit la position réelle de l'élément ; le reste est assombri. La position est recalculée après un défilement ou une rotation.
- Tous les appuis sont bloqués, sauf sur l'élément demandé et sur les boutons de la bulle. **Aucune action de carrière n'est possible par erreur.**
- La bulle se place au-dessus ou au-dessous, sans sortir de l'écran ni passer sous l'encoche.
- Si un élément est introuvable, l'étape propose « Suivant » : le joueur ne peut pas rester bloqué.
- Les écrans de secours et de conflit entre onglets restent toujours au-dessus.

### Isolement du match d'entraînement

Le moteur modifie l'adversaire pendant un match (constaté : le joueur reste intact, l'adversaire non). Réutiliser les vrais objets n'est donc pas acceptable.

1. Joueur et adversaire sont **fictifs**, créés pour l'occasion, sans lien avec la carrière.
2. Le module n'a accès ni à l'état de la carrière, ni à la fonction d'enregistrement, ni au stockage.
3. Il appelle le vrai calcul des points, mais **jamais** le règlement d'un match (`applyMatchResult`, `completeMatch`) : ni points, ni argent, ni XP, ni historique, ni fatigue, ni blessure.
4. Ses boutons sont interceptés avant les écouteurs généraux de l'application. Sans cela, « Moments forts » ou « Vitesse » changeraient les vrais réglages.
5. Si un vrai match est en cours, il reste en pause et inchangé, et se reprend ensuite depuis l'onglet Match.

### Design

Couleurs et boutons existants : fond bleu nuit, jaune-vert pour l'élément actif, bleu pour l'action principale.
- Boutons de 48 px minimum, texte de 16 px, contraste d'au moins 4,5:1.
- Fondu et légère montée de la bulle ; animations supprimées si l'iPhone demande de réduire les mouvements.
- Barre de progression et numéro d'étape, lisibles par VoiceOver ; utilisation possible au clavier.

## 5. Plan de tests

| Demande | Vérification |
|---|---|
| Premier lancement | Bienvenue affichée une seule fois ; aucun match ne démarre seul ; aucun débit |
| Terminé | Chaque étape parcourue ; aucun relancement au redémarrage |
| Interrompu | « Quitter » depuis **chacune** des 19 étapes ; jeu utilisable aussitôt |
| Application fermée | Rechargement à chaque étape, y compris pendant une animation |
| Reprise | Bonne étape ; note abîmée ou inconnue ignorée sans erreur |
| Passé | Depuis la bienvenue ; la création reste normale |
| Revoir | Depuis Options et « ? », y compris avec un vrai match en cours |
| Anciennes sauvegardes | Les 23 sauvegardes d'anciennes versions déjà utilisées au lot 3A : ni lancement, ni écriture |
| Aucun impact | Sauvegarde comparée **caractère par caractère** avant et après un tutoriel complet, match gagné puis perdu |

En complément :
- appuis en dehors de la cible, double appui, retour arrière, stockage plein, hors ligne, deux onglets ouverts ;
- chaque onglet présenté existe réellement, et chaque onglet du jeu est présenté : le test échouera si une page est ajoutée sans être expliquée ;
- écrans de 375, 390, 430 px et ordinateur : cible visible, bulle entière, aucune erreur ;
- les 594 tests actuels, sans en modifier aucun ;
- les nouveaux tests doivent échouer si l'on retire volontairement l'isolement.

**Point d'attention** : un test existant exige que la ligne d'inscription au premier tournoi reste dans `app.js`. Elle y restera, appelée par « Jouer mon premier tournoi ». Le test passera sans modification, mais son titre (« automatiquement inscrit ») ne décrira plus exactement le comportement.

À faire par vous avant publication : un essai sur un vrai iPhone, dans Safari et depuis l'écran d'accueil.

## 6. Risques

| Risque | Réponse |
|---|---|
| Tutoriel trop long | Étapes courtes, « Quitter » permanent, reprise à tout moment |
| Attente de coups contrôlés au doigt | C2 à C4 disent clairement que les gestes sont automatiques |
| Page modifiée plus tard | Test de correspondance entre onglets et étapes |
| Anciens fichiers en cache | Nouveaux fichiers ajoutés à la liste hors ligne et testés |

## 7. Réalisation proposée, après votre accord

1. Bienvenue, progression, Options.
2. Visite des onglets.
3. Match d'entraînement.
4. Vérifications complètes et rapport.

Le tout dans une branche dédiée, sans PR, fusion ni publication.
