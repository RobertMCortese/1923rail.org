import rasterio,numpy as np
from rasterio.merge import merge
u='/vsicurl/https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/13/TIFF/current/{0}/USGS_13_{0}.tif'
ds=[rasterio.open(u.format(t)) for t in('n38w122','n37w122','n38w123','n37w123')]
a,t=merge(ds,bounds=(-122.14,36.75,-121.38,37.46))
print(a.shape,a.min(),a.max())
a=np.where(a<-100,0,a)
with rasterio.open('/tmp/w/loop/dem.tif','w',driver='GTiff',height=a.shape[1],width=a.shape[2],count=1,dtype='float32',crs=ds[0].crs,transform=t) as o:o.write(a[0].astype('float32'),1)
