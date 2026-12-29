"""Grazed grass on the hills behind Decoto and Hayward, after fre_prep (as fre_touch.py for N1)."""
import json,numpy as np
from PIL import Image
R=np.random.default_rng(4)
from scipy.ndimage import uniform_filter,gaussian_filter
for k,y0 in(('I1',46),):
    f=f'/work/ride/plants{k}.png';a=np.array(Image.open(f));h=np.array(Image.open(f'/work/ride/height{k}.png')).astype(np.float32);H=(h[...,0]*256+h[...,1])/50-20
    H=H[::2,::2][:a.shape[0],:a.shape[1]];t=a[...,0]//10;t=t[:H.shape[0],:H.shape[1]];gz,gx=np.gradient(gaussian_filter(H,2),12);sl=np.hypot(gx,gz);gully=uniform_filter(H,17)-H>5
    b=(H>y0)&(sl>.06)&np.isin(t,[1,2,3,4,5,6,7,8,9,10,11,15,17])&~gully;n=gaussian_filter(R.random(H.shape),6);b&=n<np.quantile(n,.93)
    A=a[:H.shape[0],:H.shape[1]];A[b]=[0,4,40];Image.fromarray(a).save(f);print(k,b.sum())
