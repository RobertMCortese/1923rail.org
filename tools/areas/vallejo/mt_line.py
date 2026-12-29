"""Southern Pacific, Watsonville Junction by Castroville to Monterey, Pacific Grove and Asilomar in 1923: today's coast line to Castroville (USGS transportation dataset), then the Monterey branch as OpenHistoricalMap has it; both checked against the sheets of 1912 to 1917."""
import json,numpy as np
from ntd import *
from sar_line import make
D={w['id']:w for w in json.load(open('/tmp/w/net/mty/ohm.json'))['elements']}
def ohm(i):
    g=D[i]['geometry'];X,Z=T.transform([p['lon'] for p in g],[p['lat'] for p in g]);return np.c_[np.array(X)-OX,np.array(Z)-OZ]
W=way(16558);W=W[::-1] if W[0][0]<W[-1][0] else W
P=[tuple(q) for q in W if q[0]<24600]
def add(w):
    w=w if np.hypot(*(w[0]-P[-1]))<np.hypot(*(w[-1]-P[-1])) else w[::-1];d=float(np.hypot(*(w[0]-P[-1])));print('gap',round(d,1));P.extend(tuple(q) for q in w if np.hypot(*(q-P[-1]))>3)
for k in(1696,16194,15220,860,3817):add(way(k))
w=way(15939);w=w if w[0][1]>w[-1][1] else w[::-1];add(w[w[:,1]>-35900])
q=ohm(200655262);q=q if q[0][1]>q[-1][1] else q[::-1];add(q[q[:,1]<-36300])
for k in(198540834,198540824,198540826):add(ohm(k))
P=[p for p in P if not(p[0]<6700 and p[1]<-54420)]
if __name__=='__main__':
    S,u=make(P,'mty')
    from scipy.ndimage import gaussian_filter1d as gf   # the traced points kink; ease them, more by the bay where the old line followed the rocks in long curves
    A=np.stack([gf(S[:,i],5,mode='nearest') for i in(0,1)],1);B=np.stack([gf(S[:,i],11,mode='nearest') for i in(0,1)],1);w=np.clip((u-36000)/400,0,1)[:,None];S=A*(1-w)+B*w
    c=np.r_[0,np.cumsum(np.hypot(*np.diff(S,axis=0).T))];u=np.arange(int(c[-1]//5)+1)*5.;S=np.c_[np.interp(u,c,S[:,0]),np.interp(u,c,S[:,1])];np.savez('/tmp/w/net/mty/line.npz',S=S,s=u);json.dump(S.tolist(),open('/tmp/w/net/mty/route.json','w'))
    h=np.unwrap(np.arctan2(*np.gradient(S,axis=0).T));r=1/np.maximum(abs(np.gradient(h,5)),1e-6);print('tight',[(int(u[k]),int(r[k])) for k in range(len(u)) if r[k]<190][::4])
    at=lambda x,z:(int(u[np.hypot(S[:,0]-x,S[:,1]-z).argmin()]),round(float(np.hypot(S[:,0]-x,S[:,1]-z).min())))
    for n,x,z in(('Watsonville Junction',23606,-22962),('Elkhorn',23560,-30850),('Castroville',23280,-37700),('Del Monte Junction',23440,-38400),('Nashua',21583,-40245),('Neponset',19750,-41760),('Lapis',19150,-43130),('Bardin',19420,-44000),('Marina',18534,-46275),('Gigling',17200,-50350),('Workfield',0,0),('Prattco',14700,-53700),('Seaside',14000,-54800),('Retreat',13000,-55500),('Del Monte',11950,-55920),('Monterey',10600,-55890),('Pacific Grove',7888,-53169),('Asilomar',6640,-54100)):print(n,at(x,z))
    m0=100.4  # Watsonville Junction's milepost; Castroville 110.4
    print('len',u[-1])
