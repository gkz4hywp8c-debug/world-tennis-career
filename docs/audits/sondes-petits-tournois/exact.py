"""Compléments de lecture.  python3 exact.py : écart ancien/nouveau par profil (permutation), risque du critère 1, perte 5 saisons après la bascule"""
import json, random, statistics as st
from pathlib import Path
V='B+C5+D+E+O+T+Y'; L=lambda f:[json.loads(l) for l in open(f) if l[0]=='{']; rng=random.Random(5)
def ic(x,n=10000): y=sorted(st.mean(rng.choices(x,k=len(x))) for _ in range(n)); return '[%.1f ; %.1f]'%(y[int(.025*n)],y[int(.975*n)-1])
T=lambda x:100*sum(a['V_'] for a in x[1:])/sum(a['att'] for a in x[1:])
for p in('gere','mal','ref'):
    X={}
    for n,d,gs in(('ancien 801-810','t',range(801,811)),('vérif 1001-1020','vmain',range(1001,1021)),('complément 1201-1240','vcomp',range(1201,1241))):
        c=[L(f'{d}/{V}_{g}_{p}.txt') for g in gs if Path(f'{d}/{V}_{g}_{p}.txt').exists()]
        if not c: continue
        r=[T(x) for x in c]; X[n]=r; m=[min(a['rang'] for a in x if a['s']>=3) for x in c]
        print(f'{p:5} {n:22} {len(c)} carrières : {st.mean(r):.1f} {ic(r)} | par carrière {min(r):.1f} à {max(r):.1f}, hors bande {sum(not 90<=y<=110 for y in r)} | meilleur rang min {min(m)}, carrières entrées dans le Top 100 : {sum(y<=100 for y in m)}, saisons {sum(a["rang"]<=100 for x in c for a in x[2:])}, négatives {sum(a["rang"]<=100 and a["V_"]<a["D"] for x in c for a in x[1:])}')
        for x in c:
            for a in x[2:]:
                if p=='ref' and a['rang']<=100: print('      entrée : saison',a['s'],'rang',a['rang'],a['V_'],'v',a['D'],'d, niveau',a['niv'])
    t=sum(X.values(),[]); print(f'{p:5} tous tirages ensemble {len(t)} : {st.mean(t):.1f} {ic(t)}\n')
