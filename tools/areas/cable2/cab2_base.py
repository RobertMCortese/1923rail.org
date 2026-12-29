"""Line, heights and street grid for the cable landscapes K2 (Hyde Street) and K3 (Powell and Mason). usage: python3 cab2_base.py ojh|pm. Then: LINE=ojh python3 cab_prep.py K2"""
import json,re,pickle,os,sys,shutil,numpy as np
from lp_base import height,gaussian_filter1d
from scipy.spatial import cKDTree
from shapely.geometry import LineString
from shapely.ops import linemerge
W=sys.argv[1];O=f'/tmp/w/net/{W}/';os.makedirs(O,exist_ok=True);l=json.load(open('/tmp/w/net/cab/lines.json'))[W];S=json.load(open('/tmp/w/net/cab/streets.json'))
C=np.c_[l['x'],l['z']]
t=np.gradient(gaussian_filter1d(C,1,axis=0,mode='nearest'),axis=0);t/=np.linalg.norm(t,axis=1)[:,None];P=C+np.c_[t[:,1],-t[:,0]]*1.55   # the outbound track, on the right
c=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];s=np.arange(0,c[-1],5.);P=np.c_[np.interp(s,c,P[:,0]),np.interp(s,c,P[:,1])]
y=gaussian_filter1d(height(P[:,0],P[:,1]),2.6,mode='nearest')+.15;y=np.maximum(y,2.6);np.savez(O+'line.npz',S=P,s=s);np.savez(O+'prof.npz',y=y,br=np.zeros((0,2)),tun=np.zeros((0,2)));g=np.gradient(y,5)*100
h=np.unwrap(np.arctan2(*np.gradient(P,axis=0).T));print('len',s[-1],'grade',g.max().round(1),g.min().round(1),'tightest curve m',(1/np.abs(np.gradient(h,5)).max()).round(1),'end',P[-1],'start',P[0])
pts=lambda k:np.vstack([np.array(LineString(g).segmentize(3).coords) for g in S[k]])
def X(a,b):
    d,i=cKDTree(pts(b)).query(pts(a));j=d.argmin();return ((pts(a)[j]+pts(b)[i[j]])/2)
T=cKDTree(P);stops=[]
Q={'ojh':[("Market and O'Farrell",32),("O'Farrell and Powell","O'Farrell",'Powell'),("O'Farrell and Jones",698),('Jones and Sutter','Jones','Sutter'),('Pine and Leavenworth','Pine','Leavenworth'),('Hyde and California','Hyde','California'),('Hyde and Washington','Hyde','Washington'),('Hyde and Pacific','Hyde','Pacific'),('Hyde and Union','Hyde','Union'),('Hyde and Lombard','Hyde','Lombard'),('Hyde and Bay','Hyde','Bay'),('Hyde and Beach',-22)],
 'pm':[('Powell and Market',44),('Powell and Geary','Powell','Geary'),('Powell and Sutter','Powell','Sutter'),('Powell and California','Powell','California'),('Mason and Jackson',1420),('Mason and Broadway','Mason','Broadway'),('Mason and Union','Mason','Union'),('Columbus and Lombard','Columbus','Lombard'),('Taylor and Bay',-44)]}[W]
for q in Q:
    if len(q)==2:v=q[1] if q[1]>=0 else int(s[-1])+q[1]
    else:
        d,i=T.query(X(*q[1:]));assert d<12,(q,d);v=int(s[i])-(12 if q[0]!='Powell and California' else 14)   # the near side of the crossing
    stops.append([q[0],v])
print(stops,[round(float(np.interp(v,s,g)),1) for _,v in stops]);json.dump(stops,open(O+'stops.json','w'))
R=[];no=re.compile('Brg|Bridge|Fwy|Freeway|Ramp|Tunl|Tunnel|Path|Trl|Trail|Plz|Plaza|Cir$|Ct$|I- |I-|US|Hwy|Ln$|Aly|Skyway|Garage|Driveway| Dr$|Pier',re.I)
a,b=X('Hyde','Lombard'),X('Leavenworth','Lombard');crook=(a,b)
for k,G in S.items():
    n=sum(LineString(g).length for g in G)
    if no.search(k) or n<220:continue
    m=linemerge([LineString(g) for g in G]) if len(G)>1 else LineString(G[0]);seen=None
    for g in sorted((m.geoms if hasattr(m,'geoms') else[m]),key=lambda g:-g.length):
        if g.length<40:continue
        p=np.array([g.interpolate(d).coords[0] for d in np.arange(0,g.length,4.)]);keep=np.ones(len(p),bool)
        if seen is not None:d,_=cKDTree(seen).query(p);keep&=d>24
        d,i=T.query(p);tp=np.gradient(p,axis=0);tp/=np.linalg.norm(tp,axis=1)[:,None]+1e-9;keep&=~((d<9)&(abs((tp*t[np.minimum(i,len(t)-1)]).sum(1))>.8)&(i>0)&(i<len(P)-1))   # the part of a street the cars run in is drawn with the track
        if k=='Lombard':u=(b-a)/np.hypot(*(b-a));q=(p-a)@u;keep&=~((q>4)&(q<np.hypot(*(b-a))-4)&(abs((p-a)@np.array([-u[1],u[0]]))<20))   # the crooked block has a shape of its own
        r=np.flatnonzero(np.diff(np.r_[0,keep.astype(int),0]));e=[p[a_:b_] for a_,b_ in zip(r[::2],r[1::2]) if b_-a_>(12 if seen is not None else 5)]
        seen=p if seen is None else np.vstack([seen,p]);w=16. if k in('Van Ness','Market') else 13. if k in('Columbus','Geary','The Embarcadero') else 9.5 if n>900 else 7.
        R+=[('street',w,q) for q in e]
pickle.dump((R,np.zeros((0,2))),open(O+'roads.pkl','wb'));pickle.dump([],open(O+'streams2.pkl','wb'));print('roads',len(R))
pl=json.load(open('/tmp/w/net/cal/places.json'))
def sq(a,b,c,d):return [X(a,c).round(1).tolist(),X(b,c).round(1).tolist(),X(b,d).round(1).tolist(),X(a,d).round(1).tolist()]
for n,v in {'Washington Square':('Stockton','Powell','Union','Filbert')}.items():pl['parks'][n]=sq(*v)
want=dict(flood=('Powell','Ellis'),geary=('Powell','Geary'),post=('Powell','Post'),ofpow=("O'Farrell",'Powell'),ofstock=("O'Farrell",'Stockton'),ofmason=("O'Farrell",'Mason'),hyde=('Hyde','California'),lomb=('Hyde','Lombard'),lombl=('Leavenworth','Lombard'),hybay=('Hyde','Bay'),lark=('Larkin','Bay'),chest=('Hyde','Chestnut'),fran=('Hyde','Francisco'),np=('Larkin','N Point'),polkb=('Polk','Beach'),larkb=('Larkin','Beach'),hyb=('Hyde','Beach'),leavb=('Leavenworth','Beach'),hyj=('Hyde','Jefferson'),leavj=('Leavenworth','Jefferson'),wm=('Washington','Mason'),tb=('Taylor','Bay'),pf=('Filbert','Powell'),sf=('Filbert','Stockton'),vnb=('Van Ness','Bay'),pmk=('Powell','Market'),wash=('Washington','Powell'),lagb=('Laguna','Bay'),larkfran=('Larkin','Francisco'),polknp=('Polk','N Point'))
pl['Y']={n:(X(*v).round(1).tolist() if all(q in S for q in v) else None) for n,v in want.items()};json.dump(pl,open(O+'places.json','w'));print(json.dumps(pl['Y']),pl['parks']['Washington Square'])
