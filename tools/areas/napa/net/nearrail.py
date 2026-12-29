import pyogrio,glob,numpy as np,json
from lpmap import T,OX,OZ
import shapely
f=[p for p in glob.glob('/tmp/w/tran/r/**/*ail*.shp',recursive=True)];print(f)
for p in f:
    d=pyogrio.read_dataframe(p,bbox=(-122.12,37.33,-121.90,37.66));print(p,len(d),d.columns.tolist())
    R=[]
    for g in d.geometry:
        for l in shapely.get_parts(g):c=np.array(l.coords)[:,:2];x,z=T.transform(c[:,0],c[:,1]);R.append(np.c_[x,z]-(OX,OZ))
    if R:
        import pickle;pickle.dump(R,open('/tmp/w/net/fre/tnmrail.pkl','wb'))
        P=np.vstack([shapely.get_coordinates(shapely.segmentize(shapely.LineString(r),5)) for r in R]);from scipy.spatial import cKDTree
        S=np.load('/tmp/w/net/fre/line.npz')['S'];D,i=cKDTree(P).query(S[::100]);print([(k*500,round(a)) for k,a in enumerate(D)])
