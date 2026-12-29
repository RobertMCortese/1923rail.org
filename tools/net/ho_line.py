"""Southern Pacific, Gilroy to Hollister and Tres Pinos in 1923: the ride's main line to Carnadero, today's track to Hollister, then the old grade beside the Airline Highway, read off the 1923 sheet and the elevation data."""
import json,numpy as np
from ntd import *
from sar_line import make
z=json.load(open('/work/ride/line6.json'));M=np.c_[np.array(z['x'])+z['dx'],np.array(z['z'])+z['dz']]
st={q[0]:q[1] for q in z['stations']};a=int(st['Gilroy']//5);W1=way(10132)
if W1[0][1]<W1[-1][1]:W1=W1[::-1]
j=int(np.hypot(*(M-W1[0]).T).argmin());P=[tuple(q) for q in M[j:a+45][::-1][::6]]
def add(w):
    w=w if np.hypot(*(w[0]-P[-1]))<np.hypot(*(w[-1]-P[-1])) else w[::-1];print('gap',round(float(np.hypot(*(w[0]-P[-1]))),1))
    P.extend(tuple(q) for q in w if np.hypot(*(q-P[-1]))>3)
for k in(10132,5605,11353,7543,15010,9257,2279,11579):add(way(k))
Q=np.array([(54825,-28900),(55050,-29212),(55300,-29712),(55562,-30200),(55725,-30362),(56000,-30587),(56500,-30950),(56800,-31150),(57050,-31300),(57275,-31362),(57800,-31475),(58125,-31530),(58375,-31625),(58600,-31812),(58900,-32100),(59300,-32550),(59775,-33100),(60200,-33425),(60500,-33585),(60610,-33645),(60720,-33740),(60770,-33840),(60800,-33970),(60860,-34065),(60950,-34110),(61230,-34255),(61380,-34335)],float)
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d
c=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))];u=np.arange(0,c[-1],10);C=np.c_[PchipInterpolator(c,Q[:,0])(u),PchipInterpolator(c,Q[:,1])(u)];C=gaussian_filter1d(C,4,axis=0,mode='nearest')
t=np.gradient(C,axis=0);t/=np.hypot(*t.T)[:,None];w=np.clip((C[:,0]-56500)/300,0,1); w=w+np.clip((C[:,0]-60850)/200,0,1)*.6;C=C+np.c_[t[:,1],-t[:,0]]*(13*w)[:,None]
P+=[tuple(q) for q in C]
if __name__=='__main__':
    S,u=make(P,'hor');h=np.unwrap(np.arctan2(*np.gradient(S,axis=0).T));r=1/np.maximum(abs(np.gradient(h,5)),1e-6);print('tight',[(int(u[k]),int(r[k])) for k in range(len(u)) if r[k]<200][::4])
    from ntd import T,OX,OZ
    at=lambda x,zz:(int(u[np.hypot(S[:,0]-x,S[:,1]-zz).argmin()]),round(float(np.hypot(S[:,0]-x,S[:,1]-zz).min())))
    X,Z=T.transform(-121.39938,36.85148);print('Gilroy',at(*M[a]),'Carnadero',at(*W1[0]),'Hollister depot',at(X-OX,Z-OZ));g=at(*M[a])[0]
    for n,m in dict(Carnadero=83.2,Plantel=83.9,Sawyer=85,Fep=85.9,Hudner=90.3,Duri=93.7,Hollister=94.9,Agate=98.7,TresPinos=101.1).items():print(n,round(g+(m-80.7)*1609.34))
    for n,x,zz in(('Plantel',42350,-14900),('Sawyer',43300,-16300),('Fep',44300,-17250),('Hudner',49250,-22150),('Duri',53150,-26000)):print(n,at(x,zz))
