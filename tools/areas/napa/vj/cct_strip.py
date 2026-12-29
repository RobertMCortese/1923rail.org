"""Shows the old sheet straightened along the line, so that a drift of the rails from the traced line can be read off. cct_strip.py S0 S1 OUT"""
import sys,os;sys.path.insert(0,'/work/net');os.environ['LINE']='cct'
import numpy as np,lpmap
from PIL import Image,ImageDraw
from scipy.ndimage import map_coordinates
a,b=int(sys.argv[1]),int(sys.argv[2]);L=np.load('/tmp/w/net/cct/line.npz');S=L['S'];T=np.gradient(S,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];O=np.arange(-120,121,1.5);R=[]
for s0 in range(a,b,1000):
    k=np.arange(s0,min(s0+1000,b),5)//5;q=S[k];t=T[k];X=q[:,0,None]+t[:,1,None]*O;Z=q[:,1,None]-t[:,0,None]*O;x0,x1,z0,z1=X.min()-5,X.max()+5,Z.min()-5,Z.max()+5;A=lpmap.warp(x0,x1,z0,z1,1.5).min(-1).astype(float)
    R.append(map_coordinates(A,[(z1-Z)/1.5,(X-x0)/1.5],order=1,mode='nearest'))
R=np.vstack(R);n=int(sys.argv[4]) if len(sys.argv)>4 else 6;h=len(R)//n;C=np.full((h,n*(len(O)+12)),255.)
for i in range(n):C[:,i*(len(O)+12):i*(len(O)+12)+len(O)]=R[i*h:(i+1)*h]
im=Image.fromarray(C.astype(np.uint8)).convert('RGB');d=ImageDraw.Draw(im)
for i in range(n):
    x=i*(len(O)+12)+len(O)//2;d.line([(x-45,0),(x-45,h)],fill=(150,190,255));d.line([(x+45,0),(x+45,h)],fill=(150,190,255))
    for y in range(0,h,100):d.text((i*(len(O)+12),y),str(a+(i*h+y)*5),fill=(220,0,0));d.line([(x-8,y),(x-3,y)],fill=(255,0,0));d.line([(x+3,y),(x+8,y)],fill=(255,0,0))
im.save(sys.argv[3]);print(im.size)
