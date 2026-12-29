"""Rails and bridges, San Jose to Alum Rock Park: streets lie on the ground, the canyon shelf was measured on the 2020 lidar survey."""
import os
from lp_base import *
LW='/tmp/w/net/sjs/';L=np.load(LW+'line.npz');S,s=L['S'],L['s'];n=len(s);t=np.gradient(S,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]
g=np.median(np.stack([height(S[:,0]+t[:,1]*o,S[:,1]-t[:,0]*o) for o in(-9,-4,0,4,9)]),0)
B=[(2012,2052),(6345,6385),(11785,11859),(12009,12069),(12283,12321),(12417,12475),(12497,12563),(13150,13230)]
AN=[(14900,32232,90.6),(15035,32300,95.4),(15120,32314,98.3),(15190,32308,100.7),(15345,32310,105.5),(15440,32371,109.0),(15500,32345,111.0),(15640,32282,115.8),(15775,32212,120.0),(15830,32188,120.6),(15905,32146,121.6),(16000,32132,125.6),(16100,32132,129.0),(16200,32141,132.8),(16300,32172,136.6),(16400,32201,139.4),(16480,32208,141.4),(16565,32216,142.4),(16652,32262,142.9),(16692,32388,144.3),(16752,32480,146.6),(16792,32489,147.8),(16900,32479,150.0),(17000,32466,152.9),(17100,32436,155.0),(17200,32430,157.0),(17300,32434,159.4),(17400,32438,160.4),(17500,32456,162.0),(17610,32462,164.0)]
y=g.copy();y=np.where(s<10900,gaussian_filter(np.minimum(grey_closing(gaussian_filter(y,1),size=31),y+6),4),y)
for a,b in B:k=(s>a-14)&(s<b+14);p=np.flatnonzero(k)[[0,-1]];y[k]=np.interp(s[k],s[p],[np.median(g[max(0,p[0]-8):p[0]+1]),np.median(g[p[1]:p[1]+9])])
y=gaussian_filter1d(median_filter(y,25),12,mode='nearest')
u=np.array([s[np.hypot(S[:,0]-x,S[:,1]-z).argmin()] for x,z,_ in AN]);a=np.interp(s,u,[q[2] for q in AN]);w=np.clip((s-(u[0]-260))/260,0,1);y=y*(1-w)+a*w;G=.040*5
up=y.copy();lo=y.copy()
for i in range(1,n):up[i]=max(up[i],up[i-1]-G);lo[i]=min(lo[i],lo[i-1]+G)
for i in range(n-2,-1,-1):up[i]=max(up[i],up[i+1]-G);lo[i]=min(lo[i],lo[i+1]+G)
y=gaussian_filter1d((up+lo)/2,9,mode='nearest')+.35;gr=np.gradient(y,5);print('grade %',(gr.min()*100).round(2),(gr.max()*100).round(2),'ends',y[0],y[-1])
d=y-g;inB=np.array([any(a-6<=v<=b+6 for a,b in B) for v in s]);r=lambda q:[(int(s[a]),int(s[b-1]),round(float(d[a:b][abs(d[a:b]).argmax()]),1)) for a,b in zip(*[iter(np.flatnonzero(np.diff(np.r_[0,q.astype(int),0])))]*2)]
print('fill',r((d>1.6)&~inB));print('cut',r((d<-1.6)&~inB));print('bridges',[(a,b,round(float(d[(s>=a)&(s<=b)].max()),1)) for a,b in B]);print([(int(s[i]),round(float(y[i]),1)) for i in range(0,n,100)]);np.savez(LW+'prof.npz',y=y,br=np.array(B,float))
