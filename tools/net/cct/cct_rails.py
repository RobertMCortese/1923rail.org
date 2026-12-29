"""Other railroads crossed or followed by Stockton - Lodi - Sacramento: today's track (USGS transportation dataset, public domain). Writes /tmp/w/net/cct/rails.pkl."""
import sys;sys.path.insert(0,'/work/net')
import numpy as np,shapefile,networkx as nx,pickle
from ntd import T,OX,OZ
from scipy.ndimage import gaussian_filter1d as gf
from scipy.spatial import cKDTree
r=shapefile.Reader('/tmp/w/net/dav/ntd/Trans_RailFeature.shp');A=T.transform(36000+OX,90000+OZ,direction='INVERSE');B=T.transform(72000+OX,170000+OZ,direction='INVERSE');SH=[]
for q in r.iterShapes(bbox=(A[0],A[1],B[0],B[1])):
    p=np.array(q.points);x,z=T.transform(p[:,0],p[:,1]);SH.append(np.c_[np.array(x)-OX,np.array(z)-OZ])
pickle.dump(SH,open('/tmp/w/net/cct/railshapes.pkl','wb'));print(len(SH))
