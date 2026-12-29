"""Rail heights of the shore line, its bridges and two tunnels. Between Sixteenth Street and Shellmound the heights are those of the Key System landscapes already in the ride; the Key trains pass under at 1740 m."""
from lp_base import *
import pickle,json
from scipy.spatial import cKDTree
g1=gaussian_filter1d
LW='/tmp/w/net/vj/';L=np.load(LW+'line.npz');S,s=L['S'],L['s'];n=len(s);t=np.gradient(S,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]
TUN=[('No. 1',34170,34365),('No. 2',35872,35988)]
c=np.stack([height(S[:,0]+t[:,1]*o,S[:,1]-t[:,0]*o) for o in(-4,0,4)]).mean(0);H=np.stack([height(S[:,0]+t[:,1]*o,S[:,1]-t[:,0]*o) for o in(-60,-45,-30,-15,0,15,30,45,60)]);md=np.median(H,0);y=c.copy()
for _,a,b in TUN:
    k=(s>a-45)&(s<b+45);i=np.flatnonzero(k);y[k]=np.interp(s[k],[s[i[0]],s[i[-1]]],[np.median(y[i[0]-14:i[0]]),np.median(y[i[-1]+1:i[-1]+15])])
R=pickle.load(open(LW+'streams2.pkl','rb'));B=[]
for nm,w,P in R:
    d,_=cKDTree(P).query(S);k=np.flatnonzero(d<9)
    for q in np.split(k,np.flatnonzero(np.diff(k)>14)+1):
        if len(q)==0 or len(q)*5>260:continue
        a,b=q[0],q[-1];B.append((s[(a+b)//2],nm,w*7.6+7))
y=median_filter(grey_opening(grey_closing(y,33),25),15);y=g1(y,14,mode='nearest');G=.007
y=np.maximum(y,3.3)
for a,v in():pass
kx=np.array([0,300,900,1100,1295,1585,1765,2230,2500,2800,3100]);ky=np.array([3.0,3.1,3.2,4.0,5.3,7.9,8.3,5.0,4.6,4.4,4.2]);w=np.clip((3100-s)/250,0,1);y=y*(1-w)+np.interp(s,kx,ky)*w
hi=np.isin(s,s[(s>15360)&(s<15425)]);y=np.where((s>15000)&(s<15800),np.maximum(y,11.7),y)
def grade(y):
    e=G*5;up=y.copy();lo=y.copy()
    for i in range(1,n):up[i]=max(up[i],up[i-1]-e);lo[i]=min(lo[i],lo[i-1]+e)
    for i in range(n-2,-1,-1):up[i]=max(up[i],up[i+1]-e);lo[i]=min(lo[i],lo[i+1]+e)
    return (up+lo)/2
y0=y;y=grade(y);y=np.where(s<3000,g1(y0,10),y);y=g1(y,16,mode='nearest')+np.where(s>3000,.2,0);y=np.maximum(y,np.where(s>3000,3.3,2.9))
B+= [(1741.,'Key Route subway',9.),(15392.,'Macdonald Avenue subway',12.)]
gr=np.gradient(y,5);print('grade %',(gr.min()*100).round(2),(gr.max()*100).round(2));br=sorted([c-h,c+h] for c,_,h in B)
print('bridges',[(int(c),nm) for c,nm,h in sorted(B)]);print([(int(a),round(float(b),1),round(float(q),1)) for a,b,q in zip(s[::100],y[::100],c[::100])])
np.savez(LW+'prof.npz',y=y,br=np.array(br),tun=np.array([[a,b] for _,a,b in TUN],float));json.dump([(float(c),nm) for c,nm,h in sorted(B)],open(LW+'bridges.json','w'))
