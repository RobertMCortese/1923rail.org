"""Survey map of the whole line on the ride's own metre grid, for the corner map."""
import numpy as np
from PIL import Image
from pyproj import Transformer
from scipy.ndimage import map_coordinates
Image.MAX_IMAGE_PIXELS=None
T=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True);ox,oz=map(round,T.transform(-122.002,37.106))
x0,x1,z0,z1,S=-7600,5400,-16400,13800,8
X,Z=np.meshgrid(np.arange(x0,x1,S)+S/2,np.arange(z1,z0,-S)-S/2);lo,la=T.transform(X+ox,Z+oz,direction='INVERSE')
im=np.asarray(Image.open('/work/project/route/site/oldmaps.jpg').convert('RGB'));m=lambda a:np.log(np.tan(np.pi/4+np.radians(a)/2))
c=(lo+122.10)/.18*im.shape[1]-.5;r=(m(37.235)-m(la))/(m(37.235)-m(36.955))*im.shape[0]-.5
A=np.stack([map_coordinates(im[...,i],[r,c],order=1,mode='constant',cval=230) for i in range(3)],-1)
Image.fromarray(A).save('/work/ride/mapfull.jpg',quality=74);print(A.shape)
