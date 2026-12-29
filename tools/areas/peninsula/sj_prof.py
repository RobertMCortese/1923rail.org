"""The tracks at San Jose lie at one height where they are the same track: takes the loop's height near the depot and south of West San Jose, and blends."""
import numpy as np
from scipy.spatial import cKDTree
L=np.load('/tmp/w/loop/line.npz');lp=np.load('/tmp/w/loop/prof.npz')['y'];N='/tmp/w/net/'
def fit(n,RS,Ry):
    q=np.load(N+n+'/line.npz');S,s=q['S'],q['s'];p=np.load(N+n+'/prof.npz');y=p['y'].copy();d,i=cKDTree(RS).query(S);on=d<3
    e=np.where(on,Ry[i]-y,0.);k=np.flatnonzero(on);print(n,'shared',int(on.sum())*5,'m, off by',np.abs(e[on]).max().round(2))
    j=np.abs(np.arange(len(s))[:,None]-k[None]).argmin(1);g=np.abs(np.arange(len(s))-k[j])*5;w=np.exp(-(g/220.)**2);from scipy.ndimage import gaussian_filter1d as G;y+=G(e[k[j]]*w,16,mode="nearest")
    print('  steepest %',(np.abs(np.gradient(y,5)).max()*100).round(2));np.savez(N+n+'/prof.npz',y=y,br=p['br']);return S,y
A,ay=fit('spm',L['S'],lp);fit('wye',np.vstack([L['S'],A]),np.r_[lp,ay])
