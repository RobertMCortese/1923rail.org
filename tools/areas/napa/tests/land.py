import json,os,sys,math,numpy as np
exec(open('/tmp/w/fer55/shipland.py').read().split('for n,s in F.items')[0])
S=dict(ferry=(38,8),keyferry=(30,7),freighter=(58,8),schooner=(23,5),scow=(9,3),tug=(13,3),riverboat=(25,5),steamer=(34,5),liner=(62,9),monterey=(4,1),felucca=(4,1),starship=(39,6),trainferry=(66,18));F=json.load(open('/tmp/w/fer55/fleets.json'))
def hull(k,kind,x,z,a):
    l,b=S[kind];w=-9
    for u in(-1,-.5,0,.5,1):
        for v in(-1,1):
            X=x+math.sin(a)*u*l+math.cos(a)*v*b;Z=z+math.cos(a)*u*l-math.sin(a)*v*b;h=land(k,X,Z)
            if h is not None:w=max(w,h)
    return w
for n,f in F.items():
    if len(sys.argv)>1 and n not in sys.argv[1:]:continue
    for k in f['keys']:
        if not os.path.exists(R+f'line{k}.json'):continue
        for a,p,*_ in f['way']:
            b=[]
            for (x0,z0),(x1,z1) in zip(p,p[1:]):
                L=math.hypot(x1-x0,z1-z0)
                for t in np.arange(0,1.001,25/max(26,L)):
                    x,z=x0+(x1-x0)*t,z0+(z1-z0)*t;h=hull(k,a,x,z,math.atan2(x1-x0,z1-z0))
                    if h>-.4:b.append((round(x),round(z),round(float(h),1)))
            if b:print(n,k,'WAY',a,len(b),b[:3],b[-1])
        for a,x,z,h,*_ in f['lie']:
            w=hull(k,a,x,z,h*math.pi/180)
            if w>-.4:print(n,k,'LIE',a,x,z,round(float(w),1))
