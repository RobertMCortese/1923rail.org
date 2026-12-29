"""Named streets of the federal road file from Hayward to downtown Oakland, on the ride's grid: /tmp/w/net/hwd/streets.json"""
import pyogrio,json,glob,os,re
from concurrent.futures import ThreadPoolExecutor
from lp_base import T,OX,OZ
B=(-122.30,37.655,-122.06,37.83);O='/tmp/w/net/hwd/';os.makedirs(O,exist_ok=True)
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
    if re.search(r'Mission Blvd|E 14th|International|E 12th|^12th St|^14th St|1st Ave|Lake Merritt|Broadway$|^Washington St|14th Ave|Lewelling|Estudillo|Davis St|105th',k):
        P=np.array([p for l in S[k] for p in l]);print(k,len(P),P.min(0).round().tolist(),P.max(0).round().tolist())
