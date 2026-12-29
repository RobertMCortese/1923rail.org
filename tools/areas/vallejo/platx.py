"""Which roads cross the rails near a station platform (34 m either way)? platx.py KEY..."""
import json,sys,numpy as np
from scipy.spatial import cKDTree
R='/work/ride/';lp=json.load(open(R+'loop.json'));P=lp['parts'] if isinstance(lp,dict) else lp
for k in sys.argv[1:]:
    q=[p for p in P if p.get('key')==k][0];L=json.load(open(R+'line%s.json'%k));T=cKDTree(np.c_[L['x'],L['z']])
    for n,r in enumerate(json.load(open(R+'town%s.json'%k))['roads']):
        a=np.array(r['p']);b=np.vstack([a[:-1]+(a[1:]-a[:-1])*u for u in np.arange(0,1,.1)]);d,i=T.query(b)
        for s in sorted({int(v*L['step']//30*30) for v in i[d<3]}):
            m=(d<3)&(abs(i*L['step']-s-15)<=16);v=float(np.median(i[m]))*L['step']
            for st in q['stations']:
                if abs(v-st[1])<75 and not st[3]:print(k,n,r['k'],r['w'],'crosses at',v,st)
