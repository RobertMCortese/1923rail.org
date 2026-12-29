import sys;from st_route import *;from st_routes import R
from PIL import Image,ImageDraw
X0,Z0=59333.78,98560.49
im=Image.open('/tmp/w/stk/town.png').convert('RGB');print(im.size);k=float(sys.argv[6]);a,b,c,d=map(int,sys.argv[1:5]);im=im.crop((a,b,c,d)).resize((int((c-a)*k),int((d-b)*k)),3);D=ImageDraw.Draw(im)
q=lambda p:(((p[0]-X0)/3-a)*k,((Z0-p[1])/3-b)*k)
for n in ('Kensington Way','Tuxedo Ave','Cherokee Rd','Wilson Way','Pershing Ave'):
    for l in S[n]:D.line([q(p) for p in l],fill=(0,140,0),width=2)
for n,r in R.items():
    P,W=route(r);D.line([q(p) for p in P],fill=(230,0,200),width=2);D.text(q(P[-1]),n,fill=(230,0,0))
im.save(sys.argv[5])
