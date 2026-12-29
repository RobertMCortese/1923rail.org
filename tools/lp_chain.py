import json,numpy as np,heapq
from pyproj import Transformer
T=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True)
e=[x for x in json.load(open('/tmp/w/loop/ohm.json'))['elements'] if x['type']=='way' and x['tags'].get('railway')=='rail']
nodes={};G={}
def nid(p):return (round(p['lon'],6),round(p['lat'],6))
for w in e:
    t=w['tags']
    if (t.get('start_date') or '1900')[:4]>'1925':continue
    if t.get('end_date') and t['end_date'][:4]<'1915':continue
    g=[nid(p) for p in w['geometry']];q=np.array([T.transform(*a) for a in g])
    for a,b,u,v in zip(g,g[1:],q,q[1:]):
        d=float(np.hypot(*(u-v)));G.setdefault(a,{})[b]=(d,w['id']);G.setdefault(b,{})[a]=(d,w['id'])
# bridge near-misses
K=list(G);P=np.array([T.transform(*k) for k in K])
from scipy.spatial import cKDTree
tr=cKDTree(P)
for i,j in tr.query_pairs(25):
    if K[j] not in G[K[i]]:
        d=float(np.hypot(*(P[i]-P[j])));G[K[i]][K[j]]=(d+5,'gap');G[K[j]][K[i]]=(d+5,'gap')
def near(lo,la):return K[tr.query(T.transform(lo,la))[1]]
def path(a,b,ban=()):
    D={a:0};pr={};h=[(0,a)]
    while h:
        d,u=heapq.heappop(h)
        if u==b:break
        if d>D[u]:continue
        for v,(w,i) in G[u].items():
            if i in ban:continue
            if d+w<D.get(v,1e18):D[v]=d+w;pr[v]=u;heapq.heappush(h,(d+w,v))
    o=[b]
    while o[-1]!=a:o.append(pr[o[-1]])
    return o[::-1],D[b]
