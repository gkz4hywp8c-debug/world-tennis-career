"""Copies jetables du jeu pour chiffrer des solutions. Ne modifie jamais app/. python3 variantes.py <app> <dossier de sortie>"""
import os, shutil, sys
base, out = sys.argv[1], sys.argv[2]
def make(name, edits):
    d = os.path.join(out, 'v-' + name)
    shutil.copytree(base, d, symlinks=True)
    for f, a, b in edits:
        p = os.path.join(d, 'src', f); s = open(p).read()
        assert s.count(a) == 1, (name, a)
        open(p, 'w').write(s.replace(a, b))
E1 = "  state.player.energy = clamp(state.player.energy + 3.2 + "
FORME = [
 ('engine.js', "    o.form = clamp((o.form ?? 50) + (o.energy > 75 ? 0.25 : -0.15), 25, 95);", "    o.form = clamp((o.form ?? 50) + (50 - (o.form ?? 50)) * .02 + (Math.random() - .5) * 2.4, 25, 95);"),
 ('engine.js', "  state.player.form = clamp(state.player.form + (state.player.energy > 70 ? 0.2 : -0.1), 10, 95);", "  state.player.form = clamp(state.player.form + (50 - state.player.form) * .02, 10, 95);"),
 ('engine.js', "cycle*.32 + (state.player.energy<35?-.45:.05), 10, 95)", "cycle*.32 + (state.player.energy<35?-.45:0), 10, 95)")]
MENTAL = [
 ('engine.js', E1, "  state.player.stress = clamp((state.player.stress ?? 20) + (20 - (state.player.stress ?? 20)) * .06, 0, 100);\n  state.player.confidence = clamp((state.player.confidence ?? 50) + (50 - (state.player.confidence ?? 50)) * .04, 10, 95);\n" + E1),
 ('app.js', "player().stress=clamp((player().stress||20)+(r.win?-3:5)", "player().stress=clamp((player().stress??20)+(r.win?-3:5)")]
ENERGIE = [('engine.js', "const workload = match.bestOf === 5 ? 36 : 24;", "const workload = match.bestOf === 5 ? 18 : 12;")]
make('forme', FORME); make('mental', MENTAL); make('tout', FORME + MENTAL); make('tout-en', FORME + MENTAL + ENERGIE)
