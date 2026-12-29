import pyogrio,json,re,glob
from concurrent.futures import ThreadPoolExecutor
from pyproj import Transformer
T=Transformer.from_crs(4326,32610,always_xy=True)
src=open('pen_osm.py').read();ns={};exec(src[src.index('A={'):src.index('out={}')],ns);A=ns['A']
out={}
for k,(b,n) in A.items():
    rx=re.compile('^(East |West |North |South |E |W |N |S )?('+n.replace(' Avenue',' Ave(nue)?').replace(' Street',' St(reet)?').replace(' Boulevard',' B(ou)?le?va?r?d')+')$',re.I);L=[]
    def go(f):return pyogrio.read_dataframe(f,bbox=(b[1],b[0],b[3],b[2]))
    with ThreadPoolExecutor(5) as ex:D=list(ex.map(go,sorted(glob.glob('/tmp/w/tran/x/*.shp'))))
    nm=set()
    for d in D:
        c=[q for q in d.columns if q.lower() in('name','full_street_name','full_stree')][0]
        for s,g in zip(d[c],d.geometry):
            if g is None or not isinstance(s,str):continue
            nm.add(s)
            if not rx.match(s):continue
            for l in(g.geoms if hasattr(g,'geoms') else[g]):L.append((s,[(x-588676,z-4107097) for x,z in(T.transform(*p[:2]) for p in l.coords)]))
    out[k]=L;print(k,len(L),sorted({q for q,_ in L}));print('  others:',sorted(nm-{q for q,_ in L})[:60])
json.dump(out,open('osm_old.json','w'))
