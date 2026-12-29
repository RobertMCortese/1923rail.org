"""House lots along the streets of each East Bay landscape, as many as the survey of 1913 shows, a third more for 1923: python3 eb_houses.py [KEYS]"""
from st_lib import *;import pickle,json,sys,os
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
RIDE=os.environ.get('RIDE','/work/ridew')+'/';HG=gaussian_filter(np.load('/tmp/w/net/st/hgrid.npy'),.7)*.58
NEW=pickle.load(open('/tmp/w/net/st/plan.pkl','rb'))[0];P_=json.load(open('/tmp/w/net/st/places.json'));from shapely.geometry import Polygon,Point;from shapely.prepared import prep;from shapely.ops import unary_union
PK=prep(unary_union([Polygon(v).buffer(6) for v in [*P_.values(),*json.load(open('/tmp/w/net/st/marks.json')).values()]]))
def core(X,Z):x=X-61790;z=Z-94880;u=x*.975+z*.222;v=z*.975-x*.222;return np.clip(1.55-np.hypot(u/np.where(u>0,430,300),v/np.where(v>0,250,270)),0,1)   # downtown, as ebcity.js has it
for k in sys.argv[1:] or list(NEW):
    m=json.load(open(f'/tmp/w/net/part{k}.json'));o=np.array([m['dx'],m['dz']]);f=RIDE+f'town{k}.json';t=json.load(open(f));K=NEW[k]['p'];T=cKDTree(K);C=[]
    for p,w,own in [(K-o,15.5,1)]+[(np.array(r['p']),r['w'],0) for r in t['roads']]:
        if len(p)<4:continue
        d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]
        for e in(-1,1):
            s=np.arange(16,d[-1]-14,12.6);
            if not len(s):continue
            x=np.interp(s,d,p[:,0]);z=np.interp(s,d,p[:,1]);u=np.interp(s+4,d,p[:,0])-np.interp(s-4,d,p[:,0]);v=np.interp(s+4,d,p[:,1])-np.interp(s-4,d,p[:,1]);l=np.hypot(u,v)+1e-9;c=w/2+(16 if not own else 17);C.append(np.c_[x+e*v/l*c-(1.55*v/l if own else 0),z-e*u/l*c+(1.55*u/l if own else 0),np.full(len(s),own)])
    C=np.vstack(C);G=C[:,:2]+o;dd=T.query(G)[0];ok=(dd<640)&(core(G[:,0],G[:,1])<.55);C,G,dd=C[ok],G[ok],dd[ok];a=((G[:,1]-90000)/100).astype(int);b=((G[:,0]-57500)/100).astype(int);ok=(a>=0)&(b>=0)&(a<HG.shape[0])&(b<HG.shape[1]);C,G,a,b=C[ok],G[ok],a[ok],b[ok]
    n=np.zeros(HG.shape);np.add.at(n,(a,b),1);pr=HG[a,b]/np.maximum(n[a,b],1);R=np.random.default_rng(1913);keep=(R.random(len(C))<np.clip(pr*1.15+.05*(HG[a,b]>1.5),0,.95))|(C[:,2]>0)&(R.random(len(C))<np.clip(HG[a,b]/4,0,.9))
    keep&=~np.array([PK.contains(Point(*g)) for g in G]);C=C[keep]
    t['houses']=[[round(float(x)),round(float(z)),12] for x,z,_ in C];json.dump(t,open(f,'w'),separators=(',',':'));print(k,len(C),end='  ')
