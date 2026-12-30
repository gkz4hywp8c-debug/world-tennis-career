"""Cinq critères du lot 5. python3 lot5.py <dossier> <saisons lues, ex. 5,10> [graines]"""
import json,glob,sys,os,statistics as st
D=sys.argv[1]; Y=[int(x) for x in sys.argv[2].split(',')]; G=sys.argv[3].split(',') if len(sys.argv)>3 else None
med=lambda l: st.median(l) if l else float('nan')
R={}
for f in glob.glob(f'{D}/*.txt'):
    c,g,p=os.path.basename(f)[:-4].rsplit('_',2)
    if G and g not in G: continue
    L=[json.loads(x) for x in open(f) if x[0]=='{']
    if L: R.setdefault(c,{}).setdefault(p,{})[g]=L
B=R['A']
def an(P,k): return [r for L in P.get(k,{}).values() for r in L if r['s']>1]
def at(P,k,s,f): return med([L[s-1][f] for L in P.get(k,{}).values() if len(L)>=s])
for c,P in sorted(R.items()):
    ens={k:sorted(v) for k,v in P.items()}; g=sorted(set(map(tuple,ens.values())))
    if len(P)<11 or len(g)>1: print('\n==',c,'incomplet',{k:len(v) for k,v in ens.items()}); continue
    deb=[r for k in('mal','ref','moyen') for r in an(P,k)]; neg=sum(r['rang']<=100 and r['V_']<r['D'] for r in deb)
    refS=[r['rang'] for L in P['ref'].values() for r in L if r['s']>=3]
    k1=neg<=.01*len(deb) and min(refS)>100
    ok=lambda a,n:a<=2*n or a-n<=15
    rk={l:[(at(P,l,s,'rang'),at(P,l,s,'rangNiv')) for s in Y] for l in('65','75','80','85','90')}
    k2=all(ok(a,n) for l in('80','85') for a,n in rk[l])
    petit={l:[at(P,l+'p',s,'rang') for s in Y] for l in('65','85')}
    k3=all(x>=rk[l][i][0]-5 for l in petit for i,x in enumerate(petit[l]))
    ra={k:sum(r['V_'] for r in an(P,k))/max(1e-9,sum(r['att'] for r in an(P,k))) for k in P}
    same=lambda k:[r for gr,L in B[k].items() if gr in P[k] for r in L if r['s']>1]
    ha={k:st.mean(r['V_'] for r in an(P,k))/st.mean(r['V_'] for r in same(k))-1 for k in('80','85','85p')}
    k4=all(.9<=x<=1.1 for x in ra.values()) and max(ha.values())<=.25
    A=[r for k in P for r in an(P,k)]; t10=st.mean(r['top10reste'] for r in A if r['top10reste'] is not None); sp=med([r['spear'] for r in A]); k5=t10>=6 and sp>=.9
    fst=lambda n:[next((r['s'] for r in L if r['rang']<=n),None) for L in P['gere'].values()]
    f=lambda l:' '.join(f'{a:.0f}/{n:.0f}' for a,n in l)
    print(f"\n== {c}  [{' '.join('OK' if x else '--' for x in(k1,k2,k3,k4,k5))}] graines {len(g[0])} | nég {neg}/{len(deb)}, réf min {min(refS)} | hausse {' '.join(f'{k}:{v:+.0%}' for k,v in ha.items())} | top10 {t10:.1f} lien {sp:.2f} | bien géré Top100 S{fst(100)} Top10 S{fst(10)}")
    print('   rang/rang de niveau',' | '.join(f'{l}: {f(v)}' for l,v in rk.items()),'| petits',petit)
    print('   réel/attendu',' '.join(f'{k}:{v:.2f}' for k,v in sorted(ra.items())))
    print('   V-D par saison',' '.join('%s:%.0f-%.0f(%.1f)'%(k,st.mean(r['V_'] for r in an(P,k)),st.mean(r['D'] for r in an(P,k)),st.mean(r['titres'] for r in an(P,k))) for k in sorted(P)))
