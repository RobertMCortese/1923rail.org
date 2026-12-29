"""Draws old sheet with OHM ways (id labels) and a route: ov.py x0 x1 z0 z1 S out [route.json]"""
import sys;a=sys.argv[1:]
from lpmap import *
x0,x1,z0,z1,S=map(float,a[:5]);im=Image.fromarray(warp(x0,x1,z0,z1,S));g=ImageDraw.Draw(im);f=lambda p:((p[0]-x0)/S,(z1-p[1])/S);st=200 if x1-x0<3000 else 500 if x1-x0<9000 else 1000
for x in range(int(np.ceil(x0/st)*st),int(x1),st):g.line([((x-x0)/S,0),((x-x0)/S,im.height)],fill=(255,0,255));g.text(((x-x0)/S+2,2),str(x),fill=(255,0,0))
for z in range(int(np.ceil(z0/st)*st),int(z1),st):g.line([(0,(z1-z)/S),(im.width,(z1-z)/S)],fill=(255,0,255));g.text((2,(z1-z)/S+2),str(z),fill=(255,0,0))
if not os.environ.get('NOWAYS'):
  for e in json.load(open('/tmp/w/net/pen/overpass-api.openhistoricalmap.org.json'))['elements']:
    if e['type']!='way':continue
    t=e['tags'];X,Z=T.transform([p['lon'] for p in e['geometry']],[p['lat'] for p in e['geometry']]);P=np.c_[X,Z]-(OX,OZ)
    if P[:,0].max()<x0 or P[:,0].min()>x1 or P[:,1].max()<z0 or P[:,1].min()>z1:continue
    y0=int((t.get('start_date') or '0')[:4]);y1=int((t.get('end_date') or '9999')[:4]);c=(0,150,0) if y0<=1923<y1 else (255,140,0)
    g.line([f(p) for p in P],fill=c,width=2);m=[p for p in P if x0<p[0]<x1 and z0<p[1]<z1]
    if m:g.text(f(m[len(m)//2]),str(e['id'])[-6:],fill=c)
if len(a)>6:
    P=json.load(open(a[6]));g.line([f(p) for p in P],fill=(0,60,255),width=1 if S>2 else 2)
im.save(a[5]);print(im.size)
