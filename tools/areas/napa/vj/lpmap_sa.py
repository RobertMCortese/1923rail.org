"""Old survey sheets, Stockton to Sacramento on the ride's metre grid. Same warp() as the other lines' lpmap.py, for the 1899 and 1915 sheets
(and with MODERN set, the 1947-1953 ones). Each sheet's own georeference is used, plus OFF, a small shift read off the railway."""
import numpy as np,os,json,re,pymupdf as fitz
from pyproj import Transformer,CRS
from scipy.ndimage import map_coordinates
from PIL import Image,ImageDraw
Image.MAX_IMAGE_PIXELS=None
T=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True);OX,OZ=map(round,T.transform(-122.002,37.106));W='/tmp/w/loop/'
U='/work/w/usgs/'
SH={'Waterloo_1953':('/tmp/w/net/cct/topo/Waterloo_1953.pdf',(-121.25, 38.0, -121.125, 38.125)),'LodiSouth_1953':('/tmp/w/net/cct/topo/LodiSouth_1953.pdf',(-121.375, 38.0, -121.25, 38.125)),'LodiNorth_1953':('/tmp/w/net/cct/topo/LodiNorth_1953.pdf',(-121.375, 38.125, -121.25, 38.25)),'Lockeford_1953':('/tmp/w/net/cct/topo/Lockeford_1953.pdf',(-121.25, 38.125, -121.125, 38.25)),'Galt_1953':('/tmp/w/net/cct/topo/Galt_1953.pdf',(-121.375, 38.25, -121.25, 38.375)),'Clay_1953':('/tmp/w/net/cct/topo/Clay_1953.pdf',(-121.25, 38.25, -121.125, 38.375)),'ElkGrove_1952':('/tmp/w/net/cct/topo/ElkGrove_1952.pdf',(-121.375, 38.375, -121.25, 38.5)),'Sloughhouse_1953':('/tmp/w/net/cct/topo/Sloughhouse_1953.pdf',(-121.25, 38.375, -121.125, 38.5)),'Florin_1953':('/tmp/w/net/cct/topo/Florin_1953.pdf',(-121.5, 38.375, -121.375, 38.5)),'SacramentoEast_1949':('/tmp/w/net/cct/topo/SacramentoEast_1949.pdf',(-121.5, 38.5, -121.375, 38.625)),'SacramentoWest_1948':('/tmp/w/net/cct/topo/SacramentoWest_1948.pdf',(-121.625, 38.5, -121.5, 38.625)),'Carmichael_1950':('/tmp/w/net/cct/topo/Carmichael_1950.pdf',(-121.375, 38.5, -121.25, 38.625))} if os.environ.get('MODERN') else {'Waterloo_1908':('/tmp/w/net/cct/topo/Waterloo_1908.pdf',(-121.25, 38.0, -121.125, 38.125)),'Castle_1910':('/tmp/w/net/cct/topo/Castle_1910.pdf',(-121.375, 38.0, -121.25, 38.125)),'Woodbridge_1910':('/tmp/w/net/cct/topo/Woodbridge_1910.pdf',(-121.375, 38.125, -121.25, 38.25)),'Lockeford_1908':('/tmp/w/net/cct/topo/Lockeford_1908.pdf',(-121.25, 38.125, -121.125, 38.25)),'Galt_1910':('/tmp/w/net/cct/topo/Galt_1910.pdf',(-121.375, 38.25, -121.25, 38.375)),'Clay_1909':('/tmp/w/net/cct/topo/Clay_1909.pdf',(-121.25, 38.25, -121.125, 38.375)),'Cosumnes_1909':('/tmp/w/net/cct/topo/Cosumnes_1909.pdf',(-121.25, 38.375, -121.125, 38.5)),'ElkGrove_1909':('/tmp/w/net/cct/topo/ElkGrove_1909.pdf',(-121.375, 38.375, -121.25, 38.5)),'Florin_1909':('/tmp/w/net/cct/topo/Florin_1909.pdf',(-121.5, 38.375, -121.375, 38.5)),'Brighton_1911':('/tmp/w/net/cct/topo/Brighton_1911.pdf',(-121.5, 38.5, -121.375, 38.625)),'Stockton_1913':('/tmp/w/net/cct/topo/Stockton_1913.pdf',(-121.375, 37.875, -121.25, 38.0))}
if os.environ.get('MODERN')=='39':SH={'Lodi_1939':('/tmp/w/net/cct/topo/Lodi_1939.pdf',(-121.5, 38.0, -121.25, 38.25))}
OFF={}
FIELD={}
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
