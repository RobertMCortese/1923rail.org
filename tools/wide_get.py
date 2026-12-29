import rasterio,numpy as np
from rasterio.windows import from_bounds
from rasterio.transform import from_origin
from concurrent.futures import ThreadPoolExecutor
u='/vsicurl/https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1/TIFF/current/{0}/USGS_1_{0}.tif'
def g(t):
    try:
        d=rasterio.open(u.format(t));a=d.read(1,out_shape=(450,450),resampling=rasterio.enums.Resampling.average);return t,a,tuple(d.bounds),d.overviews(1)
    except Exception as e:return t,None,str(e)[:200],0
with ThreadPoolExecutor(6) as p:R=list(p.map(g,['n37w122','n38w122','n38w123','n37w123','n37w121','n38w121']))
for t,a,b,o in R:
    print(t,b,o,None if a is None else (a.min(),a.max()))
    if a is not None:np.savez(f'/tmp/w/wide/{t}.npz',a=a,b=np.array(b))
