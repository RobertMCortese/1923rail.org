"""Rail heights and bridges of the lines through Fremont. LINE=fre keeps the Peninsula heights to metre 5200; LINE=nil keeps the bay line's where they share it."""
import os,pickle
from lp_base import *
import shore_fre as shore
from scipy.spatial import cKDTree
g1=gaussian_filter1d;LN=os.environ['LINE'];LW=f'/tmp/w/net/{LN}/';L=np.load(LW+'line.npz');S,s=L['S'],L['s'];n=len(s);t=np.gradient(S,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]
H=np.stack([height(S[:,0]+t[:,1]*o,S[:,1]-t[:,0]*o) for o in(-60,-45,-30,-15,-4,0,4,15,30,45,60)]);c=H[4:7].mean(0);md=np.median(H,0)
mr=g1(shore.marsh(S[:,0],S[:,1]).astype(float),20);md=np.where(mr>.5,1.35,md);y=np.minimum(c,md+1.9)   # today's track stands on taller banks at the freeways
sink=np.clip((S[:,1]-33200)/1500,0,1)*np.clip((41500-S[:,1])/800,0,1) if LN=='fre' else np.zeros(n)   # the ground round Alviso has sunk since: the 1899 sheet gives 8 ft there
y=np.maximum(y,2.95*sink-9*(1-sink));y=np.maximum(y,2.8*mr-9*(1-mr))
R=pickle.load(open(LW+'streams2.pkl','rb'));B=[]
for nm,w,P in R:
    d,_=cKDTree(P).query(S);k=np.flatnonzero(d<9)
    for q in np.split(k,np.flatnonzero(np.diff(k)>14)+1):
        if len(q)==0 or len(q)*5>260:continue
        hw=w*7.6+7;B.append((s[(q[0]+q[-1])//2],nm,hw))
y=median_filter(grey_opening(grey_closing(y,33),25),15);y=g1(y,14,mode='nearest');G=.0095
def grade(y):
    e=G*5;up=y.copy();lo=y.copy()
    for i in range(1,n):up[i]=max(up[i],up[i-1]-e);lo[i]=min(lo[i],lo[i-1]+e)
    for i in range(n-2,-1,-1):up[i]=max(up[i],up[i+1]-e);lo[i]=min(lo[i],lo[i+1]+e)
    return (up+lo)/2
y=g1(grade(y),16,mode='nearest')+.3;br=[[c-h,c+h] for c,_,h in sorted(B)]
if LN=='fre':
    q=np.load('/tmp/w/net/pen/prof.npz');k=1040;y0=q['y'][:k];w=np.clip((s-s[k-1])/500,0,1);w=w*w*(3-2*w);y=np.r_[y0,((y+(y0[-1]-y[k-1])*(1-w)))[k:]];br=[list(v) for v in q['br'] if v[1]<5000]+[v for v in br if v[0]>5000]
else:
    O_='nil' if LN=='hay' else 'fre';q=np.load(f'/tmp/w/net/{O_}/prof.npz');F=np.load(f'/tmp/w/net/{O_}/line.npz')['S'];d,i=cKDTree(F).query(S);k=int(np.flatnonzero(d>3)[0]) if LN!='hay' else 2480;y0=q['y'][i[:k]];w=np.clip((s-s[k-1])/400,0,1);w=w*w*(3-2*w);y=np.r_[y0,((y+(y0[-1]-y[k-1])*(1-w)))[k:]]
gr=np.gradient(y,5);print(LN,'kept to',s[k-1],'grade %',(gr[k:].min()*100).round(2),(gr[k:].max()*100).round(2));print('bridges',[(int(c),nm,int(2*h)) for c,nm,h in sorted(B)],br[:3]);print([(int(a),round(float(b),1),round(float(m),1)) for a,b,m in zip(s[::200],y[::200],md[::200])])
for sg,nm in((1,'cuts'),(-1,'fills')):
    r=np.flatnonzero(np.diff(np.r_[0,(sg*(md-y)>2).astype(int),0]));print(nm,[(int(s[a]),int(s[b-1]),round(float((sg*(md-y))[a:b].max()),1)) for a,b in zip(r[::2],r[1::2])])
np.savez(LW+'prof.npz',y=y,br=np.array(sorted(br)),tun=np.zeros((0,2)))
