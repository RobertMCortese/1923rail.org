"""Southern Pacific, Niles by Sunol, Pleasanton and Livermore in 1923. Niles Canyon: the track of the Niles Canyon Railway (USGS transportation dataset). Sunol to Livermore: OpenHistoricalMap's line, which lies on the printed one of the 1906 and 1953 sheets.
First metre is 700 m west of Niles, on the track from Hayward."""
import sys,json;sys.path.insert(0,'/work/net')
import numpy as np
from ntd import *
from sar_line import make
def ride(k):
    l=json.load(open(f'/work/ride36/line{k}.json'));return np.c_[np.array(l['x'])+l['dx'],np.array(l['z'])+l['dz']]
P=[tuple(q) for q in ride('I1')[:200:4][::-1]]
def add(w,cut=None):
    w=w if np.hypot(*(w[0]-P[-1]))<np.hypot(*(w[-1]-P[-1])) else w[::-1];w=w if cut is None else w[cut(w)];print('gap',round(float(np.hypot(*(w[0]-P[-1]))),1));P.extend(tuple(q) for q in w if np.hypot(*(q-P[-1]))>3)
for k in(5640,9910,14277,11994,2137,10572,6959,13437,2625,16065):add(way(k))
w=way(2597);add(w[w[:,1]<57800] if w[0][1]<w[-1][1] else w[::-1][w[::-1][:,1]<57800])
Q=np.load('/tmp/w/net/liv/approx.npy');s=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))];i=np.flatnonzero((Q[:,1]>57880)&(s>13000));add(Q[i[0]:np.flatnonzero(Q[:,0]>22600)[0]+1])
if __name__=='__main__':
    S,u=make(P,'liv')
    from scipy.ndimage import gaussian_filter1d as gf
    A=np.stack([gf(S[:,i],7,mode='nearest') for i in(0,1)],1);S=A;c=np.r_[0,np.cumsum(np.hypot(*np.diff(S,axis=0).T))];u=np.arange(int(c[-1]//5)+1)*5.;S=np.c_[np.interp(u,c,S[:,0]),np.interp(u,c,S[:,1])];np.savez('/tmp/w/net/liv/line.npz',S=S,s=u);json.dump(S.tolist(),open('/tmp/w/net/liv/route.json','w'))
    h=np.unwrap(np.arctan2(*np.gradient(S,axis=0).T));r=1/np.maximum(abs(gf(np.gradient(h,5),2)),1e-6);print('tight',[(int(u[k]),int(r[k])) for k in range(len(u)) if r[k]<250][::6]);print('len',u[-1])
    s0=u[np.hypot(S[:,0]-1588,S[:,1]-52342).argmin()]
    for n,m in(('Niles',29.2),('Merienda',30.6),('Dresser',30.78),('Farwell bridge',31.56),('Farwell',31.7),('Brightside',33.5),('Estates Creek',33.6),('Sinbad',35.6),('Sunol tt',36.6),('Laguna bridge',36.9),('Bonita',37.2),('Verona',38.4),('Pleasanton',40.9),('Radum',42.),('Eliot',43.),('Livermore',46.9)):
        k=min(int((s0+(m-29.2)*1609.34)//5),len(S)-1);print(n,int(u[k]),S[k].round(),end='; ')
    for n,x,z in(('Sunol',9500,54350),('Verona',10040,57950),('Pleasanton',10560,61600),('Livermore',19660,64200),('Farwell map',4300,54600),('Brightside map',6300,54700)):
        d=np.hypot(S[:,0]-x,S[:,1]-z);print('\n',n,int(u[d.argmin()]),round(float(d.min())))
