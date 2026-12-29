"""Old survey sheets on the ride's metre grid (part 1 origin)."""
import numpy as np,pymupdf as fitz,json,os
from pyproj import Transformer
from scipy.ndimage import map_coordinates
from PIL import Image,ImageDraw
T=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True);OX,OZ=map(round,T.transform(-122.002,37.106))
W='/tmp/w/loop/'
# name: file, lon/lat box, central meridian, scale m/pt, tx, ty, lat origin
def reg(sx,a,b,h):return ((b-a)/sx)
SH={'cap':('CA_Capitola_297024_1914_62500_geo.pdf',(-122,36.75,-121.75,37),-121.875,(-13339.02156,4065297.99762,(13080.62003+13339.02156)/1198.245162),0),
 'sjb':('CA_San%20Juan%20Bautista_298909_1917_62500_geo.pdf',(-121.75,36.75,-121.5,37),-121.625,(-12965.033775,4066630.122592,(4098144.332295-4066630.122592)/1429.305888898),0),
 'mh':('CA_Morgan%20Hill_298243_1917_62500_geo.pdf',(-121.75,37,-121.5,37.25),-121.625,(-12900.81591,4094051.82395,(13468.836064+12900.81591)/1195.977916),0),
 'lg':('/work/project/route/source/lg1919.pdf',(-122,37,-121.75,37.25),-121.875,(-12896.81673501549,4094078.130316471,22.04861111111374),0),
 'sj':('CA_San%20Jose_298900_1899_62500_geo.pdf',(-122,37.25,-121.75,37.5),-121.875,(-13293.184204,4121761.823674,(4153172.695493-4121761.823674)/1424.619068336),0),
 'sc':('/work/project/route/source/sc1902.pdf',(-122.5,36.75,-122,37.5),-122.25,(-26564.47232254395+230,-9352.801997829454,44.09722222222749),37)}
_c={}
def sheet(k,dpi=400):
    if k not in _c:
        f=f'{W}{k}_{dpi}.npy'
        if not os.path.exists(f):
            s=SH[k];P=fitz.open(s[0] if s[0][0]=='/' else W+s[0])[0];pm=P.get_pixmap(dpi=dpi);np.save(f,np.frombuffer(pm.samples,np.uint8).reshape(pm.height,pm.width,3))
        _c[k]=np.load(f,mmap_mode='r')
    return _c[k]
def warp(x0,x1,z0,z1,S,dpi=400):
    X,Z=np.meshgrid(np.arange(x0,x1,S)+S/2,np.arange(z1,z0,-S)-S/2);lo,la=T.transform(X+OX,Z+OZ,direction='INVERSE');A=np.full(X.shape+(3,),235,np.uint8)
    for k,(f,b,cm,(tx,ty,s),l0) in SH.items():
        # sheet edges are in the old datum, about 4 seconds of longitude west
        m=(lo>=b[0]-.00105)&(lo<b[2]-.00105)&(la>=b[1]-.0001)&(la<b[3]-.0001)
        if k=='sc':m&=lo<-122.00105
        if not m.any():continue
        im=sheet(k,dpi);q=dpi/72;q0=(120,150) if k=='sj' else (0,0);Q=Transformer.from_crs('EPSG:4326',f'+proj=poly +lat_0={l0} +lon_0={cm} +ellps=clrk66 +towgs84=-8,160,176 +units=m',always_xy=True);a,e=Q.transform(*T.transform(X[m]+OX-q0[0],Z[m]+OZ-q0[1],direction='INVERSE'))
        r,c=im.shape[0]-(e-ty)/s*q,(a-tx)/s*q;r0,r1=int(max(0,r.min()-3)),int(r.max()+4);c0,c1=int(max(0,c.min()-3)),int(c.max()+4);sub=np.asarray(im[r0:r1,c0:c1])
        A[m]=np.stack([map_coordinates(sub[...,i],[r-r0,c-c0],order=1,mode='nearest') for i in range(3)],-1)
    return A
