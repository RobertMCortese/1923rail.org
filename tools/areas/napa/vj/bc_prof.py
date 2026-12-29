"""Rails and bridges, Felton to Boulder Creek: the old bench still shows in the elevation data; bridge places from OpenHistoricalMap and santacruztrains.com."""
import os
from lp_base import *
import pickle
from scipy.spatial import cKDTree
LW='/tmp/w/net/bcr/';L=np.load(LW+'line.npz');S,s=L['S'],L['s'];n=len(s);t=np.gradient(S,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]
g=np.median(np.stack([height(S[:,0]+t[:,1]*o,S[:,1]-t[:,0]*o) for o in(-6,-3,0,3,6)]),0)
for nm,w,P in pickle.load(open(LW+'streams2.pkl','rb')):
    d,i=cKDTree(P).query(S);c=np.flatnonzero(d<9)
    for q in np.split(c,np.flatnonzero(np.diff(c)>8)+1):
        if len(q):print('water',nm,int(s[q[0]]),int(s[q[-1]]),g[q].min().round(1))
B=eval(os.environ['BR']) if os.environ.get('BR') else []
y=g.copy()
for a,b in B:k=(s>a-12)&(s<b+12);p=np.flatnonzero(k)[[0,-1]];y[k]=np.interp(s[k],s[p],[np.median(g[max(0,p[0]-8):p[0]+1]),np.median(g[p[1]:p[1]+9])])
y=median_filter(y,21);y=gaussian_filter1d(y,8,mode='nearest');G=.022*5
up=y.copy();lo=y.copy()
for i in range(1,n):up[i]=max(up[i],up[i-1]-G);lo[i]=min(lo[i],lo[i-1]+G)
for i in range(n-2,-1,-1):up[i]=max(up[i],up[i+1]-G);lo[i]=min(lo[i],lo[i+1]+G)
y=gaussian_filter1d((up+lo)/2,10,mode='nearest')+.4;gr=np.gradient(y,5);print('grade %',(gr.min()*100).round(2),(gr.max()*100).round(2),'ends',y[0],y[-1])
d=y-g;print('off the ground',[(int(s[i]),round(float(d[i]),1)) for i in range(0,n,1) if abs(d[i])>2.5][::3]);print([(int(s[i]),round(float(y[i]),1)) for i in range(0,n,100)]);np.savez(LW+'prof.npz',y=y,br=np.array(B,float).reshape(-1,2))
