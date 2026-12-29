import sys,numpy as np,pymupdf as fitz
from PIL import Image
from pyproj import Transformer
from scipy.ndimage import map_coordinates
T=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True);ox,oz=map(round,T.transform(-122.002,37.106))
x0,x1,z0,z1,S=-200,5300,1100,13700,4
X,Z=np.meshgrid(np.arange(x0,x1,S)+S/2,np.arange(z1,z0,-S)-S/2);lo,la=T.transform(X+ox,Z+oz,direction='INVERSE')
P=fitz.open('/work/project/route/source/lg1919.pdf')[0];dpi=400;pm=P.get_pixmap(dpi=dpi);im=np.frombuffer(pm.samples,np.uint8).reshape(pm.height,pm.width,3)
s,tx,ty=22.04861111111374,-12896.81673501549,4094078.130316471
Q=Transformer.from_crs('EPSG:4326','+proj=poly +lat_0=0 +lon_0=-121.875 +ellps=clrk66 +towgs84=-8,160,176 +units=m',always_xy=True);a,b=Q.transform(lo,la);k=dpi/72
A=np.stack([map_coordinates(im[...,i],[(P.rect.height-(b-ty)/s)*k,(a-tx)/s*k],order=1) for i in range(3)],-1)
Image.fromarray(A).save(sys.argv[1],quality=72);print(A.shape)
