import sys,re,json,numpy as np
from scipy import ndimage as N
from PIL import Image,ImageDraw
src=open('/work/mapcrop.py').read().split('from PIL import ImageDraw')[0]
name,x0,x1,z0,z1,which=sys.argv[1:7];S=1.0
sys.argv=['x','o',x0,x1,z0,z1,str(S),'ride/line2.json']+(['w'] if which=='w' else [])
ns={};exec(compile(src,'m','exec'),ns);A=ns['A'].astype(int);x0,z1=float(x0),float(z1)
m=A.max(-1);D=(m<(120 if which!='w' else 115))&(A[...,0]-A[...,2]<70)
r=4.6 if which!='w' else 7.5
Y,X=np.ogrid[-9:10,-9:10];k=X*X+Y*Y<=r*r
O=N.binary_opening(D,k);lab,n=N.label(O);out=[]
for i,sl in enumerate(N.find_objects(lab),1):
    ys,xs=np.nonzero(lab[sl]==i);a=len(ys);cy,cx=ys.mean(),xs.mean()
    if a<70:continue
    c=np.cov(np.stack([xs,ys])) if a>5 else np.eye(2);w,v=np.linalg.eigh(c);L=np.sqrt(12*w[1]);W=np.sqrt(12*max(w[0],1));u=v[:,1]
    gap=17 if which!='w' else 21
    if L>400 or W>40:continue
    q=max(1,round(L/gap))
    for j in range(q):
        t=((j+.5)/q-.5)*L;out.append([round(x0+sl[1].start+cx+u[0]*t),round(z1-sl[0].start-cy-u[1]*t),round(L/q),round(W)])
json.dump(out,open(f'/tmp/w/m/h_{name}.json','w'))
im=Image.fromarray(ns['A']);d=ImageDraw.Draw(im)
for x,z,l,w in out:d.ellipse([x-x0-5,z1-z-5,x-x0+5,z1-z+5],outline=(255,0,255),width=2)
im.save(f'/tmp/w/m/h_{name}.png');print(name,len(out))
