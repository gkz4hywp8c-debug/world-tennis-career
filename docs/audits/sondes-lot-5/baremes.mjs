// Points du joueur selon le tour de la défaite (1 = titre). R1 = clé la plus grande. Rien d'indiqué : barème actuel.
const L = ['WTT Futures 15','WTT Futures 25','WTT Contender 50','WTT Contender 75','WTT Contender 100','WTT 250','WTT 500','WTT 1000','Majeur'];
export const PREMIER = [64, 64, 48, 48, 48, 32, 64, 96, 128];
const r1 = v => Object.fromEntries(L.map((l, i) => [l, {[PREMIER[i]]: v[i]}]));
const progressif = r1([1, 1, 2, 3, 4, 6, 8, 10, 10]);
for (const [l, t] of [['WTT Contender 50', {16: 12, 32: 5}], ['WTT Contender 75', {16: 18, 32: 8}], ['WTT Contender 100', {16: 25, 32: 10}], ['WTT 250', {16: 25}],
  ['WTT 500', {16: 60, 32: 25}], ['WTT 1000', {16: 110, 32: 50, 64: 25}], ['Majeur', {16: 220, 32: 100, 64: 45}]]) Object.assign(progressif[l], t);
const futures = {...progressif, 'WTT Futures 15': {1: 23, 2: 14, 4: 8, 8: 4, 16: 2, 32: 1, 64: 1}, 'WTT Futures 25': {1: 39, 2: 23, 4: 14, 8: 7, 16: 3, 32: 1, 64: 1}};
// Futures : les bons parcours valent au moins autant que pour les adversaires, sans toucher aux petits tours
const bonsFutures = {'WTT Futures 15': {1: 23, 2: 14, 4: 8, 8: 5, 16: 3, 32: 2, 64: 1}, 'WTT Futures 25': {1: 39, 2: 23, 4: 14, 8: 8, 16: 5, 32: 3, 64: 1}};
// Sélectif : titres inchangés, tours du milieu ramenés près de ce que reçoivent les adversaires
const selectif = {...bonsFutures,
  'WTT Contender 50': {1: 118, 2: 75, 4: 42, 8: 20, 16: 7, 32: 2, 48: 1}, 'WTT Contender 75': {1: 176, 2: 110, 4: 62, 8: 30, 16: 10, 32: 3, 48: 1}, 'WTT Contender 100': {1: 235, 2: 150, 4: 85, 8: 40, 16: 14, 32: 4, 48: 2},
  'WTT 250': {1: 300, 2: 190, 4: 115, 8: 58, 16: 22, 32: 6}, 'WTT 500': {1: 560, 2: 350, 4: 205, 8: 100, 16: 38, 32: 12, 64: 4},
  'WTT 1000': {1: 1000, 2: 630, 4: 380, 8: 195, 16: 75, 32: 25, 64: 10, 96: 5}, Majeur: {1: 2000, 2: 1260, 4: 760, 8: 390, 16: 150, 32: 50, 64: 20, 128: 10}, 'WTT Finals': {1: 1500, 2: 950, 4: 570, 8: 270}};
export const VARIANTES = {
  A: {nom: 'Actuel'},
  B: {nom: '19 meilleurs', best: 19},
  C: {nom: '19 + 1er tour −50 %', best: 19, table: r1([1, 1, 6, 10, 12, 15, 16, 13, 15])},
  D: {nom: '19 + 1er tour réduit', best: 19, table: r1([1, 1, 2, 3, 4, 6, 8, 10, 10])},
  E: {nom: '19 + 1er tour à zéro', best: 19, table: r1([0, 0, 0, 0, 0, 0, 0, 0, 0])},
  F: {nom: '19 + progressif', best: 19, table: progressif},
  G: {nom: '1er tour réduit seul', table: r1([1, 1, 2, 3, 4, 6, 8, 10, 10])}  ,
  H: {nom: '19 + progressif + Futures du circuit', best: 19, table: futures},
  I: {nom: '19 + sélectif', best: 19, table: selectif},
  M: {nom: 'Sélectif + 6 Contender au plus', best: 19, table: selectif, capC: 6},
  N: {nom: 'Sélectif + 8 Contender au plus', best: 19, table: selectif, capC: 8},
  K: {nom: 'Sélectif, soutien à 60 %', best: 19, table: selectif, soutien: .6},
  L: {nom: 'Sélectif, sans soutien', best: 19, table: selectif, soutien: 0},
  J: {nom: '19 + progressif + bons parcours en Futures', best: 19, table: {...progressif, ...bonsFutures}}
};
export {L as NIVEAUX};
