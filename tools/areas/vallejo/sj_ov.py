import sys,os,numpy as np,lpmap
from PIL import Image,ImageDraw
# ho_ov.py NAME x0,x1,z0,z1 SCALE [route]
L_='/tmp/w/net/'+os.environ.get('LINE','sjs')+'/line.npz';i=sys.argv[1];x0,x1,z0,z1=map(int,sys.argv[2].split(','));k=float(sys.argv[3]);g=int(sys.argv[4]) if len(sys.argv)>4 else 500
im=Image.fromarray(lpmap.warp(x0,x1,z0,z1,k));d=ImageDraw.Draw(im)
if os.path.exists(L_) and not os.environ.get('BARE'):
    S=np.load(L_)['S'];d.line([((p[0]-x0)/k,(z1-p[1])/k) for p in S[::3]],fill=(255,0,255),width=1)
    for j in range(0,len(S),100):
        p=((S[j,0]-x0)/k,(z1-S[j,1])/k+4)
        if 0<p[0]<im.width and 0<p[1]<im.height:d.text(p,str(j*5),fill=(200,0,0))
for x in range((x0//g+1)*g,x1,g):d.line([((x-x0)/k,0),((x-x0)/k,im.height)],fill=(120,120,255));d.text(((x-x0)/k+2,2),str(x),fill=(0,0,255))
for z in range((z0//g+1)*g,z1,g):d.line([(0,(z1-z)/k),(im.width,(z1-z)/k)],fill=(120,120,255));d.text((2,(z1-z)/k),str(z),fill=(0,0,255))
im.save(f'/tmp/w/net/sjs/m{i}.png');print(im.size)
