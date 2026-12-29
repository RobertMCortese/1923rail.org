"""Street names and lines for the rest of San Francisco, from the federal road file, and the city's rails from the federal rail file: /tmp/w/net/kin/{streets,rails}.json"""
import pyogrio,json,re,glob,os,numpy as np
from concurrent.futures import ThreadPoolExecutor
from lp_base import T,OX,OZ
B=(-122.5165,37.700,-122.375,37.812);O='/tmp/w/net/kin/';os.makedirs(O,exist_ok=True)
with ThreadPoolExecutor(4) as ex:D=list(ex.map(lambda f:pyogrio.read_dataframe(f,bbox=B),sorted(glob.glob('/tmp/w/tran/x/*RoadSeg*.shp'))))
S={}
for d in D:
    c=[q for q in d.columns if q.lower() in('name','full_street_name','full_stree')][0]
    for s,g in zip(d[c],d.geometry):
        if g is None or not isinstance(s,str):continue
        k=re.sub(r"^O.?Farrell","O'Farrell",re.sub(r' (Street|St|Avenue|Ave)$','',s),flags=re.I)
        for l in(g.geoms if hasattr(g,'geoms') else[g]):S.setdefault(k,[]).append([(x-OX,z-OZ) for x,z in(T.transform(*p[:2]) for p in l.coords)])
json.dump(S,open(O+'streets.json','w'));print(len(S))
print(sorted(k for k in S if re.search('Market|West Portal|Twin|Junipero|Ocean|Church|Castro|Taraval|Ulloa|Vicente|Wawona|46th|47th|48th|Portola|30th|Brighton|Miramar|Eureka',k)))
