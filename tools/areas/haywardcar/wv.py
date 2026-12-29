import os,sys;sys.path.insert(0,'/work/net');os.environ['LINE']='hwd'
os.chdir('/work/net')
import numpy as np
from PIL import Image,ImageDraw
from lpmap import warp
import json;l=json.load(open('/tmp/w/net/hwd/line.json'));S=np.c_[l['x'],l['z']]
def view(cx,cz,rx,rz,s,o,dots=1):
    A=np.vstack([warp(cx-rx,cx+rx,z,z+600,s)[...,:3] for z in np.arange(cz+rz-600,cz-rz-1,-600)]);im=Image.fromarray(A.astype(np.uint8));g=ImageDraw.Draw(im)
    f=lambda p:((p[0]-cx+rx)/s,(cz+rz-p[1])/s)
    if dots:
      for i in range(0,len(S),20):
        x,y=f(S[i]);g.ellipse([x-2,y-2,x+2,y+2],outline='red')
        if i%100==0:g.text((x+6,y),str(i*5),fill='red')
    for k in range(int((cx-rx)//500+1)*500,int(cx+rx),500):g.text((f((k,0))[0],0),str(k),fill='blue');g.line([(f((k,0))[0],0),(f((k,0))[0],8)],fill='blue')
    for k in range(int((cz-rz)//500+1)*500,int(cz+rz),500):g.text((9,f((0,k))[1]-5),str(k),fill='blue');g.line([(0,f((0,k))[1]),(8,f((0,k))[1])],fill='blue')
    im.save(o)
if __name__=='__main__':a=sys.argv;view(*map(float,a[1:6]),a[6])
