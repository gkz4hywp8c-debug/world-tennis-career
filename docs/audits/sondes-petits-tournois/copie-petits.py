"""Banc de l'étude des petits tournois : copie jetable du jeu, le vrai dossier n'est jamais écrit.  python3 copie-petits.py <banc du lot 5 déjà copié par copie-vrai.py>
Ajoute deux réglages lus dans CONF, absents = aucun effet : field (rangs des tableaux) et quota (résultats de Contender comptés)."""
import os, sys
out = sys.argv[1]; assert '/pt/' in os.path.realpath(out), 'copie jetable seulement'
def edit(f, pairs):
    p = os.path.join(out, 'src', f); s = open(p).read()
    for a, b in pairs: assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
    open(p, 'w').write(s)
edit('engine.js', [
 ("const [from, to, last] = (rules.draw", "const [from, to, last] = rules.field?.[level] || (rules.draw"),
 ("const points = list.map(e => Number(e.points) || 0);\n", "let seen = 0; if (rules.quota) list = [...list].sort((a, b) => (Number(b.points) || 0) - (Number(a.points) || 0)).filter(e => !e.c || ++seen <= rules.quota);\n  const points = list.map(e => Number(e.points) || 0);\n"),
 ("export function grantRacePoints(player, pts, dayIndex=0) {", "export function grantRacePoints(player, pts, dayIndex=0, c=false) {"),
 ("player.pointHistory.push({dayIndex, points: award});\n  player.racePointHistory.push({dayIndex, points: award});", "const tag = rules.quota && c ? {c: 1} : {};\n  player.pointHistory.push({dayIndex, points: award, ...tag});\n  player.racePointHistory.push({dayIndex, points: award, ...tag});"),
 ("who.pointHistory.push({ dayIndex: dayIndex, points: award });", "const tag = rules.quota && basePts >= 50 && basePts <= 100 ? {c: 1} : {}; who.pointHistory.push({ dayIndex: dayIndex, points: award, ...tag });"),
 ("who.racePointHistory.push({ dayIndex: dayIndex, points: award });", "who.racePointHistory.push({ dayIndex: dayIndex, points: award, ...tag });"),
])
P = os.path.join(out, 'src/app.js'); s = open(P).read(); call = 'grantRacePoints(player(),pts,state.dayIndex)'; assert s.count(call) == 2 # fin de tournoi, puis abandon
s = s.replace(call, "grantRacePoints(player(),pts,state.dayIndex,/Contender/.test(currentTournament?.level||''))", 1).replace(call, "grantRacePoints(player(),pts,state.dayIndex,/Contender/.test(t?.level||''))", 1); open(P, 'w').write(s)
