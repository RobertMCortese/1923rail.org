"""South San Francisco Railroad and Power Company: line, heights, streets, stops, freight belt. Traced on the 1915 survey; town streets where today's keep the old line."""
import json,re,pickle,glob,numpy as np
from lp_base import height,gaussian_filter1d
from scipy.spatial import cKDTree
from shapely.geometry import LineString,MultiLineString
from shapely.ops import linemerge
O='/tmp/w/net/ssf/';S=json.load(open('/tmp/w/net/smt/streets.json'))
A=lambda *q:[(-39000+x*1.6,61900-y*1.6) for x,y in q]
C=lambda *q:[(-36700+x*1.9,62100-y*1.9) for x,y in q]
def rs(P,st=5.):
    P=np.asarray(P,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];s=np.arange(0,d[-1],st);return np.c_[np.interp(s,d,P[:,0]),np.interp(s,d,P[:,1])]
sm=lambda P,k:np.c_[gaussian_filter1d(P[:,0],k,mode='nearest'),gaussian_filter1d(P[:,1],k,mode='nearest')]
def nr(P):t=np.gradient(P,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;return t,np.c_[t[:,1],-t[:,0]]
one=lambda k:max((lambda m:list(m.geoms) if hasattr(m,'geoms') else[m])(linemerge(MultiLineString([LineString(q) for q in S[k]]))),key=lambda g:g.length)
g=np.array([p for q in S['Grand Ave'] for p in q]);g=g[(g[:,0]>-38250)&(g[:,0]<-36460)];k=np.polyfit(g[:,0],g[:,1],1);print('Grand Avenue straight to',abs(np.polyval(k,g[:,0])-g[:,1]).max().round(1),'m')
G=lambda x:(x,np.polyval(k,x))
WEST=A((172,768),(152,735),(130,655),(250,557),(335,492));ROAD=C((215,828),(630,828),(865,975),(1060,980),(1085,995),(1130,1018),(1230,1030),(1290,1015),(1330,985))
P=rs(sm(rs(WEST+[G(-38370),G(-36440)]+ROAD[:1],2.),4));road2=sm(rs(ROAD,2.),12);t,n=nr(road2);w=np.clip(np.arange(len(n))*2/90,0,1)[:,None];tr=road2+n*6.8*w
P=rs(np.vstack([P[:-3],tr[4:]]));P=rs(sm(P,3))
no40=np.load('/tmp/w/net/smt/line.npz')['S'];d=cKDTree(no40).query(P)[0];i=int(np.flatnonzero(d>11)[0]);print('starts',i*5,'m on, No. 40 is',d[i].round(1),'m off');P=P[i:]
s=np.arange(len(P))*5.;t,n=nr(P);T=cKDTree(P);TOWN=float(s[np.hypot(*(P-ROAD[0]).T).argmin()])
from shore_ssf import water,marsh,HILL
y=height(P[:,0],P[:,1]);wet=marsh(P[:,0],P[:,1]);open_=s>TOWN+40
L=np.load('/tmp/w/net/pen/line.npz');py=np.load('/tmp/w/net/pen/prof.npz')['y'];dp,jp=cKDTree(L['S']).query(P);x=int(dp.argmin());print('main line crossed at',s[x],'height',py[jp[x]].round(2),'ground',y[x].round(2))
y=np.where(open_,np.where(wet,2.4,np.clip(y,2.4,5.0)),y)
w=np.clip((60-abs(s-s[x]))/35,0,1);y=y*(1-w)+py[jp[x]]*w;raw=y.copy();y=gaussian_filter1d(y,5,mode='nearest')
for _ in range(400):
    e=np.clip(np.diff(y),-.3,.3)-np.diff(y);y[1:]+=e/2;y[:-1]-=e/2
y=gaussian_filter1d(y,4,mode='nearest');w=np.clip((45-abs(s-s[x]))/20,0,1);w=gaussian_filter1d(w,1.5);y=y*(1-w)+py[jp[x]]*w;y=np.maximum(y,2.2)
gr=np.gradient(y,5)*100;print('length',s[-1],'grade',gr.min().round(1),gr.max().round(1),'cut and fill',(y-raw).min().round(1),(y-raw).max().round(1))
np.savez(O+'line.npz',S=P,s=s);np.savez(O+'prof.npz',y=y,br=np.zeros((0,2)),tun=np.zeros((0,2)));json.dump([],open(O+'cut.json','w'))
near=lambda q:int(s[T.query(q)[1]])
def cross(nm):
    q=np.vstack([np.array(LineString(l).segmentize(2).coords) for l in S[nm]]);q=q[(q[:,0]<-36100)&(q[:,0]>-38900)];d,j=T.query(q);return int(s[j[d.argmin()]])
st=[['Leipsic Junction',30],['Grand and Chestnut',cross('Chestnut Ave')-12],['Grand and Orange',cross('Orange Ave')-12],['Grand and Spruce',cross('Spruce Ave')-12],['Grand and Linden',cross('Linden Ave')-12],['Steel works road',near((-35470,60505))],['Paint works',near((-34800,60235))],['Packing houses',int(s[-1])-40]]
json.dump(st,open(O+'stops.json','w'));json.dump(dict(town=TOWN,cross=float(s[x])),open(O+'marks.json','w'));print(st,TOWN)
# streets: the names of today whose line the survey of 1915 shows, cut off where the town ended then
line=lambda p,x:np.interp(x,[a for a,_ in p],[b for _,b in p])
Mi=np.array([p for q in S['Miller Ave'] for p in q]);km=np.polyfit(Mi[:,0],Mi[:,1],1)
def top(x):return np.where(x<-37110,np.polyval(km,x)+4,np.where(x<-36770,np.polyval(km,x)+115,line(A((1430,428),(1590,350),(1800,480)),x)+8))
NM=['Miller Ave','Baden Ave','Commercial Ave','Railroad Ave','Lux Ave','California Ave','Pine Ave','Aspen Ave','Armour Ave','Chestnut Ave','Oak Ave','Eucalyptus Ave','Magnolia Ave','Orange Ave','Spruce Ave','Walnut Ave','Maple Ave','Linden Ave','Cypress Ave','Laurel Ave','Palm Ave','Willow Ave','Acacia Ave','Hawthorne Pl','Hemlock Ave','Olive Ave']
runs=lambda k,m:[(a,b) for a,b in (lambda r:zip(r[::2],r[1::2]))(np.flatnonzero(np.diff(np.r_[0,k.astype(int),0]))) if b-a>=m]
R=[];seen=None
def add(kind,w,p,keep=None):
    global seen
    p=np.asarray(p);keep=np.ones(len(p),bool) if keep is None else keep
    if seen is not None:keep=keep&(cKDTree(seen).query(p)[0]>(16 if kind=='street' else 9))
    for a,b in runs(keep,6):R.append((kind,w,p[a:b]))
    seen=p if seen is None else np.vstack([seen,p])
for k in NM:
    if k not in S:print('no',k);continue
    m=linemerge(MultiLineString([LineString(q) for q in S[k]])) if len(S[k])>1 else LineString(S[k][0])
    for q in sorted((m.geoms if hasattr(m,'geoms') else[m]),key=lambda e:-e.length):
        p=np.array(LineString(q).segmentize(4).coords);X,Z=p.T;keep=(X>-38420)&(X<-36120)&(Z<top(X)) if k!='Chestnut Ave' else (X>-38700)&(X<-37900)&(Z<61900)
        belt=line(A((400,748),(640,775),(900,862),(1130,925),(1430,1000)),X);keep&=Z>belt-6
        if k in('Commercial Ave','Railroad Ave'):keep&=X>-37770
        if k in('Laurel Ave','Palm Ave','Acacia Ave'):keep&=X<-37600
        if keep.sum()<8:continue
        add('street',9.5 if k in('Linden Ave','Chestnut Ave') else 8.,p,keep)
for w,q in((8.,A((1800,480),(1690,790),(1640,870),(1500,1030),(1500,1090),(1470,1250))),(7.,A((1800,390),(1770,420),(1660,860))),(6.5,A((0,465),(90,590),(130,655),(150,740),(205,780),(235,900),(290,1020),(400,1250))),(5.2,A((90,590),(185,515),(210,400))),(5.2,A((205,780),(340,650),(385,500))),(5.2,A((185,515),(250,557),(330,650)))):add('road',w,rs(q,4.))
add('road',6.5,rs(road2,4.)[3:])
for q in(C((580,388),(850,374)),C((660,460),(545,610),(530,645),(700,735),(1000,920),(1060,960),(1480,960),(1500,840)),C((740,980),(805,890)),C((820,920),(875,960)),C((1290,1015),(1420,1018),(1430,1000)),C((440,300),(530,375))):add('road',5.,rs(q,4.))
out=[]
for kd,w,p in R:
    d,j=T.query(p);tp=np.gradient(p,axis=0);tp/=np.linalg.norm(tp,axis=1)[:,None]+1e-9;par=(abs((tp*t[j]).sum(1))>.8)&(d<10)&(s[j]<TOWN)
    for a,b in runs(~par,4):out.append((kd,w,p[a:b]))
H=[]
for f in glob.glob('/tmp/w/net/smt/vec/*.pkl')+glob.glob('/tmp/w/net/pen/vec/*.pkl'):
    for q in pickle.load(open(f,'rb'))[1]:
        if -39300<q[0]<-33600 and 59500<q[1]<62400 and q[2]*q[3]>60 and q[3]>6.5:H.append(q[:2])
H=np.array(H);d=cKDTree(np.vstack([p for _,_,p in out]+[P])).query(H)[0];H=H[(d>8)&(d<60)]
k_=[];tt=None
for q in H:
    if all(np.hypot(*(q-r))>13 for r in k_):k_.append(q)
H=np.array(k_)
from lpmap import warp
x0,x1,z0,z1=-39000,-36000,59900,62000;I=np.asarray(warp(x0,x1,z0,z1,1.6)).astype(int);I=I.max(-1)<115   # rows of houses along the streets, where the survey is black beside them
def dark(q,t_,n_):return np.mean([I[min(I.shape[0]-1,max(0,int((z1-z)/1.6))),min(I.shape[1]-1,max(0,int((x-x0)/1.6)))] for a in(-5,-2,1,4) for b in(-3,0,3) for x,z in[q+t_*a+n_*b]])
N=[];allp=cKDTree(np.vstack([p for _,_,p in out]+[P]))
for p in [p for kd,_,p in out if kd=='street']+[P[s<TOWN-20]]:
    q=rs(p,14.);t_,n_=nr(q)
    for a,b_,c in zip(q,t_,n_):
        for sd in(-1,1):
            h=a+c*sd*21
            if x0<h[0]<x1 and allp.query(h)[0]>15 and max(dark(a+c*sd*o,b_,c) for o in(18,22,26))>.42:N.append(h)
for q in N:
    if len(H)==0 or np.hypot(*(H-q).T).min()>12.5:H=np.vstack([H,q])
mainl=L['S'];H=H[cKDTree(mainl).query(H)[0]>45];H=H[(H[:,0]<-36200)|(H[:,1]>60260)]
pickle.dump((out,H),open(O+'roads.pkl','wb'));print('streets',len(out),'houses',len(H))
import shutil;shutil.copy('/tmp/w/net/pen/streams2.pkl',O+'streams2.pkl')
belt=np.vstack([sm(rs(A((235,795),(300,787),(440,750),(560,762),(720,810),(1100,908),(1440,1000),(1490,1035),(1520,1070),(1540,1090)),5.),3)]);b2=sm(rs(C((30,1075),(60,1035),(110,1010),(160,995),(230,991),(900,992),(1050,996)),5.),4);r3=road2;tt,nn=nr(r3);u=r3+nn*15.5;u=u[u[:,0]>-34660];b2=rs(sm(rs(np.vstack([b2[:-6],u,C((1420,1002))]),5.),3))
np.savez(O+'belt.npz',a=rs(belt),b=b2)
