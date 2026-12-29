"""Named streets of the federal road file along the No. 40 San Mateo line, on the ride's grid: writes /tmp/w/net/smt/streets.json"""
import pyogrio,json,re,glob
from concurrent.futures import ThreadPoolExecutor
from lp_base import T,OX,OZ
B=(-122.48,37.555,-122.30,37.79);O='/tmp/w/net/smt/'
with ThreadPoolExecutor(5) as ex:D=list(ex.map(lambda f:pyogrio.read_dataframe(f,bbox=B),sorted(glob.glob('/tmp/w/tran/x/*.shp'))))
S={}
for d in D:
    c=[q for q in d.columns if q.lower() in('name','full_street_name','full_stree')][0]
    for s,g in zip(d[c],d.geometry):
        if g is None or not isinstance(s,str):continue
        for l in(g.geoms if hasattr(g,'geoms') else[g]):S.setdefault(s,[]).append([(round(x-OX,1),round(z-OZ,1)) for x,z in(T.transform(*p[:2]) for p in l.coords)])
json.dump(S,open(O+'streets.json','w'));print(len(S))
import numpy as np
for k in S:
    if re.search(r'^(S |N |E |W )?(Mission|5th|Fifth|El Camino|San Mateo Dr|California Dr|3rd Ave|E 3rd|B St|Baldwin|Huntington|Chestnut|Market|San Jose|Old Mission|Rollins|S? ?B St)',k):
        P=np.array([p for l in S[k] for p in l]);print(k,len(P),P.min(0).round().tolist(),P.max(0).round().tolist())
