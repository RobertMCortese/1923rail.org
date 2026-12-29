import sys;sys.path.insert(0,'/work')
from lpmap import *;import rasterio
from scipy.ndimage import gaussian_filter
ds=rasterio.open('/tmp/w/loop/dem.tif');dem=ds.read(1)
S=6
def go(n,x,z,R=900):
    A=warp(x-R,x+R,z-R,z+R,S).astype(int);b=((A[...,2]-A[...,0]>25)&(A[...,2]>90)).astype(float)
    X,Z=np.meshgrid(np.arange(x-R-600,x+R+600,S)+3,np.arange(z+R+600,z-R-600,-S)-3);lo,la=T.transform(X+OX,Z+OZ,direction='INVERSE');c,r=(~ds.transform)*(lo,la)
    H=map_coordinates(dem,[r-.5,c-.5],order=1);D=gaussian_filter(H,14)-gaussian_filter(H,2);D=np.clip(D,-1,3)
    best=[]
    for dx in range(-60,61):
        for dz in range(-60,61):
            q=D[100-dz:100-dz+b.shape[0],100+dx:100+dx+b.shape[1]];best.append(((q*b).sum()/max(b.sum(),1),dx*S,dz*S))
    best.sort(reverse=True);print(n,int(b.sum()),[tuple(np.round(v,2)) for v in best[:1]],'at0',round(float((D[100:100+b.shape[0],100:100+b.shape[1]]*b).sum()/max(b.sum(),1)),2))
P=[('coyoteSE',18600,17000),('coyoteEd',17000,18200),('coy3',12300,24000),('coy4',11200,25800),('guad1',9700,23500),('guad2',9200,24800),('guadN',8300,26500),('lgcr1',8600,24500),('lgcr2',7900,23700),('lg3',6500,22300),('lg4',5000,20500),('guadS',10100,21500),('guadS2',10600,20000),('sanTomas',2900,21700)]
for p in P:go(*p)
