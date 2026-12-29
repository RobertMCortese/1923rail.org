"""Old survey sheets of the Peninsula on the ride's metre grid. Same warp() as the other lines' lpmap.py, for the 1899 and 1915 sheets
(and with MODERN set, the 1947-1953 ones). Each sheet's own georeference is used, plus OFF, a small shift read off the railway."""
import numpy as np,os,json,re,pymupdf as fitz
from pyproj import Transformer,CRS
from scipy.ndimage import map_coordinates
from PIL import Image,ImageDraw
Image.MAX_IMAGE_PIXELS=None
T=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True);OX,OZ=map(round,T.transform(-122.002,37.106));W='/tmp/w/loop/'
U='/work/w/usgs/'
M_='/tmp/w/net/mil/maps/';V_='/tmp/w/net/liv/maps/'
SH={'pl':(M_+'pl06.pdf',(-122,37.5,-121.75,37.75)),'te':(V_+'te07.pdf',(-121.75,37.5,-121.5,37.75)),'mw':(V_+'mw16.pdf',(-121.625,37.625,-121.5,37.75)),'tr':(V_+'tr16.pdf',(-121.5,37.625,-121.375,37.75)),'la':(V_+'la15.pdf',(-121.375,37.75,-121.25,37.875)),'ui':(V_+'ui14.pdf',(-121.5,37.75,-121.375,37.875)),'st':(V_+'st13.pdf',(-121.375,37.875,-121.25,38))}
if os.environ.get('MODERN')=='40':SH={'al42':(V_+'al42.pdf',(-121.75,37.5,-121.5,37.75)),'te43':(V_+'te43.pdf',(-121.75,37.5,-121.5,37.75))}
elif os.environ.get('MODERN'):SH={'ni53':(M_+'ni53.pdf',(-122,37.5,-121.875,37.625)),'lc53':(V_+'lc53.pdf',(-121.875,37.5,-121.75,37.625)),'du53':(V_+'du53.pdf',(-122,37.625,-121.875,37.75)),'lv53':(V_+'lv53.pdf',(-121.875,37.625,-121.75,37.75)),'al53':(V_+'al53.pdf',(-121.75,37.625,-121.625,37.75))}
OFF=json.load(open("/work/project/bayarea/fremont/tools/off.json"))
FIELD=json.load(open("/work/net/ml/liv_field.json")) if not os.environ.get("MODERN") else {}
def shift(k,x,z):
    if k not in FIELD:return OFF.get(k,(0,0))
    F=np.array(FIELD[k],float);cx=np.arange(x.min()-200,x.max()+401,200.);cz=np.arange(z.min()-200,z.max()+401,200.);X,Z=np.meshgrid(cx,cz);d=(X[...,None]-F[:,0])**2+(Z[...,None]-F[:,1])**2;w=np.exp(-(d-d.min(-1,keepdims=True))/(2*1000.**2));w/=w.sum(-1,keepdims=True)
    f=lambda j:map_coordinates((w*F[:,j]).sum(-1),[(z-cz[0])/200,(x-cx[0])/200],order=1);return f(2),f(3)
_c={};_t=Transformer.from_crs('EPSG:4326','EPSG:4267',always_xy=True)
def info(k,dpi=400):
    if k not in _c:
        d=fitz.open(SH[k][0]);p=d[0];n=int(re.search(r'\d+',d.xref_get_key(p.xref,'LGIDict')[1]).group()) if d.xref_get_key(p.xref,'LGIDict')[0]=='xref' else None
        s=d.xref_object(n) if n else d.xref_get_key(p.xref,'LGIDict')[1]
        s=re.sub(r'(\d+) 0 R',lambda m:d.xref_object(int(m[1])),s)
        num=lambda q:float(re.search(q+r'\s*\(?\s*([-\d.eE]+)',s)[1])
        ctm=[float(x) for x in re.findall(r'[-\d.eE]+',re.search(r'/CTM\s*\[(.*?)\]',s,re.S)[1])]
        pr=re.search(r'/Projection\s*<<(.*?)>>\s*(?:/|>>)',s,re.S)[1];ty=re.search(r'/ProjectionType\s*\((\w+)\)',pr)[1]
        g=lambda q,e=0:float(m[1]) if (m:=re.search(q+r'\s*\(?\s*([-\d.eE]+)',pr)) else e
        if ty=='UT':crs=CRS.from_epsg(26710)
        elif ty in('PH','PG'):crs=CRS.from_proj4(f"+proj=poly +lat_0={g('/OriginLatitude')} +lon_0={g('/CentralMeridian')} +x_0={g('/FalseEasting')} +y_0={g('/FalseNorthing')} +ellps=clrk66 +units=m")
        else:crs=CRS.from_proj4(f"+proj=lcc +lat_1={g('/StandardParallelOne')} +lat_2={g('/StandardParallelTwo')} +lat_0={g('/OriginLatitude')} +lon_0={g('/CentralMeridian')} +x_0={g('/FalseEasting')} +y_0={g('/FalseNorthing')} +ellps=clrk66 +units=m") if ty=='LE' else CRS.from_proj4(f"+proj=tmerc +lat_0={g('/OriginLatitude')} +lon_0={g('/CentralMeridian')} +k={g('/ScaleFactor',1)} +x_0={g('/FalseEasting')} +y_0={g('/FalseNorthing')} +ellps=clrk66 +units=m")
        f=f'{W}{k}_{dpi}{"m" if os.environ.get("MODERN") else ""}.npy'
        if not os.path.exists(f):
            pm=p.get_pixmap(dpi=dpi,alpha=False);tmp=f+f'.{os.getpid()}.npy';np.save(tmp,np.frombuffer(pm.samples,np.uint8).reshape(pm.height,pm.width,3));os.replace(tmp,f)
        geo=CRS.from_proj4('+proj=longlat +ellps=clrk66 +no_defs')
        _c[k]=(np.load(f,mmap_mode='r'),ctm,Transformer.from_crs(geo if ty!='UT' else 'EPSG:4267',crs,always_xy=True),p.mediabox.height,ty)
    return _c[k]
def warp(x0,x1,z0,z1,S,dpi=400):
    X,Z=np.meshgrid(np.arange(x0,x1,S)+S/2,np.arange(z1,z0,-S)-S/2);A=np.full(X.shape+(3,),235,np.uint8)
    lo,la=T.transform(X+OX,Z+OZ,direction='INVERSE')
    for k,(f,b) in SH.items():
        m0=(lo>=b[0]-.004)&(lo<b[2]+.004)&(la>=b[1]-.004)&(la<b[3]+.004)
        if not m0.any():continue
        q0=shift(k,X[m0],Z[m0]);l1,a1=T.transform(X[m0]+OX-q0[0],Z[m0]+OZ-q0[1],direction='INVERSE');l1,a1=_t.transform(l1,a1);i=(l1>=b[0])&(l1<b[2])&(a1>=b[1])&(a1<b[3])
        if not i.any():continue
        m=np.zeros(X.shape,bool);m[m0]=i
        im,c,Q,h,ty=info(k,dpi);e,n=Q.transform(l1[i],a1[i]);u=np.linalg.solve(np.array([[c[0],c[2]],[c[1],c[3]]]),np.vstack([e-c[4],n-c[5]]));cc=u[0]*dpi/72;r=(h-u[1])*dpi/72
        r0,r1=int(max(0,r.min()-3)),int(r.max()+4);c0,c1=int(max(0,cc.min()-3)),int(cc.max()+4);sub=np.asarray(im[r0:r1,c0:c1])
        A[m]=np.stack([map_coordinates(sub[...,j],[r-r0,cc-c0],order=1,mode='nearest') for j in range(3)],-1)
    return A
