/** Lot 7 — effet des neuf qualités (L04) et tirage du premier serveur (L13), derrière le même interrupteur que le lot 6. */
import test, {afterEach} from 'node:test'; import assert from 'node:assert/strict'; import {readFileSync} from 'node:fs';
import './helpers/tab-loader.mjs'; import {career, makeStorage, openTab, seeded} from './helpers/browser.mjs'; import {encodeSave} from '../src/save-codec.js'; import * as E from '../src/engine.js';
const clean = () => { for (const k in E.rules) delete E.rules[k]; }; afterEach(() => { clean(); globalThis.NEW_RULES_ON = false; });
const me = (v, o = {}) => { const p = E.makePlayer({firstName: 'A', lastName: 'B'}); for (const k in p.attrs) p.attrs[k] = v; Object.assign(p.attrs, o); return p; }, rival = v => { const o = E.makeOpponent(200); for (const k in o.attrs) o.attrs[k] = v; return Object.assign(o, {form: 50, confidence: 50, energy: 100}); };
const point = (p, o) => { const m = E.createMatch(p, o); return E.pointFactors(p, o, m, {}).level; };

test('L04 — éteint : aucune des neuf qualités ne compte ; allumé : chacune aide un peu, autant que les autres, aucune ne domine', () => {
  const o = rival(70), gain = k => point(me(70, {[k]: 90}), o) - point(me(70, {[k]: 55}), o); assert.equal(E.MINOR_KEYS.length, 9);
  for (const k of E.MINOR_KEYS) assert.equal(gain(k), 0); const main = gain('forehand');
  E.rules.minor = true; for (const k of E.MINOR_KEYS) { assert.ok(gain(k) > 0); assert.ok(gain(k) < main / 5, `${k} pèse trop`); assert.ok(Math.abs(gain(k) - gain('smash')) < 1e-12); } assert.equal(gain('forehand'), main);
  assert.ok(Math.abs(point(me(70), o)) < 1e-12, 'à qualités égales, rien ne change');
  const weak = Object.fromEntries(E.MINOR_KEYS.map(k => [k, 45])); assert.ok(point(me(85, weak), rival(85)) > -.004 * 1.8, 'un joueur qui les a négligées perd moins de 1,8 niveau');
});
test('L13 — éteint : le joueur sert toujours le premier ; allumé : 50 % ± 2 points sur 10 000 matchs', () => {
  const p = me(60), o = rival(60), first = () => { let n = 0; for (let i = 0; i < 10000; i++) n += E.createMatch(p, o).server; return n / 100; };
  seeded(1, () => { assert.equal(first(), 0); E.rules.serverDraw = true; const share = first(); assert.ok(Math.abs(share - 50) <= 2, `${share} %`); });
});
test('L13 — le service alterne normalement, quel que soit le premier serveur', () => {
  E.rules.serverDraw = true; seeded(2, () => { for (let i = 0; i < 40; i++) { const p = me(60), o = rival(60), m = E.createMatch(p, o), first = m.server; let games = 0; E.simulateGame(p, o, m, {}); games = m.sets[0].games[0] + m.sets[0].games[1]; if (games === 1) assert.equal(m.server, 1 - first); E.finishMatchSafely(p, o, m, {}); assert.ok(m.finished); } });
});
test('Fiche joueur : chaque qualité garde une description exacte', async () => {
  for (const on of [false, true]) { globalThis.NEW_RULES_ON = on; const s = career('A', 'a'); Object.assign(s, {rulesSeason: 1, rulesAnnounced: true});
    const {api, document, stop} = await openTab(makeStorage({quotaBytes: 5e7, seed: {'wtc-v60-career': encodeSave(s)}})); api.navigate('player');
    const l = [...document.querySelectorAll('.no-effect')].map(x => x.textContent); assert.deepEqual(l, Array(9).fill(on ? 'petit effet' : 'sans effet en match')); stop(); }
});
test('Match en cours au moment du passage : score, serveur et énergie conservés', () => {
  seeded(3, () => { const p = me(60), o = rival(60), m = E.createMatch(p, o); for (let i = 0; i < 40; i++) E.playPoint(p, o, m, {}); const before = JSON.stringify([m.sets, m.server, m.fatigue, m.pointTotals]); Object.assign(E.rules, {minor: true, serverDraw: true}); assert.equal(JSON.stringify([m.sets, m.server, m.fatigue, m.pointTotals]), before); E.finishMatchSafely(p, o, m, {}); assert.ok(m.finished); });
});
