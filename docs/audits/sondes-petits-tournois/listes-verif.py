"""Listes de la vérification indépendante. Une ligne = une carrière : variante graine saisons niveau comportement dossier nom départ"""
S='B+C5+D+E+O+T+Y'
prof=[('debutant','intensif','mal',0),('debutant','intensif','ref',1000),('debutant','avise','moyen',0),('debutant','gere','gere',0)]+[(l,'avise',l,0) for l in('65','75','80','85','90')]+[('65','ferme','65p',0),('85','ferme','85p',0),('65','malin','65m',0)]
L=lambda v,g,n,l,m,d,nom,dep=0: f'{v} {g} {n} {l} {m} {d} {nom} {dep}\n'
main=[L(v,g,30,l,m,'vmain',nom,dep) for g in range(1001,1021) for l,m,nom,dep in prof for v in('A',S) if not(nom=='65m' and v=='A')]
r6=[L(v,g,20,l,'avise','vrep6',l) for g in range(1101,1121) for v in('A',S) for l in('65','70','75')]+[L(v,g,15,l,m,'vrep6',nom) for g in range(1101,1111) for v in('A',S) for l,m,nom,_ in prof if nom in('moyen','gere','80','85','90')]
r11=[L(S,g,20,l,'avise','vrep11',l) for g in range(1101,1111) for l in('65','75')]
for n,x in(('vmain',main),('vrep6',r6),('vrep11',r11)): open(n+'.txt','w').writelines(x); print(n,len(x))
