import sys;sys.path.insert(0,'/work/net')
from lpmap import *
x0,x1,z0,z1,S=map(float,sys.argv[1:6]);A=warp(x0,x1,z0,z1,S);im=Image.fromarray(A);g=ImageDraw.Draw(im);st=500 if (x1-x0)<9000 else 1000
for x in range(int(np.ceil(x0/st)*st),int(x1),st):g.line([((x-x0)/S,0),((x-x0)/S,im.height)],fill=(255,0,255));g.text(((x-x0)/S+2,2),str(x),fill=(255,0,0))
for z in range(int(np.ceil(z0/st)*st),int(z1),st):g.line([(0,(z1-z)/S),(im.width,(z1-z)/S)],fill=(255,0,255));g.text((2,(z1-z)/S+2),str(z),fill=(255,0,0))
if len(sys.argv)>7:
    P=json.load(open(sys.argv[7]));g.line([((x-x0)/S,(z1-z)/S) for x,z in P],fill=(0,90,255),width=2)
im.save(sys.argv[6])
