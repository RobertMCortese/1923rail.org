"""Heights, streets and stops of the last red lines. After er_line.py; LINE=e18|eal"""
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
P=rs(P);t,n=nr(P);P=rs(P+n*(0 if 1 else 1.55));t,n=nr(P);s=np.arange(len(P))*5.;T=cKDTree(P)
y=height(P[:,0],P[:,1]);raw=y.copy();y=g1(y,8,mode='nearest')
from scipy.ndimage import median_filter
y=g1(np.minimum(y,median_filter(y,61)+1.2),6,mode='nearest')
for _ in range(400):d=np.diff(y);e=np.clip(d,-.2,.2)-d;y[1:]+=e/2;y[:-1]-=e/2
y=g1(y,6,mode='nearest')+.15;y=np.maximum(y,3.);
import er_shore as _so
w_=_so.water(P[:,0],P[:,1]);k_=P[:,1]>73500;e_=np.flatnonzero(np.diff(np.r_[0,(w_&k_).astype(int),0]));e_=[(int(a*5),int(b*5)) for a,b in zip(e_[::2],e_[1::2]) if b-a>4];print('over water',e_)
BR=np.array([[a-15,b+15] for a,b in e_],float).reshape(-1,2)
for a,b in BR:   # the drawbridges stood a little above the streets on each side
    d=np.maximum(0,np.maximum(a-s,s-b));w=np.clip(1-d/170,0,1);w=w*w*(3-2*w);y=y*(1-w)+np.maximum(y,4.6)*w
y=g1(y,4,mode='nearest')
def tie(k,a,b,at0,at1):   # same heights as the landscape that is already in the ride where the two overlap
    global y
    d=json.load(open(f'/tmp/w/r46/line{k}.json'));Q=np.c_[np.array(d['x'])+d['dx'],np.array(d['z'])+d['dz']][a//5:b//5+1];Y=np.array(d['y'])[a//5:b//5+1];h,i=cKDTree(Q).query(P);w=np.clip((s-at0)/(at1-at0),0,1);w=w*w*(3-2*w);y=y*(1-w)+np.where(h<25,Y[i],y)*w;print('tie',k,h[w>.99].max().round(1))
if LN=='e18':   # down from the raised platform (rails at 9.0) on a ramp along Eighteenth Street
    tie('RB8',1450,1890,400,370);R=np.interp(s,[0,470,640,700],[0,9.0,3.6,0]);y=np.where((s>370)&(s<480),9.0,np.where((s>=480)&(s<800),np.maximum(y,9.0-(s-480)*.034),y));m=(s>420);y[m]=g1(y,5,mode='nearest')[m];BR=np.array([[125.,float(s[(s>480)&(y-raw<1.7)].min())]])
if LN=='eal':tie('RB4',2550,3050,420,330);n0=int(np.hypot(P[:,0]+24893,P[:,1]-75735).argmin())*5;tie('AL5',2100,3869,n0-60,n0+10)
y=g1(y,2,mode='nearest');TUN=np.zeros((0,2))
g=np.gradient(y,5)*100
np.savez(O+'line.npz',S=P,s=s,two=0);json.dump([],open(O+'cut.json','w'));np.savez(O+'prof.npz',y=y,br=BR,tun=TUN)
print('len',s[-1],'grade',g.min().round(1),g.max().round(1),'cut/fill',(y-raw).min().round(1),(y-raw).max().round(1),[(int(s[i]),round((y-raw)[i],1)) for i in range(0,len(s),20) if abs((y-raw)[i])>1.5]);print('heights',[(int(s[i]),round(y[i])) for i in range(0,len(s),200)])
Q=dict(e18=[('Sixteenth Street Station',335),('Eighteenth and Peralta','18th St','Peralta St'),('Eighteenth and Adeline','18th St','Adeline St'),('Eighteenth and Market',(-25330,78023)),('Twentieth and San Pablo','20th St','San Pablo Ave'),('Twentieth and Telegraph','20th St','Telegraph Ave'),('14th and Franklin',(-24404,77222))],
 eal=[('Harrison Street Bridge',(-25010,75671)),('Webster and Second',(-24770,76200)),('Webster and Seventh','Webster St','7th St'),('14th and Franklin',(-24404,77222))])[LN]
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
