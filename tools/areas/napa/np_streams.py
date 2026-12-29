"""Creeks and the river along the Napa Valley Route, from the federal hydrography (USGS NHD, HU8 18050002), mouth first. -> streams2.pkl"""
import pickle,shapefile,numpy as np
from pyproj import Transformer
from scipy.spatial import cKDTree
T=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True);OX,OZ=map(round,T.transform(-122.002,37.106));LW='/tmp/w/net/np/';L=np.load(LW+'line.npz');S,s=L['S'],L['s'];tr=cKDTree(S)
X=[];r=shapefile.Reader(LW+'nhd/Shape/NHDFlowline',encoding='latin-1')
for q in r.iterShapeRecords(bbox=(-122.62,38.05,-122.15,38.62)):
    p=np.array(q.shape.points);x,z=T.transform(p[:,0],p[:,1]);P=np.c_[x,z]-(OX,OZ)
    if tr.query(P[::4])[0].min()>2600:continue
    d={k.lower():v for k,v in q.record.as_dict().items()};X.append((d.get('gnis_name') or '',int(d['ftype']),P,float(np.hypot(*np.diff(P,axis=0).T).sum())))
pickle.dump(X,open(LW+'nhd.pkl','wb'))
W={'Napa River':1.9,'Napa Creek':1.0,'Tulucay Creek':.9,'Suscol Creek':.7,'Dry Creek':1.1,'Conn Creek':1.0,'Bale Slough':.5,'Sulphur Creek':1.0,'York Creek':.7,'Mill Creek':.6,'Ritchey Creek':.6,'Nash Creek':.5,'Salvador Channel':.4,'Hopper Creek':.4,'Fagan Creek':.5,'American Canyon Creek':.5,'Sheehy Creek':.4,'Bear Canyon Creek':.5,'Hopper Slough':.4,'Milliken Creek':.8}
E=[q for q in X if q[1] in(460,558,334,336)];key=lambda p:(round(p[0]),round(p[1]));A={};B={}
for i,q in enumerate(E):A.setdefault(key(q[2][0]),[]).append(i);B.setdefault(key(q[2][-1]),[]).append(i)
used=set();R=[]
def nxt(i,dn):
    q=E[i];c=(A if dn else B).get(key(q[2][-1] if dn else q[2][0]),[]);c=[j for j in c if j not in used and (E[j][0]==q[0] or E[j][1]==558 and not E[j][0])];return c[0] if c else None
def chain(i):
    P=[E[i][2]];used.add(i);j=i
    while (j:=nxt(j,1)) is not None:used.add(j);P.append(E[j][2][1:])
    j=i
    while (j:=nxt(j,0)) is not None:used.add(j);P.insert(0,E[j][2][:-1])
    return np.vstack(P)[::-1]
ln=lambda P:np.hypot(*np.diff(P,axis=0).T).sum();cr=[]
for i,q in sorted(enumerate(E),key=lambda e:(not e[1][0],e[1][3])):
    if i in used or q[1] not in(460,) and not q[0]:continue
    P=chain(i)
    if ln(P)<(400 if q[0] else 900):continue
    c=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];k=np.r_[True,np.diff(c)>1e-3];u=np.arange(0,c[-1],8.);P=np.c_[np.interp(u,c[k],P[k,0]),np.interp(u,c[k],P[k,1])]
    d,j=tr.query(P)
    if d.min()>1300:continue
    w=W.get(q[0],.35);w=5.5 if q[0]=='Napa River' and np.median(P[:,1])<134500 else w
    if q[0]=='Napa River':   # tidal and wide below Napa, a gravel creek above
        for lo,hi,w_ in((0,131000,9.),(131000,133200,4.6),(133200,137000,2.8),(137000,9e9,1.6)):
            g=(P[:,1]>=lo)&(P[:,1]<hi+60)
            if g.sum()>30:R.append((q[0],w_,P[np.flatnonzero(g)[0]:np.flatnonzero(g)[-1]+1]))
    else:R.append((q[0] or 'Creek',w,P))
    for g in np.split(np.flatnonzero(d<9),np.flatnonzero(np.diff(np.flatnonzero(d<9))>14)+1):
        if len(g):cr.append((int(s[j[g[len(g)//2]]]),q[0] or '-'))
pickle.dump(R,open(LW+'streams2.pkl','wb'));print(len(X),len(R),sorted(cr))
