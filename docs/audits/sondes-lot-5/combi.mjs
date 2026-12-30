// Une combinaison s'écrit « barème+éléments », par exemple S+3B+R. Barèmes : A (actuel) ou une clé de baremes.mjs ; S = sélectif.
import {VARIANTES} from './baremes.mjs';
const BAR = {A: 'A', S: 'I', E: 'F', U: 'J'};
export const ACCES = {'WTT Futures 15': 200, 'WTT Futures 25': 150, 'WTT Contender 50': 80, 'WTT Contender 75': 60, 'WTT Contender 100': 40};
const EL = {F: {forme: 1}, M: {mental: 1}, N: {charge: .5}, Q: {egal: 8}, '3B': {forme: 1, mental: 1, charge: .5}, '3D': {forme: 1, mental: 1, egal: 8}, R: {reel: 1}, R2: {reel: 2}, FM: {forme: 1, mental: 1}, '3E': {forme: 1, mental: 1, egal: 6, egalBase: 92}, L: {acces: ACCES}, G: {egal: 6, egalBase: 92},
  // Accès plus souple ; progression : P1 (rapide au début, lente au sommet, déclin), P2 (plus douce), P0 (déclin et entraînement dégressif seuls)
  L2: {acces: {'WTT Futures 15': 150, 'WTT Futures 25': 100, 'WTT Contender 50': 60, 'WTT Contender 75': 40, 'WTT Contender 100': 25}},
  L3: {acces: {'WTT Futures 15': 120, 'WTT Futures 25': 80, 'WTT Contender 50': 50, 'WTT Contender 75': 35, 'WTT Contender 100': 20}},
  P0: {entrain: 1, declin: 1},
  P1: {entrain: 1, declin: 1, cout: {60: 12, 70: 16, 80: 28, 85: 45, 90: 75, 95: 160, 101: 400}},
  P2: {entrain: 1, declin: 1, cout: {60: 20, 70: 28, 80: 45, 85: 70, 90: 110, 95: 200, 101: 400}}};
export const combinaison = c => { const [b, ...e] = c.split('+'); const {nom, ...bar} = VARIANTES[BAR[b] || b]; return Object.assign({}, bar, ...e.map(x => { if (!EL[x]) throw Error(x); return EL[x]; })); };
