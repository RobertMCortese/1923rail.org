"""Streets and houses between Watsonville Junction and Pacific Grove about 1923. Country: read off the sheets of 1912 to 1917. Towns: today's street lines (US Census, public domain)
where the old sheet has streets too; houses filled in along them by guess, as thick as the sheet shows them. Del Monte Heights was streets on paper and hardly a house."""
import pickle,numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d
from matplotlib.path import Path
from lp_base import T as TT,OX,OZ,height
from los_town import dens
# town: outline in km, share of lots built on, road kind, width
TOWNS={'Castroville':([(21.55,-37.0),(21.88,-36.65),(22.2,-36.95),(22.5,-36.8),(23.05,-37.4),(22.98,-37.55),(23.3,-37.85),(23.4,-38.35),(23.2,-38.4),(22.3,-37.8)],.42,'street',8),
'Seaside':([(13.8,-54.45),(14.12,-54.45),(14.12,-54.86),(15.2,-54.83),(15.2,-55.62),(14.35,-55.62),(14.35,-55.38),(13.75,-55.32),(13.8,-54.85)],.1,'street',7),
'Del Rey Oaks':([(13.05,-55.48),(13.36,-55.38),(13.95,-56.15),(13.8,-56.25)],.3,'street',7),
'Del Monte Heights':([(15.2,-54.0),(16.8,-54.0),(16.2,-55.62),(15.2,-55.62)],.012,'road',4.6),
'Oak Grove':([(11.18,-55.97),(11.62,-55.97),(11.78,-56.7),(11.3,-56.75)],.55,'street',8),
'Monterey':([(8.75,-55.8),(9.0,-55.56),(10.2,-55.42),(10.42,-55.83),(11.05,-55.93),(10.72,-56.05),(10.55,-56.55),(10.4,-56.6),(10.35,-57.1),(9.85,-57.15),(9.8,-56.45),(9.1,-56.05)],.66,'street',8.5),
'Presidio':([(9.0,-55.1),(9.75,-55.1),(9.75,-55.5),(9.05,-55.55)],.35,'street',7),
'New Monterey':([(9.05,-54.15),(9.5,-53.93),(9.93,-54.5),(10.22,-55.0),(10.15,-55.1),(9.2,-55.1),(8.75,-54.5)],.72,'street',8),
'New Monterey hill':([(8.75,-54.5),(9.2,-55.1),(8.9,-55.1),(8.35,-55.3),(7.85,-54.95)],.22,'street',7),
'Pacific Grove':([(7.45,-53.35),(7.7,-53.36),(7.9,-53.08),(8.25,-53.08),(8.5,-53.38),(9.0,-53.64),(9.5,-53.93),(9.05,-54.15),(8.7,-54.45),(8.1,-54.2),(7.2,-53.95)],.8,'street',8)}
WIDE=('Lighthouse','Alvarado','Merritt','Del Monte','Central Ave','Forest Ave','Fremont')
def build(K,ox,oz,W,H,R,HO,L):
    T=cKDTree(L);tg=np.gradient(L,axis=0);tg/=np.hypot(*tg.T)[:,None]+1e-9;rs=np.random.default_rng(1923);out=[];hs=[]
    inb=lambda q,m=40:(q[:,0]>ox+m)&(q[:,1]>oz+m)&(q[:,0]<ox+W-m-8)&(q[:,1]<oz+H-m-8)
    PA={n:Path(np.array(v[0])*1000) for n,v in TOWNS.items()};anyin=lambda q:np.any([p.contains_points(q) for p in PA.values()],axis=0)
    def runs(ok,q):
        r=np.flatnonzero(np.diff(np.r_[0,ok.astype(int),0]));return [q[a:b] for a,b in zip(r[::2],r[1::2]) if b-a>4]
    SP=cKDTree(np.load('/tmp/w/net/mty/line.npz')['S']) if K=='O4' else None
    def rail(q):
        d,j=T.query(q);t=np.gradient(q,axis=0);t/=np.hypot(*t.T)[:,None]+1e-9;r=(d<14)&(abs((t*tg[j]).sum(1))>.8)
        if SP is not None:r|=SP.query(q)[0]<9
        return r,d
    town=[];seen=[]
    for n,c,p in pickle.load(open('/tmp/w/net/mty/roads_today.pkl','rb')):
        if c not in('S1400','S1200') or 'State Rte 1' in n or 'State Rte 156' in n or 'Cabrillo Hwy' in n or 'Del Monte Blvd' in n and False:continue
        X,Z=TT.transform(p[:,0],p[:,1]);q=np.c_[X-OX,Z-OZ]
        if not inb(q).any():continue
        q=dens(q)
        if len(q)<4:continue
        for nm,(_,pr,k,w) in TOWNS.items():
            m=PA[nm].contains_points(q)
            if m.sum()<4:continue
            if nm=='Del Monte Heights' and rs.random()<.35:continue
            r_,d=rail(q);wet=(height(q[:,0],q[:,1])<2)|(q[:,0]>10250)&(q[:,0]<11200)&(q[:,1]>-55780)&(q[:,1]<-54700)
            for a in runs(m&inb(q)&~r_&~wet&(d<1050),q):
                ln=len(a)*6
                if ln<45:continue
                if seen and (cKDTree(np.vstack(seen)).query(a)[0]<6).mean()>.6:continue
                seen.append(a);wide=any(s in n for s in WIDE);out.append((k,w+3 if wide else w,a));town.append((nm,pr,a,w+3 if wide else w))
    if K=='O4':   # the car's own streets: houses along them, the paving is drawn by the ride
        q=dens(L)
        for nm,(_,pr,k,w) in TOWNS.items():
            for a in runs(PA[nm].contains_points(q)&inb(q),q):town.append((nm,min(.95,pr*1.15),a,18));print(nm,len(a)*6)
    for k,w,p in R:
        q=dens(np.c_[gaussian_filter1d(p[:,0],1,mode='nearest'),gaussian_filter1d(p[:,1],1,mode='nearest')]);r_,d=rail(q);ok=inb(q)&~r_&(d<1100)&~anyin(q)&(height(q[:,0],q[:,1])>2.2)&~((q[:,0]>10240)&(q[:,0]<11200)&(q[:,1]>-55780)&(q[:,1]<-54700));
        for a in runs(ok,q):out.append(('road' if k=='street' else k,min(w,6),a))
    for x,z,*_ in HO:
        if not anyin(np.array([[x,z]]))[0]:hs.append((x,z))
    S=cKDTree(np.vstack([q for *_,q in out]))
    grid={}
    def free(x,z,r):
        i,j=int(x//20),int(z//20);return all((x-u)**2+(z-v)**2>r*r for a in(-1,0,1) for b in(-1,0,1) for u,v in grid.get((i+a,j+b),()))
    for h in hs:grid.setdefault((int(h[0]//20),int(h[1]//20)),[]).append(h)
    for nm,pr,a,w in town:
        a=dens(a,3.);g=np.gradient(a,axis=0);g/=np.hypot(*g.T)[:,None]+1e-9
        for e in(1,-1):
            k=int(rs.integers(1,5))
            while k<len(a):
                o=w/2+13;x,z=a[k,0]+g[k,1]*o*e,a[k,1]-g[k,0]*o*e;k+=int(rs.choice([5,5,6,7]))
                if rs.random()>pr or S.query((x,z))[0]<w/2+10.5 or not free(x,z,14.5):continue
                hs.append((x,z));grid.setdefault((int(x//20),int(z//20)),[]).append((x,z))
    hs=np.array(hs);d=T.query(hs)[0];ok=inb(hs,45)&(d>21)&((SP.query(hs)[0]>17) if SP is not None else True)&(d<900)&(S.query(hs)[0]>8.5);hs=hs[ok]
    print(K,'roads',len(out),'houses',len(hs));return [dict(k=k,w=w,p=(q-[ox,oz]).round(1).tolist()) for k,w,q in out],hs
