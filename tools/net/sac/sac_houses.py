"""House lots along the streets of each Sacramento landscape, as many as the sheet of 1911 shows: python3 sac_houses.py [KEYS]"""
import json,pickle,sys,os,numpy as np;import cct_towns as C
from sac_lib import uv,xz
from shapely.geometry import Polygon,Point;from shapely.prepared import prep;from shapely.ops import unary_union
RIDE='/work/ridew/';OLD,HG,o0=pickle.load(open('/tmp/w/net/sac/old.pkl','rb'));NEW=pickle.load(open('/tmp/w/net/sac/plan.pkl','rb'))[0]
P_=json.load(open('/tmp/w/net/sac/places.json'));PK=prep(unary_union([Polygon(v).buffer(6) for v in [*P_.values(),*json.load(open('/tmp/w/net/sac/marks.json')).values()]]))
rl=pickle.load(open('/tmp/w/net/sac/rails.pkl','rb'));from scipy.spatial import cKDTree;RL=cKDTree(np.vstack([rl[k] for k in('spm','wp','r')]))
for k in sys.argv[1:] or list(NEW):
    m=json.load(open(f'/tmp/w/net/part{k}.json'));o=np.array([m['dx'],m['dz']]);f=RIDE+f'town{k}.json';t=json.load(open(f));K=NEW[k]['p']
    res=[(r['w'],np.array(r['p'])+o) for r in t['roads'] if len(r['p'])>3]
    H=C.lots(res,HG,o0,K,[K],(42190,164080,330),640)
    H=np.array([h for h in H if not PK.contains(Point(h[0],h[1])) and RL.query(h[:2])[0]>17 and h[0]-o[0]>30 and h[1]-o[1]>30 and h[0]-o[0]<m['nx']*6-30 and h[1]-o[1]<m['nz']*6-30])
    t['houses']=[[round(float(x-o[0])),round(float(z-o[1])),12] for x,z,_ in H];json.dump(t,open(f,'w'),separators=(',',':'));print(k,len(H),end='  ')
