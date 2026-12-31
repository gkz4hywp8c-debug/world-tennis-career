"""Carrières existantes : même carrière avec et sans les nouvelles règles.  python3 reprises.py <dossier avec règles> <dossier sans> <saison de bascule>
Intervalles à 95 % : 10 000 tirages au sort de carrières entières (différences appariées)."""
import json, random, statistics as st, sys
from pathlib import Path
da, ds, B = Path(sys.argv[1]), Path(sys.argv[2]), int(sys.argv[3])
lit = lambda f: [json.loads(l) for l in f.read_text().splitlines() if l.startswith('{')]
V = 'B+C5+D+E+O+T+Y'; rng = random.Random(20261231); med = st.median
def ic(x, f=med, n=10000):
    y = sorted(f(rng.choices(x, k=len(x))) for _ in range(n)); return '[%+.1f ; %+.1f]' % (y[int(.025*n)], y[int(.975*n)-1])
VOL = ('V', 'seed')
for p in ('moyen', 'gere', '65', '70', '75', '80', '85', '90'):
    G = sorted(int(f.stem.rsplit('_', 2)[1]) for f in da.glob(f'{V}_*_{p}.txt'))
    G = [g for g in G if (ds/f'A_{g}_{p}.txt').exists()]
    if not G: continue
    a = {g: lit(da/f'{V}_{g}_{p}.txt') for g in G}; s = {g: lit(ds/f'A_{g}_{p}.txt') for g in G}
    n = {len(x) for x in [*a.values(), *s.values()]}; assert len(n) == 1, n
    n = n.pop(); net = lambda r: {k: v for k, v in r.items() if k not in VOL}
    diff = [g for g in G if [net(r) for r in a[g][:B-1]] != [net(r) for r in s[g][:B-1]]]
    print(f'\n## {p} : {len(G)} carrières, {n} saisons, saisons 1 à {B-1} différentes : {diff or "aucune"}')
    for t in range(B-1, n+1):
        ra, rs = [a[g][t-1]['rang'] for g in G], [s[g][t-1]['rang'] for g in G]; d = [x-y for x, y in zip(ra, rs)]
        print(f' S{t:<2} rang avec {med(ra):5.0f} sans {med(rs):5.0f} | perte appariée médiane {med(d):+6.1f} {ic(d)} | perdent >25 pl. {sum(x>25 for x in d)}/{len(G)} | pire {max(d):+d} | sorties Top100 {sum(x>100>=y for x,y in zip(ra,rs))}')
    avant = {g: a[g][B-2]['rang'] for g in G}
    ret = [next((t-B+1 for t in range(B, n+1) if a[g][t-1]['rang'] <= avant[g]+5), None) for g in G]
    print(' saisons pour revenir à 5 places du rang d’avant :', ret, '| jamais', ret.count(None))
    ap = [t for t in range(B, n+1)]
    for nom, f, u in (('victoires/saison', lambda r: r['V_'], 1), ('% de matchs gagnés', None, 100), ('titres/saison', lambda r: r['titres'], 1), ('niveau fin', None, 1), ('argent fin (M)', None, 1)):
        if nom[0] == '%': h = lambda L: 100*sum(L[t-1]['V_'] for t in ap)/max(1, sum(L[t-1]['V_']+L[t-1]['D'] for t in ap))
        elif nom[:3] == 'niv': h = lambda L: L[-1]['niv']
        elif nom[:3] == 'arg': h = lambda L: L[-1]['argent']/1e6
        else: h = lambda L, f=f: st.mean(f(L[t-1]) for t in ap)
        x, y = [h(a[g]) for g in G], [h(s[g]) for g in G]; print(f'  {nom:20} avec {st.mean(x):7.2f} sans {st.mean(y):7.2f} écart {ic([i-j for i, j in zip(x, y)], st.mean)}')
    print('  bilans négatifs en Top 100 : avec', sum(a[g][t-1]['rang']<=100 and a[g][t-1]['V_']<a[g][t-1]['D'] for g in G for t in ap), 'sans', sum(s[g][t-1]['rang']<=100 and s[g][t-1]['V_']<s[g][t-1]['D'] for g in G for t in ap), 'sur', len(G)*len(ap))
