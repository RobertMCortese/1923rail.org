"""Today's natural plant cover near the line, from CDFW ds3021 (San Mateo) and ds3116 (Santa Clara), in 3 km boxes along the track."""
import numpy as np,json,urllib.request,urllib.parse,os
from concurrent.futures import ThreadPoolExecutor
L=np.load('/tmp/w/net/'+os.environ['LINE']+'/line.npz');P=L['S']+(588676,4107097);D='/tmp/w/loop/veg/';B=set()
for p in P[::20]:
    for a in(-1500,0,1500):
        for b in(-1500,0,1500):B.add((int((p[0]+a)//3000),int((p[1]+b)//3000)))
def q(ds,b,o,f):
    fn=f'{D}g{ds}_{b[0]}_{b[1]}_{o}.json'
    if not os.path.exists(fn):
        d=urllib.parse.urlencode(dict(geometry=json.dumps(dict(xmin=b[0]*3000,ymin=b[1]*3000,xmax=b[0]*3000+3000,ymax=b[1]*3000+3000,spatialReference=dict(wkid=26910))),geometryType='esriGeometryEnvelope',where='1=1',outSR=26910,outFields=f,resultOffset=o,resultRecordCount=1000,maxAllowableOffset=8,orderByFields='OBJECTID',geometryPrecision=0,f='json')).encode()
        for k in range(3):
            try:j=json.load(urllib.request.urlopen(f'https://services2.arcgis.com/Uq9r85Potqm3MfRV/ArcGIS/rest/services/biosds{ds}_fpu/FeatureServer/0/query',d,timeout=50));assert 'features' in j;break
            except Exception as e:j=None
        if j is None:return print('failed',fn)
        for x in j['features']:
            a=x['attributes']
            if ds==3021:x['attributes']=dict(MAP_CLASS=a['MapClass'] or '',ABS_COVER=a['ABS_COVER_17'],STAND_HT_MN=a['STAND_HT_MN_17'])
        json.dump(j,open(fn,'w'))
    else:j=json.load(open(fn))
    return len(j['features'])
def box(k):
    ds,b=k;o=0;f='MapClass,ABS_COVER_17,STAND_HT_MN_17' if ds==3021 else 'MAP_CLASS,ABS_COVER,STAND_HT_MN'
    while True:
        n=q(ds,b,o,f)
        if not n or n<1000:return
        o+=1000
with ThreadPoolExecutor(10) as ex:list(ex.map(box,[(ds,b) for ds in(3021,3116) for b in sorted(B)]))
import glob,collections
c=collections.Counter();n=0
for f in glob.glob(D+'g*.json'):
    for x in json.load(open(f))['features']:c[x['attributes']['MAP_CLASS']]+=1
print(len(B),sum(c.values()));print(c.most_common(60))
