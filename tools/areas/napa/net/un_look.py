import sys,json,re,numpy as np
import lpmap as L
from PIL import Image,ImageDraw
S=json.load(open('/tmp/w/net/kin/streets.json'));x0,z0,x1,z1,D=[float(v) for v in sys.argv[1:6]];A=L.warp(x0,x1,z0,z1,D,400).copy();I=Image.fromarray(A).convert('RGB');g=ImageDraw.Draw(I)
f=lambda p:[((a-x0)/D,(z1-b)/D) for a,b in p]
if len(sys.argv)>7:
  for k in sys.argv[7].split(','):
    for q in S.get(k,[]):g.line(f(q),fill=(230,0,120),width=1)
    if k in S and S[k]:
        c=f([S[k][0][0]])[0];g.text(c,k,fill=(200,0,0))
I.save(sys.argv[6],quality=88);print(I.size)
