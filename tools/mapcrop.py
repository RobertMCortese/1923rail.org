import sys,numpy as np,pymupdf as fitz
from PIL import Image
from pyproj import Transformer
from scipy.ndimage import map_coordinates
T=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True);ox,oz=map(round,T.transform(-122.002,37.106))
x0,x1,z0,z1=map(float,sys.argv[2:6]);S=float(sys.argv[6])
X,Z=np.meshgrid(np.arange(x0,x1,S)+S/2,np.arange(z1,z0,-S)-S/2);lo,la=T.transform(X+ox,Z+oz,direction='INVERSE')
W=sys.argv[8:]==['w'];P=fitz.open('/work/project/route/source/'+('sc1902' if W else 'lg1919')+'.pdf')[0];dpi=600;pm=P.get_pixmap(dpi=dpi);im=np.frombuffer(pm.samples,np.uint8).reshape(pm.height,pm.width,3)
s,tx,ty=(44.09722222222749,-26564.47232254395+230,-9352.801997829454) if W else (22.04861111111374,-12896.81673501549,4094078.130316471)
Q=Transformer.from_crs('EPSG:4326','+proj=poly +lat_0=%s +ellps=clrk66 +towgs84=-8,160,176 +units=m'%('37 +lon_0=-122.25' if W else '0 +lon_0=-121.875') if 1 else ' +ellps=clrk66 +towgs84=-8,160,176 +units=m',always_xy=True);a,b=Q.transform(lo,la);k=dpi/72
A=np.stack([map_coordinates(im[...,i],[(P.rect.height-(b-ty)/s)*k,(a-tx)/s*k],order=1) for i in range(3)],-1)
from PIL import ImageDraw
import json
im=Image.fromarray(A);d=ImageDraw.Draw(im);L=json.load(open(sys.argv[7] if len(sys.argv)>7 else 'ride/line.json'));dx,dz=(L.get('dx',0),L.get('dz',0))
f=lambda x,z:((x+dx-x0)/S,(z1-z-dz)/S)
d.line([f(a,b) for a,b in zip(L['x'],L['z'])],fill=(255,0,200),width=2);d.line([f(c[0],c[2]) for c in L['creek']],fill=(0,170,255),width=2)
for g in range(int(x0//200)*200,int(x1)+1,200):d.line([((g-x0)/S,0),((g-x0)/S,im.height)],fill=(0,120,0),width=1);d.text(((g-x0)/S+2,2),str(g),fill=(0,90,0))
for g in range(int(z0//200)*200,int(z1)+1,200):d.line([(0,(z1-g)/S),(im.width,(z1-g)/S)],fill=(0,120,0),width=1);d.text((2,(z1-g)/S+1),str(g),fill=(0,90,0))
im.save(sys.argv[1])
