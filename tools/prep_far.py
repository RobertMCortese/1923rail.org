"""Coarse land beyond the detailed map, so the hills carry on to the horizon."""
import json,numpy as np,rasterio
from pyproj import Transformer
from PIL import Image
from scipy.ndimage import map_coordinates,gaussian_filter
T=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True);ox,oz=map(round,T.transform(-122.002,37.106))
C=60;X0,Z0,NX,NZ=-9000,-9000,340,440      # covers x -9..11.3 km, z -9..17.3 km
X,Z=np.meshgrid(X0+np.arange(NX)*C,Z0+np.arange(NZ)*C);lo,la=T.transform(X+ox,Z+oz,direction='INVERSE')
ds=rasterio.open('/tmp/w/dem.tif');z=gaussian_filter(ds.read(1),2);c,r=(~ds.transform)*(lo,la)
H=map_coordinates(z,[r-.5,c-.5],order=1,mode='nearest');q=np.clip((H+10)*50,0,65535).astype(np.uint16)
Image.fromarray(np.dstack([q>>8,q&255,q*0]).astype(np.uint8)).save('ride/far.png');print(H.min(),H.max(),((lo<-122.12)|(lo>-121.90)).mean())
