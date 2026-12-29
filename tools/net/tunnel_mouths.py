"""Opens the tunnel mouths of one landscape: python3 tunnel_mouths.py RIDE KEY OUT.png
At each mouth inside the landscape the ground is brought level in front of the portal, carried high enough over the bore, and the squares the bore passes through are left out (blue channel)."""
import sys,json,numpy as np
from PIL import Image
def mouths(H,X,Z,P,y,tun,step=5.,C=6.):
    """H heights, X Z grid, P track points, y rail heights, tun [[a,b]] in metres along the track. Returns H, hole."""
    n=len(P);hole=np.zeros(H.shape,np.uint8);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]
    from scipy.spatial import cKDTree
    d_,i_=cKDTree(P).query(np.c_[X.ravel(),Z.ravel()],distance_upper_bound=40);i_=np.where(np.isfinite(d_),i_,0).reshape(X.shape);d_=d_.reshape(X.shape)
    L=(n-1)*step
    for a,b in tun:
        # nowhere may the hill dip into the bore: its roof is 5.7 m over the rail
        u=i_*step;over=(d_<17)&(u>a+3)&(u<b-3);side=np.clip((17-d_)/8,0,1);H=np.where(over,np.maximum(H,H*(1-side)+(y[i_]+8.5)*side),H)
        for por,sg in((a,1),(b,-1)):
            if por<20 or por>L-20:continue            # this end lies in the next landscape
            k=min(int(round(por/step)),n-1);d=T[k]*sg;o=P[k]+T[k]*(por-k*step);along=(X-o[0])*d[0]+(Z-o[1])*d[1];lat=(X-o[0])*d[1]-(Z-o[1])*d[0];deep=min(24,(b-a)/2)
            H=np.where((abs(lat)<14)&(along>3)&(along<deep),np.maximum(H,y[k]+9.5),H)
            H=np.where((abs(lat)<8.5)&(along<=3)&(along>-16),y[k]-.75,H)
            ac=along+C/2*(d[0]+d[1]);lc=lat+C/2*(d[1]-d[0]);hole|=((abs(lc)<6.5)&(ac>-3)&(ac<12)).astype(np.uint8)*255
    return H,hole
if __name__=='__main__':
    R,K,O=sys.argv[1:4];d=json.load(open(f'{R}/line{K}.json'));im=np.array(Image.open(f'{R}/height{K}.png').convert('RGB')).astype(int);q=im[...,0]*256+im[...,1];H=q/d['scale']+d['base'];C=d['cell']
    X,Z=np.meshgrid(np.arange(d['nx'])*C,np.arange(d['nz'])*C);H2,hole=mouths(H,X,Z,np.c_[d['x'],d['z']],np.array(d['y']),d['tunnels'],d['step'],C)
    q2=np.where(H2!=H,np.clip((H2-d['base'])*d['scale'],0,65535).round().astype(int),q)
    Image.fromarray(np.dstack([q2>>8,q2&255,hole]).astype(np.uint8)).save(O,compress_level=9);print(K,'squares changed',int((q2!=q).sum()),'left out',int((hole>0).sum()),'raised at most',round(float((H2-H).max()),1),'lowered at most',round(float((H-H2).max()),1))
