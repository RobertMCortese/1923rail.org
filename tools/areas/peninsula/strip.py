"""Track-following strips of an old sheet: strip.py s0 s1 S half out"""
import sys;a=sys.argv[1:]
from lpmap import *
s0,s1,S,hf=map(float,a[:4]);L=np.load('/tmp/w/net/pen/line.npz');P=L['S'][(L['s']>=s0)&(L['s']<=s1)];m=np.arange(s0,s1+1,5)[:len(P)]
c=P.mean(0);v=P[-1]-P[0];x0,x1=P[:,0].min()-hf,P[:,0].max()+hf;z0,z1=P[:,1].min()-hf,P[:,1].max()+hf
im=Image.fromarray(warp(x0,x1,z0,z1,S));g=ImageDraw.Draw(im);f=lambda p:((p[0]-x0)/S,(z1-p[1])/S);g.line([f(p) for p in P],fill=(0,60,255),width=1)
for p,u in list(zip(P,m))[::100]:x,y=f(p);g.ellipse([x-3,y-3,x+3,y+3],outline=(0,60,255));g.text((x+5,y+3),str(int(u)),fill=(0,60,255))
if len(a)>5:
    for r in json.load(open(a[5])):
        x,y=f(r[1:3]);g.ellipse([x-4,y-4,x+4,y+4],outline=(0,150,0),width=2);g.text((x+6,y-12),r[0],fill=(0,130,0))
im.save(a[4]);print(im.size)
