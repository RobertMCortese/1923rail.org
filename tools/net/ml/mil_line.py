"""Southern Pacific, San Jose by Milpitas, Warm Springs and Irvington to Niles in 1923: the track is still there (USGS transportation dataset) and lies on the printed one of the 1899 and 1906 sheets."""
import sys,json;sys.path.insert(0,'/work/net')
import numpy as np
from ntd import *
from sar_line import make
def ride(k):
    l=json.load(open(f'/work/ride36/line{k}.json'));return np.c_[np.array(l['x'])+l['dx'],np.array(l['z'])+l['dz']]
M=ride('M1')[125:340][::-1];P=[tuple(q) for q in M[::4]]
P+=[(9342,26388),(9405,26470),(9452,26580),(9480,26700),(9493,26830),(9493,26953),(9476,27050)]
def add(w,cut=None):
    w=w if np.hypot(*(w[0]-P[-1]))<np.hypot(*(w[-1]-P[-1])) else w[::-1];w=w if cut is None else w[cut(w)];print('gap',round(float(np.hypot(*(w[0]-P[-1]))),1));P.extend(tuple(q) for q in w if np.hypot(*(q-P[-1]))>3)
for k in(10220,15466,7512,849,736,12435,1124,11684,13800,10571,1114,16596,13458):add(way(k))
add(way(6240));add(way(12968));add(way(10109));w=way(10261);w=w if w[0][1]<w[-1][1] else w[::-1];add(w[w[:,1]<47090])
P+=[(3742,47117),(3703,47410),(3660,47736),(3602,48160),(3546,48551),(3497,48877)]   # between Irvington and the lagoon the Southern Pacific's own track is gone today: read off the 1953 Niles sheet
w=way(6668);w=w if w[0][1]<w[-1][1] else w[::-1];add(w[w[:,1]>49150]);add(way(16139))
N=ride('N1');j=int(10060/5);P+=[(2245,51768)]+[tuple(q) for q in N[j:j+260:3]]
WPN=[(2731,52300),(2878,51974),(3106,51518),(3334,51094),(3497,50817),(3556,50572),(3569,50181),(3602,49692),(3638,49203),(3677,48649),(3716,48062),(3758,47475),(3775,47117),(3823,46954)]   # the Western Pacific's branch of 1922, from the same sheet
if __name__=='__main__':
    S,u=make(P,'mil')
    from scipy.ndimage import gaussian_filter1d as gf
    A=np.stack([gf(S[:,i],9,mode='nearest') for i in(0,1)],1);S=A;c=np.r_[0,np.cumsum(np.hypot(*np.diff(S,axis=0).T))];u=np.arange(int(c[-1]//5)+1)*5.;S=np.c_[np.interp(u,c,S[:,0]),np.interp(u,c,S[:,1])];np.savez('/tmp/w/net/mil/line.npz',S=S,s=u);json.dump(S.tolist(),open('/tmp/w/net/mil/route.json','w'))
    h=np.unwrap(np.arctan2(*np.gradient(S,axis=0).T));r=1/np.maximum(abs(gf(np.gradient(h,5),2)),1e-6);print('tight',[(int(u[k]),int(r[k])) for k in range(len(u)) if r[k]<350][::6]);print('len',u[-1])
    for n,x,z in(('San Jose',8971,26144),('Niles',1588,52342),('Irvington',3740,47250),('Warm Springs',5750,42330),('Milpitas',7950,37150)):
        d=np.hypot(S[:,0]-x,S[:,1]-z);print(n,int(u[d.argmin()]),round(float(d.min())))
    s0=u[np.hypot(S[:,0]-8971,S[:,1]-26144).argmin()]
    for n,m in(('Ruric',.8),('Wayne',3.4),('Milpitas',6.),('Warm Springs',10.4),('Irvington',13.9),('Overacker',16.1),('WP crossing',17.),('Niles',17.5)):
        k=int((s0+m*1609.34)//5);k=min(k,len(S)-1);print(n,int(u[k]),S[k].round())
