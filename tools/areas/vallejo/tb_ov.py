import sys,numpy as np,lpmap
from PIL import Image,ImageDraw
from tb_reg import tb
n=sys.argv[1];x0,x1,z0,z1=map(int,sys.argv[2].split(','));k=float(sys.argv[3]);g=int(sys.argv[4]);mix=sys.argv[5:]==['mix']
a=tb(x0,x1,z0,z1,k);im=np.stack([a]*3,-1)
if mix:b=lpmap.warp(x0,x1,z0,z1,k);im=np.stack([np.minimum(b.min(-1),255),a,a],-1)
im=Image.fromarray(im);d=ImageDraw.Draw(im)
for x in range((x0//g+1)*g,x1,g):d.line([((x-x0)/k,0),((x-x0)/k,im.height)],fill=(120,120,255));d.text(((x-x0)/k+2,2),str(x),fill=(255,0,0))
for z in range((z0//g+1)*g,z1,g):d.line([(0,(z1-z)/k),(im.width,(z1-z)/k)],fill=(120,120,255));d.text((2,(z1-z)/k+1),str(z),fill=(255,0,0))
im.save(f'/tmp/w/net/sjs/t{n}.png');print(im.size)
