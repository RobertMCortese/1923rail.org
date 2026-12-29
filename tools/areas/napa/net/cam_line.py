"""Peninsular Railway, San Jose - Campbell - Los Gatos in 1923: corners read off the 1899 and 1919 sheets and the 1925 street map."""
import json,numpy as np
from scipy.ndimage import gaussian_filter1d
b=lambda *p:[(9008+.9*x,25636-.9*y) for x,y in p];v2=lambda *p:[(7500+1.9*x,24300-1.9*y) for x,y in p];v3=lambda *p:[(3700+2.1*x,20700-2.1*y) for x,y in p]
sp=json.load(open('/work/ride/line10.json'));SP=np.c_[np.array(sp['x'])+sp['dx'],np.array(sp['z'])+sp['dz']];t=np.gradient(SP,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];E=SP-np.c_[t[:,1],-t[:,0]]*9.5
rail=[tuple(p) for p in E[(E[:,1]<20060)&(E[:,1]>19160)&(E[:,0]>4000)&(E[:,0]<5300)][::12]]
P=[(9150,26085),(9164,26052)]+b((245,285),(435,178+0) )[:0]
# Market Street from the depot to the plaza, round its west side, then San Carlos, Delmas, Willow
P+=b((360,-170),(657,335),(686,400),(720,500),(835,690),(695,783),(575,855),(497,905),(378,980),(290,1035),(200,1090),(305,1265),(405,1440),(471,1547),(470,1800))
P+=v2((1008,160),(1003,400),(996,660),(880,745),(660,883),(485,985),(230,1130),(205,1147),(100,1150))
P+=[(7712,20940),(6016,20933),(6031,20090),(5108,20076)]+rail+v3((395,770),(389,900),(394,1025),(410,1072),(440,1100),(490,1092),(570,1078),(975,1050),(890,1175),(830,1265),(735,1400))
P+=[(4900,17210),(4595,16814),(4175,16184),(3965,16004),(3686,15644),(3605,15365),(3455,15014),(3305,14570),(3155,14150),(3080,13880),(2990,13730),(2870,13520),(2645,13280),(2420,13010),(2300,12835),(2000,12890),(1685,12851),(1610,12905),(1546,12940.6)]
P=np.array(P,float)
def fillet(P,R=24):
    O=[P[0]]
    for a,q,c in zip(P,P[1:],P[2:]):
        u,v=a-q,c-q;lu,lv=np.hypot(*u),np.hypot(*v);u/=lu;v/=lv;th=np.arccos(np.clip(u@v,-1,1))
        if np.pi-th<.02:O.append(q);continue
        d=min(R*(1 if np.pi-th>.6 else 4)/np.tan(th/2),.45*lu,.45*lv);p,r=q+u*d,q+v*d
        for k in np.linspace(0,1,12):O.append((1-k)**2*p+2*k*(1-k)*q+k*k*r)
    O.append(P[-1]);return np.array(O)
Q=fillet(P);c=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))];g=np.r_[True,np.diff(c)>.01];n=int(c[-1]//5);u=np.arange(n+1)*5.;S=np.c_[np.interp(u,c[g],Q[g,0]),np.interp(u,c[g],Q[g,1])];S=np.c_[gaussian_filter1d(S[:,0],1.2,mode='nearest'),gaussian_filter1d(S[:,1],1.2,mode='nearest')]
h=np.unwrap(np.arctan2(*np.gradient(S,axis=0).T));k=abs(np.gradient(h,5));print('len',u[-1],'min radius',1/k.max())
np.savez('/tmp/w/net/cam/line.npz',S=S,s=u);json.dump(S.tolist(),open('/tmp/w/net/cam/route.json','w'))
for nm,x,z in [('Electric depot',9640,25330),('Delmas',9190,24655),('Willow Glen Lincoln',8754,22622),('Meridian',7690,22100),('Hamilton Meridian',7712,20940),('Hamilton Bascom',6016,20933),('Campbell',5080,20020),('Camden',5716,18491),('Shannon',3155,14150),('Los Gatos',1546,12940)]:
    d=np.hypot(S[:,0]-x,S[:,1]-z);print(nm,int(u[d.argmin()]),round(d.min()))
