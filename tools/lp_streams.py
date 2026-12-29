"""Follows each stream along the blue lines of the old sheets and the lowest ground between the waypoints."""
from lp_base import *
from lpmap import warp
from skimage.graph import route_through_array
from concurrent.futures import ProcessPoolExecutor
S=8.
def one(q):
    nm,w,W=q;W=np.array(W)*1000;out=[]
    for a,b in zip(W,W[1:]):
        x0,x1=min(a[0],b[0])-350,max(a[0],b[0])+350;z0,z1=min(a[1],b[1])-350,max(a[1],b[1])+350;A=warp(x0,x1,z0,z1,S,400).astype(np.int16);B=(A[...,2]-A[...,0]>22)&(A[...,2]>70);h,wd=B.shape
        X,Z=np.meshgrid(x0+(np.arange(wd)+.5)*S,z1-(np.arange(h)+.5)*S);H=height(X,Z);rel=H-gaussian_filter(H,16)
        cost=np.where(B,.35,1.)*(1+3*np.clip(rel+1.5,0,4)/2)+.4;f=lambda p:(int(np.clip((z1-p[1])//S,0,h-1)),int(np.clip((p[0]-x0)//S,0,wd-1)))
        # waypoints read by eye: slide each to the lowest blue ground within 90 m
        def snap(p):
            r=np.hypot(X-p[0],Z-p[1]);c=np.where(r<110,cost+r/260,9e9);return np.unravel_index(np.argmin(c),c.shape)
        P,_=route_through_array(cost,snap(a),snap(b),fully_connected=True,geometric=True);P=np.array(P);out.append(np.c_[X[0,P[:,1]],Z[P[:,0],0]])
    P=np.vstack([out[0]]+[o[1:] for o in out[1:]]);P=np.c_[gaussian_filter1d(P[:,0],3,mode='nearest'),gaussian_filter1d(P[:,1],3,mode='nearest')]
    c=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];k=np.r_[True,np.diff(c)>1e-3];u=np.arange(0,c[-1],8.);return nm,w,np.c_[np.interp(u,c[k],P[k,0]),np.interp(u,c[k],P[k,1])]
if __name__=='__main__':
    import pickle
    with ProcessPoolExecutor(3) as ex:R=list(ex.map(one,ST))
    pickle.dump(R,open('/tmp/w/loop/streams.pkl','wb'));print([(r[0],len(r[2])*8) for r in R])
