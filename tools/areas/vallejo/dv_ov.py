import sys,numpy as np,lpmap
from PIL import Image,ImageDraw
S=np.load('/tmp/w/net/dvr/line.npz')['S'];i=sys.argv[1];x0,x1,z0,z1=map(int,sys.argv[2].split(','));k=float(sys.argv[3])
im=Image.fromarray(lpmap.warp(x0,x1,z0,z1,k));d=ImageDraw.Draw(im)
d.line([((p[0]-x0)/k,(z1-p[1])/k) for p in S[::3]],fill=(255,0,255),width=1)
for j in range(0,len(S),100):
    p=((S[j,0]-x0)/k,(z1-S[j,1])/k+4)
    if 0<p[0]<im.width and 0<p[1]<im.height:d.text(p,str(j*5),fill=(200,0,0))
for x in range((x0//500+1)*500,x1,500):d.line([((x-x0)/k,0),((x-x0)/k,im.height)],fill=(120,120,255));d.text(((x-x0)/k+2,2),str(x),fill=(0,0,255))
for z in range((z0//500+1)*500,z1,500):d.line([(0,(z1-z)/k),(im.width,(z1-z)/k)],fill=(120,120,255));d.text((2,(z1-z)/k),str(z),fill=(0,0,255))
im.save(f'/tmp/w/net/dvr/m{i}.png');print(im.size)
