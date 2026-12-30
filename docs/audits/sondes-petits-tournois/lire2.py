"""Lecture par profil. python3 lire2.py <dossier> : rang médian, réel/attendu, bilans négatifs dans les 100, meilleur rang du cas de référence dès S3, points par rang."""
import json,glob,os,sys,statistics as st
R={}
for f in glob.glob(sys.argv[1]+'/*.txt'):
    c,g,p=os.path.basename(f)[:-4].rsplit('_',2); L=[json.loads(x) for x in open(f) if x[0]=='{']
    if L: R.setdefault(p,{}).setdefault(c,{})[g]=L
for p in sorted(R):
    print('\n'+p)
    for c,G in sorted(R[p].items()):
        L=list(G.values()); N=min(map(len,L)); a=[x for l in L for x in l if x['s']>1]
        m=lambda k,s:st.median(l[s-1][k] for l in L)
        pt=[round(st.mean(l[9]['pts'][i] for l in L)) for i in(1,2,3,4)]
        print(f"  {c:22} n{len(L)} rang {' '.join('S%d:%.0f'%(s,m('rang',s)) for s in(3,5,10,15,20,25,30) if s<=N)} | r/a {sum(x['V_'] for x in a)/sum(x['att'] for x in a):.3f} | nég100 {sum(x['rang']<=100 and x['V_']<x['D'] for x in a)}/{len(a)} | min S3+ {min(x['rang'] for l in L for x in l if x['s']>=3)} | V-D {st.mean(x['V_'] for x in a):.0f}-{st.mean(x['D'] for x in a):.0f} | moy rang S3+ {st.mean(x['rang'] for x in a if x['s']>2):.0f} | pts #10,50,100,200 S10 {pt}")
