# Checklist manuelle — World Tennis Career V10.5.4

**Statut appareils physiques :** **non realises** (aucun iPhone / Android / desktop réel dans cet environnement agent).

Remplir une ligne par plateforme après test. Cocher les scénarios réalisés.

| Champ | Valeur |
|-------|--------|
| Date (Europe/Paris) | |
| Testeur | |
| Build / commit | |
| Notes générales | |

---

## 1. iPhone Safari

| Champ | Valeur |
|-------|--------|
| Appareil | |
| iOS | |
| Safari | |
| Résultat global | pass / fail / partial |
| Issues | |

### Scénarios

- [ ] Première visite en ligne : création de carrière, premier match, sauvegarde auto visible
- [ ] Fermer l’onglet Safari, rouvrir l’URL : carrière intacte (saison/semaine/argent/classement)
- [ ] Export JSON, puis import du même fichier : carrière importée, message clair
- [ ] Import d’un second fichier valide : carrière remplacée ; « Restaurer avant-import » ramène la précédente
- [ ] Nouvelle carrière (confirmée) : plus aucune restauration de l’ancienne après reload
- [ ] Nouvelle carrière (annulée) : carrière actuelle intacte
- [ ] Jouer au moins un tournoi (qualifs + tableau) jusqu’à sortie / titre
- [ ] Passer la semaine 52 → saison 2 : calendrier et points cohérents
- [ ] Écrans Victoire / Défaite lisibles ; boutons Continuer utilisables
- [ ] Repos / Entraînement : cartes lisibles, cibles ≥ 44 px
- [ ] Portrait 390×844 et 375×667 : pas de texte coupé / boutons chevauchés

---

## 2. iOS PWA (écran d’accueil)

| Champ | Valeur |
|-------|--------|
| Appareil | |
| iOS | |
| Mode | Ajout à l’écran d’accueil |
| Résultat global | pass / fail / partial |
| Issues | |

### Scénarios

- [ ] Installer la PWA après une session en ligne
- [ ] Lancer hors ligne (mode avion) : démarrage depuis le cache, carrière locale lisible
- [ ] Jouer un match hors ligne, forcer fermeture, relancer : progression conservée
- [ ] Revenir en ligne : pas de mélange de fichiers incompatibles (version affichée = 10.5.4)
- [ ] Mise à jour cache : carrière locale **non** effacée
- [ ] Export / import depuis la PWA

---

## 3. Android Chrome

| Champ | Valeur |
|-------|--------|
| Appareil | |
| Android | |
| Chrome | |
| Résultat global | pass / fail / partial |
| Issues | |

### Scénarios

- [ ] Création / reprise de carrière
- [ ] Fermer Chrome (swipe away) et rouvrir : sauvegarde intacte
- [ ] Import / export / restauration avant-import
- [ ] Nouvelle carrière confirmée : clés anciennes absentes après reload
- [ ] Match complet + stats surface
- [ ] UI 390×664 / petits écrans : cibles ≥ 44 px, pas de chevauchement

---

## 4. Desktop (Chrome / Firefox / Safari)

| Champ | Valeur |
|-------|--------|
| OS | |
| Navigateur + version | |
| Résultat global | pass / fail / partial |
| Issues | |

### Scénarios

- [ ] Création carrière → plusieurs semaines → reload F5
- [ ] Export / import fichier
- [ ] Quota / DevTools Application → Local Storage : vérifier clés `wtc-v60-career*`
- [ ] Service worker : cache `wtc-v1054-career-cache`
- [ ] Longue session (2+ saisons) sans crash ni perte de carrière

---

## Grille de décisions

| Symptôme | Action |
|----------|--------|
| Carrière disparue après reload | Noter OS/navigateur ; exporter immédiatement si encore possible ; **bloquant** |
| Import annule mais `:preimport` tronqué | **bloquant** (régression V10.5.4) |
| Nouvelle carrière laisse une vieille restauration | **bloquant** |
| Crash Finir / double enregistrement | **bloquant** |
| UI illisible seulement | Non bloquant si jouable ; noter viewport |
