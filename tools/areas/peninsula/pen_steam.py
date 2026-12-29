"""The second main track, 3.96 m to the right all the way, and the other railroads beside it: the San Mateo trolley (line 40), the old main line by
Ocean View, the Mayfield cutoff and the Dumbarton cutoff. Heights of the others follow the ground already prepared. Also writes loop_penin.json."""
import sys;KS=sys.argv[1:] or['P1','P2','P3','P4','P5'];sys.argv=['x']
from lp_base import *
import lp_parts as Q,os
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates
R='/work/ride/';T=Transformer.from_crs(4326,26910,always_xy=True)
l=np.load('/tmp/w/net/pen/line.npz');S,s=l['S'],l['s'];y=np.load('/tmp/w/net/pen/prof.npz')['y'];t=np.gradient(S,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];N=np.c_[t[:,1],-t[:,0]]
def rs(P,st=5.):
    P=np.asarray(P,float);c=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];u=np.arange(0,c[-1],st);k=np.r_[True,np.diff(c)>1e-6];return np.c_[np.interp(u,c[k],P[k,0]),np.interp(u,c[k],P[k,1])]
G={f['properties']['id']:f for f in json.load(open('/work/project/bayarea/lines.geojson'))['features']}
def geo(i):
    g=G[i]['geometry'];cs=[g['coordinates']] if g['type']=='LineString' else g['coordinates'];return [rs(np.array([T.transform(*v[:2]) for v in c])-(588676,4107097)) for c in cs]
def smooth(P,k):return np.c_[gaussian_filter1d(P[:,0],k,mode='nearest'),gaussian_filter1d(P[:,1],k,mode='nearest')]
tr=cKDTree(S);oth=[]
for i in('sp-oceanview','sp-losaltos','sp-dumbarton'):
    for P in geo(i):
        P=smooth(P,8);d,j=tr.query(P);ok=(d>9.5)&(d<4000)&(j*5>9000);e=np.flatnonzero(np.diff(np.r_[0,ok.astype(int),0]))
        if i=='sp-oceanview':ok&=(j*5<61500);e=np.flatnonzero(np.diff(np.r_[0,ok.astype(int),0]))
        for a,b in zip(e[::2],e[1::2]):
            if b-a>40:oth.append((i,P[a:b],{'plain':1}));print(i,(b-a)*5,'m; nearest',d[a:b].min().round(1),'at',int(j[a]*5),int(j[b-1]*5))
m=(s>47700)&(s<58400);w=np.full(len(s),-27.);u=np.clip((s-57700)/700,0,1);w-=u*u*70;oth.append(('ms-40',(S+N*w[:,None])[m],{'el':1}))
M=json.load(open('/tmp/w/net/pen/loop_base.json')) if os.path.exists('/tmp/w/net/pen/loop_base.json') else None;parts=[]
for K in KS:
    f=f'{R}line{K}.json';d=json.load(open(f));p=[q for q in Q.P if q[0]==K][0];im=np.asarray(Image.open(f'{R}height{K}.png').convert('RGB')).astype(float);H=(im[...,0]*256+im[...,1])/50-20;o=np.array([d['dx'],d['dz']]);out=[]
    def cut(P,Y=None,**k):
        q=P-o;ins=(q>30).all(1)&(q[:,0]<d['nx']*6-30)&(q[:,1]<d['nz']*6-30);e=np.flatnonzero(np.diff(np.r_[0,ins.astype(int),0]))
        for a,b in zip(e[::2],e[1::2]):
            if b-a<30:continue
            z=Y[a:b] if Y is not None else gaussian_filter1d(map_coordinates(H,[q[a:b,1]/6,q[a:b,0]/6],order=1),9,mode='nearest')+.42
            out.append(dict(x=q[a:b,0].round(2).tolist(),y=z.round(2).tolist(),z=q[a:b,1].round(2).tolist(),step=5,depots=[],**k))
    k0,k1=int(round(p[1]/5)),int(round(p[2]/5))+1
    cut((S+N*3.96)[k0:k1],y[k0:k1],second=1,plain=1)
    for i,P,k in oth:cut(P,**k)
    d['steam']=out;json.dump(d,open(f,'w'),separators=(',',':'))
    X=np.c_[d['x'],d['z']][::6];ln=(len(d['x'])-1)*5
    parts.append(dict(key=K,base=round(Q.G0+p[1],2),len=ln,dx=d['dx'],dz=d['dz'],nx=d['nx'],nz=d['nz'],tunnels=d['tunnels'],stations=[[q[0],round(float(e[1]),1),q[2],1 if len(q)>3 else 0] for q,e in zip(p[3],d['stations'])],pts=(X+0).round(1).tolist(),gap=30,size=[os.path.getsize(f'{R}{n}{K}.png') for n in('height','plants','far')]))
    print(K,ln,[(len(e['x'])*5,[a for a in('second','plain','el') if a in e]) for e in out],d['tunnels'],parts[-1]['stations'])
json.dump(parts,open(f'{R}loop_penin.json','w'),separators=(',',':'))
