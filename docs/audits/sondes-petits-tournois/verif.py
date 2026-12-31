"""Lecture indépendante de la vérification (aucune ligne reprise de lot5.py).  python3 verif.py <dossier> <variante> [tirages]
Seuils d'origine du lot 5. Intervalles à 95 % : 10 000 tirages au sort de carrières entières."""
import json, random, statistics as st, sys
from collections import defaultdict
from pathlib import Path
dossier, V = Path(sys.argv[1]), sys.argv[2]
B = 10000 if len(sys.argv) < 4 else int(sys.argv[3])
DEB, TOUS, LUES = ('mal', 'ref', 'moyen'), ('mal', 'ref', 'moyen', 'gere', '65', '75', '80', '85', '90', '65p', '85p'), (5, 10, 20, 30)
data = defaultdict(dict)
for f in dossier.glob('*.txt'):
    v, g, p = f.stem.rsplit('_', 2)
    if v in ('A', V): data[v, p][int(g)] = [json.loads(l) for l in f.read_text().splitlines() if l.startswith('{')]
G = sorted(set.intersection(*(set(data[v, p]) for v in ('A', V) for p in TOUS)))
assert all(len(data[v, p][g]) == 30 for v in ('A', V) for p in TOUS for g in G), 'saisons manquantes'
S = lambda v, p, g: data[v, p][g]
utile = lambda L: [r for r in L if r['s'] >= 2]
rng = random.Random(20261231)
def ic(f, n=B):
    x = sorted(f(rng.choices(G, k=len(G))) for _ in range(n)); return x[int(.025 * n)], x[int(.975 * n) - 1]
VIC = {(v, p, g): sum(r['V_'] for r in utile(S(v, p, g))) for v in ('A', V) for p in TOUS for g in G}
ATT = {(v, p, g): sum(r['att'] for r in utile(S(v, p, g))) for v in ('A', V) for p in TOUS for g in G}
NEG = {(v, g): sum(r['rang'] <= 100 and r['V_'] < r['D'] for p in DEB for r in utile(S(v, p, g))) for v in ('A', V) for g in G}
REF = {(v, g): min(r['rang'] for r in S(v, 'ref', g) if r['s'] >= 3) for v in ('A', V) for g in G}
CIR = {(v, g): ([r['top10reste'] for p in TOUS for r in utile(S(v, p, g)) if r['top10reste'] is not None], [r['spear'] for p in TOUS for r in utile(S(v, p, g))]) for v in ('A', V) for g in G}
taux = lambda v, p: (lambda gs: sum(VIC[v, p, g] for g in gs) / sum(ATT[v, p, g] for g in gs))
hausse = lambda p: (lambda gs: sum(VIC[V, p, g] for g in gs) / sum(VIC['A', p, g] for g in gs) - 1)
rang = lambda v, p, s, cle='rang': (lambda gs: st.median(S(v, p, g)[s - 1][cle] for g in gs))
neg = lambda v: (lambda gs: sum(NEG[v, g] for g in gs) / (87 * len(gs)))
def verdict(v, gs):
    k2 = all(a <= 2 * n or a - n <= 15 for p in ('80', '85') for s in LUES for a, n in [(rang(v, p, s)(gs), rang(v, p, s, 'rangNiv')(gs))])
    k3 = all(rang(v, p + 'p', s)(gs) >= rang(v, p, s)(gs) - 5 for p in ('65', '85') for s in LUES)
    k5 = st.mean(x for g in gs for x in CIR[v, g][0]) >= 6 and st.median(x for g in gs for x in CIR[v, g][1]) >= .9
    return dict(k1a=neg(v)(gs) <= .01, k1b=min(REF[v, g] for g in gs) > 100, k2=k2, k3=k3, k4a=all(.9 <= taux(v, p)(gs) <= 1.1 for p in TOUS), k4b=v == 'A' or max(hausse(p)(gs) for p in ('80', '85', '85p')) <= .25, k5=k5)
print(len(G), 'graines', G[0], 'à', G[-1])
for v in ('A', V):
    print('\n#', v, verdict(v, G)); print(' débutants négatifs Top100 : %d/%d = %.2f %% [%.2f ; %.2f]' % (sum(NEG[v, g] for g in G), 87 * len(G), 100 * neg(v)(G), *(100 * x for x in ic(neg(v)))))
    print(' référence, meilleur rang par carrière', sorted(REF[v, g] for g in G))
    e = [r for g in G for r in S(v, 'ref', g) if r['s'] >= 3 and r['rang'] <= 100]; print('  saisons Top100', len(e), '/', 28 * len(G), [(r['s'], r['rang'], r['V_'], r['D'], round(r['niv'])) for r in e][:15] if v != 'A' else '')
    for p in ('80', '85'): print(' critère 2', p, ['S%d %.0f/%.0f' % (s, rang(v, p, s)(G), rang(v, p, s, 'rangNiv')(G)) for s in LUES])
    print(' critère 5 : Top 10 gardé %.2f, lien %.3f' % (st.mean(x for g in G for x in CIR[v, g][0]), st.median(x for g in G for x in CIR[v, g][1])))
    for p in ('65', '85'):
        ec = {g: st.mean(S(v, p + 'p', g)[s]['rang'] - S(v, p, g)[s]['rang'] for s in range(2, 30)) for g in G}; m = lambda gs: st.mean(ec[g] for g in gs)
        ko = [s for s in range(3, 31) if rang(v, p + 'p', s)(G) < rang(v, p, s)(G) - 5]
        print(' critère 3', p, 'grands/petits', ['S%d %.0f/%.0f' % (s, rang(v, p, s)(G), rang(v, p + 'p', s)(G)) for s in LUES], '| écart moyen %+.1f [%+.1f ; %+.1f]' % (m(G), *ic(m)), '| carrières où les petits gagnent', sum(x < 0 for x in ec.values()), '| saisons', ko)
n = max(100, B // 20); t = [verdict(V, rng.choices(G, k=len(G))) for _ in range(n)]; print('\nPart des', n, 'rééchantillonnages où chaque critère est rempli', {k: round(sum(x[k] for x in t) / n, 3) for k in t[0]})
for i in range(0, len(G), 10): print(' par 10 :', G[i], verdict(V, G[i:i + 10]))
print('\n# Critère 4')
for p in TOUS:
    f = taux(V, p); a, b = ic(f); par = {g: f([g]) for g in G}
    per = [sum(r['V_'] for g in G for r in S(V, p, g) if x <= r['s'] <= y) / sum(r['att'] for g in G for r in S(V, p, g) if x <= r['s'] <= y) for x, y in ((2, 10), (11, 20), (21, 30))]
    print(f" {p:6} {100*f(G):6.1f} % [{100*a:.1f} ; {100*b:.1f}] jeu actuel {100*taux('A', p)(G):.1f} | hors bande {sum(not .9 <= x <= 1.1 for x in par.values())}/{len(G)}, de {100*min(par.values()):.1f} à {100*max(par.values()):.1f} | blocs de 5 {[round(100*f(G[i:i+5]), 1) for i in range(0, len(G), 5)]} | périodes {[round(100*x, 1) for x in per]}")
for p in ('80', '85', '85p'): f = hausse(p); print(' hausse', p, '%+.1f %% [%+.1f ; %+.1f]' % (100 * f(G), *(100 * x for x in ic(f))))
