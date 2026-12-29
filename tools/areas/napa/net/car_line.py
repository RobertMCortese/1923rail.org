"""Muni's B Geary line of 1923 along its streets, from the federal road file: writes /tmp/w/net/car/{streets,lines}.json (5 m steps, whole-ride grid) and prints grades."""
import pyogrio,json,re,glob,numpy as np
from concurrent.futures import ThreadPoolExecutor
from shapely.geometry import LineString
from scipy.ndimage import gaussian_filter1d
from scipy.spatial import cKDTree
from lp_base import T,OX,OZ,height
B=(-122.5165,37.755,-122.385,37.812);O='/tmp/w/net/car/'
with ThreadPoolExecutor(5) as ex:D=list(ex.map(lambda f:pyogrio.read_dataframe(f,bbox=B),sorted(glob.glob('/tmp/w/tran/x/*.shp'))))
S={}
for d in D:
    c=[q for q in d.columns if q.lower() in('name','full_street_name','full_stree')][0]
    for s,g in zip(d[c],d.geometry):
        if g is None or not isinstance(s,str):continue
        k=re.sub(r"^O.?Farrell","O'Farrell",re.sub(r' (Street|St|Avenue|Ave)$','',s),flags=re.I)
        for l in(g.geoms if hasattr(g,'geoms') else[g]):S.setdefault(k,[]).append([(x-OX,z-OZ) for x,z in(T.transform(*p[:2]) for p in l.coords)])
json.dump(S,open(O+'streets.json','w'));print(len(S),[k for k in S if re.search('Geary|Balboa|Cabrillo|33rd|45th|Playa|Great|48th|47th|Embarc|Steuart|Presidio|Masonic',k)])
def pts(*K):return np.vstack([np.array(LineString(l).segmentize(4).coords) for k in K for l in S[k]])
def cross(a,b):A,Q=pts(*a),pts(*b);d,i=cKDTree(Q).query(A);j=d.argmin();return (A[j]+Q[i[j]])/2,d[j]
def along(K,a,b):
    P=pts(*K);L=np.hypot(*(b-a));t=(b-a)/L;n=np.array([-t[1],t[0]]);u=(P-a)@t;v=(P-a)@n;m=(u>-5)&(u<L+5)&(abs(v)<330);u,v=u[m],v[m];g=np.arange(0,L,40);w=np.array([np.median(v[abs(u-q)<45]) if (abs(u-q)<45).any() else np.nan for q in g]);ok=np.isfinite(w);w=np.interp(g,g[ok],w[ok]);w[0]=0
    return [a+t*q+n*z for q,z in zip(g,w)]
GE=('Geary','Geary Blvd');R=[('Market',),GE,('33rd',),('Balboa',),('45th',),('Cabrillo',),('la Playa',)]
X=[cross(a,b) for a,b in zip(R,R[1:])];print([(a[0],x.round().tolist(),round(float(d),1)) for a,(x,d) in zip(R[1:],X)])
M=pts('Market');F=M[(M[:,0]-M[:,1]*-1).argsort()][-1];F=M[np.argmax(M[:,0]+M[:,1])];P=along(('Market',),F,X[0][0])
for i,k in enumerate(R[1:-1]):P+=along(k,X[i][0],X[i+1][0])
_a,_b=cross(GE,('Van Ness',))[0],cross(GE,('Divisadero',))[0];P=[p for p in P if not(_b[0]-2<p[0]<_a[0]+2 and 74700<p[1]<75300)] # the Geary Expressway of the 1960s swings off the old line here; the old street ran straight from Van Ness Avenue to Divisadero Street
l=LineString(np.array(P+[X[-1][0]])).simplify(7);print('bends',len(l.coords));   # the old street ran straight: today's two roadways leave a wavy middle
q=np.array([l.interpolate(d).coords[0] for d in np.arange(0,l.length,1.)]);q=np.c_[gaussian_filter1d(q[:,0],5,mode='nearest'),gaussian_filter1d(q[:,1],5,mode='nearest')];d=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];s=np.arange(0,d[-1],5.);q=np.c_[np.interp(s,d,q[:,0]),np.interp(s,d,q[:,1])]
y=gaussian_filter1d(height(q[:,0],q[:,1]),3);g=np.gradient(y,5.)*100;j=int(abs(g).argmax());json.dump({'b':dict(x=q[:,0].round(2).tolist(),z=q[:,1].round(2).tolist(),y=y.round(2).tolist())},open(O+'lines.json','w'))
print('length',s[-1],'from',q[0].round(),'to',q[-1].round(),'height',y.min().round(1),y.max().round(1),'steepest',g.max().round(1),g.min().round(1),'at',j*5)
T_=cKDTree(q)
for k in('Powell','Van Ness','Fillmore','Divisadero','Presidio','Masonic','Arguello Blvd','6th','10th','20th','25th','33rd','Balboa','45th'):
    if k in S:c,e=cross(GE if k not in('Balboa','45th') else ('33rd',) if k=='Balboa' else ('Balboa',),(k,));print(k,int(T_.query(c)[1])*5,round(float(e),1),end='; ')
print();print('profile',[(i*5,round(float(y[i]))) for i in range(0,len(y),80)])
