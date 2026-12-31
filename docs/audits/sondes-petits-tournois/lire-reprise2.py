import json,glob,os,statistics as st
R={}
for f in glob.glob('rep2/*.txt'):
    c,g,p=os.path.basename(f)[:-4].rsplit('_',2); R.setdefault(p,{}).setdefault(c,{})[g]=[json.loads(x) for x in open(f) if x[0]=='{']
for p in('gere','moyen','65','75','80','85','90'):
    for c in sorted(R[p]):
        L=list(R[p][c].values()); print(f"{p:6}{c:15}",len(L),' '.join('S%d:%s'%(s,'/'.join(str(x[s-1]['rang']) for x in L)) for s in(4,5,6,7,8,10,12)),'| V-D S5→6',' '.join('%d-%d→%d-%d'%(x[4]['V_'],x[4]['D'],x[5]['V_'],x[5]['D']) for x in L))
