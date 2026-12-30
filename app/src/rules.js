/**
 * Nouvelles règles sportives (lot 6), derrière un interrupteur.
 * Éteint : le jeu suit exactement les règles d'aujourd'hui, et rien n'est écrit dans la carrière.
 * Allumé : une carrière existante finit sa saison avec les anciennes règles ; une nouvelle carrière commence avec les nouvelles.
 */
import {rules} from './engine.js';

export const sportRules = {active: false};

const futures = {'WTT Futures 15': {1: 23, 2: 14, 4: 8, 8: 5, 16: 3, 32: 2, 64: 1}, 'WTT Futures 25': {1: 39, 2: 23, 4: 14, 8: 8, 16: 5, 32: 3, 64: 1}};
/** Barème S (expérimental) : titres inchangés, défaites d'entrée presque sans points. Clé : tour de la défaite, 1 = titre. */
export const SELECTIVE_POINTS = {
  ...futures,
  'WTT Contender 50': {1: 118, 2: 75, 4: 42, 8: 20, 16: 7, 32: 2, 48: 1},
  'WTT Contender 75': {1: 176, 2: 110, 4: 62, 8: 30, 16: 10, 32: 3, 48: 1},
  'WTT Contender 100': {1: 235, 2: 150, 4: 85, 8: 40, 16: 14, 32: 4, 48: 2},
  'WTT 250': {1: 300, 2: 190, 4: 115, 8: 58, 16: 22, 32: 6},
  'WTT 500': {1: 560, 2: 350, 4: 205, 8: 100, 16: 38, 32: 12, 64: 4},
  'WTT 1000': {1: 1000, 2: 630, 4: 380, 8: 195, 16: 75, 32: 25, 64: 10, 96: 5},
  Majeur: {1: 2000, 2: 1260, 4: 760, 8: 390, 16: 150, 32: 50, 64: 20, 128: 10},
  'WTT Finals': {1: 1500, 2: 950, 4: 570, 8: 270}
};
/** Petits tournois fermés aux joueurs mieux classés que ce rang. */
export const ENTRY_LIMITS = {'WTT Futures 15': 120, 'WTT Futures 25': 80, 'WTT Contender 50': 50, 'WTT Contender 75': 35, 'WTT Contender 100': 20};

export const NEW_RULES = {
  draw: 2,                                    // 6A : tableaux selon le classement et la catégorie, version un peu relevée
  entry: ENTRY_LIMITS,                        // 6B : accès aux petits tournois
  cost: [[60, 20], [70, 28], [80, 45], [85, 70], [90, 110], [95, 200], [Infinity, 400]], // 6C : XP par point, sous chaque niveau
  training: true, decline: true,              // 6C : entraînement dégressif, déclin dès 30 ans
  form: true, mental: true,                   // 6D : forme, stress et confiance reviennent vers leur équilibre
  opponentFatigue: {start: 92, perRound: 6},  // 6D : l'adversaire se fatigue aussi au fil du tournoi
  weekly: true,                               // 6D : un soin et une interview par semaine
  best: 19, points: SELECTIVE_POINTS,         // 6E : 19 meilleurs résultats, barème S
  minor: true, serverDraw: true               // Lot 7 : petit effet des neuf qualités, premier serveur tiré au sort
};

/** Applique à `rules` ce que cette carrière doit suivre. Rend vrai la semaine où les nouvelles règles commencent. */
export function applyRules(state, {fresh = false} = {}) {
  let starts = false;
  if (sportRules.active && state) {
    if (!Number.isInteger(state.rulesSeason)) state.rulesSeason = fresh ? state.season || 1 : (state.season || 1) + 1;
    starts = !fresh && state.season === state.rulesSeason && !state.rulesAnnounced;
  }
  const on = sportRules.active && state && state.season >= state.rulesSeason;
  for (const key in rules) delete rules[key];
  if (on) Object.assign(rules, NEW_RULES);
  if (starts || (on && fresh)) state.rulesAnnounced = true;
  return starts;
}
export const RULES_NOTICE = 'Nouvelle saison, nouvelles règles : les adversaires correspondent à la catégorie du tournoi, seuls vos 19 meilleurs résultats comptent au classement, et les petits tournois se ferment aux mieux classés. Vos qualités, votre argent et vos points déjà gagnés sont conservés.';
