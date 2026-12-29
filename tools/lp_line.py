"""Final track of the loop, Santa Cruz to Los Gatos, in part 1 metres; 5 m steps, continuous with both ends of the mountain line."""
import json,numpy as np
from scipy.ndimage import gaussian_filter1d
d=np.load('/tmp/w/loop/track.npz');P=d['P']
L1=json.load(open('ride/line.json'));L2=json.load(open('ride/line2.json'))
A=np.c_[np.array(L2['x'])+L2['dx'],np.array(L2['z'])+L2['dz']];B=np.c_[L1['x'],L1['z']]
print('end of mountain line',A[-1],'heading',A[-1]-A[-10],'station',L2['stations'][-1],len(A)*5)
print('OHM start',P[:6].round());print('OHM end',P[-6:].round(),'part1 start',B[0],B[4]-B[0])
c=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]
for a in range(0,len(P)):
    if 112000<c[a]<118500:print(a,int(c[a]),P[a].round().tolist())
print('-----')
Q=[tuple(p) for j,p in enumerate(P[1:553],1) if j not in(284,285,286,287)]
# joined through San Jose by a single curve from the depot yard to the Los Gatos line (trains really used the wye at College Park)
p0=np.array([8440.,25827.]);a=np.array([-.857,-.515]);b=np.array([.052,-1.]);b/=np.linalg.norm(b);Tn=320
s0=p0-a*Tn;s1=p0+b*Tn;t=np.linspace(0,1,40)[:,None];arc=(1-t)**2*s0+2*t*(1-t)*p0+t**2*s1
Q+= [tuple(v) for v in arc]
k=[j for j in range(566,len(P)) if P[j][1]<s1[1]-20];rest=[tuple(P[j]) for j in k if j not in(569,570)][:-1]
Q+=rest;Q=np.array(Q)
Q=np.r_[A[-321:-1],Q[1:],B[1:321]]
c=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))];g=np.r_[True,np.diff(c)>.01];Q=Q[g];c=c[g];n=int(c[-1]//5);u=np.arange(n+1)*5.
R=np.c_[np.interp(u,c,Q[:,0]),np.interp(u,c,Q[:,1])];S=np.c_[gaussian_filter1d(R[:,0],6,mode='nearest'),gaussian_filter1d(R[:,1],6,mode='nearest')]
n_=len(R);wt=np.clip(np.minimum(np.arange(n_)-300,n_-1-300-np.arange(n_))/30,0,1)[:,None];S=R*(1-wt)+S*wt   # the ends already are smooth
hd=np.unwrap(np.arctan2(*np.gradient(S,axis=0).T));kk=abs(np.gradient(gaussian_filter1d(hd,2),5));w=np.argsort(-kk)[:400]
print('len',u[-1],'min radius',1/kk.max(),'tight at km',sorted(set(np.round((u[w]-1600)/1000,1).tolist())),'moved',np.hypot(*(S-R).T).max())
# s: distance from the end of the mountain line; negative is the shared stretch
sA=u-(320*5);np.savez('/tmp/w/loop/line.npz',S=S,s=sA);print('Los Gatos start at',sA[-1]-1600)
if __name__=='__main__':
    for cut in ([0,32.6,63.9,84,112.6,129.5],[0,17,32.6,48,63.9,84,100,112.6,129.5]):
        for x,y in zip(cut,cut[1:]):
            m=(sA>=x*1000-1500)&(sA<=y*1000+1500);l,h=S[m].min(0),S[m].max(0);e=h-l+2800;print(x,y,'km x km',(e/1000).round(1),'cells M',round(e.prod()/36e6,1))
from scipy.signal import find_peaks
k2=abs(np.gradient(hd,5));pk,_=find_peaks(k2,height=1/170,distance=20);print('tight spots (m, radius):',[(int(sA[j]),int(1/k2[j])) for j in pk])
