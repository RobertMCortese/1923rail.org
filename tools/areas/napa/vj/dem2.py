# python3 dem2.py OUT lon0 lat0 lon1 lat1 : federal 10 m heights, two sheets joined when needed
import sys,rasterio,numpy as np
from rasterio.merge import merge
from rasterio.windows import from_bounds
from rasterio.io import MemoryFile
O=sys.argv[1];a,b,c,d=map(float,sys.argv[2:6]);import math
S=[]
for w in range(math.floor(-c)+0,math.ceil(-a)+1):
    for n in range(math.floor(b)+1,math.ceil(d)+1):
        if -w>=c or -w+1<=a or n-1>=d or n<=b:continue
        S.append(f'n{n:02d}w{w:03d}')
print(S);ds=[rasterio.open(f'/vsicurl/https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/13/TIFF/current/{s}/USGS_13_{s}.tif') for s in S]
m,t=merge(ds,bounds=(a,b,c,d));m=np.where(m<-100,0,m)
with rasterio.open(O,'w',driver='GTiff',height=m.shape[1],width=m.shape[2],count=1,dtype='float32',crs=ds[0].crs,transform=t,compress='deflate') as o:o.write(m[0].astype('float32'),1)
print(m.shape,m.min(),m.max())
