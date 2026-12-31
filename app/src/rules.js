/**
 * Nouvelles règles sportives (lots 6 et 7) et « solution allégée » des petits tournois (lot 13).
 * Elles s'appliquent aux nouvelles carrières. Une carrière commencée avant garde ses règles d'origine, et rien n'y est écrit.
 */
import {rules} from './engine.js';

/** existing: true ferait passer aussi les anciennes carrières aux nouvelles règles, à leur saison suivante. */
export const sportRules = {active: true, existing: false};

const futures = {'WTT Futures 15': {1: 20, 2: 12, 4: 7, 8: 4, 16: 3, 32: 2, 64: 1}, 'WTT Futures 25': {1: 33, 2: 20, 4: 12, 8: 7, 16: 4, 32: 3, 64: 1}};
/** Barème de la solution allégée : petits tournois moins payés, tours intermédiaires des WTT 250 et 500 mieux payés. Clé : tour de la défaite, 1 = titre. */
export const SELECTIVE_POINTS = {
  ...futures,
  'WTT Contender 50': {1: 59, 2: 38, 4: 21, 8: 10, 16: 4, 32: 2, 48: 1},
  'WTT Contender 75': {1: 88, 2: 55, 4: 31, 8: 15, 16: 5, 32: 2, 48: 1},
  'WTT Contender 100': {1: 118, 2: 75, 4: 43, 8: 20, 16: 7, 32: 2, 48: 1},
  'WTT 250': {1: 300, 2: 200, 4: 130, 8: 75, 16: 34, 32: 10},
  'WTT 500': {1: 560, 2: 360, 4: 220, 8: 120, 16: 52, 32: 20, 64: 6},
  'WTT 1000': {1: 1000, 2: 630, 4: 380, 8: 195, 16: 75, 32: 25, 64: 10, 96: 5},
  Majeur: {1: 2000, 2: 1260, 4: 760, 8: 390, 16: 150, 32: 50, 64: 20, 128: 10},
  'WTT Finals': {1: 1500, 2: 950, 4: 570, 8: 270}
};
/** Tournois fermés aux joueurs mieux classés que ce rang. */
export const ENTRY_LIMITS = {'WTT Futures 15': 120, 'WTT Futures 25': 80, 'WTT Contender 50': 80, 'WTT Contender 75': 60, 'WTT Contender 100': 45, 'WTT 250': 25};

export const NEW_RULES = {
  draw: 2,                                    // 6A : tableaux selon le classement et la catégorie, version un peu relevée
  entry: ENTRY_LIMITS,                        // 6B : accès aux petits tournois
  cost: [[60, 20], [70, 28], [80, 45], [85, 70], [90, 110], [95, 200], [Infinity, 400]], // 6C : XP par point, sous chaque niveau
  training: true, decline: true,              // 6C : entraînement dégressif, déclin dès 30 ans
  form: true, mental: true,                   // 6D : forme, stress et confiance reviennent vers leur équilibre
  opponentFatigue: {start: 92, perRound: 6},  // 6D : l'adversaire se fatigue aussi au fil du tournoi
  weekly: true,                               // 6D : un soin et une interview par semaine
  best: 19, points: SELECTIVE_POINTS,         // 6E : 19 meilleurs résultats, barème ci-dessus
  circuitPoints: true,                        // Lot 13 : les adversaires gagnent les mêmes points que le joueur
  minor: true, serverDraw: true               // Lot 7 : petit effet des neuf qualités, premier serveur tiré au sort
};

/** Applique à `rules` ce que cette carrière doit suivre. Rend vrai la semaine où les nouvelles règles commencent. */
export function applyRules(state, {fresh = false} = {}) {
  let starts = false;
  if (sportRules.active && state) {
    if (!Number.isInteger(state.rulesSeason) && (fresh || sportRules.existing)) state.rulesSeason = fresh ? state.season || 1 : (state.season || 1) + 1;
    starts = !fresh && state.season === state.rulesSeason && !state.rulesAnnounced;
  }
  const on = sportRules.active && state && Number.isInteger(state.rulesSeason) && state.season >= state.rulesSeason;
  for (const key in rules) delete rules[key];
  if (on) Object.assign(rules, NEW_RULES);
  if (starts || (on && fresh)) state.rulesAnnounced = true;
  return starts;
}
export const RULES_NOTICE = 'Nouvelle saison, nouvelles règles : les adversaires correspondent à la catégorie du tournoi, seuls vos 19 meilleurs résultats comptent au classement, et les petits tournois se ferment aux mieux classés. Vos qualités, votre argent et vos points déjà gagnés sont conservés.';
