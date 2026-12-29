import json,numpy as np,networkx as nx,vj_line as V
from scipy.spatial import cKDTree
S=np.load(V.D+'line.npz')['S'];ts=cKDTree(S);G=V.G
for u,v,q in G.edges(data=True):
    m=(np.array(u)+v)/2;q['w']=q['weight']*(6 if ts.query(m)[0]<25 else 1)
nd=np.array(G.nodes());tr=cKDTree(nd);K=[list(c) for c in nx.connected_components(G)];lab={n:k for k,c in enumerate(K) for n in c}
for k,p in enumerate(nd):
    for j in tr.query_ball_point(p,14):
        if lab[tuple(p)]!=lab[tuple(nd[j])]:G.add_edge(tuple(p),tuple(nd[j]),weight=14.,w=60.)
near=lambda x,z:tuple(nd[np.hypot(*(nd-(x,z)).T).argmin()])
W=[(-33300,93050),(-32100,95100),(-31750,97200),(-31000,98450),(-27600,99900),(-26200,99800),(-23500,100250)];N=[near(*w) for w in W];print([(n,int(np.hypot(*(np.array(n)-w)))) for n,w in zip(N,W)]);P=[]
for a,b in zip(N,N[1:]):
    try:w=nx.shortest_path(G,a,b,weight='w');P+=w if not P else w[1:];print(round(nx.path_weight(G,w,'weight')),end=' ')
    except Exception as x:print('none',a,b)
P=V.dens(np.array(P));d,j=ts.query(P);print(len(P)*5,'crosses',[(int(j[i]*5),P[i].round().tolist()) for i in np.flatnonzero((d<6)&(np.r_[9,d[:-1]]>=6))]);np.save(V.D+'atsf.npy',P)
