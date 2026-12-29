"""Present railroad lines from the USGS National Transportation Dataset (public domain), on the ride's grid."""
import shapefile,numpy as np
from pyproj import Transformer
T=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True);OX,OZ=map(round,T.transform(-122.002,37.106));_r=None
def way(i):
    global _r
    _r=_r or shapefile.Reader('/tmp/w/net/dav/ntd/Trans_RailFeature.shp');p=np.array(_r.shape(i).points);X,Z=T.transform(p[:,0],p[:,1]);return np.c_[np.array(X)-OX,np.array(Z)-OZ]
