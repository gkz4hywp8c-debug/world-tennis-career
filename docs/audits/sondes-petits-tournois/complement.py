"""Détails pour le rapport. python3 complement.py <dossier>"""
import json,glob,os,sys,statistics as st
R={}
for f in glob.glob(sys.argv[1]+'/*.txt'):
    c,g,p=os.path.basename(f)[:-4].rsplit('_',2); R.setdefault(c,{}).setdefault(p,{})[g]=[json.loads(x) for x in open(f) if x[0]=='{']
for c,P in sorted(R.items()):
    print('\n'+c)
    e=[x for L in P['ref'].values() for x in L if x['s']>=3 and x['rang']<=100]
    print(' ref Top100:',len(e),'saisons, rangs',min(x['rang'] for x in e) if e else '','-',max(x['rang'] for x in e) if e else '','| première S',min(x['s'] for x in e) if e else '','| V-D moy',round(st.mean(x['V_'] for x in e)) if e else '',round(st.mean(x['D'] for x in e)) if e else '','| niveau',round(st.mean(x['niv'] for x in e)) if e else '','| carrières',sum(any(x['s']>=3 and x['rang']<=100 for x in L) for L in P['ref'].values()))
    print(' ref niveau S1/S15/S20',[round(st.median(L[s]['niv'] for L in P['ref'].values())) for s in(0,14,19)])
    for p in('mal','ref','moyen','gere','65','75','80','85','90'):
        L=list(P[p].values()); a=[x for l in L for x in l]
        b=sorted(min(x['rang'] for x in l) for l in L)
        print(f"  {p:6} meilleur rang médian {st.median(b):.0f} ({b[0]}-{b[-1]}) | carrières passées Top10 {sum(x<=10 for x in b)}/{len(b)} | n1 {sum(x==1 for x in b)} | titres/saison {st.mean(x['titres'] for x in a):.1f} | nég100 {100*sum(x['rang']<=100 and x['V_']<x['D'] for x in a if x['s']>1)/sum(x['s']>1 for x in a):.0f}% | saisons Top100 {100*st.mean(x['rang']<=100 for x in a):.0f}% | argent S10/S30 {st.median(l[9]['argent'] for l in L)/1e6:.1f}/{st.median(l[29]['argent'] for l in L)/1e6:.1f} | stress {st.mean(x['stress'] for x in a):.0f} blessé {st.mean(x['blesse'] for x in a):.1f}")
