"""San Jose's solid rows of houses, which the survey sheet draws as black bars: a house for each lot. Adds them to townKEY.json. city.py KEY..."""
import sys;K=sys.argv[1:];sys.argv=['x']
from lpmap import *
from scipy.ndimage import binary_opening,distance_transform_edt,label
from scipy.spatial import cKDTree
S=1.5;x0,x1,z0,z1=8000,11000,23700,26900;A=warp(x0,x1,z0,z1,S).astype(int);dark=(A.max(2)<95);d=distance_transform_edt(dark)*S;core=d>3.6
lb,n=label(core);R='/work/ride/'
r,c=np.nonzero(core);P=np.c_[x0+(c+.5)*S,z1-(r+.5)*S];P=P[np.argsort(-d[r,c]+((P[:,0]//15+P[:,1]//15)%2)*.01)]
grid={};pick=[]
for p in P:
    k=(int(p[0]//15),int(p[1]//15))
    if any(np.hypot(*(np.array(q)-p))<15.5 for i in(-1,0,1) for j in(-1,0,1) for q in grid.get((k[0]+i,k[1]+j),())):continue
    grid.setdefault(k,[]).append(p);pick.append(p)
pick=np.array(pick);print('lots',len(pick))
for key in K:
    l=json.load(open(f'{R}line{key}.json'));f=f'{R}town{key}.json';t=json.load(open(f));o=np.array([l['dx'],l['dz']]);H=np.array([h[:2] for h in t['houses'] if len(h)<4],float);T=cKDTree(np.c_[l['x'],l['z']]);q=pick-o
    rails=[np.c_[e['x'],e['z']] for e in l.get('steam',[])]
    k=(T.query(q)[0]<470)&(T.query(q)[0]>13)&(cKDTree(H).query(q)[0]>14)
    for e in rails:k&=cKDTree(e).query(q)[0]>17
    t['houses']=[h for h in t['houses'] if len(h)<4]+[[round(float(a)),round(float(b)),12,1] for a,b in q[k]];json.dump(t,open(f,'w'),separators=(',',':'));print(key,'added',int(k.sum()),'of',len(H))
