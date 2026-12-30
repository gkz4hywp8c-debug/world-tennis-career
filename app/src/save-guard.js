/**
 * Deep structural check of a career (V10.5.7). No engine import on purpose: the recovery
 * screen must work even when the game itself cannot start.
 *
 * inspectSave() repairs in place what has an obvious neutral value (and lists it), and
 * reports as errors only what makes the career unusable. Old but sound saves pass
 * unchanged: a missing optional field is never an error.
 */
const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const finite = v => typeof v === 'number' && Number.isFinite(v);
const numeric = v => finite(v) || (typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v)));
/** Timestamps beyond year 2100 are not credible and would shadow every later save. */
export const MAX_STAMP = 4102444800000;
export const validStamp = v => { const n = Number(v); return Number.isFinite(n) && n > 0 && n < MAX_STAMP ? n : 0; };

const STATE_LISTS = ['events', 'financeLedger', 'weeklyHistory', 'randomEvents', 'worldResults', 'pressHistory', 'careerMoments', 'careerObjectives', 'seasonArchive', 'legends'];
const PLAYER_LISTS = ['history', 'trophyHistory', 'skillHistory', 'pressHistory'];
const PLAYER_NUMBERS = {money: 0, energy: 100, form: 50, confidence: 50, ranking: 9999, bestRanking: 9999, points: 0, xp: 0};
const PLAYER_OPTIONAL = ['fatigueLoad', 'stress', 'popularity', 'pressReputation', 'xpEarned', 'xpSpent', 'height', 'weight', 'birthYear', 'age'];
const OPPONENT_OPTIONAL = ['level', 'ranking', 'points', 'form', 'energy', 'age', 'wins', 'losses', 'confidence', 'matchesThisWeek'];
const PERCENT = new Set(['energy', 'form', 'confidence', 'fatigueLoad', 'stress', 'popularity', 'pressReputation']);

export function inspectSave(data) {
  const errors = [], repairs = [];
  const fixed = what => { if (!repairs.includes(what)) repairs.push(what); };
  const fail = what => { errors.push(what); return {ok: false, errors, repairs, data}; };

  // ---- Identity and mandatory containers -------------------------------------------
  if (!isObj(data)) return fail('contenu');
  const p = data.player;
  if (!isObj(p)) return fail('joueur');
  if (typeof p.id !== 'string' || !p.id || typeof p.firstName !== 'string' || typeof p.lastName !== 'string') return fail('identité du joueur');
  if (!isObj(p.attrs)) return fail('qualités du joueur');
  if (p.stats != null && !isObj(p.stats)) return fail('statistiques du joueur');
  if (!Array.isArray(data.opponents)) return fail('adversaires');
  if (!Array.isArray(data.tournaments)) return fail('tournois');
  const range = (key, min, max) => data[key] == null || data[key] === '' || (numeric(data[key]) && Number(data[key]) >= min && Number(data[key]) <= max);
  if (!range('season', 1, 200)) return fail('saison');
  if (!range('dayIndex', -1, 200000)) return fail('jour de carrière');
  if (!range('week', 1, 60)) return fail('semaine');
  if (data.opponents.some(o => !isObj(o) || typeof o.id !== 'string' || !o.id || typeof o.name !== 'string')) return fail('identité des adversaires');
  if (data.tournaments.some(t => !isObj(t) || typeof t.id !== 'string' || typeof t.name !== 'string')) return fail('identité des tournois');

  // ---- Helpers: only touch what is present and wrong --------------------------------
  const list = (parent, key, what) => {
    if (parent[key] == null) return;
    if (!Array.isArray(parent[key])) { parent[key] = []; fixed(what); return; }
    if (parent[key].some(x => !isObj(x))) { parent[key] = parent[key].filter(isObj); fixed(what); }
  };
  const object = (parent, key, what) => {
    if (parent[key] == null || isObj(parent[key])) return;
    delete parent[key]; fixed(what);
  };
  const number = (parent, key, what, fallback, min = -1e12, max = 1e12) => {
    if (parent[key] === undefined && fallback === undefined) return;
    const v = parent[key];
    if (finite(v) && v >= min && v <= max) return;
    if (numeric(v)) parent[key] = Math.min(max, Math.max(min, Number(v)));
    else if (fallback === undefined) delete parent[key];
    else parent[key] = fallback;
    if (v !== undefined) fixed(what);
  };
  const points = (parent, key, what) => {
    list(parent, key, what);
    if (!Array.isArray(parent[key])) return;
    for (const e of parent[key]) if (!finite(e.dayIndex) || !finite(e.points)) {
      parent[key] = parent[key].filter(x => numeric(x.dayIndex) && numeric(x.points)).map(x => ({...x, dayIndex: Number(x.dayIndex), points: Number(x.points)}));
      fixed(what);
      break;
    }
  };

  // ---- Career-wide data --------------------------------------------------------------
  for (const key of STATE_LISTS) list(data, key, key);
  for (const key of ['settings', 'travel', 'records', 'rankNow', 'rankPrev', 'pendingMatchContinue', 'lastMatchCelebration', 'preMatchPrep', 'seasonObjectives', 'rivalries']) object(data, key, key);
  if (data.rankNow && !isObj(data.rankNow.ranks)) { delete data.rankNow; fixed('rankNow'); }
  if (data.pendingMatchContinue && data.pendingMatchContinue.summary != null && typeof data.pendingMatchContinue.summary !== 'string') { delete data.pendingMatchContinue.summary; fixed('pendingMatchContinue'); }
  if (data.seasonObjectives) {
    if (!Array.isArray(data.seasonObjectives.goals)) { delete data.seasonObjectives; fixed('seasonObjectives'); }
    else {
      list(data.seasonObjectives, 'goals', 'seasonObjectives');
      for (const g of data.seasonObjectives.goals) { number(g, 'target', 'seasonObjectives', 1); number(g, 'reward', 'seasonObjectives', 0); }
    }
  }
  for (const l of data.financeLedger || []) number(l, 'amount', 'financeLedger', 0);
  if (data.rivalries) for (const [id, r] of Object.entries(data.rivalries)) {
    if (!isObj(r)) { delete data.rivalries[id]; fixed('rivalries'); continue; }
    if (typeof r.name !== 'string') { r.name = String(r.name ?? 'Adversaire'); fixed('rivalries'); }
    list(r, 'meetings', 'rivalries');
  }
  if (data.pendingWorldEvent != null && !(isObj(data.pendingWorldEvent) && typeof data.pendingWorldEvent.id === 'string' && finite(data.pendingWorldEvent.dayIndex) && Array.isArray(data.pendingWorldEvent.order))) { data.pendingWorldEvent = null; fixed('résultat en attente'); }
  if (data.pendingWeek != null && !(isObj(data.pendingWeek) && finite(data.pendingWeek.dayIndex) && Array.isArray(data.pendingWeek.events) && data.pendingWeek.events.every(e => isObj(e) && typeof e.id === 'string' && Array.isArray(e.order)))) { data.pendingWeek = null; fixed('résultats de la semaine'); }
  if (data.rulesSeason != null && !Number.isInteger(data.rulesSeason)) { delete data.rulesSeason; fixed('règles'); }
  if (data.retired != null && !(isObj(data.retired) && ['season', 'week', 'dayIndex', 'age'].every(k => finite(data.retired[k])))) { data.retired = null; fixed('retraite'); }
  if (data.playerRun != null && !(isObj(data.playerRun) && typeof data.playerRun.id === 'string' && Number.isInteger(data.playerRun.place) && data.playerRun.place >= 0)) { data.playerRun = null; fixed('dernier parcours'); }
  if (data.invitationUntilWeek != null) number(data, 'invitationUntilWeek', 'invitation');
  if (data.travel) number(data.travel, 'consecutiveWeeksAway', 'travel', undefined, 0);
  if (data.saveUpdatedAt != null && !validStamp(data.saveUpdatedAt)) { data.saveUpdatedAt = 0; fixed('horodatage'); }

  // ---- Player ------------------------------------------------------------------------
  for (const key of PLAYER_LISTS) list(p, key, `joueur.${key}`);
  for (const key of ['pointHistory', 'racePointHistory']) points(p, key, `joueur.${key}`);
  list(p, 'rankingHistory', 'joueur.rankingHistory');
  for (const e of p.rankingHistory || []) { number(e, 'ranking', 'joueur.rankingHistory', 9999); number(e, 'dayIndex', 'joueur.rankingHistory'); }
  for (const key of ['staff', 'sponsorContract', 'seasonStats']) object(p, key, `joueur.${key}`);
  if (p.injury != null && !isObj(p.injury) && typeof p.injury !== 'string') { p.injury = null; fixed('joueur.injury'); }
  for (const [key, fallback] of Object.entries(PLAYER_NUMBERS)) PERCENT.has(key) ? number(p, key, `joueur.${key}`, fallback, 0, 100) : number(p, key, `joueur.${key}`, fallback);
  for (const key of PLAYER_OPTIONAL) PERCENT.has(key) ? number(p, key, `joueur.${key}`, undefined, 0, 100) : number(p, key, `joueur.${key}`);
  for (const key of Object.keys(p.attrs)) number(p.attrs, key, 'joueur.attrs', 45, 0, 100);
  if (p.staff) for (const [role, c] of Object.entries(p.staff)) {
    if (c == null || typeof c === 'boolean') continue; // booleans: pre-V7 contracts, migrated by the game
    if (!isObj(c)) { p.staff[role] = null; fixed('joueur.staff'); continue; }
    number(c, 'weeklyCost', 'joueur.staff', 0); number(c, 'remainingWeeks', 'joueur.staff', 0);
    number(c, 'totalWeeks', 'joueur.staff'); number(c, 'rating', 'joueur.staff'); number(c, 'prepaid', 'joueur.staff');
  }
  if (p.sponsorContract) { number(p.sponsorContract, 'weekly', 'joueur.sponsorContract', 0); number(p.sponsorContract, 'remainingWeeks', 'joueur.sponsorContract', 0); number(p.sponsorContract, 'nextPaymentDayIndex', 'joueur.sponsorContract'); }

  // ---- Opponents ---------------------------------------------------------------------
  const ids = new Set([p.id]);
  for (const o of data.opponents) {
    if (ids.has(o.id)) {
      // Letters only: the engine derives a ranking curve from the digits of an id.
      let id = 'opp-double-a';
      while (ids.has(id)) id += 'a';
      o.id = id; fixed('adversaires en double');
    }
    ids.add(o.id);
    for (const key of OPPONENT_OPTIONAL) PERCENT.has(key) ? number(o, key, `adversaires.${key}`, undefined, 0, 100) : number(o, key, `adversaires.${key}`);
    for (const key of ['attrs', 'adaptation', 'career']) object(o, key, `adversaires.${key}`);
    if (o.attrs) for (const key of Object.keys(o.attrs)) number(o.attrs, key, 'adversaires.attrs', 45, 0, 100);
    if (o.adaptation) for (const key of Object.keys(o.adaptation)) number(o.adaptation, key, 'adversaires.adaptation', 0);
    if (o.career) { number(o.career, 'peakLevel', 'adversaires.career'); number(o.career, 'seasons', 'adversaires.career'); number(o.career, 'potential', 'adversaires.career'); }
    for (const key of ['pointHistory', 'racePointHistory']) points(o, key, `adversaires.${key}`);
    list(o, 'rankingHistory', 'adversaires.rankingHistory');
  }

  // ---- Tournament and match in progress ----------------------------------------------
  if (data.activeTournament != null && !soundTournament(data.activeTournament)) { data.activeTournament = null; fixed('tournoi en cours'); }
  if (data.liveMatch != null && !(soundMatch(data.liveMatch) && data.opponents.some(o => o.id === data.liveOpponentId))) {
    data.liveMatch = null; data.liveOpponentId = null; fixed('match en cours');
  }
  return {ok: true, errors, repairs, data};
}

const pair = v => Array.isArray(v) && v.length === 2 && v.every(finite);
const score = (v, max) => pair(v) && v.every(n => Number.isInteger(n) && n >= 0 && n <= max);

function soundTournament(t) {
  if (!isObj(t) || typeof t.id !== 'string' || !isObj(t.draw) || !Array.isArray(t.draw.bracket)) return false;
  if (!t.draw.bracket.length || !t.draw.bracket.every(m => isObj(m) && Array.isArray(m.players) && m.players.length === 2 && Array.isArray(m.names))) return false;
  if (!Array.isArray(t.draw.rounds)) t.draw.rounds = [];
  if (!Array.isArray(t.draw.qualifyingPool)) t.draw.qualifyingPool = [];
  // Exemptions illisibles : retirées, la migration les recalcule.
  if (t.draw.byes != null && !(Array.isArray(t.draw.byes) && t.draw.byes.every(id => typeof id === 'string'))) delete t.draw.byes;
  if (t.draw.qualifyingPool.some(o => !isObj(o) || typeof o.id !== 'string')) return false;
  return finite(t.round) && [t.qualMatchesLeft, t.roundsWon, t.drawSize].every(v => v == null || finite(v));
}

function soundMatch(m) {
  if (!isObj(m) || typeof m.finished !== 'boolean' || !Array.isArray(m.sets) || !m.sets.length) return false;
  for (const s of m.sets) {
    if (!isObj(s) || !score(s.games, 99)) return false;
    if (s.points == null) s.points = [0, 0];
    if (s.tiePoints == null && !s.tie) s.tiePoints = [0, 0];
    if (!score(s.points, 4) || !score(s.tiePoints, 999)) return false;
    if (s.winner != null && s.winner !== 0 && s.winner !== 1) return false;
  }
  if (m.finished && m.winner !== 0 && m.winner !== 1) return false;
  if (m.server != null && m.server !== 0 && m.server !== 1) return false;
  if (!m.finished && !(finite(m.setsToWin) && m.setsToWin >= 1 && m.setsToWin <= 5)) return false;
  for (const key of ['momentum', 'fatigue', 'pointTotals', 'pointStreak']) if (m[key] != null && !pair(m[key])) return false;
  if (!m.finished && (!pair(m.fatigue) || !finite(m.pointNo))) return false;
  if (m.detailed != null && !isObj(m.detailed)) return false;
  if (m.adaptations != null && !isObj(m.adaptations)) return false;
  if (!m.finished && !Array.isArray(m.log)) m.log = [];
  if (m.lastPoint != null && (!isObj(m.lastPoint) || (m.lastPoint.trajectory != null && !(Array.isArray(m.lastPoint.trajectory) && m.lastPoint.trajectory.every(Array.isArray))))) m.lastPoint = null;
  return true;
}
