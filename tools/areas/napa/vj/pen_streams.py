"""Creeks and tide sloughs along the Peninsula line, waypoints read off the 1899 and 1915 sheets (km from part 1's origin, mouth first)."""
import pickle,sys,os
os.environ['LINE']='pen'
from lp_base import *
import shore
from concurrent.futures import ProcessPoolExecutor
from skimage.graph import route_through_array
from lpmap import warp
from scipy.spatial import cKDTree
g1=gaussian_filter1d
N=[('Saratoga Creek',1.2,[(1.69,34.97),(1.71,33.8),(1.96,33.44),(2.41,33.03),(2.6,32.45),(2.55,31.46),(2.36,31.01),(2.23,30.29),(1.96,29.75),(2.09,29.3),(2.5,28.58),(2.54,28.44),(2.23,28.04),(2.27,27.32),(2.05,26.51),(1.2,25.6),(.23,24.86)]),
('San Tomas Aquinas Creek',.7,[(2.68,31.35),(2.68,30.4),(2.69,29.0),(2.7,28.1),(2.9,26.5),(3.11,24.77)]),
('Stevens Creek',1.1,[(-6.32,35.96),(-6.28,33.8),(-6.23,32.99),(-6.37,31.82),(-6.44,31.19),(-6.28,30.56),(-6.34,29.93),(-6.,29.3),(-5.69,28.58),(-5.56,27.77),(-5.92,27.14)]),
('Permanente Creek',.5,[(-8.3,31.9),(-8.21,31.1),(-8.35,30.74),(-7.9,29.84),(-7.67,28.76)]),
('Adobe Creek',.7,[(-9.52,35.96),(-9.52,35.02),(-10.14,34.61),(-10.19,34.16),(-10.32,33.89),(-10.91,33.08),(-11.36,32.5)]),
('Matadero Creek',.7,[(-12.05,35.5),(-12.12,35.2),(-12.2,34.7),(-12.32,33.9),(-12.37,33.6),(-12.7,33.42),(-13.15,33.2)]),
('San Francisquito Creek',1.5,[(-11.3,38.27),(-11.5,38.37),(-11.77,38.32),(-12.05,38.45),(-12.4,38.47),(-12.75,38.75),(-12.9,38.92),(-13.15,38.9),(-13.25,38.75),(-13.5,38.85),(-13.8,38.85),(-14.02,38.6),(-14.42,38.5),(-14.67,38.4),(-14.87,38.17),(-15.07,38.),(-15.1,37.77),(-15.4,37.62),(-15.7,37.4),(-15.75,37.2),(-16.05,37.),(-16.35,36.8),(-16.45,36.45),(-16.65,36.15),(-17.05,36.),(-17.02,35.6)]),
('Redwood Creek',.8,[(-20.32,42.3),(-20.345,41.94),(-20.32,41.67),(-20.345,41.35),(-19.94,40.99),(-20.12,40.5)]),
('Redwood Slough',2.4,[(-19.4,44.32),(-19.89,44.1),(-19.94,43.78),(-19.67,43.65),(-19.67,43.15),(-19.9,42.93),(-20.34,42.75),(-20.3,42.48),(-20.32,42.3)]),
('Arroyo Ojo de Agua',.5,[(-20.33,42.0),(-20.55,41.89),(-20.8,41.74),(-20.84,41.49),(-20.93,40.95)]),
('Cordilleras Creek',.5,[(-21.34,43.38),(-21.65,43.25),(-21.92,42.97),(-22.05,42.57),(-22.32,42.25)]),
('Pulgas Creek',.5,[(-22.48,44.18),(-22.9,43.88),(-23.38,43.85),(-23.98,43.8),(-24.6,43.82)]),
('Belmont Creek',.6,[(-23.68,45.5),(-23.98,45.44),(-24.52,45.44),(-25.,45.32),(-25.78,45.02)]),
('Laurel Creek',.6,[(-25.72,47.6),(-26.29,47.69),(-26.44,47.48),(-26.68,47.36),(-27.16,47.27),(-27.76,46.88)]),
('San Mateo Creek',1.1,[(-27.9,51.7),(-28.12,51.32),(-28.6,51.26),(-28.84,51.2),(-29.05,51.02),(-29.17,50.6),(-29.44,50.36),(-29.8,50.45),(-30.22,50.33),(-30.55,50.06)]),
('Millbrae slough',1.1,[(-33.9,55.3),(-34.05,55.4),(-34.25,55.25),(-34.35,54.85),(-34.25,54.55)]),
('Lomita slough',1.1,[(-34.45,56.15),(-34.55,55.8),(-34.9,55.77),(-35.,56.),(-35.35,56.25),(-35.5,56.15)]),
('Bay slough',1.1,[(-34.4,56.4),(-34.65,56.3),(-34.8,56.55),(-35.2,56.7),(-35.55,57.05),(-35.9,57.05)]),
('San Bruno slough',1.1,[(-35.,58.2),(-35.3,57.9),(-35.5,57.6),(-36.,57.45)]),
('Colma Creek',1.7,[(-35.,59.95),(-35.2,59.65),(-35.4,59.4),(-35.7,59.4),(-36.,59.2),(-36.35,59.22),(-36.56,59.35),(-36.55,59.7),(-36.55,60.05),(-36.8,60.1),(-37.2,60.25),(-37.6,60.37)]),
('Islais Creek',1.7,[(-34.95,70.9),(-35.2,70.94),(-35.4,70.93),(-35.8,70.8),(-36.05,70.45)])]
S_=8.;TIDE=('slough','Colma','Islais')
def one(q):
    nm,w,W=q;W=np.array(W)*1000;out=[];tide=any(k in nm for k in TIDE)
    for a,b in zip(W,W[1:]):
        x0,x1=min(a[0],b[0])-300,max(a[0],b[0])+300;z0,z1=min(a[1],b[1])-300,max(a[1],b[1])+300;A=warp(x0,x1,z0,z1,S_,400).astype(np.int16);B=(A[...,2]-A[...,0]>12)&(A[...,2]>70)&(A.max(2)<215) if 0 else (A[...,2]-A[...,0]>22)&(A[...,2]>70);h,wd=B.shape
        X,Z=np.meshgrid(x0+(np.arange(wd)+.5)*S_,z1-(np.arange(h)+.5)*S_);rel=0 if tide else height(X,Z)-gaussian_filter(height(X,Z),16)
        cost=np.where(B,.4,1.)*(1+3*np.clip(rel+1.5,0,4)/2)+.4;v=b-a;l=np.hypot(*v);t=np.clip(((X-a[0])*v[0]+(Z-a[1])*v[1])/l**2,0,1);dd=np.hypot(X-a[0]-t*v[0],Z-a[1]-t*v[1]);cost=cost+np.clip(dd-60,0,400)/40
        f=lambda p:(int(np.clip((z1-p[1])//S_,0,h-1)),int(np.clip((p[0]-x0)//S_,0,wd-1)))
        def snap(p):r=np.hypot(X-p[0],Z-p[1]);c=np.where(r<70,cost+r/120,9e9);return np.unravel_index(np.argmin(c),c.shape)
        P,_=route_through_array(cost,snap(a),snap(b),fully_connected=True,geometric=True);P=np.array(P);out.append(np.c_[X[0,P[:,1]],Z[P[:,0],0]])
    P=np.vstack([out[0]]+[o[1:] for o in out[1:]]);P=np.c_[g1(P[:,0],3,mode='nearest'),g1(P[:,1],3,mode='nearest')];return nm,w,even(P)
def even(P,st=8.):
    c=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];k=np.r_[True,np.diff(c)>1e-3];u=np.arange(0,c[-1],st);return np.c_[np.interp(u,c[k],P[k,0]),np.interp(u,c[k],P[k,1])]
def push(nm,w,P,S,s,t,tr):
    # a creek crosses the rails once, squarely enough; anywhere else it keeps off the bank of the track
    d,i=tr.query(P);lat=lambda P,i:(P[:,0]-S[i,0])*t[i,1]-(P[:,1]-S[i,1])*t[i,0];L_=lat(P,i);near=d<300
    if not near.any():return P,None
    side=np.sign(g1(np.clip(L_,-60,60),6));j=np.flatnonzero(np.diff(side)!=0);j=[k for k in j if d[k]<60]
    if len(j)==0:sg=np.full(len(P),side[d.argmin()]);x=None
    else:
        k=j[len(j)//2] if len(j)%2 else None
        if k is None:sg=np.full(len(P),side[0]);x=None
        else:sg=np.where(np.arange(len(P))<=k,side[0],side[-1]);x=k
    need=w*7.6+17;sc=s[i[x]] if x is not None else -1e9
    for it in range(14):
        d,i=tr.query(P);la=lat(P,i);free=np.abs(np.arange(len(P))-x)*8<need*1.3 if x is not None else np.zeros(len(P),bool);mv=np.where(free|(d>200),0,np.maximum(0,need-sg*la));P=P+np.c_[t[i,1],-t[i,0]]*(sg*np.clip(mv,0,60))[:,None];P=np.c_[g1(P[:,0],1.2,mode='nearest'),g1(P[:,1],1.2,mode='nearest')]
    return even(P),sc
if __name__=='__main__':
    q=np.load('/tmp/w/net/pen/line.npz');S,s=q['S'],q['s'];t=np.gradient(S,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];tr=cKDTree(S)
    with ProcessPoolExecutor(4) as ex:R=list(ex.map(one,N))
    O=[r for r in pickle.load(open('/tmp/w/net/spm/streams2.pkl','rb')) if r[0] in('Guadalupe River','Los Gatos Creek')];M=[]
    for nm,w,P in R:
        P2,sc=push(nm,w,P,S,s,t,tr);d,_=tr.query(P2);print(nm,len(P2)*8,'crosses at',sc,'nearest',d.min().round());O.append((nm,w,P2))
    pickle.dump(O,open('/tmp/w/net/pen/streams2.pkl','wb'))
