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
