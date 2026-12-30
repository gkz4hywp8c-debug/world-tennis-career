/** Lot 4 — reprises du contre-audit : CA-01 à CA-08, et les éléments que rien ne surveillait (CA-11). */
import './helpers/tab-loader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {KEY, open, reopen, finish, next, clear, byLevel, at, ready, throughQualifying, toTitle, rest, tick} from './helpers/lot2.mjs';
import {career, seeded} from './helpers/browser.mjs';
import {encodeSave, decodeSave} from '../src/save-codec.js';
import {inspectSave} from '../src/save-guard.js';
import * as C from '../src/career-status.js';
import * as E from '../src/engine.js';

const me = s => `${s.player.firstName} ${s.player.lastName}`;
const count = o => (o.wins || 0) + (o.losses || 0);
const quiet = (s, days) => { for (let i = 0; i < days; i++) { s.eventCooldownUntil = s.week + 1; E.advanceWorldDay(s); } };
const text = tab => tab.document.querySelector('#content').textContent;
/** Deux repos de trois jours : le joueur est au 7e jour, sans s'être inscrit. */
const seventhDay = async (level, rank) => {
  const tab = await open(ready(level, {rank, lvl: 70})), s = tab.api.state, week = s.week;
  rest(tab, 3); await tick(); clear(tab); rest(tab, 3); await tick(); clear(tab);
  assert.equal(s.week, week); assert.equal(s.dayOfYear % 7, 0); return tab;
};

for (const [level, rank] of [['WTT Futures 25', 400], ['WTT Contender 50', 219], ['WTT 250', 40]]) for (const win of [true, false])
  test(`CA-01 — ${level}, inscription le 7e jour, ${win ? 'titre' : 'finale perdue'} : un seul champion`, async () => {
    const tab = await seventhDay(level, rank), {api} = tab, s = api.state, t = s.tournaments.find(x => x.id === byLevel(level).id);
    assert.ok(s.pendingWeek, 'résultats de la semaine en attente'); assert.equal(s.worldResults.length, 0);
    api.enterTournament(t.id); tab.stop(); throughQualifying(tab);
    let rival; while (s.activeTournament.round > 2) { finish(tab, true); assert.equal(next(tab).ok, true); }
    rival = api.currentOpponent; finish(tab, win); clear(tab);
    assert.equal(s.pendingWeek, null); const r = s.worldResults.filter(x => x.event === t.name); assert.equal(r.length, 1);
    assert.equal(r[0].winner, win ? me(s) : rival.name); if (!win) assert.equal(r[0].loser, me(s));
    const top = Math.max(...s.opponents.flatMap(o => o.pointHistory.filter(x => x.dayIndex === s.dayIndex).map(x => x.points))); assert.ok(top > 0);
    assert.ok(s.worldResults.length > 1, 'les autres tournois de la semaine sont versés aussi');
    const before = s.opponents.map(count); E.settleWorldEvent(s); assert.deepEqual(s.opponents.map(count), before, 'versé une seule fois'); tab.stop();
  });

test('CA-01 — sans inscription, la semaine est versée le lendemain, une seule fois, avec les mêmes résultats', async () => {
  const make = () => { const s = career('Attente', 'attente'); at(s, 1, 11); return s; };
  const run = hold => seeded(9, () => { const s = make(); quiet(s, 5 - s.dayIndex % 7); E.advanceWorldDay(s, {hold}); const direct = structuredClone(s.worldResults); E.advanceWorldDay(s); return {s, direct}; });
  const a = run(false), b = run(true); assert.ok(a.direct.length > 1); assert.equal(b.direct.length, 0);
  const won = s => s.opponents.map(o => [o.id, count(o)]); assert.deepEqual(won(b.s), won(a.s)); assert.equal(b.s.pendingWeek, null);
});

test('CA-01 — rechargement au 7e jour, puis inscription : rien de perdu ni doublé ; données abîmées écartées', async () => {
  const tab = await seventhDay('WTT Futures 25', 400), held = structuredClone(tab.api.state.pendingWeek); tab.api.persist(); tab.stop();
  const back = await reopen(tab), s = back.api.state; assert.deepEqual(s.pendingWeek, held);
  const before = s.opponents.reduce((n, o) => n + count(o), 0); back.api.advanceWeek(); await tick(); assert.equal(s.pendingWeek, null); assert.ok(s.opponents.reduce((n, o) => n + count(o), 0) > before); back.stop();
  for (const bad of ['x', {}, {dayIndex: 3, events: [{id: 1}]}, {dayIndex: 'a', events: []}]) { const c = career('Abîmé', 'abime'); c.pendingWeek = bad; assert.equal(inspectSave(c).ok, true); assert.equal(c.pendingWeek, null); }
});

test('CA-02 — le dernier adversaire rejoue dès la semaine suivante', async () => {
  const tab = await open(ready('WTT 250', {rank: 40, lvl: 70})), s = tab.api.state;
  tab.api.enterTournament(byLevel('WTT 250').id); tab.stop(); throughQualifying(tab); const rival = tab.api.currentOpponent; finish(tab, false); clear(tab);
  seeded(3, () => quiet(s, 7 - s.dayIndex % 7)); const o = s.opponents.find(x => x.id === rival.id), start = count(o);
  seeded(3, () => { for (let w = 0; w < 10; w++) E.advanceWorldWeek(s); }); assert.ok(count(o) - start >= 1, `${count(o) - start} tournoi en dix semaines`);
});

test('CA-06 — aucun adversaire affronté par le joueur ne joue ailleurs la même semaine', async () => {
  for (const seed of [1, 2, 3]) {
    const tab = await open(s => { ready('WTT 250', {rank: 40, lvl: 70})(s); s.opponents.forEach(o => { o.energy = 100; }); }), s = tab.api.state; tab.api.enterTournament(byLevel('WTT 250').id); tab.stop(); toTitle(tab); clear(tab);
    const met = new Set(s.player.history.filter(h => h.week === s.week).map(h => h.opponent)); assert.ok(met.size >= 4);
    s.tournaments.find(t => t.id === byLevel('WTT 250').id).week = 99; // seuls les autres tournois restent à simuler
    seeded(seed, () => quiet(s, 6 - s.dayIndex % 7)); assert.equal(s.dayOfYear % 7, 0);
    const fees = s.worldResults.flatMap(r => [r.winner, r.loser]); assert.ok(fees.length); for (const n of met) assert.ok(!fees.includes(n), n);
    for (const o of s.opponents.filter(o => met.has(o.name))) assert.ok(o.energy > 95, `${o.name} a joué ailleurs`);
  }
});

test('CA-03 — le message du repos dit l’énergie et la fatigue vraiment obtenues', async () => {
  for (const [days, energy, fatigue] of [[1, 40, 60], [3, 40, 60], [1, 95, 5]]) {
    const tab = await open(), p = tab.api.state.player; Object.assign(p, {energy, fatigueLoad: fatigue, stress: 64}); tab.api.navigate('training');
    assert.match(text(tab), /Chaque jour qui passe rend en plus \d,\d % d’énergie/);
    tab.document.querySelector(`[data-rest="${days}"]`).click(); await tick(); const said = tab.document.body.textContent;
    assert.ok(said.includes(`énergie ${energy} → ${Math.round(p.energy)} %, fatigue ${fatigue} → ${Math.round(p.fatigueLoad)}, stress 64 → ${Math.round(p.stress)}`), said.slice(-200)); tab.stop();
  }
});

test('CA-04 — points à défendre exacts quel que soit le jour de la semaine', () => {
  for (const offset of [0, 1, 2, 3, 4, 5, 6]) {
    const s = career('Défendre', 'defendre'); at(s, 2, 5); s.dayIndex += offset; s.dayOfYear += offset; const p = s.player;
    p.pointHistory = Array.from({length: 52}, (_, w) => ({dayIndex: (4 + w) * 7 + w % 7, points: w % 3 ? 10 + w : 0}));
    const {list, total} = C.pointsToDefend(p, s.dayIndex); let before = E.rankingPoints(p, s.dayIndex); const start = before;
    for (let k = 0; k < 4; k++) { const now = E.rankingPoints(p, s.dayIndex + 7 * (k + 1)); assert.equal(list[k].points, before - now, `décalage ${offset}, période ${k + 1}`); before = now; }
    assert.equal(total, start - before);
  }
});

test('CA-05 — boutons de l’écran de match et baisse de rang : contraste d’au moins 4,5', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8'), color = name => css.match(new RegExp(`--${name}:(#[0-9a-f]{6})`))[1];
  const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
  const rule = css.slice(css.indexOf('/* Lot 4 — reprises du contre-audit')); const ink = rule.match(/\.finish-btn span[^{]*\{color:(#[0-9a-f]{6})!important/)[1];
  for (const sel of ['.moments-btn.on', '.finish-btn', '.coach-plans .plan-btn.on']) assert.ok(rule.includes(`body.view-match ${sel}`), sel);
  for (const bg of [color('btn-cyan-top'), color('btn-cyan-mid'), '#1aa8e8']) assert.ok(ratio(ink, bg) >= 4.5, `${bg} : ${ratio(ink, bg).toFixed(2)}`);
  assert.ok(rule.length < 2500, 'aucune règle ajoutée après ne doit rester sans contrôle');
});

test('CA-07 — semaine 52 : salaire et sponsor datés de la même semaine', async () => {
  for (const by of ['semaine', 'repos']) {
    const tab = await open(s => { at(s, 1, 52); if (by === 'repos') { s.dayIndex += 5; s.dayOfYear += 5; } s.player.money = 1e5; s.player.staff = {coach: {role: 'coach', name: 'C', level: 'Local', rating: 3, weeklyCost: 100, totalWeeks: 8, remainingWeeks: 8, prepaid: 0}}; });
    if (by === 'repos') { rest(tab, 3); await tick(); } else tab.api.advanceWeek();
    const s = tab.api.state, pay = s.financeLedger.find(l => l.type === 'Salaire équipe'); assert.equal(s.season, 2); assert.deepEqual([pay.season, pay.week], [1, 52], by); tab.stop();
  }
});

test('CA-08 — « Vous jouez à votre niveau » seulement quand l’énergie ne coûte presque rien', () => {
  const say = energy => C.playerStatus({energy})[0]; assert.equal(say(100).effect, 'Vous jouez à votre niveau'); assert.equal(say(98).word, 'Frais');
  for (const e of [97, 95, 90]) assert.match(say(e).effect, /perdre/); assert.equal(say(60).word, 'Entamé');
});

// ---- CA-11 : éléments que rien ne surveillait ----
test('CA-11 — « Exporter » enregistre la date : le rappel disparaît pour un an', async () => {
  const tab = await open(s => at(s, 1, 20)), id = tab.api.state.player.id, week = 19;
  const url = globalThis.URL.createObjectURL, off = globalThis.URL.revokeObjectURL; globalThis.URL.createObjectURL = () => 'blob:x'; globalThis.URL.revokeObjectURL = () => {};
  try { assert.ok([week, week + 1].some(w => C.exportDue(id, w))); tab.api.navigate('home'); tab.document.querySelector('[data-export-now]').click(); await tick();
    const note = JSON.parse(tab.storage.getItem('wtc-export-note'))[id]; assert.ok(note.exported >= week && note.exported <= week + 1); assert.equal(C.exportDue(id, note.exported + 51), false); assert.equal(C.exportDue(id, note.exported + 52), true);
  } finally { globalThis.URL.createObjectURL = url; globalThis.URL.revokeObjectURL = off; tab.stop(); }
});

test('CA-11 — Race : cinq voisins de chaque côté du joueur', async () => {
  const tab = await open(s => { s.player.racePointHistory = [{dayIndex: s.dayIndex, points: 150}]; s.opponents.forEach((o, i) => { o.racePointHistory = [{dayIndex: s.dayIndex, points: 400 - i}]; }); });
  tab.api.navigate('race'); const rows = [...tab.document.querySelectorAll('#raceList .rank-line')], mine = rows.findIndex(r => r.classList.contains('you')), place = r => Number(r.querySelector('b').textContent);
  const own = place(rows[mine]); assert.ok(own > 100); assert.deepEqual(rows.map(place).filter(n => Math.abs(n - own) <= 5), Array.from({length: 11}, (_, i) => own - 5 + i)); tab.stop();
});

test('CA-11 — WTT Finals : le joueur qualifié mais absent est remplacé par le neuvième', () => seeded(3, () => {
  const s = career('Forfait', 'forfait'); at(s, 1, byLevel('WTT Finals').week); quiet(s, 5 - s.dayIndex % 7);
  s.player.racePointHistory = [{dayIndex: s.dayIndex, points: 90000}]; s.opponents.forEach((o, i) => { o.racePointHistory = [{dayIndex: s.dayIndex, points: 9000 - i}]; o.energy = 100; });
  const before = s.opponents.map(count); for (const t of s.tournaments) if (t.week === s.week && t.level !== 'WTT Finals') t.week = 99;
  quiet(s, 1); const played = s.opponents.map((o, i) => count(o) > before[i] ? i : -1).filter(i => i >= 0); assert.deepEqual(played, [0, 1, 2, 3, 4, 5, 6, 7]);
}));

test('CA-11 — sauvegarde abîmée : résultat en attente, dernier parcours et exemptions illisibles sont écartés', async () => {
  for (const [key, bad] of [['pendingWorldEvent', {id: 3, order: 'x'}], ['pendingWorldEvent', 'x'], ['playerRun', {id: 'a', place: -1}], ['playerRun', {id: 'a', place: 'x'}]]) { const s = career('Garde', 'garde'); s[key] = bad; assert.equal(inspectSave(s).ok, true); assert.equal(s[key], null, key); }
  const tab = await open(ready('WTT Contender 50', {rank: 219, lvl: 70})); tab.api.enterTournament(byLevel('WTT Contender 50').id); tab.stop(); throughQualifying(tab); tab.api.persist();
  const s = decodeSave(tab.storage.getItem(KEY)); assert.ok(s.activeTournament.draw); s.activeTournament.draw.byes = [1, {}]; assert.equal(inspectSave(s).ok, true); assert.equal(s.activeTournament.draw.byes, undefined);
});
