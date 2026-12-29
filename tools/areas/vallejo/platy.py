"""Which roads cross the rails inside a station platform? platx.py KEY LINE.npz"""
import json,sys,numpy as np
from scipy.spatial import cKDTree
k,f=sys.argv[1:3];R='/work/ride/';lp=json.load(open(R+'loop.json'));P=lp['parts'] if isinstance(lp,dict) else lp;q=[p for p in P if p.get('key')==k][0]
S=np.load(f)['S'];T=cKDTree(S);o0=float(sys.argv[3]) if len(sys.argv)>3 else 0
for n,r in enumerate(json.load(open(R+'town%s.json'%k))['roads']):
    a=np.array(r['p'])+[q['dx'],q['dz']];b=np.vstack([a+(np.roll(a,-1,0)-a)*u for u in(0,.25,.5,.75)] )if len(a)<2 else np.vstack([a[:-1]+(a[1:]-a[:-1])*u for u in np.arange(0,1,.1)]);d,i=T.query(b)
    if d.min()<3:
        s=i[d.argmin()]*5-o0
        for st in q['stations']:
            if abs(s-st[1])<130:print(n,r['k'],r['w'],'crosses at',s,st,round(d.min(),1),a[0].round(),a[-1].round())
