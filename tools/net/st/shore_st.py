"""Stockton's channel, McLeod's Lake and the Mormon Channel as the survey sheet of 1913 shows them."""
import sys;sys.path.insert(0,'/work/net');sys.path.insert(1,'/work/net/sf')
import numpy as np
from shore import inside
W=np.load('/tmp/w/net/st/water.npy')
def water(X,Z):
    c=((np.asarray(X)-57500)/2).astype(int);r=((100000-np.asarray(Z))/2).astype(int);k=(c>=0)&(r>=0)&(c<W.shape[1])&(r<W.shape[0]);return W[np.clip(r,0,W.shape[0]-1),np.clip(c,0,W.shape[1]-1)]&k
def marsh(X,Z):return np.zeros(np.shape(X),bool)
# the arms end at El Dorado Street
import json as _j
_e=[l for n in('N el Dorado St','El Dorado St') for l in _j.load(open('/tmp/w/net/st/streets.json')).get(n,[])]
for l in _e:
    for a,b in zip(l,l[1:]):
        for t in np.linspace(0,1,max(2,int(np.hypot(a[0]-b[0],a[1]-b[1])//4))):
            x,z=a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t
            if 94800<z<95700:r,c=int((100000-z)/2),int((x-57500)/2);W[r-8:r+9,c-8:c+90]=0
