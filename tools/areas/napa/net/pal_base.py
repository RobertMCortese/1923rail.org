"""Peninsular Railway's cars in Palo Alto: a = North Palo Alto to Stanford, b = Waverley Street to Stanford. Lines, heights, streets, houses, stops.
Streets keep today's lines (they match the survey sheets of 1899 and 1953); campus roads by eye from the 1953 sheet."""
import json,pickle,numpy as np
from lp_base import height,gaussian_filter1d
from scipy.spatial import cKDTree
from shapely.geometry import LineString,MultiLineString,Polygon,Point
from shapely.ops import linemerge
import shapely
O='/tmp/w/net/pal/';S=json.load(open(O+'streets.json'))
G=lambda *q:np.array([(-15700+x,36900-y) for x,y in q],float)          # points read off the 1953 sheet, 1 m a pixel
D=lambda *q:np.array([(-16000+x*1.967,39000-y*1.967) for x,y in q],float)
def rs(P,st=5.):
    P=np.asarray(P,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];s=np.arange(0,d[-1],st);return np.c_[np.interp(s,d,P[:,0]),np.interp(s,d,P[:,1])]
sm=lambda P,k:np.c_[gaussian_filter1d(P[:,0],k,mode='nearest'),gaussian_filter1d(P[:,1],k,mode='nearest')]
def nr(P):t=np.gradient(P,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;return t,np.c_[t[:,1],-t[:,0]]
pts=lambda k,x0,x1:np.array(sorted(tuple(p) for q in S[k] for p in q if x0<=p[0]<=x1))
UNI=pts('University Ave',-14630,-13690)[::-1]                                   # from the creek down to High Street
WAV=pts('Waverley St',-14395,-12330)[::-1]                                      # from Oregon Avenue up to University
CAMPUS=np.array([(-14673,37371),(-14761,37253),(-14832,37132),(-14800,37088),(-14709,36990),(-14518,36781),(-14385,36632)],float)
GAL=G((1290,290),(1200,346),(1120,402),(1070,455),(1048,520),(1042,600),(1012,760),(968,935),(935,1068),(903,1190),(872,1300));SER=G((800,1290),(700,1262),(620,1241),(540,1224),(478,1211))
ROAD=np.vstack([GAL,SER])
def side(P,o):
    P=rs(sm(rs(P,4.),3),4.);t,n=nr(P);w=np.clip((np.arange(len(P))*4-30)/60,0,1)[:,None];return P-n*o*w
BED=side(ROAD,7.2)
cor=np.array([-14411,37708.])
def line(P,k=3.4):
    P=rs(sm(rs(np.vstack(P),2.),k));P=rs(P);return P
A=line([UNI,CAMPUS,BED]);B=line([WAV,[cor],UNI[UNI[:,0]<-14440],CAMPUS,BED])
L=np.load('/tmp/w/net/pen/line.npz')['S'];py=np.load('/tmp/w/net/pen/prof.npz')['y'];TL=cKDTree(L)
def prof(P):
    s=np.arange(len(P))*5.;y=height(P[:,0],P[:,1]);d,j=TL.query(P);x=int(d.argmin());h0=py[j[x]];w=np.abs(s-s[x])<230
    # the ground here is today's subway under the railroad: carry the 1923 street level across, from High Street to the state highway
    ends=np.flatnonzero(np.diff(w.astype(int)));a,b=ends[0],ends[-1]+1;y[a:b]=np.interp(s[a:b],[s[a],s[x]-12,s[x]+16,s[b]],[y[a],h0,h0,y[b]])
    raw=y.copy();y=gaussian_filter1d(y,7,mode='nearest')
    for _ in range(300):
        e=np.clip(np.diff(y),-.2,.2)-np.diff(y);y[1:]+=e/2;y[:-1]-=e/2
    y=gaussian_filter1d(y,4,mode='nearest');v=gaussian_filter1d(np.clip((45-abs(s-s[x]))/20,0,1),1.5);y=y*(1-v)+h0*v
    g=np.gradient(y,5)*100;print('length',s[-1],'crossing',s[x],'height',h0.round(1),'grade',g.min().round(1),g.max().round(1),'cut/fill',(y-raw).min().round(1),(y-raw).max().round(1));return s,y,float(s[x])
KA={}
for k,P in(('a',A),('b',B)):
    s,y,x=prof(P);np.savez(O+k+'.npz',S=P,s=s,y=y,x=x);KA[k]=(P,s,x);t,_=nr(P);c=np.abs(np.diff(np.unwrap(np.arctan2(t[:,0],t[:,1]))));print(k,'tightest radius',(5/c.max()).round(1),'at',s[c.argmax()])
near=lambda P,q:int(cKDTree(P).query(q)[1]*5)
def cross(P,nm):
    q=np.vstack([np.array(LineString(l).segmentize(2).coords) for l in S[nm] if len(l)>1]);d,j=cKDTree(P).query(q);return int(j[d.argmin()]*5)
LAST=[['Palo Alto depot',(-14800,37195)],['Embarcadero and the highway',(-14430,36690)],['Stanford Stadium',tuple(G((1044,560))[0])],['Encina Hall',tuple(G((905,1180))[0])]]
LASTB=[[n,q] for n,(_,q) in zip(['Depot Circle','Union High School','Stadium gate','Encina Gymnasium'],LAST)];LASTB[3][1]=tuple(G((945,1050))[0]);LASTB[2][1]=tuple(G((1062,480))[0])   # every stop of the ride has a name of its own
st={}
P=A;st['a']=[['San Francisquito Creek',30],['University and Middlefield',cross(P,'Middlefield Rd')-14],['University and Waverley',cross(P,'Waverley St')-14]]+[[n,near(P,q)] for n,q in LAST]+[['Stanford Quad',int((len(P)-1)*5)-40]]
P=B;c=lambda k:cross(P[:int(2700/5)],k)-14
st['b']=[['Waverley and Oregon',30],['Waverley and Seale',c('Seale Ave')],['Waverley and Embarcadero',c('Embarcadero Rd')],['Waverley and Addison',c('Addison Ave')],['Waverley and Hamilton',c('Hamilton Ave')]]+[[n,near(P,q)] for n,q in LASTB]+[['Stanford Oval',int((len(P)-1)*5)-40]]
json.dump(st,open(O+'stops.json','w'));print(st)
mk=dict(crossA=KA['a'][2],crossB=KA['b'][2],alma=[near(A,(-14673,37371)),near(B,(-14673,37371))],shopsA=[near(A,(-14253,37909)),near(A,(-14716,37316))],shopsB=[near(B,(-14450,37655)),near(B,(-14716,37316))],turn=near(B,cor),hwyA=near(A,(-14832,37110)),hwyB=near(B,(-14832,37110)),galA=near(A,(-14385,36632)),galB=near(B,(-14385,36632)),serA=near(A,GAL[-1]),serB=near(B,GAL[-1]),lenA=float((len(A)-1)*5),lenB=float((len(B)-1)*5));json.dump(mk,open(O+'marks.json','w'));print(mk)
# streets: the grid of 1894, Professorville, the Seale addition down to Oregon Avenue, and Crescent Park up to the creek
CORE=Polygon(D((425,690),(490,500),(600,372),(700,290),(905,310),(1240,560),(1430,745),(1580,935),(1000,1140)));SEALE=Polygon(D((1000,1140),(1585,935),(1910,1300),(1590,1565)));CRES=Polygon(D((905,310),(1050,215),(1165,80),(1240,165),(1240,560)))
EL=['University Dr','Mitchell Ln','Alma Ln','Recreational Route (Stanford Dish)'];R=[];seen=None
runs=lambda k,m:[(a,b) for a,b in (lambda r:zip(r[::2],r[1::2]))(np.flatnonzero(np.diff(np.r_[0,k.astype(int),0]))) if b-a>=m]
def add(kind,w,p,keep=None):
    global seen
    p=np.asarray(p,float);keep=np.ones(len(p),bool) if keep is None else keep
    if seen is not None:keep=keep&(cKDTree(seen).query(p)[0]>(15 if kind=='street' else 9))
    for a,b in runs(keep,5):R.append((kind,w,p[a:b],0))
    seen=p if seen is None else np.vstack([seen,p])
GRID='Alma St,High St,Emerson St,Ramona St,Bryant St,Waverley St,Cowper St,Webster St,Byron St,Middlefield Rd,Fulton St,Guinda St,Seneca St,Hale St,Chaucer St,Kipling St,Tasso St,Gilman St,Palo Alto Ave,Hawthorne Ave,Everett Ave,Lytton Ave,University Ave,Hamilton Ave,Forest Ave,Homer Ave,Channing Ave,Addison Ave,Lincoln Ave,Kingsley Ave,Melville Ave,Kellogg Ave,Embarcadero Rd,Churchill Ave,Coleridge Ave,Lowell Ave,Tennyson Ave,Seale Ave,Rinconada Ave,Santa Rita Ave,N California Ave,Oregon Ave,Ruthven Ave,Poe St,Boyce Ave'.split(',')
ZONE=shapely.union_all([CORE.buffer(12),SEALE.buffer(12),CRES.buffer(12)])
def pieces(k):
    m=linemerge(MultiLineString([LineString(q) for q in S[k]])) if len(S[k])>1 else LineString(S[k][0]);return sorted((m.geoms if hasattr(m,'geoms') else[m]),key=lambda e:-e.length)
S['Alma St']=[[(-15057,37559),(-14860,37406),(-14612,37211)]]+[q for q in S['Alma St'] if not any(-14862<p[0]<-14613 for p in q)]   # straight past the depot, before the ramps of 1941
for k in GRID:
    if k not in S:print('no',k);continue
    for q in pieces(k):
        p=np.array(LineString(q).segmentize(4).coords);keep=shapely.contains_xy(ZONE,p[:,0],p[:,1])
        if keep.sum()>=6:add('street',9.5 if k in('University Ave','Middlefield Rd','Embarcadero Rd','Alma St') else 8.,p,keep)
for w,q in((7.,G((875,1310),(800,1290),(620,1241),(478,1211),(310,1168),(215,1150),(0,1085))),(7.,G((478,1211),(445,1160),(440,1110),(480,1030),(540,975),(570,1040),(572,1110),(550,1170),(478,1211))),(8.,G((540,975),(592,770),(640,585),(690,390),(770,60),(850,-190))),
 (6.,G((620,1241),(660,1110),(700,930),(765,700),(835,420),(850,100),(880,0),(930,-90))),(6.,G((620,1241),(585,1400),(550,1545),(500,1740))),(6.,G((310,1168),(275,1290),(255,1470),(550,1545))),(6.,G((310,1168),(330,1070),(400,960),(460,650),(425,440))),
 (7.,G((1310,275),(1120,402),(1070,455),(1048,520),(1042,600),(968,935),(870,1310),(840,1450),(750,1750))),(5.5,G((765,700),(960,940),(1065,1040))),(5.5,G((1050,1030),(1260,840),(1370,750),(1420,745),(1600,580))),(6.,G((1050,590),(1260,840),(1520,1110))),(5.,G((400,930),(540,975),(680,1005))),
 (5.,G((550,1170),(660,1110),(910,1165))),(6.,G((550,1545),(640,1565),(740,1750))),(5.,G((550,1545),(690,1800)))):add('road',w,rs(q,4.))
old=json.load(open('/work/ride/townP2.json'));lo=json.load(open('/work/ride/lineP2.json'));o=np.array([lo['dx'],lo['dz']])
for r in old['roads']:
    p=rs(np.array(r['p'],float)+o,4.)
    if len(p)<6 or abs(p[:,0]+14000).min()>3600 or abs(p[:,1]-37200).min()>3200:continue
    keep=~shapely.contains_xy(ZONE,p[:,0],p[:,1])&~shapely.contains_xy(LineString([(-14735,37300),(-14838,37118)]).buffer(48),p[:,0],p[:,1])
    if keep.sum()>=6:add(r['k'],r['w'],p,keep)
def without(P):          # a street the cars run in is drawn by the track itself
    T=cKDTree(P);ta=nr(P)[0];out=[]
    for kd,w,p,_ in R:
        d,j=T.query(p);tp=nr(p)[0];par=(abs((tp*ta[j]).sum(1))>.8)&(d<5)
        for a,b in runs(~par,4):out.append((kd,w,p[a:b]))
    return out
OUT={'a':without(A),'b':without(B)};out=[(k,w,p) for k,w,p,_ in R]
H=np.array(old['houses'],float)[:,:2]+o;H=H[(abs(H[:,0]+14000)<3600)&(abs(H[:,1]-37200)<3200)]
bad=shapely.contains_xy(ZONE,H[:,0],H[:,1])|(H[:,0]<-14900)&(H[:,1]<37700)&(H[:,1]>35000)&(H[:,0]>-16000)|shapely.contains_xy(LineString([(-14846,37364),(-14780,37312)]).buffer(34),H[:,0],H[:,1]);H=H[~bad]
LET=Polygon([(-16000+x*1.967,38900-y*1.967) for x,y in((540,890),(660,880),(830,1080),(1010,1100),(1190,1270),(1560,1520),(1350,1700),(1250,1780),(900,1900),(300,1932),(300,900))]);H=H[~shapely.contains_xy(LET,H[:,0],H[:,1])]   # letters of the old sheet read as houses, and the university's land
allp=cKDTree(np.vstack([p for _,_,p in out]+[A,B]));rng=np.random.default_rng(23);SHOP=[A[mk['shopsA'][0]//5:mk['shopsA'][1]//5]];sh=cKDTree(np.vstack(SHOP));N=[]
for p in [p for kd,_,p in out if kd=='street']:
    q=rs(p,16.5);t_,n_=nr(q) if len(q)>2 else (None,None)
    if t_ is None:continue
    for a,b_,c in zip(q,t_,n_):
        for sd in(-1,1):
            h=a+c*sd*(20.5+rng.uniform(-1,1.5))
            if allp.query(h)[0]<16 or sh.query(h)[0]<95 or TL.query(h)[0]<34:continue
            pt=(h[0],h[1]);k=.80 if shapely.contains_xy(CORE,*pt) else .34 if shapely.contains_xy(SEALE,*pt) else .42 if shapely.contains_xy(CRES,*pt) else 0
            if rng.random()<k:N.append(h)
k_=[];cell={}
for q in np.vstack([np.array(N),H]):
    c=(int(q[0]//14),int(q[1]//14))
    if any(np.hypot(*(q-r))<13.5 for a in(-1,0,1) for b in(-1,0,1) for r in cell.get((c[0]+a,c[1]+b),[])):continue
    cell.setdefault(c,[]).append(q);k_.append(q)
# faculty houses on the Row, south-east of the Quad
for q in rs(G((575,1600),(700,1790)),19.):k_.append(q+[9,14]);k_.append(q-[16,12])
H=np.array(k_);pickle.dump((out,H),open(O+'roads.pkl','wb'));[pickle.dump((OUT[k],H),open(O+f'roads_{k}.pkl','wb')) for k in 'ab'];print('streets',len(out),'houses',len(H))
import shutil;shutil.copy('/tmp/w/net/pen/streams2.pkl',O+'streams2.pkl')
