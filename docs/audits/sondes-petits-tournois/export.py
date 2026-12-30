"""CSV des carrières. python3 export.py <dossier> <sortie>"""
import json,glob,os,sys
K='s rang rangNiv V_ D titres tournois att niv argent blesse stress age spear top10reste'.split()
n=0
with open(sys.argv[2],'w') as o:
    o.write('combinaison;graine;profil;mode;'+';'.join(K)+'\n')
    for f in sorted(glob.glob(sys.argv[1]+'/*.txt')):
        c,g,p=os.path.basename(f)[:-4].rsplit('_',2)
        for l in open(f):
            if l[0]!='{': continue
            x=json.loads(l); n+=1
            o.write(';'.join([c,g,p,x['mode']]+['' if x[k] is None else str(x[k]) for k in K])+'\n')
print(sys.argv[2],n)
