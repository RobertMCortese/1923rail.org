"""Moves the traced line sideways onto the railroad's own cuts and banks, which show in the elevation data (the source line is some metres off)."""
import os,json;os.environ['DEM']='/tmp/w/net/bc/dem.tif'
from lp_base import *
from sar_line import make
import dv_line
S,s=make(dv_line.P,'dvr');t=np.gradient(S,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]
o=np.arange(-40,40.1,1.);H=np.stack([height(S[:,0]+t[:,1]*q,S[:,1]-t[:,0]*q) for q in o],1);H=gaussian_filter1d(gaussian_filter1d(H,2,axis=0),2,axis=1)
Q=np.arange(-16,4);R=np.zeros((len(s),len(Q)))
for j,q in enumerate(Q):
    c=40+q;R[:,j]=np.abs(H[:,c]-(H[:,c-16:c-10].mean(1)+H[:,c+11:c+17].mean(1))/2)
R=np.minimum(R,3.5);C=np.zeros_like(R);B=np.zeros(R.shape,int);k=.35
for i in range(1,len(s)):
    best=np.stack([np.pad(C[i-1],(1,1),constant_values=-1e9)[m:m+len(Q)]-(k if m!=1 else 0) for m in range(3)]);B[i]=best.argmax(0)-1;C[i]=best.max(0)+R[i]
j=C[-1].argmax();off=np.zeros(len(s))
for i in range(len(s)-1,-1,-1):off[i]=Q[j];j=j+B[i,j] if i else j
off=gaussian_filter1d(off,14,mode='nearest');w=np.clip((s-900)/400,0,1);off=np.where(s<1950,0,off);off*=w*w*(3-2*w)
print([(int(s[i]),round(float(off[i]),1)) for i in range(0,len(s),80)])
P=S+np.c_[t[:,1],-t[:,0]]*off[:,None];make([tuple(p) for p in P[::4]]+[tuple(P[-1])],'dvr')
