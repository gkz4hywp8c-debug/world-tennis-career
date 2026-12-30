"""Deuxième partie : trois réglages de plus dans la copie jetable, absents = aucun effet.  python3 copie-petits-2.py <copie déjà passée par copie-petits.py>
same : les adversaires simulés reçoivent les points du même barème que le joueur ; night : énergie rendue en plus chaque jour ; staff : part gardée des bonus du staff en match."""
import os, sys
out = sys.argv[1]; assert '/pt/' in os.path.realpath(out), 'copie jetable seulement'
p = os.path.join(out, 'src/engine.js'); s = open(p).read()
for a, b in [
 ("const award = Math.max(1, Math.round(basePts * share * tierMul));", "const table = rules.same && rules.points?.[ev.level], key = table && Object.keys(table).map(Number).sort((x, y) => x - y);\n    const award = table ? table[key.find(k => k > place) ?? key.at(-1)] : Math.max(1, Math.round(basePts * share * tierMul));"),
 ("state.player.energy + 3.2 + (state.player.attrs.recovery || 40) / 38", "state.player.energy + 3.2 + (rules.night || 0) + (state.player.attrs.recovery || 40) / 38"),
 ("attrs[k] = clamp(attrs[k]+v, 1, 100);\n  return {...player, attrs};", "attrs[k] = clamp(attrs[k]+v*(rules.staff ?? 1), 1, 100);\n  return {...player, attrs};"),
]: assert s.count(a) == 1, (s.count(a), a[:60]); s = s.replace(a, b)
open(p, 'w').write(s)
