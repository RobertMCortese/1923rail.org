"""Makes the East Bay landscapes of plan.pkl: python3 eb_build.py [OA01 ...]; files go straight into the ride. Three at a time."""
import os;os.environ['DEM']='/tmp/w/net/ri/dem.tif'
from ri_lib import *;from lp_base import height
import pickle,sys,subprocess,re,shore_ri as shore
from scipy.ndimage import gaussian_filter1d as gf,uniform_filter1d
STEEP={}
SUB=np.array([-31776.,91783.])
SINGLE={'Oh','Gc'}   # one track: a guess, by how little these lines were used
OLD=pickle.load(open(SRC+'old.pkl','rb'));HG=np.load(SRC+'hgrid.npy')
from scipy.ndimage import gaussian_filter as gf2
HS=gf2(HG,1.2)
def streets(LN,P,own=11,par=.8):
    """the streets the survey of 1915 shows, and those among houses, but for the line's own"""
    T=cKDTree(P);t=np.gradient(P,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];out=[]
    for n,p,sc in OLD:
        d,i=T.query(p)
        if d.min()>1300 or len(p)<4:continue
        a=np.clip(((p[:,1]-86500)/100).astype(int),0,HS.shape[0]-1);b=np.clip(((p[:,0]+37500)/100).astype(int),0,HS.shape[1]-1)
        q=np.gradient(p,axis=0);q/=np.linalg.norm(q,axis=1)[:,None]+1e-9
        keep=uniform_filter1d(((sc>.25)|(HS[a,b]>4.5)).astype(float),25,mode='nearest')>.45
        k=keep&~((d<own+4)&(abs((q*t[i]).sum(1))>par));z=np.flatnonzero(np.diff(np.r_[0,k.astype(int),0]))
        for u,v in zip(z[::2],z[1::2]):
            if v-u>=8:out.append((n,p[u:v]))
    # today's divided streets are two lines: keep one, in the middle
    done=[];res=[]
    for n,p in sorted(out,key=lambda q:-len(q[1])):
        g=np.gradient(p,axis=0);g/=np.linalg.norm(g,axis=1)[:,None]+1e-9;k=np.ones(len(p),bool)
        if done:
            A=np.vstack([d for d,_ in done]);G=np.vstack([e for _,e in done]);d,i=cKDTree(A).query(p,distance_upper_bound=16);ok=np.isfinite(d);i=np.where(ok,i,0);k=~(ok&(abs((G[i]*g).sum(1))>.9))
        done.append((p,g));z=np.flatnonzero(np.diff(np.r_[0,k.astype(int),0]))
        for u,v in zip(z[::2],z[1::2]):
            if v-u>=6:res.append(('street',10.5 if len(p)>250 else 9.,p[u:v]))
    pickle.dump((res,np.zeros((0,2))),open(f'/tmp/w/net/{LN}/roads.pkl','wb'));return res
NEW,LINES,PS=pickle.load(open('/tmp/w/net/ri/plan.pkl','rb'));KS=sys.argv[1:] or list(NEW)
def prep(k):
    P=NEW[k]['p'];g=height(P[:,0],P[:,1]);w=shore.water(P[:,0],P[:,1]);g=np.where(w,np.maximum(g,2.6),np.maximum(g,1.6));y=gf(g,6 if NEW[k]['line'] not in STEEP else 3.5,mode='nearest')+.15
    y=np.where((P[:,0]<-34500)&(P[:,1]>90850),np.minimum(y,6.),y)   # Standard Avenue lay at the foot of the hill; the freeway's bank is of today
    # Macdonald Avenue goes down under the Southern Pacific in the subway of 1908
    c=np.hypot(*(P-SUB).T);j=int(c.argmin())
    if c[j]<12:
        i=np.arange(len(P));m=abs(i-j)<=40;y[m]=np.interp(i[m],[j-40,j+40],[y[max(0,j-40)],y[min(len(y)-1,j+40)]])-6.2*np.clip((1+np.cos(np.pi*np.clip((abs(i[m]-j)-3)/33,0,1)))/2,0,1)
    for _ in range(40):
        d=np.diff(y)/5
        if abs(d).max()<STEEP.get(NEW[k]['line'],.1):break
        y=gf(y,2,mode='nearest')
    LN='rin_'+k;os.makedirs(f'/tmp/w/net/{LN}',exist_ok=True);save(LN,P,y,[]);json.dump([],open(f'/tmp/w/net/{LN}/cut.json','w'));np.savez(f'/tmp/w/net/{LN}/line.npz',S=P,s=np.arange(len(P))*5.,two=1e9 if NEW[k]['line'] in SINGLE else 0.);import shutil;shutil.copy('/tmp/w/net/ri/streams2.pkl',f'/tmp/w/net/{LN}/streams2.pkl');json.dump(dict(base=0,sea=1,cuts=[[k,-1,99999]]),open(f'/tmp/w/net/{LN}/cfg.json','w'));n=len(streets(LN,P));return abs(np.diff(y)/5).max()*100,n
if __name__=='__main__':
    G={k:prep(k) for k in KS};run=[];bad=[]
    def wait(m):
        while len(run)>m:
            k,p=run.pop(0);o=p.communicate()[0]
            if p.returncode:bad.append((k,o[-300:]))
            else:print(k,NEW[k]['line'],'steepest %.1f %% streets %d'%G[k],o.strip().splitlines()[-1][-70:],flush=True)
    for k in KS:run.append((k,subprocess.Popen([sys.executable,'ri_prep.py',k],env={**os.environ,'LINE':'rin_'+k,'PYTHONPATH':'/work/net/ri:/work/net/eb:/work/net/sf:/work/net','OMP_NUM_THREADS':'1'},stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)));wait(3)
    wait(0);print('BAD',bad)
