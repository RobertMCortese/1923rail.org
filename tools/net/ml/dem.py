import rasterio,numpy as np
from rasterio.windows import from_bounds
u='/vsicurl/https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/13/TIFF/current/n38w122/USGS_13_n38w122.tif'
with rasterio.open(u) as d:
    w=from_bounds(-121.999,37.22,-121.73,37.70,d.transform).round_offsets().round_lengths();a=d.read(1,window=w);t=d.window_transform(w);print(a.shape,a.min(),a.max(),d.nodata)
    p=d.profile;p.update(height=a.shape[0],width=a.shape[1],transform=t,compress='deflate',driver='GTiff',tiled=False);[p.pop(k,None) for k in('blockxsize','blockysize')]
a=np.where(a<-100,0,a)
with rasterio.open('/tmp/w/net/mil/dem.tif','w',**p) as o:o.write(a,1)
