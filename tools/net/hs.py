import sys;a=sys.argv[1:];sys.argv=['x']
from lp_base import *
from PIL import Image,ImageDraw
x0,x1,z0,z1,S=map(float,a[:5]);X,Z=np.meshgrid(np.arange(x0,x1,S),np.arange(z1,z0,-S));H=height(X,Z);rel=H-gaussian_filter(H,40/S);gy,gx=np.gradient(H,S);sh=np.clip(.55+.5*(-gx-gy)*1.2/np.sqrt(1+gx**2+gy**2)+rel*.02,0,1)*255;I=Image.fromarray(np.dstack([sh]*3).astype(np.uint8));g=ImageDraw.Draw(I)
for x in range(int(np.ceil(x0/100)*100),int(x1),100):g.line([((x-x0)/S,0),((x-x0)/S,I.height)],fill=(120,60,160));g.text(((x-x0)/S+2,2),str(x),fill=(255,0,0))
for z in range(int(np.ceil(z0/100)*100),int(z1),100):g.line([(0,(z1-z)/S),(I.width,(z1-z)/S)],fill=(120,60,160));g.text((2,(z1-z)/S+2),str(z),fill=(255,0,0))
P=json.load(open(a[6]));g.line([((x-x0)/S,(z1-z)/S) for x,z in P],fill=(0,90,255),width=1);I.save(a[5])
