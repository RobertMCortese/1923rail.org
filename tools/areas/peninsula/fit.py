"""Finds how far each old sheet sits off the railway: slides the track over the ink."""
import sys
from lpmap import *
import lpmap
lpmap.OFF.clear()
from scipy.ndimage import gaussian_filter,map_coordinates
L=np.load('/tmp/w/net/pen/line.npz');Sx,s=L['S'],L['s'];S=5.
for k,a,b in(('sj',3400,10400),('pa',10800,19500),('pa',19500,28500),('pa',28500,37600),('sm',37700,43000),('sm',43000,49000),('sm',50500,58000),('sm',58000,62300),('sm',64300,68000),('sm',68000,72200),('sf',72700,76200)):
    P=Sx[(s>=a)&(s<=b)][::2];x0,z0=P.min(0)-400;x1,z1=P.max(0)+400;D=255-warp(x0,x1,z0,z1,S,200).max(2).astype(float);D=gaussian_filter(D,.8)-gaussian_filter(D,5);best=[]
    for dx in range(-260,261,10):
        for dz in range(-260,261,10):
            v=map_coordinates(D,[(z1-(P[:,1]-dz))/S-.5,(P[:,0]-dx-x0)/S-.5],order=1).mean();best.append((v,dx,dz))
    best.sort(reverse=True);print(k,a,b,[(round(v),x,z) for v,x,z in best[:1]+best[5:30:6]])
