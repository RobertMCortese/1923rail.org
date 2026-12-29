"""Streets and houses on the way to Alum Rock as they were about 1923. The survey of 1953 shades the town without single houses and shows many tracts of the 1940s: fill the old blocks along their streets, take the later tracts out. Run after lp_prep."""
import json,random,numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import binary_dilation
R='/work/net/ride/';random.seed(1923)
S=np.load('/tmp/w/net/sjs/line.npz')['S'];TR=cKDTree(S)
def dens(a,s=3.):
    a=np.array(a,float);c=np.r_[0,np.cumsum(np.hypot(*np.diff(a,axis=0).T))];u=np.arange(0,c[-1],s);return np.c_[np.interp(u,c,a[:,0]),np.interp(u,c,a[:,1])]
# the grid of the old town: x along Santa Clara Street from First Street, y toward the northwest
O=np.array([9490,25565.]);U=np.array([1564,970.]);U/=np.hypot(*U);V=np.array([-U[1],U[0]])
uv=lambda p:((np.asarray(p)-O)@U,(np.asarray(p)-O)@V)
# tracts laid out after 1923, by the 1899 and 1943 sheets
LATE=[[(12700,27560),(14300,28500),(14900,27700),(13900,26500),(12750,27430)],[(13950,31250),(14450,30950),(15900,31500),(15600,31950),(14900,31900)],[(15250,32050),(15900,31950),(16080,31900),(16500,31950),(17200,31950),(17200,30800),(15300,30800)],[(11300,27700),(11500,27980),(11900,27950),(11620,27520)],[(12330,28100),(12600,28350),(13150,27800),(12900,27550),(12690,27540)]]
def inside(P,x,z):
    c=False
    for (a,b),(d,e) in zip(P,P[1:]+P[:1]):
        if (b>z)!=(e>z) and x<(d-a)*(z-b)/(e-b)+a:c=not c
    return c
late=lambda x,z:any(inside(P,x,z) for P in LATE)
for K in('T1','T2','T3'):
    d=json.load(open(R+f'line{K}.json'));dx,dz=d['dx'],d['dz'];t=json.load(open(f'/tmp/w/net/sjs/raw/town{K}.json'));P=np.c_[d['x'],d['z']]+[dx,dz]
    roads=[];n0=len(t['roads'])
    for r in t['roads']:
        a=dens(np.array(r['p'])+[dx,dz])
        if len(a)<4:continue
        m=np.mean([late(*q) for q in a[::3]]);u,v=uv(a.mean(0));town=-900<u<3700 and abs(v)<1750
        if m>.6 and K!='T1' or m>.6 and u>3300:continue
        if town and r['k']!='avenue' and r['k']!='path':
            w=a[-1]-a[0];l=np.hypot(*w);c=abs(w@U)/max(l,1);wig=len(a)*3/max(l,1)
            if (wig>1.12 or .12<c<.93) and len(a)*3<420 and u<3200:continue   # the shading of the sheet read as crooked lanes
            r['k'],r['w']=('street',10) if u<2100 else ('road',6)
        elif r['k']=='street':r['k'],r['w']='road',5.6
        roads.append(r)
    t['roads']=roads;D=[dens(np.array(r['p'])+[dx,dz]) for r in roads];T=cKDTree(np.vstack(D))
    H=[]
    for h in t['houses']:
        x,z=h[0]+dx,h[1]+dz;u,v=uv((x,z))
        if late(x,z) or -900<u<3300 and abs(v)<1750 or random.random()<.42:continue
        H.append((x,z))
    if K!='T3':
        cell={}
        def near(x,z,r=15):
            i,j=int(x//16),int(z//16);return any((x-p)**2+(z-q)**2<r*r for a in(-1,0,1) for b in(-1,0,1) for p,q in cell.get((i+a,j+b),()))
        for x,z in H:cell.setdefault((int(x//16),int(z//16)),[]).append((x,z))
        st=np.array([[q[0],q[1]] for s in d.get('streams',[]) for q in [(p[0]+dx,p[2]+dz) for p in s['p']]]);SW=cKDTree(st)
        for r,a in zip(roads,D):
            if len(a)<8:continue
            g=np.gradient(a,axis=0);g/=np.linalg.norm(g,axis=1)[:,None]+1e-9
            for e in(1,-1):
                k=random.randint(1,4)
                while k<len(a):
                    o=r['w']/2+(13.5 if r['w']>8 else 15);x=a[k][0]+g[k][1]*o*e;z=a[k][1]-g[k][0]*o*e;k+=random.choice([4,5,5,6]);u,v=uv((x,z))
                    if not(-900<u<3050 and abs(v)<(1500 if u<1450 else 900)):continue
                    if u<1450:p=.93 if v>-1000 else .85
                    elif u<1700:p=.5
                    else:p=.62 if abs(v)<450 else .35
                    if abs(uv((x,z))[1])<60 and u<900 or random.random()>p:continue   # shops there
                    dr=TR.query((x,z))[0]
                    if dr<21 or dr>860 or T.query((x,z))[0]<o-3 or SW.query((x,z))[0]<34 or near(x,z):continue
                    if 505<u<690 and -560<v<-160:continue   # Washington Square, the Normal School
                    if 130<u<300 and 190<v<400:continue     # St. James Park
                    H.append((x,z));cell.setdefault((int(x//16),int(z//16)),[]).append((x,z))
    t['houses']=[[round(x-dx),round(z-dz),12] for x,z in H if 40<x-dx<(d['nx']-8)*6 and 40<z-dz<(d['nz']-8)*6]
    json.dump(t,open(f'/work/ride/town{K}.json','w'),separators=(',',':'));print(K,'roads',n0,len(roads),'houses',len(t['houses']))
