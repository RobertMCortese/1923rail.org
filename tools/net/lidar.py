"""Shaded relief from the 1 m lidar tile: lidar.py OUT x0,x1,z0,z1 [scale]"""
import sys,numpy as np,rasterio
from rasterio.windows import from_bounds
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter
U='/vsicurl/https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1m/Projects/CA_SantaClaraCounty_2020_A20/TIFF/USGS_1M_10_x60y414_CA_SantaClaraCounty_2020_A20.tif'
o,b=sys.argv[1:3];x0,x1,z0,z1=map(float,b.split(','));K=float(sys.argv[3]) if len(sys.argv)>3 else 1
with rasterio.open(U) as d:
    a=d.read(1,window=from_bounds(588676+x0,4107097+z0,588676+x1,4107097+z1,d.transform)).astype(float)
np.save(o+'.npy',a);g0,g1=np.gradient(a);s=0
for az in(315,45):
    r=np.radians(az);n=(-g1*np.sin(r)+g0*np.cos(r)+1)/np.sqrt(1+g0**2+g1**2);s=s+n
h=a-gaussian_filter(a,12);v=np.clip(90*s/1.2+h*14,0,255).astype('u1');im=Image.fromarray(v).resize((int(v.shape[1]*K),int(v.shape[0]*K))).convert('RGB');D=ImageDraw.Draw(im)
for x in range(int(x0//100+1)*100,int(x1),100):D.line([((x-x0)*K,0),((x-x0)*K,im.height)],fill=(70,110,220) if x%500 else (220,60,60));D.text(((x-x0)*K+2,2),str(x),fill=(255,220,0))
for z in range(int(z0//100+1)*100,int(z1),100):D.line([(0,(z1-z)*K),(im.width,(z1-z)*K)],fill=(70,110,220) if z%500 else (220,60,60));D.text((2,(z1-z)*K+1),str(z),fill=(255,220,0))
im.save(o+'.png');print(im.size)
