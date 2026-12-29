import sys,os;sys.path.insert(0,'/work/net');os.environ['LINE']='eb'
import json,numpy as np
from lpmap import warp
from PIL import Image,ImageDraw
S=json.load(open('/tmp/w/net/ri/streets.json'))
def view(x0,x1,z0,z1,g,out,over=(),paths=(),sc=1):
    a=np.asarray(warp(x0,x1,z0,z1,g));im=Image.fromarray(a[...,:3].astype(np.uint8)).resize((int((x1-x0)/g*sc),int((z1-z0)/g*sc)));d=ImageDraw.Draw(im);q=lambda p:((p[0]-x0)/g*sc,(z1-p[1])/g*sc)
    for n in over or S:
        for l in S.get(n,[]):d.line([q(p) for p in l],fill=(230,0,200) if over else (0,160,60),width=1)
    for P in paths:d.line([q(p) for p in P],fill=(220,0,0),width=2)
    for x in range(int(np.ceil(x0/500))*500,int(x1),500):
        d.line([q((x,z0)),q((x,z1))],fill=(120,120,255),width=1);d.text((q((x,z1))[0]+2,2),str(x),fill=(0,0,200))
    for z in range(int(np.ceil(z0/500))*500,int(z1),500):
        d.line([q((x0,z)),q((x1,z))],fill=(120,120,255),width=1);d.text((2,q((x0,z))[1]+1),str(z),fill=(0,0,200))
    im.save(out)
if __name__=='__main__':
    a=list(map(float,sys.argv[1:6]));view(*a,sys.argv[6],sc=float(sys.argv[7]) if len(sys.argv)>7 else 1,over=sys.argv[8].split(',') if len(sys.argv)>8 else ())
