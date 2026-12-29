"""What the old survey sheets leave out: the towns that had grown by 1923 (streets of San Bruno Park, Easton, Burlingame and San Mateo), and a house
for every lot where the sheets draw solid rows. Adds to roads.pkl -> roads.pkl (keeps the first version as roads0.pkl). Also lists big factory blocks."""
import sys,os;sys.argv=['x'];os.environ['LINE']='pen'
from lpmap import *
import pickle,shutil,numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt,label,find_objects
W='/tmp/w/net/pen/'
if not os.path.exists(W+'roads0.pkl'):shutil.copy(W+'roads.pkl',W+'roads0.pkl')
R,H=pickle.load(open(W+'roads0.pkl','rb'));H=np.asarray(H)[:,:5].astype(float);L=np.load(W+'line.npz')['S'];TR=cKDTree(L);rng=np.random.default_rng(1923)
def dens(p,st=6.):
    p=np.asarray(p,float);c=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];n=max(2,int(c[-1]/st)+1);u=np.linspace(0,c[-1],n);k=np.r_[True,np.diff(c)>1e-6];return np.c_[np.interp(u,c[k],p[k,0]),np.interp(u,c[k],p[k,1])]
new=[]
# San Bruno Park, laid out from 1905; places read off the 1947 sheet
pass
sb=lambda *q:np.array([[-37900+x*1.5,58800-y*1.5] for x,y in q],float)
SB=[sb((735,430),(355,475)) if 0 else None]
SB=[sb((610,350),(350,470)),sb((690,465),(445,585)),sb((765,585),(480,730)),sb((785,765),(560,870)),sb((790,908),(620,985)),sb((785,590),(790,1290)),sb((780,455),(1105,455)),sb((780,585),(1140,580))]
for x,y in((558,378),(510,402),(465,425),(425,440)):SB.append(sb((x,y),(x+300,y+585)))
for x in(835,888,940,992,1045):SB.append(sb((x,455),(x,585)))
# Easton, later the north end of Burlingame, laid out from 1905
ea=lambda *q:np.array([[-33600+x*1.5,54200-y*1.5] for x,y in q],float)
EA=[ea((745,700),(575,945),(480,1110)),ea((540,612),(330,925)),ea((640,655),(440,960)),ea((850,755),(700,985)),ea((960,800),(830,1105))]
for x,y in((520,650),(480,712),(435,775),(395,838)):EA.append(ea((x,y),(x+560,y+300)))
# Burlingame and San Mateo from OpenHistoricalMap: streets that existed in 1923
T=Transformer.from_crs(4326,26910,always_xy=True);OH=[]
for e in json.load(open(W+'ohmroads.json'))['elements']:
    t=e['tags'];s=t.get('start_date','')[:4];n=t.get('end_date','9999')[:4]
    if 'geometry' not in e or not(s and s<='1923' and n>'1923') or t.get('highway') in('footway','path','motorway','trunk','service'):continue
    q=np.array([T.transform(p['lon'],p['lat']) for p in e['geometry']])-(588676,4107097);d,i=TR.query(q)
    if 44800<np.median(i)*5<53500 and d.min()<1000:OH.append(q)
have=cKDTree(np.vstack([dens(r[2]) for r in R]));add=[]
def put(q,town):
    global have
    q=dens(q);d=have.query(q)[0];dt,i=TR.query(q);ok=(d>17)&(dt>13);r=np.flatnonzero(np.diff(np.r_[0,ok.astype(int),0]))
    for a,b in zip(r[::2],r[1::2]):
        if (b-a)*6<50:continue
        a=max(0,a-2);b=min(len(q),b+2);R.append(('street',8.5,q[a:b]));add.append((q[a:b],town))
for q in SB:put(q,.5)
have=cKDTree(np.vstack([dens(r[2]) for r in R]))
for q in EA:put(q,.62)
for q in OH:
    put(q,.6)
print('streets added',len(add),'from OHM',len(OH))
# lots along them
RT=cKDTree(np.vstack([dens(r[2],5) for r in R]));hs=[]
def lots(q,p):
    t=np.gradient(q,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9
    for k in range(1,len(q)-1,3):
        for e in(-1,1):
            if rng.random()<p:hs.append(q[k]+np.array([t[k,1],-t[k,0]])*e*(15.5+rng.random()*3))
for q,p in add:lots(q,p)
# solid rows and big blocks on the sheets
S=1.5;blk=[];pick=[]
for u in range(700,len(L),160):
    c=L[u];r=560;Z=warp(c[0]-r,c[0]+r,c[1]-r,c[1]+r,S)[...,:3].astype(int);dk=(Z.max(2)<95);d=distance_transform_edt(dk)*S
    y,x=np.nonzero(d>3.6);P=np.c_[c[0]-r+(x+.5)*S,c[1]+r-(y+.5)*S];w=d[y,x];pick.append(np.c_[P,w])
    lb,n=label(d>12)
    for j,sl in enumerate(find_objects(lb),1):
        yy,xx=np.nonzero(lb[sl]==j);yy=yy+sl[0].start;xx=xx+sl[1].start;q=np.c_[c[0]-r+(xx+.5)*S,c[1]+r-(yy+.5)*S];m=q.mean(0)
        if min(xx.min(),yy.min())<3 or max(xx.max(),yy.max())>Z.shape[1]-4:continue
        cv=np.cov((q-m).T)+np.eye(2);ev=np.linalg.eigvalsh(cv);blk.append([*m,float(np.sqrt(ev[1]*12))+22,float(np.sqrt(ev[0]*12))+22])
P=np.vstack(pick);P=P[np.argsort(-P[:,2]+((P[:,0]//15+P[:,1]//15)%2)*.01)]
B=[]
for b in sorted(blk,key=lambda b:-b[2]*b[3]):
    if all(np.hypot(b[0]-c[0],b[1]-c[1])>40 for c in B) and TR.query(b[:2])[0]<480 and TR.query(b[:2])[0]>16:B.append(b)
grid={};out=[]
def far(p,m,add=1):
    k=(int(p[0]//15),int(p[1]//15))
    if any(np.hypot(q[0]-p[0],q[1]-p[1])<m for i in(-1,0,1) for j in(-1,0,1) for q in grid.get((k[0]+i,k[1]+j),())):return 0
    if add:grid.setdefault(k,[]).append(p)
    return 1
for h in H[:,:2]:far(h,0)
rd=RT.query(P[:,:2])[0];tr=TR.query(P[:,:2])[0];n0=0
for p,a,b in zip(P,rd,tr):
    if a<9 or b<17 or b>470 or a>75:continue
    if any(abs(p[0]-c[0])<c[2]*.6 and abs(p[1]-c[1])<c[2]*.6 for c in B[:80]):continue
    if far(p[:2],14.5):out.append(p[:2]);n0+=1
hs=np.array(hs);rh=RT.query(hs)[0];th=TR.query(hs)[0]
for p,a,b in zip(hs,rh,th):
    if a>11 and b>17 and far(p,14.5):out.append(p)
print('old houses',len(H),'lots from solid rows',n0,'on new streets',len(out)-n0,'big blocks',len(B))
out=np.array(out);H2=np.vstack([H,np.c_[out,np.full((len(out),3),10.)]]);pickle.dump((R,H2),open(W+'roads.pkl','wb'));json.dump([[round(float(v),1) for v in b]+[int(TR.query(b[:2])[1]*5)] for b in B],open(W+'blocks.json','w'))
s=TR.query(H2[:,:2]);k=s[0]<700
print({a:int((k&(s[1]*5>=b)&(s[1]*5<c)).sum()) for a,b,c in(('P1',3425,20000),('P2',16800,37150),('P3',34000,51750),('P4',48600,63100),('P5',59980,76280))});print([(b[4],b[2]) for b in json.load(open(W+'blocks.json'))[:0]])
