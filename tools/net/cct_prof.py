"""Rails and bridges, Stockton to Sacramento. The federal heights beside the line, with today's freeway ramps and underpasses taken out."""
from lp_base import *
LW='/tmp/w/net/cct/';L=np.load(LW+'line.npz');S,s=L['S'],L['s'];T_=np.gradient(S,axis=0);T_/=np.linalg.norm(T_,axis=1)[:,None];S0,s0=S,s;G0=np.median(np.stack([height(S[:,0]+T_[:,1]*o,S[:,1]-T_[:,0]*o) for o in(-6,-3,0,3,6)]),0);M_=s<99000;s=s0[M_];n=len(s);g=G0[M_].copy()
gb=G0[~M_];yb=gaussian_filter1d(median_filter(gb,41,mode='nearest'),14,mode='nearest')+.12   # the branch into Lodi
FLAT=[(4870,4960),(5035,5130),(6700,6870),(27900,28200),(35880,36060),(55270,55300),(76250,76600),(82600,82900),(84500,84640)]   # canal levees, freeways, ramps
for a,b in FLAT:
    k=(s>=a)&(s<=b);p=np.flatnonzero(k)[[0,-1]];g[k]=np.interp(s[k],s[p],[np.median(g[max(0,p[0]-10):p[0]+1]),np.median(g[p[1]:p[1]+11])])
B=eval(os.environ['BR']);y=g.copy()
for a,b in B:k=(s>a-14)&(s<b+14);p=np.flatnonzero(k)[[0,-1]];y[k]=np.interp(s[k],s[p],[np.median(g[max(0,p[0]-8):p[0]+1]),np.median(g[p[1]:p[1]+9])])
y=median_filter(y,31);y=gaussian_filter1d(y,10,mode='nearest');G=.015*5;up=y.copy();lo=y.copy()
for i in range(1,n):up[i]=max(up[i],up[i-1]-G);lo[i]=min(lo[i],lo[i-1]+G)
for i in range(n-2,-1,-1):up[i]=max(up[i],up[i+1]-G);lo[i]=min(lo[i],lo[i+1]+G)
y=gaussian_filter1d((up+lo)/2,12,mode='nearest');town=np.clip((2600-s)/200,0,1)+np.clip((s-78000)/300,0,1)
y+=.45*(1-town)+.12*town
for a,b in((24050,24190),(34620,35010),(55100,56100)):   # the river bottoms are crossed on banks and trestles, not down in them
    k=(s>a-600)&(s<b+600);h=max(np.interp(a-600,s,y),np.interp(b+600,s,y));q=np.interp(s[k],[a-600,a-60,b+60,b+600],[np.interp(a-600,s,y),np.interp(a-600,s,y)*.5+h*.5,np.interp(b+600,s,y)*.5+h*.5,np.interp(b+600,s,y)]);y[k]=np.maximum(y[k],q)
y=gaussian_filter1d(y,8,mode='nearest');d=y-g
print('off the ground',[(int(s[i]),round(float(d[i]),1)) for i in range(0,n,1) if abs(d[i])>1.6][::8]);yb+=(y[np.argmin(np.hypot(*(S0[M_]-S0[~M_][0]).T))]-yb[0])*np.clip(1-np.arange(len(yb))/120,0,1);y=np.r_[y,yb];np.savez(LW+'prof.npz',y=y,br=np.array(B,float).reshape(-1,2),tun=np.zeros((0,2)));print(abs(np.diff(y)).max()/5,y.min(),y.max())
