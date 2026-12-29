"""Southern Pacific from Niles to Hayward, 1923 ('hay'): the Newark and Niles line ('nil') carried on past Niles. Same metres as 'nil' (0 is 1500 m west of the Newark depot)."""
import pickle,glob,numpy as np,pyogrio,shapely
from lpmap import T,OX,OZ
import sys;sys.path.insert(0,'/work/net')
f=[p for p in glob.glob('/tmp/w/tran/r/**/*RailF*.shp',recursive=True)][0];d=pyogrio.read_dataframe(f,bbox=(-122.45,37.33,-121.85,38.1));R=[]
for g in d.geometry:
    for l in shapely.get_parts(g):c=np.array(l.coords)[:,:2];x,z=T.transform(c[:,0],c[:,1]);R.append(np.c_[x,z]-(OX,OZ))
import os;os.makedirs('/tmp/w/net/hay',exist_ok=True);pickle.dump(R,open('/tmp/w/net/hay/tnmrail.pkl','wb'));print(len(R))
import railroute as rr
from scipy.sparse import coo_matrix
from scipy.spatial import cKDTree
V=[];E=[]
for r in R:
    q=np.array(r);b=len(V);V+=list(q);E+=[(b+i,b+i+1,np.hypot(*(q[i+1]-q[i]))) for i in range(len(q)-1)]
V=np.array(V)
for i,j in cKDTree(V).query_pairs(12):E.append((i,j,np.hypot(*(V[i]-V[j]))+.5))
E=np.array(E);n=len(V);rr.V=V;rr.G=coo_matrix((E[:,2],(E[:,0].astype(int),E[:,1].astype(int))),shape=(n,n)).tocsr()
from scipy.ndimage import gaussian_filter1d as g1
def dens(P,st):
    c=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];k=np.r_[True,np.diff(c)>1e-6];u=np.arange(0,c[-1],st);return np.c_[np.interp(u,c[k],P[k,0]),np.interp(u,c[k],P[k,1])]
N=np.load('/tmp/w/net/nil/line.npz')['S']
A=rr.route((1700,52330),(-340,52965),(-2102,54325),(-7000,59700),(-9170,62050),(-10683,63700),(-12000,65100))
A=dens(A,5.);B=np.c_[g1(A[:,0],9,mode='nearest'),g1(A[:,1],9,mode='nearest')]
J=len(N)-60;k=cKDTree(B).query(N[J])[1];off=N[J]-B[k];print('joins',J*5,'off',off.round(2))
C=B[k:]+off*np.exp(-(np.arange(len(B)-k)*5/250.)**2)[:,None];S=np.vstack([N[:J],dens(C,5.)])
s=np.arange(len(S))*5.;t=np.gradient(S,axis=0);h=np.unwrap(np.arctan2(*t.T));kk=np.abs(g1(np.gradient(h,5),3));m=s>J*5-300;print('len',s[-1],'tightest past Niles',1/kk[m].max(),'at',s[m][kk[m].argmax()])
np.savez('/tmp/w/net/hay/line.npz',S=S,s=s)
T_=cKDTree(S)
for nm,x,z in(('Decoto',-2102,54325),('Halvern',-4986,57591),("Hayward",-9170,62050),('Lorenzo',-10683,64592),('San Leandro',-14816,68271)):d,i=T_.query((x,z));print(nm,i*5,round(d),'miles from Niles',round((i*5-10850)/1609.34,2))
