"""The second main track, 3.96 m to the right all the way, the third and fourth between Shellmound and Richmond, and the Santa Fe beside and across the line. python3 vj_steam.py KEYS; writes 'steam' into the line files and loop_vj.json."""
import sys;KS=sys.argv[1:] or['P6','P7','P8','P9','P0'];sys.argv=['x']
from lp_base import *
import lp_parts as Q,os
from PIL import Image
from scipy.spatial import cKDTree
R='ride/';l=np.load('/tmp/w/net/vj/line.npz');S,s=l['S'],l['s'];y=np.load('/tmp/w/net/vj/prof.npz')['y'];t=np.gradient(S,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];N=np.c_[t[:,1],-t[:,0]]
def rs(P,st=5.):
    P=np.asarray(P,float);c=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];u=np.arange(0,c[-1],st);k=np.r_[True,np.diff(c)>1e-6];return np.c_[np.interp(u,c[k],P[k,0]),np.interp(u,c[k],P[k,1])]
G={f['properties']['id']:f for f in json.load(open('/work/project/bayarea/lines.geojson'))['features']}
def geo(i):
    g=G[i]['geometry'];cs=[g['coordinates']] if g['type']=='LineString' else g['coordinates'];return [rs(np.array([T.transform(*v[:2]) for v in c])-(588676,4107097)) for c in cs]
smooth=lambda P,k:np.c_[gaussian_filter1d(P[:,0],k,mode='nearest'),gaussian_filter1d(P[:,1],k,mode='nearest')]
tr=cKDTree(S);oth=[]
from vj_sf import SF
for nm,P,Y in SF(S,s,y):oth.append((nm,P,Y,{'plain':1}))
parts=[]
for K in KS:
    f=f'{R}line{K}.json';d=json.load(open(f));p=[q for q in Q.P if q[0]==K][0];im=np.asarray(Image.open(f'{R}height{K}.png').convert('RGB')).astype(float);H=(im[...,0]*256+im[...,1])/50-20;o=np.array([d['dx'],d['dz']]);out=[]
    def cut(P,Y=None,**k):
        q=P-o;ins=(q>30).all(1)&(q[:,0]<d['nx']*6-30)&(q[:,1]<d['nz']*6-30);e=np.flatnonzero(np.diff(np.r_[0,ins.astype(int),0]))
        for a,b in zip(e[::2],e[1::2]):
            if b-a<30:continue
            z=gaussian_filter1d(map_coordinates(H,[q[a:b,1]/6,q[a:b,0]/6],order=1),9,mode='nearest')+.42
            if Y is not None:z=np.where(np.isnan(Y[a:b]),z,Y[a:b]);z=gaussian_filter1d(z,3,mode='nearest') if np.isnan(Y[a:b]).any() else z
            out.append(dict(x=q[a:b,0].round(2).tolist(),y=z.round(2).tolist(),z=q[a:b,1].round(2).tolist(),step=5,depots=[],**k))
    k0,k1=int(round(p[1]/5)),int(round(p[2]/5))+1;cut((S+N*3.96)[k0:k1],y[k0:k1],second=1,plain=1)
    a,b=max(k0,2900//5),min(k1,14300//5)   # tracks three and four, Shellmound tower to Richmond
    if b-a>40:
        for w in(7.92,11.88):
            j=np.arange(a,b);u=np.ones(len(j));u*=np.clip((s[j]-2900)/120,0,1) if a*5<3100 else 1;u*=np.clip((14300-s[j])/120,0,1) if b*5>14100 else 1;u=u*u*(3-2*u);cut(S[a:b]+N[a:b]*(3.96+(w-3.96)*u)[:,None],y[a:b],plain=1)
    for i,P,Y,k in oth:cut(P,Y,**k)
    d['steam']=out;json.dump(d,open(f,'w'),separators=(',',':'))
    X=np.c_[d['x'],d['z']][::6];ln=(len(d['x'])-1)*5
    parts.append(dict(key=K,base=round(Q.BASE+p[1],2),len=ln,dx=d['dx'],dz=d['dz'],nx=d['nx'],nz=d['nz'],tunnels=d['tunnels'],stations=[[q[0],round(float(e[1]),1),q[2],1 if len(q)>3 else 0] for q,e in zip(p[3],d['stations'])],pts=(X+o).round(1).tolist(),gap=30,size=[os.path.getsize(f'{R}{n}{K}.png') for n in('height','plants','far')]))
    print(K,ln,[(len(e['x'])*5,[a for a in('second','plain','el') if a in e]) for e in out],d['tunnels'],parts[-1]['stations'],parts[-1]['size'])
json.dump(parts,open(f'{R}loop_vj.json','w'),separators=(',',':'))
