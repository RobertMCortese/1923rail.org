import sys,json,numpy as np
from lpmap import *
from PIL import Image,ImageDraw
import numpy as np
x0,x1,z0,z1,S,o=[float(v) for v in sys.argv[1:6]]+[sys.argv[6]]
A=warp(x0,x1,z0,z1,S);I=Image.fromarray(np.asarray(A).astype(np.uint8)).convert('RGB');g=ImageDraw.Draw(I)
l=json.load(open('/tmp/w/net/smt/line.json'));q=[((x-x0)/S,(z1-z)/S) for x,z in zip(l['x'],l['z'])]
for i in range(0,len(q),200):g.text(q[i],str(i*5),fill=(255,0,0))
if len(sys.argv)<8:g.line(q,fill=(255,0,200),width=1)
for v in range(int(x0//500*500),int(x1),500):g.text(((v-x0)/S,2),str(v),fill=(0,0,255));g.line([((v-x0)/S,0),((v-x0)/S,12)],fill=(0,0,255))
for v in range(int(z0//500*500),int(z1),500):g.text((2,(z1-v)/S),str(v),fill=(0,0,255))
I.save(o);print(I.size)
