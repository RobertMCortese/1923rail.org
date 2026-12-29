"""Heights, streets and stops of the Alameda red trains. After al_line.py; LINE=al (the loop, from Alameda Pier) or fb (Park Street to Fruitvale)."""
import os;LN=os.environ['LINE']
import json,re,pickle,numpy as np,lpmap
from lp_base import height,gaussian_filter1d as g1,gaussian_filter,map_coordinates
from scipy.ndimage import uniform_filter1d as gu
from scipy.spatial import cKDTree
from shapely.geometry import LineString
from shapely.ops import linemerge
O=f'/tmp/w/net/{LN}/';l=json.load(open(O+'line.json'));S=json.load(open(O+'streets.json'));P=np.c_[l['x'],l['z']]
def rs(P):d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];s=np.arange(0,d[-1],5.);return np.c_[np.interp(s,d,P[:,0]),np.interp(s,d,P[:,1])]
def nr(P):t=np.gradient(g1(P,2,axis=0,mode='nearest'),axis=0);t/=np.linalg.norm(t,axis=1)[:,None];return t,np.c_[t[:,1],-t[:,0]]
pts=lambda k:np.vstack([np.array(LineString(q).segmentize(3).coords) for q in S[k]])
def X(a,b):
    d,i=cKDTree(pts(b)).query(pts(a));j=d.argmin();return (pts(a)[j]+pts(b)[i[j]])/2,round(d[j])
# two tracks all the way: the one toward San Leandro lies right of the middle
P=rs(P);t,n=nr(P);P=rs(P+n*1.55);t,n=nr(P);s=np.arange(len(P))*5.;T=cKDTree(P)
y=height(P[:,0],P[:,1]);raw=y.copy();y=g1(y,8,mode='nearest')
from scipy.ndimage import median_filter
y=g1(np.minimum(y,median_filter(y,61)+1.2),6,mode='nearest')
for _ in range(400):d=np.diff(y);e=np.clip(d,-.2,.2)-d;y[1:]+=e/2;y[:-1]-=e/2
y=g1(y,6,mode='nearest')+.15;y=np.maximum(y,3.);g=np.gradient(y,5)*100
import al_shore as _so
w_=_so.water(P[:,0],P[:,1]);e_=np.flatnonzero(np.diff(np.r_[0,w_.astype(int),0]));print('over water',[(int(a*5),int(b*5)) for a,b in zip(e_[::2],e_[1::2])]);BR=np.array([[a*5-15,b*5+15] for a,b in zip(e_[::2],e_[1::2]) if LN=='fb'],float).reshape(-1,2)
np.savez(O+'line.npz',S=P,s=s,two=0);json.dump([],open(O+'cut.json','w'));np.savez(O+'prof.npz',y=y,br=BR,tun=np.zeros((0,2)))
print('len',s[-1],'grade',g.min().round(1),g.max().round(1),'cut/fill',(y-raw).min().round(1),(y-raw).max().round(1),[(int(s[i]),round((y-raw)[i],1)) for i in range(0,len(s),20) if abs((y-raw)[i])>1.5]);print('heights',[(int(s[i]),round(y[i])) for i in range(0,len(s),200)])
E='E 14th St';I='International Blvd'
B='Bancroft Ave'
C_='Central Ave';N_='Encinal Ave';L_='Lincoln Ave'
Q=[('Alameda Pier',60),('Main Street, Alameda',(-26222,74210)),('Central and Webster',C_,'Webster St'),('Encinal and Morton',N_,'Morton St'),('Encinal and Grand',N_,'Grand St'),('Encinal and Chestnut',N_,'Chestnut St'),('Encinal and Park',N_,'Park St'),('Encinal and Versailles',N_,'Versailles Ave'),('High Street South',N_,'High St'),('Fernside',(-20468,72640)),('Park Street, Alameda',(-21768,73094)),('Lincoln and Chestnut',L_,'Chestnut St'),('Lincoln and Grand',L_,'Grand St'),('Mastick',(-24560,74012)),('Pacific and Main',(-26070,74153))] if LN=='al' else [('Park Street, Alameda',(-21768,73094)),('Fruitvale Bridge',(-20800,73600)),('Fruitvale, Oakland',(-20790,74170))]
st=[]
for q in Q:
    if len(q)==2 and not isinstance(q[1],tuple):st.append([q[0],int(q[1])]);continue
    try:p,r=(X(*q[1:]) if isinstance(q[1],str) else (np.array(q[1],float),0))
    except KeyError as e:print('no street',e);continue
    d,j=T.query(p);st.append([q[0],int(s[j])-(14 if isinstance(q[1],str) else 0)]);print(q[0],int(s[j]),round(d),r,end='; ')
print();json.dump(st,open(O+'stops.json','w'))
# ---- streets: today's named streets that are printed on the survey of 1915
dens=lambda q,h=4.:np.array([q.interpolate(d).coords[0] for d in np.arange(0,q.length,h)])
no=re.compile(r'Fwy|Freeway|Ramp|Tunl|Tunnel|Path|Trl|Trail|Plz|Cir$|I- |I-|US|Hwy|Aly|Driveway|Pier|State|Expy|Skyway|Tube|^$|MacArthur|Lake Merritt Blvd|Marina Village|W Atlantic|W Pacific|Tilden|Ralph|Constitution|Willie|Mariner|Island Dr|Bay Farm',re.I);RAW=[]
_m={}
def dark(p):   # share of a street that is printed black on the sheet, looked up in 1.2 km tiles
    v=np.zeros(len(p));k=np.floor(p/1200).astype(int)
    for a,b in {tuple(q) for q in k}:
        if(a,b) not in _m:
            A=lpmap.warp(a*1200-30,a*1200+1230,b*1200-30,b*1200+1230,3.)[...,:3].astype(int);lim=150 if A.mean()>0 and np.percentile(A.max(2),2)>70 else 125;D=(A.max(2)<lim).astype(np.float32);from scipy.ndimage import maximum_filter;_m[a,b]=maximum_filter(D,9)
        m=(k==(a,b)).all(1);v[m]=map_coordinates(_m[a,b],[(b*1200+1230-p[m,1])/3.,(p[m,0]-a*1200+30)/3.],order=0)
    return v
R=[];drop=0
for k,G in S.items():
    if no.search(k):continue
    m=[LineString(q) for q in G if len(q)>1];m=linemerge(m) if len(m)>1 else m[0];seen=None
    for q in sorted((m.geoms if hasattr(m,'geoms') else[m]),key=lambda e:-e.length):
        if q.length<30:continue
        p=dens(q);d,j=T.query(p)
        if d.min()>1300:continue
        keep=d<1350
        if seen is not None:keep&=cKDTree(seen).query(p)[0]>16
        tp=np.gradient(p,axis=0);tp/=np.linalg.norm(tp,axis=1)[:,None]+1e-9;keep&=~((d<15)&(abs((tp*t[j]).sum(1))>.8))
        if keep.sum()<6:continue
        _d=dark(p);v=gu(_d,min(25,len(p)),mode='nearest');k0=keep.sum();keep&=v>.66;drop+=k0-keep.sum()
        r=np.flatnonzero(np.diff(np.r_[0,keep.astype(int),0]))
        for a,b in zip(r[::2],r[1::2]):
            if b-a>11:R.append((k,q.length,p[a:b]))
        seen=p if seen is None else np.vstack([seen,p])
pickle.dump((R,t,s),open(O+'named.pkl','wb'));print('streets',len(R),'km',round(sum(len(r[2]) for r in R)*4/1000),'dropped km',round(drop*4/1000))
