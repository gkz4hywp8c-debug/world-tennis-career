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

/** engine.js avec les seuls écarts du lot 1 ramenés à la référence. */
export function withoutLot1(source) {
  for (const [bug, now, before] of LOT1) {
    const found = source.split(now).length - 1;
    if (found !== 1) throw new Error(`${bug} : écart autorisé trouvé ${found} fois au lieu d’une`);
    source = source.replace(now, () => before);
  }
  return source;
}
