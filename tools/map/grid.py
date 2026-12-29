"""The ride's metre grid (x east, z north, origin near Laurel), and the folders the map builder uses."""
import os,numpy as np
from scipy.ndimage import map_coordinates
from pyproj import Transformer
WORK=os.environ.get('MAPWORK','/tmp/w')            # downloads and scratch: sheets/ dem/ nhd/ geo/
_T=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True);OX,OZ=map(round,_T.transform(-122.002,37.106))
def to_grid(lon,lat):
    x,z=_T.transform(lon,lat);return x-OX,z-OZ
def quick(f,X,Z,step=400.):
    """f(x,z) -> two arrays, worked out every 400 m and filled in between: map projections bend far less than that (well under a metre)."""
    X=np.asarray(X,float);Z=np.asarray(Z,float)
    if X.size<20000:return f(X,Z)
    a,b=X.min()-step,Z.min()-step;x=np.arange(a,X.max()+2*step,step);z=np.arange(b,Z.max()+2*step,step);A,B=f(*np.meshgrid(x,z));c=[(Z-b)/step,(X-a)/step];return tuple(map_coordinates(np.asarray(q,float),c,order=1,mode='nearest') for q in(A,B))
def _ll(x,z):return _T.transform(x+OX,z+OZ,direction='INVERSE')
def to_ll(x,z):return quick(_ll,x,z)
