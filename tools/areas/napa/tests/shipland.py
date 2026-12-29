import json,re,sys,numpy as np
from PIL import Image
F=json.load(open('/tmp/w/fer55/fl.json'));R='/tmp/w/v55/'
def H(k):
    d=json.load(open(R+f'line{k}.json'));im=np.asarray(Image.open(R+f'height{k}.png'));return d,(im[...,0].astype(float)*256+im[...,1])/d['scale']+d['base']
C={}
def land(k,x,z):
    if k not in C:C[k]=H(k)
    d,h=C[k];i,j=int((z-d['dz'])/6),int((x-d['dx'])/6)
    return None if not(0<=i<h.shape[0] and 0<=j<h.shape[1]) else h[i,j]
for n,s in F.items():
    ks=[k for k in re.findall(r"'(\w+)'",s[s.index('['):s.index(']')])]
    P=[(q[0],[tuple(map(float,p.split(','))) for p in re.findall(r'\[(-?[\d.]+,-?[\d.]+)\]',q[1])]) for q in re.findall(r"\['(\w+)',\[((?:\[-?[\d.]+,-?[\d.]+\],?)+)\]",s)]
    L=[(a,float(x),float(z)) for a,x,z in re.findall(r"\['(\w+)',(-?[\d.]+),(-?[\d.]+)",s)]
    for k in ks:
        try:
            for a,p in P:
                b=[]
                for (x0,z0),(x1,z1) in zip(p,p[1:]):
                    for t in np.arange(0,1,30/max(31,np.hypot(x1-x0,z1-z0))):
                        h=land(k,x0+(x1-x0)*t,z0+(z1-z0)*t)
                        if h is not None and h>-.3:b.append((round(x0+(x1-x0)*t),round(z0+(z1-z0)*t),round(h,1)))
                if b:print(n,k,'WAY',a,len(b),b[:3],b[-1])
            for a,x,z in L:
                h=land(k,x,z)
                if h is not None and h>-.3:print(n,k,'LIE',a,x,z,round(h,1))
        except FileNotFoundError:pass
