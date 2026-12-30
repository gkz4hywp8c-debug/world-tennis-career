"""Écart grands/petits : par carrière et par saison. python3 ecarts.py <dossier>"""
import json,glob,os,sys,random,statistics as st
R={}
for f in glob.glob(sys.argv[1]+'/*.txt'):
    c,g,p=os.path.basename(f)[:-4].rsplit('_',2); R.setdefault(c,{}).setdefault(p,{})[g]=[json.loads(x) for x in open(f) if x[0]=='{']
random.seed(1)
for c,P in sorted(R.items()):
    print('\n'+c)
    for l in('65','85'):
        for autre in([l+'p','65m'] if l=='65' else [l+'p']):
            if autre not in P: continue
            gs=sorted(P[l]); N=len(P[l][gs[0]])
            # écart moyen par carrière S3..fin : rang(autre) - rang(grands) ; négatif = l'autre est mieux classé
            e=[st.mean(P[autre][g][s]['rang']-P[l][g][s]['rang'] for s in range(2,N)) for g in gs]
            bs=sorted(st.mean(random.choices(e,k=len(e))) for _ in range(4000))
            md=[(st.median(P[autre][g][s]['rang'] for g in gs),st.median(P[l][g][s]['rang'] for g in gs)) for s in range(2,N)]
            ko=[s+3 for s,(a,b) in enumerate(md) if a<b-5]
            print(f" {autre} - {l}: moyen {st.mean(e):+.0f} [{bs[100]:+.0f};{bs[3899]:+.0f}] par graine {[round(x) for x in e]} | saisons où l'autre gagne >5 places: {len(ko)}/{N-2} {ko}")
    r=[(g,x['s'],x['rang']) for g,L in P['ref'].items() for x in L if x['s']>=3 and x['rang']<=100]; print(' ref dans les 100:',r)
    from collections import Counter
    print(' négatifs:',Counter((k,g) for k in('mal','ref','moyen') for g,L in P[k].items() for x in L if x['s']>1 and x['rang']<=100 and x['V_']<x['D']))
    for k in('65','65p','85','85p'):
        t={}
        for L in P[k].values():
            for x in L:
                for a,b in x['parcat'].items():
                    u=t.setdefault(a,[0,0,0]); 
                    for i in range(3): u[i]+=b[i]
        print(' ',k,{a:[round(v) for v in b] for a,b in t.items()})
