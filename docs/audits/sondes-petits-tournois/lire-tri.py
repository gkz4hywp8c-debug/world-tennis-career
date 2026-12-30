import json,glob,os,sys
from statistics import median as m, mean
R={}
for f in glob.glob(sys.argv[1]+'/*.txt'):
    c,g,p=os.path.basename(f)[:-4].rsplit('_',2); L=[json.loads(x) for x in open(f) if x[0]=='{']
    if L: R.setdefault(c,{}).setdefault(p,{})[g]=L
Y=[int(x) for x in (sys.argv[2] if len(sys.argv)>2 else '3,5,8,10,12').split(',')]
for c in sorted(R):
    P=R[c]; rk=lambda p,s:m([L[s-1]['rang'] for L in P[p].values()]) if p in P else None
    print('\n'+c,{p:len(v) for p,v in P.items()})
    for a,b in(('65','65p'),('85','85p')):
        if a in P and b in P:
            print(f'  {a} grands/petits :',' '.join(f'S{s} {rk(a,s):.0f}/{rk(b,s):.0f}{"" if rk(b,s)>=rk(a,s)-5 else " ✘"}' for s in Y),'| 65m '+' '.join('%.0f'%rk('65m',s) for s in Y) if a=='65' and '65m' in P else '')
    v=lambda p:mean(r['V_'] for L in P[p].values() for r in L if r['s']>1); d=lambda p:mean(r['D'] for L in P[p].values() for r in L if r['s']>1)
    print('  V-D',' '.join('%s:%.0f-%.0f'%(p,v(p),d(p)) for p in sorted(P)))
