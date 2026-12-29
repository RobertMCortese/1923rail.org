import rasterio
from rasterio.merge import merge
b=(-122.47,37.76,-122.08,38.12);ds=[rasterio.open(f'/work/w/dem_n{n}w{w}.tif') for n in(38,39) for w in(122,123)]
import numpy as np
m,t=merge(ds,bounds=b);m=np.where(m<-100,0,m);print(m.shape,ds[0].bounds)
with rasterio.open('/tmp/w/net/vj/dem.tif','w',driver='GTiff',height=m.shape[1],width=m.shape[2],count=1,dtype='float32',crs=ds[0].crs,transform=t,compress='deflate') as o:o.write(m[0].astype('float32'),1)
