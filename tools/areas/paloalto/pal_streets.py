"""Named streets of the federal road file round Palo Alto and Stanford, on the ride's grid: writes /tmp/w/net/pal/streets.json"""
import pyogrio,json,glob
from concurrent.futures import ThreadPoolExecutor
from lp_base import T,OX,OZ
B=(-122.19,37.405,-122.11,37.475)
with ThreadPoolExecutor(5) as ex:D=list(ex.map(lambda f:pyogrio.read_dataframe(f,bbox=B),sorted(glob.glob('/tmp/w/tran/x/*.shp'))))
S={}
for d in D:
    c=[q for q in d.columns if q.lower() in('name','full_street_name','full_stree')][0]
    for s,g in zip(d[c],d.geometry):
        if g is None or not isinstance(s,str):continue
        for l in(g.geoms if hasattr(g,'geoms') else[g]):S.setdefault(s,[]).append([(round(x-OX,1),round(z-OZ,1)) for x,z in(T.transform(*p[:2]) for p in l.coords)])
json.dump(S,open('/tmp/w/net/pal/streets.json','w'));print(sorted(S))
