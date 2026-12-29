"""Peninsular Railway, San Jose - Saratoga - Los Gatos and the Congress Springs branch in 1923: corners read off the 1897/1899, 1919 and 1953 sheets."""
import json,sys,os,numpy as np
from scipy.ndimage import gaussian_filter1d
C1=np.load('/tmp/w/net/cam/line.npz')['S'];k=int(np.hypot(C1[:,0]-9198,C1[:,1]-24652).argmin());A=[tuple(p) for p in C1[:k-14]]
R=A+[(9198,24652),(8692,24300),(8628,24268),(8068,24252),(7620,24246),(6004,24214),(4500,24188),(3300,24180),(2628,24180),(2000,23240),(1880,22780),(1880,22500),(1760,21960),(1660,21800),(1540,21600),(1040,21000),(380,20260),(0,19800),(-124,19645),(-270,19455),(-478,19206),(-690,18944),(-982,18622),(-1263,18349),(-1722,18002),(-1839,17801),(-1949,17666),(-2069,17509),(-2368,17272),(-2624,17046),(-2806,16991),(-2868,16960),
 (-2387,16478),(-1996,16223),(-1724,15985),(-1333,15594),(-1180,15468),(-619,15152),(-372,15064),(-80,15062),(168,15140),(202,15085),(275,14890),(416,14790),(637,14549),(1014,14216),(1261,14060),(1534,13878),(1697,13768),(1568,13384),(1497,13185),(1441,13018)]
B=[(-2868,16960),(-3084,16699),(-3135,16631),(-3356,16563),(-3390,16461),(-3492,16420),(-3628,16403),(-3764,16359),(-3832,16291),(-3917,16247),(-4104,16223),(-4189,16155),(-4257,16138),(-4580,16165)]
def fillet(P,R=24):
    O=[P[0]]
    for a,q,c in zip(P,P[1:],P[2:]):
        u,v=a-q,c-q;lu,lv=np.hypot(*u),np.hypot(*v)
        if min(lu,lv)<7:O.append(q);continue
        u=u/lu;v=v/lv;th=np.arccos(np.clip(u@v,-1,1))
        if np.pi-th<.02:O.append(q);continue
        d=min(R*(1 if np.pi-th>1 else 2 if np.pi-th>.5 else 6)/np.tan(th/2),.45*lu,.45*lv);p,r=q+u*d,q+v*d
        for t in np.linspace(0,1,12):O.append((1-t)**2*p+2*t*(1-t)*q+t*t*r)
    O.append(P[-1]);return np.array(O)
def make(P,name):
    Q=fillet(np.array(P,float));c=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))];g=np.r_[True,np.diff(c)>.01];n=int(c[-1]//5);u=np.arange(n+1)*5.;S=np.c_[np.interp(u,c[g],Q[g,0]),np.interp(u,c[g],Q[g,1])];S=np.c_[gaussian_filter1d(S[:,0],1.2,mode='nearest'),gaussian_filter1d(S[:,1],1.2,mode='nearest')]
    h=np.unwrap(np.arctan2(*np.gradient(S,axis=0).T));kk=abs(np.gradient(h,5));print(name,'len',u[-1],'min radius',1/kk.max());os.makedirs(f'/tmp/w/net/{name}/vec',exist_ok=True)
    np.savez(f'/tmp/w/net/{name}/line.npz',S=S,s=u);json.dump(S.tolist(),open(f'/tmp/w/net/{name}/route.json','w'));return S,u
if __name__=='__main__':
    S,u=make(R,'sar');W,v=make(B,'con')
    for nm,x,z in [('Delmas corner',9198,24652),('Creek',8620,24270),('Meridian Rd',6004,24214),('Meridian Corners',2628,24180),('Payne',1880,22500),('Hamilton',1540,21600),('Gubserville',1040,21000),('Cox',-270,19455),('SP cutoff Congress Jn',-690,18944),('Fruitvale',-1263,18349),('Saratoga',-2868,16960),('Fruitvale south/Glen Una',-1180,15468),('Bonnie Brae?',-372,15064),('Austin',180,14950),('Los Gatos',1441,13018)]:
        d=np.hypot(S[:,0]-x,S[:,1]-z);print(nm,int(u[d.argmin()]),round(d.min()))
