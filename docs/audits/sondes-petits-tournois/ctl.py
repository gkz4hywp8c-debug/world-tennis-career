import sys,json
a,b=[[json.loads(l) for l in open(f) if l[0]=='{'] for f in sys.argv[1:]]
for r in a+b: r.pop('recrues',None); r.pop('V',None); r.pop('mode',None)
print(sys.argv[1],len(a),'identique' if a and a==b[:len(a)] else 'DIFFÉRENT')
