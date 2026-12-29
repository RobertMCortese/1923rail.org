"""Town centres: the survey maps ink whole rows of buildings solid, so single houses were not found there.
Closely spaced roads become town streets, and buildings are set along them wherever the map is inked solid."""
import json,sys,numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import uniform_filter
from lpmap import warp
K=sys.argv[1];p=f'/work/ride/town{K}.json';T=json.load(open(p));L=json.load(open(f'/work/ride/line{K}.json'));dx,dz=L['dx'],L['dz']
if T.get('filled'):sys.exit('already filled')
def dens(P,s):
    o=[]
    for a,b in zip(P,P[1:]):
        a,b=np.array(a[:2],float),np.array(b[:2],float);l=np.hypot(*(b-a));n=max(1,int(l//s))
        o+=[(*(a+(b-a)*(i+.5)/n),*((b-a)/max(l,.01))) for i in range(n)]
    return np.array(o)
D=[dens(r['p'],10) for r in T['roads']];A=np.vstack(D);t=cKDTree(A[:,:2]);H=T['houses'];h=cKDTree(np.array([q[:2] for q in H]));add=[];up=0
c=np.array([len(q) for q in t.query_ball_point(A[:,:2],220)]) # 10 m of road each
n=0;cand=[]
for r,d in zip(T['roads'],D):
    m=c[n:n+len(d)];n+=len(d)
    if r['k'] in('path','hwy','fourth'):continue
    if np.median(m)>230 and r['k']!='street':r['k']='street';r['w']=8.5;up+=1
    if np.median(m)>200:
        q=dens(r['p'],16)
        for e in(-1,1):cand+=[(x+tz*e*19,z-tx*e*19) for x,z,tx,tz in q]
if cand:
    C=np.array(cand);x0,x1,z0,z1=C[:,0].min()-50,C[:,0].max()+50,C[:,1].min()-50,C[:,1].max()+50;S=3
    M=warp(x0+dx,x1+dx,z0+dz,z1+dz,S).max(2)<110;F=uniform_filter(M.astype(np.float32),7)
    i=((C[:,0]-x0)/S).astype(int);j=((z1-C[:,1])/S).astype(int);ok=F[np.clip(j,0,F.shape[0]-1),np.clip(i,0,F.shape[1]-1)]>.5
    dh,_=h.query(C);C=C[ok&(dh>12)];keep=[];g={}
    dr,_=t.query(C);C=C[dr>13]
    for x,z in C:
        k=(int(x//15),int(z//15))
        if any(np.hypot(x-u,z-v)<13.5 for a in(-1,0,1) for b in(-1,0,1) for u,v in g.get((k[0]+a,k[1]+b),[])):continue
        g.setdefault(k,[]).append((x,z));keep.append([round(float(x),1),round(float(z),1),1])
    add=keep
T['houses']=H+add;T['filled']=1;json.dump(T,open(p,'w'),separators=(',',':'));print(K,'streets +',up,'buildings',len(H),'+',len(add))
