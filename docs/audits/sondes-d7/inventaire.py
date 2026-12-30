"""python3 inventaire.py <dossier d7> : une ligne par carrière prévue, statut contrôlé dans le fichier (nombre de saisons, saisons consécutives, valeurs numériques, erreurs)."""
import json,os,sys,math
D=sys.argv[1]; plan=[]
for l in open(f'{D}/liste'): plan.append(('principal','res',l.split()))
for g in '123':
    for l in ('debutant','65','80','85'):
        for m in ('intensif','raisonne'): plan.append(('principal','res',['jeu','H',g,'30',l,m]))
    for l in ('debutant','65','80'): plan.append(('principal','res',['jeu3b','H',g,'10',l,'intensif']))
for f in ('l1','l2','l3','l4','l5','l6','l7','l8','l9','l10'):
    if os.path.exists(f'{D}/{f}'):
        for l in open(f'{D}/{f}'):
            t=l.split(); plan.append((t[6],t[6],t[:6]))
vus={(d,*t) for _,d,t in plan}
import glob
for f in sorted(glob.glob(f'{D}/choc/*.txt')): # partie du test déjà terminée avant la réorganisation de la file
    c,v,g,l,m=os.path.basename(f)[:-4].split('-')
    if ('choc',c,v,g,'5',l,m) not in vus: plan.append(('choc','choc',[c,v,g,'5',l,m]))
def statut(p,t):
    c,v,g,n,l,m=t
    if not os.path.exists(p): return 'à faire',0
    X=open(p).read().splitlines(); R=[]
    for x in X:
        if x[:1]!='{': return ('échouée' if x.strip() else 'en cours'),0
        r=json.loads(x)
        if any(isinstance(a,float) and not math.isfinite(a) for a in r.values()) or r['rang'] is None or not 1<=r['rang']<=501: return 'échouée',len(R)
        if (r['V'],str(r['seed']),r['lvl'],r['mode'],r['s'])!=(v,g,l,m,len(R)+1): return 'échouée',len(R)
        R.append(r)
    if not R: return 'en cours',0
    return ('terminée' if len(R)==int(n) and 'recrues' in R[-1] else 'échouée'),len(R)
if __name__=='__main__':
    out=[]; 
    for serie,d,t in plan:
        s,n=statut(f"{D}/{d}/{t[0]}-{t[1]}-{t[2]}-{t[4]}-{t[5]}.txt",t); out.append((serie,t,s,n))
    from collections import Counter
    for k,n in sorted(Counter((o[0],o[2]) for o in out).items()): print(k,n)
    json.dump(out,open(f'{D}/inventaire.json','w'))
