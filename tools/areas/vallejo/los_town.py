"""Roads and houses from Meridian Corners to Palo Alto about 1923: read off the survey sheet of 1943 (drawn from photographs of about 1940), thinned out by guess; Palo Alto as the Palo Alto cars have it."""
import json,numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d
def dens(a,s=6.):
    a=np.array(a,float);c=np.r_[0,np.cumsum(np.hypot(*np.diff(a,axis=0).T))];n=max(2,int(c[-1]/s)+1);u=np.linspace(0,c[-1],n);return np.c_[np.interp(u,c,a[:,0]),np.interp(u,c,a[:,1])]
# main roads the sheet prints solid black, which the reader misses; read by eye off the sheets of 1943 and 1953
HAND=[('hwy',8.5,[(-12600,34925),(-11970,34600),(-11400,34270),(-11220,33910),(-11010,33520),(-10740,33130),(-10260,32680),(-9840,32440),(-9360,32140),(-8760,31840),(-8400,31450),(-7800,31090),(-7000,30580),(-5020,29650),(-3760,29265),(-2990,29020),(-1380,27375),(0,27354),(1504,27354)]),
('road',6.5,[(-2985,29000),(-2970,27500),(-2945,24070),(-2940,22800)]),('road',6.5,[(-6150,25640),(-4560,25652),(-2970,25700),(-1380,25718),(-198,25730),(1504,25744)]),('road',6.5,[(-7820,27256),(-7500,27272),(-2970,27272),(-1380,27320)]),('road',6,[(-4980,27260),(-4980,25640)]),
('road',6,[(-1362,27330),(-1362,25718)]),('road',6,[(-2130,25650),(-2130,24060)]),('road',6,[(-2130,24000),(-2130,22800)]),('road',6.5,[(230,28950),(279,25730),(265,24085),(300,22800)]),('road',6,[(-5280,23228),(-2970,23228)]),('road',6.5,[(-4700,24020),(-5300,24040),(-6180,24050)]),
('road',6.5,[(-7015,30000),(-7015,26550)]),('road',6,[(-7820,29580),(-7855,27270)]),('road',6,[(-8625,29650),(-8625,28040),(-7015,28054)]),('road',7,[(-10272,32620),(-10272,30280),(-10262,29590)]),('road',6.5,[(-12330,30580),(-11340,30440),(-10860,30430),(-10272,30412)]),
('road',6.5,[(-8640,31660),(-8700,30910),(-9960,29290),(-10560,28360),(-10980,28060),(-11520,27910)]),('road',6,[(-8740,28130),(-9300,27640),(-9930,26950)]),('road',6.5,[(-13200,31690),(-12840,31900),(-12210,32350),(-11670,32560),(-11130,33520),(-11040,33560)]),
('road',6.5,[(-12800,35050),(-13975,33200),(-13760,32980),(-13000,32950),(-12650,32600),(-12825,31900)]),('road',5.6,[(-10260,30868),(-8760,30868)]),
('street',9,[(-10595,30022),(-10272,30262)]),('street',8.5,[(-10490,29905),(-10272,30075)]),('street',8,[(-10800,30385),(-10560,30005),(-10310,29665)]),('street',8,[(-10690,30415),(-10480,30080),(-10290,29800)])]
HAND4=[('hwy',7.5,[(-5900,24030),(-4700,24025),(-2970,24045),(-1000,24085),(-100,24100),(400,24110)]),('hwy',7.5,[(-2950,24600),(-2945,24045),(-2930,22890),(-2920,19650),(-2905,18300)]),('road',6,[(-5280,23210),(-4540,23210),(-2930,23245)]),('road',6,[(-3745,24040),(-3735,20830)]),
('road',6,[(-4540,23210),(-4540,21350),(-4330,21210),(-4070,21170)]),('road',5.6,[(-4790,21600),(-3735,21600)]),('road',6.5,[(-3735,20830),(-3375,20790),(-3000,20830),(-1370,20820),(-100,20775),(400,20690)]),('road',6.5,[(-2915,19655),(-1800,19620),(-520,19555),(-280,19470)]),
('road',6,[(-2925,22890),(-2100,22610),(-1900,22525),(-1750,22630),(-700,22710),(400,22600)]),('road',6,[(-2130,24600),(-2125,24040),(-2110,22610)]),('road',5.6,[(-990,24080),(-985,23310),(-1230,23300),(-1250,22680),(-1385,22190),(-1375,20820)]),('road',5.6,[(-310,22660),(-690,21500),(-700,20820)]),
('road',5.6,[(-2920,19490),(-3400,19260),(-3450,18900),(-3870,18550)]),('road',5,[(-3735,20830),(-3880,20820),(-4330,20000)]),('road',5,[(-2920,19685),(-3480,19690)]),('road',5.6,[(-3735,22150),(-2925,22170)]),('road',5,[(-2060,21630),(-1375,21650)]),('road',5,[(-2060,21630),(-2055,20820)])]
PAL=lambda x,z:(z>34700)&(x<-12750+(z-34700)*.62)
def build(K,ox,oz,W,H,R,HO,L):
    T=cKDTree(L);tg=np.gradient(L,axis=0);tg/=np.hypot(*tg.T)[:,None]+1e-9;out=[];rs=np.random.default_rng(1923)
    def add(q,k,w):
        ok=(q[:,0]>ox+40)&(q[:,1]>oz+40)&(q[:,0]<ox+W-48)&(q[:,1]<oz+H-48);d,j=T.query(q);t=np.gradient(q,axis=0);t/=np.hypot(*t.T)[:,None]+1e-9;ok&=(d<1100)&((k=='hwy')|~((d<15)&(abs((t*tg[j]).sum(1))>.8)));r=np.flatnonzero(np.diff(np.r_[0,ok.astype(int),0]))
        for a,b in zip(r[::2],r[1::2]):
            if b-a>4:out.append((k,w,q[a:b]))
    hs=[]
    if K=='L3':
        seen=None
        for z in('Z2','Z1'):
            l=json.load(open(f'/work/ride/line{z}.json'));t=json.load(open(f'/work/ride/town{z}.json'));o=np.array([l['dx'],l['dz']]);S=np.c_[l['x'],l['z']]+o;new=[]
            for r in t['roads']+[dict(k='street',w=9.5,p=(S-o).tolist())]:
                q=dens(np.array(r['p'])+o)
                if len(q)<5 or seen is not None and (seen.query(q)[0]<9).mean()>.35:continue
                new.append(q);add(q,r['k'],r['w'])
            seen=cKDTree(np.vstack(new+([seen.data] if seen is not None else [])));h=np.array(t['houses'],float)[:,:2]+o
            if hs:h=h[cKDTree(np.array(hs)).query(h)[0]>9]
            hs+=[tuple(q) for q in h]
    if K=='L4':   # Saratoga Avenue and the lanes by the junction, as the Saratoga trolley already has them
        l=json.load(open('/work/ride/lineS2.json'));t=json.load(open('/work/ride/townS2.json'));o=np.array([l['dx'],l['dz']])
        for r in t['roads']:
            q=np.array(r['p'],float)+o
            if len(q)>4 and abs(np.median(q[:,0]+900))<1700 and np.hypot(q[:,0]+700,q[:,1]-18950).min()<60:add(dens(q),r['k'],r['w'])
    HR=[(k,w,dens(p)) for k,w,p in (HAND4 if K=='L4' else HAND)];HT=cKDTree(np.vstack([q for *_,q in HR]))
    for k,w,q in HR:
        q=np.c_[gaussian_filter1d(q[:,0],3,mode='nearest'),gaussian_filter1d(q[:,1],3,mode='nearest')]
        m=T.query(q)[0]>(7 if k=='street' else 0);add(q[m],k,w)
    for k,w,p in R:
        q=dens(np.c_[gaussian_filter1d(p[:,0],1,mode='nearest'),gaussian_filter1d(p[:,1],1,mode='nearest')])
        if K=='L3' and k!='hwy':
            m=PAL(q[:,0],q[:,1])
            if m.mean()>.5:continue
        if k!='hwy' and (HT.query(q)[0]<16).mean()>.4:continue
        add(q,k,w)
    for x,z,*_ in HO:
        if K=='L3' and PAL(x,z):continue
        los=np.hypot(x+10350,z-29950)<520;p=.72 if los else .25 if -12500<x<-11200 and 33300<z<34900 else .5
        if rs.random()<p:hs.append((x,z))
    RT=cKDTree(np.vstack([q for *_,q in out]));hs=[h for h in hs if ox+45<h[0]<ox+W-50 and oz+45<h[1]<oz+H-50 and 21<T.query(h)[0]<900 and RT.query(h)[0]>9.5]
    print(K,'roads',len(out),'houses',len(hs));return [dict(k=k,w=w,p=(q-[ox,oz]).round(1).tolist()) for k,w,q in out],np.array(hs)
