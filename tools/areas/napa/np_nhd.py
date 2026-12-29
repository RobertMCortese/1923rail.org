"""Creeks near the line from the federal hydrography (USGS NHD, flowlines). -> nhd.pkl: name, ftype, points in ride metres, length"""
import json,urllib.request,urllib.parse,pickle,numpy as np
from concurrent.futures import ThreadPoolExecutor
from pyproj import Transformer
T=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True);OX,OZ=map(round,T.transform(-122.002,37.106));S=np.load('/tmp/w/net/np/line.npz')['S'];B=set()
for x,z in S[::60]:
    for a in(-900,900):
        for b in(-900,900):B.add((int((x+a)//4000),int((z+b)//4000)))
def get(c):
    a=T.transform(c[0]*4000+OX,c[1]*4000+OZ,direction='INVERSE');b=T.transform(c[0]*4000+4000+OX,c[1]*4000+4000+OZ,direction='INVERSE');O=[]
    q=dict(where='1=1',geometry=f'{a[0]},{a[1]},{b[0]},{b[1]}',geometryType='esriGeometryEnvelope',inSR=4326,outSR=4326,spatialRel='esriSpatialRelIntersects',outFields='gnis_name,ftype,objectid',f='geojson',resultRecordCount=2000)
    for _ in range(3):
        try:return json.load(urllib.request.urlopen('https://hydro.nationalmap.gov/arcgis/rest/services/nhd/MapServer/6/query?'+urllib.parse.urlencode(q),timeout=50)).get('features',[])
        except Exception as e:x=e
    print(c,x);return []
D={}
with ThreadPoolExecutor(6) as ex:
    for F in ex.map(get,sorted(B)):
        for f in F:
            p=f['properties'];g=f['geometry'];p={k.lower():v for k,v in p.items()}
            for k,l in enumerate([g['coordinates']] if g['type']=='LineString' else g['coordinates']):
                l=np.array(l)[:,:2];x,z=T.transform(l[:,0],l[:,1]);P=np.c_[x,z]-(OX,OZ);D[p['objectid'],k]=(p['gnis_name'] or '',int(p['ftype']),P,float(np.hypot(*np.diff(P,axis=0).T).sum()))
pickle.dump(list(D.values()),open('/tmp/w/net/np/nhd.pkl','wb'));print(len(B),len(D));import collections;print(collections.Counter(v[0] for v in D.values()).most_common(50))
