"""The other streetcar lines of San Jose in 1923, traced from the Thomas Bros. map of 1926 (car lines by number) and drawn onto the streets of the 1953 sheets.
p(x,y) = a point read off the 1926 map in its own pixels; plain pairs are ride grid. python3 sjc_line.py -> /tmp/w/net/<name>/line.npz"""
import os;os.environ['MODERN']='sj'
import sys,json,numpy as np;sys.path.insert(0,'/work/net')
from tb_reg import topx
from scipy.ndimage import gaussian_filter,map_coordinates
import lpmap
_d=np.load('/tmp/w/net/sjs/tb.npz');_C,_g=_d['C'],int(_d['deg'])
def p(a,b):
    g=np.array([9600+(a-2602)*2.68,25643-(b-1892)*2.62])
    for _ in range(30):
        q=topx(g,_C,_g);J=np.stack([(topx(g+e,_C,_g)-q)/5 for e in((5,0),(0,5))],1);g=g+np.linalg.solve(J,np.array([a,b],float)-q)
    return tuple(g.round(1))
F=lambda:[p(2180,1178),p(2240,1270),p(2355,1450),p(2460,1660),(9592,25635)]          # First Street from the city limit to Santa Clara Street
F2=[(9592,25635),(10190,24690)];F3=[(10190,24690),p(2905,2420),p(2975,2537)]           # on to Reed, and to Willow
SCW=[(4230,26855),(5165,27262),(5350,26855),(5375,26801),(5550,26667),(5860,26545),(6440,26334),(6555,26288),(6720,26123),(7123,25704),(7651,25171),(7717,25105),(8434,25154),(8822,25179),(8945,25246),(8971,25262),(9330,25478)]
SCE=[(9424,25539),(9601,25647),(9881,25816),(10163,25988),(10533,26214)]
SCF=[(11054,26535),(11400,26742),(11700,26920),(12000,27098),(12330,27296),(12686,27508)]
LINES=dict(
 scl=SCW+SCE+[(11026,26530),(10740,26998),(10268,27772),(9928,28330)],
 ten=[(9330,25478)]+SCE[:4]+[(10460,26170),(11020,25237),(11551,24346)],
 lin=[(12330,27296),(12686,27508),(13250,27850),(13750,28160),(14470,28640),(15070,28985),(15160,29060),(15230,29200),(15380,29550),(15600,30050)],
 han=[p(1877,2085),p(1845,2108),p(1822,2120),p(1805,2145),p(1785,2168),p(1772,2180),p(1785,2195),p(1812,2225),p(1838,2245),p(1850,2260),p(1872,2280),p(1888,2305)],
 dlm=[p(2490,2885),p(2497,2860),p(2505,2760),p(2510,2420),p(2490,2385),p(2425,2262),p(2393,2212),p(2352,2132),p(2595,1997),p(2645,1970),p(2680,1950),(9600,25870),(9955,26100),(9880,26240),(10325,26545),(10240,26690),(10690,26975),(11040,27205)],
 cot=F()+F2+[(10190,24690),(10649,24023),(11086,23482)],
 wil=[p(2460,1660)]+F()[-1:]+F2+F3+[p(2600,2800),p(2490,2885),p(2410,2940),p(2300,3000),p(2247,3035),p(2318,3160),p(2365,3245)],
 sev=[p(2460,1660)]+F()[-1:]+F2+[(10770,24990),(11265,24165)],
 nag=[(11140,25930),(10950,26210),p(2680,1950),p(2645,1970),p(2595,1997),p(2600,2045),p(2610,2065),p(2393,2212),p(2340,2250),p(2290,2281),p(2275,2292),p(2180,2302),p(2000,2305),p(1891,2308),p(1828,2311),p(1826,2405),p(1600,2408),p(1212,2405)],
 glen=[(9160,26180),(9478,25565),p(2595,1997),p(2600,2045),p(2610,2065),p(2393,2212),p(2340,2250),p(2292,2281),p(2322,2330),p(2255,2370),p(2290,2420),p(2350,2490),p(2352,2530),p(2345,2700),p(2338,2755),p(2290,2790),p(2250,2815),p(2160,2852),p(2150,2870),p(2195,2950),p(2247,3035),p(2318,3160),p(2365,3245)])
X0,X1,Z0,Z1=3900,16200,21600,30600
def raster():
    f='/tmp/w/net/sjs/street53.npy'
    if not os.path.exists(f):
        out=[]
        for z1 in range(Z1,Z0,-1500):
            B=lpmap.warp(X0,X1,max(Z0,z1-1500),z1,1.5).astype(np.float32);d=np.clip(150-B[...,2],0,150)/150*(B[...,0]<170);r=np.clip(B[...,0]-B[...,1]-90,0,120)/120;out.append(np.stack([d,r],-1).astype(np.float16))
        np.save(f,np.concatenate(out))
    return np.load(f).astype(np.float32)
def snap(P,A,R=20,fix=()):
    """each straight piece slides sideways onto its street; corners are where the pieces then meet"""
    P=[q for i,q in enumerate(P) if not i or tuple(q)!=tuple(P[i-1])];P=np.array(P,float);S=lambda x,z,c:map_coordinates(A[...,c],[(Z1-z)/1.5-.5,(x-X0)/1.5-.5],order=1,mode='nearest');L=[]
    for i in range(len(P)-1):
        a,b=P[i],P[i+1];l=np.hypot(*(b-a));t=(b-a)/l;n=np.array([t[1],-t[0]])
        if l<130:L.append((a,b,0,0,None));continue
        m=np.linspace(14/l,1-14/l,max(8,int(l/4)));best=(-9,0,0);s0=None
        for da in np.arange(-R,R+.1,2):
            for db in np.arange(-R,R+.1,2):
                if abs(da-db)>14:continue
                q=a+(b-a)*m[:,None]+n*(da+(db-da)*m)[:,None];c=S(q[:,0],q[:,1],0);r=S(q[:,0],q[:,1],1);w=0
                for o in(4.5,6):w=max(w,(S(q[:,0]+n[0]*o,q[:,1]+n[1]*o,0).mean()+S(q[:,0]-n[0]*o,q[:,1]-n[1]*o,0).mean())/2)
                v=max(w-c.mean(),r.mean()*.6)-.0012*(abs(da)+abs(db))
                if v>best[0]:best=(v,da,db)
        v,da,db=best
        if v<.10:da=db=0
        L.append((a+n*da,b+n*db,da,db,round(float(v),2)))
    Q=[L[0][0]]
    for (a,b,*_),(c,d,*_) in zip(L,L[1:]):
        u,v=b-a,d-c;k=u[0]*v[1]-u[1]*v[0]
        if abs(k)<.12*np.hypot(*u)*np.hypot(*v):Q.append((b+c)/2);continue
        s=((c-a)[0]*v[1]-(c-a)[1]*v[0])/k;Q.append(a+u*s)
    Q.append(L[-1][1]);return np.array(Q),[(x[2],x[3],x[4]) for x in L]
if __name__=='__main__':
    from sar_line import make
    A=raster();O={}
    for k in sys.argv[1:] or LINES:
        q,i=snap(LINES[k],A);print(k,' '.join(f'{int(a)}/{int(b)}/{c}' for a,b,c in i));S,u=make([tuple(v) for v in q],k)
        json.dump(q.round(1).tolist(),open(f'/tmp/w/net/{k}/corners.json','w'))
