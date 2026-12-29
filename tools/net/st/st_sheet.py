"""The survey sheet of 1913 (USGS Stockton, 1:31680) on the ride's grid, 3 m a dot: /tmp/w/net/st/sheet.npy, and its open water: water.npy"""
import os,sys;sys.path.insert(0,'/work/net');os.environ['LINE']='liv'
import numpy as np
from scipy.ndimage import binary_closing,binary_opening,label,gaussian_filter
from PIL import Image
X0,X1,Z0,Z1,G=57500,67500,90000,100000,2.
if __name__=='__main__':
    import lpmap;lpmap.SH={'st':lpmap.SH['st']}
    a=np.asarray(lpmap.warp(X0,X1,Z0,Z1,G))[...,:3];np.save('/tmp/w/net/st/sheet.npy',a);f=a.astype(float);b=(f[...,2]-f[...,0]>28)&(f[...,2]>90)
    m=binary_opening(binary_closing(b,np.ones((7,7))),np.ones((9,9)));L,n=label(m);c=np.bincount(L.ravel());c[0]=0;k=np.argsort(-c)[:8]
    for i in k:
        r,q=np.where(L==i);print(i,c[i]*4,'x',X0+q.min()*2,X0+q.max()*2,'z',Z1-r.max()*2,Z1-r.min()*2)
    np.save('/tmp/w/net/st/lab.npy',L.astype(np.int32));o=a.copy();o[np.isin(L,k)]=(0,60,255);Image.fromarray(o[::3,::3]).save('/tmp/w/stk/sh.png')
