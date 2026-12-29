"""The No. 40 San Mateo interurban of 1923, Fifth and Market to San Mateo: along Fifth, Mission and the old county road by the federal road file, then beside the Southern Pacific
(Baden to Burlingame) at a fixed distance west of the steam track, then San Mateo Drive, Baldwin Avenue and B Street. Writes /tmp/w/net/smt/line.json (5 m steps)."""
import json,numpy as np
from shapely.geometry import LineString,Point
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d
import lp_base as LB
from lp_base import T,OX,OZ,height
O='/tmp/w/net/smt/';S=json.load(open(O+'streets.json'))
G=lambda i:np.array([[a-OX,b-OZ] for a,b in(T.transform(*q[:2]) for q in [f for f in json.load(open('/work/project/bayarea/lines.geojson'))['features'] if f['properties']['id']==i][0]['geometry']['coordinates'])])
dens=lambda P,h=5:np.array(LineString(P).segmentize(h).coords)
guide=dens(G('ms-40'),10);ocean=G('sp-oceanview')
M=json.load(open('/work/ride/loop.json'));pp=lambda k:[p for p in M['parts'] if p.get('key')==k][0]['pts'];P4=np.array(pp('P4'),float);P3=np.array(pp('P3'),float)
pen=np.vstack([P3[P3[:,1]<51600],P4])[::-1] # San Bruno toward San Mateo is southward: reversed
def pts(*K):return np.vstack([dens(l,3) for k in K for l in S[k]])
def cross(a,b):A,Q=pts(a),pts(b);d,i=cKDTree(Q).query(A);j=d.argmin();return (A[j]+Q[i[j]])/2
def follow(K,g,R=70): # middle of the named streets near a guide
    Q=pts(*K);t=cKDTree(Q);out=[]
    for i in range(len(g)):
        a=g[max(i-2,0)];b=g[min(i+2,len(g)-1)];u=(b-a)/(np.hypot(*(b-a))+1e-9);n=np.array([-u[1],u[0]]);q=Q[t.query_ball_point(g[i],R)]
        if len(q):
            v=(q-g[i])@n;w=(q-g[i])@u;m=abs(w)<14
            if m.any():out.append(g[i]+n*np.median(v[m]));continue
        out.append([np.nan,np.nan])
    return np.array(out)
def off(P,o): # o metres to the right of the way it goes
    P=dens(P,10);t=np.gradient(P,axis=0);t/=np.hypot(*t.T)[:,None]+1e-9;return P+np.c_[t[:,1],-t[:,0]]*o
if __name__=='__main__':
    x5=cross('5th St','Mission St');m5=cross('5th St','Market St');print('Fifth/Mission',x5,'Fifth/Market',m5)
    i0=np.hypot(*(guide-x5).T).argmin();iB=np.hypot(*(guide-[-38171,60230]).T).argmin();g=guide[i0:iB+1];f=follow(['Mission St','Mission Rd'],g);ok=np.isfinite(f[:,0]);print('on the street',ok.mean().round(2))
    N=lambda P,q:int(np.hypot(*(np.asarray(P)-q).T).argmin())
    st=[p for p,k in zip(f,ok) if k and p[1]>60830]                                   # Mission Street and the old county road
    j=N(guide,[-38690,60620]);k1=N(guide,[-36943,58210])
    old=dens(ocean,10);old=old if old[0][1]>old[-1][1] else old[::-1]
    q=old[N(old,[-38560,60490]):N(old,[-37060,58450])+1];a=off(q,14)                    # beside the old steam line, 14 m west of it
    p=dens(pen,10);b=off(p[N(p,[-36773,57851]):N(p,[-31150,52400])+1],20)              # beside the main line, 20 m west of it
    cd=follow(['California Dr'],guide,90);cd=np.array([c for c in cd if np.isfinite(c[0]) and -30960<c[0]<-30345])
    xs=[cross('N San Mateo Dr','California Dr'),cross('N San Mateo Dr','Baldwin Ave'),cross('Baldwin Ave','N B St'),cross('S B St','E 3rd Ave')]
    sm=follow(['N San Mateo Dr'],dens([xs[0],xs[1]],10),30);sm=sm[np.isfinite(sm[:,0])]
    P=np.vstack([[m5],[x5],st,a,b,cd,sm,[xs[1]],[xs[2]],[xs[3]]])
    keep=[P[0]]
    for r in P[1:]:
        if np.hypot(*(r-keep[-1]))>6:keep.append(r)
    l=LineString(np.array(keep)).simplify(3.5);u=np.array([l.interpolate(d).coords[0] for d in np.arange(0,l.length,1.)]);u=np.c_[gaussian_filter1d(u[:,0],8,mode='nearest'),gaussian_filter1d(u[:,1],8,mode='nearest')]
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(u,axis=0).T))];s=np.arange(0,d[-1],5.);u=np.c_[np.interp(s,d,u[:,0]),np.interp(s,d,u[:,1])]
    y=gaussian_filter1d(height(u[:,0],u[:,1]),3);json.dump(dict(x=u[:,0].round(2).tolist(),z=u[:,1].round(2).tolist(),y=y.round(2).tolist()),open(O+'line.json','w'))
    t=np.gradient(u,axis=0);h=np.unwrap(np.arctan2(t[:,0],t[:,1]));c=abs(np.gradient(gaussian_filter1d(h,2)))/5
    print('length',s[-1],'bends',len(l.coords),'grade',(np.gradient(y,5)*100).min().round(1),(np.gradient(y,5)*100).max().round(1))
    print('sharp bends (radius)',[(int(s[i]),round(1/c[i]),u[i].round().tolist()) for i in range(3,len(c)-3) if c[i]>1/60 and c[i]==c[max(0,i-20):i+21].max()])
    g=np.gradient(y,5)*100;print('steep',[(int(s[i]),round(g[i],1)) for i in range(len(g)) if abs(g[i])>6 and abs(g[i])==abs(g[max(0,i-30):i+31]).max()])
    print('profile',[(int(s[i]),round(float(y[i]))) for i in range(0,len(y),160)])
