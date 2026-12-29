"""Santa Fe's two lines through Richmond and along the shore to Pinole. Both went over the Southern Pacific (close clearances in the timetable of 1923): heights near the two crossings, ground heights elsewhere (nan)."""
import json,numpy as np
from pyproj import Transformer
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d as g1
T=Transformer.from_crs(4326,26910,always_xy=True)
def rs(P,st=5.):
    P=np.asarray(P,float);c=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];u=np.arange(0,c[-1],st);k=np.r_[True,np.diff(c)>1e-6];return np.c_[np.interp(u,c[k],P[k,0]),np.interp(u,c[k],P[k,1])]
def SF(S,s,y):
    tr=cKDTree(S);out=[];L_=lambda k,j:(lambda d:np.c_[np.array(d['steam'][j]['x'])+d['dx'],np.array(d['steam'][j]['z'])+d['dz']])(json.load(open(f'/tmp/w/r53/line{k}.json')))
    A,B=L_('OR2',3),L_('OR1',2);i=np.hypot(*(B-A[-1]).T).argmin();BR=np.vstack([A,B[i+1:]])   # the branch to Oakland as the Richmond streetcars' landscapes have it
    for i,P in(('atsf',np.load('/tmp/w/net/vj/atsf.npy')),('atsf-oakland',BR)):
        P=rs(P);P=np.c_[g1(P[:,0],5,mode='nearest'),g1(P[:,1],5,mode='nearest')]
        d,j=tr.query(P);k=np.flatnonzero(d<4000);k=np.arange(k[0],k[-1]+1);P,d,j=P[k],d[k],j[k];Y=np.full(len(P),np.nan)
        near=np.flatnonzero(d<8);cr=[]
        for q in np.split(near,np.flatnonzero(np.diff(near)>30)+1):
            if len(q):m=q[d[q].argmin()];cr.append(m)
        print(i,len(P)*5,'crossings',[(int(s[j[m]]),P[m].round().tolist()) for m in cr],'nearest elsewhere',d[np.abs(np.arange(len(P))[:,None]-np.array(cr or[-999])).min(1)>60].min().round())
        ext=[(m,y[j[m]]+7.2) for m in cr]
        out.append((i,P,Y,ext))
    from lp_base import height
    R=[]
    for i,P,Y,ext in out:
        g=height(P[:,0],P[:,1]);g=g1(np.minimum(g,g1(g,30)),25)+.4;z=g.copy();u=np.arange(len(P))*5.
        for m,h in ext:a=np.abs(u-u[m]);z=np.maximum(z,h-np.maximum(a-40,0)*.011)
        z=g1(z,6);R.append((i,P,z))
    return R
if __name__=='__main__':
    L=np.load('/tmp/w/net/vj/line.npz');Y=np.load('/tmp/w/net/vj/prof.npz')['y']
    for i,P,z in SF(L['S'],L['s'],Y):print(i,z.min(),z.max())
