"""Southern Pacific through what is now Fremont, as it lay in 1923: Santa Clara - Alviso - Newark - Alvarado ('fre', the old South Pacific Coast bay line)
and Newark - Centerville - Niles ('nil'). OpenHistoricalMap's tracks; the first 1.4 km is the coast line shared with the Peninsula landscapes."""
import json,sys,os,numpy as np
from lpmap import T,OX,OZ
from scipy.ndimage import gaussian_filter1d as g1
W={}
for e in json.load(open('/tmp/w/net/fre/ohm.json'))['elements']:
    if e['type']=='way':X,Z=T.transform([p['lon'] for p in e['geometry']],[p['lat'] for p in e['geometry']]);W[e['id']]=np.c_[X,Z]-(OX,OZ)
def dens(P,st):
    c=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];k=np.r_[True,np.diff(c)>1e-6];u=np.arange(0,c[-1],st);return np.c_[np.interp(u,c[k],P[k,0]),np.interp(u,c[k],P[k,1])]
def fillet(P,R):
    """rounds each corner of a polyline to at least radius R where the straights allow it"""
    O=[P[0]]
    for a,b,c in zip(P,P[1:],P[2:]):
        u=(a-b)/np.hypot(*(a-b));v=(c-b)/np.hypot(*(c-b));th=np.pi-np.arccos(np.clip(u@v,-1,1))
        if th<.004:O.append(b);continue
        d=min(R*np.tan(th/2),.48*np.hypot(*(a-b)),.48*np.hypot(*(c-b)));q=np.linspace(0,1,24)[:,None];O+=list((1-q)**2*(b+u*d)+2*q*(1-q)*b+q*q*(b+v*d))
    return np.array(O+[P[-1]])
def report(nm,S,LW):
    s=np.arange(len(S))*5.;t=np.gradient(S,axis=0);h=np.unwrap(np.arctan2(*t.T));kk=np.abs(g1(np.gradient(h,5),3));print(nm,'len',s[-1],'miles',(s[-1]/1609.344).round(2),'min radius',(1/kk.max()).round(),'at',s[kk.argmax()])
    r=np.flatnonzero(np.diff(np.r_[0,(kk>1/400.).astype(int),0]));print('sharp',[(int(s[a]),int(s[b-1]),int(1/kk[a:b].max())) for a,b in zip(r[::2],r[1::2])])
    os.makedirs(LW,exist_ok=True);np.savez(LW+'line.npz',S=S,s=s);json.dump(S.tolist(),open(LW+'route.json','w'));return s
import railroute as rr   # today's track from the federal rail file: the same bed, better drawn than OpenHistoricalMap's straights
M=np.load('/tmp/w/net/pen/line.npz')['S'];J=1068   # leaves the coast line at metre 5340, 400 m past the Santa Clara depot, as the 1899 sheet shows
A0=rr.route((4680,28648),(1866,36800),(-3300,46520),(-6900,54290),(-10900,58600))
a=M[J];ta=M[J]-M[J-4];ta/=np.hypot(*ta)
def smooth(P,k=9):
    A=dens(P,5.);B=A.copy()
    for j in(0,1):B[:,j]=g1(A[:,j],k,mode='nearest')
    B[0]=A[0];B[-1]=A[-1];return B
P=smooth(np.vstack([M[J-160:J+1:8],fillet(np.vstack([a,a+ta*150,A0[0]-(A0[6]-A0[0])*.2,A0[0]]),500)[1:],A0[1:]]))
k=np.hypot(*(P-M[J-60]).T).argmin();off=M[J-60]-P[k];R=P[k:]+off*np.exp(-(np.arange(len(P)-k)*5/250.)**2)[:,None]
S=np.vstack([M[:J-59],dens(np.vstack([M[J-60:J-59],R[1:]]),5.)[1:]]);F=S
s=report('fre',S,'/tmp/w/net/fre/')
from scipy.spatial import cKDTree
tr=cKDTree(F);print('Newark',tr.query([-3942,47032]),'Alvarado end',S[-1])
i0=(27930+1500)//5   # Newark depot at metre 1500
j=tr.query([-3467,46626])[1];B0=rr.route((-3372,46610),(-3240,46672),(-3100,46880),(-1036,50187),(2222,51793),(1774,52296),(900,52480),(-381,52987));print(B0[:12].round().astype(int).tolist(),F[j])
i1=tr.query(B0[0])[1]+26;N=np.vstack([F[i0:i1-1:-6],B0])
s=report('nil',smooth(N,9),'/tmp/w/net/nil/')
