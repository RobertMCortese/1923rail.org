"""Lay the Thomas Bros. street map of 1926 (archive.org, thomasbros_sanjose_1926, public domain) on the ride's grid by matching its streets with the 1953 sheets."""
import numpy as np,sys,json
from PIL import Image
from scipy.ndimage import map_coordinates,gaussian_filter,distance_transform_edt
from scipy.signal import fftconvolve
import lpmap
Image.MAX_IMAGE_PIXELS=None
I=np.asarray(Image.open('/tmp/w/dl/tb1926/map.jpg').convert('L')).astype(np.float32)
P0=np.array([(2602,1892),(2545,1925),(2712,1830),(3150,1565),(3768,1228),(3600,1003)],float);G0=np.array([(9600,25643),(9478,25565),(9881,25816),(11060,26538),(12686,27508),(12210,28100)],float)
def basis(g,deg):
    x=(g[...,0]-8800)/3500;z=(g[...,1]-25600)/3500;return np.stack([x**i*z**j for i in range(deg+1) for j in range(deg+1-i)],-1)
def fit(G,P,deg,w=None):
    A=basis(G,deg);w=np.ones(len(G)) if w is None else w;return np.linalg.lstsq(A*w[:,None],P*w[:,None],rcond=None)[0]
def topx(g,C,deg):return basis(np.asarray(g,float),deg)@C
S=2.
if __name__=='__main__':
    x0,x1,z0,z1=4400,12800,22800,28600
    B=lpmap.warp(x0,x1,z0,z1,S).astype(np.float32);
    dark=np.clip(150-B[...,2],0,150)*(B.max(-1)-B.min(-1)<90)  # black line work
    red=np.clip(B[...,0]-B[...,1]-90,0,150);r=dark/150+red/150*.8
    m=gaussian_filter(r,2.2);m-=gaussian_filter(m,40)
    X,Z=np.meshgrid(np.arange(x0,x1,S)+S/2,np.arange(z1,z0,-S)-S/2);GG=np.stack([X,Z],-1)
    C,deg=fit(G0,P0,1),1;print('start err',np.abs(topx(G0,C,1)-P0).max())
    for it,(R,half) in enumerate([(150,420),(90,380),(50,320),(30,300),(24,260)]):
        q=topx(GG,C,deg);t=map_coordinates(I,[q[...,1],q[...,0]],order=1,mode='nearest');t=np.clip(150-t,0,150)/150;t=gaussian_filter(t,2.2);t-=gaussian_filter(t,40)
        GP,PP,WW,sh=[],[],[],[];h=int(half/S);r_=int(R/S)
        for cz in range(z0+half+R,z1-half-R,300):
            for cx in range(x0+half+R,x1-half-R,300):
                i,j=int((z1-cz)/S),int((cx-x0)/S);a=t[i-h:i+h,j-h:j+h];b=m[i-h-r_:i+h+r_,j-h-r_:j+h+r_]
                if a.std()<.012 or b.std()<.012:continue
                c=fftconvolve(b,a[::-1,::-1],mode='valid')/(a.std()*b.std()*a.size);k=np.unravel_index(c.argmax(),c.shape);pk=c[k];c2=c.copy();c2[max(0,k[0]-9):k[0]+10,max(0,k[1]-9):k[1]+10]=-9
                if pk<.16 or pk<c2.max()*1.12 or min(k)==0 or k[0]==c.shape[0]-1 or k[1]==c.shape[1]-1:continue
                d=((k[1]-r_)*S,-(k[0]-r_)*S);GP.append((cx+d[0],cz+d[1]));PP.append(topx((cx,cz),C,deg));WW.append(pk);sh.append(d)
        GP,PP,WW=map(np.array,(GP,PP,WW));deg=[1,2,3,3,4][it];k=np.ones(len(GP),bool)
        for _ in range(4):
            C=fit(np.r_[GP[k],G0],np.r_[PP[k],P0],deg,np.r_[WW[k],np.full(6,.2)]);e=np.hypot(*(topx(GP,C,deg)-PP).T);k=e<max(3,2.5*np.median(e[k]))
        print(it,'patches',len(GP),'kept',k.sum(),'med shift',np.median(np.hypot(*np.array(sh).T)).round(1),'err px',np.median(e[k]).round(2),'x',GP[k,0].min(),GP[k,0].max(),'z',GP[k,1].min(),GP[k,1].max())
    np.savez('/tmp/w/net/sjs/tb.npz',C=C,deg=deg);print('scale m/px',1/np.linalg.norm(topx((9500,25500),C,deg)-topx((9501,25500),C,deg)))
def tb(x0,x1,z0,z1,k):
    d=np.load('/tmp/w/net/sjs/tb.npz');X,Z=np.meshgrid(np.arange(x0,x1,k)+k/2,np.arange(z1,z0,-k)-k/2);q=topx(np.stack([X,Z],-1),d['C'],int(d['deg']));return map_coordinates(I,[q[...,1],q[...,0]],order=1,mode='nearest').astype(np.uint8)
