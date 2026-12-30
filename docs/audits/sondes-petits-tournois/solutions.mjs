/** Solutions de l'étude des petits tournois, ajoutées au réglage B. Un nom : B, ou B+C7+E… */
const C = ['WTT Contender 50', 'WTT Contender 75', 'WTT Contender 100'];
const reduit = f => c => { for (const l of C) c.points[l] = Object.fromEntries(Object.entries(c.points[l]).map(([k, v]) => [k, Math.max(1, Math.round(v * f))])); };
const S = {
  C7: reduit(.7), C5: reduit(.5),
  D: c => { c.points['WTT 250'] = {1: 300, 2: 200, 4: 130, 8: 75, 16: 34, 32: 10}; c.points['WTT 500'] = {1: 560, 2: 360, 4: 220, 8: 120, 16: 52, 32: 20, 64: 6}; },
  E: c => { Object.assign(c.entry, {'WTT Contender 50': 80, 'WTT Contender 75': 60, 'WTT Contender 100': 45}); },
  E2: c => { Object.assign(c.entry, {'WTT Contender 50': 100, 'WTT Contender 75': 80, 'WTT Contender 100': 60}); },
  F: c => { Object.assign(c.field ||= {}, {'WTT Contender 50': [90, 260, 360], 'WTT Contender 75': [60, 190, 280], 'WTT Contender 100': [35, 140, 220]}); },
  K: c => { c.quota = 4; },
  V: c => { Object.assign(c.field ||= {}, {'WTT 250': [5, 75, 120], 'WTT 500': [1, 50, 90]}); },
  // Deuxième partie
  V2: c => { Object.assign(c.field ||= {}, {'WTT 250': [7, 82, 130], 'WTT 500': [1, 57, 100]}); },
  K8: c => { c.quota = 8; },
  O: c => { c.same = true; },
  N: c => { c.night = 1.5; }, N3: c => { c.night = 3; },
  N1: c => { c.night = .8; }, T: c => { for (const l of ['WTT Futures 15', 'WTT Futures 25']) c.points[l] = Object.fromEntries(Object.entries(c.points[l]).map(([k, v]) => [k, Math.max(1, Math.round(v * .85))])); },
  C4: reduit(.4), D2: c => { c.points['WTT 250'] = {1: 300, 2: 210, 4: 145, 8: 85, 16: 28, 32: 6}; c.points['WTT 500'] = {1: 560, 2: 380, 4: 245, 8: 140, 16: 52, 32: 14, 64: 4}; },
  X: c => { Object.assign(c.entry, {'WTT Futures 15': 160, 'WTT Futures 25': 110}); },
  Y: c => { c.entry['WTT 250'] = 25; },
  P: c => { c.staff = .7; }, P5: c => { c.staff = .5; }
};
export const ajuster = (conf, nom) => { conf.points = structuredClone(conf.points); conf.entry = {...conf.entry}; for (const x of nom.split('+').slice(1)) { if (!S[x]) throw Error(x); S[x](conf); } };
