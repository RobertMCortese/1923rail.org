"""Which of today's streets the survey of 1913 shows, and its houses per square of 100 m: /tmp/w/net/st/{old.pkl,hgrid.npy,dark/}"""
import os,sys;sys.path.insert(0,'/work/net');os.environ['LINE']='eb'
import json,pickle,re,numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.ndimage import map_coordinates,uniform_filter1d,binary_opening,label,gaussian_filter
from shapely.geometry import LineString,MultiLineString
from shapely.ops import linemerge
O='/tmp/w/net/st/';X0,X1,Z0,Z1=57500,67500,90000,100000;G=2.;T=2500
SH=np.load(O+'sheet.npy')
def tile(k):
    x,z=k;a=SH[int((Z1-z-T)/G):int((Z1-z)/G),int((x-X0)/G):int((x+T-X0)/G)].astype(float);v=a.max(-1);D=np.clip((205-v)/80,0,1)
    b=binary_opening(v<111,np.ones((3,3)));return k,D.astype(np.float16),b
if __name__=='__main__':
    K=[(x,z) for x in range(X0,X1,T) for z in range(Z0,Z1,T)];W=int((X1-X0)/G);H=int((Z1-Z0)/G);D=np.zeros((H,W),np.float32);B=np.zeros((H,W),bool);n=int(T/G)
    with ProcessPoolExecutor(4) as ex:
        for (x,z),d,b in ex.map(tile,K):
            r=int((Z1-z-T)/G);c=int((x-X0)/G);D[r:r+n,c:c+n]=d;B[r:r+n,c:c+n]=b
    np.save(O+'dark.npy',D.astype(np.float16));q=B[::-1].astype(float);q=q.reshape(H//50,50,W//50,50).sum((1,3))*4/130;np.save(O+'hgrid.npy',q);print('houses',q.sum(),q.max())
    S=json.load(open(O+'streets.json'));no=re.compile('Brg|Bridge|Fwy|Freeway|Ramp|Tunl|Tunnel|Path|Trl|Trail|Plz|Plaza|I- |I-|US|Hwy|Skyway|Garage|Driveway|Pier|Lot$|Access|Route|Stair|Steps|Walk|Ovp|Unp',re.I);R=[]
    s=lambda x,z:map_coordinates(D,[(Z1-z)/G,(x-X0)/G],order=1,mode='constant')
    for k,GG in S.items():
        if no.search(k):continue
        L=[LineString(g) for g in GG if len(g)>1]
        if not L:continue
        m=linemerge(MultiLineString(L)) if len(L)>1 else L[0]
        for g in (m.geoms if hasattr(m,'geoms') else[m]):
            if g.length<50:continue
            p=np.array([g.interpolate(d).coords[0] for d in np.arange(0,g.length,6.)]);ins=(p[:,0]>X0+20)&(p[:,0]<X1-20)&(p[:,1]>Z0+20)&(p[:,1]<Z1-20)
            if ins.mean()<.5 or len(p)<6:continue
            t=np.gradient(p,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;N=np.c_[t[:,1],-t[:,0]]
            F=uniform_filter1d(np.array([s(*(p+N*o).T) for o in np.arange(-34,35,2.)]),7,axis=1,mode='nearest');sc=np.zeros(len(p))
            for c in range(9,26):
                for h in(3,4,5):sc=np.maximum(sc,np.minimum(F[c-h],F[c+h])-.45*F[c])
            R.append((k,p,sc))
    pickle.dump(R,open(O+'old.pkl','wb'));a=np.concatenate([r[2] for r in R]);print(len(R),'share old',(a>.3).mean())
    from PIL import Image,ImageDraw
    x0,x1,z0,z1=60000,64000,93000,97500;im=Image.fromarray(np.uint8(255-150*D[int((Z1-z1)/G):int((Z1-z0)/G),int((x0-X0)/G):int((x1-X0)/G)])).convert('RGB');g=ImageDraw.Draw(im)
    for k,p,sc in R:
        for i in range(len(p)-1):
            if x0<p[i,0]<x1 and z0<p[i,1]<z1:g.line([((p[i,0]-x0)/G,(z1-p[i,1])/G),((p[i+1,0]-x0)/G,(z1-p[i+1,1])/G)],fill=(0,150,0) if sc[i]>.3 else (230,0,0),width=2)
    im.resize((1400,1575)).save('/tmp/w/s.png')
