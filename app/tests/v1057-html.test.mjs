/** V10.5.7 — aucun champ d'une sauvegarde importée ne peut injecter de HTML. */
import './helpers/tab-loader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {makeStorage, openTab, career} from './helpers/browser.mjs';
import {advanceWorldWeek, createMatch, createTournamentDraw} from '../src/engine.js';
import {inspectSave} from '../src/save-guard.js';

const K = 'wtc-v60-career';
const VIEWS = ['home', 'tournaments', 'player', 'training', 'ranking', 'stats', 'race', 'news', 'honors', 'rivalries', 'team', 'objectives', 'history', 'settings', 'legal', 'match'];
const EVIL = '"\'><img src=x onerror=alert(1)><i data-evil>';

/** A career where every screen has something to show. */
function rich() {
  const s = career('Riche', 'riche', {opponents: 60}), o = s.opponents[0], p = s.player;
  for (let i = 0; i < 3; i++) advanceWorldWeek(s);
  p.history = [{win: true, opponent: 'Rival', opponentId: o.id, tournament: 'WTT 250 Lyon', score: '6-4 6-4', points: 12, prize: 900, season: 1, week: 2, round: 16, roundLabel: '8es', surface: 'clay'}];
  p.trophyHistory = [{tournament: 'WTT 250 Lyon', level: 'WTT 250', season: 1, surface: 'clay', opponent: 'Rival', score: '6-4 6-4'}];
  p.injury = {type: 'Cheville', days: 3};
  p.staff = {coach: {role: 'coach', name: 'Léo', level: 'Élite', rating: 5, weeklyCost: 450, totalWeeks: 8, remainingWeeks: 5, prepaid: 0}};
  p.sponsorContract = {name: 'Sponsor', weekly: 500, remainingWeeks: 9, tier: 'Local', nextPaymentDayIndex: 40};
  s.pressHistory = [{season: 1, week: 2, text: 'Texte', answer: 'Humble', delta: 2, kind: 'humble'}];
  s.financeLedger = [{season: 1, week: 2, type: 'Prime', amount: 100, reason: 'Match'}];
  s.seasonArchive = [{season: 1, ranking: 80, wins: 10, losses: 4, titles: 1, money: 5000}];
  s.weeklyHistory = [{season: 1, week: 2, ranking: 90, points: 300, money: 100, event: 'Pluie'}];
  s.careerMoments = [{id: 'm', key: 'm', title: 'Moment', context: 'Contexte', season: 1, week: 1}];
  s.rivalries = {[o.id]: {name: o.name, meetings: Array.from({length: 4}, () => ({season: 1, week: 1, win: true, score: '6-4 6-4', surface: 'clay', tournament: 'Lyon'}))}};
  s.events = [{date: 'S1 · S1', text: 'Événement'}];
  s.lastMatchCelebration = {tournament: 'Lyon', opponent: 'Rival', score: '6-4 6-4'};
  s.preMatchPrep = {key: `${s.season}-${s.week}`, kind: 'rest', label: 'Repos', strategy: null};
  s.invitationAvailable = true;
  const t = s.tournaments.find(t => t.category === 'tour') || s.tournaments[0], draw = createTournamentDraw(t, p, s.opponents, 1);
  s.activeTournament = {id: t.id, entry: 'Tableau', drawSize: draw.size, round: draw.size, qualMatchesLeft: 0, roundsWon: 0, roundReached: draw.size, draw, country: 'France', travelDistance: 1};
  s.liveMatch = Object.assign(createMatch(p, o, 'clay'), {opponentStyle: 'server', opponentAlert: 'Alerte', courtView: '2d', preparation: {label: 'Plan', strategy: 'balanced'},
    lastPoint: {winner: 0, server: 0, kind: 'ace', shots: 3, courtSideX: 34, label: 'BREAK !', trajectory: [[10, 20], [30, 40]]}});
  s.liveOpponentId = o.id; s.liveTournamentId = t.id;
  return JSON.parse(JSON.stringify(s));
}
/** Every leaf (and object key) of the save, sampling long repetitive lists by their first item. */
function* leaves(node, path = []) {
  if (node === null || typeof node !== 'object') { yield path; return; }
  const keys = Object.keys(node);
  for (const k of Array.isArray(node) ? keys.slice(0, path[0] === 'liveMatch' || path.length > 1 ? 2 : 1) : keys) yield* leaves(node[k], [...path, k]);
}
const poison = (root, path) => { const o = path.slice(0, -1).reduce((x, k) => x[k], root); o[path.at(-1)] = EVIL; return root; };
function scan(tab, found, tag) {
  for (const view of VIEWS) {
    tab.api.navigate(view);
    const evil = tab.document.querySelector('[data-evil],[onerror],img[src=x]');
    if (evil) found.push(`${tag} → ${view}`);
  }
}

test('témoin : la carrière d’essai remplit bien les écrans', async () => {
  const s = rich();
  assert.deepEqual(inspectSave(JSON.parse(JSON.stringify(s))).repairs, []);
  const tab = await openTab(makeStorage({seed: {[K]: JSON.stringify(s)}}));
  assert.equal(tab.api.bootFailure, null);
  const seen = view => { tab.api.navigate(view); return tab.document.querySelector('#content').textContent; };
  assert.match(seen('stats'), /6-4 6-4 · \+12 pts/); assert.match(seen('team'), /5 sem\./); assert.match(seen('team'), /S1 · S2/);
  assert.match(seen('honors'), /Saison 1Rang #80 · 10-4/); assert.match(seen('history'), /Rang #90 · 300 pts/);
  assert.match(seen('news'), /S1 · S2/); assert.match(seen('rivalries'), /Terre battue/); assert.match(seen('match'), /BREAK|RICHE|MARTIN/i);
  tab.stop();
});

test('charge HTML dans chaque champ de la sauvegarde, un par un : jamais interprétée sur aucun écran', async () => {
  const base = JSON.stringify(rich()), paths = [...leaves(JSON.parse(base))].filter(p => p.length);
  assert.ok(paths.length > 250, String(paths.length));
  const found = [];
  // Champs regroupés par paquets : chaque champ est empoisonné une fois, l'écran de secours compte comme un échec.
  for (const path of paths) {
    const data = poison(JSON.parse(base), path);
    const r = inspectSave(JSON.parse(JSON.stringify(data)));
    if (!r.ok) continue; // refusé avant tout affichage
    // Un champ réparé à l'identique du cas sain n'a rien de plus à montrer.
    if (!JSON.stringify(r.data).includes('data-evil')) continue;
    const tab = await openTab(makeStorage({seed: {[K]: JSON.stringify(data)}}));
    if (tab.api.bootFailure) { found.push(path.join('.') + ' → démarrage : ' + tab.api.bootFailure.error?.message); continue; }
    scan(tab, found, path.join('.'));
    tab.stop();
  }
  assert.deepEqual(found, []);
});

test('charge HTML dans les noms de clés (qualités, rivalités, staff)', async () => {
  for (const change of [s => { s.player.attrs[EVIL] = 50; }, s => { s.rivalries[EVIL] = {name: 'x', meetings: [{win: true, score: '6-0'}]}; }, s => { s.player.staff[EVIL] = {name: 'x'}; }, s => { s.player.stats.bySurface = {[EVIL]: {w: 1, l: 0}}; }]) {
    const s = rich(); change(s);
    const tab = await openTab(makeStorage({seed: {[K]: JSON.stringify(s)}})), found = [];
    assert.equal(tab.api.bootFailure, null);
    scan(tab, found, String(change)); tab.stop();
    assert.deepEqual(found, []);
  }
});

test('écran de secours : noms affichés comme du texte', async () => {
  const s = rich(); s.player.firstName = EVIL;
  const tab = await openTab(makeStorage({seed: {[K]: JSON.stringify(s)}}), {before: ({document}) => document.querySelector('#content').remove()});
  assert.ok(tab.document.querySelector('#rescue').textContent.includes('<img'));
  assert.equal(tab.document.querySelector('[data-evil],[onerror]'), null);
});
