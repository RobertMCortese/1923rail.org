"""Reads roads (double black lines) and houses (black squares) off the survey sheets near the track."""
import os;LW='/tmp/w/net/'+os.environ['LINE']+'/'
import sys;sys.path.insert(0,'/work');sys.path.insert(0,'/work/vj')
import vjmap;from lpmap import *
from scipy import ndimage as N
from scipy.spatial import cKDTree
from skimage.morphology import skeletonize,remove_small_objects
S=1.6;L_=np.load(LW+'line.npz');LS,Ls=L_['S'],L_['s'];TR=cKDTree(LS)
disk=lambda r:(lambda k:(np.add.outer(np.arange(-k,k+1)**2,np.arange(-k,k+1)**2)<=r*r))(int(np.ceil(r)))
def extract(x0,x1,z0,z1,ln=46,thr=.27):
    A=warp(x0,x1,z0,z1,S).astype(np.int16);h,w=A.shape[:2];X,Z=np.meshgrid(x0+(np.arange(w)+.5)*S,z1-(np.arange(h)+.5)*S);d=TR.query(np.c_[X[::4,::4].ravel(),Z[::4,::4].ravel()])[0].reshape(X[::4,::4].shape);d=np.kron(d,np.ones((4,4)))[:h,:w];d=np.pad(d,((0,h-d.shape[0]),(0,w-d.shape[1])),'edge')
    m=A.max(-1);sat=A[...,0]-A[...,2];D=(m<140)&(sat<75)&(A[...,2]-A[...,0]<28);D0=D.copy()
    rail=d<13;D&=~rail
    O=N.binary_opening(D,disk(4.4/S));O=N.binary_dilation(O,disk(2))&D       # solid black: houses, letters
    lab,n=N.label(O);H=[]
    for i,sl in enumerate(N.find_objects(lab),1):
        q=lab[sl]==i;ys,xs=np.nonzero(q);a=len(ys)*S*S
        if a<60 or a>9000:continue
        c=np.cov(np.stack([xs,ys]).astype(float))*S*S+np.eye(2);e,v=np.linalg.eigh(c);Ln,W=np.sqrt(12*e[1]),np.sqrt(12*max(e[0],1));u=v[:,1];cx,cz=x0+(sl[1].start+xs.mean()+.5)*S,z1-(sl[0].start+ys.mean()+.5)*S
        if W>46 or Ln>420 or a<.55*Ln*W:continue
        k=max(1,round(Ln/19))
        for j in range(k):t=((j+.5)/k-.5)*Ln;H.append([cx+u[0]*t,cz-u[1]*t,Ln/k,W,k])
    # roads: two thin black lines with light ground between, matched along 24 directions
    from scipy.signal import fftconvolve
    G=np.clip((235-m)/110.,0,1)*(sat<80)*(A[...,2]-A[...,0]<28);G[rail]=0;G=N.gaussian_filter(G.astype(np.float32),.5);Lk=26;best=np.zeros((h,w),np.float32);yy,xx=np.mgrid[-Lk:Lk+1,-Lk:Lk+1]
    for t in range(24):
        a=np.pi*t/24;u=np.array([np.cos(a),np.sin(a)]);nn=np.array([-u[1],u[0]]);al=xx*u[0]+yy*u[1];pe=xx*nn[0]+yy*nn[1];k=np.clip(1.2-abs(pe),0,1)*(abs(al)<=ln/S/2);F=fftconvolve(G,(k/k.sum()).astype(np.float32),mode='same')
        sh=lambda q:N.shift(F,(-nn[1]*q/S,-nn[0]*q/S),order=1)
        for wd in(5.2,6.4,7.8):
            r=np.minimum(sh(wd),sh(-wd))-F-.45*abs(sh(wd)-sh(-wd));best=np.maximum(best,r)
    I=best>thr;I=N.binary_closing(I,disk(2));I=remove_small_objects(I,max_size=60)
    sk=skeletonize(I)
    return A,D,I,sk,H,d
def trace(sk,x0,z1):
    P=np.argwhere(sk);idx={tuple(p):i for i,p in enumerate(P)};nb=[[idx[q] for q in((r+a,c+b) for a in(-1,0,1) for b in(-1,0,1) if a or b) if q in idx] for r,c in P];deg=np.array([len(q) for q in nb]);used=set();out=[]
    def walk(i,j):
        path=[i,j];used.add((i,j));used.add((j,i))
        while deg[path[-1]]==2:
            n=[k for k in nb[path[-1]] if k!=path[-2]]
            if not n or (path[-1],n[0]) in used:break
            used.add((path[-1],n[0]));used.add((n[0],path[-1]));path.append(n[0])
        return path
    for i in np.flatnonzero(deg!=2):
        for j in nb[i]:
            if (i,j) not in used:out.append(walk(i,j))
    return [np.c_[x0+(P[p][:,1]+.5)*S,z1-(P[p][:,0]+.5)*S] for p in out]
if __name__=='__main__':
    km,half=float(sys.argv[1]),float(sys.argv[2]);c=LS[np.searchsorted(Ls,km*1000)];b=(c[0]-half,c[0]+half,c[1]-half,c[1]+half)
    import time;t=time.time();A,D,I,sk,H,d=extract(*b);R=trace(sk,b[0],b[3]);print(A.shape,len(H),len(R),time.time()-t)
    im=Image.fromarray((A*.5+120).clip(0,255).astype(np.uint8));g=ImageDraw.Draw(im);f=lambda p:((p[0]-b[0])/S,(b[3]-p[1])/S)
    for i,r in enumerate(R):
        l=np.hypot(*np.diff(r,axis=0).T).sum();g.line([f(p) for p in r],fill=[(230,0,0),(0,120,255),(0,150,0)][i%3] if l>60 else (200,160,0),width=3)
    for q in H:x,y=f(q);g.ellipse([x-4,y-4,x+4,y+4],outline=(255,0,255),width=2)
    im.save(sys.argv[3])
