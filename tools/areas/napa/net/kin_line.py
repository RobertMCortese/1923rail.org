"""Three of Muni's lines of 1923 on the whole-ride grid, 5 m steps: K Ingleside (k), L Taraval shuttle (l), J Church (j). Writes /tmp/w/net/kin/lines.json"""
import json,numpy as np
from shapely.geometry import LineString
from scipy.ndimage import gaussian_filter1d
from scipy.spatial import cKDTree
from lp_base import T,OX,OZ,height
O='/tmp/w/net/kin/';S=json.load(open(O+'streets.json'))
ll=lambda lo,la:np.array(T.transform(lo,la))-[OX,OZ]
def pts(*K):return np.vstack([np.array(LineString(l).segmentize(4).coords) for k in K for l in S[k]])
def X(a,b,near=None):
    A,B=pts(*a),pts(*b);d,i=cKDTree(B).query(A);c=(A+B[i])/2
    if near is not None:d=d+np.hypot(*(c-near).T)*.02
    j=d.argmin();return c[j]
def along(K,a,b,w=60):   # the middle of a street from a to b, wavy pairs of roadways evened out
    P=pts(*K);L=np.hypot(*(b-a));t=(b-a)/L;n=np.array([-t[1],t[0]]);u=(P-a)@t;v=(P-a)@n;m=(u>-5)&(u<L+5)&(abs(v)<w);u,v=u[m],v[m];g=np.arange(0,L,40);w_=np.array([np.median(v[abs(u-q)<45]) if (abs(u-q)<45).any() else np.nan for q in g]);ok=np.isfinite(w_);w_=np.interp(g,g[ok],w_[ok]);w_[0]=0
    return [a+t*q+n*z for q,z in zip(g,w_)]
WP=('W Portal',);JS=('Junipero Serra Blvd',)
M=pts('Market');F=np.array([-35398,76086.])
cas=X(('Market',),('Castro',));print('castro',cas.round(),'ulloa',X(WP,('Ulloa',)).round())
U=X(WP,('Ulloa',));circ=ll(-122.4716,37.7349);js=X(JS,('Ocean',),ll(-122.4716,37.7315));bri=X(('Ocean',),('Brighton',));gra=X(('Brighton',),('Grafton',))
print('circle',circ.round(),'JS/Ocean',js.round(),'Brighton',bri.round(),gra.round())
k=along(('Market',),F,cas)+[cas]
u=(cas-F)/np.hypot(*(cas-F));eu=ll(-122.4386,37.7612);fh=ll(-122.4590,37.7479)
k+=[cas+u*120,eu,fh]
k+=along(WP,U,circ)+along(JS,circ,js,120)+along(('Ocean',),js,bri,200)+[bri,gra]
def smooth(P,r=7,g=10):
    l=LineString(np.array(P)).simplify(r);q=np.array([l.interpolate(d).coords[0] for d in np.arange(0,l.length,1.)]);q=np.c_[gaussian_filter1d(q[:,0],g,mode='nearest'),gaussian_filter1d(q[:,1],g,mode='nearest')];d=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];s=np.arange(0,d[-1],5.);return np.c_[np.interp(s,d,q[:,0]),np.interp(s,d,q[:,1])]
b2=X(('Ulloa',),('15th',));tar=('Taraval',);t15=X(('15th',),tar);t48=X(tar,('48th',));l=[U]+along(('Ulloa',),U,b2)[1:]+along(('15th',),b2,t15)+along(tar,t15,t48)+[t48]
mc=X(('Market',),('Church',));c30=X(('Church',),('30th',));print('church',mc.round(),c30.round())
out={}
for n,P in dict(k=k,l=l).items():
    q=smooth(P);y=height(q[:,0],q[:,1]);out[n]=dict(x=q[:,0].round(2).tolist(),z=q[:,1].round(2).tolist(),y=y.round(2).tolist());T_=cKDTree(q)
    g=np.gradient(gaussian_filter1d(y,4),5)*100;print(n,'length',len(q)*5,'grade',g.min().round(1),g.max().round(1));print([(i*5,round(float(y[i]))) for i in range(0,len(q),40)])
    if n=='k':print({a:int(T_.query(v)[1])*5 for a,v in dict(castro=cas,eureka=eu,fh=fh,ulloa=U,circ=circ,js=js,bri=bri).items()})
json.dump(out,open(O+'lines.json','w'))
