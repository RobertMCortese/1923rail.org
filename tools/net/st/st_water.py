"""Open water of 1913 off the sheet: channel, McLeod's Lake, Mormon Channel and Slough. /tmp/w/net/st/water.npy (2 m, first row north)"""
import numpy as np
from scipy.ndimage import *
from PIL import Image
a=np.load('/tmp/w/net/st/sheet.npy').astype(float);d=a[...,2]-a[...,0];w=(a.max(-1)>105).astype(float);s=gaussian_filter(d*w,2.5)/(gaussian_filter(w,2.5)+.02)
m=(s>-42)&(gaussian_filter(w,2.5)>.25);m=binary_opening(m,np.ones((5,5)));m=binary_closing(m,np.ones((9,9)));L,n=label(m);c=np.bincount(L.ravel());c[0]=0;k=np.argsort(-c)[:9]
for i in k:
    r,q=np.where(L==i);print(i,c[i]*4,'x',57500+q.min()*2,57500+q.max()*2,'z',100000-r.max()*2,100000-r.min()*2)
K=[L[int((100000-z)/2),int((x-57500)/2)] for x,z in((60000,94930),(61700,94120),(62600,94045),(60640,94060))]
W=np.isin(L,[k_ for k_ in np.unique(L[1900:3400,900:3400]) if 0<k_ and 20000<c[k_]*4<400000 and k_ in set(np.unique(L[2300:2900,1000:2500]))]);W=binary_fill_holes(binary_closing(W,np.ones((15,15)),iterations=2));l,n=label(W);W&=~np.isin(l,[i for i in range(1,n+1) if (l==i).sum()*4<30000]);np.save('/tmp/w/net/st/water.npy',W);print(W.sum()*4)
o=a.copy();o[W]=(255,0,255);Image.fromarray(o.astype(np.uint8)[1900:3700,900:3700][::2,::2]).save('/tmp/w/stk/sh2.png')
