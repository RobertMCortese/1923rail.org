import sys,json;sys.argv=['x']
from lp_base import T,OX,OZ
import lpmap,numpy as np
from PIL import Image,ImageDraw
x0,x1,z0,z1,S=6200,9600,23600,27400,3
A=Image.fromarray(lpmap.warp(x0,x1,z0,z1,S)).resize(((x1-x0)//S,(z1-z0)//S));d=ImageDraw.Draw(A)
f=lambda x,z:((x-x0)/S,(z1-z)/S)
for fn in('/tmp/w/ohm23/rail.json','/tmp/w/loop/ohm.json','/tmp/w/net/sar/ohm.json'):
    o=json.load(open(fn));E=o['elements'] if isinstance(o,dict) and 'elements' in o else None
    if E is None:print(fn,type(o),str(o)[:200]);continue
    for e in E:
        g=e.get('geometry')
        if not g or e.get('type')!='way':continue
        lo=[p['lon'] for p in g];la=[p['lat'] for p in g];X,Z=T.transform(lo,la);X=np.array(X)-OX;Z=np.array(Z)-OZ
        m=(X>x0)&(X<x1)&(Z>z0)&(Z<z1)
        if not m.any():continue
        t=e.get('tags',{});print(fn[-14:],e['id'],{k:v for k,v in t.items() if k in('name','railway','start_date','end_date','operator','service')},[ (int(X[m][i]),int(Z[m][i])) for i in(0,-1)])
        d.line([f(a,b) for a,b in zip(X,Z)],fill=(0,90,255),width=2)
q=json.load(open('/work/ride/loop.json'))['parts'][9]['pts'];d.line([f(a,b) for a,b in q],fill=(230,0,0),width=2)
for lo,la in[(-121.9149,37.3425)]:
    X,Z=T.transform(lo,la);u,v=f(X-OX,Z-OZ);d.ellipse([u-6,v-6,u+6,v+6],outline=(0,150,0),width=3)
A.save('/tmp/w/tr/cp.png');print(A.size)
