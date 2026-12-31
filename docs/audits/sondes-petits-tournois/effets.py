"""Effets sur 30 saisons : victoires, rangs, titres, progression.  python3 effets.py <dossier>   (intervalles : carrières entières, écarts appariés par graine)"""
import json, random, statistics as st, sys
from collections import Counter
from pathlib import Path
d = Path(sys.argv[1]); V = 'B+C5+D+E+O+T+Y'; rng = random.Random(7); med = st.median
lit = lambda f: [json.loads(l) for l in f.read_text().splitlines() if l.startswith('{')]
def ic(x, f=st.mean, n=5000):
    y = sorted(f(rng.choices(x, k=len(x))) for _ in range(n)); return '[%+.2f ; %+.2f]' % (y[int(.025*n)], y[int(.975*n)-1])
M = {'victoires/s': lambda L: st.mean(r['V_'] for r in L[1:]), 'défaites/s': lambda L: st.mean(r['D'] for r in L[1:]), '% gagnés': lambda L: 100*sum(r['V_'] for r in L[1:])/max(1, sum(r['V_']+r['D'] for r in L[1:])),
 'titres/s': lambda L: st.mean(r['titres'] for r in L[1:]), 'niveau S5': lambda L: L[4]['niv'], 'niveau S10': lambda L: L[9]['niv'], 'niveau S20': lambda L: L[19]['niv'], 'niveau S30': lambda L: L[29]['niv'], 'niveau max': lambda L: max(r['niv'] for r in L),
 'argent S30 M': lambda L: L[29]['argent']/1e6, 'saisons Top100': lambda L: sum(r['rang'] <= 100 for r in L), 'saisons Top10': lambda L: sum(r['rang'] <= 10 for r in L), 'saisons n°1': lambda L: sum(r['rang'] == 1 for r in L), 'négatif en Top100': lambda L: sum(r['rang'] <= 100 and r['V_'] < r['D'] for r in L[1:])}
for p in ('mal', 'ref', 'moyen', 'gere', '65', '75', '80', '85', '90', '65p', '85p', '65m'):
    X = {v: {int(f.stem.rsplit('_', 2)[1]): lit(f) for f in d.glob(f'{v}_*_{p}.txt')} for v in ('A', V)}
    G = sorted(g for g in X[V] if g in X['A'] or p == '65m'); vs = ('A', V) if p != '65m' else (V,)
    if not G: continue
    print(f'\n## {p} ({len(G)} carrières)')
    for v in vs:
        L = [X[v][g] for g in G]; print('  jeu actuel' if v == 'A' else '  allégée   ', 'rang médian', ['S%d %.0f' % (s, med(x[s-1]['rang'] for x in L)) for s in (2, 5, 10, 20, 30)], '| meilleur rang médian %.0f | déjà n°1 %d/%d | déjà Top 10 %d' % (med(min(r['rang'] for r in x) for x in L), sum(min(r['rang'] for r in x) == 1 for x in L), len(L), sum(min(r['rang'] for r in x) <= 10 for x in L)))
        T = Counter()
        for x in L:
            for r in x[1:]:
                for c, z in r['cat'].items(): T[c] += z.get('1', [0])[0]
        k = 29*len(L); print('     titres par saison :', {c: round(n/k, 2) for c, n in T.most_common() if n}, '| total compté', round(sum(T.values())/k, 2))
        if p == 'gere': print('     premier Top 100', sorted(next((r['s'] for r in x if r['rang'] <= 100), 99) for x in L), 'premier Top 10', sorted(next((r['s'] for r in x if r['rang'] <= 10), 99) for x in L))
    for n, f in M.items():
        a = [f(X[V][g]) for g in G]
        if p == '65m': print(f'   {n:18} {st.mean(a):8.2f}'); continue
        b = [f(X['A'][g]) for g in G]; print(f'   {n:18} actuel {st.mean(b):8.2f} allégée {st.mean(a):8.2f} écart {ic([x-y for x, y in zip(a, b)])}')
