"""Heights of the whole map area, USGS 1 arc-second, into dem/dem.npy. Change W,S,E,N here, and DW, DN in drawn.py, together."""
import rasterio,numpy as np
from rasterio.windows import from_bounds
W,S,E,N=-123.2,36.30,-120.80,38.30
r=1/3600;nx,ny=round((E-W)/r),round((N-S)/r);A=np.full((ny,nx),-9999,'f4')
for t in ['n37w122','n38w122','n38w123','n37w123','n39w122','n39w123','n37w121','n38w121','n39w121','n38w124','n39w124']:
    try:d=rasterio.open(f'/vsicurl/https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1/TIFF/current/{t}/USGS_1_{t}.tif')
    except Exception as e:print('no',t);continue
    la,lo=int(t[1:3]),-int(t[4:]);w,e,s,n=max(W,lo),min(E,lo+1),max(S,la-1),min(N,la)
    c0,c1,r0,r1=round((w-W)/r),round((e-W)/r),round((N-n)/r),round((N-s)/r)
    a=d.read(1,window=from_bounds(w,s,e,n,d.transform),out_shape=(r1-r0,c1-c0));A[r0:r1,c0:c1]=a;print(t,a.min(),a.max(),flush=True)
import os;from grid import WORK;os.makedirs(WORK+'/dem',exist_ok=True);np.save(WORK+'/dem/dem.npy',A);print(A.shape,(A<-500).mean())
