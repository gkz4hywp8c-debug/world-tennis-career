"""Banc du lot 5, étape de confirmation : le vrai code du lot 7, copié à part.  python3 copie-vrai.py <app> <sortie>
Seuls changements : règles lues dans globalThis.CONF (absent = règles d'aujourd'hui), ni écriture ni affichage."""
import os, shutil, sys
base, out = sys.argv[1], sys.argv[2]
shutil.copytree(base, out, symlinks=True, ignore=shutil.ignore_patterns('node_modules')); os.symlink(os.path.realpath(base + '/node_modules'), out + '/node_modules')
def edit(f, pairs):
    p = os.path.join(out, 'src', f); s = open(p).read()
    for a, b in pairs:
        assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
    open(p, 'w').write(s)
edit('engine.js', [("export const rules = {};", "export const rules = globalThis.REGLES ||= {};")])
edit('rules.js', [("export const sportRules = {active: false};", "export const sportRules = {active: !!globalThis.CONF};"), ("Object.assign(rules, NEW_RULES)", "Object.assign(rules, globalThis.CONF)")])
edit('app.js', [("function persist(){if(!state)return false;", "function persist(){if(!state)return false;if(globalThis.RAPIDE){state.liveMatch=match;return true;}"), ("function renderView(){", "function renderView(){if(globalThis.RAPIDE)return;")])
