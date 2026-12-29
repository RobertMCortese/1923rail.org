"""Today's streets around Richmond from the USGS transportation data, on the ride's grid: /tmp/w/net/st/streets.json"""
import shapefile,struct,numpy as np,json,sys
from pyproj import Transformer
from concurrent.futures import ProcessPoolExecutor
T=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True);OX,OZ=588676,4107097
B=(-121.36,37.90,-121.21,38.02)
def one(n):
    r=shapefile.Reader(f'/tmp/w/tran/Trans_RoadSegment_{n}',encodingErrors='replace')
    F=[f[0] for f in r.fields[1:]];nm=[f for f in F if f.lower()in('name','full_stree')];o=[]
    d=open(f'/tmp/w/tran/Trans_RoadSegment_{n}.shp','rb').read();x=np.frombuffer(open(f'/tmp/w/tran/Trans_RoadSegment_{n}.shx','rb').read()[100:],'>i4').reshape(-1,2)[:,0]*2
    a=np.frombuffer(d,np.uint8);ix=x[:,None]+12+np.arange(32);bb=a[ix].copy().view('<f8').reshape(-1,4);k=np.flatnonzero((bb[:,0]>B[0])&(bb[:,2]<B[2])&(bb[:,1]>B[1])&(bb[:,3]<B[3]))
    for i in k:
        s=r.shape(int(i));p=np.array(s.points);X,Z=T.transform(p[:,0],p[:,1]);q=np.c_[np.array(X)-OX,np.array(Z)-OZ].round(1).tolist();o.append((str(r.record(int(i),fields=nm)[0] or '').strip(),q))
    return F,o
if __name__=='__main__':
    S={}
    with ProcessPoolExecutor(3) as ex:
        for F,o in ex.map(one,range(5)):
            print(F[:12] if o else '',len(o))
            for n,q in o:
                if n:S.setdefault(n,[]).append(q)
    json.dump(S,open('/tmp/w/net/st/streets.json','w'));print(len(S))
    for n in S:
        if any(n.startswith(w) for w in('Main','El Dorado','California','San Joaquin','Poplar','Weber','Center','Aurora','Vine','Ophir','Pilgrim','Park','Wilson','Cherokee','Harding','Castle','Willow','Yosemite','Kensington','Central','8th','Eighth','Charter','Alpine','Madison','Airport','Martin','Dr Martin')):b=np.vstack([np.array(l) for l in S[n]]);print(n,len(S[n]),b.min(0),b.max(0))
