"""Livermore over the Altamont to Tracy, Lathrop and Stockton: carries line.npz on from its last metre. Livermore to Tracy: OpenHistoricalMap (CC0), checked against the bench that still shows in the federal heights;
between Altamont and the tunnel OpenHistoricalMap follows the Western Pacific, so there the horseshoe of the 1907, 1912, 1942 and 1953 sheets is used. Tracy to Stockton: USGS transportation dataset, the track in use."""
import sys,json;sys.path.insert(0,'/work/net')
import numpy as np,shapefile,networkx as nx
from ntd import *
from scipy.ndimage import gaussian_filter1d as gf
from sar_line import make
D='/tmp/w/net/liv/';L=dict(np.load(D+'line_w.npz'));S0=L['S'];Q=np.load(D+'approx.npy');s=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))]
P=[tuple(q) for q in S0[-200::4]]
def add(w):
    w=np.array(w,float);print('gap',round(float(np.hypot(*(w[0]-P[-1]))),1));P.extend(tuple(q) for q in w if np.hypot(*(q-P[-1]))>3)
e=S0[-1];i=np.hypot(*(Q-e).T).argmin()+1;a=np.flatnonzero((s>41000)&(Q[:,0]>29250))[0];add(Q[i:a])
H=[(29444,71340),(29548,71385),(29652,71415),(29743,71437),(29834,71430),(29912,71380),(29990,71292),(30094,71210),(30224,71162),(30328,71099),(30445,71047),(30540,71037),(30635,71083),(30730,71165),(30800,71190),(30882,71195),(31015,71149),(31110,71083),(31224,70950),(31290,70897),(31370,70893),(31462,70925),(31570,70945),(31680,70969),(31775,71035),(31870,71102),(31984,71134),(32117,71092),(32203,70997),(32222,70883),(32165,70750),(32041,70646),(31995,70560),(31990,70450),(32001,70359)]
add(H);b=np.hypot(*(Q-(32126,69984)).T).argmin();c=np.flatnonzero(Q[:,0]>45500)[0];add(Q[b:c])
r=shapefile.Reader('/tmp/w/net/dav/ntd/Trans_RailFeature.shp');A=T.transform(45000+OX,67500+OZ,direction='INVERSE');B=T.transform(66000+OX,98000+OZ,direction='INVERSE');G=nx.Graph()
for q in r.iterShapes(bbox=(A[0],A[1],B[0],B[1])):
    p=np.array(q.points);x,z=T.transform(p[:,0],p[:,1]);w=[(round(u-OX,1),round(v-OZ,1)) for u,v in zip(x,z)]
    for m,n in zip(w,w[1:]):G.add_edge(m,n,weight=float(np.hypot(m[0]-n[0],m[1]-n[1])))
N=np.array(G.nodes());near=lambda x,z:tuple(N[np.hypot(*(N-(x,z)).T).argmin()])
V=[near(*P[-1])]+[near(*q) for q in((50500,70800),(56000,74800),(60500,76900),(62950,79700),(62900,88000),(62250,95000),(61900,96900))]
print(V)
for u,v in zip(V,V[1:]):
    try:w=nx.shortest_path(G,u,v,weight='weight');print(u,v,len(w));add(w)
    except Exception as x:print('no path',u,v,x)
if __name__=='__main__':
    S,u=make(P,'liv');S=np.stack([gf(S[:,i],7,mode='nearest') for i in(0,1)],1)
    k=np.hypot(*(S-S0[-1]).T).argmin();print('join',np.hypot(*(S[k]-S0[-1])));S=np.r_[S0,S[k+1:]];W=np.stack([gf(S[:,i],4,mode='nearest') for i in(0,1)],1);n=len(S0);S[n-40:n+40]=W[n-40:n+40]
    c=np.r_[0,np.cumsum(np.hypot(*np.diff(S,axis=0).T))];u=np.arange(int(c[-1]//5)+1)*5.;S=np.c_[np.interp(u,c,S[:,0]),np.interp(u,c,S[:,1])]
    np.savez(D+'line.npz',S=S,s=u);h=np.unwrap(np.arctan2(*np.gradient(S,axis=0).T));R=1/np.maximum(abs(gf(np.gradient(h,5),2)),1e-6);print('tight',[(int(u[k]),int(R[k])) for k in range(len(u)) if R[k]<230][::6]);print('len',u[-1])
    for nm,x,z in(('Livermore',19660,64200),('Ulmar',25000,66850),('Greenville',26150,68700),('Altamont',29150,71150),('Tunnel W',32001,70359),('Tunnel E',32126,69984),('Cayley',34600,69900),('Midway',38600,67980),('Ellis',47000,68900),('Tracy',50000,70420),('Banta',55000,72700),('SJ River',60200,76600),('Lathrop',62950,80300),('French Camp',62900,87600),('Santa Fe x',62500,94200),('Stockton',62200,95100)):
        d=np.hypot(S[:,0]-x,S[:,1]-z);print(nm,int(u[d.argmin()]),round(float(d.min())),end='; ')
