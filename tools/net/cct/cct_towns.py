"""Streets and houses of Stockton, Lodi and Sacramento for the traction line: today's streets (names.json, USGS) that the old sheets show, houses per 100 m square from the sheets. python3 cct_towns.py; rewrites ride/raw/town*.json inside the three boxes."""
import os,sys,json,pickle,re;sys.path[:0]=['/work/net']
import numpy as np
from scipy.ndimage import map_coordinates,uniform_filter1d,binary_opening,gaussian_filter
from scipy.spatial import cKDTree
from shapely.geometry import LineString,MultiLineString,Polygon,Point
from shapely.ops import linemerge
import lpmap
P='/work/net/ride/';W=json.load(open('/tmp/w/net/cct/names.json'));L=np.load('/tmp/w/net/cct/line.npz');S0,s0=L['S'],L['s'];G=2.
no=re.compile(r'Brg|Bridge|Fwy|Freeway|Ramp|Tunl|Tunnel|Path|Trl|Trail|Plz|Plaza|I- |I-|US|Hwy|Skyway|Garage|Driveway|Pier|Lot$|Access|Route|Stair|Steps|Walk|Ovp|Unp|Aly|Alley|Mall|Busn|State ',re.I)
E=np.array([.9521,-.3058]);U=np.array([.3058,.9521]);O8=S0[np.searchsorted(s0,83740)]   # Eighth and R in Sacramento
def uv(p):d=np.atleast_2d(p)-O8;return d@E,d@U
def sgrid(p):u,v=uv(p);return (u>-960)&(u<2900)&(v>-900)&(v<2250)   # the lettered and numbered streets of 1848
def west(p):u,v=uv(p);return sgrid(p)&((np.atleast_2d(p)[:,0]<41960))
OUT=[Polygon([O8+E*a+U*b for a,b in q]) for q in([(255,522),(870,522),(870,772),(255,772)],[(-960,1165),(-130,1165),(-130,2300),(-960,2300)],[(134,1040),(240,1040),(240,1150),(134,1150)],[(-242,-614),(-6,-614),(-6,-256),(-242,-256)],*[[(a*124+6,v),(a*124+118,v),(a*124+118,v+114),(a*124+6,v+114)] for a,v in((1,139),(7,139),(19,139),(19,1041))])]   # Capitol Park, the railroad shops, the Plaza, Southside Park and four of the squares of 1849
BOX=dict(lodi=(61300,65200,113400,116200),sac=(40700,47000,160300,165500))
def region(n):
    x0,x1,z0,z1=BOX[n];A=lpmap.warp(x0,x1,z0,z1,G);a=A.max(-1).astype(float) if A.ndim==3 else A.astype(float);D=np.clip((205-a)/80,0,1);B=binary_opening(a<111,np.ones((3,3)))
    h,w=B.shape;h5,w5=h//50*50,w//50*50;q=B[h-h5:][::-1][:, :w5].astype(float).reshape(h5//50,50,w5//50,50).sum((1,3))*4/130;s=lambda x,z:map_coordinates(D,[(z1-z)/G,(x-x0)/G],order=1,mode='constant');R=[]
    if n=='sac':
        for i in range(q.shape[0]):
            for j in range(q.shape[1]):
                c=np.array([x0+j*100+50,z0+i*100+50])
                u,v=uv(c)
                if west(c)[0]:q[i,j]=9 if v[0]>-300 else 4
                elif sgrid(c)[0] and v[0]>-300 and v[0]<1950:q[i,j]=max(q[i,j],8 if u[0]<1900 else 6)   # the sheet tints the built-up blocks instead of drawing their houses
    for k,GG in W.items():
        if no.search(k):continue
        for one in [LineString(g) for g in GG if len(g)>1] and [linemerge(MultiLineString([LineString(g) for g in GG if len(g)>1]))]:
            for g in(one.geoms if hasattr(one,'geoms') else[one]):
                b=g.bounds
                if b[2]<x0 or b[0]>x1 or b[3]<z0 or b[1]>z1 or g.length<50:continue
                p=np.array([g.interpolate(d).coords[0] for d in np.arange(0,g.length,6.)]);ins=(p[:,0]>x0+20)&(p[:,0]<x1-20)&(p[:,1]>z0+20)&(p[:,1]<z1-20);p=p[ins]
                if len(p)<6 or np.hypot(*np.diff(p,axis=0).T).max()>40:continue
                t=np.gradient(p,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;N=np.c_[t[:,1],-t[:,0]];F=uniform_filter1d(np.array([s(*(p+N*o).T) for o in np.arange(-34,35,2.)]),7,axis=1,mode='nearest');sc=np.zeros(len(p))
                for c in range(9,26):
                    for h_ in(3,4,5):sc=np.maximum(sc,np.minimum(F[c-h_],F[c+h_])-.45*F[c])
                if n=='sac':
                    i=sgrid(p);ok=bool(re.fullmatch(r'(\w Street|\w St|\d+(st|nd|rd|th) (St|Street)|Front St|Capitol Ave|Alhambra Blvd|Broadway)( [NSEW])?',k));sc=np.where(i,1. if ok else 0,sc);bad=np.array([any(o.contains(Point(*v)) for o in OUT) for v in p]);sc[bad]=-9
                R.append((k,p,sc))
    print(n,len(R),'streets, houses on the sheet',int(q.sum()));return R,q,(x0,z0)
def pick(R,HG,o,own,far=1300,keepall=.25,par=.8):
    HS=gaussian_filter(HG,1.2);T=cKDTree(own);t=np.gradient(own,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;out=[]
    for n,p,sc in R:
        d,i=T.query(p)
        if d.min()>far or len(p)<4:continue
        a=np.clip(((p[:,1]-o[1])/100).astype(int),0,HS.shape[0]-1);b=np.clip(((p[:,0]-o[0])/100).astype(int),0,HS.shape[1]-1);q=np.gradient(p,axis=0);q/=np.linalg.norm(q,axis=1)[:,None]+1e-9
        k=uniform_filter1d((((sc>keepall)|(HS[a,b]>4.5))&(sc>-1)&~((sc==0)&(HS[a,b]>4.5)&sgrid(p))).astype(float),15,mode='nearest')>.45;k&=sc>-1;k&=~((d<15)&(abs((q*t[i]).sum(1))>par));k&=d<far+200
        z=np.flatnonzero(np.diff(np.r_[0,k.astype(int),0]))
        for u,v in zip(z[::2],z[1::2]):
            if v-u>=8:out.append((n,p[u:v]))
    done=[];res=[]
    for n,p in sorted(out,key=lambda q:-len(q[1])):
        g=np.gradient(p,axis=0);g/=np.linalg.norm(g,axis=1)[:,None]+1e-9;k=np.ones(len(p),bool)
        if done:
            A=np.vstack([d for d,_ in done]);H=np.vstack([e for _,e in done]);d,i=cKDTree(A).query(p,distance_upper_bound=16);ok=np.isfinite(d);i=np.where(ok,i,0);k=~(ok&(abs((H[i]*g).sum(1))>.9))
        done.append((p,g));z=np.flatnonzero(np.diff(np.r_[0,k.astype(int),0]))
        for u,v in zip(z[::2],z[1::2]):
            if v-u>=6:res.append((12.5 if sgrid(p).mean()>.7 else 10.5 if len(p)>250 else 9.,p[u:v]))
    return res
def lots(res,HG,o,own,ownstreet,core,far=640,stop=None):
    T=cKDTree(own);C=[];HG=gaussian_filter(HG,.7)*.62
    for p,w,me in [(q,15.5,1) for q in ownstreet]+[(p,w,0) for w,p in res]:
        if len(p)<4:continue
        d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]
        for e in(-1,1):
            s=np.arange(16,d[-1]-14,12.6)
            if not len(s):continue
            x,z=np.interp(s,d,p[:,0]),np.interp(s,d,p[:,1]);u=np.interp(s+4,d,p[:,0])-np.interp(s-4,d,p[:,0]);v=np.interp(s+4,d,p[:,1])-np.interp(s-4,d,p[:,1]);l=np.hypot(u,v)+1e-9;c=w/2+16;C.append(np.c_[x+e*v/l*c,z-e*u/l*c,np.full(len(s),me)])
    C=np.vstack(C);g=C[:,:2];dd=T.query(g)[0];ok=((dd<far)|(dd<2300)&sgrid(g)&(np.random.default_rng(7).random(len(g))<.62))&(np.hypot(g[:,0]-core[0],g[:,1]-core[1])>core[2]*.93);C=C[ok];a=np.clip(((C[:,1]-o[1])/100).astype(int),0,HG.shape[0]-1);b=np.clip(((C[:,0]-o[0])/100).astype(int),0,HG.shape[1]-1)
    n=np.zeros(HG.shape);np.add.at(n,(a,b),1);R=np.random.default_rng(1923);k=(R.random(len(C))<np.clip(HG[a,b]/np.maximum(n[a,b],1)*1.15+.05*(HG[a,b]>1.5),0,.95))|(C[:,2]>0)&(R.random(len(C))<np.clip(HG[a,b]/5,0,.85));C=C[k]
    # never in a street
    X=cKDTree(np.vstack([p for _,p in res]+list(ownstreet)));C=C[X.query(C[:,:2])[0]>12]
    keep=[];Q=cKDTree(C[:,:2]);gone=set()
    for i,q in enumerate(C):
        if i in gone or any(v.contains(Point(q[0],q[1])) for v in OUT):continue
        keep.append(i);gone|={j for j in Q.query_ball_point(q[:2],10.5) if j>i}
    return C[keep]
def put(K,res,H,inside,main=()):
    l=json.load(open(P+f'raw/line{K}.json'));f=P+f'raw/town{K}.json';o=np.array([l['dx'],l['dz']])
    if not os.path.exists(f+'.0'):os.rename(f,f+'.0')
    t=json.load(open(f+'.0'));X,Z=l['nx']*6,l['nz']*6;R=[]
    for r in t['roads']:
        p=np.array(r['p'])+o;k=~inside(p);z=np.flatnonzero(np.diff(np.r_[0,k.astype(int),0]))
        for a,b in zip(z[::2],z[1::2]):
            if b-a>3:R.append({**r,'p':r['p'][a:b]})
    for w,p in res:
        q=p-o;k=(q[:,0]>25)&(q[:,1]>25)&(q[:,0]<X-25)&(q[:,1]<Z-25);z=np.flatnonzero(np.diff(np.r_[0,k.astype(int),0]))
        for a,b in zip(z[::2],z[1::2]):
            if b-a>5:R.append(dict(k='street',w=w,p=[[round(float(u),1),round(float(v),1)] for u,v in q[a:b]]))
    h0=len(t['houses']);h=[v for v in t['houses'] if not inside(np.array([[v[0]+o[0],v[1]+o[1]]]))[0]];h+=[[round(float(x-o[0])),round(float(z-o[1])),12] for x,z,_ in H if 30<x-o[0]<X-30 and 30<z-o[1]<Z-30]
    t['roads']=R;t['houses']=h;json.dump(t,open(f,'w'),separators=(',',':'));print(K,'roads',len(R),'houses',h0,'->',len(h))
own=lambda a,b:S0[(s0>=a)&(s0<=b)]
if __name__=='__main__':
    do=sys.argv[1:] or['sto','lodi','sac']
    if 'sto' in do:
        R=pickle.load(open('/tmp/w/net/st/old.pkl','rb'));HG=np.load('/tmp/w/net/st/hgrid.npy');o=(57500,90000);A=own(0,4200);res=pick([r for r in R],HG,o,A,1300);H=lots(res,HG,o,A,[own(0,3400)],(61790,94880,330));put('CA',res,H,lambda p:p[:,1]<98300)
    if 'lodi' in do:
        R,HG,o=region('lodi');A=np.vstack([own(101900,103865)]);res=pick(R,HG,o,A,1500);H=lots(res,HG,o,A,[own(101960,103865)],(62700,114990,150),900);b=BOX['lodi']
        for K in('CJ','CC','CB'):put(K,res,H,lambda p:(p[:,0]<64300)&(p[:,1]>b[2])&(p[:,1]<b[3]))
    if 'sac' in do:
        R,HG,o=region('sac');A=own(75900,84640);res=pick(R,HG,o,A,1300);H=lots(res,HG,o,A,[own(75950,84640)],(42190,164080,360),640);b=BOX['sac']
        for K in('CI','CK'):put(K,res,H,lambda p:(p[:,0]<b[1]-250)&(p[:,1]>b[2]+200)&(p[:,1]<b[3]))
