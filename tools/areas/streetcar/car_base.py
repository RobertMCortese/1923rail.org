"""Line, heights and street grid for Muni's B Geary line (landscapes Q1 and Q2). Run car_line.py first; then: LINE=car python3 cab_prep.py Q1 / Q2"""
import json,re,pickle,os,numpy as np
from lp_base import height,gaussian_filter1d
from scipy.spatial import cKDTree
from shapely.geometry import LineString
from shapely.ops import linemerge
O='/tmp/w/net/car/';l=json.load(open(O+'lines.json'))['b'];S=json.load(open(O+'streets.json'))
C=np.c_[l['x'],l['z']]
t=np.gradient(gaussian_filter1d(C,1,axis=0,mode='nearest'),axis=0);t/=np.linalg.norm(t,axis=1)[:,None]
pts=lambda k:np.vstack([np.array(LineString(g).segmentize(3).coords) for g in S[k]])
def X(a,b):
    d,i=cKDTree(pts(b)).query(pts(a));j=d.argmin();return ((pts(a)[j]+pts(b)[i[j]])/2)
i=np.arange(len(C));KE=cKDTree(C).query(X('Geary','Kearny') if 'Kearny' in S else C[200])[1]
# four tracks on Market Street: the city's own pair lies outside the company's, so the outbound rail is 4.65 m right of the middle; 1.55 m on Geary
o=np.where(i<KE-5,4.65,1.55).astype(float);o=gaussian_filter1d(o,4,mode='nearest');P=C+np.c_[t[:,1],-t[:,0]]*o[:,None]
q=gaussian_filter1d(P,1.2,axis=0,mode='nearest');c=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];s=np.arange(0,c[-1],5.);P=np.c_[np.interp(s,c,q[:,0]),np.interp(s,c,q[:,1])]
tt=np.gradient(P,axis=0);tt/=np.linalg.norm(tt,axis=1)[:,None];nn=np.c_[tt[:,1],-tt[:,0]]
y=height(P[:,0],P[:,1]);T=cKDTree(P);at=lambda a,b:int(T.query(X(a,b))[1])*5
CUT=[]   # today's underpasses, dug long after 1923: the ground is taken from the kerbs on both sides
for a,b,r in(('Geary Blvd','Fillmore',330),('Geary Blvd','Masonic',330)):
    m=at(a,b);CUT.append([m-r,m+r]);k=abs(s-m)<r;y[k]=np.mean([height(*(P[k]+nn[k]*d).T) for d in(-34,-28,28,34)],axis=0);print(b,m)
y=gaussian_filter1d(y,5,mode='nearest')+.15;y=np.maximum(y,2.9);g=np.gradient(y,5)*100
np.savez(O+'line.npz',S=P,s=s);np.savez(O+'prof.npz',y=y,br=np.zeros((0,2)),tun=np.zeros((0,2)));json.dump(CUT,open(O+'cut.json','w'))
h=np.unwrap(np.arctan2(*np.gradient(P,axis=0).T));print('len',s[-1],'grade',g.max().round(1),g.min().round(1),'at',int(s[abs(g).argmax()]),'tightest m',(1/np.abs(np.gradient(h,5)).max()).round(1))
G='Geary';B='Geary Blvd'
Q=[('Ferry Building',40),('Market and Montgomery','Market','Montgomery'),('Geary and Powell',G,'Powell'),('Geary and Leavenworth',G,'Leavenworth'),('Geary and Van Ness',G,'Van Ness'),('Geary and Fillmore',B,'Fillmore'),('Geary and Divisadero',B,'Divisadero'),('Geary and Presidio',B,'Presidio'),('Geary and Arguello',B,'Arguello Blvd'),('Geary and 10th Avenue',B,'10th'),('Geary and 18th Avenue',B,'18th'),('Geary and 25th Avenue',B,'25th'),('Geary and 33rd Avenue',B,'33rd'),('Balboa and 38th Avenue','Balboa','38th'),('Ocean Beach',int(s[-1])-40)]
stops=[]
for q in Q:
    if len(q)==2:v=q[1]
    else:
        d,j=T.query(X(*q[1:]));print(q[0],round(float(d),1),end='; ');v=int(s[j])-14
    stops.append([q[0],v])
print();print(stops,[round(float(np.interp(v,s,g)),1) for _,v in stops]);json.dump(stops,open(O+'stops.json','w'))
turns={n:at(*k) for n,k in {'geary':(G,'Kearny'),'blvd':(B,'Presidio'),'33':(B,'33rd'),'bal':('Balboa','33rd'),'45':('Balboa','45th'),'cab':('Cabrillo','45th')}.items()};print(turns)
# streets laid out after 1923: over the cemeteries (Calvary, Laurel Hill, Odd Fellows, Masonic) and round them
def _in(Q_,p):
    from matplotlib.path import Path;return Path(Q_).contains_points(p)
CEM={'calvary':[X(B,'St Josephs')+[8,-12],X(B,'Masonic')+[12,-12],X('Turk','Masonic')+[12,12],X('Turk','St Josephs')+[-8,12]],'laurel':[X('California','Presidio')+[-150,-14],X('California','Parker')+[14,-14],X('California','Parker')+[14,-14]+(X(B,'Parker')-X('California','Parker'))*.72,X('Euclid','Masonic')+[-10,-60],X('California','Presidio')+[-150,-14]+(X(B,'Presidio')-X('California','Presidio'))*.5],'oddf':[X(B,'Parker')+[-14,-14],X(B,'Arguello Blvd')+[14,-14],X('Turk','Arguello Blvd')+[14,12],X('Turk','Parker')+[-14,12]]}
print({k_:np.round(v_).tolist() for k_,v_ in CEM.items()})
ALL={};R=[];no=re.compile('Brg|Bridge|Fwy|Freeway|Ramp|Tunl|Tunnel|Path|Trl|Trail|Plz|Plaza|Cir$|Ct$|I- |I-|US|Hwy|Ln$|Aly|Skyway|Garage|Driveway| Dr$|Pier|Ter$|Way$',re.I)
for k,GG in S.items():
    n=sum(LineString(g_).length for g_ in GG)
    if (no.search(k) and k not in('Great Hwy',)) or n<220:continue
    m=linemerge([LineString(g_) for g_ in GG]) if len(GG)>1 else LineString(GG[0]);seen=None
    for g_ in sorted((m.geoms if hasattr(m,'geoms') else[m]),key=lambda e:-e.length):
        if g_.length<40:continue
        p=np.array([g_.interpolate(d).coords[0] for d in np.arange(0,g_.length,4.)]);keep=np.ones(len(p),bool)
        if seen is not None:d,_=cKDTree(seen).query(p);keep&=d>24
        for Q_ in CEM.values():keep&=~_in(Q_,p)
        d,j=T.query(p);tp=np.gradient(p,axis=0);tp/=np.linalg.norm(tp,axis=1)[:,None]+1e-9;keep&=~((d<(30 if k in('Geary Blvd','Geary','Market') else 9))&(abs((tp*tt[j]).sum(1))>.8)&(j>0)&(j<len(P)-1))
        r=np.flatnonzero(np.diff(np.r_[0,keep.astype(int),0]));e=[p[a:b] for a,b in zip(r[::2],r[1::2]) if b-a>(12 if seen is not None else 5)]
        seen=p if seen is None else np.vstack([seen,p]);w=21. if k=='Market' else 16. if k in('Van Ness','Great Hwy') else 13. if k in('The Embarcadero','Park Presidio Blvd') else 9.5 if n>900 else 7.
        R+=[('street',w,q_) for q_ in e]
        ALL.setdefault(k,[]).extend((w,q_) for q_ in e)
# the Western Addition was cleared in the 1960s: where a street of today breaks off and goes on in the same line further along, it is joined up again
def join(k,q):
    n_=0;E_=[]
    for i_,(w_,p_) in enumerate(q):
        for a_,b_ in((p_[0],p_[min(6,len(p_)-1)]),(p_[-1],p_[-min(7,len(p_))])):u_=(a_-b_)/np.hypot(*(a_-b_));E_.append((i_,a_,u_,w_))
    for i_,(ia,a_,ua,w_) in enumerate(E_):
        best=None
        for ib,b_,ub,_ in E_[i_+1:]:
            v_=b_-a_;L_=np.hypot(*v_)
            if ib==ia or not 26<L_<900:continue
            if v_@ua/L_>.985 and -(v_@ub)/L_>.985 and (best is None or L_<best[0]):best=(L_,b_)
        if best is None:continue
        m_=(a_+best[1])/2
        if not(-39900<m_[0]<-37650 and 74150<m_[1]<75750):continue
        p_=np.array([a_+(best[1]-a_)*t_ for t_ in np.linspace(0,1,max(4,int(best[0]/4)))])
        if any(_in(Q_,p_).any() for Q_ in CEM.values()):continue
        d_,j_=T.query(p_);par=abs((best[1]-a_)/best[0]@tt[int(j_[len(j_)//2])])>.8
        if par and d_.min()<30:continue
        R.append(('street',w_,p_));n_+=1
    return n_
print('joined',{k:n_ for k,q in ALL.items() if (n_:=join(k,q))})
pickle.dump((R,np.zeros((0,2))),open(O+'roads.pkl','wb'));pickle.dump([],open(O+'streams2.pkl','wb'));print('roads',len(R))
pl=json.load(open('/tmp/w/net/cal/places.json'))
for n,v in CEM.items():pl['parks'][n]=[np.round(q_,1).tolist() for q_ in v]
def sq(a,b,c,d):return [X(a,c).round(1).tolist(),X(b,c).round(1).tolist(),X(b,d).round(1).tolist(),X(a,d).round(1).tolist()]
for n,v in {'Golden Gate Park':('Stanyan','Great Hwy','Fulton','Lincoln Way'),'Hamilton Square':('Scott','Steiner','Geary Blvd','Post')}.items():
    try:pl['parks'][n]=sq(*v)
    except KeyError as e_:print('no',n,e_)
want={n:v for n,v in dict(kearny=(G,'Kearny'),mkmont=('Market','Montgomery'),mknm=('Market','New Montgomery'),mk3=('Market','3rd'),mk1=('Market','1st'),mk2=('Market','2nd'),mkbat=('Market','Battery'),grant=(G,'Grant'),stock=(G,'Stockton'),powell=(G,'Powell'),mason=(G,'Mason'),taylor=(G,'Taylor'),jones=(G,'Jones'),vanness=(G,'Van Ness'),ofvn=("O'Farrell",'Van Ness'),franklin=(G,'Franklin'),gough=(B,'Gough'),fill=(B,'Fillmore'),divis=(B,'Divisadero'),pres=(B,'Presidio'),mas=(B,'Masonic'),stj=(B,'St Josephs'),turkmas=('Turk','Masonic'),turkpar=('Turk','Parker'),turkar=('Turk','Arguello Blvd'),park=(B,'Parker'),arg=(B,'Arguello Blvd'),calpar=('California','Parker'),calpres=('California','Presidio'),euc=('Euclid','Masonic'),a8=(B,'8th'),a18=(B,'18th'),a23=(B,'23rd'),balp=('Balboa','la Playa'),cabp=('Cabrillo','la Playa'),fulp=('Fulton','la Playa'),fulg=('Fulton','Great Hwy'),balg=('Balboa','Great Hwy'),cabg=('Cabrillo','Great Hwy'),pl48=('Point Lobos','48th')).items()}
pl['Y']={n:(X(*v).round(1).tolist() if all(q_ in S for q_ in v) else None) for n,v in want.items()};json.dump(pl,open(O+'places.json','w'));print(json.dumps(pl['Y']));print(pl['parks'].get('Golden Gate Park'))
