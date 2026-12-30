/** Chargeur indépendant : ouvre la vraie application (src/app.js) d'un dossier de jeu donné, avec un faux navigateur minimal.
 *  JEU=/chemin/vers/clone/app  node sonde.mjs     (le dossier doit avoir ses node_modules) */
import {registerHooks, createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
registerHooks({resolve(s, c, n) { const r = n(s, c), q = /[?&]onglet=(\d+)/.exec(c.parentURL || '')?.[1]; return q && r.url.includes('/src/') && !r.url.includes('onglet=') ? {...r, url: `${r.url}?onglet=${q}`} : r; }});
export const JEU = process.env.JEU || process.argv[2];
let n = 0;
export const moteur = (jeu = JEU) => import(pathToFileURL(join(jeu, 'src/engine.js')).href);
export const codec = (jeu = JEU) => import(pathToFileURL(join(jeu, 'src/save-codec.js')).href);
export function stockage(init = {}, quota = 5 * 1024 * 1024) {
  const m = new Map(Object.entries(init)); const taille = () => [...m].reduce((a, [k, v]) => a + (k.length + v.length) * 2, 0);
  return {getItem: k => m.get(String(k)) ?? null, setItem(k, v) { k = String(k); v = String(v); this.avant?.(k, v); const old = m.get(k); m.set(k, v); if (taille() > quota) { old === undefined ? m.delete(k) : m.set(k, old); throw new Error('QuotaExceededError'); } this.apres?.(k, v); },
    removeItem(k) { this.avant?.(k, null); m.delete(String(k)); }, clear() { m.clear(); }, key: i => [...m.keys()][i] ?? null, get length() { return m.size; }, tout: () => Object.fromEntries(m), taille};
}
export async function ouvrir(store, jeu = JEU) {
  const {parseHTML} = createRequire(join(jeu, 'package.json'))('linkedom');
  const {window, document} = parseHTML(readFileSync(join(jeu, 'index.html'), 'utf8'));
  window.localStorage = store; window.matchMedia = () => ({matches: false, addEventListener() {}, removeEventListener() {}});
  window.scrollTo = () => {}; for (const e of document.querySelectorAll('main,#content')) e.scrollTo = () => {};
  const recharges = []; window.location = {reload: () => recharges.push(1)};
  const env = {window, document, localStorage: store, location: window.location, matchMedia: window.matchMedia, alert() {}, requestAnimationFrame: f => setTimeout(f, 0), cancelAnimationFrame: clearTimeout, getComputedStyle: () => ({getPropertyValue: () => ''})};
  const actif = () => { for (const [k, value] of Object.entries(env)) Object.defineProperty(globalThis, k, {configurable: true, writable: true, value}); };
  actif();
  const mod = await import(pathToFileURL(join(jeu, 'src/app.js')).href + `?onglet=${++n}`);
  env.alert = globalThis.alert;
  const api = mod.__testApi;
  const o = {api, document, window, recharges, actif, jeu, store,
    stop() { api.stopPointAnimation(); api.clearAutoPoint(); },
    textes: () => [...document.querySelectorAll('.notice,.game-toast')].map(x => x.textContent).join(' | ') + api.notices.map(x => x.message).join(' | '),
    vider() { document.querySelectorAll('.notice,.game-toast').forEach(x => x.remove()); api.notices.length = 0; },
    bouton: t => [...document.querySelectorAll('.notice button')].find(b => b.textContent.trim() === t)};
  return o;
}
export const pause = (ms = 5) => new Promise(r => setTimeout(r, ms));
export function hasard(graine) { let x = graine >>> 0; Math.random = () => { x = (x + 0x9E3779B9) >>> 0; let t = x ^ (x >>> 16); t = Math.imul(t, 0x21f0aaad); t ^= t >>> 15; t = Math.imul(t, 0x735a2d97); t ^= t >>> 15; return (t >>> 0) / 4294967296; }; }
/** Carrière neuve, comme createCareer, avec le moteur du jeu testé. */
export function carriere(E, {niveau = 50, id = 'joueur-test', semaine = 1, saison = 1, rang = null, argent = 1e6, style = 'allround'} = {}) {
  const p = E.makePlayer({firstName: 'Jo', lastName: 'Testeur', country: 'France', birthYear: 2006, style, hand: 'Droitier', backhandType: 'Deux mains', height: 185, weight: 80});
  p.id = id; for (const k in p.attrs) p.attrs[k] = niveau; p.money = argent; p.pointHistory = []; p.racePointHistory = []; p.seasonStats = {played: 0, wins: 0, losses: 0, titles: 0};
  const s = {version: '10.5.7', settings: {sound: false, haptics: false, matchPace: 'auto', instantPlay: true, matchSpeed: 1, highlightsOnly: true, coachTalk: false}, preMatchPrep: null, nextMatchStrategy: null, pressHistory: [], staff: {}, sponsors: [], records: {}, racePoints: 0, rivalries: {}, financeLedger: [], seasonArchive: [], weeklyHistory: [], randomEvents: [], seasonObjectives: E.createSeasonObjectives(saison), careerObjectives: null, travel: {lastCountry: 'France', consecutiveWeeksAway: 0},
    season: saison, week: semaine, dayIndex: (saison - 1) * 364 + (semaine - 1) * 7, dayOfYear: (semaine - 1) * 7 + 1, lastSimulatedDay: 0, lastPlayerMatchDay: -1, firstMatchGuidanceDismissed: true, tournamentStatusSeason: saison, player: p,
    opponents: Array.from({length: 500}, (_, i) => E.makeOpponent(i)), tournaments: E.TOURNAMENTS.map(t => ({...t, status: 'À venir', worldMatches: 0, statusSeason: saison})), calendar: [], events: [], worldResults: [], academy: [], archive: [], createdAt: 1, matchmakingVersion: 4};
  if (saison > 1 || semaine > 1) for (const o of s.opponents) { o.pointHistory = [{dayIndex: s.dayIndex - 1, points: o.points}]; }
  E.rankPlayers(p, s.opponents, s.dayIndex);
  if (rang) { const o = [...s.opponents].sort((a, b) => a.ranking - b.ranking)[rang - 1]; p.pointHistory = [{dayIndex: s.dayIndex - 1, points: E.rankingPoints(o, s.dayIndex) + 1}]; E.rankPlayers(p, s.opponents, s.dayIndex); }
  return s;
}
export const CLE = 'wtc-v60-career';
export const demarrer = async (s, jeu = JEU, quota) => ouvrir(stockage({[CLE]: JSON.stringify(s)}, quota), jeu);
/** Impose le résultat du match courant et passe l'écran de résultat. */
export function resultat(o, gagne, continuer = true) { const {api} = o, m = api.match; m.finished = true; m.winner = gagne ? 0 : 1; m.sets = [0, 1].map(() => ({games: gagne ? [6, 3] : [3, 6], points: [0, 0], tie: false, tiePoints: [0, 0], winner: gagne ? 0 : 1})); m.pointTotals = gagne ? [60, 40] : [40, 60]; o.stop(); api.completeMatch(); o.stop(); if (continuer) { o.document.querySelector('.result-continue')?.click(); o.stop(); } }
export function suivant(o) { const p = o.api.state.player; p.injury = null; p.energy = 100; const r = o.api.startNextTournamentMatch(); o.stop(); return r; }
export function inscrire(o, id, opt = {}) { o.api.enterTournament(id, opt); o.stop(); return !!o.api.state.activeTournament; }
export function repos(o, jours) { o.api.navigate('training'); o.document.querySelector(`[data-rest="${jours}"]`).click(); }
