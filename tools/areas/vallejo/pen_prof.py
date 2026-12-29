"""Rail heights of the Peninsula line, its bridges and five tunnels. The San Jose stretch keeps the heights it already has."""
from lp_base import *
import pickle
from scipy.spatial import cKDTree
g1=gaussian_filter1d
LW='/tmp/w/net/pen/';L=np.load(LW+'line.npz');S,s=L['S'],L['s'];n=len(s);t=np.gradient(S,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]
TUN=[('No. 5',63820,64166),('No. 4',68365,69425),('No. 3',70460,71190),('No. 2',72870,73200),('No. 1',73610,74165)]
H=np.stack([height(S[:,0]+t[:,1]*o,S[:,1]-t[:,0]*o) for o in(-60,-45,-30,-15,-4,0,4,15,30,45,60)]);c=H[4:7].mean(0);md=np.median(H,0)
y=c.copy();raised=(s>36300)&(s<45300)|(s>57300)&(s<59300);y=np.where(raised,np.minimum(c,md+.3),y)   # San Carlos, Belmont and San Bruno: lifted onto banks since the 1990s
bay=(s>62700)&(s<66600);y=np.where(bay,4.1,y)   # the 1907 bank along the water, now buried
for _,a,b in TUN:
    k=(s>a-25)&(s<b+25);i=np.flatnonzero(k);y[k]=np.interp(s[k],[s[i[0]],s[i[-1]]],[np.median(y[i[0]-14:i[0]]),np.median(y[i[-1]+1:i[-1]+15])])
R=pickle.load(open(LW+'streams2.pkl','rb'));B=[]
for nm,w,P in R:
    d,_=cKDTree(P).query(S);k=np.flatnonzero(d<9)
    for q in np.split(k,np.flatnonzero(np.diff(k)>14)+1):
        if len(q)==0 or len(q)*5>260:continue
        a,b=q[0],q[-1];hw=w*7.6+7;B.append((s[(a+b)//2],nm,hw))
y=median_filter(grey_opening(grey_closing(y,33),25),15);y=g1(y,14,mode='nearest');G=.0105
def grade(y):
    e=G*5;up=y.copy();lo=y.copy()
    for i in range(1,n):up[i]=max(up[i],up[i-1]-e);lo[i]=min(lo[i],lo[i-1]+e)
    for i in range(n-2,-1,-1):up[i]=max(up[i],up[i+1]-e);lo[i]=min(lo[i],lo[i+1]+e)
    return (up+lo)/2
y=g1(grade(y),16,mode='nearest')+.3;y=np.where(s>60000,np.maximum(y,3.4),y)
m1=np.load('/tmp/w/net/spm/prof.npz');k=len(m1['y'])-6;y0=m1['y'][:k];w=np.clip((s-s[k-1])/500,0,1);w=w*w*(3-2*w);y=np.where(s<=s[k-1],np.r_[y0,np.zeros(n-k)],(y+(y0[-1]-y[k-1])*(1-w)))
inT=np.zeros(n,bool)
for _,a,b in TUN:inT|=(s>=a)&(s<=b)
gr=np.gradient(y,5);d=np.where(inT,0,md-y);print('grade %',(gr[k:].min()*100).round(2),(gr[k:].max()*100).round(2));br=[list(v) for v in m1['br']]+[[c-h,c+h] for c,_,h in sorted(B) if c>4000];br.sort()
print('bridges',[(int(c),nm) for c,nm,h in sorted(B)]);print([(int(a),round(float(b),1)) for a,b in zip(s[k-1::200],y[k-1::200])])
for sg,nm in((1,'cuts'),(-1,'fills')):
    r=np.flatnonzero(np.diff(np.r_[0,(sg*d>1.6).astype(int),0]));print(nm,[(int(s[a]),int(s[b-1]),round(float((sg*d)[a:b].max()),1)) for a,b in zip(r[::2],r[1::2])])
print('hill over tunnels',[(nm,round(float((c-y)[(s>=a)&(s<=b)].max()),1),[round(float((c-y)[np.searchsorted(s,v)]),1) for v in(a-15,a,a+15,b-15,b,b+15)]) for nm,a,b in TUN])
np.savez(LW+'prof.npz',y=y,br=np.array(br),tun=np.array([[a,b] for _,a,b in TUN],float))
