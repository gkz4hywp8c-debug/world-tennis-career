"""Mutations : casse chaque correction dans une copie jetable du lot 3A et regarde quels tests échouent.
   Le verrou de texte (engine-lock) est neutralisé : on mesure la protection par le COMPORTEMENT.
   usage : mutations.py <clone lot3a> <dossier de travail> <part> <parts>"""
import sys, os, re, shutil, subprocess, json
SRC, OUT, PART, PARTS = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
A, E, G, C, K, W = 'src/app.js', 'src/engine.js', 'src/save-guard.js', 'src/career-memory.js', 'src/career-status.js', '../.github/workflows/deploy-v10.5.5.yml'
M = [
 ('TEMOIN', A, "const LIST_STEP=20", "const  LIST_STEP=20"),
 ('B04', E, "const weeksLeft = until ? (((until - startWeek) % 52) + 52) % 52 : 0;", "const weeksLeft = Math.max(0, until - startWeek);"),
 ('B04-delai', E, "const cooldown = weeksLeft < 3 ? weeksLeft : 0;", "const cooldown = 0;"),
 ('B05-semaine', A, "if(state.activeTournament){confirmLeave('Passer à la semaine suivante',simulateWeek);return;}simulateWeek();", "simulateWeek();"),
 ('B05-inscription', A, "if(state.activeTournament){confirmLeave('S’inscrire à un autre tournoi',()=>enterTournament(id,options));return;}", ""),
 ('B05-points', A, "state.racePoints=(state.racePoints||0)+pts;grantRacePoints(player(),pts,state.dayIndex);\n  // Ancien", "\n  // Ancien"),
 ('B06', E, "player.pointHistory = player.pointHistory.filter(x => Math.floor(x.dayIndex / 7) !== week - 52);\n", ""),
 ('B14-titre', A, "const title=won&&currentTournament.category!=='team'?1:0;", "const title=won?1:0;"),
 ('B14-finale', A, "if(!teamEvent && active && !active.qualMatchesLeft", "if(active && !active.qualMatchesLeft"),
 ('B14-moment', C, "const moment=isTeam(trophy)?null:addMoment", "const moment=addMoment"),
 ('B14-memoire', C, "if (!isTeam(t) && !state.careerMoments", "if (!state.careerMoments"),
 ('B15', E, "const surface = tournament?.surface || match.surface;", "const surface = match.surface==='indoor'?'hard':match.surface;"),
 ('B19-journal', A, "state.events.unshift({date:`S${previousSeason} · S${previousWeek}`,text:`Simulation", "state.events.unshift({date:`S${state.season} · S${previousWeek}`,text:`Simulation"),
 ('B19-sponsor', E, "const ledgerSeason = ledgerWeek > state.week ? state.season - 1 : state.season;", "const ledgerSeason = state.season;"),
 ('B19-imprevu', E, "const item={...surprise,season:startSeason,week:startWeek}", "const item={...surprise,season:state.season,week:startWeek}"),
 ('B19-voyage', E, "unshift({season:startSeason,week:startWeek,type:'Déplacement'", "unshift({season:state.season,week:startWeek,type:'Déplacement'"),
 ('B20', E, "tournoi${results.length>1?'s':''} du circuit simulé${results.length>1?'s':''}, dont", "matchs simulés à"),
 ('B21-jeunes', E, "prospect${retired.length>1?'s':''}", "prospère${retired.length>1?'nt':''}"),
 ('B21-ambiance', 'src/match-screen.js', "AMBIANCE TENDUE", "AMBRIANCE TENDUE"),
 ('B22', 'index.html', "https://gkz4hywp8c-debug.github.io/world-tennis-career/og.jpg", "/og.jpg"),
 ('R01', W, "    needs: tests\n", ""),
 ('R01-suite', W, "        run: npm test\n", "        run: npm test || true\n"),
 ('B01-tours', E, "round === 48 ? 32 : round === 96 ? 64 : round / 2", "round / 2"),
 ('B01-bareme', E, "const early = /Contender/.test(lvl) ? {48:.1,32:.12}[rawRound] : null;", "const early = null;"),
 ('B01-difficulte', E, "playing.push(nearest('others', levelOf(slots[2])), nearest('others', levelOf(slots[2])));", "playing.push(nearest('others', 40), nearest('others', 40));"),
 ('B01-ancienne', E, "  repairFormerDraw(migrated);\n", ""),
 ('B01-exempte-points', A, "function securedRound(active){return active.bye&&!active.roundsWon?active.drawSize:active.round;}", "function securedRound(active){return active.round;}"),
 ('B10-match', A, " if(match&&!match.finished){alert('Terminez votre match avant de vous reposer.');return;}\n", ""),
 ('B10-semaine', A, "if(state.activeTournament&&state.dayIndex%7+d>=7)", "if(false)"),
 ('B09-limite', E, "ranking <= t.maxRank * (t.points >= 1000 ? 1.5 : 2)", "true"),
 ('B09-duree', E, "export const WILD_CARD_WEEKS = 4;", "export const WILD_CARD_WEEKS = 40;"),
 ('B09-controle', A, "if(options.invitation&&invitationCandidate()?.id!==id){alert('Cette invitation n’est pas valable pour ce tournoi.');return;}", ""),
 ('Race-points', E, "    o.racePointHistory ||= []; o.racePointHistory.push({ dayIndex: state.dayIndex, points: add }); // mêmes points à la Race\n", ""),
 ('Race-double', E, "who.pointHistory = (who.pointHistory || []).filter(x => Math.floor(x.dayIndex / 7) !== Math.floor(dayIndex / 7) - 52);", "who.pointHistory ||= [];"),
 ('Race-finals', E, "(finalists ? finalists.has(o.id) : (o.ranking || 9999) <= maxRank)", "(o.ranking || 9999) <= maxRank"),
 ('Race-finals-forfait', E, ".filter(x => !x.player || entered).slice(0, 8)", ".slice(0, 8)"),
 ('B08', E, "/^opp-s\\d/.test(o.id) ? byLevel.get(o.id) : ", ""),
 ('B03-potentiel', E, "const shift = Math.max(40, potential - 2.6 * (MATURE_AGE - neo.age)) - skillOf(neo.attrs);", "const shift = 0;"),
 ('B03-croissance', E, "+ growth + noise", "+ drift + noise"),
 ('B16-attente', E, "if (state.activeTournament?.id === ev.id && state.lastTournamentWeek === week && state.lastTournamentSeason === state.season)\n", "if (false)\n"),
 ('B16-champion', E, "place = i + (run && i >= run.place ? 1 : 0);", "place = i;"),
 ('Finaliste-vainqueur', E, "if (rival && (at < 0 || at > best)) {", "if (false) {"),
 ('Finaliste-occupe', E, "(ev.id === own || !busy.has(o.id)) && ", ""),
 ('Finaliste-ancien', E, "return ev.status === 'Champion' ? {place: 0} : /^Éliminé · finale/.test(ev.status || '') ? {place: 1} : null;", "return null;"),
 ('Finaliste-abandon', A, "  recordPlayerRun(state,t,{round:reached", "  0&&recordPlayerRun(state,t,{round:reached"),
 ('Numeros-clos', A, "if(matchNumber(m.no))return matchNumber(m.no)<=matchNumber(state.settledMatchNo);", ""),
 ('Numeros-date', A, "return Number(m.startedAt)>0&&Number(m.startedAt)<(Number(state.settledMatchStart)||0);", "return false;"),
 ('Primes-1000', E, "if (tournament?.drawSize === 96 && WTT_1000_SHARES[round]) return Math.round(pool * WTT_1000_SHARES[round][win ? 1 : 0]);", ""),
 ('Garde-attente', G, "data.pendingWorldEvent = null; fixed('résultat en attente');", ""),
 ('Garde-parcours', G, "data.playerRun = null; fixed('dernier parcours');", ""),
 ('Garde-exemptions', G, "delete t.draw.byes;", ";"),
 ('L05-energie', A, "<div><b>${Math.round(p.energy)}%</b><small>Énergie</small></div>", "<div><b>${Math.round(p.fatigueLoad||0)}%</b><small>Fatigue</small></div>"),
 ('L06', K, ".slice(-size).map(h => h.ranking).filter(Boolean)", ".slice(0,size).map(h => h.ranking).filter(Boolean).reverse()"),
 ('L08', K, "export const bestRank = player => Math.min(player.bestRanking || 9999, player.ranking || 9999);", "export const bestRank = player => player.ranking || 9999;"),
 ('L10-texte', K, "rival: {popularity: 4, image: -2, stress: 7}", "rival: {popularity: 4, image: -2, stress: 2}"),
 ('L10-effet', A, "(kind==='rival'?7:2)", "(kind==='rival'?9:2)"),
 ('L11-stress', K, "clamp((p.stress || 20) - drop, 0, 100)", "clamp((p.stress ?? 20) - drop, 0, 100)"),
 ('L11-energie', A, "const energyGain=d===1?16:d*12;", "const energyGain=d===1?6:d*2;"),
 ('L14-css', 'styles.css', "color:#07111f!important;text-shadow:none!important}\n.cta-play", "}\n.cta-play"),
 ('A1-seuil', K, "[90, 'Frais'", "[10, 'Frais'"),
 ('A3-fenetre', K, "const slot = Math.floor(e.dayIndex / 7) + 52 - now;", "const slot = Math.floor(e.dayIndex / 7) + 51 - now;"),
 ('A6-suite', A, "items.slice(from,to)", "items.slice(from+1,to)"),
 ('A6-race', A, "Math.abs(i+1-own)<=5", "Math.abs(i+1-own)<=0"),
 ('R1-volontaire', A, "on=await api.persisted()||(ask&&await api.persist())", "on=await api.persisted()||(await api.persist())"),
 ('R2-delai', K, "const FIRST_REMINDER = 12, NEXT_REMINDER = 52, LATER = 8;", "const FIRST_REMINDER = 60, NEXT_REMINDER = 500, LATER = 80;"),
 ('R2-export', A, "writeExportNote(player().id,{exported", "0&&writeExportNote(player().id,{exported"),
 ('SW-precache', 'sw.js', ",'./src/career-status.js'", ""),
]
PREMIER = [(r'TEMOIN|B0[456]|B1[45]|B19|B2|R01', ['lot1-corrections']), (r'B01', ['lot2-tournois']), (r'B09|B10', ['lot2-semaine']), (r'Race|B08|B03|B16', ['lot2-circuit', 'lot2-finalisation']), (r'Finaliste|Numeros|Garde', ['lot2-finalisation', 'lot2-circuit']), (r'Primes', ['lot2-primes']), (r'L|A|R1|R2|SW', ['lot3a-clarte'])]
TOUS = sorted(f for f in os.listdir(f'{SRC}/tests') if f.endswith('.mjs'))
seul = sys.argv[5].split(',') if len(sys.argv) > 5 else None
if seul == ['TOUT']: seul = None
def test(d, files):
  r = subprocess.run(['node', '--test', '--test-concurrency=1', '--test-reporter=tap', *files], cwd=d, capture_output=True, text=True, timeout=900 if os.environ.get('COMPLET') else 200)
  return [re.sub(r'^\s*not ok \d+ - ', '', l) for l in r.stdout.splitlines() if re.match(r'\s*not ok ', l) and '/tests/' not in l and not re.search(r'not ok \d+ - tests/', l) and 'engine game logic untouched' not in l]
for n, (id, f, a, b) in enumerate(M):
  if (seul and id not in seul) or (not seul and n % PARTS != PART): continue
  root = f'{OUT}/m{PART}'; d = f'{root}/app'; shutil.rmtree(root, ignore_errors=True); os.makedirs(root)
  subprocess.run(['cp', '-r', SRC, d]); 
  for x in ['.github', 'docs', 'archives', 'README.md', 'index.html', 'sw.js', 'manifest.webmanifest']:
    if os.path.exists(f'{SRC}/../{x}'): subprocess.run(['cp', '-r', f'{SRC}/../{x}', f'{root}/{x}'])
  # verrou neutralisé : il relit le moteur intact
  shutil.copy(f'{SRC}/src/engine.js', f'{root}/engine-intact.js'); L = f'{d}/tests/helpers/engine-lock.mjs'; s = open(L).read(); s = s.replace("new URL('../../src/engine.js', import.meta.url)", "new URL('../../../engine-intact.js', import.meta.url)"); open(L, 'w').write(s)
  p = os.path.normpath(f'{d}/{f}'); s = open(p).read()
  if s.count(a) != 1: print(json.dumps({'id': id, 'ERREUR': f'motif trouvé {s.count(a)} fois'}), flush=True); continue
  open(p, 'w').write(s.replace(a, b))
  premiers = next(x for r, x in PREMIER if re.match(r, id))
  try: ko = test(d, [f'tests/{x}.test.mjs' for x in premiers])
  except subprocess.TimeoutExpired: ko = ['le test ne se termine jamais']
  etape = 'tests du lot'
  if not ko and os.environ.get('COMPLET'): ko = test(d, [f'tests/{x}' for x in TOUS if not any(x.startswith(y) for y in premiers)]); etape = 'suite complète'
  print(json.dumps({'id': id, 'detecte': len(ko) > 0, 'nb': len(ko), 'etape': etape, 'tests': [k[:140] for k in ko[:3]]}, ensure_ascii=False), flush=True)
