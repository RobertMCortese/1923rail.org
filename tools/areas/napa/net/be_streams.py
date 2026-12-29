"""Creeks of Berkeley read off the 1915 sheet, mouth first, kilometres. LINE=sh|ca|ni|el"""
import os,pickle
LN=os.environ['LINE']
from lp_base import *
from pen_streams import push
from scipy.spatial import cKDTree
from scipy.interpolate import PchipInterpolator
g1=gaussian_filter1d
N=[('Codornices Creek',.35,[(-27.45,85.93),(-27.2,85.97),(-26.9,85.985),(-26.4,85.98),(-26.0,85.95),(-25.7,85.93),(-25.55,85.95),(-25.38,86.04),(-25.2,86.17),(-25.05,86.21),(-24.9,86.13),(-24.75,86.10),(-24.6,86.12),(-24.4,86.16),(-24.2,86.2),(-24.0,86.25)]),
('Strawberry Creek',.35,[(-27.15,84.3),(-26.9,84.4),(-26.6,84.48),(-26.4,84.5),(-26.2,84.42),(-26.08,84.36)]),
('Strawberry Creek above',.35,[(-24.06,84.58),(-23.95,84.68),(-23.85,84.76),(-23.7,84.72),(-23.55,84.68)])]
q=np.load(f'/tmp/w/net/{LN}/line.npz');S,s=q['S'],q['s'];t=np.gradient(S,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];tr=cKDTree(S);R=[]
for nm,w,W in N:
    W=np.array(W)*1000;c=np.r_[0,np.cumsum(np.hypot(*np.diff(W,axis=0).T))];u=np.arange(0,c[-1],8.);P=np.c_[PchipInterpolator(c,W[:,0])(u),PchipInterpolator(c,W[:,1])(u)];P=np.c_[g1(P[:,0],3,mode='nearest'),g1(P[:,1],3,mode='nearest')]
    P,sc=push(nm,w,P,S,s,t,tr);R.append((nm,w,P));d,j=tr.query(P);print(LN,nm,'crosses at',sc,'nearest',d.min().round(),'at',int(s[j[d.argmin()]]))
pickle.dump(R,open(f'/tmp/w/net/{LN}/streams2.pkl','wb'))
