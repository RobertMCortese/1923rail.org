"""Makes the landscapes of msr_plan.pkl: python3 msr_build.py [N01 N02 ...]; files go straight into the ride. Four at a time."""
from sf_lib import *;from lp_base import height
from msr_routes import STEEP
import pickle,sys,subprocess,shore
from scipy.ndimage import gaussian_filter1d as gf
NEW,LINES,PS=pickle.load(open('/tmp/w/net/msr_plan.pkl','rb'));KS=sys.argv[1:] or list(NEW)
def prep(k):
    P=NEW[k]['p'];g=height(P[:,0],P[:,1]);w=shore.water(P[:,0],P[:,1]);g=np.where(w,np.maximum(g,2.6),np.maximum(g,1.6));y=gf(g,6 if NEW[k]['line'] not in STEEP else 3.5,mode='nearest')+.15
    for _ in range(40):
        d=np.diff(y)/5
        if abs(d).max()<STEEP.get(NEW[k]['line'],.135):break
        y=gf(y,2,mode='nearest')
    LN='n_'+k;os.makedirs(f'/tmp/w/net/{LN}',exist_ok=True);save(LN,P,y,[]);json.dump(dict(base=0,sea=1,cuts=[[k,-1,99999]]),open(f'/tmp/w/net/{LN}/cfg.json','w'));n=len(streets(LN,P));return abs(np.diff(y)/5).max()*100,n
if __name__=='__main__':
    G={k:prep(k) for k in KS};run=[];bad=[]
    def wait(m):
        while len(run)>m:
            k,p=run.pop(0);o=p.communicate()[0]
            if p.returncode:bad.append((k,o[-300:]))
            else:print(k,NEW[k]['line'],'steepest %.1f %% streets %d'%G[k],o.strip().splitlines()[-1][-70:],flush=True)
    for k in KS:run.append((k,subprocess.Popen([sys.executable,'sf_prep.py',k],env={**os.environ,'LINE':'n_'+k,'OMP_NUM_THREADS':'1'},stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)));wait(3)
    wait(0);print('BAD',bad)
