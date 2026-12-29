"""San Francisco cable lines of 1923 along their streets, from the federal road file: writes /tmp/w/net/cab/lines.json (5 m steps, whole-ride grid) and prints grades."""
import pyogrio,json,re,glob,os,numpy as np
from concurrent.futures import ThreadPoolExecutor
from shapely.geometry import LineString,Point
from shapely.ops import linemerge,nearest_points
from scipy.ndimage import gaussian_filter1d
from lp_base import T,OX,OZ,height
os.makedirs('/tmp/w/net/cab',exist_ok=True);B=(-122.452,37.774,-122.390,37.812)
with ThreadPoolExecutor(5) as ex:D=list(ex.map(lambda f:pyogrio.read_dataframe(f,bbox=B),sorted(glob.glob('/tmp/w/tran/x/*.shp'))))
S={}
for d in D:
    c=[q for q in d.columns if q.lower() in('name','full_street_name','full_stree')][0]
    for s,g in zip(d[c],d.geometry):
        if g is None or not isinstance(s,str):continue
        k=re.sub(r"^O.?Farrell","O'Farrell",re.sub(r' (Street|St|Avenue|Ave)$','',s),flags=re.I)
        for l in(g.geoms if hasattr(g,'geoms') else[g]):S.setdefault(k,[]).append([(x-OX,z-OZ) for x,z in(T.transform(*p[:2]) for p in l.coords)])
print(len(S),[k for k in S if re.search('Farrell|Calif|Presidio|Drumm|Hyde|Pine|Jones|Powell|Mason|Columbus|Taylor|^Bay|Beach|Jackson|^Market|Washing|Steiner',k)])
json.dump(S,open('/tmp/w/net/cab/streets.json','w'))
def pts(k):return np.vstack([np.array(LineString(l).segmentize(4).coords) for l in S[k]])
def cross(a,b):
    A,B=pts(a),pts(b);from scipy.spatial import cKDTree;d,i=cKDTree(B).query(A);j=d.argmin();return (A[j]+B[i[j]])/2,d[j]
def along(k,a,b):
    """middle of the street from a to b: bins its points along the chord"""
    P=pts(k);t=(b-a)/np.hypot(*(b-a));n=np.array([-t[1],t[0]]);L=np.hypot(*(b-a));u=(P-a)@t;v=(P-a)@n;m=(u>-5)&(u<L+5)&(abs(v)<60);u,v=u[m],v[m];g=np.arange(0,L,40);w=np.array([np.median(v[abs(u-q)<45]) if (abs(u-q)<45).any() else np.nan for q in g]);ok=np.isfinite(w);w=np.interp(g,g[ok],w[ok]);w[0]=0
    return [a+t*q+n*z for q,z in zip(g,w)]
R={'cal':['Market','California','Presidio'],'ojh':['Market',"O'Farrell",'Jones','Pine','Hyde','Beach'],'pm':['Market','Powell','Jackson','Mason','Columbus','Taylor','Bay']}
out={}
for k,r in R.items():
    X=[cross(a,b) for a,b in zip(r,r[1:])];print(k,[(q,round(float(d),1)) for q,(_,d) in zip(zip(r,r[1:]),X)]);P=[]
    for i,s in enumerate(r[1:-1]):P+=along(s,X[i][0],X[i+1][0])
    P=np.array(P+[X[-1][0]]);l=LineString(P);c=l.buffer(0)
    # round the corners to a 12 m curve
    q=np.array([l.interpolate(d).coords[0] for d in np.arange(0,l.length,1.)]);q=np.c_[gaussian_filter1d(q[:,0],5,mode='nearest'),gaussian_filter1d(q[:,1],5,mode='nearest')];d=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];s=np.arange(0,d[-1],5.);q=np.c_[np.interp(s,d,q[:,0]),np.interp(s,d,q[:,1])]
    y=gaussian_filter1d(height(q[:,0],q[:,1]),3);g=np.gradient(y,5.)*100;out[k]=dict(x=q[:,0].round(2).tolist(),z=q[:,1].round(2).tolist(),y=y.round(2).tolist());j=int(abs(g).argmax());print(k,'length',round(s[-1]),'from',q[0].round(),'to',q[-1].round(),'height',y.min().round(1),y.max().round(1),'steepest',g.max().round(1),g.min().round(1),'at',j*5)
json.dump(out,open('/tmp/w/net/cab/lines.json','w'))
