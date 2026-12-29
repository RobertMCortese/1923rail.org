"""python3 v.py cx cz rx rz mpp OUT [names]: the 1915 sheets with today's named streets in red"""
import sys,os;sys.path.insert(0,'/work/net');os.environ['LINE']='eb'
import json,numpy as np
from lpmap import warp
from PIL import Image,ImageDraw
cx,cz,rx,rz,s=map(float,sys.argv[1:6]);o=sys.argv[6];nm=sys.argv[7].split(',') if len(sys.argv)>7 else []
im=Image.fromarray(warp(cx-rx,cx+rx,cz-rz,cz+rz,s)[...,:3].astype(np.uint8));g=ImageDraw.Draw(im);f=lambda p:((p[0]-cx+rx)/s,(cz+rz-p[1])/s)
S=json.load(open('/tmp/w/net/eb/streets.json'))
for i,n in enumerate(nm):
    c=['red','blue','magenta','green','orange'][i%5]
    for l in S.get(n,[]):
        g.line([f(p) for p in l],fill=c,width=2)
for k in range(int((cx-rx)//500+1)*500,int(cx+rx),500):g.text((f((k,0))[0],0),str(k),fill='blue')
for k in range(int((cz-rz)//500+1)*500,int(cz+rz),500):g.text((2,f((0,k))[1]-5),str(k),fill='blue')
im.save(o)
