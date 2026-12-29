"""San Francisco's streets of 1923 on the whole-ride grid, for any car line. Streets: street_names_today.json (names) and streets_houses_1923.json (what was there)."""
import json,os,numpy as np
from shapely.geometry import LineString
from scipy.ndimage import gaussian_filter1d
from scipy.spatial import cKDTree
SRC='/tmp/w/net/sf/'
os.makedirs(SRC,exist_ok=True)
for f in('street_names_today.json','streets_houses_1923.json'):
    if not os.path.exists(SRC+f):open(SRC+f,'wb').write(open('/work/project/bayarea/sf_streets/'+f,'rb').read())
S=json.load(open(SRC+'street_names_today.json'))
F=np.array([-35398.,76086.]);U=np.array([-.7052,-.709])
pm=lambda d,l:np.array([F[0]+U[0]*d+U[1]*l,F[1]+U[1]*d-U[0]*l])   # Market Street: d metres from the ferry, l to the northwest
ALLEYS=[(0,21,[(30,2700)]),(-269.8,6,[(537,2666)]),(-328.7,6,[(427,2666)]),(-78,6,[(537,900),(999,1203),(1310,1368),(1643,2361)]),(-133,6,[(537,1443)]),(-136,6,[(1728,2038)]),(-463,6,[(537,2666)]),(-522,6,[(536,2666)])]
def pts(*K):return np.vstack([np.array(LineString(l).segmentize(4).coords) for k in K for l in S[k]])
def X(a,b,near=None):
    a=a if isinstance(a,tuple) else(a,);b=b if isinstance(b,tuple) else(b,);A,B=pts(*a),pts(*b);d,i=cKDTree(B).query(A);c=(A+B[i])/2
    if near is not None:d=d+np.hypot(*(c-near).T)*.02
    return c[d.argmin()]
def along(K,a,b,w=60):
    K=K if isinstance(K,tuple) else(K,);P=pts(*K);a,b=np.asarray(a,float),np.asarray(b,float);L=np.hypot(*(b-a));t=(b-a)/L;n=np.array([-t[1],t[0]]);u=(P-a)@t;v=(P-a)@n;m=(u>-5)&(u<L+5)&(abs(v)<w);u,v=u[m],v[m];g=np.arange(0,L,40);w_=np.array([np.median(v[abs(u-q)<45]) if (abs(u-q)<45).any() else np.nan for q in g]);ok=np.isfinite(w_);w_=np.interp(g,g[ok],w_[ok]);w_[0]=0
    return [a+t*q+n*z for q,z in zip(g,w_)]
def smooth(P,r=3,g=7,st=5.):
    l=LineString(np.array(P)).simplify(r);q=np.array([l.interpolate(d).coords[0] for d in np.arange(0,l.length,1.)]);q=np.c_[gaussian_filter1d(q[:,0],g,mode='nearest'),gaussian_filter1d(q[:,1],g,mode='nearest')];d=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];s=np.arange(0,d[-1],st);return np.c_[np.interp(s,d,q[:,0]),np.interp(s,d,q[:,1])]
def right(P,o):
    """the outbound rail, o metres right of the middle"""
    t=np.gradient(P,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;return P+np.c_[t[:,1],-t[:,0]]*o
def line_of(key):
    d=json.load(open(f'/work/ride/line{key}.json'));return np.c_[np.array(d['x'])+d.get('dx',0),np.array(d['z'])+d.get('dz',0)],np.array(d['y'])
def save(LN,P,y,stops,tun=()):
    O=f'/tmp/w/net/{LN}/';os.makedirs(O,exist_ok=True);s=np.arange(len(P))*5.;np.savez(O+'line.npz',S=P,s=s);np.savez(O+'prof.npz',y=y,br=np.zeros((0,2)),tun=np.array(tun).reshape(-1,2));json.dump(stops,open(O+'stops.json','w'));import pickle;pickle.dump([],open(O+'streams2.pkl','wb'))
def streets(LN,P,own=11,par=.8):
    """the streets of 1923 but for the line's own"""
    import pickle;D=json.load(open(SRC+'streets_houses_1923.json'));T=cKDTree(P);t=np.gradient(P,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];out=[]
    for r in D['roads']:
        p=np.array(r['p'],float);d,i=T.query(p)
        if d.min()>1700 or len(p)<4:continue
        q=np.gradient(p,axis=0);q/=np.linalg.norm(q,axis=1)[:,None]+1e-9;k=~((d<own)&(abs((q*t[i]).sum(1))>par));z=np.flatnonzero(np.diff(np.r_[0,k.astype(int),0]))
        for a,b in zip(z[::2],z[1::2]):
            if b-a>=4:out.append(('street',max(7.5,r['w']),p[a:b]))
    # not in the source: Market Street itself, and the alleys south of it where today's names still mark them
    for l,w,ds in ALLEYS:
        for a,b in ds:
            p=np.array([pm(d,l) for d in np.arange(a,b+.1,5)]);k=T.query(p)[0]<1500
            if k.sum()>3:out.append(('street',w,p[k]))
    pickle.dump((out,np.array(D['houses'],float)[:,:2]),open(f'/tmp/w/net/{LN}/roads.pkl','wb'));return out
