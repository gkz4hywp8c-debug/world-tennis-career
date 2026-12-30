import json,glob,os,statistics as st
R={}
for f in glob.glob('conf/*.txt'):
    c,g,p=os.path.basename(f)[:-4].rsplit('_',2); R.setdefault(c,{}).setdefault(p,[]).append([json.loads(x) for x in open(f) if x[0]=='{'])
for c in sorted(R):
    print('\n'+c)
    for p in('mal','ref','moyen','gere','65','75','80','85','90','65p','85p'):
        L=R[c][p]; m=lambda k,s:st.median([x[s-1][k] for x in L]); a=[r for x in L for r in x]
        print(f"{p:6} rang S1/5/10/20/30 {' '.join('%.0f'%m('rang',s) for s in(1,5,10,20,30)):22} | niv S5/10/20/30 {' '.join('%.0f'%m('niv',s) for s in(5,10,20,30))} | V% {100*sum(r['V_'] for r in a)/sum(r['V_']+r['D'] for r in a):.0f} | tournois {st.mean(r['tournois'] for r in a):.0f} | argent M€ {' '.join('%.1f'%(m('argent',s)/1e6) for s in(5,10,30))} | blessé {st.mean(r['blesse'] for r in a):.1f} | stress {st.mean(r['stress'] for r in a):.0f} | mieux {st.median([min(r['rang'] for r in x) for x in L]):.0f} | nég100 {100*st.mean(r['rang']<=100 and r['V_']<r['D'] for r in a):.0f}%")
