"""Shade trees in Stockton's parks, burial grounds and the State Hospital's grounds: python3 sac_parks.py"""
import json,numpy as np
from PIL import Image
from matplotlib.path import Path
G=json.load(open('/tmp/w/net/sac/places.json'));D=dict(capitol=(50,60,62),plaza=(50,45,50),fremont=(50,45,48),winn=(50,45,48),marshall=(50,45,48),square=(50,45,48),southside=(50,40,38),mckinley=(50,45,45),oakpark=(50,45,55),landpark=(50,18,30),citycem=(50,45,45),josephcem=(50,35,30),helvetia=(50,35,35),eastlawn=(50,30,35),fort=(50,40,40),fair=(120,2,30))
for i in range(1,14):
    f=f'/work/ridew/plantsSC{i}.png';m=json.load(open(f'/tmp/w/net/partSC{i}.json'));a=np.array(Image.open(f));z,x=np.mgrid[0:a.shape[0],0:a.shape[1]];P=np.c_[x.ravel()*12+m['dx'],z.ravel()*12+m['dz']]
    for k,v in G.items():a[Path(v).contains_points(P).reshape(a.shape[:2])]=D[k]
    Image.fromarray(a).save(f,compress_level=9)
