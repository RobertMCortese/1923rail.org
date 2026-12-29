import sys,json,numpy as np,lpmap
from PIL import Image,ImageDraw
n=sys.argv[1];x0,x1,z0,z1=map(int,sys.argv[2].split(','));k=float(sys.argv[3]);ks=sys.argv[4].split(',')
im=Image.fromarray(lpmap.warp(x0,x1,z0,z1,k));d=ImageDraw.Draw(im);C=[(255,0,255),(0,0,255),(0,150,0),(255,120,0),(0,170,170),(120,0,160)]
for c,l in zip(C,ks):
    S=np.load(f'/tmp/w/net/{l}/line.npz')['S'];d.line([((p[0]-x0)/k,(z1-p[1])/k) for p in S],fill=c,width=2)
    for j in range(0,len(S),40):
        q=((S[j,0]-x0)/k,(z1-S[j,1])/k)
        if 0<q[0]<im.width and 0<q[1]<im.height:d.text(q,str(j*5),fill=c)
im.save(f'/tmp/w/net/sjs/v{n}.png')
