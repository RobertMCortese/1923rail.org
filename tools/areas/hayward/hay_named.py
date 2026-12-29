import pyogrio,glob,numpy as np,pickle
from lpmap import T,OX,OZ
from concurrent.futures import ThreadPoolExecutor
F=sorted(glob.glob('/tmp/w/tran/x/*.shp'));b=(-122.12,37.565,-121.97,37.70)
def go(f):return pyogrio.read_dataframe(f,bbox=b)
with ThreadPoolExecutor(4) as ex:D=list(ex.map(go,F))
R=[]
for d in D:
    c=[q for q in d.columns if q.lower() in('name','full_street_name','full_stree')][0]
    for s,g in zip(d[c],d.geometry):
        if g is None or not isinstance(s,str):continue
        for l in(g.geoms if hasattr(g,'geoms') else[g]):
            a=np.array(l.coords)[:,:2];x,z=T.transform(a[:,0],a[:,1]);R.append((s,np.c_[x,z]-(OX,OZ)))
pickle.dump(R,open('/tmp/w/net/hay/named.pkl','wb'));print(len(R))
