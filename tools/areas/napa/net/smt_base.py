"""Line, heights, streets and stops of the No. 40 San Mateo interurban. Run smt_line.py first; then LINE=smt python3 smt_prep.py R1..R5"""
import json,re,pickle,numpy as np
from lp_base import height,gaussian_filter1d
from scipy.spatial import cKDTree
from shapely.geometry import LineString
from shapely.ops import linemerge
O='/tmp/w/net/smt/';l=json.load(open(O+'line.json'));S=json.load(open(O+'streets.json'))
P=np.c_[l['x'],l['z']];s0=np.arange(len(P))*5.
# Mission Road where it leaves the old highway at Holy Cross, and the corner at the top of the hill in Daly City
for a,b,q in((10760,10900,[(-41190,66225),(-41224,66197)]),):
    k=np.array([P[a//5],*q,P[b//5]],float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(k,axis=0).T))];n=(b-a)//5;u=np.linspace(0,d[-1],n+1);P[a//5:b//5+1]=np.c_[np.interp(u,d,k[:,0]),np.interp(u,d,k[:,1])]
def rs(P):
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];s=np.arange(0,d[-1],5.);return np.c_[np.interp(s,d,P[:,0]),np.interp(s,d,P[:,1])]
from smt_trace import CAR
i0=int(np.hypot(*(P-CAR[0]).T).argmin());i1=int(np.hypot(*(P-np.array([-38000,60150])).T).argmin());print('traced',i0*5,i1*5);P=np.vstack([P[:i0-8],CAR,P[i1+12:]])
P=rs(P);g1=np.c_[gaussian_filter1d(P[:,0],3,mode='nearest'),gaussian_filter1d(P[:,1],3,mode='nearest')];c=np.arange(len(P))*5.   # city corners keep their place; the open line runs smoother
g2=np.c_[gaussian_filter1d(P[:,0],7,mode='nearest'),gaussian_filter1d(P[:,1],7,mode='nearest')];w=gaussian_filter1d(((c>10600)&(c<30900)).astype(float),15)[:,None];P=rs(g1*(1-w)+g2*w)
def nr(P):t=np.gradient(gaussian_filter1d(P,2,axis=0,mode='nearest'),axis=0);t/=np.linalg.norm(t,axis=1)[:,None];return t,np.c_[t[:,1],-t[:,0]]
t,n=nr(P);C=P;P=rs(P+n*1.55);t,n=nr(P);s=np.arange(len(P))*5.;T=cKDTree(P)   # the outbound track, right of the middle of the street
y=height(P[:,0],P[:,1]);CUT=[]
a,b=6330,6780;k=(s>a)&(s<b);CUT.append([a,b]);y[k]=np.mean([height(*(P[k]+n[k]*d).T) for d in(-34,-27,27,34)],axis=0)
raw=y.copy();y=gaussian_filter1d(y,6,mode='nearest')
for _ in range(400):  # no steeper than 7.5 percent anywhere, 3 percent on the company's own land
    d=np.diff(y);m=np.where((s[1:]<14900),.375,.2);e=np.clip(d,-m,m)-d;y[1:]+=e/2;y[:-1]-=e/2
y=gaussian_filter1d(y,5,mode='nearest')+.15;y=np.maximum(y,2.6);g=np.gradient(y,5)*100
np.savez(O+'line.npz',S=P,s=s);json.dump(CUT,open(O+'cut.json','w'))
h=np.unwrap(np.arctan2(*np.gradient(P,axis=0).T));cv=abs(np.gradient(h,5));print('len',s[-1],'grade',g.min().round(1),g.max().round(1),'cut/fill',(y-raw).min().round(1),(y-raw).max().round(1))
print('sharp',[(int(s[i]),round(1/cv[i])) for i in range(len(cv)) if cv[i]>1/60 and cv[i]==cv[max(0,i-20):i+21].max()])
np.savez(O+'prof.npz',y=y,br=np.zeros((0,2)),tun=np.zeros((0,2)))
pts=lambda k:np.vstack([np.array(LineString(q).segmentize(3).coords) for q in S[k]])
def X(a,b):
    d,i=cKDTree(pts(b)).query(pts(a));j=d.argmin();return (pts(a)[j]+pts(b)[i[j]])/2
M='Mission St';_p=np.load('/tmp/w/net/pen/line.npz');pen=lambda m:_p['S'][int(np.abs(_p['s']-m).argmin())]
Q=[('Fifth and Market',30),('Mission and 16th Street',M,'16th St'),('Mission and 24th Street',M,'24th St'),('Mission and 29th Street',M,'29th St'),('Mission and Silver Avenue',M,'Silver Ave'),('Mission and Geneva Avenue',M,'Geneva Ave'),('Daly City',(-41215,66215),40),('Colma',(-41300,63560),0),('Holy Cross',(-40132,62084),0),('Baden',(-38700,60760),0),('Tanforan',(-37140,58640),0),('San Bruno trolley stop',pen(58580),0),('Lomita Park trolley stop',pen(56850),0),('Millbrae trolley stop',pen(54420),0),('Broadway trolley stop',pen(51910),0),('Burlingame trolley stop',pen(50110),0),('San Mateo trolley stop',int(s[-1])-30)]
st=[]
for q in Q:
    if len(q)==2:st.append([q[0],q[1]]);continue
    p,o=(X(*q[1:]),-14) if isinstance(q[1],str) else(np.array(q[1],float),q[2]);d,j=T.query(p);st.append([q[0],int(s[j])+o]);print(q[0],round(float(d)),end='; ')
print();print(st,[round(float(np.interp(v,s,g)),1) for _,v in st]);json.dump(st,open(O+'stops.json','w'))
# ---- streets. North of Daly City by name; further south in smt_roads.py from the survey sheets
ALL={};R=[];no=re.compile('Brg|Bridge|Fwy|Freeway|Ramp|Tunl|Tunnel|Path|Trl|Trail|Plz|Plaza|Cir$|Ct$|I- |I-|US|Hwy|Ln$|Aly|Skyway|Garage|Driveway| Dr$|Pier|Ter$|Way$|Alemany|Bosworth|^$',re.I)
yes={'Lawton'}
for k,GG in S.items():
    ln=sum(LineString(q).length for q in GG)
    if no.search(k) or ln<200:continue
    m=linemerge([LineString(q) for q in GG]) if len(GG)>1 else LineString(GG[0]);seen=None
    for q in sorted((m.geoms if hasattr(m,'geoms') else[m]),key=lambda e:-e.length):
        if q.length<40:continue
        p=np.array([q.interpolate(d).coords[0] for d in np.arange(0,q.length,4.)]);keep=(p[:,1]>64300)&(p[:,0]>-43500)&~((p[:,0]<-42250)&(p[:,1]<66400))&~((p[:,0]>-40950)&(p[:,1]<65900))&~((p[:,0]>-40400)&(p[:,1]<66150))
        if seen is not None:d,_=cKDTree(seen).query(p);keep&=d>24
        d,j=T.query(p);tp=np.gradient(p,axis=0);tp/=np.linalg.norm(tp,axis=1)[:,None]+1e-9;keep&=~((d<(16 if k in(M,'5th St') else 9))&(abs((tp*t[j]).sum(1))>.8)&(j>0)&(j<len(P)-1))
        r=np.flatnonzero(np.diff(np.r_[0,keep.astype(int),0]));e=[p[a:b] for a,b in zip(r[::2],r[1::2]) if b-a>(12 if seen is not None else 5)];seen=p if seen is None else np.vstack([seen,p])
        w=21. if k=='Market St' else 16. if k in('S van Ness Ave','Dolores St','Van Ness Ave') else 13. if k in('Howard St','Folsom St','Harrison St','Valencia St','Potrero Ave','16th St') else 9.5 if ln>900 else 7.;R+=[('street',w,q_) for q_ in e]
pickle.dump((R,np.zeros((0,2))),open(O+'roads_sf.pkl','wb'));print('city streets',len(R),min(p[:,1].min() for _,_,p in R))
json.dump({n:X(*v).round(1).tolist() for n,v in dict(m5=('Market St','5th St'),x5=(M,'5th St'),x6=(M,'6th St'),x7=(M,'7th St'),x8=(M,'8th St'),x9=(M,'9th St'),x10=(M,'10th St'),x14=(M,'14th St'),x15=(M,'15th St'),x16=(M,'16th St'),x17=(M,'17th St'),x20=(M,'20th St'),x21=(M,'21st St'),x22=(M,'22nd St'),x24=(M,'24th St'),x25=(M,'25th St'),x29=(M,'29th St'),vh=(M,'Valencia St'),cort=(M,'Cortland Ave'),rich=(M,'Richland Ave'),silv=(M,'Silver Ave'),exc=(M,'Excelsior Ave'),braz=(M,'Brazil Ave'),gen=(M,'Geneva Ave'),lor=(M,'Lowell St'),d16=('Dolores St','16th St'),gsj=('Geneva Ave','San Jose Ave'),m4=('Market St','4th St'),m6=('Market St','6th St'),j5=('Jessie St','5th St')).items() if all(q in S for q in v)},open(O+'corners.json','w'))
