"""Southern Pacific, Santa Cruz to Davenport in 1923: the track is still there, from the USGS transportation data; the first metres are the ride's main line through the depot."""
import sys,json
from ntd import *
from sar_line import make
z=json.load(open('/work/ride/line3.json'));M=np.c_[np.array(z['x'])+z['dx'],np.array(z['z'])+z['dz']];i=z['stations'][0][1]//5
a=way(14481);i=int(i);P=[tuple(q) for q in M[i-40:i+140] if q[1]>-15640][::6]
def add(w):
    global P
    w=w if np.hypot(*(w[0]-P[-1]))<np.hypot(*(w[-1]-P[-1])) else w[::-1]
    P+=[tuple(q) for q in w if np.hypot(*(q-P[-1]))>3]
for k in(14481,9192,4262,152,8489,15617,1231,801):add(way(k))
if __name__=='__main__':
    print(a.round().tolist());S,u=make(P,'dvr')
    h=np.unwrap(np.arctan2(*np.gradient(S,axis=0).T));r=1/np.maximum(abs(np.gradient(h,5)),1e-6);print([(int(u[k]),int(r[k])) for k in range(0,len(u)) if r[k]<150][::6])
    for n,x,zz in(('depot',-2296,-15183),('Davenport town?',-17653,-10212)):d=np.hypot(S[:,0]-x,S[:,1]-zz);print(n,u[d.argmin()],d.min())
