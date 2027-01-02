import {readFileSync} from 'node:fs';

/**
 * Verrou du moteur : liste FERMÉE des écarts autorisés du lot 1 par rapport à la référence V10.5.3
 * (tests/fixtures/engine-logic-v1053.stripped.js, inchangée). Tout autre caractère modifié dans
 * engine.js fait échouer les tests « engine game logic untouched ».
 * Chaque entrée : [bug, code actuel, code de référence]. Le code actuel doit apparaître exactement une fois.
 */
export const LOT1 = [
  ["B04",
    "  // Semaines numérotées de 1 à 52 : l'écart se calcule en boucle, sinon un imprévu bloque les suivants dès le changement de saison.\n  const until = Number(state.eventCooldownUntil) || 0;\n  const weeksLeft = until ? (((until - startWeek) % 52) + 52) % 52 : 0;\n  const cooldown = weeksLeft < 3 ? weeksLeft : 0;\n",
    "  const cooldown = Math.max(0, (state.eventCooldownUntil || 0) - startWeek);\n"],
  ["B06",
    "  // Le résultat de la même semaine un an plus tôt est remplacé, jamais cumulé ; sans nouveau résultat il expire normalement après 364 jours.\n  const week = Math.floor(dayIndex / 7);\n  player.pointHistory = player.pointHistory.filter(x => Math.floor(x.dayIndex / 7) !== week - 52);\n  player.pointHistory.push({dayIndex, points: award});\n  player.racePointHistory.push",
    "  player.pointHistory.push({dayIndex, points: award});\n  player.racePointHistory.push"],
  ["B15",
    "  // Surface officielle du tournoi (calendrier) ; à défaut, celle du match.\n  const surface = tournament?.surface || match.surface;\n",
    "  const surface = match.surface==='indoor'?'hard':match.surface;\n"],
  ["B19",
    "export function processSponsorPayment(state, ledgerWeek = state.week) {\n  const ledgerSeason = ledgerWeek > state.week ? state.season - 1 : state.season; // semaine 52 payée en semaine 1\n",
    "export function processSponsorPayment(state, ledgerWeek = state.week) {\n"],
  ["B19",
    "state.financeLedger.unshift({ season: ledgerSeason, week: ledgerWeek, type: 'Paiement sponsor hebdomadaire'",
    "state.financeLedger.unshift({ season: state.season, week: ledgerWeek, type: 'Paiement sponsor hebdomadaire'"],
  ["B19",
    "state.events.unshift({ date: `S${ledgerSeason} · S${ledgerWeek}`, text: `Fin du contrat sponsor",
    "state.events.unshift({ date: `S${state.season} · S${ledgerWeek}`, text: `Fin du contrat sponsor"],
  ["B19",
    "  const startSeason = state.season || 1; // la semaine 52 se termine dans la saison suivante\n  state._weekStartSeason = startSeason;\n",
    "  state._weekStartSeason = state.season || 1;\n"],
  ["B19",
    "state.financeLedger.unshift({season:startSeason,week:startWeek,type:'Déplacement'",
    "state.financeLedger.unshift({season:state.season,week:startWeek,type:'Déplacement'"],
  ["B19",
    "state.financeLedger.unshift({season:startSeason,week:startWeek,type:'Prime'",
    "state.financeLedger.unshift({season:state.season,week:startWeek,type:'Prime'"],
  ["B19",
    "state.financeLedger.unshift({season:startSeason,week:startWeek,type:'Bonus sponsor'",
    "state.financeLedger.unshift({season:state.season,week:startWeek,type:'Bonus sponsor'"],
  ["B19",
    "const item={...surprise,season:startSeason,week:startWeek}",
    "const item={...surprise,season:state.season,week:startWeek}"],
  ["B19",
    "state.events.unshift({date:`S${startSeason} · S${startWeek}`,text:`Imprévu",
    "state.events.unshift({date:`S${state.season} · S${startWeek}`,text:`Imprévu"],
  ["B20",
    "text:`${results.length} tournoi${results.length>1?'s':''} du circuit simulé${results.length>1?'s':''}, dont ${event.name}. ",
    "text:`${results.length} matchs simulés à ${event.name}. "],
  ["B21",
    "prospect${retired.length>1?'s':''} arrive",
    "prospère${retired.length>1?'nt':''} arrive"],
];

/**
 * Lot 2 : même principe, écarts inscrits dans l'ordre où ils ont été appliqués, défaits dans l'ordre inverse.
 * Les anciennes références (fixture V10.5.3, progression de carrière) restent ainsi vérifiées à l'identique.
 */
export const LOT2 = [
  ["B01",
    "/** Joueurs en lice après une victoire. À 48 et 96, un tiers du tableau (les têtes de série) est exempté de 1er tour. */\nexport const nextRound = round => round === 48 ? 32 : round === 96 ? 64 : round / 2;\n/** Round label from remaining draw size and actual drawSize (32/64/128). */\n",
    "/** Round label from remaining draw size and actual drawSize (32/64/128). */\n"],
  ["B01",
    "while(size>n && size>16){ size=nextRound(size); round++; }",
    "while(size>n && size>16){ size/=2; round++; }"],
  ["B01",
    "  const lvl = String(tournament?.level || '');\n  // Contender (48 joueurs) : 1er tour 10 %, 2e tour 12 % — un tour de plus rapporte toujours davantage.\n  const early = /Contender/.test(lvl) ? {48:.1,32:.12}[rawRound] : null;\n  let pts = Math.max(0, Math.round(base * (early ?? multiplier)));\n  // Futures ~1.15× (titles ≈17/29). Contender ~2.15× so climbing tiers beats Futures-only.\n",
    "  let pts = Math.max(0, Math.round(base * multiplier));\n  // Futures ~1.15× (titles ≈17/29). Contender ~2.15× so climbing tiers beats Futures-only.\n  const lvl = String(tournament?.level || '');\n"],
  ["B01",
    "  const round = Math.max(1, Number(roundReached) || 32);\n  // Tableaux de 48 et 96 : primes d'avant la correction des tours, en attendant la validation économique.\n  if ([48,96].includes(tournament?.drawSize) && !(win && round <= 2)) return Math.round(pool * (win ? 0.004 : 0.0025));\n  // Loss payout",
    "  const round = Math.max(1, Number(roundReached) || 32);\n  // Loss payout"],
  ["B01",
    "  let slots = new Array(size);\n  const take = offset",
    "  const slots = new Array(size);\n  const take = offset"],
  ["B01",
    "  // 48 et 96 : grille de 64 et 128 dont une case sur quatre reste vide (exemption de la tête de série voisine).\n  const grid = size === 48 || size === 96 ? size * 4 / 3 : size;\n  let filled = 2;\n  for (let start=2, round=1; start<grid; start*=2, round++)\n    for (let i=start; i<start*2 && i<grid; i++) if (grid === size || i % 4 !== 3) slots[filled++] = take(base + round*1.2);\n",
    "  for (let start=2, round=1; start<size; start*=2, round++)\n    for (let i=start; i<start*2 && i<size; i++) slots[i] = take(base + round*1.2);\n"],
  ["B01",
    "  const nameOf = x => x===player ? `${player.firstName} ${player.lastName}` : x.name;\n  const byes = grid === size ? null : seedByes(slots, player);\n  if (byes) slots = byes.playing;\n  const bracket = [];\n  for (let i=0;i<size;i+=2) {",
    "  const nameOf = x => x===player ? `${player.firstName} ${player.lastName}` : x.name;\n  const bracket = [];\n  for (let i=0;i<size;i+=2) {"],
  ["B01",
    "playerAlive:isDirect||isWildCard,playerRound:0,rounds:[],createdDay:0,...(byes ? {byes:byes.seeds.map(o=>o.id)} : {})};\n}\n\n/**\n * Exemptions de 1er tour : le tiers le mieux classé du tableau attend au tour suivant le vainqueur d'un match.\n * Trois cases par section (un match, une tête de série). Chaque section garde le niveau que le tirage lui donnait :\n * la difficulté de chaque tour reste celle d'avant, pour le joueur (section 0) comme pour ses adversaires suivants.\n */\nfunction seedByes(slots, player) {\n  if (slots.some(x => !x)) return null;\n  const rankOf = x => Number(x.ranking) || 9999;\n  const levelOf = x => x === player ? playerSkillLevel(player) : Number(x.level) || 50;\n  const order = [...slots].sort((a, b) => rankOf(a) - rankOf(b));\n  const free = {seeds: order.slice(0, slots.length / 3), others: order.slice(slots.length / 3)};\n  const nearest = (kind, level) => {\n    const pick = free[kind].reduce((best, x) => Math.abs(levelOf(x) - level) < Math.abs(levelOf(best) - level) ? x : best);\n    free[kind] = free[kind].filter(x => x !== pick);\n    return pick;\n  };\n  const keep = x => { free.others = free.others.filter(o => o !== x); return x; };\n  const seeds = [], playing = [];\n  if (free.seeds.includes(player)) {\n    free.seeds = free.seeds.filter(x => x !== player); seeds.push(player);\n    playing.push(nearest('others', levelOf(slots[2])), nearest('others', levelOf(slots[2])));\n  } else {\n    const [first, second] = [slots[0], slots[1]].map(x => free.others.includes(x) && keep(x));\n    playing.push(first || nearest('others', levelOf(slots[0])), second || nearest('others', levelOf(slots[1])));\n    seeds.push(nearest('seeds', levelOf(slots[2])));\n  }\n  for (let i = 3; i < slots.length; i += 3) {\n    const level = (levelOf(slots[i]) + levelOf(slots[i + 1]) + levelOf(slots[i + 2])) / 3;\n    playing.push(nearest('others', level), nearest('others', level));\n    seeds.push(nearest('seeds', level));\n  }\n  return {seeds, playing};\n}\n\n/**\n * Tournoi à 48 ou 96 joueurs enregistré avant les exemptions (24, 12, 6, 3 puis 1,5 « joueurs ») : la carrière\n * garde le même match et les tours déjà joués ; seules les places manquantes du tour en cours sont complétées.\n */\nfunction repairFormerDraw(state) {\n  const active = state.activeTournament, draw = active?.draw, size = Number(draw?.size) || Number(active?.drawSize);\n  if (![48, 96].includes(size) || !Array.isArray(draw?.bracket) || draw.byes || !(active.round > 0)) return;\n  let round = size;\n  for (let won = Math.round(Math.log2(size / active.round)); won > 0; won--) round = nextRound(round);\n  const me = state.player.id, qualifying = active.qualMatchesLeft > 0;\n  const find = id => (state.opponents || []).find(o => o.id === id);\n  const own = draw.bracket.find(m => m.players.includes(me)) || (qualifying ? draw.bracket[0] : {players: [me, null]});\n  const live = state.liveMatch && !state.liveMatch.resultSettled && !qualifying && find(state.liveOpponentId) ? state.liveOpponentId : null;\n  const hero = own.players.map(id => id === me || !live ? id : live);\n  const present = new Set([...hero, ...draw.bracket.flatMap(m => m.players)].filter(id => id === me || find(id)));\n  const known = new Set([...present, ...(draw.rounds || []).flat().flatMap(m => m?.players || [])]);\n  const levels = [...present].map(id => Number(find(id)?.level)).filter(Number.isFinite);\n  const average = levels.reduce((a, b) => a + b, 0) / Math.max(1, levels.length) || 50;\n  const missing = round - present.size - (qualifying ? 0 : hero.includes(me) && !present.has(me) ? 1 : 0);\n  const added = (state.opponents || []).filter(o => !known.has(o.id))\n    .sort((a, b) => Math.abs((a.level || 50) - average) - Math.abs((b.level || 50) - average) || (a.ranking || 9999) - (b.ranking || 9999))\n    .slice(0, Math.max(0, missing)).map(o => o.id);\n  if (missing < 0 || added.length < missing) return;\n  const first = hero.map(id => present.has(id) ? id : added.shift());\n  let others = [...present, ...added].filter(id => !first.includes(id)), byes = [];\n  if (round === size) {\n    byes = [...others].sort((a, b) => (find(a).ranking || 9999) - (find(b).ranking || 9999)).slice(0, size / 3);\n    others = others.filter(id => !byes.includes(id));\n    byes.sort((a, b) => (find(a).level || 50) - (find(b).level || 50));\n  }\n  const name = id => id === me ? `${state.player.firstName} ${state.player.lastName}` : find(id).name;\n  const ids = [...first, ...others];\n  draw.bracket = Array.from({length: ids.length / 2}, (_, i) => {\n    const players = ids.slice(i * 2, i * 2 + 2);\n    return {id: `r${draw.roundIndex || 1}-${i}`, players, names: players.map(name), winner: null, playerMatch: players.includes(me)};\n  });\n  draw.byes = byes; active.round = round; active.roundReached = round;\n}\n",
    "playerAlive:isDirect||isWildCard,playerRound:0,rounds:[],createdDay:0};\n}\n"],
  ["B01",
    "  rebuildTournamentCalendar(migrated);\n  repairFormerDraw(migrated);\n  return migrated;",
    "  rebuildTournamentCalendar(migrated);\n  return migrated;"],
  ["B09",
    "/** Semaine absolue (0 = saison 1, semaine 1) et durée de validité d'une invitation. */\nexport const absoluteWeek = state => Math.floor((Number(state.dayIndex) || 0) / 7);\nexport const WILD_CARD_WEEKS = 4;\n/**\n * Tournoi proposé par une invitation : fermé au joueur, dans la catégorie la plus proche au-dessus de lui,\n * jusqu'à 2 fois le rang limite d'admission (1,5 fois pour les WTT 1000 et les Majeurs). Jamais les WTT Finals.\n */\nexport function wildCardOffer(tournaments, week, ranking) {\n  return (tournaments || []).filter(t => t.week === week && t.category === 'tour' && (!t.status || t.status === 'À venir')\n      && ranking > t.maxRank && ranking <= t.maxRank * (t.points >= 1000 ? 1.5 : 2))\n    .sort((a, b) => b.maxRank - a.maxRank || a.points - b.points)[0] || null;\n}\nexport function seasonRacePoints(entity, season=1) {",
    "export function seasonRacePoints(entity, season=1) {"],
  ["B09",
    "      state.invitationAvailable=true; state.invitationTournamentId=null; state.invitationUntilWeek=absoluteWeek(state)+WILD_CARD_WEEKS;\n",
    "      state.invitationAvailable=true;\n"],
  ["B09",
    "  repairFormerDraw(migrated);\n  // Invitation reçue avant la durée de validité : quatre semaines à partir de maintenant.\n  if (migrated.invitationAvailable && !Number.isFinite(migrated.invitationUntilWeek)) migrated.invitationUntilWeek = absoluteWeek(migrated) + WILD_CARD_WEEKS;\n  return migrated;",
    "  repairFormerDraw(migrated);\n  return migrated;"],
  ["B02",
    "      // WTT Finals : les huit premiers de la Race. Le joueur qualifié compte s'il dispute l'épreuve, sinon le suivant le remplace.\n      const entered = state.activeTournament?.id === ev.id || (!!ev.status && ev.status !== 'À venir');\n      const finalists = ev.category === 'finals'\n        ? new Set(raceLeaderboard(state.player, state.opponents, state.season).filter(x => !x.player || entered).slice(0, 8).map(x => x.id)) : null;\n      const pool = state.opponents\n        .filter(o => !played.has(o.id) && (finalists ? finalists.has(o.id) : (o.ranking || 9999) <= maxRank) && (o.energy ?? 100) >= 14)\n",
    "      const pool = state.opponents\n        .filter(o => !played.has(o.id) && (o.ranking || 9999) <= maxRank && (o.energy ?? 100) >= 14)\n"],
  ["B02",
    "        // Comme pour le joueur : le résultat de la même semaine un an plus tôt est remplacé, jamais cumulé.\n        who.pointHistory = (who.pointHistory || []).filter(x => Math.floor(x.dayIndex / 7) !== Math.floor(state.dayIndex / 7) - 52);\n        who.pointHistory.push({ dayIndex: state.dayIndex, points: award });\n",
    "        who.pointHistory ||= []; who.pointHistory.push({ dayIndex: state.dayIndex, points: award });\n"],
  ["B02",
    "    o.pointHistory.push({ dayIndex: state.dayIndex, points: add });\n    o.racePointHistory ||= []; o.racePointHistory.push({ dayIndex: state.dayIndex, points: add }); // mêmes points à la Race\n",
    "    o.pointHistory.push({ dayIndex: state.dayIndex, points: add });\n"],
  ["B08",
    "  // Recrues (opp-s4-n6) : leur place se lit dans leur niveau, jamais dans les chiffres de leur identifiant.\n  const byLevel = new Map([...(state.opponents || [])].sort((a, b) => (b.level || 0) - (a.level || 0)).map((o, i) => [o.id, i]));\n  for (const o of state.opponents || []) {\n    const idx = /^opp-s\\d/.test(o.id) ? byLevel.get(o.id) : Number(String(o.id || '').replace(/\\D/g, ''));\n",
    "  for (const o of state.opponents || []) {\n    const idx = Number(String(o.id || '').replace(/\\D/g, ''));\n"],
  ["B16",
    "    const random = (n) => { const x = Math.sin(seed + n * 127.1) * 43758.5453; return x - Math.floor(x); };\n",
    "    const random = (n) => { const x = Math.sin(seed + n * 127.1) * 43758.5453; return x - Math.floor(x); };\n    // Finishing shares ≈ real tour; scale ~1.0 so #1 lands near 8k–12k.\n    const SHARES = [1,.6,.36,.36,.18,.18,.18,.18,.09,.09,.09,.09,.045,.045,.045,.045,.025,.025,.025,.025,.025,.025,.025,.025,.015,.015,.015,.015,.015,.015,.015,.015,.01,.01,.01,.01,.01,.01,.01,.01,.008,.008,.008,.008,.008,.008,.008,.008,.006,.006,.006,.006,.006,.006,.006,.006,.005,.005,.005,.005,.005,.005,.005,.005];\n"],
  ["B16",
    "      // Tournoi que le joueur dispute encore : résultats du circuit en attente jusqu'à sa sortie (settleWorldEvent).\n      if (state.activeTournament?.id === ev.id && state.lastTournamentWeek === week && state.lastTournamentSeason === state.season)\n        state.pendingWorldEvent = { id: ev.id, dayIndex: state.dayIndex, order: ordered.map(o => o.id) };\n      else results.push(...awardWorldEvent(state, ev, ordered, state.dayIndex));\n",
    "      for (let i = 0; i < ordered.length; i++) {\n        const who = ordered[i];\n        const share = SHARES[i] ?? 0.004;\n        const basePts = Number(ev.points);\n        if (!Number.isFinite(basePts) || basePts <= 0) continue; // team events: no Race points\n        // Renew mid/bottom pack so 52-week expiry does not collapse AI below #100.\n        // Tuned so ~#100 stays ~250–300 pts and ~#250 ~120–150 with weekly play.\n        const tierMul = basePts <= 25 ? 1.55 : basePts <= 100 ? 1.85 : basePts <= 250 ? 1.2 : 1.0;\n        const award = Math.max(1, Math.round(basePts * share * tierMul));\n        // Comme pour le joueur : le résultat de la même semaine un an plus tôt est remplacé, jamais cumulé.\n        who.pointHistory = (who.pointHistory || []).filter(x => Math.floor(x.dayIndex / 7) !== Math.floor(state.dayIndex / 7) - 52);\n        who.pointHistory.push({ dayIndex: state.dayIndex, points: award });\n        who.racePointHistory ||= []; who.racePointHistory.push({ dayIndex: state.dayIndex, points: award });\n        who.points = rankingPoints(who, state.dayIndex);\n        who.wins = (who.wins || 0) + (i === 0 ? 1 : 0);\n        who.losses = (who.losses || 0) + (i > 0 ? 1 : 0);\n        who.energy = clamp((who.energy ?? 80) - (8 + Math.min(10, Math.round(fieldSize / 8))), 0, 100);\n        who.form = clamp((who.form ?? 50) + (i === 0 ? 1.5 : i < 4 ? 0.4 : -0.6), 20, 100);\n        who.matchesThisWeek = (who.matchesThisWeek || 0) + 1;\n        if (i === 0 && ordered[1]) results.push({ event: ev.name, winner: who.name, loser: ordered[1].name, points: award, level: ev.level });\n      }\n"],
  ["B16",
    "/**\n * Points, énergie et forme d'un tournoi simulé. Si le joueur l'a gagné cette saison, il en est le seul champion :\n * les adversaires se partagent les places à partir de la finale.\n */\nfunction awardWorldEvent(state, ev, ordered, dayIndex) {\n  // Finishing shares ≈ real tour; scale ~1.0 so #1 lands near 8k–12k.\n  const SHARES = [1,.6,.36,.36,.18,.18,.18,.18,.09,.09,.09,.09,.045,.045,.045,.045,.025,.025,.025,.025,.025,.025,.025,.025,.015,.015,.015,.015,.015,.015,.015,.015,.01,.01,.01,.01,.01,.01,.01,.01,.008,.008,.008,.008,.008,.008,.008,.008,.006,.006,.006,.006,.006,.006,.006,.006,.005,.005,.005,.005,.005,.005,.005,.005];\n  const results = [], won = ev.status === 'Champion' && (ev.statusSeason ?? state.season) === state.season;\n  for (let i = 0; i < ordered.length; i++) {\n    const who = ordered[i], place = i + (won ? 1 : 0);\n    const share = SHARES[place] ?? 0.004;\n    const basePts = Number(ev.points);\n    if (!Number.isFinite(basePts) || basePts <= 0) continue; // team events: no Race points\n    // Renew mid/bottom pack so 52-week expiry does not collapse AI below #100.\n    // Tuned so ~#100 stays ~250–300 pts and ~#250 ~120–150 with weekly play.\n    const tierMul = basePts <= 25 ? 1.55 : basePts <= 100 ? 1.85 : basePts <= 250 ? 1.2 : 1.0;\n    const award = Math.max(1, Math.round(basePts * share * tierMul));\n    // Comme pour le joueur : le résultat de la même semaine un an plus tôt est remplacé, jamais cumulé.\n    who.pointHistory = (who.pointHistory || []).filter(x => Math.floor(x.dayIndex / 7) !== Math.floor(dayIndex / 7) - 52);\n    who.pointHistory.push({ dayIndex: dayIndex, points: award });\n    who.racePointHistory ||= []; who.racePointHistory.push({ dayIndex: dayIndex, points: award });\n    who.points = rankingPoints(who, dayIndex);\n    who.wins = (who.wins || 0) + (place === 0 ? 1 : 0);\n    who.losses = (who.losses || 0) + (place > 0 ? 1 : 0);\n    who.energy = clamp((who.energy ?? 80) - (8 + Math.min(10, Math.round(ordered.length / 8))), 0, 100);\n    who.form = clamp((who.form ?? 50) + (place === 0 ? 1.5 : place < 4 ? 0.4 : -0.6), 20, 100);\n    who.matchesThisWeek = (who.matchesThisWeek || 0) + 1;\n    if (i === 0 && (won || ordered[1])) results.push({ event: ev.name, winner: won ? `${state.player.firstName} ${state.player.lastName}` : who.name, loser: won ? who.name : ordered[1].name, points: won ? racePointsForFinish(ev, {won: true}) : award, level: ev.level });\n  }\n  return results;\n}\n\n/** Verse les résultats du circuit restés en attente parce que le joueur disputait encore le tournoi. */\nexport function settleWorldEvent(state) {\n  const held = state.pendingWorldEvent;\n  if (!held) return;\n  state.pendingWorldEvent = null;\n  const ev = (state.tournaments || []).find(t => t.id === held.id);\n  const ordered = (held.order || []).map(id => (state.opponents || []).find(o => o.id === id)).filter(Boolean);\n  if (!ev || !ordered.length) return;\n  const [result] = awardWorldEvent(state, ev, ordered, held.dayIndex);\n  for (const o of ordered) o.matchesThisWeek = 0;\n  if (result) state.worldResults = [...(state.worldResults || []), result];\n  rankPlayers(state.player, state.opponents, state.dayIndex);\n}\n\nexport function advanceWorldDay(state) {\n  settleWorldEvent(state);\n",
    "export function advanceWorldDay(state) {\n"],
  ["B03",
    "/** Courbe de niveau du circuit d'origine : #1 = 94, #100 = 76, #250 = 58, #500 = 44 (celle de makeOpponent). */\nconst naturalLevel = rank => 44 + 50 * Math.pow(Math.max(0, 500 - rank) / 499, 1.8);\nconst MATURE_AGE = 24;\n/**\n * Potentiels des recrues : les places laissées vides dans la courbe d'origine, de la plus haute à la plus basse.\n * Aucun hasard, et rien du joueur : seuls comptent les adversaires restés en activité.\n */\nfunction vacantPotentials(keep, count) {\n  const have = keep.map(o => Number(o.career?.potential) || Math.max(Number(o.level) || 44, Number(o.career?.peakLevel) || 44)).sort((a, b) => b - a);\n  const vacant = [];\n  for (let rank = 1, i = 0; rank <= 500 && vacant.length < count; rank++) {\n    if (have[i] !== undefined && have[i] >= naturalLevel(rank) - 1) i++;\n    else vacant.push(naturalLevel(rank));\n  }\n  while (vacant.length < count) vacant.push(naturalLevel(500));\n  return vacant;\n}\nexport function refreshOpponentPoolForNewSeason(state) {\n",
    "export function refreshOpponentPoolForNewSeason(state) {\n"],
  ["B03",
    "    o.attrs ||= {};\n    // Recrue : atteint son potentiel à 24 ans, puis suit la même évolution que les autres.\n    const growth = Number.isFinite(o.career.potential) && o.age <= MATURE_AGE\n      ? Math.max(0, (o.career.potential - skillOf(o.attrs)) / (MATURE_AGE + 1 - o.age)) : drift;\n    for (const k of Object.keys(DEFAULT_ATTRS)) {\n      const noise = (Math.random() - .5) * 1.2;\n      o.attrs[k] = clamp(Number(o.attrs[k] || 45) + growth + noise, 20, 99);",
    "    o.attrs ||= {};\n    for (const k of Object.keys(DEFAULT_ATTRS)) {\n      const noise = (Math.random() - .5) * 1.2;\n      o.attrs[k] = clamp(Number(o.attrs[k] || 45) + drift + noise, 20, 99);"],
  ["B03",
    "  const usedNames = new Set(keep.map(o => o.name));\n  const kept = keep.length, potentials = vacantPotentials(keep, Math.max(0, 500 - kept));\n",
    "  const usedNames = new Set(keep.map(o => o.name));\n"],
  ["B03",
    "    usedNames.add(neo.name);\n    // Arrive entre 17 et 21 ans sous son potentiel : 2,6 points de niveau par année restant avant sa maturité.\n    const potential = potentials[keep.length - kept];\n    const shift = Math.max(40, potential - 2.6 * (MATURE_AGE - neo.age)) - skillOf(neo.attrs);\n    for (const k of Object.keys(neo.attrs)) neo.attrs[k] = clamp(neo.attrs[k] + shift, 20, 99);\n    neo.level = clamp(skillOf(neo.attrs), 35, 99);\n    neo.career = { peakLevel: neo.level, seasons: 1, potential };\n",
    "    usedNames.add(neo.name);\n"],
  ["Primes",
    "  // WTT 1000 (96 joueurs) : montants fixes conservés. Les Contender suivent les pourcentages par tour ci-dessous.\n  if (tournament?.drawSize === 96 && !(win",
    "  // Tableaux de 48 et 96 : primes d'avant la correction des tours, en attendant la validation économique.\n  if ([48,96].includes(tournament?.drawSize) && !(win"],
  ["Primes WTT 1000",
    "  // WTT 1000 (96 joueurs) : barème propre, entre celui du WTT 500 et celui des Majeurs à chaque tour.\n  if (tournament?.drawSize === 96 && WTT_1000_SHARES[round]) return Math.round(pool * WTT_1000_SHARES[round][win ? 1 : 0]);\n",
    "  // WTT 1000 (96 joueurs) : montants fixes conservés. Les Contender suivent les pourcentages par tour ci-dessous.\n  if (tournament?.drawSize === 96 && !(win && round <= 2)) return Math.round(pool * (win ? 0.004 : 0.0025));\n"],
  ["Primes WTT 1000",
    "/** Part de la dotation versée à chaque match du WTT 1000 : [défaite, victoire], par joueurs en lice. */\nconst WTT_1000_SHARES = {96:[0.0025,0.004], 64:[0.0025,0.004], 32:[0.0025,0.005], 16:[0.005,0.0085], 8:[0.0105,0.016], 4:[0.021,0.03], 2:[0.031,0.1165]};\nexport function matchPrizeMoney(",
    "export function matchPrizeMoney("],
  ["Finaliste",
    "/**\n * Place occupée par le joueur dans un tournoi de la saison : 0 champion, 1 finaliste, 2 demi-finaliste, 4 quart...\n * rivalId : l'adversaire de son dernier match. null s'il n'a pas joué le tableau principal.\n */\nfunction playerPlace(state, ev) {\n  const run = state.playerRun;\n  if (run?.id === ev.id && run.season === state.season && Number.isInteger(run.place)) return run;\n  if ((ev.statusSeason ?? state.season) !== state.season) return null;\n  // Tournoi terminé avant que cette place soit enregistrée : seuls le titre et la finale se lisent dans son statut.\n  return ev.status === 'Champion' ? {place: 0} : /^Éliminé · finale/.test(ev.status || '') ? {place: 1} : null;\n}\n/** Note la place du joueur à la sortie du tableau principal (round : joueurs en lice à son dernier match). */\nexport function recordPlayerRun(state, ev, {won = false, round = 0, rivalId = null} = {}) {\n  state.playerRun = won || round > 0 ? {id: ev.id, season: state.season, place: won ? 0 : Math.max(1, Math.floor(nextRound(round))), rivalId} : null;\n}\n\n/**\n * Points, énergie et forme d'un tournoi simulé. Une place prise par le joueur n'est donnée à aucun adversaire,\n * et celui qui l'a battu finit devant lui : en finale, il est donc le champion.\n */\nfunction awardWorldEvent(state, ev, field, dayIndex) {\n",
    "/**\n * Points, énergie et forme d'un tournoi simulé. Si le joueur l'a gagné cette saison, il en est le seul champion :\n * les adversaires se partagent les places à partir de la finale.\n */\nfunction awardWorldEvent(state, ev, ordered, dayIndex) {\n"],
  ["Finaliste",
    "  const results = [], run = playerPlace(state, ev), won = run?.place === 0;\n  let ordered = field;\n  if (run) {\n    const rival = state.opponents.find(o => o.id === run.rivalId), best = won ? 0 : run.place - 1, at = ordered.indexOf(rival);\n    ordered = [...ordered];\n    if (rival && (at < 0 || at > best)) { if (at > 0) ordered.splice(at, 1); ordered.splice(best, 0, rival); }\n    ordered = ordered.slice(0, (ev.drawSize || 32) - 1);\n  }\n",
    "  const results = [], won = ev.status === 'Champion' && (ev.statusSeason ?? state.season) === state.season;\n"],
  ["Finaliste",
    "place = i + (run && i >= run.place ? 1 : 0);",
    "place = i + (won ? 1 : 0);"],
  ["Finaliste",
    "    if (i === 0) {\n      const me = `${state.player.firstName} ${state.player.lastName}`, loser = won ? who.name : run?.place === 1 ? me : ordered[1]?.name;\n      if (loser) results.push({ event: ev.name, winner: won ? me : who.name, loser, points: won ? racePointsForFinish(ev, {won: true}) : award, level: ev.level });\n    }\n",
    "    if (i === 0 && (won || ordered[1])) results.push({ event: ev.name, winner: won ? `${state.player.firstName} ${state.player.lastName}` : who.name, loser: won ? who.name : ordered[1].name, points: won ? racePointsForFinish(ev, {won: true}) : award, level: ev.level });\n"],
  ["Finaliste",
    "    const played = new Set();\n    // Une semaine, un seul tournoi : les adversaires encore face au joueur, et son dernier vainqueur, ne jouent pas ailleurs.\n    const mine = state.lastTournamentWeek === week && state.lastTournamentSeason === state.season ? state.activeTournament : null;\n    const own = mine?.id ?? (state.playerRun?.season === state.season ? state.playerRun.id : null);\n    const busy = new Set(mine ? (mine.draw?.bracket || []).flatMap(m => m.players) : [state.playerRun?.rivalId]);\n    const seed",
    "    const played = new Set();\n    const seed"],
  ["Finaliste",
    ".filter(o => !played.has(o.id) && (ev.id === own || !busy.has(o.id)) && (finalists",
    ".filter(o => !played.has(o.id) && (finalists"],
  // fin lot 2
];

/** Lot 4 : noms des recrues, égalités de points sans le nom, et reprises du contre-audit sur le circuit. Aucun calcul de match, aucun tirage au sort. */
export const LOT4 = [
  ["Départage",
    "/** Égalité de points : celui qui était devant le reste, puis l'identifiant tranche. Le nom ne compte jamais. */\nconst breakTie = (a, b) => (Number(a.ranking) || 9999) - (Number(b.ranking) || 9999) || (String(a.id) < String(b.id) ? -1 : String(a.id) > String(b.id) ? 1 : 0);\nexport function rankPlayers(player, opponents, dayIndex = 0) {\n  const all = [{id:player.id,name:`${player.firstName} ${player.lastName}`,points:rankingPoints(player,dayIndex),ranking:player.ranking,player:true},\n    ...opponents.map(o=>({id:o.id,name:o.name,points:rankingPoints(o,dayIndex),ranking:o.ranking,player:false}))];\n  all.sort((a,b)=>b.points-a.points || breakTie(a,b));\n  for (const entry of all) delete entry.ranking;\n",
    "export function rankPlayers(player, opponents, dayIndex = 0) {\n  const all = [{id:player.id,name:`${player.firstName} ${player.lastName}`,points:rankingPoints(player,dayIndex),player:true},\n    ...opponents.map(o=>({id:o.id,name:o.name,points:rankingPoints(o,dayIndex),player:false}))];\n  all.sort((a,b)=>b.points-a.points || a.name.localeCompare(b.name));\n"],
  ["Départage",
    "    .sort((a,b)=>b.points-a.points||breakTie(a,b));",
    "    .sort((a,b)=>b.points-a.points||a.ranking-b.ranking||a.name.localeCompare(b.name));"],
  ["N1",
    "/**\n * Noms des recrues : 60 prénoms × 60 noms, soit 3 600 identités, au lieu de numéroter les 900 noms de départ (« Hugo Petit 2 »).\n * Aucun tirage au sort ici : le hasard des matchs et du circuit n'est pas décalé.\n */\nconst RECRUIT_FIRST = [...FIRST_NAMES, 'Mateus','Diego','Javier','Pablo','Marco','Luca','Matteo','Davide','Jonas','Lukas','Niklas','Emil','Anton','Viktor','Piotr','Tomasz','Marek','Ivan','Andrei','Mihai','Kenji','Haruto','Ren','Daniel','Samuel','Benjamin','Oliver','Harry','Jack','William'];\nconst RECRUIT_LAST = [...LAST_NAMES, 'Santos','Ferreira','Costa','Almeida','Navarro','Ortega','Vidal','Ricci','Marini','Conti','Weber','Schneider','Hoffmann','Lindberg','Nystrom','Dvorak','Kowalski','Zielinski','Horvat','Petrov','Popescu','Tanaka','Sato','Mori','Walker','Carter','Bennett','Collins','Hughes','Parker'];\nexport function recruitName(season, n, taken = new Set()) {\n  const total = RECRUIT_FIRST.length * RECRUIT_LAST.length;\n  for (let k = 0; k < total; k++) {\n    const i = ((season * 200 + n + k) * 1049) % total;\n    const name = `${RECRUIT_FIRST[i % RECRUIT_FIRST.length]} ${RECRUIT_LAST[Math.floor(i / RECRUIT_FIRST.length)]}`;\n    if (!taken.has(name)) return name;\n  }\n  return null;\n}\n\n/** Age AI, drift match attributes, retire veterans, inject newcomers (pool stays 500). */\n",
    "/** Age AI, drift match attributes, retire veterans, inject newcomers (pool stays 500). */\n"],
  ["N1",
    "  const usedNames = new Set(keep.map(o => o.name));\n  // Jamais le nom d'un joueur en activité, du joueur lui-même ou d'un ancien rival.\n  const takenNames = new Set([...usedNames, `${state.player?.firstName} ${state.player?.lastName}`, ...Object.values(state.rivalries || {}).map(r => r?.name)]);\n",
    "  const usedNames = new Set(keep.map(o => o.name));\n"],
  ["N1",
    "    usedNames.add(neo.name);\n    neo.name = recruitName(Number(state.season) || 1, nextIdx, takenNames) || neo.name;\n    takenNames.add(neo.name);\n",
    "    usedNames.add(neo.name);\n"],
  ["CA-01",
    "/** Adversaires affrontés par le joueur cette semaine-là : ils ne peuvent pas avoir joué un autre tournoi. */\nfunction metThisWeek(state, season, week) {\n  const names = new Set((state.player?.history || []).filter(h => h.season === season && h.week === week).map(h => h.opponent));\n  return names.size ? (state.opponents || []).filter(o => names.has(o.name)).map(o => o.id) : [];\n}\n/** Semaine calculée alors que le joueur pouvait encore s'inscrire : versée à la fin de son tournoi, ou le lendemain. */\nfunction settleHeldWeek(state) {\n  const held = state.pendingWeek;\n  if (!held) return;\n  state.pendingWeek = null;\n  const season = Math.floor(held.dayIndex / 364) + 1, week = Math.floor((held.dayIndex % 364) / 7) + 1, run = state.playerRun, results = [];\n  const met = new Set([...metThisWeek(state, season, week), run?.season === season && run.week === week ? run.rivalId : null]);\n  for (const {id, order} of held.events) {\n    const ev = (state.tournaments || []).find(t => t.id === id);\n    const field = order.map(o => (state.opponents || []).find(x => x.id === o)).filter(o => o && (id === run?.id || !met.has(o.id)));\n    if (ev && field.length) results.push(...awardWorldEvent(state, ev, field, held.dayIndex));\n  }\n  for (const o of state.opponents || []) o.matchesThisWeek = 0;\n  state.worldResults = [...(state.worldResults || []), ...results];\n  rankPlayers(state.player, state.opponents, state.dayIndex);\n}\n\n/** Verse les résultats du circuit restés en attente parce que le joueur disputait encore le tournoi. */\nexport function settleWorldEvent(state) {\n  settleHeldWeek(state);\n  const held = state.pendingWorldEvent;\n  if (!held) return;\n",
    "/** Verse les résultats du circuit restés en attente parce que le joueur disputait encore le tournoi. */\nexport function settleWorldEvent(state) {\n  const held = state.pendingWorldEvent;\n  if (!held) return;\n"],
  ["CA-02",
    "week: state.week, place: won ? 0 : Math.max(1, Math.floor(nextRound(round))), rivalId} : null;",
    "place: won ? 0 : Math.max(1, Math.floor(nextRound(round))), rivalId} : null;"],
  ["CA-01",
    "/** hold : le joueur s'arrête ce jour-là et peut encore s'inscrire ; les résultats de la semaine attendent donc son choix. */\nexport function advanceWorldDay(state, {hold = false} = {}) {\n",
    "export function advanceWorldDay(state) {\n"],
  ["CA-02, CA-06",
    "    const playing = state.lastTournamentWeek === week && state.lastTournamentSeason === state.season, held = [];\n    const mine = playing ? state.activeTournament : null;\n",
    "    const mine = state.lastTournamentWeek === week && state.lastTournamentSeason === state.season ? state.activeTournament : null;\n"],
  ["CA-02, CA-06",
    "    const busy = new Set(playing ? [...(mine?.draw?.bracket || []).flatMap(m => m.players), mine ? null : state.playerRun?.rivalId, ...metThisWeek(state, state.season, week)] : []);\n",
    "    const busy = new Set(mine ? (mine.draw?.bracket || []).flatMap(m => m.players) : [state.playerRun?.rivalId]);\n"],
  ["CA-01",
    "      else if (hold && !playing) held.push({id: ev.id, order: ordered.map(o => o.id)});\n      else results.push(...awardWorldEvent(state, ev, ordered, state.dayIndex));\n      ev.worldMatches = (ev.worldMatches || 0) + 1;\n    }\n    if (held.length) state.pendingWeek = {dayIndex: state.dayIndex, events: held};\n",
    "      else results.push(...awardWorldEvent(state, ev, ordered, state.dayIndex));\n      ev.worldMatches = (ev.worldMatches || 0) + 1;\n    }\n"],
  ["CA-01",
    "  const waiting = new Set((state.pendingWeek?.events || []).flatMap(e => e.order)); // leurs points arrivent : pas de soutien avant\n  for (const o of state.opponents || []) {\n    if (waiting.has(o.id)) continue;\n    const idx = /^opp-s\\d/",
    "  for (const o of state.opponents || []) {\n    const idx = /^opp-s\\d/"],
];

function undo(source, list) {
  for (const [bug, now, before] of [...list].reverse()) {
    const found = source.split(now).length - 1;
    if (found !== 1) throw new Error(`${bug} : écart autorisé trouvé ${found} fois au lieu d’une`);
    source = source.replace(now, () => before);
  }
  return source;
}
/** Lot 8 : compteurs du bilan de match, en lecture seule. Le hasard et les probabilités ne changent pas. */
export const LOT8 = [
  ["Bilan de match",
    "/** Causes expliquées dans le bilan de match, dans l'ordre où elles sont enregistrées. */\nexport const FACTORS = ['level','form','confidence','results','energy','stress','surface','tactics','momentum','limit'];\n/**\n * Détail de pointProbability : ce que chaque cause ajoute ou retire à la probabilité que LE JOUEUR gagne ce point.\n * Lecture seule. Somme des causes + base du service = pointProbability, vérifié point par point dans les tests.\n */\nexport function pointFactors(player, opponent, match, tactics={}) {\n  const k = .004, me = boosted(player), keys = SURFACE_KEYS[match.surface] || SURFACE_KEYS.hard, side = match.server === 0 ? 1 : -1;\n  const strategy = tactics.strategy || match.strategy || 'balanced', planId = tactics.playPlan || match.playPlan || match.detailed?.playPlan || 'baseline';\n  const form = ((me.form ?? 50) - 50) * .08, confidence = ((me.confidence ?? 50) - 50) * .05;\n  const [bonus, error] = STRATEGY_BIAS[strategy] || STRATEGY_BIAS.balanced;\n  const adapt = strategy === 'balanced' ? 0 : Math.min(2.5, opponent.adaptation?.[strategy] || 0);\n  const gaps = {\n    level: skillOf(me.attrs) - skillOf(opponent.attrs),\n    form: form - ((opponent.form ?? 50) - 50) * .08,\n    confidence: confidence - ((opponent.confidence ?? 50) - 50) * .05,\n    results: playerSkillLevel(me) - skillOf(me.attrs) - form - confidence,\n    energy: -(100 - (match.fatigue[0] ?? 100)) * .06,\n    stress: -Math.max(0, (me.stress ?? 20) - 20) * .035,\n    surface: (rating(me.attrs, keys) - rating(opponent.attrs, keys)) * .25,\n    tactics: bonus - Math.max(0, error) * .5 - adapt\n  };\n  const f = Object.fromEntries(FACTORS.map(x => [x, (gaps[x] || 0) * k]));\n  const gap = Object.values(gaps).reduce((a, b) => a + b, 0);\n  f.limit = (clamp(gap, -25, 25) - gap) * k;\n  const t = tacticalPointEffect(tactics, match.server), surf = surfaceParams(match.surface || 'hard');\n  const habitKey = [tactics.intent||'balanced',tactics.target||'center',match.server===0?(tactics.serveTarget||'body'):(tactics.returnPlan||'deep')].join('|');\n  const planned = tactics.playPlan || match.playPlan;\n  const habit = Math.min(planned ? 4 : 7, opponent.adaptation?.[habitKey] || 0) * (planned ? .55 : 1);\n  f.tactics += t.edge * .001 - t.error * .0022 - habit * .002 + (({offensive:.008,solid:.002,net:.006,defense:-.004})[match.setAttitude] || 0)\n    + (({servevolley:.004,baseline:.004,variation:.004})[planId] || 0) + planMatchupBonus(planId, opponent?.style) + strategyMatchupBonus(strategy, opponent?.style, match.surface || 'hard');\n  f.surface += (surf.serve - 1) * .035 + (planId === 'baseline' ? (surf.rally - 1) * .006 : planId === 'servevolley' ? (1 - surf.rally) * .005 : planId === 'variation' ? (surf.rally - 1) * .002 : 0);\n  f.energy += ((match.fatigue?.[0] ?? 100) - (match.fatigue?.[1] ?? 100)) * .00035;\n  f.momentum = (Number(match.momentum?.[0]) || 0) * .0012;\n  const raw = SERVE_BASE + side * Object.values(f).reduce((a, b) => a + b, 0);\n  f.limit += side * (clamp(raw, .34, .86) - raw);\n  return f;\n}\n/** Compteurs du bilan de match : aucun tirage au sort, aucune valeur lue par le moteur. side : qui sert ; winner : qui gagne le point. */\nfunction countPoint(match, winner, kind, factors) {\n  const r = match.report ||= {points: 0, sums: FACTORS.map(() => 0), serve: [0, 0], receive: [0, 0], aces: [0, 0], doubles: [0, 0], start: [...match.fatigue]};\n  const own = match.server === 0 ? r.serve : r.receive;\n  own[1]++; if (winner === 0) own[0]++;\n  if (kind === 'ace') r.aces[0]++; else if (kind === 'ace-against') r.aces[1]++; else if (kind === 'double-fault') r.doubles[match.server]++;\n  if (factors) { r.points++; FACTORS.forEach((x, i) => { r.sums[i] += factors[x]; }); }\n}\n\n/** First-serve fault / second-serve double-fault chances from aim + fatigue (no UI %). */\n",
    "/** First-serve fault / second-serve double-fault chances from aim + fatigue (no UI %). */\n"],
  ["Bilan de match",
    "      match.serveAttempt=1;\n      countPoint(match,dfWinner,'double-fault');\n      awardPoint(match,dfWinner);",
    "      match.serveAttempt=1;\n      awardPoint(match,dfWinner);"],
  ["Bilan de match",
    "  const prob=pointProbability(player,opponent,match,{...choices,strategy}),factors=pointFactors(player,opponent,match,{...choices,strategy});\n",
    "  const prob=pointProbability(player,opponent,match,{...choices,strategy});\n"],
  ["Bilan de match",
    "  match.serveAttempt=1;\n  countPoint(match,winner,kind,factors);\n  awardPoint(match,winner);",
    "  match.serveAttempt=1;\n  awardPoint(match,winner);"],
];
/** Lot 9 : objectifs de saison adaptés au rang. */
export const LOT9 = [
  ["Objectifs selon le rang",
    "/** Trois niveaux d'objectifs selon le rang en début de saison. Primes identiques à tous les niveaux : 300, 450 et 1 500 €. */\nexport const objectiveTier = ranking => ranking <= 50 ? 3 : ranking <= 200 ? 2 : 1;\nconst OBJECTIVES = {\n  1: [['wins','Remporter 12 matchs',12],['played','Disputer 18 matchs',18],['titles','Remporter un titre',1]],\n  2: [['wins','Remporter 18 matchs',18],['top100Wins','Battre 5 joueurs du Top 100',5],['titles','Remporter un titre',1]],\n  3: [['wins','Remporter 25 matchs',25],['top20Wins','Battre 2 joueurs du Top 20',2],['titles','Remporter un titre',1]]\n};\nexport function createSeasonObjectives(season=1, ranking=9999) {\n  const rewards = [300, 450, 1500];\n  return {season,goals:OBJECTIVES[objectiveTier(ranking)].map(([id,label,target],i) => ({id,label,target,reward:rewards[i],claimed:false}))};\n}",
    "export function createSeasonObjectives(season=1) {\n  return {season,goals:[\n    {id:'wins',label:'Remporter 12 matchs',target:12,reward:300,claimed:false},\n    {id:'played',label:'Disputer 18 matchs',target:18,reward:450,claimed:false},\n    {id:'titles',label:'Remporter un titre',target:1,reward:1500,claimed:false}\n  ]};\n}"],
  ["Objectifs selon le rang",
    "    state.seasonObjectives=createSeasonObjectives(state.season,state.player.ranking||9999);",
    "    state.seasonObjectives=createSeasonObjectives(state.season);"],
];
/** Lot 10 : grands joueurs notés à leur départ. Aucun hasard ajouté. */
export const LOT10 = [
  ["A9",
    "    o.career.seasons = (o.career.seasons || 1) + 1;\n    if ((o.ranking || 9999) <= 10) { o.career.topTen = (o.career.topTen || 0) + 1; o.career.best = Math.min(o.career.best || 9999, o.ranking); }\n",
    "    o.career.seasons = (o.career.seasons || 1) + 1;\n"],
  ["A9",
    "    else keep.push(o);\n  }\n  // Grands joueurs : ceux qui ont fini au moins une saison dans le Top 10. Aucun hasard, aucun effet sur le circuit.\n  const leaving = retired.filter(o => o.career.topTen).sort((a, b) => a.career.best - b.career.best || b.career.topTen - a.career.topTen);\n  if (leaving.length) state.legends = [...leaving.map(o => ({name: o.name, age: o.age - 1, season: state.season - 1, best: o.career.best, topTen: o.career.topTen, titles: o.career.titles || 0})), ...(state.legends || [])].slice(0, 60);\n",
    "    else keep.push(o);\n  }\n"],
  ["A9",
    "    who.wins = (who.wins || 0) + (place === 0 ? 1 : 0);\n    if (place === 0) { who.career ||= { peakLevel: who.level || 50, seasons: 1 }; who.career.titles = (who.career.titles || 0) + 1; }\n",
    "    who.wins = (who.wins || 0) + (place === 0 ? 1 : 0);\n"],
];
/** Lot 6 — règles sportives préparées, inactives tant que `rules` est vide. */
export const LOT6 = [
  ["6D",
    "    energy: -(100 - (match.fatigue[0] ?? 100)) * .06 + (rules.opponentFatigue ? (100 - (match.fatigue[1] ?? 100)) * .06 : 0),",
    "    energy: -(100 - (match.fatigue[0] ?? 100)) * .06,"],
  ["6F",
    "/** Règles sportives en vigueur. Vide : celles d'aujourd'hui, à l'identique. Rempli seulement par rules.js. */\nexport const rules = {};\nexport function createMatch(player,",
    "export function createMatch(player,"],
  ["6D",
    "  const oppEnergy=clamp(rules.opponentFatigue ? rules.opponentFatigue.start - rules.opponentFatigue.perRound * (extras.roundsPlayed || 0) : Number(opponent?.energy ?? 100), 35, 100);",
    "  const oppEnergy=clamp(Number(opponent?.energy ?? 100), 35, 100);"],
  ["6D",
    "((opponent.confidence ?? 50)-50)*.05 - (rules.opponentFatigue ? (100-(match.fatigue[1] ?? 100))*.06 : 0);\n",
    "((opponent.confidence ?? 50)-50)*.05;\n"],
  ["6C",
    "  if (rules.cost) return rules.cost.find(([below]) => level < below)[1];\n  return 45 + Math.floor(level / 10) * 12",
    "  return 45 + Math.floor(level / 10) * 12"],
  ["6E",
    "/** Somme des `rules.best` meilleurs résultats, ou de tous. */\nconst countedPoints = list => {\n  const points = list.map(e => Number(e.points) || 0);\n  return (rules.best && points.length > rules.best ? points.sort((a, b) => b - a).slice(0, rules.best) : points).reduce((a, b) => a + b, 0);\n};\nexport function rankingPoints(entity, dayIndex = 0) {",
    "export function rankingPoints(entity, dayIndex = 0) {"],
  ["6E",
    "  if (rules.best) return countedPoints(entity.pointHistory.filter(e => e.dayIndex >= cutoff && e.dayIndex <= dayIndex));\n  return entity.pointHistory.reduce((sum,entry) =>",
    "  return entity.pointHistory.reduce((sum,entry) =>"],
  ["6E",
    "  if (base <= 0) return 0;\n  const own = rules.points?.[tournament.level]?.[rawRound];\n  if (own !== undefined) return own;\n",
    "  if (base <= 0) return 0;\n"],
  ["6E",
    "  if (rules.best) return countedPoints(history.filter(x=>x.dayIndex>=start&&x.dayIndex<end));\n  return history.filter(x=>x.dayIndex>=start&&x.dayIndex<end).reduce(",
    "  return history.filter(x=>x.dayIndex>=start&&x.dayIndex<end).reduce("],
  ["6E",
    "    // 19 meilleurs résultats : le soutien remplace le 19e, pour garder la même hausse du total.\n    const last = rules.best ? ([...o.pointHistory].map(e => Number(e.points) || 0).sort((a, b) => b - a)[rules.best - 1] || 0) : 0;\n    o.pointHistory.push({ dayIndex: state.dayIndex, points: add + last });\n    o.racePointHistory ||= []; o.racePointHistory.push({ dayIndex: state.dayIndex, points: add + last });",
    "    o.pointHistory.push({ dayIndex: state.dayIndex, points: add });\n    o.racePointHistory ||= []; o.racePointHistory.push({ dayIndex: state.dayIndex, points: add });"],
  ["6C",
    "    if (rules.decline) ageAttributes(state.player);\n    else state.player.attrs.speed = clamp(state.player.attrs.speed - (state.player.age > 31 ? 1 : 0), 1, 100);",
    "    state.player.attrs.speed = clamp(state.player.attrs.speed - (state.player.age > 31 ? 1 : 0), 1, 100);"],
  ["6C",
    "const PHYSICAL = ['speed','agility','endurance','power','acceleration','explosiveness','durability','recovery'];\n/** Déclin annuel : physique dès 30 ans (1 à 3 points), technique et mental dès 34 ans (1 point). Jamais sous 20. */\nfunction ageAttributes(player) {\n  const { age, attrs } = player, physical = age >= 30 ? Math.min(3, 1 + Math.floor((age - 30) / 3)) : 0, rest = age >= 34 ? 1 : 0;\n  for (const key in attrs) { const loss = PHYSICAL.includes(key) ? physical : rest; if (loss) attrs[key] = Math.max(Math.min(20, attrs[key]), attrs[key] - loss); }\n}\nexport function advanceWorldDay(",
    "export function advanceWorldDay("],
  ["6D",
    "(state.player.energy<35?-.45:rules.form?0:.05), 10, 95);",
    "(state.player.energy<35?-.45:.05), 10, 95);"],
  ["6D",
    "    o.form = rules.form ? clamp((o.form ?? 50) + (50 - (o.form ?? 50)) * .02 + (Math.random() - .5) * 2.4, 25, 95)\n      : clamp((o.form ?? 50) + (o.energy > 75 ? 0.25 : -0.15), 25, 95);",
    "    o.form = clamp((o.form ?? 50) + (o.energy > 75 ? 0.25 : -0.15), 25, 95);"],
  ["6D",
    "  if (rules.mental) {\n    state.player.stress = clamp((state.player.stress ?? 20) + (20 - (state.player.stress ?? 20)) * .06, 0, 100);\n    state.player.confidence = clamp((state.player.confidence ?? 50) + (50 - (state.player.confidence ?? 50)) * .04, 10, 95);\n  }\n  state.player.form = rules.form ? clamp(state.player.form + (50 - state.player.form) * .02, 10, 95)\n    : clamp(state.player.form + (state.player.energy > 70 ? 0.2 : -0.1), 10, 95);",
    "  state.player.form = clamp(state.player.form + (state.player.energy > 70 ? 0.2 : -0.1), 10, 95);"],
  ["6B",
    "  const available=(tournaments||[]).filter(t=>t.week===week && !tooStrong(t, ranking) && (",
    "  const available=(tournaments||[]).filter(t=>t.week===week && ("],
  ["6B",
    "/** Petit tournoi fermé aux joueurs trop bien classés pour sa catégorie. */\nexport const tooStrong = (tournament, ranking) => ranking < (rules.entry?.[tournament?.level] || 0);\nexport function weeklyTournamentOffers(",
    "export function weeklyTournamentOffers("],
  ["6A",
    "// Rangs des engagés directs (de, à), puis dernier rang des qualifiés.\nconst FIELD = {'WTT Futures 15': [280, 470, 500], 'WTT Futures 25': [210, 430, 500], 'WTT Contender 50': [140, 360, 450], 'WTT Contender 75': [100, 280, 380], 'WTT Contender 100': [60, 220, 320], 'WTT 250': [15, 120, 180], 'WTT 500': [1, 85, 140], 'WTT 1000': [1, 96, 150], 'Majeur': [1, 120, 200]};\nconst FIELD_STRONG = {'WTT Contender 50': [120, 320, 420], 'WTT Contender 75': [80, 240, 330], 'WTT Contender 100': [50, 180, 260], 'WTT 250': [10, 90, 140], 'WTT 500': [1, 64, 110], 'WTT 1000': [1, 90, 140]};\nconst shuffled = list => { const l = [...list]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };\n/** Places des têtes de série : 1 et 2 opposées, puis 3 et 4, etc. */\nconst seedPlaces = n => { let order = [0]; while (order.length < n) { const m = order.length * 2; order = order.flatMap(x => [x, m - 1 - x]); } return order; };\n/** Tableau composé selon le classement et la catégorie, sans regarder le niveau du joueur. */\nfunction rankedDraw({ player, opponents, ranking, level, size, entry, qualifiers, wildCards, direct }) {\n  const [from, to, last] = (rules.draw === 2 ? FIELD_STRONG : FIELD)[level] || FIELD[level] || [1, 120, 160];\n  const rank = o => (o === player ? player.ranking || ranking : o.ranking) || 9999, places = size - (direct ? 1 : 0), entrants = new Set();\n  const take = (lo, hi, count) => shuffled(opponents.filter(o => rank(o) >= lo && rank(o) <= hi && !entrants.has(o))).slice(0, count).forEach(o => entrants.add(o));\n  take(from, to, places - qualifiers); take(to + 1, last, places - entrants.size);\n  if (entrants.size < places) take(1, 9999, places - entrants.size);\n  const field = [...entrants, ...(direct ? [player] : [])].sort((x, y) => rank(x) - rank(y)), middle = (to + last) / 2;\n  const qualifyingPool = shuffled(opponents.filter(o => !entrants.has(o))).sort((x, y) => Math.abs(rank(x) - middle) - Math.abs(rank(y) - middle)).slice(0, qualifiers * 2);\n  const byes = size === 48 || size === 96, sections = byes ? size / 3 : size / 4, seeds = field.slice(0, sections), others = shuffled(field.slice(sections));\n  let blocks = seedPlaces(sections).map(i => byes ? { seed: seeds[i], match: others.splice(0, 2) } : { match: [seeds[i], others.pop(), others.pop(), others.pop()] });\n  // Même tableau, lu depuis la place du joueur : il est toujours dans la première section.\n  const mine = Math.max(0, blocks.findIndex(x => x.seed === player || x.match.includes(player)));\n  blocks = blocks.map((_, i) => blocks[i ^ mine]);\n  const first = blocks[0].match, at = first.indexOf(player); if (at > 0) blocks[0].match = first.map((_, i) => first[i ^ at]);\n  const playing = blocks.flatMap(x => x.match), name = x => x === player ? `${player.firstName} ${player.lastName}` : x.name, bracket = [];\n  for (let i = 0; i < playing.length; i += 2) bracket.push({ id: `r1-${i / 2}`, players: [playing[i].id, playing[i + 1].id], names: [name(playing[i]), name(playing[i + 1])], winner: null, playerMatch: playing[i] === player || playing[i + 1] === player });\n  return { size, entry, qualifiers, wildCards, qualifyingPool: qualifyingPool.map(o => ({ ...o })), round: size, roundIndex: 1, bracket, playerAlive: direct, playerRound: 0, rounds: [], createdDay: 0, ...(byes ? { byes: blocks.map(x => x.seed.id) } : {}) };\n}\n/** Match entre deux adversaires : vrais écarts de niveau, ou presque à pile ou face (règle d'aujourd'hui). */\nexport function otherMatchChance(a, b) {\n  if (rules.draw) return 1 / (1 + Math.exp(-.21 * ((a?.level || 50) - (b?.level || 50))));\n  const sa = (a?.level || 50) * .7 + (a?.form || 50) * .3, sb = (b?.level || 50) * .7 + (b?.form || 50) * .3;\n  return sa / (sa + sb);\n}\nexport function createTournamentDraw(",
    "export function createTournamentDraw("],
  ["6A",
    "  if (rules.draw && !special) return rankedDraw({ player, opponents, ranking, level: lvl, size, entry, qualifiers, wildCards: wildCardCount, direct: isDirect || isWildCard });\n  let slots = new Array(size);\n",
    "  let slots = new Array(size);\n"],
];
/** Lot 11 — numéro de version et avertissement de qualifications (affichage). */
export const LOT11 = [["T7", "/** Le joueur devra-t-il passer par les qualifications ? Même calcul que createTournamentDraw. */\nexport function needsQualifying(tournament, ranking) {\n  if (tournament.category === 'finals' || tournament.category === 'team') return false;\n  const size = tournament.drawSize || 32, level = String(tournament.level || ''), direct = Math.max(0, size - (tournament.qualifiers ?? Math.max(8, size / 8)) - (tournament.wildCards ?? 2));\n  if (/Futures/.test(level)) return ranking > Math.max(tournament.maxRank ?? 9999, 650);\n  if (/Majeur/.test(level)) { const cut = Math.min(size - tournament.qualifiers, 104); return ranking > cut + Math.max(48, tournament.qualifiers * 4); }\n  if (/Contender/.test(level)) return ranking > Math.min(tournament.maxRank ?? 9999, Math.max(direct, Math.min(tournament.maxRank ?? 9999, 220)) + 120);\n  return ranking > direct + 150;\n}\n// Avance exactement une journée de carrière et simule le circuit sans dépendance réseau.\n", "// Avance exactement une journée de carrière et simule le circuit sans dépendance réseau.\n"], ["R6", "migrated.version='10.8.0'", "migrated.version='10.5.7'"]];
/** Suite de l'audit : set gagné annoncé (A8), journal sans « journée de préparation » (A10), bonus d'un sponsor en cours seulement (A11). Aucune probabilité de match. */
export const AUDIT2 = [
  ["A8", "    return {type:'tie-break',label:setPoint?'BALLE DE SET · TIE-BREAK':setPointAgainst?'BALLE DE SET ADVERSE · TIE-BREAK':`TIE-BREAK · ${set.tiePoints[0]}–${set.tiePoints[1]}`,highPressure:true,breakPoint:false,matchPoint:false,setPoint,against:setPointAgainst};\n", "    return {type:'tie-break',label:`TIE-BREAK · ${set.tiePoints[0]}–${set.tiePoints[1]}`,highPressure:true,breakPoint:false,matchPoint:false,setPoint:false,against:false};\n"],
  ["A8", "      else if(situation.matchPointAgainst&&dfWinner===0) label='SAUVÉE !';\n      else if(situation.setPoint&&dfWinner===0) label='SET !';\n", "      else if(situation.matchPointAgainst&&dfWinner===0) label='SAUVÉE !';\n"],
  ["A8", "      else if(situation.breakPoint&&dfWinner===0&&server===1) label='BREAK !';\n", "      else if(situation.breakPoint&&dfWinner===0&&server===1) label='BREAK !';\n      else if(situation.setPoint&&dfWinner===0) label='SET !';\n"],
  ["A8", "  else if(situation.matchPointAgainst&&winner===0) label='SAUVÉE !';\n  else if(situation.setPoint&&winner===0) label='SET !';\n", "  else if(situation.matchPointAgainst&&winner===0) label='SAUVÉE !';\n"],
  ["A8", "  else if(situation.breakPoint&&winner===0&&server===1) label='BREAK !';\n", "  else if(situation.breakPoint&&winner===0&&server===1) label='BREAK !';\n  else if(situation.setPoint&&winner===0) label='SET !';\n"],
  ["A10", "    state.events.unshift({date:dateText,text:`${results.length} tournoi${results.length>1?'s':''} du circuit simulé${results.length>1?'s':''}, dont ${event.name}. ${upset ? `Surprise : ${upset.winner} élimine ${upset.loser}.` : `${results[0].winner} bat ${results[0].loser}.`}`});\n", "    state.events.unshift({date:dateText,text:`${results.length} tournoi${results.length>1?'s':''} du circuit simulé${results.length>1?'s':''}, dont ${event.name}. ${upset ? `Surprise : ${upset.winner} élimine ${upset.loser}.` : `${results[0].winner} bat ${results[0].loser}.`}`});\n  } else {\n    state.events.unshift({date:dateText,text:'Journée de préparation : récupération et évolution de la forme du circuit.'});\n"],
  ["A11", "  const sponsored = p.sponsorContract && (p.sponsorContract.remainingWeeks ?? 1) > 0; // contrat encore en cours cette semaine\n", ""],
  ["A11", "    } else if (sponsored) {\n", "    } else if (p.sponsorContract) {\n"]
];
export const withoutAudit2 = source => undo(source, AUDIT2);
/** Audit de janvier 2027 : voyages (A3), fin de semaine pendant un repos (A4), bonus de l'agent affiché (A7). Aucune probabilité de match. */
export const AUDIT = [
  ["A3", "  Autriche:'EU', 'Pays-Bas':'EU', Monaco:'EU', Suède:'EU', Russie:'EU',\n  Australie:'OC', Canada:'NA', 'États-Unis':'NA', Argentine:'SA', Japon:'AS', Chine:'AS', Émirats:'ME', Autre:'EU'\n", "  Australie:'OC', Canada:'NA', 'États-Unis':'NA', Japon:'AS', Autre:'EU'\n"],
  ["A7", "/** Ce que l'agent ajoute à chaque paiement du sponsor ; rien s'il est suspendu. */\nexport const agentBonus = p => { const agent = p?.staff?.agent; return agent && !agent.suspended && p.sponsorContract ? Math.round((p.sponsorContract.weekly || 0) * (agent.rating || 2) * .1) : 0; };\n", ""],
  ["A7", "  const payment = p.sponsorContract.weekly + agentBonus(p);\n", "  const agent = p.staff?.agent;\n  const extra = agent && !agent.suspended ? Math.round(p.sponsorContract.weekly * (agent.rating || 2) * .1) : 0;\n  const payment = p.sponsorContract.weekly + extra;\n"],
  ["A4", "  const startSeason = state.season || 1; // la semaine 52 se termine dans la saison suivante\n  const results = [];\n", "  const startSeason = state.season || 1; // la semaine 52 se termine dans la saison suivante\n  state._weekStartSeason = startSeason;\n  const results = [];\n"],
  ["A4", "  const surprise = closeWeek(state, startWeek, startSeason);\n  return {advanced:true,startWeek,week:state.week,days:7,results,surprise};\n}\n/** Fin d'une semaine, que le joueur l'ait passée d'un coup ou en se reposant : circuit, sponsor, imprévu et historique. Rend l'imprévu. */\nexport function closeWeek(state, startWeek, startSeason) {\n", ""],
  ["A4", "  // La saison de la semaine terminée, même si la suivante vient de commencer.\n  state.weeklyHistory.unshift({season:startSeason,week:startWeek,ranking:p.ranking||9999,points:p.points||0,money:p.money||0,energy:p.energy||0,form:p.form||0,event:surprise?.type||null});\n", "  // Use the season that owned startWeek (before a possible season rollover mid-loop).\n  const historySeason=Number.isFinite(Number(state._weekStartSeason))?Number(state._weekStartSeason):state.season;\n  delete state._weekStartSeason;\n  state.weeklyHistory.unshift({season:historySeason,week:startWeek,ranking:p.ranking||9999,points:p.points||0,money:p.money||0,energy:p.energy||0,form:p.form||0,event:surprise?.type||null});\n"],
  ["A4", "  return surprise;\n", "  return {advanced:true,startWeek,week:state.week,days:7,results,surprise};\n"]
];
export const withoutAudit = source => undo(withoutAudit2(source), AUDIT);
/** Lot 13 : solution allégée. Sans la règle `circuitPoints`, le calcul est celui d'avant. */
export const LOT13 = [["SA", "    // Nouvelles règles : les adversaires sont payés avec le même barème que le joueur.\n    const table = rules.circuitPoints && rules.points?.[ev.level], out = table && Object.keys(table).map(Number).sort((x, y) => x - y);\n    const award = table ? table[out.find(k => k > place) ?? out.at(-1)] : Math.max(1, Math.round(basePts * share * tierMul));\n", "    const award = Math.max(1, Math.round(basePts * share * tierMul));\n"]];
export const withoutLot13 = source => undo(withoutAudit(source), LOT13);
export const withoutLot11 = source => undo(withoutLot13(source), LOT11);
/** Lot 7 — effet des neuf qualités et tirage du premier serveur, inactifs tant que `rules` est vide. */
export const LOT7 = [
  ["L04",
    "/** Qualités hors du niveau de jeu. Chacune pèse au plus ±0,2 point de niveau : un appoint, jamais une clé du match. */\nexport const MINOR_KEYS = ['smash','touch','net','acceleration','explosiveness','durability','confidence','pressure','stress'];\nconst minorGap = (mine, theirs) => MINOR_KEYS.reduce((sum, k) => sum + .2 * Math.tanh(((mine?.[k] ?? 50) - (theirs?.[k] ?? 50)) / 30), 0);\nfunction playerEdge(base, opponent, match, strategy) {",
    "function playerEdge(base, opponent, match, strategy) {"],
  ["L04",
    "  const gap = clamp(self - other + (rules.minor ? minorGap(player.attrs, opponent.attrs) : 0) + surfaceGap*.25",
    "  const gap = clamp(self - other + surfaceGap*.25"],
  ["L04",
    "    level: skillOf(me.attrs) - skillOf(opponent.attrs) + (rules.minor ? minorGap(me.attrs, opponent.attrs) : 0),",
    "    level: skillOf(me.attrs) - skillOf(opponent.attrs),"],
  ["L13",
    "tiePoints:[0,0]}], server:rules.serverDraw && Math.random() < .5 ? 1 : 0, pointNo:0,",
    "tiePoints:[0,0]}], server:0, pointNo:0,"],
];
/** engine.js tel qu'il était avant le lot 7. */
export const withoutLot7 = source => undo(withoutLot11(source), LOT7);
/** engine.js tel qu'il était avant le lot 6. */
export const withoutLot6 = source => undo(withoutLot7(source), LOT6);
export const beforeLot6 = () => import('data:text/javascript;base64,' + Buffer.from(withoutLot6(readFileSync(ENGINE, 'utf8'))).toString('base64'));
/** engine.js tel qu'il était avant le lot 10. */
export const withoutLot10 = source => undo(withoutLot6(source), LOT10);
export const beforeLot10 = () => import('data:text/javascript;base64,' + Buffer.from(withoutLot10(readFileSync(ENGINE, 'utf8'))).toString('base64'));
/** engine.js tel qu'il était avant le lot 9. */
export const withoutLot9 = source => undo(withoutLot10(source), LOT9);
export const beforeLot9 = () => import('data:text/javascript;base64,' + Buffer.from(withoutLot9(readFileSync(ENGINE, 'utf8'))).toString('base64'));
/** engine.js tel qu'il était avant le lot 8. */
export const withoutLot8 = source => undo(withoutLot9(source), LOT8);
export const beforeLot8 = () => import('data:text/javascript;base64,' + Buffer.from(withoutLot8(readFileSync(ENGINE, 'utf8'))).toString('base64'));
/** engine.js tel qu'il était avant le lot 4. */
export const withoutLot4 = source => undo(withoutLot8(source), LOT4);
export const beforeLot4 = () => import('data:text/javascript;base64,' + Buffer.from(withoutLot4(readFileSync(ENGINE, 'utf8'))).toString('base64'));

/** engine.js tel qu'il était avant le lot 2. */
export function withoutLot2(source) {
  return undo(withoutLot4(source), LOT2);
}
const ENGINE = new URL('../../src/engine.js', import.meta.url);
/** Le moteur d'avant le lot 2, chargé pour comparaison (engine.js n'importe aucun autre fichier). */
export const beforeLot2 = () => import('data:text/javascript;base64,' + Buffer.from(withoutLot2(readFileSync(ENGINE, 'utf8'))).toString('base64'));

/** engine.js avec les seuls écarts des lots 1 et 2 ramenés à la référence. */
export function withoutLot1(source) {
  source = withoutLot2(source);
  for (const [bug, now, before] of LOT1) {
    const found = source.split(now).length - 1;
    if (found !== 1) throw new Error(`${bug} : écart autorisé trouvé ${found} fois au lieu d’une`);
    source = source.replace(now, () => before);
  }
  return source;
}
