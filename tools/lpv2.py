"""Map strip with the final track, kilometre marks and a 1 km coordinate grid."""
import sys;sys.path.insert(0,'/work')
from lpmap import *
o,s0,s1,S,pad=sys.argv[1],*map(float,sys.argv[2:6]);L=np.load('/tmp/w/loop/line.npz');m=(L['s']>=s0*1000)&(L['s']<=s1*1000);P=L['S'][m];s=L['s'][m]
b=(P[:,0].min()-pad,P[:,0].max()+pad,P[:,1].min()-pad,P[:,1].max()+pad);im=Image.fromarray(warp(*b,S));g=ImageDraw.Draw(im);f=lambda q:((q[0]-b[0])/S,(b[3]-q[1])/S)
g.line([f(q) for q in P[::4]],fill=(255,0,200),width=1)
for a,q in zip(s,P):
    if a%500==0:x,y=f(q);g.ellipse([x-3,y-3,x+3,y+3],outline=(255,0,200));a%1000==0 and g.text((x+5,y-5),str(int(a/1000)),fill=(200,0,150))
for v in range(int(b[0]//1000)+1,int(b[1]//1000)+1):x=f((v*1000,0))[0];g.line([x,0,x,im.height],fill=(0,170,80));g.text((x+2,2),str(v),fill=(0,110,40))
for v in range(int(b[2]//1000)+1,int(b[3]//1000)+1):y=f((0,v*1000))[1];g.line([0,y,im.width,y],fill=(0,170,80));g.text((2,y+1),str(v),fill=(0,110,40))
im.save(o);print(o,im.size)
