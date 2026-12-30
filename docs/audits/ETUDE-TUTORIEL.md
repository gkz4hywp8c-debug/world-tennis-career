# Tutoriel interactif — étude avant développement (V10.5.7)

Base étudiée : `fix/lot-3a-v10.5.7`. **Aucun fichier du jeu n'est modifié** : ce rapport est le seul ajout.
Relevés faits dans le code et dans Chromium, sur un écran de 390 × 844. Rien n'a été testé sur un vrai iPhone ni dans Safari.

Version 2 : intègre la « Spécification complète — tutoriel interactif de premier lancement ».

## 1. Ce que la spécification a tranché, et ce qui reste à décider

**Tranché par la spécification**
- Commandes réelles uniquement : aucun coup manuel inventé.
- Ordre : bienvenue, création, onglets, joueur, tennis, saison, fin.
- Arrivée sur l'Accueil, sans inscription automatique.
- Onglets principaux un par un, menu « Plus » par groupes.
- Rien d'imposé aux joueurs existants ; tutoriel et ses trois parties accessibles depuis les Options.

**Reste à décider**

| N° | Sujet | Ma recommandation |
|---|---|---|
| S1 | **Exercices service, coups et déplacements.** La spécification demande de les « faire essayer », mais le jeu n'a **aucune commande** pour servir, frapper ou se déplacer : tout est joué et animé automatiquement | Le joueur lance chaque démonstration, l'observe et la rejoue ; il essaie ensuite pour de vrai le plan de jeu, la pause, la vitesse, les moments forts, la vue et « Finir » |
| S2 | **Un test existant exige l'inscription automatique** au premier tournoi (`tests/mobile-experience.test.mjs`, « un nouveau joueur est automatiquement inscrit »). Votre nouvelle règle dit l'inverse | Autoriser le remplacement des deux lignes de ce test qui cherchent ce code par une vérification plus forte : aucune inscription, aucun débit, arrivée sur l'Accueil. Le reste du test est conservé. L'autre solution serait de garder du code inutilisé pour le satisfaire |
| S3 | **Deux boutons pour la même action** : « Commencer mon aventure » et « Découvrir le jeu » mèneraient tous deux au parcours guidé | Garder « Commencer mon aventure » et « Passer le tutoriel » |
| S4 | **Classement et points à défendre** : leurs règles peuvent changer selon votre décision sur D7 | Écrire les textes de l'étape 6 après cette décision |

L'inscription automatique a aujourd'hui un coût : lors du relevé, le joueur partait pour les États-Unis et **125 € de déplacement étaient déjà débités** à son arrivée dans le match.

### Décisions du propriétaire (validées)

- **S1** : démonstrations lançables et rejouables, sans commande inventée. Le tutoriel dit que les échanges sont simulés par le moteur et fait essayer plan de jeu, pause, vitesse, moments forts, vue et « Finir ».
- **S2** : remplacement autorisé des **deux seules** assertions contradictoires. Vérifier : ni inscription, ni débit, ni tournoi lancé, ni calendrier modifié ; arrivée sur l'Accueil ; une inscription manuelle fonctionne ensuite. Aucun autre contrôle affaibli.
- **S3** : « Commencer mon aventure » et « Passer le tutoriel » seulement. Parcours indépendants dans les Options.
- **S4** : textes sur le classement, la Race et les points à défendre rédigés après l'approbation du barème D7.
- **« Prochain match »** : expliquer qu'il peut inscrire au tournoi conseillé et débiter le voyage. Fonctionnement inchangé.
- **Ordre** : rapport D7, décision sur D7, puis seulement développement du tutoriel sur une branche dédiée.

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

## 3. Parcours détaillé

L'indicateur affiche « Étape 3 sur 7 », avec une petite barre pour l'avancement dans l'étape. Chaque bulle propose « Retour » et « Passer ». Deux exceptions : aucun retour avant une création de joueur déjà validée, ni au milieu d'un point.

Le bouton « Passer » ouvre un choix clair : **« Continuer plus tard »** (reprise proposée) ou **« Passer le tutoriel »** (plus jamais proposé automatiquement).

### Étape 1 — Bienvenue

- Titre : WORLD TENNIS CAREER. Phrase : « Un joueur. Une carrière. Un objectif : devenir une légende du tennis. »
- Six promesses très courtes, une icône chacune : créer, participer, progresser, développer, gagner, durer.
- Fond de court déjà présent dans le jeu, sans animation d'attente.

### Étape 2 — Création du joueur

1. L'écran actuel, inchangé : nom, nationalité, style de jeu, et personnalisation avancée (année de naissance, main, revers, taille, poids).
2. Une aide au-dessus du formulaire, sans le masquer. Les caractéristiques de départ ne se choisissent pas une par une : elles sont identiques pour tous, puis ajustées par le **style de jeu**. C'est dit au moment du choix.
3. Après validation, présentation du profil **lue dans la carrière créée** : qualités, rang de départ, énergie, solde.

Aucun bonus. La création normale sert dans tous les cas, que le tutoriel soit suivi ou passé.

### Étape 3 — Visite des onglets

| Élément mis en évidence | Le joueur… | Idée transmise |
|---|---|---|
| Onglet Accueil | touche l'onglet | Rang, points, énergie, argent et état du joueur |
| Onglet Calendrier | touche l'onglet | Les tournois de la semaine |
| Onglet Match | touche l'onglet | Le court. Sans tournoi en cours, il n'y a pas de match à jouer |
| Onglet Entraînement | touche l'onglet | Séances, repos, récupération |
| Onglet Carrière | touche l'onglet | Solde, sponsor, équipe, journal financier, sauvegarde |
| Bouton « Plus » | touche le bouton | Toutes les autres pages |
| Groupe Carrière | touche « Joueur » | Joueur, Statistiques, Historique, Objectifs |
| Groupe Compétition | touche « Classement » | Classement, Race WTT, Palmarès, Rivalités |
| Groupes Médias et Réglages | touche « Suivant » | Actualités, Options, Mentions légales |

Les groupes sont ceux du jeu. Ils diffèrent des groupes indicatifs de la spécification : par exemple, le Palmarès est dans « Compétition » et l'Entraînement est un onglet principal.

### Étape 4 — Comprendre son joueur

Valeurs réelles du joueur créé, textes du jeu, aucun bouton d'action actif.

| Élément | Où | Ce qui est dit, conforme au moteur |
|---|---|---|
| Énergie | Accueil | À 90 % ou plus, vous jouez à votre niveau. En dessous, vous perdez des points ; sous 60 %, gros handicap |
| Forme | Accueil | Entre 36 et 64, peu d'effet. Haute, elle avantage ; basse, elle handicape |
| Stress | Accueil | Jusqu'à 20, aucun effet. Au-dessus, le handicap augmente. Chaque jour de repos le baisse de 9 |
| Confiance | Accueil | Même lecture que la forme ; elle remonte en gagnant |
| Caractéristiques | Plus › Joueur | Qualités techniques, physiques et mentales. Les améliorer coûte des **XP**, gagnés en match |
| Entraînement | Onglet Entraînement | Une séance coûte de l'**argent** et de l'énergie, **pas des XP** |
| Repos | Onglet Entraînement | Rend de l'énergie et fait avancer le calendrier |

Stress, forme et confiance ont des défauts connus, réservés au lot 3B. Si ce lot change leurs règles, ces textes devront suivre.

### Étape 5 — Apprendre à jouer

Bandeau permanent : **« Entraînement — rien n'est enregistré »**.

| Exercice | Contenu | Le joueur… |
|---|---|---|
| 1. Service | Le repère à côté du nom indique le serveur. Une première faute donne une seconde balle ; deux fautes donnent le point | lance un service et lit le résultat |
| 2. Coups | Coup droit et revers, annoncés à la frappe. Ce sont deux qualités distinctes de la fiche joueur | lance chaque démonstration |
| 3. Déplacements | Le joueur se replace seul ; sa position de départ dépend du plan | compare Fond de court et Service-Volée |
| 4. Tactique | La vraie « Causerie express » et ses 3 plans, puis les commandes Pause, Vitesse, Moments forts et 2D/3D | choisit un plan et utilise chaque commande |
| 5. Score | 15, 30, 40, égalité, avantage ; set à 6 jeux avec 2 d'écart ; jeu décisif à 6-6, en 7 points avec 2 d'écart ; match en 2 sets gagnants, 3 en Majeur | repère Sets, Jeux et Points au tableau |
| Match final | Fin de set à partir d'une situation annoncée : 5 jeux à 4 | joue librement, avec toutes les commandes |

- Un set complet dure 56 points en valeur médiane (29 à 100, sur 300 sets simulés). D'où le départ à 5-4.
- Le résultat n'est pas truqué : le joueur peut perdre.
- Dans l'exercice 2, un échange contenant le geste voulu est sélectionné et présenté comme une démonstration.

### Étape 6 — Comprendre la saison

| Sujet | Écran réel | Ce qui est dit |
|---|---|---|
| Classement mondial | Classement | Il ouvre l'accès aux tournois. Les points comptent un an, puis disparaissent |
| Points à défendre | Calendrier | Les points des quatre prochaines semaines qui vont expirer. Zéro pour un nouveau joueur |
| Race | Race WTT | Points de la saison uniquement. Les huit premiers vont aux WTT Finals |
| Tournois | Calendrier | Futures, Contender, WTT 250, 500, 1000, Majeurs, WTT Finals, avec les conditions d'accès **lues dans les données du jeu** |
| Une semaine | Calendrier | Un seul tournoi par semaine ; le voyage peut coûter de l'argent ; le repos fait passer des jours |
| Abandon | Calendrier | Compte comme une élimination au tour atteint : les points déjà acquis sont gardés |
| Objectifs | Objectifs | Ceux de la saison, avec leur récompense, et ceux de la carrière |

Aucun résultat ni classement fictif n'est affiché.

### Étape 7 — Fin

Titre : « C'est ton moment. » Message : « Ta carrière commence maintenant. Le circuit professionnel t'attend. À toi d'écrire ton histoire. »
Un seul bouton : **« Accéder à ma carrière »**, vers l'Accueil normal. Ni inscription, ni dépense, ni match, ni jour écoulé.

À l'arrivée, l'Accueil propose déjà « Prochain match ». Ce bouton **inscrit directement** au tournoi conseillé et paie le voyage, sans montrer le prix. L'étape 6 le dira clairement, car c'est probablement la première action du joueur. Le bouton lui-même n'est pas modifié.

### Parties séparées, depuis Options

| Accès | Contenu |
|---|---|
| Découvrir les menus | Étape 3 |
| Apprendre à jouer | Étape 5 |
| Comprendre le mode carrière | Étapes 4 et 6 |
| Revoir le tutoriel | Étapes 3 à 7, sans nouvelle création |

Une partie relancée seule ne change pas l'état « terminé » et n'efface jamais la carrière.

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

- Une clé séparée, `wtc-tutorial-v1` : état (en cours, à continuer, passé, terminé), étape et date. Elle n'entre ni dans la sauvegarde de carrière, ni dans l'export, ni dans la liste des clés de carrière.
- Elle est écrite à chaque changement d'étape, donc conservée si l'application se ferme.
- Si le stockage est plein ou bloqué, le tutoriel fonctionne sans mémoriser sa progression. Il n'affiche aucune alerte de sauvegarde.

| Situation au lancement | Comportement |
|---|---|
| Ni carrière ni note | Écran de bienvenue |
| Carrière existante, pas de note | Rien : ni lancement, ni écriture |
| En cours ou « Continuer plus tard » | « Reprendre » ou « Passer », à l'étape atteinte |
| Fermé juste après la création du joueur | Reprise à la présentation du profil, sans recréer le joueur |
| Terminé ou passé | Rien ; « Revoir le tutoriel » dans les Options |
| Sauvegarde illisible ou écran de secours | Le tutoriel ne s'ouvre jamais |

Une personne qui a déjà joué et crée une nouvelle carrière ne doit pas être prise pour une débutante : la note « déjà vu » sera écrite à ce moment-là si elle manque.

Si l'application est fermée pendant l'étape 5, l'exercice en cours recommence. Le score d'entraînement n'est volontairement pas conservé. Si l'écran passe en arrière-plan, l'animation se met en pause.

### Surbrillance

- Un cadre lumineux suit la position réelle de l'élément ; le reste est assombri. La position est recalculée après un défilement ou une rotation.
- Tous les appuis sont bloqués, sauf sur l'élément demandé et sur les boutons de la bulle. **Aucune action de carrière n'est possible par erreur.**
- La bulle se place au-dessus ou au-dessous, sans sortir de l'écran ni passer sous l'encoche.
- Si un élément est introuvable, l'étape propose « Suivant » : le joueur ne peut pas rester bloqué.
- Les écrans de secours et de conflit entre onglets restent toujours au-dessus.

### Isolement du match d'entraînement

Le moteur modifie l'adversaire pendant un match (constaté : le joueur reste intact, l'adversaire non). Réutiliser les vrais objets n'est donc pas acceptable.

1. Le joueur est une **copie** du personnage créé ; l'adversaire est fictif. Ni l'un ni l'autre n'existe dans la carrière.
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

Les 30 scénarios de la spécification, regroupés. Les numéros renvoient à sa partie 12.

| N° | Vérification |
|---|---|
| 1, 2 | Sans sauvegarde : bienvenue affichée, aucun match lancé |
| 3 | Joueur créé pendant le parcours identique à un joueur créé sans tutoriel, à hasard égal |
| 4, 5, 6 | Chaque onglet et chaque groupe de « Plus », en touchant les vrais boutons |
| 7 | « Retour » depuis chaque étape qui le permet |
| 8 | « Passer » depuis **chaque** étape ; jeu utilisable aussitôt |
| 9, 10, 30 | Rechargement à chaque étape, puis reprise à la bonne ; note abîmée ignorée sans erreur |
| 11, 12 | Fin sur l'Accueil ; aucun relancement ensuite |
| 13 à 16 | « Revoir » et les trois parties séparées, y compris avec un vrai match en cours |
| 17, 18 | Match isolé, gagné, perdu, ou fermé en plein point |
| 19 à 26 | Sauvegarde comparée **caractère par caractère** avant et après, puis points, Race, argent, XP, statistiques, palmarès, énergie, fatigue et blessure vérifiés un par un |
| 27, 28 | Les 23 anciennes sauvegardes du lot 3A : ni lancement, ni écriture |
| 29 | 375, 390 et 430 px, et ordinateur : cible visible, bulle entière, aucune erreur |

En complément :
- appuis en dehors de la cible, double appui, retour arrière, stockage plein, hors ligne, deux onglets ouverts ;
- chaque onglet présenté existe réellement, et chaque onglet du jeu est présenté : le test échouera si une page est ajoutée sans être expliquée ;
- les 594 tests actuels ; un seul serait adapté, uniquement avec votre accord (S2) ;
- les nouveaux tests doivent échouer si l'on retire volontairement l'isolement.

À faire par vous avant publication : un essai sur un vrai iPhone, dans Safari et depuis l'écran d'accueil.

## 6. Risques

| Risque | Réponse |
|---|---|
| Tutoriel trop long : sept étapes, c'est beaucoup à la première ouverture | Une phrase par bulle, « Passer » permanent, reprise, parties séparées |
| Règles changées par D7 ou le lot 3B | Valeurs lues dans le jeu quand c'est possible ; textes relus après chaque décision |
| Attente de coups contrôlés au doigt | Les exercices 1 à 3 disent clairement que les gestes sont automatiques |
| Page modifiée plus tard | Test de correspondance entre onglets et étapes |
| Anciens fichiers en cache | Nouveaux fichiers ajoutés à la liste hors ligne et testés |

## 7. Conflit avec D7 et réalisation

Les simulations D7 utilisent des copies complètes du jeu, dans un dossier séparé. Développer le tutoriel ne changerait donc pas leurs résultats. Je propose pourtant d'attendre : les processeurs sont occupés, et l'étape 6 dépend de votre décision sur le classement.

Ordre proposé, après votre accord :
1. Bienvenue, création, progression et Options.
2. Étapes 3 et 4.
3. Étape 5 et match isolé.
4. Étape 6, une fois D7 décidé.
5. Vérifications complètes et rapport.

Le tout dans une branche dédiée, sans PR, fusion ni publication.
