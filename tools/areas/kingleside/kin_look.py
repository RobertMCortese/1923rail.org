import sys,json,numpy as np
import lpmap as L
from PIL import Image,ImageDraw
x0,z0,x1,z1,S,out=[float(v) for v in sys.argv[1:6]]+[sys.argv[6]]
A=L.warp(x0,x1,z0,z1,S,300 if not L.os.environ.get('MODERN') else 200).copy();I=Image.fromarray(A);g=ImageDraw.Draw(I)
for n,q in json.load(open('/tmp/w/net/kin/lines.json')).items():
    P=[((x-x0)/S,(z1-z)/S) for x,z in zip(q['x'],q['z'])];g.line(P,fill={'k':(230,0,120),'l':(0,90,230),'j':(0,150,60)}[n],width=2)
I.save(out);print(I.size)
