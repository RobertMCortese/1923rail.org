import json,sys,glob
R={}
for f in glob.glob(sys.argv[1]):
    for l in open(f):
        r=json.loads(l);R[r['k']]=r
print(len(R),'landscapes',[r for r in R.values() if 'err' in r][:4])
S=[(q[3],r['k'],r.get('key','loop'),*q[:3],'el' if q[4] else 'steam') for r in R.values() for q in r.get('o',[])]
S.sort(reverse=True)
for t in(.12,.3,.6,1,2):print('>',t,sum(q[0]>t for q in S),'own line',sum(q[0]>t and q[3]==0 for q in S),'landscapes',len({q[1] for q in S if q[0]>t}))
own=[q for q in S if q[3]==0];print('own:',*own[:30],sep='\n');print('other:',*[q for q in S if q[3]][:14],sep='\n')
