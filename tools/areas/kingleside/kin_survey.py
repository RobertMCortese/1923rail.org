"""Which of today's streets did the survey of 1915 already show? For every street west and south of the old town: share of points whose both kerb lines are dark. Writes kin/old.pkl {name:[(points,score)]}"""
import json,pickle,re,sys,numpy as np
from shapely.geometry import LineString,MultiLineString
from shapely.ops import linemerge
from scipy.ndimage import map_coordinates,uniform_filter1d,maximum_filter
from scipy.spatial import cKDTree
from lpmap import warp
O='/tmp/w/net/kin/';S=json.load(open(O+'streets.json'));x0,x1,z0,z1=-46200,-36800,66200,73900;G=2.
I=np.asarray(warp(x0,x1,z0,z1,G,300)).astype(float);v=I.max(-1);D=np.clip((150-v)/70,0,1);print(I.shape,D.mean())
no=re.compile('Brg|Bridge|Fwy|Freeway|Ramp|Tunl|Tunnel|Path|Trl|Trail|Plz|Plaza|Ct$|Ln$|I- |I-|US|Hwy|Aly|Skyway|Garage|Driveway|Pier|Lot$|Access|Route|Stair|Steps',re.I)
s=lambda x,z:map_coordinates(D,[(z1-z)/G,(x-x0)/G],order=1,mode='constant')
R=[]
for k,GG in S.items():
    if no.search(k) and k!='Great Hwy':continue
    m=linemerge(MultiLineString([LineString(g) for g in GG])) if len(GG)>1 else LineString(GG[0])
    for g in (m.geoms if hasattr(m,'geoms') else[m]):
        if g.length<50:continue
        p=np.array([g.interpolate(d).coords[0] for d in np.arange(0,g.length,6.)])
        ins=(p[:,0]>x0+20)&(p[:,0]<x1-20)&(p[:,1]>z0+20)&(p[:,1]<z1-20)
        if ins.mean()<.5 or len(p)<6:continue
        t=np.gradient(p,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;n=np.c_[t[:,1],-t[:,0]];best=None
        F=np.array([s(*(p+n*o).T) for o in np.arange(-34,35,2.)])         # rows: offset, columns: along
        F=uniform_filter1d(F,7,axis=1,mode='nearest')                       # a line drawn along the street stays dark over 40 m
        # two kerb lines 12 to 20 m apart with light between, somewhere within 16 m of today's line
        sc=np.zeros(len(p))
        for c in range(9,26):
            for h in(3,4,5):
                a=np.minimum(F[c-h],F[c+h]);sc=np.maximum(sc,a-.45*F[c])
        R.append((k,p,sc))
pickle.dump(R,open(O+'old.pkl','wb'));print(len(R))
from PIL import Image,ImageDraw
im=Image.fromarray(np.clip(I*.6+100,0,255).astype(np.uint8));g=ImageDraw.Draw(im)
for k,p,sc in R:
    for i in range(len(p)-1):g.line([((p[i,0]-x0)/G,(z1-p[i,1])/G),((p[i+1,0]-x0)/G,(z1-p[i+1,1])/G)],fill=(0,140,0) if sc[i]>.3 else (230,0,0),width=2)
im.save('/tmp/w/s.png')
