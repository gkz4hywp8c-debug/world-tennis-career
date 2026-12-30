/** Lot 7 : effet mesuré des neuf qualités et du premier serveur.  node qualites.mjs <app> <graine> */
const [,, app, g] = process.argv, E = await import(app + '/src/engine.js'), {seeded} = await import(app + '/tests/helpers/browser.mjs'), N = 7200;
const me = o => { const p = E.makePlayer({firstName: 'A', lastName: 'B'}); for (const k in p.attrs) p.attrs[k] = 70; Object.assign(p.attrs, o); return p; }, rival = () => { const o = E.makeOpponent(200); for (const k in o.attrs) o.attrs[k] = 70; return Object.assign(o, {form: 50, confidence: 50, energy: 100}); };
const run = (attrs, on) => { for (const k in E.rules) delete E.rules[k]; Object.assign(E.rules, on); let w = 0, s = 0; seeded(+g, () => { for (let i = 0; i < N; i++) { const p = me(attrs), o = rival(), m = E.createMatch(p, o, ['hard', 'clay', 'grass', 'indoor'][i % 4]); s += m.server; E.finishMatchSafely(p, o, m, {}); w += m.winner === 0; } }); return [w, s]; };
const all = v => Object.fromEntries(E.MINOR_KEYS.map(k => [k, v])), on = {minor: true};
const R = {actuel: run({}, {}), service: run({}, {serverDraw: true}), neuf55: run(all(55), on), neuf90: run(all(90), on), smash55: run({smash: 55}, on), smash90: run({smash: 90}, on), coup55: run({forehand: 55}, on), coup90: run({forehand: 90}, on)};
console.log(JSON.stringify({N, ...R}));
