/** Robot : carrière complète dans la vraie application, avec comptabilité indépendante.
 *  JEU=... node carriere.mjs x <graine> <niveau> <saisons> <repos: 0|1|3|mix> <rang de départ|0> */
import {JEU, moteur, carriere, demarrer, ouvrir, stockage, suivant, inscrire, repos, pause, hasard, CLE} from './lib.mjs';
const [graine, niveau, saisons, mode, rang] = [+process.argv[3], +process.argv[4], +process.argv[5], process.argv[6], +process.argv[7] || null];
const LIBRE = process.argv[8] === 'libre'; let dejaJoue = 0;
const E = await moteur(); hasard(graine); let o = await demarrer(carriere(E, {niveau, rang, argent: 50000}));
const err = new Map(); const faute = (k, d) => { const x = err.get(k) || {n: 0, ex: []}; x.n++; if (x.ex.length < 2) x.ex.push(d); err.set(k, x); };
let s = o.api.state, p = s.player; const S = () => { s = o.api.state; p = s.player; return s; };
const cs = []; // points attribués : {jour, pts}
if (p.pointHistory.length) cs.push(...p.pointHistory.map(e => ({j: e.dayIndex, n: e.points})));
const race = []; let matchs = 0, vict = 0, titres = 0, finales = 0, primes = 0, champ = 0, dbl = 0, dblFin = 0, inscriptions = 0, decal = {}, titresEq = 0; const bilans = [];
const defendre = []; // prévisions {semaineAbs, pts}
let recettes = 0; const reposVu = [];
const attendus = j => cs.filter(e => e.j >= j - 364 && e.j <= j).reduce((a, e) => a + e.n, 0);
const gagner = (j, n) => { if (!n) return; for (let i = cs.length - 1; i >= 0; i--) if (Math.floor(cs[i].j / 7) === Math.floor(j / 7) - 52) cs.splice(i, 1); cs.push({j, n}); race.push({s: Math.floor(j / 364) + 1, n}); };
async function match() { // joue le match courant point par point
  const m = o.api.match, a = s.activeTournament, t = o.api.currentTournament, opp = o.api.currentOpponent; o.stop();
  if (a && !a.qualMatchesLeft) { const ids = a.draw.bracket.flatMap(x => x.players); if (new Set(ids).size !== ids.length || ids.some(x => !x)) faute('tableau : doublon ou case vide', `${t.level} ${a.round}`); if (!a.draw.bracket.some(x => x.players.includes(p.id) && x.players.includes(opp.id))) faute('adversaire hors tableau', t.level); if (ids.length + (a.round === a.draw.size ? (a.draw.byes || []).length : 0) !== a.round) faute('nombre de joueurs ≠ tour', `${t.level} ${a.round} ${ids.length}`); }
  const av = {argent: p.money, pts: p.points, xp: p.xp, h: p.history.length, prix: p.stats.prizeMoney, tours: a?.round, quali: a?.qualMatchesLeft > 0, bye: a?.bye && !a.roundsWon, energie: p.energy, stress: p.stress, obj: (s.seasonObjectives?.goals || []).filter(g => g.claimed).length};
  E.finishMatchSafely(p, opp, m, {}); m.resultSettled = false; const g = m.winner === 0; o.api.completeMatch(); o.stop();
  matchs++; if (g) vict++; const h = p.history[0]; if (p.history.length !== av.h + 1) faute('historique ≠ +1', p.history.length - av.h);
  const rec = (s.seasonObjectives?.goals || []).filter(x => x.claimed).reduce((n, x) => n + x.reward, 0);
  primes += h.prize; if (p.stats.prizeMoney !== av.prix + h.prize) faute('total des primes', '');
  const prix = E.matchPrizeMoney(t, {win: g, roundReached: av.tours, qualifying: av.quali}); if (prix !== h.prize) faute('prime versée ≠ barème', `${t.level} ${prix} ${h.prize}`);
  const fini = !s.activeTournament; const stAtt = E.clamp((av.stress || 20) + (g ? -3 : 5) + (m.pointNo > 180 ? 4 : 0), 0, 100); if (p.stress !== stAtt) faute('stress après match', `${av.stress}→${p.stress}`);
  if (!av.quali && av.tours === 2 && t.category !== 'team') finales++;
  if (fini) { const gain = av.quali ? 0 : E.racePointsForFinish(t, {won: g, roundReached: av.bye && !g ? a.drawSize : av.tours}); gagner(s.dayIndex, gain); if (g) t.category === 'team' ? titresEq++ : titres++; if (g) champ++; if (p.points !== attendus(s.dayIndex)) faute('points après tournoi', `${p.points} attendu ${attendus(s.dayIndex)}`); }
  const texte = o.textes(); if (/undefined|NaN|\bnull\b/.test(texte)) faute('texte de résultat', texte.slice(0, 200)); if (!texte.includes(h.prize.toLocaleString('fr-FR'))) faute('gain affiché ≠ versé', texte.slice(0, 200));
  o.document.querySelector('.result-continue')?.click(); o.stop(); o.vider(); return {g, fini, t, opp};
}
const doublon = (t, r) => { // champions simulés de ce tournoi cette semaine
  const nom = `${p.firstName} ${p.lastName}`; const c = vus.get(`${s.season}-${t.id}`); if (r.g && c && c !== nom) { dbl++; } else if (!r.g && r.fin && c && c !== r.opp.name && c !== nom) dblFin++; };
const apres = []; const vus = new Map(); const ORIG = {}; // relève les champions annoncés par le circuit
const noter = sais => { for (const r of s.worldResults || []) { const t = s.tournaments.find(t => t.name === r.event && Math.abs(t.week - s.week) <= 1) || s.tournaments.find(t => t.name === r.event); if (t) vus.set(`${sais}-${t.id}`, r.winner); } };
const pages = ['home','player','tournaments','ranking','race','training','stats','finance','team','news','rivalries','honors','legacy','objectives','settings','travel'];
while (S().season <= saisons) {
  const cible = s.season, sem = s.week; p.injury = null;
  if (p.pointHistory.some(e => !Number.isFinite(e.points))) faute('points non numériques', '');
  // repos
  if (mode !== '0') for (let k = 0; k < 3 && p.energy < 70 && !s.activeTournament; k++) { const j = mode === 'mix' ? (Math.random() < .5 ? 1 : 3) : +mode; if (s.dayIndex % 7 + j >= 7 && !LIBRE) break; o.api.navigate('training'); const b = o.document.querySelector(`[data-rest="${j}"]`); if (!b || b.disabled) break; const txt = b.textContent, e0 = p.energy, f0 = p.fatigueLoad || 0, st0 = p.stress ?? 20; b.click(); await pause(1); S(); if (e0 < 60) reposVu.push([j, txt.match(/\+(\d+)% énergie/)?.[1], +(p.energy - e0).toFixed(1), txt.match(/−(\d+) fatigue/)?.[1], +(f0 - p.fatigueLoad).toFixed(1)]); const sa = txt.match(/stress (\d+) → (\d+)/); if (sa && Math.round(p.stress) !== +sa[2]) faute('stress annoncé ≠ appliqué', `${sa[0]} obtenu ${p.stress}`); noter(cible); o.vider(); }
  // A3 : relevé des points à défendre affichés
  o.api.navigate('ranking'); const dw = [...o.document.querySelectorAll('.defend-weeks b')].map(x => +x.textContent); if (dw.length) { const j0 = s.dayIndex, perdu = k => cs.filter(e => e.j >= j0 - 364 && e.j < j0 + 7 * k - 364).reduce((a, e) => a + e.n, 0), reel = [1, 2, 3, 4].map(k => perdu(k) - perdu(k - 1)); if (dw.some(Boolean) || reel.some(Boolean)) defendre.push({ok: String(dw) === String(reel), tot: dw.reduce((a, b) => a + b) === reel.reduce((a, b) => a + b), dw, reel, jour: j0 % 7, avant: dw.reduce((n, x, i) => n + Math.max(0, reel.slice(0, i + 1).reduce((a, b) => a + b) - dw.slice(0, i + 1).reduce((a, b) => a + b) > 0 ? 1 : 0), 0) > 0, ecart: Math.abs(dw.reduce((a, b) => a + b) - reel.reduce((a, b) => a + b)), total: reel.reduce((a, b) => a + b)}); }
  // tournoi
  const rr = E.raceLeaderboard(p, s.opponents, s.season).findIndex(x => x.player) + 1; const offres = s.tournaments.filter(t => t.week === s.week && (t.category === 'finals' ? rr <= 8 : p.ranking <= (t.maxRank ?? 9999)) && t.status === 'À venir').sort((a, b) => b.points - a.points);
  if (offres[0] && p.energy >= 45) { p.money = Math.max(p.money, 5000); const jour = s.dayIndex % 7; if (inscrire(o, offres[0].id)) { inscriptions++; if (vus.has(`${s.season}-${offres[0].id}`)) dejaJoue++; decal[jour] = (decal[jour] || 0) + 1; const t = offres[0]; for (let i = 0; i < 12 && o.api.match; i++) { const av = s.activeTournament.round, r = await match(); S(); if (r.fini) { r.fin = av === 2; if (jour === 6) { vus.has(`${s.season}-${t.id}`) && doublon(t, r); } else apres.push([t, r, s.season]); break; } const q = suivantBrut(); if (!q) { faute('tour suivant refusé', o.textes()); break; } } } else { faute('inscription refusée', o.textes().slice(0, 120)); o.vider(); } }
  if (s.week === sem && s.season === cible) { o.api.advanceWeek(); await pause(1); const c = o.bouton('Confirmer'); if (c) { faute('abandon demandé', ''); c.click(); await pause(1); } S(); noter(s.season); o.vider(); }
  if (p.points !== attendus(s.dayIndex)) faute('points de la semaine', `S${s.season}·${s.week} ${p.points} attendu ${attendus(s.dayIndex)}`);
  const ra = race.filter(x => x.s === s.season).reduce((n, x) => n + x.n, 0); if (E.seasonRacePoints(p, s.season) !== ra) faute('Race', `${E.seasonRacePoints(p, s.season)} attendu ${ra}`);
  const rangs = new Set([p.ranking, ...s.opponents.map(x => x.ranking)]); if (rangs.size !== 501) faute('rangs non uniques', rangs.size);
  if (s.week % 13 === 1) for (const v of pages) { o.api.navigate(v); const t = o.document.querySelector('#content').textContent; if (/undefined|NaN|\[object/.test(t)) faute('texte de page', v + ' ' + t.match(/.{30}(undefined|NaN|\[object).{20}/)?.[0]); }
  if (s.season !== cible) { bilans.push(`S${cible} #${s.seasonArchive[0].ranking} ${s.seasonArchive[0].wins}-${s.seasonArchive[0].losses}`); const seuils = s.opponents.map(x => x.level).sort((a, b) => b - a); }
}
function suivantBrut() { const r = o.api.startNextTournamentMatch(); o.stop(); return r.ok; }
if (p.stats.played !== matchs || p.stats.wins !== vict) faute('matchs comptés', `${p.stats.played}/${matchs}`); if (p.stats.titles !== titres) faute('titres', `${p.stats.titles}/${titres}`); if ((p.stats.finals || 0) !== finales) faute('finales', `${p.stats.finals}/${finales}`); if ((p.trophyHistory || []).length !== titres + titresEq) faute('trophées', `${p.trophyHistory.length}/${titres + titresEq}`);
// A3 : la baisse annoncée semaine par semaine = expiration réelle (sans nouveau résultat), calculée par ma propre règle
const faux = defendre.filter(d => !d.ok);
const {createHash} = await import('node:crypto'); const net = JSON.stringify([p, s.opponents, s.tournaments, s.racePoints, s.financeLedger], (k, v) => ['date', 'id', 'createdAt', 'saveUpdatedAt', 'preMatchPrep'].includes(k) ? undefined : v);
if (process.env.VIDER) (await import('node:fs')).writeFileSync(process.env.VIDER, net);
console.log(JSON.stringify({empreinte: createHash('sha256').update(net).digest('hex').slice(0, 16), graine, niveau, mode, bilans, matchs, vict, titres, titresEq, finales, inscriptions, joursInscription: decal, tournoiDejaAttribueAuCircuit: dejaJoue, doubleChampion: dbl, vainqueurNonChampion: dblFin, repos: reposVu.slice(0, 4), defendre: {releves: defendre.length, semainesFausses: faux.length, totauxFaux: defendre.filter(d => !d.tot).length, pertePlusTotQueAnnonce: defendre.filter(d => d.avant).length, ecartMaxTotal: Math.max(0, ...defendre.map(d => d.ecart)), semaineCouranteOuProchaineFausse: defendre.filter(d => d.dw[0] !== d.reel[0]).length, perteNonAnnonceeCetteSemaine: Math.max(0, ...defendre.map(d => d.reel[0] - d.dw[0])), exemples: faux.slice(0, 2)}, fautes: Object.fromEntries(err)}, null, 1));
process.exit(0);
