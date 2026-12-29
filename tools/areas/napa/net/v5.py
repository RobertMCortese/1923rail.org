import sys,pickle,numpy as np
from lpmap import warp
from hillv import *
R=pickle.load(open('/tmp/w/net/fre/tnmrail.pkl','rb'))
def two(cx,cz,r,S,out):
    a=Image.fromarray(warp(cx-r,cx+r,cz-r,cz+r,S)[...,:3]);hv(cx,cz,r,S,out);b=Image.open(out);f=lambda p:((p[0]-cx+r)/S,(cz+r-p[1])/S)
    for im in(a,b):
        g=ImageDraw.Draw(im)
        for q in R:g.line([f(p) for p in q],fill='red')
    g=ImageDraw.Draw(a)
    for l,c in(('fre','blue'),('nil','green')):
        q=np.load(f'/tmp/w/net/{l}/line.npz')['S'];g.line([f(p) for p in q],fill=c);[g.text(f(q[i]),str(i*5),fill=c) for i in range(0,len(q),40)]
    c=Image.new('RGB',(a.width*2,a.height));c.paste(a,(0,0));c.paste(b,(a.width,0));c.save(out)
two(*map(float,sys.argv[1:5]),sys.argv[5])
