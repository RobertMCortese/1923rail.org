"""Makes the East Bay landscapes of plan.pkl: python3 eb_build.py [OA01 ...]; files go straight into the ride. Three at a time."""
import os;os.environ['DEM']='/tmp/w/net/st/dem.tif'
from st_lib import *;from lp_base import height
import pickle,sys,subprocess,re,shore_st as shore
from scipy.ndimage import percentile_filter
from scipy.ndimage import gaussian_filter1d as gf,uniform_filter1d
STEEP={}
TUX=lambda p:(p[:,0]>59800)&(p[:,0]<60960)&(p[:,1]>96560)&(p[:,1]<97330)|(p[:,0]>59480)&(p[:,0]<60110)&(p[:,1]>95480)&(p[:,1]<96120)   # Tuxedo Park (1914) and Yosemite Terrace came after the survey
# where the second track begins and ends (corner of streets): double on Main, El Dorado, California and San Joaquin Streets
from st_route import cross
TWO=dict(Ma=(('Castle St','El Dorado St'),None),Vi=(('Vine St','El Dorado St'),('Main St','Ophir St')),Po=(('Poplar St','El Dorado St'),('El Dorado St','Weber Ave')),Ca=(None,None))
OLD=pickle.load(open(SRC+'old.pkl','rb'));HG=np.load(SRC+'hgrid.npy')
from scipy.ndimage import gaussian_filter as gf2
HS=gf2(HG,1.2)
def streets(LN,P,own=11,par=.8):
    """the streets the survey of 1915 shows, and those among houses, but for the line's own"""
    T=cKDTree(P);t=np.gradient(P,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];out=[]
    for n,p,sc in OLD:
        d,i=T.query(p)
        if d.min()>1300 or len(p)<4:continue
        a=np.clip(((p[:,1]-90000)/100).astype(int),0,HS.shape[0]-1);b=np.clip(((p[:,0]-57500)/100).astype(int),0,HS.shape[1]-1)
        q=np.gradient(p,axis=0);q/=np.linalg.norm(q,axis=1)[:,None]+1e-9
        keep=uniform_filter1d(((sc>.25)|(HS[a,b]>4.5)|TUX(p)).astype(float),25,mode='nearest')>.45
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
NEW,LINES,PS=pickle.load(open('/tmp/w/net/st/plan.pkl','rb'));KS=sys.argv[1:] or list(NEW)
def prep(k):
    P=NEW[k]['p'];g=height(P[:,0],P[:,1]);w=shore.water(P[:,0],P[:,1]);z=np.flatnonzero(np.diff(np.r_[0,w.astype(int),0]));br=[]
    for a,b in zip(z[::2],z[1::2]):
        if b-a<3:continue
        a,b=max(1,a-2),min(len(P)-2,b+1);br.append((a*5.,b*5.))
    n=np.arange(len(P));bad=w.copy()
    for a,b in br:bad[max(0,int(a//5)-8):int(b//5)+9]=1
    o=percentile_filter(gf(g,2,mode='nearest'),30,45,mode='nearest');bad|=g>o+1.2   # banks of the freeway and the underpasses of today
    bad|=g<o-1.0;bad[[0,-1]]=0;g=np.interp(n,n[~bad],g[~bad]);y=gf(g,8,mode='nearest')+.15
    for a,b in br:i0,i1=int(a//5)-1,int(b//5)+1;y[i0:i1+1]=np.maximum(y[i0:i1+1],3.4)
    y=gf(y,3,mode='nearest')
    for _ in range(40):
        d=np.diff(y)/5
        if abs(d).max()<STEEP.get(NEW[k]['line'],.1):break
        y=gf(y,2,mode='nearest')
    LN='stk_'+k;os.makedirs(f'/tmp/w/net/{LN}',exist_ok=True);save(LN,P,y,[]);json.dump([],open(f'/tmp/w/net/{LN}/cut.json','w'));at=lambda c,e:e if c is None else float(np.hypot(*(P-cross(*c)).T).argmin()*5);t=TWO.get(NEW[k]['line']);np.savez(f'/tmp/w/net/{LN}/line.npz',S=P,s=np.arange(len(P))*5.,two=at(t[0],0.)+15 if t else 1e9,one=at(t[1],1e8)-15 if t else 0.);np.savez(f'/tmp/w/net/{LN}/prof.npz',y=y,br=np.array(br,float).reshape(-1,2),tun=np.zeros((0,2)));print(k,'bridges',br);import shutil;shutil.copy('/tmp/w/net/st/streams2.pkl',f'/tmp/w/net/{LN}/streams2.pkl');json.dump(dict(base=0,sea=1,cuts=[[k,-1,99999]]),open(f'/tmp/w/net/{LN}/cfg.json','w'));n=len(streets(LN,P));return abs(np.diff(y)/5).max()*100,n
if __name__=='__main__':
    G={k:prep(k) for k in KS};run=[];bad=[]
    def wait(m):
        while len(run)>m:
            k,p=run.pop(0);o=p.communicate()[0]
            if p.returncode:bad.append((k,o[-300:]))
            else:print(k,NEW[k]['line'],'steepest %.1f %% streets %d'%G[k],o.strip().splitlines()[-1][-70:],flush=True)
    for k in KS:run.append((k,subprocess.Popen([sys.executable,'st_prep.py',k],env={**os.environ,'LINE':'stk_'+k,'PYTHONPATH':'/work/net/st:/work/net/eb:/work/net/sf:/work/net','OMP_NUM_THREADS':'1'},stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)));wait(3)
    wait(0);print('BAD',bad)
