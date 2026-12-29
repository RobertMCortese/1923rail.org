"""Streets and houses along Santa Cruz's Ocean Cliff and Laveaga cars about 1923: the hand-read streets of sc_streets.py in the middle, and round them the streets of the 1954 sheets,
less the drives laid out later. Garfield Park had "far fewer houses" in the air photograph of 1919 than now (Santa Cruz Yesterdays, public library). Places of single houses are guesses."""
import numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d
import sc_streets
LATE=[[(-4700,-15200),(-3730,-15200),(-3800,-15750),(-3950,-15950),(-4700,-15950)],[(250,-13100),(1300,-13100),(1300,-12500),(250,-12500)],[(-4700,-14250),(-3500,-14250),(-3500,-15150),(-4700,-15150)],[(-2300,-12900),(-1400,-13000),(-1400,-11500),(-2300,-11500)],[(-1100,-12500),(-400,-12500),(-400,-11500),(-1100,-11500)]]
def inside(P,x,z):
    c=False
    for (a,b),(d,e) in zip(P,P[1:]+P[:1]):
        if (b>z)!=(e>z) and x<(d-a)*(z-b)/(e-b)+a:c=not c
    return c
def build(K,ox,oz,W,H,R,L):
    r_,h_=sc_streets.build();T=cKDTree(L);out=[];lp=np.load('/tmp/w/loop/line.npz')['S'];TS=cKDTree(np.vstack([lp,np.load('/tmp/w/net/dvr/line.npz')['S']]))
    tg=np.gradient(L,axis=0);tg/=np.hypot(*tg.T)[:,None]
    def add(q,k,w):
        ok=(q[:,0]>ox+40)&(q[:,1]>oz+40)&(q[:,0]<ox+W-48)&(q[:,1]<oz+H-48);d,j=T.query(q);t=np.gradient(q,axis=0);t/=np.hypot(*t.T)[:,None]+1e-9;ok&=(d<1000)&~((d<15)&(abs((t*tg[j]).sum(1))>.8));r=np.flatnonzero(np.diff(np.r_[0,ok.astype(int),0]))
        for a,b in zip(r[::2],r[1::2]):
            if b-a>4:out.append((k,w,q[a:b]))
    for q in r_:add(np.array(q),'street',8.5)
    A=cKDTree(np.vstack(r_));hand=len(out)
    for k,w,p in R:
        q=sc_streets.dens(np.c_[gaussian_filter1d(p[:,0],1,mode='nearest'),gaussian_filter1d(p[:,1],1,mode='nearest')])
        x,z=np.median(q,0);mid=(x>-2480)&(x<228)&(z<-13830)&(z>-15900)
        if mid or np.mean([any(inside(P,*v) for P in LATE) for v in q[::4]])>.5 or (A.query(q)[0]<14).mean()>.4:continue
        far=(x>420 or x<-3900 or z>-12750 or x<-2550 and z>-14250)
        add(q,'road' if far else 'street',5.6 if far else 9.)
    cars=[np.load(f'/tmp/w/net/{k}/line.npz')['S'] for k in('uni','ocl','lav')]
    for S in cars:
        q=S[::1]
        if K=='U2' and S is cars[1] or K=='U3' and S is cars[2]:continue
        d=T.query(q)[0];ok=(d>9)&(d<1000);r=np.flatnonzero(np.diff(np.r_[0,ok.astype(int),0]))
        for a,b in zip(r[::2],r[1::2]):
            if b-a>8:add(q[a:b],'street',9.5)
    PT=np.vstack([q for *_,q in out]);RT=cKDTree(PT);rs=np.random.default_rng(1923);hs=[tuple(q) for q in h_ if ox+40<q[0]<ox+W-48 and oz+40<q[1]<oz+H-48 and T.query(q)[0]>21 and T.query(q)[0]<800 and RT.query(q)[0]>11.5]
    CT=cKDTree(np.vstack(cars));cell={}
    for h in hs:cell.setdefault((int(h[0]//16),int(h[1]//16)),[]).append(h)
    def near(x,z):i,j=int(x//16),int(z//16);return any((x-a)**2+(z-b)**2<230 for u in(-1,0,1) for v in(-1,0,1) for a,b in cell.get((i+u,j+v),()))
    def pr(x,z):
        if K=='U3':return .62 if z<-13300 and x<-150 else .42 if z<-13100 else .3
        if np.hypot(x+3053,z+16292)<330:return .5
        if z<-16600:return .24
        if z<-15900:return .3
        return .6 if x>-3300 else .4
    for k,w,q in out[hand:]+[('rail',19,S) for S in cars[1:]]:
        if k=='road':continue
        t=np.gradient(q,axis=0);t/=np.hypot(*t.T)[:,None]+1e-9
        for e in(1,-1):
            u=rs.uniform(4,16)
            while u<(len(q)-1)*5.5:
                i=min(len(q)-1,int(u/5.8));o=w/2+rs.uniform(9.5,12.5);x,z=q[i][0]+t[i][1]*o*e,q[i][1]-t[i][0]*o*e;u+=rs.uniform(17,26)
                if rs.random()>pr(x,z) or not(ox+45<x<ox+W-50 and oz+45<z<oz+H-50) or RT.query((x,z))[0]<11.5 or CT.query((x,z))[0]<18 or TS.query((x,z))[0]<20 or near(x,z) or T.query((x,z))[0]>820:continue
                if np.hypot(x+3053,z+16292)<52:continue
                hs.append((x,z));cell.setdefault((int(x//16),int(z//16)),[]).append((x,z))
    print(K,'streets',len(out),'hand',hand,'houses',len(hs));return [dict(k=k,w=w,p=(q-[ox,oz]).round(1).tolist()) for k,w,q in out],np.array(hs)
