/** Lot 2 — B10 (repos) et B09 (wild cards). */
import './helpers/tab-loader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {KEY, tick, at, open, finish, next, clear, button, byLevel, rankAt, throughQualifying, rest, START, inFutures, F25} from './helpers/lot2.mjs';
import {career, seeded} from './helpers/browser.mjs';
import {decodeSave} from '../src/save-codec.js';
import * as E from '../src/engine.js';

// ---- B10 ---------------------------------------------------------------------------------------
test('B10 — pendant un match : repos refusé, rien ne change', async () => {
  const tab = await inFutures(), {api} = tab;
  for (const days of [1, 3]) { api.state.player.energy = 50; const before = structuredClone(api.state); api.navigate('training'); tab.document.querySelector(`[data-rest="${days}"]`).click(); await tick();
    for (const k of ['dayIndex', 'week', 'player', 'opponents', 'activeTournament']) assert.deepEqual(api.state[k], before[k], `${days} j : ${k}`); assert.match(tab.texts(), /match/i); clear(tab); }
});
test('B10 — entre deux tours, dans la semaine : repos immédiat, sans question', async () => {
  const tab = await inFutures(), {api} = tab; throughQualifying(tab); finish(tab, true); clear(tab);
  const day = api.state.dayIndex; rest(tab, 3); await tick();
  assert.equal(api.state.dayIndex, day + 3); assert.equal(api.state.week, START); assert.ok(api.state.activeTournament); assert.equal(button(tab.document, 'Confirmer'), undefined); clear(tab);
  assert.equal(next(tab).ok, true);
});
for (const [spent, days] of [[4, 3], [5, 3], [6, 1], [6, 3]]) test(`B10 — ${spent} jours passés puis ${days} de repos : question ; Annuler ne fait avancer aucun jour`, async () => {
  const tab = await inFutures(), {api, document} = tab; throughQualifying(tab); finish(tab, true); clear(tab);
  for (let i = 0; i < spent; i++) { rest(tab, 1); clear(tab); }
  assert.equal(api.state.week, START); api.state.player.energy = 50; const before = structuredClone(api.state);
  api.navigate('training'); document.querySelector(`[data-rest="${days}"]`).click(); await tick();
  assert.match(document.querySelector('.notice').textContent, /abandon/i);
  button(document, 'Annuler').click(); await tick();
  for (const k of ['dayIndex', 'week', 'player', 'opponents', 'activeTournament', 'financeLedger', 'events']) assert.deepEqual(api.state[k], before[k], k);
  assert.equal(next(tab).ok, true, 'le tour suivant reste jouable');
});
test('B10 — Confirmer : abandon daté de la semaine du tournoi, points gardés une seule fois, jours de repos appliqués', async () => {
  const tab = await inFutures(), {api, document} = tab; throughQualifying(tab); finish(tab, true); next(tab); finish(tab, true); clear(tab);
  for (let i = 0; i < 5; i++) { rest(tab, 1); clear(tab); }
  api.state.eventCooldownUntil = START + 2; // pas d'imprévu au hasard : il pourrait verser une prime
  const p = api.state.player, day = api.state.dayIndex, points = p.points, stats = structuredClone(p.stats), money = p.money;
  const due = E.racePointsForFinish(tab.t, {won: false, roundReached: api.state.activeTournament.round});
  rest(tab, 3); await tick(); button(document, 'Confirmer').click(); await tick();
  assert.equal(api.state.dayIndex, day + 3); assert.equal(api.state.week, START + 1); assert.equal(api.state.activeTournament, null);
  assert.equal(p.points, points + due); assert.equal(E.seasonRacePoints(p, 1), due); assert.deepEqual(p.stats, stats); assert.equal(p.money, money);
  assert.ok(api.state.events.some(e => e.date === `S1 · S${START}` && /abandon/.test(e.text)));
  clear(tab); assert.equal(next(tab).ok, false); assert.equal(decodeSave(tab.storage.getItem(KEY)).activeTournament, null);
});
test('B10 — qualifications, semaine 52 et repos sans tournoi', async () => {
  const q = await inFutures(); q.api.state.activeTournament.qualMatchesLeft = 2; finish(q, true); clear(q); q.api.state.dayIndex += 6; q.api.state.dayOfYear += 6;
  const pts = q.api.state.player.points; rest(q, 1); await tick(); button(q.document, 'Confirmer').click(); await tick(); assert.equal(q.api.state.player.points, pts); assert.equal(q.api.state.week, START + 1);
  const y = await open(s => { at(s, 1, 52); s.player.money = 1e6; }); y.api.enterTournament(y.api.state.tournaments.find(t => t.week === 52 && /Futures/.test(t.level)).id); y.stop(); throughQualifying(y); finish(y, true); clear(y);
  for (let i = 0; i < 6; i++) { rest(y, 1); clear(y); }
  rest(y, 3); await tick(); button(y.document, 'Confirmer').click(); await tick(); assert.equal(y.api.state.season, 2); assert.equal(y.api.state.week, 1); assert.ok(E.seasonRacePoints(y.api.state.player, 1) > 0); assert.equal(E.seasonRacePoints(y.api.state.player, 2), 0);
  const free = await open(s => at(s, 1, START)); free.api.state.dayIndex += 6; free.api.state.dayOfYear += 6; rest(free, 1); await tick(); assert.equal(free.api.state.week, START + 1, 'sans tournoi : aucun changement');
});

// ---- B09 ---------------------------------------------------------------------------------------
const limit = t => (t.maxRank ?? 9999) * (t.points >= 1000 ? 1.5 : 2);
const invited = (week, rank, extra = {}) => open(s => { at(s, 1, week); s.player.money = 1e6; rankAt(s, rank); Object.assign(s, {invitationAvailable: true}, extra); });
const offered = tab => { tab.api.navigate('tournaments'); const b = tab.document.querySelector('.wildcard-banner'); if (!b) return undefined; return tab.api.state.tournaments.find(t => t.week === tab.api.state.week && b.textContent.includes(t.name)) || null; };
test('B09 — 52 semaines × 9 rangs : seulement la catégorie fermée juste au-dessus, dans la limite', async () => {
  const tab = await invited(1, 501); let seen = 0;
  for (const rank of [501, 400, 300, 200, 150, 100, 60, 45, 20]) for (let w = 1; w <= 52; w++) {
    at(tab.api.state, 1, w); tab.api.state.player.ranking = rank; Object.assign(tab.api.state, {invitationAvailable: true, invitationTournamentId: null, invitationUntilWeek: undefined});
    const got = offered(tab), ok = E.TOURNAMENTS.filter(t => t.week === w && t.category === 'tour' && rank > t.maxRank && rank <= limit(t)).sort((a, b) => b.maxRank - a.maxRank)[0];
    assert.equal(got?.id, ok?.id, `#${rank} semaine ${w}`); if (got) seen++;
  }
  assert.ok(seen > 100);
});
test('B09 — #501 : jamais WTT 1000, 500, 250 ou Majeur, même avec une ancienne offre enregistrée', async () => {
  for (const level of ['WTT 1000', 'WTT 500', 'WTT 250', 'Majeur']) {
    const t = byLevel(level), tab = await invited(t.week, 501, {invitationTournamentId: t.id});
    tab.api.navigate('tournaments'); tab.document.querySelector('#acceptInvitation')?.click(); tab.stop();
    assert.notEqual(tab.api.state.activeTournament?.id, t.id, level);
    if (tab.api.state.activeTournament) continue;
    tab.api.enterTournament(t.id, {invitation: true}); assert.equal(tab.api.state.activeTournament ?? null, null, level);
  }
});
test('B09 — WTT Finals et tournois déjà accessibles : jamais par invitation', async () => {
  const f = byLevel('WTT Finals'), tab = await invited(f.week, 20, {invitationTournamentId: f.id});
  assert.notEqual(offered(tab)?.id, f.id); tab.api.enterTournament(f.id, {invitation: true}); assert.equal(tab.api.state.activeTournament ?? null, null);
  const g = await invited(START, 501, {}); const t = g.api.state.tournaments.find(x => x.week === START && F25(x));
  g.api.enterTournament(t.id, {invitation: true}); assert.equal(g.api.state.activeTournament ?? null, null); assert.equal(g.api.state.invitationAvailable, true, 'invitation non consommée');
});
test('B09 — invitation acceptée : tableau principal, une seule fois', async () => {
  const c = byLevel('WTT Contender 50'), tab = await invited(c.week, 501); assert.equal(offered(tab).id, c.id);
  tab.document.querySelector('#acceptInvitation').click(); tab.stop();
  assert.equal(tab.api.state.activeTournament.id, c.id); assert.equal(tab.api.state.activeTournament.qualMatchesLeft, 0); assert.equal(tab.api.state.activeTournament.bye, undefined, 'pas de tête de série par invitation');
  assert.equal(tab.api.state.invitationAvailable, false);
});
test('B09 — validité : quatre semaines, puis l’invitation disparaît ; ancienne invitation sans date : quatre semaines dès la reprise', async () => {
  const s = career('A', 'a'); at(s, 1, 50); s.eventCooldownUntil = 0;
  for (let k = 0; k < 400 && !s.invitationAvailable; k++) seeded(k, () => E.advanceWorldWeek(s));
  assert.equal(s.invitationAvailable, true);
  assert.equal(s.invitationUntilWeek, Math.floor(s.dayIndex / 7) + 4);
  const tab = await invited(10, 501); assert.equal(tab.api.state.invitationUntilWeek, 9 + 4);
  for (let w = 10; w < 14; w++) { at(tab.api.state, 1, w); tab.api.navigate('tournaments'); assert.ok(tab.document.querySelector('.wildcard-banner'), `semaine ${w}`); assert.match(tab.document.querySelector('.wildcard-banner').textContent, new RegExp(w === 13 ? 'dernière semaine' : `${14 - w} semaines`)); }
  at(tab.api.state, 1, 14); tab.api.navigate('tournaments'); assert.equal(tab.document.querySelector('.wildcard-banner'), null);
  const c = tab.api.state.tournaments.find(t => t.week === 14 && t.level === 'WTT Contender 50'); tab.api.enterTournament(c.id, {invitation: true}); if (c.maxRank < 501) assert.equal(tab.api.state.activeTournament ?? null, null);
});

