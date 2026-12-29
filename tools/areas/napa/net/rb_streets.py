"""Named streets of the federal road file from Hayward to downtown Oakland, on the ride's grid: /tmp/w/net/hwd/streets.json"""
import pyogrio,json,glob,os,re
from concurrent.futures import ThreadPoolExecutor
from lp_base import T,OX,OZ
B=(-122.345,37.70,-122.12,37.835);O='/tmp/w/net/rb/';os.makedirs(O,exist_ok=True)
with ThreadPoolExecutor(4) as ex:D=list(ex.map(lambda f:pyogrio.read_dataframe(f,bbox=B),sorted(glob.glob('/tmp/w/tran/x/*.shp'))))
S={}
for d in D:
    c=[q for q in d.columns if q.lower() in('name','full_street_name','full_stree')][0]
    for s,g in zip(d[c],d.geometry):
        if g is None or not isinstance(s,str):continue
        for l in(g.geoms if hasattr(g,'geoms') else[g]):S.setdefault(s,[]).append([(round(x-OX,1),round(z-OZ,1)) for x,z in(T.transform(*p[:2]) for p in l.coords)])
json.dump(S,open(O+'streets.json','w'));print(len(S))
import numpy as np
for k in S:
    if re.search(r'^7th St|Bancroft Ave|^E 12th|Ygnacio|Bond St|San Leandro St|Camden|Dutton|^5th St|Seminary Ave|Havenscourt|Foothill Blvd|Fallon|Broadway$|Fruitvale Ave|Pine St|Mandela|Adeline St',k):
        P=np.array([p for l in S[k] for p in l]);print(k,len(P),P.min(0).round().tolist(),P.max(0).round().tolist())
