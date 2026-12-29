"""Shade trees in Stockton's parks, burial grounds and the State Hospital's grounds: python3 st_parks.py"""
import json,numpy as np
from PIL import Image
from matplotlib.path import Path
G=json.load(open('/tmp/w/net/st/places.json'));D=dict(hospital=(50,14,46),sanjoaquin=(50,13,50),rural=(50,15,60),oakpark=(50,17,85),courthouse=(50,9,60),square=(50,10,60),israel=(50,10,40))
for i in range(1,9):
    f=f'/work/ridew/plantsSK{i}.png';m=json.load(open(f'/tmp/w/net/partSK{i}.json'));a=np.array(Image.open(f));z,x=np.mgrid[0:a.shape[0],0:a.shape[1]];P=np.c_[x.ravel()*12+m['dx'],z.ravel()*12+m['dz']]
    for k,v in G.items():a[Path(v).contains_points(P).reshape(a.shape[:2])]=D[k]
    Image.fromarray(a).save(f,compress_level=9)
