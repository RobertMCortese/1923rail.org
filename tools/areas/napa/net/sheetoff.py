"""finds the shift of a survey sheet that puts its printed railway on the true track: tries shifts, scoring dark pixels under the line"""
import sys,numpy as np,json,lpmap
from scipy.ndimage import gaussian_filter,map_coordinates
def run(k,L,a,b):
    S=np.load(f'/tmp/w/net/{L}/line.npz')['S'][a//5:b//5]
    lpmap.OFF[k]=(0,0);x0,z0=S.min(0)-400;x1,z1=S.max(0)+400;A=lpmap.warp(x0,x1,z0,z1,3.)[...,:3].astype(int);D=(A.max(2)<120).astype(float);D=gaussian_filter(D,1.2)
    best=[]
    for dx in range(-60,260,10):
        for dz in range(-60,300,10):
            # sheet drawn at p-off appears shifted: with offset o the pixel at P shows content of P-o
            q=S-(dx,dz);v=map_coordinates(D,[(z1-q[:,1])/3.,(q[:,0]-x0)/3.],order=1).mean();best.append((v,dx,dz))
    best.sort(reverse=True);print(k,L,a,b,[(round(v,3),x,z) for v,x,z in best[:5]])
import sys
for k,L,a,b in eval(sys.argv[1]):run(k,L,a,b)
