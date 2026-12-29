from msr_route import *
from msr_routes import R
for k in ('58','59'):
    P,W=route(R[k]);t=np.gradient(P,axis=0);h=np.unwrap(np.arctan2(t[:,1],t[:,0]));print(k,len(P)*5,'%.2f'%abs(np.diff(h)).max(),[tuple(map(int,w)) for w in W]);np.save('/tmp/w/net/try%s.npy'%k,P)
