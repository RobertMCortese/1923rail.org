"""Heights, streets and stops of the Key System trains. After ky_line.py; LINE=kybe|kynb|kycl|kypi|kygl|kytw"""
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
x_=P[:,0];y=np.where(x_<-26330,4.2,y);w_=np.clip((x_+26330)/300,0,1);w_=w_*w_*(3-2*w_);y=np.where(x_<-26030,4.2*(1-w_)+np.maximum(y,3.4)*w_,y);y=g1(y,8,mode='nearest')
UP=s[T.query((-26284,79793))[1]];y=np.where((s<UP+500),np.minimum(y,1.3+np.maximum(0,abs(s-UP)-26)*.0125),y);y=g1(y,5,mode='nearest');TUN=np.zeros((0,2))   # under the Southern Pacific main line, as the sheet of 1915 draws it
g=np.gradient(y,5)*100
import ky_shore as _so
w_=_so.water(P[:,0],P[:,1]);e_=np.flatnonzero(np.diff(np.r_[0,w_.astype(int),0]));print('over water',[(int(a*5),int(b*5)) for a,b in zip(e_[::2],e_[1::2])]);BR=np.array([[a*5-15,b*5+15] for a,b in zip(e_[::2],e_[1::2]) if 0],float).reshape(-1,2)
np.savez(O+'line.npz',S=P,s=s,two=0);json.dump([],open(O+'cut.json','w'));np.savez(O+'prof.npz',y=y,br=np.zeros((0,2)),tun=TUN)
print('len',s[-1],'grade',g.min().round(1),g.max().round(1),'cut/fill',(y-raw).min().round(1),(y-raw).max().round(1),[(int(s[i]),round((y-raw)[i],1)) for i in range(0,len(s),20) if abs((y-raw)[i])>1.5]);print('heights',[(int(s[i]),round(y[i])) for i in range(0,len(s),200)])
E='E 14th St';I='International Blvd'
B='Bancroft Ave'
C_='Central Ave';N_='Encinal Ave';L_='Lincoln Ave'
S_='Sacramento St';V_='Claremont Ave';A_='Adeline St';K_='Shattuck Ave'
HD=[('Key Route Pier',60),('San Pablo Avenue',(-25345,80078))]
AL=[('Adeline and 55th',(-24890,81085))]
Q=dict(kybe=HD+[('Adeline and 55th',(-24882,81150)),('Alcatraz Key station',(-24640,82035)),('Ashby Key station',(-24440,82660)),('Dwight Key station',(-24240,83840)),('University Avenue Key station',(-24322,84560))],
 kynb=HD+[('Lowell and Alcatraz','Lowell St','Alcatraz Ave'),('Sacramento and Ashby',S_,'Ashby Ave'),('Sacramento and Dwight',S_,'Dwight Way'),('Sacramento and University',S_,'University Ave'),('Virginia Street Key station',S_,'Virginia St'),('Hopkins and Monterey',(-25400,85908)),('Sutter Street Key station',(-24800,86260))],
 kycl=HD+[('55th and Grove','55th St','Martin Luther King Jr Way'),('55th and Telegraph','55th St','Telegraph Ave'),('Claremont and College','Claremont Ave','College Ave'),('Claremont Hotel',(-22345,83145))],
 kypi=HD+[('40th and Grove','40th St','Martin Luther King Jr Way'),('40th and Telegraph','40th St','Telegraph Ave'),('40th and Broadway','40th St','Broadway'),('Piedmont Avenue station',(-23105,79745))],
 kygl=HD[:1]+[('Louise and 34th',(-25764,79579)),('Poplar and 26th',(-25880,78780)),('22nd and Market',(-25190,78280)),('22nd and San Pablo',(-24760,78110)),('Key Route Inn',(-24165,77994)),('Grand and Perkins',(-23420,77836)),('Lakeshore and Trestle Glen',(-22200,77966)),('Northvale Key station',(-21520,77668)),('Wesley Key station',(-21100,77636)),('Underhills Key station',(-20790,77755))],
 kytw=HD[:1]+[('Louise and 34th',(-25764,79579)),('Poplar and 26th',(-25880,78780)),('Poplar and 14th',(-26110,77890)),('12th and Adeline Key station','12th St','Adeline St'),('12th and Market Key station','12th St','Market St'),('12th and Broadway Key station',(-24655,77134))])[LN]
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
# where the rails lie on their own strip in the middle of a wide avenue a roadway runs on each side
for a,b in dict(kybe=[(7250,7700)])[LN] if LN=='kybe' else ():
    k=(s>=a)&(s<=b)
    for o in(12.5,-16.5):q=P[k]+n[k]*o;q=np.c_[g1(q[:,0],3,mode='nearest'),g1(q[:,1],3,mode='nearest')];R.append(('Adeline St'+('' if o>0 else ' west'),9999.,dens(LineString(q))))
pickle.dump((R,t,s),open(O+'named.pkl','wb'));print('streets',len(R),'km',round(sum(len(r[2]) for r in R)*4/1000),'dropped km',round(drop*4/1000))
