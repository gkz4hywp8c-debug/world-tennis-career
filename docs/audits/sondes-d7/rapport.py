"""Tableaux Markdown du rapport D7 : python3 rapport.py <dossier d7>. Refuse toute comparaison sur des échantillons différents."""
import json,glob,os,sys,statistics as st
D=sys.argv[1]; NOM={'A':'A','B':'B','C':'C','D':'D','F':'E','I':'S','J':'U','E':'Z','G':'R','H':'T','K':'K','M':'S6','N':'S8'}; ORD='ABCDFIKJEGHMN'
LV=[('debutant','Débutant (48)'),('65','Intermédiaire (65)'),('80','Pro (80)'),('85','Pro (85)')]
med=lambda l:st.median(l) if l else float('nan')
def charge(dos,ns,pref='jeu-'):
    R=[]
    for f in glob.glob(f'{D}/{dos}/{pref}*.txt')+glob.glob(f"{D}/{dos}/{pref[:-1]}sout-*.txt"):
        L=[json.loads(x) for x in open(f) if x[0]=='{']
        assert len(L)==ns and 'recrues' in L[-1],f; R+=L
    for g in {(r['lvl'],r['mode']) for r in R}:
        E={}
        for r in R:
            if (r['lvl'],r['mode'])==g: E.setdefault(r['V'],set()).add((r['seed'],r['s']))
        assert len({frozenset(e) for e in E.values()})==1,(dos,g,{v:len(e) for v,e in E.items()})
    return R
def vs(R): return [v for v in ORD if any(r['V']==v for r in R)]
def T(h,rows):
    print('| '+' | '.join(h)+' |'); print('|'+'---|'*len(h))
    for r in rows: print('| '+' | '.join(str(x) for x in r)+' |')
    print()
f0=lambda x:'–' if x!=x else f'{x:.0f}'
def paliers(R,S):
    for l,n in LV:
        X=[r for r in R if r['lvl']==l]
        if not X: continue
        print(f'**{n}**\n'); T(['Système']+[f'S{s}' for s in S]+['V–D par saison','Titres/saison','Tournois','Saisons dans le top 100 (bilan négatif)','Saisons dans le top 50 (bilan négatif)'],
          [[NOM[v]]+['#'+f0(med([r['rang'] for r in X if r['V']==v and r['s']==s]))+' / #'+f0(med([r['rangNiv'] for r in X if r['V']==v and r['s']==s])) for s in S]+(lambda y:[f"{f0(med([r['V_'] for r in y]))}–{f0(med([r['D'] for r in y]))}",f"{st.mean([r['titres'] for r in y]):.1f}",f0(med([r['tournois'] for r in y])),*[f"{sum(r['rang']<=k for r in y)} ({sum(r['rang']<=k and r['V_']<r['D'] for r in y)}) / {len(y)}" for k in (100,50)]])([r for r in X if r['V']==v and r['s']>1]) for v in vs(R)])
def points(R):
    for l,n in LV:
        X=[r for r in R if r['lvl']==l and r['s']>1]
        if not X: continue
        print(f'**{n}**\n'); T(['Système','Points gagnés','Points comptés','À défendre','Défendus','Perte après expiration','Rang après 8 sem. d’arrêt','Rang après 26 sem.','Race fin de saison','Part de points sans victoire'],
         [[NOM[v]]+(lambda y:[f0(med([r[k] for r in y])) for k in ('gagnes','comptes','aDef','defendus','perte')]+['#'+f0(med([r[k][1] for r in y])) for k in ('arret8','arret26')]+['#'+f0(med([r['race'] for r in y])),f"{100*sum(r['zeroPts'] for r in y)/max(1,sum(r['gagnes'] for r in y)):.0f} %"])([r for r in X if r['V']==v]) for v in vs(R)])
def corr(a,b):
    def rk(a):
        s=sorted(range(len(a)),key=lambda i:a[i]);r=[0]*len(a);i=0
        while i<len(s):
            j=i
            while j+1<len(s) and a[s[j+1]]==a[s[i]]: j+=1
            for k in range(i,j+1): r[s[k]]=(i+j)/2
            i=j+1
        return r
    a,b=rk(a),rk(b);m,n=st.mean(a),st.mean(b);return sum((x-m)*(y-n) for x,y in zip(a,b))/(sum((x-m)**2 for x in a)*sum((y-n)**2 for y in b))**.5
def coher(R):
    T(['Système','Saisons','Top 100 à bilan négatif','Top 50 à bilan négatif','Top 100 avec moins d’une victoire sur quatre','Rang trop haut de plus de 50 places','Rang trop bas de plus de 50 places','Écart médian','Lien rang/résultats (1 = parfait)'],
     [[NOM[v]]+(lambda y:[len(y),sum(r['rang']<=100 and r['V_']<r['D'] for r in y),sum(r['rang']<=50 and r['V_']<r['D'] for r in y),sum(r['rang']<=100 and r['V_']<.25*(r['V_']+r['D']) for r in y),f"{100*sum(r['sport']-r['rang']>50 for r in y)/len(y):.0f} %",f"{100*sum(r['rang']-r['sport']>50 for r in y)/len(y):.0f} %",f0(med([abs(r['rang']-r['sport']) for r in y])),f"{corr([r['rang'] for r in y],[r['sport'] for r in y]):.2f}"])([r for r in R if r['V']==v and r['s']>1]) for v in vs(R)])
def talent(R):
    out=[]
    for l,n in LV:
        for v in vs(R):
            X={}
            for r in R:
                if r['V']==v and r['lvl']==l: X.setdefault(r['seed'],[]).append(r)
            if not X: continue
            o=[NOM[v]]
            for k in (100,50,10):
                a=[next((r['s'] for r in sorted(x,key=lambda r:r['s']) if r['rang']<=k and r['V_']>r['D']),None) for x in X.values()]; b=[q for q in a if q]
                o.append(f"{len(b)}/{len(a)}"+(f" · S{f0(med(b))}" if b else ''))
            o.append('#'+f0(med([min([r['rang'] for r in x if r['V_']>r['D']] or [501]) for x in X.values()])));out.append([n]+o)
    T(['Départ','Système','Top 100 avec bilan positif','Top 50 avec bilan positif','Top 10 avec bilan positif','Meilleur rang médian (bilan positif)'],out)
def circuit(R):
    def g(v,k,i): return f0(med([r['recrues'][k][i] for r in R if r['V']==v and r.get('recrues') and r['recrues'].get(k)]))
    def y(v,a,b,k): 
        q=[r[k] for r in R if r['V']==v and a<=r['s']<=b and r.get(k) is not None]; return f'{st.mean(q):.1f}' if q else '–'
    T(['Système','Top 10 conservé S2–5','S6–10','S11–20','S21–30','Top 100 conservé','Numéros 1 par saison','Niveau du top 10','Âge moyen du top 100','Recrues : rang après 1, 3, 5, 8 ans','Recrues passées par le top 100','par le top 10'],
     [[NOM[v],*[y(v,a,b,'top10reste') for a,b in ((2,5),(6,10),(11,20),(21,30))],y(v,2,30,'reste100'),y(v,2,30,'un'),y(v,2,30,'top10niv'),y(v,2,30,'age'),' · '.join('#'+g(v,k,0) for k in ('an1','an3','an5','an8')),*(f"{100*sum(r['recrues'][k] for r in R if r['V']==v and 'recrues' in r)/sum(r['recrues']['n'] for r in R if r['V']==v and 'recrues' in r):.1f} %" for k in ('top100','top10'))] for v in vs(R)])
    T(['Système','Points du 1er','10e','50e','100e','200e','300e','400e'],[[NOM[v]]+[f0(med([r['pts'][i] for r in R if r['V']==v and r['s']>1])) for i in range(7)] for v in vs(R)])
TOURS=['1','2','4','8','16','32','48','64','96','128','X','Q'];TN={'1':'Titre','2':'Finale','4':'Demie','8':'Quart','X':'Exempté battu d’entrée','Q':'Qualif.','16':'8es','32':'16es','48':'1er tour (48)','64':'32es ou 1er tour (64)','96':'1er tour (96)','128':'1er tour (128)'}
CAT=['WTT Futures 15','WTT Futures 25','WTT Contender 50','WTT Contender 75','WTT Contender 100','WTT 250','WTT 500','WTT 1000','Majeur','WTT Finals']
def parcat(R,quels):
    for l,n in LV:
        for v in quels:
            a={}
            Y=[r for r in R if r['V']==v and r['lvl']==l]
            for r in Y:
                for c,t in r['cat'].items():
                    for k,(q,p) in t.items(): z=a.setdefault((c,k),[0,0]);z[0]+=q;z[1]+=p
            tot=sum(p for q,p in a.values())or 1
            print(f'**{n} — système {NOM[v]}** (participations par saison ; entre parenthèses, part des points)\n')
            T(['Catégorie']+[TN[k] for k in TOURS],[[c]+[f"{a[(c,k)][0]/len(Y):.1f} ({100*a[(c,k)][1]/tot:.0f} %)" if (c,k) in a else '–' for k in TOURS] for c in CAT if any((c,k) in a for k in TOURS)])
def choc(R):
    for l,m in sorted({(r['lvl'],r['mode']) for r in R},key=lambda z:(z[0]!='debutant',z)):
        T([f'{dict(LV)[l]}, {m}','Rang S1','S2','S3','S4','S5','V–D saison 1','V–D saison 5','Saisons dans le top 100','dans le top 50'],
         [[NOM[v]]+(lambda y:['#'+f0(med([r['rang'] for r in y if r['s']==s])) for s in range(1,6)]+[f"{f0(med([r['V_'] for r in y if r['s']==s]))}–{f0(med([r['D'] for r in y if r['s']==s]))}" for s in (1,5)]+[f"{sum(r['rang']<=k for r in y)} / {len(y)}" for k in (100,50)])([r for r in R if (r['V'],r['lvl'],r['mode'])==(v,l,m)]) for v in vs([r for r in R if (r['lvl'],r['mode'])==(l,m)])])
def verif():
    ok=ko=0
    for f in glob.glob(f'{D}/rejeu/*.txt'):
        a=[json.loads(x) for x in open(f) if x[0]=='{'];b=[json.loads(x) for x in open(f.replace('/rejeu/','/res/')) if x[0]=='{']
        same=len(a)==len(b) and all(all(x.get(k)==y[k] for k in y) for x,y in zip(a,b)); ok+=same; ko+=not same
        if not same: print('ÉCART',f)
    print('rejeu identiques',ok,'différents',ko,'\n')
if __name__=='__main__':
    for t,fn in json.loads(sys.argv[2]) if len(sys.argv)>2 else []: print('###',t); eval(fn)
