"""Cinq critères du protocole. python3 criteres.py <dossier> [saisons]. Refuse des échantillons différents."""
import json,glob,sys,os,statistics as st
D=sys.argv[1]; med=lambda l: st.median(l) if l else float('nan')
def charge(D):
    R={}
    for f in glob.glob(f'{D}/*.txt'):
        c,g,l,m=os.path.basename(f)[:-4].split('_'); L=[json.loads(x) for x in open(f) if x[0]=='{']
        R.setdefault(c,{}).setdefault((l,m),{})[g]=L
    return R
def resume(R,S,base='A'):
    out={}
    for c,P in R.items():
        o={}; y=lambda k:[r for L in P.get(k,{}).values() for r in L if r['s']>1]; ser=lambda k,s,f:med([L[s-1][f] for L in P.get(k,{}).values() if len(L)>=s])
        deb=y(('debutant','avise'))+y(('debutant','intensif')); o['neg']=sum(r['rang']<=100 and r['V_']<r['D'] for r in deb); o['nd']=len(deb)
        o['ref']=[ser(('debutant','intensif'),s,'rang') for s in (1,2,3,5)]
        for l in ('80','85'): o['r'+l]=[(ser((l,'avise'),s,'rang'),ser((l,'avise'),s,'rangNiv')) for s in S]
        o['r65']=[(ser(('65','avise'),s,'rang'),ser(('65','avise'),s,'rangNiv')) for s in S]; o['rdeb']=[(ser(('debutant','avise'),s,'rang'),ser(('debutant','avise'),s,'rangNiv')) for s in S]
        o['ferme']=[ser(('85','ferme'),s,'rang') for s in S]
        o['ratio']={k:sum(r['V_'] for r in y(k))/max(1e-9,sum(r['att'] for r in y(k))) for k in P}
        o['V']={k:(st.mean(r['V_'] for r in y(k)),st.mean(r['D'] for r in y(k)),st.mean(r['tournois'] for r in y(k)),st.mean(r['titres'] for r in y(k))) for k in P}
        A=[r for k in P for r in y(k)]; o['top10']=st.mean(r['top10reste'] for r in A); o['spear']=med([r['spear'] for r in A]); out[c]=o
    for c,o in out.items():
        b=out[base]; pro=[k for k in (('80','avise'),('85','avise'),('85','ferme')) if k in o['V'] and k in b['V']]
        o['hausse']=max([o['V'][k][0]/b['V'][k][0]-1 for k in pro] or [0])
        ok=lambda a,n: a<=2*n or a-n<=15
        o['ok']=[o['neg']<=.01*o['nd'] and o['ref'][2]>100 and o['ref'][3]>100, all(ok(a,n) for l in('80','85') for a,n in o['r'+l]), all(f>=a[0]-5 for f,a in zip(o['ferme'],o['r85'])), all(.9<=x<=1.1 for x in o['ratio'].values()) and o['hausse']<=.25, o['top10']>=6 and o['spear']>=.9]
    return out
if __name__=='__main__':
    R=charge(D); S=[int(x) for x in sys.argv[2].split(',')]
    for c,o in resume(R,S).items():
        f=lambda l:' '.join(f'{a:.0f}/{n:.0f}' for a,n in l)
        print(f"\n== {c} critères {''.join('OK '[0:2]+' ' if x else '-- ' for x in o['ok'])} neg {o['neg']}/{o['nd']} ref {o['ref']} hausse {o['hausse']:+.0%} top10 {o['top10']:.1f} spear {o['spear']}")
        print('  déb',f(o['rdeb']),'| 65',f(o['r65']),'| 80',f(o['r80']),'| 85',f(o['r85']),'| ferme',o['ferme'])
        print('  réel/attendu',{'-'.join(k):round(v,2) for k,v in o['ratio'].items()}); print('  V-D/tournois/titres',{'-'.join(k):'%.0f-%.0f/%.0f/%.1f'%v for k,v in o['V'].items()})
