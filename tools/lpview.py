import sys;sys.path.insert(0,'/work')
from lpmap import *
o,s0,s1,S=sys.argv[1],float(sys.argv[2])*1000,float(sys.argv[3])*1000,float(sys.argv[4]);pad=float(sys.argv[5]) if len(sys.argv)>5 else 900
d=np.load('/tmp/w/loop/track.npz');P=d['P'];c=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];u=np.arange(s0,s1,20);x=np.interp(u,c,P[:,0]);z=np.interp(u,c,P[:,1])
b=(x.min()-pad,x.max()+pad,z.min()-pad,z.max()+pad);A=warp(*b,S);im=Image.fromarray(A);g=ImageDraw.Draw(im);f=lambda a,e:((a-b[0])/S,(b[3]-e)/S)
g.line([f(a,e) for a,e in zip(x,z)],fill=(255,0,200),width=1)
for v in np.arange(np.ceil(s0/500)*500,s1,500):a,e=f(np.interp(v,c,P[:,0]),np.interp(v,c,P[:,1]));g.ellipse([a-3,e-3,a+3,e+3],outline=(255,0,200));(v%1000==0) and g.text((a+5,e-5),str(int(v/1000)),fill=(200,0,150))
im.save(o);print(im.size,[int(v) for v in b])
