export const SURFACES = {
  hard: { name: 'Dur', serve: 1, rally: 1, stamina: 1 },
  clay: { name: 'Terre battue', serve: .94, rally: 1.13, stamina: .92 },
  grass: { name: 'Gazon', serve: 1.12, rally: .88, stamina: 1.04 }
};

export const DEFAULT_ATTRS = {
  serve: 48, firstServe: 48, secondServe: 47, forehand: 48, backhand: 47,
  volley: 38, smash: 42, return: 46, precision: 48, power: 48, touch: 42,
  net: 38, speed: 48, acceleration: 47, endurance: 48, explosiveness: 45,
  agility: 47, recovery: 45, durability: 46, concentration: 48,
  confidence: 50, pressure: 44, mental: 47, consistency: 47, tactics: 46, stress: 45
};

export const STYLE_MODS = {
  baseline: { forehand: 5, backhand: 4, consistency: 5, endurance: 3, serve: -1 },
  counter: { speed: 7, agility: 6, consistency: 6, return: 4, power: -3 },
  allround: { tactics: 5, touch: 5, volley: 4, consistency: 3 },
  server: { serve: 9, firstServe: 9, power: 5, volley: -2, return: -3 },
  servevolley: { serve: 6, volley: 9, net: 8, touch: 4, endurance: -2 },
  aggressive: { forehand: 8, power: 8, explosiveness: 5, consistency: -5 },
  tactical: { tactics: 9, precision: 7, concentration: 5, power: -2 }
};

/** Play-plan vs opponent-style matchup (positive = helps the player). */
export function planMatchupBonus(planId='baseline', opponentStyle='allround') {
  const style = opponentStyle || 'allround';
  // Modest point-level tips: with correct server polarity, ~0.01 ≈ a few match-win pts.
  // ~0.007–0.009 point Δ ≈ +4–6 match-win pts in BO3 near parity (toServer polarity).
  const table = {
    // Stronger SV vs counter so clay rallyBoost cannot erase the niche.
    servevolley: { counter: 0.011, baseline: 0.003, tactical: 0.001, server: -0.005, servevolley: -0.002, aggressive: -0.004, allround: 0.001 },
    baseline: { aggressive: 0.007, servevolley: 0.003, server: 0.002, counter: -0.004, tactical: 0.001, baseline: 0.001, allround: 0.001 },
    variation: { server: 0.009, aggressive: 0.004, servevolley: 0.002, counter: 0.001, tactical: -0.004, baseline: 0.001, allround: 0.001 }
  };
  return (table[planId] || table.baseline)[style] ?? 0.002;
}

export function surfaceParams(surface='hard') {
  const key = surface === 'indoor' ? 'hard' : surface;
  return SURFACES[key] || SURFACES.hard;
}

/** Preferred logical depth for a side based on style / stance (top court ≈22, bottom ≈142). */
export function stanceHomeY(style='allround', side=1, stance=null) {
  const s = stance || ({
    server: 'serve', servevolley: 'net', aggressive: 'attack', counter: 'deep',
    baseline: 'baseline', tactical: 'baseline', allround: 'baseline'
  }[style] || 'baseline');
  if (side === 0) {
    return ({net:108, attack:130, baseline:142, deep:146, serve:142})[s] || 142;
  }
  return ({net:36, attack:28, baseline:22, deep:14, serve:20})[s] || 22;
}

export function maybeOpponentStanceShift(match, opponent) {
  if (!match || match.finished) return null;
  match.opponentStance ||= ({server:'serve',servevolley:'net',aggressive:'attack',counter:'deep',baseline:'baseline',tactical:'baseline',allround:'baseline'}[opponent?.style]||'baseline');
  match._stanceShiftAt ||= 0;
  if ((match.pointNo||0) - match._stanceShiftAt < 6) return null;
  if (Math.random() > 0.22) return null;
  const options = {
    server: ['serve','attack','net'],
    servevolley: ['net','serve','attack'],
    aggressive: ['attack','baseline','net'],
    counter: ['deep','baseline'],
    baseline: ['baseline','deep','attack'],
    tactical: ['baseline','deep','attack'],
    allround: ['baseline','attack','net','deep']
  };
  const pool = (options[opponent?.style] || options.allround).filter(x => x !== match.opponentStance);
  const next = pool[Math.floor(Math.random()*pool.length)] || match.opponentStance;
  match.opponentStance = next;
  match._stanceShiftAt = match.pointNo || 0;
  const labels = {net:'Il monte au filet', deep:'Il recule en défense', attack:'Il attaque la 2e balle', serve:'Il cherche l’ace', baseline:'Il tient le fond'};
  match.opponentAlert = labels[next] || 'Il change de rythme';
  return match.opponentAlert;
}

export function makePlayer(data = {}) {
  const attrs = { ...DEFAULT_ATTRS, ...(data.attrs || {}) };
  for (const [k,v] of Object.entries(STYLE_MODS[data.style] || {})) attrs[k] = clamp((attrs[k] || 40) + v, 1, 100);
  return {
    id: data.id || crypto.randomUUID(), firstName: data.firstName || 'Alex', lastName: data.lastName || 'Martin',
    country: data.country || 'France', birthYear: data.birthYear || 2010, age: Math.max(0, 2027 - Number(data.birthYear || 2010)),
    hand: data.hand || 'Droitier', backhandType: data.backhandType || 'Deux mains', height: data.height || 180,
    weight: data.weight || 75, style: data.style || 'allround', attrs,
    ranking: 9999, bestRanking: 9999, points: 0, money: 2500, energy: 100, form: 50,
    confidence: 50, injury: null, coach: null, sponsor: null,
    stats: { played: 0, wins: 0, losses: 0, titles: 0, finals: 0, prizeMoney: 0, streak: 0, bestStreak: 0, bySurface: { hard:{w:0,l:0}, clay:{w:0,l:0}, grass:{w:0,l:0}, indoor:{w:0,l:0} } },
    seasonStats:{played:0,wins:0,losses:0,titles:0}, history: [], createdAt: Date.now()
  };
}

const FIRST_NAMES = ['Noah','Lucas','Ethan','Hugo','Liam','Arthur','Milan','Adam','Sacha','Gabriel','Leo','Nolan','Jules','Raphaël','Oscar','Tom','Enzo','Nathan','Mathis','Elias','Felix','Theo','Aaron','Victor','Alex','Maxime','Louis','Mateo','Simon','Antoine'];
const LAST_NAMES = ['Laurent','Moreau','Bernard','Petit','Robert','Richard','Durand','Dubois','Simon','Michel','Garcia','David','Roux','Vincent','Fournier','Leroy','Andre','Mercier','Blanc','Garnier','Faure','Rousseau','Muller','Henry','Roussel','Nicolas','Perrin','Morin','Mathieu','Clement'];
/** Defending points by rank. Mid/bottom pack lifted so Futures grind stays below Contender without leaping top 50. */
const pointsAtRank = rank => {
  const r = Math.max(1, Number(rank) || 1);
  if (r < 100) return Math.max(1, Math.round(12000 / Math.pow(r, .86)));
  // #100≈270, #250≈145, #500≈55
  const t = (r - 100) / 400;
  return Math.max(1, Math.round(270 * Math.pow(1 - t, 1.7) + 55 * Math.pow(t, 0.9)));
};

/** Spread defending ranking points across the prior 52 weeks so they don't all expire on day 365. */
export function defendingPointHistory(totalPoints, asOfDayIndex = 0) {
  const total = Math.max(0, Math.round(Number(totalPoints) || 0));
  if (total <= 0) return [];
  const chunks = 13;
  const entries = [];
  let allocated = 0;
  for (let i = 0; i < chunks; i++) {
    const age = Math.min(363, Math.floor(((i + 0.5) / chunks) * 363));
    const pts = i === chunks - 1 ? Math.max(0, total - allocated) : Math.round(total / chunks);
    allocated += pts;
    if (pts > 0) entries.push({ dayIndex: asOfDayIndex - age, points: pts });
  }
  return entries;
}

export function makeOpponent(i, season = 1) {
  const rank = i + 1;
  const first = FIRST_NAMES[i % FIRST_NAMES.length];
  const last = LAST_NAMES[(i * 7 + Math.floor(i / FIRST_NAMES.length)) % LAST_NAMES.length];
  const styles = Object.keys(STYLE_MODS);
  const style = styles[i % styles.length];
  // Courbe continue : #500 = 44, #250 = 58, #100 = 76, #1 = 94.
  const level = 44 + 50 * Math.pow(Math.max(0, 500 - rank) / 499, 1.8);
  const attrs = Object.fromEntries(Object.keys(DEFAULT_ATTRS).map((k,j) => [k, clamp(Math.round(level + (((i+3)*17 + j*11)%15)-7), 28, 99)]));
  for (const [k,v] of Object.entries(STYLE_MODS[style] || {})) attrs[k] = clamp(attrs[k] + v, 25, 100);
  // Le niveau affiché correspond exactement aux attributs utilisés en match.
  const shift = level - skillOf(attrs);
  for (const k of Object.keys(attrs)) attrs[k] = clamp(attrs[k] + shift, 20, 100);
  const id = `opp-${i}`;
  const pts = pointsAtRank(rank);
  return {
    id, name:`${first} ${last}${Math.floor(i/(FIRST_NAMES.length*LAST_NAMES.length)) ? ` ${Math.floor(i/(FIRST_NAMES.length*LAST_NAMES.length))+1}` : ''}`,
    style, level, ranking:rank, points:pts, wins:0, losses:0,
    attrs, surface:['hard','clay','grass'][i%3], personality:['Combatif','Créatif','Impulsif','Méthodique'][i%4],
    age:18+(i%17), form:45+(i*7)%20, energy:80+(i%21), adaptation:{}, pointHistory:defendingPointHistory(pts, 0), racePointHistory:[]
  };
}

export function clamp(v,min,max){ return Math.max(min, Math.min(max,v)); }
const rand = () => Math.random();
const rating = (attrs, keys) => keys.reduce((s,k)=>s+(attrs[k]||45),0)/keys.length;

/** Règles sportives en vigueur. Vide : celles d'aujourd'hui, à l'identique. Rempli seulement par rules.js. */
export const rules = {};
export function createMatch(player, opponent, surface='hard', bestOf=3, extras={}) {
  const resolvedSurface=extras.indoor&&surface==='hard'?'indoor':surface;
  const oppEnergy=clamp(rules.opponentFatigue ? rules.opponentFatigue.start - rules.opponentFatigue.perRound * (extras.roundsPlayed || 0) : Number(opponent?.energy ?? 100), 35, 100);
  return { id:crypto.randomUUID(), surface:resolvedSurface, bestOf, startEnergy:player.energy ?? 100, setsToWin:Math.ceil(bestOf/2), sets:[{games:[0,0], points:[0,0], tie:false, tiePoints:[0,0]}], server:rules.serverDraw && Math.random() < .5 ? 1 : 0, pointNo:0, finished:false, winner:null, log:[], momentum:[0,0], fatigue:[player.energy ?? 100, oppEnergy], pointTotals:[0,0], adaptations:{}, playerName:`${player.firstName} ${player.lastName}`, opponentName:opponent.name, startedAt:Date.now(), strategy:'balanced', playPlan:'baseline', detailed:{serveTarget:'body',returnPlan:'deep',rallyPlan:'cross',risk:'normal',intent:'balanced',target:'center',playPlan:'baseline'}, lastPoint:null, preparation:null, serveAttempt:1, setAttitude:null, pendingSetAdjust:false, indoor:!!extras.indoor };
}

export function scoreLabel(p){ return ['0','15','30','40'][p] || 'AD'; }
export function currentSet(m){ return m.sets[m.sets.length-1]; }
export function scoreText(m){
  const s=currentSet(m); const points=s.tie ? `${s.tiePoints[0]}-${s.tiePoints[1]} (TB)` : `${scoreLabel(s.points[0])}-${scoreLabel(s.points[1])}`;
  return { sets:m.sets.map(x=>`${x.games[0]}-${x.games[1]}`).join('  '), games:`${s.games[0]}-${s.games[1]}`, points };
}

// Raw bias kept modest; niches come from strategyMatchupBonus (no universal best option).
const STRATEGY_BIAS = {aggressive:[.85,1.55],defensive:[.45,-.55],balanced:[-.05,.35],risk:[1.6,2.2],backhand:[.7,.5],forehand:[.65,.45],net:[.75,.85],servepower:[1.3,1.1],serveprecision:[.7,-.2],variation:[.7,.55]};
const SURFACE_KEYS = {hard:['serve','return','power'], indoor:['serve','volley','precision'], clay:['endurance','consistency','speed'], grass:['serve','volley','precision']};

/** Prep/strategy niches vs opponent style + surface — no option should dominate all matchups. */
export function strategyMatchupBonus(strategy='balanced', opponentStyle='allround', surface='hard') {
  const s = opponentStyle || 'allround';
  const table = {
    // Safe default only vs true all-rounders; loses clear niches elsewhere.
    balanced: {allround:0.008,baseline:-0.010,counter:-0.010,aggressive:-0.012,server:-0.010,servevolley:-0.010,tactical:-0.006},
    // Break counters / passive baseliners; punished by big servers and tacticians.
    aggressive: {counter:0.028,baseline:0.016,allround:0.006,tactical:-0.014,server:-0.018,servevolley:-0.016,aggressive:-0.008},
    // Absorb power; weak vs grinders who extend rallies.
    defensive: {aggressive:0.026,server:0.024,servevolley:0.018,counter:-0.016,baseline:0.004,tactical:0.008,allround:0.004},
    // Disrupt rhythm of servers; weaker vs tacticians who read patterns.
    variation: {server:0.026,servevolley:0.020,aggressive:0.010,tactical:-0.018,counter:0.006,baseline:0.004,allround:0.005},
    // Attack the weaker wing of baseliners / aggressors.
    backhand: {baseline:0.028,aggressive:0.014,allround:0.008,counter:0.006,server:-0.006,tactical:0.010,servevolley:-0.008},
    // Finish at net vs passers; punished by servers who dominate the first shot.
    net: {counter:0.024,baseline:0.014,server:-0.014,servevolley:-0.018,aggressive:0.006,tactical:0.006,allround:0.005}
  };
  let bonus = (table[strategy] || table.balanced)[s] ?? 0;
  const surf = surface === 'indoor' ? 'hard' : surface;
  // Clay: slight grind edge only — never let "Faire jouer" dominate the surface.
  if (strategy === 'defensive' && surf === 'clay') bonus += 0.004;
  if (strategy === 'net' && surf === 'grass') bonus += 0.018;
  if (strategy === 'aggressive' && surf === 'grass') bonus += 0.010;
  if (strategy === 'aggressive' && surf === 'clay') bonus -= 0.004;
  if (strategy === 'defensive' && surf === 'grass') bonus -= 0.012;
  if (strategy === 'net' && surf === 'clay') bonus -= 0.010;
  if (strategy === 'variation' && surf === 'hard') bonus += 0.008;
  if (strategy === 'variation' && surf === 'clay') bonus += 0.006;
  if (strategy === 'balanced' && surf === 'grass') bonus -= 0.006;
  if (strategy === 'backhand' && surf === 'clay') bonus += 0.010;
  return bonus;
}

// Bonus actifs tant que le contrat est en cours (rien si suspendu ou terminé).
const STAFF_ATTRS = {coach:['serve','forehand','backhand','return','tactics','consistency'], physio:['endurance','agility','speed','durability','recovery'], fitness:['speed','power','endurance','agility','explosiveness'], mental:['mental','concentration','tactics','confidence','pressure'], nutrition:['endurance','power','speed','recovery']};
export function staffBonus(player) {
  const bonus = {};
  for (const [role,keys] of Object.entries(STAFF_ATTRS)) {
    const c = player?.staff?.[role];
    if (!c || typeof c !== 'object' || c.suspended) continue;
    const pts = ({3:4,4:6,5:9})[c.rating] ?? 2;
    for (const k of keys) bonus[k] = (bonus[k] || 0) + pts;
  }
  return bonus;
}
function boosted(player) {
  const attrs = {...player.attrs};
  for (const [k,v] of Object.entries(staffBonus(player))) if (k in attrs) attrs[k] = clamp(attrs[k]+v, 1, 100);
  return {...player, attrs};
}

// Seule source du résultat : tes statistiques contre celles de l'adversaire.
// Renvoie l'avantage par point du joueur (0 = match à 50/50).
/** Qualités hors du niveau de jeu. Chacune pèse au plus ±0,2 point de niveau : un appoint, jamais une clé du match. */
export const MINOR_KEYS = ['smash','touch','net','acceleration','explosiveness','durability','confidence','pressure','stress'];
const minorGap = (mine, theirs) => MINOR_KEYS.reduce((sum, k) => sum + .2 * Math.tanh(((mine?.[k] ?? 50) - (theirs?.[k] ?? 50)) / 30), 0);
function playerEdge(base, opponent, match, strategy) {
  const player = boosted(base);
  const keys = SURFACE_KEYS[match.surface] || SURFACE_KEYS.hard;
  const surfaceGap = rating(player.attrs,keys) - rating(opponent.attrs,keys);
  const self = playerSkillLevel(player) - (100-(match.fatigue[0] ?? 100))*.06 - Math.max(0,(player.stress ?? 20)-20)*.035;
  const other = skillOf(opponent.attrs) + ((opponent.form ?? 50)-50)*.08 + ((opponent.confidence ?? 50)-50)*.05 - (rules.opponentFatigue ? (100-(match.fatigue[1] ?? 100))*.06 : 0);
  const [bonus,error] = STRATEGY_BIAS[strategy] || STRATEGY_BIAS.balanced;
  const adapt = strategy === 'balanced' ? 0 : Math.min(2.5, opponent.adaptation?.[strategy] || 0);
  const gap = clamp(self - other + (rules.minor ? minorGap(player.attrs, opponent.attrs) : 0) + surfaceGap*.25 + bonus - Math.max(0,error)*.5 - adapt, -25, 25);
  return gap * .004;
}

const SERVE_BASE = .62;
export function tacticalPointEffect(tactics={}, server=0) {
  const intent = ({defensive:{edge:-0.3,error:-1.4},balanced:{edge:0,error:0},aggressive:{edge:2.4,error:1.5},variation:{edge:1,error:-0.4}})[tactics.intent] || {edge:0,error:0};
  const target = ({backhand:{edge:1.2,error:0.4},center:{edge:-0.15,error:-0.55},forehand:{edge:1.1,error:0.5},net:{edge:1,error:0.8}})[tactics.target] || {edge:0,error:0};
  const serve = ({body:{edge:0.7,error:0.15},wide:{edge:1.15,error:0.65},t:{edge:0.95,error:0.4},safe:{edge:-0.35,error:-0.65}})[tactics.serveTarget] || {edge:0,error:0};
  const returning = ({deep:{edge:0.65,error:0.15},aggressive:{edge:1.45,error:1.15},block:{edge:-0.15,error:-0.8},angle:{edge:0.9,error:0.55}})[tactics.returnPlan] || {edge:0,error:0};
  const rally = ({cross:{edge:0.65,error:-0.1},line:{edge:1.25,error:0.9},center:{edge:-0.15,error:-0.55},net:{edge:1.0,error:0.75},slice:{edge:0.55,error:0.05},drop:{edge:0.8,error:0.65}})[tactics.rallyPlan] || {edge:0,error:0};
  const risk = ({safe:{edge:-0.45,error:-1.35},normal:{edge:0,error:0},aggressive:{edge:2.1,error:2.2}})[tactics.risk] || {edge:0,error:0};
  const servicePlan = server === 0 ? serve : returning;
  return {edge:servicePlan.edge+rally.edge+risk.edge+intent.edge+target.edge,error:servicePlan.error+rally.error+risk.error+intent.error+target.error};
}
function pointProbability(player, opponent, match, tactics={}) {
  const edge = playerEdge(player, opponent, match, tactics.strategy || match.strategy || 'balanced');
  const tactical = tacticalPointEffect(tactics, match.server);
  const habitKey=[tactics.intent||'balanced',tactics.target||'center',match.server===0?(tactics.serveTarget||'body'):(tactics.returnPlan||'deep')].join('|');
  const habitCap=tactics.playPlan||match.playPlan?4:7;
  const habitAdapt=Math.min(habitCap,opponent.adaptation?.[habitKey]||0)*(tactics.playPlan||match.playPlan?0.55:1);
  const mom=(Number(match.momentum?.[0])||0)*.0012;
  const attitude=({offensive:.008,solid:.002,net:.006,defense:-.004})[match.setAttitude]||0;
  const planId=tactics.playPlan||match.playPlan||match.detailed?.playPlan||'baseline';
  const plan=({servevolley:.004,baseline:.004,variation:.004})[planId]||0;
  const matchup=planMatchupBonus(planId, opponent?.style);
  const surf=surfaceParams(match.surface||'hard');
  const serveBoost=(match.server===0?1:-1)*(surf.serve-1)*.035;
  // Longer surfaces (clay) reward baseline grinders; short ones (grass) reward SV.
  const rallyBoost=(planId==='baseline'?(surf.rally-1)*.006:planId==='servevolley'?(1-surf.rally)*.005:planId==='variation'?(surf.rally-1)*.002:0);
  // Higher fatigue[] = fresher. Tired player (low fatigue[0]) must lose edge, not gain it.
  const fatigueGap=((match.fatigue?.[0]??100)-(match.fatigue?.[1]??100))*.00035;
  // Habit/error stay plan-agnostic so matchup polarity is what decides the duel.
  const errorDrag=tactical.error*.0022;
  const habitDrag=habitAdapt*.002;
  // Player-centric modifiers must flip when the opponent serves (prob = server win).
  const toServer = match.server === 0 ? 1 : -1;
  const stratMatch=strategyMatchupBonus(tactics.strategy||match.strategy||'balanced', opponent?.style, match.surface||'hard');
  const playerMods = tactical.edge*.001 - errorDrag - habitDrag + mom + attitude + plan + matchup + stratMatch + rallyBoost + fatigueGap;
  return clamp(SERVE_BASE + (match.server === 0 ? edge : -edge) + toServer*playerMods + serveBoost, .34, .86);
}
/** Causes expliquées dans le bilan de match, dans l'ordre où elles sont enregistrées. */
export const FACTORS = ['level','form','confidence','results','energy','stress','surface','tactics','momentum','limit'];
/**
 * Détail de pointProbability : ce que chaque cause ajoute ou retire à la probabilité que LE JOUEUR gagne ce point.
 * Lecture seule. Somme des causes + base du service = pointProbability, vérifié point par point dans les tests.
 */
export function pointFactors(player, opponent, match, tactics={}) {
  const k = .004, me = boosted(player), keys = SURFACE_KEYS[match.surface] || SURFACE_KEYS.hard, side = match.server === 0 ? 1 : -1;
  const strategy = tactics.strategy || match.strategy || 'balanced', planId = tactics.playPlan || match.playPlan || match.detailed?.playPlan || 'baseline';
  const form = ((me.form ?? 50) - 50) * .08, confidence = ((me.confidence ?? 50) - 50) * .05;
  const [bonus, error] = STRATEGY_BIAS[strategy] || STRATEGY_BIAS.balanced;
  const adapt = strategy === 'balanced' ? 0 : Math.min(2.5, opponent.adaptation?.[strategy] || 0);
  const gaps = {
    level: skillOf(me.attrs) - skillOf(opponent.attrs) + (rules.minor ? minorGap(me.attrs, opponent.attrs) : 0),
    form: form - ((opponent.form ?? 50) - 50) * .08,
    confidence: confidence - ((opponent.confidence ?? 50) - 50) * .05,
    results: playerSkillLevel(me) - skillOf(me.attrs) - form - confidence,
    energy: -(100 - (match.fatigue[0] ?? 100)) * .06 + (rules.opponentFatigue ? (100 - (match.fatigue[1] ?? 100)) * .06 : 0),
    stress: -Math.max(0, (me.stress ?? 20) - 20) * .035,
    surface: (rating(me.attrs, keys) - rating(opponent.attrs, keys)) * .25,
    tactics: bonus - Math.max(0, error) * .5 - adapt
  };
  const f = Object.fromEntries(FACTORS.map(x => [x, (gaps[x] || 0) * k]));
  const gap = Object.values(gaps).reduce((a, b) => a + b, 0);
  f.limit = (clamp(gap, -25, 25) - gap) * k;
  const t = tacticalPointEffect(tactics, match.server), surf = surfaceParams(match.surface || 'hard');
  const habitKey = [tactics.intent||'balanced',tactics.target||'center',match.server===0?(tactics.serveTarget||'body'):(tactics.returnPlan||'deep')].join('|');
  const planned = tactics.playPlan || match.playPlan;
  const habit = Math.min(planned ? 4 : 7, opponent.adaptation?.[habitKey] || 0) * (planned ? .55 : 1);
  f.tactics += t.edge * .001 - t.error * .0022 - habit * .002 + (({offensive:.008,solid:.002,net:.006,defense:-.004})[match.setAttitude] || 0)
    + (({servevolley:.004,baseline:.004,variation:.004})[planId] || 0) + planMatchupBonus(planId, opponent?.style) + strategyMatchupBonus(strategy, opponent?.style, match.surface || 'hard');
  f.surface += (surf.serve - 1) * .035 + (planId === 'baseline' ? (surf.rally - 1) * .006 : planId === 'servevolley' ? (1 - surf.rally) * .005 : planId === 'variation' ? (surf.rally - 1) * .002 : 0);
  f.energy += ((match.fatigue?.[0] ?? 100) - (match.fatigue?.[1] ?? 100)) * .00035;
  f.momentum = (Number(match.momentum?.[0]) || 0) * .0012;
  const raw = SERVE_BASE + side * Object.values(f).reduce((a, b) => a + b, 0);
  f.limit += side * (clamp(raw, .34, .86) - raw);
  return f;
}
/** Compteurs du bilan de match : aucun tirage au sort, aucune valeur lue par le moteur. side : qui sert ; winner : qui gagne le point. */
function countPoint(match, winner, kind, factors) {
  const r = match.report ||= {points: 0, sums: FACTORS.map(() => 0), serve: [0, 0], receive: [0, 0], aces: [0, 0], doubles: [0, 0], start: [...match.fatigue]};
  const own = match.server === 0 ? r.serve : r.receive;
  own[1]++; if (winner === 0) own[0]++;
  if (kind === 'ace') r.aces[0]++; else if (kind === 'ace-against') r.aces[1]++; else if (kind === 'double-fault') r.doubles[match.server]++;
  if (factors) { r.points++; FACTORS.forEach((x, i) => { r.sums[i] += factors[x]; }); }
}

/** First-serve fault / second-serve double-fault chances from aim + fatigue (no UI %). */
export function serveFaultChance(match, tactics={}, attempt=1, side=0) {
  const target=tactics.serveTarget||match.detailed?.serveTarget||'body';
  const fatigue=Math.max(0,100-(match.fatigue?.[side]??100));
  const risk=tactics.risk||match.detailed?.risk||'normal';
  const plan=tactics.playPlan||match.playPlan||match.detailed?.playPlan||'baseline';
  // Keep SV / Variation assertive without match-killing double-fault rates.
  const planBias=({servevolley:attempt===1?.0:.0, variation:attempt===1?.01:.005, baseline:attempt===1?-0.02:-0.015})[plan]||0;
  const sideBias=side===1?-0.03:0;
  const surf=surfaceParams(match.surface||'hard');
  const serveMul=attempt===1?(2-surf.serve)*.5:1; // stronger serve surfaces = slightly fewer 1st faults
  if(attempt===1){
    const base=({body:.11,t:.18,wide:.22,safe:.05})[target]??.14;
    return clamp((base+fatigue*.0018+(risk==='aggressive'?.035:0)+planBias+sideBias)*serveMul, .035, .32);
  }
  const base=({body:.035,t:.08,wide:.1,safe:.018})[target]??.05;
  return clamp(base+fatigue*.0022+(risk==='aggressive'?.04:0)+planBias+sideBias, .015, .18);
}
export function momentumBalance(match) {
  const raw=Number(match?.momentum?.[0])||0;
  return clamp((raw+50)/100,0,1);
}
export function updateMomentum(match, winner, situation) {
  match.momentum ||= [0,0];
  const pressure=situation?.highPressure?1.6:1;
  const delta=(winner===0?1:-1)*8*pressure;
  match.momentum[0]=clamp((match.momentum[0]||0)+delta,-50,50);
  match.momentum[1]=-match.momentum[0];
}
export function isServeFaultPending(match) {
  return match?.lastPoint?.kind==='serve-fault' && (match.serveAttempt||1)===2 && !match.finished;
}
function pointCanWinGame(set, side) {
  if(set.tie) return set.tiePoints[side]+1>=7 && set.tiePoints[side]+1-set.tiePoints[1-side]>=2;
  const mine=set.points[side], other=set.points[1-side];
  return (mine>=3 && other<=2) || (mine===4 && other===3);
}
export function isHighlightSituation(match) {
  if (!match || match.finished) return false;
  const sit = pointSituation(match);
  if (['match-point','match-point-against','break-point','break-point-against','set-point','set-point-against'].includes(sit.type)) return true;
  const set = currentSet(match);
  if (set?.tie) {
    // Tie-break: only decisive points (can end TB) or late 5–5+ exchanges.
    return pointCanWinGame(set, 0) || pointCanWinGame(set, 1) || Math.min(set.tiePoints[0]||0, set.tiePoints[1]||0) >= 5;
  }
  return false;
}

export function pointSituation(match) {
  if(!match || match.finished) return {type:match?.winner===0?'victory':'finished',label:match?.winner===0?'Match gagné':'Match terminé',highPressure:false};
  const set=currentSet(match), setsWon=match.sets.filter(x=>x.winner===0).length, setsLost=match.sets.filter(x=>x.winner===1).length, setsNeeded=match.setsToWin;
  const canWinGame=pointCanWinGame(set,0);
  const canLoseGame=pointCanWinGame(set,1);
  const gameWinsSet=set.tie ? (set.tiePoints[0]+1>=7 && set.tiePoints[0]+1-set.tiePoints[1]>=2) || (set.games[0]===6 && set.games[1]===6 && set.tiePoints[0]+1>=7 && set.tiePoints[0]+1-set.tiePoints[1]>=2) : ((set.games[0]===5 && set.games[1]<=4) || (set.games[0]>=6 && set.games[0]-set.games[1]>=1));
  const gameLosesSet=set.tie ? (set.tiePoints[1]+1>=7 && set.tiePoints[1]+1-set.tiePoints[0]>=2) : ((set.games[1]===5 && set.games[0]<=4) || (set.games[1]>=6 && set.games[1]-set.games[0]>=1));
  const matchPoint=setsWon===setsNeeded-1 && canWinGame && gameWinsSet;
  const matchPointAgainst=setsLost===setsNeeded-1 && canLoseGame && gameLosesSet;
  const breakPoint=!set.tie && match.server===1 && canWinGame;
  const breakPointAgainst=!set.tie && match.server===0 && canLoseGame;
  const setPoint=setsWon<setsNeeded && canWinGame && gameWinsSet;
  const setPointAgainst=setsLost<setsNeeded && canLoseGame && gameLosesSet;
  if(set.tie) {
    if(matchPoint) return {type:'match-point',label:'BALLE DE MATCH · TIE-BREAK',highPressure:true,breakPoint:false,matchPoint:true,setPoint:true,against:false};
    if(matchPointAgainst) return {type:'match-point-against',label:'BALLE DE MATCH ADVERSE · TIE-BREAK',highPressure:true,breakPoint:false,matchPoint:false,setPoint:false,against:true};
    return {type:'tie-break',label:setPoint?'BALLE DE SET · TIE-BREAK':setPointAgainst?'BALLE DE SET ADVERSE · TIE-BREAK':`TIE-BREAK · ${set.tiePoints[0]}–${set.tiePoints[1]}`,highPressure:true,breakPoint:false,matchPoint:false,setPoint,against:setPointAgainst};
  }
  if(matchPoint) return {type:'match-point',label:'BALLE DE MATCH',highPressure:true,breakPoint,matchPoint:true,setPoint:true,against:false};
  if(matchPointAgainst) return {type:'match-point-against',label:'BALLE DE MATCH ADVERSE',highPressure:true,breakPoint:false,matchPoint:false,setPoint:false,against:true};
  if(breakPoint) return {type:'break-point',label:'BALLE DE BREAK',highPressure:true,breakPoint:true,matchPoint:false,setPoint,against:false};
  if(breakPointAgainst) return {type:'break-point-against',label:'BALLE DE BREAK CONTRE VOUS',highPressure:true,breakPoint:false,matchPoint:false,setPoint:false,against:true};
  if(setPoint) return {type:'set-point',label:'BALLE DE SET',highPressure:true,breakPoint:false,matchPoint:false,setPoint:true,against:false};
  if(setPointAgainst) return {type:'set-point-against',label:'BALLE DE SET ADVERSE',highPressure:true,breakPoint:false,matchPoint:false,setPoint:false,against:true};
  return {type:'normal',label:match.server===0?'À VOUS DE SERVIR':'À VOUS DE RETOURNER',highPressure:false,breakPoint:false,matchPoint:false,setPoint:false,against:false};
}
function makeTrajectory(shots=5) {
  const points=[]; let x=50,y=48;
  for(let i=0;i<shots;i++) { x=clamp(x+(rand()-.5)*58,8,92); y= i%2===0 ? 12+rand()*18 : 68+rand()*18; points.push([Math.round(x),Math.round(y)]); }
  return points;
}

// Pourcentage de victoire calculé depuis le début du match, avec la même formule que les points.
export function winChance(player, opponent, match, strategy='balanced') {
  const edge = playerEdge(player, opponent, match, strategy);
  const serve = clamp(SERVE_BASE+edge,.42,.80), ret = 1-clamp(SERVE_BASE-edge,.42,.80);
  const race = (p, n) => { // premier à n points avec 2 d'écart
    const memo = {};
    const f = (a,b) => {
      if (a>=n && a-b>=2) return 1;
      if (b>=n && b-a>=2) return 0;
      if (a>=n-1 && a===b) return p*p/(p*p+(1-p)*(1-p));
      return memo[a+'-'+b] ??= p*f(a+1,b)+(1-p)*f(a,b+1);
    };
    return f(0,0);
  };
  const hold = race(serve,4), brk = race(ret,4), tie = race((serve+ret)/2,7);
  const set = (a,b,mine) => {
    if (a===7 || (a===6 && b<=4)) return 1;
    if (b===7 || (b===6 && a<=4)) return 0;
    if (a===6 && b===6) return tie;
    const p = mine ? hold : brk;
    return p*set(a+1,b,!mine)+(1-p)*set(a,b+1,!mine);
  };
  const s = set(0,0,true), need = match.setsToWin;
  const sets = (a,b) => a===need ? 1 : b===need ? 0 : s*sets(a+1,b)+(1-s)*sets(a,b+1);
  return Math.round(sets(0,0)*100);
}

/** Award one point. Exported for strict scoring tests (break / game transitions). */
export function awardPoint(match, winner) {
  const s=currentSet(match);
  const wasTie=s.tie;
  if(s.tie){
    if(s.tieFirstServer===undefined) s.tieFirstServer=match.server;
    s.tiePoints[winner]++;
    const total=s.tiePoints[0]+s.tiePoints[1];
    if(total===1 || (total>1 && (total-1)%2===0)) match.server=1-match.server;
    if(Math.max(...s.tiePoints)>=7 && Math.abs(s.tiePoints[0]-s.tiePoints[1])>=2) {
      const firstServer=s.tieFirstServer;
      finishSet(match,winner);
      if(!match.finished) match.server=1-firstServer;
    }
  } else {
    const loser=1-winner;
    let gameWon=false;
    if(s.points[winner]===3 && s.points[loser]<3){
      s.points=[0,0]; s.games[winner]++; gameWon=true;
    } else if(s.points[winner]===3 && s.points[loser]===3){
      s.points[winner]=4;
    } else if(s.points[winner]===4 && s.points[loser]===3){
      s.points=[0,0]; s.games[winner]++; gameWon=true;
    } else if(s.points[loser]===4 && s.points[winner]===3){
      s.points=[3,3];
    } else {
      s.points[winner]++;
    }
    if(gameWon){
      match.server=1-match.server;
      if(s.games[winner]>=6 && s.games[winner]-s.games[loser]>=2) finishSet(match,winner);
      else if(s.games[0]===6 && s.games[1]===6){ s.tie=true; s.points=[0,0]; }
    }
  }
  match.pointNo++;
  match.pointTotals ||= [0,0];
  match.pointTotals[winner]++;
  const surf=surfaceParams(match.surface||'hard');
  const plan=match.playPlan||match.detailed?.playPlan||'baseline';
  const rallyLoad=.09+.04*surf.rally; // clay exchanges cost more stamina
  const playerDrain=rallyLoad*(2-surf.stamina);
  const oppDrain=rallyLoad*(2-surf.stamina)+(plan==='baseline'?.05*surf.rally:plan==='variation'?.02:0);
  match.fatigue[0]=clamp(match.fatigue[0]-playerDrain,28,100);
  match.fatigue[1]=clamp(match.fatigue[1]-oppDrain,28,100);
  match.pointStreak ||= [0,0];
  // streak for visual momentum (no numbers in UI)
  if(match._lastPointWinner===winner) match.pointStreak[winner]=(match.pointStreak[winner]||0)+1;
  else { match.pointStreak=[0,0]; match.pointStreak[winner]=1; }
  match._lastPointWinner=winner;
}

function finishSet(match, winner){
  const s=currentSet(match);
  s.winner=winner;
  if(s.tie) s.games[winner]++; // tie-break affiché 7-6
  const won=match.sets.filter(x=>x.winner===winner).length;
  if(won>=match.setsToWin){ match.finished=true; match.winner=winner; }
  else match.sets.push({games:[0,0],points:[0,0],tie:false,tiePoints:[0,0]});
}

export function playPoint(player, opponent, match, tactics={}, opts={}) {
  if(match.finished) return match;
  const strategy=tactics.strategy || match.strategy || 'balanced';
  const choices={intent:tactics.intent||match.detailed?.intent||'balanced',target:tactics.target||match.detailed?.target||'center',serveTarget:tactics.serveTarget||match.detailed?.serveTarget||'body',returnPlan:tactics.returnPlan||match.detailed?.returnPlan||'deep',rallyPlan:tactics.rallyPlan||match.detailed?.rallyPlan||'cross',risk:tactics.risk||match.detailed?.risk||'normal',playPlan:tactics.playPlan||match.playPlan||match.detailed?.playPlan||'baseline'};
  const situation=pointSituation(match), server=match.server;
  if(choices.playPlan) match.playPlan=choices.playPlan;
  const setBefore=currentSet(match);
  const setsBefore=match.sets.length;
  const courtSideBefore=((setBefore.tie?(setBefore.tiePoints?.[0]||0)+(setBefore.tiePoints?.[1]||0):(setBefore.points?.[0]||0)+(setBefore.points?.[1]||0))%2===0)?34:66;
  match.serveAttempt=match.serveAttempt||1;
  match.detailed={...match.detailed,...choices};

  // First / second serve for either side (player or opponent).
  {
    const attempt=match.serveAttempt;
    if(attempt===1){
      if(rand()<serveFaultChance(match,choices,1,server)){
        match.serveAttempt=2;
        match.lastPoint={winner:null,kind:'serve-fault',label:server===0?'FAUTE':'FAUTE ADVERSE',shots:1,trajectory:makeTrajectory(1),strategy,situation:situation.type,pressure:situation.highPressure,choices:{...choices},after:situation.type,server,courtSideX:courtSideBefore,serveAttempt:1,at:Date.now()};
        // Interactive UI can choose 2nd-serve aim when the player serves; otherwise auto-continue.
        if(opts.interactive && server===0) return match;
        return playPoint(player,opponent,match,tactics,{...opts,interactive:false});
      }
    } else if(rand()<serveFaultChance(match,choices,2,server)){
      const attemptUsed=2;
      const dfWinner=1-server;
      match.serveAttempt=1;
      countPoint(match,dfWinner,'double-fault');
      awardPoint(match,dfWinner);
      updateMomentum(match,dfWinner,situation);
      const after=pointSituation(match);
      if(match.sets.length>setsBefore && !match.finished) match.pendingSetAdjust=true;
      // Match-ending badges outrank the raw double-fault label (incl. opponent DF on MP).
      let label=server===0?'DOUBLE FAUTE':'DOUBLE FAUTE ADVERSE';
      if(situation.matchPoint&&dfWinner===0) label='JEU, SET ET MATCH !';
      else if(situation.matchPointAgainst&&dfWinner===1) label='MATCH !';
      else if(situation.matchPoint&&dfWinner===1) label='SAUVÉE !';
      else if(situation.matchPointAgainst&&dfWinner===0) label='SAUVÉE !';
      else if(situation.setPoint&&dfWinner===0) label='SET !';
      else if(situation.breakPoint&&dfWinner===0&&server===1) label='BREAK !';
      if(label==='MATCH !' && !match.finished) label='SAUVÉE !';
      if(label==='JEU, SET ET MATCH !' && !match.finished) label=situation.breakPoint?'BREAK !':situation.setPoint?'SET !':(server===0?'DOUBLE FAUTE':'DOUBLE FAUTE ADVERSE');
      match.lastPoint={winner:dfWinner,kind:'double-fault',label,shots:1,trajectory:makeTrajectory(1),strategy,situation:situation.type,pressure:situation.highPressure,choices:{...choices},after:after.type,server,courtSideX:courtSideBefore,serveAttempt:attemptUsed,at:Date.now()};
      match.log.unshift({n:match.pointNo, text:`${server===0?match.playerName:match.opponentName} — double faute`, winner:dfWinner, strategy, score:scoreText(match),kind:'double-fault'});
      match.log=match.log.slice(0,14);
      return match;
    }
  }

  const attemptUsed=match.serveAttempt||1;
  const prob=pointProbability(player,opponent,match,{...choices,strategy}),factors=pointFactors(player,opponent,match,{...choices,strategy});
  const winner=rand()<prob?server:1-server;
  const roll=rand(); let kind='rally-winner',label='Point gagnant';
  if(winner===server && server===0 && roll<.16 && choices.serveTarget!=='safe'){kind='ace';label='ACE !';}
  else if(winner===server && server===1 && roll<.16){kind='ace-against';label='ACE ADVERSE';}
  else if(winner===1 && (choices.intent==='aggressive'||choices.risk==='aggressive') && roll<.58){kind='unforced-error';label='FAUTE';}
  else if(winner===0 && (choices.intent==='aggressive'||choices.risk==='aggressive'||choices.rallyPlan==='line'||choices.rallyPlan==='net') && roll<.48){kind='winner';label='COUP GAGNANT !';}
  else if(winner===0){kind='point-won';label='Point remporté';}
  else {kind='forced-error';label='FAUTE';}
  // Match-point badges outrank break/set — a converted MP must never show BREAK/SET.
  if(situation.matchPoint&&winner===0) label='JEU, SET ET MATCH !';
  else if(situation.matchPointAgainst&&winner===1) label='MATCH !';
  else if(situation.matchPoint&&winner===1) label='SAUVÉE !';
  else if(situation.matchPointAgainst&&winner===0) label='SAUVÉE !';
  else if(situation.setPoint&&winner===0) label='SET !';
  else if(situation.breakPoint&&winner===0&&server===1) label='BREAK !';
  const surfRally=surfaceParams(match.surface||'hard').rally;
  let shots=kind.startsWith('ace')||kind==='double-fault'?1:2+Math.floor(rand()*7);
  if(shots>1) shots=Math.max(2, Math.min(12, Math.round(shots*surfRally))); // clay stretches, grass shortens
  match.serveAttempt=1;
  countPoint(match,winner,kind,factors);
  awardPoint(match,winner);
  updateMomentum(match,winner,situation);
  const after=pointSituation(match);
  // Never keep MATCH ! if the match did not actually end (safety net).
  if(label==='MATCH !' && !match.finished) label='SAUVÉE !';
  if(label==='JEU, SET ET MATCH !' && !match.finished) label=situation.breakPoint?'BREAK !':situation.setPoint?'SET !':'COUP GAGNANT !';
  if(match.sets.length>setsBefore && !match.finished) match.pendingSetAdjust=true;
  match.lastPoint={winner,kind,label,shots,trajectory:makeTrajectory(shots),strategy,situation:situation.type,pressure:situation.highPressure,choices:{...choices},after:after.type,server,courtSideX:courtSideBefore,serveAttempt:attemptUsed,at:Date.now()};
  match.log.unshift({n:match.pointNo, text:`${winner===0?match.playerName:match.opponentName} — ${label.toLowerCase()}`, winner, strategy, score:scoreText(match),kind});
  match.log=match.log.slice(0,14);
  const key=strategy; match.adaptations[key]=(match.adaptations[key]||0)+1;
  opponent.adaptation ||= {}; opponent.adaptation[key]=Math.min(7,(opponent.adaptation[key]||0)+.20);
  const habitKey=[choices.intent,choices.target,server===0?choices.serveTarget:choices.returnPlan].join('|');
  const habitStep=choices.playPlan?.28:.55;
  opponent.adaptation[habitKey]=Math.min(7,(opponent.adaptation[habitKey]||0)+habitStep);
  return match;
}

/** Resolves serve faults automatically so one call always awards a point (simulations). */
export function playPointResolved(player, opponent, match, tactics={}) {
  return playPoint(player,opponent,match,tactics,{interactive:false});
}

export function simulateGame(player, opponent, match, tactics={}) {
  let guard=0;
  while(!match.finished && guard++<35){
    const s=currentSet(match);
    const priorGames=s.games[0]+s.games[1];
    playPointResolved(player,opponent,match,tactics);
    const now=currentSet(match);
    if(now.games[0]+now.games[1] !== priorGames) break;
  }
  return match;
}

export function finishMatchSafely(player, opponent, match, tactics={}, maxPoints=5000) {
  if(!match || match.finished) return match;
  let guard=0;
  while(!match.finished && guard<Math.max(0,maxPoints)) { playPointResolved(player,opponent,match,tactics); guard++; }
  if(!match.finished) {
    while(!match.finished) {
      const winner=(match.pointTotals?.[0]||0)>=(match.pointTotals?.[1]||0)?0:1;
      const set=currentSet(match);
      if(set.tie) { set.games=[6,6]; set.tiePoints=winner===0?[7,5]:[5,7]; }
      else set.games=winner===0?[6,4]:[4,6];
      finishSet(match,winner);
    }
  }
  return match;
}


/** Prize from event pool by finishing round; qualifying pays a tiny share. */
/** Part de la dotation versée à chaque match du WTT 1000 : [défaite, victoire], par joueurs en lice. */
const WTT_1000_SHARES = {96:[0.0025,0.004], 64:[0.0025,0.004], 32:[0.0025,0.005], 16:[0.005,0.0085], 8:[0.0105,0.016], 4:[0.021,0.03], 2:[0.031,0.1165]};
export function matchPrizeMoney(tournament, {win=false, roundReached=32, qualifying=false}={}) {
  const pool = Math.max(0, Number(tournament?.prize) || 500);
  if (qualifying) return Math.round(pool * (win ? 0.0012 : 0.00035));
  const round = Math.max(1, Number(roundReached) || 32);
  // WTT 1000 (96 joueurs) : barème propre, entre celui du WTT 500 et celui des Majeurs à chaque tour.
  if (tournament?.drawSize === 96 && WTT_1000_SHARES[round]) return Math.round(pool * WTT_1000_SHARES[round][win ? 1 : 0]);
  // Loss payout by round reached (players left in the draw).
  const elimShare = ({2:0.08,4:0.045,8:0.025,16:0.014,32:0.008,64:0.0045,128:0.0025})[round] ?? 0.0025;
  if (!win) return Math.round(pool * elimShare);
  // Title winner (final is round 2 players left)
  if (round <= 2) return Math.round(pool * 0.16);
  // Advancing win: never pay less than a loss at the same round.
  const advanceShare = ({128:0.0035,64:0.0055,32:0.01,16:0.017,8:0.03,4:0.055,2:0.09})[round] ?? 0.004;
  return Math.round(pool * Math.max(advanceShare, elimShare * 1.05));
}

export function applyMatchResult(player, opponent, match, tournament) {
  if (!match.finished) throw new Error('Match non terminé');
  ensurePlayerStats(player);
  const win = match.winner === 0;
  player.stats.played++; player.stats[win?'wins':'losses']++;
  player.seasonStats ||= {played:0,wins:0,losses:0,titles:0};
  player.seasonStats.played++; player.seasonStats[win?'wins':'losses']++;
  // Surface officielle du tournoi (calendrier) ; à défaut, celle du match.
  const surface = tournament?.surface || match.surface;
  player.stats.bySurface[surface] ||= {w:0,l:0};
  player.stats.bySurface[surface][win?'w':'l']++;
  player.stats.streak = win ? player.stats.streak+1 : 0;
  player.stats.bestStreak = Math.max(player.stats.bestStreak,player.stats.streak);
  const workload = match.bestOf === 5 ? 36 : 24;
  player.energy = clamp(player.energy-workload,8,100);
  player.fatigueLoad = clamp((player.fatigueLoad||0)+workload*.75,0,100);
  if (!player.injury && player.fatigueLoad>78 && Math.random()<.12) player.injury={type:'Contracture',days:2+Math.floor(Math.random()*6),severity:'Légère'};
  player.confidence = clamp(player.confidence+(win?2.2:-2.8),15,95);
  player.form = clamp(player.form+(win?1.8:-1.6),10,95);
  const prize = matchPrizeMoney(tournament, {win, roundReached:tournament?.roundReached, qualifying:!!tournament?.qualifyingMatch});
  // Lower-tier wins must award enough Race points to climb Futures → Contender in a few seasons.
  const lvl = String(tournament?.level || '');
  const tierShare = /Futures/.test(lvl) ? 0.42 : /Contender/.test(lvl) ? 0.28 : 0.18;
  const points = win && (tournament?.points||0)>0 ? Math.max(1,Math.round(tournament.points*tierShare)) : 0;
  // XP de progression : les victoires sont la source principale ; une défaite
  // rapporte uniquement une petite récompense proportionnelle à la performance.
  const totals = match.pointTotals || [0,0];
  const totalPoints = Math.max(1, totals[0] + totals[1]);
  const performance = totals[0] / totalPoints;
  const levelBonus = Math.max(0, Math.min(25, Number(tournament?.xpLevelBonus || 0)));
  const roundBonus = Math.max(0, Math.min(12, Number(tournament?.xpRoundBonus || 0)));
  const upsetBonus = win && Number.isFinite(tournament?.opponentRanking) && tournament.opponentRanking < (player.ranking || 9999)
    ? Math.min(10, Math.round((player.ranking - tournament.opponentRanking) / 250)) : 0;
  const xp = win ? 8 + Math.round(levelBonus * .25) + Math.round(roundBonus * .25) + Math.round(upsetBonus * .3) : Math.max(2, Math.round(2 + performance * 8));
  player.xp = Math.max(0, Number(player.xp || 0)) + xp;
  player.xpEarned = Math.max(0, Number(player.xpEarned || 0)) + xp;
  const dayIndex = tournament?.dayIndex ?? 0;
  player.pointHistory ||= [];
  if (points) player.pointHistory.push({dayIndex,points});
  player.points = rankingPoints(player, dayIndex);
  player.money += Math.round(prize); player.stats.prizeMoney += Math.round(prize);
  player.history.unshift({date:new Date().toISOString(),opponent:opponent.name,win,surface,tournament:tournament?.name||'Match amical',score:match.sets.map(s=>`${s.games[0]}-${s.games[1]}`).join(', '),points,prize:Math.round(prize)});
  opponent.wins = (opponent.wins||0) + (win?0:1);
  opponent.losses = (opponent.losses||0) + (win?1:0);
  return {win,prize:Math.round(prize),points,xp,performance:Math.round(performance*100)};
}

export function skillUpgradeCost(value) {
  const level = clamp(Number(value) || 1, 1, 100);
  if (rules.cost) return rules.cost.find(([below]) => level < below)[1];
  return 45 + Math.floor(level / 10) * 12 + Math.floor(level / 25) * 10;
}

export function spendSkillXP(player, attribute) {
  if (!player?.attrs || !(attribute in player.attrs)) return {ok:false, reason:'Compétence inconnue'};
  const current = Number(player.attrs[attribute]) || 1;
  if (current >= 100) return {ok:false, reason:'Compétence déjà au maximum'};
  player.xp = Math.max(0, Number(player.xp || 0));
  const cost = skillUpgradeCost(current);
  if (player.xp < cost) return {ok:false, reason:'XP insuffisants', cost};
  player.xp -= cost;
  player.xpSpent = Math.max(0, Number(player.xpSpent || 0)) + cost;
  player.attrs[attribute] = clamp(current + 1, 1, 100);
  player.skillHistory ||= [];
  player.skillHistory.unshift({attribute,from:current,to:player.attrs[attribute],cost,date:Date.now()});
  player.skillHistory = player.skillHistory.slice(0,100);
  return {ok:true,cost,level:player.attrs[attribute],remaining:player.xp};
}

/** Somme des `rules.best` meilleurs résultats, ou de tous. */
const countedPoints = list => {
  const points = list.map(e => Number(e.points) || 0);
  return (rules.best && points.length > rules.best ? points.sort((a, b) => b - a).slice(0, rules.best) : points).reduce((a, b) => a + b, 0);
};
export function rankingPoints(entity, dayIndex = 0) {
  if (!Array.isArray(entity.pointHistory)) return Math.max(0, entity.points || 0);
  const cutoff = dayIndex - 364;
  if (rules.best) return countedPoints(entity.pointHistory.filter(e => e.dayIndex >= cutoff && e.dayIndex <= dayIndex));
  return entity.pointHistory.reduce((sum,entry) => sum + (entry.dayIndex >= cutoff && entry.dayIndex <= dayIndex ? entry.points : 0), 0);
}

/** Égalité de points : celui qui était devant le reste, puis l'identifiant tranche. Le nom ne compte jamais. */
const breakTie = (a, b) => (Number(a.ranking) || 9999) - (Number(b.ranking) || 9999) || (String(a.id) < String(b.id) ? -1 : String(a.id) > String(b.id) ? 1 : 0);
export function rankPlayers(player, opponents, dayIndex = 0) {
  const all = [{id:player.id,name:`${player.firstName} ${player.lastName}`,points:rankingPoints(player,dayIndex),ranking:player.ranking,player:true},
    ...opponents.map(o=>({id:o.id,name:o.name,points:rankingPoints(o,dayIndex),ranking:o.ranking,player:false}))];
  all.sort((a,b)=>b.points-a.points || breakTie(a,b));
  for (const entry of all) delete entry.ranking;
  const byId=new Map();for(const o of opponents) if(!byId.has(o.id)) byId.set(o.id,o);
  all.forEach((entry,index)=>{ if(entry.player){player.ranking=index+1;player.points=entry.points;player.bestRanking=Math.min(player.bestRanking||9999,index+1);} else { const opponent=byId.get(entry.id); if(opponent) opponent.ranking=index+1; } });
  return all;
}

export const ROUND_NAMES = {128:'1er tour',64:'2e tour',32:'3e tour',16:'Huitièmes',8:'Quarts de finale',4:'Demi-finales',2:'Finale',1:'Champion'};
/** Joueurs en lice après une victoire. À 48 et 96, un tiers du tableau (les têtes de série) est exempté de 1er tour. */
export const nextRound = round => round === 48 ? 32 : round === 96 ? 64 : round / 2;
/** Round label from remaining draw size and actual drawSize (32/64/128). */
export function roundLabel(playersLeft, drawSize=32){
  const n=Number(playersLeft);
  if(!Number.isFinite(n)||n<=0) return 'Qualifications';
  if(n===1) return 'titre';
  if(n===2) return 'finale';
  if(n===4) return 'demi-finale';
  if(n===8) return 'quart de finale';
  if(n===16) return '8e de finale';
  const draw=Math.max(2, Number(drawSize)||32);
  let size=draw, round=1;
  while(size>n && size>16){ size=nextRound(size); round++; }
  if(size===n){
    if(round===1) return '1er tour';
    if(round===2) return '2e tour';
    if(round===3) return '3e tour';
  }
  return `${n} joueurs restants`;
}
export function tournamentPoints(tournament, roundReached) {
  const rawRound = Number(roundReached);
  // Qualifying loss uses roundReached 0 — must NOT fall through to R32 via `0 || 32`.
  if (!Number.isFinite(rawRound) || rawRound <= 0) return 0;
  const baseNum = Number(tournament?.points);
  // Explicit 0 (team events) stays 0 — never coerce with `|| 10`.
  const base = Number.isFinite(baseNum) ? Math.max(0, baseNum) : 10;
  if (base <= 0) return 0;
  const own = rules.points?.[tournament.level]?.[rawRound];
  if (own !== undefined) return own;
  // Contender early rounds (48/24) must pay; Futures titles capped so grind never hits top 50.
  const multiplier = ({128:.015,96:.025,64:.055,48:.12,32:.1,24:.22,16:.17,8:.27,4:.43,2:.67,1:1})[rawRound] ?? .01;
  const lvl = String(tournament?.level || '');
  // Contender (48 joueurs) : 1er tour 10 %, 2e tour 12 % — un tour de plus rapporte toujours davantage.
  const early = /Contender/.test(lvl) ? {48:.1,32:.12}[rawRound] : null;
  let pts = Math.max(0, Math.round(base * (early ?? multiplier)));
  // Futures ~1.15× (titles ≈17/29). Contender ~2.15× so climbing tiers beats Futures-only.
  if (/Futures 15/.test(lvl)) pts = Math.round(pts * 0.92);
  else if (/Futures 25/.test(lvl)) pts = Math.round(pts * 0.92);
  else if (/Contender/.test(lvl)) pts = Math.round(pts * 2.35);
  else if (/WTT 250/.test(lvl)) pts = Math.round(pts * 1.2);
  else if (/WTT 500/.test(lvl)) pts = Math.round(pts * 1.12);
  return pts;
}

/** Race points granted when a player run ends — same formula used by the live app. */
export function racePointsForFinish(tournament, {won=false, roundReached=32}={}) {
  if (won) return tournamentPoints(tournament, 1);
  return tournamentPoints(tournament, roundReached);
}

/** Title-point value shown in UI (Home / calendrier) — matches real finish awards. */
export function displayEventPoints(tournament) {
  return racePointsForFinish(tournament, {won:true, roundReached:1});
}

/** Apply a tournament-finish Race award (pointHistory + ranking points). */
export function grantRacePoints(player, pts, dayIndex=0) {
  const award = Math.max(0, Math.round(Number(pts) || 0));
  if (!award || !player) return 0;
  player.pointHistory ||= [];
  player.racePointHistory ||= [];
  // Le résultat de la même semaine un an plus tôt est remplacé, jamais cumulé ; sans nouveau résultat il expire normalement après 364 jours.
  const week = Math.floor(dayIndex / 7);
  player.pointHistory = player.pointHistory.filter(x => Math.floor(x.dayIndex / 7) !== week - 52);
  player.pointHistory.push({dayIndex, points: award});
  player.racePointHistory.push({dayIndex, points: award});
  player.points = rankingPoints(player, dayIndex);
  return award;
}
const SKILL_KEYS = ['serve','firstServe','secondServe','power','precision','concentration','return','agility','speed','tactics','forehand','backhand','consistency','endurance','mental'];
function skillOf(attrs) { return rating(attrs || DEFAULT_ATTRS, SKILL_KEYS); }
// Niveau réel : attributs, forme, confiance et résultats des 10 derniers matchs.
export function playerSkillLevel(player) {
  const recent = (player?.history || []).slice(0, 10);
  const results = recent.length >= 5 ? (recent.filter(m => m.win).length / recent.length - .5) * 6 : 0;
  return skillOf(player?.attrs) + ((player?.form ?? 50) - 50) * .08 + ((player?.confidence ?? 50) - 50) * .05 + results;
}

export function balancedOpponentPool(player, opponents, limit=30, offset=0, options={}) {
  const skill = playerSkillLevel(player);
  // V10.5: optional tierCap keeps Futures fields mid-pack so higher attrs win more often.
  const cap = Number(options.tierCap);
  const base = Number.isFinite(cap) ? Math.min(skill, cap) : skill;
  const target = base + offset;
  const level = o => Number(o.level) || skillOf(o.attrs);
  return [...(opponents||[])]
    .filter(o => o && o.id !== player?.id)
    .sort((a,b) => Math.abs(level(a)-target) - Math.abs(level(b)-target) || (b.ranking||99999)-(a.ranking||99999))
    .slice(0,Math.max(1,limit));
}

// Écart visé par catégorie : un grand tournoi reste un peu plus relevé.
// Futures field sits slightly below the player; newcomers get an extra R1 ease below.
const TIER_OFFSET = {'WTT Futures 15':-2.5,'WTT Futures 25':-1.5,'WTT Contender 50':-1.2,'WTT Contender 75':-0.4,'WTT Contender 100':0.4,'WTT 250':1.2,'WTT 500':1.8,'WTT 1000':2.4,'Majeur':3,'WTT Finals':3};

// Rangs des engagés directs (de, à), puis dernier rang des qualifiés.
const FIELD = {'WTT Futures 15': [280, 470, 500], 'WTT Futures 25': [210, 430, 500], 'WTT Contender 50': [140, 360, 450], 'WTT Contender 75': [100, 280, 380], 'WTT Contender 100': [60, 220, 320], 'WTT 250': [15, 120, 180], 'WTT 500': [1, 85, 140], 'WTT 1000': [1, 96, 150], 'Majeur': [1, 120, 200]};
const FIELD_STRONG = {'WTT Contender 50': [120, 320, 420], 'WTT Contender 75': [80, 240, 330], 'WTT Contender 100': [50, 180, 260], 'WTT 250': [10, 90, 140], 'WTT 500': [1, 64, 110], 'WTT 1000': [1, 90, 140]};
const shuffled = list => { const l = [...list]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
/** Places des têtes de série : 1 et 2 opposées, puis 3 et 4, etc. */
const seedPlaces = n => { let order = [0]; while (order.length < n) { const m = order.length * 2; order = order.flatMap(x => [x, m - 1 - x]); } return order; };
/** Tableau composé selon le classement et la catégorie, sans regarder le niveau du joueur. */
function rankedDraw({ player, opponents, ranking, level, size, entry, qualifiers, wildCards, direct }) {
  const [from, to, last] = (rules.draw === 2 ? FIELD_STRONG : FIELD)[level] || FIELD[level] || [1, 120, 160];
  const rank = o => (o === player ? player.ranking || ranking : o.ranking) || 9999, places = size - (direct ? 1 : 0), entrants = new Set();
  const take = (lo, hi, count) => shuffled(opponents.filter(o => rank(o) >= lo && rank(o) <= hi && !entrants.has(o))).slice(0, count).forEach(o => entrants.add(o));
  take(from, to, places - qualifiers); take(to + 1, last, places - entrants.size);
  if (entrants.size < places) take(1, 9999, places - entrants.size);
  const field = [...entrants, ...(direct ? [player] : [])].sort((x, y) => rank(x) - rank(y)), middle = (to + last) / 2;
  const qualifyingPool = shuffled(opponents.filter(o => !entrants.has(o))).sort((x, y) => Math.abs(rank(x) - middle) - Math.abs(rank(y) - middle)).slice(0, qualifiers * 2);
  const byes = size === 48 || size === 96, sections = byes ? size / 3 : size / 4, seeds = field.slice(0, sections), others = shuffled(field.slice(sections));
  let blocks = seedPlaces(sections).map(i => byes ? { seed: seeds[i], match: others.splice(0, 2) } : { match: [seeds[i], others.pop(), others.pop(), others.pop()] });
  // Même tableau, lu depuis la place du joueur : il est toujours dans la première section.
  const mine = Math.max(0, blocks.findIndex(x => x.seed === player || x.match.includes(player)));
  blocks = blocks.map((_, i) => blocks[i ^ mine]);
  const first = blocks[0].match, at = first.indexOf(player); if (at > 0) blocks[0].match = first.map((_, i) => first[i ^ at]);
  const playing = blocks.flatMap(x => x.match), name = x => x === player ? `${player.firstName} ${player.lastName}` : x.name, bracket = [];
  for (let i = 0; i < playing.length; i += 2) bracket.push({ id: `r1-${i / 2}`, players: [playing[i].id, playing[i + 1].id], names: [name(playing[i]), name(playing[i + 1])], winner: null, playerMatch: playing[i] === player || playing[i + 1] === player });
  return { size, entry, qualifiers, wildCards, qualifyingPool: qualifyingPool.map(o => ({ ...o })), round: size, roundIndex: 1, bracket, playerAlive: direct, playerRound: 0, rounds: [], createdDay: 0, ...(byes ? { byes: blocks.map(x => x.seed.id) } : {}) };
}
/** Match entre deux adversaires : vrais écarts de niveau, ou presque à pile ou face (règle d'aujourd'hui). */
export function otherMatchChance(a, b) {
  if (rules.draw) return 1 / (1 + Math.exp(-.21 * ((a?.level || 50) - (b?.level || 50))));
  const sa = (a?.level || 50) * .7 + (a?.form || 50) * .3, sb = (b?.level || 50) * .7 + (b?.form || 50) * .3;
  return sa / (sa + sb);
}
export function createTournamentDraw(tournament, player, opponents, ranking=9999, options={}) {
  // WTT Finals: field is the Race top 8 — never ranking-based, never qualifying.
  if (tournament.category === 'finals') {
    const size = 8;
    const used = new Set();
    const field = [];
    const raceField = Array.isArray(options.raceField) ? options.raceField : [];
    for (const entry of raceField) {
      if (field.length >= size) break;
      if (!entry) continue;
      if (entry.player || entry.id === player.id) {
        if (!used.has(player.id)) { field.push(player); used.add(player.id); }
        continue;
      }
      const opp = (opponents || []).find(o => o.id === entry.id);
      if (opp && !used.has(opp.id)) { field.push(opp); used.add(opp.id); }
    }
    for (const opp of opponents || []) {
      if (field.length >= size) break;
      if (!used.has(opp.id)) { field.push(opp); used.add(opp.id); }
    }
    const playerIn = field.some(x => x === player || x?.id === player.id);
    const entry = playerIn ? 'Entrée directe' : 'Qualifications';
    const nameOf = x => (x === player || x?.id === player.id) ? `${player.firstName} ${player.lastName}` : x.name;
    const slots = field.slice(0, size);
    // Seed player opposite a mid-seed when present for a fair first match.
    if (playerIn && slots[0] !== player && slots[0]?.id !== player.id) {
      const idx = slots.findIndex(x => x === player || x?.id === player.id);
      if (idx > 0) { const tmp = slots[0]; slots[0] = slots[idx]; slots[idx] = tmp; }
    }
    const bracket = [];
    for (let i = 0; i < slots.length - 1; i += 2) {
      const a = slots[i], b = slots[i + 1];
      if (!a || !b) continue;
      bracket.push({
        id: `r1-${i / 2}`,
        players: [a.id, b.id],
        names: [nameOf(a), nameOf(b)],
        winner: null,
        playerMatch: a === player || b === player || a?.id === player.id || b?.id === player.id
      });
    }
    return {size,entry,qualifiers:0,wildCards:0,qualifyingPool:[],round:size,roundIndex:1,bracket,playerAlive:playerIn,playerRound:0,rounds:[],createdDay:0};
  }

  const size = tournament.drawSize || 32;
  const qualifiers = tournament.qualifiers ?? Math.max(8, size/8);
  const maxRank = tournament.maxRank ?? 9999;
  const special = tournament.category==='team';
  const lvl = String(tournament.level || '');
  const isFutures = /Futures/.test(lvl);
  const isContender = /Contender/.test(lvl);
  const isMajor = /Majeur/.test(lvl);
  const wildCardCount = tournament.wildCards ?? 2;
  const direct = Math.max(0, size - qualifiers - wildCardCount);
  // Futures: direct/WC from ~#450. Contender: wider direct so climbing tiers is playable.
  // Majeur: direct ≈ top 104 of a 128 draw; next band uses qualifying (0 pts on qual loss).
  const futuresDirectCut = 450;
  const contenderDirectCut = isContender ? Math.max(direct, Math.min(maxRank, 220)) : direct;
  const majorDirectCut = isMajor ? Math.min(size - qualifiers, 104) : direct;
  const directCut = isFutures ? Math.max(direct, futuresDirectCut)
    : isMajor ? majorDirectCut
    : isContender ? contenderDirectCut
    : direct;
  const isDirect = special ? ranking <= maxRank : ranking <= directCut;
  const wcBand = isFutures ? Math.max(maxRank, futuresDirectCut + 200)
    : isMajor ? majorDirectCut + Math.max(48, qualifiers * 4)
    : isContender ? Math.min(maxRank, contenderDirectCut + 120)
    : direct + 150;
  const isWildCard = !special && !isDirect && ranking <= wcBand;
  const entry = isDirect ? 'Entrée directe' : isWildCard ? 'Wild card' : 'Qualifications';
  let available = [...opponents].filter(o => !special || (o.ranking||99999) <= maxRank);
  const base = TIER_OFFSET[tournament.level] ?? 0;
  // Hybrid caps: mid eased below skill; strong faces up to ~64–68 (attrs matter, no top-50 farm).
  const pSkill = playerSkillLevel(player);
  const tierCap = isFutures ? Math.min(/Futures 15/.test(lvl) ? 63 : 67, Math.max(48, pSkill - (/Futures 15/.test(lvl) ? 4 : 2.5)))
    : isContender ? Math.min(76, Math.max(54, pSkill + (/Contender 50/.test(lvl) ? 0.5 : 2)))
    : null;
  const poolOpts = tierCap != null ? {tierCap} : {};
  if (rules.draw && !special) return rankedDraw({ player, opponents, ranking, level: lvl, size, entry, qualifiers, wildCards: wildCardCount, direct: isDirect || isWildCard });
  let slots = new Array(size);
  const take = offset => {
    const o = balancedOpponentPool(player, available, 1, offset, poolOpts)[0];
    if (o) available = available.filter(x => x !== o);
    return o;
  };
  // Cases 0-1 : ton 1er match. Chaque bloc suivant (2-3, 4-7, 8-15...) contient
  // l'adversaire potentiel du tour suivant, un peu plus fort à chaque fois.
  // Newcomers (#420+) get a weaker Futures R1 so early weeks move the rank.
  const r1Ease = isFutures ? (ranking >= 420 ? -6.5 : ranking >= 350 ? -4 : ranking >= 280 ? -2 : ranking >= 220 ? -1 : 0)
    : isContender ? (ranking >= 320 ? -3.2 : ranking >= 220 ? -2 : -0.8)
    : 0;
  slots[1] = take(base + r1Ease);
  slots[0] = isDirect || isWildCard ? player : take(base);
  // 48 et 96 : grille de 64 et 128 dont une case sur quatre reste vide (exemption de la tête de série voisine).
  const grid = size === 48 || size === 96 ? size * 4 / 3 : size;
  let filled = 2;
  for (let start=2, round=1; start<grid; start*=2, round++)
    for (let i=start; i<start*2 && i<grid; i++) if (grid === size || i % 4 !== 3) slots[filled++] = take(base + round*1.2);
  const qualifyingPool = balancedOpponentPool(player, available, qualifiers*2, base-1, poolOpts);
  const nameOf = x => x===player ? `${player.firstName} ${player.lastName}` : x.name;
  const byes = grid === size ? null : seedByes(slots, player);
  if (byes) slots = byes.playing;
  const bracket = [];
  for (let i=0;i<size;i+=2) {
    const a=slots[i], b=slots[i+1];
    if(!a || !b) continue;
    bracket.push({id:`r1-${i/2}`,players:[a.id,b.id],names:[nameOf(a),nameOf(b)],winner:null,playerMatch:a===player||b===player});
  }
  return {size,entry,qualifiers,wildCards:wildCardCount,qualifyingPool:qualifyingPool.map(o=>({...o})),round:size,roundIndex:1,bracket,playerAlive:isDirect||isWildCard,playerRound:0,rounds:[],createdDay:0,...(byes ? {byes:byes.seeds.map(o=>o.id)} : {})};
}

/**
 * Exemptions de 1er tour : le tiers le mieux classé du tableau attend au tour suivant le vainqueur d'un match.
 * Trois cases par section (un match, une tête de série). Chaque section garde le niveau que le tirage lui donnait :
 * la difficulté de chaque tour reste celle d'avant, pour le joueur (section 0) comme pour ses adversaires suivants.
 */
function seedByes(slots, player) {
  if (slots.some(x => !x)) return null;
  const rankOf = x => Number(x.ranking) || 9999;
  const levelOf = x => x === player ? playerSkillLevel(player) : Number(x.level) || 50;
  const order = [...slots].sort((a, b) => rankOf(a) - rankOf(b));
  const free = {seeds: order.slice(0, slots.length / 3), others: order.slice(slots.length / 3)};
  const nearest = (kind, level) => {
    const pick = free[kind].reduce((best, x) => Math.abs(levelOf(x) - level) < Math.abs(levelOf(best) - level) ? x : best);
    free[kind] = free[kind].filter(x => x !== pick);
    return pick;
  };
  const keep = x => { free.others = free.others.filter(o => o !== x); return x; };
  const seeds = [], playing = [];
  if (free.seeds.includes(player)) {
    free.seeds = free.seeds.filter(x => x !== player); seeds.push(player);
    playing.push(nearest('others', levelOf(slots[2])), nearest('others', levelOf(slots[2])));
  } else {
    const [first, second] = [slots[0], slots[1]].map(x => free.others.includes(x) && keep(x));
    playing.push(first || nearest('others', levelOf(slots[0])), second || nearest('others', levelOf(slots[1])));
    seeds.push(nearest('seeds', levelOf(slots[2])));
  }
  for (let i = 3; i < slots.length; i += 3) {
    const level = (levelOf(slots[i]) + levelOf(slots[i + 1]) + levelOf(slots[i + 2])) / 3;
    playing.push(nearest('others', level), nearest('others', level));
    seeds.push(nearest('seeds', level));
  }
  return {seeds, playing};
}

/**
 * Tournoi à 48 ou 96 joueurs enregistré avant les exemptions (24, 12, 6, 3 puis 1,5 « joueurs ») : la carrière
 * garde le même match et les tours déjà joués ; seules les places manquantes du tour en cours sont complétées.
 */
function repairFormerDraw(state) {
  const active = state.activeTournament, draw = active?.draw, size = Number(draw?.size) || Number(active?.drawSize);
  if (![48, 96].includes(size) || !Array.isArray(draw?.bracket) || draw.byes || !(active.round > 0)) return;
  let round = size;
  for (let won = Math.round(Math.log2(size / active.round)); won > 0; won--) round = nextRound(round);
  const me = state.player.id, qualifying = active.qualMatchesLeft > 0;
  const find = id => (state.opponents || []).find(o => o.id === id);
  const own = draw.bracket.find(m => m.players.includes(me)) || (qualifying ? draw.bracket[0] : {players: [me, null]});
  const live = state.liveMatch && !state.liveMatch.resultSettled && !qualifying && find(state.liveOpponentId) ? state.liveOpponentId : null;
  const hero = own.players.map(id => id === me || !live ? id : live);
  const present = new Set([...hero, ...draw.bracket.flatMap(m => m.players)].filter(id => id === me || find(id)));
  const known = new Set([...present, ...(draw.rounds || []).flat().flatMap(m => m?.players || [])]);
  const levels = [...present].map(id => Number(find(id)?.level)).filter(Number.isFinite);
  const average = levels.reduce((a, b) => a + b, 0) / Math.max(1, levels.length) || 50;
  const missing = round - present.size - (qualifying ? 0 : hero.includes(me) && !present.has(me) ? 1 : 0);
  const added = (state.opponents || []).filter(o => !known.has(o.id))
    .sort((a, b) => Math.abs((a.level || 50) - average) - Math.abs((b.level || 50) - average) || (a.ranking || 9999) - (b.ranking || 9999))
    .slice(0, Math.max(0, missing)).map(o => o.id);
  if (missing < 0 || added.length < missing) return;
  const first = hero.map(id => present.has(id) ? id : added.shift());
  let others = [...present, ...added].filter(id => !first.includes(id)), byes = [];
  if (round === size) {
    byes = [...others].sort((a, b) => (find(a).ranking || 9999) - (find(b).ranking || 9999)).slice(0, size / 3);
    others = others.filter(id => !byes.includes(id));
    byes.sort((a, b) => (find(a).level || 50) - (find(b).level || 50));
  }
  const name = id => id === me ? `${state.player.firstName} ${state.player.lastName}` : find(id).name;
  const ids = [...first, ...others];
  draw.bracket = Array.from({length: ids.length / 2}, (_, i) => {
    const players = ids.slice(i * 2, i * 2 + 2);
    return {id: `r${draw.roundIndex || 1}-${i}`, players, names: players.map(name), winner: null, playerMatch: players.includes(me)};
  });
  draw.byes = byes; active.round = round; active.roundReached = round;
}

export function recommendedStrategy(opponent, surface='hard') {
  const style=opponent?.style||'allround';
  const surf=surface==='indoor'?'hard':surface;
  if (surf==='clay' && (style==='aggressive'||style==='server')) return 'defensive';
  if (surf==='grass' && (style==='counter'||style==='baseline')) return 'net';
  return ({server:'defensive',servevolley:'defensive',counter:'net',aggressive:'defensive',tactical:'variation',baseline:'backhand',allround:'balanced'})[style]||'balanced';
}

const COUNTRY_ZONE = {
  France:'EU', Belgique:'EU', Suisse:'EU', Espagne:'EU', Italie:'EU', Allemagne:'EU', Portugal:'EU', Tchéquie:'EU', 'Royaume-Uni':'EU', Turquie:'EU',
  Autriche:'EU', 'Pays-Bas':'EU', Monaco:'EU', Suède:'EU', Russie:'EU',
  Australie:'OC', Canada:'NA', 'États-Unis':'NA', Argentine:'SA', Japon:'AS', Chine:'AS', Émirats:'ME', Autre:'EU'
};
export function travelDistanceBetween(from, to) {
  if (!from || !to || from === to) return 1;
  return COUNTRY_ZONE[from] && COUNTRY_ZONE[from] === COUNTRY_ZONE[to] ? 6 : 12;
}

export function resetTournamentStatuses(state) {
  for (const tournament of state.tournaments || []) {
    tournament.status = 'À venir';
    tournament.worldMatches = 0;
    tournament.statusSeason = state.season || 1;
  }
  state.tournamentStatusSeason = state.season || 1;
}

function normalizePressHistory(data) {
  const source = Array.isArray(data.pressHistory) && data.pressHistory.length
    ? data.pressHistory
    : (Array.isArray(data.player?.pressHistory) ? data.player.pressHistory : []);
  const history = source.map(entry => {
    const answer = entry?.answer || entry?.text || '';
    const delta = Number(entry?.delta);
    return {
      season: entry?.season,
      week: entry?.week,
      text: entry?.text || answer,
      answer,
      delta: Number.isFinite(delta) ? delta : 0,
      kind: entry?.kind
    };
  });
  data.pressHistory = history;
  if (data.player) data.player.pressHistory = history;
}

export function opponentProfile(opponent) {
  const style = opponent.style || 'allround';
  const descriptions = {baseline:'Polyvalent régulier',counter:'Contreur infatigable',allround:'Complet et adaptable',server:'Gros serveur',servevolley:'Service-volée',aggressive:'Attaquant de fond',tactical:'Tacticien précis'};
  return {style,description:descriptions[style]||'Style équilibré',strength:Math.round(opponent.level||rating(opponent.attrs||DEFAULT_ATTRS,['serve','forehand','backhand'])) ,surface:opponent.surface||'hard',personality:opponent.personality||'Méthodique'};
}

const TOUR_CITIES = {
  hard:[{city:'Melbourne',country:'Australie'},{city:'Dubaï',country:'Émirats'},{city:'Indian Wells',country:'États-Unis'},{city:'Miami',country:'États-Unis'},{city:'Cincinnati',country:'États-Unis'},{city:'New York',country:'États-Unis'},{city:'Shanghai',country:'Chine'},{city:'Paris',country:'France'},{city:'Vienne',country:'Autriche'},{city:'Bâle',country:'Suisse'},{city:'Pékin',country:'Chine'},{city:'Tokyo',country:'Japon'},{city:'Montréal',country:'Canada'},{city:'Toronto',country:'Canada'},{city:'Washington',country:'États-Unis'},{city:'Rotterdam',country:'Pays-Bas'}],
  clay:[{city:'Monte-Carlo',country:'Monaco'},{city:'Madrid',country:'Espagne'},{city:'Rome',country:'Italie'},{city:'Paris',country:'France'},{city:'Barcelone',country:'Espagne'},{city:'Lyon',country:'France'},{city:'Estoril',country:'Portugal'},{city:'Buenos Aires',country:'Argentine'},{city:'Houston',country:'États-Unis'},{city:'Munich',country:'Allemagne'}],
  grass:[{city:'Londres',country:'Royaume-Uni'},{city:'Halle',country:'Allemagne'},{city:'Bois-le-Duc',country:'Pays-Bas'},{city:'Stuttgart',country:'Allemagne'},{city:'Eastbourne',country:'Royaume-Uni'},{city:'Newport',country:'États-Unis'}],
  indoor:[{city:'Turin',country:'Italie'},{city:'Londres',country:'Royaume-Uni'},{city:'Stockholm',country:'Suède'},{city:'Metz',country:'France'},{city:'Anvers',country:'Belgique'},{city:'Moscou',country:'Russie'}]
};

const TIER = {
  f15:{key:'f15',level:'WTT Futures 15',points:15,prize:15000,maxRank:2500,drawSize:64,qualifiers:8,bestOf:3},
  f25:{key:'f25',level:'WTT Futures 25',points:25,prize:25000,maxRank:900,drawSize:64,qualifiers:8,bestOf:3},
  c50:{key:'c50',level:'WTT Contender 50',points:50,prize:54000,maxRank:500,drawSize:48,qualifiers:8,bestOf:3},
  c75:{key:'c75',level:'WTT Contender 75',points:75,prize:72000,maxRank:320,drawSize:48,qualifiers:8,bestOf:3},
  c100:{key:'c100',level:'WTT Contender 100',points:100,prize:110000,maxRank:220,drawSize:48,qualifiers:8,bestOf:3},
  w250:{key:'w250',level:'WTT 250',points:250,prize:650000,maxRank:120,drawSize:32,qualifiers:8,bestOf:3},
  w500:{key:'w500',level:'WTT 500',points:500,prize:1600000,maxRank:60,drawSize:64,qualifiers:12,bestOf:3},
  w1000:{key:'w1000',level:'WTT 1000',points:1000,prize:5500000,maxRank:36,drawSize:96,qualifiers:12,bestOf:3},
  majeur:{key:'majeur',level:'Majeur',points:2000,prize:10000000,maxRank:200,drawSize:128,qualifiers:16,bestOf:5}
};

function slugCity(city){ return String(city||'').toLowerCase().replace(/[^a-z0-9]+/g,''); }

function mkEvent(tierKey, week, surface, cityObj, nameOverride=null, extra={}) {
  const tier = TIER[tierKey];
  const city = cityObj.city, country = cityObj.country;
  const id = `${tier.key}-w${week}-${slugCity(city)}`;
  return {
    id, name: nameOverride || `${tier.level} ${city}`, country, level:tier.level, surface,
    points:tier.points, prize:tier.prize, week, drawSize:tier.drawSize, qualifiers:tier.qualifiers,
    wildCards:tier.drawSize>=64?4:2, maxRank:tier.maxRank, worldMatches:0,
    bestOf:tier.bestOf, category: extra.category || 'tour', ...extra
  };
}

/** Ensure calendar event ids stay unique (safety net if main + lower() collide). */
function uniquifyCalendarIds(events) {
  const seen = new Set();
  for (const ev of events) {
    let id = ev.id;
    if (!seen.has(id)) { seen.add(id); continue; }
    let n = 2;
    while (seen.has(`${id}-${n}`)) n++;
    ev.id = `${id}-${n}`;
    seen.add(ev.id);
  }
  return events;
}

function pick(list, i){ return list[i % list.length]; }

/** Realistic WTT season: 4 Majeurs, ~9 WTT 1000, ~13 WTT 500, ~38 WTT 250, lower tiers most weeks, ~5-week off-season. */
function buildSeasonCalendar() {
  const events = [];
  const H = TOUR_CITIES.hard, C = TOUR_CITIES.clay, G = TOUR_CITIES.grass, I = TOUR_CITIES.indoor;
  let h=0,c=0,g=0,inn=0;
  const add = (...items) => events.push(...items);
  const lower = (week, surface, city, with250=true) => {
    // Filler WTT 250 on even weeks — always a distinct city from any main-loop 250 that week.
    if (with250 && week <= 45 && week % 2 === 0) {
      const pool = surface==='clay'?C:surface==='grass'?G:surface==='indoor'?I:H;
      const taken = new Set(events.filter(e => e.week === week && e.level === 'WTT 250').map(e => slugCity(e.name.replace(/^WTT 250\s+/,''))));
      let pickIdx = week + 7;
      let cityObj = pick(pool, pickIdx);
      let guard = 0;
      while (taken.has(slugCity(cityObj.city)) && guard++ < pool.length) {
        pickIdx++;
        cityObj = pick(pool, pickIdx);
      }
      if (!taken.has(slugCity(cityObj.city))) add(mkEvent('w250', week, surface, cityObj));
    }
    add(mkEvent('f15', week, surface, city));
    add(mkEvent('f25', week, surface, pick(H, h+week)));
    if (week % 2 === 0) add(mkEvent('c50', week, surface, pick(surface==='clay'?C:H, week)));
    if (week % 3 === 0) add(mkEvent('c75', week, surface, pick(surface==='clay'?C:H, week+2)));
    if (week % 4 === 0) add(mkEvent('c100', week, surface, pick(H, week+1)));
  };

  // W1: team event + hard openers
  add({id:'alliance-cup-w1',name:'Alliance Cup',country:'Australie',level:'Compétition par équipes',surface:'hard',points:0,prize:90000,week:1,drawSize:8,qualifiers:0,wildCards:0,maxRank:250,worldMatches:0,bestOf:3,category:'team',format:'Rencontres par nations',note:'Sélection nationale simulée; aucun point WTT en simple.'});
  add(mkEvent('w250',1,'hard',pick(H,h++)));
  lower(1,'hard',pick(H,h));

  // W2: Majeur Océanie (hard)
  add(mkEvent('majeur',2,'hard',{city:'Melbourne',country:'Australie'},'Majeur d’Océanie'));
  lower(2,'hard',pick(H,h++));

  // W3-4: hard 500/250 (early swing)
  for (const w of [3,4]) {
    add(mkEvent('w500', w, 'hard', pick(H,h++)));
    lower(w,'hard',pick(H,h));
  }

  // W5-11: Feb–Mar hard, two WTT 1000 (w6 Indian Wells, w8 Miami)
  for (const w of [5,6,7,8,9,10,11]) {
    if (w===6) add(mkEvent('w1000',w,'hard',{city:'Indian Wells',country:'États-Unis'},'WTT 1000 Indian Wells'));
    else if (w===8) add(mkEvent('w1000',w,'hard',{city:'Miami',country:'États-Unis'},'WTT 1000 Miami'));
    else if (w===5||w===10) add(mkEvent('w500',w,'hard',pick(H,h++)));
    else add(mkEvent('w250',w,'hard',pick(H,h++)));
    lower(w,'hard',pick(H,h));
  }

  // W12-23: clay swing, Majeur de Paris week 22
  for (const w of range(12,24)) {
    if (w===14) add(mkEvent('w1000',w,'clay',{city:'Monte-Carlo',country:'Monaco'},'WTT 1000 Monte-Carlo'));
    else if (w===17) add(mkEvent('w1000',w,'clay',{city:'Madrid',country:'Espagne'},'WTT 1000 Madrid'));
    else if (w===19) add(mkEvent('w1000',w,'clay',{city:'Rome',country:'Italie'},'WTT 1000 Rome'));
    else if (w===22) add(mkEvent('majeur',w,'clay',{city:'Paris',country:'France'},'Majeur de Paris'));
    else if ([13,16,18,21].includes(w)) add(mkEvent('w500',w,'clay',pick(C,c++)));
    else add(mkEvent('w250',w,'clay',pick(C,c++)));
    lower(w,'clay',pick(C,c));
  }

  // W24-27: grass, Majeur de Londres week 26
  for (const w of [24,25,26,27]) {
    if (w===26) add(mkEvent('majeur',w,'grass',{city:'Londres',country:'Royaume-Uni'},'Majeur de Londres'));
    else if (w===25) add(mkEvent('w500',w,'grass',pick(G,g++)));
    else add(mkEvent('w250',w,'grass',pick(G,g++)));
    lower(w,'grass',pick(G,g));
  }

  // W28: team mid-season
  add({id:'legends-cup-w28',name:'Legends Cup',country:'Allemagne',level:'Compétition par équipes',surface:'hard',points:0,prize:140000,week:28,drawSize:8,qualifiers:0,wildCards:0,maxRank:20,worldMatches:0,bestOf:3,category:'team',format:'Équipes continentales',note:'Sélection des meilleurs joueurs; aucun point WTT en simple.'});
  lower(28,'hard',pick(H,h++));

  // W29-35: hard summer, Majeur de New York week 33, WTT 1000 Canada/Cincy
  for (const w of range(29,36)) {
    if (w===30) add(mkEvent('w1000',w,'hard',{city:'Montréal',country:'Canada'},'WTT 1000 Canada'));
    else if (w===31) add(mkEvent('w1000',w,'hard',{city:'Cincinnati',country:'États-Unis'},'WTT 1000 Cincinnati'));
    else if (w===33) add(mkEvent('majeur',w,'hard',{city:'New York',country:'États-Unis'},'Majeur de New York'));
    else if ([29,32].includes(w)) add(mkEvent('w500',w,'hard',pick(H,h++)));
    else add(mkEvent('w250',w,'hard',pick(H,h++)));
    lower(w,'hard',pick(H,h));
  }

  // W36-42: Asian / indoor hard swing, one WTT 1000 Shanghai + one Paris indoor
  for (const w of range(36,43)) {
    if (w===38) add(mkEvent('w1000',w,'hard',{city:'Shanghai',country:'Chine'},'WTT 1000 Shanghai'));
    else if (w===41) add(mkEvent('w1000',w,'indoor',{city:'Paris',country:'France'},'WTT 1000 Paris Indoor'));
    else if ([37,40].includes(w)) add(mkEvent('w500',w,w>=40?'indoor':'hard',pick(w>=40?I:H, w>=40?inn++:h++)));
    else add(mkEvent('w250',w,w>=40?'indoor':'hard',pick(w>=40?I:H, w>=40?inn++:h++)));
    lower(w, w>=40?'indoor':'hard', pick(w>=40?I:H, weekSeed(w)));
  }

  // W43: WTT Finals (early Nov)
  add({id:'wtt-finals-w43',name:'WTT Finals',country:'Italie',level:'WTT Finals',surface:'indoor',points:1500,prize:4500000,week:43,drawSize:8,qualifiers:0,wildCards:0,maxRank:8,worldMatches:0,bestOf:3,category:'finals',format:'Championnat des 8 meilleurs joueurs de la Race WTT',note:'Accès réservé aux huit premiers de la Race WTT.'});
  lower(43,'indoor',pick(I,inn++));

  // W44-45: late indoors then wind-down
  for (const w of [44,45]) {
    add(mkEvent('w250',w,'indoor',pick(I,inn++)));
    lower(w,'indoor',pick(I,inn));
  }

  // W46-52: off-season — lower tiers only / rest (no top-tier)
  for (const w of range(46,53)) {
    add(mkEvent('f15',w,'hard',pick(H,h++)));
    if (w<=48) add(mkEvent('f25',w,'hard',pick(H,h++)));
    if (w===46) add(mkEvent('c50',w,'hard',pick(H,h++)));
  }

  return uniquifyCalendarIds(events);
}
function range(a,b){ return Array.from({length:b-a},(_,i)=>a+i); }
function weekSeed(w){ return w*3; }

export const TOURNAMENTS = buildSeasonCalendar();


// Renvoie au maximum trois compétitions accessibles; les événements spéciaux apparaissent en priorité lorsqu'ils sont éligibles.
/** Petit tournoi fermé aux joueurs trop bien classés pour sa catégorie. */
export const tooStrong = (tournament, ranking) => ranking < (rules.entry?.[tournament?.level] || 0);
export function weeklyTournamentOffers(tournaments, week, ranking, raceRanking=ranking) {
  const available=(tournaments||[]).filter(t=>t.week===week && !tooStrong(t, ranking) && (t.category==='finals' ? raceRanking <= (t.maxRank ?? 8) : ranking <= (t.maxRank ?? 9999)));
  const special=available.filter(t=>t.category==='team'||t.category==='finals');
  const regular=available.filter(t=>!t.category || t.category==='tour')
    .sort((a,b)=>Math.abs(Math.log((a.maxRank||9999)/Math.max(1,ranking)))-Math.abs(Math.log((b.maxRank||9999)/Math.max(1,ranking))) || a.points-b.points);
  return [...special,...regular].slice(0,3);
}

/** Le joueur devra-t-il passer par les qualifications ? Même calcul que createTournamentDraw. */
export function needsQualifying(tournament, ranking) {
  if (tournament.category === 'finals' || tournament.category === 'team') return false;
  const size = tournament.drawSize || 32, level = String(tournament.level || ''), direct = Math.max(0, size - (tournament.qualifiers ?? Math.max(8, size / 8)) - (tournament.wildCards ?? 2));
  if (/Futures/.test(level)) return ranking > Math.max(tournament.maxRank ?? 9999, 650);
  if (/Majeur/.test(level)) { const cut = Math.min(size - tournament.qualifiers, 104); return ranking > cut + Math.max(48, tournament.qualifiers * 4); }
  if (/Contender/.test(level)) return ranking > Math.min(tournament.maxRank ?? 9999, Math.max(direct, Math.min(tournament.maxRank ?? 9999, 220)) + 120);
  return ranking > direct + 150;
}
// Avance exactement une journée de carrière et simule le circuit sans dépendance réseau.
/** Semaine absolue (0 = saison 1, semaine 1) et durée de validité d'une invitation. */
export const absoluteWeek = state => Math.floor((Number(state.dayIndex) || 0) / 7);
export const WILD_CARD_WEEKS = 4;
/**
 * Tournoi proposé par une invitation : fermé au joueur, dans la catégorie la plus proche au-dessus de lui,
 * jusqu'à 2 fois le rang limite d'admission (1,5 fois pour les WTT 1000 et les Majeurs). Jamais les WTT Finals.
 */
export function wildCardOffer(tournaments, week, ranking) {
  return (tournaments || []).filter(t => t.week === week && t.category === 'tour' && (!t.status || t.status === 'À venir')
      && ranking > t.maxRank && ranking <= t.maxRank * (t.points >= 1000 ? 1.5 : 2))
    .sort((a, b) => b.maxRank - a.maxRank || a.points - b.points)[0] || null;
}
export function seasonRacePoints(entity, season=1) {
  const start=(season-1)*364, end=start+364;
  const history=Array.isArray(entity.racePointHistory)?entity.racePointHistory:(entity.pointHistory||[]);
  if (rules.best) return countedPoints(history.filter(x=>x.dayIndex>=start&&x.dayIndex<end));
  return history.filter(x=>x.dayIndex>=start&&x.dayIndex<end).reduce((sum,x)=>sum+(Number(x.points)||0),0);
}

export function raceLeaderboard(player, opponents, season=1) {
  return [{id:player.id,name:`${player.firstName} ${player.lastName}`,points:seasonRacePoints(player,season),ranking:player.ranking||9999,player:true},
    ...(opponents||[]).map(o=>({id:o.id,name:o.name,points:seasonRacePoints(o,season),ranking:o.ranking||9999,player:false}))]
    .sort((a,b)=>b.points-a.points||breakTie(a,b));
}

/** Trois niveaux d'objectifs selon le rang en début de saison. Primes identiques à tous les niveaux : 300, 450 et 1 500 €. */
export const objectiveTier = ranking => ranking <= 50 ? 3 : ranking <= 200 ? 2 : 1;
const OBJECTIVES = {
  1: [['wins','Remporter 12 matchs',12],['played','Disputer 18 matchs',18],['titles','Remporter un titre',1]],
  2: [['wins','Remporter 18 matchs',18],['top100Wins','Battre 5 joueurs du Top 100',5],['titles','Remporter un titre',1]],
  3: [['wins','Remporter 25 matchs',25],['top20Wins','Battre 2 joueurs du Top 20',2],['titles','Remporter un titre',1]]
};
export function createSeasonObjectives(season=1, ranking=9999) {
  const rewards = [300, 450, 1500];
  return {season,goals:OBJECTIVES[objectiveTier(ranking)].map(([id,label,target],i) => ({id,label,target,reward:rewards[i],claimed:false}))};
}


/** Canonical career stats shape used by applyMatchResult, stats UI and honors. */
export const DEFAULT_PLAYER_STATS = {
  played: 0, wins: 0, losses: 0, titles: 0, finals: 0,
  prizeMoney: 0, streak: 0, bestStreak: 0,
  bySurface: { hard:{w:0,l:0}, clay:{w:0,l:0}, grass:{w:0,l:0}, indoor:{w:0,l:0} }
};

/**
 * Recreate every stats field/sub-field the game reads.
 * Safe for missing, null, {}, or partial stats (preserves known numeric values).
 */
export function ensurePlayerStats(player) {
  if (!player || typeof player !== 'object') return player;
  const raw = (player.stats && typeof player.stats === 'object' && !Array.isArray(player.stats))
    ? player.stats : {};
  const surfaces = ['hard', 'clay', 'grass', 'indoor'];
  const rawBy = (raw.bySurface && typeof raw.bySurface === 'object' && !Array.isArray(raw.bySurface))
    ? raw.bySurface : {};
  const bySurface = {};
  for (const surface of surfaces) {
    const row = (rawBy[surface] && typeof rawBy[surface] === 'object' && !Array.isArray(rawBy[surface]))
      ? rawBy[surface] : {};
    bySurface[surface] = { w: Number(row.w) || 0, l: Number(row.l) || 0 };
  }
  player.stats = {
    played: Number(raw.played) || 0,
    wins: Number(raw.wins) || 0,
    losses: Number(raw.losses) || 0,
    titles: Number(raw.titles) || 0,
    finals: Number(raw.finals) || 0,
    prizeMoney: Number(raw.prizeMoney) || 0,
    streak: Number(raw.streak) || 0,
    bestStreak: Number(raw.bestStreak) || 0,
    bySurface
  };
  player.seasonStats = (player.seasonStats && typeof player.seasonStats === 'object' && !Array.isArray(player.seasonStats))
    ? player.seasonStats : { played: 0, wins: 0, losses: 0, titles: 0 };
  for (const k of ['played', 'wins', 'losses', 'titles']) {
    player.seasonStats[k] = Number(player.seasonStats[k]) || 0;
  }
  if (!Array.isArray(player.history)) player.history = [];
  return player;
}

export function validateSaveData(data) {
  if(!data||typeof data!=='object'||Array.isArray(data)) return false;
  if(!data.player||typeof data.player!=='object'||!Array.isArray(data.opponents)||!Array.isArray(data.tournaments)) return false;
  const p=data.player;
  if(typeof p.id!=='string'||typeof p.firstName!=='string'||typeof p.lastName!=='string') return false;
  if(!p.attrs||typeof p.attrs!=='object'||Array.isArray(p.attrs)) return false;
  // stats missing/null/{} allowed — migrateSaveData/ensurePlayerStats fills all fields.
  // Reject wrong types (array / primitive) so we never accept corrupt payloads.
  if(p.stats!=null && (typeof p.stats!=='object'||Array.isArray(p.stats))) return false;
  // season missing/null → migrate to 1; present values must be 1..200.
  if(data.season!=null && data.season!==''){
    const season=Number(data.season);
    if(!Number.isFinite(season)||season<1||season>200) return false;
  }
  // dayIndex calendar day starts at 0.
  // missing/null → migrate to 0.
  // -1 is a legacy sentinel (not a real calendar day; confused with lastPlayerMatchDay) → migrate to 0.
  // Other negatives / non-finite / >200000 rejected.
  if(data.dayIndex!=null && data.dayIndex!==''){
    const dayIndex=Number(data.dayIndex);
    if(!Number.isFinite(dayIndex)||dayIndex<-1||dayIndex>200000) return false;
  }
  if(data.week!=null && data.week!==''){const w=Number(data.week); if(!Number.isFinite(w)||w<1||w>60) return false;}
  if(data.opponents.some(o=>!o||typeof o.id!=='string'||typeof o.name!=='string')) return false;
  if(data.tournaments.some(t=>!t||typeof t.id!=='string'||typeof t.name!=='string')) return false;
  if(data.liveMatch){if(typeof data.liveMatch!=='object'||!Array.isArray(data.liveMatch.sets)||typeof data.liveMatch.finished!=='boolean')return false;if(typeof data.liveOpponentId!=='string'||!data.opponents.some(o=>o.id===data.liveOpponentId))return false;}
  return true;
}

export function migrateSaveData(data) {
  if(!validateSaveData(data)) throw new Error('Sauvegarde invalide');
  const migrated=structuredClone(data);
  // season: missing/null/invalid → 1
  {
    const s=Number(migrated.season);
    migrated.season=(Number.isFinite(s)&&s>=1&&s<=200)?s:1;
  }
  // dayIndex: missing/null/''/-1 (legacy sentinel) → 0. Documented: -1 is NOT a calendar day.
  {
    const raw=migrated.dayIndex;
    if(raw==null||raw===''||Number(raw)===-1) migrated.dayIndex=0;
    else {
      const d=Number(raw);
      migrated.dayIndex=(Number.isFinite(d)&&d>=0&&d<=200000)?d:0;
    }
  }
  migrated.player.birthYear=Number(migrated.player.birthYear)||2010;
  migrated.player.age=Math.max(0,2027+migrated.season-1-migrated.player.birthYear);
  ensurePlayerStats(migrated.player);
  migrated.player.racePointHistory ||= (migrated.player.pointHistory||[]).filter(x=>x.dayIndex>=(migrated.season-1)*364);
  for(const o of migrated.opponents) { o.racePointHistory ||= (o.pointHistory||[]).filter(x=>x.dayIndex>0); if (Array.isArray(o.rankingHistory) && o.rankingHistory.length>2) o.rankingHistory=o.rankingHistory.slice(-2); }
  migrated.seasonObjectives ||= createSeasonObjectives(migrated.season);
  migrated.seasonArchive ||= []; migrated.financeLedger ||= []; migrated.events ||= [];
  if(migrated.player.sponsorContract?.weekly && !Number.isFinite(migrated.player.sponsorContract.nextPaymentDayIndex)) migrated.player.sponsorContract.nextPaymentDayIndex=migrated.dayIndex+7;
  migrated.settings ||= {sound:true,haptics:true};
  migrated.settings.sound ??= true; migrated.settings.haptics ??= true;
  migrated.preMatchPrep ||= null; migrated.nextMatchStrategy ||= null;
  if(migrated.liveMatch){migrated.liveMatch.detailed ||= {};Object.assign(migrated.liveMatch.detailed,{serveTarget:migrated.liveMatch.detailed.serveTarget||'body',returnPlan:migrated.liveMatch.detailed.returnPlan||'deep',rallyPlan:migrated.liveMatch.detailed.rallyPlan||'cross',risk:migrated.liveMatch.detailed.risk||'normal',intent:migrated.liveMatch.detailed.intent||'balanced',target:migrated.liveMatch.detailed.target||'center'});migrated.liveMatch.lastPoint ||= null;}
  if(migrated.liveMatch){migrated.liveMatch.serveAttempt??=1;migrated.liveMatch.momentum||=[0,0];migrated.liveMatch.pendingSetAdjust??=false;migrated.liveMatch.playPlan??=migrated.liveMatch.detailed?.playPlan||'baseline';migrated.liveMatch.detailed.playPlan??=migrated.liveMatch.playPlan;}
  migrated.settings.matchPace ??= 'point';
  migrated.settings.instantPlay ??= false;
  migrated.settings.matchSpeed = [1,2,3].includes(Number(migrated.settings.matchSpeed))?Number(migrated.settings.matchSpeed):1;
  migrated.version='10.8.0';
  // V10.5: Moments forts becomes default even when an older save stored false.
  if (migrated.settings.highlightsMigratedV105 !== true) {
    migrated.settings.highlightsOnly = true;
    migrated.settings.highlightsMigratedV105 = true;
  }
  migrated.settings.highlightsOnly ??= true;
  migrated.settings.coachTalk ??= true;
  migrated.pendingMatchContinue ??= null;
  migrated.lastTournamentWeek = Number.isFinite(Number(migrated.lastTournamentWeek)) ? Number(migrated.lastTournamentWeek) : null;
  migrated.lastTournamentSeason = Number.isFinite(Number(migrated.lastTournamentSeason)) ? Number(migrated.lastTournamentSeason) : null;
  migrated.firstMatchGuidanceDismissed = migrated.firstMatchGuidanceDismissed ?? true;
  migrated.player.staff ||= {};
  for (const role of ['coach','physio','fitness','mental','agent','nutrition']) migrated.player.staff[role] ??= null;
  // Renew day-0-only defending points so season-2 ranking does not collapse.
  for (const o of migrated.opponents || []) {
    const hist = Array.isArray(o.pointHistory) ? o.pointHistory : [];
    const onlyDayZero = hist.length === 1 && Number(hist[0]?.dayIndex) === 0;
    const empty = hist.length === 0;
    if (onlyDayZero || empty) {
      const pts = onlyDayZero ? Number(hist[0].points) || pointsAtRank(o.ranking || 250) : (Number(o.points) || pointsAtRank(o.ranking || 250));
      o.pointHistory = defendingPointHistory(pts, migrated.dayIndex || 0);
      o.points = rankingPoints(o, migrated.dayIndex || 0);
    }
  }
  normalizePressHistory(migrated);
  migrated.travel ||= {lastCountry: migrated.player.country || 'France', consecutiveWeeksAway: 0};
  normalizeSaveEntities(migrated);
  if (migrated.activeTournament && !migrated.activeTournament.country) {
    const active = (migrated.tournaments || []).find(t => t.id === migrated.activeTournament.id);
    if (active?.country) {
      migrated.activeTournament.country = active.country;
      migrated.activeTournament.travelDistance = travelDistanceBetween(migrated.travel.lastCountry, active.country);
    }
  }
  if (!migrated.tournamentStatusSeason) {
    const season = migrated.season || 1;
    const playedThisSeason = (migrated.player.seasonStats?.played || 0) > 0
      || (migrated.player.history || []).some(h => Number(h.season) === season)
      || (migrated.player.trophyHistory || []).some(h => Number(h.season) === season);
    if (season >= 2 && !playedThisSeason) resetTournamentStatuses(migrated);
    else {
      migrated.tournamentStatusSeason = season;
      for (const tournament of migrated.tournaments || []) {
        if (tournament.status && tournament.status !== 'À venir' && tournament.statusSeason == null) tournament.statusSeason = season;
      }
    }
  }
  rebuildTournamentCalendar(migrated);
  repairFormerDraw(migrated);
  // Invitation reçue avant la durée de validité : quatre semaines à partir de maintenant.
  if (migrated.invitationAvailable && !Number.isFinite(migrated.invitationUntilWeek)) migrated.invitationUntilWeek = absoluteWeek(migrated) + WILD_CARD_WEEKS;
  return migrated;
}

const NAME_MAP = [
  [/Nitto ATP Finals/gi,'WTT Finals'],[/ATP Finals/gi,'WTT Finals'],[/ATP Race/gi,'Race WTT'],[/Race ATP/gi,'Race WTT'],
  [/Grand Chelem/gi,'Majeur'],[/Masters 1000/gi,'WTT 1000'],[/ATP 500/gi,'WTT 500'],[/ATP 250/gi,'WTT 250'],
  [/Challenger 100/gi,'WTT Contender 100'],[/Challenger 75/gi,'WTT Contender 75'],[/Challenger 50/gi,'WTT Contender 50'],
  [/\bChallenger\b/gi,'Contender'],[/ITF M15/gi,'WTT Futures 15'],[/ITF M25/gi,'WTT Futures 25'],[/\bITF\b/gi,'WTT Futures'],
  [/United Cup/gi,'Alliance Cup'],[/Laver Cup/gi,'Legends Cup'],[/ROLAND-GARROS/gi,'TERRE CENTRALE']
];
function renameTourString(s){ let out=String(s??''); for (const [re,to] of NAME_MAP) out=out.replace(re,to); return out; }

export function normalizeSaveEntities(state) {
  const p = state.player;
  if (!p || typeof p !== 'object') return;
  if (!Array.isArray(p.history)) p.history = [];
  p.history = p.history.filter(h => h && typeof h === 'object').map(h => ({
    ...h,
    tournament: renameTourString(h.tournament),
    points: Number.isFinite(Number(h.points)) ? Number(h.points) : 0,
    prize: Number.isFinite(Number(h.prize)) ? Number(h.prize) : 0
  }));
  if (typeof p.injury === 'string') p.injury = p.injury ? {type:p.injury,days:3,severity:'Légère'} : null;
  if (p.injury && (typeof p.injury !== 'object' || Array.isArray(p.injury))) p.injury = null;
  if (p.injury) { p.injury.days = Math.max(0, Number(p.injury.days) || 0); if (!p.injury.days) p.injury = null; }
  p.money = Number(p.money); if (!Number.isFinite(p.money)) p.money = 0;
  p.energy = clamp(Number(p.energy) || 100, 0, 100);
  p.form = clamp(Number(p.form) || 50, 0, 100);
  p.xp = Math.max(0, Number(p.xp) || 0);
  p.attrs ||= {...DEFAULT_ATTRS};
  for (const k of Object.keys(DEFAULT_ATTRS)) {
    const n = Number(p.attrs[k]);
    p.attrs[k] = Number.isFinite(n) ? clamp(n, 1, 100) : DEFAULT_ATTRS[k];
  }
  if (Array.isArray(p.trophyHistory)) {
    for (const t of p.trophyHistory) {
      if (!t || typeof t !== 'object') continue;
      t.tournament = renameTourString(t.tournament);
      t.level = renameTourString(t.level);
    }
  }
  for (const g of state.careerObjectives || []) {
    if (!g || typeof g !== 'object') continue;
    g.label = renameTourString(g.label);
  }
  for (const e of state.events || []) {
    if (e && typeof e === 'object') e.text = renameTourString(e.text);
  }
  for (const rival of Object.values(state.rivalries || {})) {
    if (!rival || typeof rival !== 'object') continue;
    if (Array.isArray(rival.meetings)) {
      for (const m of rival.meetings) {
        if (m && typeof m === 'object') m.tournament = renameTourString(m.tournament);
      }
    }
  }
  for (const m of state.careerMoments || []) {
    if (m && typeof m === 'object' && m.context) m.context = renameTourString(m.context);
  }
}

export function rebuildTournamentCalendar(state) {
  const prev = new Map((state.tournaments || []).map(t => [t.id, t]));
  const activeId = state.activeTournament?.id;
  const activeStatus = activeId ? prev.get(activeId) : null;
  state.tournaments = TOURNAMENTS.map(t => {
    const old = prev.get(t.id);
    // Match by week+level if id changed after rebrand
    const fallback = !old ? [...prev.values()].find(x => x.week === t.week && renameTourString(x.level) === t.level && renameTourString(x.name) === t.name) : null;
    const src = old || fallback;
    return {
      ...t,
      status: src?.status || 'À venir',
      worldMatches: Number(src?.worldMatches) || 0,
      statusSeason: src?.statusSeason ?? state.tournamentStatusSeason ?? state.season
    };
  });
  if (state.activeTournament && activeId) {
    const live = state.tournaments.find(t => t.id === activeId)
      || state.tournaments.find(t => t.week === (activeStatus?.week || state.week) && t.level === renameTourString(activeStatus?.level || ''));
    if (live) {
      state.activeTournament.id = live.id;
      state.liveTournamentId = live.id;
    }
  }
}


export function seasonObjectiveValue(player, id) {
  const stats=player.seasonStats||{played:0,wins:0,titles:0};
  return Number(stats[id]||0);
}

export function settleSeasonObjectives(state) {
  state.seasonObjectives ||= createSeasonObjectives(state.season||1);
  state.financeLedger ||= [];
  for(const goal of state.seasonObjectives.goals||[]) {
    if(!goal.claimed && seasonObjectiveValue(state.player,goal.id)>=goal.target) {
      goal.claimed=true; goal.completed=true; state.player.money=(state.player.money||0)+(goal.reward||0);
      state.financeLedger.unshift({season:state.season,week:state.week,type:'Récompense objectif',amount:goal.reward||0,reason:goal.label});
      state.events ||= []; state.events.unshift({date:`S${state.season} · S${state.week}`,text:`Objectif atteint : ${goal.label}. Récompense de ${goal.reward||0} €.`});
    }
  }
}



/**
 * Noms des recrues : 60 prénoms × 60 noms, soit 3 600 identités, au lieu de numéroter les 900 noms de départ (« Hugo Petit 2 »).
 * Aucun tirage au sort ici : le hasard des matchs et du circuit n'est pas décalé.
 */
const RECRUIT_FIRST = [...FIRST_NAMES, 'Mateus','Diego','Javier','Pablo','Marco','Luca','Matteo','Davide','Jonas','Lukas','Niklas','Emil','Anton','Viktor','Piotr','Tomasz','Marek','Ivan','Andrei','Mihai','Kenji','Haruto','Ren','Daniel','Samuel','Benjamin','Oliver','Harry','Jack','William'];
const RECRUIT_LAST = [...LAST_NAMES, 'Santos','Ferreira','Costa','Almeida','Navarro','Ortega','Vidal','Ricci','Marini','Conti','Weber','Schneider','Hoffmann','Lindberg','Nystrom','Dvorak','Kowalski','Zielinski','Horvat','Petrov','Popescu','Tanaka','Sato','Mori','Walker','Carter','Bennett','Collins','Hughes','Parker'];
export function recruitName(season, n, taken = new Set()) {
  const total = RECRUIT_FIRST.length * RECRUIT_LAST.length;
  for (let k = 0; k < total; k++) {
    const i = ((season * 200 + n + k) * 1049) % total;
    const name = `${RECRUIT_FIRST[i % RECRUIT_FIRST.length]} ${RECRUIT_LAST[Math.floor(i / RECRUIT_FIRST.length)]}`;
    if (!taken.has(name)) return name;
  }
  return null;
}

/** Age AI, drift match attributes, retire veterans, inject newcomers (pool stays 500). */
/** Courbe de niveau du circuit d'origine : #1 = 94, #100 = 76, #250 = 58, #500 = 44 (celle de makeOpponent). */
const naturalLevel = rank => 44 + 50 * Math.pow(Math.max(0, 500 - rank) / 499, 1.8);
const MATURE_AGE = 24;
/**
 * Potentiels des recrues : les places laissées vides dans la courbe d'origine, de la plus haute à la plus basse.
 * Aucun hasard, et rien du joueur : seuls comptent les adversaires restés en activité.
 */
function vacantPotentials(keep, count) {
  const have = keep.map(o => Number(o.career?.potential) || Math.max(Number(o.level) || 44, Number(o.career?.peakLevel) || 44)).sort((a, b) => b - a);
  const vacant = [];
  for (let rank = 1, i = 0; rank <= 500 && vacant.length < count; rank++) {
    if (have[i] !== undefined && have[i] >= naturalLevel(rank) - 1) i++;
    else vacant.push(naturalLevel(rank));
  }
  while (vacant.length < count) vacant.push(naturalLevel(500));
  return vacant;
}
export function refreshOpponentPoolForNewSeason(state) {
  const opponents = state.opponents || [];
  for (const o of opponents) {
    o.age = (Number(o.age) || 20) + 1;
    o.career ||= { peakLevel: o.level || 50, seasons: 1 };
    o.career.seasons = (o.career.seasons || 1) + 1;
    if ((o.ranking || 9999) <= 10) { o.career.topTen = (o.career.topTen || 0) + 1; o.career.best = Math.min(o.career.best || 9999, o.ranking); }
    const young = o.age < 24, vet = o.age > 31;
    const drift = young ? 0.9 : vet ? -1.1 : 0.15;
    o.attrs ||= {};
    // Recrue : atteint son potentiel à 24 ans, puis suit la même évolution que les autres.
    const growth = Number.isFinite(o.career.potential) && o.age <= MATURE_AGE
      ? Math.max(0, (o.career.potential - skillOf(o.attrs)) / (MATURE_AGE + 1 - o.age)) : drift;
    for (const k of Object.keys(DEFAULT_ATTRS)) {
      const noise = (Math.random() - .5) * 1.2;
      o.attrs[k] = clamp(Number(o.attrs[k] || 45) + growth + noise, 20, 99);
    }
    o.level = clamp(skillOf(o.attrs), 35, 99);
    o.career.peakLevel = Math.max(o.career.peakLevel || 50, o.level);
  }
  const keep = [];
  const retired = [];
  for (const o of opponents) {
    const weakVet = o.age >= 35 || (o.age >= 32 && (o.level || 50) < 58);
    if (weakVet && Math.random() < (o.age >= 36 ? 0.85 : 0.45)) retired.push(o);
    else keep.push(o);
  }
  // Grands joueurs : ceux qui ont fini au moins une saison dans le Top 10. Aucun hasard, aucun effet sur le circuit.
  const leaving = retired.filter(o => o.career.topTen).sort((a, b) => a.career.best - b.career.best || b.career.topTen - a.career.topTen);
  if (leaving.length) state.legends = [...leaving.map(o => ({name: o.name, age: o.age - 1, season: state.season - 1, best: o.career.best, topTen: o.career.topTen, titles: o.career.titles || 0})), ...(state.legends || [])].slice(0, 60);
  let nextIdx = 0;
  const usedNames = new Set(keep.map(o => o.name));
  // Jamais le nom d'un joueur en activité, du joueur lui-même ou d'un ancien rival.
  const takenNames = new Set([...usedNames, `${state.player?.firstName} ${state.player?.lastName}`, ...Object.values(state.rivalries || {}).map(r => r?.name)]);
  const kept = keep.length, potentials = vacantPotentials(keep, Math.max(0, 500 - kept));
  while (keep.length < 500) {
    let neo;
    do {
      neo = makeOpponent(500 + state.season * 1000 + nextIdx);
      nextIdx++;
      neo.age = 17 + (nextIdx % 5);
      neo.ranking = 500;
      neo.pointHistory = defendingPointHistory(pointsAtRank(400 + (nextIdx % 80)), state.dayIndex || 0);
      neo.points = rankingPoints(neo, state.dayIndex || 0);
      neo.racePointHistory = [];
    } while (usedNames.has(neo.name) && nextIdx < 5000);
    usedNames.add(neo.name);
    neo.name = recruitName(Number(state.season) || 1, nextIdx, takenNames) || neo.name;
    takenNames.add(neo.name);
    // Arrive entre 17 et 21 ans sous son potentiel : 2,6 points de niveau par année restant avant sa maturité.
    const potential = potentials[keep.length - kept];
    const shift = Math.max(40, potential - 2.6 * (MATURE_AGE - neo.age)) - skillOf(neo.attrs);
    for (const k of Object.keys(neo.attrs)) neo.attrs[k] = clamp(neo.attrs[k] + shift, 20, 99);
    neo.level = clamp(skillOf(neo.attrs), 35, 99);
    neo.career = { peakLevel: neo.level, seasons: 1, potential };
    neo.id = `opp-s${state.season}-n${nextIdx}`;
    keep.push(neo);
  }
  state.opponents = keep.slice(0, 500);
  if (retired.length) {
    state.events ||= [];
    state.events.unshift({ date: `Saison ${state.season}`, text: `${retired.length} joueur${retired.length>1?'s':''} quitte${retired.length>1?'nt':''} le circuit. ${retired.length} jeune${retired.length>1?'s':''} prospect${retired.length>1?'s':''} arrive${retired.length>1?'nt':''}.` });
  }
}

/**
 * Place occupée par le joueur dans un tournoi de la saison : 0 champion, 1 finaliste, 2 demi-finaliste, 4 quart...
 * rivalId : l'adversaire de son dernier match. null s'il n'a pas joué le tableau principal.
 */
function playerPlace(state, ev) {
  const run = state.playerRun;
  if (run?.id === ev.id && run.season === state.season && Number.isInteger(run.place)) return run;
  if ((ev.statusSeason ?? state.season) !== state.season) return null;
  // Tournoi terminé avant que cette place soit enregistrée : seuls le titre et la finale se lisent dans son statut.
  return ev.status === 'Champion' ? {place: 0} : /^Éliminé · finale/.test(ev.status || '') ? {place: 1} : null;
}
/** Note la place du joueur à la sortie du tableau principal (round : joueurs en lice à son dernier match). */
export function recordPlayerRun(state, ev, {won = false, round = 0, rivalId = null} = {}) {
  state.playerRun = won || round > 0 ? {id: ev.id, season: state.season, week: state.week, place: won ? 0 : Math.max(1, Math.floor(nextRound(round))), rivalId} : null;
}

/**
 * Points, énergie et forme d'un tournoi simulé. Une place prise par le joueur n'est donnée à aucun adversaire,
 * et celui qui l'a battu finit devant lui : en finale, il est donc le champion.
 */
function awardWorldEvent(state, ev, field, dayIndex) {
  // Finishing shares ≈ real tour; scale ~1.0 so #1 lands near 8k–12k.
  const SHARES = [1,.6,.36,.36,.18,.18,.18,.18,.09,.09,.09,.09,.045,.045,.045,.045,.025,.025,.025,.025,.025,.025,.025,.025,.015,.015,.015,.015,.015,.015,.015,.015,.01,.01,.01,.01,.01,.01,.01,.01,.008,.008,.008,.008,.008,.008,.008,.008,.006,.006,.006,.006,.006,.006,.006,.006,.005,.005,.005,.005,.005,.005,.005,.005];
  const results = [], run = playerPlace(state, ev), won = run?.place === 0;
  let ordered = field;
  if (run) {
    const rival = state.opponents.find(o => o.id === run.rivalId), best = won ? 0 : run.place - 1, at = ordered.indexOf(rival);
    ordered = [...ordered];
    if (rival && (at < 0 || at > best)) { if (at > 0) ordered.splice(at, 1); ordered.splice(best, 0, rival); }
    ordered = ordered.slice(0, (ev.drawSize || 32) - 1);
  }
  for (let i = 0; i < ordered.length; i++) {
    const who = ordered[i], place = i + (run && i >= run.place ? 1 : 0);
    const share = SHARES[place] ?? 0.004;
    const basePts = Number(ev.points);
    if (!Number.isFinite(basePts) || basePts <= 0) continue; // team events: no Race points
    // Renew mid/bottom pack so 52-week expiry does not collapse AI below #100.
    // Tuned so ~#100 stays ~250–300 pts and ~#250 ~120–150 with weekly play.
    const tierMul = basePts <= 25 ? 1.55 : basePts <= 100 ? 1.85 : basePts <= 250 ? 1.2 : 1.0;
    // Nouvelles règles : les adversaires sont payés avec le même barème que le joueur.
    const table = rules.circuitPoints && rules.points?.[ev.level], out = table && Object.keys(table).map(Number).sort((x, y) => x - y);
    const award = table ? table[out.find(k => k > place) ?? out.at(-1)] : Math.max(1, Math.round(basePts * share * tierMul));
    // Comme pour le joueur : le résultat de la même semaine un an plus tôt est remplacé, jamais cumulé.
    who.pointHistory = (who.pointHistory || []).filter(x => Math.floor(x.dayIndex / 7) !== Math.floor(dayIndex / 7) - 52);
    who.pointHistory.push({ dayIndex: dayIndex, points: award });
    who.racePointHistory ||= []; who.racePointHistory.push({ dayIndex: dayIndex, points: award });
    who.points = rankingPoints(who, dayIndex);
    who.wins = (who.wins || 0) + (place === 0 ? 1 : 0);
    if (place === 0) { who.career ||= { peakLevel: who.level || 50, seasons: 1 }; who.career.titles = (who.career.titles || 0) + 1; }
    who.losses = (who.losses || 0) + (place > 0 ? 1 : 0);
    who.energy = clamp((who.energy ?? 80) - (8 + Math.min(10, Math.round(ordered.length / 8))), 0, 100);
    who.form = clamp((who.form ?? 50) + (place === 0 ? 1.5 : place < 4 ? 0.4 : -0.6), 20, 100);
    who.matchesThisWeek = (who.matchesThisWeek || 0) + 1;
    if (i === 0) {
      const me = `${state.player.firstName} ${state.player.lastName}`, loser = won ? who.name : run?.place === 1 ? me : ordered[1]?.name;
      if (loser) results.push({ event: ev.name, winner: won ? me : who.name, loser, points: won ? racePointsForFinish(ev, {won: true}) : award, level: ev.level });
    }
  }
  return results;
}

/** Adversaires affrontés par le joueur cette semaine-là : ils ne peuvent pas avoir joué un autre tournoi. */
function metThisWeek(state, season, week) {
  const names = new Set((state.player?.history || []).filter(h => h.season === season && h.week === week).map(h => h.opponent));
  return names.size ? (state.opponents || []).filter(o => names.has(o.name)).map(o => o.id) : [];
}
/** Semaine calculée alors que le joueur pouvait encore s'inscrire : versée à la fin de son tournoi, ou le lendemain. */
function settleHeldWeek(state) {
  const held = state.pendingWeek;
  if (!held) return;
  state.pendingWeek = null;
  const season = Math.floor(held.dayIndex / 364) + 1, week = Math.floor((held.dayIndex % 364) / 7) + 1, run = state.playerRun, results = [];
  const met = new Set([...metThisWeek(state, season, week), run?.season === season && run.week === week ? run.rivalId : null]);
  for (const {id, order} of held.events) {
    const ev = (state.tournaments || []).find(t => t.id === id);
    const field = order.map(o => (state.opponents || []).find(x => x.id === o)).filter(o => o && (id === run?.id || !met.has(o.id)));
    if (ev && field.length) results.push(...awardWorldEvent(state, ev, field, held.dayIndex));
  }
  for (const o of state.opponents || []) o.matchesThisWeek = 0;
  state.worldResults = [...(state.worldResults || []), ...results];
  rankPlayers(state.player, state.opponents, state.dayIndex);
}

/** Verse les résultats du circuit restés en attente parce que le joueur disputait encore le tournoi. */
export function settleWorldEvent(state) {
  settleHeldWeek(state);
  const held = state.pendingWorldEvent;
  if (!held) return;
  state.pendingWorldEvent = null;
  const ev = (state.tournaments || []).find(t => t.id === held.id);
  const ordered = (held.order || []).map(id => (state.opponents || []).find(o => o.id === id)).filter(Boolean);
  if (!ev || !ordered.length) return;
  const [result] = awardWorldEvent(state, ev, ordered, held.dayIndex);
  for (const o of ordered) o.matchesThisWeek = 0;
  if (result) state.worldResults = [...(state.worldResults || []), result];
  rankPlayers(state.player, state.opponents, state.dayIndex);
}

/** hold : le joueur s'arrête ce jour-là et peut encore s'inscrire ; les résultats de la semaine attendent donc son choix. */
const PHYSICAL = ['speed','agility','endurance','power','acceleration','explosiveness','durability','recovery'];
/** Déclin annuel : physique dès 30 ans (1 à 3 points), technique et mental dès 34 ans (1 point). Jamais sous 20. */
function ageAttributes(player) {
  const { age, attrs } = player, physical = age >= 30 ? Math.min(3, 1 + Math.floor((age - 30) / 3)) : 0, rest = age >= 34 ? 1 : 0;
  for (const key in attrs) { const loss = PHYSICAL.includes(key) ? physical : rest; if (loss) attrs[key] = Math.max(Math.min(20, attrs[key]), attrs[key] - loss); }
}
export function advanceWorldDay(state, {hold = false} = {}) {
  settleWorldEvent(state);
  state.dayIndex ??= 0;
  state.dayOfYear ??= ((state.dayIndex % 365) + 1);
  state.lastSimulatedDay ??= state.dayIndex;
  // Chaque appel représente une nouvelle date; lastSimulatedDay sert de trace de contrôle persistée.

  state.dayIndex += 1;
  state.dayOfYear = (state.dayIndex % 364) + 1;
  const nextSeason = Math.floor(state.dayIndex / 364) + 1;
  if (nextSeason > (state.season || 1)) {
    state.seasonArchive ||= [];
    state.seasonArchive.unshift({season:state.season,racePoints:seasonRacePoints(state.player,state.season),ranking:state.player.ranking||9999,points:state.player.points||0,wins:state.player.seasonStats?.wins||0,losses:state.player.seasonStats?.losses||0,titles:state.player.seasonStats?.titles||0,played:state.player.seasonStats?.played||0,money:state.player.money||0,objectives:structuredClone(state.seasonObjectives||null)});
    state.season = nextSeason;
    state.racePoints=0;
    state.player.age = Math.max(0,2027+state.season-1-(Number(state.player.birthYear)||2010));
    state.player.seasonStats={played:0,wins:0,losses:0,titles:0};
    state.seasonObjectives=createSeasonObjectives(state.season,state.player.ranking||9999);
    resetTournamentStatuses(state);
    if (rules.decline) ageAttributes(state.player);
    else state.player.attrs.speed = clamp(state.player.attrs.speed - (state.player.age > 31 ? 1 : 0), 1, 100);
    refreshOpponentPoolForNewSeason(state);
    state.events.unshift({ date: `Saison ${state.season}`, text: `Début de la saison ${state.season}. Nouvelle année sportive.` });
  }
  state.week = Math.ceil(state.dayOfYear / 7);
  state.player.injury ??= null; state.player.fatigueLoad ??= 0; state.player.rankingHistory ||= [];
  state.player.fatigueLoad = clamp(state.player.fatigueLoad * .94 + Math.max(0, 70-state.player.energy)*.08, 0, 100);
  if (!state.player.injury && state.player.fatigueLoad > 82 && Math.random() < .07) { state.player.injury = {type:'Surcharge musculaire',days:2+Math.floor(Math.random()*5),severity:'Légère'}; state.events.unshift({date:`S${state.season} · S${state.week}`,text:'Blessure légère : surcharge musculaire. Repos conseillé.'}); }
  if (state.player.injury) { state.player.injury.days--; if(state.player.injury.days<=0) state.player.injury=null; }
  const cycle = Math.sin((state.dayIndex/35)+(state.player.attrs.mental/20));
  state.player.form = clamp(state.player.form + cycle*.32 + (state.player.energy<35?-.45:rules.form?0:.05), 10, 95);

  // Récupération quotidienne et légère variation de forme de tous les joueurs.
  for (const o of state.opponents) {
    o.points ??= Math.max(0,12000-(o.ranking || 1500)*7);
    o.energy = clamp((o.energy ?? 75) + 2.8 + (o.attrs?.recovery || 40) / 42, 0, 100);
    o.form = rules.form ? clamp((o.form ?? 50) + (50 - (o.form ?? 50)) * .02 + (Math.random() - .5) * 2.4, 25, 95)
      : clamp((o.form ?? 50) + (o.energy > 75 ? 0.25 : -0.15), 25, 95);
  }
  state.player.energy = clamp(state.player.energy + 3.2 + (state.player.attrs.recovery || 40) / 38, 0, 100);
  if (rules.mental) {
    state.player.stress = clamp((state.player.stress ?? 20) + (20 - (state.player.stress ?? 20)) * .06, 0, 100);
    state.player.confidence = clamp((state.player.confidence ?? 50) + (50 - (state.player.confidence ?? 50)) * .04, 10, 95);
  }
  state.player.form = rules.form ? clamp(state.player.form + (50 - state.player.form) * .02, 10, 95)
    : clamp(state.player.form + (state.player.energy > 70 ? 0.2 : -0.1), 10, 95);

  const week = state.week;
  // Simulate the full weekly circuit once per week (all tiers), not only the first Futures event.
  const results = [];
  let event = null;
  if (state.dayOfYear % 7 === 0) {
    const weekEvents = (state.tournaments || [])
      .filter(t => t.week === week && Number(t.points) > 0)
      .sort((a, b) => (b.points || 0) - (a.points || 0) || String(a.id).localeCompare(String(b.id)));
    const played = new Set();
    // Une semaine, un seul tournoi : les adversaires encore face au joueur, et son dernier vainqueur, ne jouent pas ailleurs.
    const playing = state.lastTournamentWeek === week && state.lastTournamentSeason === state.season, held = [];
    const mine = playing ? state.activeTournament : null;
    const own = mine?.id ?? (state.playerRun?.season === state.season ? state.playerRun.id : null);
    const busy = new Set(playing ? [...(mine?.draw?.bracket || []).flatMap(m => m.players), mine ? null : state.playerRun?.rivalId, ...metThisWeek(state, state.season, week)] : []);
    const seed = state.dayIndex * 7919 + week * 104729;
    const random = (n) => { const x = Math.sin(seed + n * 127.1) * 43758.5453; return x - Math.floor(x); };
    for (const ev of weekEvents) {
      event = event || ev;
      const maxRank = ev.maxRank ?? 9999;
      const elite = (ev.points || 0) >= 500 || ev.category === 'finals';
      // WTT Finals : les huit premiers de la Race. Le joueur qualifié compte s'il dispute l'épreuve, sinon le suivant le remplace.
      const entered = state.activeTournament?.id === ev.id || (!!ev.status && ev.status !== 'À venir');
      const finalists = ev.category === 'finals'
        ? new Set(raceLeaderboard(state.player, state.opponents, state.season).filter(x => !x.player || entered).slice(0, 8).map(x => x.id)) : null;
      const pool = state.opponents
        .filter(o => !played.has(o.id) && (ev.id === own || !busy.has(o.id)) && (finalists ? finalists.has(o.id) : (o.ranking || 9999) <= maxRank) && (o.energy ?? 100) >= 14)
        .sort((a, b) => {
          if (elite) {
            const ra = (a.ranking || 999) + random(Number(String(a.id).replace(/\D/g, '')) || 1) * 18;
            const rb = (b.ranking || 999) + random(Number(String(b.id).replace(/\D/g, '')) || 2) * 18;
            return ra - rb;
          }
          // Lower tiers: prefer mid/bottom pack so the full 500 stay active.
          const pa = (a.points || 0) + (a.matchesThisWeek || 0) * 40 + random(Number(String(a.id).replace(/\D/g, '')) || 3) * 30;
          const pb = (b.points || 0) + (b.matchesThisWeek || 0) * 40 + random(Number(String(b.id).replace(/\D/g, '')) || 4) * 30;
          return pa - pb || (b.ranking || 999) - (a.ranking || 999);
        });
      const fieldSize = Math.min(pool.length, ev.category === 'finals' ? 8 : (ev.drawSize || 32));
      if (fieldSize < 2) continue;
      const field = pool.slice(0, fieldSize);
      field.forEach(o => played.add(o.id));
      // Order by strength + noise → finishing positions.
      const ordered = [...field].sort((a, b) => {
        const sa = (a.level || 45) * .7 + (a.form || 50) * .2 + (a.energy || 50) * .1 + random(Number(String(a.id).replace(/\D/g, '')) || 3) * 12;
        const sb = (b.level || 45) * .7 + (b.form || 50) * .2 + (b.energy || 50) * .1 + random(Number(String(b.id).replace(/\D/g, '')) || 4) * 12;
        return sb - sa;
      });
      // Tournoi que le joueur dispute encore : résultats du circuit en attente jusqu'à sa sortie (settleWorldEvent).
      if (state.activeTournament?.id === ev.id && state.lastTournamentWeek === week && state.lastTournamentSeason === state.season)
        state.pendingWorldEvent = { id: ev.id, dayIndex: state.dayIndex, order: ordered.map(o => o.id) };
      else if (hold && !playing) held.push({id: ev.id, order: ordered.map(o => o.id)});
      else results.push(...awardWorldEvent(state, ev, ordered, state.dayIndex));
      ev.worldMatches = (ev.worldMatches || 0) + 1;
    }
    if (held.length) state.pendingWeek = {dayIndex: state.dayIndex, events: held};
    for (const o of state.opponents) o.matchesThisWeek = 0;
  }
  for (const entity of [state.player, ...state.opponents]) {
    if(Array.isArray(entity.racePointHistory)) entity.racePointHistory=entity.racePointHistory.filter(x=>x.dayIndex>=state.dayIndex-364);
    if (Array.isArray(entity.pointHistory)) { entity.pointHistory = entity.pointHistory.filter(x => x.dayIndex >= state.dayIndex - 364); entity.points = rankingPoints(entity, state.dayIndex); }
  }
  // Soft-renew AI mid/bottom pack toward their natural defending curve (stable id index),
  // so 52-week expiry cannot flatten #100–#450 into a point pancake.
  // Recrues (opp-s4-n6) : leur place se lit dans leur niveau, jamais dans les chiffres de leur identifiant.
  const byLevel = new Map([...(state.opponents || [])].sort((a, b) => (b.level || 0) - (a.level || 0)).map((o, i) => [o.id, i]));
  const waiting = new Set((state.pendingWeek?.events || []).flatMap(e => e.order)); // leurs points arrivent : pas de soutien avant
  for (const o of state.opponents || []) {
    if (waiting.has(o.id)) continue;
    const idx = /^opp-s\d/.test(o.id) ? byLevel.get(o.id) : Number(String(o.id || '').replace(/\D/g, ''));
    if (!Number.isFinite(idx) || idx < 39 || idx > 499) continue;
    const target = pointsAtRank(idx + 1);
    const cur = rankingPoints(o, state.dayIndex);
    // Dense #40–#160: Futures-only stays outside top 50. #160–#300 holds mid #250–350 band.
    // Thin #360+ so early wins move rank; light mid fill so Y2 does not pancake.
    const floorMul = idx < 160 ? 0.92 : idx < 280 ? 0.84 : idx < 380 ? 0.72 : 0.5;
    const fillMul = idx < 160 ? 0.96 : idx < 280 ? 0.9 : idx < 380 ? 0.8 : 0.58;
    if (cur >= target * floorMul) continue;
    const add = Math.min(Math.round(target * (idx < 160 ? 0.055 : idx < 280 ? 0.045 : idx < 380 ? 0.035 : 0.02)), Math.max(1, Math.round(target * fillMul - cur)));
    o.pointHistory ||= [];
    // 19 meilleurs résultats : le soutien remplace le 19e, pour garder la même hausse du total.
    const last = rules.best ? ([...o.pointHistory].map(e => Number(e.points) || 0).sort((a, b) => b - a)[rules.best - 1] || 0) : 0;
    o.pointHistory.push({ dayIndex: state.dayIndex, points: add + last });
    o.racePointHistory ||= []; o.racePointHistory.push({ dayIndex: state.dayIndex, points: add + last }); // mêmes points à la Race
    o.points = rankingPoints(o, state.dayIndex);
  }
  rankPlayers(state.player, state.opponents, state.dayIndex);
  if (state.dayOfYear % 7 === 0) { state.player.rankingHistory ||= []; state.player.rankingHistory.push({dayIndex:state.dayIndex,week:state.week,season:state.season,ranking:state.player.ranking,points:state.player.points}); state.player.rankingHistory=state.player.rankingHistory.slice(-156); for(const o of state.opponents){ if (Array.isArray(o.rankingHistory) && o.rankingHistory.length>2) o.rankingHistory=o.rankingHistory.slice(-2); } }
  state.worldResults = results;
  state.lastSimulatedDay = state.dayIndex;
  const date = new Date(Date.UTC(2027 + state.season - 1, 0, state.dayOfYear));
  const dateText = `S${state.season} · S${state.week}`;
  if (results.length) {
    const upset = results.find(r => state.opponents.find(o=>o.name===r.winner)?.ranking > state.opponents.find(o=>o.name===r.loser)?.ranking);
    state.events.unshift({date:dateText,text:`${results.length} tournoi${results.length>1?'s':''} du circuit simulé${results.length>1?'s':''}, dont ${event.name}. ${upset ? `Surprise : ${upset.winner} élimine ${upset.loser}.` : `${results[0].winner} bat ${results[0].loser}.`}`});
  }
  state.events = state.events.slice(0,100);
  return { advanced: true, results, event: event?.name || null, date: dateText };
}

/** Ce que l'agent ajoute à chaque paiement du sponsor ; rien s'il est suspendu. */
export const agentBonus = p => { const agent = p?.staff?.agent; return agent && !agent.suspended && p.sponsorContract ? Math.round((p.sponsorContract.weekly || 0) * (agent.rating || 2) * .1) : 0; };
/** Pay sponsor once when due — shared by advanceWorldWeek and rest day week-crossings. */
export function processSponsorPayment(state, ledgerWeek = state.week) {
  const ledgerSeason = ledgerWeek > state.week ? state.season - 1 : state.season; // semaine 52 payée en semaine 1
  const p = state.player;
  if (!p?.sponsorContract?.weekly) return false;
  if ((p.sponsorContract.remainingWeeks ?? 1) <= 0) return false;
  if (state.dayIndex < (p.sponsorContract.nextPaymentDayIndex ?? state.dayIndex + 7)) return false;
  const payment = p.sponsorContract.weekly + agentBonus(p);
  p.money += payment;
  p.sponsorContract.remainingWeeks = Math.max(0, (p.sponsorContract.remainingWeeks ?? 1) - 1);
  p.sponsorContract.nextPaymentDayIndex = (p.sponsorContract.nextPaymentDayIndex ?? state.dayIndex) + 7;
  state.financeLedger ||= [];
  state.financeLedger.unshift({ season: ledgerSeason, week: ledgerWeek, type: 'Paiement sponsor hebdomadaire', amount: payment, reason: p.sponsorContract.name });
  if (p.sponsorContract.remainingWeeks === 0) {
    state.events ||= [];
    state.events.unshift({ date: `S${ledgerSeason} · S${ledgerWeek}`, text: `Fin du contrat sponsor ${p.sponsorContract.name}. Vous pouvez négocier un renouvellement.` });
  }
  return true;
}

// Le joueur fait avancer sa carrière par blocs d'une semaine ; la simulation interne conserve les journées pour les points WTT et la fatigue.
export function advanceWorldWeek(state) {
  const startWeek = state.week || 1;
  const startSeason = state.season || 1; // la semaine 52 se termine dans la saison suivante
  const results = [];
  for (let i = 0; i < 7; i++) {
    const result = advanceWorldDay(state);
    if (result?.results?.length) results.push(...result.results);
  }
  const surprise = closeWeek(state, startWeek, startSeason);
  return {advanced:true,startWeek,week:state.week,days:7,results,surprise};
}
/** Fin d'une semaine, que le joueur l'ait passée d'un coup ou en se reposant : circuit, sponsor, imprévu et historique. Rend l'imprévu. */
export function closeWeek(state, startWeek, startSeason) {
  const p = state.player;
  state.rivalries ||= {}; state.financeLedger ||= []; state.seasonArchive ||= [];
  state.weeklyHistory ||= []; state.randomEvents ||= [];
  state.travel ||= { lastCountry: p.country || 'France', consecutiveWeeksAway: 0 };
  // Progression lente et individuelle du circuit, avec un léger déclin possible chez les vétérans.
  for (const o of state.opponents || []) {
    o.career ||= { peakLevel: o.level || 50, seasons: 1 };
    const ageTrend = o.age > 31 ? -.025 : o.age < 23 ? .018 : .002;
    const resultTrend = clamp(((o.wins || 0) - (o.losses || 0)) * .0003, -.025, .025);
    o.level = clamp((o.level || 50) + ageTrend + resultTrend + (Math.random() - .5) * .025, 35, 99);
    o.form = clamp((o.form || 50) + (Math.random() - .5) * 2, 15, 95);
    o.energy = clamp((o.energy ?? 80) + 2 - (o.matchesThisWeek || 0) * 2.2, 30, 100);
    o.matchesThisWeek = 0; o.career.peakLevel = Math.max(o.career.peakLevel, o.level);
  }
  // Les salaires du staff sont prélevés uniquement par processStaffContracts (app.js).
  const sponsored = p.sponsorContract && (p.sponsorContract.remainingWeeks ?? 1) > 0; // contrat encore en cours cette semaine
  processSponsorPayment(state, startWeek);
  // Déplacement international uniquement si un tournoi est réellement actif.
  if (state.activeTournament?.country && state.activeTournament.country !== state.travel.lastCountry) {
    const cost = 180 + Math.min(420, Math.round((state.activeTournament.travelDistance || 1) * 35));
    p.money -= cost; state.financeLedger.unshift({season:startSeason,week:startWeek,type:'Déplacement',amount:-cost,reason:`Voyage vers ${state.activeTournament.country}`});
    state.travel.lastCountry = state.activeTournament.country; state.travel.consecutiveWeeksAway++;
  }
  // Imprévus : un seul événement au maximum, en moyenne toutes les 7 à 10 semaines.
  // Trois semaines de calme minimum évitent l'effet de notifications permanentes.
  // Semaines numérotées de 1 à 52 : l'écart se calcule en boucle, sinon un imprévu bloque les suivants dès le changement de saison.
  const until = Number(state.eventCooldownUntil) || 0;
  const weeksLeft = until ? (((until - startWeek) % 52) + 52) % 52 : 0;
  const cooldown = weeksLeft < 3 ? weeksLeft : 0;
  const roll = Math.random(); let surprise = null;
  if (cooldown === 0 && roll < .12) {
    const eventRoll = Math.random();
    if (eventRoll < .18 && !p.injury) {
      surprise={type:'Alerte physique',text:'Une petite gêne est signalée. Une séance légère ou du repos est conseillé.',choice:'repos'};
      p.energy=clamp(p.energy-4,0,100); p.fatigueLoad=clamp((p.fatigueLoad||0)+3,0,100);
    } else if (eventRoll < .36) {
      surprise={type:'Invitation',text:'Un organisateur propose une wild card pour un tournoi de niveau proche. Vous pourrez l’accepter depuis le calendrier.',choice:'invitation'};
      state.invitationAvailable=true; state.invitationTournamentId=null; state.invitationUntilWeek=absoluteWeek(state)+WILD_CARD_WEEKS;
    } else if (eventRoll < .53) {
      surprise={type:'Semaine difficile',text:'La confiance baisse légèrement, sans pénalité durable.',choice:'form'};
      p.form=clamp(p.form-2,10,95); p.confidence=clamp((p.confidence||50)-1,10,95);
    } else if (eventRoll < .70) {
      surprise={type:'Prime partenaire',text:'Un partenaire local accorde une prime ponctuelle de 150 €.',choice:'bonus'};
      p.money=(p.money||0)+150; state.financeLedger.unshift({season:startSeason,week:startWeek,type:'Prime',amount:150,reason:'Partenaire local'});
    } else if (eventRoll < .86) {
      surprise={type:'Contretemps de voyage',text:'Un léger retard de transport fatigue un peu le joueur, sans annuler le tournoi.',choice:'travel'};
      p.energy=clamp(p.energy-3,0,100);
    } else if (sponsored) {
      surprise={type:'Visibilité sponsor',text:'Une bonne exposition médiatique déclenche un bonus de 100 €.',choice:'sponsor'};
      p.money=(p.money||0)+100; state.financeLedger.unshift({season:startSeason,week:startWeek,type:'Bonus sponsor',amount:100,reason:p.sponsorContract.name});
    }
    if (surprise) state.eventCooldownUntil = startWeek + 3;
  }
  if (surprise) {
    const item={...surprise,season:startSeason,week:startWeek}; state.randomEvents.unshift(item); state.randomEvents=state.randomEvents.slice(0,40);
    state.events ||= []; state.events.unshift({date:`S${startSeason} · S${startWeek}`,text:`Imprévu — ${surprise.type} : ${surprise.text}`});
  }
  // Objectifs saisonniers et de carrière persistants.
  state.seasonObjectives ||= createSeasonObjectives(state.season||1);
  state.careerObjectives ||= [{id:'top100',label:'Atteindre le top 100',done:false},{id:'challenger',label:'Remporter un Contender',done:false},{id:'top10',label:'Atteindre le top 10',done:false},{id:'slam',label:'Remporter un Majeur',done:false}];
  // La saison de la semaine terminée, même si la suivante vient de commencer.
  state.weeklyHistory.unshift({season:startSeason,week:startWeek,ranking:p.ranking||9999,points:p.points||0,money:p.money||0,energy:p.energy||0,form:p.form||0,event:surprise?.type||null});
  state.weeklyHistory=state.weeklyHistory.slice(0,520);
  state.events=(state.events||[]).slice(0,100); state.financeLedger=(state.financeLedger||[]).slice(0,200);
  return surprise;
}
