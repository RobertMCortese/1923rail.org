"""Line, heights and street grid for the California Street cable landscape K1. Then: LINE=cal python3 cab_prep.py K1"""
import json,re,pickle,os,numpy as np
from lp_base import height,gaussian_filter1d
from scipy.spatial import cKDTree
from shapely.geometry import LineString
O='/tmp/w/net/cal/';os.makedirs(O,exist_ok=True);l=json.load(open('/tmp/w/net/cab/lines.json'))['cal'];S=json.load(open('/tmp/w/net/cab/streets.json'))
C=np.c_[l['x'],l['z']];C=np.c_[gaussian_filter1d(C[:,0],6,mode='nearest'),gaussian_filter1d(C[:,1],6,mode='nearest')]
t=np.gradient(C,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];P=C+np.c_[t[:,1],-t[:,0]]*1.55   # the westbound track, on the right
c=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];s=np.arange(0,c[-1],5.);P=np.c_[np.interp(s,c,P[:,0]),np.interp(s,c,P[:,1])]
y=gaussian_filter1d(height(P[:,0],P[:,1]),3.2,mode='nearest')+.15;np.savez(O+'line.npz',S=P,s=s);np.savez(O+'prof.npz',y=y,br=np.zeros((0,2)),tun=np.zeros((0,2)));print('len',s[-1],'grade',(np.gradient(y,5)*100).max().round(1),(np.gradient(y,5)*100).min().round(1))
T=cKDTree(P);stops=[]
for n,k in(('Montgomery Street','Montgomery'),('Kearny Street','Kearny'),('Grant Avenue','Grant'),('Powell Street','Powell'),('Taylor Street','Taylor'),('Jones Street','Jones'),('Hyde Street','Hyde'),('Polk Street','Polk'),('Van Ness Avenue','Van Ness'),('Gough Street','Gough'),('Fillmore Street','Fillmore'),('Divisadero Street','Divisadero')):
    if k not in S:print('missing',k,[q for q in S if q[:4]==k[:4]]);continue
    q=np.vstack([np.array(LineString(g).segmentize(3).coords) for g in S[k]]);d,i=T.query(q);j=d.argmin();stops.append([n,int(s[i[j]])]);assert d[j]<8,(n,d[j])
stops=[['Market Street and California',62]]+stops+[['Presidio Avenue',int(s[-1])-45]];print(stops);json.dump(stops,open(O+'stops.json','w'))
R=[];no=re.compile('Brg|Bridge|Fwy|Freeway|Ramp|Tunl|Tunnel|Path|Trl|Trail|Plz|Plaza|Cir$|Ct$|I- |I-|US|Hwy|Ln$|Aly|Skyway|Garage|Driveway| Dr$|Pier',re.I);skip=[]
for k,G in S.items():
    n=sum(LineString(g).length for g in G)
    if k=='California' or no.search(k) or n<220:skip.append(k);continue
    from shapely.ops import linemerge
    m=linemerge([LineString(g) for g in G]) if len(G)>1 else LineString(G[0])
    seen=None
    for g in sorted((m.geoms if hasattr(m,'geoms') else[m]),key=lambda g:-g.length):
        if g.length<40:continue
        p=np.array([g.interpolate(d).coords[0] for d in np.arange(0,g.length,4.)])
        if seen is not None:   # one line for a street that has two halves today
            d,_=cKDTree(seen).query(p);keep=d>24;r=np.flatnonzero(np.diff(np.r_[0,keep.astype(int),0]));e=[p[a:b] for a,b in zip(r[::2],r[1::2]) if b-a>12]
        else:e=[p]
        seen=p if seen is None else np.vstack([seen,p])
        w=16. if k in('Van Ness','Market') else 13. if k in('Columbus','Geary','The Embarcadero') else 9.5 if n>900 else 7.
        R+=[('street',w,q) for q in e]
pickle.dump((R,np.zeros((0,2))),open(O+'roads.pkl','wb'));pickle.dump([],open(O+'streams2.pkl','wb'));print('roads',len(R),round(sum(len(r[2]) for r in R)*4/1000),'km')

def X(a,b):
    A,B=[np.vstack([np.array(LineString(g).segmentize(3).coords) for g in S[k]]) for k in(a,b)];d,i=cKDTree(B).query(A);j=d.argmin();return ((A[j]+B[i[j]])/2).round(1).tolist()
PK={}
for n,(a,b,c_,d) in {'Lafayette Park':('Gough','Laguna','Sacramento','Washington'),'Alta Plaza':('Steiner','Scott','Clay','Jackson'),'Union Square':('Powell','Stockton','Geary','Post'),'Portsmouth Square':('Kearny','Walter U Lum','Clay','Washington')}.items():
    try:PK[n]=[X(a,c_),X(b,c_),X(b,d),X(a,d)]
    except KeyError as e:print(n,'no',e)
a,b=X('Taylor','California'),X('Taylor','Sacramento');u=(np.array(X('Mason','California'))-a);u=u/np.hypot(*u);PK['Huntington Park']=[a,b,(np.array(b)+u*85).round(1).tolist(),(np.array(a)+u*85).round(1).tolist()]
E=max(({k:G for k,G in S.items() if 'Embarcadero' in k}).get('The Embarcadero',[[]]),key=len);json.dump(dict(parks=PK,emb=[q for g in S.get('The Embarcadero',[]) for q in g],X={n:X(*v) for n,v in dict(mason=('Mason','California'),powell=('Powell','California'),taylor=('Taylor','California'),jones=('Jones','California'),hyde=('Hyde','California'),grant=('Grant','California'),mont=('Montgomery','California'),sans=('Sansome','California'),batt=('Battery','California'),kearny=('Kearny','California'),mason_sac=('Mason','Sacramento'),pine_pow=('Pine','Powell'),market=('Market','California'),presidio=('Presidio','California'),vanness=('Van Ness','California'),fern=('Market','Steuart'),wm=('Washington','Mason')).items() if all(q in S for q in v)}),open(O+'places.json','w'));print(json.load(open(O+'places.json'))['X'],PK,[k for k in S if 'mbarc' in k])
