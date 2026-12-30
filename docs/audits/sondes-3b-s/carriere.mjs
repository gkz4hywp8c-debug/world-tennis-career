// node carriere.mjs <copie> <variante> <graine> <saisons> <débutant|niveau> <intensif|raisonne> [normal] : une ligne JSON par saison
import {VARIANTES} from './baremes.mjs'; import {combinaison} from './combi.mjs';
const [,, app, V, seed, N, lvl, mode, normal] = process.argv, T = 'file://' + app + '/';
let n = 0; globalThis.crypto.randomUUID = () => 'u' + ++n; const D7conf = combinaison(V); if (Object.keys(D7conf).length) globalThis.D7 = D7conf; globalThis.RAPIDE = normal !== 'normal';
await import(T + 'tests/helpers/tab-loader.mjs'); const {career, makeStorage, openTab, seeded} = await import(T + 'tests/helpers/browser.mjs'); const {encodeSave} = await import(T + 'src/save-codec.js'); const E = await import(T + 'src/engine.js'); const {playPlanToTactics} = await import(T + 'src/match-screen.js');
const s0 = seeded(+seed, () => career('A', 'a')); Object.assign(s0, {week: 1, dayIndex: 0, dayOfYear: 1}); if (+lvl) for (const k in s0.player.attrs) s0.player.attrs[k] = +lvl; s0.player.money = 20000;
if (process.env.DEPART) { s0.player.pointHistory = E.defendingPointHistory(+process.env.DEPART, 0); s0.player.points = +process.env.DEPART; E.rankPlayers(s0.player, s0.opponents, 0); }
const {api, stop} = await openTab(makeStorage({quotaBytes: 5e7, seed: {'wtc-v60-career': encodeSave(s0)}}));
const K = ['firstServe','secondServe','power','precision','concentration','return','agility','tactics','backhand','consistency','endurance','mental','serve','forehand','speed'];
const clear = () => { api.notices.length = 0; document.querySelectorAll('.notice,.game-toast').forEach(x => x.remove()); };
const ouvert = (t, rk) => !(D7conf.acces && rk < (D7conf.acces[t.level] || 0)); const skill = p => E.playerSkillLevel({attrs: p.attrs, form: 50, confidence: 50, history: []});
const spear = l => { const byL = [...l].sort((a, b) => b.level - a.level), pos = new Map(byL.map((o, i) => [o.id, i + 1])), by = [...l].sort((a, b) => a.ranking - b.ranking); const m = l.length; return 1 - 6 * by.reduce((a, o, i) => a + (i + 1 - pos.get(o.id)) ** 2, 0) / (m * (m * m - 1)); };
const born = new Map(), best = new Map(), rows = []; let prevTop = null, prevTop100 = null; const KLOG = 0.21;
seeded(+seed + 1000, () => { for (let y = 1; y <= +N; y++) {
  const M = [], R = []; let drop = 0, dropMax = 0, race, sem = 0, unTop = new Set(), garde = 0;
  for (let w = 0; w < 52; w++) {
    let s = api.state, p = s.player; const day0 = s.dayIndex, wk0 = s.week;
    for (let g = 0; g < 30; g++) { const k = K.sort((a, b) => p.attrs[a] - p.attrs[b])[0]; if (!E.spendSkillXP(p, k).ok) break; }
    if (!(p.sponsorContract?.remainingWeeks > 0)) api.sponsorOffer(); clear();
    const rr = E.raceLeaderboard(p, s.opponents, s.season).findIndex(x => x.player) + 1, offers = E.weeklyTournamentOffers(s.tournaments, s.week, p.ranking, rr).filter(t => t.category !== 'team' && ouvert(t, p.ranking));
    const off = (mode === 'raisonne' ? w % 2 === 1 : ['equilibre', 'avise', 'ferme'].includes(mode) && w % 3 === 2) && offers[0]?.category !== 'finals';
    if (mode !== 'intensif' && !p.injury && p.energy >= 40 && p.money > 3000) { const a = ['speed', 'serve', 'forehand'].filter(k => p.attrs[k] < 97).sort((a, b) => p.attrs[a] - p.attrs[b])[0]; if (a && off) { api.train(a, a === 'speed' ? 500 : 450); clear(); } }
    if (off) for (let z = 0; z < 2; z++) { p.energy = Math.min(p.energy, 99); api.restDays(3); clear(); }
// avisé : le plus gros tournoi où l'on entre directement (ni qualifications de Contender au-delà de #340, ni de Majeur au-delà de #168)
    const direct = ['avise', 'ferme'].includes(mode) && s.tournaments.filter(t => (mode !== 'ferme' || /Futures|Contender/.test(t.level)) && t.week === s.week && t.category !== 'team' && ouvert(t, p.ranking) && (t.category === 'finals' ? rr <= 8 : p.ranking <= (t.maxRank ?? 9999) && !(/Contender/.test(t.level) && p.ranking > 340) && !(t.level === 'Majeur' && p.ranking > 168))).sort((a, b) => b.points - a.points)[0];
    const t = mode === 'ferme' ? direct : direct || (mode !== 'intensif') ? direct || offers[0] : offers.sort((a, b) => b.points - a.points)[0];
    if (!off && t && p.energy >= 60 && !p.injury) { const wk = Math.floor(s.dayIndex / 7), old = p.pointHistory.filter(e => Math.floor(e.dayIndex / 7) === wk - 52).reduce((a, e) => a + e.points, 0), len = p.racePointHistory.length, last = p.racePointHistory.at(-1); globalThis.CONT = /Contender/.test(t.level); globalThis.TOUR_D7 = 0; api.enterTournament(t.id);
      let g = 0, wins = 0, quali = false, played = 0, tour = 0; while (api.match && g++ < 12) { const m = api.match, o = api.currentOpponent; p = api.state.player; quali = api.state.activeTournament?.qualMatchesLeft > 0; { const at = api.state.activeTournament; tour = quali ? 'Q' : at.bye && !at.roundsWon ? 'X' : at.round; }
        const g0 = skill(p) - skill(o), en = [m.fatigue[0], m.fatigue[1]], et = [p.form, p.confidence, p.stress, o.form]; E.finishMatchSafely(p, o, m, {...playPlanToTactics(m.playPlan || 'baseline'), strategy: m.strategy || 'balanced'}); const won = m.winner === 0; played++; M.push([won, o.level, t.level, g0, ...en, ...et]); globalThis.TOUR_D7++; if (won && !quali) wins++; api.completeMatch(); s = api.state; s.pendingMatchContinue = null; api.match = null; clear(); if (!s.activeTournament) break;
        if (mode !== 'intensif') for (let z = 0; z < 2 && s.player.energy < 80 && (s.dayOfYear - 1) % 7 < 6; z++) { api.restDays(1); clear(); }
        if (!api.startNextTournamentMatch().ok) break; }
      if (played) { sem++; const e = api.state.player.racePointHistory.at(-1), pts = e && e !== last ? e.points : 0; R.push({tour: wins && M.at(-1)[0] ? 1 : tour, lv: t.level, wins, quali, pts, old, day: api.state.dayIndex, titre: wins && M.at(-1)[0]}); } }
    api.match = null; api.state.activeTournament = null; s = api.state; if (w === 51) race = E.raceLeaderboard(s.player, s.opponents, s.season).findIndex(x => x.player) + 1;
    const before = E.rankingPoints(s.player, s.dayIndex); if (!off || s.week === wk0) api.advanceWeek(); clear(); s = api.state; const after = E.rankingPoints(s.player, s.dayIndex); if (after < before) { drop += before - after; dropMax = Math.max(dropMax, before - after); }
    unTop.add(s.opponents.concat(s.player).sort((a, b) => a.ranking - b.ranking)[0].id); }
  const s = api.state, p = s.player, a = s.seasonArchive[0], opp = [...s.opponents].sort((x, z) => x.ranking - z.ranking), top = opp.slice(0, 10).map(o => o.id), V1 = M.filter(m => m[0]).length;
  for (const o of s.opponents) if (/^opp-s\d/.test(o.id)) { if (!born.has(o.id)) born.set(o.id, y); (best.get(o.id) || best.set(o.id, []).get(o.id)).push(o.ranking); }
  const cat = {}; for (const r of R) { const c = (cat[r.lv] ||= {})[r.tour] ||= [0, 0]; c[0]++; c[1] += r.pts; }
  const top100 = opp.slice(0, 100).map(o => o.id), reste100 = prevTop100 ? top100.filter(i => prevTop100.has(i)).length : null; prevTop100 = new Set(top100); const age = opp.slice(0, 100).reduce((x, o) => x + (o.age || 0), 0) / 100;
  const wr = Math.min(.98, Math.max(.02, V1 / Math.max(1, M.length))), perf = M.reduce((x, m) => x + m[1], 0) / Math.max(1, M.length) + Math.log(wr / (1 - wr)) / KLOG, sport = opp.filter(o => o.level > perf).length + 1;
  const at = d => { const pt = E.rankingPoints(p, s.dayIndex + d); return [pt, opp.filter(o => o.points > pt).length + 1]; }, zero = R.filter(r => !r.wins);
  const niv = K.reduce((x, k) => x + p.attrs[k], 0) / 15;
  rows.push({V, seed: +seed, lvl, mode, s: y, rang: a.ranking, race, V_: V1, D: M.length - V1, titres: R.filter(r => r.titre).length, tournois: sem, gagnes: R.reduce((x, r) => x + r.pts, 0), comptes: E.rankingPoints(p, s.dayIndex), res: p.pointHistory.length, zeroN: zero.length, zeroPts: zero.reduce((x, r) => x + r.pts, 0),
    defendus: R.reduce((x, r) => x + Math.min(r.pts, r.old), 0), aDef: R.reduce((x, r) => x + r.old, 0), perte: drop, perteMax: dropMax, arret4: at(28), arret8: at(56), arret26: at(182), sport, perf: +perf.toFixed(1), adv: +(M.reduce((x, m) => x + m[1], 0) / Math.max(1, M.length)).toFixed(1), niv: +niv.toFixed(1), rangNiv: opp.filter(o => o.level > niv).length + 1,
    spear: +spear(s.opponents).toFixed(3), spear100: +spear(opp.slice(0, 100)).toFixed(3), top10niv: +(opp.slice(0, 10).reduce((x, o) => x + o.level, 0) / 10).toFixed(1), top10reste: prevTop ? top.filter(i => prevTop.includes(i)).length : null, un: unTop.size, pts: [1, 10, 50, 100, 200, 300, 400].map(r => opp[r - 1].points), argent: Math.round(p.money), histo: Math.max(...s.opponents.map(o => o.pointHistory.length)), stress: Math.round(p.stress), cat, att: +M.reduce((x, m) => x + 1 / (1 + Math.exp(.19 - .21 * m[3])), 0).toFixed(1), moy: [4, 5, 6, 7, 8, 9].map(i => +(M.reduce((x, m) => x + m[i], 0) / Math.max(1, M.length)).toFixed(1)), parcat: Object.fromEntries(['Futures', 'Contender', '250', '500', '1000', 'Majeur', 'Finals'].map(k => { const l = M.filter(m => m[2].includes(k)); return [k, [l.filter(m => m[0]).length, l.length, +l.reduce((x, m) => x + 1 / (1 + Math.exp(.19 - .21 * m[3])), 0).toFixed(1)]]; })), reste100, age: +age.toFixed(1)}); prevTop = top;
} }); stop();
const rec = [...best].map(([id, r]) => ({n: born.get(id), r})); const after = k => { const l = rec.filter(x => x.r.length > k).map(x => x.r[k]).sort((a, b) => a - b); return l.length ? [l[l.length >> 1], l[Math.floor(l.length * .1)], l.length] : null; };
rows.at(-1).recrues = {n: rec.length, an1: after(1), an3: after(3), an5: after(5), an8: after(8), top100: rec.filter(x => x.r.some(v => v <= 100)).length, top10: rec.filter(x => x.r.some(v => v <= 10)).length};
for (const r of rows) console.log(JSON.stringify(r)); process.exit();
