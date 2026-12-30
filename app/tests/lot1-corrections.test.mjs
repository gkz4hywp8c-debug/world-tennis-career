/** Lot 1 (audit V10.5.7) — un groupe de tests par bug : B04, B05, B06, B14, B15, B19 à B23, R01. */
import './helpers/tab-loader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeStorage, openTab, career, seeded} from './helpers/browser.mjs';
import {encodeSave, decodeSave} from '../src/save-codec.js';
import {ensureCareerMemory} from '../src/career-memory.js';
import {advanceWorldWeek, advanceWorldDay, applyMatchResult, createMatch, finishMatchSafely, grantRacePoints, makeOpponent, makePlayer,
  processSponsorPayment, racePointsForFinish, rankPlayers, rankingPoints, refreshOpponentPoolForNewSeason, seasonRacePoints} from '../src/engine.js';

const KEY = 'wtc-v60-career';
const read = p => readFileSync(new URL(p, import.meta.url), 'utf8');
const tick = () => new Promise(r => setTimeout(r, 5));
const constant = (value, fn) => { const r = Math.random; Math.random = () => value; try { return fn(); } finally { Math.random = r; } };
/** Place une carrière au 1er jour d'une semaine. */
const at = (s, season, week) => { s.season = season; s.week = week; s.dayIndex = (season - 1) * 364 + (week - 1) * 7; s.dayOfYear = s.dayIndex % 364 + 1; s.lastSimulatedDay = s.dayIndex; s.tournamentStatusSeason = season; for (const t of s.tournaments) t.statusSeason = season; return s; };
const open = async change => { const s = career('Lot', 'lot1'); change?.(s); const storage = makeStorage({seed: {[KEY]: encodeSave(s)}}); return {...await openTab(storage), storage}; };
const finish = ({api, document, stop}, win) => {
  const m = api.match; m.finished = true; m.winner = win ? 0 : 1;
  m.sets = [0, 1].map(() => ({games: win ? [6, 4] : [4, 6], points: [0, 0], tie: false, tiePoints: [0, 0]}));
  stop(); api.completeMatch(); stop();
  document.querySelector('.result-continue').click(); stop();
};
const enter = (tab, pick) => { const t = tab.api.state.tournaments.find(x => x.week === tab.api.state.week && pick(x)); tab.api.enterTournament(t.id); tab.stop(); return t; };
const winAll = tab => { let n = 0; while (tab.api.match && n++ < 12) { tab.api.state.player.injury = null; finish(tab, true); if (!tab.api.state.activeTournament) break; tab.api.startNextTournamentMatch(); tab.stop(); } return n; };
const button = (document, text) => [...document.querySelectorAll('.notice button')].find(b => b.textContent === text);
const saved = storage => decodeSave(storage.getItem(KEY));

// ---- B04 ---------------------------------------------------------------------------------------
const eventWeeks = (s, weeks) => { const out = []; for (let i = 0; i < weeks; i++) { const w = (s.season - 1) * 52 + s.week; if (constant(.05, () => advanceWorldWeek(s)).surprise) out.push(w); } return out; };
test('B04 — les imprévus continuent d’une saison à l’autre, avec toujours trois semaines d’écart', () => {
  const weeks = eventWeeks(at(career('A', 'a', {opponents: 12}), 1, 1), 156);
  assert.deepEqual([...new Set(weeks.slice(1).map((w, i) => w - weeks[i]))], [3], `semaines : ${weeks.join()}`);
  assert.equal(weeks.length, 52);
});
for (const week of [47, 48, 49, 50, 51, 52]) test(`B04 — imprévu en semaine ${week} : le suivant arrive trois semaines plus tard, pas avant`, () => {
  assert.deepEqual(eventWeeks(at(career('A', 'a', {opponents: 12}), 1, week), 7), [week, week + 3, week + 6]);
});
for (const until of [52, 53, 54, 55]) test(`B04 — ancienne carrière bloquée (délai ${until}) : les imprévus reviennent sans convertir la sauvegarde`, () => {
  const s = at(career('A', 'a', {opponents: 12}), 4, 10); s.eventCooldownUntil = until;
  assert.equal(eventWeeks(s, 4)[0], 3 * 52 + 10);
});
test('B04 — délai en cours d’une ancienne sauvegarde toujours respecté ; fréquence tirée au sort inchangée (12 %)', () => {
  const s = at(career('A', 'a', {opponents: 12}), 2, 10); s.eventCooldownUntil = 12;
  assert.equal(eventWeeks(s, 4)[0], 52 + 12);
  const free = at(career('A', 'a', {opponents: 12}), 1, 10);
  assert.equal(constant(.12, () => advanceWorldWeek(free)).surprise, null);
});

// ---- B05 ---------------------------------------------------------------------------------------
const futures25 = t => t.level === 'WTT Futures 25';
test('B05 — semaine suivante pendant un tournoi : avertissement, et « Annuler » ne change rien', async () => {
  const tab = await open(s => at(s, 1, 11)), {api, document} = tab;
  const t = enter(tab, futures25);
  while (api.state.activeTournament.qualMatchesLeft > 0) { finish(tab, true); api.startNextTournamentMatch(); tab.stop(); }
  finish(tab, true);
  const before = structuredClone(api.state);
  api.advanceWeek(); await tick();
  assert.equal(api.state.week, 11, 'la semaine ne doit pas passer avant la réponse');
  const text = document.querySelector('.notice')?.textContent || '';
  assert.match(text, /abandon/i); assert.ok(text.includes(t.name));
  assert.ok(text.includes(`${racePointsForFinish(t, {won: false, roundReached: before.activeTournament.round})} point`));
  api.advanceWeek(); await tick();
  assert.equal(document.querySelectorAll('.notice').length + api.notices.length, 1, 'une seule question, même après deux appuis');
  button(document, 'Annuler').click(); await tick();
  for (const k of ['week', 'dayIndex', 'activeTournament', 'player', 'opponents', 'tournaments', 'events']) assert.deepEqual(api.state[k], before[k], k);
  assert.equal(api.startNextTournamentMatch().ok, true, 'le tour suivant reste jouable');
  tab.stop();
});
test('B05 — « Confirmer » : tournoi clôturé, points acquis versés une seule fois, semaine suivante, réinscription possible', async () => {
  const tab = await open(s => at(s, 1, 11)), {api, document, storage} = tab;
  const t = enter(tab, futures25);
  while (api.state.activeTournament.qualMatchesLeft > 0) { finish(tab, true); api.startNextTournamentMatch(); tab.stop(); }
  finish(tab, true); api.startNextTournamentMatch(); tab.stop(); finish(tab, true);
  const p = api.state.player, points = p.points, stats = structuredClone(p.stats), money = p.money, played = p.history.length;
  const due = racePointsForFinish(t, {won: false, roundReached: api.state.activeTournament.round});
  assert.ok(due > 0);
  constant(.5, () => api.advanceWeek()); await tick();
  const random = Math.random; Math.random = () => .5; button(document, 'Confirmer').click(); await tick(); Math.random = random;
  assert.equal(api.state.week, 12);
  assert.equal(api.state.activeTournament, null);
  assert.equal(api.startNextTournamentMatch().ok, false, 'tournoi terminé : plus de tour suivant la semaine d’après');
  assert.equal(p.points, points + due); assert.equal(seasonRacePoints(p, 1), due);
  assert.deepEqual(p.stats, stats, 'aucune défaite ni titre inventé'); assert.equal(p.history.length, played); assert.equal(p.money, money);
  assert.match(api.state.tournaments.find(x => x.id === t.id).status, /^Éliminé · .+abandon/);
  assert.equal(saved(storage).activeTournament, null); assert.equal(saved(storage).player.points, p.points);
  document.querySelectorAll('.notice').forEach(n => n.remove()); api.notices.length = 0;
  p.energy = 100; p.injury = null;
  const other = enter(tab, x => /Futures/.test(x.level));
  assert.equal(api.state.activeTournament.id, other.id);
  tab.stop();
});
test('B05 — carrière où un tournoi abandonné traîne encore : nouvelle inscription avec avertissement, points versés, édition de la saison intacte', async () => {
  const tab = await open(s => at(s, 1, 52)), {api, document} = tab;
  const t = enter(tab, x => /Futures/.test(x.level));
  while (api.state.activeTournament.qualMatchesLeft > 0) { finish(tab, true); api.startNextTournamentMatch(); tab.stop(); }
  finish(tab, true);
  const due = racePointsForFinish(t, {won: false, roundReached: api.state.activeTournament.round});
  seeded(1, () => advanceWorldWeek(api.state)); // ce que faisait la V10.5.7 : la semaine passe, le tournoi reste ouvert
  assert.equal(api.state.season, 2); assert.ok(api.state.activeTournament);
  const p = api.state.player; p.energy = 100; p.injury = null;
  const points = p.points, next = api.state.tournaments.find(x => x.week === 1 && /Futures/.test(x.level));
  api.enterTournament(next.id); await tick(); tab.stop();
  assert.equal(api.state.activeTournament.id, t.id, 'pas d’écrasement silencieux');
  assert.match(document.querySelector('.notice').textContent, /abandon/i);
  button(document, 'Confirmer').click(); await tick(); tab.stop();
  assert.equal(api.state.activeTournament.id, next.id);
  assert.equal(p.points, points + due);
  assert.equal(api.state.tournaments.find(x => x.id === t.id).status, 'À venir', 'l’édition de la nouvelle saison reste jouable');
});
test('B05 — en qualifications : abandon à 0 point ; sans tournoi en cours : aucune question', async () => {
  const tab = await open(s => at(s, 1, 11)), {api, document} = tab;
  enter(tab, futures25); api.state.activeTournament.qualMatchesLeft = 2; finish(tab, true);
  const points = api.state.player.points;
  api.advanceWeek(); await tick(); button(document, 'Confirmer').click(); await tick();
  assert.equal(api.state.week, 12); assert.equal(api.state.player.points, points);
  document.querySelectorAll('.notice').forEach(n => n.remove()); api.notices.length = 0;
  api.advanceWeek(); assert.equal(api.state.week, 13, 'passage immédiat');
  tab.stop();
});

// ---- B06 ---------------------------------------------------------------------------------------
const holder = (age, points = 2000) => { const p = makePlayer({firstName: 'Alex', lastName: 'Martin'}); p.pointHistory = [{dayIndex: 700 - age, points}]; p.racePointHistory = [{dayIndex: 700 - age, points}]; p.points = rankingPoints(p, 700); return p; };
test('B06 — sans rejouer : un résultat compte à 363 et 364 jours, plus à 365', () => {
  assert.deepEqual([363, 364, 365].map(age => rankingPoints(holder(age), 700)), [2000, 2000, 0]);
});
test('B06 — titre défendu à 363, 364 ou 365 jours : jamais compté deux fois', () => {
  for (const [age, points] of [[363, 2000], [364, 2000], [365, 2000]]) {
    const p = holder(age); grantRacePoints(p, 2000, 700);
    assert.equal(p.points, points, `${age} jours`); assert.equal(rankingPoints(p, 700), points, `${age} jours`);
  }
});
test('B06 — moins bon résultat : il remplace l’ancien ; les autres semaines restent comptées', () => {
  const p = holder(364);
  p.pointHistory.push({dayIndex: 700 - 357, points: 30}, {dayIndex: 700 - 371 + 14, points: 7}, {dayIndex: 690, points: 50});
  grantRacePoints(p, 100, 700);
  assert.equal(p.points, 187);
});
test('B06 — le même tournoi gagné cinq saisons de suite : total et record toujours exacts', async () => {
  const tab = await open(s => at(s, 1, 10)), {api} = tab, s = api.state, p = s.player;
  const t = s.tournaments.find(x => x.level === 'WTT 250') || s.tournaments.find(x => /250/.test(x.level));
  const o = Array.from({length: 500}, (_, i) => makeOpponent(i));
  let best = 9999; p.bestRanking = 9999; p.pointHistory = []; p.racePointHistory = []; p.points = 0;
  for (let y = 0; y < 5; y++) {
    const day = 70 + y * 364; for (const x of o) x.pointHistory = x.pointHistory.map(h => ({...h, dayIndex: day}));
    grantRacePoints(p, racePointsForFinish(t, {won: true}), day); rankPlayers(p, o, day);
    assert.equal(p.points, racePointsForFinish(t, {won: true}), `saison ${y + 1}`);
    assert.equal(seasonRacePoints(p, y + 1), p.points, 'Race de la saison intacte');
    if (y === 0) best = p.bestRanking;
    assert.equal(p.bestRanking, best, 'record non gonflé');
  }
  tab.stop();
});
test('B06 — un record déjà enregistré n’est jamais réécrit', async () => {
  const tab = await open(s => { s.player.bestRanking = 9; });
  tab.api.advanceWeek();
  assert.equal(tab.api.state.player.bestRanking, 9); assert.equal(saved(tab.storage).player.bestRanking, 9);
  tab.stop();
});

// ---- B14 ---------------------------------------------------------------------------------------
test('B14 — compétition par équipes gagnée : trophée conservé, mais ni titre, ni finale, ni « Premier titre » individuels', async () => {
  const tab = await open(s => { at(s, 1, 1); s.player.ranking = 100; }), {api, document, storage} = tab, p = api.state.player;
  p.pointHistory = [{dayIndex: 0, points: 400}]; rankPlayers(p, api.state.opponents, 0);
  const t = enter(tab, x => x.category === 'team');
  winAll(tab);
  assert.equal(api.state.activeTournament, null); assert.equal(p.stats.wins, 3, 'les victoires comptent toujours');
  assert.deepEqual([p.stats.titles, p.stats.finals, p.seasonStats.titles], [0, 0, 0]);
  assert.equal(p.trophyHistory.length, 1); assert.equal(p.trophyHistory[0].tournament, t.name);
  const types = () => api.state.careerMoments.map(m => m.type);
  ensureCareerMemory(api.state);
  for (const k of ['first-title', 'first-final', 'comeback-final']) assert.ok(!types().includes(k), k);
  assert.equal(api.state.seasonObjectives.goals.find(g => g.id === 'titles').claimed, false);
  const back = saved(storage); ensureCareerMemory(back);
  assert.ok(!back.careerMoments.some(m => /first-(title|final)/.test(m.type)), 'pareil après rechargement');
  api.navigate('honors'); assert.ok(document.querySelector('#content').textContent.includes(t.name));
  tab.stop();
});
test('B14 — un titre individuel compte toujours ; les titres déjà enregistrés ne bougent pas', async () => {
  const tab = await open(s => { at(s, 1, 11); s.player.stats.titles = 4; s.player.stats.finals = 5; }), {api} = tab, p = api.state.player;
  enter(tab, futures25); winAll(tab);
  assert.deepEqual([p.stats.titles, p.stats.finals, p.seasonStats.titles], [5, 6, 1]);
  assert.ok(api.state.careerMoments.some(m => m.type === 'first-title'));
  tab.stop();
});

// ---- B15 ---------------------------------------------------------------------------------------
const played = (surface, win) => { const p = makePlayer({}), o = makeOpponent(400), m = createMatch(p, o, surface, 3); finishMatchSafely(p, o, m); m.winner = win ? 0 : 1; applyMatchResult(p, o, m, {name: 'T', surface, level: 'WTT 250', points: 0}); return p; };
for (const surface of ['hard', 'clay', 'grass', 'indoor']) test(`B15 — match sur ${surface} rangé sous ${surface}, et nulle part ailleurs`, () => {
  for (const win of [true, false]) {
    const p = played(surface, win), rows = Object.entries(p.stats.bySurface).filter(([, r]) => r.w + r.l);
    assert.deepEqual(rows, [[surface, {w: win ? 1 : 0, l: win ? 0 : 1}]]); assert.equal(p.history[0].surface, surface);
  }
});
test('B15 — anciens totaux conservés tels quels, nouveaux matchs indoor à part, face-à-face sans doublon', async () => {
  const tab = await open(s => { at(s, 1, 44); s.player.stats.bySurface.hard = {w: 12, l: 5}; }), {api, document, storage} = tab, p = api.state.player;
  assert.deepEqual(p.stats.bySurface.indoor, {w: 0, l: 0}, 'rien n’est reconstitué');
  const t = enter(tab, x => x.surface === 'indoor' && /Futures/.test(x.level));
  assert.ok(t); const rival = api.currentOpponent.id; finish(tab, false);
  assert.deepEqual(p.stats.bySurface.hard, {w: 12, l: 5}); assert.deepEqual(p.stats.bySurface.indoor, {w: 0, l: 1});
  ensureCareerMemory(api.state); assert.equal(api.state.rivalries[rival].played, 1);
  assert.deepEqual(saved(storage).player.stats.bySurface, p.stats.bySurface);
  api.navigate('stats'); assert.match(document.querySelector('#content').textContent, /Indoor\s*0 V · 1 D/);
  api.navigate('honors'); assert.match(document.querySelector('#content').textContent, /Victoires en indoor/);
  tab.stop();
});

// ---- B19 / B20 ---------------------------------------------------------------------------------
test('B19 — dernière semaine de la saison 1 : tout est daté S1 · S52', async () => {
  const tab = await open(s => { at(s, 1, 52); s.player.sponsorContract = {name: 'Marque', weekly: 90, remainingWeeks: 1, nextPaymentDayIndex: s.dayIndex}; }), {api} = tab;
  const r = Math.random; Math.random = () => .05; try { api.advanceWeek(); } finally { Math.random = r; }
  const s = api.state; assert.equal(s.season, 2); assert.equal(s.week, 1);
  assert.deepEqual(s.events.filter(e => e.date === 'S2 · S52').map(e => e.text), []);
  for (const re of [/Simulation de la semaine/, /Imprévu/, /Fin du contrat sponsor/]) assert.equal(s.events.find(e => re.test(e.text))?.date, 'S1 · S52', String(re));
  assert.deepEqual([s.randomEvents[0].season, s.randomEvents[0].week], [1, 52]);
  assert.equal(s.financeLedger.find(e => /Paiement sponsor/.test(e.type)).season, 1);
  tab.stop();
});
test('B19 — repos à cheval sur deux saisons : le paiement sponsor garde sa saison ; en cours de saison, rien ne change', async () => {
  const contract = {name: 'M', weekly: 90, remainingWeeks: 5, nextPaymentDayIndex: 0};
  const tab = await open(s => { at(s, 1, 52); s.player.energy = 10; s.player.sponsorContract = {...contract}; }), s = tab.api.state;
  tab.api.navigate('training'); for (let i = 0; i < 7; i++) { s.player.energy = 10; tab.document.querySelector('[data-rest="1"]').click(); }
  const paid = s.financeLedger.filter(e => /Paiement sponsor/.test(e.type));
  assert.equal(s.season, 2); assert.deepEqual(paid.map(e => [e.season, e.week, e.amount]), [[1, 52, 90]]);
  const mid = at(career('A', 'a', {opponents: 12}), 2, 7); mid.player.sponsorContract = {...contract};
  processSponsorPayment(mid, 6); assert.deepEqual([mid.financeLedger[0].season, mid.financeLedger[0].week], [2, 6]);
  tab.stop();
});
test('B20 — le journal compte des tournois, avec l’accord au singulier', async () => {
  const tab = await open(s => at(s, 1, 2)), {api} = tab;
  api.advanceWeek();
  assert.match(api.state.events.find(e => /Simulation de la semaine/.test(e.text)).text, / \d+ tournois du circuit simulés\./);
  const one = career('A', 'a', {opponents: 40}); at(one, 1, 2); one.tournaments = one.tournaments.filter(t => t.week === 2 && t.points > 0).slice(0, 1);
  for (let d = 0; d < 6; d++) advanceWorldDay(one);
  assert.equal(one.worldResults.length, 1);
  assert.match(one.events[0].text, /^1 tournoi du circuit simulé, dont /);
  assert.doesNotMatch(read('../src/app.js') + read('../src/engine.js'), /matchs (du circuit )?simulés/);
  tab.stop();
});

// ---- B21 / B22 / B23 / R01 ---------------------------------------------------------------------
test('B21 — « jeunes prospects arrivent » et « AMBIANCE TENDUE »', () => {
  const s = career('A', 'a', {opponents: 60}); s.season = 2; s.opponents.forEach((o, i) => { o.age = i < 3 ? 36 : 25; }); s.events = [];
  constant(.1, () => refreshOpponentPoolForNewSeason(s));
  assert.equal(s.events[0].text, '3 joueurs quittent le circuit. 3 jeunes prospects arrivent.');
  const t = career('A', 'a', {opponents: 60}); t.season = 2; t.opponents.forEach((o, i) => { o.age = i < 1 ? 36 : 25; }); t.events = [];
  constant(.1, () => refreshOpponentPoolForNewSeason(t));
  assert.equal(t.events[0].text, '1 joueur quitte le circuit. 1 jeune prospect arrive.');
  assert.match(read('../src/match-screen.js'), /'AMBIANCE TENDUE…'/); assert.doesNotMatch(read('../src/match-screen.js'), /AMBRIANCE/);
});
test('B22 — image de partage : adresse complète du site publié, fichier présent aux dimensions annoncées', () => {
  const html = read('../index.html'), content = p => html.match(new RegExp(`<meta property="${p}" content="([^"]+)"`))?.[1];
  assert.equal(content('og:image'), 'https://gkz4hywp8c-debug.github.io/world-tennis-career/og.jpg');
  const jpg = readFileSync(new URL('../og.jpg', import.meta.url)); let i = 2;
  while (!(jpg[i + 1] >= 0xC0 && jpg[i + 1] <= 0xC2)) i += 2 + jpg.readUInt16BE(i + 2);
  assert.deepEqual([jpg.readUInt16BE(i + 7), jpg.readUInt16BE(i + 5)].map(String), [content('og:image:width'), content('og:image:height')]);
});
test('B23 — le README décrit la version réellement publiée et ses liens locaux existent', () => {
  const md = read('../../README.md'), version = read('../index.html').match(/application-version" content="([^"]+)"/)[1];
  assert.ok(md.includes(`V${version}`)); assert.ok(md.includes('https://gkz4hywp8c-debug.github.io/world-tennis-career/'));
  assert.doesNotMatch(md, /la plus récente présente ici est \*\*V10\.5\.5|n'est pas encore une base de code source|ne configure pas GitHub Pages/);
  for (const [, link] of md.matchAll(/\]\((?!https?:)([^)#]+)\)/g)) assert.doesNotThrow(() => readFileSync(new URL(`../../${link}`, import.meta.url)), link);
});
test('R01 — aucune publication sans tests réussis : tâche de publication liée à la suite complète', () => {
  const yml = read('../../.github/workflows/deploy-v10.5.5.yml');
  const jobs = Object.fromEntries([...yml.split(/^jobs:\n/m)[1].matchAll(/^ {2}([\w-]+):\n((?: {4}.*\n|\s*\n)+)/gm)].map(m => [m[1], m[2]]));
  assert.ok(jobs.tests, 'tâche « tests » absente');
  for (const step of ['npm ci', 'node --check', 'npm test', 'Pillow']) assert.ok(jobs.tests.includes(step), step);
  for (const [name, body] of Object.entries(jobs)) {
    assert.doesNotMatch(body, /continue-on-error|\|\| true|always\(\)/, name);
    if (/deploy-pages|upload-pages-artifact/.test(body)) assert.match(body, /^ {4}needs: \[?tests\]?$/m, name);
  }
  assert.doesNotMatch(jobs.tests, /deploy-pages|pages: write|id-token/);
});
