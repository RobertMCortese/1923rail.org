import sys,os;sys.path.insert(0,'/work/net');sys.path.insert(0,'/work/net/ml')
LN=os.environ.setdefault('LINE','mil');import lpmap,numpy as np,shapefile
from PIL import Image,ImageDraw
from ntd import T,OX,OZ
x0,x1,z0,z1,S=[float(a) for a in sys.argv[1:6]];im=Image.fromarray(lpmap.warp(x0,x1,z0,z1,S));d=ImageDraw.Draw(im)
if 'r' in sys.argv[7:]:
    r=shapefile.Reader('/tmp/w/net/dav/ntd/Trans_RailFeature.shp');a=T.transform(x0+OX,z0+OZ,direction='INVERSE');b=T.transform(x1+OX,z1+OZ,direction='INVERSE')
    for s in r.iterShapes(bbox=(a[0],a[1],b[0],b[1])):
        P=np.array(s.points);x,z=T.transform(P[:,0],P[:,1]);d.line([((u-OX-x0)/S,(z1-v+OZ)/S) for u,v in zip(x,z)],fill=(255,0,0))
A=os.path.exists('/tmp/w/net/'+LN+'/approx.npy') and 'a' in sys.argv[7:]
if A:P=np.load('/tmp/w/net/'+LN+'/approx.npy');d.line([((p[0]-x0)/S,(z1-p[1])/S) for p in P],fill=(0,0,255))
if os.path.exists('/tmp/w/net/'+LN+'/line.npz') and 'l' in sys.argv[7:]:
    L=np.load('/tmp/w/net/'+LN+'/line.npz');d.line([((p[0]-x0)/S,(z1-p[1])/S) for p in L['S']],fill=(220,0,200),width=1)
    for p,s in zip(L['S'],L['s']):
        if s%1000==0:d.text(((p[0]-x0)/S+4,(z1-p[1])/S),str(int(s)),fill=(200,0,0))
for q in range(int(np.ceil(x0/500))*500,int(x1),500):d.line([((q-x0)/S,0),((q-x0)/S,8)],fill=(0,0,255));d.text(((q-x0)/S+2,0),str(q),fill=(0,0,255))
for q in range(int(np.ceil(z0/500))*500,int(z1),500):d.line([(0,(z1-q)/S),(8,(z1-q)/S)],fill=(0,0,255));d.text((0,(z1-q)/S),str(q),fill=(0,0,255))
im.save(sys.argv[6])
