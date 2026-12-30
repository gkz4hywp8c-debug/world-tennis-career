"""Banc commun 3B + S : copie du jeu où chaque élément s'allume séparément par globalThis.D7. python3 banc.py <copie D7>. Rien d'allumé : jeu actuel."""
import sys
def edit(f, pairs):
    p = f'{sys.argv[1]}/src/{f}'; s = open(p).read()
    for a, b in pairs:
        assert s.count(a) == 1, (s.count(a), a[:90]); s = s.replace(a, b)
    open(p, 'w').write(s)
F = "globalThis.D7?."
edit('engine.js', [
 # 19 meilleurs : liste toujours triée
 ("return p.length <= D7.best ? p : p.sort((a, b) => b - a).slice(0, D7.best); };", "return p.sort((a, b) => b - a).slice(0, D7.best); };"),
 # D1 forme
 ("    o.form = clamp((o.form ?? 50) + (o.energy > 75 ? 0.25 : -0.15), 25, 95);", f"    o.form = {F}forme ? clamp((o.form ?? 50) + (50 - (o.form ?? 50)) * .02 + (Math.random() - .5) * 2.4, 25, 95) : clamp((o.form ?? 50) + (o.energy > 75 ? 0.25 : -0.15), 25, 95);"),
 ("  state.player.form = clamp(state.player.form + (state.player.energy > 70 ? 0.2 : -0.1), 10, 95);", f"  state.player.form = {F}forme ? clamp(state.player.form + (50 - state.player.form) * .02, 10, 95) : clamp(state.player.form + (state.player.energy > 70 ? 0.2 : -0.1), 10, 95);"),
 ("(state.player.energy<35?-.45:.05), 10, 95)", f"(state.player.energy<35?-.45:{F}forme?0:.05), 10, 95)"),
 # D2 et D4 stress et confiance
 ("  state.player.energy = clamp(state.player.energy + 3.2 + ", f"  if ({F}mental) {{ state.player.stress = clamp((state.player.stress ?? 20) + (20 - (state.player.stress ?? 20)) * .06, 0, 100); state.player.confidence = clamp((state.player.confidence ?? 50) + (50 - (state.player.confidence ?? 50)) * .04, 10, 95); }}\n  state.player.energy = clamp(state.player.energy + 3.2 + "),
 # D5 énergie : version de la première étude (coût d'un match divisé par deux) ou version égale (adversaire soumis aux mêmes règles)
 ("const workload = match.bestOf === 5 ? 36 : 24;", f"const workload = (match.bestOf === 5 ? 36 : 24) * ({F}charge ?? 1);"),
 ("  const oppEnergy=clamp(Number(opponent?.energy ?? 100), 35, 100);", f"  const oppEnergy=clamp({F}egal ? (globalThis.D7.egalBase ?? 85) - {F}egal * (globalThis.TOUR_D7 || 0) : Number(opponent?.energy ?? 100), 35, 100);"),
 ("((opponent.confidence ?? 50)-50)*.05;\n  const [bonus", f"((opponent.confidence ?? 50)-50)*.05 - ({F}egal ? (100-(match.fatigue[1] ?? 100))*.06 : 0);\n  const [bonus"),
 # Tableaux réalistes
 ("  // Cases 0-1 : ton 1er match.", """  if (globalThis.D7?.reel && !special) {
    const melange = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
    const [a, b, z] = (globalThis.D7.reel === 2 ? RELEVE : {})[lvl] || BANDES[lvl] || [1, 120, 160], rk = o => o.ranking || 9999, own = isDirect || isWildCard;
    const inBand = (lo, hi, out) => melange(opponents.filter(o => rk(o) >= lo && rk(o) <= hi && !out.has(o)));
    const seen = new Set(), pick = (l, k) => l.slice(0, k).forEach(o => seen.add(o));
    pick(inBand(a, b, seen), size - qualifiers - (own ? 1 : 0)); pick(inBand(b + 1, z, seen), size - seen.size - (own ? 1 : 0)); if (seen.size < size - (own ? 1 : 0)) pick(inBand(1, 9999, seen), size - seen.size - (own ? 1 : 0));
    const field = [...seen, ...(own ? [player] : [])], rank = x => x === player ? ranking : rk(x); field.sort((x, y) => rank(x) - rank(y));
    const qualifyingPool = melange(opponents.filter(o => !seen.has(o))).sort((x, y) => Math.abs(rk(x) - (b + z) / 2) - Math.abs(rk(y) - (b + z) / 2)).slice(0, qualifiers * 2);
    const place = n => { let o = [0]; while (o.length < n) { const m = o.length * 2; o = o.flatMap(x => [x, m - 1 - x]); } return o; }; // têtes de série réparties
    const byesD = size === 48 || size === 96, sections = byesD ? size / 3 : size / 4, seeds = field.slice(0, sections), rest = melange(field.slice(sections)), ordre = place(sections);
    let blocs = ordre.map(i => byesD ? {tete: seeds[i], match: rest.splice(0, 2)} : {match: [seeds[i], rest.pop(), rest.pop(), rest.pop()]});
    // Le joueur est ramené dans la première section : même tableau, lu depuis sa place.
    const mien = Math.max(0, blocs.findIndex(x => x.tete === player || x.match.includes(player))); blocs = blocs.map((_, i) => blocs[i ^ mien]);
    const m0 = blocs[0].match, at = m0.indexOf(player); if (at > 0) blocs[0].match = m0.map((_, i) => m0[i ^ at]);
    const playing = blocs.flatMap(x => x.match), nom = x => x === player ? `${player.firstName} ${player.lastName}` : x.name, bracket = [];
    for (let i = 0; i < playing.length; i += 2) bracket.push({id: `r1-${i / 2}`, players: [playing[i].id, playing[i + 1].id], names: [nom(playing[i]), nom(playing[i + 1])], winner: null, playerMatch: playing[i] === player || playing[i + 1] === player});
    return {size, entry, qualifiers, wildCards: wildCardCount, qualifyingPool: qualifyingPool.map(o => ({...o})), round: size, roundIndex: 1, bracket, playerAlive: own, playerRound: 0, rounds: [], createdDay: 0, ...(byesD ? {byes: blocs.map(x => x.tete.id)} : {})};
  }
  // Cases 0-1 : ton 1er match."""),
 ("const TIER_OFFSET =", "// Rangs des engagés directs (de, à) puis des qualifiés (jusqu'à)\nconst BANDES = {'WTT Futures 15': [280, 470, 500], 'WTT Futures 25': [210, 430, 500], 'WTT Contender 50': [140, 360, 450], 'WTT Contender 75': [100, 280, 380], 'WTT Contender 100': [60, 220, 320], 'WTT 250': [15, 120, 180], 'WTT 500': [1, 85, 140], 'WTT 1000': [1, 96, 150], 'Majeur': [1, 120, 200]};\nconst RELEVE = {'WTT Contender 50': [120, 320, 420], 'WTT Contender 75': [80, 240, 330], 'WTT Contender 100': [50, 180, 260], 'WTT 250': [10, 90, 140], 'WTT 500': [1, 64, 110], 'WTT 1000': [1, 90, 140]};\nconst TIER_OFFSET ="),
])
edit('app.js', [
 ("stress=clamp((player().stress||20)+(r.win?-3:5)", f"stress=clamp(({F}mental?player().stress??20:player().stress||20)+(r.win?-3:5)"),
 ("function chooseOpponent(pool){", f"function chooseOpponent(pool){{if({F}reel&&pool?.length)return pool[Math.floor(Math.random()*pool.length)];"),
 ("m.winner=Math.random()<(sa/(sa+sb))?", f"m.winner=Math.random()<({F}reel?1/(1+Math.exp(-.21*((a?.level||50)-(b?.level||50)))):sa/(sa+sb))?"),
])
