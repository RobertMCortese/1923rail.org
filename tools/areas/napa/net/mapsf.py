"""The corner map for San Francisco: the survey sheets of 1915 (and Tamalpais, west of 122 1/2 degrees) on the ride's grid. usage: mapsf.py OUT"""
import sys,numpy as np
import lpmap as L
from PIL import Image
U=L.U
import os
for k,f,b in(('tm','Tamalpais_1897.pdf',(-122.75,37.75,-122.5,38)),):
    p=[q for q in os.listdir(U) if q.startswith('Tamalpais') or q.startswith('Mt_Tam') or q.startswith('Mount_Tam')]
    if p:L.SH[k]=(U+p[0],b)
# the Tamalpais sheet crashes the reader inside this program, so its page and its georeference (tm.json) are read beforehand
from pyproj import CRS,Transformer
Image.MAX_IMAGE_PIXELS=None
L._c['tm']=(np.asarray(Image.open(U+'Tamalpais_1897_300.png').convert('RGB')),[22.04861111111374,0,0,22.04861111111351,-12971.76332484903,4177537.735848936],Transformer.from_crs(CRS.from_proj4('+proj=longlat +ellps=clrk66 +no_defs'),CRS.from_proj4('+proj=poly +lat_0=0 +lon_0=-122.625 +ellps=clrk66 +units=m'),always_xy=True),1425.78,'PH')
if os.environ.get("ONLY"):L.SH={k:v for k,v in L.SH.items() if k in os.environ["ONLY"].split(",")}
x0,z1,W,H,S=-47200,79400,17600,13600,10
A=L.warp(x0,x0+W,z1-H,z1,S,300);A=A.copy();g=(A==235).all(-1);
for r in range(A.shape[0]): # the hair of a gap between the two sheets
    c=np.where(g[r,:400])[0]
    if len(c) and len(c)<60:A[r,c]=A[r,np.where(c-c[0]<len(c)/2,c[0]-3,c[-1]+3)]
A[(A==235).all(-1)]=(239,226,189);Image.fromarray(A).resize((1408,1088),Image.LANCZOS).save(sys.argv[1],quality=76);print(A.shape)
