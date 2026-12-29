import sys,json,numpy as np
from PIL import Image,ImageDraw
# shade.py out part x0 x1 z0 z1 scale  (part-1 metres), extra points name:x:z
o,part=sys.argv[1:3];x0,x1,z0,z1,S=map(float,sys.argv[3:8]);d=json.load(open(f'ride/line{"2" if part=="2" else ""}.json'));I=np.array(Image.open(f'ride/height{"2" if part=="2" else ""}.png').convert('RGB')).astype(float);H=(I[...,0]*256+I[...,1])/d['scale']+d['base'];C=d['cell'];dx,dz=d.get('dx',0),d.get('dz',0)
from scipy.ndimage import map_coordinates as mc
X,Z=np.meshgrid(np.arange(x0,x1,S),np.arange(z1,z0,-S));h=mc(H,[(Z-dz)/C,(X-dx)/C],order=1,mode='nearest');gz,gx=np.gradient(h,-S,S);n=np.sqrt(1+gx**2*4+gz**2*4);s=np.clip(.35+.65*((-2*gx+2*gz)*.5+.7)/n,0,1.1)
im=Image.fromarray(np.uint8(np.clip(s*200,0,255))).convert('RGB');D=ImageDraw.Draw(im);f=lambda x,z:((x-x0)/S,(z1-z)/S)
D.line([f(a+dx,b+dz) for a,b in zip(d['x'],d['z'])],fill=(255,0,200),width=2);D.line([f(c[0]+dx,c[2]+dz) for c in d['creek']],fill=(0,170,255),width=2)
for l in json.load(open('/tmp/w/m/lines2.json' if part=='2' else '/tmp/w/m/lines.json')) if len(sys.argv)>8 and sys.argv[8]=='L' else []:D.line([f(*p[:2]) for p in l],fill=(255,220,0),width=2)
for a in sys.argv[8:]:
    if ':' in a:n,x,z=a.split(':');x,z=f(float(x),float(z));D.ellipse([x-5,z-5,x+5,z+5],fill=(255,60,0));D.text((x+7,z-6),n,fill=(255,255,0))
im.save(o);print(im.size,float(h.min()),float(h.max()))
