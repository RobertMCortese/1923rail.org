import sys,json,numpy as np
from lpmap import warp
from PIL import Image,ImageDraw
def view(cx,cz,r,S,out,tr=True):
    A=warp(cx-r,cx+r,cz-r,cz+r,S)[...,:3];im=Image.fromarray(A);g=ImageDraw.Draw(im);f=lambda p:((p[0]-cx+r)/S,(cz+r-p[1])/S)
    if tr:
        import os
        for l,c in(('pen','blue'),('fre','red'),('nil','green')):
            p=f'/tmp/w/net/{l}/line.npz'
            if os.path.exists(p):
                q=np.load(p)['S'];g.line([f(v) for v in q],fill=c,width=1)
                for i in range(0,len(q),200):
                    x,y=f(q[i])
                    if 0<x<im.width and 0<y<im.height:g.text((x+4,y),str(i*5),fill=c)
    im.save(out)
if __name__=='__main__':a=sys.argv;view(*map(float,a[1:5]),a[5],len(a)<7)
