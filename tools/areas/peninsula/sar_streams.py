import pickle,sys;sys.path.insert(0,'/work/project/ride/tools');sys.path.insert(0,'/work/net')
import lp_streams as L
from concurrent.futures import ProcessPoolExecutor
N=[('Saratoga Creek',1.3,[(.3,24.9),(.24,24.2),(.18,23.5),(.2,22.5),(.2,21.9),(-.15,21.3),(-.35,20.7),(-.5,20.),(-.7,19.45),(-1.,19.),(-1.55,18.3),(-1.75,18.),(-2.1,17.9),(-2.25,17.6),(-2.6,17.35),(-2.92,17.05),(-3.15,16.8),(-3.37,16.68),(-3.45,16.5),(-3.6,16.42),(-3.8,16.3),(-3.95,16.2),(-4.2,16.13),(-4.42,16.14),(-4.65,16.03),(-5.,16.12),(-5.6,16.2)]),
('San Tomas Aquinas Creek',.7,[(3.15,24.9),(3.17,24.18),(3.12,23.3),(3.15,22.4),(3.2,21.6),(3.3,21.),(3.6,20.2),(3.55,19.7),(3.1,19.2),(2.,19.),(1.3,18.5),(.92,18.45),(.87,18.1),(.65,17.4),(.65,17.),(.55,16.5),(.47,16.1),(.36,15.7),(.25,15.3),(.12,15.17),(-.2,15.04),(-.38,14.95),(-.65,14.85),(-.95,14.98)])]
with ProcessPoolExecutor(2) as ex:R=list(ex.map(L.one,N))
import numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d as g1
def push(P,w,name,real):
    q=np.load(f'/tmp/w/net/{name}/line.npz');S,s=q['S'],q['s'];t=np.gradient(S,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];tr=cKDTree(S);need=w*7.6+17
    for it in range(14):
        d,i=tr.query(P);lat=(P[:,0]-S[i,0])*t[i,1]-(P[:,1]-S[i,1])*t[i,0];sg=np.where(np.array([s[i]<c for c in real]).any(0),1,-1) if name=='con' else np.where(g1(np.sign(lat)*np.clip(abs(lat),0,60),6)>=0,1,-1)
        free=np.min([abs(s[i]-c) for c in real],0)<need*1.5;mv=np.where(free|(d>70),0,np.maximum(0,need-sg*lat));P=P+np.c_[t[i,1],-t[i,0]]*(sg*np.clip(mv,0,70))[:,None];P=np.c_[g1(P[:,0],1.2,mode='nearest'),g1(P[:,1],1.2,mode='nearest')]
    d,i=tr.query(P);print(name,'closest to the rails',[(int(a),round(float(b))) for a,b in zip(s[i],d) if b<need-3][::4])
    c=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];k=np.r_[True,np.diff(c)>1e-3];u=np.arange(0,c[-1],8.);return np.c_[np.interp(u,c[k],P[k,0]),np.interp(u,c[k],P[k,1])]
R=[(a,w,push(push(P,w,'sar',[8040,21225]),w,'con',[1130]) if a[1]=='a' and 'Sara' in a else push(P,w,'sar',[8040,21225])) for a,w,P in R]
O=[r for r in pickle.load(open('/tmp/w/loop/streams2.pkl','rb')) if not r[0].startswith('San Tomas')]+R
for d in('sar','con'):pickle.dump(O,open(f'/tmp/w/net/{d}/streams2.pkl','wb'))
print([(r[0],len(r[2])*8,len(r)) for r in O])
