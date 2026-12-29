"""Old survey sheets (USGS GeoPDFs) on the ride's grid, cleaned to one shared paper and ink. sheets.json says which."""
import json,os,re,numpy as np,pymupdf
from pyproj import Transformer,CRS
from scipy.ndimage import map_coordinates
from grid import *
HERE=os.path.dirname(os.path.abspath(__file__));SH=json.load(open(HERE+'/sheets.json'))
_c={};_t=Transformer.from_crs('EPSG:4326','EPSG:4267',always_xy=True)
PAPER=np.array([249,241,212],'f4');BLACK=np.array([.93,.98,1.0],'f4');BROWN=np.array([.17,.52,.84],'f4');BLUE=np.array([.80,.50,.30],'f4') # the shared paper and the three printing inks, as densities
def info(k,dpi=200):
    if (k,dpi) in _c:return _c[k,dpi]
    path=f"{WORK}/sheets/{SH[k]['file']}";d=pymupdf.open(path);p=d[0]
    s=d.xref_get_key(p.xref,'LGIDict')
    s=d.xref_object(int(s[1].split()[0])) if s[0]=='xref' else s[1]
    for _ in range(3):s=re.sub(r'(\d+) 0 R',lambda m:d.xref_object(int(m[1])),s)
    ctm=[float(x) for x in re.findall(r'[-\d.eE]+',re.search(r'/CTM\s*\[(.*?)\]',s,re.S)[1])]
    pr=re.search(r'/Projection\s*<<(.*?)>>\s*(?:/|>>)',s,re.S)[1];ty=re.search(r'/ProjectionType\s*\((\w+)\)',pr)[1]
    g=lambda q,e=0:float(m[1]) if (m:=re.search(q+r'\s*\(?\s*([-\d.eE]+)',pr)) else e
    if ty=='UT':crs=CRS.from_epsg(26710)
    elif ty in('PH','PG'):crs=CRS.from_proj4(f"+proj=poly +lat_0={g('/OriginLatitude')} +lon_0={g('/CentralMeridian')} +x_0={g('/FalseEasting')} +y_0={g('/FalseNorthing')} +ellps=clrk66 +units=m")
    elif ty=='LE':crs=CRS.from_proj4(f"+proj=lcc +lat_1={g('/StandardParallelOne')} +lat_2={g('/StandardParallelTwo')} +lat_0={g('/OriginLatitude')} +lon_0={g('/CentralMeridian')} +x_0={g('/FalseEasting')} +y_0={g('/FalseNorthing')} +ellps=clrk66 +units=m")
    else:crs=CRS.from_proj4(f"+proj=tmerc +lat_0={g('/OriginLatitude')} +lon_0={g('/CentralMeridian')} +k={g('/ScaleFactor',1)} +x_0={g('/FalseEasting')} +y_0={g('/FalseNorthing')} +ellps=clrk66 +units=m")
    f=f'{WORK}/sheets/{k}_{dpi}.npy'
    if not os.path.exists(f):
        pm=p.get_pixmap(dpi=dpi,alpha=False);tmp=f+f'.{os.getpid()}.npy';np.save(tmp,np.frombuffer(pm.samples,np.uint8).reshape(pm.height,pm.width,3));os.replace(tmp,f)
    geo=CRS.from_proj4('+proj=longlat +ellps=clrk66 +no_defs')
    _c[k,dpi]=(np.load(f,mmap_mode='r'),ctm,Transformer.from_crs(geo if ty!='UT' else 'EPSG:4267',crs,always_xy=True),p.mediabox.height)
    return _c[k,dpi]
def lookup(k,X,Z,off=None):
    """Old-datum lon and lat of grid points, after the sheet's own small shift."""
    q=SH[k].get('off',[0,0]) if off is None else off;return quick(lambda x,z:_t.transform(*to_ll(x-q[0],z-q[1])),X,Z)
def inside(k,X,Z):
    b=SH[k]['box'];x,z=to_grid(np.array([b[0],b[2],b[0],b[2]]),np.array([b[1],b[1],b[3],b[3]]))
    if X.max()<x.min()-900 or X.min()>x.max()+900 or Z.max()<z.min()-900 or Z.min()>z.max()+900:return np.zeros(np.shape(X),bool)
    l,a=lookup(k,X,Z);return (l>=b[0])&(l<b[2])&(a>=b[1])&(a<b[3])
def shown(k,X,Z):
    """Where the sheet is used: inside its frame, plus ground printed outside it (also), less stamps and damage (cut)."""
    m=inside(k,X,Z)
    for a,b,c,d in SH[k].get('also',[]):m=m|((X>=a)&(X<c)&(Z>=b)&(Z<d))
    for a,b,c,d in SH[k].get('cut',[]):m=m&~((X>=a)&(X<c)&(Z>=b)&(Z<d))
    return m
def sample(k,X,Z,dpi=200,off=None,raw=False):
    im,c,Q,h=info(k,dpi);e,n=quick(lambda x,z:Q.transform(*lookup(k,x,z,off)),X,Z)
    u=np.linalg.solve(np.array([[c[0],c[2]],[c[1],c[3]]]),np.vstack([np.ravel(e)-c[4],np.ravel(n)-c[5]]));cc=u[0]*dpi/72-.5;r=(h-u[1])*dpi/72-.5
    r0,r1=int(max(0,r.min()-3)),int(max(4,r.max()+4));c0,c1=int(max(0,cc.min()-3)),int(max(4,cc.max()+4));sub=np.asarray(im[r0:r1,c0:c1])
    o=np.stack([map_coordinates(sub[...,j],[r-r0,cc-c0],order=1,mode='nearest',output='f4') for j in range(3)],-1).reshape(np.shape(X)+(3,))
    return o if raw else tone(k,o)
def unmix(k,D):
    """How much black, brown and blue ink each pixel holds. Brown over blue looks black, so a pixel gets black and one color."""
    q=SH[k];w=np.zeros(D.shape,'f4');warm=D[...,2]>=D[...,0]
    for m,j,c in((warm,1,q['brown']),(~warm,2,q['blue'])):
        M=np.array([[1,1,1],c],'f4').T;t=D[m]@np.linalg.pinv(M).T;n=t[:,0]<0;t[n,1]=D[m][n]@np.array(c)/np.dot(c,c);n=t[:,1]<0;t[n,0]=D[m][n].mean(1);t=np.maximum(t,0);u=np.zeros((len(t),3),'f4');u[:,0]=t[:,0];u[:,j]=t[:,1];w[m]=u
    return w
def ink(w):return PAPER*np.exp(-(w[...,:1]*BLACK+w[...,1:2]*BROWN+w[...,2:3]*BLUE))
HAZE=.035 # paper that is only a little dirty counts as clean
def squeeze(b):return np.where(b>.7,.7+(b-.7)*.4,b)
def tone(k,o):
    q=SH[k];w=unmix(k,np.clip(-np.log(np.clip(o,6,255)/np.array(q['paper'],'f4'))-HAZE,0,3));w[...,1]=squeeze(w[...,1]*q['gain']);b=w[...,0];w[...,0]=np.where(b<.5,b*q.get('soot',1),b-.5*(1-q.get('soot',1)));return ink(w)
