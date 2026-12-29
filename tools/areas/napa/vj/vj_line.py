"""Southern Pacific, Oakland to Port Costa as in 1923: OpenHistoricalMap (CC0) for the course, moved on to the federal rail file (USGS transportation dataset) where the two lie side by side."""
import json,sys,shapefile,networkx as nx,numpy as np
from pyproj import Transformer
from scipy.ndimage import gaussian_filter1d as gf
from scipy.spatial import cKDTree
T=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True);OX,OZ=map(round,T.transform(-122.002,37.106));D='/tmp/w/net/vj/'
W={}
for e in json.load(open(D+'ohm.json'))['elements']:
    if e['type']=='way':x,z=T.transform([p['lon'] for p in e['geometry']],[p['lat'] for p in e['geometry']]);W[e['id']]=np.c_[x,z]-(OX,OZ)
def dens(P,st=5.):
    c=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];u=np.arange(0,c[-1],st);return np.c_[np.interp(u,c,P[:,0]),np.interp(u,c,P[:,1])]
A=dens(np.vstack([W[200221515],W[200221517][1:],W[200221516][1:]]))
r=shapefile.Reader('/tmp/w/tran/r/Trans_RailFeature.shp');a=T.transform(-33500+OX,77000+OZ,direction='INVERSE');b=T.transform(-13000+OX,106500+OZ,direction='INVERSE');G=nx.Graph();Q=[]
for q in r.iterShapes(bbox=(a[0],a[1],b[0],b[1])):
    p=np.array(q.points);x,z=T.transform(p[:,0],p[:,1]);w=np.c_[x,z]-(OX,OZ);Q.append(w)
    for m,n in zip(w,w[1:]):G.add_edge(tuple(m.round(1)),tuple(n.round(1)),weight=float(np.hypot(*(m-n))))
F=np.vstack([dens(w,5.) for w in Q if np.hypot(*np.diff(w,axis=0).T).sum()>6]);np.save(D+'fed.npy',F)
if __name__=='__main__':
    d,_=cKDTree(F).query(A);s=np.arange(len(A))*5
    print('len',s[-1]);print('distance to federal rail per km',[int(np.percentile(d[i:i+200],90)) for i in range(0,len(d),200)])
    np.save(D+'ohmline.npy',A)
    N=np.array(G.nodes());near=lambda x,z:tuple(N[np.hypot(*(N-(x,z)).T).argmin()])
    pt=[A[i] for i in range(0,len(A),400)];V=[near(*q) for q in pt];path=[]
    for u,v in zip(V,V[1:]):
        try:w=nx.shortest_path(G,u,v,weight='weight');L=nx.path_weight(G,w,'weight');print(round(L),end=' ')
        except Exception as x:print('no path',u,v,end=' ')
    t=cKDTree(A)
    for u,v,q in G.edges(data=True):
        m=(np.array(u)+v)/2;q['w']=q['weight']*(1+(t.query(m)[0]/50)**2)+.01
    a=near(-26763,78484);i=np.hypot(*(A-(-15396,104002)).T).argmin();b=near(-15396,104002);print('ends',a,b,'at ohm',i*5)
    C=max(nx.connected_components(G),key=len);print('parts',nx.number_connected_components(G),a in C,b in C)
    # join little breaks in the file
    K=[list(c) for c in nx.connected_components(G)];nd=np.array(G.nodes());tr=cKDTree(nd)
    lab={n:k for k,c in enumerate(K) for n in c}
    for k,p in enumerate(nd):
        for j in tr.query_ball_point(p,12):
            if lab[tuple(p)]!=lab[tuple(nd[j])]:G.add_edge(tuple(p),tuple(nd[j]),weight=12.,w=40.)
    w=np.array(nx.shortest_path(G,a,b,weight='w'));L=dens(w);np.save(D+'fedline.npy',L);d=t.query(L)[0];print('len',len(L)*5,'off ohm per km',[int(d[i:i+200].max()) for i in range(0,len(L),200)])
