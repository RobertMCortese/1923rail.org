"""Height of the rails along the loop and the places that need a bridge."""
from lp_base import *
import pickle
from scipy.spatial import cKDTree
L=np.load('/tmp/w/loop/line.npz');S,s=L['S'],L['s'];n=len(s)
# ground beside the track: lowest of the middle values across 60 m, so later banks count for less
t=np.gradient(S,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];N=np.c_[t[:,1],-t[:,0]];H=np.stack([height(S[:,0]+N[:,0]*o,S[:,1]+N[:,1]*o) for o in(-45,-30,-15,0,15,30,45)]);h0=height(*S.T);g=np.median(H,0)
R=pickle.load(open('/tmp/w/loop/streams2.pkl','rb'));B=[]
for nm,w,P in R:
    d,i=cKDTree(P).query(S);k=0
    c=np.flatnonzero(d<9)
    for q in np.split(c,np.flatnonzero(np.diff(c)>14)+1):
        if len(q)==0 or len(q)*5>260:continue
        a,b=q[0],q[-1];hw=w*7.6+8;B.append((s[(a+b)//2],nm,hw+(b-a)*2.5))
y=g.copy()
for c,nm,hw in B:
    k=(s>c-hw-25)&(s<c+hw+25);a,b=np.flatnonzero(k)[[0,-1]];y[k]=np.interp(s[k],[s[a],s[b]],[np.median(g[max(0,a-12):a+1]),np.median(g[b:b+13])])
hill=np.interp(s,[-2000,14500,15500,16500,41000,42000,1e6],[1,1,1,1,1,0,0])
cl=grey_closing(y,size=53);op=grey_opening(cl,size=41);y=np.where(hill>0,op,median_filter(grey_opening(grey_closing(y,21),25),15))
y=gaussian_filter1d(y,16,mode='nearest')
def grade(y,G=.0125):
    e=G*5;up=y.copy();lo=y.copy()
    for i in range(1,n):up[i]=max(up[i],up[i-1]-e);lo[i]=min(lo[i],lo[i-1]+e)
    for i in range(n-2,-1,-1):up[i]=max(up[i],up[i+1]-e);lo[i]=min(lo[i],lo[i+1]+e)
    return (up+lo)/2
y=gaussian_filter1d(grade(y),14,mode='nearest')+.45
L1,L2=(json.load(open(f'ride/{f}')) for f in('line.json','line2.json'))
a=np.array(L2['y'])[-321:];y1=y.copy();y1[:321]=a;w=np.clip((s-0)/500,0,1);w=w*w*(3-2*w);y=np.where(s<=0,y1,a[-1]*(1-w)+y*w) if 1 else y
b=np.array(L1['y'])[:len(s)-np.searchsorted(s,128480)];k0=np.searchsorted(s,128480);w=np.clip((128480-s)/500,0,1);w=w*w*(3-2*w);y[:k0]=(b[0]*(1-w)+y*w)[:k0];y[k0:k0+len(b)]=b
ht=h0;gr=np.gradient(y,5);print('grade %',(gr.min()*100).round(2),(gr.max()*100).round(2),'start',y[320:324].round(2),'end',y[k0-2:k0+2].round(2))
low=(y-ht>4.2)&(hill>0);r=np.flatnonzero(np.diff(np.r_[0,low.astype(int),0]));br=[[s[p]-6,s[min(q,n-1)]+6] for p,q in zip(r[::2],r[1::2]) if (q-p)*5>=20]
br+=[[c-hw,c+hw] for c,nm,hw in B];br.sort();m=[]
for v in br:
    if m and v[0]<m[-1][1]+20:m[-1][1]=max(m[-1][1],v[1])
    else:m.append(list(v))
m=[v for v in m if v[0]>-60 and v[1]<128400]
print('crossings',[(int(c),nm) for c,nm,h in B]);print('bridges',[(int(a),int(b),round(float((y-ht)[(s>=a)&(s<=b)].max()),1)) for a,b in m]);d=ht-y;print('cut max',d.max().round(1),'at',s[d.argmax()],'fill outside bridges',np.where([any(a-5<=v<=b+5 for a,b in m) for v in s],0,-d).max().round(1))
q=[(int(v),round(float(x),1)) for v,x in zip(s[::200],y[::200])];print(q)
np.savez('/tmp/w/loop/prof.npz',y=y,br=np.array(m))
