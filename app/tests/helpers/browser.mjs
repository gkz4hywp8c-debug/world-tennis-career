/** DOM + localStorage double shared by the V10.5.7 behaviour tests. */
import {readFileSync} from 'node:fs';
import {parseHTML} from 'linkedom';
import {makePlayer, makeOpponent, migrateSaveData, rankPlayers, createSeasonObjectives, TOURNAMENTS} from '../../src/engine.js';

export const MIB = 1024 * 1024;
const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');

/** localStorage with a real byte budget (UTF-16, keys included) and failure injection. */
export function makeStorage({quotaBytes = 5 * MIB, seed = {}} = {}) {
  const store = new Map(Object.entries(seed));
  const size = m => { let t = 0; for (const [k, v] of m) t += (k.length + v.length) * 2; return t; };
  const s = {
    getItem: k => store.get(String(k)) ?? null,
    setItem(k, v) {
      k = String(k); v = String(v);
      s.ops.push(['set', k]);
      s.onOp?.('set', k, s.ops.length);
      if (s.failSet?.(k, v)) throw new Error('QuotaExceededError');
      const next = size(store) - (store.has(k) ? (k.length + store.get(k).length) * 2 : 0) + (k.length + v.length) * 2;
      if (next > quotaBytes) throw new Error('QuotaExceededError');
      store.set(k, s.mangle ? s.mangle(k, v) : v);
    },
    removeItem(k) { k = String(k); s.ops.push(['remove', k]); s.onOp?.('remove', k, s.ops.length); if (!s.failRemove?.(k)) store.delete(k); },
    clear: () => store.clear(),
    key: i => [...store.keys()][i] ?? null,
    get length() { return store.size; },
    ops: [], used: () => size(store), dump: () => Object.fromEntries(store)
  };
  return s;
}

/** A fresh "tab" on `storage`: new document, new copy of every save module (query string). */
/* Import ./tab-loader.mjs first, so that each tab also gets its own save modules. */
let tabs = 0;
export async function openTab(storage, {before} = {}) {
  const {window, document} = parseHTML(html);
  const alerts = [], reloads = [], listeners = {};
  window.localStorage = storage;
  window.matchMedia = () => ({matches: false, addEventListener() {}, removeEventListener() {}});
  window.alert = m => alerts.push(String(m));
  window.location = {reload: () => reloads.push(1)};
  const add = window.addEventListener.bind(window);
  window.addEventListener = (type, fn, o) => { (listeners[type] ||= []).push(fn); add(type, fn, o); };
  const env = {window, document, localStorage: storage, location: window.location, matchMedia: window.matchMedia,
    requestAnimationFrame: cb => setTimeout(cb, 0), cancelAnimationFrame: clearTimeout, getComputedStyle: () => ({getPropertyValue: () => ''})};
  env.alert = window.alert;
  /** Make this tab the one whose globals are visible (tests drive several tabs in turn). */
  const focus = () => { for (const [k, value] of Object.entries(env)) Object.defineProperty(globalThis, k, {configurable: true, writable: true, value}); };
  focus();
  before?.({window, document});
  const mod = await import(new URL(`../../src/app.js?tab=${++tabs}`, import.meta.url).href);
  env.alert = globalThis.alert; // the game installs its own
  const api = mod.__testApi;
  return {api, document, window, alerts, reloads, listeners, focus,
    texts: () => [...alerts, ...[...document.querySelectorAll('.notice,.game-toast')].map(n => n.textContent), ...api.notices.map(n => n.message)].join('\n'),
    stop() { api.stopPointAnimation(); api.clearAutoPoint(); }};
}

export function career(name = 'Alex', id = null, {opponents = 500} = {}) {
  const p = makePlayer({firstName: name, lastName: 'Martin', country: 'France', hand: 'Droitier', backhandType: 'Deux mains', style: 'allround'});
  if (id) p.id = id;
  const s = migrateSaveData({
    version: '10.5.5', settings: {sound: false}, season: 1, week: 2, dayIndex: 7, player: p,
    opponents: Array.from({length: opponents}, (_, i) => makeOpponent(i)),
    tournaments: TOURNAMENTS.map(t => ({...t, status: 'À venir', worldMatches: 0, statusSeason: 1})),
    events: [], racePoints: 0, rivalries: {}, financeLedger: [], seasonObjectives: createSeasonObjectives(1),
    travel: {lastCountry: 'France', consecutiveWeeksAway: 0}, saveUpdatedAt: 1000
  });
  s.matchmakingVersion = 4;
  rankPlayers(s.player, s.opponents, s.dayIndex);
  return s;
}
export const seeded = (seed, fn) => { const r = Math.random; let x = seed >>> 0; Math.random = () => { x = (x + 0x6D2B79F5) | 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; try { return fn(); } finally { Math.random = r; } };
