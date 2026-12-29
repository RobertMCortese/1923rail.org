"""Height of the rails along the loop and the places that need a bridge."""
import os;LW='/tmp/w/net/'+os.environ['LINE']+'/'
from lp_base import *
import pickle
from scipy.spatial import cKDTree
L=np.load(LW+'line.npz');S,s=L['S'],L['s'];n=len(s)
# ground beside the track: lowest of the middle values across 60 m, so later banks count for less
t=np.gradient(S,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];N=np.c_[t[:,1],-t[:,0]];lo_=S.min(0)-900;hi_=S.max(0)+900;Xg,Zg=np.meshgrid(np.arange(lo_[0],hi_[0],6.),np.arange(lo_[1],hi_[1],6.));CG=clean(height(Xg,Zg),6.)   # freeway banks and cuts taken out first
for _ in range(2):CG=np.maximum(CG,gaussian_filter(np.minimum(grey_closing(gaussian_filter(CG,1),size=(31,31)),CG+20),4)-1.6)   # and freeways dug below the old ground filled in
def smp(x,z):return map_coordinates(CG,[(z-lo_[1])/6,(x-lo_[0])/6],order=1,mode='nearest')
H=np.stack([smp(S[:,0]+N[:,0]*o,S[:,1]+N[:,1]*o) for o in(-45,-30,-15,0,15,30,45)]);h0=smp(*S.T);g=np.median(H,0)
if os.environ['LINE']=='con':h0=height(*S.T);g=median_filter(np.stack([height(S[:,0]+N[:,0]*o,S[:,1]+N[:,1]*o) for o in(-4,0,4)]).mean(0),9)   # the canyon road still runs where it did
R=pickle.load(open(LW+'streams2.pkl' if os.path.exists(LW+'streams2.pkl') else '/tmp/w/loop/streams2.pkl','rb'));B=[]
for nm,w,P in R:
    d,i=cKDTree(P).query(S);k=0
    c=np.flatnonzero(d<9)
    for q in np.split(c,np.flatnonzero(np.diff(c)>14)+1):
        if len(q)==0 or len(q)*5>260:continue
        a,b=q[0],q[-1];hw=w*7.6+8;B.append((s[(a+b)//2],nm,hw+(b-a)*2.5))
y=g.copy()
for c,nm,hw in B:
    k=(s>c-hw-25)&(s<c+hw+25);a,b=np.flatnonzero(k)[[0,-1]];y[k]=np.interp(s[k],[s[a],s[b]],[np.median(g[max(0,a-12):a+1]),np.median(g[b:b+13])])
hill=np.zeros(n);G=float(os.environ.get('GRADE','.045'))   # street cars climb far steeper streets than steam trains
y=median_filter(grey_opening(grey_closing(y,17),17),11);y=gaussian_filter1d(y,9,mode='nearest')
def grade(y):
    e=G*5;up=y.copy();lo=y.copy()
    for i in range(1,n):up[i]=max(up[i],up[i-1]-e);lo[i]=min(lo[i],lo[i-1]+e)
    for i in range(n-2,-1,-1):up[i]=max(up[i],up[i+1]-e);lo[i]=min(lo[i],lo[i+1]+e)
    return (up+lo)/2
y=gaussian_filter1d(grade(y),8,mode='nearest')+.3
if os.environ['LINE']=='uni':   # the pile viaduct along Twin Lakes beach
    f=np.clip(np.minimum(s-5560,6215-s)/70,0,1);y=y+2.3*f*f*(3-2*f);B.append((5890.,'Twin Lakes viaduct',290.))
ht=h0;gr=np.gradient(y,5);print('grade %',(gr.min()*100).round(2),(gr.max()*100).round(2))
low=(y-ht>4.2)&(hill>0);r=np.flatnonzero(np.diff(np.r_[0,low.astype(int),0]));br=[[s[p]-6,s[min(q,n-1)]+6] for p,q in zip(r[::2],r[1::2]) if (q-p)*5>=20]
br+=[[c-hw,c+hw] for c,nm,hw in B];br.sort();m=[]
for v in br:
    if m and v[0]<m[-1][1]+20:m[-1][1]=max(m[-1][1],v[1])
    else:m.append(list(v))

print('crossings',[(int(c),nm) for c,nm,h in B]);print('bridges',[(int(a),int(b),round(float((y-ht)[(s>=a)&(s<=b)].max()),1)) for a,b in m]);d=ht-y;w_=-d.copy();w_[[any(a-5<=v<=b+5 for a,b in m) for v in s]]=0;print('worst fill at',s[w_.argmax()]) if 0 else None;print('cut max',d.max().round(1),'at',s[d.argmax()],'fill outside bridges',np.where([any(a-5<=v<=b+5 for a,b in m) for v in s],0,-d).max().round(1))
q=[(int(v),round(float(x),1)) for v,x in zip(s[::200],y[::200])];print(q)
np.savez(LW+'prof.npz',y=y,br=np.array(m))

w_=-d;w_[np.array([any(a-15<=v<=b+15 for a,b in m) for v in s])]=0
for thr in(1.5,):
    r=np.flatnonzero(np.diff(np.r_[0,(w_>thr).astype(int),0]));print('fills',[(int(s[a]),int(s[b-1]),round(float(w_[a:b].max()),1)) for a,b in zip(r[::2],r[1::2])]);r=np.flatnonzero(np.diff(np.r_[0,(-w_>thr).astype(int),0]));print('cuts',[(int(s[a]),int(s[b-1]),round(float(-w_[a:b].min()),1)) for a,b in zip(r[::2],r[1::2])])
