"""Tableaux de la confirmation. python3 tableaux.py <dossier c> <sortie.json>. Refuse des échantillons différents."""
import json,glob,os,sys,statistics as st
D,OUT=sys.argv[1:3]; ORD=['A','S+3B','S+3B+R+L','S+3E+R','S+3E+R+L','S+3E+R2+L']; S=(5,10,20,30)
P=[(('debutant','avise'),'Débutant (48), avisé'),(('debutant','intensif'),'Débutant (48), intensif'),(('debutant','ref'),'Débutant de référence (1 000 points au départ, intensif)'),(('65','avise'),'Intermédiaire (65), avisé'),(('65','ferme'),'Intermédiaire (65), petits tournois'),(('80','avise'),'Professionnel (80), avisé'),(('85','avise'),'Professionnel (85), avisé'),(('85','ferme'),'Professionnel (85), petits tournois')]
R={}
for d in ('conf','confref'):
    for f in glob.glob(f'{D}/{d}/*.txt'):
        c,g,l,m=os.path.basename(f)[:-4].split('_'); L=[json.loads(x) for x in open(f)]
        assert [r['s'] for r in L]==list(range(1,31)) and 'recrues' in L[-1],f
        R[c,(l,'ref' if d=='confref' else m),g]=L
gr=sorted({k[2] for k in R})
for c in ORD:
    for p,_ in P: assert {g for a,b,g in R if (a,b)==(c,p)}==set(gr),(c,p)
med=st.median; Y=lambda c,p:[r for g in gr for r in R[c,p,g] if r['s']>1]; ser=lambda c,p,s,f:med([R[c,p,g][s-1][f] for g in gr])
T=lambda h,rows:'| '+' | '.join(h)+' |\n|'+'---|'*len(h)+'\n'+'\n'.join('| '+' | '.join(map(str,r))+' |' for r in rows)+'\n'
o={}; crit={}
for c in ORD:
    deb=[r for p in (('debutant','avise'),('debutant','intensif'),('debutant','ref')) for r in Y(c,p)]; neg=sum(r['rang']<=100 and r['V_']<r['D'] for r in deb)
    ref=[ser(c,('debutant','ref'),s,'rang') for s in range(3,31)]
    ok=lambda a,n:a<=2*n or a-n<=15
    c2=[(ser(c,(l,'avise'),s,'rang'),ser(c,(l,'avise'),s,'rangNiv'),ok(ser(c,(l,'avise'),s,'rang'),ser(c,(l,'avise'),s,'rangNiv'))) for l in('80','85') for s in S]
    c3=[(ser(c,('85','ferme'),s,'rang'),ser(c,('85','avise'),s,'rang')) for s in S]
    ratio={n:sum(r['V_'] for r in Y(c,p))/sum(r['att'] for r in Y(c,p)) for p,n in P}
    ha={n:st.mean(r['V_'] for r in Y(c,p))/st.mean(r['V_'] for r in Y('A',p))-1 for p,n in P if p[0] in('80','85')}
    A=[r for p,_ in P for r in Y(c,p)]; t10=st.mean(r['top10reste'] for r in A); sp=med([r['spear'] for r in A])
    crit[c]=dict(neg=neg,nd=len(deb),refmin=min(ref),c2=c2,c3=c3,ratio=ratio,ha=ha,t10=t10,sp=sp,ok=[neg<=.01*len(deb) and min(ref)>100,all(x[2] for x in c2),all(f>=a-5 for f,a in c3),all(.9<=x<=1.1 for x in ratio.values()),max(ha.values())<=.25,t10>=6 and sp>=.9])
oui=lambda b:'oui' if b else '**non**'
o['CRIT']=T(['Combinaison','1. Débutants','2. Bons joueurs','3. Petits tournois','4a. Victoires justes (90–110 %)','4b. Hausse ≤ 25 %','5. Circuit'],[[c]+[oui(x) for x in crit[c]['ok']] for c in ORD])
o['CHIF']=T(['Combinaison','Saisons de débutant : top 100 à bilan négatif','Meilleur rang du cas de référence après la saison 3','Victoires réelles / attendues (mini à maxi)','Hausse des victoires des pros (mini à maxi)','Top 10 conservé','Lien niveau/rang du circuit'],[[c,f"{x['neg']} / {x['nd']}",f"#{x['refmin']:.0f}",f"{min(x['ratio'].values()):.0%} à {max(x['ratio'].values()):.0%}",'–' if c=='A' else f"{min(x['ha'].values()):+.0%} à {max(x['ha'].values()):+.0%}",f"{x['t10']:.1f}",f"{x['sp']:.2f}"] for c,x in crit.items()])
b=''
for p,n in P:
    b+=f'**{n}**\n\n'+T(['Combinaison']+[f'S{s}' for s in S]+['V–D par saison','Tournois','Titres','Victoires réelles / attendues','Top 100 à bilan négatif','Rang extrême selon la graine (S10)','Solde S10'],[[c]+[f"#{ser(c,p,s,'rang'):.0f} / #{ser(c,p,s,'rangNiv'):.0f}" for s in S]+[f"{st.mean(r['V_'] for r in Y(c,p)):.0f}–{st.mean(r['D'] for r in Y(c,p)):.0f}",f"{st.mean(r['tournois'] for r in Y(c,p)):.0f}",f"{st.mean(r['titres'] for r in Y(c,p)):.1f}",f"{crit[c]['ratio'][n]:.0%}",f"{sum(r['rang']<=100 and r['V_']<r['D'] for r in Y(c,p))} / {len(Y(c,p))}",f"#{min(R[c,p,g][9]['rang'] for g in gr)} à #{max(R[c,p,g][9]['rang'] for g in gr)}",f"{ser(c,p,10,'argent')/1000:.0f} k€"] for c in ORD])+'\n'
o['PROF']=b
CA=['Futures','Contender','250','500','1000','Majeur']
def pc(c,p):
    y=Y(c,p); z=[]
    for k in CA:
        w=sum(r['parcat'][k][0] for r in y);n=sum(r['parcat'][k][1] for r in y); z.append(f"{w/n:.0%} ({n/len(y):.0f})" if n/len(y)>=.5 else '–')
    return z
o['CATEG']=''.join(f'**{n}** — part de matchs gagnés (matchs par saison)\n\n'+T(['Combinaison']+['Futures','Contender','WTT 250','WTT 500','WTT 1000','Majeurs'],[[c]+pc(c,p) for c in ORD])+'\n' for p,n in P if p in (('debutant','avise'),('65','avise'),('85','avise')))
o['PTS']=''.join(f'**{n}**\n\n'+T(['Combinaison','Points gagnés','Points comptés','À défendre','Défendus','Race','Après 8 semaines d’arrêt'],[[c]+[f"{med([r[k] for r in Y(c,p)]):.0f}" for k in('gagnes','comptes','aDef','defendus')]+[f"#{med([r['race'] for r in Y(c,p)]):.0f}",f"#{med([r['arret8'][1] for r in Y(c,p)]):.0f}"] for c in ORD])+'\n' for p,n in P if p[1]=='avise')
def ci(c):
    A=[r for p,_ in P for g in gr for r in R[c,p,g]]; q=lambda a,b:f"{st.mean(r['top10reste'] for r in A if a<=r['s']<=b):.1f}"; rec=[r['recrues'] for r in A if 'recrues' in r]
    return [c,q(2,10),q(11,20),q(21,30),f"{st.mean(r['reste100'] for r in A if r['s']>1):.0f}",f"{st.mean(r['un'] for r in A if r['s']>1):.1f}",f"{st.mean(r['age'] for r in A):.1f}",f"{sum(r['top100'] for r in rec)/sum(r['n'] for r in rec):.0%}",f"{sum(r['top10'] for r in rec)/sum(r['n'] for r in rec):.1%}"]
o['CIRC']=T(['Combinaison','Top 10 conservé S2–10','S11–20','S21–30','Top 100 conservé','Numéros 1 par saison','Âge moyen du top 100','Recrues passées par le top 100','par le top 10'],[ci(c) for c in ORD])
json.dump({'t':o,'crit':crit},open(OUT,'w'))
if __name__=='__main__': print(o['CRIT'],o['CHIF'],o['PROF'],o['CATEG'],sep='\n')
