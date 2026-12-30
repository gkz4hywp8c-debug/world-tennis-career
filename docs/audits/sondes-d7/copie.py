"""Copie jetable du jeu pour l'étude D7. Ne modifie jamais app/.  python3 copie.py <app> <sortie> [--3b]
Le réglage se lit dans globalThis.D7 ; absent, la copie donne exactement les résultats du jeu."""
import os, shutil, sys
base, out = sys.argv[1], sys.argv[2]
shutil.copytree(base, out, symlinks=True, ignore=shutil.ignore_patterns('node_modules'))
def edit(f, pairs):
    p = os.path.join(out, 'src', f); s = open(p).read()
    for a, b in pairs:
        assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
    open(p, 'w').write(s)
edit('engine.js', [
 # 19 meilleurs résultats
 ("  return entity.pointHistory.reduce((sum,entry) => sum + (entry.dayIndex >= cutoff && entry.dayIndex <= dayIndex ? entry.points : 0), 0);",
  "  if (globalThis.D7?.best) return topN(entity.pointHistory.filter(e => e.dayIndex >= cutoff && e.dayIndex <= dayIndex)).reduce((a, b) => a + b, 0);\n"
  "  return entity.pointHistory.reduce((sum,entry) => sum + (entry.dayIndex >= cutoff && entry.dayIndex <= dayIndex ? entry.points : 0), 0);"),
 ("export function rankingPoints(entity, dayIndex = 0) {",
  "const topN = list => { const p = list.map(e => Number(e.points) || 0); return p.length <= D7.best ? p : p.sort((a, b) => b - a).slice(0, D7.best); };\nexport function rankingPoints(entity, dayIndex = 0) {"),
 ("  return history.filter(x=>x.dayIndex>=start&&x.dayIndex<end).reduce(",
  "  if(globalThis.D7?.best)return topN(history.filter(x=>x.dayIndex>=start&&x.dayIndex<end)).reduce((a,b)=>a+b,0);\n  return history.filter(x=>x.dayIndex>=start&&x.dayIndex<end).reduce("),
 # barème du joueur
 ("  if (base <= 0) return 0;\n  // Contender early", "  if (base <= 0) return 0;\n  const own = globalThis.D7?.table?.[tournament.level]?.[rawRound]; if (own !== undefined) return own;\n  // Contender early"),
 # soutien du circuit : même hausse du total qu'aujourd'hui, même quand seuls 19 résultats comptent
 ("    o.pointHistory ||= [];\n    o.pointHistory.push({ dayIndex: state.dayIndex, points: add });",
  "    o.pointHistory ||= [];\n    const nth = globalThis.D7?.best ? (topN(o.pointHistory)[D7.best - 1] || 0) : 0;\n    o.pointHistory.push({ dayIndex: state.dayIndex, points: add + nth });"),
])
# Banc accéléré : ni écriture ni affichage (vérifié : aucun effet sur la carrière).
edit('app.js', [
 ("function persist(){if(!state)return false;", "function persist(){if(!state)return false;if(globalThis.RAPIDE){state.liveMatch=match;return true;}"),
 ("function renderView(){", "function renderView(){if(globalThis.RAPIDE)return;"),
 ("  startNextTournamentMatch, tournamentAwaitingNextMatch,", "  restDays, train, sponsorOffer, startNextTournamentMatch, tournamentAwaitingNextMatch,"),
])
if '--3b' in sys.argv:
    src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'variantes.py')).read().split('E1 =')[1].split("make('forme'")[0]
    ns = {}; exec('E1 =' + src, ns)
    for f in ('engine.js', 'app.js'): edit(f, [(a, b) for g, a, b in ns['FORME'] + ns['MENTAL'] + ns['ENERGIE'] if g == f])
